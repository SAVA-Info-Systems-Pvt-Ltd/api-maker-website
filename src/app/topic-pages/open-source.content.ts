import type { TopicCard, TopicPage } from './topic-page.types';
import { GITHUB, OPEN_SOURCE, PACKAGES, PUBLISHED, listWords } from '../shared/editions';

/*
 * /open-source : API Maker, free and open source. What it has comes from its code : the list is in
 * api_maker_be_rust/notes/dropin_replacement_of_supabase_website_and_docs_update_plan.md, section 4.
 * Owner's rules (16 Dec 2026) :
 * - It is called "API Maker" alone, and it is simply open source : never a list of which parts are, which would make a
 *   reader feel that only a few things are open. The backend, the frontend and every client are ; the website, the docs and
 *   Launchpad will be.
 * - It runs on one server or on many : its own data in SQLite, or in MongoDB when several servers share it.
 * - This page never names API Maker Enterprise : not in its words, its questions or its links. The menu and the footer leave
 *   their link to it out on this page (navbar.component.ts, footer.component.ts). /enterprise is the door to all of it.
 * - A link to something not published yet is never shown (src/app/shared/editions.ts).
 */

// What API Maker does : a card for each part, with its page
const OPEN_CARDS: TopicCard[] = [
    { icon: 'fa-bolt', title: 'APIs for every table', text: `Connect ${listWords(OPEN_SOURCE.databases)} : every table gets secure REST APIs, with no code.`, path: '/auto-generated-apis-from-database' },
    { icon: 'fa-code', title: 'Your own APIs', text: `Custom APIs, hooks, events and schedulers in ${OPEN_SOURCE.languages}, live on save.`, path: '/custom-api' },
    { icon: 'fa-right-left', title: 'Supabase\'s APIs', text: 'A Supabase app keeps supabase-js and runs on API Maker.', path: '/supabase-alternative' },
    { icon: 'fa-tower-broadcast', title: 'WebSockets', text: 'Live updates for web and mobile apps, on APIs, tables and your own events.', path: '/websockets' },
    { icon: 'fa-window-maximize', title: 'SSR websites', text: 'Websites in TSX rendered next to your data, with sign-in and forms.', path: '/ssr-websites' },
    { icon: 'fa-shield-halved', title: 'Security report', text: 'Finds code where a person can read rows that are not theirs, with fixes.', path: '/api-security-report' },
    { icon: 'fa-user-shield', title: 'Access control', text: 'Tokens, groups and field rules ; sign-in with Google, Azure, AWS Cognito or your own provider.', path: '/access-management' },
    { icon: 'fa-vial', title: 'Tests', text: 'API Testing for every API, and test cases with mocks and coverage.', path: '/inbuilt-testing' },
    { icon: 'fa-code-branch', title: 'Git', text: 'Every item is a file in Git ; deployment hooks pull it into the server.', path: '/git-deployment' },
    { icon: 'fa-database', title: 'Databases in one click', text: 'Install PostgreSQL, MySQL, MariaDB or MongoDB on your server, with its instance.', path: '/database-installer' },
    { icon: 'fa-key', title: 'Secrets', text: 'Keys and connection strings in encrypted secrets, out of Git.', path: '/secrets-management' },
    { icon: 'fa-gauge-high', title: 'Caching', text: 'One switch per table, kept in Redis, cleared when a row changes.', path: '/automatic-caching' },
    { icon: 'fa-clock', title: 'Schedulers', text: 'Your code on a timetable, once for all your servers, with failover.', path: '/schedule' },
    { icon: 'fa-layer-group', title: 'Migrations', text: 'Scripts that run once, in order, on every environment.', path: '/database-migrations' },
    { icon: 'fa-server', title: 'One server or many', text: 'Add servers as your users grow : they share their data and work as one.', path: '/architectures' },
];

const installSnippet = {
    title: 'With npm, on Linux, macOS or Windows',
    file: 'terminal',
    lang: 'bash' as const,
    code: [
        `npm install -g ${PACKAGES.engine}`,
        'api-maker init --docker     # its settings, and a Redis in Docker',
        'api-maker                   # the APIs on port 48246, the admin panel on port 4626',
    ].join('\n'),
    note: 'With Docker Compose, and on a new server : see Install API Maker.',
};

