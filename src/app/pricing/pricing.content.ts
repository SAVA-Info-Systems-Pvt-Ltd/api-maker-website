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
export const usd = (amount: number): string => `$${amount.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(amount) ? 0 : 2, maximumFractionDigits: 2 })}`;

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
    facts: { name: string; icon: string; value: string }[];   // the same names, in the same order, in every plan
}

// The lines of a plan, in their order, each with its icon
const FACTS = {
    'Server': 'fa-server',
    'Admin accounts': 'fa-user-gear',
    'Sandboxes': 'fa-cube',
    'Your code': 'fa-code',
    'Database': 'fa-database',
    'API calls': 'fa-bolt',
    'Websites': 'fa-globe',
    'Space for websites and files': 'fa-hard-drive',
    'Your own domain': 'fa-lock',
    'Emails': 'fa-envelope',
    'Features': 'fa-layer-group',
    'Backups': 'fa-clock-rotate-left',
    'If you do not use it': 'fa-power-off',
    'Support': 'fa-headset',
} as const;
type FactName = keyof typeof FACTS;
const facts = (values: Record<FactName, string>) =>
    (Object.keys(FACTS) as FactName[]).map(name => ({ name, icon: FACTS[name], value: values[name] }));

// Every server of the Cloud has the same ones : a copy of the server at the data center, and a file for each database
const BACKUPS = 'Every day, kept 7 to 60 days';

const EVERY_LANGUAGE = `Node.js, Bun, Deno and ${ENTERPRISE.languages.length} more languages`;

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
export const VPS_KINDS: { id: VpsKind; name: string; icon: string; text: string; first: string }[] = [
    { id: 'balanced', name: 'Balanced', icon: 'fa-scale-balanced', first: 'lite', text: 'Right for most apps, at the lowest prices. A server of your own, whose CPU cores also work for other servers.' },
    { id: 'memory', name: 'High Memory', icon: 'fa-memory', first: 'memory-plus', text: 'Right for busy databases and many services. Much more memory for your money, and CPU cores for you alone. Their disk is small, so add SSD storage for your data. Every plan has all of Business.' },
    { id: 'compute', name: 'High Compute', icon: 'fa-microchip', first: 'compute-plus', text: 'Right for steady, heavy work. The CPU cores are for you alone, at full speed all day. Every plan has all of Business.' },
];

/*
 * SSD storage is an option too, for one server : a second disk, where its databases, websites and files are. High Memory needs it, because the disk of
 * these servers is small. `prices` is for a GB a month, by the zone of the server. `least` and `most` : the sizes there are, in GB. `sizes` : those of the page.
 */
export const SSD_STORAGE = { prices: [0.15, 0.18, 0.21] as ZonePrices, least: 10, most: 16000, sizes: [50, 100, 250, 500, 1000, 2000, 5000, 10000] };
export const ssdPriceOf = (gb: number, zone: Zone): number => Math.round(gb * SSD_STORAGE.prices[zone] * 100) / 100;
const ssdWords = (zone: Zone) => ({
    value: `${usd(SSD_STORAGE.prices[zone])} a month for every GB`,
    hint: `Optional, for one server. From ${SSD_STORAGE.least} GB to ${SSD_STORAGE.most / 1000} TB`,
});

/*
 * S3 storage is an option, bought once for all the servers : no price of a plan has it. `prices` is for every `block` of GB, by the zone of the city it is in :
 * 1 TB is four of them. `sizes` in GB, for the page, each one so many whole blocks. `downloadPrices` : for every TB (1,000 GB) downloaded from it, from the
 * first GB on. The downloads of a server are its own, and none of them are for S3 storage. Uploads are free. Where it can be : `s3` of pricing-regions.ts.
 */
