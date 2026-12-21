import type { TopicLink, TopicPage, TopicRow } from './topic-page.types';
import { ENTERPRISE, OPEN_SOURCE, PACKAGES, listWords } from '../shared/editions';
import { SUPABASE_ALTERNATIVES } from '../shared/supabase-alternatives-data';

/*
 * The comparisons people make around Supabase : the list of its alternatives (shared/supabase-alternatives-data.ts), and
 * Supabase against Firebase, Appwrite, PocketBase, Neon, Convex, Nhost, Hasura, PlanetScale, MongoDB and AWS Amplify, with
 * API Maker as the third column. They speak for API Maker and stay true (comparison rules of
 * compare.content.ts) :
 * - A fact about another product comes from its own pages, listed in `sources`, read on CHECKED.
 * - A fact about API Maker is about its open source edition, unless the words say Enterprise.
 */

const CHECKED = '16 December 2026';
const CHECKED_LATER = '21 December 2026';
const PARENT = { name: 'Compare', path: '/compare' };
const CHIP = { icon: 'fa-scale-balanced', label: 'Comparison' };
const checked = (names: string, day = CHECKED) => `Facts about ${names} come from their own pages, read on ${day}. Products change : check their pages before you decide.`;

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
    neonDocs: { label: 'Neon documentation', url: 'https://neon.com/docs' },
    neonFromSupabase: { label: 'Neon : migrate from Supabase', url: 'https://neon.com/docs/auth/migrate/from-supabase' },
    neonSdk: { label: 'Neon TypeScript SDK', url: 'https://neon.com/docs/reference/javascript-sdk' },
    neonPricing: { label: 'Neon pricing', url: 'https://neon.com/pricing' },
    convexDocs: { label: 'Convex documentation', url: 'https://docs.convex.dev/home' },
    convexSelfHosting: { label: 'Self-hosting Convex', url: 'https://docs.convex.dev/self-hosting' },
    convexGithub: { label: 'Convex backend on GitHub', url: 'https://github.com/get-convex/convex-backend' },
    nhostGithub: { label: 'Nhost on GitHub', url: 'https://github.com/nhost/nhost' },
    nhostPricing: { label: 'Nhost pricing', url: 'https://nhost.io/pricing' },
    hasuraPricing: { label: 'Hasura pricing', url: 'https://hasura.io/pricing' },
    hasuraGithub: { label: 'Hasura on GitHub', url: 'https://github.com/hasura/graphql-engine' },
    planetscaleDocs: { label: 'PlanetScale documentation', url: 'https://planetscale.com/docs' },
    planetscalePricing: { label: 'PlanetScale pricing', url: 'https://planetscale.com/pricing' },
    mongodbStart: { label: 'MongoDB : get started', url: 'https://www.mongodb.com/docs/get-started/' },
    mongodbLicense: { label: 'MongoDB licensing', url: 'https://www.mongodb.com/legal/licensing/community-edition' },
    amplify: { label: 'AWS Amplify', url: 'https://aws.amazon.com/amplify/' },
    amplifyPricing: { label: 'AWS Amplify pricing', url: 'https://aws.amazon.com/amplify/pricing/' },
};

// ── Supabase alternatives : the list ───────────────────────────────────────────────────────────────────────────

