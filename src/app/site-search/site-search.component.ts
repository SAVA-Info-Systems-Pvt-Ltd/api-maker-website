import { NgClass } from '@angular/common';
import {
    AfterViewInit, Component, ElementRef, EventEmitter, Input, NgZone, OnChanges, OnDestroy, OnInit, Output, SimpleChanges,
    ViewChild, inject,
} from '@angular/core';
import { Router } from '@angular/router';
import { SITE_PAGES } from './site-pages';
import { isOutside, plain, search } from './site-search';
import type { Found, FoundGroup, SitePage } from './site-search.types';

// The pages shown before anything is typed : where most visitors go.
const SUGGESTED = ['/features', '/download', '/videos', '/architectures', '/benchmarks', '/compare/supabase', 'https://docs.apimaker.dev'];
const RECENT_KEY = 'am-site-search-recent';
const MOST_RECENT = 4;
const DOCS_SEARCH = 'https://docs.apimaker.dev/?q=';

/*
 * The search of every page of the site : ⌘K or Ctrl+K anywhere, or the button of the navbar (navbar.component.ts, which
 * loads this component when the search is first asked for). A dialog of the browser (showModal) : drawn over the whole
 * page, the page behind it inert, Escape closes it. ↑ ↓ choose a page, Enter opens it (⌘ or Ctrl : in a new tab).
 */
@Component({
    selector: 'app-site-search',
    standalone: true,
    imports: [NgClass],
    templateUrl: './site-search.component.html',
    styleUrl: './site-search.component.scss',
})
export class SiteSearchComponent implements OnInit, AfterViewInit, OnChanges, OnDestroy {
    /** Whether the dialog is open : the navbar sets it, the dialog says when it closed. */
    @Input() open = false;
    @Output() closed = new EventEmitter<void>();

    @ViewChild('dialog', { static: true }) dialog!: ElementRef<HTMLDialogElement>;
    @ViewChild('input', { static: true }) input!: ElementRef<HTMLInputElement>;
    @ViewChild('list', { static: true }) list!: ElementRef<HTMLElement>;

    private readonly router = inject(Router);
    private readonly zone = inject(NgZone);

