import { ENTERPRISE, MARKETPLACES, MARKETPLACE_WORDS, Marketplace, OPEN_SOURCE } from '../shared/editions';
import { TOPIC_LOGOS } from '../topic-pages/topic-logos';
import type { TopicLogo } from '../topic-pages/topic-page.types';
import { FREE_PLAN, sizeParts, sizeText } from './free-plan';
import type { FreePlan } from './free-plan';
import { LIBRARY_LANGUAGES } from './pricing-library';

/*
 * Every price of API Maker : the one place the pricing page reads them from.
 *
 * The rule behind them : a price follows servers, never APIs, microservices, projects, users or developers. That is how the engine
 * works : a microservice or a project is an admin account of one installation (src/app/microservices), every server of the installation
 * runs them all, and a license of Enterprise is for one server, of any size. So nothing else is counted.
 *
 * The page is a preview (owner's choice, 25 Dec 2026) : it opens by its address only. Nothing on the site links it, search
 * engines are told noindex, and it is in no sitemap, no llms.txt and not in the search of the site. To publish it :
 * 1. PRICING_PATH = '/pricing' (pricing-path.ts) and PRICING_IS_PREVIEW = false ;
 * 2. link it (navbar, footer), and add it to sitePages() of build-work/llms.ts ;
 * 3. the plans below on sale on API Maker Cloud, at these prices and limits (its servers, SSD storage and S3 storage are, the plan Free is once the team added a server and a bucket for it there),
 *    and the listings in MARKETPLACES (src/app/shared/editions.ts) at the price below.
 */

export const PRICING_IS_PREVIEW = true;

// Where the plans "we run it for you" are bought
export const CLOUD_URL = 'https://cloud.apimaker.dev';

// What the page calls an admin account, in one sentence
export const ADMIN_ACCOUNT = 'An admin account is one project or one microservice, with its own APIs, database, code and Git repository.';

// 250 GB, 1.1 TB
export const gbText = (gb: number): string => gb < 1000 ? `${gb} GB` : `${(gb / 1000).toLocaleString('en-US', { maximumFractionDigits: 1 })} TB`;
// Whole dollars without cents
/** `$12`, `$4.80`, and with `digits` the price of a GB: `$0.028`. */
export const usd = (amount: number, digits = 2): string => `$${amount.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(amount) ? 0 : 2, maximumFractionDigits: digits })}`;

// ── API Maker Enterprise, on your own servers ─────────────────
/*
 * One price for each server, however many : it is what the public listings of the three marketplaces can sell (checked 25 Dec 2026 in their
 * docs). AWS sells a contract by the month or by 12 months, at the same price for each server ; Google and Azure bill an hourly rate for each VM.
 * None of them has a lower price from the sixth server on. Only a private offer can, for one buyer.
 */
export const ENTERPRISE_PRICE = {
    month: 49,          // a server, for a month
    year: 490,          // a server, for a year : on AWS Marketplace only
} as const;

export const enterpriseMonthly = (servers: number): number => servers * ENTERPRISE_PRICE.month;

// Logos, on light tiles in both themes (topic-logos.ts)
export interface Logo { name: string; src: string }
const logos = (...ids: TopicLogo[]): Logo[] => ids.map(id => TOPIC_LOGOS[id]);

// What TypeScript and JavaScript run on, in both editions (docs : languages/index.md)
export const RUNTIMES: Logo[] = [
    TOPIC_LOGOS.nodejs,
    { name: 'Bun', src: 'assets/images/languages/bun.svg' },
    { name: 'Deno', src: 'assets/images/languages/deno.svg' },
];
const LANGUAGES: Logo[] = [...RUNTIMES, ...logos('python', 'php', 'csharp', 'go', 'rust', 'java', 'kotlin')];
const DATABASES = logos('postgresql', 'mysql', 'mariadb', 'mongodb');
const EVERY_DATABASE = [...DATABASES, ...logos('sqlserver', 'oracle')];
// On API Maker Cloud : those we install, and those a customer brings by connection string. The website of the Cloud says the same (api_maker_cloud : src/website/content/board.ts)
const INSTALLED: Logo[] = [
    ...logos('postgresql', 'mysql', 'mariadb'),
    { ...TOPIC_LOGOS.percona, name: 'Percona Server' },
    TOPIC_LOGOS.tidb,
];
const CONNECTED = logos('sqlserver', 'mongodb', 'oracle');

// API Maker as a library of an app (pricing-library.ts)
const LIBRARY_LOGOS: Logo[] = LIBRARY_LANGUAGES.map(({ name, src }) => ({ name, src }));

export const OPEN_SOURCE_LOGOS = [
    { name: 'Runs your sandbox code on', logos: RUNTIMES },
    { name: 'Databases', logos: DATABASES },
];
export const ENTERPRISE_LOGOS = [
    { name: 'Runs your sandbox code on', logos: LANGUAGES },
    { name: 'Databases', logos: EVERY_DATABASE },
];

// Under them, the page adds the line of the library, with a link for each language
export const OPEN_SOURCE_POINTS = [
    'As many servers, admin accounts, APIs and users as you need',
    'REST APIs for every table',
    'Supabase\'s APIs: REST, Auth, Storage, Realtime, Edge Functions',
    'Access control, single sign-on, tests and Git',
];

