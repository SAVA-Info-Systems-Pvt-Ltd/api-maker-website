import { AfterViewInit, ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, NgZone, OnDestroy, PLATFORM_ID, ViewChild, afterNextRender, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FooterComponent } from '../../footer/footer.component';
import { prefersReducedMotion } from '../../shared/canvas-loop';
import { ENTERPRISE, ENTERPRISE_LINE, ENTERPRISE_VIDEOS_PATH } from '../../shared/editions';
import { SITE_URL, SeoService } from '../../shared/seo.service';
import { VIDEOS } from '../data/catalog';
import { CourseMapComponent } from '../course-map/course-map.component';
import { VideoCardComponent } from '../video-card/video-card.component';
import { clock, minutes, monthYear, playlistPath, shareImage, shorten, videoObject, videoPath, videoTitle } from '../video-format';
import {
    COURSE_PLAYLIST, COURSE_VIDEOS, ENTERPRISE_VIDEO_LIST, FROM_HUB, PARTS, findPlaylist, findVideo, findVideos, isOfEnterprise, neighbours, partOf,
    partOfPlaylist,
} from '../video-lookup';
import { VideoNavService, videoLinkState } from '../video-nav';
import { VIDEO_NOTES } from '../video-notes';
import { VideoPlayerComponent } from '../video-player/video-player.component';
import { VideoProgressService } from '../video-progress';
import type { VideoDetails, VideoEntry, VideoPlaylist } from '../videos.types';

const NO_DETAILS: VideoDetails = { learn: [], chapters: [], tags: [], transcript: [] };

/**
 * /videos/<slug> : the page of one video. The player (it starts at once when the person came from a card, or at #t=),
 * its number and its part of the course, what it shows, its chapters (each one jumps in the video), what you will learn,
 * its transcript, the other videos of its part, and the next one. Its structured data (VideoObject) is what makes search
 * engines list it as a video. One component for every video : its route gives the slug.
 *
 * Where the person came from (the links of the video pages say it, video-nav.ts) : its breadcrumb is that page (the page of
 * all the videos, the complete course, a part, a playlist), and the links of this page pass it on. A playlist across parts
 * (the upgrade from API Maker 3) is then the side list and the order of "Next" ; else the side list is the part of the
 * video, and "Next" the next number of the course. From another site, or another page of this one : its part.
 *
 * A video of API Maker Enterprise is in its own series (/enterprise/videos) : its breadcrumb starts at /enterprise, its side
 * list, its number, "Next" and the videos worth a look are those of the series.
 */
