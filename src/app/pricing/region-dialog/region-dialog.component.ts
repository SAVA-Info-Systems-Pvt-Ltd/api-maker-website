import { ChangeDetectionStrategy, Component, ElementRef, HostListener, OnDestroy, computed, input, output, signal, viewChild } from '@angular/core';
import { AREAS, MAP_RATIO, REGIONS, VIEWS, place, s3CityOf } from '../pricing-regions';
import type { Region, View } from '../pricing-regions';
import { VPS_KINDS, planPriceIn, usd } from '../pricing.content';
import type { VpsKind } from '../pricing.content';

/**
 * The cities of API Maker Cloud on a map of the world, and in a list under it. A dialog of the browser (showModal) : the page behind it is inert,
 * Escape closes it. A city which is picked goes to the page at once, so its prices are right when the dialog closes.
 */
@Component({
    selector: 'app-region-dialog',
    standalone: true,
    templateUrl: './region-dialog.component.html',
    styleUrl: './region-dialog.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegionDialogComponent implements OnDestroy {
    readonly kind = input.required<VpsKind>();
    readonly region = input.required<Region>();
    readonly picked = output<Region>();

    private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
    // The map and the list are drawn when the dialog is first opened
    readonly drawn = signal(false);

    readonly ratio = MAP_RATIO;
    readonly count = REGIONS.length;
    readonly pins = REGIONS.map(region => ({ region, ...place(region) }));
    readonly groups = AREAS.map(name => ({ name, regions: REGIONS.filter(region => region.area === name) }));
    readonly views = VIEWS;
    readonly view = signal<View>(VIEWS[0]);
    // The city under the pointer, or the one with the focus, in the list or on the map
    readonly over = signal<Region | null>(null);
    readonly kindName = computed(() => VPS_KINDS.find(one => one.id === this.kind())!.name);
    // The city of the line at the foot : the one pointed at, or else the picked one
    readonly told = computed(() => this.over() ?? this.region());
    // Where the map is moved to, in % of its own size : the middle of the view in the middle of its frame, and never past an edge
    readonly moved = computed(() => {
        const { x, y, zoom } = this.view();
        const at = (middle: number) => Math.min(0, Math.max(100 - 100 * zoom, 50 - middle * zoom));
        return `translate(${at(x)}%, ${at(y)}%) scale(${zoom})`;
    });

    private overflow: string | null = null;

    open(): void {
        this.drawn.set(true);
        this.view.set(VIEWS[0]);
        this.over.set(null);
        this.dialog().nativeElement.showModal();
        const { style } = document.documentElement;
        this.overflow = style.overflow;
        style.overflow = 'hidden';
    }

    close(): void {
        this.dialog().nativeElement.close();
    }

    onClosed(): void {
        if (this.overflow === null) return;
        document.documentElement.style.overflow = this.overflow;
        this.overflow = null;
    }

    ngOnDestroy(): void {
        this.onClosed();
    }

    // A click beside the panel is a click on the dialog itself
    @HostListener('click', ['$event'])
    onClick(event: MouseEvent): void {
        if (event.target === this.dialog().nativeElement) this.close();
    }

    has(region: Region): boolean {
        return this.kind() !== 'compute' || region.compute;
    }

    pick(region: Region): void {
        if (this.has(region)) this.picked.emit(region);
    }

    // The lowest price of the kind there
    from(region: Region): string {
        return usd(planPriceIn(VPS_KINDS.find(one => one.id === this.kind())!.first, region.zone));
    }

    storage(region: Region): string {
        return s3CityOf(region).name;
    }
}
