import { Component, HostListener, OnInit, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, NavigationStart, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { SiteSearchComponent } from '../site-search/site-search.component';
import { GITHUB } from '../shared/editions';

@Component({
    selector: 'app-navbar',
    standalone: true,
    // The search of the site is in a @defer block : its code and its list of pages load when it is first asked for.
    imports: [RouterLink, RouterOutlet, RouterLinkActive, SiteSearchComponent],
    templateUrl: './navbar.component.html',
    styleUrl: './navbar.component.scss'
})
export class NavbarComponent implements OnInit {
    scrolled  = false;
    isDark    = false;
    private open = false;
    readonly githubUrl: string = GITHUB.org;
    private readonly platformId = inject(PLATFORM_ID);
    private readonly router = inject(Router);

    // Pages behind the "Why API Maker" menu, on wide screens and in the drawer. The Supabase page is in this menu only (owner's
    // choice, 16 Dec 2026), and so is Enterprise : /enterprise is the one door to everything about API Maker Enterprise
    readonly whyItems = [
        { link: '/supabase-alternative', icon: 'fa-right-left',     title: 'Supabase alternative', desc: 'Keep your app, change one import' },
        { link: '/supabase-compatible-projects', icon: 'fa-plug',           title: 'Supabase Compatible Projects', desc: 'Real apps, tested and measured' },
        { link: '/open-source',         icon: 'fa-code-fork',       title: 'Open source',   desc: 'Free, Apache License 2.0' },
        { link: '/api-security-report', icon: 'fa-shield-halved',   title: 'Security',      desc: 'Every API checked, with fixes' },
        { link: '/benchmarks',          icon: 'fa-gauge-high',      title: 'Benchmarks',    desc: 'Speed measured under real load' },
        { link: '/architectures',       icon: 'fa-diagram-project', title: 'Architectures', desc: 'From one server to a global fleet' },
        { link: '/enterprise',          icon: 'fa-building',        title: 'Enterprise',    desc: 'What it adds for large teams' },
        // Hidden for now, page still open by direct URL. Enable later.
    ];
    // The entries the menu shows : all of them, but /open-source never names Enterprise (owner's rule, 16 Dec 2026)
    menuItems = this.whyItems;

    whyOpen = false;
    drawerWhyOpen = false;

    // The search of every page : ⌘K or Ctrl+K anywhere, or the button. `searchReady` loads it (the first hover or focus
    // of the button, or the first time it is asked for) ; `searchOpen` shows it.
    searchReady = false;
    searchOpen = false;
    // What the button says : the server cannot know the keyboard, a Mac says ⌘K once the page runs.
    searchKeys = 'Ctrl K';
    private whyCloseTimer: ReturnType<typeof setTimeout> | undefined;

    constructor() {
        // A new page never opens with the menu still showing
        this.router.events.pipe(takeUntilDestroyed()).subscribe(event => {
            if (event instanceof NavigationStart) this.closeWhy();
            if (event instanceof NavigationEnd) {
                this.menuItems = /^\/open-source\b/.test(event.urlAfterRedirects)
                    ? this.whyItems.filter(item => item.link !== '/enterprise')
                    : this.whyItems;
            }
        });
    }

    ngOnInit() {
        if (isPlatformBrowser(this.platformId)) {
            const saved = localStorage.getItem('theme');
            this.isDark = saved === 'dark';
            this.scrolled = window.scrollY > 30;
            // After hydration, so that the first render is the server's.
            if (/Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent)) setTimeout(() => this.searchKeys = '⌘K');
        }
        this.applyTheme();
    }

    get menuOpen() {
        return this.open;
    }

    // The page behind the drawer does not scroll while it is open
    set menuOpen(value: boolean) {
        this.open = value;
        // The drawer shows the pages of the menu when you are on one of them
        if (value) {
            const url = this.router.url;
            this.drawerWhyOpen = this.whyItems.some(item => url === item.link || url.startsWith(item.link + '/') || url.startsWith(item.link + '?') || url.startsWith(item.link + '#'));
        }
        if (isPlatformBrowser(this.platformId)) {
            document.body.style.overflow = value ? 'hidden' : '';
        }
    }

    // ⌘K (a Mac) or Ctrl+K opens the search from anywhere on the page, and closes it again.
    @HostListener('document:keydown', ['$event'])
    onKeydown(event: KeyboardEvent) {
        if (event.key?.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return;
        event.preventDefault();
        if (this.searchOpen) this.searchOpen = false;
        else this.openSearch();
    }

    /** Loads the search before it is asked for : a hover or a focus of its button. */
    prepareSearch() {
        this.searchReady = true;
    }

    openSearch() {
        this.closeMenu();
        this.closeWhy();
        this.searchReady = true;
        this.searchOpen = true;
    }

    @HostListener('document:keydown.escape')
    onEscape() {
        if (this.menuOpen) this.closeMenu();
        if (this.whyOpen) this.closeWhy();
    }

    // A click anywhere outside the menu closes it
    @HostListener('document:click', ['$event'])
    onDocumentClick(event: MouseEvent) {
        if (!this.whyOpen) return;
        const target = event.target as HTMLElement | null;
        if (!target?.closest('.float-nav__group')) this.closeWhy();
    }

    // The menu opens on hover with a mouse ; touch and pen open it with a tap
    onWhyPointerEnter(event: PointerEvent) {
        if (event.pointerType !== 'mouse') return;
        clearTimeout(this.whyCloseTimer);
        this.whyOpen = true;
    }

    // A short wait, so the menu stays open when the mouse moves a little outside it
    onWhyPointerLeave(event: PointerEvent) {
        if (event.pointerType !== 'mouse') return;
        clearTimeout(this.whyCloseTimer);
        this.whyCloseTimer = setTimeout(() => this.whyOpen = false, 180);
    }

    onWhyFocusOut(event: FocusEvent) {
        const group = event.currentTarget as HTMLElement;
        const next = event.relatedTarget as Node | null;
        if (!next || !group.contains(next)) this.closeWhy();
    }

    // With a mouse the hover already opened the menu, so a click keeps it open ; keyboard and touch toggle it
    toggleWhy(event: MouseEvent) {
        clearTimeout(this.whyCloseTimer);
        const byMouse = event.detail > 0 && (event as PointerEvent).pointerType === 'mouse';
        this.whyOpen = byMouse ? true : !this.whyOpen;
    }

    closeWhy() {
        clearTimeout(this.whyCloseTimer);
        this.whyOpen = false;
    }

    @HostListener('window:resize')
    onResize() {
        if (this.menuOpen && window.innerWidth >= 992) this.closeMenu();
        if (this.whyOpen && window.innerWidth < 992) this.closeWhy();
    }

    @HostListener('window:scroll')
    onScroll() {
        if (isPlatformBrowser(this.platformId)) {
            this.scrolled = window.scrollY > 30;
        }
    }

    scrollToTop() {
        if (isPlatformBrowser(this.platformId)) {
            document.body.scrollTop = document.documentElement.scrollTop = 0;
        }
    }

    closeMenu() {
        this.menuOpen = false;
    }

    toggleTheme() {
        this.isDark = !this.isDark;
        if (isPlatformBrowser(this.platformId)) {
            localStorage.setItem('theme', this.isDark ? 'dark' : 'light');
        }
        this.applyTheme();
    }

    private applyTheme() {
        if (isPlatformBrowser(this.platformId)) {
            document.documentElement.setAttribute('data-theme', this.isDark ? 'dark' : 'light');
        }
    }
}
