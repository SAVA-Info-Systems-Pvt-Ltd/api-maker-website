import type { TopicAction, TopicFact, TopicLink, TopicPage, TopicRow, TopicSection, TopicSnippet } from './topic-page.types';
import { V_ATOMIC_CRM_ON_API_MAKER } from '../videos/data/videos/atomic-crm-on-api-maker';
import { BENCH_SERVERS } from '../shared/benchmark-data';
import { ENTERPRISE, MARKETPLACE_WORDS, OPEN_SOURCE, PACKAGES } from '../shared/editions';
import { SUPABASE_ANSWERS_COMPARED } from '../shared/datasets/supabase_answers_compared';
import { SUPABASE_PRICING } from '../shared/datasets/supabase_pricing';
import { ANSWERS } from '../shared/datasets-tables';
import { SUPABASE_COMPUTE } from '../shared/supabase-pricing-data';
import { ZOLA } from '../shared/zola-data';
import { SUPABASE_BENCH, SUPABASE_NUMBERS as NUM } from './supabase-benchmark.content';
import {
    CADDY, CADDYFILE, HTTP_CLIENTS, REALTIME_CHOICES, REALTIME_MEASURED, REST_ERRORS, LOVABLE_NAMES, authWalk, checkWalk, cronWalk, functionsWalk, graphqlWalk, localWalk, lovableWalk, mailWalk, migrateWalk, pillarWalk, policiesWalk,
    queuesWalk, realtimeWalk, restWalk, storageWalk, studioWalk,
} from './supabase-alternative.walk';

/*
 * The move from Supabase (/supabase-alternative) : the pillar, then a page for each part of Supabase.
 * Each page answers one search people make about Supabase (its auth, its storage, its price, self-hosting it…) with
 * what API Maker does for it, the code, what is not the same, and its questions.
 *
 * Every word must be true (owner's rule, 16 Dec 2026) :
 * - A fact about API Maker comes from the docs of the move (docs.apimaker.dev/v4/docs/supabase) and from the code of both
 *   editions. The plan of this work lists them : api_maker_be_rust/notes/dropin_replacement_of_supabase_website_and_docs_update_plan.md.
 * - A fact about Supabase comes from its own pages, listed in `sources`, read on CHECKED.
 * - The benchmark of 8 Dec 2026 measured API Maker's own REST APIs against self-hosted Supabase : a page which quotes it
 *   says so, and never says it measured the Supabase-compatible endpoints.
 * - The open source edition is called "API Maker" alone. What only API Maker Enterprise has is said as such.
 */

const DOCS = 'https://docs.apimaker.dev/v4/docs/supabase';
const CHECKED = '29 December 2026';
const PARENT = { name: 'Supabase alternative', path: '/supabase-alternative' };
const CHIP = { icon: 'fa-right-left', label: 'Supabase alternative' };
const CHECKED_TEXT = `Facts about Supabase come from its own pages, read on ${CHECKED}. Products change : check their pages before you decide.`;

// What a page of the cluster links to : its own docs, the move, the start
const docs = (page: string, label = 'Read the docs'): TopicAction => ({ label, icon: 'fa-book', url: `${DOCS}/${page}.html` });
const MOVE: TopicAction = { label: 'Move your project', icon: 'fa-right-left', path: '/supabase-alternative/migrate' };
const PILLAR: TopicAction = { label: 'The whole picture', icon: 'fa-layer-group', path: '/supabase-alternative' };

const SUPABASE_SOURCE = {
    pricing: { label: 'Supabase pricing', url: 'https://supabase.com/pricing' },
    selfHosting: { label: 'Self-hosting Supabase', url: 'https://supabase.com/docs/guides/self-hosting' },
    docker: { label: 'Self-hosting Supabase with Docker', url: 'https://supabase.com/docs/guides/self-hosting/docker' },
    restore: { label: 'Restore a platform project to self-hosted', url: 'https://supabase.com/docs/guides/self-hosting/restore-from-platform' },
    functions: { label: 'Edge Functions limits', url: 'https://supabase.com/docs/guides/functions/limits' },
    authHooks: { label: 'Supabase Auth hooks', url: 'https://supabase.com/docs/guides/auth/auth-hooks' },
    smtp: { label: 'Supabase : send emails with custom SMTP', url: 'https://supabase.com/docs/guides/auth/auth-smtp' },
    phone: { label: 'Supabase phone sign-in', url: 'https://supabase.com/docs/guides/auth/phone-login' },
    rateLimits: { label: 'Supabase Auth rate limits', url: 'https://supabase.com/docs/guides/auth/rate-limits' },
    realtime: { label: 'Realtime limits', url: 'https://supabase.com/docs/guides/realtime/limits' },
    realtimePricing: { label: 'Realtime pricing', url: 'https://supabase.com/docs/guides/realtime/pricing' },
    egress: { label: 'Manage egress usage', url: 'https://supabase.com/docs/guides/platform/manage-your-usage/egress' },
    pausing: { label: 'Project pausing', url: 'https://supabase.com/docs/guides/platform/free-project-pausing' },
    keys: { label: 'Supabase API keys', url: 'https://supabase.com/docs/guides/api/api-keys' },
    storageLimits: { label: 'Storage upload limits', url: 'https://supabase.com/docs/guides/storage/uploads/file-limits' },
    cron: { label: 'Supabase Cron', url: 'https://supabase.com/docs/guides/cron' },
    queues: { label: 'Supabase Queues', url: 'https://supabase.com/docs/guides/queues' },
    graphql: { label: 'Supabase GraphQL', url: 'https://supabase.com/docs/guides/graphql' },
    clients: { label: 'Supabase client libraries', url: 'https://supabase.com/docs/guides/api/rest/client-libs' },
    local: { label: 'Supabase CLI : Docker and native runtimes', url: 'https://supabase.com/docs/guides/local-development/docker-and-native-runtimes' },
    blocks: { label: 'Supabase : navigating regional network blocks', url: 'https://supabase.com/blog/navigating-regional-network-blocks' },
    github: { label: 'Supabase on GitHub', url: 'https://github.com/supabase/supabase' },
};

// ── Pieces every page of the cluster may use ───────────────────────────────────────────────────────────────────

const ONE_LINE: TopicSnippet = {
    title: 'The one line that changes',
    file: 'src/supabase.ts',
    lang: 'ts',
    code: [
        `// before : import { createClient } from '@supabase/supabase-js'`,
        `import { createClient } from '${PACKAGES.client}'`,
        '',
        'const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!)',
        `const { data, error } = await supabase.from('tasks').select('id, title, project:projects(name)').eq('status', 'todo')`,
    ].join('\n'),
    note: 'createClient takes the arguments of supabase-js and gives the same client. The import may also stay as it is : the engine answers on Supabase\'s URL.',
};

const THREE_COMMANDS: TopicSnippet = {
    title: 'The move, in three commands',
    file: 'terminal',
    lang: 'bash',
    code: [
        `npm install ${PACKAGES.client}   # the client, and the engine of this machine`,
        'npx api-maker supabase import --plan        # what the move does ; nothing changes yet',
        'npx api-maker supabase import               # a restore point, api_maker/, a copy of the database',
        'npx api-maker dev                           # the engine, on the ports Supabase used',
    ].join('\n'),
    note: 'npx api-maker supabase restore brings the project back to Supabase, as it was.',
};

const row = (label: string, supabase: string, apiMaker: string): TopicRow => ({ label, values: [supabase, apiMaker] });

// A table "On Supabase / On API Maker"
const sideBySide = (title: string, accent: string, rows: TopicRow[], intro?: string, id?: string): TopicSection => ({
    kind: 'table',
    title,
    accent,
    intro,
    id,
    rowTitle: 'Part',
    columns: ['On Supabase', 'On API Maker'],
    rows,
});

const notSame = (items: string[], intro?: string): TopicSection => ({
    kind: 'list',
    title: 'What is',
    accent: 'not the same',
    intro: intro ?? 'Said plainly, with the way around each one.',
    items,
});

// The part of Supabase each page of the cluster is about : the cards of the pillar, the links between the pages
const PARTS: { slug: string; title: string; text: string; icon: string }[] = [
    { slug: 'rest-api', title: 'Database REST API', text: 'PostgREST\'s grammar at /rest/v1 : selects, embeds, filters, upserts, RPC', icon: 'fa-table' },
    { slug: 'auth', title: 'Auth', text: 'Passwords, magic links, SMS codes, OAuth, SAML, passkeys and MFA at /auth/v1', icon: 'fa-user-lock' },
    { slug: 'emails-and-sms', title: 'Emails and SMS', text: 'The mails and codes of Auth, with your own provider', icon: 'fa-envelope' },
    { slug: 'row-level-security', title: 'Row Level Security', text: 'Your policies, applied by PostgreSQL to every request', icon: 'fa-shield-halved' },
    { slug: 'storage', title: 'Storage', text: 'Buckets, signed URLs, image transformations, TUS and the S3 protocol', icon: 'fa-folder-open' },
    { slug: 'realtime', title: 'Realtime', text: 'Database changes, broadcast and presence, on the same channels', icon: 'fa-tower-broadcast' },
    { slug: 'edge-functions', title: 'Edge Functions', text: 'Your functions as they are, in Deno, at /functions/v1', icon: 'fa-bolt' },
    { slug: 'graphql', title: 'GraphQL', text: 'pg_graphql at /graphql/v1, as the role of the caller', icon: 'fa-diagram-project' },
    { slug: 'cron', title: 'Cron', text: 'pg_cron stays in PostgreSQL, schedulers in code beside it', icon: 'fa-clock' },
    { slug: 'queues', title: 'Queues', text: 'pgmq through rpc(), with a Queues page in the panel', icon: 'fa-inbox' },
    { slug: 'vector', title: 'Vectors', text: 'pgvector columns, and similarity search through RPC', icon: 'fa-braille' },
    { slug: 'studio', title: 'Studio', text: 'The admin panel, with a Supabase section', icon: 'fa-table-columns' },
    { slug: 'local-development', title: 'CLI and local development', text: 'Put npx api-maker in front of the Supabase command', icon: 'fa-terminal' },
    { slug: 'client-libraries', title: 'Client libraries', text: 'supabase-js, Python, Go, Rust, C#, Kotlin, Java, PHP', icon: 'fa-cubes' },
    { slug: 'self-hosted', title: 'Self-hosted', text: 'One program, with PostgreSQL and Redis, on your server', icon: 'fa-server' },
    { slug: 'pricing', title: 'Pricing', text: 'No plan and no meter : you pay for your server', icon: 'fa-tag' },
    { slug: 'compatibility', title: 'Compatibility', text: 'What is done, what is not yet, and the proof', icon: 'fa-list-check' },
    { slug: 'migrate', title: 'Move, and go back', text: 'One command each way, a restore point first', icon: 'fa-right-left' },
    { slug: 'lovable', title: 'Lovable apps', text: 'A Lovable app on a backend of your own', icon: 'fa-heart' },
];

const part = (slug: string): TopicLink => {
    const found = PARTS.find(item => item.slug === slug);
    if (!found) throw new Error(`supabase-alternative.content.ts : no part ${slug}`);
    return { label: found.title, path: `/supabase-alternative/${slug}`, text: found.text, icon: found.icon };
};

const PILLAR_LINK: TopicLink = {
    label: 'Supabase alternative',
    path: '/supabase-alternative',
    text: 'The open source, drop-in replacement : the whole picture',
    icon: 'fa-layer-group',
};
const COMPARE_LINK: TopicLink = {
    label: 'API Maker vs Supabase',
    path: '/compare/supabase',
    text: 'The benchmark on the same server, and every feature side by side',
    icon: 'fa-scale-balanced',
};
// A real Supabase app on API Maker, with its own tests : supabase-compatible-projects.content.ts
const MIDDAY_LINK: TopicLink = {
    label: 'Midday, Supabase compatible',
    path: '/supabase-compatible-projects/midday',
    text: 'A real open source app on API Maker : its own tests passed, both measured',
    icon: 'fa-plug',
};
// The second one, a CRM : atomic-crm.content.ts
const ATOMIC_CRM_LINK: TopicLink = {
    label: 'Atomic CRM, Supabase compatible',
    path: '/supabase-compatible-projects/atomic-crm',
    text: 'An open source CRM on API Maker, 2 import lines changed : tested and measured',
    icon: 'fa-plug',
};

// The four of them
const PROJECTS_LINK: TopicLink = {
    label: 'Supabase Compatible Projects',
    path: '/supabase-compatible-projects',
    text: 'Zola, Grida, Atomic CRM and Midday on API Maker : tested, all measured',
    icon: 'fa-plug',
};
// The third one, a design canvas : grida.content.ts
const GRIDA_LINK: TopicLink = {
    label: 'Grida, Supabase compatible',
    path: '/supabase-compatible-projects/grida',
    text: 'An open source design canvas on API Maker, 24 import lines changed : tested and measured',
    icon: 'fa-plug',
};
// The fourth one, an AI chat on Next.js : zola.content.ts
const ZOLA_LINK: TopicLink = {
    label: 'Zola, Supabase compatible',
    path: '/supabase-compatible-projects/zola',
    text: `An open source AI chat on API Maker, ${ZOLA.change.lines} import lines changed : tested and measured`,
    icon: 'fa-plug',
};

// The benchmark of 8 Dec 2026, as the pages of the move quote it : what was measured, said first
const BENCH_WORDS = `On ${NUM.date}, on two identical servers of ${NUM.vcpus} vCPUs, API Maker's own REST APIs answered ${NUM.readsTimes} times `
    + 'as many requests a second as self-hosted Supabase for a whole table, and every API both serve ran '
    + `${NUM.pairedLow} to ${NUM.pairedHigh} times faster. The run measured API Maker's own APIs, not its Supabase-compatible endpoints.`;

type Duels = Extract<TopicSection, { kind: 'duels' }>;
const HEADLINE = SUPABASE_BENCH.headline as Duels;

// A few measures of the benchmark, with what was measured said in the intro
const measured = (labels: string[], intro: string): TopicSection => ({
    ...HEADLINE,
    id: 'benchmark',
    nav: { label: 'Benchmark', icon: 'fa-gauge-high' },
    intro,
    duels: HEADLINE.duels.filter(duel => labels.includes(duel.label)),
    note: `${HEADLINE.note} API Maker ran as ${ENTERPRISE.name}, on the same engine. Every number, and how it was measured : API Maker vs Supabase.`,
});

// Supabase's own minimum for self-hosting : 4 GB. What such a server costs at Linode, as the benchmarks paid it.
const LINODE_4GB = BENCH_SERVERS.find(server => server.kind === 'shared' && server.ramGB === 4);
if (!LINODE_4GB) throw new Error('supabase-alternative.content.ts : no shared server of 4 GB in the benchmarks');

const EDITIONS_TEXT = `API Maker is free and open source, under the ${OPEN_SOURCE.licenseName}. ${ENTERPRISE.name}, on ${MARKETPLACE_WORDS}, `
    + 'adds what large teams ask for, such as more databases, AI tools and automatic backups.';

// ── The pillar ─────────────────────────────────────────────────────────────────────────────────────────────────

