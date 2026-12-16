import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { VIDEO_TOTALS } from '../../videos/data/totals';
import { V_FIRST_API_QUICK_START } from '../../videos/data/videos/first-api-quick-start';
import { V_FULL_DEMO } from '../../videos/data/videos/full-demo';
import { V_HOW_API_MAKER_WORKS } from '../../videos/data/videos/how-api-maker-works';
import { V_TRAILER } from '../../videos/data/videos/trailer';
import { VideoCardComponent } from '../../videos/video-card/video-card.component';
import { minutes } from '../../videos/video-format';
import { VideoNavService } from '../../videos/video-nav';
import { VideoPlayerComponent } from '../../videos/video-player/video-player.component';

/*
 * See it work : the trailer plays here, then three ways to go deeper and the whole library (/videos). The trailer, not "What is
 * API Maker?" : that one still says that a server needs a license (it was made before API Maker became open source).
 * It imports these four videos only (src/app/videos/data/videos), not the catalog : the home page stays light.
 */
@Component({
    selector: 'app-home-videos',
    standalone: true,
    imports: [RouterLink, VideoPlayerComponent, VideoCardComponent],
    templateUrl: './home-videos.component.html',
    styleUrl: './home-videos.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeVideosComponent {
    readonly intro = V_TRAILER;
    readonly deeper = [V_FULL_DEMO, V_HOW_API_MAKER_WORKS, V_FIRST_API_QUICK_START];
    readonly total = VIDEO_TOTALS.videos;
    readonly length = minutes(VIDEO_TOTALS.seconds);
    // Its links open the video pages, which start at their top once they are there (video-nav.ts)
    readonly nav = inject(VideoNavService);
}
