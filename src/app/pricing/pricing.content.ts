import { ENTERPRISE, MARKETPLACES, MARKETPLACE_WORDS, Marketplace, OPEN_SOURCE } from '../shared/editions';
import { TOPIC_LOGOS } from '../topic-pages/topic-logos';
import type { TopicLogo } from '../topic-pages/topic-page.types';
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
 * 3. the plans below on sale on API Maker Cloud, at these prices and limits, and the listings in MARKETPLACES
 *    (src/app/shared/editions.ts) at the price below.
 */

export const PRICING_IS_PREVIEW = true;

// Where the plans "we run it for you" are bought
export const CLOUD_URL = 'https://cloud.apimaker.dev';

// What the page calls an admin account, in one sentence
export const ADMIN_ACCOUNT = 'An admin account is one project or one microservice, with its own APIs, database, code and Git repository.';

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

const EVERY_LANGUAGE = `Node.js, Bun, Deno and ${ENTERPRISE.languages.length} more languages`;

// The project of the plan Free which nobody calls or visits : days until it is disabled, and until it is removed
export const FREE_UNUSED = { disabled: 7, removed: 90 } as const;

/*
 * The space of a plan with a server of its own, in GB. Its disk is there for websites, files and the database, but for the 20 GB
 * we keep for the system, API Maker and the sandboxes (docs : install-on-server.md asks for 20 GB). Downloads, in TB a month : what the
 * server includes. Those of S3 storage are not in them.
 */
const KEPT = 20;
export interface CloudSpace { disk: number; s3: number; total: number; downloads: number }
export const cloudSpace = (disk: number, s3: number, downloads: number): CloudSpace => ({ disk: disk - KEPT, s3, total: disk - KEPT + s3, downloads });

/*
 * The kinds of servers. Every one is a server of your own. The cores of a balanced one work for other servers too, the cores of the
 * two others are for you alone. A price is for the three zones of pricing-regions.ts : most cities, Jakarta, São Paulo.
 */
export type VpsKind = 'balanced' | 'memory' | 'compute';
export type Zone = 0 | 1 | 2;
export type ZonePrices = [number, number, number];
export const VPS_KINDS: { id: VpsKind; name: string; icon: string; text: string; first: string }[] = [
    { id: 'balanced', name: 'Balanced', icon: 'fa-scale-balanced', first: 'starter', text: 'Right for most apps, at the lowest prices. A server of your own, whose CPU cores also work for other servers.' },
    { id: 'memory', name: 'High Memory', icon: 'fa-memory', first: 'memory-plus', text: 'Right for busy databases and many services. Much more memory for your money, and CPU cores for you alone. Every plan has all of Business.' },
    { id: 'compute', name: 'High Compute', icon: 'fa-microchip', first: 'compute-plus', text: 'Right for steady, heavy work. The CPU cores are for you alone, at full speed all day. Every plan has all of Business.' },
];

/*
 * S3 storage is an option, bought once for all the servers : no price of a plan has it. `prices` is for every `block` of GB, by the zone of its city : 1 TB
 * is four of them. `sizes` in GB, for the page, each one so many whole blocks. `downloadPrices` : for every TB (1,000 GB) downloaded from it, from the first
 * GB on. The downloads of a server are its own, and none of them are for S3 storage. Uploads are free everywhere.
 */
export const S3_STORAGE = { block: 250, prices: [7, 9, 10] as ZonePrices, downloadPrices: [6.25, 18.75, 8.75] as ZonePrices, sizes: [250, 500, 1000, 2000, 5000, 10000] };
export const s3PriceOf = (gb: number, zone: Zone): number => Math.ceil(gb / S3_STORAGE.block) * S3_STORAGE.prices[zone];
const s3Words = (zone: Zone): string =>
    `${usd(S3_STORAGE.prices[zone])} a month for every ${S3_STORAGE.block} GB. Uploads are free, downloads cost ${usd(S3_STORAGE.downloadPrices[zone])} a TB`;

// Memory and disk in GB, downloads in TB a month. The prices are without S3 storage. The disk of a high memory plan is the one of its server and one we add
export interface PlanServer { kind: VpsKind; vcpu: number; memory: number; disk: number; downloads: number; prices: ZonePrices }
const server = (kind: VpsKind, vcpu: number, memory: number, disk: number, downloads: number, prices: ZonePrices): PlanServer =>
    ({ kind, vcpu, memory, disk, downloads, prices });
