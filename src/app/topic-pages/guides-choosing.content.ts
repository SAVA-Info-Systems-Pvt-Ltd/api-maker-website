import type { TopicDuel, TopicLink, TopicPage, TopicRow } from './topic-page.types';
import { BENCH_RUN, BENCH_SERVERS } from '../shared/benchmark-data';
import type { BenchDatabase, BenchServer } from '../shared/benchmark-data';
import { ENTERPRISE, OPEN_SOURCE, listWords } from '../shared/editions';
import { screen } from '../shared/walk/screens';
import { INSTANT_FILM, WALKS, installerSteps, instanceStep, lockSteps, schemaSteps, startStep } from './rest-api.walk';
import { V_GENERATED_APIS_TOUR } from '../videos/data/videos/generated-apis-tour';
import { V_HOW_API_MAKER_WORKS } from '../videos/data/videos/how-api-maker-works';
import { V_ROLES_AND_ROW_OWNERSHIP } from '../videos/data/videos/roles-and-row-ownership';

/*
 * The guides which help to choose (/guides) : the tools which make an API from a database, an API or a direct connection, what to
 * lock before an API is public, and the size of a server. Each one answers a question people type in Google word for word.
 *
 * - A fact about another product, or about a database, comes from its own pages, listed in `sources`. Read them again before
 *   changing one, and change the day in CHECKED.
 * - A number about API Maker comes from the benchmarks (shared/benchmark-data.ts), never typed here. The one exception is the run of
 *   1,000 callers (CALLERS), measured for this page on 28 December 2026 : api_maker_internal_work/seo_tools/screens has its two scripts.
 * - The screens and the answers come from API Maker 4.8.1, as in rest-api.walk.ts.
 */

const CHECKED = '28 December 2026';
const DOCS = 'https://docs.apimaker.dev/v4/docs';
const PARENT = { name: 'Guides', path: '/guides' };
const CHIP = { icon: 'fa-compass', label: 'Guide' };

export const TOOLS_GUIDE: TopicLink = {
    label: 'The best tools to generate a REST API from a database',
    path: '/guides/best-tools-to-generate-rest-apis-from-a-database',
    text: 'Seven tools side by side : databases, APIs, license',
    icon: 'fa-screwdriver-wrench',
};
export const API_OR_CONNECTION_GUIDE: TopicLink = {
    label: 'REST API or a direct database connection',
    path: '/guides/rest-api-vs-database-connection',
    text: 'MariaDB, MySQL or PostgreSQL : when to put an API in front',
    icon: 'fa-code-compare',
};
export const SECURE_GUIDE: TopicLink = {
    label: 'How to secure a PostgreSQL API',
    path: '/guides/how-to-secure-a-postgresql-api',
    text: 'Nine things to lock before the API is public',
    icon: 'fa-lock',
};
export const SERVER_SIZE_GUIDE: TopicLink = {
    label: 'What size server for a database and an API',
    path: '/guides/server-size-for-a-database-and-api',
    text: 'Measured on seven servers, from $5 a month',
    icon: 'fa-server',
};

const GENERATED_APIS: TopicLink = {
    label: 'Generated REST APIs',
    path: '/auto-generated-apis-from-database',
    text: 'Every operation, with a request for each one',
    icon: 'fa-plug',
};
const ACCESS: TopicLink = {
    label: 'Access management',
    path: '/access-management',
    text: 'Tokens, API users and groups, down to the field',
    icon: 'fa-shield-halved',
};
const AUTO: TopicLink = {
    label: 'How to auto-generate a REST API',
    path: '/guides/how-to-auto-generate-a-rest-api',
    text: 'What an API generator makes, and what you still write',
    icon: 'fa-wand-magic-sparkles',
};

// ── The size of a server : every number is a run of the benchmarks ─────────────────────────────────────────────

const n = (value: number) => value.toLocaleString('en-US');

function server(kind: BenchServer['kind'], vcpus: number): BenchServer {
    const found = BENCH_SERVERS.find(s => s.kind === kind && s.vcpus === vcpus);
    if (!found) throw new Error(`guides-choosing.content.ts : no ${kind} server of ${vcpus} vCPU in the benchmarks`);
    return found;
}

function database(s: BenchServer, key: string): BenchDatabase {
    const found = s.databases.find(db => db.key === key);
    if (!found) throw new Error(`guides-choosing.content.ts : no ${key} on ${s.slug}`);
    return found;
}

// The lowest and the highest of the databases of a server
function range(s: BenchServer, of: (db: BenchDatabase) => number): string {
    const values = s.databases.map(of);
    return `${n(Math.min(...values))} to ${n(Math.max(...values))}`;
}

const SMALLEST = server('shared', 1);
const START = server('shared', 2);

const serverRow = (s: BenchServer): TopicRow => {
    const db = database(s, 'postgres');
    return {
        label: `${s.vcpus} vCPU, ${s.ramGB} GB, ${s.kind}`,
        values: [`$${s.price}`, n(db.getAllTokens), n(db.getAllCached), n(db.insert)],
    };
};

const MEMORY_AT_REST = BENCH_SERVERS.map(s => s.apiMakerMB);
const MEMORY_PEAK = Math.max(...BENCH_SERVERS.map(s => s.apiMakerPeakMB));

// A day of requests as requests a second at its busiest : ten times the average of the day
const PEAK_FACTOR = 10;
const MILLION_A_DAY = 1_000_000 / 86_400;

// ── 1,000 callers at once : a connection each, or the REST API of the same table (28 December 2026) ──────────────

const callers = (label: string, direct: number): TopicDuel => ({
    icon: 'fa-users',
    label,
    unit: 'callers of 1,000 which got their rows',
    better: 'more',
    us: { value: 1000, text: 'all 1,000' },
    them: { value: direct, text: `${direct}, the others were refused` },
    lead: 'Nobody refused',
});
const CALLERS: TopicDuel[] = [
    callers('MariaDB', 150),
    callers('PostgreSQL', 96),
    {
        icon: 'fa-plug',
        label: 'Connections in use',
        unit: 'on MariaDB, at the most',
        better: 'less',
        us: { value: 50, text: '50, for all callers' },
        them: { value: 150, text: '150, one for each' },
        lead: '3.0× fewer',
    },
];

// The steps of /rest-api/postgresql which the security guide shows too
const [, GROUP_STEP, ROWS_STEP] = lockSteps(WALKS.postgres);
const CHECK_STEP = schemaSteps(WALKS.postgres)[2];

// ── The pages ──────────────────────────────────────────────────────────────────────────────────────────────────

