import type { TopicLink, TopicPage, TopicRow } from './topic-page.types';
import { ENTERPRISE, OPEN_SOURCE, PACKAGES, listWords } from '../shared/editions';

/*
 * The comparisons people make around Supabase : the list of its alternatives, and Supabase against Firebase, Appwrite and
 * PocketBase, with API Maker as the third column. They speak for API Maker and stay true (comparison rules of
 * compare.content.ts) :
 * - A fact about another product comes from its own pages, listed in `sources`, read on CHECKED.
 * - A fact about API Maker is about its open source edition, unless the words say Enterprise.
 */

const CHECKED = '16 December 2026';
const PARENT = { name: 'Compare', path: '/compare' };
const CHIP = { icon: 'fa-scale-balanced', label: 'Comparison' };
const checked = (names: string) => `Facts about ${names} come from their own pages, read on ${CHECKED}. Products change : check their pages before you decide.`;

const ACTIONS = [
    { label: 'Supabase alternative', icon: 'fa-right-left', path: '/supabase-alternative' },
    { label: 'Download Launchpad', icon: 'fa-download', path: '/download' },
];

const API_MAKER = {
    database: `PostgreSQL for Supabase's APIs ; ${listWords(OPEN_SOURCE.databases)} for API Maker's own APIs`,
    code: `Edge Functions in Deno ; custom APIs and hooks in ${OPEN_SOURCE.languages}`,
    hosting: 'Your computer or your own server',
    license: `Open source, ${OPEN_SOURCE.licenseName}`,
    price: 'Free : you pay for your server',
    sdk: `supabase-js and Supabase's SDKs, with ${PACKAGES.client}`,
};

const threeWay = (rows: [label: string, supabase: string, other: string, apiMaker: string][]): TopicRow[] =>
    rows.map(([label, ...values]) => ({ label, values }));

const PILLAR: TopicLink = { label: 'Supabase alternative', path: '/supabase-alternative', text: 'The open source, drop-in replacement for Supabase', icon: 'fa-right-left' };
const SELF_HOSTED: TopicLink = { label: 'Self-hosted Supabase', path: '/supabase-alternative/self-hosted', text: 'One program in place of a stack of containers', icon: 'fa-server' };
const VS_SUPABASE: TopicLink = { label: 'API Maker vs Supabase', path: '/compare/supabase', text: 'The benchmark on the same server, and every feature', icon: 'fa-scale-balanced' };
const ALTERNATIVES: TopicLink = { label: 'Supabase alternatives', path: '/compare/supabase-alternatives', text: 'Every option, side by side', icon: 'fa-list' };

const SOURCES = {
    supabasePricing: { label: 'Supabase pricing', url: 'https://supabase.com/pricing' },
    supabaseSelfHosting: { label: 'Self-hosting Supabase with Docker', url: 'https://supabase.com/docs/guides/self-hosting/docker' },
    firebaseProducts: { label: 'Firebase products', url: 'https://firebase.google.com/products-build' },
    firebaseFunctions: { label: 'Cloud Functions for Firebase', url: 'https://firebase.google.com/docs/functions' },
    firebasePricing: { label: 'Firebase pricing', url: 'https://firebase.google.com/pricing' },
    appwriteSelfHosting: { label: 'Self-hosting Appwrite', url: 'https://appwrite.io/docs/advanced/self-hosting' },
    appwriteRuntimes: { label: 'Appwrite Functions runtimes', url: 'https://appwrite.io/docs/products/functions/runtimes' },
    appwritePricing: { label: 'Appwrite pricing', url: 'https://appwrite.io/pricing' },
    appwriteLicense: { label: 'Appwrite license', url: 'https://github.com/appwrite/appwrite/blob/main/LICENSE' },
    pocketbaseDocs: { label: 'PocketBase introduction', url: 'https://pocketbase.io/docs/' },
    pocketbaseFaq: { label: 'PocketBase FAQ', url: 'https://pocketbase.io/faq/' },
};

// ── Supabase alternatives : the list ───────────────────────────────────────────────────────────────────────────