export const S3_STORAGE = { block: 250, prices: [7, 9, 10] as ZonePrices, downloadPrices: [6.25, 18.75, 8.75] as ZonePrices, sizes: [250, 500, 1000, 2000, 5000, 10000] };
export const s3PriceOf = (gb: number, zone: Zone): number => Math.ceil(gb / S3_STORAGE.block) * S3_STORAGE.prices[zone];
const s3Words = (zone: Zone) => ({
    value: `${usd(S3_STORAGE.prices[zone])} a month for every ${S3_STORAGE.block} GB`,
    hint: `Optional. Uploads are free, downloads cost ${usd(S3_STORAGE.downloadPrices[zone])} a TB`,
});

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
            watch: 'You pay for the size you choose. It can grow at any time, and not shrink. The automatic backup of the server does not have it.',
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
                    `180 GB of photos cost ${s3(180)}, because the first ${S3_STORAGE.block} GB are started.`,
                    `60 GB of backups come to them. Together they are 240 GB, and still ${s3(240)}.`,
                    `With 300 GB the next ${S3_STORAGE.block} GB are started: ${s3(300)}.`,
                    `400 GB of downloads in a month cost ${usd(S3_STORAGE.downloadPrices[zone] * 0.4)}. Uploads are free.`,
                ],
            },
            watch: 'The data center keeps each file several times, but nobody makes a backup of it: a file you delete is gone.',
        },
        backups: {
            title: 'How the automatic backups work',
            text: 'Two backups run every day by themselves, on every paid plan.',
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
                    'The server breaks: the copy of yesterday comes back, and the storage is connected again as it was.',
                    'The storage itself is lost: the database comes back from its newest file. The photos are gone.',
                ],
            },
            watch: 'Files you can not make again need a second place. S3 storage is one.',
        },
    };
    return helps[id];
};
// The rows of the plans with a question mark of their own
export const HELP_OF_ROW: Partial<Record<string, StorageHelpId>> = { 'SSD storage': 'ssd', 'S3 storage': 's3', 'Backups': 'backups' };

// Memory and disk in GB, downloads in TB a month : the server as the data center has it. The prices are without SSD storage and S3 storage
export interface PlanServer { kind: VpsKind; vcpu: number; memory: number; disk: number; downloads: number; prices: ZonePrices }
const server = (kind: VpsKind, vcpu: number, memory: number, disk: number, downloads: number, prices: ZonePrices): PlanServer =>
    ({ kind, vcpu, memory, disk, downloads, prices });
export const PLAN_SERVERS: Record<string, PlanServer> = {
    'lite': server('balanced', 1, 1, 25, 1, [12, 15, 17]),
    'starter': server('balanced', 1, 2, 50, 2, [19, 29, 29]),
    'pro': server('balanced', 2, 4, 80, 4, [49, 59, 69]),
    'business': server('balanced', 4, 8, 160, 5, [79, 99, 109]),
    'memory-plus': server('memory', 2, 24, 20, 5, [99, 119, 139]),
    'memory-pro': server('memory', 2, 48, 40, 6, [189, 229, 269]),
    'memory-max': server('memory', 4, 90, 90, 7, [379, 449, 529]),
    'compute-plus': server('compute', 2, 4, 80, 4, [69, 79, 89]),
    'compute-pro': server('compute', 4, 8, 160, 5, [119, 139, 159]),
    'compute-max': server('compute', 8, 16, 320, 6, [279, 339, 389]),
};
export const planPriceIn = (id: string, zone: Zone): number => PLAN_SERVERS[id]?.prices[zone] ?? 0;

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

// The lines of a plan which say its server
const serverFacts = (id: string) => {
    const { kind, vcpu, memory, disk } = PLAN_SERVERS[id];
    const space = spaceOf(id)!;
    return {
        'Server': `Your own VPS, ${vcpu} ${coresOf(kind)} vCPU and ${memory} GB`,
        'Sandboxes': `As many as fit in its ${memory} GB`,
        'Database': space.disk ? `On its disk of ${disk} GB, or your own` : 'On SSD storage you add, or your own',
        'Space for websites and files': `${space.disk ? `${space.disk} GB on its disk` : 'On SSD storage you add'}. ${space.downloads} TB of downloads a month`,
    };
};

