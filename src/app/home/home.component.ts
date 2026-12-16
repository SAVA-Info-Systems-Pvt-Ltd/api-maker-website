import { Component, AfterViewInit, OnDestroy, PLATFORM_ID, inject, ViewEncapsulation, NgZone } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FooterComponent } from '../footer/footer.component';
import { HomeHeroComponent } from './hero/home-hero.component';
// The first hero, kept off the page : see the comment in home.component.html
// import { HomeHeroClassicComponent } from './hero-classic/home-hero-classic.component';
import { startReviewMarquee } from './review-marquee';
import { SeoService } from '../shared/seo.service';
import { HomeSupabaseComponent } from './sections/home-supabase.component';
import { HomeInstantApisComponent } from './sections/home-instant-apis.component';
import { HomeGetStartedComponent } from './sections/home-get-started.component';
import { HomeAiProcessComponent } from './sections/home-ai-process.component';
import { HomeSecurityComponent } from './sections/home-security.component';
import { HomeAudiencesComponent } from './sections/home-audiences.component';
import { HomeOwnedComponent } from './sections/home-owned.component';
import { HomeVideosComponent } from './sections/home-videos.component';
import { ENTERPRISE } from '../shared/editions';

/*
 * The home page, in the order of go_to_market.md 10.2 : the hero (the open source, drop-in replacement for Supabase, and the
 * tools API Maker brings together), your Supabase app on your own server, clients, the problem in numbers and the 3 steps, the
 * trailer, Guarded (the security report), Instant (APIs on any database), everything you would expect, Owned
 * (your server, benchmarks, open source), the three doors (Supabase apps, agencies, enterprise IT), reviews, get started.
 *
 * Every word is true for the open source API Maker (owner's rule, 16 Dec 2026). What only API Maker Enterprise has is on
 * /enterprise : this page links that page alone (src/app/shared/editions.ts).
 */
@Component({
    selector: 'app-home',
    standalone: true,
    imports: [
        RouterLink, FooterComponent, HomeHeroComponent, HomeInstantApisComponent, HomeGetStartedComponent, HomeAiProcessComponent,
        HomeSecurityComponent, HomeAudiencesComponent, HomeOwnedComponent, HomeVideosComponent, HomeSupabaseComponent,
    ],
    templateUrl: './home.component.html',
    styleUrl: './home.component.scss',
    encapsulation: ViewEncapsulation.None
})
export class HomeComponent implements AfterViewInit, OnDestroy {

    private readonly platformId = inject(PLATFORM_ID);
    private readonly ngZone = inject(NgZone);
    private initTimer: any;
    private stopReviews: (() => void) | null = null;

    // Breadth goes under "and everything you would expect" (go_to_market.md 3)
    readonly expected = [
        { name: 'Custom APIs in TypeScript', icon: 'fa-code', link: '/custom-api' },
        { name: 'Pre and post hooks', icon: 'fa-link', link: '/hooks' },
        { name: 'WebSockets', icon: 'fa-tower-broadcast', link: '/websockets' },
        { name: 'Schedulers', icon: 'fa-clock', link: '/schedule' },
        { name: 'Events', icon: 'fa-bolt', link: '/events-management' },
        { name: 'Automatic caching', icon: 'fa-gauge-high', link: '/automatic-caching' },
        { name: 'Git deployment', icon: 'fa-code-branch', link: '/git-deployment' },
        { name: 'Test cases with coverage', icon: 'fa-vial-circle-check', link: '/inbuilt-testing' },
        { name: 'Single sign-on', icon: 'fa-right-to-bracket', link: '/single-sign' },
        { name: 'Secrets', icon: 'fa-key', link: '/secrets-management' },
        { name: 'Log explorer', icon: 'fa-chart-line', link: '/monitoring' },
        { name: 'SSR websites', icon: 'fa-window-maximize', link: '/ssr-websites' },
        { name: 'Database migrations', icon: 'fa-layer-group', link: '/database-migrations' },
        { name: 'Databases in one click', icon: 'fa-database', link: '/database-installer' },
        { name: 'Schema and validation', icon: 'fa-list-check', link: '/schema-validation' },
        { name: 'Master Save', icon: 'fa-floppy-disk', link: '/master-save' },
        { name: 'Utility classes', icon: 'fa-toolbox', link: '/utility-classes' },
        { name: 'No MongoDB to install', icon: 'fa-feather', link: '/sqlite-store' },
        { name: 'Supabase\'s APIs', icon: 'fa-right-left', link: '/supabase-alternative' },
    ];

    // The one door to everything about API Maker Enterprise (src/app/shared/editions.ts)
    readonly enterprisePath = ENTERPRISE.path;

    constructor() {
        inject(SeoService).set({
            title: 'API Maker | Open Source, Drop-in Supabase Alternative',
            description: 'Open source backend on your own server, and a drop-in replacement for Supabase: keep supabase-js, change one '
                + 'import. REST APIs for PostgreSQL, MySQL, MongoDB.',
            path: '/',
        });
    }

    scrollToTop() {
        document.body.scrollTop = document.documentElement.scrollTop = 0;
    }

    ngAfterViewInit(): void {
        if (isPlatformBrowser(this.platformId)) {
            // Its listeners only touch the DOM, so they run outside Angular : inside the zone every pointer move
            // would run change detection
            this.ngZone.runOutsideAngular(() => {
                this.initTimer = setTimeout(() => this.startReviews(), 150);
            });
        }
    }

    ngOnDestroy(): void {
        if (isPlatformBrowser(this.platformId)) {
            clearTimeout(this.initTimer);
            this.stopReviews?.();
        }
    }

    // ── Reviews : they move by themselves and follow a drag ──
    private startReviews(): void {
        const marquee = document.querySelector<HTMLElement>('.review-marquee');
        const track = document.querySelector<HTMLElement>('.review-track');
        if (marquee && track) this.stopReviews = startReviewMarquee(marquee, track);
    }
}
