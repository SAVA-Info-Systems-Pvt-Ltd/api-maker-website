import type { TopicAction, TopicFact, TopicFigure, TopicLane, TopicLink, TopicLogo, TopicPage, TopicSection, TopicTile } from './topic-page.types';
import { V_WHAT_IS_API_MAKER } from '../videos/data/videos/what-is-api-maker';
import { V_API_MAKER_VS_SUPABASE } from '../videos/data/videos/api-maker-vs-supabase';
import { V_API_MAKER_VS_HASURA } from '../videos/data/videos/api-maker-vs-hasura';
import { V_API_MAKER_VS_DIRECTUS } from '../videos/data/videos/api-maker-vs-directus';
import { BENCH_SERVERS } from '../shared/benchmark-data';
import { ENTERPRISE, MARKETPLACE_WORDS, OPEN_SOURCE, isEnterpriseOnly, listWords } from '../shared/editions';
import { FEATURES } from '../features/features';
import { TOOLS_GUIDE } from './guides-choosing.content';
import { SUPABASE_COMPARE_CARDS, SUPABASE_COMPARE_PAGES } from './compare-supabase.content';
import { SUPABASE_BENCH, SUPABASE_BENCH_ANSWER, SUPABASE_BENCH_DATASET, SUPABASE_BENCH_FAQS, SUPABASE_BENCH_META, SUPABASE_BENCH_WHY, SUPABASE_SPEED } from './supabase-benchmark.content';
import { HASURA_BENCH, HASURA_BENCH_ANSWER, HASURA_BENCH_DATASET, HASURA_BENCH_FAQS, HASURA_BENCH_META, HASURA_BENCH_WHY, HASURA_SPEED } from './hasura-benchmark.content';
import {
    DIRECTUS_BENCH, DIRECTUS_BENCH_ANSWER, DIRECTUS_BENCH_DATASET, DIRECTUS_BENCH_FAQS, DIRECTUS_BENCH_META, DIRECTUS_BENCH_WHY, DIRECTUS_RESTART, DIRECTUS_SPEED,
} from './directus-benchmark.content';

/*
 * The comparison pages (/compare). They speak for API Maker, and they have to stay true :
 * - A fact about another product comes from its own pages, listed in `sources`. Read them again before changing one,
 *   and change the day in CHECKED. Prices change often.
 * - A fact about API Maker comes from the docs or the code. Never claim a feature it does not have.
 * - Where the other product has something built in, give the way of API Maker (`theWay`). Do not send the reader to
 *   the other product.
 * - Write as a person talks : one or two short sentences, nothing that is only half true.
 */

const CHECKED = '8 December 2026';