export const PLAN_SERVERS: Record<string, PlanServer> = {
    'starter': server('balanced', 1, 2, 50, 2, [19, 29, 29]),
    'pro': server('balanced', 2, 4, 80, 4, [49, 59, 69]),
    'business': server('balanced', 4, 8, 160, 5, [79, 99, 109]),
    'memory-plus': server('memory', 2, 24, 120, 5, [119, 139, 159]),
    'memory-pro': server('memory', 2, 48, 180, 6, [219, 259, 299]),
    'memory-max': server('memory', 4, 90, 320, 7, [419, 499, 579]),
    'compute-plus': server('compute', 2, 4, 80, 4, [69, 79, 89]),
    'compute-pro': server('compute', 4, 8, 160, 5, [119, 139, 159]),
    'compute-max': server('compute', 8, 16, 320, 6, [279, 339, 389]),
};
export const planPriceIn = (id: string, zone: Zone): number => PLAN_SERVERS[id]?.prices[zone] ?? 0;
export const spaceOf = (id: string, s3 = 0): CloudSpace | null => {
    const has = PLAN_SERVERS[id];
    return has ? cloudSpace(has.disk, s3, has.downloads) : null;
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
        'Database': `On its disk of ${disk} GB, or your own`,
        'Space for websites and files': `${space.disk} GB on its disk. ${space.downloads} TB of downloads a month`,
    };
};

