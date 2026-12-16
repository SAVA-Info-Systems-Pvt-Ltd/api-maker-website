import { ChangeDetectionStrategy, Component, Input, computed, inject, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { VideoCardComponent } from '../video-card/video-card.component';
import { minutes, playlistPath } from '../video-format';
import { PARTS, type CoursePartView, nextUp } from '../video-lookup';
import { VideoProgressService } from '../video-progress';
import { VideoViewService } from '../video-view';

/**
 * The course, part after part : the header of each part (its number, its name, the numbers of its videos, how much of
 * it the visitor watched) and its videos, as cards or as a list (video-view.ts).
 *
 * `collapsible` : each part opens and closes (the page of all the videos) ; the part of the video to watch next is open,
 * the first one for a new visitor, and "Open all" opens the others. Without it, every part is open (the complete course).
 * The closed parts are in the page too : their links count for search engines.
 */
@Component({
    selector: 'app-course-outline',
    standalone: true,
    imports: [RouterLink, NgTemplateOutlet, VideoCardComponent],
    templateUrl: './course-outline.component.html',
    styleUrl: './course-outline.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CourseOutlineComponent {
    @Input() collapsible = false;
    @Input() from = '';
    // The level of the headings of the parts (h2 on the complete course, h3 in a section of the page of all the videos)
    @Input() level: 2 | 3 = 3;

    readonly parts = PARTS;
    readonly progress = inject(VideoProgressService);
    readonly views = inject(VideoViewService);

    // The video to watch next, and its part : open by default
    readonly next = computed(() => nextUp(this.progress.entries()));
    private readonly defaultOpen = computed(() => {
        const next = this.next()?.video;
        return next ? Math.max(0, PARTS.findIndex(part => part.list.slug === next.playlist)) : 0;
    });
    // What the visitor opened or closed : it wins over the default
    private readonly toggles = signal<Record<number, boolean>>({});

    isOpen(index: number): boolean {
        if (!this.collapsible) return true;
        return this.toggles()[index] ?? index === this.defaultOpen();
    }

    // The <details> says it opened or closed. Only a change made by the visitor is kept : the page setting `open` itself
    // (the default moving once the progress is read) fires the same event.
    toggled(index: number, event: Event): void {
        const open = (event.target as HTMLDetailsElement).open;
        if (open === this.isOpen(index)) return;
        this.toggles.update(all => ({ ...all, [index]: open }));
    }

    get allOpen(): boolean {
        return PARTS.every(part => this.isOpen(part.index));
    }

    openAll(open: boolean): void {
        this.toggles.set(Object.fromEntries(PARTS.map(part => [part.index, open])));
    }

    watchedIn(part: CoursePartView): number {
        const all = this.progress.entries();
        return part.videos.filter(video => all[video.slug]?.done).length;
    }

    percentIn(part: CoursePartView): number {
        return part.videos.length ? (this.watchedIn(part) / part.videos.length) * 100 : 0;
    }

    isNext(part: CoursePartView): boolean {
        return this.next()?.video.playlist === part.list.slug;
    }

    playlistPath(slug: string): string {
        return playlistPath(slug);
    }

    minutes(seconds: number): string {
        return minutes(seconds);
    }
}