    readonly count = SITE_PAGES.length;
    readonly isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);
    query = '';
    groups: FoundGroup[] = [];
    /** Every page shown, in the order of the keys ↑ ↓. */
    flat: Found[] = [];
    active = 0;
    private returnFocus: HTMLElement | null = null;
    private lockedStyle: { overflow: string; paddingRight: string } | null = null;

    ngOnInit(): void {
        this.show();
    }

    ngAfterViewInit(): void {
        // Loaded because the search was asked for : opened once this first view is checked.
        if (this.open) Promise.resolve().then(() => this.openDialog());
    }

    ngOnChanges(changes: SimpleChanges): void {
        if (!changes['open'] || changes['open'].firstChange) return;
        if (this.open) this.openDialog();
        else this.closeDialog();
    }

    ngOnDestroy(): void {
        this.unlockScroll();
    }

    // ── Open and close ───────────────────────────────────────────────────────────────────────────────────────────────

    private openDialog(): void {
        const dialog = this.dialog.nativeElement;
        if (dialog.open) return;
        this.returnFocus = document.activeElement as HTMLElement | null;
        this.query = '';
        this.show();
        dialog.showModal();
        this.lockScroll();
        this.input.nativeElement.focus();
    }

    private closeDialog(): void {
        const dialog = this.dialog.nativeElement;
        if (dialog.open) dialog.close();
    }

    /** The dialog closed (Escape, a page chosen, the backdrop) : the navbar is told, the focus goes back. */
    onClosed(): void {
        this.unlockScroll();
        this.returnFocus?.focus?.({ preventScroll: true });
        this.returnFocus = null;
        this.closed.emit();
    }

    /** A click on the backdrop (the dialog itself, around its panel) closes it. */
    onDialogClick(event: MouseEvent): void {
        if (event.target === this.dialog.nativeElement) this.closeDialog();
    }

    close(): void {
        this.closeDialog();
    }

    /** The page does not scroll behind the dialog ; the room of its scrollbar is kept, so nothing moves. */
    private lockScroll(): void {
        const root = document.documentElement;
        if (this.lockedStyle) return;
        const scrollbar = window.innerWidth - root.clientWidth;
        this.lockedStyle = { overflow: root.style.overflow, paddingRight: root.style.paddingRight };
        root.style.overflow = 'hidden';
        if (scrollbar > 0) root.style.paddingRight = `${scrollbar}px`;
    }

    private unlockScroll(): void {
        if (!this.lockedStyle || typeof document === 'undefined') return;
        document.documentElement.style.overflow = this.lockedStyle.overflow;
        document.documentElement.style.paddingRight = this.lockedStyle.paddingRight;
        this.lockedStyle = null;
    }

    // ── What is shown ────────────────────────────────────────────────────────────────────────────────────────────────

    onInput(value: string): void {
        this.query = value;
        this.show();
    }

    clear(): void {
        this.query = '';
        this.show();
        this.input.nativeElement.focus();
    }

    /** The pages for what is typed ; nothing typed : the pages opened last, and the suggested ones. */
    private show(): void {
        if (this.query.trim()) {
            this.groups = search(SITE_PAGES, this.query);
        } else {
            const recent = this.recent();
            const suggested = SUGGESTED.map(path => SITE_PAGES.find(page => page.path === path))
                .filter((page): page is SitePage => !!page && !recent.includes(page));
            this.groups = [
                ...(recent.length ? [{ name: 'Recent', items: recent.map(plain) }] : []),
                { name: 'Suggested', items: suggested.map(plain) },
            ];
        }
        this.flat = this.groups.flatMap(group => group.items);
        this.active = 0;
        if (this.list) this.list.nativeElement.scrollTop = 0;
    }

    indexOf(found: Found): number {
        return this.flat.indexOf(found);
    }

    isOutside(page: SitePage): boolean {
        return isOutside(page);
    }

    get docsSearch(): string {
        return DOCS_SEARCH + encodeURIComponent(this.query.trim());
    }

    // ── Keys and choices ─────────────────────────────────────────────────────────────────────────────────────────────

    onKeydown(event: KeyboardEvent): void {
        if (event.isComposing) return;
        switch (event.key) {
            case 'ArrowDown':
                event.preventDefault();
                this.move(1);
                break;
            case 'ArrowUp':
                event.preventDefault();
                this.move(-1);
                break;
            case 'Home':
                if (!this.query) { event.preventDefault(); this.select(0); }
                break;
            case 'End':
                if (!this.query) { event.preventDefault(); this.select(this.flat.length - 1); }
                break;
            case 'Enter': {
                const found = this.flat[this.active];
                if (!found) return;
                event.preventDefault();
                this.choose(found.page, event.metaKey || event.ctrlKey);
                break;
            }
        }
    }

    private move(step: number): void {
        if (!this.flat.length) return;
        this.select((this.active + step + this.flat.length) % this.flat.length);
    }

    /** The row under the pointer is the one Enter opens. */
    hover(index: number): void {
        if (index !== this.active) this.active = index;
    }

    select(index: number): void {
        if (index < 0 || index >= this.flat.length) return;
        this.active = index;
        // The row chosen with the keys stays in view.
        this.zone.runOutsideAngular(() => requestAnimationFrame(() => {
            this.list.nativeElement.querySelector(`#site-search-item-${index}`)?.scrollIntoView({ block: 'nearest' });
        }));
    }

    /** A row clicked : a plain click opens the page here ; with ⌘, Ctrl, Shift or the middle button the browser opens the
     *  link itself (a new tab, a new window) and the dialog stays. */
    onItemClick(event: MouseEvent, page: SitePage): void {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        this.choose(page, false);
    }

    /** Opens a page : here (a page of the site) or in a new tab (the docs, or asked for). */
    choose(page: SitePage, newTab: boolean): void {
        this.remember(page);
        if (isOutside(page) || newTab) {
            window.open(isOutside(page) ? page.path : new URL(page.path, location.origin).href, '_blank', 'noopener');
            if (!newTab) this.closeDialog();
            return;
        }
        this.closeDialog();
        const [, place] = page.path.split('#');
        if (place && this.router.url === page.path) {
            // Already there, and scrolled away since : the address does not change, so the page does not go back to it
            document.getElementById(place)?.scrollIntoView({ block: 'center' });
            return;
        }
        this.router.navigateByUrl(page.path).then(done => {
            // The page of a place scrolls to it itself (enterprise-page.component.ts)
            if (done !== false && !place) window.scrollTo({ top: 0, left: 0 });
        });
    }

    // ── The pages opened last ────────────────────────────────────────────────────────────────────────────────────────

    private recent(): SitePage[] {
        try {
            const paths: string[] = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
            return paths.map(path => SITE_PAGES.find(page => page.path === path)).filter((page): page is SitePage => !!page)
                .slice(0, MOST_RECENT);
        } catch {
            return [];
        }
    }

    private remember(page: SitePage): void {
        try {
            const paths: string[] = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
            localStorage.setItem(RECENT_KEY, JSON.stringify([page.path, ...paths.filter(path => path !== page.path)].slice(0, MOST_RECENT)));
        } catch {
            // A browser which keeps nothing (private window) : no recent pages.
        }
    }
}