export const CLOUD_PLANS: CloudPlan[] = [
    {
        id: 'free', name: 'Free', price: 0, unit: 'a month', text: 'To learn, and to show an idea.',
        facts: facts({
            'Server': 'One server for many projects',
            'Admin accounts': '1',
            'Sandboxes': '1, with 100 MB of memory and 500 MB of disk',
            'Your code': 'Node.js, Bun or Deno',
            'Database': 'PostgreSQL, 500 MB, or your own on MongoDB Atlas',
            'API calls': '100,000 a month',
            'Websites': '1',
            'Space for websites and files': '2 GB, or your own S3 account',
            'Your own domain': 'Yes, with SSL',
            'Emails': '100 a month',
            'Features': 'API Maker',
            'Backups': 'No',
            'If you do not use it': `Disabled after ${FREE_UNUSED.disabled} days, removed after ${FREE_UNUSED.removed}`,
            'Support': 'Docs and videos',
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
            'Backups': 'Every week',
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
            'Backups': 'Every day, kept 7 days',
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
            'Backups': 'Every day, kept 30 days',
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

// What the card of a plan says. The table under the cards has every line
const ON_CARD: FactName[] = ['Admin accounts', 'Sandboxes', 'Your code', 'Websites', 'Space for websites and files', 'If you do not use it'];

// The server of a plan, in four numbers
export interface ConfigPart { icon: string; value: string; unit: string; name: string }
const part = (icon: string, value: string | number, unit: string, name: string): ConfigPart => ({ icon, value: `${value}`, unit, name });
const configOf = (id: string): { title: string; parts: ConfigPart[] } => {
    const has = PLAN_SERVERS[id];
    if (!has) return {
        title: 'A part of one server',
        parts: [part('fa-cube', 1, '', 'sandbox'), part('fa-memory', 100, 'MB', 'memory'), part('fa-database', 500, 'MB', 'database'), part('fa-hard-drive', 2, 'GB', 'for files')],
    };
    return {
        title: 'Your own server',
        parts: [part('fa-microchip', has.vcpu, 'vCPU', coresOf(has.kind)), part('fa-memory', has.memory, 'GB', 'memory'), part('fa-hard-drive', has.disk, 'GB', 'disk'),
            part('fa-download', has.downloads, 'TB', 'downloads a month')],
    };
};
// The cards of a tab, with so many GB of S3 storage. Free is in the first tab only
export const cardsOf = (kind: VpsKind, s3 = 0) => PLANS[kind].map(plan => ({
    ...plan,
    config: configOf(plan.id),
    facts: plan.facts.filter(fact => ON_CARD.includes(fact.name as FactName)),
    logos: plan.id === 'free' ? RUNTIMES : LANGUAGES,
    space: spaceOf(plan.id, s3),
}));

// ── Every plan, side by side ──────────────────────────────────
// A cell : yes, no, words, or logos with words under them
export type CompareCell = boolean | string | { logos: Logo[]; text: string };
export interface CompareRow { name: string; hint?: string; icon: string; cells: CompareCell[] }

// The two on your own servers, then the four of the Cloud from CLOUD_PLANS
const cloud = (name: FactName): string[] => CLOUD_PLANS.map(plan => plan.facts.find(fact => fact.name === name)!.value);
const row = (name: FactName, open: CompareCell, enterprise: CompareCell): CompareRow =>
    ({ name, icon: FACTS[name], cells: [open, enterprise, ...cloud(name)] });
const withLogos = (name: FactName, few: Logo[], all: Logo[], open: string, enterprise: string): CompareRow => ({
    name, icon: FACTS[name],
    cells: [open, enterprise, ...cloud(name)].map((text, i) => ({ logos: i === 0 || i === 2 ? few : all, text })),
});
const everywhere = (name: string, icon: string, hint?: string): CompareRow => ({ name, icon, hint, cells: [true, true, true, true, true, true] });
// What Enterprise adds : in Enterprise, and in the Cloud plans which run it
const added = (name: string, icon: string, hint?: string): CompareRow => ({ name, icon, hint, cells: [false, true, false, true, true, true] });

export interface CompareColumn { id: string; name: string; price: string; unit: string; featured?: boolean }
// `inAll` : its name where every plan has it
export interface CompareGroup { name: string; inAll?: string; rows: CompareRow[] }
const ENTERPRISE_ADDS = 'What Enterprise adds';
// Six cells in a row : API Maker, Enterprise, then the four balanced plans of the Cloud. compareSelf and compareCloud take theirs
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
            { name: 'S3 storage', icon: 'fa-box-archive', hint: 'An option, or your own S3 account', cells: ['Your own account', 'Your own account', 'Your own account',
                ...Array.from({ length: 3 }, () => s3Words(0))] },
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
            { name: 'Updates', icon: 'fa-arrows-rotate', cells: ['By you, from one page', 'By you, from one page', 'By us', 'By us', 'By us', 'By us'] },
            { name: 'Settings of the server', icon: 'fa-sliders', cells: [true, true, false, false, 'In your hands', 'In your hands'] },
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
    groups: COMPARE_GROUPS.map(group => ({ ...group, rows: group.rows.map(one => ({
        ...one, cells: one.cells.slice(0, 2),
        hint: one.name === 'S3 storage' ? undefined : one.hint, // its hint is on the option of the Cloud
    })) })),
};

/*
 * The comparison of the Cloud tab, for a kind of server, in two parts : what changes from plan to plan, and what all of them have. A row goes to the one
 * or to the other by its cells, so a change of a plan moves it by itself. A plan on high memory or high compute has the cells of Business, but for its own server.
 */
// `span` : plans side by side with the same words share one cell. `part` : how much of the largest plan it has, for the bar of a number
export interface DiffCell { value: CompareCell; span: number; note?: string; part?: number }
// `items` : the rows of Enterprise, which are in the same plans, as one row
export interface DiffRow { name: string; hint?: string; icon: string; cells: DiffCell[]; items?: CompareRow[] }
export interface CloudComparison {
    columns: CompareColumn[];
    differences: DiffRow[];
    common: { values: { name: string; icon: string; hint?: string; value: string }[]; logos: { name: string; icon: string; logos: Logo[]; text: string }[]; ticks: { name: string; rows: CompareRow[] }[] };
}

const wordsOf = (cell: CompareCell): string => typeof cell === 'object' ? cell.text : `${cell}`;
const joined = (cells: CompareCell[]): DiffCell[] => cells.reduce<DiffCell[]>((all, value) => {
    const last = all[all.length - 1];
    if (last && wordsOf(last.value) === wordsOf(value)) last.span++;
    else all.push({ value, span: 1 });
    return all;
}, []);

// The server of each plan, as numbers. They stand in for these rows of the table of the Self Hosted tab
const AS_NUMBERS: string[] = ['Server', 'Space for websites and files'] satisfies FactName[];
const serverRows = (kind: VpsKind): DiffRow[] => {
    const plans = PLANS[kind].map(plan => PLAN_SERVERS[plan.id]);
    const number = (name: string, icon: string, hint: string, of: 'vcpu' | 'memory' | 'disk', unit: string, free: DiffCell, note?: (id: string) => string): DiffRow => {
        const most = Math.max(...plans.map(has => has?.[of] ?? 0));
        return { name, icon, hint, cells: PLANS[kind].map(({ id }, at) => plans[at] ? { value: `${plans[at][of]} ${unit}`, span: 1, part: plans[at][of] / most, note: note?.(id) } : free) };
    };
    return [
        number('CPU', 'fa-microchip', kind === 'balanced' ? 'Its cores also work for other servers' : 'Cores for you alone', 'vcpu', 'vCPU', { value: 'A part of one server', span: 1 }),
        number('Memory', 'fa-memory', 'For your code, websites and database', 'memory', 'GB', { value: '100 MB', span: 1, part: 0.1 / Math.max(...plans.map(has => has?.memory ?? 0)), note: 'for its sandbox' }),
        number('Disk', 'fa-hard-drive', 'Or your own S3 account for the files', 'disk', 'GB', { value: '2 GB', span: 1, part: 2 / Math.max(...plans.map(has => has?.disk ?? 0)), note: 'for its website and files' },
            id => `${spaceOf(id)!.disk} GB for your data,\n${spaceOf(id)!.downloads} TB of downloads a month`),
    ];
};
// The words of these rows without the size of the server, which the numbers above them say
const ON_ANY_SERVER: Partial<Record<string, string>> = { 'Sandboxes': 'As many as fit in its memory', 'Database': 'On its disk, or your own' } satisfies Partial<Record<FactName, string>>;

export const compareCloud = (kind: VpsKind, zone: Zone): CloudComparison => {
    const plans = PLANS[kind];
    const cellsOf = (one: CompareRow): CompareCell[] => plans.map((plan, at) => {
        const cell = one.cells[kind === 'balanced' ? 2 + at : one.cells.length - 1];
        if (cell === s3Words(0)) return s3Words(zone);
        const text = PLAN_SERVERS[plan.id] && ON_ANY_SERVER[one.name];
        return !text ? cell : typeof cell === 'object' ? { ...cell, text } : text;
    });
    const differences = serverRows(kind);
    const common: CloudComparison['common'] = { values: [], logos: [], ticks: [] };
    for (const group of COMPARE_GROUPS) {
        const rows = group.rows.filter(one => !AS_NUMBERS.includes(one.name)).map(one => ({ ...one, cells: cellsOf(one) }));
        const isSame = (one: CompareRow) => joined(one.cells).length === 1;
        const different = rows.filter(one => !isSame(one));
        if (group.name === ENTERPRISE_ADDS && different.length) {
            differences.push({ name: group.name, icon: 'fa-layer-group', cells: joined(different[0].cells), items: different });
        } else {
            differences.push(...different.map(one => ({ ...one, cells: joined(one.cells) })));
        }
        const ticks = rows.filter(one => isSame(one) && one.cells[0] === true);
        if (ticks.length) common.ticks.push({ name: group.inAll ?? group.name, rows: ticks });
        for (const { name, icon, hint, cells: [cell] } of rows.filter(isSame)) {
            if (typeof cell === 'object') common.logos.push({ name, icon, ...cell });
            else if (typeof cell === 'string') common.values.push({ name, icon, hint, value: cell });
        }
    }
    return {
        columns: plans.map(plan => ({
            id: plan.id, name: plan.name, price: usd(planPriceIn(plan.id, zone)), unit: plan.unit === 'a month' ? 'a month' : 'a server, a month', featured: plan.featured,
        })),
        differences,
        common,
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
    { icon: 'fa-hard-drive', text: 'More disk for your server' },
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
export const PRICING_FAQS = [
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
        a: 'One admin account: APIs for your tables, your own code in one sandbox on Node.js, Bun or Deno, and one website on your own domain with SSL. Its pages and '
            + 'your files share 2 GB, or you attach your own S3 account. The sandbox has 100 MB of memory and 500 MB of disk. At a limit it stops until the next month, or until you take a paid plan. It never sends a bill.',
    },
    {
        q: 'Does the region of a Cloud server change its price?',
        a: `In most regions the price is the same. Servers cost more in Jakarta and in São Paulo, so a plan does too: Business is `
            + `${usd(planPriceIn('business', 1))} in Jakarta and ${usd(planPriceIn('business', 2))} in São Paulo, in place of ${usd(planPrice('business'))}.`,
    },
    {
        q: 'Is S3 storage in the price of a Cloud plan?',
        a: `No, it is an option. Every ${S3_STORAGE.block} GB cost ${usd(S3_STORAGE.prices[0])} a month, so 1 TB is ${usd(s3PriceOf(1000, 0))}. In Jakarta they cost ${usd(S3_STORAGE.prices[1])}, `
            + `in São Paulo ${usd(S3_STORAGE.prices[2])}. You buy it once, for all your servers. Without it, your websites and files are on the disk of your server, or in your own S3 account.`,
    },
    {
        q: 'How much can I upload to S3 storage, and download from it?',
        a: `As much as you like. Uploads are free. Every TB you download from it costs ${usd(S3_STORAGE.downloadPrices[0])}, ${usd(S3_STORAGE.downloadPrices[1])} in Jakarta and `
            + `${usd(S3_STORAGE.downloadPrices[2])} in São Paulo, and you pay for what you use. The downloads in your plan are for your server.`,
    },
    {
        q: 'Balanced, High Memory or High Compute: which one do I need?',
        a: 'Each is a server of your own. Balanced is right for most apps, at the lowest prices: its CPU cores also work for other servers. High Memory gives you the '
            + 'most memory for its price: take it for a busy database or many services. High Compute is for steady, heavy work. In the last two, the CPU cores are for you alone.',
    },
    {
        q: 'What happens to a Free project I do not use?',
        a: `After ${FREE_UNUSED.disabled} days without an API call or a visit it is disabled, and you can turn it on again. After `
            + `${FREE_UNUSED.removed} days it is removed, with its data. We send you an email before each step. Paid plans stay on.`,
    },
];