const PILLAR_PAGE: TopicPage = {
    path: '/supabase-alternative',
    name: 'Supabase alternative',
    metaTitle: 'Open Source Supabase Alternative, Drop-in – API Maker',
    metaDescription: 'API Maker answers Supabase\'s APIs on your own server : keep supabase-js, change one import. REST, Auth, Storage, Realtime, Edge Functions. Apache-2.0.',
    chip: CHIP,
    edition: 'open',
    title: 'The open source, drop-in replacement for Supabase',
    answer: 'API Maker answers the APIs of Supabase : REST, Auth, Storage, Realtime, Edge Functions and GraphQL. Your app keeps supabase-js and '
        + 'changes one import, your database keeps its tables, policies and users, and it all runs on your own computer or server. '
        + `It is free and open source, under the ${OPEN_SOURCE.licenseName}. One command moves a project, and one brings it back.`,
    checked: CHECKED_TEXT,
    factsTitle: 'At a glance',
    facts: [
        { icon: 'fa-plug', label: 'Supabase APIs', value: 'REST, Auth, Storage, Realtime, Edge Functions, GraphQL' },
        { icon: 'fa-code', label: 'Your app', value: 'supabase-js, one import changed' },
        { icon: 'fa-vial-circle-check', label: 'Checked', value: '191 tests, run on Supabase first' },
        { icon: 'fa-code-fork', label: 'License', value: `Open source, ${OPEN_SOURCE.license}` },
        { icon: 'fa-server', label: 'Runs on', value: 'Your computer or your server' },
        { icon: 'fa-rotate-left', label: 'Back to Supabase', value: 'One command' },
    ],
    actions: [MOVE, docs('index'), { label: 'Download Launchpad', icon: 'fa-download', path: '/download' }],
    sections: [
        {
            kind: 'code',
            id: 'one-import',
            nav: { label: 'One import', icon: 'fa-code' },
            title: 'One import.',
            accent: 'Your app stays.',
            intro: 'The engine answers on the URL and the keys your .env already has. The frontend, the mobile app, the SQL migrations '
                + 'and the users who signed up do not change.',
            snippets: [ONE_LINE, THREE_COMMANDS],
        },
        pillarWalk(),
        sideBySide('Supabase,', 'part by part', [
            row('Database REST', 'PostgREST, at /rest/v1', 'The same grammar at /rest/v1, answered inside API Maker'),
            row('Auth', 'GoTrue, at /auth/v1', 'The same API on the same auth tables : users keep their passwords'),
            row('Row Level Security', 'Applied by PostgreSQL', 'Applied by PostgreSQL : each request runs as the role of its caller'),
            row('Storage', 'Storage API, its files in S3', 'The same API : the files in a folder or in your own S3 bucket'),
            row('Realtime', 'Realtime server', 'The same channels : database changes, broadcast, presence'),
            row('Edge Functions', 'Deno, on the edge runtime', 'The same files in Deno, on your server'),
            row('Emails and SMS of Auth', 'Your own provider. Its mail server for tests : 2 an hour, to your team', 'Your own provider, set up by one command. None on your computer'),
            row('GraphQL', 'pg_graphql at /graphql/v1', 'pg_graphql at /graphql/v1'),
            row('Cron, Queues, Vault, pgvector', 'Extensions of PostgreSQL', 'They stay in PostgreSQL and work as before'),
            row('Studio', 'Supabase Studio', 'The admin panel of API Maker, with a Supabase section'),
            row('CLI', 'supabase …', 'npx api-maker supabase …'),
            row('Where it runs', 'Supabase\'s cloud, or Docker Compose on your server', 'One program, with PostgreSQL and Redis, on your computer or server'),
            row('License', 'Apache-2.0', 'Apache-2.0'),
        ], 'Each part answers the requests of Supabase\'s SDKs. Its page says what is the same, and what is not.', 'parts-table'),
        {
            kind: 'cards',
            id: 'parts',
            nav: { label: 'Every part', icon: 'fa-layer-group' },
            title: 'Every part of',
            accent: 'Supabase',
            cards: PARTS.map(item => ({ icon: item.icon, title: item.title, text: item.text, path: `/supabase-alternative/${item.slug}` })),
        },
        {
            kind: 'steps',
            id: 'move',
            nav: { label: 'Go live', icon: 'fa-right-left' },
            title: 'From your computer to',
            accent: 'your own server',
            steps: [
                { title: 'Prove it', text: 'Run your own tests against the engine. Shadow mode sends each read to both, and lists every answer which differs.' },
                { title: 'Put it on your server', text: 'The same api_maker folder runs on your Linux server (Ubuntu 22.04, Debian 12 or newer), with PostgreSQL and Redis. New keys, your mail provider, HTTPS in front.' },
                { title: 'Bring the data', text: 'From supabase.com by a dump : rows, users with their passwords, then the files of Storage with one command.' },
                { title: 'Point the app at it', text: 'SUPABASE_URL and the publishable key. The code stays.' },
            ],
        },
        measured(['Read a whole table', 'Memory used at rest', 'CPU busy with no request', 'Restart'],
            `${BENCH_WORDS} Two whole servers, with what each one needs to run.`),
        notSame([
            'Supabase\'s APIs run on PostgreSQL only, as on Supabase.',
            'supabase.com has a small mail server for tests : 2 emails an hour, to your team. Here your own provider sends the emails of Auth from the first one, as it sends the SMS on both. One command writes the function, and on your computer there is nothing to set up.',
            'Edge Functions have no Deno.openKv or Deno.cron. The import report lists any function which uses them.',
            'Branching and the hosted extras of Supabase\'s platform are not there.',
            'A few smaller parts are not there, such as Web3 wallets and the analytics buckets. The page Compatibility names each one.',
        ]),
        {
            kind: 'cards',
            title: 'Why teams',
            accent: 'move',
            cards: [
                { icon: 'fa-code-fork', title: 'Open source', text: `${OPEN_SOURCE.licenseName}, like Supabase. Read the code, run it anywhere.` },
                { icon: 'fa-receipt', title: 'No meter', text: 'No bill per user, per request, per message or per gigabyte. You pay for your server.' },
                { icon: 'fa-feather', title: 'One program, written in Rust', text: 'API Maker, PostgreSQL and Redis, where self-hosted Supabase runs a dozen containers.', path: '/supabase-alternative-in-rust' },
                { icon: 'fa-users', title: 'Same users', text: 'Users stay in auth.users and sign in with their old passwords.' },
                { icon: 'fa-rotate-left', title: 'No risk', text: 'A restore point before the move, API_MAKER=off to switch back, and Supabase\'s data only read.' },
                { icon: 'fa-toolbox', title: 'More than Supabase', text: 'Generated APIs for every table, hooks, schedulers, WebSockets, SSR websites and a security report of your code.' },
            ],
        },
        {
            kind: 'cards',
            title: 'Free, and',
            accent: 'open source',
            intro: EDITIONS_TEXT,
            cards: [
                { icon: 'fa-code-fork', title: OPEN_SOURCE.licenseName, text: 'Every part of the move is in the open source API Maker, and free to run on your own servers.', path: '/open-source' },
                { icon: 'fa-building', title: ENTERPRISE.name, text: `More databases and languages, AI tools, automatic backups and more, on ${MARKETPLACE_WORDS}.`, path: ENTERPRISE.path },
            ],
        },
    ],
    video: V_ATOMIC_CRM_ON_API_MAKER,
    videoSub: 'API Maker as a drop-in replacement for Supabase, shown on a real app, in under two minutes.',
    faqs: [
        {
            q: 'Is API Maker an open source alternative to Supabase?',
            a: `Yes. API Maker is free and open source under the ${OPEN_SOURCE.licenseName}. It answers Supabase's REST, Auth, Storage, Realtime, Edge Functions and GraphQL APIs on your own computer or server.`,
        },
        {
            q: 'Is it a drop-in replacement for Supabase?',
            a: 'For an app which uses Supabase\'s APIs, yes : the app keeps supabase-js, changes one import (or none) and keeps its .env. A Supabase app which uses most of Supabase passes its 191 tests on API Maker with the answers Supabase gave.',
        },
        {
            q: 'Do my users have to sign up again?',
            a: 'No. Users stay in the auth tables of your database and sign in with their old passwords.',
        },
        {
            q: 'Can I go back to Supabase?',
            a: 'Yes. npx api-maker supabase restore puts the project back as it was before the move, and API_MAKER=off makes the client plain supabase-js again. The move never writes to Supabase\'s own data.',
        },
        {
            q: 'Does it work with any database?',
            a: 'Supabase\'s APIs run on PostgreSQL, as on Supabase. API Maker\'s own APIs also serve MySQL, MariaDB and MongoDB, in the same installation.',
        },
        {
            q: 'Does it run my Edge Functions?',
            a: 'Yes, as they are, in a Deno sandbox of their own : npm: and jsr: packages, streaming answers, WebSockets, Supabase.ai, verify_jwt and secrets. There is no 2-second CPU limit.',
        },
        {
            q: 'Who sends the confirmation emails and the SMS codes?',
            a: 'Your own provider, as for an app with real users on Supabase : Resend, SendGrid, Postmark, any SMTP server, Twilio, MessageBird, Vonage or an API of yours. One command writes the function which does it. On your computer you need no provider : the admin panel shows every message.',
        },
        {
            q: 'Can I move a project hosted on supabase.com?',
            a: 'Yes : pull its schema and functions, dump its rows, import with --db=fresh, load the rows, then bring the files of Storage with npx api-maker supabase storage pull. The docs give each command.',
        },
        {
            q: 'Is there a free alternative to Supabase?',
            a: `Yes. API Maker is free and open source, with no limit on users, requests or projects : you pay for the server it runs on. ${ENTERPRISE.name}, for teams who need its extra features, is sold on ${MARKETPLACE_WORDS}, and the cloud bills it.`,
        },
        {
            q: 'Is API Maker only for Supabase apps?',
            a: 'No. It began as an API creator : connect PostgreSQL, MySQL, MariaDB or MongoDB, and every table answers REST APIs at once. You can use that side alone, or beside the APIs of Supabase in one installation.',
        },
    ],
    sources: [SUPABASE_SOURCE.github, SUPABASE_SOURCE.pricing, SUPABASE_SOURCE.selfHosting, SUPABASE_SOURCE.docker],
    related: [part('migrate'), PROJECTS_LINK, COMPARE_LINK, part('self-hosted')],
    markdown: true,
};

// ── Self-hosted ────────────────────────────────────────────────────────────────────────────────────────────────

const SELF_HOSTED: TopicPage = {
    path: '/supabase-alternative/self-hosted',
    name: 'Self-hosted',
    parent: PARENT,
    metaTitle: `Self-Hosted Supabase Alternative : One Program, Not ${NUM.containers - 1} Containers`,
    metaDescription: `Self-hosted Supabase runs ${NUM.containers - 1} containers and asks for 4 GB of RAM. API Maker answers the same APIs as one program beside PostgreSQL and Redis.`,
    chip: CHIP,
    edition: 'open',
    title: 'Self-hosted Supabase, the light way',
    answer: `Supabase's own Docker setup runs ${NUM.containers - 1} containers, and its guide asks for 4 GB of RAM and 2 CPU cores at least. API Maker `
        + 'answers the same APIs as one program, beside PostgreSQL and Redis, on your own server. Your app keeps supabase-js, and the '
        + 'whole of it is free and open source.',
    checked: CHECKED_TEXT,
    facts: [
        { icon: 'fa-cube', label: 'Programs', value: 'API Maker, PostgreSQL, Redis. Deno for Edge Functions' },
        { icon: 'fa-plug', label: 'APIs', value: 'The APIs of Supabase, on one port' },
        { icon: 'fa-database', label: 'Database', value: 'PostgreSQL, with the supabase/postgres image' },
        { icon: 'fa-lock', label: 'HTTPS', value: 'Caddy or Nginx in front' },
        { icon: 'fa-code-fork', label: 'License', value: OPEN_SOURCE.license },
        { icon: 'fa-globe', label: 'Domain', value: 'Your own' },
    ],
    actions: [docs('production', 'Put it on a server'), MOVE, PILLAR],
    sections: [
        {
            kind: 'table',
            title: 'What runs on',
            accent: 'your server',
            intro: 'Self-hosted Supabase is a set of services behind a gateway. API Maker answers the same requests in one process, and starts '
                + 'Deno for your Edge Functions.',
            rowTitle: 'Part',
            columns: ['Self-hosted Supabase', 'API Maker'],
            rows: [
                row('Gateway', 'Envoy (Kong as an option)', 'Inside API Maker'),
                row('REST', 'PostgREST', 'Inside API Maker'),
                row('Auth', 'GoTrue', 'Inside API Maker'),
                row('Realtime', 'Realtime server', 'Inside API Maker'),
                row('Storage', 'Storage API and imgproxy', 'Inside API Maker'),
                row('Edge Functions', 'Edge Runtime (Deno)', 'Deno in a sandbox, a process for each function, started at its first call'),
                row('Connection pooler', 'Supavisor', 'Not needed : API Maker pools its connections'),
                row('Dashboard', 'Studio and postgres-meta', 'The admin panel, served by API Maker'),
                row('Database', 'supabase/postgres', 'The same image, or a database a Supabase project made'),
                row('Cache', 'None', 'Redis'),
            ],
        },
        CADDY,
        measured(['Memory used at rest', 'CPU busy with no request', 'Restart', 'Docker images'],
            `Two whole servers of ${NUM.vcpus} vCPUs, measured on ${NUM.date} : API Maker with PostgreSQL ${NUM.postgresUs} and Redis, and self-hosted `
            + `Supabase ${NUM.supabaseVersion} with all its default services and Caddy (${NUM.containers} containers). API Maker served its own REST APIs there.`),
        {
            kind: 'steps',
            title: 'Put it on',
            accent: 'your server',
            steps: [
                { title: 'A Linux server', text: 'Ubuntu 22.04, Debian 12 or newer, with Docker for PostgreSQL and Redis, and Node.js 22 to install API Maker from npm. Or point the engine at the database of a Supabase project and at a Redis you already run.' },
                { title: 'Your app and its api_maker folder', text: 'The folder holds the settings, the migrations and the Edge Functions. Its secrets stay out of Git and are set on the server.' },
                { title: 'Keys of your own', text: 'A project of the Supabase CLI starts with public keys, the same on every computer. The docs make new ones in one command, before the server is online.' },
                { title: 'Your mail provider', text: 'npx api-maker hook new send-email writes the function which sends the mails of Auth with Resend, SendGrid, Postmark or any SMTP server. The same for SMS.' },
                { title: 'Start the engine', text: 'systemd runs npx api-maker dev and starts it at boot, on the ports of config.toml.' },
                { title: 'HTTPS in front', text: `Caddy or Nginx ends TLS and passes the requests on. ${ENTERPRISE.name} has its own web server with Let's Encrypt certificates.` },
            ],
        },
        CADDYFILE,
        notSame([
            'Neither has branching. API Maker has no Management API of Supabase either.',
            `Backups : the docs copy the database and your files into two archives. Or use your host's snapshots. ${ENTERPRISE.name} adds Automatic Backup to S3.`,
            'Updates : npm or Docker pull a new version of API Maker. Supabase publishes a Docker setup about once a month.',
        ], 'What self-hosting means on both sides.'),
        {
            kind: 'cards',
            title: 'Your own',
            accent: 'domain',
            intro: 'Supabase wrote that internet providers blocked its domain in the UAE in September 2025, in Yemen in February 2026 and in India '
                + 'from 24 February to 3 March 2026 : every project on the platform lost access there for days.',
            cards: [
                { icon: 'fa-globe', title: 'Your address', text: 'Your app answers on your own domain and server : a block aimed at another site does not reach it.' },
                { icon: 'fa-location-dot', title: 'Your country', text: 'Run the server where your users and your laws are : any cloud, or your own data centre.' },
                { icon: 'fa-user-shield', title: 'Your data', text: 'The database, the files and the logs stay on your machines.' },
            ],
        },
    ],
    faqs: [
        {
            q: 'Supabase or Caddy : which one do I need?',
            a: 'They are not alternatives. Caddy is a web server : it answers HTTPS for your domain and passes each request on. Supabase, or API Maker, is the backend behind it, with the tables, the users and the files. A server on the Internet has both.',
        },
        {
            q: 'How much RAM does self-hosted Supabase need?',
            a: 'Supabase\'s Docker guide asks for 4 GB of RAM and 2 CPU cores at least, 8 GB and 4 cores recommended, for all its components.',
        },
        {
            q: 'Can I run a Supabase app without Docker?',
            a: 'Yes. The engine of API Maker is one program : give it the URL of a Redis, and of a PostgreSQL which has Supabase\'s schemas, such as the database of a Supabase project. The Edge Functions run in Deno, which the engine brings.',
        },
        {
            q: 'Is self-hosting free?',
            a: 'Supabase and API Maker are both open source under Apache-2.0 : you pay only for your server.',
        },
        {
            q: 'Do my users and keys survive the move?',
            a: 'A local project keeps its keys and users. From supabase.com, users keep their passwords and sign in again, because the new server signs its own tokens.',
        },
    ],
    sources: [SUPABASE_SOURCE.selfHosting, SUPABASE_SOURCE.docker, SUPABASE_SOURCE.blocks],
    related: [part('migrate'), part('pricing'), { ...ZOLA_LINK, label: 'Zola, an AI chat of your own', text: 'An open source AI chat and its backend on one small server : tested and measured' }, PILLAR_LINK],
};

