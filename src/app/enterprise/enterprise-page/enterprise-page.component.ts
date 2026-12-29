import { AfterViewInit, ChangeDetectionStrategy, Component, DestroyRef, ElementRef, NgZone, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ARCHITECTURES_OF_ENTERPRISE } from '../../architectures/architectures';
import { BlueprintComponent } from '../../architectures/blueprint/blueprint.component';
import { EnterpriseCategoryId } from '../../features/features';
import { FooterComponent } from '../../footer/footer.component';
import {
    ENTERPRISE, ENTERPRISE_COMPARE_PATH, ENTERPRISE_VIDEOS_PATH, MARKETPLACES, MARKETPLACE_WORDS, OPEN_SOURCE, listWords,
} from '../../shared/editions';
import { SeoService } from '../../shared/seo.service';
import { ScreenComponent } from '../../shared/walk/screen.component';
import { screen } from '../../shared/walk/screens';
import type { Screen } from '../../shared/walk/walk.types';
import { TOPIC_LOGOS } from '../../topic-pages/topic-logos';
import { ENTERPRISE_SECONDS } from '../../videos/data/enterprise-seconds';
import { ENTERPRISE_TOTALS } from '../../videos/data/totals';
import { V_AI_ASSISTANT } from '../../videos/data/videos/ai-assistant';
import { V_ANALYTICS_AND_MONITORING } from '../../videos/data/videos/analytics-and-monitoring';
import { V_AUTOMATIC_BACKUP } from '../../videos/data/videos/automatic-backup';
import { V_DEBUGGING_EVERY_LANGUAGE } from '../../videos/data/videos/debugging-every-language';
import { clock, minutes, videoPath } from '../../videos/video-format';
import { VideoNavService } from '../../videos/video-nav';
import { VideoSpotlightComponent } from '../../videos/video-spotlight/video-spotlight.component';
import { ENTERPRISE_CATEGORIES, ENTERPRISE_ITEMS } from '../enterprise';
import { EnterpriseItem } from '../enterprise.types';
import { PagePart, PartBarComponent, showPart } from '../part-bar/part-bar.component';

// What the open source API Maker is made of, on the layer Enterprise stands on
const ENGINE_PARTS = ['REST APIs', 'Custom APIs', 'Supabase\'s APIs', 'WebSockets', 'Access control', 'Tests', 'Git'];

const FAQS = [
    {
        q: 'Can I buy Enterprise from API Maker directly?',
        a: `No. ${ENTERPRISE.name} is sold only on ${MARKETPLACE_WORDS}: licensing and payment are done by the cloud.`,
    },
    {
        q: 'What is the difference with the open source API Maker?',
        a: `${ENTERPRISE.name} is the open source API Maker, with more features and support. The engine, the APIs and the admin panel are the `
            + 'same. Compare with API Maker, above, has every row.',
    },
    {
        q: 'Is my data sent to API Maker?',
        a: 'No. On a marketplace, Enterprise confirms its license with the cloud it runs on. Your data stays in your databases, on your servers.',
    },
    {
        q: 'What if my cloud does not confirm the license?',
        a: 'Nothing stops at once. The APIs of the server go on for 7 days after the last good answer, then they pause until the cloud says '
            + 'yes again. The admin panel, your data and your settings stay.',
    },
    { q: 'I bought a license key before. What now?', a: 'Write to us from the contact page.' },
];

