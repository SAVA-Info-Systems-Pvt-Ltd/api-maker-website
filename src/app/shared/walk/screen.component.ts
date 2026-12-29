import { ChangeDetectionStrategy, Component, ElementRef, Input, OnDestroy, afterNextRender, inject, signal } from '@angular/core';
import { whenNear } from '../when-near';
import type { Screen, ScreenMark } from './walk.types';

/**
 * A real screen of API Maker, with numbered marks and what each one is, or a moving picture of it. A moving picture is an
 * animated image, not a <video> : Search Console counts a video on every page which plays one. It starts when it comes on the
 * screen, never for a reader who asked for less motion or to save data, and a button stops it.
 */
@Component({
    selector: 'app-screen',
    standalone: true,
    templateUrl: './screen.component.html',
    styleUrls: ['./screen.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScreenComponent implements OnDestroy {
    @Input({ required: true }) screen!: Screen;
    @Input() sizes = '(max-width: 900px) 92vw, 760px';
    @Input() words = true;      // what each mark is, under the picture : a walk says it beside the picture instead

    readonly playing = signal(false);
    private readonly host: ElementRef<HTMLElement> = inject(ElementRef);
    private cancel?: () => void;

    constructor() {
        afterNextRender(() => {
            if (!this.screen.seconds) return;
            const connection = (navigator as { connection?: { saveData?: boolean } }).connection;
            if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || connection?.saveData) return;
            // A fifth of the screen in : the reader sees it start
            this.cancel = whenNear(this.host.nativeElement, () => this.playing.set(true), '-20% 0px');
        });
    }

    // The number of a mark stands outside its box, so it covers none of the text : right of it, or left where the picture ends.
    // A line as wide as the picture has no room on either side : its number stands in it, at its end.
    side(mark: ScreenMark): 'left' | 'right' | 'in' {
        if (mark.box[0] + mark.box[2] <= 95) return 'right';
        return this.line(mark) && mark.box[0] < 4.5 ? 'in' : 'left';
    }

    // A mark of one line of text : its number stands beside it. A larger one has it on its corner.
    line(mark: ScreenMark): boolean {
        return mark.box[3] * this.screen.h / 100 < 72;
    }

    ngOnDestroy(): void {
        this.cancel?.();
    }

    toggle(): void {
        this.cancel?.();
        this.playing.update(on => !on);
    }
}
