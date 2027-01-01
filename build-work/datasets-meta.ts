/**
 * What each dataset of public/json is called and says of itself, for build-work/datasets.ts : it goes into the head of the JSON file,
 * into the schema.org Dataset of its page, and onto /datasets, so the three never differ.
 *
 * A name says what the data is about, in the words people search with : no day in it (the markup and the page have the day), and no two
 * names alike. The names of before are in `aliases`, for who finds the old one. A description says what a row is, how the numbers were
 * made and by whom (Google asks for 50 to 5,000 characters) ; its numbers come from the data (`rows`, `json`), never typed.
 */
export type DatasetGroup = 'supabase' | 'benchmarks' | 'apps' | 'reference';

export interface DatasetCardMeta {
    group: DatasetGroup;    // its part of /datasets
    icon: string;
    text: string;           // a line on the page : what a row is, and what it is good for
}

export interface DatasetMeta extends DatasetCardMeta {
    path: string;           // the page which shows it, and the place on it
    name: string;
    aliases?: string[];
    description: (rows: number, json: any) => string;
    keywords: string[];
    technique?: (json: any) => string;
    variables: string[];
    published: string;      // the day it went online first
}

const OURS = 'Published by API Maker, one of the products measured.';
const SPEED = ['Requests per second', 'p50 latency', 'p99 latency'];
const autocannon = (json: any) => `${json.settings.tool}, ${json.settings.connections} connections, ${json.settings.rounds} rounds of ${json.settings.secondsPerRound} s after `
    + `${json.settings.warmupSeconds} s of warm-up, the ${json.settings.kept}, over ${json.protocol}, from a second server`;
const oneMachine = (json: any) => `autocannon, ${json.settings.rounds} rounds of ${json.settings.secondsPerRound} s, each backend alone on the same virtual machine (QEMU)`;
const machine = (json: any) => `${json.machine.vcpus} vCPUs and ${Math.round(json.machine.memoryMb / 1024)} GB of memory`;
const systems = (json: any, name: string) => json.servers?.find((s: any) => s.system.startsWith(name))?.version;

type Words = Omit<DatasetMeta, 'path' | keyof DatasetCardMeta>;

// The four open source apps built on Supabase : their speed and their tests, on both backends
const appSpeed = (app: string, what: string, more: string, alias: string, published: string, variables: string[], keywords: string[]): Words => ({
    name: `${app} benchmark, self-hosted Supabase and API Maker`,
    aliases: [alias],
    description: (rows, json) => `How fast the backend of ${app}, ${what}, answers on self-hosted Supabase and on API Maker. The same app data and the same calls, each backend alone on a virtual `
        + `machine of ${machine(json)}. ${rows} rows, one for each call on each backend : ${more}. The JSON file also has every round, the memory at rest and the start time. ${OURS}`,
    keywords: [app, 'Supabase', 'self-hosted', 'benchmark', 'supabase-js', 'API Maker', ...keywords],
    technique: oneMachine,
    variables: [...variables, 'CPU use', 'Memory at rest', 'Start time'],
    published,
});
const appTests = (app: string, what: string, more: string, alias: string, published: string, keywords: string[]): Words => ({
    name: `${app} test results, self-hosted Supabase and API Maker`,
    aliases: [alias],
    description: rows => `Does ${app}, ${what}, work the same on another backend ? The same tests ran on self-hosted Supabase and on API Maker : ${more}. ${rows} rows, one for each suite and `
        + `backend, with the tests which passed, failed and were skipped. The JSON file also says how many lines of the app were changed. ${OURS}`,
    keywords: [app, 'Supabase', 'compatibility', 'test results', 'supabase-js', 'API Maker', ...keywords],
    variables: ['Tests passed', 'Tests failed', 'Tests skipped'],
    published,
});