// "See it at work" : a screen, what it says, and the page which has the rest
const SHOTS: { screen: Screen; title: string; text: string; path: string; fragment?: string; link: string }[] = [
    {
        screen: screen('analytics', 'Analytics of API Maker Enterprise: 822 calls in 15 minutes, an error rate of 2.07 %, a p95 of 75 ms, and two charts', {}),
        title: 'Analytics counts every call',
        text: 'Calls, errors and speed of every API, with nothing to install and no log to turn on.',
        path: ENTERPRISE.path, fragment: 'analytics', link: 'More about Analytics',
    },
    {
        screen: screen('ai-report-preview', 'A health report: Needs a look, 4 problems, and the API Pay which fails 12.18 % of its calls', {}),
        title: 'A report names the API which fails',
        text: 'Your limits are checked by plain rules first. AI explains the result, when you give it a key.',
        path: '/ai-reporting', link: 'Make your first report',
    },
    {
        screen: screen('oracle-call', 'A filter on the price of products in an Oracle database, and the rows it answered', {}),
        title: 'Oracle and SQL Server, the same way',
        text: 'The same address, the same filter and the same answer as on PostgreSQL, MySQL, MariaDB or MongoDB.',
        path: '/rest-api/oracle', link: 'Oracle, step by step',
    },
    {
        screen: screen('limit-on', 'The Rate Limits page with one limit on: 7 calls passed and 32 were refused', {}),
        title: 'A limit, and what it refused',
        text: 'Set how often a caller may ask. The page counts what passed and what was refused.',
        path: '/rate-limiting', link: 'Set a limit',
    },
];

// The colour of a group, among the ones of /features
const toneOf = (id: EnterpriseCategoryId): string => id === 'ai' ? 'extensions' : id;

// What a search looks in, for each card
const textOf = (item: EnterpriseItem) => [item.name, item.short, ...item.more, item.words ?? ''].join(' ').toLowerCase();
const INDEX = new Map(ENTERPRISE_ITEMS.map(item => [item.id, textOf(item)]));

/**
 * /enterprise : the one door to everything about API Maker Enterprise (src/app/shared/editions.ts). What it is made of, a card for
 * each thing it adds (../enterprise.ts) with links to its page, its docs and its video, then the comparison, the videos, the
 * architectures and how to get it. The cards look like those of /features. An address may name a card or a group
 * (/enterprise#oracle) : the search of the site and the pages of the videos do.
 */