const ALTERNATIVES_PAGE: TopicPage = {
    path: '/compare/supabase-alternatives',
    name: 'Supabase alternatives',
    parent: PARENT,
    metaTitle: 'Supabase Alternatives in 2026, Compared Side by Side',
    metaDescription: 'Supabase alternatives compared : API Maker, self-hosted Supabase, Firebase, Appwrite, PocketBase, Hasura, PostgREST, Directus and Xano. License, database, code.',
    chip: CHIP,
    title: 'Supabase alternatives, compared',
    answer: 'The right Supabase alternative depends on one question first : do you want to keep your Supabase code? API Maker answers Supabase\'s '
        + 'APIs, so an app keeps supabase-js and runs on your own server, free and open source. Self-hosted Supabase keeps it too, with its stack '
        + 'of containers. Firebase, Appwrite and PocketBase are good backends with SDKs of their own : moving to them means new client code.',
    checked: checked('these products'),
    actions: ACTIONS,
    sections: [
        {
            kind: 'table',
            id: 'side-by-side',
            nav: { label: 'Side by side', icon: 'fa-table-list' },
            title: 'Side by',
            accent: 'side',
            rowTitle: 'Product',
            columns: ['Keeps your supabase-js code', 'Database', 'Where it runs', 'License'],
            rows: [
                { label: 'API Maker', values: ['Yes : one import, or none', API_MAKER.database, API_MAKER.hosting, API_MAKER.license] },
                { label: 'Self-hosted Supabase', values: ['Yes', 'Postgres', 'Your server, with Docker Compose', 'Open source, Apache-2.0'] },
                { label: 'Firebase', values: ['No : its own SDKs', 'Cloud Firestore, Realtime Database, Cloud SQL for PostgreSQL', 'Google Cloud', 'Services of Google'] },
                { label: 'Appwrite', values: ['No : its own SDKs', 'Appwrite\'s databases (TablesDB by default)', 'Appwrite Cloud, or your server with Docker', 'Open source, BSD-3-Clause'] },
                { label: 'PocketBase', values: ['No : its own SDKs', 'SQLite, inside it', 'Your server only', 'Open source, MIT'] },
                { label: 'Hasura', values: ['No : GraphQL', 'PostgreSQL and more, by connectors', 'Hasura DDN, or your servers', 'Open source engine, Apache-2.0'] },
                { label: 'PostgREST', values: ['No : the REST API of Postgres alone', 'PostgreSQL', 'Your servers', 'Open source, MIT'] },
                { label: 'Directus', values: ['No : its own APIs', 'SQL databases', 'Your servers, on every plan', 'MSCL, free under $5M of revenue'] },
                { label: 'Xano', values: ['No : its own APIs', 'Postgres, managed by Xano', 'Hosted by Xano', 'Commercial'] },
            ],
        },
        {
            kind: 'cards',
            id: 'each',
            nav: { label: 'Each one', icon: 'fa-list' },
            title: 'Each',
            accent: 'alternative',
            cards: [
                { icon: 'fa-right-left', title: 'API Maker', text: 'The drop-in replacement : Supabase\'s APIs on your own server, plus generated APIs for MySQL, MariaDB and MongoDB, hooks and schedulers.', path: '/supabase-alternative' },
                { icon: 'fa-server', title: 'Self-hosted Supabase', text: 'Supabase itself on your server : its 4 GB of RAM at least, its containers, its monthly updates.', path: '/supabase-alternative/self-hosted' },
                { icon: 'fa-fire', title: 'Supabase vs Firebase', text: 'Postgres against Google\'s document databases, and the third option.', path: '/compare/supabase-vs-firebase' },
                { icon: 'fa-a', title: 'Supabase vs Appwrite', text: 'Two open source platforms with different SDKs, and the third option.', path: '/compare/supabase-vs-appwrite' },
                { icon: 'fa-p', title: 'Supabase vs PocketBase', text: 'A full platform against one small program, and the third option.', path: '/compare/supabase-vs-pocketbase' },
                { icon: 'fa-scale-balanced', title: 'Hasura, PostgREST, Directus, Xano', text: 'The comparisons of API Maker with each of them.', path: '/compare' },
            ],
        },
        {
            kind: 'list',
            title: 'Questions to',
            accent: 'ask first',
            items: [
                'Must your app keep its Supabase code? Only API Maker and self-hosted Supabase answer Supabase\'s APIs.',
                'Where must your data live? On your own servers, or in someone\'s cloud?',
                'Which database? Supabase\'s APIs need PostgreSQL. API Maker also serves MySQL, MariaDB and MongoDB with its own APIs.',
                'Who runs it? A hosted service runs itself and bills by use ; on your server, the price is the server, and its care is yours.',
            ],
        },
    ],
    faqs: [
        { q: 'What is the best open source alternative to Supabase?', a: `For a Supabase app, the one that keeps its code : API Maker answers Supabase's APIs and is open source under the ${OPEN_SOURCE.licenseName}. Self-hosted Supabase does it too, with more parts to run.` },
        { q: 'Is there a self-hosted alternative to Supabase?', a: 'Yes : API Maker runs Supabase\'s APIs as one program on your own server, and Supabase itself can be self-hosted with Docker Compose.' },
        { q: 'What is a cheaper alternative to Supabase?', a: 'A backend on your own server costs the server. API Maker is free and open source, with no bill per user, request or gigabyte.' },
    ],
    sources: [SOURCES.supabaseSelfHosting, SOURCES.firebaseProducts, SOURCES.appwriteSelfHosting, SOURCES.appwriteLicense, SOURCES.pocketbaseFaq],
    related: [PILLAR, SELF_HOSTED, VS_SUPABASE, { label: 'All comparisons', path: '/compare', text: 'API Maker beside other backends', icon: 'fa-scale-balanced' }],
};

