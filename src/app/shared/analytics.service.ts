import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, NgZone, PLATFORM_ID, inject } from '@angular/core';
import { NavigationEnd, NavigationError, ResolveEnd, Router } from '@angular/router';
import { contentGroup, copyKind, ctaLocation, ctaText, linkKind } from './analytics';

export type GaParams = Record<string, string | number | boolean | null | undefined>;

/** One visit, as the tag of index.html read it (amAttribute) : where it came from. */
export interface Touch {
    source: string;                 // as utm_source : google, linkedin.com, (direct)
    medium: string;
    campaign: string;
    platform: string;               // the same, named for people : Google, LinkedIn, Direct
    kind: string;                   // paid ad, search, link, campaign, direct, product
}

/** Set by the GA4 tag of index.html : live on apimaker.dev only ; debug writes every event to the console. */
interface AmGa {
    id: string;
    live: boolean;
    debug: boolean;
    source?: { first: Touch & { page: string; date: string }; visit: Touch };
}

interface WebVitalsMetric {
    name: string;
    value: number;
    delta: number;
    id: string;
    rating: string;
    navigationURL?: string;
    attribution?: { target?: string; largestShiftTarget?: string; interactionTarget?: string };
}

type OnMetric = (report: (metric: WebVitalsMetric) => void) => void;

interface SiteWindow extends Window {
    gtag?: (...args: unknown[]) => void;
    amGa?: AmGa;
    Calendly?: { initPopupWidget(options: { url: string; utm?: Record<string, string> }): void };
    webVitals?: { onLCP: OnMetric; onINP: OnMetric; onCLS: OnMetric };
}

// Core Web Vitals of real visits : web-vitals of GoogleChrome, its attribution build, pinned and checked (SRI)
const WEB_VITALS_URL = 'https://cdn.jsdelivr.net/npm/web-vitals@6.2.3/dist/web-vitals.attribution.iife.js';
const WEB_VITALS_SRI = 'sha384-bSPMhMuPB18LwEGFcpZicU+jejYEBF6gjTLbhZmvGPEuRRGFe0brplHVsLCDoCP/';

const CALENDLY_ORIGIN = 'https://calendly.com';
// The Calendly popup : asked for at the first "Book a demo" click, not with the page (Lighthouse : unused JavaScript)
const CALENDLY_SCRIPT = 'https://assets.calendly.com/assets/external/widget.js';
const CALENDLY_CSS = 'https://assets.calendly.com/assets/external/widget.css';
// Longer than this and the link opens calendly.com in a new tab instead
const CALENDLY_WAIT_MS = 6000;
// The steps of the Calendly popup (the postMessage events of its iframe) and their events in GA
const DEMO_STEPS: Record<string, string> = {
    'calendly.event_type_viewed': 'demo_calendar_view',
    'calendly.date_and_time_selected': 'demo_time_selected',
    'calendly.event_scheduled': 'demo_booked',
};

const SCROLL_MARKS = [25, 50, 75, 100];

interface Place {
    text?: string;
    location?: string;
}

/**
 * The events the pages send to Google Analytics 4, from one place : AppComponent starts it. GA4 measures the page views
 * itself, route changes included (enhanced measurement, history events) ; this adds what it cannot see :
 *
 * - content_group of every page view, set before the address changes (and in the prerendered HTML, for the tag of
 *   index.html : the attribute data-content-group of <html>)
 * - launchpad_download, book_demo_click, docs_click, buy_license_click, contact_click, cta_click, file_download : the
 *   clicks on links, read from the link itself (analytics.ts), so every page counts without code of its own
 * - repo_click, marketplace_click : the ways out to GitHub, Docker Hub, npm and the cloud marketplaces
 * - demo_calendar_view, demo_time_selected, demo_booked : a plain click on a Calendly link loads Calendly's script then
 *   (never before) and opens the calendar over the page, whose steps reach the page ; a new tab asked for, or a Calendly
 *   script that does not load, opens calendly.com as before
 * - install_command_copy, content_copy : the copy buttons (all write through navigator.clipboard) and copies by hand
 * - faq_open, section_expand, scroll_depth, page_not_found, navigation_error, and LCP / INP / CLS (web-vitals)
 *
 * Other components send theirs with event() : the video player, the contact form, the cloud tiles.
 */
