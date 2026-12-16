import { ChangeDetectionStrategy, Component, Input, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { clock, minutes, thumbSrcset, thumbUrl, videoPath } from '../video-format';
import { VideoNavService, videoLinkState, warmVideo } from '../video-nav';
import { VideoProgressService } from '../video-progress';
import type { VideoEntry } from '../videos.types';

/**
 * A video as a card : its thumbnail, its number in the course, its topic, its title and its length. It opens the page of
 * the video, which starts playing it at once, and tells that page where the person came from (`from` : its breadcrumb).
 *
 * Three looks : a card (grids), `list` a line of a list (the "List" view of the video pages : many videos on one screen),
 * `row` a small line (the side list of a video page, the lists of other pages). `current` marks the one on screen.
 * What the visitor watched of it shows on it : a red line, "2:31 left", or "Watched" (video-progress.ts).
 */
@Component({
    selector: 'app-video-card',
    standalone: true,
    imports: [RouterLink],
    templateUrl: './video-card.component.html',
    styleUrl: './video-card.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VideoCardComponent {
    @Input({ required: true }) video!: VideoEntry;
    @Input() row = false;
    @Input() list = false;
    @Input() current = false;
    @Input() hook = false;      // shows what the video is about, under its title
    @Input() heading = false;   // the title is a heading of the page (h3)
    @Input() note = '';         // a word more, after the topic : the part of the course of a video shown out of it
    @Input() from = '';         // where the person is : "hub", or the slug of a playlist (video-lookup.ts FROM_HUB)
    @Input() sizes = '(max-width: 576px) 92vw, (max-width: 992px) 46vw, 380px';

    readonly progress = inject(VideoProgressService);
    readonly nav = inject(VideoNavService);

    get state(): Record<string, unknown> {
        return videoLinkState(this.from);
    }

    get watched(): boolean {
        return this.progress.done(this.video.slug);
    }

    get percent(): number {
        return this.progress.percent(this.video.slug);
    }

    // "1:40" : where a video started and not finished goes on
    get resume(): string {
        const at = this.progress.resumeAt(this.video.slug);
        return at > 0 && this.percent > 0 ? clock(at) : '';
    }

    // "2:31 left" of a video started and not finished
    get left(): string {
        const left = this.progress.left(this.video.slug);
        return this.percent > 0 && left > 0 ? `${clock(left)} left` : '';
    }

    get path(): string {
        return videoPath(this.video.slug);
    }

    // A finger or the mouse is down on it : what its page needs starts loading, before the click
    warm(): void {
        if (!this.current) warmVideo(this.video.slug);
    }

    // Its page is loading : the person clicked it
    get opening(): boolean {
        return this.nav.target() === this.path;
    }

    get small(): string {
        return thumbUrl(this.video.slug, true);
    }

    get srcset(): string {
        return thumbSrcset(this.video.slug);
    }

    get length(): string {
        return clock(this.video.seconds);
    }

    get readLength(): string {
        return minutes(this.video.seconds);
    }
}
