import { ChangeDetectionStrategy, ChangeDetectorRef, Component, afterNextRender, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FooterComponent } from '../../footer/footer.component';
import { prefersReducedMotion } from '../../shared/canvas-loop';
import { ENTERPRISE } from '../../shared/editions';
import { SITE_URL, SeoService } from '../../shared/seo.service';
import { SHORT } from '../data/catalog';
import { VIDEO_TOTALS } from '../data/totals';
import { CourseOutlineComponent } from '../course-outline/course-outline.component';
import { VideoCardComponent } from '../video-card/video-card.component';
import { clock, minutes, playlistPath, videoPath } from '../video-format';
import { COURSE_VIDEOS, ENTERPRISE_VIDEO_LIST, FROM_HUB, PARTS, UPGRADE_PLAYLIST, findPlaylist, findVideo, findVideos, nextUp, partOf } from '../video-lookup';
import { VideoNavService, prefetchWatchPage, videoLinkState } from '../video-nav';
import { VideoPlayerComponent } from '../video-player/video-player.component';
import { VideoProgressService } from '../video-progress';
import { VideoViewService, VideoViewToggleComponent } from '../video-view';
import type { VideoEntry } from '../videos.types';

/**
 * /videos : the library of the channel, as one course. The trailer and the way in ("Start the course", or "Continue" for a
 * visitor who watched videos before), the progress of that visitor (video-progress.ts : kept in this browser), then the
 * course : every video once, numbered, in parts that open and close, as cards or as a list (video-view.ts), with a search.
 * Then the Short and the way from API Maker 3.
 *
 * The videos of API Maker Enterprise are not here : they start from /enterprise. A search which finds some of them says so, with
 * a link to that page.
 */
@Component({
    selector: 'app-videos-hub',
    standalone: true,
    imports: [RouterLink, FooterComponent, VideoPlayerComponent, VideoCardComponent, CourseOutlineComponent, VideoViewToggleComponent],
    templateUrl: './videos-hub.component.html',
    styleUrl: './videos-hub.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VideosHubComponent {
    readonly featured = findVideo('trailer') ?? COURSE_VIDEOS[0];
    readonly upgrade = findPlaylist(UPGRADE_PLAYLIST);
    readonly upgradeVideos = findVideos(this.upgrade?.videos ?? []);
    readonly short = SHORT;
    readonly totals = { videos: VIDEO_TOTALS.videos, length: minutes(VIDEO_TOTALS.seconds), parts: PARTS.length };
    readonly from = FROM_HUB;
    readonly upgradeFrom = UPGRADE_PLAYLIST;
    readonly progress = inject(VideoProgressService);
    readonly views = inject(VideoViewService);
    readonly nav = inject(VideoNavService);

    // The video to watch now : the first one for a new visitor
    readonly next = computed(() => nextUp(this.progress.entries()));

    readonly watchedCount = computed(() => {
        const all = this.progress.entries();
        return COURSE_VIDEOS.filter(video => all[video.slug]?.done).length;
    });

    readonly anyProgress = computed(() => {
        const all = this.progress.entries();
        return COURSE_VIDEOS.some(video => !!all[video.slug]);
    });

    // Videos of the course left half-way, the latest first, but the one to watch next : three at most
    readonly started = computed(() => {
        const all = this.progress.entries();
        const next = this.next()?.video.slug;
        return COURSE_VIDEOS
            .filter(({ slug }) => all[slug] && !all[slug].done && all[slug].t >= 5 && slug !== next)
            .sort((a, b) => all[b.slug].at - all[a.slug].at)
            .slice(0, 3);
    });

    // The search : every video, by its title, its topic, what it shows, its part or its number
    query = '';
    shown: VideoEntry[] = [];
    // How many videos of API Maker Enterprise have the words too : one line under the results, with a link to its page
    enterpriseHits = 0;
    readonly enterprisePath = ENTERPRISE.path;

    private readonly index = new Map(COURSE_VIDEOS.map(video => [video.slug, searchText(video)]));
    private readonly enterpriseIndex = ENTERPRISE_VIDEO_LIST.map(video => ` ${normalize([video.title, video.label, video.hook].join(' '))} `);
    private readonly cdr = inject(ChangeDetectorRef);

    constructor() {
        // The page of a video is the next one : its code loads while the visitor reads this one
        afterNextRender(() => prefetchWatchPage());
        const total = this.totals;
        inject(SeoService).set({
            title: 'API Maker Videos – Intro, Full Demo and the Complete Course',
            description: `${total.videos} videos on API Maker v4, ${total.length} in all: intro, full demo and a course on databases, APIs, security, testing and Launchpad.`,
            path: '/videos',
            crumbs: [{ name: 'Videos', path: '/videos' }],
            jsonLd: [{
                '@type': 'ItemList',
                '@id': `${SITE_URL}/videos#videos`,
                name: 'API Maker videos',
                numberOfItems: COURSE_VIDEOS.length,
                itemListOrder: 'https://schema.org/ItemListOrderAscending',
                itemListElement: COURSE_VIDEOS.map(video => ({
                    '@type': 'ListItem',
                    position: video.number,
                    url: SITE_URL + videoPath(video.slug),
                    name: video.title,
                })),
            }],
        });
    }

    get watchedPercent(): number {
        return (this.watchedCount() / this.totals.videos) * 100;
    }

    get roundPercent(): number {
        return Math.round(this.watchedPercent);
    }

    // "Part 2 · Databases & schemas"
    partName(video: VideoEntry): string {
        const part = partOf(video);
        return part ? `Part ${part.index + 1} · ${part.list.name}` : '';
    }

    linkState(from = this.from): Record<string, unknown> {
        return videoLinkState(from);
    }

    playlistPath(slug: string): string {
        return playlistPath(slug);
    }

    videoPath(slug: string): string {
        return videoPath(slug);
    }

    clock(seconds: number): string {
        return clock(seconds);
    }

    forgetProgress(): void {
        if (confirm('Forget which videos you watched, and where you stopped in each one?')) this.progress.forget();
    }

    search(value: string): void {
        this.query = value;
        const words = normalize(value).split(' ').filter(Boolean);
        const has = (text: string) => words.length > 0 && words.every(word => matches(text, word));
        this.shown = COURSE_VIDEOS.filter(video => has(this.index.get(video.slug)!));
        this.enterpriseHits = this.enterpriseIndex.filter(has).length;
        this.cdr.markForCheck();
    }

    // Link to a section of this page. A plain "#id" would resolve against <base href="/"> and open the home page.
    jumpTo(event: MouseEvent, id: string): void {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        document.getElementById(id)?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    }
}

function normalize(text: string): string {
    return text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9#+.]+/g, ' ').trim();
}

// What a search looks in : the number, the title, the topic, what the video shows and the names of its playlists
function searchText(video: VideoEntry): string {
    const lists = video.playlists.map(slug => findPlaylist(slug)?.name ?? '').join(' ');
    return ` ${video.number} #${video.number} ${normalize([video.title, video.label, video.hook, lists].join(' '))} `;
}

// A word of the search is a part of a word of the text ("sql" finds MySQL) ; a number is a whole word ("41" finds video
// 41, not 141)
function matches(text: string, word: string): boolean {
    return /^\d+$/.test(word) ? text.includes(` ${word} `) : text.includes(word);
}