export const CHOOSING_PAGES: Record<string, TopicPage> = {
    'best-tools-to-generate-rest-apis-from-a-database': {
        path: TOOLS_GUIDE.path,
        name: 'Tools that generate REST APIs',
        parent: PARENT,
        metaTitle: 'Best Tools to Auto-Generate REST APIs from a Database',
        metaDescription: 'Seven tools that generate REST APIs from a database, compared, and which PostgreSQL platforms add realtime, backups and point-in-time recovery.',
        chip: CHIP,
        title: 'The best tools to auto-generate REST APIs from a database',
        answer: `Choose by your database, and by how much backend you still need around the API. API Maker is open source : it serves REST for ${listWords(OPEN_SOURCE.databases)}, `
            + 'and runs your own code beside it. PostgREST is the smallest choice for one PostgreSQL database, and Supabase builds a platform on it. '
            + 'Hasura answers GraphQL first. Directus and NocoDB add a screen to edit the data. DreamFactory reaches the most data sources, mostly with paid plans.',
        checked: `Facts about the other products come from their own pages, read on ${CHECKED}. Products change : check their pages before you decide.`,
        actions: [
            { label: 'Download Launchpad', icon: 'fa-download', path: '/download' },
            { label: 'Your first API', icon: 'fa-book', url: `${DOCS}/getting-started/first-api.html` },
            { label: 'All comparisons', icon: 'fa-scale-balanced', path: '/compare' },
        ],
        sections: [
            {
                kind: 'table',
                id: 'side-by-side',
                nav: { label: 'Seven tools', icon: 'fa-table-columns' },
                title: 'Seven tools',
                accent: 'side by side',
                rowTitle: 'Tool',
                columns: ['Databases', 'What it makes', 'License'],
                rows: [
                    {
                        label: 'API Maker',
                        values: [
                            `${listWords(OPEN_SOURCE.databases)}, several at once. ${ENTERPRISE.name} adds ${listWords(ENTERPRISE.databases)}`,
                            '14 REST endpoints for an SQL table, 17 for a MongoDB collection, and your own APIs in TypeScript or JavaScript',
                            `Open source (${OPEN_SOURCE.license})`,
                        ],
                        logos: [['postgresql', 'mysql', 'mariadb', 'mongodb'], [], []],
                    },
                    { label: 'PostgREST', values: ['PostgreSQL', 'A REST API. Your logic lives in the database, as its functions', 'Open source (MIT)'], logos: [['postgresql'], [], []] },
                    { label: 'Supabase', values: ['PostgreSQL', 'A REST API made by PostgREST, with sign-in, storage and realtime', 'Open source (Apache-2.0), or hosted'], logos: [['postgresql'], [], []] },
                    { label: 'Hasura v2', values: ['PostgreSQL, SQL Server and more', 'GraphQL. A saved query can also be a REST endpoint', 'Open source (Apache-2.0) and paid editions'], logos: [['postgresql', 'sqlserver'], [], []] },
                    { label: 'Directus', values: ['One SQL database a project', 'REST and GraphQL, with a data studio', 'Its own license (MSCL), with a free tier'], logos: [['postgresql', 'mysql', 'mariadb'], [], []] },
                    { label: 'NocoDB', values: ['PostgreSQL, MySQL, SQL Server or Oracle', 'A spreadsheet view of the tables, with REST APIs and Swagger', 'Sustainable Use License'], logos: [['postgresql', 'mysql', 'sqlserver', 'oracle'], [], []] },
                    { label: 'DreamFactory', values: ['SQL and NoSQL databases, by connectors', 'REST APIs with OpenAPI documentation, stored procedures too', 'Free with the PostgreSQL connector. Paid from $1,500 a month'], logos: [['postgresql', 'mysql', 'sqlserver', 'mongodb'], [], []] },
                ],
            },
            {
                kind: 'cards',
                id: 'which-one',
                nav: { label: 'Which one fits you', icon: 'fa-compass' },
                title: 'Which one',
                accent: 'fits you',
                cards: [
                    { icon: 'fa-layer-group', title: 'Several databases, one API', text: 'API Maker : the same filters and the same tokens for SQL and MongoDB tables.', path: '/rest-api' },
                    { icon: 'fa-code', title: 'An API and business logic', text: 'API Maker : hooks before and after each call, custom APIs and schedulers.', path: '/custom-api' },
                    { icon: 'fa-feather', title: 'One PostgreSQL, nothing else', text: 'PostgREST is a small server for that one job. See it beside API Maker.', path: '/compare/postgrest' },
                    { icon: 'fa-plug', title: 'An app written with supabase-js', text: 'Supabase, or API Maker on your own server : the app keeps its code.', path: '/supabase-alternative' },
                    { icon: 'fa-diagram-project', title: 'GraphQL first', text: 'Hasura. See what its editions include, and a benchmark.', path: '/compare/hasura' },
                    { icon: 'fa-pen-to-square', title: 'A screen for editors', text: 'Directus. See it beside API Maker, benchmark included.', path: '/compare/directus' },
                ],
            },
            {
                kind: 'table',
                id: 'postgresql',
                nav: { label: 'PostgreSQL platforms', icon: 'fa-database' },
                title: 'PostgreSQL with REST, realtime',
                accent: 'and backups',
                intro: 'Four ways to a PostgreSQL whose tables answer by themselves, tell your app what changed, and can go back to yesterday.',
                rowTitle: 'What you get',
                columns: ['API Maker', 'Supabase', 'Neon', 'Nhost'],
                rows: [
                    { label: 'APIs of the tables', values: ['REST : 14 calls for each table', 'REST, by PostgREST', 'REST : its Data API is compatible with PostgREST', 'GraphQL, by Hasura'] },
                    { label: 'Realtime', values: ['WebSocket messages for tables, APIs and your own events', 'Database changes, broadcast and presence', 'In beta : live SQL queries, on PostgreSQL 18 and 19', 'GraphQL subscriptions'] },
                    { label: 'Backups', values: ['Those of the PostgreSQL you use : your provider makes them, or you do', 'Daily from the Pro plan, kept 7 days', 'Its history of changes, and snapshots', 'Daily from the Pro plan, kept 7 days'] },
                    { label: 'Back to a point in time', values: ['As the PostgreSQL you use does it', 'A paid add-on of the hosted plans', '6 hours on the free plan, up to 7 or 30 days on paid ones', 'A paid add-on'] },
                    { label: 'Where it runs', values: ['On your server, in front of any PostgreSQL : yours, or one you rent', 'Hosted, or on your server with Docker. Backups are then yours to make', 'Hosted', 'Hosted, or on your server with Docker'] },
                    { label: 'The day you leave', values: ['Stop it : it added nothing to your tables', 'pg_dump takes the data out', 'pg_dump takes the data out', 'pg_dump takes the data out'] },
                ],
                note: 'A PostgreSQL you rent has point-in-time recovery too : Amazon RDS, Google Cloud SQL and Azure Database all restore to a moment you choose. On your own server, it is WAL archiving.',
            },
            {
                kind: 'walk',
                id: 'try',
                nav: { label: 'Try one now', icon: 'fa-play' },
                title: 'Try the first one',
                accent: 'on your computer',
                intro: 'A tool is judged best with a database behind it. This one brings its own to play with.',
                film: INSTANT_FILM,
                steps: [startStep(), ...installerSteps()],
                more: { label: 'Now with your own database', path: '/rest-api' },
            },
            {
                kind: 'list',
                title: 'Seven questions',
                accent: 'to ask any of them',
                intro: 'Try them on a copy of your own database : an afternoon answers more than any table.',
                items: [
                    'Does it work on the tables I have, without moving or renaming them?',
                    'Is a table closed until I open it? A generator which opens every table to everyone is a data leak.',
                    'Can one person see only their own rows, and only the fields they need?',
                    'Can one call bring related rows, or will my app send ten requests?',
                    'Where does my own logic go, and in which language?',
                    'What happens at the next release of my database, or of the tool?',
                    'What does the license allow, and what does the price grow with : users, tables, requests?',
                ],
            },
            {
                kind: 'code',
                title: 'What a generated API',
                accent: 'looks like',
                intro: 'The same question to API Maker and to PostgREST : products over 100, the cheapest first.',
                snippets: [
                    {
                        title: 'API Maker',
                        file: 'api-maker.http',
                        code: [
                            'GET /api/gen/admin/postgres/inventory/public.products?find={"price":{"$gt":100}}&sort=price&limit=10',
                            'x-am-authorization: <token>',
                        ].join('\n'),
                    },
                    {
                        title: 'PostgREST',
                        file: 'postgrest.http',
                        code: ['GET /products?price=gt.100&order=price.asc&limit=10', 'Authorization: Bearer <JWT>'].join('\n'),
                        note: 'API Maker answers this grammar too, at /rest/v1, for a project which comes from Supabase.',
                    },
                ],
            },
        ],
        video: V_GENERATED_APIS_TOUR,
        faqs: [
            {
                q: 'Which platforms auto-generate REST and realtime APIs from PostgreSQL, with backups and point-in-time recovery?',
                a: 'Supabase and Neon host all of it : REST, realtime, and a restore to a moment you choose, most of it on paid plans. Nhost does the same with GraphQL. API Maker gives any PostgreSQL its REST and realtime APIs, and the backups stay those of that PostgreSQL, for example the point-in-time recovery of Amazon RDS or Google Cloud SQL.',
            },
            {
                q: 'Which platforms give a portable PostgreSQL with instant REST APIs?',
                a: 'Portable means two things : the database can move, and the API can follow it. PostgREST and API Maker are servers of their own, which run in front of any PostgreSQL, so both can. Supabase can too, when you run it on your own server.',
            },
            {
                q: 'What is the easiest way to get an API from a database?',
                a: 'An API generator : you give it the connection string and it serves REST endpoints for your tables. With API Maker Launchpad, a desktop app, you install the engine, add the connection string, press Test Instance and call a table.',
            },
            {
                q: 'Which tools generate a REST API from MongoDB?',
                a: 'API Maker gives each collection 17 REST endpoints, aggregation included. DreamFactory has a MongoDB connector in its paid plans. PostgREST and Supabase work with PostgreSQL, and Directus with SQL databases.',
            },
            {
                q: 'Which open source tools generate REST APIs?',
                a: `API Maker (${OPEN_SOURCE.license}), PostgREST (MIT), Supabase (Apache-2.0) and the v2 engine of Hasura (Apache-2.0). Directus and NocoDB publish their source under licenses of their own, with limits on use.`,
            },
            {
                q: 'Is a generated API enough for production?',
                a: 'For reading and writing tables, yes, once it has tokens, rules for rows and fields, validation and logs. Rules which touch several tables, or call another service, still need code of yours.',
            },
        ],
        sources: [
            { label: 'PostgREST on GitHub', url: 'https://github.com/PostgREST/postgrest' },
            { label: 'The REST API of Supabase', url: 'https://supabase.com/docs/guides/api' },
            { label: 'Backups of Supabase', url: 'https://supabase.com/docs/guides/platform/backups' },
            { label: 'Supabase on your own server', url: 'https://supabase.com/docs/guides/self-hosting' },
            { label: 'Data API of Neon', url: 'https://neon.com/docs/data-api/overview' },
            { label: 'Realtime of Neon', url: 'https://neon.com/docs/realtime/overview' },
            { label: 'Plans of Neon', url: 'https://neon.com/docs/introduction/plans' },
            { label: 'GraphQL of Nhost', url: 'https://docs.nhost.io/products/graphql' },
            { label: 'Backups of Nhost', url: 'https://docs.nhost.io/products/database/backups' },
            { label: 'Hasura on GitHub', url: 'https://github.com/hasura/graphql-engine' },
            { label: 'RESTified endpoints of Hasura v2', url: 'https://hasura.io/docs/2.0/restified/overview/' },
            { label: 'Directus license', url: 'https://github.com/directus/directus/blob/main/license' },
            { label: 'NocoDB on GitHub', url: 'https://github.com/nocodb/nocodb' },
            { label: 'DreamFactory on GitHub', url: 'https://github.com/dreamfactorysoftware/dreamfactory' },
            { label: 'DreamFactory pricing', url: 'https://www.dreamfactory.com/pricing' },
        ],
        related: [AUTO, API_OR_CONNECTION_GUIDE, { label: 'Compare', path: '/compare', text: 'API Maker beside each of them, in detail', icon: 'fa-scale-balanced' }, GENERATED_APIS],
    },

    'rest-api-vs-database-connection': {
        path: API_OR_CONNECTION_GUIDE.path,
        name: 'REST API or direct connection',
        parent: PARENT,
        metaTitle: 'REST API vs MariaDB, MySQL or PostgreSQL Connection',
        metaDescription: 'REST API vs a direct connection to MariaDB, MySQL or PostgreSQL : who may connect, 1,000 callers at once measured, and how to move an app step by step.',
        chip: CHIP,
        title: 'REST API vs a direct database connection',
        answer: 'They do two different jobs. MariaDB, MySQL and PostgreSQL store the data. A REST API is a door in front of them. Connect directly '
            + 'from code you trust which runs next to the database. Use a REST API as soon as the caller is a browser, a phone, another team or '
            + 'another company : it checks who calls, keeps the database password on your server, and shares a few connections between many callers.',
        checked: `The limits of MariaDB and PostgreSQL come from their own manuals, read on ${CHECKED}.`,
        actions: [
            { label: 'REST API for your database', icon: 'fa-database', path: '/rest-api' },
            { label: 'Connection strings', icon: 'fa-book', url: `${DOCS}/Database-connection-string/mariadb-connection-strings.html` },
        ],
        sections: [
            {
                kind: 'table',
                id: 'side-by-side',
                nav: { label: 'Side by side', icon: 'fa-table-columns' },
                title: 'Direct connection',
                accent: 'or REST API',
                rowTitle: 'Question',
                columns: ['Direct connection', 'REST API'],
                rows: [
                    { label: 'Who can use it', values: ['A program with a database driver', 'Anything which speaks HTTP : browsers, phones, scripts, other companies'] },
                    { label: 'The database password', values: ['In every program which connects', 'On the API server only. Callers hold a token, which ends'] },
                    { label: 'Who may see what', values: ['The users and grants of the database', 'Rules for each API, table, field and row'] },
                    { label: 'Many callers', values: ['One connection for each', 'A small pool, shared by all of them'] },
                    { label: 'Speed of one query', values: ['The shortest way', 'One HTTP call more. A cached answer does not reach the database at all'] },
                    { label: 'A column changes', values: ['Every program which reads it changes the same day', 'The API can keep its old answer'] },
                    { label: 'Checks, logs, limits', values: ['Each program brings its own', 'In one place'] },
                    { label: 'Best for', values: ['Your own backend, reports, migrations, backups', 'Apps, partners, automation tools, AI agents'] },
                ],
            },
            {
                kind: 'duels',
                id: 'measured',
                nav: { label: '1,000 callers, measured', icon: 'fa-gauge-high' },
                title: '1,000 callers',
                accent: 'at once',
                intro: 'The same thousand callers, first with a connection each, then with 10 calls each to the REST API of the same table. Both databases have the settings they start with.',
                vs: 'Direct connection',
                duels: CALLERS,
                note: 'One machine, December 2026 : API Maker 4.8.1 with Max Pool Connections at 50, MariaDB 11.4 (max_connections 151), PostgreSQL 17 (100). All 10,000 calls were answered : '
                    + 'in about a second on MariaDB, in half a second on PostgreSQL. A new instance allows 10,000 connections, more than either database takes. Set it under the limit of yours, as step 1 below says.',
            },
            {
                kind: 'choose',
                id: 'choose',
                nav: { label: 'Which one', icon: 'fa-compass' },
                title: 'Which one',
                accent: 'to use',
                sides: [
                    {
                        name: 'A direct connection',
                        icon: 'fa-plug',
                        items: [
                            'The code runs on your server, next to the database',
                            'It is a report, a migration or a backup',
                            'It needs one long transaction over many statements',
                            'You control every program which connects',
                        ],
                    },
                    {
                        name: 'A REST API',
                        icon: 'fa-globe',
                        items: [
                            'The caller is a web page or a mobile app',
                            'Other teams or companies read your data',
                            'Each person may see only their own rows',
                            'Serverless functions open many short connections',
                        ],
                    },
                ],
            },
            {
                kind: 'walk',
                id: 'steps',
                nav: { label: 'From one to the other', icon: 'fa-list-ol' },
                title: 'From a connection to an API,',
                accent: 'one query at a time',
                intro: 'You do not have to choose on one day. The API and the old connections work side by side on the same tables, until nothing connects directly any more.',
                steps: [
                    { ...instanceStep(WALKS.mariadb), title: 'Put API Maker beside the database', text: 'It connects as one more program. Your tables stay as they are, and nothing which connects today notices.' },
                    {
                        title: 'Replace one query',
                        text: 'Start with one that a web page or a phone needs. The SQL becomes a URL : WHERE is find, ORDER BY is sort. Both of these gave us the same two rows.',
                        code: [
                            {
                                title: 'Before : SQL, and the password in the app',
                                file: 'products.js',
                                code: [
                                    "import mysql from 'mysql2/promise';",
                                    '',
                                    "const db = mysql.createPool('mysql://app:app-password@10.0.0.5:3306/inventory');",
                                    'const [rows] = await db.query(',
                                    "    'SELECT name, price FROM products WHERE stock > ? ORDER BY price LIMIT ?', [0, 2]);",
                                ].join('\n'),
                            },
                            {
                                title: 'After : one HTTP request, and a token',
                                file: 'products.js',
                                code: [
                                    'const query = new URLSearchParams({',
                                    '    find: JSON.stringify({ stock: { $gt: 0 } }),',
                                    "    select: 'name,price',",
                                    "    sort: 'price',",
                                    "    limit: '2',",
                                    '});',
                                    'const res = await fetch(`${AM}/api/gen/admin/mariadb/inventory/products?${query}`, {',
                                    "    headers: { 'x-am-authorization': token },",
                                    '});',
                                    'const { data } = await res.json();',
                                ].join('\n'),
                            },
                            {
                                title: 'The same answer, both times',
                                file: 'answer.json',
                                code: ['[', '    { "name": "Plant Pot", "price": "12.50" },', '    { "name": "String Lights", "price": "19.50" }', ']'].join('\n'),
                            },
                        ],
                        link: { label: 'More SQL, as REST calls', path: '/rest-api/mariadb' },
                    },
                    { ...lockSteps(WALKS.mariadb)[1], title: 'Give the app only what it needs', text: 'A database user sees whole tables. A group of API Maker opens single APIs and single fields, for each app its own.' },
                    {
                        title: 'Close the database',
                        text: 'Once the last app asks the API, tie the database user to the address of API Maker, and close port 3306 to everyone else. Then change its password : the old one was in every app.',
                        code: [
                            {
                                title: 'In MariaDB or MySQL',
                                file: 'close.sql',
                                lang: 'text',
                                code: ["RENAME USER 'app'@'%' TO 'app'@'10.0.0.2';    -- the address of API Maker", "ALTER USER 'app'@'10.0.0.2' IDENTIFIED BY '<a new long password>';"].join('\n'),
                                note: 'Write the new password into the secret of API Maker in the same minute.',
                            },
                            {
                                title: 'From any other address',
                                file: 'terminal',
                                code: ['mariadb -h 10.0.0.5 -u app -p inventory', "ERROR 1045 (28000): Access denied for user 'app'@'10.0.0.9' (using password: YES)"].join('\n'),
                                note: 'Or "Host \'10.0.0.9\' is not allowed to connect", when no user at all may come from there.',
                            },
                        ],
                    },
                ],
            },
            {
                kind: 'list',
                id: 'mariadb',
                nav: { label: 'MariaDB, MySQL', icon: 'fa-database' },
                title: 'REST API vs',
                accent: 'MariaDB or MySQL',
                items: [
                    'MariaDB takes 151 client connections at once by default (max_connections), and so does MySQL. 151 phones connected directly would use them all.',
                    'A browser has no way to speak the protocol of MariaDB : a web page needs an API in between.',
                    'Keep port 3306 private, and let only the API server connect.',
                    'With an API in front, an app written in any language reads MariaDB with one HTTP call.',
                ],
                more: { label: 'REST API for MariaDB, step by step', path: '/rest-api/mariadb' },
            },
            {
                kind: 'list',
                id: 'postgresql',
                nav: { label: 'PostgreSQL', icon: 'fa-database' },
                title: 'REST API vs',
                accent: 'PostgreSQL',
                items: [
                    'PostgreSQL starts a process of its own for each connection, and takes 100 of them by default. Many clients need a pool in front, and an API has one.',
                    'Row Level Security can protect the rows of a direct connection. It works per database role, so each person needs a role, or a setting the server fills in.',
                    'Keep port 5432 private. When a program must connect from outside, use sslmode=verify-full.',
                ],
                more: { label: 'REST API for PostgreSQL, step by step', path: '/rest-api/postgresql' },
            },
            {
                kind: 'list',
                id: 'websocket',
                nav: { label: 'WebSocket', icon: 'fa-tower-broadcast' },
                title: 'WebSocket vs',
                accent: 'MariaDB',
                items: [
                    'They are not two choices for one job either. MariaDB keeps the data. A WebSocket is an open line between a page and a server, so that the server can speak first.',
                    'Use a REST API to read and save, and a WebSocket to hear that something changed : a new order, a message, a price.',
                    'A page can not open a WebSocket to MariaDB. A server stands between, saves the row and tells the pages which listen.',
                    'API Maker is such a server : a page registers for a table, with a condition, and gets a message after each save which matches.',
                ],
                more: { label: 'WebSockets of API Maker', path: '/websockets' },
            },
        ],
        video: V_HOW_API_MAKER_WORKS,
        faqs: [
            {
                q: 'Is a REST API slower than a direct connection?',
                a: `For one query, a little : there is one HTTP call more. Under load the pool helps, and a cached answer skips the database. On a $${START.price} server, API Maker answered ${n(database(START, 'mysql').getAllTokens)} reads a second from MySQL, and ${n(database(START, 'mysql').getAllCached)} from its cache.`,
            },
            {
                q: 'REST API or MySQL : what is the difference?',
                a: 'MySQL is the database : it keeps the rows and answers SQL to programs which hold its password. A REST API is a program in front of it : it takes an HTTP request, checks who sends it, asks MySQL, and answers JSON. Most apps need both.',
            },
            {
                q: 'Can a web page connect straight to MariaDB or PostgreSQL?',
                a: 'No. A browser speaks HTTP and WebSocket, not the protocol of a database. And a password inside a web page is readable by everyone. Put a REST API in between.',
            },
            {
                q: 'Do I have to write the REST API myself?',
                a: 'No. A generator such as API Maker serves REST endpoints for every table of MariaDB, MySQL, PostgreSQL or MongoDB from the connection string. You write only your own rules.',
            },
            {
                q: 'What does "Too many connections" mean, and does an API help?',
                a: 'The database has given out all its connections : 151 on a new MariaDB or MySQL, 100 on a new PostgreSQL. An API helps when it shares a small pool between its callers. In our test, 50 connections answered 1,000 callers with 10 calls each.',
            },
            {
                q: 'Can I use both?',
                a: 'Yes, and most teams do : reports and backups connect directly, on the private network, and every app goes through the API.',
            },
        ],
        sources: [
            { label: 'MariaDB : max_connections', url: 'https://mariadb.com/docs/server/server-management/variables-and-modes/server-system-variables#max_connections' },
            { label: 'PostgreSQL : connection settings', url: 'https://www.postgresql.org/docs/current/runtime-config-connection.html' },
            { label: 'PostgreSQL : architecture', url: 'https://www.postgresql.org/docs/current/tutorial-arch.html' },
            { label: 'PostgreSQL : SSL support', url: 'https://www.postgresql.org/docs/current/libpq-ssl.html' },
        ],
        related: [
            { label: 'REST API for MariaDB', path: '/rest-api/mariadb', text: '14 endpoints for every table', icon: 'fa-database' },
            { label: 'REST API for PostgreSQL', path: '/rest-api/postgresql', text: 'Schemas in the URL, TLS, pgvector columns', icon: 'fa-database' },
            SECURE_GUIDE,
            TOOLS_GUIDE,
        ],
    },

    'how-to-secure-a-postgresql-api': {
        path: SECURE_GUIDE.path,
        name: 'Secure a PostgreSQL API',
        parent: PARENT,
        metaTitle: 'How to Secure a PostgreSQL API Before Making It Public',
        metaDescription: 'Nine steps to secure a PostgreSQL-backed API before it is public, each with code or a real screen and what a stranger gets : 401, 403 or no row.',
        chip: CHIP,
        title: 'How to secure a PostgreSQL API before you make it public',
        answer: 'Close the database first : port 5432 answers only to the API server, which connects with a role of its own and few rights. Then make the '
            + 'API ask three questions of every call : who are you, may you use this API, and is this row yours? Add HTTPS, checks on what comes in, '
            + 'a limit on how often it comes, logs, and a backup you have restored once.',
        checked: `The facts about PostgreSQL, Nginx and the OWASP list come from their own pages, read on ${CHECKED}.`,
        actions: [
            { label: 'Go-live checklist', icon: 'fa-list-check', url: `${DOCS}/security/go-live.html` },
            { label: 'Access management', icon: 'fa-shield-halved', path: '/access-management' },
        ],
        sections: [
            {
                kind: 'walk',
                id: 'checklist',
                nav: { label: 'The nine steps', icon: 'fa-list-ol' },
                title: 'Nine things',
                accent: 'to lock',
                intro: 'The words are for any PostgreSQL API. The screens and the answers show each one in API Maker 4.8.1, where most of them are a tick or a line.',
                steps: [
                    {
                        title: 'Keep PostgreSQL private',
                        text: 'Port 5432 answers to the API server and to nobody else : a firewall outside, pg_hba.conf inside. When both run on one machine, PostgreSQL does not have to be on the network at all.',
                        code: [{
                            title: 'One database, one role, one address, and TLS',
                            file: 'pg_hba.conf',
                            lang: 'text',
                            code: ['# postgresql.conf : listen on the private address only', "listen_addresses = '10.0.0.5'", '', '# pg_hba.conf : the API runs on 10.0.0.2', 'hostssl  inventory  api_app  10.0.0.2/32  scram-sha-256'].join('\n'),
                            note: 'Then look for older lines which are wider, such as host all all all, and take them out.',
                        }],
                    },
                    {
                        title: 'Give the API a role of its own',
                        text: 'Never the superuser postgres. The role gets the tables and the operations the API uses. Whatever goes wrong above, a bug or a stolen token, it ends here.',
                        code: [
                            {
                                title: 'A role which can do its job, and no more',
                                file: 'api-role.sql',
                                lang: 'text',
                                code: [
                                    "create role api_app login password '<long password>' connection limit 50;",
                                    '',
                                    'grant connect on database inventory to api_app;',
                                    'grant usage on schema public to api_app;',
                                    'grant select on public.products to api_app;',
                                    'grant select, insert, update on public.orders to api_app;',
                                    '',
                                    '-- one slow query can not hold the database',
                                    "alter role api_app set statement_timeout = '10s';",
                                ].join('\n'),
                                note: 'A table with a serial id also needs : grant usage on its sequence. An identity column does not.',
                            },
                            {
                                title: 'What the API can then never do',
                                file: 'http',
                                code: [
                                    'GET /api/gen/admin/postgres/inventory/public.salaries',
                                    '500  permission denied for table salaries',
                                    '',
                                    'DELETE /api/gen/admin/postgres/inventory/public.orders/1/id',
                                    '500  permission denied for table orders',
                                ].join('\n'),
                            },
                        ],
                    },
                    {
                        title: 'Encrypt both roads',
                        text: 'HTTPS between the world and the API : a token sent over plain HTTP can be read on the way. TLS between the API and a database on another machine, with the certificate checked.',
                        code: [
                            {
                                title: 'To the database : the end of the connection string',
                                file: 'secret.ts',
                                code: "postgresql: 'postgresql://api_app:<password>@db.example.com:5432/inventory?sslmode=verify-full',",
                                note: 'verify-full checks the certificate and the name of the server. A managed database gives you its authority as a file : add &sslrootcert=/path/ca.pem.',
                            },
                            {
                                title: 'To the world : Caddy gets the certificate and renews it',
                                file: 'Caddyfile',
                                lang: 'text',
                                code: ['api.example.com {', '    reverse_proxy 127.0.0.1:38246', '}'].join('\n'),
                                note: 'API Maker Launchpad sets this up on your server when you give it the domain.',
                            },
                        ],
                    },
                    {
                        title: 'Ask for a token on every call',
                        where: ['Development', 'Instance API (DB API)'],
                        text: 'A call without a token gets 401 and nothing else. In API Maker every API starts that way : AM-User beside its name means that it needs the token of an API user.',
                        screen: screen('postgres-apis', 'The 14 APIs of a PostgreSQL table in API Maker, each one marked AM-User', {
                            access: 'AM-User on every line : none is open to the internet by itself.',
                        }),
                        code: [{
                            title: 'What a stranger gets',
                            file: 'http',
                            code: ['GET /api/gen/admin/postgres/inventory/public.orders', "401  Authorization header 'x-am-authorization' is not valid."].join('\n'),
                        }],
                    },
                    {
                        ...ROWS_STEP,
                        title: 'Check the row, not only the API',
                        text: 'Order 1042 may belong to another customer, and the first thing an attacker tries is another id. Let the server add the owner to every read, or use Row Level Security. In API Maker, tell the table whose the rows are.',
                        tip: 'Check every way to the row with the login of the wrong person : lists, one row by its id, and also changes. Leave the APIs your app does not use unticked in its group.',
                        link: undefined,
                    },
                    {
                        ...GROUP_STEP,
                        title: 'Return only the fields needed',
                        text: 'Password hashes, notes and purchase prices never leave the server. Hiding them in the app is not enough : the answer still holds them. Choose the fields on the server, for each app.',
                    },
                    {
                        ...CHECK_STEP,
                        title: 'Check what comes in',
                        text: 'Types, lengths and allowed values, before the database. And send values as parameters : never build SQL by joining text. API Maker does both for its own APIs, by the schema of the table.',
                    },
                    {
                        title: 'Limit how much, and how often',
                        text: 'One call for a million rows hurts as much as a million calls. Set a largest page on the server, and a number of calls a second for each address in the web server in front.',
                        code: [
                            {
                                title: 'At most 50 rows for one call : a pre hook on the table',
                                file: 'page-size.ts',
                                code: [
                                    "import * as T from 'types';",
                                    '',
                                    'const MAX_ROWS = 50;',
                                    '',
                                    'async function main(g: T.IAMGlobal) {',
                                    '    if (!g.req.isApiRequestFromUser) return; // your own code may read more',
                                    '',
                                    '    // GET sends the limit in the URL, POST /query in the body',
                                    '    const asked = g.req.body?.find ? g.req.body : g.req.query;',
                                    '    asked.limit = Math.min(asked.limit ?? MAX_ROWS, MAX_ROWS);',
                                    '}',
                                    'module.exports = main;',
                                ].join('\n'),
                                note: 'Tried with limit=1000 and with no limit, on the four APIs of a table which read lists : 50 rows each time.',
                            },
                            {
                                title: 'Ten calls a second for one address : Nginx',
                                file: 'conf.d/api.conf',
                                lang: 'text',
                                code: [
                                    'limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;',
                                    '',
                                    'server {',
                                    '    location / {',
                                    '        limit_req zone=api burst=20 nodelay;',
                                    '        limit_req_status 429;',
                                    '        proxy_pass http://127.0.0.1:38246;',
                                    '    }',
                                    '}',
                                ].join('\n'),
                                note: `${ENTERPRISE.name} has limits of its own, for each user, API and address.`,
                            },
                        ],
                    },
                    {
                        title: 'Keep a record, and a backup you have tried',
                        text: 'Log who called what, so that you can answer the question the day it is asked. And restore a backup once, into a new database : one you have never restored is a hope, not a backup.',
                        code: [{
                            title: 'A backup, and the proof that it works',
                            file: 'terminal',
                            code: ['pg_dump -Fc -d inventory -f inventory.dump', 'createdb inventory_try', 'pg_restore -d inventory_try inventory.dump', 'psql -d inventory_try -c "select count(*) from orders"'].join('\n'),
                        }],
                        link: { label: 'Logs of API calls', path: '/monitoring' },
                    },
                ],
            },
            {
                kind: 'walk',
                id: 'report',
                nav: { label: 'Let a report look', icon: 'fa-clipboard-check' },
                title: 'Then let a report look',
                accent: 'for what you forgot',
                intro: 'API Maker reads your own settings and code, and grades them. We ran it on a sample shop which nobody had locked yet.',
                steps: [
                    {
                        title: 'Open the security report',
                        where: ['Security', 'APIs Security Report & Actions'],
                        text: 'Before the steps above, the shop got an F : every table was open to the one API user of a new account, and no table said whose its rows are.',
                        screen: screen('security-report', 'The security report of API Maker : grade F, 19 of 100, with its findings by severity', {
                            grade: 'A grade, and points out of 100.',
                            next: 'What to fix first.',
                            where: 'Which table, API or line of code.',
                        }),
                    },
                    {
                        title: 'Fix what it names',
                        text: 'Each finding says what a stranger could do with it, and how to close it. Then run the report again : the grade goes up, or the finding stays.',
                        screen: screen('security-finding', 'One finding of the security report, with its reason, the users who can reach the table and the fix', {
                            why: 'Why it matters.',
                            users: 'Who can reach it today.',
                            fix: 'What closes it.',
                        }),
                        link: { label: 'Everything the report checks', path: '/api-security-report' },
                    },
                ],
            },
            {
                kind: 'code',
                id: 'try-it',
                nav: { label: 'Try it as a stranger', icon: 'fa-user-secret' },
                title: 'Try it',
                accent: 'as a stranger',
                intro: 'Do this from another computer, before you give anyone the address.',
                snippets: [
                    {
                        title: 'Three doors which must stay closed',
                        file: 'terminal',
                        lang: 'bash',
                        code: [
                            'API=https://api.example.com/api/schema/admin/postgres/inventory',
                            '',
                            '# no token : must print 401',
                            'curl -s -o /dev/null -w "%{http_code}\\n" "$API/public.orders"',
                            '',
                            '# the token of Ada, the order of Ben : must give no row',
                            'curl -sG "$API/public.orders" --data-urlencode \'find={"id":1042}\' \\',
                            '  -H "x-am-authorization: <token of the app>" \\',
                            '  -H "x-am-user-authorization: <token of Ada>"',
                            '',
                            '# from another machine, the database : must not answer',
                            'nc -vz -w 3 db.example.com 5432',
                        ].join('\n'),
                    },
                ],
            },
            {
                kind: 'table',
                id: 'owasp',
                nav: { label: 'Against the OWASP list', icon: 'fa-shield-halved' },
                title: 'The nine steps against',
                accent: 'the OWASP list',
                intro: 'OWASP lists the ten largest risks of APIs. This is where the steps above meet them.',
                rowTitle: 'Risk',
                columns: ['Closed by step'],
                wide: true,
                rows: [
                    { label: 'API1 : an id of someone else', values: ['5. Check the row'] },
                    { label: 'API2 : weak sign-in', values: ['4. A token on every call, and 3. HTTPS for its way'] },
                    { label: 'API3 : fields nobody should read or write', values: ['6. Only the fields needed, and 7. Check what comes in'] },
                    { label: 'API4 : no limit on use', values: ['8. How much and how often, and the statement_timeout of step 2'] },
                    { label: 'API5 : functions open to the wrong people', values: ['6. A group opens single APIs, and 2. the grants of the role'] },
                    { label: 'API8 : settings nobody looked at', values: ['1. A private port, 2. a narrow role, 3. TLS, and the report'] },
                    { label: 'API9 : APIs nobody remembers', values: ['The report names each public API and table. Close those no app calls'] },
                ],
                note: 'API6 (business flows), API7 (requests your server makes for a caller) and API10 (answers of other APIs) are about the code you write yourself.',
            },
        ],
        video: V_ROLES_AND_ROW_OWNERSHIP,
        faqs: [
            {
                q: 'What is the most common hole in an API?',
                a: 'An API which checks who calls, and not whose row it is. Broken Object Level Authorization is the first risk of the OWASP API Security Top 10 : a user changes the id in the URL and reads the order of someone else.',
            },
            {
                q: 'Is Row Level Security enough?',
                a: 'It protects rows inside PostgreSQL, and a table with it enabled and no policy shows nothing. The owner of the table is usually not subject to it, so connect with another role. You still need tokens, HTTPS, validation and limits.',
            },
            {
                q: 'Does PostgreSQL have API keys?',
                a: 'No. PostgreSQL knows roles and passwords, and they belong on your server. The API in front has the keys for the outside : in API Maker each app has an API user of its own, asks for a token with it, and you can take that user away without touching the database.',
            },
            {
                q: 'Should PostgreSQL be open to the internet?',
                a: 'No, when the API is the only one which uses it. Let the API server connect over a private network, or on the same machine. People who need the database use a VPN or an SSH tunnel.',
            },
            {
                q: 'How do I know nothing is left open?',
                a: 'Call every endpoint without a token, then with the token of the wrong person. In API Maker, the security report reads your settings and your code, gives a grade, and names each table people can read too much of.',
            },
        ],
        sources: [
            { label: 'OWASP API Security Top 10 (2023)', url: 'https://owasp.org/API-Security/editions/2023/en/0x11-t10/' },
            { label: 'PostgreSQL : row security policies', url: 'https://www.postgresql.org/docs/current/ddl-rowsecurity.html' },
            { label: 'PostgreSQL : pg_hba.conf', url: 'https://www.postgresql.org/docs/current/auth-pg-hba-conf.html' },
            { label: 'PostgreSQL : SSL support', url: 'https://www.postgresql.org/docs/current/libpq-ssl.html' },
            { label: 'Nginx : limit_req', url: 'https://nginx.org/en/docs/http/ngx_http_limit_req_module.html' },
            { label: 'Caddy : automatic HTTPS', url: 'https://caddyserver.com/docs/automatic-https' },
        ],
        related: [
            ACCESS,
            { label: 'API Security Report', path: '/api-security-report', text: 'Finds the tables and code which show too much', icon: 'fa-clipboard-check' },
            { label: 'REST API for PostgreSQL', path: '/rest-api/postgresql', text: '14 endpoints for every table, locked by default', icon: 'fa-database' },
            API_OR_CONNECTION_GUIDE,
        ],
    },

    'server-size-for-a-database-and-api': {
        path: SERVER_SIZE_GUIDE.path,
        name: 'Server size',
        parent: PARENT,
        metaTitle: 'What Size Server (VPS or VDS) for a Database and API?',
        metaDescription: 'What size VPS or VDS a production database and API need : a calculator from speeds measured on seven servers, $5 to $192 a month, and how to size yours.',
        chip: CHIP,
        title: 'What size server do you need for a production database and API?',
        answer: `Start with ${START.vcpus} vCPU and ${START.ramGB} GB of memory. On such a server, $${START.price} a month, with the database on the same machine, API Maker answered `
            + `${range(START, db => db.getAllTokens)} reads a second in our benchmark. A server of ${SMALLEST.vcpus} vCPU and ${SMALLEST.ramGB} GB, $${SMALLEST.price} a month, answered `
            + `${range(SMALLEST, db => db.getAllTokens)}. Few apps get that many calls : the size of your data and your slowest queries decide more than the number of users.`,
        actions: [
            { label: 'Every benchmark', icon: 'fa-gauge-high', path: '/benchmarks' },
            { label: 'How it was measured', icon: 'fa-book', url: `${DOCS}/benchmarks/methodology.html` },
        ],
        sections: [
            {
                kind: 'size',
                id: 'calculator',
                nav: { label: 'Calculate yours', icon: 'fa-sliders' },
                title: 'Which server',
                accent: 'do you need?',
                intro: 'Move the sliders. The answer is the cheapest server of our benchmarks which carries it with room to spare.',
            },
            {
                kind: 'table',
                id: 'measured',
                nav: { label: 'Seven servers, measured', icon: 'fa-gauge-high' },
                title: 'Seven servers,',
                accent: 'measured',
                intro: 'Requests a second on PostgreSQL 18. API Maker, its databases and Redis are on the same server.',
                rowTitle: 'Server',
                columns: ['A month', 'Reads, with tokens', 'Reads from the cache', 'Inserts'],
                rows: BENCH_SERVERS.map(serverRow),
                note: `Linode, Mumbai. ${BENCH_RUN.connections} connections for ${BENCH_RUN.duration} seconds, ${BENCH_RUN.rounds} rounds, the average, with no error. `
                    + 'Each read returns a table of 10 rows and 10 columns : a query over large tables costs more.',
            },
            {
                kind: 'steps',
                id: 'by-hand',
                nav: { label: 'Size it by hand', icon: 'fa-list-ol' },
                title: 'Size',
                accent: 'your own',
                steps: [
                    {
                        title: 'Count your busiest second',
                        text: `Requests of a day, divided by 86,400, times ${PEAK_FACTOR} for the busy hour. One million a day is ${n(Math.round(MILLION_A_DAY))} a second on average, and about ${n(Math.round(MILLION_A_DAY * PEAK_FACTOR))} at the peak.`,
                    },
                    {
                        title: 'Give the database its memory',
                        text: `The tables and indexes you read most should fit in memory. API Maker itself took ${Math.min(...MEMORY_AT_REST)} to ${Math.max(...MEMORY_AT_REST)} MB at rest, and ${MEMORY_PEAK} MB at the most under load.`,
                    },
                    { title: 'Plan the disk', text: 'An SSD with room for the data, its indexes, logs and one local backup : three times the size of the data is a good start.' },
                    { title: 'Leave half of it free', text: 'A server which is at 50 % on a usual day survives a busy one, a backup and a slow query at the same time.' },
                    { title: 'Measure, then change', text: 'Look at the CPU, the memory and the slowest calls after a week. An index often does more than a bigger server.' },
                ],
            },
            {
                kind: 'cards',
                title: 'When one server',
                accent: 'is not enough',
                cards: [
                    { icon: 'fa-server', title: 'All on one server', text: 'The simplest and the cheapest, and enough for most apps.', path: '/architectures/single-server' },
                    { icon: 'fa-bolt', title: 'Cache first', text: 'A cached read does not reach the database. The table above shows how much that gives.', path: '/automatic-caching' },
                    { icon: 'fa-sitemap', title: 'More servers', text: 'The database on its own machine, then two API servers behind a load balancer.', path: '/architectures' },
                ],
            },
        ],
        video: V_HOW_API_MAKER_WORKS,
        faqs: [
            {
                q: 'What size VDS do I need to run a production database and an API?',
                a: `${START.vcpus} CPU cores and ${START.ramGB} GB of memory carry most of them. A VDS (virtual dedicated server) keeps its cores for you alone, a VPS shares them with neighbours. Our dedicated server of that size answered ${n(database(server('dedicated', START.vcpus), 'postgres').getAllTokens)} reads a second from PostgreSQL for $${server('dedicated', START.vcpus).price} a month, the shared one ${n(database(START, 'postgres').getAllTokens)} for $${START.price}.`,
            },
            {
                q: 'Can the database and the API run on the same server?',
                a: 'Yes. Every number on this page was measured that way. Move the database to its own machine when both need the same memory, or when you want two API servers.',
            },
            {
                q: 'Is a server with 1 GB of memory enough?',
                a: `For a hobby project or a small tool, yes. Ours answered ${range(SMALLEST, db => db.getAllTokens)} reads a second for $${SMALLEST.price} a month. For production take ${START.ramGB} GB : a backup, an upgrade or a large query needs room.`,
            },
            {
                q: 'Shared or dedicated CPU?',
                a: `In our runs they were close : with 4 vCPU, ${n(database(server('shared', 4), 'postgres').getAllTokens)} reads a second on shared CPU and ${n(database(server('dedicated', 4), 'postgres').getAllTokens)} on dedicated. A shared CPU has neighbours, so its speed can change. Choose dedicated when a steady answer time matters.`,
            },
            {
                q: 'How many users can such a server take?',
                a: `Count requests, not users. A person who opens a screen every 10 seconds, with 3 requests a screen, makes 0.3 requests a second. 1,000 of them at once make 300.`,
            },
        ],
        related: [
            { label: 'Benchmarks', path: '/benchmarks', text: 'All servers, all APIs, and the way to run them again', icon: 'fa-gauge-high' },
            { label: 'Install API Maker', path: '/api-maker-one-click-install-options', text: 'The desktop app installs it on your server', icon: 'fa-cloud-arrow-up' },
            { label: 'Automatic caching', path: '/automatic-caching', text: 'Reads which do not reach the database', icon: 'fa-bolt' },
            TOOLS_GUIDE,
        ],
    },
};
