/*
 * The two editions of API Maker, and where each one is published : the one place the pages read them from.
 *
 * - API Maker : free and open source, under the Apache License 2.0. Every page leads with it, and calls it by this name
 *   alone (owner's rule, 16 Dec 2026 : no other name for it on a page).
 * - API Maker Enterprise : everything of API Maker, and the features of `ENTERPRISE_ONLY` below. It is sold on the
 *   marketplaces of AWS, Google Cloud and Azure only : the cloud does the licensing and the payment.
 *
 * One door (owner's rule, 16 Dec 2026) : everything about Enterprise starts from /enterprise. Its features, its databases, its
 * architectures, its comparison and its videos are linked from that page and from each other only. Any other page says one
 * sentence where a reader needs it, and its link goes to /enterprise ; /open-source never names it. build-work/enterprise-door.ts
 * stops the build when another page links a page behind that door.
 *
 * Every word must be true the day the site goes online. A link to something not published yet stays empty here, and
 * no page shows it until it is filled in : the source on GitHub, the packages on npm and Docker Hub, the listing on each
 * marketplace. Filling one in is the whole change : the pages follow.
 *
 * What each edition has comes from the code of each one (api_maker_community/ and api_maker_be_rust/ + api_maker_fe_rust/,
 * scripts/ce/*.manifest) : check it there before changing a line.
 */

export const OPEN_SOURCE = {
    license: 'Apache-2.0',
    licenseName: 'Apache License 2.0',
    licenseUrl: 'https://www.apache.org/licenses/LICENSE-2.0',
    databases: ['PostgreSQL', 'MySQL', 'MariaDB', 'MongoDB'],
    // They speak like MySQL and connect as MySQL instances, in both editions (the list of types of the panel says
    // "MySQL | TiDB | Percona XtraDB")
    asMysql: ['TiDB', 'Percona XtraDB'],
    languages: 'TypeScript and JavaScript',
    runtimes: 'Node.js, Bun or Deno',
} as const;

export const ENTERPRISE = {
    name: 'API Maker Enterprise',
    path: '/enterprise',
    // What it adds to the lists of the open source edition
    databases: ['SQL Server', 'Oracle'],
    languages: ['Python', 'PHP', 'C#', 'Go', 'Rust', 'Java', 'Kotlin'],
} as const;

// Where the open source edition is published. Empty : not published yet, so no page links it (fill in the URL then).
export const PUBLISHED = {
    // The source of the engine and of the admin panel
    github: 'https://github.com/SAVA-Info-Systems-Pvt-Ltd/api-maker',
    // npm : the engine and the client of a project which came from Supabase
    npmEngine: 'https://www.npmjs.com/package/@sava-info-systems/api-maker',          // 4.8.0 live, read 19 Dec 2026
    npmClient: 'https://www.npmjs.com/package/@sava-info-systems/api-maker-client',   // 4.8.0 live, read 19 Dec 2026
    // The image of the open source edition
    dockerHub: 'https://hub.docker.com/r/savainfosystems/api-maker',                 // live, read 19 Dec 2026
} as const;

// The three public repositories, all under one GitHub organization. Each page links the one that fits what it says : the
// organization (the whole project, for the footer, the "sameAs" of the site and the About page), the engine and panel (the
// code), the website and the docs (for who wants to fix a page).
export const GITHUB = {
    org: 'https://github.com/SAVA-Info-Systems-Pvt-Ltd',
    engine: 'https://github.com/SAVA-Info-Systems-Pvt-Ltd/api-maker',
    website: 'https://github.com/SAVA-Info-Systems-Pvt-Ltd/api-maker-website',
    docs: 'https://github.com/SAVA-Info-Systems-Pvt-Ltd/api-maker-docs',
} as const;

// The same, as cards : the footer and the /open-source page draw them from this list
export const GITHUB_REPOS = [
    { key: 'engine', icon: 'fa-gears', name: 'api-maker', text: 'The engine and the admin panel, in Rust and Angular.', url: GITHUB.engine },
    { key: 'docs', icon: 'fa-book', name: 'api-maker-docs', text: 'Every page of docs.apimaker.dev.', url: GITHUB.docs },
    { key: 'website', icon: 'fa-globe', name: 'api-maker-website', text: 'The source of apimaker.dev.', url: GITHUB.website },
] as const;

// The names a reader types : the same before and after the packages are published
export const PACKAGES = {
    engine: '@sava-info-systems/api-maker',
    client: '@sava-info-systems/api-maker-client',
    docker: 'savainfosystems/api-maker',
} as const;

export interface Marketplace {
    key: 'aws' | 'google' | 'azure';
    name: string;           // 'AWS Marketplace'
    cloud: string;          // 'AWS'
    icon: string;           // Font Awesome brands class
    url: string;            // the listing of API Maker Enterprise : empty until it is live
}

// The only places API Maker Enterprise is sold. A listing shows as a link once its URL is here.
export const MARKETPLACES: Marketplace[] = [
    { key: 'aws', name: 'AWS Marketplace', cloud: 'AWS', icon: 'fa-brands fa-aws', url: '' },
    { key: 'google', name: 'Google Cloud Marketplace', cloud: 'Google Cloud', icon: 'fa-brands fa-google', url: '' },
    { key: 'azure', name: 'Azure Marketplace', cloud: 'Microsoft Azure', icon: 'fa-brands fa-microsoft', url: '' },
];

// The same in a sentence : "AWS, Google Cloud and Azure Marketplace"
export const MARKETPLACE_WORDS = 'AWS, Google Cloud and Azure Marketplace';

// What a page of an Enterprise feature says under its summary
export const ENTERPRISE_LINE = `Part of ${ENTERPRISE.name}, on ${MARKETPLACE_WORDS}.`;

// The pages of features which exist in API Maker Enterprise only (the slugs of src/app/features/features.ts). /features does
// not list them : /enterprise does
export const ENTERPRISE_ONLY = new Set([
    'languages',
    'rate-limiting',
    'multi-tenant',
    'index-maker',
    'ai-assistant',
    'ai-mcp-server',
    'internationalization',
    'ai-reporting',
    'automatic-backups',
    'import-export',
]);

export const isEnterpriseOnly = (slug: string): boolean => ENTERPRISE_ONLY.has(slug);

// The other pages about something API Maker Enterprise alone has : its databases, and the architectures built on multi-tenant
// instances. Their addresses stay where search engines know them, their breadcrumb starts at /enterprise
export const ENTERPRISE_DATABASE_PAGES = ['/rest-api/sql-server', '/rest-api/oracle'];
export const ENTERPRISE_ARCHITECTURES = new Set(['multi-tenant', 'global-enterprise']);

// The pages which only /enterprise opens : the comparison of the two editions, and the videos
export const ENTERPRISE_COMPARE_PATH = '/enterprise/compare';
export const ENTERPRISE_VIDEOS_PATH = '/enterprise/videos';

// "A, B, C and D"
export const listWords = (items: readonly string[]): string =>
    items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