export const ENTERPRISE_POINTS = [
    'Everything of API Maker, and support from the team which makes it',
    'Joins between two database servers',
    'AI that builds, fixes and reports, with your own keys',
    'Automatic backups, indexes, analytics, pipelines and HTTPS',
    'Rate limits, and built-in multi-tenancy for your SaaS',
];

// ── The marketplaces : the only places Enterprise is sold (owner's rule, 16 Dec 2026) ──
export interface MarketplaceOffer { key: Marketplace['key']; name: string; logo: string; url: string; pay: string; text: string }

// Until a listing is live (its url in MARKETPLACES), its link opens the front page of the marketplace. A search for "API Maker" would
// show the products of others
// A month of a cloud has 730 hours
const AN_HOUR = `About $${(ENTERPRISE_PRICE.month / 730).toFixed(3)} an hour for a server, while it runs`;
const MARKETPLACE_OFFERS: Record<Marketplace['key'], Omit<MarketplaceOffer, 'key' | 'name'>> = {
    aws: {
        logo: '', url: 'https://aws.amazon.com/marketplace', // its logo is drawn from the icon font (pricing.component.scss)
        pay: `${usd(ENTERPRISE_PRICE.month)} a month, or ${usd(ENTERPRISE_PRICE.year)} a year`, text: 'A contract for each server, on your AWS bill.',
    },
    google: {
        logo: 'assets/images/clouds/google-cloud.svg', url: 'https://cloud.google.com/marketplace',
        pay: 'By the hour', text: `${AN_HOUR}, on your Google Cloud bill.`,
    },
    azure: {
        logo: 'assets/images/clouds/azure.svg', url: 'https://marketplace.microsoft.com',
        pay: 'By the hour', text: `${AN_HOUR}, on your Azure bill.`,
    },
};
export const MARKETPLACE_LIST: MarketplaceOffer[] = MARKETPLACES.map(place => {
    const offer = MARKETPLACE_OFFERS[place.key];
    return { ...offer, key: place.key, name: place.name, url: place.url || offer.url };
});

export const MARKETPLACE_BENEFITS = [
    { icon: 'fa-receipt', name: 'One bill', text: 'Your cloud bills Enterprise with the rest of your account. No card and no account with us.' },
    { icon: 'fa-rocket', name: 'A server which is ready', text: 'It starts from an image with API Maker inside. Choose your password a minute later.' },
    { icon: 'fa-key', name: 'No license key', text: 'Nothing to paste, renew or move: the server asks its own cloud.' },
    { icon: 'fa-shield-halved', name: 'Your data stays with you', text: 'The server runs in your own cloud account, and nothing of yours is sent to us.' },
    { icon: 'fa-lock', name: 'Secrets of its own', text: 'Each server makes its own secrets at its first start. No two buyers share one.' },
    { icon: 'fa-headset', name: 'Support included', text: 'From the team which makes API Maker.' },
];

// ── API Maker Cloud : we run the servers ──────────────────────
export interface CloudPlan {
    id: string;
    name: string;
    price: number;          // a month
    unit: string;
    text: string;
    featured?: boolean;
    server: string;         // for search engines
    support: string;
}

/*
 * The space of a plan with a server of its own, in GB. Its disk is there for websites, files and the database, but for the 20 GB
 * we keep for the system, API Maker and the sandboxes (docs : install-on-server.md asks for 20 GB). Downloads, in TB a month : what the
 * server includes. Those of S3 storage are not in them.
 */
const KEPT = 20;
export interface CloudSpace { disk: number; ssd: number; s3: number; total: number; downloads: number }
// With SSD storage, the data of the server is there, and its own disk is left to the system
export const cloudSpace = (disk: number, ssd: number, s3: number, downloads: number): CloudSpace => {
    const own = ssd ? 0 : Math.max(0, disk - KEPT);
    return { disk: own, ssd, s3, total: own + ssd + s3, downloads };
};

/*
 * The kinds of servers. Every one is a server of your own. The cores of a balanced one work for other servers too, the cores of the
 * two others are for you alone. A price is for the three zones of pricing-regions.ts : most cities, Jakarta, São Paulo.
 */
export type VpsKind = 'balanced' | 'memory' | 'compute';
export type Zone = 0 | 1 | 2;
export type ZonePrices = [number, number, number];
// The SSD storage which is on from the start, in GB : the disk of a High Memory server is small. A visitor can take it away
export const SSD_OF: Record<VpsKind, number> = { balanced: 0, memory: 100, compute: 0 };
export const VPS_KINDS: { id: VpsKind; name: string; icon: string; first: string }[] = [
    { id: 'balanced', name: 'Balanced', icon: 'fa-scale-balanced', first: 'lite' },
    { id: 'memory', name: 'High Memory', icon: 'fa-memory', first: 'memory-plus' },
    { id: 'compute', name: 'High Compute', icon: 'fa-microchip', first: 'compute-plus' },
];

/*
 * SSD storage is an option too, for one server : a second disk, where its databases, websites and files are. High Memory has some from the start
 * (SSD_OF). `prices` is for a GB a month, by the zone of the server. `least` and `most` : the sizes there are, in GB. `sizes` : those of the page.
 */
