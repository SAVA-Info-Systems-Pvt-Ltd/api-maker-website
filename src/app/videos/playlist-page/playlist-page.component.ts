import { ChangeDetectionStrategy, Component, afterNextRender, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { findFeature, type FeatureLink } from '../../features/features';
import { FooterComponent } from '../../footer/footer.component';
import { SITE_URL, SeoService } from '../../shared/seo.service';
import { PLAYLISTS } from '../data/catalog';
import { CourseMapComponent } from '../course-map/course-map.component';
import { CourseOutlineComponent } from '../course-outline/course-outline.component';
import { VideoCardComponent } from '../video-card/video-card.component';
import { minutes, playlistPath, playlistTitle, shorten, thumbSrcset, thumbUrl, videoPath } from '../video-format';
import { COURSE_PLAYLIST, COURSE_VIDEOS, PARTS, type CoursePartView, findPlaylist, findVideos, nextUp, partOf, partOfPlaylist } from '../video-lookup';
import { VideoNavService, prefetchWatchPage, videoLinkState } from '../video-nav';
import { VideoProgressService } from '../video-progress';
import { VideoViewService, VideoViewToggleComponent } from '../video-view';
import type { VideoEntry, VideoPlaylist } from '../videos.types';

// The feature pages of a topic playlist : the page that explains in words what its videos show
const PLAYLIST_FEATURES: Record<string, string[]> = {
    'databases': ['auto-generated-apis-from-database', 'database-installer', 'database-migrations'],
    'generated-apis': ['auto-generated-apis-from-database', 'schema-validation', 'master-save'],
    'custom-apis': ['custom-api', 'hooks', 'utility-classes'],
    'realtime': ['websockets', 'events-management', 'schedule'],
    'security': ['security', 'access-management', 'secrets-management', 'single-sign'],
    'performance': ['automatic-caching', 'sqlite-store'],
    'testing': ['inbuilt-testing'],
    'developer-workflow': ['git-deployment', 'developer-tools'],
    'production': ['monitoring', 'secure-sandbox'],
    'ssr-websites': ['ssr-websites'],
};

// What search engines show of a playlist, when its own title and description do not say what people search for. The
// SSR playlist is what Google shows for "ssr website" (7,383 times in 3 months, 0.4% clicked, Search Console 10 Dec 2026).
// The intro is the first sentence of the page, before the description. Its facts : the page /ssr-websites.
// `count` and `length` are those of the playlist ("4", "27 min"), so the words follow the videos.
const PLAYLIST_SEO: Record<string, { title: (count: number) => string; description: (count: number, length: string) => string; intro: string }> = {
    'ssr-websites': {
        title: count => `SSR Website Tutorial in ${count} Videos – API Maker`,
        description: (count, length) => 'Build an SSR website step by step: server-rendered pages in TSX, loaders, forms and sign-in, '
            + `page cache and SEO, and a whole storefront. ${count} videos, ${length}.`,
        intro: 'An SSR (server-side rendered) website builds each page on the server and sends finished HTML to the browser.',
    },
};

/**
 * /videos/playlists/<slug> : a playlist, as a part of the course. Three kinds :
 *   - a part ("Start here" and each topic) : its place in the course (Part 2 of 12, videos 10 to 16), its videos, the
 *     videos of the topic that are in other parts ("Also in this topic"), and the parts before and after it ;
 *   - the complete course : every video, part after part ;
 *   - a playlist across parts (the upgrade from API Maker 3) : its videos, each with its part.
 * Every video shows its number in the course. "Play" opens the first video, or "Continue" the first one the visitor has
 * not finished (video-progress.ts). The videos are cards or a list (video-view.ts). One component for every playlist :
 * its route gives the slug.
 */
@Component({
    selector: 'app-playlist-page',
    standalone: true,
    imports: [RouterLink, FooterComponent, VideoCardComponent, CourseOutlineComponent, CourseMapComponent, VideoViewToggleComponent],
    templateUrl: './playlist-page.component.html',
    styleUrl: './playlist-page.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlaylistPageComponent {
    readonly list: VideoPlaylist;
    readonly kind: 'part' | 'course' | 'playlist';
    readonly part?: CoursePartView;
    readonly prevPart?: CoursePartView;
    readonly nextPart?: CoursePartView;
    // The videos of the page, in order : of the part, of the course, or of the playlist
    readonly videos: VideoEntry[];
    // A part : the videos of its topic that are in other parts
    readonly extras: VideoEntry[];
    readonly others: VideoPlaylist[];
    readonly partCount = PARTS.length;
    readonly length: string;
    readonly features: FeatureLink[];
    readonly intro: string;
    readonly progress = inject(VideoProgressService);
    readonly views = inject(VideoViewService);
    readonly nav = inject(VideoNavService);

    constructor() {
        // The page of a video is the next one : its code loads while the visitor reads this one
        afterNextRender(() => prefetchWatchPage());
        const slug = inject(ActivatedRoute).snapshot.data['playlist'] as string;
        this.list = findPlaylist(slug) ?? PLAYLISTS[0];
        this.part = partOfPlaylist(this.list.slug);
        this.kind = this.part ? 'part' : this.list.slug === COURSE_PLAYLIST ? 'course' : 'playlist';
        if (this.part) {
            this.videos = this.part.videos;
            this.extras = findVideos(this.list.videos).filter(video => video.playlist !== this.list.slug);
            this.prevPart = PARTS[this.part.index - 1];
            this.nextPart = PARTS[this.part.index + 1];
        } else {
            this.videos = this.kind === 'course' ? COURSE_VIDEOS : findVideos(this.list.videos);
            this.extras = [];
        }
        this.length = minutes(this.videos.reduce((total, video) => total + video.seconds, 0));
        this.features = (PLAYLIST_FEATURES[this.list.slug] ?? [])
            .map(feature => findFeature(feature)).filter((feature): feature is FeatureLink => !!feature);
        // The playlists which are not a part : the course map lists the parts
        this.others = PLAYLISTS.filter(list => !partOfPlaylist(list.slug) && list.slug !== this.list.slug);

        const url = SITE_URL + playlistPath(this.list.slug);
        const seo = PLAYLIST_SEO[this.list.slug];
        const listed = [...this.videos, ...this.extras];
        this.intro = seo?.intro ?? '';
        inject(SeoService).set({
            title: seo ? seo.title(this.videos.length) : playlistTitle(this.list.title),
            description: seo ? seo.description(this.videos.length, this.length) : shorten(`${this.videos.length} videos, ${this.length}. ${this.list.description}`, 160),
            path: playlistPath(this.list.slug),
            crumbs: [{ name: 'Videos', path: '/videos' }, { name: this.list.name, path: playlistPath(this.list.slug) }],
            jsonLd: [{
                '@type': 'ItemList',
                '@id': `${url}#videos`,
                name: this.list.title,
                description: this.list.description,
                numberOfItems: listed.length,
                itemListOrder: 'https://schema.org/ItemListOrderAscending',
                itemListElement: listed.map((video, i) => ({
                    '@type': 'ListItem',
                    position: i + 1,
                    url: SITE_URL + videoPath(video.slug),
                    name: video.title,
                })),
            }],
        });
    }

    get from(): string {
        return this.list.slug;
    }

    // How many of its videos the visitor finished
    get watched(): number {
        return this.videos.filter(video => this.progress.done(video.slug)).length;
    }

    get watchedPercent(): number {
        return this.videos.length ? (this.watched / this.videos.length) * 100 : 0;
    }

    // Where to go on : the next video of the course when it is on this page (one left half-way, or the one after the last
    // one finished), else the first video not finished, in order (all finished : the first one again)
    get resume(): VideoEntry | undefined {
        const up = nextUp(this.progress.entries())?.video;
        if (up && this.videos.some(video => video.slug === up.slug)) return up;
        return this.videos.find(video => !this.progress.done(video.slug)) ?? this.videos[0];
    }

    // Something of this playlist was watched
    get started(): boolean {
        return this.videos.some(video => !!this.progress.of(video.slug));
    }

    // "Part 1 · Start here" : the part of a video shown out of its part
    partName(video: VideoEntry): string {
        const part = partOf(video);
        return part ? `Part ${part.index + 1} · ${part.list.name}` : '';
    }

    get linkState(): Record<string, unknown> {
        return videoLinkState(this.from);
    }

    videoPath(slug: string): string {
        return videoPath(slug);
    }

    playlistPath(slug: string): string {
        return playlistPath(slug);
    }

    thumb(slug: string, small = false): string {
        return thumbUrl(slug, small);
    }

    srcset(slug: string): string {
        return thumbSrcset(slug);
    }

    minutes(seconds: number): string {
        return minutes(seconds);
    }
}
