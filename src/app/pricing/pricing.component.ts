import { ChangeDetectionStrategy, Component, PLATFORM_ID, afterNextRender, computed, inject, signal } from '@angular/core';
import { NgTemplateOutlet, isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { showPart } from '../enterprise/part-bar/part-bar.component';
import { FooterComponent } from '../footer/footer.component';
import { ENTERPRISE, OPEN_SOURCE } from '../shared/editions';
import { SITE_URL, SeoService, pageUrl } from '../shared/seo.service';
import { TOPIC_LOGOS } from '../topic-pages/topic-logos';
import {
    ACCOUNT_EXAMPLES, ACCOUNT_NAMES, ACCOUNT_PARTS, ADMIN_ACCOUNT, ATLAS, COMPARE_SELF,
    ENTERPRISE_LOGOS, ENTERPRISE_POINTS, ENTERPRISE_PRICE, MARKETPLACE_BENEFITS, MARKETPLACE_LIST, OPEN_SOURCE_LOGOS, OPEN_SOURCE_POINTS, PRICING_FAQS, PRICING_IS_PREVIEW, PLANS, PLAN_SERVERS, SERVICE_NAMES,
    FREE, IN_EVERY_PLAN, LITE_NOTES, S3_STORAGE, SSD_OF, SSD_STORAGE, WAYS, VPS_KINDS, boardOf, buyUrl, copyPriceIn, coresOf, gbText,
    enterpriseMonthly, firstPriceIn, planPrice, planPriceIn, pricingFaqs, s3PriceOf, spaceOf, ssdPriceOf, storageHelpOf, usd,
} from './pricing.content';
import type { CompareCell, Logo, StorageHelpId, VpsKind, WayId } from './pricing.content';
import { FREE_PLAN, askFreePlan } from './free-plan';
import { MAP_RATIO, REGIONS, nearest, place, s3CityOf } from './pricing-regions';
import type { Region } from './pricing-regions';
import { RegionDialogComponent } from './region-dialog/region-dialog.component';
import { LAUNCH_DATABASES, LAUNCH_PLACES, LAUNCH_POINTS } from './pricing-launchpad';
import { LIBRARY_LANGUAGES, LIBRARY_PARTS, LIBRARY_TITLE } from './pricing-library';
import type { LibraryLanguage } from './pricing-library';
import { PRICING_PATH } from './pricing-path';
import { APPWRITE, APP_STOPS, FIRST_APP, PRICES_READ, SUPABASE, billsOf, gb, matchesOf } from './pricing-dataset';
import type { App, Bills, Match } from './pricing-dataset';

// The same prices for search engines and AI assistants : schema.org offers
const offer = (name: string, price: number, description: string, unit: string, unitCode = 'MON') => ({
    '@type': 'Offer',
    name,
    description,
    price,
    priceCurrency: 'USD',
    priceSpecification: { '@type': 'UnitPriceSpecification', price, priceCurrency: 'USD', unitText: unit, unitCode },
    itemOffered: { '@id': `${SITE_URL}/#software` },
});

const OFFERS = {
    '@type': 'OfferCatalog',
    '@id': `${pageUrl(PRICING_PATH)}#prices`,
    name: 'Prices of API Maker',
    itemListElement: [
        offer('API Maker', 0, `Open source, ${OPEN_SOURCE.licenseName}. On your own servers, as many as you need.`, 'month'),
        offer(ENTERPRISE.name, ENTERPRISE_PRICE.month, 'On your own servers. The same price for each one.', 'server, month'),
        offer(`${ENTERPRISE.name}, a year`, ENTERPRISE_PRICE.year, 'On your own servers, paid for a year, on AWS Marketplace.', 'server, year', 'ANN'),
        ...[FREE, ...PLANS.balanced, ...PLANS.memory, ...PLANS.compute].map(plan => offer(`API Maker Cloud ${plan.name}`, plan.price,
            `${plan.text} ${plan.server}.`, plan.unit.replace('a month', 'month'))),
    ],
};

/**
 * The prices (pricing.content.ts) : a small bill to play with, API Maker and Enterprise on your own servers, the plans of
 * API Maker Cloud, and their comparison. A preview for now : see pricing.content.ts.
 */
@Component({
    selector: 'app-pricing',
    standalone: true,
    imports: [NgTemplateOutlet, RouterLink, FooterComponent, RegionDialogComponent],
    templateUrl: './pricing.component.html',
    styleUrls: ['../features/features.component.scss', '../enterprise/enterprise.scss', './pricing.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PricingComponent {
    readonly path = PRICING_PATH;

    // The tab which is open
    readonly ways = WAYS;
    readonly way = signal<WayId>(WAYS[0].id);
    readonly wayAt = computed(() => WAYS.findIndex(one => one.id === this.way()));
    // Where the mark under it starts, and how wide it is, as parts of the row : the columns of .pr-ways__tabs
    readonly wayMark = computed(() => ({ from: [0, 1, 2][this.wayAt()] / 3.7, part: [1, 1, 1.7][this.wayAt()] / 3.7 }));

    readonly enterprise = ENTERPRISE;
    readonly license = OPEN_SOURCE.licenseName;
    // In the order of the name of their tab
    readonly marketplaces = (['aws', 'azure', 'google'] as const).map(key => MARKETPLACE_LIST.find(place => place.key === key)!);
    readonly price = ENTERPRISE_PRICE;
    readonly openPoints = OPEN_SOURCE_POINTS;
    readonly enterprisePoints = ENTERPRISE_POINTS;
    readonly buyUrl = buyUrl;
    readonly adminAccount = ADMIN_ACCOUNT;
    readonly atlas = ATLAS;
    readonly mongodb = TOPIC_LOGOS.mongodb;

    // The kind of the servers of the Cloud, and where they are : every price of a plan follows them
    readonly kinds = VPS_KINDS;
    readonly kind = signal<VpsKind>('balanced');
    // What the plan Free gives : the team sets it in the Cloud, so the page asks for the numbers of now
    private readonly free = signal(FREE_PLAN);
    readonly board = computed(() => boardOf(this.kind(), this.ssdGb(), this.s3Gb(), this.free()));
    readonly plans = computed(() => this.board().cards);
    // What Free and Lite give is closed at first, as the options are
    readonly freeOpen = signal(false);
    readonly liteOpen = signal(false);
    readonly liteNotes = LITE_NOTES;
    readonly regionCount = REGIONS.length;
    readonly picked = signal<Region>(REGIONS[0]);
    // High Compute is not in every city : the nearest one which has it stands in
    private regionFor(kind: VpsKind): Region {
        return kind !== 'compute' || this.picked().compute ? this.picked() : nearest(this.picked(), one => one.compute);
    }
    readonly region = computed(() => this.regionFor(this.kind()));
    // SSD storage, an option : for one server, in its city. High Memory has some from the start (SSD_OF), until a visitor says something else for that kind
    readonly ssd = SSD_STORAGE;
    private readonly ssdSaid = signal<Partial<Record<VpsKind, boolean>>>({});
    readonly ssdOn = computed(() => this.ssdSaid()[this.kind()] ?? SSD_OF[this.kind()] > 0);
    readonly ssdAt = signal(SSD_STORAGE.sizes.indexOf(100));
    readonly ssdSize = computed(() => SSD_STORAGE.sizes[this.ssdAt()]);
    readonly ssdGb = computed(() => this.ssdOn() ? this.ssdSize() : 0);
    readonly ssdPriceOf = ssdPriceOf;
    readonly ssdPrice = computed(() => ssdPriceOf(this.ssdGb(), this.region().zone));
    // The daily backup of the server, an option of every plan. The smallest server of a kind has the lowest price for it
    readonly copyAges = ['1 day', '1 week', '2 weeks'];
    readonly copyOn = signal(false);
    readonly copyFrom = computed(() => this.copyPrice(VPS_KINDS.find(one => one.id === this.kind())!.first));
    // S3 storage, an option : in the city of the servers, or in the one which stands in (s3CityOf)
    readonly s3 = S3_STORAGE;
    readonly s3On = signal(false);
    readonly s3At = signal(0);
    readonly s3Size = computed(() => S3_STORAGE.sizes[this.s3At()]);
    readonly s3Gb = computed(() => this.s3On() ? this.s3Size() : 0);
    readonly s3PriceOf = s3PriceOf;
    readonly s3City = computed(() => s3CityOf(this.region()));
    readonly s3Price = computed(() => s3PriceOf(this.s3Gb(), this.s3City().zone));
    // The options in the line over their boxes, and in the line of Lite, each with its tick. `price` : for a plan
    readonly optionsOpen = signal(false);
    readonly ticks = computed(() => [
        { id: 'ssd', isOn: this.ssdOn(), text: `${gbText(this.ssdSize())} SSD`, price: () => ssdPriceOf(this.ssdSize(), this.region().zone), set: (isOn: boolean) => this.addSsd(isOn) },
        { id: 's3', isOn: this.s3On(), text: `${gbText(this.s3Size())} S3`, price: () => s3PriceOf(this.s3Size(), this.s3City().zone), set: (isOn: boolean) => this.s3On.set(isOn) },
        { id: 'backup', isOn: this.copyOn(), text: 'Daily backup', price: (plan: string) => this.copyPrice(plan), set: (isOn: boolean) => this.addCopy(isOn) },
    ]);
    // The map on the button of the regions, moved so that the city is in the middle of it (.pr-region__map)
    readonly mapRatio = MAP_RATIO;
    readonly mapAt = computed(() => {
        const { x, y } = place(this.region());
        return `translate(${-x}%, ${-y}%)`;
    });

    // As much memory, here, at Supabase and at Appwrite : only the plans which have such a server at both (pricing-dataset.ts)
    readonly pricesRead = PRICES_READ;
    readonly sources = [...SUPABASE.sources, ...APPWRITE.sources];
    readonly matches = matchesOf(VPS_KINDS.flatMap(({ id }) => PLANS[id]).map(({ id, name }) => ({ id, name, ours: PLAN_SERVERS[id] })));
    readonly coresOf = coresOf;
    // The one a visitor chose. At first the plan most people take, or the first one of the kind which is open
    private readonly matchPicked = signal<Match | null>(null);
    readonly match = computed(() => this.matchPicked() ?? this.matches.find(one => one.kind === this.kind() && one.kind !== 'balanced') ?? this.matches.find(one => one.plan === 'pro') ?? this.matches[0]);
    readonly app = signal<App>(FIRST_APP);
    readonly appParts: { id: keyof App; icon: string; name: string }[] = [
        { id: 'projects', icon: 'fa-cubes', name: 'Projects' },
        { id: 'database', icon: 'fa-database', name: 'Database' },
        { id: 'files', icon: 'fa-image', name: 'Files' },
        { id: 'downloads', icon: 'fa-download', name: 'Downloads' },
    ];
    readonly stops = APP_STOPS;
    readonly bills = computed(() => this.billsFor(this.app()));
    readonly matchCity = computed(() => this.regionFor(this.match().kind).name);
    readonly least = computed(() => Math.min(...this.bills().totals));
    // The names over the bills, ours first
    readonly billNames = computed(() => ['API Maker Cloud', ...this.match().rivals.map(one => one.from.name)]);
    // What each of the two asks more than we do (below 0 : less), and from how many projects on that turns
    readonly verdicts = computed(() => {
        const more = ({ totals }: Bills, at: number) => Math.round((totals[at + 1] - totals[0]) * 100) / 100;
        return this.match().rivals.map((_, at) => {
            const now = more(this.bills(), at);
            const turns = now > 0 ? undefined : this.stops.projects.find(projects => projects > this.app().projects && more(this.billsFor({ ...this.app(), projects }), at) > 0);
            return { more: now, turnsAt: turns ?? 0 };
        });
    });
    readonly gb = gb;

    readonly openLogos = OPEN_SOURCE_LOGOS;
    readonly enterpriseLogos = ENTERPRISE_LOGOS;
    readonly launchPlaces = LAUNCH_PLACES;
    readonly launchAt = signal(LAUNCH_PLACES[0]);
    readonly launchDatabases = LAUNCH_DATABASES;
    readonly launchPoints = LAUNCH_POINTS;
    readonly libraryTitle = LIBRARY_TITLE;
    readonly libraryParts = LIBRARY_PARTS;
    readonly languages = LIBRARY_LANGUAGES;
    // The language shown in the box of the library
    readonly language = signal<LibraryLanguage>(LIBRARY_LANGUAGES[0]);
    readonly copied = signal(false);
    readonly compareSelf = COMPARE_SELF;
    readonly inEveryPlan = IN_EVERY_PLAN;
    readonly benefits = MARKETPLACE_BENEFITS;
    readonly accounts = ACCOUNT_EXAMPLES;
    readonly accountParts = ACCOUNT_PARTS;
    readonly accountNames = ACCOUNT_NAMES;
    // Where the help on admin accounts opens, in px of the page : under the icon which was pressed, or above it where there is no room
    readonly helpAt = signal({ left: 0, top: 0, tip: 0, above: false });
    readonly helpOn = signal<StorageHelpId>('ssd');
    readonly storageHelp = computed(() => storageHelpOf(this.helpOn(), this.region().zone));
    readonly faqs = computed(() => pricingFaqs(this.free()));
    readonly usd = usd;
    readonly amount = gbText;

    // The bill of the hero
    readonly most = { services: 100, servers: 10 };
    readonly services = signal(50);
    readonly servers = signal(1);
    // The last ones added, the newest first
    readonly chips = computed(() => Array.from({ length: Math.min(3, this.services()) }, (_, i) => {
        const id = this.services() - i;
        return { id, name: SERVICE_NAMES[(id - 1) % SERVICE_NAMES.length] };
    }));
    readonly rack = computed(() => Array.from({ length: this.servers() }, (_, i) => i + 1));
    // Up to five servers stand in one row, more in two
    readonly oneRow = computed(() => this.servers() <= 5);
    // Every server runs them all, so each one shows the same drawing : a square for each microservice, as large as fits
    readonly drawing = computed(() => {
        const width = this.oneRow() ? 430 / this.servers() - 28 : 60;
        const height = this.oneRow() ? 84 : 34;
        const columns = Math.max(Math.ceil(Math.sqrt(this.services() * width / height)), 6);
        const rows = Math.max(Math.ceil(this.services() / columns), this.oneRow() ? 5 : 3);
        let path = '';
        for (let i = 0; i < this.services(); i++) path += `M${i % columns + 0.18} ${Math.floor(i / columns) + 0.18}h.64v.64h-.64z`;
        return { box: `0 0 ${columns} ${rows}`, path };
    });
    readonly bill = computed(() => [
        { name: 'API Maker', note: 'open source', month: 0 },
        { name: 'Enterprise', note: 'on your servers', month: enterpriseMonthly(this.servers()) },
        { name: 'Cloud Pro', note: 'servers included', month: planPrice('pro') * this.servers() },
    ]);

    private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));

    constructor() {
        inject(SeoService).set({
            title: 'API Maker Pricing: Pay for Servers, Not Microservices or Projects',
            description: `API Maker is free and open source. Enterprise is ${usd(ENTERPRISE_PRICE.month)} a month for each server. No price for microservices, projects, APIs or users.`,
            path: PRICING_PATH,
            crumbs: [{ name: 'Pricing', path: PRICING_PATH }],
            faqs: PRICING_FAQS,
            jsonLd: [OFFERS],
            noindex: PRICING_IS_PREVIEW,
        });
        // An address with the id of a part opens its tab : /pricing#cloud
        afterNextRender(() => {
            const id = location.hash.slice(1);
            // Straight there, and after the site has set the scroll of a new page to its top
            const isHere = [this.openWayOf(id), this.unfold(id)].some(Boolean);
            if (isHere) setTimeout(() => this.land(this.shownAt(id)), 250);
            // When there is nothing else to do
            const ask = () => void askFreePlan().then(free => free && this.free.set(free));
            if ('requestIdleCallback' in window) window.requestIdleCallback(ask, { timeout: 4000 });
            else setTimeout(ask, 2000);
        });
    }

    // The words of a cell which has more than a yes or a no
    asLogos(cell: CompareCell): { logos: Logo[]; text: string } | null {
        return typeof cell === 'object' ? cell : null;
    }

    // So many squares in a row, each one unit wide
    line(count: number): string {
        return Array.from({ length: count }, (_, i) => `M${i + 0.14} 0h.72v1h-.72z`).join('');
    }

    addService(): void {
        this.services.update(count => Math.min(count + 1, this.most.services));
    }

    // How far a slider is, for the colour of its track
    filled(value: number, most: number): string {
        return `${((value - 1) / (most - 1)) * 100}%`;
    }

    planPriceHere(id: string): number {
        return planPriceIn(id, this.region().zone);
    }

    // The lowest price of a kind, for its tab
    firstPrice(kind: (typeof VPS_KINDS)[number]): number {
        return firstPriceIn(kind.first, this.region().zone);
    }

    copyPrice(id: string): number {
        return copyPriceIn(id, this.region().zone);
    }

    addSsd(isOn: boolean): void {
        this.ssdSaid.update(said => ({ ...said, [this.kind()]: isOn }));
    }

    addCopy(isOn: boolean): void {
        this.copyOn.set(isOn);
    }

    // What a visitor has on top of a server, each with its price, and how to take it away again
    addedTo(id: string): { icon: string; size: string; name: string; short: string; price: number; remove: () => void }[] {
        return [
            ...(this.ssdGb() ? [{ icon: 'fa-hard-drive', size: gbText(this.ssdGb()), name: 'SSD storage, for its data', short: 'SSD', price: this.ssdPrice(), remove: () => this.addSsd(false) }] : []),
            ...(this.copyOn() ? [{ icon: 'fa-clock-rotate-left', size: 'Daily backup', name: 'Of the server, without the added SSD', short: 'daily backup', price: this.copyPrice(id), remove: () => this.addCopy(false) }] : []),
            ...(this.s3Gb() ? [{ icon: 'fa-box-archive', size: gbText(this.s3Gb()), name: 'S3 storage, for files', short: 'S3', price: this.s3Price(), remove: () => this.s3On.set(false) }] : []),
        ];
    }

    fullPrice(id: string): number {
        return this.addedTo(id).reduce((sum, one) => sum + one.price, this.planPriceHere(id));
    }

    // "$89 server + $15 SSD"
    sumOf(id: string): string {
        return [`${usd(this.planPriceHere(id))} server`, ...this.addedTo(id).map(one => `${usd(one.price)} ${one.short}`)].join(' + ');
    }

    // The bills of an app, on the servers of the plan which is open
    private billsFor(app: App): Bills {
        const match = this.match();
        const region = this.regionFor(match.kind);
        const free = spaceOf(match.plan)!.disk;
        return billsOf(match, app, { free, price: planPriceIn(match.plan, region.zone), zone: region.zone, s3: s3CityOf(region).zone });
    }

    pickMatch(match: Match): void {
        this.matchPicked.set(match);
    }

    setApp(part: keyof App, at: number): void {
        this.app.update(app => ({ ...app, [part]: APP_STOPS[part][at] }));
    }

    // What a GB of memory costs on a high memory plan
    perGb(id: string): string {
        const plan = PLAN_SERVERS[id];
        return plan?.kind === 'memory' ? `$${(this.planPriceHere(id) / plan.memory).toFixed(2)}` : '';
    }

    pick(language: LibraryLanguage): void {
        this.language.set(language);
        this.copied.set(false);
    }

    copyInstall(): void {
        const language = this.language();
        navigator.clipboard?.writeText(language.install).then(() => {
            if (this.language() !== language) return;
            this.copied.set(true);
            setTimeout(() => this.copied.set(false), 1800);
        }, () => undefined); // the browser said no : the commands can still be selected
    }

    // Runs before the browser opens the help (popovertarget)
    placeHelp(event: Event, most = 360, height = 400): void {
        const icon = (event.currentTarget as HTMLElement).getBoundingClientRect();
        const page = document.documentElement.clientWidth;
        const width = Math.min(most, page - 24); // .pr-help
        const middle = icon.left + icon.width / 2;
        const left = Math.max(12, Math.min(middle - width / 2, page - width - 12));
        const above = icon.bottom + height > window.innerHeight && icon.top > height + 80; // the bar of the site
        this.helpAt.set({ left: left + window.scrollX, top: (above ? icon.top - 10 : icon.bottom + 10) + window.scrollY, tip: middle - left, above });
    }

    // One panel explains the SSD storage, the S3 storage and the backups
    explain(event: Event, id: StorageHelpId): void {
        this.helpOn.set(id);
        this.placeHelp(event, 440, id === 'backups' ? 640 : 520);
    }

    toTop(): void {
        if (this.browser) document.body.scrollTop = document.documentElement.scrollTop = 0;
    }

    // A link to a part of this page. Its href stays for a new tab : a plain "#id" would open the home page (<base href="/">)
    jump(event: MouseEvent, id: string): void {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        this.openWayOf(id);
        this.unfold(id);
        if (WAYS.some(one => one.part === id)) this.openWay(this.way());
        setTimeout(() => showPart(this.shownAt(id))); // once its tab is drawn
    }

    // A link to a whole tab shows the tabs too, so one sees which is open
    private shownAt(id: string): string {
        return WAYS.some(one => one.part === id) ? 'ways' : id;
    }

    // The browser goes to the part of the address too, slowly (scroll-behavior), and to where it was before its tab or its fold opened.
    // That movement can still run and carry on past the part : once it ends, there again
    private land(id: string): void {
        const go = () => document.getElementById(id)?.scrollIntoView({ behavior: 'instant', block: 'start' });
        go();
        document.addEventListener('scrollend', go, { once: true });
        setTimeout(() => document.removeEventListener('scrollend', go), 1200); // from here on, the visitor moves the page
    }

    // The tab, and its part in the address of the page, so a copied link opens it
    openWay(id: WayId): void {
        this.way.set(id);
        history.replaceState(history.state, '', `${location.pathname}${location.search}#${WAYS.find(one => one.id === id)!.part}`);
    }

    // Opens the tab a part of the page is in, if it is in one
    private openWayOf(part: string): boolean {
        const way = document.getElementById(part)?.closest<HTMLElement>('[data-way]')?.dataset['way'] as WayId | undefined;
        if (way) this.way.set(way);
        return !!way;
    }

    // A part which is closed until it is asked for : a link to it asks for it
    private unfold(part: string): boolean {
        const fold = document.getElementById(part);
        if (!(fold instanceof HTMLDetailsElement)) return false;
        return fold.open = true;
    }

    // The arrows, Home and End move between the tabs
    onWayKey(event: KeyboardEvent): void {
        const last = WAYS.length - 1;
        const at = this.wayAt();
        const next = { ArrowRight: at === last ? 0 : at + 1, ArrowDown: at === last ? 0 : at + 1, ArrowLeft: at ? at - 1 : last, ArrowUp: at ? at - 1 : last, Home: 0, End: last }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        this.openWay(WAYS[next].id);
        document.getElementById(`pr-way-${WAYS[next].id}`)?.focus();
    }
}