export const SSD_STORAGE = { prices: [0.15, 0.18, 0.21] as ZonePrices, least: 10, most: 16000, sizes: [50, 100, 250, 500, 1000, 2000, 5000, 10000] };
export const ssdPriceOf = (gb: number, zone: Zone): number => Math.round(gb * SSD_STORAGE.prices[zone] * 100) / 100;

/*
 * S3 storage is an option, bought once for all the servers : no price of a plan has it. `prices` is for a GB a month, by the zone of the city it is in : a day
 * costs its part of a month of what the buckets held that day. It is what Linode asks ($0.02, $0.024, $0.028), with 40% of the Cloud on top, as its root
 * user decides. `sizes` in GB, for the page. `downloadPrices` : for every TB (1,000 GB) downloaded from it, from the first GB on, Linode's price with 25% on
 * top. The downloads of a server are its own, and none of them are for S3 storage. Uploads are free. Where it can be : `s3` of pricing-regions.ts.
 */
export const S3_STORAGE = { prices: [0.028, 0.0336, 0.0392] as ZonePrices, downloadPrices: [6.25, 18.75, 8.75] as ZonePrices, sizes: [250, 500, 1000, 2000, 5000, 10000] };
export const s3PriceOf = (gb: number, zone: Zone): number => Math.round(gb * S3_STORAGE.prices[zone] * 100) / 100;

// ── What the question marks at the storage and at the backups explain ──
// The Cloud says the same in its own pages (api_maker_cloud : environments/shared/help-texts.ts). `isMissing` : what no backup has
export type StorageHelpId = 'ssd' | 's3' | 'backups';
export interface StorageHelp {
    title: string;
    text: string;
    places: { icon: string; name: string; text: string; isMissing?: boolean }[];
    example: { title: string; steps: string[] };
    watch: string;
}
export const storageHelpOf = (id: StorageHelpId, zone: Zone): StorageHelp => {
    const ssd = (gb: number) => `${gb} GB for ${usd(ssdPriceOf(gb, zone))} a month`;
    const s3 = (gb: number) => `${usd(s3PriceOf(gb, zone))} a month`;
    const helps: Record<StorageHelpId, StorageHelp> = {
        ssd: {
            title: 'How SSD storage works',
            text: 'It is a second, fast disk for one server. Everything which grows moves onto it.',
            places: [
                { icon: 'fa-server', name: 'The disk of the server', text: 'Keeps the system, API Maker and its settings.' },
                { icon: 'fa-hard-drive', name: 'The SSD storage', text: 'Holds your databases, websites and files, and the daily backups of the databases.' },
            ],
            example: {
                title: 'An example: a shop on Pro',
                steps: [
                    'It has 45 GB of data on its disk of 80 GB, and gets more every week.',
                    `You add ${ssd(100)}. The data moves onto it while the shop goes on, and is away for a minute or two at the end.`,
                    `Later you make it ${ssd(200)}. The server restarts once, and nothing has to move.`,
                ],
            },
            watch: 'You pay for the size you choose. It can grow at any time, and not shrink. The daily backup of the server does not have it.',
        },
        s3: {
            title: 'How S3 storage works',
            text: 'It is a place for files which belongs to no server. Every program which speaks S3 reads and writes it with a key.',
            places: [
                { icon: 'fa-hard-drive', name: 'SSD storage', text: 'A disk of one server, for databases and whatever has to be fast.' },
                { icon: 'fa-box-archive', name: 'S3 storage', text: 'For uploads, images and backups. It costs less for a GB, and all your servers share it.' },
            ],
            example: {
                title: 'An example: an app with photos',
                steps: [
                    `180 GB of photos cost ${s3(180)}, ${usd(S3_STORAGE.prices[zone], 4)} for each GB.`,
                    `60 GB of backups come to them. Together they are 240 GB: ${s3(240)}.`,
                    'Each day costs its part of a month of what they held that day. When you delete files, the next day costs less.',
                    `400 GB of downloads in a month cost ${usd(S3_STORAGE.downloadPrices[zone] * 0.4)}. Uploads are free.`,
                ],
            },
            watch: 'The data center keeps each file several times, but nobody makes a backup of it: a file you delete is gone.',
        },
        backups: {
            title: 'How the daily backups work',
            text: 'Each database has a backup every day, on every paid plan. A daily copy of the whole server is an option of each of them.',
            places: [
                { icon: 'fa-server', name: 'A copy of the server', text: 'Its own disk, with all that is on it. Yesterday, last week and the week before are kept.' },
                { icon: 'fa-database', name: 'A backup of each database', text: 'A file every day, kept for 7 days, or for up to 60 when you choose so.' },
                { icon: 'fa-hard-drive', name: 'SSD storage you add is not in the copy', text: 'Only the own disk of a server is copied, so files on the storage are in no backup.', isMissing: true },
                { icon: 'fa-box-archive', name: 'S3 storage is not in it either', text: 'It belongs to no server.', isMissing: true },
            ],
            example: {
                title: 'An example: 200 GB of SSD storage',
                steps: [
                    'A database and photos are on it. Every evening the database is written into a file, and the newest file is also kept on the own disk of the server, while there is room.',
                    'The server breaks: with the option, its copy of yesterday comes back, and the storage is connected again as it was.',
                    'The storage itself is lost: the database comes back from its newest file. The photos are gone.',
                ],
            },
            watch: 'Files you can not make again need a second place. S3 storage is one.',
        },
    };
    return helps[id];
};
// Memory and disk in GB, downloads in TB a month : the server as the data center has it. The prices are without SSD storage and S3 storage.
// `copies` : what the daily backup of the server costs. It is an option of every plan, and in none of the prices. A price and its option belong together :
// change both, so that a plan with its backup costs what it should
export interface PlanServer { kind: VpsKind; vcpu: number; memory: number; disk: number; downloads: number; prices: ZonePrices; copies: ZonePrices }
const server = (kind: VpsKind, vcpu: number, memory: number, disk: number, downloads: number, prices: ZonePrices, copies: ZonePrices): PlanServer =>
    ({ kind, vcpu, memory, disk, downloads, prices, copies });