// ── Move, and go back ──────────────────────────────────────────────────────────────────────────────────────────

const MIGRATE: TopicPage = {
    path: '/supabase-alternative/migrate',
    name: 'Move, and go back',
    parent: PARENT,
    metaTitle: 'Migrate from Supabase in One Command, and Back',
    metaDescription: 'npx api-maker supabase import moves a Supabase project to API Maker with a restore point first. npx api-maker supabase restore brings it back.',
    chip: CHIP,
    edition: 'open',
    title: 'Migrate from Supabase in one command, and back',
    answer: 'npx api-maker supabase import moves a Supabase project of your computer to API Maker : a restore point first, the api_maker folder '
        + 'written from supabase/, API Maker\'s own copy of the database, the files of Storage, and the engine started on Supabase\'s ports. '
        + 'npx api-maker supabase restore brings the project back exactly as it was. API Maker Launchpad does the same with buttons.',
    facts: [
        { icon: 'fa-flag', label: 'First', value: 'A restore point : the commit and an archive' },
        { icon: 'fa-database', label: 'Database', value: 'A copy : Supabase\'s data is only read' },
        { icon: 'fa-folder-tree', label: 'Your folder', value: 'api_maker/ beside supabase/' },
        { icon: 'fa-code-branch', label: 'Git', value: 'api_maker/ on a branch of its own' },
        { icon: 'fa-stopwatch', label: 'The sample', value: '10 steps in 7 seconds' },
        { icon: 'fa-rotate-left', label: 'Back', value: 'npx api-maker supabase restore' },
    ],
    actions: [docs('migrate', 'A local project'), docs('hosted', 'A project of supabase.com'), PILLAR],
    sections: [
        migrateWalk(),
        {
            kind: 'table',
            title: 'What the',
            accent: 'move does',
            rowTitle: 'Step',
            columns: ['What it does'],
            rows: [
                { label: 'Check', values: ['The settings of supabase/, Docker, git and the ports. Nothing changes before everything is answered.'] },
                { label: 'Restore point', values: ['The commit of your code, kept with the time of the move.'] },
                { label: 'Archive', values: ['A gzipped copy of Supabase\'s database volume, with its SHA-256.'] },
                { label: 'api_maker/', values: ['Written from supabase/ : the migrations, the Edge Functions, the settings. A file you changed is kept.'] },
                { label: 'Database', values: ['A copy of Supabase\'s database, a fresh one with your migrations and seed, or a PostgreSQL of its URL.'] },
                { label: 'Types', values: ['database.types.ts, read from the database, as supabase gen types writes it.'] },
                { label: 'Storage', values: ['The files of Supabase Storage, copied.'] },
                { label: 'Commit', values: ['api_maker/ committed on its own branch : your branch does not change.'] },
                { label: 'Start', values: ['The engine of the project, on Supabase\'s ports.'] },
            ],
        },
        {
            kind: 'table',
            title: 'What comes,',
            accent: 'and how',
            rowTitle: 'Of your project',
            columns: ['On API Maker'],
            rows: [
                { label: 'Tables, views, functions, triggers', values: ['Kept in PostgreSQL, as they are'] },
                { label: 'Row Level Security policies', values: ['Kept, and applied by PostgreSQL'] },
                { label: 'Users and their passwords', values: ['Kept in auth.users'] },
                { label: 'Keys of a local project', values: ['Kept : .env does not change'] },
                { label: 'The settings', values: ['Read from supabase/config.jsonc, or the config.toml of an older Supabase CLI'] },
                { label: 'Edge Functions', values: ['Copied into api_maker/edge_functions, run as they are'] },
                { label: 'Function secrets', values: ['npx api-maker supabase secrets set, as with the Supabase CLI'] },
                { label: 'pg_cron jobs, Vault, pgmq', values: ['Kept in PostgreSQL'] },
                { label: 'Database webhooks', values: ['Delivered by API Maker, or left to pg_net'] },
                { label: 'Files of Storage', values: ['Copied, or pulled from supabase.com'] },
            ],
        },
        {
            kind: 'steps',
            title: 'A project hosted on',
            accent: 'supabase.com',
            intro: 'The move above reads a project of your computer. A project of Supabase\'s cloud comes by a dump of its data, the way Supabase\'s own '
                + 'guide moves a project to self-hosting.',
            steps: [
                { title: 'Pull the project', text: 'supabase pull of the current Supabase CLI brings its settings, its whole schema with every right, and its Edge Functions into your repository.' },
                { title: 'Dump the rows', text: 'supabase db dump --data-only writes the rows of your project, the users of Auth included.' },
                { title: 'Import the project', text: 'npx api-maker supabase import --db=fresh gives API Maker its own database : Supabase\'s schemas, then your migrations.' },
                { title: 'Load the rows', text: 'psql loads the dump into that database with its triggers off, as Supabase\'s guide does.' },
                { title: 'Bring the files', text: 'npx api-maker supabase storage pull --from https://<project-ref>.supabase.co copies every file of Storage under the version its row names.' },
                { title: 'Set the secrets and point the app', text: 'The secrets of the functions, the OAuth providers and their redirect URLs, then SUPABASE_URL. People sign in again : the new server signs its own tokens.' },
            ],
            note: 'The docs have every command, what can stop the load, and what a dump does not bring : cron jobs of the dashboard, queues, secrets of Vault.',
        },
        notSame([
            'The move reads the folder and the Docker volumes of a project of your computer. A project of supabase.com moves by its dump, as above.',
            'On a server the emails and the SMS of Auth go out with your own provider : one command writes the function, with the provider your settings name. On your computer nothing has to be set.',
            'Realtime reads the changes of the database : PostgreSQL needs wal_level = logical, as for Supabase.',
        ]),
    ],
    faqs: [
        {
            q: 'Does the move change my Supabase data?',
            a: 'No. Supabase\'s volumes are only read : API Maker works on its own copy, and the archive is kept in the restore point too.',
        },
        {
            q: 'How long does it take?',
            a: 'Team Tasks, the app on this page, took 11 seconds on our Mac. TeamBoard, a sample app with 44 policies, Edge Functions and cron jobs, took 7. A larger database takes longer to copy.',
        },
        {
            q: 'How do I move a PostgreSQL-backed API off a proprietary platform?',
            a: 'Take five things with you : the schema as SQL, the rows as a dump, the users with their password hashes, the files, and the code of the functions. Then keep the address the app calls in one setting, so the last step is a change of that setting. For a project of Supabase the commands on this page do it.',
        },
        {
            q: 'What if I have uncommitted changes?',
            a: 'The plan says so, and --commit=<message> commits them first, on your branch or on a new one.',
        },
        {
            q: 'Can I keep Supabase running while I try?',
            a: 'Yes. Shadow mode lets Supabase answer the app, sends each read to API Maker too, and lists every answer which differs.',
        },
    ],
    sources: [SUPABASE_SOURCE.restore],
    related: [ZOLA_LINK, GRIDA_LINK, part('compatibility'), part('lovable'), PILLAR_LINK],
};

// ── Pricing ────────────────────────────────────────────────────────────────────────────────────────────────────

const PRICING: TopicPage = {
    path: '/supabase-alternative/pricing',
    name: 'Pricing',
    parent: PARENT,
    metaTitle: 'Supabase Pricing, Explained, and a Server of Your Own',
    metaDescription: 'What Supabase bills by plan and by use : users, egress, storage, Realtime, add-ons. API Maker is free and open source : you pay for your server.',
    chip: CHIP,
    edition: 'open',
    title: 'Supabase pricing, and a server of your own',
    answer: 'Supabase bills by plan and by use : Pro starts at $25 a month with compute for one project, then monthly active users, egress, '
        + 'storage, Realtime and add-ons cost more above their quotas. API Maker is free and open source : it answers the same APIs on a '
        + 'server you rent, with no bill per user, per request, per message or per gigabyte.',
    checked: CHECKED_TEXT,
    facts: [
        { icon: 'fa-tag', label: 'API Maker', value: `Free, ${OPEN_SOURCE.license}` },
        { icon: 'fa-server', label: 'You pay for', value: 'Your server' },
        { icon: 'fa-users', label: 'Per user', value: 'Nothing' },
        { icon: 'fa-arrow-up-from-bracket', label: 'Per gigabyte sent', value: 'Nothing' },
        { icon: 'fa-pause', label: 'Pauses', value: 'Never' },
        { icon: 'fa-layer-group', label: 'Projects', value: 'As many as your server holds' },
    ],
    actions: [MOVE, docs('index'), PILLAR],
    sections: [
        {
            kind: 'bill',
            id: 'calculator',
            nav: { label: 'Your bill', icon: 'fa-file-invoice-dollar' },
            title: 'What would Supabase Pro',
            accent: 'cost you ?',
            intro: 'Set your numbers. Each line follows Supabase\'s own price list, and we checked the sums against the examples in its docs.',
        },
        {
            kind: 'table',
            id: 'meters',
            nav: { label: 'What it meters', icon: 'fa-gauge-high' },
            title: 'What Supabase',
            accent: 'meters',
            intro: 'The prices of Supabase\'s Pro plan, as its pricing page gives them. The Free plan has lower quotas and no overage.',
            rowTitle: 'Item',
            columns: ['Supabase Pro', 'API Maker on your server'],
            rows: [
                row('The plan', '$25 a month, with $10 of compute credits', 'Free'),
                row('Compute', 'A Micro instance included, more from $10 a month per project', 'Your server'),
                row('Monthly active users', '100,000, then $0.00325 each', 'Not counted'),
                row('Egress', '250 GB, then $0.09 per GB', 'Your host\'s traffic'),
                row('Database disk', '8 GB, then $0.125 per GB', 'Your disk'),
                row('File storage', '100 GB, then $0.0213 per GB', 'Your disk, or your own S3 bucket'),
                row('Realtime', '500 peak connections and 5 million messages, then $10 per 1,000 and $2.50 per million', 'Not counted'),
                row('Edge Functions', '2 million calls, then $2 per million', 'Not counted'),
                row('SAML single sign-on', '50 users included, then $0.015 per user', 'Included'),
                row('Point in time recovery', '$100 a month per 7 days', 'Your own backups'),
                row('Custom domain', '$10 a month per domain', 'Your domain'),
            ],
        },
        {
            kind: 'table',
            id: 'compute',
            nav: { label: 'Compute sizes', icon: 'fa-microchip' },
            title: 'Supabase compute sizes,',
            accent: 'and their price',
            intro: 'Each project runs on a compute size of its own. The paid plans hold $10 of credits a month, which pay for one Micro.',
            rowTitle: 'Size',
            columns: ['A month', 'Memory', 'CPU', 'Direct connections', 'Through the pooler'],
            rows: SUPABASE_COMPUTE.map(size => ({
                label: size.name,
                values: [`$${size.usd.toLocaleString('en-US')}`, `${size.memoryGB} GB`, size.vcpus ? `${size.vcpus} vCPUs` : 'Shared', size.direct.toLocaleString('en-US'), size.pooler.toLocaleString('en-US')],
            })),
        },
        {
            kind: 'cards',
            title: 'The Free plan,',
            accent: 'and its limits',
            intro: 'Supabase\'s Free plan has two projects, 500 MB of database and 5 GB of egress, and pauses a project after a week without activity.',
            cards: [
                { icon: 'fa-pause', title: 'Never paused', text: 'API Maker runs while your server runs, used or not.' },
                { icon: 'fa-layer-group', title: 'No project limit', text: 'Each project is an api_maker folder : run as many as your server holds.' },
                { icon: 'fa-database', title: 'Your disk', text: 'The database grows on your server, at the price of its disk.' },
            ],
        },
        {
            kind: 'cards',
            title: 'What a server',
            accent: 'costs',
            intro: `Supabase's guide asks for 4 GB of RAM to self-host all its parts : such a server costs $${LINODE_4GB.price} a month at Linode. API Maker needs PostgreSQL and Redis beside it.`,
            cards: [
                { icon: 'fa-receipt', title: 'A price you know', text: 'The price of the server, the same every month, whatever your users do.' },
                { icon: 'fa-wrench', title: 'Yours to run', text: 'Updates, backups and monitoring are yours, as for any server you rent.' },
                { icon: 'fa-building', title: 'Enterprise', text: `${ENTERPRISE.name} is billed by the cloud of its marketplace : ${MARKETPLACE_WORDS}.`, path: ENTERPRISE.path },
            ],
        },
    ],
    faqs: [
        { q: 'Is Supabase free?', a: 'Its Free plan is, with two projects, 500 MB of database, 5 GB of egress, and a pause after a week without activity. Self-hosting Supabase is free too.' },
        { q: 'Why was my Supabase project paused?', a: 'Supabase pauses a project of the Free plan that shows low activity over 7 days. Projects on paid plans are not paused.' },
        { q: 'What does a custom domain cost on Supabase?', a: '$10 a month for each domain and project, as an add-on of the Pro and Team plans, by its pricing page. On your own server a domain costs what your registrar asks, and Caddy or Nginx gets its certificate for nothing.' },
        { q: 'Can my Supabase bill surprise me?', a: 'The Pro plan starts with a spend cap, so usage stops at the quotas. Turn it off to grow past them, and users, egress, storage and messages are billed by use. Compute and add-ons are billed in both cases.' },
        { q: 'What is egress on Supabase?', a: 'The data sent from Supabase to your users : database answers, Auth, Storage downloads, Edge Functions and Realtime. Pro includes 250 GB a month, then $0.09 per GB.' },
        { q: 'How much does API Maker cost?', a: `API Maker is free and open source : you pay for the server it runs on. ${ENTERPRISE.name} is billed by AWS, Google Cloud or Azure, on their marketplaces.` },
    ],
    datasets: [SUPABASE_PRICING],
    sources: [SUPABASE_SOURCE.pricing, SUPABASE_SOURCE.egress, SUPABASE_SOURCE.pausing, SUPABASE_SOURCE.realtimePricing, SUPABASE_SOURCE.docker],
    related: [part('self-hosted'), part('migrate'), COMPARE_LINK, PILLAR_LINK],
};

// ── Database REST API ──────────────────────────────────────────────────────────────────────────────────────────