// In the order of /datasets
export const META: Record<string, DatasetMeta> = {
    supabase_alternatives: {
        group: 'supabase', icon: 'fa-scale-balanced', path: '/compare/supabase-alternatives',
        text: 'The backends people compare with Supabase : database, hosting, license, whether supabase-js keeps working, and the pages each fact was read on.',
        name: 'Supabase alternatives, their database, hosting, license and supabase-js compatibility',
        aliases: ['Supabase alternatives : database, hosting, license and supabase-js compatibility'],
        description: rows => `${rows} backends people compare with Supabase, one row each : whether an app keeps its supabase-js code, the database, where it runs, whether you can host it yourself, `
            + 'the license, the day each fact was read and the pages it was read on. The facts come from the own pages of each product. Published by API Maker, one of the products in the list.',
        keywords: ['Supabase alternatives', 'Supabase', 'backend as a service', 'open source', 'self-hosted', 'Firebase', 'Appwrite', 'PocketBase', 'API Maker'],
        technique: () => 'Read on the own pages of each product, which every row names',
        variables: ['Keeps supabase-js code', 'Database', 'Hosting', 'Self-hosting', 'License'],
        published: '2026-12-21',
    },
    supabase_pricing: {
        group: 'supabase', icon: 'fa-tag', path: '/supabase-alternative/pricing#compute',
        text: 'The plans, the ten compute sizes with their memory and connections, the quotas of Free, Pro and Team, and what each unit above them costs.',
        name: 'Supabase pricing, plans, compute sizes, quotas and overage costs',
        description: (rows, json) => `The public price list of Supabase as a table of ${rows} rows : the Free, Pro and Team plans, every compute size with its memory, vCPUs and connections, what each plan `
            + `includes of users, egress, storage, Realtime and Edge Functions, what each unit above it costs, and the add-ons. Prices in US dollars, read on ${json.source}. Prices change : check that page `
            + 'before you decide. Published by API Maker, which is not affiliated with Supabase.',
        keywords: ['Supabase pricing', 'Supabase', 'compute sizes', 'egress', 'overage', 'monthly active users', 'database pricing', 'cloud costs'],
        technique: () => 'Read on the public pricing page of Supabase',
        variables: ['Price in US dollars', 'Included quota', 'Memory', 'vCPUs', 'Database connections'],
        published: '2026-12-31',
    },
    supabase_self_hosted_containers: {
        group: 'supabase', icon: 'fa-cubes', path: '/compare/supabase#memory',
        text: 'What each container of the Docker setup uses at rest and under load, in memory and CPU, with the version of its image.',
        name: 'Self-hosted Supabase memory and CPU, container by container',
        description: (rows, json) => `How much RAM and CPU self-hosted Supabase needs. ${rows} rows, one for each container of its Docker setup and for each part of API Maker on an identical server : the version, `
            + `the memory at rest and the highest under load, the CPU at rest and under load, and the memory with only the containers of the REST API running. Measured on cloud servers of ${machine(json)}. ${OURS}`,
        keywords: ['Supabase', 'self-hosted Supabase', 'Supabase RAM', 'memory usage', 'Docker Compose', 'PostgREST', 'Supavisor', 'Realtime', 'system requirements', 'API Maker'],
        technique: () => 'Docker and process statistics of the server, a minute at rest after a fresh start, then during the runs of the benchmark',
        variables: ['Memory at rest', 'Highest memory under load', 'CPU at rest', 'CPU under load'],
        published: '2026-12-31',
    },
    supabase_answers_compared: {
        group: 'supabase', icon: 'fa-check-double', path: '/supabase-alternative/compatibility#answers',
        text: 'How many answers of Supabase each version of API Maker must give too, by area, and how many a listed difference covers.',
        name: 'Supabase API answers compared with API Maker, area by area',
        description: (rows, json) => `API Maker answers the APIs of Supabase. This table says how that is checked : ${json.answers.toLocaleString('en-US')} answers recorded on Supabase itself, in ${rows} areas from Auth `
            + 'and the Data API to Storage, Realtime, Edge Functions and the command line. Each row has what is asked, how many answers are compared, and how many a listed difference on purpose covers. '
            + 'Every other answer is the same. Published by API Maker.',
        keywords: ['Supabase', 'Supabase compatible', 'API compatibility', 'PostgREST', 'GoTrue', 'conformance tests', 'supabase-js', 'API Maker'],
        technique: json => `Both are asked the same things, and their answers compared : status, headers and body. Supabase CLI ${json.supabase.cli}`,
        variables: ['Answers compared', 'Listed differences', 'Answers covered by a listed difference'],
        published: '2026-12-31',
    },
    open_source_supabase_projects: {
        group: 'supabase', icon: 'fa-code-branch', path: '/datasets/open-source-supabase-projects#projects',
        text: 'Real apps, templates and tools on GitHub : their stars and license, and how many migrations, tables, policies and functions each one has.',
        name: 'Open source projects built with Supabase, and how they use it',
        description: (rows, json) => `${rows} open source projects on GitHub which keep a Supabase project in their repository, one row each : language, license, stars, and how many migrations, tables, Row Level `
            + 'Security policies, database functions, triggers and Edge Functions they have, and whether their SQL uses Storage, Realtime, cron jobs or vectors. '
            + `Chosen by one rule : the GitHub topic "supabase", ${json.stars} stars or more, and at least one migration or Edge Function in a supabase folder. The repositories of Supabase itself are left out. `
            + 'The numbers are statements counted in migration files, so a table made twice counts twice. They say how much SQL a project keeps, not whether it is safe.',
        keywords: ['Supabase', 'open source', 'Supabase examples', 'example projects', 'Row Level Security', 'migrations', 'Edge Functions', 'PostgreSQL', 'GitHub'],
        technique: () => 'GitHub search, then the files of each repository read with git, and the statements of its SQL migrations counted',
        variables: ['GitHub stars', 'Migrations', 'Tables', 'Row Level Security policies', 'Database functions', 'Triggers', 'Edge Functions'],
        published: '2026-12-31',
    },
    backend_benchmarks: {
        group: 'benchmarks', icon: 'fa-table', path: '/datasets#backend-benchmarks',
        text: 'Every measurement of this site in the same columns : product, version, server, database, call, answers a second, p50 and p99. Made to filter and to chart.',
        name: 'Backend benchmarks in one table, Supabase, Hasura, Directus and API Maker',
        description: rows => `Every speed measurement of apimaker.dev in the same columns, ${rows} rows : the product and its version, the machine, the protocol, the database, the call, the answers a second, p50 and `
            + 'p99 latency and the errors. Made to filter and to chart. Compare rows of the same benchmark only : another one ran on another machine, with other data. The column "source" has the page with the '
            + `method. ${OURS}`,
        keywords: ['backend benchmark', 'REST API benchmark', 'Supabase', 'Hasura', 'Directus', 'PostgreSQL', 'MySQL', 'MongoDB', 'requests per second', 'latency', 'API Maker'],
        technique: () => 'autocannon ; the page of each benchmark, in the column "source", has its method',
        variables: [...SPEED, 'Screens per second', 'Errors'],
        published: '2026-12-31',
    },
    backend_speed_by_connections: {
        group: 'benchmarks', icon: 'fa-chart-line', path: '/datasets#speed-by-connections',
        text: 'The same read with 10 to 500 connections at once : answers a second, p99 latency and errors of each product.',
        name: 'Backend speed by number of connections, Supabase, Hasura, Directus and API Maker',
        description: rows => `What happens to a self-hosted backend when more clients ask at the same time. ${rows} rows : each product reads the same table of ten rows with 10 to 500 connections at once, and each row `
            + `has the answers a second, the p99 latency and the errors. Three runs on cloud servers of 2 vCPUs and 4 GB : compare rows of the same run. ${OURS}`,
        keywords: ['load test', 'concurrent connections', 'latency', 'requests per second', 'Supabase', 'Hasura', 'Directus', 'self-hosted', 'API Maker'],
        technique: () => 'autocannon from a second server, one run for each number of connections',
        variables: ['Requests per second', 'p99 latency', 'Errors'],
        published: '2026-12-31',
    },
    rest_benchmark: {
        group: 'benchmarks', icon: 'fa-gauge-high', path: '/benchmarks#requests',
        text: 'API Maker from 1 to 8 vCPUs on MongoDB, PostgreSQL and MySQL : answers a second of each API, memory, and the price of the server.',
        name: 'REST API benchmark on seven cloud servers, PostgreSQL, MySQL and MongoDB',
        aliases: ['API Maker benchmark : requests a second on Linode servers'],
        description: (rows, json) => `Requests a second of the REST APIs of API Maker ${json.version} on ${json.servers.length} Linode servers, from ${json.servers[0].vcpus} vCPU at $${json.servers[0].priceUsdPerMonth} a month to 8 vCPUs. `
            + `${rows} rows, one for each server and database : reading a table or a row, with and without the cache, streams, custom code, a hook and inserts, and the p99 latency. The JSON file also has the memory of `
            + `each server at rest and under load. Measured on API Maker Enterprise, which runs on the same engine as the open source API Maker. ${OURS}`,
        keywords: ['REST API benchmark', 'requests per second', 'PostgreSQL', 'MySQL', 'MongoDB', 'Linode', 'autocannon', 'cloud server', 'API Maker'],
        technique: json => `${json.method.tool}, ${json.method.connections} connections, ${json.method.rounds} rounds of ${json.method.secondsPerRound} s, the ${json.method.kept}`,
        variables: ['Requests per second', 'p99 latency', 'Memory at rest', 'Memory under load'],
        published: '2026-10-12',
    },
    websocket_benchmark: {
        group: 'benchmarks', icon: 'fa-tower-broadcast', path: '/benchmarks#websockets',
        text: 'How many clients one server holds, the memory of each, notifications a second and how long they take. The JSON has the clusters too.',
        name: 'WebSocket benchmark on seven cloud servers, clients, memory and notifications',
        aliases: ['API Maker WebSocket benchmark : clients and notifications on Linode servers'],
        description: (rows, json) => `How many WebSocket clients a server holds. ${rows} Linode servers were filled with clients of API Maker ${json.version}, each with its own sign-in and subscription, until they were full. One row a `
            + 'server : clients connected, memory for each client, new clients a second, notifications a second, broadcasts, delivery latency, and the time until every client was back after a restart. The JSON file also has '
            + `clusters of servers which share one Redis. Measured on API Maker Enterprise, which runs on the same engine as the open source API Maker. ${OURS}`,
        keywords: ['WebSocket benchmark', 'concurrent connections', 'memory per connection', 'notifications', 'realtime', 'Redis', 'Linode', 'API Maker'],
        technique: json => `WebSocket clients opened from a second server, and autocannon for the calls which notify them, ${json.method.secondsPerRun} s a run`,
        variables: ['Clients connected', 'Memory per client', 'Notifications per second', 'Delivery latency', 'Connections per second'],
        published: '2026-10-14',
    },
    supabase_benchmark: {
        group: 'benchmarks', icon: 'fa-bolt', path: '/compare/supabase#benchmark',
        text: 'The same rows on two identical servers, over HTTPS : answers a second, p50, p99 and the first call after a restart.',
        name: 'Self-hosted Supabase and API Maker benchmark on identical servers',
        aliases: ['API Maker vs Supabase benchmark'],
        description: (rows, json) => `Self-hosted Supabase ${systems(json, 'Supabase')} and API Maker ${systems(json, 'API Maker')} on two identical cloud servers of ${machine(json)}, with the same rows in PostgreSQL and HTTPS on both. ${rows} `
            + 'rows, one for each call on each product : reads, reads with a row rule, inserts, updates and custom code, with the requests a second, the latency and the first call after a restart. The JSON file also has '
            + `the memory, the install and restart times, and the speed with 10 to 500 connections. ${OURS}`,
        keywords: ['Supabase benchmark', 'self-hosted Supabase', 'PostgREST', 'Edge Functions', 'PostgreSQL', 'REST API', 'requests per second', 'API Maker'],
        technique: autocannon,
        variables: [...SPEED, 'First call after a restart', 'Memory at rest', 'Install time', 'Restart time'],
        published: '2026-12-08',
    },
    hasura_benchmark: {
        group: 'benchmarks', icon: 'fa-bolt', path: '/compare/hasura#benchmark',
        text: 'The same server, PostgreSQL and MongoDB : answers a second, latency and the CPU each answer costs.',
        name: 'Hasura v2, Hasura v3 and API Maker benchmark on the same server',
        aliases: ['API Maker vs Hasura benchmark'],
        description: (rows, json) => `Hasura ${json.versions.hasuraV2}, the Hasura v3 engine ${json.versions.hasuraV3} and API Maker ${json.versions.apiMaker} on the same cloud server of ${machine(json)}, with the same rows in PostgreSQL and `
            + `MongoDB. ${rows} rows, one for each call on each product : requests a second, latency, and the CPU each answer costs. Hasura answered GraphQL, API Maker REST. The JSON file also has the memory of `
            + `every process, the install time, and the speed with 10 to 400 connections. ${OURS}`,
        keywords: ['Hasura benchmark', 'Hasura', 'GraphQL', 'REST API', 'PostgreSQL', 'MongoDB', 'requests per second', 'self-hosted', 'API Maker'],
        technique: autocannon,
        variables: [...SPEED, 'CPU per request', 'Memory at rest', 'Install time'],
        published: '2026-12-08',
    },
    directus_benchmark: {
        group: 'benchmarks', icon: 'fa-bolt', path: '/compare/directus#benchmark',
        text: 'PostgreSQL, MySQL and MongoDB : every round of every API, and the five sets of Directus settings tried first.',
        name: 'Directus and API Maker benchmark on identical servers',
        aliases: ['API Maker vs Directus benchmark'],
        description: (rows, json) => `Directus ${systems(json, 'Directus')} and API Maker ${systems(json, 'API Maker')} on identical cloud servers of ${machine(json)}, with the same rows in PostgreSQL and MySQL, and MongoDB on API Maker. ${rows} rows, `
            + 'one for each call on each product and database : requests a second, latency, and the CPU each answer costs. The JSON file also has every round, the memory, the install and restart times, and the sets of '
            + `Directus settings which were tried first. ${OURS}`,
        keywords: ['Directus benchmark', 'Directus', 'headless CMS', 'PostgreSQL', 'MySQL', 'MongoDB', 'REST API', 'requests per second', 'self-hosted', 'API Maker'],
        technique: autocannon,
        variables: [...SPEED, 'CPU per request', 'Memory at rest', 'Memory under load', 'Install time', 'Restart time'],
        published: '2026-12-08',
    },
    html_to_pdf_benchmark: {
        group: 'benchmarks', icon: 'fa-file-lines', path: '/blog/html-to-pdf-nodejs-without-puppeteer#tools',
        text: 'The same invoice by nine PDF tools on one small core : PDFs a second, memory, the first PDF, the size of the file and of the tool.',
        name: 'HTML to PDF benchmark : bloodpdf, Puppeteer, PDFKit, pdfmake, react-pdf, jsPDF, pdf-lib, WeasyPrint and wkhtmltopdf',
        aliases: ['HTML to PDF benchmark', 'Node.js PDF library benchmark'],
        description: (rows, json) => `Nine tools which make PDF files made the same invoice, each alone in the same box : one processor core at ${json.machine.shareOfTheCore * 100} % and ${json.machine.memoryGb} GB of memory, close to a cloud server of $5 a month. `
            + `${rows} rows, two for each tool : an invoice of 8 lines and one of 500 lines. Each row has the PDFs a second, the time of one PDF, the most memory used, the time from the start to the first PDF, and the size of the file and of the tool. `
            + 'The JSON file also has each round, the processor time of one PDF, and the load test of an invoice API made with API Maker and bloodpdf. Published by API Maker, which makes none of the nine tools.',
        keywords: ['HTML to PDF', 'PDF generation', 'Node.js', 'benchmark', 'bloodpdf', 'Puppeteer', 'PDFKit', 'pdfmake', 'react-pdf', 'jsPDF', 'pdf-lib', 'WeasyPrint', 'wkhtmltopdf', 'invoice'],
        technique: json => `${json.settings.rounds} rounds of ${json.settings.secondsPerRound} s after ${json.settings.warmupSeconds} s of warm-up, ${json.settings.kept}, each tool alone in a Docker container with a limit on its processor and memory`,
        variables: ['PDFs per second', 'Time per PDF', 'Peak memory', 'Time to the first PDF', 'File size', 'Disk space'],
        published: '2027-01-02',
    },
    midday_benchmark: {
        group: 'apps', icon: 'fa-file-invoice-dollar', path: '/supabase-compatible-projects/midday#speed',
        text: 'The calls of an open source finance app, on API Maker and on Supabase.',
        ...appSpeed('Midday', 'an open source finance app built on Supabase', 'requests a second, p50 and p99 latency, and CPU',
        'Midday on API Maker and on Supabase : benchmark', '2026-12-17', [...SPEED, 'Realtime delivery'], ['finance app', 'invoicing']),
    },
    midday_tests: {
        group: 'apps', icon: 'fa-vial', path: '/supabase-compatible-projects/midday#tests',
        text: 'Its own tests, passed on both, by suite. The JSON has each package.',
        ...appTests('Midday', 'an open source finance app built on Supabase', 'its own tests, the end-to-end tests of its API and its files, and recorded answers of Supabase',
        'Midday on API Maker and on Supabase : tests passed', '2026-12-17', ['end-to-end tests']),
    },
    atomic_crm_benchmark: {
        group: 'apps', icon: 'fa-address-book', path: '/supabase-compatible-projects/atomic-crm#speed',
        text: 'Whole screens a second and single calls of an open source CRM, on both.',
        ...appSpeed('Atomic CRM', 'an open source CRM built on Supabase', 'whole screens a second, requests a second, p50 and p99 latency, and CPU',
        'Atomic CRM on API Maker and on Supabase : benchmark', '2026-12-22', ['Screens per second', ...SPEED], ['open source CRM', 'react-admin']),
    },
    atomic_crm_tests: {
        group: 'apps', icon: 'fa-vial', path: '/supabase-compatible-projects/atomic-crm#tests',
        text: 'Browser tests and recorded answers of Supabase, passed on both.',
        ...appTests('Atomic CRM', 'an open source CRM built on Supabase', 'its own browser tests, and recorded answers of Supabase to the calls it makes',
        'Atomic CRM on API Maker and on Supabase : tests passed', '2026-12-22', ['Playwright']),
    },
    grida_benchmark: {
        group: 'apps', icon: 'fa-pen-ruler', path: '/supabase-compatible-projects/grida#speed',
        text: 'Screens and calls of an open source design tool. The JSON has its live cursors.',
        ...appSpeed('Grida', 'an open source design tool built on Supabase', 'whole screens a second, requests a second, p50 and p99 latency, and CPU',
        'Grida on API Maker and on Supabase : benchmark', '2026-12-27', ['Screens per second', ...SPEED, 'Latency of live cursors'], ['design tool', 'pgvector']),
    },
    grida_tests: {
        group: 'apps', icon: 'fa-vial', path: '/supabase-compatible-projects/grida#tests',
        text: 'Database tests, browser tests and recorded answers, passed on both.',
        ...appTests('Grida', 'an open source design tool built on Supabase', 'its own database tests and browser tests, recorded answers of Supabase, its pages, and a working day in the browser',
        'Grida on API Maker and on Supabase : tests passed', '2026-12-27', ['pgTAP', 'Playwright']),
    },
    zola_benchmark: {
        group: 'apps', icon: 'fa-comments', path: '/supabase-compatible-projects/zola#speed',
        text: 'Screens and calls of an open source AI chat, alone and with the app on the same machine.',
        ...appSpeed('Zola', 'an open source AI chat built on Supabase', 'whole screens a second, requests a second, p50 and p99 latency, CPU and memory, for the backend alone and with the app on the same machine',
        'Zola on API Maker and on Supabase : benchmark', '2026-12-27', ['Screens per second', ...SPEED, 'Latency of live updates'], ['AI chat', 'Next.js']),
    },
    zola_tests: {
        group: 'apps', icon: 'fa-vial', path: '/supabase-compatible-projects/zola#tests',
        text: 'Its functions, its pages and a day of use in the browser, passed on both.',
        ...appTests('Zola', 'an open source AI chat built on Supabase', 'the functions of the app against recorded answers of Supabase, its pages in a browser, and a day of use',
        'Zola on API Maker and on Supabase : tests passed', '2026-12-27', ['Playwright', 'Next.js']),
    },
};