export const PLAN_SERVERS: Record<string, PlanServer> = {
    'lite': server('balanced', 1, 1, 25, 1, [10, 12, 14], [2, 3, 3]),
    'starter': server('balanced', 1, 2, 50, 2, [16, 19, 25], [3, 3, 4]),
    'pro': server('balanced', 2, 4, 80, 4, [44, 49, 59], [5, 6, 7]),
    'business': server('balanced', 4, 8, 160, 5, [69, 79, 89], [10, 12, 14]),
    'memory-plus': server('memory', 2, 24, 20, 5, [89, 109, 129], [10, 10, 10]),
    'memory-pro': server('memory', 2, 48, 40, 6, [179, 209, 249], [10, 20, 20]),
    'memory-max': server('memory', 4, 90, 90, 7, [349, 419, 489], [30, 30, 40]),
    'compute-plus': server('compute', 2, 4, 80, 4, [64, 73, 82], [5, 6, 7]),
    'compute-pro': server('compute', 4, 8, 160, 5, [109, 127, 145], [10, 12, 14]),
    'compute-max': server('compute', 8, 16, 320, 6, [249, 299, 349], [30, 40, 40]),
};
// The server alone, then with the SSD storage it has from the start : the price a plan is shown with
export const planPriceIn = (id: string, zone: Zone): number => PLAN_SERVERS[id]?.prices[zone] ?? 0;
export const firstPriceIn = (id: string, zone: Zone): number => planPriceIn(id, zone) + ssdPriceOf(SSD_OF[PLAN_SERVERS[id].kind], zone);
export const copyPriceIn = (id: string, zone: Zone): number => PLAN_SERVERS[id]?.copies[zone] ?? 0;

// The ids of the same sizes in the Cloud (its class ServerPricing) : a new account there goes on with the plan and the city of this page
const SIZE_IDS: Record<string, string> = {
    'lite': 'g6-nanode-1', 'starter': 'g6-standard-1', 'pro': 'g6-standard-2', 'business': 'g6-standard-4', 'memory-plus': 'g7-highmem-1', 'memory-pro': 'g7-highmem-2',
    'memory-max': 'g7-highmem-4', 'compute-plus': 'g7-dedicated-4-2', 'compute-pro': 'g7-dedicated-8-4', 'compute-max': 'g7-dedicated-16-8',
};
export const buyUrl = (id: string, region: { id: string }): string => `${CLOUD_URL}/register?plan=${SIZE_IDS[id] ? `${SIZE_IDS[id]}&region=${region.id}` : id}`;
export const spaceOf = (id: string, ssd = 0, s3 = 0): CloudSpace | null => {
    const has = PLAN_SERVERS[id];
    return has ? cloudSpace(has.disk, ssd, s3, has.downloads) : null;
};
// "shared" or "dedicated", the word for the cores of a kind
export const coresOf = (kind: VpsKind): string => kind === 'balanced' ? 'shared' : 'dedicated';

const paid = (id: string, name: string, text: string, more: Partial<CloudPlan> = {}): CloudPlan => {
    const { kind, vcpu, memory } = PLAN_SERVERS[id];
    return {
        id, name, text, price: firstPriceIn(id, 0), unit: 'a month for each server', support: 'By email',
        server: `Your own VPS, ${vcpu} ${coresOf(kind)} CPU and ${memory} GB${SSD_OF[kind] ? `, with ${SSD_OF[kind]} GB of SSD storage` : ''}`, ...more,
    };
};
const FIRST = { support: 'By email, answered first' };

export const FREE: CloudPlan = {
    id: 'free', name: 'Free', price: 0, unit: 'a month', text: 'To learn, and to show an idea.', server: 'One server for many projects', support: 'Docs and videos',
};
export const PLANS: Record<VpsKind, CloudPlan[]> = {
    balanced: [
        paid('lite', 'Lite', 'For a small app of your own, always on.'),
        paid('starter', 'Starter', 'For a first app with real users.'),
        paid('pro', 'Pro', 'For a product, with room to grow.', { featured: true }),
        paid('business', 'Business', 'For many services and busy hours.', FIRST),
    ],
    memory: [
        paid('memory-plus', 'Memory Plus', 'For a product with a busy database.', FIRST),
        paid('memory-pro', 'Memory Pro', 'For large tables and many services.', { ...FIRST, featured: true }),
        paid('memory-max', 'Memory Max', 'For big data, kept in memory.', FIRST),
    ],
    compute: [
        paid('compute-plus', 'Compute Plus', 'For an app which works all day.', FIRST),
        paid('compute-pro', 'Compute Pro', 'For heavy code and many requests.', { ...FIRST, featured: true }),
        paid('compute-max', 'Compute Max', 'For reports, imports and big jobs.', FIRST),
    ],
};