// The plan Free, with what the Cloud gives now (free-plan.ts)
const freePlan = (has: FreePlan): CloudPlan => ({
    id: 'free', name: 'Free', price: 0, unit: 'a month', text: 'To learn, and to show an idea.',
    facts: facts({
        'Server': 'One server for many projects',
        'Admin accounts': '1',
        'Sandboxes': `${has.sandboxes}, with ${sizeText(has.sandboxMemoryMB)} of memory and ${sizeText(has.sandboxDiskMB)} of disk`,
        'Your code': 'Node.js, Bun or Deno',
        'Database': `PostgreSQL, ${sizeText(has.databaseMB)}, or your own on MongoDB Atlas`,
        'API calls': `${has.apiCalls.toLocaleString('en-US')} a month`,
        'Websites': '1',
        'Space for websites and files': `${sizeText(has.storageMB)}, or your own S3 account`,
        'Your own domain': has.domains ? 'Yes, with SSL' : 'No',
        'Emails': has.emails ? `${has.emails.toLocaleString('en-US')} a month` : 'Your own provider',
        'Features': 'API Maker',
        'Backups': 'No',
        'If you do not use it': has.pauseAfterDays ? `Disabled after ${has.pauseAfterDays} days${has.deleteAfterDays ? `, removed after ${has.deleteAfterDays}` : ''}` : 'It stays on',
        'Support': 'Docs and videos',
    }),
});

export const CLOUD_PLANS: CloudPlan[] = [
    freePlan(FREE_PLAN),
    {
        id: 'lite', name: 'Lite', price: planPriceIn('lite', 0), unit: 'a month for each server', text: 'For a small app of your own, always on.',
        facts: facts({
            ...serverFacts('lite'),
            'Admin accounts': 'As many as you need',
            'Your code': EVERY_LANGUAGE,
            'API calls': 'Not counted',
            'Websites': 'Unlimited',
            'Your own domain': 'Yes, with SSL',
            'Emails': 'Your own provider',
            'Features': 'Enterprise, without the settings of the server',
            'Backups': BACKUPS,
            'If you do not use it': 'It stays on',
            'Support': 'By email',
        }),
    },
    {
        id: 'starter', name: 'Starter', price: planPriceIn('starter', 0), unit: 'a month', text: 'For a first app with real users.',
        facts: facts({
            ...serverFacts('starter'),
            'Admin accounts': 'As many as you need',
            'Your code': EVERY_LANGUAGE,
            'API calls': 'Not counted',
            'Websites': 'Unlimited',
            'Your own domain': 'Yes, with SSL',
            'Emails': 'Your own provider',
            'Features': 'Enterprise, without the settings of the server',
            'Backups': BACKUPS,
            'If you do not use it': 'It stays on',
            'Support': 'By email',
        }),
    },
    {
        id: 'pro', name: 'Pro', price: planPriceIn('pro', 0), unit: 'a month for each server', text: 'For a product, with room to grow.', featured: true,
        facts: facts({
            ...serverFacts('pro'),
            'Admin accounts': 'As many as you need',
            'Your code': EVERY_LANGUAGE,
            'API calls': 'Not counted',
            'Websites': 'Unlimited',
            'Your own domain': 'Yes, with SSL',
            'Emails': 'Your own provider',
            'Features': 'Enterprise',
            'Backups': BACKUPS,
            'If you do not use it': 'It stays on',
            'Support': 'By email',
        }),
    },
    {
        id: 'business', name: 'Business', price: planPriceIn('business', 0), unit: 'a month for each server', text: 'For many services and busy hours.',
        facts: facts({
            ...serverFacts('business'),
            'Admin accounts': 'As many as you need',
            'Your code': EVERY_LANGUAGE,
            'API calls': 'Not counted',
            'Websites': 'Unlimited',
            'Your own domain': 'Yes, with SSL',
            'Emails': 'Your own provider',
            'Features': 'Enterprise',
            'Backups': BACKUPS,
            'If you do not use it': 'It stays on',
            'Support': 'By email, answered first',
        }),
    },
];

// The plans of the two other kinds : all of Business, on their own servers
const BUSINESS = CLOUD_PLANS[CLOUD_PLANS.length - 1];
const like = (id: string, name: string, text: string, featured = false): CloudPlan => {
    const own: Record<string, string> = serverFacts(id);
    return { ...BUSINESS, id, name, price: planPriceIn(id, 0), text, featured, facts: BUSINESS.facts.map(fact => ({ ...fact, value: own[fact.name] ?? fact.value })) };
};
export const PLANS: Record<VpsKind, CloudPlan[]> = {
    balanced: CLOUD_PLANS,
    memory: [
        like('memory-plus', 'Memory Plus', 'For a product with a busy database.'),
        like('memory-pro', 'Memory Pro', 'For large tables and many services.', true),
        like('memory-max', 'Memory Max', 'For big data, kept in memory.'),
    ],
    compute: [
        like('compute-plus', 'Compute Plus', 'For an app which works all day.'),
        like('compute-pro', 'Compute Pro', 'For heavy code and many requests.', true),
        like('compute-max', 'Compute Max', 'For reports, imports and big jobs.'),
    ],
};