// What several servers have in common : the settings of their .env files (docs : where-api-maker-keeps-its-data)
const serversSnippet = {
    title: 'The same settings on every server',
    file: '.env',
    lang: 'bash' as const,
    code: [
        '# API Maker\'s own data : one MongoDB for all',
        'am__dataStore=mongodb://user:password@10.0.0.5:27017/api_maker?replicaSet=rs0',
        'am__logs__dataStore=mongodb://user:password@10.0.0.5:27017/api_maker_logs?replicaSet=rs0',
        '',
        '# One Redis for all',
        'am__redisInternal=\'{"nodes": [{"host": "10.0.0.6", "port": 6379, "pass": "…"}]}\'',
        'am__redisExternal=\'{"nodes": [{"host": "10.0.0.6", "port": 6379, "pass": "…"}]}\'',
        '',
        '# The same secrets : am__passJWT, am__passDBEncryptDecrypt, am__passCommunication',
    ].join('\n'),
    note: 'Copy the .env of the first server to the next one, give it a name of its own in am__serverName, and start it. It joins the others by itself.',
};

// The source on GitHub : the three repositories of the organization (the organization itself is linked from the navbar, the footer and /about)
const sourceCards: TopicCard[] = [
    { icon: 'fa-brands fa-github', title: 'api-maker', text: 'The engine, the admin panel and the clients. Read it, change it, send a pull request.', url: GITHUB.engine },
    { icon: 'fa-book', title: 'api-maker-docs', text: 'Every page of docs.apimaker.dev. Fix a typo or add an example.', url: GITHUB.docs },
    { icon: 'fa-globe', title: 'api-maker-website', text: 'The source of this website, apimaker.dev.', url: GITHUB.website },
];

const contributeCards: TopicCard[] = [
    { icon: 'fa-brands fa-github', title: 'Read the code', text: 'API Maker on GitHub : read it, change it, send a pull request. A star helps others find it.', url: PUBLISHED.github },
    { icon: 'fa-book', title: 'Read the docs', text: 'Every API, every setting and an example for each call.', url: 'https://docs.apimaker.dev' },
    { icon: 'fa-bug', title: 'Report a problem', text: 'On the issues of API Maker Planning, on GitHub.', url: 'https://github.com/APIMaker-dev/API-Maker-Planning/issues' },
];