// The datasets of the docs (docs/data/index.json of api-maker-docs) : their cards on /datasets. The docs name and describe them
export const DOCS_META: Record<string, DatasetCardMeta> = {
    supabase_api_surface: {
        group: 'supabase', icon: 'fa-list-check',
        text: 'Each setting with its default, each endpoint, REST operator, supabase-js method and CLI command, read out of the sources of Supabase. Each row says what API Maker does with it.',
    },
    supabase_error_codes: {
        group: 'supabase', icon: 'fa-triangle-exclamation',
        text: 'PGRST codes, PostgreSQL codes, and the errors of Auth, Storage and Edge Functions : the status, the message, and what to do about it.',
    },
    supabase_compatibility: {
        group: 'supabase', icon: 'fa-plug-circle-check',
        text: 'Part by part : what works, what is different on purpose, what is not there, and what to use in its place.',
    },
    database_type_conversions: {
        group: 'reference', icon: 'fa-right-left',
        text: 'What each column type becomes on five other databases. The edge values of every type were moved and read back : which ones changed, and which were refused.',
    },
    database_error_codes: {
        group: 'reference', icon: 'fa-triangle-exclamation',
        text: 'The same mistake on six databases, made on purpose : its code and message on each, whether trying again helps, and the HTTP status to answer.',
    },
    database_connection_strings: {
        group: 'reference', icon: 'fa-plug',
        text: 'For Node.js, Python, Go, Java, .NET, PHP, Ruby, Rust and the command line, each one opened on a real server : how to write the password, and whether it encrypts.',
    },
    postgresql_error_codes: {
        group: 'reference', icon: 'fa-circle-exclamation',
        text: 'Every SQLSTATE of PostgreSQL 18, what to do about it, and the HTTP status Supabase and PostgREST answer.',
    },
    database_column_types: {
        group: 'reference', icon: 'fa-table',
        text: 'All types of MySQL, MariaDB, PostgreSQL, SQL Server, Oracle and MongoDB : what each one holds, its other names, and its equivalent on the others.',
    },
    mongodb_operators_to_sql: {
        group: 'reference', icon: 'fa-right-left',
        text: 'Each operator of a filter, an example, the rows it returns and the SQL which says the same. It names the ones no SQL table can answer.',
    },
    database_types_as_json: {
        group: 'reference', icon: 'fa-database',
        text: 'Vectors, bytes, shapes, intervals, arrays and big numbers of six databases, and the JSON value each one becomes in a REST API.',
    },
    api_security_checks: {
        group: 'reference', icon: 'fa-shield-halved',
        text: 'A checklist for any backend : open rows, public APIs, broad rights, secrets in code, SQL injection, SSRF, with the severity of each.',
    },
    api_maker_error_messages: {
        group: 'reference', icon: 'fa-circle-exclamation',
        text: 'Each AM_ code, its message and when it is answered. For error handling, translations and AI assistants.',
    },
};