const REST_API: TopicPage = {
    path: '/supabase-alternative/rest-api',
    name: 'Database REST API',
    parent: PARENT,
    metaTitle: 'Supabase REST API (PostgREST) on Your Own Server',
    metaDescription: '/rest/v1 of API Maker answers PostgREST\'s requests as PostgREST does : selects, embeds, filters, upserts, RPC and errors. supabase-js from() works unchanged.',
    chip: CHIP,
    edition: 'open',
    title: 'Supabase\'s REST API, answered by API Maker',
    answer: '/rest/v1 of API Maker answers the requests of PostgREST as PostgREST answers them : the same rows, the same JSON, the same headers '
        + 'and the same errors. supabase-js\'s from() and rpc() work unchanged. Each request runs as the role of its caller with the claims '
        + 'of its JWT, so your Row Level Security policies decide the rows.',
    facts: [
        { icon: 'fa-route', label: 'Endpoint', value: '/rest/v1, and /rest/v1/rpc' },
        { icon: 'fa-code', label: 'Grammar', value: 'PostgREST\'s : select, filters, order, Prefer' },
        { icon: 'fa-shield-halved', label: 'Rows', value: 'Decided by your policies' },
        { icon: 'fa-triangle-exclamation', label: 'Errors', value: 'PGRST codes and PostgreSQL\'s' },
        { icon: 'fa-file-code', label: 'Types', value: 'gen types, byte for byte' },
        { icon: 'fa-database', label: 'Database', value: 'PostgreSQL' },
    ],
    actions: [docs('rest'), docs('supabase-js-cheat-sheet', 'supabase-js cheat sheet'), docs('error-codes', 'Error codes'), PILLAR],
    sections: [
        restWalk(),
        {
            kind: 'code',
            title: 'The same',
            accent: 'calls',
            snippets: [
                {
                    title: 'supabase-js, unchanged',
                    file: 'tasks.ts',
                    lang: 'ts',
                    code: [
                        `const { data } = await supabase`,
                        `    .from('tasks')`,
                        `    .select('id, title, assignee:profiles(name), labels(name)')`,
                        `    .eq('status', 'todo')`,
                        `    .order('due_on', { ascending: true })`,
                        `    .range(0, 19)`,
                        '',
                        `const { data: found } = await supabase.rpc('search_tasks', { words: 'invoice' })`,
                    ].join('\n'),
                },
                {
                    title: 'Sums and groups',
                    file: 'totals.ts',
                    lang: 'ts',
                    code: [
                        `// One row per status. The policies decide which rows are counted`,
                        `const { data } = await supabase`,
                        `    .from('orders')`,
                        `    .select('status, count(), amount.sum(), average:amount.avg()')`,
                    ].join('\n'),
                },
                {
                    title: 'Or plain HTTP',
                    file: 'request.http',
                    code: [
                        'GET /rest/v1/tasks?select=id,title,project:projects(name)&status=eq.todo&order=due_on',
                        'apikey: <publishable key>',
                        'Authorization: Bearer <token of the user>',
                    ].join('\n'),
                },
            ],
        },
        {
            kind: 'table',
            title: 'What is',
            accent: 'answered',
            rowTitle: 'Part',
            columns: ['On API Maker'],
            rows: [
                { label: 'select', values: ['Columns, renames, casts, JSON paths, embedded tables (many to one, one to many, many to many, views), !inner, spreads, counts of embeds'] },
                { label: 'Aggregates', values: ['count, sum, avg, min and max, with groups, casts and embedded tables, once you turn them on, as on Supabase'] },
                { label: 'Filters', values: ['eq, neq, gt, gte, lt, lte, like, ilike, match, imatch, in, is, isdistinct, fts, plfts, phfts, wfts, cs, cd, ov, sl, sr, nxl, nxr, adj, not, or, and, any, all'] },
                { label: 'Paging', values: ['order, limit, offset, Range, and the order and limit of embedded tables'] },
                { label: 'Prefer', values: ['count, return, resolution, missing=default, tx=rollback, max-affected'] },
                { label: 'Writes', values: ['Insert, bulk insert, upsert with on_conflict, update, delete, PUT'] },
                { label: 'Formats', values: ['JSON, a single object, CSV ; Accept-Profile and Content-Profile for other schemas'] },
                { label: 'RPC', values: ['GET and POST, scalar, set and void results, named arguments'] },
                { label: 'Errors', values: ['PostgREST\'s PGRST codes and PostgreSQL\'s (23505, 42501…), with their statuses'] },
            ],
        },
        REST_ERRORS,
        {
            kind: 'code',
            id: 'your-own-sql',
            nav: { label: 'Your own SQL', icon: 'fa-database' },
            title: 'Any SQL,',
            accent: 'when select is not enough',
            intro: 'A window function, a with query, a report over several tables : keep your SQL as it is. Call it as a SQL function '
                + 'through rpc(), as on Supabase, or run it from a custom API of your project.',
            snippets: [{
                title: 'In a custom API',
                file: 'sales_by_month.ts',
                lang: 'ts',
                code: [
                    `const rows = await g.sys.system.executeQuery({`,
                    `    instance: 'supabase',`,
                    `    database: 'postgres',`,
                    `    query: {`,
                    "        text: `select date_trunc('month', created_at) as month, sum(amount) as total",
                    "               from public.orders where created_at >= $1 group by 1 order by 1`,",
                    `        values: ['2027-01-01'],`,
                    `    },`,
                    `});`,
                ].join('\n'),
                note: 'Called with the token of a user, it runs as that user : the policies decide which rows are summed. The values are sent apart from the SQL, so nobody can write SQL into your query.',
            }],
        },
        notSame([
            'explain() is off until you turn it on, as on Supabase : a plan tells a stranger about your tables.',
            'A request which can not get a connection to the database waits for one. PostgREST refuses it after ten seconds.',
            'The schema cache is read at start, and again when a request names a table or a function it does not know.',
        ]),
        {
            kind: 'cards',
            title: 'And API Maker\'s',
            accent: 'own APIs',
            intro: `The same tables also get API Maker's own REST APIs, beside /rest/v1. ${BENCH_WORDS}`,
            cards: [
                { icon: 'fa-bolt', title: 'Generated APIs', text: 'Get, query, count, distinct, save and stream for every table, with a token on each call.', path: '/auto-generated-apis-from-database' },
                { icon: 'fa-sitemap', title: 'Deep populate', text: 'Related rows in one call, with a query per level.', path: '/deep-populate' },
                { icon: 'fa-gauge-high', title: 'Cached answers', text: 'One switch per table, kept in Redis, cleared when a row changes through API Maker.', path: '/automatic-caching' },
            ],
        },
    ],
    faqs: [
        { q: 'REST API or supabase-js : what should I use?', a: 'They are the same thing. supabase-js builds the REST request for you, and adds sign-in, files and live updates. Use it in JavaScript. From another language, or from curl, send the request yourself.' },
        { q: 'What does PGRST mean?', a: 'It is the prefix of the error codes of PostgREST, the server behind Supabase\'s REST API. PGRST116, for example, says that single() did not find exactly one row. Codes without it, such as 23505 or 42501, come from PostgreSQL itself.' },
        { q: 'Is it PostgREST?', a: 'No. API Maker builds the SQL PostgREST would build, inside its own process, and answers in PostgREST\'s shape. There is no PostgREST to run.' },
        { q: 'Does supabase.rpc() work?', a: 'Yes, by GET and POST, with named arguments, and scalar, set or void results, as PostgREST answers them.' },
        { q: 'Do sum() and avg() work in select?', a: 'Yes, and count, min and max, with groups. They are off until you turn them on, as on Supabase : one line of config.toml, or the same SQL as there.' },
        { q: 'Are the errors the same?', a: 'Yes : the PGRST codes of PostgREST and the codes of PostgreSQL, with the same HTTP statuses. supabase-js reads them as before.' },
    ],
    sources: [{ label: 'PostgREST documentation', url: 'https://postgrest.org/en/stable/' }],
    related: [part('row-level-security'), part('graphql'), { label: 'REST API for PostgreSQL', path: '/rest-api/postgresql', text: 'API Maker\'s own APIs on PostgreSQL', icon: 'fa-database' }, PILLAR_LINK],
};

// ── Auth ───────────────────────────────────────────────────────────────────────────────────────────────────────

const AUTH: TopicPage = {
    path: '/supabase-alternative/auth',
    name: 'Auth',
    parent: PARENT,
    metaTitle: 'Supabase Auth Alternative : the GoTrue API, Self-Hosted',
    metaDescription: '/auth/v1 of API Maker answers Supabase Auth on your own server : passwords, magic links, OAuth, SAML, passkeys and MFA. Users keep their passwords.',
    chip: CHIP,
    edition: 'open',
    title: 'Supabase Auth, on your own server',
    answer: '/auth/v1 of API Maker answers the API of Supabase Auth (GoTrue), on the auth tables of your database. Users who signed up on Supabase '
        + 'sign in with their old passwords. Passwords, magic links, SMS codes, OAuth with 18 providers, ID tokens, SAML single sign-on, '
        + 'passkeys and MFA work with supabase.auth as before, with no price per user.',
    facts: [
        { icon: 'fa-route', label: 'Endpoint', value: '/auth/v1' },
        { icon: 'fa-users', label: 'Users', value: 'Your auth.users, old passwords kept' },
        { icon: 'fa-right-to-bracket', label: 'OAuth', value: '18 providers, PKCE and implicit' },
        { icon: 'fa-building-user', label: 'Single sign-on', value: 'SAML 2.0' },
        { icon: 'fa-fingerprint', label: 'MFA', value: 'TOTP and WebAuthn, passkeys' },
        { icon: 'fa-envelope', label: 'Mails and SMS', value: 'Sent by your own provider' },
    ],
    actions: [docs('auth'), docs('mail', 'Mail and SMS'), PILLAR],
    sections: [
        authWalk(),
        {
            kind: 'code',
            title: 'supabase.auth,',
            accent: 'unchanged',
            snippets: [{
                title: 'Sign in, as before',
                file: 'auth.ts',
                lang: 'ts',
                code: [
                    `await supabase.auth.signInWithPassword({ email, password })`,
                    `await supabase.auth.signInWithOtp({ email })`,
                    `await supabase.auth.signInWithOtp({ phone: '+15550001111' })`,
                    `await supabase.auth.signInWithOAuth({ provider: 'github' })`,
                    `await supabase.auth.signInWithSSO({ domain: 'example.com' })`,
                    `await supabase.auth.mfa.enroll({ factorType: 'totp' })`,
                ].join('\n'),
            }],
        },
        {
            kind: 'code',
            id: 'mail-and-sms',
            nav: { label: 'Mail and SMS', icon: 'fa-envelope' },
            title: 'Your mails and SMS,',
            accent: 'your provider',
            intro: 'On your computer you need no provider : the admin panel shows every mail and every SMS. On the Internet your own '
                + 'provider sends them, and one command writes the function which does it.',
            snippets: [{
                title: 'Set it up once',
                file: 'terminal',
                code: [
                    'npx api-maker hook new send-email --provider=resend     # or sendgrid, postmark, smtp, http',
                    'npx api-maker hook new send-sms --provider=twilio       # or messagebird, vonage, textlocal, http',
                    'npx api-maker supabase secrets set RESEND_API_KEY=… MAIL_FROM="My App <hello@example.com>"',
                ].join('\n'),
                note: 'These are Supabase\'s own Send Email and Send SMS hooks, so a hook you have already works as it is. The function is yours to read and change.',
            }],
        },
        {
            kind: 'table',
            title: 'What is',
            accent: 'answered',
            rowTitle: 'Part',
            columns: ['On API Maker'],
            rows: [
                { label: 'Sign-up and sign-in', values: ['Passwords, refresh tokens, sign-out (global, local, others), anonymous users'] },
                { label: 'Codes and links', values: ['Magic links, codes by email and by SMS, token hashes, resend, recovery, reauthentication'] },
                { label: 'OAuth', values: ['Apple, Azure, Bitbucket, Discord, Facebook, Figma, GitHub, GitLab, Google, Kakao, Keycloak, LinkedIn, Notion, Slack, Spotify, Twitch, WorkOS, Zoom'] },
                { label: 'ID tokens', values: ['Native sign-in of Apple, Google, Azure, Facebook, Keycloak and Kakao, checked with their keys'] },
                { label: 'Enterprise sign-in', values: ['SAML 2.0 single sign-on, its metadata and its admin API'] },
                { label: 'Second factor', values: ['TOTP and WebAuthn, aal2 and amr in the token ; passkeys'] },
                { label: 'Admin', values: ['List, create, update, ban and delete users, generate links, invite'] },
                { label: 'Hooks', values: ['All seven of Supabase Auth : send email, send SMS, custom access token, before and after a user is created, password and MFA attempts'] },
                { label: 'Mails', values: ['Your email templates, sent by Resend, SendGrid, Postmark or any SMTP server'] },
                { label: 'SMS', values: ['Sent by Twilio, MessageBird, Vonage, Textlocal or an API of yours'] },
            ],
        },
        sideBySide('What Supabase', 'bills, or limits', [
            row('Monthly active users', '100,000 on Pro, then $0.00325 each', 'Not counted'),
            row('SAML single sign-on', '50 users on Pro, then $0.015 each', 'Included'),
            row('Hooks on password and MFA attempts', 'Team and Enterprise plans', 'Included'),
            row('MFA by phone', '$75 a month for the first project', 'Included, the SMS by your own provider'),
            row('Emails of Auth', 'Built in, for tests : 2 an hour, to your team. With your own SMTP server : 30 an hour, until you raise it', 'Your own provider, no limit per hour'),
        ], 'From Supabase\'s pricing page, and its docs about Auth hooks and custom SMTP.'),
        notSame([
            'There is no built-in mail server for tests on the Internet : your own provider sends every email and every SMS.',
            'Not there : codes by WhatsApp and Web3 wallets.',
            'How many emails and SMS go out in an hour is not counted : your provider does it. The other limits of [auth.rate_limit] are followed.',
            'Tokens are signed with ES256 and the key of the project. Tokens signed with the JWT secret are still taken.',
        ]),
    ],
    faqs: [
        { q: 'What is GoTrue?', a: 'The open source server behind Supabase Auth, written in Go. It answers /auth/v1 : sign-up, sign-in, tokens, second factors. API Maker answers the same requests on the same tables, so supabase.auth does not see a difference.' },
        { q: 'What does "Database error saving new user" mean?', a: 'A trigger of your own on auth.users failed, so nobody was made. We met it ourselves : our trigger took the name from the email, and a person who signs in by phone has none. Give such a column a value for every way to sign in.' },
        { q: 'Do my users need new passwords?', a: 'No. Their accounts and password hashes stay in auth.users, and they sign in as before.' },
        { q: 'Does Google sign-in work?', a: 'Yes. Set the keys of the provider in your settings, under auth.external.google, and add your new address to its redirect URLs.' },
        { q: 'Does it support SAML single sign-on?', a: 'Yes, in the open source API Maker : an admin adds the identity provider by its metadata, and people of its domains sign in with their company account.' },
        { q: 'Where do the confirmation mails go?', a: 'On your computer, to the admin panel, until you set a provider. On a server your own provider sends them, such as Resend, SendGrid, Postmark or any SMTP server. One command writes the function.' },
        { q: 'Does sign-in by SMS work?', a: 'Yes, with your own provider : Twilio, MessageBird, Vonage, Textlocal or an API of yours. On your computer any number signs in, with no provider.' },
        { q: 'Do my Auth hooks work?', a: 'Yes. A hook written for Supabase works as it is : the same settings, the same payload, the same signature. It may be a function of the database or a URL.' },
    ],
    sources: [SUPABASE_SOURCE.pricing, SUPABASE_SOURCE.keys, SUPABASE_SOURCE.authHooks, SUPABASE_SOURCE.smtp],
    related: [part('emails-and-sms'), { ...ZOLA_LINK, label: 'Zola, guests without an account', text: 'An open source AI chat on API Maker : people ask before they sign up' }, { label: 'Single sign-on', path: '/single-sign', text: 'API Maker\'s own sign-in : Google, Azure AD, AWS Cognito', icon: 'fa-id-badge' }, PILLAR_LINK],
};

// ── Emails and SMS of Auth ─────────────────────────────────────────────────────────────────────────────────────