// The server of a plan, in four numbers
export interface ConfigPart { icon: string; value: string; unit: string; name: string }
const part = (icon: string, value: string | number, unit: string, name: string): ConfigPart => ({ icon, value: `${value}`, unit, name });
const configOf = (id: string): { title: string; parts: ConfigPart[] } => {
    const has = PLAN_SERVERS[id];
    return {
        title: 'Your own server',
        parts: [part('fa-microchip', has.vcpu, 'CPU', coresOf(has.kind)), part('fa-memory', has.memory, 'GB', 'memory'),
            part('fa-hard-drive', has.disk, 'GB', 'disk'), part('fa-download', has.downloads, 'TB', 'downloads a month')],
    };
};
// ── API Maker and Enterprise, side by side ────────────────────
// A cell : yes, no, words, or logos with words under them
export type CompareCell = boolean | string | { logos: Logo[]; text: string };
export interface CompareRow { name: string; hint?: string; icon: string; cells: [open: CompareCell, enterprise: CompareCell] }
export interface CompareColumn { id: string; name: string; price: string; unit: string; featured?: boolean }
export interface CompareGroup { name: string; rows: CompareRow[] }

const row = (name: string, icon: string, open: CompareCell, enterprise: CompareCell): CompareRow => ({ name, icon, cells: [open, enterprise] });
const both = (name: string, icon: string, hint?: string): CompareRow => ({ name, icon, hint, cells: [true, true] });
const added = (name: string, icon: string, hint?: string): CompareRow => ({ name, icon, hint, cells: [false, true] });

// The table of the Self Hosted tab
export const COMPARE_SELF: { columns: CompareColumn[]; groups: CompareGroup[] } = {
    columns: [
        { id: 'open', name: 'API Maker', price: '$0', unit: 'any number of servers' },
        { id: 'enterprise', name: 'Enterprise', price: usd(ENTERPRISE_PRICE.month), unit: 'a server, a month', featured: true },
    ],
    groups: [
        {
            name: 'Size',
            rows: [
                row('Server', 'fa-server', 'Yours, of any size', 'Yours, of any size'),
                row('Admin accounts', 'fa-user-gear', 'As many as you need', 'As many as you need'),
                row('Sandboxes', 'fa-cube', 'As many as fit on your server', 'As many as fit on your server'),
                row('API calls', 'fa-bolt', 'Not counted', 'Not counted'),
                row('Websites', 'fa-globe', 'Unlimited', 'Unlimited'),
                row('S3 storage', 'fa-box-archive', 'Your own account', 'Your own account'),
                row('Emails', 'fa-envelope', 'Your own provider', 'Your own provider or mail server'),
            ],
        },
        {
            name: 'Code and data',
            rows: [
                row('Your code', 'fa-code', { logos: RUNTIMES, text: 'Node.js, Bun or Deno' }, { logos: LANGUAGES, text: `Node.js, Bun, Deno and ${ENTERPRISE.languages.length} more languages` }),
                row('Database', 'fa-database', { logos: DATABASES, text: 'Your own' }, { logos: EVERY_DATABASE, text: 'Your own' }),
                row('As a library in your app', 'fa-puzzle-piece', { logos: LIBRARY_LOGOS, text: 'Inside your app' }, { logos: LIBRARY_LOGOS, text: 'Inside your app' }),
                both('REST APIs for every table', 'fa-table'),
                both('Supabase\'s APIs', 'fa-right-left', 'REST, Auth, Storage, Realtime, Edge Functions'),
                both('Custom APIs, hooks and schedulers', 'fa-plug'),
                both('WebSockets and events', 'fa-tower-broadcast'),
                both('Websites in TSX', 'fa-window-maximize'),
                both('Tests and Git', 'fa-code-branch'),
                both('Access control and single sign-on', 'fa-user-shield'),
            ],
        },
        {
            name: 'What Enterprise adds',
            rows: [
                added('AI Assistant, AI Engineer and MCP server', 'fa-wand-magic-sparkles', 'With your own AI keys'),
                added('IDE and debugger in the browser', 'fa-laptop-code'),
                added('Joins between database servers', 'fa-diagram-project'),
                added('Missing indexes, found and created', 'fa-magnifying-glass-chart'),
                added('Analytics of every call', 'fa-chart-line'),
                added('Rate limits and plans', 'fa-gauge-high'),
                added('CI/CD pipelines', 'fa-gears'),
                added('Built-in multi-tenancy', 'fa-building', 'One set of APIs, with isolated data for each tenant'),
            ],
        },
        {
            name: 'Care',
            rows: [
                row('Updates', 'fa-arrows-rotate', 'By you, from one page', 'By you, from one page'),
                row('Your own domain', 'fa-lock', 'Yes, SSL by a web server in front', 'Yes, with SSL built in'),
                row('Backups', 'fa-clock-rotate-left', 'By you', 'Automatic, to your own S3'),
                row('If you do not use it', 'fa-power-off', 'It stays on', 'It stays on'),
                row('Support', 'fa-headset', 'Docs and videos', 'From the team which makes it'),
            ],
        },
    ],
};

