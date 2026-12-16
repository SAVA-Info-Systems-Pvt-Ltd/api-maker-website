import {
    AfterViewInit, ChangeDetectionStrategy, Component, DestroyRef, ElementRef, EventEmitter, Input, NgZone, Output, PLATFORM_ID, inject, signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { prefersReducedMotion } from '../../shared/canvas-loop';

export interface PagePart {
    id: string;         // the id of the part in the page
    name: string;
    icon: string;       // Font Awesome class
    color?: string;     // a CSS colour : var(--fo-data). The accent of the page without it
}

/**
 * The bar of links over the long lists of the pages of Enterprise : one for each part, the part on screen marked. It stays in
 * sight under the menu. What the page puts inside it shows under the links (the names of the columns of the comparison).
 */
@Component({
    selector: 'app-part-bar',
    standalone: true,
    templateUrl: './part-bar.component.html',
    styleUrl: './part-bar.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PartBarComponent implements AfterViewInit {
    @Input({ required: true }) parts!: PagePart[];
    @Input({ required: true }) path!: string;       // the address of the page : a link opens its part in a new tab too
    @Input() label = 'Parts of this page';
    // A link was used : the page shows every part again (its search may hide one), then the bar goes to it
    @Output() readonly choose = new EventEmitter<string>();

    readonly current = signal('');

    private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
    private readonly host: ElementRef<HTMLElement> = inject(ElementRef);
    private readonly zone = inject(NgZone);
    private readonly destroyRef = inject(DestroyRef);
    private frame = 0;

    ngAfterViewInit(): void {
        if (!this.browser) return;
        const onScroll = () => {
            if (!this.frame) this.frame = requestAnimationFrame(() => this.follow());
        };
        this.zone.runOutsideAngular(() => window.addEventListener('scroll', onScroll, { passive: true }));
        this.destroyRef.onDestroy(() => {
            cancelAnimationFrame(this.frame);
            window.removeEventListener('scroll', onScroll);
        });
    }

    // The last part whose top passed a third of the screen is the one being read
    private follow(): void {
        this.frame = 0;
        const line = window.innerHeight * 0.35;
        let id = '';
        for (const part of this.parts) {
            const box = document.getElementById(part.id)?.getBoundingClientRect();
            if (box && box.top < line) id = box.bottom > 0 ? part.id : '';
        }
        if (id === this.current()) return;
        this.zone.run(() => this.current.set(id));
        // Its link in sight too : on a phone the bar is longer than the screen. Above the first part, the bar shows its start
        const list = this.host.nativeElement.querySelector('ul');
        if (!list || list.scrollWidth <= list.clientWidth) return;
        const link = id ? list.querySelector<HTMLElement>(`[data-part="${id}"]`) : null;
        list.scrollTo({ left: link ? link.offsetLeft - list.offsetLeft - 24 : 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    }

    // Its href stays for a new tab : a plain "#id" would open the home page (<base href="/">)
    jump(event: MouseEvent, id: string): void {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        this.choose.emit(id);
        setTimeout(() => showPart(id));
    }
}

/** Brings a part of the page on screen : to its top, or to the middle for a card */
export function showPart(id: string, block: 'start' | 'center' = 'start'): void {
    document.getElementById(id)?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block });
}
