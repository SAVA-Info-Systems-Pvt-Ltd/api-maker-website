import { ChangeDetectionStrategy, Component, Input, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { VIDEO_TOTALS } from '../data/totals';
import { minutes, playlistPath } from '../video-format';
import { COURSE_VIDEOS, PARTS, type CoursePartView, nextUp } from '../video-lookup';
import { VideoProgressService } from '../video-progress';

/**
 * The course on one screen : a line per part (its number, its name, the numbers of its videos, how much of it the
 * visitor watched), the part of the page on screen marked "You are here". Each line opens the page of its part.
 * The pages of a part, of a playlist and of a video end with it : the visitor always sees where they are in the course.
 */
@Component({
    selector: 'app-course-map',
    standalone: true,
    imports: [RouterLink],
    templateUrl: './course-map.component.html',
    styleUrl: './course-map.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CourseMapComponent {
    // The playlist of the part on screen
    @Input() current = '';

    readonly parts = PARTS;
    readonly total = VIDEO_TOTALS.videos;
    readonly length = minutes(VIDEO_TOTALS.seconds);
    readonly progress = inject(VideoProgressService);

    readonly watched = computed(() => {
        const all = this.progress.entries();
        return COURSE_VIDEOS.filter(video => all[video.slug]?.done).length;
    });

    readonly nextPart = computed(() => nextUp(this.progress.entries())?.video.playlist ?? '');

    watchedIn(part: CoursePartView): number {
        const all = this.progress.entries();
        return part.videos.filter(video => all[video.slug]?.done).length;
    }

    percentIn(part: CoursePartView): number {
        return part.videos.length ? (this.watchedIn(part) / part.videos.length) * 100 : 0;
    }

    playlistPath(slug: string): string {
        return playlistPath(slug);
    }

    minutes(seconds: number): string {
        return minutes(seconds);
    }
}