const EMAILS: TopicPage = {
    path: '/supabase-alternative/emails-and-sms',
    name: 'Emails and SMS',
    parent: PARENT,
    metaTitle: 'Supabase Auth Emails and SMS, With Your Own Provider',
    metaDescription: 'Supabase\'s built-in mail server sends 2 emails an hour, to your team only. Send the emails and SMS of Auth with Resend, SMTP or Twilio : one command.',
    chip: CHIP,
    edition: 'open',
    title: 'The emails and SMS of Supabase Auth, with your own provider',
    answer: 'Auth sends confirmations, magic links, codes, password resets and invites. The mail server built into supabase.com is for tests : 2 '
        + 'emails an hour, to the members of your team. An app with real users brings its own provider, there and on API Maker. Here one '
        + 'command writes the function which sends them, with Resend, SendGrid, Postmark, any SMTP server, Twilio, MessageBird, Vonage or Textlocal.',
    checked: CHECKED_TEXT,
    facts: [
        { icon: 'fa-envelope', label: 'Emails', value: 'Resend, SendGrid, Postmark, any SMTP server' },
        { icon: 'fa-mobile-screen', label: 'SMS', value: 'Twilio, MessageBird, Vonage, Textlocal' },
        { icon: 'fa-terminal', label: 'To set it up', value: 'One command' },
        { icon: 'fa-laptop', label: 'On your computer', value: 'No provider needed' },
        { icon: 'fa-link', label: 'Your hooks', value: 'Supabase\'s own : they work as they are' },
        { icon: 'fa-file-lines', label: 'Your templates', value: 'Kept, from your Supabase settings' },
    ],
    actions: [docs('mail', 'Every step'), { label: 'Auth', icon: 'fa-user-lock', path: '/supabase-alternative/auth' }, PILLAR],
    sections: [
        mailWalk(),
        {
            kind: 'code',
            id: 'set-up',
            nav: { label: 'Set it up', icon: 'fa-terminal' },
            title: 'Set it up',
            accent: 'once',
            snippets: [
                {
                    title: 'The function, its hook and its secret',
                    file: 'terminal',
                    lang: 'bash',
                    code: [
                        'npx api-maker hook new send-email --provider=resend     # or sendgrid, postmark, smtp, http',
                        'npx api-maker hook new send-sms --provider=twilio       # or messagebird, vonage, textlocal, http',
                        'npx api-maker supabase secrets set RESEND_API_KEY=… MAIL_FROM="My App <hello@example.com>"',
                    ].join('\n'),
                    note: 'http is an API of your own. The provider your Supabase settings name is taken by itself, with its values.',
                },
                {
                    title: 'The function is yours',
                    file: 'send-email/index.ts',
                    lang: 'ts',
                    code: [
                        `hook<EmailEvent>('SEND_EMAIL_HOOK_SECRET', async ({ email_data }) => {`,
                        '    // The mails are ready : your templates, with their code and their link',
                        '    for (const mail of email_data.mails ?? []) await send(mail)',
                        '})',
                    ].join('\n'),
                    note: 'An Edge Function of your project, to read, change and commit. Each call is signed : nobody else can send mails with it.',
                },
            ],
        },
        sideBySide('Emails and SMS,', 'side by side', [
            row('Emails without a provider', '2 an hour, to the members of your team only', 'On your computer, kept for you to read. On a server, none goes out'),
            row('Emails with your provider', '30 an hour, until you raise the limit', 'No limit per hour'),
            row('SMS', 'Your own provider : Twilio, MessageBird, Vonage or Textlocal', 'Your own provider : the same four, or an API of yours'),
            row('SMTP server', 'Any, in the settings of Auth', 'Any, with --provider=smtp'),
            row('Send Email and Send SMS hooks', 'A function of the database, or a URL', 'The same hooks, with the same payload and signature'),
            row('Phone numbers for tests', 'A list, with fixed codes', 'The same list. On your computer any number signs in'),
            row('Templates', 'Yours', 'The same ones'),
        ], 'Supabase\'s side from its docs about custom SMTP, phone sign-in and rate limits.'),
        {
            kind: 'cards',
            id: 'on-your-computer',
            nav: { label: 'On your computer', icon: 'fa-laptop' },
            title: 'On your computer,',
            accent: 'nothing to set up',
            cards: [
                { icon: 'fa-inbox', title: 'Read them in the panel', text: 'The page Mail and SMS shows every email and every SMS of Auth, with its code and its link.' },
                { icon: 'fa-vial', title: 'Your tests go on', text: 'Mailpit\'s API answers on the same port, so tests which read the mails of the Supabase CLI do not change.' },
                { icon: 'fa-users', title: 'No key to share', text: 'A colleague who clones the project needs no account at your provider : the messages stay on the computer.' },
            ],
        },
        notSame([
            'A server on the Internet has no mail server of ours : until you set a provider, sign-up and password reset answer an error, and the log says why.',
            'Codes by WhatsApp are not there.',
            'The rate limits of [auth.rate_limit] are not applied : set a limit on /auth/v1 in the web server in front, so nobody sends mails in your name.',
        ]),
    ],
    faqs: [
        { q: 'Which SMS provider is best for phone sign-in?', a: 'The one which reaches your countries at a fair price, as networks and rules differ in each. Auth works with Twilio, MessageBird, Vonage and Textlocal, and here also with any API of yours. Send a test to a phone in each country before you decide.' },
        { q: 'Is there a free SMS provider?', a: 'Not for real users : a phone network charges for each message, so every provider does. Trial accounts are for tests. While you build you need none, because the codes show in the panel. To save money later, offer passkeys or an authenticator app too.' },
        { q: 'Why do my Supabase confirmation emails not arrive?', a: 'The mail server built into supabase.com sends 2 emails an hour, and only to the members of your project\'s team. Set your own SMTP server or a Send Email hook there. On API Maker every email goes out with your own provider.' },
        { q: 'What does "Error sending confirmation email" mean?', a: 'The email could not go out : the provider refused it, or none is set. Look at the key of your provider and at the sender address. On API Maker, npx api-maker hook list shows each hook, and the log gives the reason.' },
        { q: 'Can I use Amazon SES or another SMTP server?', a: 'Yes, with --provider=smtp : the function needs its host, its port, its user and its password. Ports 25 and 587 are reached too, which Supabase\'s Edge Functions are not allowed to do.' },
        { q: 'Does phone sign-in need Twilio?', a: 'Not on your computer : any number signs in, and the code shows in the admin panel. On the Internet one of four SMS providers, or an API of yours, sends the codes.' },
        { q: 'Do my Send Email and Send SMS hooks work?', a: 'Yes, as they are : the same settings, the same payload, the same signature. The function also gets the finished emails, so it has no template to write.' },
    ],
    sources: [SUPABASE_SOURCE.smtp, SUPABASE_SOURCE.phone, SUPABASE_SOURCE.rateLimits, SUPABASE_SOURCE.authHooks, SUPABASE_SOURCE.functions],
    related: [part('auth'), part('edge-functions'), part('local-development'), PILLAR_LINK],
};

// ── Row Level Security ─────────────────────────────────────────────────────────────────────────────────────────

const RLS: TopicPage = {
    path: '/supabase-alternative/row-level-security',
    name: 'Row Level Security',
    parent: PARENT,
    metaTitle: 'Supabase Row Level Security, Kept As It Is',
    metaDescription: 'Your Supabase RLS policies keep working on API Maker : each request runs as anon, authenticated or service_role with its JWT claims, and PostgreSQL decides.',
    chip: CHIP,
    edition: 'open',
    title: 'Row Level Security, kept as it is',
    answer: 'Your Row Level Security policies stay in PostgreSQL and keep working. API Maker runs each request as the role of its caller (anon, '
        + 'authenticated or service_role), with the claims of its JWT, as Supabase does. auth.uid(), auth.jwt() and auth.role() work in your '
        + 'policies, and restrictive policies, security definer functions and force row level security behave the same, because PostgreSQL decides.',
    facts: [
        { icon: 'fa-shield-halved', label: 'Policies', value: 'Applied by PostgreSQL' },
        { icon: 'fa-user', label: 'Roles', value: 'anon, authenticated, service_role' },
        { icon: 'fa-key', label: 'Claims', value: 'request.jwt.claims, auth.uid()' },
        { icon: 'fa-vial-circle-check', label: 'Checked', value: '44 policies of the sample' },
        { icon: 'fa-plug', label: 'Also on', value: 'API Maker\'s own APIs' },
        { icon: 'fa-magnifying-glass', label: 'Your code', value: 'Checked for data leaks' },
    ],
    actions: [docs('policies'), docs('error-codes', 'Error 42501 and others'), PILLAR],
    sections: [
        policiesWalk(),
        {
            kind: 'table',
            title: 'Keys',
            accent: 'and roles',
            rowTitle: 'The request carries',
            columns: ['It runs as'],
            rows: [
                { label: 'The anon key, or a publishable key', values: ['anon'] },
                { label: 'The service role key, or a secret key', values: ['service_role : every policy passes, as on Supabase'] },
                { label: 'A key, and a user\'s JWT', values: ['the role of the JWT, with its claims'] },
                { label: 'No key', values: ['401, "No API key found in request"'] },
            ],
        },
        {
            kind: 'cards',
            title: 'And beyond',
            accent: 'the policies',
            cards: [
                { icon: 'fa-plug', title: 'The same callers on API Maker\'s APIs', text: 'Generated and custom APIs take Supabase\'s keys and JWTs too, and run with your policies.' },
                { icon: 'fa-users-gear', title: 'A group per role', text: 'The import makes a group for anon, authenticated and service_role from the grants of your migrations.' },
                { icon: 'fa-shield-halved', title: 'A report of your code', text: 'The APIs Security Report finds code where a person can read rows that are not theirs.', path: '/api-security-report' },
                { icon: 'fa-table-list', title: 'A Policies page', text: 'Each table and its policies, as the database holds them, in the admin panel.' },
            ],
        },
    ],
    faqs: [
        { q: 'Can I isolate the tenants of a B2B SaaS with Row Level Security?', a: 'Yes. Give every table the id of its company, write one policy per table which compares it with the companies of the caller, and test that a stranger gets nothing. The steps above do exactly this. A customer who needs a database of their own is another plan, with its own cost.' },
        { q: 'Do I have to rewrite my policies?', a: 'No. They stay in PostgreSQL, and PostgreSQL applies them to every request.' },
        { q: 'Does the service role still bypass RLS?', a: 'Yes. A request with the service role key or a secret key runs as service_role, as on Supabase.' },
        { q: 'Is it tested?', a: 'Yes. The TeamBoard sample has 44 policies : own rows, membership through security definer helpers, a JWT claim, a restrictive policy. Its RLS tests answer the same on API Maker and on Supabase.' },
    ],
    sources: [SUPABASE_SOURCE.keys],
    related: [part('rest-api'), part('auth'), { label: 'APIs Security Report', path: '/api-security-report', text: 'Finds data leaks in your code', icon: 'fa-shield-halved' }, PILLAR_LINK],
};

// ── Storage ────────────────────────────────────────────────────────────────────────────────────────────────────

const STORAGE: TopicPage = {
    path: '/supabase-alternative/storage',
    name: 'Storage',
    parent: PARENT,
    metaTitle: 'Supabase Storage Alternative : Your Disk or Your S3 Bucket',
    metaDescription: '/storage/v1 of API Maker answers Supabase Storage : buckets, signed URLs, image transformations, TUS and S3. Files on your disk or your own S3 bucket.',
    chip: CHIP,
    edition: 'open',
    title: 'Supabase Storage, with your files where you want them',
    answer: '/storage/v1 of API Maker answers Supabase Storage : buckets, uploads, signed URLs, image transformations, resumable uploads (TUS) and '
        + 'the S3 protocol, with the policies of storage.objects. The files stay in a folder of your server, or in your own S3 bucket : Amazon S3, '
        + 'Cloudflare R2, Backblaze B2, Wasabi, DigitalOcean Spaces or MinIO.',
    facts: [
        { icon: 'fa-route', label: 'Endpoint', value: '/storage/v1' },
        { icon: 'fa-hard-drive', label: 'Files', value: 'A folder, or your S3 bucket' },
        { icon: 'fa-image', label: 'Images', value: 'Resized on request' },
        { icon: 'fa-upload', label: 'Large files', value: 'TUS resumable uploads' },
        { icon: 'fa-shield-halved', label: 'Access', value: 'The policies of storage.objects' },
        { icon: 'fa-cloud-arrow-down', label: 'From Supabase', value: 'One command pulls the files' },
    ],
    actions: [docs('storage'), MOVE, PILLAR],
    sections: [
        storageWalk(),
        {
            kind: 'code',
            title: 'Bring your files',
            accent: 'from Supabase',
            snippets: [
                {
                    title: 'Copy every file of a Supabase project',
                    file: 'terminal',
                    lang: 'bash',
                    code: 'SUPABASE_SECRET_KEY=<secret key> npx api-maker supabase storage pull --from https://<project-ref>.supabase.co',
                    note: 'Run it again at any time : files already here are skipped. --dry-run says what would come.',
                },
            ],
        },
        {
            kind: 'table',
            title: 'What is',
            accent: 'answered',
            rowTitle: 'Part',
            columns: ['On API Maker'],
            rows: [
                { label: 'Buckets', values: ['List, read, create, update, empty, delete ; size and type limits'] },
                { label: 'Objects', values: ['Upload, update, download, info, list, move, copy, remove'] },
                { label: 'URLs', values: ['Public URLs, signed URLs, signed uploads'] },
                { label: 'Images', values: ['Image transformations : width, height, resize, quality, format'] },
                { label: 'Large files', values: ['Resumable uploads, TUS 1.0.0, at /upload/resumable'] },
                { label: 'S3', values: ['The S3 protocol at /storage/v1/s3, for the AWS SDKs, aws s3, rclone and boto3'] },
                { label: 'Errors', values: ['Storage\'s own : NoSuchKey, NoSuchBucket, KeyAlreadyExists, AccessDenied…'] },
            ],
        },
        sideBySide('What Supabase', 'bills for it', [
            row('File storage', '100 GB on Pro, then $0.0213 per GB', 'Your disk, or your bucket'),
            row('Image transformations', '100 origin images on Pro, then $5 per 1,000', 'Not counted'),
            row('Largest upload', '50 MB on Free, 500 GB on Pro', 'The limit of each bucket'),
        ], 'From Supabase\'s pricing and upload limits pages.'),
        notSame([
            'Files come from your server or your bucket, with no CDN of ours in front. Put your own CDN there when you need one.',
            'No older version of a file is kept, and no file goes by itself after some days.',
            'The analytics buckets and the vector buckets of Supabase are not there. pgvector works in your tables.',
        ]),
    ],
    faqs: [
        { q: 'Can I use MinIO, or another S3 server of my own?', a: 'Yes. Any server which speaks S3 works : give its address as endpoint, and force_path_style = true. The steps above were done with SeaweedFS.' },
        { q: 'How do I move my files from Supabase?', a: 'npx api-maker supabase storage pull reads the list of files in your database and downloads each one from Supabase with the secret key, under the version its row names.' },
        { q: 'Can a self-hosted Supabase on S3 keep its bucket?', a: 'Yes. Point API Maker at the same bucket, with prefix = "<tenant>/" : nothing is copied.' },
        { q: 'Do signed URLs and image transformations work?', a: 'Yes, through supabase-js as before. Image transformations are turned on in config.toml.' },
    ],
    sources: [SUPABASE_SOURCE.pricing, SUPABASE_SOURCE.storageLimits],
    related: [part('migrate'), part('row-level-security'), part('pricing'), PILLAR_LINK],
};

// ── Realtime ───────────────────────────────────────────────────────────────────────────────────────────────────