// What each column of the CSV files holds. A dataset which means something else by a name says so in its own `columns` (datasets.ts).
export const COLUMNS: Record<string, string> = {
    answerBytes: 'The size of an answer, in bytes', apiMakerKbPerClient: 'Memory of one more client in the API Maker process, in KB', apiMakerMemoryFullMb: 'Memory of API Maker with every client connected, in MB',
    apiMakerMemoryNoClientMb: 'Memory of API Maker with no client, in MB', broadcastNotificationsPerSecond: 'Notifications a second of broadcasts to 1,000 clients', broadcastP50Ms: 'Half of a broadcast to 1,000 clients arrived within, in ms',
    call: 'The name of the call', caller: 'public, or signed in', checked: 'The day the facts were read', checkedDatabasePerSecond: 'New clients a second, checked by code which reads the database',
    checkedPerSecond: 'New clients a second, checked by code inside the server', checkedSandboxPerSecond: 'New clients a second, checked by code in the sandbox', clientsConnected: 'WebSocket clients connected at the same time',
    comparison: 'The page which compares it with Supabase and API Maker', connectionErrors: 'Connections which failed', connections: 'Connections at once', connectPerSecond: 'New clients a second, which connect and leave',
    cpu: 'The processor of the server', cpuBusyPercent: 'How busy the CPU of the machine was, in percent', cpuMsPerRequest: 'CPU of the whole server for one request, in ms', customApi: 'Requests a second of a custom API which reads the table, public',
    customApiBothTokens: 'The same custom API, signed in', customApiSandbox: 'The same custom API, run in the sandbox', database: 'The database, empty when the call reads none', date: 'The day of the run',
    deliveryP50Ms: 'Half of the notifications for one person arrived within, in ms', deliveryP99Ms: '99 % of them arrived within, in ms', description: 'What the call does', endedBy: 'What was used up first', errors: 'Failed answers',
    failed: 'Tests which failed', failedRequests: 'Requests which failed', failures: 'Everything which failed in the run', firstCallAfterRestartMs: 'The first call after a restart, in ms', getAll: 'Requests a second, reading a table of ten rows, public',
    getAllBothTokens: 'The same, signed in', getAllBothTokensFullPerSecond: 'Reads of a table a second with every WebSocket client connected', getAllBothTokensPerSecond: 'Reads of a table a second with no WebSocket client',
    getAllByStream: 'Requests a second, reading the table as a stream, public', getAllByStreamBothTokens: 'The same, signed in', getAllCached: 'Requests a second, reading the table from the cache', getAllP99Ms: '99 % of the public reads of the table came within, in ms',
    getAllWithPreHook: 'Requests a second, reading the table through a hook, signed in', getById: 'Requests a second, reading one row by its id, public', getByIdBothTokens: 'The same, signed in', getByIdCached: 'Requests a second, reading one row from the cache',
    hosting: 'Where it runs', insert: 'Inserts a second', insertNotificationsPerSecond: 'Notifications a second of inserted rows, told to 100 clients', kernelKbPerClient: 'Memory of one more client in the Linux kernel, in KB', kind: 'shared or dedicated CPU',
    license: 'The license of the product', memoryPerClientKb: 'Memory of one more client on the whole server, in KB', memoryUsedMb: 'Memory used on the machine, in MB', name: 'The product', notificationsPerSecond: 'Notifications a second, each for one person',
    notificationsReceived: 'Every notification the clients received', notSuccess: 'Answers with another status than 2xx', p50Ms: 'Half of the answers came within, in ms', p99Ms: '99 % of the answers came within, in ms', part: 'What ran on the machine',
    passed: 'Tests which passed', protocol: 'HTTP or HTTPS', plan: 'The plan of the server at Linode', priceUsdPerMonth: 'Its price in US dollars a month', ramGB: 'Its memory, in GB', redisKbPerClient: 'Memory of one more client in Redis, in KB', report: 'The page with the whole run',
    diskMb: 'Space of the tool on disk, in MB', document: 'What was made', fileKb: 'The size of the PDF, in KB', firstPdfMs: 'From the start of the program to the first PDF, in ms ; empty when not measured', input: 'What you give the tool', msPerPdf: 'The time of one PDF, in ms',
    pages: 'Pages of the PDF', pdfsPerSecond: 'PDFs made in a second', peakMemoryMb: 'The most memory the box used, in MB', runsOn: 'What the tool is made of', tool: 'The PDF tool', toolVersion: 'The version of the PDF tool',
    requests: 'Requests in all rounds', requestsPerScreen: 'Requests one screen makes, empty for a single call', requestsPerSecond: 'Requests answered in a second', restartClients: 'Clients connected when API Maker was restarted',
    restartSeconds: 'Every client was back after, in seconds', runsSupabaseJsUnchanged: 'Whether supabase-js code runs without a change', screensPerSecond: 'Whole screens answered in a second, empty for a single call', selfHosted: 'Whether you can host it yourself',
    server: 'The server, as the docs name it', serverBusyPercent: 'How busy the CPU of the server was, in percent', serverMemoryUsedFullMb: 'Memory used on the whole server with every client connected, in MB', skipped: 'Tests which were skipped',
    slug: 'The server, as the docs name it', sources: 'The pages the facts were read on', subscribePerSecond: 'New clients a second, which connect, subscribe and leave', suite: 'The tests', supabaseCode: 'What happens to supabase-js code, in words',
    system: 'The product', vcpus: 'vCPUs of the server', version: 'The version of the product', website: 'Its website',
};