// The server of a plan, in four numbers
// `part` : how much of the largest plan of its tab it has, for the bar under it
export interface ConfigPart { icon: string; value: string; unit: string; name: string; part?: number }
const part = (icon: string, value: string | number, unit: string, name: string, share?: number): ConfigPart => ({ icon, value: `${value}`, unit, name, part: share });
const configOf = (id: string, free: FreePlan): { title: string; parts: ConfigPart[] } => {
    const has = PLAN_SERVERS[id];
    if (!has) return {
        title: 'A part of one server',
        parts: [part('fa-cube', free.sandboxes, '', free.sandboxes === 1 ? 'sandbox' : 'sandboxes'), part('fa-memory', ...sizeParts(free.sandboxMemoryMB), 'memory'), part('fa-database', ...sizeParts(free.databaseMB), 'database'), part('fa-hard-drive', ...sizeParts(free.storageMB), 'for files')],
    };
    const most = (of: 'vcpu' | 'memory' | 'disk' | 'downloads') => has[of] / Math.max(...PLANS[has.kind].map(plan => PLAN_SERVERS[plan.id]?.[of] ?? 0));
    return {
        title: 'Your own server',
        parts: [part('fa-microchip', has.vcpu, 'vCPU', coresOf(has.kind), most('vcpu')), part('fa-memory', has.memory, 'GB', 'memory', most('memory')),
            part('fa-hard-drive', has.disk, 'GB', 'disk', most('disk')), part('fa-download', has.downloads, 'TB', 'downloads a month', most('downloads'))],
    };
};
// ── Every plan, side by side ──────────────────────────────────
// A cell : yes, no, words, or logos with words under them
export type CompareCell = boolean | string | { logos: Logo[]; text: string };
export interface CompareRow { name: string; hint?: string; icon: string; cells: CompareCell[] }

// The two on your own servers, then the ones of the Cloud from CLOUD_PLANS
const cloud = (name: FactName): string[] => CLOUD_PLANS.map(plan => plan.facts.find(fact => fact.name === name)!.value);
const row = (name: FactName, open: CompareCell, enterprise: CompareCell): CompareRow =>
    ({ name, icon: FACTS[name], cells: [open, enterprise, ...cloud(name)] });
const withLogos = (name: FactName, few: Logo[], all: Logo[], open: string, enterprise: string): CompareRow => ({
    name, icon: FACTS[name],
    cells: [open, enterprise, ...cloud(name)].map((text, i) => ({ logos: i === 0 || i === 2 ? few : all, text })),
});
// In the Cloud, a cell for Free, and one for the plans with a server of their own
const inCloud = (free: CompareCell, own: CompareCell): CompareCell[] => CLOUD_PLANS.map(plan => PLAN_SERVERS[plan.id] ? own : free);
const everywhere = (name: string, icon: string, hint?: string): CompareRow => ({ name, icon, hint, cells: [true, true, ...inCloud(true, true)] });
// What Enterprise adds : in Enterprise, and in the Cloud plans which run it
const added = (name: string, icon: string, hint?: string): CompareRow => ({ name, icon, hint, cells: [false, true, ...inCloud(false, true)] });