// ── Supabase vs Firebase ───────────────────────────────────────────────────────────────────────────────────────

const VS_FIREBASE: TopicPage = {
    path: '/compare/supabase-vs-firebase',
    name: 'Supabase vs Firebase',
    parent: PARENT,
    metaTitle: 'Supabase vs Firebase, and an Open Source Third Option',
    metaDescription: 'Supabase vs Firebase : Postgres against document databases, Deno against Cloud Functions, plans and bills. And API Maker : Supabase\'s APIs on your own server.',
    chip: CHIP,
    title: 'Supabase vs Firebase, and a third option',
    answer: 'Firebase is the app platform of Google : Cloud Firestore and the Realtime Database, sign-in, files and Cloud Functions, on Google Cloud. '
        + 'Supabase gives the same parts on Postgres, hosted or self-hosted. API Maker is the third option : it answers Supabase\'s APIs on your own '
        + 'server, so you get Supabase\'s Postgres model, free and open source, with no bill that grows with your users.',
    checked: checked('Supabase and Firebase'),
    actions: ACTIONS,
    sections: [
        {
            kind: 'table',
            title: 'The three,',
            accent: 'side by side',
            rowTitle: 'Topic',
            columns: ['Supabase', 'Firebase', 'API Maker'],
            rows: threeWay([
                ['Database', 'Postgres, one per project', 'Cloud Firestore, Realtime Database, Cloud SQL for PostgreSQL', API_MAKER.database],
                ['Queries', 'SQL, and PostgREST\'s REST', 'Queries of a document database', 'SQL, and PostgREST\'s REST'],
                ['Access rules', 'Postgres Row Level Security', 'Firebase Security Rules', 'Postgres Row Level Security'],
                ['Server code', 'Edge Functions in TypeScript (Deno)', 'Cloud Functions in JavaScript, TypeScript and Python', API_MAKER.code],
                ['Client', 'supabase-js and Supabase\'s SDKs', 'The Firebase SDKs', API_MAKER.sdk],
                ['Where it runs', 'Supabase\'s cloud, or your server', 'Google Cloud', API_MAKER.hosting],
                ['Price', 'A Free plan, Pro from $25 a month, then by use', 'The Spark plan at no cost, then Blaze, pay as you go', API_MAKER.price],
                ['License', 'Open source, Apache-2.0', 'Services of Google', API_MAKER.license],
            ]),
        },
        {
            kind: 'cards',
            title: 'Pick by',
            accent: 'what you need',
            cards: [
                { icon: 'fa-database', title: 'SQL and relations', text: 'Supabase or API Maker : Postgres, joins, constraints, and policies in SQL.' },
                { icon: 'fa-mobile-screen', title: 'Documents and offline sync', text: 'Firebase : Firestore and its SDKs for mobile apps.' },
                { icon: 'fa-server', title: 'Your own server', text: 'API Maker : Supabase\'s APIs as one program, free and open source.', path: '/supabase-alternative/self-hosted' },
                { icon: 'fa-receipt', title: 'A known bill', text: 'API Maker : no plan and no meter, the price of your server.', path: '/supabase-alternative/pricing' },
            ],
        },
    ],
    faqs: [
        { q: 'Is Supabase an alternative to Firebase?', a: 'Yes : it gives a database, sign-in, files, realtime and functions like Firebase, on Postgres instead of document databases.' },
        { q: 'Can I run Firebase on my own server?', a: 'No : Firebase runs on Google Cloud. Supabase and API Maker run on your own server.' },
        { q: 'Which costs less, Supabase or Firebase?', a: 'Both bill by use above their free plans. API Maker on your own server costs the price of the server, whatever your users do.' },
    ],
    sources: [SOURCES.firebaseProducts, SOURCES.firebaseFunctions, SOURCES.firebasePricing, SOURCES.supabasePricing],
    related: [PILLAR, { label: 'API Maker vs Firebase', path: '/compare/firebase', text: 'Every feature, side by side', icon: 'fa-scale-balanced' }, ALTERNATIVES, VS_SUPABASE],
};