const REALTIME: TopicPage = {
    path: '/supabase-alternative/realtime',
    name: 'Realtime',
    parent: PARENT,
    metaTitle: 'Supabase Realtime Alternative on Your Own Server',
    metaDescription: '/realtime/v1 of API Maker answers Supabase Realtime : database changes checked against your policies, broadcast, presence and private channels. No meter.',
    chip: CHIP,
    edition: 'open',
    title: 'Supabase Realtime, with no meter',
    answer: '/realtime/v1 of API Maker answers Supabase Realtime : database changes checked against your policies for each subscriber, broadcast, '
        + 'presence and private channels. supabase.channel() works unchanged. There is no plan limit and no bill per message or per connection : '
        + 'the memory of your server is the limit.',
    facts: [
        { icon: 'fa-route', label: 'Endpoint', value: '/realtime/v1' },
        { icon: 'fa-database', label: 'Changes', value: 'Logical replication, with your policies' },
        { icon: 'fa-bullhorn', label: 'Broadcast', value: 'From clients, REST and SQL' },
        { icon: 'fa-users', label: 'Presence', value: 'track, untrack, sync' },
        { icon: 'fa-lock', label: 'Private channels', value: 'Policies of realtime.messages' },
        { icon: 'fa-receipt', label: 'Billed', value: 'Never per message' },
    ],
    actions: [docs('realtime'), MOVE, PILLAR],
    sections: [
        realtimeWalk(),
        REALTIME_MEASURED,
        REALTIME_CHOICES,
        sideBySide('Limits', 'and bills', [
            row('Connections at once', '200 on Free, 10,000 on Pro', 'As many as your server\'s memory holds'),
            row('Messages a second', '100 on Free, 2,500 on Pro', 'No limit of a plan'),
            row('Price', '500 peak connections and 5 million messages on Pro, then $10 per 1,000 and $2.50 per million', 'Not counted'),
        ], 'From Supabase\'s Realtime limits and pricing pages.'),
        notSame([
            'PostgreSQL needs wal_level = logical, as for Supabase : npx api-maker doctor checks it.',
            'The replication slots are temporary : they live while a client listens.',
            'Each change is also a WebSocket event of API Maker, which its own clients can hear.',
        ]),
    ],
    faqs: [
        { q: 'Is Supabase Realtime a better replacement for SSE than Ably, for an app on Postgres?', a: 'When the events are changes of your own rows, yes : PostgreSQL tells of each change, whoever made it, and your policies decide who hears it. With SSE you write both parts yourself. Ably is a service for messages : it orders and delivers them worldwide, and your server decides what to publish.' },
        { q: 'How many people can listen at once?', a: 'There is no limit of a plan. In our test 1,000 clients on one table took 29 MB more memory, and a change reached the last of them after 0.13 seconds, all on one machine.' },
        { q: 'Do database changes respect my policies?', a: 'Yes. Each change goes only to the subscribers whose role may read the row, with their filters.' },
        { q: 'Does presence work?', a: 'Yes : track, untrack, presence_state and presence_diff, and a leave when a client goes.' },
        { q: 'Does it work with several processes?', a: 'Yes. What the clients and the feed of one process make reaches the clients of every process, through Redis.' },
    ],
    sources: [SUPABASE_SOURCE.realtime, SUPABASE_SOURCE.realtimePricing, { label: 'What Ably is', url: 'https://ably.com/docs/platform' }, { label: 'Ably LiveSync for databases', url: 'https://ably.com/docs/livesync' }],
    related: [part('row-level-security'), { label: 'WebSockets', path: '/websockets', text: 'API Maker\'s own live updates', icon: 'fa-tower-broadcast' }, { ...GRIDA_LINK, label: 'Grida, live cursors on a canvas', text: 'An open source design canvas on API Maker : ten people in one design, measured' }, PILLAR_LINK],
};

// ── Edge Functions ─────────────────────────────────────────────────────────────────────────────────────────────

const FUNCTIONS: TopicPage = {
    path: '/supabase-alternative/edge-functions',
    name: 'Edge Functions',
    parent: PARENT,
    metaTitle: 'Supabase Edge Functions on Your Own Server, in Deno',
    metaDescription: 'Run your Supabase Edge Functions on your own server, in a Deno sandbox, as they are : npm, jsr, streaming, WebSockets, Supabase.ai. No 2-second CPU limit.',
    chip: CHIP,
    edition: 'open',
    title: 'Your Edge Functions, as they are',
    answer: '/functions/v1 of API Maker runs the Edge Functions of your Supabase project as they are, in a Deno sandbox of their own : '
        + 'npm: and jsr: packages, deno.json, _shared, streaming answers, WebSockets, background tasks, Supabase.ai and verify_jwt. They run '
        + 'on your own server, so there is no 2-second CPU limit and no 256 MB cap.',
    checked: CHECKED_TEXT,
    facts: [
        { icon: 'fa-route', label: 'Endpoint', value: '/functions/v1/<name>' },
        { icon: 'fa-cube', label: 'Runtime', value: 'Deno, brought by the engine' },
        { icon: 'fa-box', label: 'Runs in', value: 'A Docker sandbox of the project. Without Docker, on the server itself' },
        { icon: 'fa-microchip', label: 'CPU', value: 'No limit of its own' },
        { icon: 'fa-stopwatch', label: 'A call', value: '150 seconds, or the limit you set' },
        { icon: 'fa-key', label: 'Secrets', value: 'npx api-maker supabase secrets set' },
        { icon: 'fa-shield-halved', label: 'verify_jwt', value: 'As Supabase\'s gateway checks it' },
    ],
    actions: [docs('functions'), MOVE, PILLAR],
    sections: [
        functionsWalk(),
        {
            kind: 'code',
            title: 'A function,',
            accent: 'unchanged',
            snippets: [{
                title: 'supabase/functions/hello/index.ts',
                file: 'index.ts',
                lang: 'ts',
                code: [
                    `import { createClient } from 'jsr:@supabase/supabase-js@2'`,
                    '',
                    'Deno.serve(async (request) => {',
                    `    const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {`,
                    `        global: { headers: { Authorization: request.headers.get('Authorization')! } },`,
                    '    })',
                    `    const { data } = await supabase.from('tasks').select('id, title')`,
                    `    return Response.json(data)`,
                    '})',
                ].join('\n'),
                note: 'Deno fetches its packages when the engine starts. A change of a file is seen at the next call : no deploy.',
            }],
        },
        {
            kind: 'cards',
            id: 'deno',
            nav: { label: 'Deno', icon: 'fa-cube' },
            title: 'Real Deno,',
            accent: 'on your server',
            cards: [
                { icon: 'fa-download', title: 'Nothing to install', text: 'The engine brings Deno : it downloads it once, checks it, and uses it for every project of the machine.' },
                { icon: 'fa-layer-group', title: 'A process for each function', text: 'It starts at its first call and ends when nothing calls it. One which breaks takes no other one with it.' },
                { icon: 'fa-bars-staggered', title: 'Streaming answers', text: 'Server-sent events, and the long answer of an AI model, arrive piece by piece.' },
                { icon: 'fa-plug', title: 'WebSockets', text: 'Deno.upgradeWebSocket works. The function goes on while a socket is open.' },
                { icon: 'fa-hourglass-half', title: 'Work after the answer', text: 'EdgeRuntime.waitUntil lets a task go on once the caller has its answer.' },
                { icon: 'fa-shield-halved', title: 'Closed in', text: 'A function reaches the network and its own files, in a Docker sandbox of the project. Your server, your .env files and the other functions stay out of its reach.' },
                { icon: 'fa-sliders', title: 'You say what it may do', text: 'It starts with what it may do on Supabase. In the admin panel, hold it to one host, or allow a program such as ffmpeg.' },
                { icon: 'fa-robot', title: 'Supabase.ai', text: 'gte-small gives the same embeddings as on Supabase, so the vectors you have stay useful. Other models are asked from your own Ollama.' },
                { icon: 'fa-key', title: 'Private packages', text: 'An .npmrc beside a function brings the npm packages of your own registry.' },
            ],
        },
        sideBySide('Limits of', 'a function', [
            row('Memory', '256 MB', 'The memory of your server, or the limit you set'),
            row('CPU time', '2 seconds', 'No limit of its own'),
            row('Wall clock', '150 s on Free, 400 s on paid plans', 'An answer within 150 seconds, or the limit you set'),
            row('Mail servers (ports 25, 587)', 'Not allowed', 'Reached as any other'),
            row('HTML pages', 'Only with a custom domain', 'Served as the function sends them'),
            row('Price', '2 million calls on Pro, then $2 per million', 'Not counted'),
        ], 'Supabase\'s side from its Edge Functions limits and pricing pages.'),
        notSame([
            'Deno.openKv and Deno.cron are not there. The import report lists each function which uses them, with the way around.',
            'The functions run on your server, not near each visitor. A server in the region of your users, next to the database, keeps them fast.',
            'Edge Functions stay Edge Functions : they are not custom APIs, and the panel lists them apart.',
        ]),
        {
            kind: 'cards',
            title: 'New code,',
            accent: 'the API Maker way',
            intro: `For a new endpoint, a custom API in TypeScript runs inside API Maker's own process. ${BENCH_WORDS}`,
            cards: [
                { icon: 'fa-code', title: 'Custom APIs', text: 'One function behind a URL, live on save, in TypeScript or JavaScript.', path: '/custom-api' },
                { icon: 'fa-link', title: 'Hooks', text: 'Your code before and after any API, to check, change or stop a request.', path: '/hooks' },
                { icon: 'fa-clock', title: 'Schedulers', text: 'Code on an interval or a cron expression.', path: '/schedule' },
            ],
        },
    ],
    faqs: [
        { q: 'Can an Edge Function scrape a website?', a: 'Yes, with fetch : the steps above read a price that way. It has no browser, so a page which only JavaScript fills needs a browser service. On Supabase a call has 2 seconds of CPU, which a large page can use up. Here there is no such limit.' },
        { q: 'Do Supabase Edge Functions run on Deno?', a: 'Yes. They are Deno programs which answer HTTP requests, with TypeScript, npm and jsr packages. That is why the same files run here, in a Deno of your own.' },
        { q: 'Do I rewrite my Edge Functions?', a: 'No. The import copies them into api_maker/edge_functions, and API Maker serves them at /functions/v1 with the same rules.' },
        { q: 'Can a function run longer than on Supabase?', a: 'Yes. There is no CPU-time limit of its own. A call has 150 seconds to answer, and one line of config.toml changes that.' },
        { q: 'Is it real Deno?', a: 'Yes. Each function runs in Deno 2, in a process of its own, with the packages and the settings it has on Supabase. The engine brings Deno, so there is nothing to install.' },
        { q: 'Do WebSockets and streaming answers work?', a: 'Yes. Deno.upgradeWebSocket, server-sent events and long answers work as on Supabase, and EdgeRuntime.waitUntil goes on after the answer.' },
        { q: 'Does Supabase.ai work?', a: 'Yes. new Supabase.ai.Session(\'gte-small\') gives the same embeddings as on Supabase, so you can compare the vectors you have with new ones. Other models are asked from your Ollama, or from a server which answers as OpenAI.' },
        { q: 'Can a function start a program, such as ffmpeg?', a: 'Yes, once you allow it. Name the program in the Sandbox Settings of the admin panel, and install it in the Dockerfile of Deno there. Until then a function starts none.' },
        { q: 'Where do the secrets go?', a: 'npx api-maker supabase secrets set NAME=VALUE writes them into api_maker/edge_functions/.env, readable by its owner only and never committed.' },
    ],
    sources: [SUPABASE_SOURCE.functions, SUPABASE_SOURCE.pricing],
    related: [part('migrate'), { label: 'Custom APIs', path: '/custom-api', text: 'Your own endpoints, live on save', icon: 'fa-code' }, part('compatibility'), PILLAR_LINK],
};

// ── GraphQL ────────────────────────────────────────────────────────────────────────────────────────────────────

const GRAPHQL: TopicPage = {
    path: '/supabase-alternative/graphql',
    name: 'GraphQL',
    parent: PARENT,
    metaTitle: 'Supabase GraphQL (pg_graphql) on Your Own Server',
    metaDescription: '/graphql/v1 of API Maker answers Supabase\'s GraphQL : pg_graphql runs each query as the caller\'s role, so Row Level Security decides. Apollo and urql work.',
    chip: CHIP,
    edition: 'open',
    title: 'Supabase GraphQL, on your own server',
    answer: '/graphql/v1 of API Maker answers GraphQL as Supabase does : pg_graphql runs each query inside PostgreSQL, as the role of the caller, '
        + 'so Row Level Security decides what each one reads and writes. The keys and the user\'s token work as for /rest/v1, and GraphQL clients '
        + 'such as Apollo, urql and graphql-request work unchanged.',
    facts: [
        { icon: 'fa-route', label: 'Endpoint', value: 'POST /graphql/v1' },
        { icon: 'fa-database', label: 'Engine', value: 'pg_graphql, in PostgreSQL' },
        { icon: 'fa-shield-halved', label: 'Rows', value: 'Decided by your policies' },
        { icon: 'fa-key', label: 'Keys', value: 'Publishable, secret, anon, service_role' },
        { icon: 'fa-toggle-on', label: 'Turn it on', value: 'One line of SQL, or one button' },
        { icon: 'fa-vial-circle-check', label: 'Checked', value: 'Answers recorded on Supabase' },
    ],
    actions: [docs('graphql'), MOVE, PILLAR],
    sections: [
        graphqlWalk(),
        {
            kind: 'code',
            title: 'Turn it on,',
            accent: 'then ask it',
            snippets: [
                { title: 'A migration', file: 'migration.sql', lang: 'text', code: 'create extension if not exists pg_graphql;' },
                {
                    title: 'A query',
                    file: 'request.http',
                    code: [
                        'POST /graphql/v1',
                        'apikey: <publishable key>',
                        'Authorization: Bearer <token of the user>',
                        'Content-Type: application/json',
                        '',
                        '{ "query": "{ tasksCollection(first: 10) { edges { node { id title } } } }" }',
                    ].join('\n'),
                },
            ],
        },
        notSame([
            'As on Supabase, pg_graphql is off in a new project : a migration, or the button of the panel, turns it on.',
            'Use POST : Supabase\'s gateway names no schema for a GET, and API Maker answers the same.',
            'Keep "graphql_public" in [api] schemas when you write the list yourself.',
        ]),
    ],
    faqs: [
        { q: 'Is it the same GraphQL as Supabase?', a: 'Yes : the same extension, pg_graphql, called the way Supabase\'s gateway calls it, with the same answers and errors.' },
        { q: 'Does Row Level Security apply?', a: 'Yes. Each query runs as the role of its caller, with the claims of its token.' },
    ],
    sources: [SUPABASE_SOURCE.graphql],
    related: [part('rest-api'), part('row-level-security'), part('queues'), PILLAR_LINK],
};

// ── Cron ───────────────────────────────────────────────────────────────────────────────────────────────────────