export interface CompareColumn { id: string; name: string; price: string; unit: string; featured?: boolean }
// `inAll` : its name where every plan has it
export interface CompareGroup { name: string; inAll?: string; rows: CompareRow[] }
// The rows with a yes, as the features under the plans : a short name, and always a line under it. A row can be more than one of them. The
// website of the Cloud has the same ones (api_maker_cloud : website/content/board.ts)
export interface Feature { icon: string; name: string; hint: string }
export interface FeatureGroup { name: string; about: string; isMore: boolean; features: Feature[] }
const feature = (icon: string, name: string, hint: string): Feature => ({ icon, name, hint });
const FEATURES: Partial<Record<string, Feature[]>> = {
    'REST APIs for every table': [feature('fa-table', 'REST APIs', 'Read, write, query, count, aggregate, stream')],
    'Supabase\'s APIs': [feature('fa-right-left', 'Supabase\'s APIs', 'REST, Auth, Storage, Realtime, Edge Functions')],
    'Custom APIs, hooks and schedulers': [
        feature('fa-plug', 'Custom APIs and hooks', 'Your own code, live on save'),
        feature('fa-clock', 'Schedulers', 'Once for all your servers, with failover'),
    ],
    'WebSockets and events': [feature('fa-tower-broadcast', 'WebSockets and events', 'An app hears it when a row changes')],
    'Websites in TSX': [feature('fa-window-maximize', 'Websites in TSX', 'Rendered on your server')],
    'Tests and Git': [feature('fa-code-branch', 'Tests and Git', 'Test cases with mocks and coverage')],
    'Access control and single sign-on': [feature('fa-user-shield', 'Access control', 'Tokens, groups and single sign-on')],
    'AI Assistant, AI Engineer and MCP server': [feature('fa-wand-magic-sparkles', 'AI Assistant and Engineer', 'And an MCP server, with your own AI keys')],
    'IDE and debugger in the browser': [feature('fa-laptop-code', 'IDE and debugger', 'In the browser, with breakpoints')],
    'Joins between database servers': [feature('fa-diagram-project', 'Joins between servers', 'Tables of two database servers, in one call')],
    'Missing indexes, found and created': [feature('fa-magnifying-glass-chart', 'Missing indexes', 'Found, and created for you')],
    'Analytics of every call': [feature('fa-chart-line', 'Analytics', 'Every call counted: errors, latency, live')],
    'Rate limits and plans': [feature('fa-gauge-high', 'Rate limits and plans', 'For each user, tenant or address')],
    'CI/CD pipelines': [feature('fa-gears', 'CI/CD pipelines', 'Build, copy, approve, deploy')],
    'Built-in multi-tenancy': [feature('fa-building', 'Built-in multi-tenancy', 'One set of APIs, isolated data for each tenant')],
};
const ENTERPRISE_ADDS = 'What Enterprise adds';
const SSD_ROW = 'SSD storage';
const S3_ROW = 'S3 storage';
// The options, whose words in the Cloud follow the region : boardOf
const OPTIONS: Partial<Record<string, (zone: Zone) => { value: string; hint: string }>> = { [SSD_ROW]: ssdWords, [S3_ROW]: s3Words };
// The cells of a row : API Maker, Enterprise, then the balanced plans of the Cloud. COMPARE_SELF and boardOf take theirs
const COMPARE_GROUPS: CompareGroup[] = [
    {
        name: 'Size',
        rows: [
            row('Server', 'Yours, of any size', 'Yours, of any size'),
            row('Admin accounts', 'As many as you need', 'As many as you need'),
            row('Sandboxes', 'As many as fit on your server', 'As many as fit on your server'),
            row('API calls', 'Not counted', 'Not counted'),
            row('Websites', 'Unlimited', 'Unlimited'),
            row('Space for websites and files', 'Your disk', 'Your disk'),
            { name: SSD_ROW, icon: 'fa-hard-drive', cells: ['Your own disks', 'Your own disks', ...inCloud('No', ssdWords(0).value)] },
            { name: S3_ROW, icon: 'fa-box-archive', cells: ['Your own account', 'Your own account', ...inCloud('Your own account', s3Words(0).value)] },
            row('Emails', 'Your own provider', 'Your own provider or mail server'),
        ],
    },
    {
        name: 'Code and data',
        inAll: 'To build with',
        rows: [
            withLogos('Your code', RUNTIMES, LANGUAGES, 'Node.js, Bun or Deno', EVERY_LANGUAGE),
            withLogos('Database', DATABASES, EVERY_DATABASE, 'Your own', 'Your own'),
            {
                name: 'As a library in your app', icon: 'fa-puzzle-piece',
                cells: ['Inside your app', 'Inside your app', ...CLOUD_PLANS.map(() => 'From your app, over HTTPS')].map(text => ({ logos: LIBRARY_LOGOS, text })),
            },
            everywhere('REST APIs for every table', 'fa-table'),
            everywhere('Supabase\'s APIs', 'fa-right-left', 'REST, Auth, Storage, Realtime, Edge Functions'),
            everywhere('Custom APIs, hooks and schedulers', 'fa-plug'),
            everywhere('WebSockets and events', 'fa-tower-broadcast'),
            everywhere('Websites in TSX', 'fa-window-maximize'),
            everywhere('Tests and Git', 'fa-code-branch'),
            everywhere('Access control and single sign-on', 'fa-user-shield'),
        ],
    },
    {
        name: ENTERPRISE_ADDS,
        inAll: 'All of Enterprise',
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
            { name: 'Updates', icon: 'fa-arrows-rotate', cells: ['By you, from one page', 'By you, from one page', ...inCloud('By us', 'By us')] },
            { name: 'Settings of the server', icon: 'fa-sliders', cells: [true, true, ...CLOUD_PLANS.map(plan => ['pro', 'business'].includes(plan.id) && 'In your hands')] },
            row('Your own domain', 'Yes, SSL by a web server in front', 'Yes, with SSL built in'),
            row('Backups', 'By you', 'Automatic, to your own S3'),
            row('If you do not use it', 'It stays on', 'It stays on'),
            row('Support', 'Docs and videos', 'From the team which makes it'),
        ],
    },
];