const ALTERNATIVES_URL = 'https://apimaker.dev/compare/supabase-alternatives';
const DATA_LICENSE = { name: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/' };

const ALTERNATIVES_LIST: Record<string, unknown> = {
    '@type': 'ItemList',
    '@id': `${ALTERNATIVES_URL}#list`,
    name: 'Supabase alternatives',
    numberOfItems: SUPABASE_ALTERNATIVES.length,
    itemListElement: SUPABASE_ALTERNATIVES.map((a, i) => ({ '@type': 'ListItem', position: i + 1, name: a.name, url: a.website })),
};

// The file is written by build-work/datasets.ts from the same data
const ALTERNATIVES_DATASET: Record<string, unknown> = {
    '@type': 'Dataset',
    '@id': `${ALTERNATIVES_URL}#dataset`,
    name: 'Supabase alternatives : database, hosting, license and supabase-js compatibility',
    description: `${SUPABASE_ALTERNATIVES.length} backends people compare with Supabase : whether an app keeps its supabase-js code, the database, `
        + 'where it runs, whether it can be self-hosted, the license, and the pages each fact was read on.',
    url: ALTERNATIVES_URL,
    dateModified: '2026-12-21',
    creator: { '@id': 'https://apimaker.dev/#organization' },
    isAccessibleForFree: true,
    keywords: ['Supabase', 'Supabase alternative', 'backend as a service', 'open source', 'self-hosted', 'API Maker'],
    license: DATA_LICENSE.url,
    distribution: [
        { '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: 'https://apimaker.dev/json/supabase_alternatives.json' },
        { '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: 'https://apimaker.dev/json/supabase_alternatives.csv' },
        { '@type': 'DataDownload', encodingFormat: 'text/markdown', contentUrl: `${ALTERNATIVES_URL}.md` },
    ],
};

const ALTERNATIVES_PAGE: TopicPage = {
    path: '/compare/supabase-alternatives',
    name: 'Supabase alternatives',
    parent: PARENT,
    metaTitle: 'Supabase Alternatives in 2026, Compared Side by Side',
    metaDescription: 'Supabase alternatives compared : API Maker, self-hosted Supabase, Firebase, Appwrite, PocketBase, Neon, Convex, Nhost and more. License, database, hosting.',
    chip: CHIP,
    title: 'Supabase alternatives, compared',
    answer: 'The right Supabase alternative depends on one question first : do you want to keep your Supabase code? API Maker answers Supabase\'s '
        + 'APIs, so an app keeps supabase-js and runs on your own server, free and open source. Self-hosted Supabase keeps it too, with its stack '
        + 'of containers. Firebase, Appwrite and PocketBase are good backends with SDKs of their own : moving to them means new client code.',
    checked: checked('these products', `${CHECKED} and ${CHECKED_LATER} (Hasura : 8 December 2026)`),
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
            rows: SUPABASE_ALTERNATIVES.map(a => ({ label: a.name, values: [a.supabaseCode, a.database, a.hosting, a.license] })),
            note: 'The same rows as data, free to use with a link to this page : /json/supabase_alternatives.json and /json/supabase_alternatives.csv.',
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
                { icon: 'fa-bolt', title: 'Supabase vs Neon', text: 'A Postgres that branches and scales to zero, and the third option.', path: '/compare/supabase-vs-neon' },
                { icon: 'fa-arrows-rotate', title: 'Supabase vs Convex', text: 'SQL against a reactive TypeScript backend, and the third option.', path: '/compare/supabase-vs-convex' },
                { icon: 'fa-diagram-project', title: 'Supabase vs Nhost', text: 'Two Postgres platforms, REST or GraphQL first, and the third option.', path: '/compare/supabase-vs-nhost' },
                { icon: 'fa-share-nodes', title: 'Supabase vs Hasura', text: 'A whole backend against a GraphQL engine, and the third option.', path: '/compare/supabase-vs-hasura' },
                { icon: 'fa-database', title: 'Supabase vs PlanetScale', text: 'A backend platform against a database platform, and the third option.', path: '/compare/supabase-vs-planetscale' },
                { icon: 'fa-leaf', title: 'Supabase vs MongoDB', text: 'Tables or documents, and a third option that serves both.', path: '/compare/supabase-vs-mongodb' },
                { icon: 'fa-cloud', title: 'Supabase vs AWS Amplify', text: 'An open platform against a service of AWS, and the third option.', path: '/compare/supabase-vs-amplify' },
                { icon: 'fa-scale-balanced', title: 'PostgREST, Directus, Xano', text: 'The comparisons of API Maker with each of them.', path: '/compare' },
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
    sources: [SOURCES.supabaseSelfHosting, SOURCES.firebaseProducts, SOURCES.appwriteSelfHosting, SOURCES.appwriteLicense, SOURCES.pocketbaseFaq,
        SOURCES.neonFromSupabase, SOURCES.convexSelfHosting, SOURCES.nhostGithub, SOURCES.amplify, SOURCES.planetscaleDocs, SOURCES.mongodbLicense],
    related: [PILLAR, SELF_HOSTED, VS_SUPABASE, { label: 'All comparisons', path: '/compare', text: 'API Maker beside other backends', icon: 'fa-scale-balanced' }],
    markdown: true,
    jsonLd: [ALTERNATIVES_LIST, ALTERNATIVES_DATASET],
    dataLicense: DATA_LICENSE,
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

// ── Supabase vs Neon, Convex, Nhost, Hasura, PlanetScale, MongoDB, AWS Amplify ─────────────────────────────────

interface Versus {
    slug: string;
    other: string;
    metaTitle: string;
    metaDescription: string;
    answer: string;
    day?: string;                                                   // when the facts about `other` were read
    rows: [label: string, supabase: string, other: string, apiMaker: string][];
    pick: { icon: string; title: string; text: string; path?: string }[];
    faqs: { q: string; a: string }[];
    sources: { label: string; url: string }[];
}

const versus = (page: Versus): TopicPage => ({
    path: `/compare/${page.slug}`,
    name: `Supabase vs ${page.other}`,
    parent: PARENT,
    metaTitle: page.metaTitle,
    metaDescription: page.metaDescription,
    chip: CHIP,
    title: `Supabase vs ${page.other}, and a third option`,
    answer: page.answer,
    checked: checked(`Supabase and ${page.other}`, page.day ?? CHECKED_LATER),
    actions: ACTIONS,
    sections: [
        { kind: 'table', title: 'The three,', accent: 'side by side', rowTitle: 'Topic', columns: ['Supabase', page.other, 'API Maker'], rows: threeWay(page.rows) },
        { kind: 'cards', title: 'Pick by', accent: 'what you need', cards: page.pick },
    ],
    faqs: page.faqs,
    sources: [...page.sources, SOURCES.supabasePricing, SOURCES.supabaseSelfHosting],
    related: [PILLAR, ALTERNATIVES, SELF_HOSTED, VS_SUPABASE],
    markdown: true,
});

const SUPABASE_CELL = {
    database: 'Postgres, one per project',
    code: 'Edge Functions in TypeScript (Deno)',
    client: 'supabase-js and Supabase\'s SDKs',
    hosting: 'Supabase\'s cloud, or your server',
    license: 'Open source, Apache-2.0',
    price: 'A Free plan, Pro from $25 a month, then by use',
};

const KEEP = (text = 'API Maker : the same supabase-js code, on your own server.') =>
    ({ icon: 'fa-right-left', title: 'Keep your Supabase app', text, path: '/supabase-alternative' });

const VS_NEON = versus({
    slug: 'supabase-vs-neon',
    other: 'Neon',
    metaTitle: 'Supabase vs Neon, and an Open Source Third Option',
    metaDescription: 'Supabase vs Neon : SDKs, users and passwords, self-hosting and price. And API Maker : Supabase\'s APIs on your own server, open source.',
    answer: 'Neon is serverless Postgres that branches and scales to zero, with sign-in, object storage and functions beside it, in Neon\'s cloud. '
        + 'Supabase is a backend platform on Postgres, hosted or self-hosted. Moving from Supabase to Neon means Neon\'s SDK, and by Neon\'s own '
        + 'guide password users cannot be moved. API Maker is the third option : it answers Supabase\'s APIs on your own server, so the app '
        + 'keeps supabase-js and the users keep their passwords.',
    rows: [
        ['Database', SUPABASE_CELL.database, 'Serverless Postgres with branches, scales to zero', API_MAKER.database],
        ['Server code', SUPABASE_CELL.code, 'Neon Functions in Node.js', API_MAKER.code],
        ['Client', SUPABASE_CELL.client, 'neon-js, with a Supabase style sign-in adapter', API_MAKER.sdk],
        ['Password users from Supabase', 'Already there', 'Cannot be moved : they sign up again or use OAuth', 'Moved with their passwords'],
        ['Where it runs', SUPABASE_CELL.hosting, 'Neon\'s cloud', API_MAKER.hosting],
        ['Price', SUPABASE_CELL.price, 'A Free plan, then by use : from $0.106 a compute unit hour', API_MAKER.price],
        ['License', SUPABASE_CELL.license, 'A hosted service ; its storage engine is Apache-2.0', API_MAKER.license],
    ],
    pick: [
        { icon: 'fa-code-branch', title: 'Database branches', text: 'Neon : a branch of the database for each pull request, and compute which stops while idle.' },
        KEEP('API Maker : the same supabase-js code and the same users, on your own server.'),
        { icon: 'fa-database', title: 'A database you already have', text: 'API Maker connects to a PostgreSQL by its connection string, a hosted one too, and gives its tables REST APIs.', path: '/rest-api/postgresql' },
    ],
    faqs: [
        { q: 'Is Neon a Supabase alternative?', a: 'For the database, yes, and Neon now has sign-in, storage and functions too. Its SDK and APIs are its own, so a Supabase app needs code changes.' },
        { q: 'Which Supabase alternative keeps my users\' passwords?', a: 'API Maker : it answers Supabase Auth and imports the users of a project with their passwords. Self-hosting Supabase itself keeps them too.' },
    ],
    sources: [SOURCES.neonDocs, SOURCES.neonFromSupabase, SOURCES.neonSdk, SOURCES.neonPricing],
});

const VS_CONVEX = versus({
    slug: 'supabase-vs-convex',
    other: 'Convex',
    metaTitle: 'Supabase vs Convex, and an Open Source Third Option',
    metaDescription: 'Supabase vs Convex : Postgres and SQL against a reactive TypeScript database, licenses and self-hosting. And API Maker, a third option.',
    answer: 'Convex is a reactive database where queries are TypeScript functions and the screens update when the data changes. Supabase is a '
        + 'backend platform on Postgres, with SQL and Row Level Security. Moving between them is a rewrite of the data layer. API Maker is the '
        + 'third option : it stays with SQL, answers Supabase\'s APIs on your own server under Apache-2.0, and keeps your supabase-js code.',
    rows: [
        ['Database', SUPABASE_CELL.database, 'Convex\'s own reactive database', API_MAKER.database],
        ['Queries', 'SQL, and PostgREST\'s REST', 'TypeScript functions', 'SQL, and PostgREST\'s REST'],
        ['Live updates', 'Realtime : database changes, broadcast, presence', 'Every query is reactive', 'Supabase Realtime, and WebSockets on APIs and tables'],
        ['Server code', SUPABASE_CELL.code, 'Functions in TypeScript, in the database', API_MAKER.code],
        ['Client', SUPABASE_CELL.client, 'Convex\'s SDKs', API_MAKER.sdk],
        ['Self-hosting', 'Docker Compose, 4 GB of RAM at least', 'The open source backend', 'One program, with PostgreSQL and Redis'],
        ['License', SUPABASE_CELL.license, 'FSL-1.1-Apache-2.0 : no competing hosted service, Apache-2.0 after two years', API_MAKER.license],
    ],
    pick: [
        { icon: 'fa-arrows-rotate', title: 'Screens that update by themselves', text: 'Convex : every query is live, with no code for it.' },
        { icon: 'fa-database', title: 'SQL and relations', text: 'Supabase or API Maker : Postgres, joins, constraints and policies.' },
        KEEP(),
    ],
    faqs: [
        { q: 'Is Convex open source?', a: 'Its backend is published under FSL-1.1-Apache-2.0, which Convex calls a fair source license : each release becomes Apache-2.0 after two years. API Maker and Supabase are Apache-2.0 today.' },
        { q: 'Can a Supabase app move to Convex?', a: 'By writing its data layer again, as Convex has its own database and SDKs. To move without that, API Maker answers Supabase\'s APIs.' },
    ],
    sources: [SOURCES.convexDocs, SOURCES.convexSelfHosting, SOURCES.convexGithub],
});

const VS_NHOST = versus({
    slug: 'supabase-vs-nhost',
    other: 'Nhost',
    metaTitle: 'Supabase vs Nhost, and an Open Source Third Option',
    metaDescription: 'Supabase vs Nhost : two open source Postgres platforms, REST against Hasura\'s GraphQL. And API Maker : Supabase\'s APIs as one program.',
    answer: 'Supabase and Nhost are both open source backends on PostgreSQL. Supabase leads with REST and supabase-js ; Nhost gives its GraphQL '
        + 'API through Hasura, with its own SDK. API Maker is the third option : it answers Supabase\'s APIs, its GraphQL too, as one program on '
        + 'your own server, and adds REST APIs on MySQL, MariaDB and MongoDB.',
    rows: [
        ['Database', SUPABASE_CELL.database, 'PostgreSQL', API_MAKER.database],
        ['Main API', 'REST (PostgREST), and GraphQL (pg_graphql)', 'GraphQL, by Hasura', 'Supabase\'s REST and GraphQL, and its own REST APIs'],
        ['Server code', SUPABASE_CELL.code, 'Functions in Node.js (JavaScript and TypeScript)', API_MAKER.code],
        ['Client', SUPABASE_CELL.client, 'nhost-js, and any GraphQL client', API_MAKER.sdk],
        ['Self-hosting', 'Docker Compose, 4 GB of RAM at least', 'Docker Compose', 'One program, with PostgreSQL and Redis'],
        ['Price', SUPABASE_CELL.price, 'Starter $0, Pro from $25 a month', API_MAKER.price],
        ['License', SUPABASE_CELL.license, 'Open source, MIT', API_MAKER.license],
    ],
    pick: [
        { icon: 'fa-diagram-project', title: 'GraphQL first', text: 'Nhost : its Hasura engine gives a GraphQL API with permissions per role.' },
        { icon: 'fa-layer-group', title: 'Several kinds of database', text: 'API Maker : PostgreSQL, MySQL, MariaDB and MongoDB in one server.', path: '/auto-generated-apis-from-database' },
        KEEP(),
    ],
    faqs: [
        { q: 'Is Nhost a Supabase alternative?', a: 'Yes, as a backend on PostgreSQL. It has its own GraphQL API and SDK, so a Supabase app needs new client code.' },
        { q: 'Which one can I self-host?', a: 'All three. Supabase and Nhost run with Docker Compose ; API Maker is one program beside PostgreSQL and Redis.' },
    ],
    sources: [SOURCES.nhostGithub, SOURCES.nhostPricing],
});

const VS_HASURA = versus({
    slug: 'supabase-vs-hasura',
    other: 'Hasura',
    day: '8 December 2026',
    metaTitle: 'Supabase vs Hasura, and an Open Source Third Option',
    metaDescription: 'Supabase vs Hasura : a whole backend on Postgres against a GraphQL engine. And API Maker : Supabase\'s APIs and REST on several databases.',
    answer: 'Supabase is a whole backend on Postgres : database, sign-in, files, realtime and functions. Hasura is a GraphQL engine over data '
        + 'sources you connect, with permissions per role. API Maker is the third option : a whole backend like Supabase, answering its APIs, '
        + 'and it also connects to the databases you have, like Hasura, with REST APIs for each table.',
    rows: [
        ['What it is', 'A backend platform on Postgres', 'A GraphQL engine over data sources', 'A backend engine : Supabase\'s APIs, and APIs of your databases'],
        ['Databases', SUPABASE_CELL.database, 'PostgreSQL, MongoDB, ClickHouse, SQL Server and more by connectors', API_MAKER.database],
        ['Sign-in and files', 'Built in', 'Brought by you', 'Built in : Supabase Auth and Storage'],
        ['Server code', SUPABASE_CELL.code, 'Connectors in TypeScript, Python and Go', API_MAKER.code],
        ['Where it runs', SUPABASE_CELL.hosting, 'Hasura DDN, or your servers', API_MAKER.hosting],
        ['License', SUPABASE_CELL.license, 'Open source engine, Apache-2.0', API_MAKER.license],
    ],
    pick: [
        { icon: 'fa-diagram-project', title: 'GraphQL over many sources', text: 'Hasura : one GraphQL API across its connectors.' },
        { icon: 'fa-gauge-high', title: 'REST, measured', text: 'API Maker and Hasura on the same server, every number.', path: '/compare/hasura' },
        KEEP(),
    ],
    faqs: [
        { q: 'Is Hasura a Supabase alternative?', a: 'For the data API, partly : it gives GraphQL over a database. Sign-in and files come from somewhere else, and a Supabase app needs new client code.' },
        { q: 'Which one should I choose for REST APIs?', a: 'Supabase gives REST on one Postgres. API Maker gives Supabase\'s REST too, and REST APIs on MySQL, MariaDB and MongoDB.' },
    ],
    sources: [SOURCES.hasuraPricing, SOURCES.hasuraGithub],
});

const VS_PLANETSCALE = versus({
    slug: 'supabase-vs-planetscale',
    other: 'PlanetScale',
    metaTitle: 'Supabase vs PlanetScale, and an Open Source Third Option',
    metaDescription: 'Supabase vs PlanetScale : a backend platform against a database platform, plans and hosting. And API Maker : a backend on the database you pick.',
    answer: 'PlanetScale is a database platform : clusters of Postgres, or of MySQL by Vitess, run for you. Supabase is a backend platform : '
        + 'Postgres with sign-in, files, realtime and APIs around it. API Maker is the third option, and it is not a database : it is the backend '
        + 'you run on your server, on PostgreSQL or MySQL wherever they are, with Supabase\'s APIs on PostgreSQL.',
    rows: [
        ['What it is', 'A backend platform on Postgres', 'A database platform', 'A backend engine you run'],
        ['Database', SUPABASE_CELL.database, 'Postgres, or MySQL by Vitess, sharded too', API_MAKER.database],
        ['APIs for your app', 'REST, GraphQL, Auth, Storage, Realtime', 'You write your backend', 'Supabase\'s APIs, and REST APIs for every table'],
        ['Where it runs', SUPABASE_CELL.hosting, 'PlanetScale\'s cloud, or managed in yours', API_MAKER.hosting],
        ['Price', SUPABASE_CELL.price, 'Postgres from $5 a month (one node), $15 with replicas', API_MAKER.price],
        ['License', SUPABASE_CELL.license, 'A commercial service', API_MAKER.license],
    ],
    pick: [
        { icon: 'fa-database', title: 'A very large database', text: 'PlanetScale : sharding, replicas and a team that runs them.' },
        { icon: 'fa-plug', title: 'APIs on a MySQL you have', text: 'API Maker : REST APIs for every table, with tokens and access groups.', path: '/rest-api/mysql' },
        KEEP('API Maker : Supabase\'s APIs on your own PostgreSQL.'),
    ],
    faqs: [
        { q: 'Is PlanetScale a Supabase alternative?', a: 'For the database only : it has no sign-in, file storage or client APIs of its own, so those parts of an app need another home.' },
        { q: 'Can I get APIs for a PlanetScale database?', a: 'API Maker connects to PostgreSQL and MySQL by their connection string and gives their tables REST APIs.' },
    ],
    sources: [SOURCES.planetscaleDocs, SOURCES.planetscalePricing],
});

const VS_MONGODB = versus({
    slug: 'supabase-vs-mongodb',
    other: 'MongoDB',
    metaTitle: 'Supabase vs MongoDB : Tables, Documents, and Both',
    metaDescription: 'Supabase vs MongoDB : a Postgres backend against a document database. And API Maker : REST APIs on MongoDB and SQL, with Supabase\'s APIs too.',
    answer: 'Supabase is a backend on Postgres, so its data is tables. MongoDB is a document database, hosted as Atlas or run on your server ; '
        + 'your own code talks to it through a driver. API Maker lets you have both : it gives REST APIs to every MongoDB collection and every '
        + 'SQL table, with sign-in and access groups, on your own server, and answers Supabase\'s APIs on PostgreSQL.',
    rows: [
        ['What it is', 'A backend platform on Postgres', 'A document database, and the Atlas service', 'A backend engine over your databases'],
        ['Data', 'Tables, with SQL', 'Documents in collections', 'Tables of PostgreSQL, MySQL and MariaDB, documents of MongoDB'],
        ['APIs for your app', 'REST, GraphQL, Auth, Storage, Realtime', 'Drivers : you write the API', `REST APIs for every table and collection, and Supabase's`],
        ['Across both', 'Postgres alone', 'MongoDB alone', 'One call can read and save related data in several databases'],
        ['Where it runs', SUPABASE_CELL.hosting, 'Atlas in the cloud, or your server', API_MAKER.hosting],
        ['License', SUPABASE_CELL.license, 'The server under SSPL ; Atlas is a service', API_MAKER.license],
    ],
    pick: [
        { icon: 'fa-leaf', title: 'REST APIs on MongoDB', text: 'API Maker : 17 endpoints per collection, with aggregation.', path: '/rest-api/mongodb' },
        { icon: 'fa-database', title: 'SQL and Row Level Security', text: 'Supabase or API Maker on PostgreSQL.' },
        { icon: 'fa-layer-group', title: 'Both in one app', text: 'API Maker : relations between tables and collections, in one request.', path: '/deep-populate' },
    ],
    faqs: [
        { q: 'Is there a Supabase for MongoDB?', a: 'Supabase itself is built on Postgres. API Maker is an open source backend which gives MongoDB collections REST APIs with sign-in and access groups ; Supabase\'s own APIs run on PostgreSQL only.' },
        { q: 'Can one app use Supabase\'s APIs and MongoDB?', a: 'Yes, on API Maker : the Supabase APIs on PostgreSQL, and REST APIs on MongoDB beside them, in the same server.' },
    ],
    sources: [SOURCES.mongodbStart, SOURCES.mongodbLicense],
});

const VS_AMPLIFY = versus({
    slug: 'supabase-vs-amplify',
    other: 'AWS Amplify',
    metaTitle: 'Supabase vs AWS Amplify, and an Open Source Third Option',
    metaDescription: 'Supabase vs AWS Amplify : hosting, database, sign-in and price. And API Maker : Supabase\'s APIs on any server, AWS included, open source.',
    answer: 'AWS Amplify hosts web apps and gives them a backend on AWS : a PostgreSQL database, sign-in and a PostgREST compatible data API, on '
        + 'one plan. Supabase is a backend platform on Postgres, hosted or self-hosted. API Maker is the third option : it answers Supabase\'s '
        + 'APIs on any server you have, an AWS one too, open source under Apache-2.0.',
    rows: [
        ['Database', SUPABASE_CELL.database, 'PostgreSQL, serverless', API_MAKER.database],
        ['Sign-in', 'Supabase Auth', 'Better Auth', 'Supabase Auth on your server'],
        ['Data API', 'REST (PostgREST), and GraphQL', 'PostgREST compatible', 'Supabase\'s REST and GraphQL, and its own REST APIs'],
        ['Web app hosting', 'Not part of it', 'Built in', 'Server rendered pages in TSX, on your server'],
        ['Where it runs', SUPABASE_CELL.hosting, 'AWS', API_MAKER.hosting],
        ['Price', SUPABASE_CELL.price, 'Basic $0, Pro $20 a month, then optional overages', API_MAKER.price],
        ['License', SUPABASE_CELL.license, 'A service of AWS', API_MAKER.license],
    ],
    pick: [
        { icon: 'fa-cloud', title: 'Everything inside AWS', text: 'AWS Amplify : hosting and backend on one plan of AWS.' },
        { icon: 'fa-server', title: 'No tie to one cloud', text: 'API Maker : the same program on AWS, on any VPS or on your computer.', path: '/supabase-alternative/self-hosted' },
        KEEP(),
    ],
    faqs: [
        { q: 'Is AWS Amplify a Supabase alternative?', a: 'Yes, for apps which live on AWS. It is its own backend and tools, so a Supabase app needs changes.' },
        { q: 'Can I run a Supabase compatible backend on AWS?', a: 'Yes : API Maker or self-hosted Supabase on a virtual machine of your AWS account.' },
    ],
    sources: [SOURCES.amplify, SOURCES.amplifyPricing],
});

export const SUPABASE_COMPARE_PAGES: Record<string, TopicPage> = {
    'supabase-alternatives': ALTERNATIVES_PAGE,
    'supabase-vs-firebase': VS_FIREBASE,
    'supabase-vs-appwrite': VS_APPWRITE,
    'supabase-vs-pocketbase': VS_POCKETBASE,
    'supabase-vs-neon': VS_NEON,
    'supabase-vs-convex': VS_CONVEX,
    'supabase-vs-nhost': VS_NHOST,
    'supabase-vs-hasura': VS_HASURA,
    'supabase-vs-planetscale': VS_PLANETSCALE,
    'supabase-vs-mongodb': VS_MONGODB,
    'supabase-vs-amplify': VS_AMPLIFY,
};

// For the list page of the comparisons
export const SUPABASE_COMPARE_CARDS = Object.values(SUPABASE_COMPARE_PAGES).map(page => ({
    icon: 'fa-scale-balanced',
    title: page.title,
    text: page.metaDescription,
    path: page.path,
}));

