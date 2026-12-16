import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    EventEmitter,
    Input,
    NgZone,
    NO_ERRORS_SCHEMA,
    OnDestroy,
    Output,
    ViewChild,
    afterNextRender,
    computed,
    inject,
    isDevMode,
    signal,
} from '@angular/core';
import { AnalyticsService, GaParams } from '../../shared/analytics.service';
import { TOUR, TourBand, TourTool } from './home-tour.data';

/*
 * The tour of the home page : a 6-minute video of the 30 tools on the real admin panel, in their five sections, in place
 * of the list of the tools on a tablet or a computer (a phone keeps the list : the hero hides this player below 768 px).
 *
 * - The page shows its first picture at once (a WebP poster, the largest picture of the first screen) : the board of
 *   the 30 tools. Nothing of the video loads before it plays.
 * - It plays by itself, muted, a moment after the page has loaded and while it is on the screen, unless the visitor
 *   prefers reduced motion or saves data, or the site runs on this computer (ng serve, localhost). The poster then fades
 *   into the video : the video starts on that very picture, so the page simply comes alive. It stops when it leaves the
 *   screen or the tab, and goes on when it is back.
 * - The visitor plays it, pauses it, turns its sound on (music and soft UI sounds), jumps in it by band (the coloured
 *   chapters of its bar say which tool plays where), or watches it full screen. Space, K, M, F and the arrows work
 *   when it has the focus.
 * - At its end it asks the hero for the list of the tools (`ended`), which takes its place.
 *
 * Its own controls rather than those of the browser : they say which tool is on screen, and look the same everywhere.
 * GA4 gets video_start, video_progress and video_complete, like the YouTube videos of the site.
 */

type State = 'poster' | 'counting' | 'loading' | 'playing' | 'paused' | 'ended';

// Below this width the hero shows the list of the tools, never this player
const TABLET = '(min-width: 768px)';
// Time to read the title above it first, once the page has loaded and the player is on the screen
const AUTOPLAY_DELAY = 1800;
const VIDEO_MARKS = [10, 25, 50, 75];