// The table of the Self Hosted tab
export const COMPARE_SELF: { columns: CompareColumn[]; groups: CompareGroup[] } = {
    columns: [
        { id: 'open', name: 'API Maker', price: '$0', unit: 'any number of servers' },
        { id: 'enterprise', name: 'Enterprise', price: usd(ENTERPRISE_PRICE.month), unit: 'a server, a month', featured: true },
    ],
    groups: COMPARE_GROUPS.map(group => ({ ...group, rows: group.rows.filter(one => one.name !== SSD_ROW).map(one => ({ ...one, cells: one.cells.slice(0, 2) })) })),
};

/*
 * The plans of the Cloud tab, for a kind of server, as layers. First the two to begin with (`begin`) : Free, and the smallest server. Then a card for each of the
 * others, with only what changes between the plans you pay for. What these share stands under them (`paid`), and what every plan has stands under all of them
 * (`all`). A row goes to its layer by its cells, so a change of a plan moves it by itself. A plan on high memory or high compute has the cells of Business, so
 * there only the server changes, and `all` has the rest.
 */
export interface Fact { name: string; icon: string; value: CompareCell }
// `open` : what has no limit. `spans` : how many of 12 columns a box has, so a line is always full
export interface Shared {
    names: string[];
    open: SharedValue[];
    values: SharedValue[];
    logos: { name: string; icon: string; logos: Logo[]; text: string }[];
    features: FeatureGroup[];
    spans: { values: number[]; logos: number };
}
export interface SharedValue { name: string; icon: string; value: string; hint?: string }

const wordsOf = (cell: CompareCell): string => typeof cell === 'object' ? cell.text : `${cell}`;
const isSame = (cells: CompareCell[]): boolean => cells.every(cell => wordsOf(cell) === wordsOf(cells[0]));
// The card says these with its numbers, and with the bar of its space
const IN_NUMBERS: string[] = ['Server', 'Space for websites and files'] satisfies FactName[];
// The words of these rows without the size of the server, which the card says
const ON_ANY_SERVER: Partial<Record<string, string>> = { 'Sandboxes': 'As many as fit in its memory', 'Database': 'On its disk or SSD storage, or your own' } satisfies Partial<Record<FactName, string>>;
const NO_LIMIT = ['As many as you need', 'As many as fit in its memory', 'Not counted', 'Unlimited'];

// Four boxes in a line, or three, or two : so that every line is full
const spansOf = (count: number): number[] => {
    if (!count) return [];
    const line = count % 4 && (count % 3 === 0 || count === 5) ? 3 : Math.min(4, count);
    return [...Array<number>(line).fill(12 / line), ...spansOf(count - line)];
};

