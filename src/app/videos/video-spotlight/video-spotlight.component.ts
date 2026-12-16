import { ChangeDetectionStrategy, Component, Input, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { VideoCardComponent } from '../video-card/video-card.component';
import { VideoNavService } from '../video-nav';
import { VideoPlayerComponent } from '../video-player/video-player.component';
import type { VideoEntry } from '../videos.types';

/**
 * A video in a section of a page : it plays on the left, with a title, a few words and more videos of the topic on the
 * right. The page gives the videos it shows (constants of the catalog), so it carries those only.
 */
@Component({
    selector: 'app-video-spotlight',
    standalone: true,
    imports: [RouterLink, VideoPlayerComponent, VideoCardComponent],
    templateUrl: './video-spotlight.component.html',
    styleUrl: './video-spotlight.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VideoSpotlightComponent {
    @Input({ required: true }) video!: VideoEntry;
    @Input() more: VideoEntry[] = [];
    @Input() kicker = 'Watch it';
    @Input() heading = '';      // the title of the section : the title of the video when empty
    @Input() text = '';         // a few words : what the video shows when empty
    @Input() link?: { label: string; path: string };

    // Its link opens a video page, which starts at its top once it is there (video-nav.ts)
    readonly nav = inject(VideoNavService);
}