// ── Supabase vs Appwrite ───────────────────────────────────────────────────────────────────────────────────────

const VS_APPWRITE: TopicPage = {
    path: '/compare/supabase-vs-appwrite',
    name: 'Supabase vs Appwrite',
    parent: PARENT,
    metaTitle: 'Supabase vs Appwrite, and an Open Source Third Option',
    metaDescription: 'Supabase vs Appwrite : Postgres against Appwrite\'s own databases, Deno against many runtimes. And API Maker : Supabase\'s APIs on your own server.',
    chip: CHIP,
    title: 'Supabase vs Appwrite, and a third option',
    answer: 'Supabase and Appwrite are both open source backends, hosted or self-hosted. Supabase is built on Postgres, its rules in SQL ; Appwrite has '
        + 'databases of its own and runs functions in many languages. API Maker is the third option for Supabase users : it answers Supabase\'s APIs '
        + 'as one program on your own server, so the app keeps its code.',
    checked: checked('Supabase and Appwrite'),
    actions: ACTIONS,
    sections: [
        {
            kind: 'table',
            title: 'The three,',
            accent: 'side by side',
            rowTitle: 'Topic',
            columns: ['Supabase', 'Appwrite', 'API Maker'],
            rows: threeWay([
                ['Database', 'Postgres, one per project', 'Appwrite\'s databases (TablesDB by default)', API_MAKER.database],
                ['Access rules', 'Postgres Row Level Security', 'Permissions on its resources', 'Postgres Row Level Security'],
                ['Server code', 'Edge Functions in TypeScript (Deno)', 'Functions in Node.js, Bun, Deno, Python, Go, PHP, Ruby, Dart, .NET, Java and more', API_MAKER.code],
                ['Client', 'supabase-js and Supabase\'s SDKs', 'Appwrite\'s SDKs', API_MAKER.sdk],
                ['Self-hosting', 'Docker Compose, 4 GB of RAM at least', 'Docker', 'One program, with PostgreSQL and Redis'],
                ['License', 'Open source, Apache-2.0', 'Open source, BSD-3-Clause', API_MAKER.license],
            ]),
        },
        {
            kind: 'cards',
            title: 'Pick by',
            accent: 'what you need',
            cards: [
                { icon: 'fa-database', title: 'Postgres and SQL policies', text: 'Supabase or API Maker.' },
                { icon: 'fa-code', title: 'Functions in many languages', text: `Appwrite. ${ENTERPRISE.name} also runs your code in ${listWords(ENTERPRISE.languages)}.` },
                { icon: 'fa-right-left', title: 'Keep your Supabase app', text: 'API Maker : one import, on your own server.', path: '/supabase-alternative' },
            ],
        },
    ],
    faqs: [
        { q: 'Is Appwrite a Supabase alternative?', a: 'Yes, as a backend : it has a database, sign-in, files, functions and realtime. Its SDKs and APIs are its own, so a Supabase app needs new client code.' },
        { q: 'Which one is open source?', a: 'Both : Supabase under Apache-2.0, Appwrite under BSD-3-Clause. API Maker is open source under Apache-2.0 too.' },
    ],
    sources: [SOURCES.appwriteSelfHosting, SOURCES.appwriteRuntimes, SOURCES.appwritePricing, SOURCES.appwriteLicense, SOURCES.supabaseSelfHosting],
    related: [PILLAR, ALTERNATIVES, SELF_HOSTED, VS_SUPABASE],
};