// The benchmark numbers may be reused by anyone who credits API Maker (owner's choice, 10 Dec 2026). The page says it
// under its sources, and its Dataset markup carries it : Google asks for a `license` on every Dataset.
const BENCH_LICENSE = { name: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/' };

// What every comparison says about API Maker, in the same words : the open source edition, and what Enterprise adds
// (src/app/shared/editions.ts : the owner's rules of 16 Dec 2026, every word true for the edition it names)
const AM_DATABASES = `${listWords(OPEN_SOURCE.databases)}. Enterprise adds ${listWords(ENTERPRISE.databases)}`;
const AM_LANGUAGES = `${OPEN_SOURCE.languages}. Enterprise adds ${listWords(ENTERPRISE.languages)}`;
const AM_SIGN_IN = 'Your users table, Google, Azure AD, AWS Cognito or a provider you write ; Supabase Auth for a project from Supabase';
const AM_ACCESS = 'Groups decide APIs, tables and fields. Row rules in pre hooks, or Postgres Row Level Security';
const AM_AI = 'AGENTS.md for your coding assistant. Enterprise adds an AI Assistant and an MCP server';
const AM_SOURCE = `Open source, ${OPEN_SOURCE.licenseName}. Your code, schemas and settings are files in your own Git repository`;
const AM_PRICE = `Free and open source. ${ENTERPRISE.name} is billed by the cloud, on ${MARKETPLACE_WORDS}`;
const AM_HOSTING = 'Your computer or your own servers';

const AM_FACTS: TopicFact[] = [
    { icon: 'fa-database', label: 'Databases', value: `${OPEN_SOURCE.databases.length}, several at once` },
    { icon: 'fa-plug', label: 'APIs', value: 'REST for every table, and Supabase\'s' },
    { icon: 'fa-code', label: 'Your code', value: OPEN_SOURCE.languages },
    { icon: 'fa-server', label: 'Runs on', value: 'Your computer or servers' },
    { icon: 'fa-code-fork', label: 'License', value: `Open source, ${OPEN_SOURCE.license}` },
    { icon: 'fa-flask', label: 'Try it', value: 'Free' },
];

const TRY_ACTIONS: TopicAction[] = [
    { label: 'Download Launchpad', icon: 'fa-download', path: '/download' },
    { label: 'Your first API', icon: 'fa-book', url: 'https://docs.apimaker.dev/v4/docs/getting-started/first-api.html' },
    { label: 'Open source', icon: 'fa-code-fork', path: '/open-source' },
];

const TRY_IT: TopicSection = {
    kind: 'steps',
    title: 'Try it on',
    accent: 'your database',
    steps: [
        { title: 'Install it', text: 'API Maker is free and open source. API Maker Launchpad installs it on your own computer or server.' },
        { title: 'Connect your database', text: 'Put the connection string in the secret, create an instance and press Test Instance.' },
        { title: 'Call the APIs', text: 'Every table answers REST APIs at once. Each call needs a token, unless you make the API public.' },
    ],
};

// "How do I get that in API Maker" : the need, and the way in one or two short sentences
type Way = [need: string, how: string];

const theWay = (rows: Way[]): TopicSection => ({
    kind: 'table',
    title: 'The API Maker',
    accent: 'way',
    intro: 'Looking for one of these? Here is how you do it with API Maker.',
    rowTitle: 'You want',
    columns: ['How you do it in API Maker'],
    rows: rows.map(([label, how]) => ({ label, values: [how] })),
});

const why = (cards: [icon: string, title: string, text: string][]): TopicSection => ({
    kind: 'cards',
    title: 'Why teams choose',
    accent: 'API Maker',
    cards: cards.map(([icon, title, text]) => ({ icon, title, text })),
});

// ── The board : six questions a reader who is not a developer asks, answered in plain words ──────────────────
// The numbers of API Maker come from its benchmarks (shared/benchmark-data.ts, written from the docs), never typed
// here. A lead (the badge "More choice", "Lighter"…) is set only where the two lanes show it.

// The databases and languages of the open source edition ; Enterprise adds the others (a chip after the logos)
const AM_DB_LOGOS: TopicLogo[] = ['postgresql', 'mysql', 'mariadb', 'mongodb'];
const AM_LANG_LOGOS: TopicLogo[] = ['typescript', 'javascript'];

// The smallest server of the benchmarks : 1 vCPU, 1 GB, the database on the same server
const SMALL = BENCH_SERVERS.find(server => server.kind === 'shared' && server.vcpus === 1) ?? BENCH_SERVERS[0];
const READS = SMALL.databases.map(db => db.getAll);
const CACHED = Math.min(...SMALL.databases.map(db => db.getAllCached));
const n = (value: number) => value.toLocaleString('en-US');

// What Linode asks for a shared server of `gb` GB, as the benchmarks paid it : the price of the minimum of another product
function linode(gb: number): number {
    const server = BENCH_SERVERS.find(s => s.kind === 'shared' && s.ramGB === gb);
    if (!server) throw new Error(`compare.content.ts : no shared server of ${gb} GB in the benchmarks`);
    return server.price;
}

// A feature of API Maker on the board : its icon and its page come from the list of the features
function tool(slug: string, label: string): { icon: string; label: string; path: string } {
    const feature = FEATURES.find(f => f.slug === slug);
    if (!feature) throw new Error(`compare.content.ts : no feature ${slug}`);
    return { icon: feature.icon, label, path: `/${slug}` };
}

// The tools of the open source edition (src/app/shared/editions.ts) : the board says "free", so no Enterprise tool here
const AM_TOOLS = [
    tool('auto-generated-apis-from-database', 'APIs for every table'),
    tool('access-management', 'Who sees what'),
    tool('single-sign', 'Single sign-on'),
    tool('custom-api', 'Your own APIs'),
    tool('hooks', 'Hooks'),
    tool('schedule', 'Schedulers'),
    tool('events-management', 'Events'),
    tool('websockets', 'Live updates'),
    tool('automatic-caching', 'Caching'),
    tool('schema-validation', 'Validation'),
    tool('git-deployment', 'Git deployment'),
    tool('inbuilt-testing', 'Tests'),
    tool('ssr-websites', 'Websites'),
    tool('database-migrations', 'Migrations'),
    tool('api-security-report', 'Security report'),
    tool('secrets-management', 'Secrets'),
    tool('database-installer', 'Databases in one click'),
    tool('monitoring', 'Logs'),
];
const enterpriseTool = AM_TOOLS.find(item => isEnterpriseOnly(item.path.slice(1)));
if (enterpriseTool) throw new Error(`compare.content.ts : ${enterpriseTool.path} is a feature of Enterprise, not of the open source board`);

const am = (text: string, figure: TopicFigure): TopicLane => ({ name: 'API Maker', text, figure });

const AM_FREEDOM = am(`Use ${listWords(OPEN_SOURCE.databases)}, several at once, and write your logic in ${OPEN_SOURCE.languages}. `
    + `Enterprise adds ${listWords(ENTERPRISE.databases.slice(0, 2))} and ${ENTERPRISE.languages.length} more languages.`,
    {
        kind: 'logos',
        groups: [
            { label: `${OPEN_SOURCE.databases.length} databases`, logos: AM_DB_LOGOS, more: `+ ${ENTERPRISE.databases.length} in Enterprise` },
            { label: 'Your code', logos: AM_LANG_LOGOS, more: `+ ${ENTERPRISE.languages.length} in Enterprise` },
        ],
    });

const AM_FEATURES = am('All of it is free and open source, in one install, on your own server.',
    { kind: 'icons', items: AM_TOOLS, more: { label: 'More in Enterprise', path: ENTERPRISE.path } });

const AM_NO_LOCK_IN = am(`Open source under the ${OPEN_SOURCE.licenseName}. Your data stays in your own database, and your code, schemas `
    + 'and settings are files in your own Git repository.',
    {
        kind: 'icons',
        items: [
            { icon: 'fa-code-fork', label: 'Open source' },
            { icon: 'fa-database', label: 'Data in your database' },
            { icon: 'fa-code-branch', label: 'Code in your Git' },
            { icon: 'fa-server', label: 'Any server or cloud' },
        ],
    });

const AM_COST = am(`API Maker is free and open source. In its benchmarks it ran with its database on a server with ${SMALL.vcpus} vCPU and `
    + `${SMALL.ramGB} GB : $${SMALL.price} a month at Linode. No bill per request or per user.`,
    { kind: 'price', value: `$${SMALL.price}`, unit: 'a month for the server' });

const AM_MEMORY = am(`That is the whole server of the benchmarks. API Maker itself takes ${SMALL.apiMakerMB} MB at rest, and `
    + `${SMALL.apiMakerPeakMB} MB at most under load.`,
    { kind: 'sticks', gb: SMALL.ramGB, caption: `${SMALL.ramGB} GB, the database included` });

const DB_NAMES = SMALL.databases.map(db => db.name);
const AM_SPEED = am(`On the $${SMALL.price} server, each answer is a whole table read from ${DB_NAMES.slice(0, -1).join(', ')} or ${DB_NAMES[DB_NAMES.length - 1]}. `
    + `From the cache : over ${n(Math.floor(CACHED / 1000) * 1000)} a second. No errors in ${(SMALL.requests / 1e6).toFixed(1)} million requests.`,
    { kind: 'speed', low: Math.min(...READS), high: Math.max(...READS), max: Math.ceil(Math.max(...READS) / 1000) * 1000, unit: 'answers a second' });

// The answer of the other product to a question : its own lane, and the lead of API Maker when the lanes show one.
// speed : only where both ran on the same server, API Maker's lane with it (a page of a benchmark).
type Answer = { text: string; figure?: TopicFigure; lead?: string };
type Answers = { freedom: Answer; features: Answer; lockIn: Answer; cost: Answer; memory?: Answer; speed?: Answer & { us: TopicLane } };

const ASK = {
    freedom: 'Can I keep my database and my team’s language?',
    features: 'How much comes in the box?',
    lockIn: 'Will I be locked in?',
    cost: 'What does the server cost?',
    memory: 'How much memory does it need?',
    speed: 'Is it fast on a small server?',
};

type Board = Extract<TopicSection, { kind: 'board' }>;

// The board of a comparison ; with no other product, the board of API Maker alone (the page /compare)
function board(name?: string, answers?: Answers): Board {
    const tile = (icon: string, theme: string, ask: string, us: TopicLane, answer?: Answer, more?: Partial<TopicTile>): TopicTile => ({
        icon,
        theme,
        ask,
        lead: answer?.lead,
        lanes: answer && name ? [us, { name, text: answer.text, figure: answer.figure }] : [us],
        ...more,
    });
    return {
        kind: 'board',
        title: 'In plain',
        accent: 'words',
        intro: name
            ? `Six questions to ask before you choose. Facts about ${name} come from its own pages, the numbers of API Maker from its public benchmarks.`
                + (answers?.speed ? ' Speed : both measured on the same server, further down this page.' : '')
            : 'Six questions to ask any backend, answered for API Maker. The numbers come from its public benchmarks.',
        // Two tiles a row, the wide ones alone on theirs
        tiles: [
            tile('fa-dove', 'Freedom', ASK.freedom, AM_FREEDOM, answers?.freedom),
            tile('fa-lock-open', 'No lock-in', ASK.lockIn, AM_NO_LOCK_IN, answers?.lockIn),
            tile('fa-toolbox', 'Features', ASK.features, AM_FEATURES, answers?.features, { wide: true }),
            tile('fa-piggy-bank', 'Server cost', ASK.cost, AM_COST, answers?.cost),
            tile('fa-memory', 'Memory', ASK.memory, AM_MEMORY, answers?.memory),
            tile('fa-gauge-high', 'Speed', ASK.speed, answers?.speed?.us ?? AM_SPEED, answers?.speed, {
                wide: true,
                link: { label: 'Every benchmark, with the raw output', path: '/benchmarks' },
            }),
        ],
    };
}

const leadsOf = (section: Board): string[] => section.tiles.flatMap(t => (t.lead ? [t.lead] : []));

// The Supabase-compatible layer (/supabase-alternative) answers several of these on PostgreSQL : GraphQL, Storage, Auth
const WAY_GRAPHQL: Way = ['GraphQL',
    'On PostgreSQL with pg_graphql, /graphql/v1 answers GraphQL as Supabase does. Or one REST call filters, picks fields and brings related rows.'];
const WAY_FILES: Way = ['File storage',
    'On PostgreSQL, /storage/v1 answers Supabase Storage : buckets, signed URLs, image transformations, in a folder or your own S3 bucket.'];
const WAY_SDK: Way = ['Client SDK',
    'Use supabase-js and Supabase\'s SDKs with the Supabase-compatible layer, or plain REST : API Testing writes the request code for you.'];
const WAY_SIGN_UP: Way = ['Sign-up, password reset, magic link',
    '/auth/v1 answers Supabase Auth : sign-up, magic links, resets, codes by mail and by SMS. Your own provider sends them, and one command writes the function.'];
const WAY_ENTERPRISE_SIGN_IN: Way = ['SAML or LDAP sign-in',
    'SAML 2.0 single sign-on answers at /auth/v1/sso. Already on Azure AD or AWS Cognito? Sign in through them. For LDAP, write an auth provider.'];
const WAY_HOSTED: Way = ['A hosted service',
    'You host it, on your computer or any server. Launchpad installs it on your Ubuntu server over SSH.'];
const WAY_FREE: Way = ['A free plan',
    `API Maker is free and open source, under the ${OPEN_SOURCE.licenseName} : on your computer and on your servers.`];
const wayOtherSource = (names: string): Way => [names,
    'Connect from a custom API with that database’s own package. It gets the same access control and logs as your other APIs.'];

const PARENT = { name: 'Compare', path: '/compare' };
const CHIP = { icon: 'fa-scale-balanced', label: 'Comparison' };

const COMPETITORS: Record<string, { name: string; text: string }> = {
    supabase: { name: 'Supabase', text: 'A Postgres development platform, hosted or self-hosted' },
    hasura: { name: 'Hasura', text: 'A GraphQL engine over your data sources' },
    postgrest: { name: 'PostgREST', text: 'A REST API served from a PostgreSQL database' },
    dreamfactory: { name: 'DreamFactory', text: 'Self-hosted REST APIs for many data sources' },
    directus: { name: 'Directus', text: 'REST, GraphQL and a data studio on SQL databases' },
    xano: { name: 'Xano', text: 'A managed backend with a visual builder' },
    firebase: { name: 'Firebase', text: 'The app platform of Google' },
};

const compare = (slug: string): TopicLink => ({
    label: `API Maker vs ${COMPETITORS[slug].name}`,
    path: `/compare/${slug}`,
    text: COMPETITORS[slug].text,
    icon: 'fa-scale-balanced',
});

const GENERATED_APIS_LINK: TopicLink = {
    label: 'Generated REST APIs',
    path: '/auto-generated-apis-from-database',
    text: 'The APIs every table gets, with a request for each one',
    icon: 'fa-wand-magic-sparkles',
};

const checked = (name: string) => `Facts about ${name} come from its own pages, read on ${CHECKED}. Products change : check their pages before you decide.`;

// The board of each comparison. Every answer of the other product is said on its own pages (the sources of its page).
const BOARDS: Record<string, Board> = {
    supabase: board('Supabase', {
        freedom: {
            text: 'Each project is one Postgres database. Server code runs as Edge Functions in TypeScript or JavaScript.',
            figure: { kind: 'logos', groups: [{ label: '1 database', logos: ['postgresql'] }, { label: '1 language', logos: ['typescript'] }] },
            lead: 'More choice',
        },
        features: {
            text: 'A Postgres platform : database, sign-in, file storage, realtime, Edge Functions and vectors. Self-hosted, it leaves out '
                + 'branching, managed backups and advanced metrics.',
            figure: {
                kind: 'icons',
                items: [
                    { icon: 'fa-database', label: 'Database' },
                    { icon: 'fa-user-lock', label: 'Sign-in' },
                    { icon: 'fa-folder-open', label: 'File storage' },
                    { icon: 'fa-tower-broadcast', label: 'Realtime' },
                    { icon: 'fa-code', label: 'Edge Functions' },
                    { icon: 'fa-diagram-project', label: 'Vectors' },
                ],
            },
        },
        lockIn: {
            text: 'Open source (Apache-2.0), so you can host it yourself. Your data lives in the Postgres database of a Supabase project.',
            figure: { kind: 'icons', items: [{ icon: 'fa-code-fork', label: 'Open source' }, { icon: 'fa-database', label: 'Its own Postgres' }] },
        },
        cost: {
            text: `Self-hosted, all its parts need 4 GB and 2 cores at least : $${linode(4)} a month at Linode. Hosted, Pro starts at $25 a month.`,
            figure: { kind: 'price', value: `$${linode(4)}`, unit: 'a month for the server' },
            lead: 'Smaller server',
        },
        memory: {
            text: 'Its default setup runs 11 services, the database among them.',
            figure: { kind: 'sticks', gb: 4, of: 8, caption: '4 GB at least, 8 GB recommended' },
            lead: 'Lighter',
        },
        // Measured on the same server : supabase-benchmark.content.ts
        speed: { ...SUPABASE_SPEED.them, us: SUPABASE_SPEED.us },
    }),
    hasura: board('Hasura', {
        freedom: {
            text: 'Hasura v3 reaches PostgreSQL, MongoDB, ClickHouse, SQL Server and more through connectors. Your logic is a connector in '
                + 'TypeScript, Python or Go.',
            figure: {
                kind: 'logos',
                groups: [
                    { label: 'Databases, by connectors', logos: ['postgresql', 'mongodb', 'sqlserver'], more: 'ClickHouse and more' },
                    { label: '3 languages', logos: ['typescript', 'python', 'go'] },
                ],
            },
            lead: 'More languages',
        },
        features: {
            text: 'A GraphQL engine over your data sources, with permissions per role. Hasura v2 can also publish saved queries as REST endpoints.',
            figure: {
                kind: 'icons',
                items: [
                    { icon: 'fa-diagram-project', label: 'GraphQL API' },
                    { icon: 'fa-plug', label: 'Connectors' },
                    { icon: 'fa-user-shield', label: 'Permissions' },
                ],
            },
        },
        lockIn: {
            text: 'It runs as Hasura DDN, or as the open source v2 engine (Apache-2.0).',
            figure: { kind: 'icons', items: [{ icon: 'fa-cloud', label: 'Hasura DDN' }, { icon: 'fa-code-fork', label: 'Open source v2' }] },
        },
        cost: {
            text: 'DDN has a free plan. Base starts at $5 and Advanced at $30 a month for each model in use, so the bill grows with the tables '
                + 'your apps call.',
            figure: { kind: 'price', value: '$5+', unit: 'a month for each model' },
            lead: 'No price per table',
        },
        // Measured on the same server, Hasura v2 and v3 : hasura-benchmark.content.ts
        speed: { ...HASURA_SPEED.them, us: HASURA_SPEED.us },
    }),
    postgrest: board('PostgREST', {
        freedom: {
            text: 'One PostgreSQL database. Your logic lives inside the database, as its functions.',
            figure: { kind: 'logos', groups: [{ label: '1 database', logos: ['postgresql'] }, { label: 'Your logic', logos: [], more: 'Database functions' }] },
            lead: 'More choice',
        },
        features: {
            text: 'A web server that serves a REST API over an existing PostgreSQL database.',
            figure: { kind: 'icons', items: [{ icon: 'fa-plug', label: 'REST API' }] },
            lead: 'More built in',
        },
        lockIn: {
            text: 'Open source (MIT), on your own PostgreSQL database.',
            figure: { kind: 'icons', items: [{ icon: 'fa-code-fork', label: 'Open source' }, { icon: 'fa-database', label: 'Your PostgreSQL' }] },
        },
        cost: {
            text: 'Free. Schedulers, backups and an admin panel are yours to add.',
            figure: { kind: 'price', value: 'Free', unit: 'open source' },
        },
    }),
    dreamfactory: board('DreamFactory', {
        freedom: {
            text: '30+ data sources, among them SQL Server, Oracle, MySQL, PostgreSQL, MongoDB, Snowflake and SAP HANA. Scripts in Node.js, PHP or Python.',
            figure: {
                kind: 'logos',
                groups: [
                    { label: '30+ data sources', logos: ['sqlserver', 'oracle', 'mysql', 'postgresql', 'mongodb'], more: 'Snowflake, SAP HANA and more' },
                    { label: '3 languages', logos: ['nodejs', 'php', 'python'] },
                ],
            },
            lead: 'More languages',
        },
        features: {
            text: 'Generates REST APIs for many data sources, with scripting, role-based access and an MCP server.',
            figure: {
                kind: 'icons',
                items: [
                    { icon: 'fa-plug', label: 'REST APIs' },
                    { icon: 'fa-code', label: 'Scripting' },
                    { icon: 'fa-user-shield', label: 'Roles' },
                    { icon: 'fa-robot', label: 'MCP server' },
                ],
            },
        },
        lockIn: {
            text: 'Self-hosted. An Apache-2.0 edition with the PostgreSQL connector, and commercial plans.',
            figure: { kind: 'icons', items: [{ icon: 'fa-server', label: 'Self-hosted' }, { icon: 'fa-code-fork', label: 'Open edition' }] },
        },
        cost: {
            text: 'Linux Lite costs $1,500 a month and Professional $4,000 a month.',
            figure: { kind: 'price', value: '$1,500', unit: 'a month, Linux Lite' },
            lead: 'No monthly plan',
        },
        memory: {
            text: 'The host also runs a web server and PHP. Its docs call these sizes minimums.',
            figure: { kind: 'sticks', gb: 4, of: 8, caption: '4 GB at least, 8 GB with its database' },
            lead: 'Lighter',
        },
    }),
    directus: board('Directus', {
        freedom: {
            text: 'SQL databases : Postgres, MySQL, MariaDB, SQL Server, Oracle, SQLite, CockroachDB and more. Your code goes into extensions.',
            figure: {
                kind: 'logos',
                groups: [
                    { label: 'SQL databases', logos: ['postgresql', 'mysql', 'mariadb', 'sqlserver', 'oracle'], more: 'SQLite, CockroachDB and more' },
                    { label: 'Your code', logos: [], more: 'Extensions' },
                ],
            },
            lead: 'SQL and MongoDB',
        },
        features: {
            text: 'REST and GraphQL APIs, a data studio to edit data, extensions, an AI assistant and an MCP server.',
            figure: {
                kind: 'icons',
                items: [
                    { icon: 'fa-plug', label: 'REST and GraphQL' },
                    { icon: 'fa-table', label: 'Data studio' },
                    { icon: 'fa-puzzle-piece', label: 'Extensions' },
                    { icon: 'fa-comments', label: 'AI assistant' },
                    { icon: 'fa-robot', label: 'MCP server' },
                ],
            },
        },
        lockIn: {
            text: 'Its own license (MSCL) : free under $5M a year in revenue and 50 employees, paid above.',
            figure: { kind: 'icons', items: [{ icon: 'fa-scale-balanced', label: 'MSCL license' }, { icon: 'fa-building', label: 'Size limits' }] },
            lead: 'No revenue limit',
        },
        cost: {
            text: 'Free under those limits, on a server you run. Paid plans above them.',
            figure: { kind: 'price', value: 'Free', unit: 'under the limits' },
        },
        memory: {
            text: 'Those sizes are for Directus alone, with 1 vCPU for each 2 GB. The database runs apart.',
            figure: { kind: 'sticks', gb: 0.5, of: 4, caption: '512 MB at least, 2 × 2 GB recommended' },
            lead: 'Lighter',
        },
        // Measured on the same server : directus-benchmark.content.ts
        speed: { ...DIRECTUS_SPEED.them, us: DIRECTUS_SPEED.us },
    }),
    xano: board('Xano', {
        freedom: {
            text: 'Its own Postgres, managed by Xano. You build logic in a visual function stack.',
            figure: { kind: 'logos', groups: [{ label: 'Its database', logos: ['postgresql'] }, { label: 'Your logic', logos: [], more: 'Visual function stack' }] },
            lead: 'More choice',
        },
        features: {
            text: 'A managed backend : database, REST API builder, visual logic and an MCP server.',
            figure: {
                kind: 'icons',
                items: [
                    { icon: 'fa-database', label: 'Database' },
                    { icon: 'fa-plug', label: 'API builder' },
                    { icon: 'fa-diagram-project', label: 'Visual logic' },
                    { icon: 'fa-robot', label: 'MCP server' },
                ],
            },
        },
        lockIn: {
            text: 'Hosted by Xano. Self-hosting comes with the Custom plan.',
            figure: { kind: 'icons', items: [{ icon: 'fa-cloud', label: 'Hosted by Xano' }] },
            lead: 'Self-hosted',
        },
        cost: {
            text: 'Billed yearly : Essential $85 a month, Pro $224 a month. The free plan allows 10 requests per 20 seconds.',
            figure: { kind: 'price', value: '$85', unit: 'a month, Essential' },
        },
    }),
    firebase: board('Firebase', {
        freedom: {
            text: 'Cloud Firestore, Realtime Database, and PostgreSQL through Cloud SQL. Cloud Functions in JavaScript, TypeScript or Python, Dart experimental.',
            figure: {
                kind: 'logos',
                groups: [
                    { label: 'Databases of Google', logos: ['postgresql'], more: 'Firestore, Realtime Database' },
                    { label: 'Functions', logos: ['javascript', 'typescript', 'python'] },
                ],
            },
            lead: 'More choice',
        },
        features: {
            text: 'The app platform of Google : databases, sign-in, file storage, functions, hosting and more.',
            figure: {
                kind: 'icons',
                items: [
                    { icon: 'fa-database', label: 'Databases' },
                    { icon: 'fa-user-lock', label: 'Sign-in' },
                    { icon: 'fa-folder-open', label: 'File storage' },
                    { icon: 'fa-code', label: 'Functions' },
                    { icon: 'fa-globe', label: 'Hosting' },
                ],
            },
        },
        lockIn: {
            text: 'It runs on Google Cloud, and your data lives in the databases of Google.',
            figure: { kind: 'icons', items: [{ icon: 'fa-cloud', label: 'Google Cloud' }] },
            lead: 'Any server, any cloud',
        },
        cost: {
            text: 'The Spark plan costs nothing, within its limits. On the Blaze plan you pay as you go, so the bill moves with use.',
            figure: { kind: 'price', value: 'Pay as you go', unit: 'Blaze plan' },
            lead: 'Known in advance',
        },
    }),
};

export const COMPARE_PAGES: Record<string, TopicPage> = {
    index: {
        path: '/compare',
        name: 'Compare',
        metaTitle: 'API Maker vs Supabase, Hasura, Firebase and Other Backends',
        metaDescription: 'API Maker compared with Supabase, Hasura, PostgREST, DreamFactory, Directus, Xano and Firebase : open source, your databases, your servers.',
        chip: CHIP,
        title: 'Compare API Maker',
        answer: `API Maker is a self-hosted backend engine, free and open source : secure REST APIs for ${listWords(OPEN_SOURCE.databases)}, `
            + `your own code in ${OPEN_SOURCE.languages}, and the APIs of Supabase. It works on the databases you already have, with no bill `
            + 'per request. Each page below compares it with another backend tool.',
        checked: `Facts about other products come from their own pages, read on ${CHECKED}. Products change : check their pages before you decide.`,
        factsTitle: 'API Maker at a glance',
        facts: AM_FACTS,
        actions: TRY_ACTIONS,
        sections: [
            {
                kind: 'cards',
                title: 'Pick a',
                accent: 'comparison',
                intro: 'The badges say where API Maker gives you more, as each comparison shows it.',
                cards: Object.keys(COMPETITORS).map(slug => ({
                    icon: 'fa-scale-balanced',
                    mark: COMPETITORS[slug].name.charAt(0),
                    title: `API Maker vs ${COMPETITORS[slug].name}`,
                    text: COMPETITORS[slug].text,
                    path: `/compare/${slug}`,
                    leads: leadsOf(BOARDS[slug]),
                })),
            },
            {
                kind: 'cards',
                title: 'Around',
                accent: 'Supabase',
                intro: 'Supabase against the backends people weigh it with, and API Maker as the third option.',
                cards: SUPABASE_COMPARE_CARDS,
            },
            board(),
            {
                kind: 'table',
                title: 'Side by',
                accent: 'side',
                rowTitle: 'Product',
                columns: ['Databases', 'Your server code', 'Where it runs', 'License and price'],
                rows: [
                    { label: 'API Maker', values: [AM_DATABASES, AM_LANGUAGES, AM_HOSTING, `Open source (${OPEN_SOURCE.license}). Enterprise on ${MARKETPLACE_WORDS}`], logos: [AM_DB_LOGOS, AM_LANG_LOGOS] },
                    { label: 'Supabase', values: ['Postgres', 'TypeScript (Deno)', 'Hosted by Supabase, or your servers', 'Open source (Apache-2.0). Free and paid hosted plans'], logos: [['postgresql'], ['typescript']] },
                    { label: 'Hasura', values: ['PostgreSQL, MongoDB, ClickHouse, SQL Server and more by connectors', 'Connector SDKs in TypeScript, Python and Go', 'Hasura DDN, or the open source engine', 'Open source engine. Free and paid DDN plans'], logos: [['postgresql', 'mongodb', 'sqlserver'], ['typescript', 'python', 'go']] },
                    { label: 'PostgREST', values: ['PostgreSQL', 'Inside the database', 'Your servers', 'Open source (MIT)'], logos: [['postgresql']] },
                    { label: 'DreamFactory', values: ['30+ data sources', 'Node.js, PHP, Python', 'Your servers', 'An Apache-2.0 edition and paid plans'], logos: [[], ['nodejs', 'php', 'python']] },
                    { label: 'Directus', values: ['SQL databases', 'Extensions', 'Your servers, on every plan', 'MSCL license, free under revenue and staff limits'] },
                    { label: 'Xano', values: ['Postgres', 'A visual function stack', 'Hosted by Xano. Self-hosting on the Custom plan', 'Free and paid plans'], logos: [['postgresql']] },
                    { label: 'Firebase', values: ['Firestore, Realtime Database, Cloud SQL for PostgreSQL', 'JavaScript, TypeScript, Python (Dart experimental)', 'Google Cloud', 'A no-cost plan and a pay as you go plan'], logos: [['postgresql'], ['javascript', 'typescript', 'python']] },
                ],
            },
            TRY_IT,
        ],
        video: V_WHAT_IS_API_MAKER,
        faqs: [
            {
                q: 'Is there a self-hosted alternative to Supabase or Firebase?',
                a: `API Maker : a backend engine that runs on your own servers, free and open source. It answers Supabase's APIs, and gives every table of ${listWords(OPEN_SOURCE.databases)} secure REST APIs, with your logic in ${OPEN_SOURCE.languages}.`,
            },
            {
                q: 'Is API Maker open source?',
                a: `Yes, under the ${OPEN_SOURCE.licenseName}. What you build with it is yours : custom APIs, hooks, schemas and settings are files in your own Git repository, and your data stays in your databases. ${ENTERPRISE.name}, closed source, is sold on ${MARKETPLACE_WORDS}.`,
            },
        ],
        related: [
            { label: 'Supabase alternative', path: '/supabase-alternative', text: 'The open source, drop-in replacement for Supabase', icon: 'fa-right-left' },
            compare('supabase'),
            compare('hasura'),
            TOOLS_GUIDE,
            GENERATED_APIS_LINK,
        ],
    },

    ...SUPABASE_COMPARE_PAGES,

    supabase: {
        path: '/compare/supabase',
        name: 'Supabase',
        parent: PARENT,
        metaTitle: 'API Maker vs Supabase : Same APIs, Benchmarked, Open Source',
        metaDescription: SUPABASE_BENCH_META,
        chip: CHIP,
        title: 'API Maker vs Supabase',
        answer: 'API Maker answers Supabase\'s APIs, so a Supabase app moves to it with one import, and it is open source under Apache-2.0, like '
            + `Supabase. Then it adds REST APIs for ${listWords(OPEN_SOURCE.databases.slice(1))}, hooks, schedulers, cached answers and a security `
            + `report of your code. ${SUPABASE_BENCH_ANSWER}`,
        checked: checked('Supabase'),
        factsTitle: 'API Maker at a glance',
        facts: AM_FACTS,
        actions: TRY_ACTIONS,
        // The board, then the benchmark (supabase-benchmark.content.ts), the features, and how it was measured
        sections: [
            { ...BOARDS['supabase'], id: 'in-plain-words', nav: { label: 'In plain words', icon: 'fa-comments' } },
            SUPABASE_BENCH.headline,
            SUPABASE_BENCH.race,
            SUPABASE_BENCH.paths,
            SUPABASE_BENCH.memory,
            SUPABASE_BENCH.sweep,
            SUPABASE_BENCH.restOnly,
            {
                kind: 'table',
                id: 'features',
                nav: { label: 'Features', icon: 'fa-table-list' },
                title: 'Side by',
                accent: 'side',
                rowTitle: 'Topic',
                columns: ['API Maker', 'Supabase'],
                rows: [
                    { label: 'What it is', values: ['A self-hosted backend engine, open source', 'A Postgres development platform, hosted or self-hosted'] },
                    { label: 'Databases', values: [AM_DATABASES, 'A Postgres database for each project'], logos: [AM_DB_LOGOS, ['postgresql']] },
                    { label: 'APIs', values: ['Supabase\'s REST, Auth, Storage, Realtime, Edge Functions and GraphQL. And REST for every table, with related rows in one call and streams', 'REST (PostgREST) and GraphQL (pg_graphql)'] },
                    { label: 'A public API', values: ['Needs nothing in the request', 'Every request carries the apikey header (the publishable key)'] },
                    { label: 'Cached answers', values: ['Built in : one switch per table, kept in Redis and cleared when a row changes', 'Not built in : every read goes to PostgreSQL'] },
                    { label: 'Your server code', values: [`Your Edge Functions, in Deno. Custom APIs and hooks in ${AM_LANGUAGES}. Lean TypeScript runs inside the API Maker process`, 'Edge Functions in TypeScript (Deno), and SQL functions called through /rest/v1/rpc'], logos: [AM_LANG_LOGOS, ['typescript']] },
                    { label: 'Sign-in of your users', values: ['Supabase Auth : passwords, magic links, SMS codes, OAuth, SAML, passkeys, MFA. Or your users table, Google, Azure AD, AWS Cognito', 'Email, magic link, phone, social providers, SAML, multi-factor'] },
                    { label: 'Access rules', values: [AM_ACCESS, 'Postgres Row Level Security'] },
                    { label: 'Realtime', values: ['Supabase Realtime : database changes, broadcast, presence. And WebSocket events of API Maker', 'Database changes, broadcast and presence'] },
                    { label: 'File storage', values: ['Supabase Storage : buckets, signed URLs, image transformations, in a folder or your own S3 bucket', 'S3-compatible storage with a CDN and image transformations'] },
                    { label: 'Client libraries', values: ['supabase-js and Supabase\'s SDKs ; api-maker-client in 8 languages starts the engine', 'SDKs for JavaScript, Flutter, Swift, Python, C# and Kotlin'] },
                    { label: 'Vectors', values: ['pgvector, through REST and RPC', 'pgvector'] },
                    { label: 'AI tools', values: [AM_AI, 'AI assistant and an MCP server'] },
                    { label: 'HTTPS', values: [`Caddy or Nginx in front. ${ENTERPRISE.name} ends TLS in its own process, as in the benchmark`, 'Caddy in a container of its own, in front of the Envoy gateway'] },
                    { label: 'On the server', values: ['API Maker, Redis and your database. A sandbox container starts when code needs one', '11 containers by default, 12 with Caddy'] },
                    { label: 'Self-hosting', values: ['This is the product : it runs on your machines', 'Docker Compose : one project, community support. No branching, managed backups or Management API'] },
                    { label: 'Source', values: [AM_SOURCE, 'Open source (Apache-2.0)'] },
                    { label: 'Price', values: [AM_PRICE, 'Free plan with limits. Pro from $25 a month, Team from $599 a month'] },
                ],
            },
            theWay([
                ['Your Supabase code, kept',
                    'Change one import, or none : the engine answers on Supabase\'s URL, with your keys, your SQL and your users.'],
                ['Database changes made by other programs, live',
                    'Supabase Realtime reads them from PostgreSQL by logical replication, whoever made them.'],
                ['Similarity search over vectors',
                    'pgvector stays in PostgreSQL : a SQL function does the search, called with supabase.rpc().'],
                ['Database branching',
                    'Try your change on a second database, then ship it as a migration.'],
                WAY_HOSTED,
            ]),
            SUPABASE_BENCH.method,
            SUPABASE_BENCH.runIt,
            why([
                SUPABASE_BENCH_WHY,
                ['fa-right-left', 'Your Supabase app, kept', 'supabase-js, your keys, your SQL, your policies and your users stay.'],
                ['fa-database', 'More than Postgres', `${listWords(OPEN_SOURCE.databases.slice(1))} get REST APIs too, several at once.`],
                ['fa-code-fork', 'Open source', `${OPEN_SOURCE.licenseName}, like Supabase.`],
                ['fa-receipt', 'No meter', 'No bill per user, per request or per gigabyte : you pay for your server.'],
                ['fa-toolbox', 'More built in', 'Hooks, schedulers, cached answers, Git deployment and a security report of your code.'],
            ]),
            TRY_IT,
        ],
        video: V_API_MAKER_VS_SUPABASE,
        faqs: [
            {
                q: 'Is API Maker a Supabase alternative?',
                a: 'Yes, and a drop-in one : it answers Supabase\'s APIs, so an app keeps supabase-js and its database, on your own server. It is free and open source.',
            },
            ...SUPABASE_BENCH_FAQS,
            {
                q: 'Does API Maker work with PostgreSQL?',
                a: 'Yes. Add the connection string, create an instance, and every table of the database gets REST APIs, with your own logic in hooks and custom APIs.',
            },
            {
                q: 'Is API Maker open source like Supabase?',
                a: `Yes. API Maker is open source under the ${OPEN_SOURCE.licenseName}, like Supabase. ${ENTERPRISE.name}, closed source, is sold on ${MARKETPLACE_WORDS}.`,
            },
            {
                q: 'Does API Maker have realtime updates?',
                a: 'Yes. A project from Supabase keeps Supabase Realtime : database changes read from PostgreSQL whoever made them, broadcast and presence. API Maker\'s own WebSockets tell clients after each successful call, and carry your own events.',
            },
        ],
        sources: [
            { label: 'Supabase pricing', url: 'https://supabase.com/pricing' },
            { label: 'Supabase features', url: 'https://supabase.com/docs/guides/getting-started/features' },
            { label: 'Self-hosting Supabase', url: 'https://supabase.com/docs/guides/self-hosting' },
            { label: 'Self-hosting Supabase with Docker', url: 'https://supabase.com/docs/guides/self-hosting/docker' },
            { label: 'Supabase on GitHub', url: 'https://github.com/supabase/supabase' },
        ],
        related: [
            { label: 'Supabase alternative', path: '/supabase-alternative', text: 'The open source, drop-in replacement : every part', icon: 'fa-right-left' },
            { label: 'Move from Supabase', path: '/supabase-alternative/migrate', text: 'One command each way, a restore point first', icon: 'fa-right-left' },
            { label: 'Benchmarks', path: '/benchmarks', text: 'API Maker alone on servers of 1 to 8 vCPUs, with the raw output', icon: 'fa-gauge-high' },
            { label: 'Supabase Compatible Projects', path: '/supabase-compatible-projects', text: 'Zola, Grida, Atomic CRM and Midday on API Maker : their own tests, measured on a small machine', icon: 'fa-plug' },
        ],
        markdown: true,
        jsonLd: [{ ...SUPABASE_BENCH_DATASET, license: BENCH_LICENSE.url }],
        dataLicense: BENCH_LICENSE,
    },

    hasura: {
        path: '/compare/hasura',
        name: 'Hasura',
        parent: PARENT,
        metaTitle: 'Hasura Alternative for REST APIs: API Maker vs Hasura',
        metaDescription: HASURA_BENCH_META,
        chip: CHIP,
        title: 'Hasura alternative : API Maker vs Hasura',
        answer: `API Maker is an open source alternative to Hasura when your apps call REST. It builds REST APIs for every table of ${listWords(OPEN_SOURCE.databases)} `
            + 'and runs your business logic beside them, on your own server. One call can bring related rows too, and nothing you pay '
            + `grows with your data models. ${HASURA_BENCH_ANSWER}`,
        checked: checked('Hasura'),
        factsTitle: 'API Maker at a glance',
        facts: AM_FACTS,
        actions: TRY_ACTIONS,
        // The board, then the benchmark (hasura-benchmark.content.ts), the features, and how it was measured
        sections: [
            { ...BOARDS['hasura'], id: 'in-plain-words', nav: { label: 'In plain words', icon: 'fa-comments' } },
            HASURA_BENCH.headline,
            HASURA_BENCH.race,
            HASURA_BENCH.paths,
            HASURA_BENCH.memory,
            HASURA_BENCH.sweep,
            HASURA_BENCH.heldBack,
            {
                kind: 'table',
                id: 'features',
                nav: { label: 'Features', icon: 'fa-table-list' },
                title: 'Side by',
                accent: 'side',
                intro: 'Hasura v2 is the open source GraphQL Engine you run with Docker Compose. The v3 engine is the open source engine of Hasura DDN.',
                rowTitle: 'Topic',
                columns: ['API Maker', 'Hasura v2, open source', 'Hasura v3 engine'],
                rows: [
                    { label: 'What it is', values: ['A self-hosted backend engine', 'A GraphQL engine over your databases', 'The engine of Hasura DDN, with connectors'] },
                    { label: 'APIs', values: ['REST for every table, with filters, field selection and related rows in one call', 'GraphQL. Saved queries can also be REST endpoints', 'GraphQL, plus JSON:API and SQL'] },
                    {
                        label: 'Databases',
                        values: [AM_DATABASES, 'PostgreSQL, SQL Server and more. MongoDB, MySQL, MariaDB and Oracle only on Hasura Cloud or Self-Hosted Enterprise', 'PostgreSQL, MongoDB, SQL Server, ClickHouse and more, by connectors'],
                        logos: [AM_DB_LOGOS, ['postgresql', 'sqlserver'], ['postgresql', 'mongodb', 'sqlserver']],
                    },
                    { label: 'MongoDB', values: ['Reads and writes : inserts, updates and deletes', 'Hasura Cloud or Self-Hosted Enterprise only, for queries only', 'Reads only : its connector makes no insert, update or delete'] },
                    { label: 'Cached answers', values: ['Built in : one switch per table, kept in Redis', 'Hasura Cloud Professional or Enterprise, and Self-Hosted Enterprise only', 'Not in the open source engine'] },
                    {
                        label: 'Your own code',
                        values: [`${AM_LANGUAGES}. It runs in API Maker’s own process or in a sandbox`, 'Actions : a web service you write, host and keep running, which Hasura calls', 'Lambda connectors in TypeScript, Python or Go'],
                        logos: [AM_LANG_LOGOS, [], ['typescript', 'python', 'go']],
                    },
                    { label: 'Before and after an API', values: ['Pre and post hooks, in code', 'No hooks on its generated APIs : permissions, Actions and event triggers instead', 'Engine plugins'] },
                    { label: 'Row rules', values: ['Pre hooks : any rule, in code', 'Permission filters on session variables', 'Permission filters on session variables'] },
                    { label: 'Sign-in of your users', values: [AM_SIGN_IN, 'JWT, or a webhook you write', 'JWT, a webhook, or no auth'] },
                    { label: 'HTTPS', values: [`Caddy or Nginx in front. ${ENTERPRISE.name} : its own web server, Let’s Encrypt certificates, kernel TLS`, 'A proxy in front of it (Caddy here)', 'A proxy in front of it'] },
                    { label: 'Its own data', values: ['SQLite inside API Maker, or MongoDB', 'A PostgreSQL database for its metadata', 'Metadata files, built by the DDN CLI'] },
                    { label: 'Install', values: ['One command : npm, Docker or Launchpad', 'Docker Compose, plus a proxy for HTTPS', 'The DDN CLI and a Hasura account'] },
                    { label: 'Source', values: [AM_SOURCE, 'Open source (Apache-2.0)', 'Open source engine (Apache-2.0)'] },
                    { label: 'Price', values: [AM_PRICE, 'Free', 'The engine is free. Hasura DDN : a free plan, Base from $5 and Advanced from $30 per active model a month'] },
                ],
            },
            theWay([
                WAY_GRAPHQL,
                ['Event triggers',
                    'Post hooks run your code after each write through the API. For changes made by other programs, a scheduler checks for them.'],
                ['Live updates for clients',
                    'WebSockets : a client subscribes to APIs, tables or your own events, and is told after each successful call through API Maker.'],
                wayOtherSource('ClickHouse'),
                WAY_HOSTED,
            ]),
            HASURA_BENCH.method,
            HASURA_BENCH.limits,
            HASURA_BENCH.runIt,
            why([
                HASURA_BENCH_WHY,
                ['fa-plug', 'Plain REST', 'HTTP and JSON that every client understands, ready once you connect your database.'],
                ['fa-database', 'REST on SQL and MongoDB', `${listWords(OPEN_SOURCE.databases)}, all with the same response format.`],
                ['fa-code', 'Logic in code', `Hooks and custom APIs in ${OPEN_SOURCE.languages}, live on save.`],
                ['fa-code-fork', 'Open source, no price per model', 'Add tables and databases without adding to a bill.'],
                ['fa-toolbox', 'More than APIs', 'Schedulers, events, logs and Git deployment come with it.'],
            ]),
            TRY_IT,
        ],
        video: V_API_MAKER_VS_HASURA,
        faqs: [
            {
                q: 'Is there a REST alternative to Hasura?',
                a: 'API Maker : REST APIs for every table of your database, with access rules, hooks and custom APIs, on your own server. It is free and open source.',
            },
            ...HASURA_BENCH_FAQS,
            {
                q: 'Does API Maker support GraphQL?',
                a: 'Its own APIs are REST : one call picks fields, brings related rows and filters on fields of related tables. On PostgreSQL with pg_graphql, its Supabase-compatible /graphql/v1 answers GraphQL.',
            },
        ],
        sources: [
            { label: 'Hasura pricing', url: 'https://hasura.io/pricing' },
            { label: 'Databases of Hasura v2', url: 'https://hasura.io/docs/2.0/databases/overview/' },
            { label: 'MongoDB in Hasura v2', url: 'https://hasura.io/docs/2.0/databases/mongodb/index/' },
            { label: 'Caching in Hasura v2', url: 'https://hasura.io/docs/2.0/caching/overview/' },
            { label: 'Actions in Hasura v2', url: 'https://hasura.io/docs/2.0/actions/overview/' },
            { label: 'RESTified endpoints of Hasura v2', url: 'https://hasura.io/docs/2.0/restified/overview/' },
            { label: 'Self-hosting Hasura v3', url: 'https://hasura.io/docs/3.0/deployment/self-hosted/docker-compose-simple/' },
            { label: 'The MongoDB connector of Hasura', url: 'https://github.com/hasura/ndc-mongodb' },
            { label: 'Hasura on GitHub', url: 'https://github.com/hasura/graphql-engine' },
        ],
        related: [
            { label: 'Benchmarks', path: '/benchmarks', text: 'API Maker alone on servers of 1 to 8 vCPUs, with the raw output', icon: 'fa-gauge-high' },
            { label: 'REST API for MongoDB', path: '/rest-api/mongodb', text: 'Secure REST APIs for every collection of your database', icon: 'fa-leaf' },
            compare('supabase'),
            GENERATED_APIS_LINK,
        ],
        markdown: true,
        jsonLd: [{ ...HASURA_BENCH_DATASET, license: BENCH_LICENSE.url }],
        dataLicense: BENCH_LICENSE,
    },

    postgrest: {
        path: '/compare/postgrest',
        name: 'PostgREST',
        parent: PARENT,
        metaTitle: 'PostgREST Alternative: API Maker vs PostgREST',
        metaDescription: 'A PostgREST alternative : REST APIs on PostgreSQL, MySQL, MariaDB and MongoDB, your own code, access control and an admin panel. Open source.',
        chip: CHIP,
        title: 'PostgREST alternative : API Maker vs PostgREST',
        answer: 'PostgREST is a small open source server that turns a PostgreSQL database into a REST API. API Maker is an open source, '
            + `self-hosted backend engine : REST APIs on ${listWords(OPEN_SOURCE.databases)}, plus business logic in code, access control and an `
            + 'admin panel, so you do not build the rest of the backend yourself. A project from Supabase even keeps PostgREST\'s grammar at /rest/v1.',
        checked: checked('PostgREST'),
        factsTitle: 'API Maker at a glance',
        facts: AM_FACTS,
        actions: TRY_ACTIONS,
        sections: [
            BOARDS['postgrest'],
            {
                kind: 'table',
                title: 'Side by',
                accent: 'side',
                rowTitle: 'Topic',
                columns: ['API Maker', 'PostgREST'],
                rows: [
                    { label: 'What it is', values: ['A self-hosted backend engine with an admin panel', 'A web server for a REST API over an existing database'] },
                    { label: 'Databases', values: [AM_DATABASES, 'PostgreSQL'], logos: [AM_DB_LOGOS, ['postgresql']] },
                    { label: 'Rules and validation', values: ['Schemas in TypeScript, hooks and custom APIs, beside your database constraints', 'Constraints and permissions inside the database'] },
                    { label: 'Sign-in', values: [AM_SIGN_IN, 'JSON Web Tokens. Database roles decide access'] },
                    { label: 'Your server code', values: [AM_LANGUAGES, 'Lives in the database, not in the server'], logos: [AM_LANG_LOGOS, []] },
                    { label: 'API documentation', values: [`Request code and TypeScript types, in the admin panel. ${ENTERPRISE.name} adds OpenAPI for each API user`, 'OpenAPI'] },
                    { label: 'Source', values: [AM_SOURCE, 'Open source (MIT)'] },
                    { label: 'Price', values: [AM_PRICE, 'Free'] },
                ],
            },
            theWay([
                ['A small, single-purpose server',
                    'API Maker does more on purpose. Sign-in, caching, logs, schedulers and deployment come with it, so you don’t wire them up.'],
                ['Rules inside the database',
                    'Your constraints and triggers still apply. Rules about who is calling go into groups and pre hooks.'],
                WAY_FREE,
            ]),
            why([
                ['fa-database', 'More than PostgreSQL', `${listWords(OPEN_SOURCE.databases.slice(1))} get REST APIs too. ${ENTERPRISE.name} adds ${listWords(ENTERPRISE.databases.slice(0, 2))}.`],
                ['fa-code', 'Logic in code', `Call other services, run schedulers and send events from the backend, in ${OPEN_SOURCE.languages}.`],
                ['fa-shield-halved', 'Access control ready', 'Tokens, API users and groups for APIs, tables and fields, with a security report on your code.'],
                ['fa-toolbox', 'Everything around the API', 'Admin panel, logs, caching and Git deployment, with nothing more to build.'],
            ]),
            TRY_IT,
        ],
        video: V_WHAT_IS_API_MAKER,
        faqs: [
            {
                q: 'Can API Maker replace PostgREST?',
                a: 'Yes. Every PostgreSQL table gets API Maker\'s own REST APIs, with their own URLs and query syntax, and a project from Supabase keeps PostgREST\'s grammar at /rest/v1. You gain other databases, your own code, access groups and tools.',
            },
            {
                q: 'Are my PostgreSQL constraints still enforced with API Maker?',
                a: 'Yes. API Maker writes to your PostgreSQL database, so its constraints stay in force. You can add schema rules and hooks on top.',
            },
        ],
        sources: [
            { label: 'PostgREST on GitHub', url: 'https://github.com/PostgREST/postgrest' },
            { label: 'PostgREST documentation', url: 'https://postgrest.org/en/stable/' },
        ],
        related: [
            { label: 'REST API for PostgreSQL', path: '/rest-api/postgresql', text: 'Secure REST APIs for every table of your database', icon: 'fa-database' },
            compare('supabase'),
            compare('hasura'),
            GENERATED_APIS_LINK,
        ],
    },

    dreamfactory: {
        path: '/compare/dreamfactory',
        name: 'DreamFactory',
        parent: PARENT,
        metaTitle: 'DreamFactory Alternative: API Maker vs DreamFactory',
        metaDescription: 'Two self-hosted ways to get REST APIs from your databases : API Maker and DreamFactory. Data sources, code, sign-in, license and price compared.',
        chip: CHIP,
        title: 'DreamFactory alternative : API Maker vs DreamFactory',
        answer: `API Maker is an open source, self-hosted alternative to DreamFactory. It generates REST APIs on ${listWords(OPEN_SOURCE.databases)} `
            + `and runs your code in ${OPEN_SOURCE.languages}, with no plan to buy. ${ENTERPRISE.name} adds ${listWords(ENTERPRISE.databases.slice(0, 2))} `
            + `and code in ${listWords(ENTERPRISE.languages)}.`,
        checked: checked('DreamFactory'),
        factsTitle: 'API Maker at a glance',
        facts: AM_FACTS,
        actions: TRY_ACTIONS,
        sections: [
            BOARDS['dreamfactory'],
            {
                kind: 'table',
                title: 'Side by',
                accent: 'side',
                rowTitle: 'Topic',
                columns: ['API Maker', 'DreamFactory'],
                rows: [
                    { label: 'What it is', values: ['A self-hosted backend engine', 'A self-hosted platform that generates REST APIs'] },
                    { label: 'Data sources', values: [AM_DATABASES, '30+, among them SQL Server, Oracle, Snowflake, MySQL, PostgreSQL, MongoDB and SAP HANA'], logos: [AM_DB_LOGOS, ['sqlserver', 'oracle', 'mysql', 'postgresql', 'mongodb']] },
                    { label: 'Your server code', values: [AM_LANGUAGES, 'Scripting in Node.js, PHP and Python'], logos: [AM_LANG_LOGOS, ['nodejs', 'php', 'python']] },
                    { label: 'Sign-in', values: [AM_SIGN_IN, 'OAuth, Active Directory, LDAP, OpenID and SAML'] },
                    { label: 'Access rules', values: [AM_ACCESS, 'Role-based access control'] },
                    { label: 'AI tools', values: [AM_AI, 'MCP server'] },
                    { label: 'Source', values: [AM_SOURCE, 'An Apache-2.0 edition (PostgreSQL connector) and commercial plans'] },
                    { label: 'Price', values: [AM_PRICE, 'Linux Lite $1,500 a month, Professional $4,000 a month, Docker and Kubernetes on request'] },
                ],
            },
            theWay([
                wayOtherSource('Snowflake or SAP HANA'),
                WAY_ENTERPRISE_SIGN_IN,
            ]),
            why([
                ['fa-code-fork', 'Open source', `${OPEN_SOURCE.licenseName} : no plan to buy, no bill per request or per user.`],
                ['fa-code', 'Real code, not just scripts', `Hooks, custom APIs, schedulers and events in ${OPEN_SOURCE.languages}, live on save.`],
                ['fa-vial', 'A real place to develop', 'API Testing and a test runner with mocks and coverage, in the admin panel.'],
                ['fa-toolbox', 'Operations included', 'Schedulers, logs and Git deployment in one product.'],
            ]),
            TRY_IT,
        ],
        video: V_WHAT_IS_API_MAKER,
        faqs: [
            {
                q: 'Is API Maker a DreamFactory alternative?',
                a: `Yes. ${listWords(OPEN_SOURCE.databases)} get REST APIs at once, and ${ENTERPRISE.name} adds ${listWords(ENTERPRISE.databases)}. For another source, connect from a custom API with its package.`,
            },
        ],
        sources: [
            { label: 'DreamFactory products', url: 'https://www.dreamfactory.com/products' },
            { label: 'DreamFactory pricing', url: 'https://www.dreamfactory.com/pricing' },
            { label: 'Installing DreamFactory', url: 'https://docs.dreamfactory.com/getting-started/installing-dreamfactory/' },
            { label: 'DreamFactory on GitHub', url: 'https://github.com/dreamfactorysoftware/dreamfactory' },
        ],
        related: [compare('hasura'), compare('directus'), compare('supabase'), GENERATED_APIS_LINK],
    },

    directus: {
        path: '/compare/directus',
        name: 'Directus',
        parent: PARENT,
        metaTitle: 'Directus Alternative: API Maker vs Directus, Benchmarked',
        metaDescription: DIRECTUS_BENCH_META,
        chip: CHIP,
        title: 'Directus alternative : API Maker vs Directus',
        answer: 'API Maker is an open source alternative to Directus for teams who build a backend, not only edit data : REST APIs on '
            + `${listWords(OPEN_SOURCE.databases)}, business logic in ${OPEN_SOURCE.languages}, free whatever the size of your organization. `
            + DIRECTUS_BENCH_ANSWER,
        checked: checked('Directus'),
        factsTitle: 'API Maker at a glance',
        facts: AM_FACTS,
        actions: TRY_ACTIONS,
        // The board, then the benchmark (directus-benchmark.content.ts), the features, and how it was measured
        sections: [
            { ...BOARDS['directus'], id: 'in-plain-words', nav: { label: 'In plain words', icon: 'fa-comments' } },
            DIRECTUS_BENCH.headline,
            DIRECTUS_BENCH.race,
            DIRECTUS_BENCH.paths,
            DIRECTUS_BENCH.memory,
            DIRECTUS_BENCH.sweep,
            DIRECTUS_BENCH.tries,
            DIRECTUS_BENCH.install,
            {
                kind: 'table',
                id: 'features',
                nav: { label: 'Features', icon: 'fa-table-list' },
                title: 'Side by',
                accent: 'side',
                rowTitle: 'Topic',
                columns: ['API Maker', 'Directus'],
                rows: [
                    { label: 'What it is', values: ['A backend engine for developers', 'APIs and a data studio on a SQL database'] },
                    { label: 'APIs for every table', values: ['REST : get all, get by id, insert, update, delete, count, distinct, aggregate, stream and more. Filters, field selection and related rows in one call', 'REST at /items/<collection>, and GraphQL'] },
                    { label: 'Databases', values: [`${AM_DATABASES}. Several at once`, 'One SQL database a project : PostgreSQL, MySQL, MariaDB, SQLite, SQL Server, Oracle, CockroachDB'], logos: [AM_DB_LOGOS, ['postgresql', 'mysql', 'mariadb', 'sqlserver', 'oracle']] },
                    { label: 'MongoDB', values: ['Yes, with the same APIs as SQL : measured on this page', 'No : SQL databases only'], logos: [['mongodb'], []] },
                    { label: 'Where its own data lives', values: ['In SQLite inside API Maker : your database holds only your tables', 'In its directus_* tables, inside your database'] },
                    { label: 'Cached answers', values: ['A switch per table or API, kept in Redis and cleared when a row changes through API Maker', 'One switch for every read (CACHE_ENABLED), kept in memory or in Redis'] },
                    { label: 'Your server code', values: [`Custom APIs, hooks, schedulers and events in ${AM_LANGUAGES}. Lean TypeScript runs inside the API Maker process, live on save`, 'Extensions in JavaScript or TypeScript : endpoints, hooks and operations, loaded when Directus starts'], logos: [AM_LANG_LOGOS, ['javascript', 'typescript']] },
                    { label: 'Access rules', values: [AM_ACCESS, 'Policies and permissions. Custom access policies are not in the free Core tier'] },
                    { label: 'Sign-in of your users', values: [AM_SIGN_IN, 'Email and password, and single sign-on drivers. Single sign-on (SAML, OIDC) is not in the free Core tier'] },
                    { label: 'HTTPS', values: [`Caddy or Nginx in front. ${ENTERPRISE.name} : its own web server, with certificates from Let’s Encrypt`, 'Plain HTTP : HTTPS comes from a proxy in front, Caddy on this page'] },
                    { label: 'Realtime', values: ['WebSocket events after successful calls, and events you send', 'WebSocket subscriptions, off by default (WEBSOCKETS_ENABLED)'] },
                    { label: 'File storage', values: ['On PostgreSQL, Supabase Storage : buckets and signed URLs, in a folder or your S3 bucket. Custom APIs take uploads too', 'A file library on local disk, S3, Google Cloud Storage, Azure, Cloudinary or Supabase, with image transformations'] },
                    { label: 'Admin screen', values: ['An admin panel for the people who build the APIs', 'Data Studio : people edit content without code'] },
                    { label: 'AI tools', values: [AM_AI, 'AI assistant in the Studio, and an MCP server'] },
                    { label: 'Restart to the first answer', values: [DIRECTUS_RESTART.us, DIRECTUS_RESTART.them] },
                    { label: 'Self-hosting', values: ['Always', 'On every plan'] },
                    { label: 'Source', values: [AM_SOURCE, 'Monospace Sustainable Core License (MSCL-1.0-GPL)'] },
                    { label: 'Price', values: [AM_PRICE, 'Core, free : 3 Studio seats, 25 collections, 5 flows. The Open Innovation Grant is free under $5M annual revenue and 50 employees. Team from $499 a month, billed yearly'] },
                ],
            },
            theWay([
                WAY_GRAPHQL,
                ['A data studio for non-developers',
                    'Build the screens your team needs as an SSR website, with sign-in and forms.'],
                WAY_FILES,
                WAY_ENTERPRISE_SIGN_IN,
                WAY_FREE,
            ]),
            DIRECTUS_BENCH.method,
            DIRECTUS_BENCH.notes,
            DIRECTUS_BENCH.runIt,
            DIRECTUS_BENCH.output,
            why([
                DIRECTUS_BENCH_WHY,
                ['fa-database', 'SQL and MongoDB together', `Several kinds of database at once. ${ENTERPRISE.name} joins and deep-populates across them.`],
                ['fa-code', 'A backend in code', `${OPEN_SOURCE.languages}, live on save : no extension to build and deploy.`],
                ['fa-building', 'No revenue or staff limits', 'Free and open source, whatever the size of your organization.'],
                ['fa-toolbox', 'Operations included', 'Schedulers, events, logs and Git deployment.'],
            ]),
            TRY_IT,
        ],
        video: V_API_MAKER_VS_DIRECTUS,
        faqs: [
            {
                q: 'Is API Maker a Directus alternative?',
                a: `Yes, for teams who build a backend in code. API Maker gives every table of ${listWords(OPEN_SOURCE.databases)} REST APIs, `
                    + `runs your logic in ${OPEN_SOURCE.languages} on your own server, and is open source with no revenue or staff limits.`,
            },
            ...DIRECTUS_BENCH_FAQS,
            {
                q: 'Can API Maker work on my existing SQL database?',
                a: 'Yes. Add its connection string, create an instance, and every table gets REST APIs. The data stays in your database.',
            },
            {
                q: 'Does API Maker have a data studio like Directus?',
                a: 'It has an admin panel for the people who build the APIs. For people who edit data, build the screens they need as an SSR '
                    + 'website, with sign-in and forms.',
            },
        ],
        sources: [
            { label: 'Directus pricing', url: 'https://directus.com/pricing' },
            { label: 'Directus requirements', url: 'https://directus.com/docs/self-hosting/requirements' },
            { label: 'Directus on GitHub', url: 'https://github.com/directus/directus' },
            { label: 'Directus license', url: 'https://github.com/directus/directus/blob/main/license' },
        ],
        related: [
            { label: 'REST API for MongoDB', path: '/rest-api/mongodb', text: 'Secure REST APIs for every collection of your database', icon: 'fa-database' },
            { label: 'Benchmarks', path: '/benchmarks', text: 'API Maker alone on servers of 1 to 8 vCPUs, with the raw output', icon: 'fa-gauge-high' },
            compare('supabase'),
            GENERATED_APIS_LINK,
        ],
        markdown: true,
        jsonLd: [{ ...DIRECTUS_BENCH_DATASET, license: BENCH_LICENSE.url }],
        dataLicense: BENCH_LICENSE,
    },

    xano: {
        path: '/compare/xano',
        name: 'Xano',
        parent: PARENT,
        metaTitle: 'Xano Alternative, Self-Hosted: API Maker vs Xano',
        metaDescription: 'An open source, self-hosted Xano alternative for developers : business logic in real code, your own databases, no bill per request.',
        chip: CHIP,
        title: 'Xano alternative : API Maker vs Xano',
        answer: 'API Maker is an open source, self-hosted alternative to Xano : every table gets REST APIs without code, your logic is real '
            + `code in ${OPEN_SOURCE.languages}, and everything runs on databases and servers you own.`,
        checked: checked('Xano'),
        factsTitle: 'API Maker at a glance',
        facts: AM_FACTS,
        actions: TRY_ACTIONS,
        sections: [
            BOARDS['xano'],
            {
                kind: 'table',
                title: 'Side by',
                accent: 'side',
                rowTitle: 'Topic',
                columns: ['API Maker', 'Xano'],
                rows: [
                    { label: 'What it is', values: ['A self-hosted backend engine', 'A managed backend platform'] },
                    { label: 'Databases', values: [`Your own : ${AM_DATABASES}`, 'Postgres, managed by Xano'], logos: [AM_DB_LOGOS, ['postgresql']] },
                    { label: 'How you build logic', values: [`Code : ${AM_LANGUAGES}`, 'A visual function stack'], logos: [AM_LANG_LOGOS, []] },
                    { label: 'APIs', values: ['REST, ready for every table', 'REST API builder'] },
                    { label: 'AI tools', values: [AM_AI, 'MCP server'] },
                    { label: 'Hosting', values: [AM_HOSTING, 'Hosted by Xano. Self-hosting on the Custom plan'] },
                    { label: 'Price', values: [AM_PRICE, 'Free plan (10 requests per 20 seconds, 100K records). Billed yearly : Essential $85 a month, Pro $224 a month'] },
                ],
            },
            theWay([
                ['A visual builder',
                    'Connect your database and every table gets APIs without code. Your coding assistant writes the logic with you : every item is a file in Git, with an AGENTS.md.'],
                WAY_HOSTED,
                WAY_FREE,
            ]),
            why([
                ['fa-code', 'Real code, in Git', 'Review, test, debug and roll back your logic like any other software.'],
                ['fa-database', 'Your own databases', `${listWords(OPEN_SOURCE.databases)}. Your data stays where it is today.`],
                ['fa-server', 'Self-hosted from the first day', 'No custom plan to ask for : it runs on your machines.'],
                ['fa-code-fork', 'No bill per request', 'It is free and open source : no bill per request or per user.'],
            ]),
            TRY_IT,
        ],
        video: V_WHAT_IS_API_MAKER,
        faqs: [
            {
                q: 'Can I self-host API Maker?',
                a: 'Yes, that is the only way it runs : on your computer or your own servers, free and open source.',
            },
        ],
        sources: [{ label: 'Xano pricing', url: 'https://www.xano.com/pricing/' }],
        related: [compare('supabase'), compare('firebase'), compare('directus'), GENERATED_APIS_LINK],
    },

    firebase: {
        path: '/compare/firebase',
        name: 'Firebase',
        parent: PARENT,
        metaTitle: 'Firebase Alternative, Self-Hosted: API Maker vs Firebase',
        metaDescription: 'An open source, self-hosted Firebase alternative on SQL or MongoDB : REST APIs, your logic in TypeScript, your own servers, a known cost.',
        chip: CHIP,
        title: 'Firebase alternative : API Maker vs Firebase',
        answer: 'API Maker is an open source, self-hosted alternative to Firebase for apps whose data is in SQL databases or MongoDB that you '
            + `run : secure REST APIs, WebSockets, your logic in ${OPEN_SOURCE.languages} and websites, on your own servers, at a cost you know in advance.`,
        checked: checked('Firebase'),
        factsTitle: 'API Maker at a glance',
        facts: AM_FACTS,
        actions: TRY_ACTIONS,
        sections: [
            BOARDS['firebase'],
            {
                kind: 'table',
                title: 'Side by',
                accent: 'side',
                rowTitle: 'Topic',
                columns: ['API Maker', 'Firebase'],
                rows: [
                    { label: 'What it is', values: ['A self-hosted backend engine', 'An app development platform of Google'] },
                    { label: 'Databases', values: [AM_DATABASES, 'Cloud Firestore, Realtime Database, and Cloud SQL for PostgreSQL through SQL Connect'], logos: [AM_DB_LOGOS, ['postgresql']] },
                    { label: 'Your server code', values: [AM_LANGUAGES, 'Cloud Functions in JavaScript, TypeScript and Python (Dart experimental)'], logos: [AM_LANG_LOGOS, ['javascript', 'typescript', 'python']] },
                    { label: 'Sign-in', values: [AM_SIGN_IN, 'Firebase Authentication'] },
                    { label: 'Files', values: ['On PostgreSQL, Supabase Storage in a folder or your S3 bucket. Custom APIs take uploads too', 'Cloud Storage'] },
                    { label: 'Websites', values: ['Server-rendered pages from the same server', 'Firebase Hosting'] },
                    { label: 'Hosting', values: [AM_HOSTING, 'Google Cloud'] },
                    { label: 'Price', values: [AM_PRICE, 'Spark plan at no cost, Blaze plan pay as you go'] },
                ],
            },
            theWay([
                WAY_FILES,
                WAY_SDK,
                WAY_SIGN_UP,
                WAY_HOSTED,
                WAY_FREE,
            ]),
            why([
                ['fa-database', 'SQL and MongoDB you run', 'Joins, constraints and your existing data, with no move to a new kind of database.'],
                ['fa-lock', 'Data on your servers', 'You decide the country, the network and who can reach it.'],
                ['fa-code-fork', 'Open source', `${OPEN_SOURCE.licenseName} : read the code, run it anywhere.`],
                ['fa-receipt', 'A cost known in advance', 'Free and open source : you pay for your server, not per request.'],
                ['fa-globe', 'Websites included', 'Server-rendered pages next to your data.'],
            ]),
            TRY_IT,
        ],
        video: V_WHAT_IS_API_MAKER,
        faqs: [
            {
                q: 'Is there a self-hosted Firebase alternative?',
                a: 'API Maker : it runs on your own servers and gives the tables of your databases secure REST APIs, with your logic in hooks and custom APIs, WebSockets for events, and files kept in the store you choose.',
            },
        ],
        sources: [
            { label: 'Firebase products', url: 'https://firebase.google.com/products-build' },
            { label: 'Cloud Functions for Firebase', url: 'https://firebase.google.com/docs/functions' },
            { label: 'Firebase pricing', url: 'https://firebase.google.com/pricing' },
        ],
        related: [compare('supabase'), compare('xano'), compare('hasura'), GENERATED_APIS_LINK],
    },
};