@Injectable({ providedIn: 'root' })
export class AnalyticsService {
    private readonly doc = inject(DOCUMENT);
    private readonly zone = inject(NgZone);
    private readonly router = inject(Router);
    private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));

    private started = false;
    // The last link or button clicked : a copy button names the copy it makes
    private lastClick: (Place & { at: number }) | null = null;
    // Where the open Calendly popup was opened from, and its steps counted already
    private demoFrom: Place = {};
    private readonly demoSteps = new Set<string>();
    // Calendly's script, once asked for ; true when its popup can open
    private calendly: Promise<boolean> | null = null;
    private demoOpening = false;
    // How far the reader went on this page. A route change keeps the scroll of the page before : the marks it starts
    // past are not counted.
    private readonly scrollMarks = new Set<number>();
    private scrollReady = false;
    private scrollQueued = false;
    private scrollTimer: ReturnType<typeof setTimeout> | undefined;
    // The page the visit opened on, its title and group : the web vitals are of its load
    private landingTitle = '';
    private landingGroup = '';

    private get win(): SiteWindow {
        return this.doc.defaultView as SiteWindow;
    }

    start(): void {
        if (this.started) return;
        this.started = true;
        this.router.events.subscribe(event => {
            if (event instanceof ResolveEnd) this.setContentGroup(contentGroup(event.urlAfterRedirects));
            else if (event instanceof NavigationEnd) this.newPage();
            else if (event instanceof NavigationError) this.navigationError(event);
        });
        if (!this.browser) return;
        this.landingTitle = this.doc.title;
        this.landingGroup = this.doc.documentElement.getAttribute('data-content-group') || '';
        this.zone.runOutsideAngular(() => {
            this.doc.addEventListener('click', event => this.onClick(event), true);
            this.doc.addEventListener('auxclick', event => this.onClick(event), true);
            this.doc.addEventListener('copy', event => this.onCopy(event), true);
            this.win.addEventListener('scroll', () => this.onScroll(), { passive: true });
            this.win.addEventListener('message', event => this.onMessage(event));
            this.watchClipboard();
            this.loadWebVitals();
        });
    }

    /** An event for GA4 : sent on apimaker.dev, written to the console elsewhere (and with ?am_debug=1). */
    event(name: string, params: GaParams = {}): void {
        if (!this.browser) return;
        const clean: Record<string, string | number | boolean> = {};
        for (const [key, value] of Object.entries(params)) {
            if (value === undefined || value === null || value === '') continue;
            // GA4 keeps 100 characters of a value, 300 of page_title, 1000 of page_location
            const keep = key === 'page_location' ? 1000 : key === 'page_title' ? 300 : 100;
            clean[key] = typeof value === 'string' ? value.slice(0, keep) : value;
        }
        const ga = this.win.amGa;
        if (ga?.debug) console.debug('[am-ga]', name, clean);
        if (ga?.live) this.win.gtag?.('event', name, clean);
    }

    /*
     * On the server too : the prerendered page carries its group, for the first page view the tag of index.html sends.
     * In the browser, before the address changes (ResolveEnd) : GA4 sends the page_view of a route change some 50 ms
     * after it, with the config of that moment. GA4 takes content_group from config only, and ignores a second config
     * call unless it says update (gtag('set') never sends it : checked with gtag.js of G-8F7TN3CWT0, 8 Dec 2026).
     */
    private setContentGroup(group: string): void {
        this.doc.documentElement.setAttribute('data-content-group', group);
        const ga = this.browser ? this.win.amGa : undefined;
        if (ga?.live) this.win.gtag?.('config', ga.id, { content_group: group, update: true, send_page_view: false });
    }

    private newPage(): void {
        if (!this.browser) return;
        this.scrollMarks.clear();
        this.scrollReady = false;
        clearTimeout(this.scrollTimer);
        this.zone.runOutsideAngular(() => {
            this.scrollTimer = setTimeout(() => {
                const start = this.scrollPercent();
                SCROLL_MARKS.filter(mark => start >= mark).forEach(mark => this.scrollMarks.add(mark));
                this.scrollReady = true;
            }, 800);
        });
    }

    private navigationError(event: NavigationError): void {
        const error = event.error as { message?: string } | undefined;
        const message = String(error?.message ?? event.error ?? '');
        if (/NG04002|Cannot match any routes/.test(message)) this.event('page_not_found', { missing_path: event.url });
        else this.event('navigation_error', { error_path: event.url, error_message: message });
    }

    private onClick(event: MouseEvent): void {
        if (event.button > 1 || (event.type === 'auxclick' && event.button !== 1)) return;
        const target = event.target instanceof Element ? event.target : null;
        const control = target?.closest('a[href], button, summary, [role="button"]');
        if (!control) return;
        const before = this.lastClick;
        let place: Place = { text: ctaText(control), location: ctaLocation(control) };
        // A file a page makes (blob:) is clicked by its script, on a link out of the page : it is the button's
        if (control instanceof HTMLAnchorElement && control.protocol === 'blob:' && before && Date.now() - before.at < 2000) {
            place = { text: before.text, location: before.location };
        }
        this.lastClick = { ...place, at: Date.now() };
        if (control instanceof HTMLAnchorElement) this.onLink(control, event, place);
        else if (control.localName === 'summary' && event.type === 'click') this.onSummary(control, place);
    }

    private onLink(link: HTMLAnchorElement, event: MouseEvent, place: Place): void {
        const where = { cta_text: place.text, cta_location: place.location };
        const kind = linkKind(link.href, this.win.location.hostname, link.getAttribute('download'));
        switch (kind.kind) {
            case 'launchpad':
                this.event('launchpad_download', { ...kind.file, ...where });
                break;
            case 'demo':
                this.bookDemo(link, event, place);
                break;
            case 'docs':
                this.event('docs_click', { ...where, link_url: link.href });
                break;
            case 'repo':
                this.event('repo_click', { ...where, repo_site: kind.site, link_url: link.href });
                break;
            case 'marketplace':
                this.event('marketplace_click', { ...where, cloud_name: kind.cloud, link_url: link.href });
                break;
            case 'buy':
                this.event('buy_license_click', { ...where, link_url: link.href });
                break;
            case 'contact':
                this.event('contact_click', { ...where, contact_method: kind.method });
                break;
            case 'file':
                this.event('file_download', {
                    ...where, file_name: kind.name, file_extension: kind.extension, link_url: link.protocol === 'blob:' ? null : link.href,
                });
                break;
            case 'key_page':
                this.event('cta_click', { ...where, link_url: kind.path });
                break;
        }
    }

    // A plain click opens the calendar over the page : its steps then reach this page (onMessage), with UTM tags Calendly
    // keeps on the booking. Calendly's script is loaded at the first such click (the page never waits for it). A new tab
    // asked for (ctrl, middle click), or a script that does not load (blocked, offline) : the link opens calendly.com.
    private bookDemo(link: HTMLAnchorElement, event: MouseEvent, place: Place): void {
        const plain = event.type === 'click' && event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey;
        const where = { cta_text: place.text, cta_location: place.location };
        if (!plain) {
            this.demoFrom = place;
            this.demoSteps.clear();
            this.event('book_demo_click', { ...where, demo_view: 'new_tab' });
            return;
        }
        event.preventDefault();
        // A second click while the script loads : the first one opens the calendar
        if (this.demoOpening) return;
        this.demoOpening = true;
        const url = link.href;
        const body = this.doc.body;
        const cursor = body.style.cursor;
        body.style.cursor = 'progress';
        void this.loadCalendly().then(ready => {
            body.style.cursor = cursor;
            this.demoOpening = false;
            let popup = false;
            const calendly = this.win.Calendly;
            if (ready && calendly) {
                try {
                    calendly.initPopupWidget({
                        url,
                        utm: this.calendlyUtm(),
                    });
                    popup = true;
                } catch {
                    // calendly.com in a new tab
                }
            }
            if (!popup) this.openInNewTab(url);
            this.demoFrom = place;
            this.demoSteps.clear();
            this.event('book_demo_click', { ...where, demo_view: popup ? 'popup' : 'new_tab' });
        });
    }

    // Calendly keeps these on the booking : the team sees which platform or ad brought the person
    private calendlyUtm(): Record<string, string> {
        const source = this.win.amGa?.source;
        return {
            utmSource: source?.visit.source ?? '(direct)',
            utmMedium: source?.visit.medium ?? '(none)',
            utmCampaign: source?.visit.campaign || 'book_demo',
            utmContent: this.win.location.pathname,
            utmTerm: source ? `first:${source.first.source}/${source.first.medium}` : '',
        };
    }

    /** Lines for a message sent to the team : where its writer came from, on the first visit and now. '' on the server. */
    sourceNote(): string {
        const source = this.browser ? this.win.amGa?.source : undefined;
        if (!source) return '';
        const say = (touch: Touch) => `${touch.platform} (${touch.kind})${touch.campaign ? `, campaign ${touch.campaign}` : ''}`;
        const { first, visit } = source;
        return `First visit : ${say(first)}${first.date ? `, ${first.date} on ${first.page}` : ''}\nThis visit : ${say(visit)}`;
    }

    // widget.css and widget.js of Calendly, added once. False when the script failed (the next click tries again) or
    // took longer than CALENDLY_WAIT_MS (it may still arrive, for the next click).
    private loadCalendly(): Promise<boolean> {
        const has = () => typeof this.win.Calendly?.initPopupWidget === 'function';
        if (has()) return Promise.resolve(true);
        if (this.calendly) return this.calendly;
        const loading = new Promise<boolean>(resolve => {
            if (!this.doc.querySelector(`link[href="${CALENDLY_CSS}"]`)) {
                const css = this.doc.createElement('link');
                css.rel = 'stylesheet';
                css.href = CALENDLY_CSS;
                this.doc.head.appendChild(css);
            }
            const script = this.doc.createElement('script');
            script.src = CALENDLY_SCRIPT;
            script.async = true;
            script.setAttribute('data-cfasync', 'false');
            script.onload = () => resolve(has());
            script.onerror = () => {
                script.remove();
                this.calendly = null;
                resolve(false);
            };
            this.doc.head.appendChild(script);
            setTimeout(() => resolve(has()), CALENDLY_WAIT_MS);
        });
        this.calendly = loading;
        return loading;
    }

    // After the wait for the script the click may no longer count as one for the popup blocker : the page itself goes
    // to calendly.com then
    private openInNewTab(url: string): void {
        const tab = this.win.open(url, '_blank');
        if (tab) tab.opener = null;
        else this.win.location.href = url;
    }

    private onMessage(event: MessageEvent): void {
        if (event.origin !== CALENDLY_ORIGIN) return;
        const data = event.data as { event?: unknown } | null;
        const step = data && typeof data.event === 'string' ? DEMO_STEPS[data.event] : undefined;
        if (!step || this.demoSteps.has(step)) return;
        this.demoSteps.add(step);
        this.event(step, { cta_text: this.demoFrom.text, cta_location: this.demoFrom.location });
    }

    // Openings only : the click comes before the details opens
    private onSummary(summary: Element, place: Place): void {
        const details = summary.parentElement;
        if (!(details instanceof HTMLDetailsElement) || details.open) return;
        const location = ctaLocation(details);
        if (/faq/i.test(details.className)) this.event('faq_open', { faq_question: place.text, cta_location: location });
        else this.event('section_expand', { section_label: place.text, cta_location: location });
    }

    // Every copy button of the site writes through navigator.clipboard : the copy counts once it worked
    private watchClipboard(): void {
        const clipboard = this.win.navigator.clipboard as Clipboard | undefined;
        if (!clipboard || typeof clipboard.writeText !== 'function') return;
        const write = clipboard.writeText.bind(clipboard);
        try {
            clipboard.writeText = (text: string) => {
                const done = write(text);
                this.zone.runOutsideAngular(() => done.then(() => this.copied(text, 'button'), () => undefined));
                return done;
            };
        } catch {
            // Not writable here : the copy buttons work, uncounted
        }
    }

    // Copies by hand, and the fallback of the copy buttons when the clipboard API is refused : a textarea of their own,
    // out of sight. A field the visitor sees holds what they typed : never counted.
    private onCopy(event: ClipboardEvent): void {
        const target = event.target instanceof Element ? event.target : null;
        if (target instanceof HTMLTextAreaElement || target instanceof HTMLInputElement) {
            if (target.closest('form') || this.win.getComputedStyle(target).opacity !== '0') return;
            this.copied(target.value.slice(target.selectionStart ?? 0, target.selectionEnd ?? undefined), 'button');
            return;
        }
        const selection = this.doc.getSelection();
        const node = selection?.anchorNode;
        const from = node instanceof Element ? node : node?.parentElement;
        if (!from || from.closest('form, input, textarea, [contenteditable="true"]')) return;
        this.copied(selection?.toString() ?? '', 'selection', from);
    }

    // The kind of the text only : its words never leave the page
    private copied(text: string, source: 'button' | 'selection', from?: Element): void {
        if (text.trim().length < 3) return;
        const click = this.lastClick && Date.now() - this.lastClick.at < 3000 ? this.lastClick : null;
        const where = source === 'button'
            ? { cta_text: click?.text, cta_location: click?.location }
            : { cta_location: from ? ctaLocation(from) : undefined };
        const kind = copyKind(text);
        if (kind.install) this.event('install_command_copy', { install_method: kind.install, copy_source: source, ...where });
        else this.event('content_copy', { copy_kind: kind.kind, copy_source: source, ...where });
    }

    private onScroll(): void {
        if (this.scrollQueued || !this.scrollReady) return;
        this.scrollQueued = true;
        this.win.requestAnimationFrame(() => {
            this.scrollQueued = false;
            const percent = this.scrollPercent();
            for (const mark of SCROLL_MARKS) {
                if (this.scrollMarks.has(mark) || percent < mark) continue;
                this.scrollMarks.add(mark);
                this.event('scroll_depth', { percent_scrolled: mark });
            }
        });
    }

    // How far down the page is scrolled, 0 to 100 (98 counts as the end) ; 0 for a page with little to scroll
    private scrollPercent(): number {
        const room = this.doc.documentElement.scrollHeight - this.win.innerHeight;
        if (room < 300) return 0;
        const percent = (this.win.scrollY / room) * 100;
        return percent >= 98 ? 100 : percent;
    }

    // Once the page has loaded and the browser is idle : the measure costs the visit nothing
    private loadWebVitals(): void {
        const ga = this.win.amGa;
        if (!ga?.live && !ga?.debug) return;
        const load = () => {
            const script = this.doc.createElement('script');
            script.src = WEB_VITALS_URL;
            script.integrity = WEB_VITALS_SRI;
            script.crossOrigin = 'anonymous';
            script.async = true;
            script.onload = () => {
                const vitals = this.win.webVitals;
                if (!vitals) return;
                const report = (metric: WebVitalsMetric) => this.vital(metric);
                vitals.onLCP(report);
                vitals.onINP(report);
                vitals.onCLS(report);
            };
            this.doc.head.appendChild(script);
        };
        const whenIdle = () => {
            if (typeof this.win.requestIdleCallback === 'function') this.win.requestIdleCallback(load, { timeout: 5000 });
            else setTimeout(load, 2000);
        };
        if (this.doc.readyState === 'complete') whenIdle();
        else this.win.addEventListener('load', whenIdle, { once: true });
    }

    // As the README of web-vitals sends them to GA4 : value is the delta, summed ; metric_id groups the reports of one
    // page load ; debug_target is the element behind the number. CLS and INP come when the tab is left, maybe pages
    // later : they belong to the page the visit opened on, its address, title and group.
    private vital(metric: WebVitalsMetric): void {
        const attribution = metric.attribution;
        const landing = !!metric.navigationURL;
        this.event(metric.name, {
            value: metric.delta,
            metric_id: metric.id,
            metric_value: metric.value,
            metric_delta: metric.delta,
            metric_rating: metric.rating,
            debug_target: attribution?.target ?? attribution?.largestShiftTarget ?? attribution?.interactionTarget,
            page_location: metric.navigationURL,
            page_title: landing ? this.landingTitle : undefined,
            content_group: landing ? this.landingGroup : undefined,
        });
    }
}