const CRON: TopicPage = {
    path: '/supabase-alternative/cron',
    name: 'Cron',
    parent: PARENT,
    metaTitle: 'Supabase Cron (pg_cron) and Schedulers, Self-Hosted',
    metaDescription: 'Your pg_cron jobs keep running in PostgreSQL on API Maker. Beside them, schedulers run your TypeScript or JavaScript on intervals or cron lines.',
    chip: CHIP,
    edition: 'open',
    title: 'Supabase Cron, and schedulers in code',
    answer: 'Your pg_cron jobs stay in PostgreSQL and run there, as on Supabase : the import keeps them as SQL. Beside them, API Maker has '
        + 'schedulers : code in TypeScript or JavaScript that runs on an interval or a cron expression, with its logs in the admin panel.',
    facts: [
        { icon: 'fa-database', label: 'pg_cron', value: 'Kept, runs in PostgreSQL' },
        { icon: 'fa-clock', label: 'Schedulers', value: 'Intervals and cron expressions' },
        { icon: 'fa-code', label: 'Their code', value: 'TypeScript or JavaScript' },
        { icon: 'fa-plug', label: 'They call', value: 'Your tables, APIs and other services' },
        { icon: 'fa-list', label: 'Logs', value: 'In the admin panel' },
        { icon: 'fa-code-branch', label: 'Stored', value: 'As files, in Git' },
    ],
    actions: [{ label: 'Schedulers', icon: 'fa-clock', path: '/schedule' }, MOVE, PILLAR],
    sections: [
        cronWalk(),
        {
            kind: 'code',
            title: 'Both ways,',
            accent: 'side by side',
            snippets: [
                {
                    title: 'pg_cron : stays in your migrations',
                    file: 'cron.sql',
                    lang: 'text',
                    code: [
                        `select cron.schedule('nightly-cleanup', '0 3 * * *',`,
                        `  $$ delete from public.sessions where expires_at < now() $$);`,
                    ].join('\n'),
                },
                {
                    title: 'A scheduler of API Maker',
                    file: 'expire-carts.ts',
                    code: [
                        'import * as T from \'types\';',
                        '',
                        'async function main(g: T.IAMGlobal) {',
                        '    const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);',
                        '    const result = await g.sys.db.updateMany({',
                        '        instance: \'postgres\', database: \'shop\', collection: \'carts\',',
                        '        find: { status: \'open\', updatedAt: { $lt: dayAgo } },',
                        '        updateData: { status: \'expired\' },',
                        '    });',
                        '    g.logger.log(`${result.updatedRowsCount} carts expired`);',
                        '}',
                        'module.exports = main;',
                    ].join('\n'),
                },
            ],
        },
        {
            kind: 'cards',
            title: 'Which one',
            accent: 'to use',
            intro: 'Supabase\'s docs advise no more than 8 jobs at once, each under 10 minutes.',
            cards: [
                { icon: 'fa-database', title: 'pg_cron', text: 'For SQL on your own tables, close to the data. Nothing changes from Supabase.' },
                { icon: 'fa-clock', title: 'A scheduler', text: 'For code that calls other services, mails, files or several databases, with its logs.', path: '/schedule' },
            ],
        },
    ],
    faqs: [
        { q: 'Why did my cron job not run?', a: 'Look at cron.job_run_details : it holds each run with its message. No row at all : the job is not there, or its schedule is in UTC and not in your time. A row with failed : the message is the error of your SQL.' },
        { q: 'Do my pg_cron jobs keep running?', a: 'Yes. They live in PostgreSQL : the import keeps them as SQL, and they run as before.' },
        { q: 'What can a scheduler do that pg_cron cannot?', a: 'Run code in TypeScript or JavaScript : call an outside API, read several databases, send events, write logs you search in the panel.' },
    ],
    sources: [SUPABASE_SOURCE.cron],
    related: [{ label: 'Schedulers', path: '/schedule', text: 'Code on intervals or cron expressions', icon: 'fa-clock' }, part('queues'), part('edge-functions'), PILLAR_LINK],
};

// ── Queues ─────────────────────────────────────────────────────────────────────────────────────────────────────

const QUEUES: TopicPage = {
    path: '/supabase-alternative/queues',
    name: 'Queues',
    parent: PARENT,
    metaTitle: 'Supabase Queues (pgmq) on Your Own Server',
    metaDescription: 'Supabase Queues on API Maker : pgmq in your database, send, read, pop, archive and delete with supabase-js, grants and RLS per queue, a Queues page.',
    chip: CHIP,
    edition: 'open',
    title: 'Supabase Queues, on your own server',
    answer: 'Supabase Queues are pgmq : queues of messages kept in PostgreSQL. API Maker answers them as Supabase does, so your app calls send, '
        + 'read, pop, archive and delete of the schema pgmq_public with supabase-js. Grants and Row Level Security decide who sends and who '
        + 'reads, and the admin panel has a page to make queues and see their messages.',
    facts: [
        { icon: 'fa-inbox', label: 'Engine', value: 'pgmq, in PostgreSQL' },
        { icon: 'fa-code', label: 'From the app', value: 'supabase.schema(\'pgmq_public\').rpc()' },
        { icon: 'fa-shield-halved', label: 'Access', value: 'Grants and policies per queue' },
        { icon: 'fa-table-columns', label: 'Panel', value: 'Make, empty, drop, send, read' },
        { icon: 'fa-database', label: 'In a transaction', value: 'With the writes of a function' },
        { icon: 'fa-vial-circle-check', label: 'Checked', value: 'Answers recorded on Supabase' },
    ],
    actions: [docs('queues'), MOVE, PILLAR],
    sections: [
        queuesWalk(),
        notSame(['Add "pgmq_public" to [api] schemas of config.toml, as you expose it on Supabase.']),
    ],
    faqs: [
        { q: 'Are my queues kept?', a: 'Yes, when a project of your computer moves : its database is copied whole, messages included. A project of supabase.com moves by a dump, and a dump leaves queues out : make them again with pgmq.create().' },
        { q: 'Who may use a queue?', a: 'The secret key uses every queue. Others need grants on the tables of the queue, and its policies when Row Level Security is on.' },
    ],
    sources: [SUPABASE_SOURCE.queues],
    related: [part('cron'), part('graphql'), part('rest-api'), PILLAR_LINK],
};

// ── Vectors ────────────────────────────────────────────────────────────────────────────────────────────────────

const VECTOR: TopicPage = {
    path: '/supabase-alternative/vector',
    name: 'Vectors',
    parent: PARENT,
    metaTitle: 'Supabase Vector (pgvector) Alternative, Self-Hosted',
    metaDescription: 'pgvector on API Maker as on Supabase : vector columns in your tables, similarity search in a SQL function called with supabase.rpc(), on your server.',
    chip: CHIP,
    edition: 'open',
    title: 'Vectors with pgvector, on your own server',
    answer: 'pgvector works on API Maker as on Supabase : vector columns live in your tables, and a similarity search is a SQL function your app '
        + 'calls with supabase.rpc(). The extension stays in PostgreSQL, so your embeddings and your other data stay in the same database, '
        + 'on your server.',
    facts: [
        { icon: 'fa-braille', label: 'Extension', value: 'pgvector, in PostgreSQL' },
        { icon: 'fa-table', label: 'Columns', value: 'vector, read and written as lists' },
        { icon: 'fa-magnifying-glass', label: 'Search', value: 'A SQL function, through RPC' },
        { icon: 'fa-shield-halved', label: 'Rows', value: 'Decided by your policies' },
        { icon: 'fa-server', label: 'Data', value: 'On your server' },
        { icon: 'fa-plug', label: 'Also', value: 'API Maker\'s own APIs read them' },
    ],
    actions: [MOVE, docs('compatibility', 'Compatibility'), PILLAR],
    sections: [{
        kind: 'code',
        title: 'Store,',
        accent: 'then search',
        snippets: [
            {
                title: 'A table and a search function',
                file: 'vectors.sql',
                lang: 'text',
                code: [
                    'create extension if not exists vector;',
                    'create table public.documents (id bigserial primary key, body text, embedding vector(1536));',
                    '',
                    'create function public.match_documents(query vector(1536), how_many int)',
                    'returns setof public.documents language sql stable as $$',
                    '  select * from public.documents order by embedding <=> query limit how_many',
                    '$$;',
                ].join('\n'),
            },
            {
                title: 'Search from the app',
                file: 'search.ts',
                lang: 'ts',
                code: `const { data } = await supabase.rpc('match_documents', { query: embedding, how_many: 5 })`,
                note: 'The embedding comes from the AI provider of your choice, or from Supabase.ai in an Edge Function (gte-small : vector(384)).',
            },
        ],
    }],
    faqs: [
        { q: 'Does pgvector work?', a: 'Yes : it is an extension of PostgreSQL. Columns are read and written through REST, and searches run as SQL functions through RPC.' },
        { q: 'Do policies apply to searches?', a: 'Yes. The function runs as the role of the caller, unless you make it security definer.' },
    ],
    sources: [{ label: 'Supabase AI and Vectors', url: 'https://supabase.com/docs/guides/ai' }],
    related: [part('rest-api'), part('edge-functions'), { ...GRIDA_LINK, label: 'Grida, pictures found by meaning', text: 'An open source design canvas on API Maker, its picture search with pgvector' }, PILLAR_LINK],
};

// ── Studio ─────────────────────────────────────────────────────────────────────────────────────────────────────

const STUDIO: TopicPage = {
    path: '/supabase-alternative/studio',
    name: 'Studio',
    parent: PARENT,
    metaTitle: 'Supabase Studio Alternative : an Admin Panel You Host',
    metaDescription: 'The admin panel of API Maker has a Supabase section : Auth, Storage, Edge Functions, Realtime, Policies, Mail, Queues, GraphQL, and the import report.',
    chip: CHIP,
    edition: 'open',
    title: 'Supabase Studio, and much more',
    answer: 'API Maker\'s admin panel takes the place of Supabase Studio. Its Supabase section shows the project : its keys, the users of Auth, the '
        + 'buckets of Storage, the Edge Functions, Realtime, the policies, the mails, the queues, GraphQL and the import report. Around it, the '
        + 'rest of the panel tests every API, searches the logs, shows the tables as a diagram and checks your code for data leaks.',
    facts: [
        { icon: 'fa-table-columns', label: 'Supabase section', value: '13 pages' },
        { icon: 'fa-paper-plane', label: 'API Testing', value: 'Every API, with its logs' },
        { icon: 'fa-sitemap', label: 'ER Diagram', value: 'Your tables and links' },
        { icon: 'fa-list', label: 'Logs', value: 'Search every call you log' },
        { icon: 'fa-shield-halved', label: 'Security report', value: 'Data leaks in your code' },
        { icon: 'fa-server', label: 'Served by', value: 'API Maker itself' },
    ],
    actions: [docs('panel'), MOVE, PILLAR],
    sections: [
        studioWalk(),
        {
            kind: 'table',
            title: 'The Supabase',
            accent: 'section',
            rowTitle: 'Page',
            columns: ['What it shows'],
            rows: [
                { label: 'Overview', values: ['The addresses and the keys, the database, how policies and webhooks run'] },
                { label: 'Auth', values: ['How people sign in, and the users : search, remove'] },
                { label: 'Storage', values: ['The buckets, their files, where the files are kept'] },
                { label: 'Edge Functions', values: ['Each function, its file and its address, whether it runs, and the last lines it wrote'] },
                { label: 'Realtime', values: ['The tables which send their changes, the channels and their clients'] },
                { label: 'Secrets', values: ['The names of the secrets and a digest of each value, never the value'] },
                { label: 'Mail and SMS', values: ['How they go out, a test of each, and every message kept on your computer'] },
                { label: 'Policies', values: ['Row Level Security of each table'] },
                { label: 'Webhooks', values: ['The database webhooks and their deliveries'] },
                { label: 'Shadow mode', values: ['The answers which differed while Supabase still answered'] },
                { label: 'GraphQL and Queues', values: ['Turn them on, run a query, see the messages'] },
                { label: 'Import report', values: ['What each statement of your migrations became'] },
            ],
        },
        {
            kind: 'cards',
            title: 'And the rest of',
            accent: 'the panel',
            cards: [
                { icon: 'fa-paper-plane', title: 'API Testing', text: 'Send any request, see its answer, its logs and its database calls.', path: '/developer-tools' },
                { icon: 'fa-shield-halved', title: 'Security report', text: 'Where a person can read rows that are not theirs, and the fix.', path: '/api-security-report' },
                { icon: 'fa-code-branch', title: 'Git', text: 'Branches, commits, push and pull from the panel.', path: '/git-deployment' },
            ],
        },
    ],
    faqs: [
        { q: 'Is there a table editor?', a: 'The tables of the project show in the panel, as a diagram and through API Testing, where rows are read, saved and removed.' },
        { q: 'Does the panel need its own server?', a: 'No. API Maker serves it, on the port Studio used (54323 for a project of the Supabase CLI).' },
    ],
    sources: [{ label: 'Supabase Studio on GitHub', url: 'https://github.com/supabase/supabase/tree/master/apps/studio' }],
    related: [part('local-development'), part('migrate'), { label: 'Developer tools', path: '/developer-tools', text: 'API Testing, interfaces and workspaces', icon: 'fa-screwdriver-wrench' }, PILLAR_LINK],
};

// ── Local development and the CLI ──────────────────────────────────────────────────────────────────────────────

const LOCAL: TopicPage = {
    path: '/supabase-alternative/local-development',
    name: 'CLI and local development',
    parent: PARENT,
    metaTitle: 'Supabase Local Development and CLI, the Light Way',
    metaDescription: 'Put npx api-maker in front of a Supabase command : status, gen types, migrations, functions and secrets, with one engine in place of a stack of containers.',
    chip: CHIP,
    edition: 'open',
    title: 'Local development, with npx api-maker in front',
    answer: 'To run a Supabase command on API Maker, put npx api-maker in front of it : npx api-maker supabase status -o env prints the same '
        + 'names, gen types writes the same file byte for byte, and migrations, functions and secrets have the same verbs. npx api-maker dev '
        + 'runs one engine on the ports of your project. It keeps every mail and every SMS for you to read, and needs no provider.',
    checked: CHECKED_TEXT,
    facts: [
        { icon: 'fa-terminal', label: 'The rule', value: 'npx api-maker in front' },
        { icon: 'fa-play', label: 'Start', value: 'npx api-maker dev' },
        { icon: 'fa-file-code', label: 'Types', value: 'The same file, byte for byte' },
        { icon: 'fa-envelope', label: 'Mails and SMS', value: 'Kept for you to read' },
        { icon: 'fa-stethoscope', label: 'Check', value: 'npx api-maker doctor' },
        { icon: 'fa-plug', label: 'Ports', value: 'Your project\'s : .env unchanged' },
    ],
    actions: [docs('cli'), MOVE, PILLAR],
    sections: [
        localWalk(),
        {
            kind: 'table',
            title: 'The same',
            accent: 'verbs',
            rowTitle: 'Supabase CLI',
            columns: ['API Maker'],
            rows: [
                { label: 'supabase start, stop', values: ['npx api-maker supabase start, stop'] },
                { label: 'supabase status -o env', values: ['npx api-maker supabase status -o env : API_URL, ANON_KEY, SERVICE_ROLE_KEY, DB_URL, MAILPIT_URL…'] },
                { label: 'supabase gen types typescript', values: ['npx api-maker supabase gen types typescript'] },
                { label: 'supabase migration new, list, up', values: ['npx api-maker supabase migration new, list, up'] },
                { label: 'supabase functions new, serve', values: ['npx api-maker supabase functions new, serve'] },
                { label: 'supabase secrets set, list, unset', values: ['npx api-maker supabase secrets set, list, unset'] },
                { label: 'supabase init', values: ['npx api-maker supabase init'] },
            ],
        },
        {
            kind: 'cards',
            title: 'What runs on',
            accent: 'your machine',
            intro: 'The Supabase CLI starts its stack in Docker. Its native runtime, without Docker, is experimental, for Linux and Apple silicon.',
            cards: [
                { icon: 'fa-cube', title: 'One engine', text: 'API Maker answers REST, Auth, Storage, Realtime and GraphQL in one process, and runs your Edge Functions in Deno.' },
                { icon: 'fa-database', title: 'Your database', text: 'Its own PostgreSQL in Docker, or the URL of a PostgreSQL you run.' },
                { icon: 'fa-envelope', title: 'Your mails and SMS', text: 'Kept on your computer : read each one in the admin panel, or with Mailpit\'s API on the same port. Any phone number signs in.' },
            ],
        },
    ],
    faqs: [
        { q: 'Does it need Docker?', a: 'Only for the PostgreSQL and the Redis it starts itself. Give it the URLs of yours, and it needs no Docker.' },
        { q: 'Do I need a mail or SMS provider on my computer?', a: 'No. Every mail and every SMS is kept on your computer. You need a provider only when people use the app on the Internet.' },
        { q: 'Do my tests change?', a: 'No. status -o env prints the names your tests read, on the same ports.' },
    ],
    sources: [SUPABASE_SOURCE.local],
    related: [part('studio'), part('migrate'), part('client-libraries'), PILLAR_LINK],
};

// ── Client libraries ───────────────────────────────────────────────────────────────────────────────────────────