@Component({
    selector: 'app-enterprise-page',
    standalone: true,
    imports: [RouterLink, FooterComponent, BlueprintComponent, PartBarComponent, ScreenComponent, VideoSpotlightComponent],
    templateUrl: './enterprise-page.component.html',
    styleUrls: ['../../features/features.component.scss', '../enterprise.scss', './enterprise-page.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EnterprisePageComponent implements AfterViewInit {
    readonly name = ENTERPRISE.name;
    readonly path = ENTERPRISE.path;
    readonly words = MARKETPLACE_WORDS;
    readonly marketplaces = MARKETPLACES;
    readonly comparePath = ENTERPRISE_COMPARE_PATH;
    readonly videosPath = ENTERPRISE_VIDEOS_PATH;
    readonly categories = ENTERPRISE_CATEGORIES;
    readonly groupLinks: PagePart[] = ENTERPRISE_CATEGORIES.map(({ id, name, icon }) => ({ id, name, icon, color: `var(--fo-${toneOf(id)})` }));
    readonly engineParts = ENGINE_PARTS;
    readonly architectures = ARCHITECTURES_OF_ENTERPRISE;
    readonly logos = TOPIC_LOGOS;
    readonly faqs = FAQS;
    readonly shots = SHOTS;

    // "The two, side by side" : the short form of /enterprise/compare
    readonly open = [
        `REST APIs for ${listWords(OPEN_SOURCE.databases)}`,
        `Your code in ${OPEN_SOURCE.languages}`,
        'Supabase\'s APIs, WebSockets, schedulers and SSR websites',
        'Access control, the security report, tests and Git',
        'One server, or as many as you need',
    ];
    readonly more = [
        'Everything of API Maker, with the same APIs',
        `${listWords(ENTERPRISE.databases)}, and joins between two database servers`,
        `Your code in ${listWords(ENTERPRISE.languages)} too`,
        'AI that builds, fixes and reports, with your own keys',
        'Backups, indexes, pipelines, analytics and HTTPS, built in',
        'Support',
    ];

    // On video : one plays here, three open their page
    readonly video = V_AI_ASSISTANT;
    readonly moreVideos = [V_DEBUGGING_EVERY_LANGUAGE, V_AUTOMATIC_BACKUP, V_ANALYTICS_AND_MONITORING];
    readonly videosLink = { label: `Every video of Enterprise, ${minutes(ENTERPRISE_TOTALS.seconds)} in all`, path: ENTERPRISE_VIDEOS_PATH };

    readonly query = signal('');
    // The card the address names
    readonly target = signal('');

    readonly groups = computed(() => {
        const words = this.query().toLowerCase().split(/\s+/).filter(Boolean);
        return ENTERPRISE_CATEGORIES
            .map(category => ({
                category,
                items: ENTERPRISE_ITEMS.filter(item => item.category === category.id && words.every(word => INDEX.get(item.id)!.includes(word))),
            }))
            .filter(group => group.items.length > 0);
    });

    // Its links open the pages of the videos, which start at their top once they are there (video-nav.ts)
    readonly nav = inject(VideoNavService);
    private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
    private readonly host: ElementRef<HTMLElement> = inject(ElementRef);
    private readonly zone = inject(NgZone);
    private readonly destroyRef = inject(DestroyRef);

    constructor() {
        inject(SeoService).set({
            title: 'API Maker Enterprise on AWS, Google Cloud and Azure',
            description: 'API Maker Enterprise adds AI tools, SQL Server and Oracle, 8 languages, backups, analytics and rate limits. On AWS, Google Cloud and Azure Marketplace.',
            path: ENTERPRISE.path,
            crumbs: [{ name: 'Enterprise', path: ENTERPRISE.path }],
            faqs: FAQS,
        });
        // /enterprise#oracle : the router does not scroll to a fragment by itself
        inject(ActivatedRoute).fragment.pipe(takeUntilDestroyed()).subscribe(id => {
            if (!this.browser || !id) return;
            this.query.set('');
            this.target.set(id);
            // A card in the middle of the screen, a part at its top
            setTimeout(() => showPart(id, document.getElementById(id)?.classList.contains('ep-card') ? 'center' : 'start'), 150);
        });
    }

    // The light of a card follows the pointer, as on /features
    ngAfterViewInit(): void {
        if (!this.browser) return;
        const list = this.host.nativeElement.querySelector<HTMLElement>('.ep-list');
        if (!list) return;
        const onMove = (event: PointerEvent) => {
            const card = (event.target as HTMLElement | null)?.closest<HTMLElement>('.fo-card');
            if (!card) return;
            const box = card.getBoundingClientRect();
            card.style.setProperty('--mx', `${event.clientX - box.left}px`);
            card.style.setProperty('--my', `${event.clientY - box.top}px`);
        };
        // Outside Angular : nothing to draw again
        this.zone.runOutsideAngular(() => list.addEventListener('pointermove', onMove, { passive: true }));
        this.destroyRef.onDestroy(() => list.removeEventListener('pointermove', onMove));
    }

    readonly tone = toneOf;

    videoPath(slug: string): string {
        return videoPath(slug);
    }

    lengthOf(slug: string): string {
        return clock(ENTERPRISE_SECONDS[slug] ?? 0);
    }

    find(value: string): void {
        this.query.set(value);
        this.target.set('');
        // The list gets shorter : what was found shows from its top, not what comes after the list
        setTimeout(() => {
            const list = document.getElementById('features');
            if (list && list.getBoundingClientRect().top < 0) list.scrollIntoView({ behavior: 'instant', block: 'start' });
        });
    }

    toTop(): void {
        if (this.browser) document.body.scrollTop = document.documentElement.scrollTop = 0;
    }

    // A link to a part of this page. Its href stays for a new tab : a plain "#id" would open the home page (<base href="/">)
    jump(event: MouseEvent, id: string): void {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        this.query.set('');
        setTimeout(() => showPart(id));
    }
}