const shared = (plans: CloudPlan[], groups: CompareGroup[], zone: Zone): Shared => {
    const has: Shared = { names: plans.map(plan => plan.name), open: [], values: [], logos: [], features: [], spans: { values: [], logos: 6 } };
    for (const group of groups) {
        const ticks = group.rows.filter(one => one.cells[0] === true);
        const isMore = group.name === ENTERPRISE_ADDS;
        if (ticks.length) has.features.push({
            name: group.inAll ?? group.name, isMore, about: isMore ? 'What it adds, already in the price' : 'In every edition of API Maker',
            features: ticks.flatMap(({ name, icon, hint }) => FEATURES[name] ?? [feature(icon, name, hint ?? '')]),
        });
        for (const { name, icon, hint, cells: [cell] } of group.rows) {
            if (typeof cell === 'object') has.logos.push({ name, icon, ...cell });
            else if (typeof cell === 'string') (NO_LIMIT.includes(cell) ? has.open : has.values).push({ name, icon, hint, value: cell, ...OPTIONS[name]?.(zone) });
        }
    }
    // One box of logos shares its line with the values
    has.spans = has.logos.length > 1 ? { values: spansOf(has.values.length), logos: 12 / has.logos.length } : { values: has.values.map(() => 3), logos: 6 };
    return has;
};

// The two to begin with, each in a few lines. The website of the Cloud says the same (api_maker_cloud : website/content/board.ts)
const BEGIN = ['free', 'lite'];
const fewWords = (id: string, gives: FreePlan, space: CloudSpace | null): { icon: string; name: string }[] => id === 'free' ? [
    { icon: FACTS['Admin accounts'], name: 'One admin account, for one project' },
    { icon: FACTS['Your code'], name: 'Your code in Node.js, Bun or Deno' },
    { icon: FACTS['Websites'], name: `One website${gives.domains ? ' on your own domain' : ''}, with SSL` },
    { icon: FACTS['Emails'], name: gives.emails ? `${gives.emails.toLocaleString('en-US')} emails a month` : 'Emails by your own provider' },
    ...(gives.pauseAfterDays ? [{ icon: FACTS['If you do not use it'], name: `Disabled after ${gives.pauseAfterDays} days without use${gives.deleteAfterDays ? `, removed after ${gives.deleteAfterDays}` : ''}` }] : []),
    { icon: FACTS['Support'], name: 'Help in the docs and videos. No backups' },
] : [
    { icon: FACTS['Features'], name: 'All of Enterprise, without the settings of the server' },
    { icon: FACTS['API calls'], name: 'API calls, websites and projects are not counted' },
    { icon: FACTS['If you do not use it'], name: 'It stays on, and never pauses' },
    { icon: FACTS['Space for websites and files'], name: space?.ssd ? `${gbText(space.ssd)} for data, on SSD storage` : `${space?.disk ?? 0} GB for data, and more with SSD storage` },
    { icon: FACTS['Backups'], name: 'Backups every day' },
    { icon: FACTS['Support'], name: 'Support by email' },
];