@Component({
    selector: 'app-watch-page',
    standalone: true,
    imports: [RouterLink, FooterComponent, VideoPlayerComponent, VideoCardComponent, CourseMapComponent],
    templateUrl: './watch-page.component.html',
    styleUrl: './watch-page.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WatchPageComponent implements AfterViewInit, OnDestroy {
    @ViewChild(VideoPlayerComponent) private player?: VideoPlayerComponent;

    readonly video: VideoEntry = this.currentVideo();
    readonly details: VideoDetails;
    readonly partCount = PARTS.length;
    // The series the video is in : the course, or the one of API Maker Enterprise
    readonly enterprise = isOfEnterprise(this.video);
    private readonly series = this.enterprise ? ENTERPRISE_VIDEO_LIST : COURSE_VIDEOS;
    readonly total = this.series.length;
    readonly enterpriseName = ENTERPRISE.name;
    readonly enterpriseLine = ENTERPRISE_LINE;
    readonly enterprisePath = ENTERPRISE.path;
    readonly enterpriseVideosPath = ENTERPRISE_VIDEOS_PATH;
    readonly memberships: VideoPlaylist[];
    readonly related: VideoEntry[];
    readonly uploaded: string;
    readonly words: number;
    copied = false;
    readonly progress = inject(VideoProgressService);
    readonly nav = inject(VideoNavService);

    // Where the person came from : '' (nowhere known), "hub", or the slug of a playlist
    readonly from = signal('');

    // The part of the course the video is in
    readonly part = partOf(this.video);

    // What changed since the video was recorded, and what it shows which is part of API Maker Enterprise
    readonly notes = VIDEO_NOTES[this.video.slug] ?? [];

    // The page the person came from, if it lists this video : the breadcrumb shows it
    readonly origin = computed<VideoPlaylist | 'hub' | undefined>(() => {
        const from = this.from();
        if (from === FROM_HUB) return 'hub';
        const list = from ? findPlaylist(from) : undefined;
        if (list && (list.slug === COURSE_PLAYLIST || list.videos.includes(this.video.slug) || partOfPlaylist(list.slug)?.part.videos.includes(this.video.slug))) return list;
        return undefined;
    });

    // A playlist across parts, which the person follows : its videos are the side list and the order of "Next"
    readonly path = computed<VideoPlaylist | undefined>(() => {
        const origin = this.origin();
        return origin && origin !== 'hub' && origin.slug !== COURSE_PLAYLIST && !partOfPlaylist(origin.slug) ? origin : undefined;
    });

    // The side list : the playlist followed, the part of the video, or the whole series of API Maker Enterprise
    readonly sideVideos = computed(() => {
        if (this.enterprise) return this.series;
        const path = this.path();
        return path ? findVideos(path.videos) : this.part?.videos ?? [];
    });

    readonly position = computed(() => this.sideVideos().findIndex(item => item.slug === this.video.slug) + 1);

    // The video before and after this one : in the playlist followed, else in its series
    readonly around = computed(() => neighbours(this.video.slug, this.path() ? this.sideVideos() : this.series));

    // The links of this page pass on where the person came from
    readonly linkState = computed(() => videoLinkState(this.from() || (this.part ? this.part.list.slug : '')));

    private readonly autoplay: boolean;
    private readonly platformId = inject(PLATFORM_ID);
    private readonly cdr = inject(ChangeDetectorRef);
    private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
    private timer: ReturnType<typeof setTimeout> | undefined;

    constructor() {
        const route = inject(ActivatedRoute).snapshot;
        // Loaded by the route (resolveVideoDetails of app.routes.ts), so they are in the prerendered page
        this.details = (route.data['details'] as VideoDetails | undefined) ?? NO_DETAILS;
        const router = inject(Router);
        const state = router.getCurrentNavigation()?.extras.state;
        // A card was clicked : the person asked for this video, it plays at once. Not on a reload, nor from another site.
        this.autoplay = !!state?.['amPlay'];
        const from = typeof state?.['amFrom'] === 'string' ? state['amFrom'] as string : '';
        if (router.navigated) {
            // A link of the site opened this page : no prerendered page to keep in step with
            this.from.set(from);
        } else if (from && isPlatformBrowser(this.platformId)) {
            // The first page of the visit (a reload keeps the state) : after hydration, so the first page of the browser is
            // the one of the server
            const zone = inject(NgZone);
            afterNextRender(() => setTimeout(() => zone.run(() => {
                this.from.set(from);
                this.cdr.detectChanges();
                this.revealCurrent();
            })));
        }

        const video = this.video;
        this.memberships = video.playlists.map(slug => findPlaylist(slug)).filter((list): list is VideoPlaylist => !!list);
        this.uploaded = monthYear(video.uploaded);
        this.words = this.details.transcript.reduce((total, part) => total + part.text.split(' ').length, 0);
        // Worth a look : the related videos, then the next ones of its series
        const seen = new Set([video.slug]);
        const after = this.series.slice(video.number).concat(this.series.slice(0, Math.max(0, video.number - 1)));
        this.related = [...findVideos(video.related), ...after]
            .filter(item => !seen.has(item.slug) && !!seen.add(item.slug))
            .slice(0, 4);

        // For search engines : the part of the video, whatever page the person came from
        const crumbs = this.enterprise
            ? [{ name: 'Enterprise', path: ENTERPRISE.path }, { name: 'Videos', path: ENTERPRISE_VIDEOS_PATH }]
            : [{ name: 'Videos', path: '/videos' }];
        if (this.part) crumbs.push({ name: this.part.list.name, path: playlistPath(this.part.list.slug) });
        crumbs.push({ name: video.title, path: videoPath(video.slug) });
        inject(SeoService).set({
            title: videoTitle(video.title),
            description: shorten(video.hook, 160),
            path: videoPath(video.slug),
            image: shareImage(video),
            crumbs,
            jsonLd: [{ ...videoObject(video, this.details), mainEntityOfPage: { '@id': `${SITE_URL}${videoPath(video.slug)}#webpage` } }],
        });
    }

    private currentVideo(): VideoEntry {
        const slug = inject(ActivatedRoute).snapshot.data['video'] as string;
        return findVideo(slug) ?? VIDEOS[0];
    }

    ngAfterViewInit(): void {
        if (!isPlatformBrowser(this.platformId)) return;
        // After the page is on screen (and hydrated) : the page may start the video, or say where it starts
        this.timer = setTimeout(() => {
            this.revealCurrent();
            const at = this.startSecond();
            if (at > 0 && at < this.video.seconds) this.player?.cue(at);
            if (!this.autoplay) return;
            this.player?.play();
            // Played once : the router keeps its state in the history, so a reload or the Back button would play it again.
            // Where the person came from stays : a reload shows the same breadcrumb.
            try {
                const { amPlay, ...state } = history.state ?? {};
                history.replaceState(state, '');
            } catch {
                // a browser which refuses : the video plays again after a reload, nothing worse
            }
        });
    }

    // /videos/<slug>#t=62 : the second the video starts at. ?t=62 is the address of before (Caddy sends it to #t=62 : Google
    // counted each ?t= as a page of its own).
    private startSecond(): number {
        const seconds = new URLSearchParams(location.hash.slice(1)).get('t') ?? new URLSearchParams(location.search).get('t');
        return Number(seconds) || 0;
    }

    ngOnDestroy(): void {
        clearTimeout(this.timer);
    }

    // The side list scrolls (not the page) so that the video on screen is in it, a little below its top
    private revealCurrent(): void {
        const row = this.host.nativeElement.querySelector<HTMLElement>('.wx-panel__list .vc--current');
        const list = row?.closest<HTMLElement>('.wx-panel__list');
        if (!row || !list || list.scrollHeight <= list.clientHeight) return;
        const item = row.closest('li') ?? row;
        const top = item.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop;
        list.scrollTop = Math.max(0, top - list.clientHeight / 3);
    }

    // A chapter, or a time of the transcript : the video plays from there, in view
    seek(seconds: number): void {
        this.player?.play(seconds);
        const stage = document.getElementById('player');
        if (stage && stage.getBoundingClientRect().top < 0) {
            stage.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
        }
    }

    get watched(): boolean {
        return this.progress.done(this.video.slug);
    }

    // How many videos of the side list the visitor finished
    get sideWatched(): number {
        return this.sideVideos().filter(item => this.progress.done(item.slug)).length;
    }

    // How many videos of the course the visitor finished
    get courseWatched(): number {
        const all = this.progress.entries();
        return COURSE_VIDEOS.filter(item => all[item.slug]?.done).length;
    }

    // The part after the one of this video (the end of the side list points to it)
    get nextPart() {
        return this.part ? PARTS[this.part.index + 1] : undefined;
    }

    get sideSeconds(): number {
        return this.sideVideos().reduce((total, item) => total + item.seconds, 0);
    }

    // The slug of the side list : its page
    get sideSlug(): string {
        return this.path()?.slug ?? this.part?.list.slug ?? '';
    }

    // Its page on this website : some are a card of /enterprise (/enterprise#debugger)
    get sitePath(): string {
        return this.video.site?.url.split('#')[0] ?? '';
    }

    get siteFragment(): string | undefined {
        return this.video.site?.url.split('#')[1];
    }

    // "hub", the slug of a playlist, or the part of the video : what the cards of this page pass on
    get cardFrom(): string {
        return this.from() || (this.part ? this.part.list.slug : '');
    }

    isOrigin(origin: VideoPlaylist | 'hub' | undefined): origin is VideoPlaylist {
        return !!origin && origin !== 'hub';
    }

    // "Part 1 · Start here"
    partName(video: VideoEntry): string {
        const part = partOf(video);
        return part ? `Part ${part.index + 1} · ${part.list.name}` : '';
    }

    toggleWatched(): void {
        this.progress.setWatched(this.video.slug, !this.watched, this.video.seconds);
    }

    copyLink(): void {
        const url = SITE_URL + videoPath(this.video.slug);
        const done = () => {
            this.copied = true;
            this.cdr.markForCheck();
            clearTimeout(this.timer);
            this.timer = setTimeout(() => {
                this.copied = false;
                this.cdr.markForCheck();
            }, 1800);
        };
        navigator.clipboard?.writeText(url).then(done, () => undefined);
    }

    videoPath(slug: string): string {
        return videoPath(slug);
    }

    playlistPath(slug: string): string {
        return playlistPath(slug);
    }

    clock(seconds: number): string {
        return clock(seconds);
    }

    minutes(seconds: number): string {
        return minutes(seconds);
    }
}
