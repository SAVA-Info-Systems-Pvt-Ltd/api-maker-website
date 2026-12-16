import { ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, EventEmitter, Input, NgZone, OnDestroy, Output, PLATFORM_ID, ViewChild, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { AnalyticsService, GaParams } from '../../shared/analytics.service';
import { EMBED_ORIGIN, clock, embedUrl, thumbSrcset, thumbUrl } from '../video-format';
import { VideoProgressService } from '../video-progress';
import type { VideoEntry } from '../videos.types';

// The marks of video_progress, as GA4 counts the YouTube videos it sees itself (it does not see this player)
const VIDEO_MARKS = [10, 25, 50, 75];

/**
 * A YouTube video that costs nothing until it is played : the page shows its thumbnail (a small WebP of this site) with
 * a play button, and only a click loads the player of YouTube, which starts at once. No script, no cookie and no request
 * to YouTube before that, so the page opens fast.
 *
 * Give it a video of the catalog ([video]), or its parts (the Short). play(seconds) starts it, or jumps in it once it
 * plays : the chapters of a video page use it.
 *
 * A video of the catalog keeps the progress of the visitor (video-progress.ts) : while it plays, the player of YouTube says
 * where it is, and a video left half-way starts again from there. Every video tells Google Analytics it started, how far
 * it played and that it ended (video_start, video_progress, video_complete).
 */
@Component({
    selector: 'app-video-player',
    standalone: true,
    templateUrl: './video-player.component.html',
    styleUrl: './video-player.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VideoPlayerComponent implements OnDestroy {
    // The video in the catalog : its progress is kept. None for the Short.
    @Input() slug = '';
    @Input() youtubeId = '';
    @Input() title = '';
    @Input() seconds = 0;
    @Input() poster = '';
    @Input() srcset = '';
    // Width of the player on screen, for the browser to pick the thumbnail
    @Input() sizes = '(max-width: 992px) 100vw, 860px';
    // 9:16, for the Short
    @Input() vertical = false;
    // In the first screen of the page : its thumbnail loads at once, before the other pictures
    @Input() eager = false;

    @Input() set video(video: VideoEntry | undefined) {
        if (!video) return;
        this.slug = video.slug;
        this.youtubeId = video.youtubeId;
        this.title = video.title;
        this.seconds = video.seconds;
        this.poster = thumbUrl(video.slug);
        this.srcset = thumbSrcset(video.slug);
    }

    @Output() started = new EventEmitter<void>();

    @ViewChild('frame') private frame?: ElementRef<HTMLIFrameElement>;

    playing = false;
    src: SafeResourceUrl | null = null;
    // Where it starts : a chapter, or ?t= in the address of the page
    startAt = 0;

    private readonly sanitizer = inject(DomSanitizer);
    private readonly cdr = inject(ChangeDetectorRef);
    private readonly platformId = inject(PLATFORM_ID);
    private readonly zone = inject(NgZone);
    readonly progress = inject(VideoProgressService);
    private readonly analytics = inject(AnalyticsService);
    private stopListening?: () => void;
    private handshake: ReturnType<typeof setInterval> | undefined;
    // The marks of video_progress this play has passed
    private readonly videoMarks = new Set<number>();

    get length(): string {
        return clock(this.seconds);
    }

    // A chapter or ?t= first, else where the visitor left the video
    get startLabel(): string {
        if (this.startAt > 0) return `Starts at ${clock(this.startAt)}`;
        const resume = this.slug ? this.progress.resumeAt(this.slug) : 0;
        return resume > 0 ? `Resume at ${clock(resume)}` : '';
    }

    get ariaLabel(): string {
        const extra = this.startLabel || (this.watched ? 'watched' : '');
        return `Play the video: ${this.title}, ${this.length}${extra ? `. ${extra}` : ''}`;
    }

    // Starts again where the visitor left it (no chapter, no ?t= asked)
    get resuming(): boolean {
        return !this.startAt && !!this.slug && this.progress.resumeAt(this.slug) > 0;
    }

    get left(): string {
        return clock(this.progress.left(this.slug));
    }

    get watched(): boolean {
        return !!this.slug && this.progress.done(this.slug);
    }

    get percent(): number {
        return this.slug ? this.progress.percent(this.slug) : 0;
    }

    // The player shows where it will start, before it is played
    cue(seconds: number): void {
        this.startAt = Math.max(0, Math.floor(seconds));
        this.cdr.markForCheck();
    }

    play(seconds?: number): void {
        if (!isPlatformBrowser(this.platformId) || !this.youtubeId) return;
        if (this.playing) {
            if (seconds !== undefined) this.command('seekTo', [Math.floor(seconds), true]);
            this.command('playVideo');
            return;
        }
        if (seconds !== undefined) this.startAt = Math.max(0, Math.floor(seconds));
        else if (!this.startAt && this.slug) this.startAt = this.progress.resumeAt(this.slug);
        this.listen();
        // youtubeId comes from the catalog, written by build-work/videos/generate.ts : embedUrl escapes it anyway
        this.src = this.sanitizer.bypassSecurityTrustResourceUrl(embedUrl(this.youtubeId, this.startAt, location.origin));
        this.playing = true;
        this.cdr.detectChanges();
        // The play button is gone : the keyboard goes on in the player
        this.frame?.nativeElement.focus();
        this.started.emit();
        this.trackStart();
    }

    ngOnDestroy(): void {
        this.stopListening?.();
        clearInterval(this.handshake);
        this.progress.flush();
    }

    /*
     * The iframe is loaded : the page asks the player of YouTube for its news, as its iframe API does ("listening"),
     * again every 250 ms until it answers. It then sends where it is (infoDelivery, currentTime) while it plays, and
     * its state (0 : ended). Every video asks, the Short too : Google Analytics counts how far each one plays.
     */
    connect(): void {
        clearInterval(this.handshake);
        let tries = 0;
        const hello = () => {
            if (++tries > 40) clearInterval(this.handshake);
            this.frame?.nativeElement.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), EMBED_ORIGIN);
        };
        this.zone.runOutsideAngular(() => {
            hello();
            this.handshake = setInterval(hello, 250);
        });
    }

    private listen(): void {
        if (this.stopListening) return;
        // -1 not started, 0 ended, 1 playing, 2 paused, 3 buffering, 5 cued
        let state = -1;
        const onMessage = (event: MessageEvent) => {
            const frame = this.frame?.nativeElement;
            if (event.origin !== EMBED_ORIGIN || !frame || event.source !== frame.contentWindow) return;
            let data: { event?: string; info?: unknown };
            try {
                data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
            } catch {
                return;
            }
            if (!data || typeof data !== 'object') return;
            // It answered : no more hellos. The state changes are asked for too, the end of the video comes with them.
            if (this.handshake !== undefined) {
                clearInterval(this.handshake);
                this.handshake = undefined;
                this.command('addEventListener', ['onStateChange']);
            }
            const info = data.info as { currentTime?: number; duration?: number; playerState?: number } | number | undefined;
            const length = this.seconds || (typeof info === 'object' && info?.duration) || 0;
            const before = state;
            if (data.event === 'onStateChange' && typeof info === 'number') state = info;
            if (data.event === 'infoDelivery' && info && typeof info === 'object') {
                if (typeof info.playerState === 'number') state = info.playerState;
                // Playing or paused only : before it plays, a video started half-way still says 0
                if (typeof info.currentTime === 'number' && (state === 1 || state === 2)) {
                    if (this.slug) this.progress.record(this.slug, info.currentTime, length);
                    this.trackProgress(info.currentTime, length);
                }
            }
            if (state === 0 && before !== 0) {
                if (this.slug) this.progress.finish(this.slug, length);
                this.analytics.event('video_complete', this.videoParams(length, length, 100));
            }
        };
        this.zone.runOutsideAngular(() => window.addEventListener('message', onMessage));
        this.stopListening = () => window.removeEventListener('message', onMessage);
    }

    // A command to the YouTube player (its iframe API, without its script)
    private command(func: string, args: unknown[] = []): void {
        this.frame?.nativeElement.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), EMBED_ORIGIN);
    }

    // A video started further on (a chapter, ?t=, a resume) does not count the marks before its start
    private trackStart(): void {
        this.videoMarks.clear();
        if (this.seconds > 0) VIDEO_MARKS.filter(mark => this.startAt >= (this.seconds * mark) / 100).forEach(mark => this.videoMarks.add(mark));
        this.analytics.event('video_start', this.videoParams(this.startAt, this.seconds));
    }

    private trackProgress(time: number, length: number): void {
        if (!(length > 0)) return;
        for (const mark of VIDEO_MARKS) {
            if (this.videoMarks.has(mark) || time < (length * mark) / 100) continue;
            this.videoMarks.add(mark);
            this.analytics.event('video_progress', this.videoParams(time, length, mark));
        }
    }

    // The parameters GA4 gives the YouTube videos it measures itself
    private videoParams(time: number, length: number, percent?: number): GaParams {
        return {
            video_provider: 'youtube',
            video_title: this.title,
            video_url: `https://www.youtube.com/watch?v=${this.youtubeId}`,
            video_duration: Math.round(length) || undefined,
            video_current_time: Math.round(time),
            video_percent: percent,
        };
    }
}
