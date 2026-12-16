import { Injectable, Injector, PLATFORM_ID, afterNextRender, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { NavigationCancel, NavigationEnd, NavigationError, NavigationSkipped, NavigationStart, Router } from '@angular/router';

/*
 * How the video pages move from one to the other. Nothing here imports the catalog : every page which shows a video uses it.
 *
 * A link of a video page opens the next page first, and the new page then starts at its top. The other links of the site
 * scroll to the top on the click, before the next page is there : in a long list (the course) that showed the
 * top of the same list for as long as the next page loaded (its code and its transcript), and the pictures passed on the
 * way loaded too, in front of it. "I clicked and nothing happened."
 *
 * Back and Forward bring a video page back where it was left. While a video page loads, `busy` is on (a line at the top
 * of the page, and a turning play button on the card clicked).
 */

// A page of the videos : /videos, a playlist, a video, and the series of API Maker Enterprise
const VIDEO_PAGE = /^(?:\/enterprise)?\/videos(?:[/?#]|$)/;

export function isVideoPage(url: string): boolean {
    return VIDEO_PAGE.test(url);
}

// What a link to a video asks of its page : play at once (the person clicked a video), and where the person came from
export function videoLinkState(from = ''): Record<string, unknown> {
    return from ? { amPlay: true, amFrom: from } : { amPlay: true };
}

/*
 * What the page of a video needs, asked for before the person clicks : its code once the page of a list is idle, and the
 * chapters and transcript of a video as soon as a finger or the mouse is down on its card (the click comes 0.1 to 0.3 s
 * later). The router then finds them loaded.
 */
let watchPageAsked = false;

export function prefetchWatchPage(): void {
    if (watchPageAsked || typeof window === 'undefined') return;
    watchPageAsked = true;
    const load = () => void import('./watch-page/watch-page.component').catch(() => (watchPageAsked = false));
    if ('requestIdleCallback' in window) window.requestIdleCallback(load, { timeout: 4000 });
    else setTimeout(load, 1500);
}

export function warmVideo(slug: string): void {
    if (typeof window === 'undefined') return;
    prefetchWatchPage();
    void import('./data/details').then(m => m.VIDEO_DETAILS[slug]?.()).catch(() => undefined);
}

// The page goes to `y` at once, and a smooth scroll still on its way stops : Bootstrap makes every scroll of the page
// smooth (scroll-behavior on :root)
function scrollAtOnce(y: number): void {
    const root = document.documentElement;
    const before = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    window.scrollTo({ top: y, left: 0, behavior: 'instant' });
    root.style.scrollBehavior = before;
}

@Injectable({ providedIn: 'root' })
export class VideoNavService {
    // A video page is loading : the page on screen says so
    readonly busy = signal(false);
    // The address being opened : the card clicked shows it
    readonly target = signal('');

    // Where each page was left, by the id of its entry in the history (Angular's navigationId)
    private readonly positions = new Map<number, number>();
    private page = 0;
    private restoring = 0;
    private from = '';

    constructor() {
        if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
        const router = inject(Router);
        const injector = inject(Injector);
        router.events.subscribe(event => {
            if (event instanceof NavigationStart) {
                this.from = router.url;
                if (this.page) this.positions.set(this.page, window.scrollY);
                this.restoring = event.navigationTrigger === 'popstate' ? event.restoredState?.navigationId ?? 0 : 0;
                if (isVideoPage(event.url)) {
                    this.busy.set(true);
                    this.target.set(event.url.split(/[?#]/)[0]);
                }
            } else if (event instanceof NavigationEnd) {
                this.done();
                // The first page of the visit is the browser's to place (a reload keeps where it was)
                const first = event.id === 1;
                const back = this.restoring;
                // The router writes this id into the entry of the history, Back and Forward too : the next Back to it says it
                this.page = event.id;
                if (first || !(isVideoPage(event.urlAfterRedirects) || isVideoPage(this.from))) return;
                if (!back) {
                    // The new page is in place (its first lines) : it shows from its top
                    scrollAtOnce(0);
                    return;
                }
                // Back where it was left, once the page is drawn whole : the router draws its lists a frame later, and before
                // that the page is not tall enough to go back down (the browser then follows the footer as the lists come)
                const y = this.positions.get(back) ?? 0;
                afterNextRender(() => scrollAtOnce(y), { injector });
            } else if (event instanceof NavigationCancel || event instanceof NavigationSkipped) {
                this.done();
            } else if (event instanceof NavigationError) {
                this.done();
                // A part of the site that did not load (a page opened before the site was updated asks for files that are
                // gone, or the network failed) : the browser opens the page itself. Not for the first page of the visit,
                // which the browser just opened.
                if (isVideoPage(event.url) && event.id !== 1) location.assign(event.url);
            }
        });
    }

    private done(): void {
        this.busy.set(false);
        this.target.set('');
    }
}