// ── What every paid plan of the Cloud has ─────────────────────
// One block under the cards, the same for the three kinds of servers : the cards have only what differs. The website of the Cloud has the same features
// (api_maker_cloud : src/website/content/board.ts)
export const IN_EVERY_PLAN: {
    open: { name: string; value: string }[];
    groups: { name: string; tag?: string; isMore?: boolean; items: { icon: string; name: string }[] }[];
    logos: { name: string; text: string; logos: Logo[]; hasNames?: boolean }[];
} = {
    open: [
        { name: 'Admin accounts', value: 'As many as you need' },
        { name: 'Sandboxes', value: 'As many as fit in its memory' },
        { name: 'API calls', value: 'Not counted' },
        { name: 'Websites', value: 'Unlimited' },
    ],
    groups: [
        {
            name: 'To build with', tag: 'In Free too',
            items: [
                { icon: 'fa-table', name: 'REST APIs for every table' },
                { icon: 'fa-right-left', name: 'Supabase\'s APIs' },
                { icon: 'fa-plug', name: 'Custom APIs and hooks' },
                { icon: 'fa-clock', name: 'Schedulers' },
                { icon: 'fa-tower-broadcast', name: 'WebSockets and events' },
                { icon: 'fa-window-maximize', name: 'Websites in TSX' },
                { icon: 'fa-code-branch', name: 'Tests and Git' },
                { icon: 'fa-user-shield', name: 'Access control' },
            ],
        },
        {
            name: 'All of Enterprise', isMore: true,
            items: [
                { icon: 'fa-wand-magic-sparkles', name: 'AI Assistant and Engineer' },
                { icon: 'fa-laptop-code', name: 'IDE and debugger' },
                { icon: 'fa-diagram-project', name: 'Joins between servers' },
                { icon: 'fa-magnifying-glass-chart', name: 'Missing indexes' },
                { icon: 'fa-chart-line', name: 'Analytics' },
                { icon: 'fa-gauge-high', name: 'Rate limits and plans' },
                { icon: 'fa-gears', name: 'CI/CD pipelines' },
                { icon: 'fa-building', name: 'Built-in multi-tenancy' },
            ],
        },
        {
            name: 'Running it',
            items: [
                { icon: 'fa-arrows-rotate', name: 'Updates by us' },
                { icon: 'fa-lock', name: 'Your own domain, with SSL' },
                { icon: 'fa-power-off', name: 'Always on, never paused' },
                { icon: 'fa-envelope', name: 'Emails by your own provider' },
            ],
        },
    ],
    logos: [
        { name: 'Your code', text: `Node.js, Bun, Deno and ${ENTERPRISE.languages.length} more languages`, logos: LANGUAGES },
        { name: 'Databases we install', text: 'On your server, ready to use', logos: INSTALLED, hasNames: true },
        { name: 'Databases you connect', text: 'With a connection string, wherever they run', logos: CONNECTED, hasNames: true },
    ],
};

// Free : what it gives in numbers, then what to know about it. The website of the Cloud says the same (api_maker_cloud : src/website/content/board.ts)
const freeNumbers = (gives: FreePlan): { icon: string; value: string; unit: string; name: string; text: string }[] => {
    const number = (icon: string, [value, unit]: [string, string], name: string, text: string) => ({ icon, value, unit, name, text });
    return [
        number('fa-database', sizeParts(gives.databaseMB), 'Database', 'PostgreSQL'),
        number('fa-hard-drive', sizeParts(gives.storageMB), 'Storage', 'For websites and files'),
        number('fa-bolt', [gives.apiCalls.toLocaleString('en-US'), ''], 'API calls', 'Every month'),
        number('fa-user-gear', ['1', ''], 'Project', 'One admin account'),
        number('fa-globe', ['1', ''], 'Website', gives.domains ? 'Your own domain, with SSL' : 'With SSL'),
        gives.emails ? number('fa-envelope', [gives.emails.toLocaleString('en-US'), ''], 'Emails', 'Every month') : number('fa-envelope', ['Emails', ''], '', 'By your own provider'),
    ];
};
const freeNotes = (gives: FreePlan): { icon: string; name: string; logos?: Logo[] }[] => [
    { icon: 'fa-code', name: 'Your code in Node.js, Bun or Deno', logos: RUNTIMES },
    ...(gives.pauseAfterDays ? [{ icon: 'fa-power-off', name: `Disabled after ${gives.pauseAfterDays} days without use${gives.deleteAfterDays ? `, removed after ${gives.deleteAfterDays}` : ''}` }] : []),
    { icon: 'fa-headset', name: 'Help in the docs and videos. No backups' },
];