const CLIENTS: TopicPage = {
    path: '/supabase-alternative/client-libraries',
    name: 'Client libraries',
    parent: PARENT,
    metaTitle: 'Supabase Client Libraries, Self-Hosted : JS, Python, C#, Go',
    metaDescription: 'supabase-js and the Supabase SDKs of other languages talk to API Maker unchanged. api-maker-client starts the engine next to the app, in 8 languages.',
    chip: CHIP,
    edition: 'open',
    title: 'Your Supabase SDK, unchanged',
    answer: 'API Maker answers Supabase\'s APIs over HTTP, so the Supabase SDK of any language talks to it : point it at the engine\'s URL. '
        + 'api-maker-client does one thing more : it starts the engine of the app\'s api_maker folder when it does not run. It exists for '
        + 'JavaScript and TypeScript, Python, Go, Rust, C# and .NET, Kotlin and Java, and PHP.',
    facts: [
        { icon: 'fa-code', label: 'JavaScript', value: 'supabase-js, one import' },
        { icon: 'fa-cubes', label: 'Languages', value: 'JS, Python, Go, Rust, C#, Kotlin, Java, PHP' },
        { icon: 'fa-rocket', label: 'The engine', value: 'Started by the client' },
        { icon: 'fa-toggle-off', label: 'Back', value: 'API_MAKER=off' },
        { icon: 'fa-mobile-screen', label: 'Browsers, apps', value: 'The SDK, with the server\'s URL' },
        { icon: 'fa-vial-circle-check', label: 'Checked', value: 'supabase-py 2.34, supabase-csharp 8.17' },
    ],
    actions: [docs('client'), docs('languages', 'Other languages'), PILLAR],
    sections: [
        {
            kind: 'table',
            title: 'Every',
            accent: 'language',
            rowTitle: 'Language',
            columns: ['Install', 'With'],
            rows: [
                { label: 'JavaScript, TypeScript', values: [`npm install ${PACKAGES.client}`, 'supabase-js'] },
                { label: 'Python', values: ['pip install api-maker-client', 'supabase-py'] },
                { label: 'Go', values: ['go get github.com/sava-info-systems/api-maker-client/v4', 'supabase-go, postgrest-go'] },
                { label: 'Rust', values: ['cargo add api-maker-client', 'postgrest, supabase-rs'] },
                { label: 'C#, .NET', values: ['dotnet add package api-maker-client', 'supabase-csharp'] },
                { label: 'Kotlin, Java', values: ['dev.apimaker:api-maker-client', 'supabase-kt'] },
                { label: 'PHP', values: ['composer require sava-info-systems/api-maker-client', 'any PostgREST client'] },
            ],
        },
        {
            kind: 'code',
            title: 'Python,',
            accent: 'as before',
            snippets: [{
                title: 'supabase-py, with the engine started for you',
                file: 'app.py',
                code: [
                    'from api_maker_client import create_client',
                    '',
                    'supabase = create_client(os.environ["SUPABASE_URL"], os.environ["SUPABASE_ANON_KEY"])',
                    'rows = supabase.table("tasks").select("id, title").eq("status", "todo").execute()',
                ].join('\n'),
            }],
        },
        HTTP_CLIENTS,
        {
            kind: 'code',
            title: 'Next.js,',
            accent: 'with the engine inside',
            intro: 'Apps which render on their server keep the session in cookies, with @supabase/ssr. The client brings it under its own name : one import changes.',
            snippets: [{
                title: 'The client of the server',
                file: 'lib/supabase/server.ts',
                code: [
                    '// Before',
                    'import { createServerClient } from "@supabase/ssr"',
                    '',
                    '// After : the same function',
                    'import { createServerClient } from "@sava-info-systems/api-maker-client/ssr"',
                ].join('\n'),
                note: `On your own server the engine then runs in the process of the app. Zola, an open source AI chat, sent ${ZOLA.tests.pages.supabase.requests} requests over HTTP for ${ZOLA.tests.pages.supabase.pages} of its pages, and ${ZOLA.tests.client.pages.requests} with this client. Needs version 4.8.2 or newer.`,
            }],
        },
        notSame([
            'Flutter and Swift have no api-maker-client : their Supabase SDK points at the URL of the engine.',
            'In a browser, a worker or an edge runtime the client is plain supabase-js against the URL it is given.',
        ]),
    ],
    faqs: [
        { q: 'Is there a Supabase library for Java?', a: 'Not an official one. Supabase\'s official library for the JVM is supabase-kt, for Kotlin, and its users made small ones for Java. You need none : sign in and read tables with the HTTP client of the JDK, as shown above.' },
        { q: 'Do I need api-maker-client?', a: 'No. Any Supabase SDK works against the engine\'s URL. The client only starts the engine for you on a developer\'s machine.' },
        { q: 'Which versions were checked?', a: 'supabase-js 2.121 with 191 tests and its own, supabase-py 2.34, supabase-csharp 8.17, supabase-kt 3.9, and the adapters of Go, Rust and PHP.' },
    ],
    sources: [SUPABASE_SOURCE.clients],
    related: [ZOLA_LINK, part('local-development'), part('compatibility'), PILLAR_LINK],
};

// ── Compatibility ──────────────────────────────────────────────────────────────────────────────────────────────

// The answers of a column of ANSWERS, all areas together
const count = (column: 2 | 4) => ANSWERS.reduce((sum, row) => sum + row[column], 0).toLocaleString('en-US');

const COMPATIBILITY: TopicPage = {
    path: '/supabase-alternative/compatibility',
    name: 'Compatibility',
    parent: PARENT,
    metaTitle: 'Supabase Compatible : What API Maker Answers, and the Proof',
    metaDescription: 'What of Supabase API Maker answers today, and what it does not : checked with 8,659 answers of Supabase itself, and with Supabase\'s own tests.',
    chip: CHIP,
    edition: 'open',
    title: 'Compatible with Supabase, and the proof',
    answer: 'API Maker answers Supabase\'s REST, RPC, Auth, Storage, Realtime, Edge Functions, GraphQL and Queues. The proof : both are '
        + 'asked the same things, and 8,659 answers of Supabase itself are asked of every version of API Maker. Supabase\'s own tests '
        + 'run against it without a change, and so do the 191 tests of an app made for this. What is not there is listed below.',
    facts: [
        { icon: 'fa-vial-circle-check', label: 'Answers', value: '8,659, recorded on Supabase CLI 3.8.0' },
        { icon: 'fa-microphone', label: 'An app', value: '191 tests, in 13 groups' },
        { icon: 'fa-code', label: 'Client', value: 'supabase-js 2.121.0, with its own tests' },
        { icon: 'fa-list-check', label: 'Import', value: '178 of 178 objects, 52 of 54 settings' },
        { icon: 'fa-database', label: 'Database', value: 'Postgres 17' },
        { icon: 'fa-calendar-day', label: 'Checked', value: '29 Dec 2026 on macOS, 16 Dec on Linux and Windows' },
    ],
    actions: [docs('compatibility'), MOVE, PILLAR],
    sections: [
        checkWalk(),
        {
            kind: 'table',
            title: 'What is',
            accent: 'done',
            rowTitle: 'Supabase',
            columns: ['On API Maker'],
            rows: [
                { label: 'Database REST and RPC', values: ['/rest/v1 and /rest/v1/rpc, with sums, averages and groups'] },
                { label: 'Row Level Security', values: ['Applied by PostgreSQL to every request'] },
                { label: 'Views, triggers, SQL functions', values: ['Stay in PostgreSQL'] },
                { label: 'Generated types', values: ['The same file, byte for byte'] },
                { label: 'Auth', values: ['Passwords, magic links, codes by email and SMS, anonymous users, OAuth, ID tokens, SAML, passkeys, MFA, admin APIs, every hook'] },
                { label: 'Mails and SMS of Auth', values: ['Sent by your own provider, through Supabase\'s own hooks. Kept for you to read on your computer'] },
                { label: 'Storage', values: ['Buckets, signed URLs, image transformations, TUS, the S3 protocol'] },
                { label: 'Realtime', values: ['Database changes, broadcast, presence, private channels'] },
                { label: 'Edge Functions', values: ['Deno in a sandbox, a process for each function : packages, streaming, WebSockets, secrets, Supabase.ai'] },
                { label: 'GraphQL, Queues', values: ['pg_graphql at /graphql/v1, pgmq through rpc()'] },
                { label: 'Cron, Vault, pgvector', values: ['Stay in PostgreSQL'] },
                { label: 'Database webhooks', values: ['Delivered by API Maker, or by pg_net'] },
                { label: 'Studio, CLI', values: ['The admin panel ; npx api-maker supabase …'] },
                { label: 'The settings file', values: ['config.jsonc of today\'s Supabase CLI, or the older config.toml'] },
            ],
        },
        notSame([
            'Emails of Auth : supabase.com has a small mail server for tests, 2 an hour to your team. Here your own provider sends every one.',
            'Auth : codes by WhatsApp, Web3 wallets.',
            'Storage : analytics buckets, vector buckets, older versions of a file.',
            'Edge Functions : Deno.openKv, Deno.cron.',
            'Platform : branching and Supabase\'s Management API.',
        ], 'Not there, or not the same.'),
        {
            kind: 'table',
            id: 'answers',
            title: 'What is compared,',
            accent: 'area by area',
            wide: true,
            intro: `${count(2)} answers of Supabase, recorded and asked again of API Maker. ${count(4)} of them may differ, on purpose : most take a request which Supabase refuses. Each of these is in a list, with its reason. Every other answer is the same.`,
            rowTitle: 'What is asked',
            columns: ['Part of Supabase', 'Answers compared', 'May differ, on purpose'],
            rows: ANSWERS.map(([area, asked, answers, , covered]) => ({ label: asked, values: [area, answers.toLocaleString('en-US'), covered ? covered.toLocaleString('en-US') : 'None'] })),
        },
        {
            kind: 'specs',
            title: 'How it is',
            accent: 'checked',
            intro: 'Everything Supabase has is in a list of 1,191 lines, and 28 stories ask both sides. TeamBoard is a Supabase app made for this : teams, projects, tasks, comments, labels, files, live updates.',
            specs: [
                { icon: 'fa-table', label: 'Its database', value: '14 tables, 26 functions, 44 policies, 4 triggers, 2 views, a second schema' },
                { icon: 'fa-user-lock', label: 'Its Auth', value: 'Passwords, codes, magic links, recovery, anonymous, MFA, OAuth, the admin API, SMS codes, hooks for tokens and SMS' },
                { icon: 'fa-folder-open', label: 'Its Storage', value: 'A public bucket with limits, a private bucket with policies, signed URLs and uploads' },
                { icon: 'fa-bolt', label: 'Its functions', value: '6 Edge Functions, a database webhook, pg_cron jobs, Vault' },
                { icon: 'fa-microphone', label: 'The record', value: 'Every answer of Supabase CLI 3.8.0 kept, with ids, times and tokens made stable' },
                { icon: 'fa-check-double', label: 'The check', value: 'The same 191 tests on API Maker, Supabase stopped : the same answers, on macOS and on Linux' },
            ],
        },
    ],
    faqs: [
        { q: 'Is API Maker fully compatible with Supabase?', a: 'With the APIs of Supabase an app calls, yes, for what the table above lists. The list under it says what is not done yet.' },
        { q: 'Which versions of Supabase were checked?', a: `Supabase CLI 3.8.0 with supabase-js 2.121.0, Postgres 17.12, GoTrue 2.200, PostgREST 16.8, Realtime 2.194 and Storage 1.112.` },
    ],
    datasets: [SUPABASE_ANSWERS_COMPARED],
    sources: [SUPABASE_SOURCE.github],
    related: [PROJECTS_LINK, ZOLA_LINK, part('migrate'), PILLAR_LINK],
};

// ── Lovable ────────────────────────────────────────────────────────────────────────────────────────────────────

const LOVABLE: TopicPage = {
    path: '/supabase-alternative/lovable',
    name: 'Lovable apps',
    parent: PARENT,
    metaTitle: 'Self-Host a Lovable App\'s Backend : Keep Your Supabase Code',
    metaDescription: 'A Lovable app talks to Supabase. Run its backend on your own server with API Maker : the same supabase-js code, your migrations, functions and users.',
    chip: CHIP,
    edition: 'open',
    title: 'Your Lovable app, on a backend of your own',
    answer: 'A Lovable app talks to Supabase : its code uses supabase-js, and its repository holds the migrations and the Edge Functions in '
        + 'supabase/. Lovable\'s own docs move that backend to managed or self-hosted Supabase only. API Maker answers the same APIs, so the '
        + 'app keeps its code and runs its backend on your own server, free and open source.',
    checked: 'Facts about Lovable come from its own docs, read on 29 December 2026.',
    facts: [
        { icon: 'fa-code', label: 'Your code', value: 'Unchanged : supabase-js' },
        { icon: 'fa-folder-tree', label: 'From the repo', value: 'Migrations and Edge Functions' },
        { icon: 'fa-users', label: 'Users', value: 'Passwords kept, from the export' },
        { icon: 'fa-server', label: 'Backend', value: 'On your server' },
        { icon: 'fa-code-fork', label: 'License', value: OPEN_SOURCE.license },
        { icon: 'fa-robot', label: 'Bolt, v0, Cursor', value: 'The same, for any supabase-js app' },
    ],
    actions: [docs('lovable', 'The steps'), MOVE, PILLAR],
    sections: [
        lovableWalk(),
        LOVABLE_NAMES,
        notSame([
            'Lovable\'s AI features and app connectors run through Lovable : replace them with your own providers, as Lovable\'s docs say for any move.',
            'People sign in again after the move : their passwords are kept, their sessions are not.',
            'The import reads supabase/migrations. A project whose migrations are in drizzle/migrations applies them itself, in their recorded order.',
            'The mails of sign-up and password reset go out with a mail provider of your own. One command writes the function which sends them.',
            'An Edge Function which uses Deno.openKv or Deno.cron needs a change : the import report says which.',
        ]),
    ],
    faqs: [
        { q: 'How do I move my Lovable app off Lovable hosting?', a: 'Connect Git, clone the repository, and build it yourself : npm run build. An older app gives a folder of files for any web server, a newer one a Node.js program. The backend moves apart from it, and needs its own place : Supabase, or API Maker on your server.' },
        { q: 'What is VITE_SUPABASE_URL?', a: 'The address of the backend, in the .env of an app built with Vite. Its brother VITE_SUPABASE_PUBLISHABLE_KEY is the key for browsers. Both are written into the pages at build time, so build again after a change.' },
        { q: 'Can I self-host the backend of a Lovable app?', a: 'Yes. Its repository holds the migrations and Edge Functions of its Supabase backend, and API Maker answers the APIs the app calls.' },
        { q: 'Do my users keep their passwords?', a: 'Yes. Lovable\'s export holds the accounts with their password hashes, and API Maker\'s Auth reads them in auth.users.' },
        { q: 'Does it work for Bolt, v0 or Cursor apps?', a: 'Yes, for any app that uses supabase-js : the steps are the same.' },
    ],
    sources: [
        { label: 'Lovable : deploying and hosting outside Lovable', url: 'https://docs.lovable.dev/tips-tricks/external-deployment-hosting' },
        { label: 'Lovable : deployment, hosting and ownership', url: 'https://docs.lovable.dev/tips-tricks/deployment-hosting-ownership' },
    ],
    related: [part('migrate'), part('edge-functions'), part('self-hosted'), PILLAR_LINK],
};

export const SUPABASE_PAGES: Record<string, TopicPage> = {
    'index': PILLAR_PAGE,
    'self-hosted': SELF_HOSTED,
    'migrate': MIGRATE,
    'pricing': PRICING,
    'rest-api': REST_API,
    'auth': AUTH,
    'emails-and-sms': EMAILS,
    'row-level-security': RLS,
    'storage': STORAGE,
    'realtime': REALTIME,
    'edge-functions': FUNCTIONS,
    'graphql': GRAPHQL,
    'cron': CRON,
    'queues': QUEUES,
    'vector': VECTOR,
    'studio': STUDIO,
    'local-development': LOCAL,
    'client-libraries': CLIENTS,
    'compatibility': COMPATIBILITY,
    'lovable': LOVABLE,
};

// Every part has its page, and every page its part
for (const item of PARTS) {
    if (!SUPABASE_PAGES[item.slug]) throw new Error(`supabase-alternative.content.ts : the part ${item.slug} has no page`);
}
