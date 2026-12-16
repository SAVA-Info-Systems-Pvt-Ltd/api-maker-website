import { ChangeDetectionStrategy, Component, afterNextRender, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FooterComponent } from '../../footer/footer.component';
import { ENTERPRISE, ENTERPRISE_VIDEOS_PATH } from '../../shared/editions';
import { SITE_URL, SeoService } from '../../shared/seo.service';
import { ENTERPRISE_TOTALS, VIDEO_TOTALS } from '../../videos/data/totals';
import { VideoCardComponent } from '../../videos/video-card/video-card.component';
import { clock, minutes, videoPath } from '../../videos/video-format';
import { ENTERPRISE_PARTS, ENTERPRISE_VIDEO_LIST, EnterprisePartView, nextUp } from '../../videos/video-lookup';
import { VideoNavService, prefetchWatchPage, videoLinkState } from '../../videos/video-nav';
import { VideoPlayerComponent } from '../../videos/video-player/video-player.component';
import { VideoProgressService } from '../../videos/video-progress';
import { VideoViewService, VideoViewToggleComponent } from '../../videos/video-view';
import { PagePart, PartBarComponent } from '../part-bar/part-bar.component';

/**
 * /enterprise/videos : the series of API Maker Enterprise (videos/enterprise-series.ts), apart from the course of /videos and
 * in its look : a video to start with, what this visitor watched, then every video by part, as cards or as a list.
 */
@Component({
    selector: 'app-enterprise-videos',
    standalone: true,
    imports: [RouterLink, FooterComponent, PartBarComponent, VideoCardComponent, VideoPlayerComponent, VideoViewToggleComponent],
    templateUrl: './enterprise-videos.component.html',
    styleUrls: [
        '../../features/features.component.scss',       // the tokens of the bar of links
        '../../videos/videos-hub/videos-hub.component.scss',
        '../../videos/course-outline/course-outline.component.scss',
        './enterprise-videos.component.scss',
    ],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EnterpriseVideosComponent {
    readonly home = ENTERPRISE.path;
    readonly path = ENTERPRISE_VIDEOS_PATH;
    readonly featured = ENTERPRISE_VIDEO_LIST[0];
    readonly parts = ENTERPRISE_PARTS;
    readonly links: PagePart[] = ENTERPRISE_PARTS.map(({ part }) => ({ id: part.id, name: part.name, icon: part.icon, color: `var(--vx-${part.tone})` }));
    readonly totals = { videos: ENTERPRISE_TOTALS.videos, length: minutes(ENTERPRISE_TOTALS.seconds), parts: ENTERPRISE_TOTALS.parts };
    readonly course = { videos: VIDEO_TOTALS.videos, length: minutes(VIDEO_TOTALS.seconds) };

    readonly progress = inject(VideoProgressService);
    readonly views = inject(VideoViewService);
    readonly nav = inject(VideoNavService);

    // The video to go on with : the first one for a new visitor
    readonly next = computed(() => nextUp(this.progress.entries(), ENTERPRISE_VIDEO_LIST));
    readonly watched = computed(() => {
        const all = this.progress.entries();
        return ENTERPRISE_VIDEO_LIST.filter(video => all[video.slug]?.done).length;
    });
    readonly anyProgress = computed(() => {
        const all = this.progress.entries();
        return ENTERPRISE_VIDEO_LIST.some(video => !!all[video.slug]);
    });

    readonly minutes = minutes;
    readonly clock = clock;
    readonly videoPath = videoPath;
    readonly linkState = videoLinkState();

    constructor() {
        afterNextRender(() => prefetchWatchPage());
        inject(SeoService).set({
            title: 'API Maker Enterprise Videos: AI, Languages, Backups',
            description: `${this.totals.videos} videos on API Maker Enterprise, ${this.totals.length} in all: AI Assistant, MCP, 8 languages, debugger, backups, indexes and analytics.`,
            path: ENTERPRISE_VIDEOS_PATH,
            crumbs: [{ name: 'Enterprise', path: ENTERPRISE.path }, { name: 'Videos', path: ENTERPRISE_VIDEOS_PATH }],
            jsonLd: [{
                '@type': 'ItemList',
                name: 'API Maker Enterprise videos',
                numberOfItems: ENTERPRISE_VIDEO_LIST.length,
                itemListOrder: 'https://schema.org/ItemListOrderAscending',
                itemListElement: ENTERPRISE_VIDEO_LIST.map(video => ({
                    '@type': 'ListItem', position: video.number, url: SITE_URL + videoPath(video.slug), name: video.title,
                })),
            }],
        });
    }

    get percent(): number {
        return Math.round((this.watched() / this.totals.videos) * 100);
    }

    watchedIn(view: EnterprisePartView): number {
        const all = this.progress.entries();
        return view.videos.filter(video => all[video.slug]?.done).length;
    }

    isNext(view: EnterprisePartView): boolean {
        return view.videos.some(video => video.slug === this.next()?.video.slug);
    }

    note(slug: string): string {
        const up = this.next();
        if (!this.anyProgress() || up?.video.slug !== slug) return '';
        return up.resume ? 'Resume here' : 'Up next';
    }

    toTop(): void {
        if (typeof document !== 'undefined') document.body.scrollTop = document.documentElement.scrollTop = 0;
    }
}