const clock = (seconds: number): string => {
    const s = Math.max(0, Math.floor(seconds));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

@Component({
    selector: 'app-home-tour',
    standalone: true,
    templateUrl: './home-tour.component.html',
    styleUrl: './home-tour.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    // The DOM of the server render (domino) does not know <picture> : without this, `ng serve` logs NG0304 for it
    schemas: [NO_ERRORS_SCHEMA],
})
export class HomeTourComponent implements OnDestroy {
    /**
     * The hero shows this player (true) or the list of the tools (false). Hidden, it stops ; shown again by the
     * visitor, it goes on where it was, or starts over once it had ended.
     */
    @Input() set active(active: boolean) {
        const was = this.isActive;
        this.isActive = active;
        if (!this.browser) return;
        if (!active) {
            this.pause('hidden');
            return;
        }
        if (was) return;
        this.zone.runOutsideAngular(() => {
            if (this.state() === 'ended') this.start(!this.muted(), 0);
            else if (this.pausedBy === 'hidden') this.resume();
            else this.maybeAutoplay();
        });
    }

    /** The number of tools of the list of the hero, for the button that shows it : the tour has each of them */
    @Input() toolCount = 0;

    /** It played to its end, or the visitor asked for the list */
    @Output() ended = new EventEmitter<void>();
    @Output() showList = new EventEmitter<void>();

    @ViewChild('frame', { static: true }) private frameRef!: ElementRef<HTMLElement>;
    @ViewChild('video', { static: true }) private videoRef!: ElementRef<HTMLVideoElement>;
    @ViewChild('track', { static: true }) private trackRef!: ElementRef<HTMLElement>;

    readonly tour = TOUR;
    readonly length = clock(TOUR.seconds);
    readonly clock = clock;

    readonly state = signal<State>('poster');
    readonly muted = signal(true);
    readonly time = signal(0);
    // The poster has faded : the video shows
    readonly live = signal(false);
    readonly controls = signal(false);
    readonly fullscreen = signal(false);
    // The tool under the pointer on the bar
    readonly hint = signal<{ left: number; text: string } | null>(null);

    readonly playing = computed(() => this.state() === 'playing' || this.state() === 'loading');
    readonly now = computed(() => this.toolAt(this.time()));

    private readonly zone = inject(NgZone);
    private readonly analytics = inject(AnalyticsService);
    private browser = false;
    private isActive = true;
    // It may start by itself : no reduced motion, no saving of data, not on this computer, not refused by the browser
    private auto = true;
    private loaded = false;
    private inView = false;
    // What paused it, so it goes on only when that is over : the visitor never has it go on by itself
    private pausedBy: 'user' | 'view' | 'hidden' | null = null;
    private started = false;
    private countdown: ReturnType<typeof setTimeout> | undefined;
    private hideControls: ReturnType<typeof setTimeout> | undefined;
    private frame = 0;
    private readonly marks = new Set<number>();
    private autoplayed = false;
    private readonly cleanups: (() => void)[] = [];

    constructor() {
        afterNextRender(() => {
            this.browser = true;
            this.zone.runOutsideAngular(() => this.prepare());
        });
    }

    ngOnDestroy(): void {
        // The server renders the page and leaves : nothing of the browser to clean
        if (!this.browser) return;
        clearTimeout(this.countdown);
        clearTimeout(this.hideControls);
        cancelAnimationFrame(this.frame);
        this.cleanups.forEach(cleanup => cleanup());
        const video = this.videoRef?.nativeElement;
        if (video) {
            video.pause();
            video.removeAttribute('src');
            video.load();
        }
    }

    // ── What the visitor does ──

    /** Plays, or pauses ; from the poster or its end it starts over, with its sound */
    toggle(): void {
        const state = this.state();
        if (state === 'playing' || state === 'loading') this.pause('user');
        else if (state === 'paused') this.resume();
        else this.start(true, 0);
    }

    /** Plays from a moment of the tour, with its sound : the jump of a tool of the list */
    playAt(seconds: number): void {
        this.start(true, seconds);
    }

    toggleSound(): void {
        const video = this.videoRef.nativeElement;
        const muted = !video.muted;
        video.muted = muted;
        this.muted.set(muted);
        if (!muted) {
            video.volume = 1;
            this.analytics.event('tour_sound_on', this.params());
            if (this.state() === 'paused' || this.state() === 'poster' || this.state() === 'counting') this.toggle();
        }
    }

    toggleFullscreen(): void {
        const frame = this.frameRef.nativeElement as HTMLElement & { webkitRequestFullscreen?: () => void };
        const doc = document as Document & { webkitFullscreenElement?: Element; webkitExitFullscreen?: () => void };
        if (document.fullscreenElement || doc.webkitFullscreenElement) {
            (document.exitFullscreen ?? doc.webkitExitFullscreen)?.call(document);
            return;
        }
        if (frame.requestFullscreen) frame.requestFullscreen().catch(() => undefined);
        else if (frame.webkitRequestFullscreen) frame.webkitRequestFullscreen();
        else {
            // iPhone : only the video goes full screen, with the controls of the system
            const video = this.videoRef.nativeElement as HTMLVideoElement & { webkitEnterFullscreen?: () => void };
            video.webkitEnterFullscreen?.();
        }
    }

    list(): void {
        this.pause('hidden');
        this.showList.emit();
    }

    /** The controls show while the pointer moves over the player, and leave 2.5 s after it stops */
    poke(): void {
        if (!this.controls()) this.controls.set(true);
        clearTimeout(this.hideControls);
        this.hideControls = setTimeout(() => this.zone.run(() => this.controls.set(false)), 2500);
    }

    onKey(event: KeyboardEvent): void {
        const target = event.target as HTMLElement;
        if (target.closest('button') && (event.key === ' ' || event.key === 'Enter')) return;
        const video = this.videoRef.nativeElement;
        const key = event.key.toLowerCase();
        if (key === ' ' || key === 'k') this.toggle();
        else if (key === 'm') this.toggleSound();
        else if (key === 'f') this.toggleFullscreen();
        else if (key === 'arrowright') this.seek(video.currentTime + 5);
        else if (key === 'arrowleft') this.seek(video.currentTime - 5);
        else if (key === 'home') this.seek(0);
        else return;
        event.preventDefault();
        this.poke();
    }

    // ── The bar : a press jumps there, a drag scrubs ──

    onTrackDown(event: PointerEvent): void {
        event.preventDefault();
        const track = this.trackRef.nativeElement;
        track.setPointerCapture?.(event.pointerId);
        const at = (e: PointerEvent) => this.seek(this.timeOfX(e.clientX));
        at(event);
        const move = (e: PointerEvent) => at(e);
        const up = () => {
            track.removeEventListener('pointermove', move);
            track.removeEventListener('pointerup', up);
            track.removeEventListener('pointercancel', up);
        };
        track.addEventListener('pointermove', move);
        track.addEventListener('pointerup', up);
        track.addEventListener('pointercancel', up);
        if (this.state() === 'poster' || this.state() === 'counting' || this.state() === 'ended') this.start(true, this.timeOfX(event.clientX));
    }

    onTrackHover(event: PointerEvent): void {
        const time = this.timeOfX(event.clientX);
        const tool = this.toolAt(time);
        this.hint.set({ left: (time / TOUR.seconds) * 100, text: `${clock(time)} · ${tool.name}` });
    }

    // ── Helpers of the template ──

    pct(seconds: number): number {
        return (seconds / TOUR.seconds) * 100;
    }

    trackBand(_: number, band: TourBand): string {
        return band.key;
    }

    // ── The video ──

    private prepare(): void {
        const video = this.videoRef.nativeElement;
        const query = window.matchMedia(TABLET);
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
        // The site running on this computer (ng serve, or a build served on localhost) : the tour waits for its play button
        const local = isDevMode() || /^(localhost|127\.0\.0\.1|\[::1\]|::1)$|\.localhost$/.test(location.hostname);
        if (reduce || local || connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType ?? '')) this.auto = false;

        const on = <K extends keyof HTMLVideoElementEventMap>(name: K, handler: (event: HTMLVideoElementEventMap[K]) => void) => {
            video.addEventListener(name, handler);
            this.cleanups.push(() => video.removeEventListener(name, handler));
        };
        on('playing', () => {
            this.set('playing');
            this.revealWhenShown(video);
            this.tick();
        });
        on('waiting', () => this.state() === 'playing' && this.set('loading'));
        on('pause', () => {
            if (this.state() !== 'ended' && !video.ended) this.set('paused');
            this.zone.run(() => this.controls.set(true));
        });
        on('timeupdate', () => {
            this.zone.run(() => this.time.set(video.currentTime));
            this.track(video.currentTime);
        });
        on('ended', () => {
            this.set('ended');
            this.analytics.event('video_complete', this.params(100));
            this.zone.run(() => this.ended.emit());
        });

        // A moment after the page has loaded, while the player is on the screen
        const loaded = () => {
            this.loaded = true;
            this.maybeAutoplay();
        };
        if (document.readyState === 'complete') loaded();
        else {
            window.addEventListener('load', loaded, { once: true });
            this.cleanups.push(() => window.removeEventListener('load', loaded));
        }
        if (typeof IntersectionObserver !== 'undefined') {
            const observer = new IntersectionObserver(
                ([entry]) => {
                    this.inView = entry.intersectionRatio >= 0.35;
                    if (entry.intersectionRatio < 0.15 && this.playing()) this.pause('view');
                    else if (this.inView && this.pausedBy === 'view') this.resume();
                    else this.maybeAutoplay();
                },
                { threshold: [0, 0.15, 0.35, 0.6] },
            );
            observer.observe(this.frameRef.nativeElement);
            this.cleanups.push(() => observer.disconnect());
        } else this.inView = true;
        const visibility = () => {
            if (document.hidden && this.playing()) this.pause('hidden');
            else if (!document.hidden && this.pausedBy === 'hidden' && this.isActive && this.inView) this.resume();
        };
        document.addEventListener('visibilitychange', visibility);
        this.cleanups.push(() => document.removeEventListener('visibilitychange', visibility));
        const fullscreen = () => this.zone.run(() => this.fullscreen.set(!!document.fullscreenElement));
        document.addEventListener('fullscreenchange', fullscreen);
        this.cleanups.push(() => document.removeEventListener('fullscreenchange', fullscreen));
        // A phone turned into a tablet, or a window made wider : the player shows now
        const changed = () => this.maybeAutoplay();
        query.addEventListener('change', changed);
        this.cleanups.push(() => query.removeEventListener('change', changed));
    }

    private maybeAutoplay(): void {
        if (!this.browser || !this.auto || this.started || !this.loaded || !this.inView || !this.isActive) return;
        if (document.hidden || !window.matchMedia(TABLET).matches || this.countdown) return;
        this.set('counting');
        this.countdown = setTimeout(() => {
            this.countdown = undefined;
            if (this.started || !this.inView || !this.isActive || document.hidden) {
                if (!this.started) this.set('poster');
                return;
            }
            this.autoplayed = true;
            this.start(false, 0);
        }, AUTOPLAY_DELAY);
    }

    private start(sound: boolean, at: number): void {
        const video = this.videoRef.nativeElement;
        clearTimeout(this.countdown);
        this.countdown = undefined;
        this.started = true;
        this.pausedBy = null;
        if (!video.getAttribute('src')) {
            video.preload = 'auto';
            video.src = TOUR.src;
        }
        video.muted = !sound;
        this.zone.run(() => this.muted.set(!sound));
        if (sound) this.autoplayed = false;
        if (at > 0 || video.ended || this.state() === 'ended') video.currentTime = Math.min(at, TOUR.seconds - 0.5);
        this.set('loading');
        this.marks.clear();
        VIDEO_MARKS.filter(mark => at >= (TOUR.seconds * mark) / 100).forEach(mark => this.marks.add(mark));
        this.analytics.event('video_start', this.params());
        video.play().catch(() => {
            // Refused (no sound allowed yet, low power mode) : the poster stays with its play button
            this.auto = false;
            this.started = false;
            this.set(this.live() ? 'paused' : 'poster');
        });
    }

    private resume(): void {
        const video = this.videoRef.nativeElement;
        this.pausedBy = null;
        if (!video.getAttribute('src')) return this.start(!this.muted(), 0);
        video.play().catch(() => this.set('paused'));
    }

    private pause(by: 'user' | 'view' | 'hidden'): void {
        const video = this.videoRef?.nativeElement;
        clearTimeout(this.countdown);
        this.countdown = undefined;
        if (this.state() === 'counting') this.set('poster');
        if (!video || video.paused) {
            if (by === 'user') this.pausedBy = 'user';
            return;
        }
        // The visitor's pause wins over the others
        if (this.pausedBy !== 'user') this.pausedBy = by;
        video.pause();
    }

    private seek(seconds: number): void {
        const video = this.videoRef.nativeElement;
        const time = Math.min(Math.max(0, seconds), TOUR.seconds - 0.2);
        if (!video.getAttribute('src')) return;
        video.currentTime = time;
        this.zone.run(() => this.time.set(time));
        this.paint(time);
    }

    /** The poster fades once the first picture of the video is on the screen : no blank between them */
    private revealWhenShown(video: HTMLVideoElement): void {
        if (this.live()) return;
        const reveal = () => this.zone.run(() => this.live.set(true));
        const withFrame = video as HTMLVideoElement & { requestVideoFrameCallback?: (callback: () => void) => number };
        if (withFrame.requestVideoFrameCallback) withFrame.requestVideoFrameCallback(() => reveal());
        else setTimeout(reveal, 120);
    }

    /** The bar follows the video every frame while it plays (no change detection : a CSS variable) */
    private tick(): void {
        cancelAnimationFrame(this.frame);
        const video = this.videoRef.nativeElement;
        const step = () => {
            this.paint(video.currentTime);
            if (!video.paused && !video.ended) this.frame = requestAnimationFrame(step);
        };
        this.frame = requestAnimationFrame(step);
    }

    private paint(time: number): void {
        this.frameRef.nativeElement.style.setProperty('--tour-p', String(Math.min(1, time / TOUR.seconds)));
    }

    private set(state: State): void {
        if (this.state() !== state) this.zone.run(() => this.state.set(state));
    }

    private timeOfX(x: number): number {
        const box = this.trackRef.nativeElement.getBoundingClientRect();
        return Math.min(1, Math.max(0, (x - box.left) / box.width)) * TOUR.seconds;
    }

    private toolAt(time: number): { name: string; band: TourBand['key'] | ''; bandName: string } {
        let tool: TourTool | undefined;
        for (const item of TOUR.tools) if (item.start <= time + 0.25) tool = item;
        const last = TOUR.bands[TOUR.bands.length - 1];
        if (!tool) return { name: `The ${TOUR.tools.length} tools`, band: '', bandName: '' };
        if (time >= last.end) return { name: `${TOUR.tools.length} tools, in one install`, band: '', bandName: '' };
        const band = TOUR.bands.find(item => item.key === tool!.band);
        return { name: tool.name, band: tool.band, bandName: band?.name ?? '' };
    }

    private track(time: number): void {
        for (const mark of VIDEO_MARKS) {
            if (this.marks.has(mark) || time < (TOUR.seconds * mark) / 100) continue;
            this.marks.add(mark);
            this.analytics.event('video_progress', this.params(mark));
        }
    }

    private params(percent?: number): GaParams {
        return {
            video_provider: 'apimaker.dev',
            video_title: `API Maker : the ${TOUR.tools.length} tools, a tour`,
            video_url: TOUR.src,
            video_duration: Math.round(TOUR.seconds),
            video_current_time: Math.round(this.videoRef?.nativeElement.currentTime ?? 0),
            video_percent: percent,
            autoplay: this.autoplayed,
            muted: this.videoRef?.nativeElement.muted,
        };
    }
}
