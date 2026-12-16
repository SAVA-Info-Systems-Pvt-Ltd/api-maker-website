import { ChangeDetectionStrategy, Component, EventEmitter, HostListener, Input, Output } from '@angular/core';
import { ANIM_SPEEDS, ANIM_TRAFFIC, speedLabel } from '../anim-settings';

/**
 * Glass over an animation that played to its end : its last frame stays behind, blurred, and the glass offers to
 * replay it, with the speed and the settings of the player bar. Like the bar, it only reports what the visitor picks.
 */
@Component({
    selector: 'app-anim-end',
    standalone: true,
    templateUrl: './anim-end.component.html',
    styleUrl: './anim-end.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnimEndComponent {
    @Input() speed = 1;
    @Input() autoAdvance = true;
    @Input() loop = false;
    @Input() traffic: number | null = 1;    // null : no traffic setting (no background traffic)
    @Input() follow: boolean | null = null; // null : no camera setting (not on the full canvas)
    @Input() label = 'Animation';           // names the group for screen readers

    @Output() replay = new EventEmitter<void>();
    @Output() closed = new EventEmitter<void>();
    @Output() speedChange = new EventEmitter<number>();
    @Output() autoAdvanceChange = new EventEmitter<boolean>();
    @Output() loopChange = new EventEmitter<boolean>();
    @Output() trafficChange = new EventEmitter<number>();
    @Output() followChange = new EventEmitter<boolean>();

    readonly speeds = ANIM_SPEEDS;
    readonly trafficLevels = ANIM_TRAFFIC;
    readonly speedLabel = speedLabel;

    // The stage under the glass opens the full canvas on a double-click, zooms and pans : not through the glass
    @HostListener('dblclick', ['$event'])
    @HostListener('pointerdown', ['$event'])
    @HostListener('wheel', ['$event'])
    keepFromStage(event: Event): void {
        event.stopPropagation();
    }
}