// The plans of the Cloud tab, for a kind of server : Free and Lite beside each other over the balanced ones, then a card for each of the others.
// `ssd` and `s3` : so many GB of SSD storage and of S3 storage, on every card. `gives` : what Free gives now
const LINE_PLAN = 'lite';
export const boardOf = (kind: VpsKind, ssd: number, s3: number, gives: FreePlan) => {
    const plans = PLANS[kind].map(plan => ({ ...plan, config: configOf(plan.id), space: spaceOf(plan.id, ssd, s3)! }));
    return {
        free: kind === 'balanced' ? { ...FREE, has: freeNumbers(gives), notes: freeNotes(gives), isFull: gives.hasPlace === false } : null,
        lite: plans.find(plan => plan.id === LINE_PLAN) ?? null,
        cards: plans.filter(plan => plan.id !== LINE_PLAN),
    };
};
// What to know about Lite, under its numbers and its options
export const LITE_NOTES = [
    { icon: 'fa-database', name: 'A daily backup of each database' },
    { icon: 'fa-box-archive', name: 'Your own S3 account works too' },
    { icon: 'fa-headset', name: 'Support by email' },
];

// A free database beside the plan Free. The 512 MB : https://www.mongodb.com/docs/atlas (read 25 Dec 2026). The steps : our docs
export const ATLAS = {
    docs: 'https://docs.apimaker.dev/v4/docs/Database-connection-string/mongodb-connection-strings.html#mongodb-atlas',
    steps: [
        { name: 'Create a free cluster', text: 'On MongoDB Atlas. It holds 512 MB.' },
        { name: 'Copy its connection string', text: 'And allow the IP address of your API Maker server in Atlas.' },
        { name: 'Add it in API Maker', text: 'As an instance. Every collection has its REST APIs at once.' },
    ],
};

export const planPrice = (id: string): number => planPriceIn(id, 0);

// ── The three ways to have API Maker : the tabs under the hero ─
export type WayId = 'self' | 'marketplace' | 'cloud';
// `part` : the id of its section, for the address of the page
export const WAYS: { id: WayId; names: string[]; text: string; icon: string; part: string }[] = [
    { id: 'self', names: ['Self Hosted'], text: 'Open source, $0', icon: 'fa-server', part: 'your-servers' },
    { id: 'cloud', names: ['API Maker Cloud'], text: 'We run it for you, from $0', icon: 'fa-cloud', part: 'cloud' },
    { id: 'marketplace', names: ['AWS', 'Azure', 'Google Marketplace'], text: `Enterprise, ${usd(ENTERPRISE_PRICE.month)} a month for each server`, icon: '', part: 'marketplaces' },
];

// The three names of the same thing : the line "Admin accounts" of the plans and of the table shows them all
export const ACCOUNT_NAMES = ['Admin accounts', 'Microservices', 'Projects'];

// ── An admin account, drawn ───────────────────────────────────
export const ACCOUNT_EXAMPLES = [
    { name: 'Shop', icon: 'fa-cart-shopping', kind: 'a project' },
    { name: 'Orders', icon: 'fa-box', kind: 'a microservice' },
    { name: 'Payments', icon: 'fa-credit-card', kind: 'a microservice' },
];
export const ACCOUNT_PARTS = [
    { name: 'APIs', icon: 'fa-plug' },
    { name: 'Database', icon: 'fa-database' },
    { name: 'Code', icon: 'fa-code' },
    { name: 'Git', icon: 'fa-code-branch' },
];

// Names for the microservices and projects a visitor adds in the hero, one after the other
export const SERVICE_NAMES = ['Shop', 'Orders', 'Payments', 'Blog', 'Search', 'Invoices', 'Chat', 'Reports', 'Bookings', 'CRM', 'Stock', 'Reviews'];