// `ssd` and `s3` : so many GB of SSD storage and of S3 storage, on every plan with a server of its own. `gives` : what Free gives now
export const boardOf = (kind: VpsKind, zone: Zone, ssd = 0, s3 = 0, gives: FreePlan = FREE_PLAN) => {
    const plans = PLANS[kind].map(plan => plan.id === 'free' ? freePlan(gives) : plan);
    const paid = plans.filter(plan => PLAN_SERVERS[plan.id]);
    const free = plans.find(plan => !PLAN_SERVERS[plan.id]);
    const cellOf = (one: CompareRow, plan: CloudPlan): CompareCell => {
        const cell = one.cells[kind === 'balanced' ? 2 + plans.indexOf(plan) : one.cells.length - 1];
        // The table was made with the numbers Free begins with, and its plan has the ones of now
        const text = plan === free ? plan.facts.find(fact => fact.name === one.name)?.value : ON_ANY_SERVER[one.name];
        return !text ? cell : typeof cell === 'object' ? { ...cell, text } : text;
    };
    const groups = COMPARE_GROUPS.map(group => ({ ...group, rows: group.rows.filter(one => !IN_NUMBERS.includes(one.name)) }));
    // The rows of a layer, with one cell for each of its plans
    const layer = (of: CloudPlan[], takes: (one: CompareRow) => boolean): CompareGroup[] =>
        groups.map(group => ({ ...group, rows: group.rows.filter(takes).map(one => ({ ...one, cells: of.map(plan => cellOf(one, plan)) })) }));
    const inAll = (one: CompareRow) => isSame(plans.map(plan => cellOf(one, plan)));
    const inPaid = (one: CompareRow) => !inAll(one) && isSame(paid.map(plan => cellOf(one, plan)));
    const own = groups.flatMap(group => group.rows).filter(one => !inAll(one) && !inPaid(one));
    const begin = plans.filter(plan => BEGIN.includes(plan.id)).map(plan => {
        const space = spaceOf(plan.id, ssd, s3);
        return { ...plan, config: configOf(plan.id, gives), space, has: fewWords(plan.id, gives, space), isFull: plan === free && gives.hasPlace === false };
    });
    return {
        begin,
        cards: plans.filter(plan => !BEGIN.includes(plan.id)).map(plan => ({
            ...plan,
            config: configOf(plan.id, gives),
            space: spaceOf(plan.id, ssd, s3)!,
            facts: [plan.facts.find(fact => fact.name === IN_NUMBERS[1])!, ...own.map(one => ({ name: one.name, icon: one.icon, value: cellOf(one, plan) }))] as Fact[],
        })),
        paid: free ? shared(paid, layer(paid, inPaid), zone) : null,
        all: shared(plans, layer(plans, inAll), zone),
    };
};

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
    { id: 'marketplace', names: ['AWS', 'Azure', 'Google Marketplace'], text: `Enterprise, ${usd(ENTERPRISE_PRICE.month)} a month for each server`, icon: '', part: 'marketplaces' },
    { id: 'cloud', names: ['API Maker Cloud'], text: 'We run it for you, from $0', icon: 'fa-cloud', part: 'cloud' },
];

// What the plans above do not have
export const CUSTOM_POINTS = [
    { icon: 'fa-server', text: 'A bigger server, up to 300 GB of memory' },
    { icon: 'fa-layer-group', text: 'Several servers' },
    { icon: 'fa-database', text: 'Copies of your databases on other servers' },
    { icon: 'fa-earth-americas', text: 'Servers in more than one region' },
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
        a: `One admin account: APIs for your tables, your own code in ${free.sandboxes === 1 ? 'one sandbox' : `${free.sandboxes} sandboxes`} on Node.js, Bun or Deno, and one website${free.domains ? ' on your own domain' : ''} with SSL. Its pages and `
            + `your files share ${sizeText(free.storageMB)}, or you attach your own S3 account. ${free.sandboxes === 1 ? 'The' : 'Each'} sandbox has ${sizeText(free.sandboxMemoryMB)} of memory and ${sizeText(free.sandboxDiskMB)} of disk. `
            + 'At a limit it stops until the next month, or until you take a paid plan. It never sends a bill.',
    },
    {
        q: 'Free or Lite: which one do I need?',
        a: `Free is a part of a server of ours, for one project: right to learn, and to show an idea. Lite is a server of your own for ${usd(planPrice('lite'))} a month. It has all the languages, daily backups and `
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
        q: 'Is SSD storage in the automatic backup?',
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
        a: `No, it is an option. Every ${S3_STORAGE.block} GB cost ${usd(S3_STORAGE.prices[0])} a month, so 1 TB is ${usd(s3PriceOf(1000, 0))}. In Jakarta they cost ${usd(S3_STORAGE.prices[1])}, in São Paulo ${usd(S3_STORAGE.prices[2])}. `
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
            + 'most memory for its price: take it for a busy database or many services, and add SSD storage, because its disk is small. High Compute is for steady, heavy work. In the last two, the CPU cores are for you alone.',
    },
    {
        q: 'What happens to a Free project I do not use?',
        a: free.pauseAfterDays ? `After ${free.pauseAfterDays} days without an API call or a visit it is disabled, and you can turn it on again. `
            + `${free.deleteAfterDays ? `After ${free.deleteAfterDays} days it is removed, with its data. ` : ''}We send you an email before each step. Paid plans stay on.` : 'It stays on, like the paid plans.',
    },
];
// What search engines read
export const PRICING_FAQS = pricingFaqs(FREE_PLAN);