// ── Supabase vs PocketBase ─────────────────────────────────────────────────────────────────────────────────────

const VS_POCKETBASE: TopicPage = {
    path: '/compare/supabase-vs-pocketbase',
    name: 'Supabase vs PocketBase',
    parent: PARENT,
    metaTitle: 'Supabase vs PocketBase, and an Open Source Third Option',
    metaDescription: 'Supabase vs PocketBase : Postgres and a stack of services against one Go program on SQLite. And API Maker : Supabase\'s APIs as one program on your server.',
    chip: CHIP,
    title: 'Supabase vs PocketBase, and a third option',
    answer: 'PocketBase is one small program with its database inside : SQLite, on one server, with Go or JavaScript to extend it. Supabase is a '
        + 'platform on Postgres, with more parts and more to run. API Maker sits between them : one program like PocketBase, that answers '
        + 'Supabase\'s APIs on Postgres, so a Supabase app keeps its code on your own server.',
    checked: checked('Supabase and PocketBase'),
    actions: ACTIONS,
    sections: [
        {
            kind: 'table',
            title: 'The three,',
            accent: 'side by side',
            rowTitle: 'Topic',
            columns: ['Supabase', 'PocketBase', 'API Maker'],
            rows: threeWay([
                ['What runs', 'A dozen services, Postgres among them', 'One program, its SQLite inside', 'One program, beside PostgreSQL and Redis'],
                ['Database', 'Postgres', 'SQLite only', API_MAKER.database],
                ['Server code', 'Edge Functions in TypeScript (Deno)', 'Go or JavaScript, as a framework : no cloud functions', API_MAKER.code],
                ['Scale', 'Supabase\'s cloud, or your server', 'One server only', 'One server, or as many as you need'],
                ['Client', 'supabase-js and Supabase\'s SDKs', 'PocketBase\'s SDKs', API_MAKER.sdk],
                ['License', 'Open source, Apache-2.0', 'Open source, MIT', API_MAKER.license],
            ]),
        },
        {
            kind: 'cards',
            title: 'Pick by',
            accent: 'what you need',
            cards: [
                { icon: 'fa-feather', title: 'The smallest backend', text: 'PocketBase : one file, its data in SQLite.' },
                { icon: 'fa-database', title: 'Postgres and Supabase\'s APIs', text: 'API Maker on your server, or Supabase.' },
                { icon: 'fa-right-left', title: 'Keep a Supabase app', text: 'API Maker : the same code, one program to run.', path: '/supabase-alternative' },
            ],
        },
    ],
    faqs: [
        { q: 'Is PocketBase a Supabase alternative?', a: 'For small apps, yes : it has sign-in, files, realtime and an admin screen. It uses SQLite and its own SDKs, so a Supabase app needs new code.' },
        { q: 'Does PocketBase scale like Supabase?', a: 'Its FAQ says it scales on a single server only. API Maker runs on one server or on many, which share their data.' },
    ],
    sources: [SOURCES.pocketbaseDocs, SOURCES.pocketbaseFaq, SOURCES.supabaseSelfHosting],
    related: [PILLAR, ALTERNATIVES, SELF_HOSTED, VS_SUPABASE],
};

export const SUPABASE_COMPARE_PAGES: Record<string, TopicPage> = {
    'supabase-alternatives': ALTERNATIVES_PAGE,
    'supabase-vs-firebase': VS_FIREBASE,
    'supabase-vs-appwrite': VS_APPWRITE,
    'supabase-vs-pocketbase': VS_POCKETBASE,
};

// For the list page of the comparisons
export const SUPABASE_COMPARE_CARDS = Object.values(SUPABASE_COMPARE_PAGES).map(page => ({
    icon: 'fa-scale-balanced',
    title: page.title,
    text: page.metaDescription,
    path: page.path,
}));