// ── Questions ─────────────────────────────────────────────────
export const pricingFaqs = (free: FreePlan): { q: string; a: string }[] => [
    {
        q: 'What is an admin account?',
        a: `${ADMIN_ACCOUNT} One installation of API Maker holds as many of them as you need, and nothing of one shows in another. The Cloud plan `
            + 'Free has one.',
    },
    {
        q: 'Why do you not charge for microservices or projects?',
        a: 'Because each one is an admin account, and an admin account costs nothing to add. However many you have, they run on the same '
            + 'servers, so only the servers have a price.',
    },
    {
        q: 'What counts as one server?',
        a: `One machine which runs ${ENTERPRISE.name}, of any size. Three of them behind a load balancer are three servers. The machines of `
            + 'your databases, of Redis and of the load balancer do not count.',
    },
    {
        q: 'Where do I buy Enterprise?',
        a: `On ${MARKETPLACE_WORDS} only: your cloud bills it with the rest of your account. Each server is ${usd(ENTERPRISE_PRICE.month)} a month. AWS also sells `
            + `a whole year, at ${usd(ENTERPRISE_PRICE.year)} for a server. For other terms, write to us and you get a private offer there.`,
    },
    {
        q: 'Do test servers count?',
        a: `Yes, each server which runs ${ENTERPRISE.name} counts, for tests too. The open source API Maker is free everywhere, on your own `
            + 'computer as well.',
    },
    {
        q: 'Is the free API Maker limited?',
        a: 'No. It sets no limit on servers, admin accounts, APIs, users or requests, and it needs no license key. Enterprise adds tools and '
            + 'support to it.',
    },
    {
        q: 'Can I use API Maker as a library?',
        a: 'Yes, in 8 languages: JavaScript, Python, Go, Rust, C#, Java, Kotlin and PHP. Its client runs the whole engine inside your app, so the '
            + 'two need no network between them. The same client also calls an API Maker on another server.',
    },
    {
        q: 'Can I start free and move later?',
        a: 'Yes. Your project is a Git repository: Enterprise pulls it and answers the same APIs, at the same paths.',
    },
    {
        q: 'Do the AI tools cost more?',
        a: 'Not on our side. You connect your own key of an AI provider, and that provider bills you for what you use.',
    },
    {
        q: 'What can I run on the Cloud plan Free?',
        a: `One admin account: APIs for your tables, your own code in Node.js, Bun or Deno, and one website${free.domains ? ' on your own domain' : ''} with SSL. Its pages and `
            + `your files share ${sizeText(free.storageMB)}, or you attach your own S3 account. `
            + 'At a limit it stops until the next month, or until you take a paid plan. It never sends a bill.',
    },
    {
        q: 'Free or Lite: which one do I need?',
        a: `Free is a part of a server of ours, for one project: right to learn, and to show an idea. Lite is a server of your own for ${usd(planPrice('lite'))} a month. It has all the languages, a daily backup of each database and `
            + 'no limit on API calls, websites or projects, and it never pauses. Its 1 GB of memory is enough for a small app. For more users, take Starter or Pro.',
    },
    {
        q: 'Does the region of a Cloud server change its price?',
        a: `In most regions the price is the same. Servers cost more in Jakarta and in São Paulo, so a plan does too: Business is `
            + `${usd(planPriceIn('business', 1))} in Jakarta and ${usd(planPriceIn('business', 2))} in São Paulo, in place of ${usd(planPrice('business'))}.`,
    },
    {
        q: 'Can my server have more disk?',
        a: `Yes, with SSD storage: from ${SSD_STORAGE.least} GB to ${SSD_STORAGE.most / 1000} TB for one server, at ${usd(SSD_STORAGE.prices[0])} a month for every GB, so 100 GB are ${usd(ssdPriceOf(100, 0))}. In Jakarta a GB costs `
            + `${usd(SSD_STORAGE.prices[1])}, in São Paulo ${usd(SSD_STORAGE.prices[2])}. Your databases, websites and files are on it, and you can make it larger at any time.`,
    },
    {
        q: 'Is a backup in the price of a Cloud plan?',
        a: `A backup of each database is: a file every day, on every paid plan. A daily copy of the whole server is an option, and a server can have it from ${usd(copyPriceIn('lite', 0))} a month for Lite `
            + `to ${usd(copyPriceIn('compute-max', 0))} for the largest plans. It keeps three copies: one day, one week and two weeks old.`,
    },
    {
        q: 'Is SSD storage in the daily backup?',
        a: 'No. The daily copy of a server has its own disk, and neither the SSD storage you add nor S3 storage. Each database has a daily backup of its own, wherever it is, and the newest one is '
            + 'also kept on the disk of the server while there is room. Uploaded files on SSD storage are in no backup, so keep a second copy of those you can not make again.',
    },
    {
        q: 'SSD storage or S3 storage: which one do I need?',
        a: 'SSD storage is a disk of your server. Databases need one, and it is fast for everything. S3 storage is for files only, such as uploads and images: it costs '
            + 'less for a GB, and all your servers share it. Many apps take both.',
    },
    {
        q: 'Is S3 storage in the price of a Cloud plan?',
        a: `No, it is an option. A GB costs ${usd(S3_STORAGE.prices[0], 4)} a month, for what your buckets hold each day, so 1 TB is ${usd(s3PriceOf(1000, 0))}. In Jakarta a GB costs ${usd(S3_STORAGE.prices[1], 4)}, in São Paulo ${usd(S3_STORAGE.prices[2], 4)}. `
            + 'You buy it once, for all your servers. Without it, your websites and files are on the disk of your server, or in your own S3 account.',
    },
    {
        q: 'How much can I upload to S3 storage, and download from it?',
        a: `As much as you like. Uploads are free. Every TB you download from it costs ${usd(S3_STORAGE.downloadPrices[0])}, in Jakarta ${usd(S3_STORAGE.downloadPrices[1])} and in São Paulo ${usd(S3_STORAGE.downloadPrices[2])}. You pay for what you use. You set a limit for both, so `
            + 'that a mistake never becomes a large bill. The downloads in your plan are for your server.',
    },
    {
        q: 'Balanced, High Memory or High Compute: which one do I need?',
        a: 'Each is a server of your own. Balanced is right for most apps, at the lowest prices: its CPU cores also work for other servers. High Memory gives you the '
            + 'most memory for its price: take it for a busy database or many services. Its own disk is small, so its price has '
            + `${SSD_OF.memory} GB of SSD storage. High Compute is for steady, heavy work. In the last two, the CPU cores are for you alone.`,
    },
    {
        q: 'What happens to a Free project I do not use?',
        a: free.pauseAfterDays ? `After ${free.pauseAfterDays} days without an API call or a visit it is disabled, and you can turn it on again. `
            + `${free.deleteAfterDays ? `After ${free.deleteAfterDays} days it is removed, with its data. ` : ''}We send you an email before each step. Paid plans stay on.` : 'It stays on, like the paid plans.',
    },
];
// What search engines read
export const PRICING_FAQS = pricingFaqs(FREE_PLAN);
