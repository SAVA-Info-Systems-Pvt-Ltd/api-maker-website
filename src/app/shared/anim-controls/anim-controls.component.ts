import { ChangeDetectionStrategy, Component, ElementRef, EventEmitter, HostListener, Input, OnChanges, Output, SimpleChanges, ViewChild, inject } from '@angular/core';
import { ANIM_SPEEDS, ANIM_TRAFFIC, speedLabel } from '../anim-settings';

/**
 * Player bar under an animation : replay, previous and next step, play / pause, speed, and a settings panel
 * (auto-play of the steps, loop, amount of traffic, camera of the full canvas). It only reports what the visitor
 * picks : the parent applies it to its animation and keeps the settings.
 */
@Component({
    selector: 'app-anim-controls',
    standalone: true,
    templateUrl: './anim-controls.component.html',
    styleUrl: './anim-controls.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnimControlsComponent implements OnChanges {
    @Input() playing = true;
    @Input() ended = false;                 // played to its end : play starts it again
    @Input() speed = 1;
    @Input() autoAdvance = true;
    @Input() loop = false;
    @Input() traffic: number | null = 1;    // null : no traffic setting (no background traffic)
    @Input() follow: boolean | null = null; // null : no camera setting (no full canvas, or one without zoom)
    @Input() canExpand = false;             // shows the full canvas button
    @Input() zoomable = false;              // the full canvas zooms : said by the title of its button
    @Input() expanded = false;              // the full canvas is open
    @Input() label = 'Animation';           // names the group for screen readers

    @Output() playChange = new EventEmitter<boolean>();
    @Output() prev = new EventEmitter<void>();
    @Output() next = new EventEmitter<void>();
    @Output() restart = new EventEmitter<void>();
    @Output() speedChange = new EventEmitter<number>();
    @Output() autoAdvanceChange = new EventEmitter<boolean>();
    @Output() loopChange = new EventEmitter<boolean>();
    @Output() trafficChange = new EventEmitter<number>();
    @Output() followChange = new EventEmitter<boolean>();
    @Output() expand = new EventEmitter<boolean>();
    @Output() reset = new EventEmitter<void>();

    readonly speeds = ANIM_SPEEDS;
    readonly trafficLevels = ANIM_TRAFFIC;
    readonly speedLabel = speedLabel;
    settingsOpen = false;

    @ViewChild('speedSelect', { static: true }) private speedSelect?: ElementRef<HTMLSelectElement>;
    private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

    // The selected attribute shows the first speed, also in the server-rendered page. Later speeds are set on the
    // select : once the visitor has picked an option, the browser no longer moves the selection by the attribute.
    ngOnChanges(changes: SimpleChanges): void {
        const select = this.speedSelect?.nativeElement;
        if (select && changes['speed'] && !changes['speed'].firstChange) select.value = String(this.speed);
    }

    get expandTitle(): string {
        if (this.expanded) return 'Exit the full canvas (Esc)';
        return this.zoomable ? 'Open on a full canvas you can zoom' : 'Open on a full canvas';
    }

    get playTitle(): string {
        if (this.playing) return 'Pause';
        return this.ended ? 'Replay' : 'Play';
    }

    toggleSettings(): void {
        this.settingsOpen = !this.settingsOpen;
    }

    onSpeedSelect(event: Event): void {
        const value = Number((event.target as HTMLSelectElement).value);
        if (ANIM_SPEEDS.includes(value)) this.speedChange.emit(value);
    }

    // The panel closes on a click outside of the bar and on Escape
    @HostListener('document:click', ['$event'])
    onDocumentClick(event: MouseEvent): void {
        if (this.settingsOpen && !this.host.nativeElement.contains(event.target as Node)) this.settingsOpen = false;
    }

    @HostListener('keydown.escape', ['$event'])
    onEscape(event: Event): void {
        if (!this.settingsOpen) return;
        event.stopPropagation(); // the full canvas also closes on Escape : the panel goes first
        this.settingsOpen = false;
    }
}
