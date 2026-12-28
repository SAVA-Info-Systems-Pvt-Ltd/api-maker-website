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
    CUSTOM_POINTS, HELP_OF_ROW, S3_STORAGE, SSD_STORAGE, WAYS, VPS_KINDS, boardOf, buyUrl, coresOf, gbText,
    enterpriseMonthly, planPrice, planPriceIn, pricingFaqs, s3PriceOf, spaceOf, ssdPriceOf, storageHelpOf, usd,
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
import { APPWRITE, EXAMPLE_APP, PRICES_READ, SUPABASE, csv, gb, rivalBills } from './pricing-dataset';
import type { MatchBy } from './pricing-dataset';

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
        ...[...PLANS.balanced, ...PLANS.memory, ...PLANS.compute].map(plan => offer(`API Maker Cloud ${plan.name}`, plan.price,
            `${plan.text} ${plan.facts[0].value}.`, plan.unit.replace('a month', 'month'))),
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
    readonly wayMark = computed(() => ({ from: [0, 1, 2.7][this.wayAt()] / 3.7, part: [1, 1.7, 1][this.wayAt()] / 3.7 }));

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
    readonly board = computed(() => boardOf(this.kind(), this.region().zone, this.ssdGb(), this.s3Gb(), this.free()));
    readonly plans = computed(() => this.board().cards);
    readonly mostSpace = computed(() => Math.max(...this.plans().map(plan => plan.space.total)));
    readonly kindText = computed(() => VPS_KINDS.find(one => one.id === this.kind())!.text);
    readonly regionCount = REGIONS.length;
    readonly picked = signal<Region>(REGIONS[0]);
    // High Compute is not in every city : the nearest one which has it stands in
    readonly region = computed(() => this.kind() !== 'compute' || this.picked().compute ? this.picked() : nearest(this.picked(), one => one.compute));
    // SSD storage, an option : for one server, in its city
    readonly ssd = SSD_STORAGE;
    readonly ssdOn = signal(false);
    readonly ssdAt = signal(1);
    readonly ssdGb = computed(() => this.ssdOn() ? SSD_STORAGE.sizes[this.ssdAt()] : 0);
    readonly ssdPrice = computed(() => ssdPriceOf(this.ssdGb(), this.region().zone));
    // S3 storage, an option : in the city of the servers, or in the one which stands in (s3CityOf)
    readonly s3 = S3_STORAGE;
    readonly s3On = signal(false);
    readonly s3At = signal(0);
    readonly s3Gb = computed(() => this.s3On() ? S3_STORAGE.sizes[this.s3At()] : 0);
    readonly s3City = computed(() => s3CityOf(this.region()));
    readonly s3Price = computed(() => s3PriceOf(this.s3Gb(), this.s3City().zone));
    // The storage which is ticked, as a part of the server on every card
    readonly added = computed(() => [
        ...(this.ssdGb() ? [{ icon: 'fa-hard-drive', size: gbText(this.ssdGb()), name: 'SSD storage, for its data', price: this.ssdPrice() }] : []),
        ...(this.s3Gb() ? [{ icon: 'fa-box-archive', size: gbText(this.s3Gb()), name: 'S3 storage, for files', price: this.s3Price() }] : []),
    ]);
    // A small map around the city, on the button of the regions
    readonly mapAt = computed(() => {
        const { x, y } = place(this.region());
        const zoom = 7;
        const tall = zoom / MAP_RATIO * 88 / 52; // the size of that map : .pr-region__map
        return { size: `${zoom * 100}% auto`, x: `${(x * zoom - 50) / (zoom - 1)}%`, y: `${(y * tall - 50) / (tall - 1)}%` };
    });
    readonly customPoints = CUSTOM_POINTS;

    // The same app, here and at two others : on the server of one of the plans of the kind, next to their nearest size (pricing-dataset.ts)
    readonly app = EXAMPLE_APP;
    readonly pricesRead = PRICES_READ;
    readonly sources = [...SUPABASE.sources, ...APPWRITE.sources];
    readonly billPlans = computed(() => this.fitting().filter(plan => plan.kind === this.kind()));
    // The plan a visitor chose there. At first it is the one most people take
    readonly billPicked = signal('');
    readonly billPlan = computed(() => this.billPlans().find(plan => plan.id === this.billPicked()) ?? this.billPlans().find(plan => plan.featured) ?? this.billPlans()[0]);
    readonly projects = signal(1);
    readonly downloads = signal(1);
    readonly mostOf = { projects: 20, downloads: 5 };
    // One buys High Compute for its cores, the two others for their memory. A visitor can turn it
    readonly matches: { id: MatchBy; name: string; icon: string; text: string }[] = [
        { id: 'memory', name: 'Same memory', icon: 'fa-memory', text: 'for data and many services' },
        { id: 'vcpu', name: 'Same vCPU', icon: 'fa-microchip', text: 'for heavy code' },
    ];
    readonly matchPicked = signal<MatchBy | null>(null);
    readonly match = computed<MatchBy>(() => this.matchPicked() ?? (this.kind() === 'compute' ? 'vcpu' : 'memory'));
    // The files of the app are in S3 storage, so its price is in our bill, ticked or not
    readonly oursS3 = computed(() => s3PriceOf(EXAMPLE_APP.files, this.s3City().zone));
    // Its downloads are those files, so all of them are priced
    readonly oursDownloads = computed(() => this.downloads() * S3_STORAGE.downloadPrices[this.s3City().zone]);
    // The plans with a server of its own, each with its bill and the two others. Where the disk has no room for the database of the app, it has SSD storage
    private readonly fitting = computed(() => VPS_KINDS.flatMap(({ id: kind }) => PLANS[kind])
        .filter(plan => PLAN_SERVERS[plan.id])
        .map(({ id, name, featured }) => {
            const has = PLAN_SERVERS[id];
            const ssd = spaceOf(id)!.disk < EXAMPLE_APP.database ? EXAMPLE_APP.database : 0;
            const oursSsd = ssdPriceOf(ssd, this.region().zone);
            const server = this.planPriceHere(id);
            return { id, name, featured, ...has, disk: has.disk + ssd, ssd, oursSsd, cores: coresOf(has.kind), server, total: server + oursSsd + this.oursS3() + this.oursDownloads() };
        }));
    readonly compared = computed(() => this.fitting().map(plan => ({
        plan,
        bills: rivalBills(plan, this.match(), this.projects(), this.downloads()).map(bill => ({ ...bill, less: bill.total - plan.total })),
    })));
    readonly bills = computed(() => this.compared().find(row => row.plan.id === this.billPlan().id)!.bills);
    readonly mostBill = computed(() => Math.max(this.billPlan().total, ...this.bills().map(bill => bill.total)));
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
    readonly benefits = MARKETPLACE_BENEFITS;
    readonly accounts = ACCOUNT_EXAMPLES;
    readonly accountParts = ACCOUNT_PARTS;
    readonly accountNames = ACCOUNT_NAMES;
    // Where the help on admin accounts opens, in px of the page : under the icon which was pressed, or above it where there is no room
    readonly helpAt = signal({ left: 0, top: 0, tip: 0, above: false });
    readonly helpOn = signal<StorageHelpId>('ssd');
    readonly storageHelp = computed(() => storageHelpOf(this.helpOn(), this.region().zone));
    readonly helpOfRow = HELP_OF_ROW;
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

    isNo(cell: CompareCell): boolean {
        return cell === false || cell === 'No';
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
        return planPriceIn(kind.first, this.region().zone);
    }

    // The table of the comparison, as it is on the page, for a spreadsheet
    saveCsv(): void {
        const rows = this.compared().flatMap(({ plan, bills }) => [
            { name: `API Maker Cloud ${plan.name}`, server: plan.name, vcpu: plan.vcpu as number | null, cores: plan.cores as string, memory: plan.memory, disk: plan.disk, price: plan.server, total: plan.total, note: plan.ssd ? `With ${plan.ssd} GB of SSD storage for the database` : '', url: SITE_URL },
            ...bills.map(bill => ({
                name: bill.name, server: bill.server, vcpu: bill.size.vcpu, cores: bill.cores, memory: bill.size.memory, disk: Math.max(bill.size.disk, EXAMPLE_APP.database),
                price: bill.size.price, total: bill.total, note: bill.onRequest ? 'Without the price of the plan, which is on request' : '', url: bill.sources.map(one => one.url).join(' '),
            })),
        ].map(row => ({
            'Next to': plan.name, 'Provider': row.name, 'Server': row.server, 'vCPU': row.vcpu ?? 'not public', 'Cores': row.cores, 'Memory (GB)': row.memory, 'Disk (GB)': row.disk,
            'Server, $ a month': row.price, 'Bill, $ a month': row.total, 'Projects': this.projects(), 'Database (GB)': EXAMPLE_APP.database, 'Files (GB)': EXAMPLE_APP.files,
            'Downloads (TB)': this.downloads(), 'Region of API Maker': this.region().name, 'Matched by': this.match() === 'memory' ? 'memory' : 'vCPU', 'Read on': PRICES_READ, 'Note': row.note, 'Source': row.url,
        })));
        const link = document.createElement('a');
        link.href = URL.createObjectURL(new Blob(['\ufeff', csv(rows)], { type: 'text/csv;charset=utf-8' }));
        link.download = 'api-maker-supabase-appwrite-prices.csv';
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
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