export const OPEN_SOURCE_PAGE: TopicPage = {
    path: '/open-source',
    name: 'Open source',
    metaTitle: 'Open Source Backend Engine, Apache-2.0 – API Maker',
    metaDescription: `Free, open source backend (Apache-2.0) : REST APIs for ${listWords(OPEN_SOURCE.databases)}, Supabase's APIs, on one server or many.`,
    chip: { icon: 'fa-code-fork', label: 'Open source' },
    title: 'API Maker is open source',
    answer: `API Maker is open source, under the ${OPEN_SOURCE.licenseName}, and free. `
        + `Connect ${listWords(OPEN_SOURCE.databases)} and every table gets secure REST APIs ; your own logic runs in ${OPEN_SOURCE.languages}. `
        + 'It also answers Supabase\'s APIs, so a Supabase app moves to your own server with one import. Start on one server, and add '
        + 'servers as your users grow.',
    factsTitle: 'API Maker at a glance',
    facts: [
        { icon: 'fa-code-fork', label: 'License', value: OPEN_SOURCE.licenseName },
        { icon: 'fa-gears', label: 'Engine', value: 'One program, written in Rust' },
        { icon: 'fa-database', label: 'Databases', value: listWords(OPEN_SOURCE.databases) },
        { icon: 'fa-code', label: 'Your code', value: `${OPEN_SOURCE.languages}` },
        { icon: 'fa-right-left', label: 'Supabase\'s APIs', value: 'REST, Auth, Storage, Realtime, functions' },
        { icon: 'fa-server', label: 'Scales', value: 'From one server to as many as you need' },
    ],
    actions: [
        { label: 'Download Launchpad', icon: 'fa-download', path: '/download' },
        { label: 'Read the docs', icon: 'fa-book', url: 'https://docs.apimaker.dev' },
        { label: 'Source on GitHub', icon: 'fa-brands fa-github', url: PUBLISHED.github },
    ],
    sections: [
        {
            kind: 'cards',
            id: 'free',
            nav: { label: 'What you get', icon: 'fa-gift' },
            title: 'A whole backend,',
            accent: 'open source',
            cards: OPEN_CARDS,
        },
        {
            kind: 'cards',
            id: 'source',
            nav: { label: 'Source code', icon: 'fa-code-fork' },
            title: 'Read the',
            accent: 'source code',
            intro: `Everything is public on GitHub, under the ${OPEN_SOURCE.licenseName}. Open an issue, fork it, or send a pull request.`,
            cards: sourceCards,
        },
        {
            kind: 'code',
            id: 'install',
            nav: { label: 'Install', icon: 'fa-download' },
            title: 'Install',
            accent: 'it',
            intro: 'API Maker Launchpad, a free desktop app, installs it on your computer or on your own server. Or with npm :',
            snippets: [installSnippet],
        },
        {
            kind: 'steps',
            title: 'From install to',
            accent: 'your first API',
            steps: [
                { title: 'Install', text: 'Launchpad, npm or Docker. API Maker keeps its own data in SQLite, inside itself.' },
                { title: 'Connect your database', text: `${listWords(OPEN_SOURCE.databases)} : every table answers REST APIs at once.` },
                { title: 'Add your logic', text: `A custom API or a hook is one function in ${OPEN_SOURCE.languages}, live on save.` },
                { title: 'Secure it', text: 'Every API needs a token unless you make it public, and groups decide what each app may call.' },
            ],
        },
        {
            kind: 'steps',
            id: 'scale',
            nav: { label: 'Many servers', icon: 'fa-server' },
            title: 'From one server to',
            accent: 'as many as you need',
            intro: 'No limit on users, requests or servers : add a server when you need one.',
            steps: [
                { title: 'Start on one server', text: 'API Maker keeps its own data in SQLite. A small server is enough for a first app.' },
                { title: 'Keep its data in MongoDB', text: 'One command copies it there, and checks the copy. Several servers can then share it.' },
                { title: 'Add servers', text: 'Install API Maker on each one with the same settings, behind a load balancer. Add one more at any time.' },
                { title: 'They work as one', text: 'A change saved on one is live on all. The schedulers are shared, with failover, and a WebSocket client gets its messages whichever server holds it.' },
            ],
        },
        {
            kind: 'code',
            title: 'What the servers',
            accent: 'share',
            snippets: [serversSnippet],
        },
        {
            kind: 'cards',
            title: 'Join',
            accent: 'in',
            cards: contributeCards.map(card => ({ ...card })),
        },
    ],
    faqs: [
        { q: 'Is API Maker open source?', a: `Yes, under the ${OPEN_SOURCE.licenseName} : the backend, the frontend and the clients of every language. The website and the docs are open source too, on GitHub.` },
        { q: 'Where is the source code of API Maker?', a: `On GitHub : ${GITHUB.engine} holds the engine, the admin panel and the clients. The docs are in ${GITHUB.docs}, this website in ${GITHUB.website}, and ${GITHUB.org} lists them all.` },
        { q: 'Can I use it for commercial work?', a: `Yes. The ${OPEN_SOURCE.licenseName} lets you use it, change it and ship it in commercial products, with its notice kept.` },
        { q: 'How far does it scale?', a: 'As far as you add servers. They share one MongoDB and one Redis, and a load balancer spreads the requests. API Maker sets no limit on users, requests, APIs or servers.' },
        { q: 'Is there a hosted version?', a: 'No. API Maker runs on your own computer or servers, in any cloud or your own data centre.' },
    ],
    related: [
        { label: 'Supabase alternative', path: '/supabase-alternative', text: 'The open source, drop-in replacement for Supabase', icon: 'fa-right-left' },
        { label: 'API Maker vs Supabase', path: '/compare/supabase', text: 'Both open source, side by side, with a benchmark', icon: 'fa-scale-balanced' },
        { label: 'Written in Rust', path: '/supabase-alternative-in-rust', text: 'What is Rust in API Maker, and what is not', icon: 'fa-gears' },
        { label: 'All features', path: '/features', text: 'Every feature, by category', icon: 'fa-rocket' },
        { label: 'Install API Maker', path: '/api-maker-one-click-install-options', text: 'The desktop app, npm or Docker', icon: 'fa-download' },
    ],
};
