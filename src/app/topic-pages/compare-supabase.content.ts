import type { TopicLink, TopicPage, TopicRow, TopicSection } from './topic-page.types';
import { ENTERPRISE, OPEN_SOURCE, PACKAGES, listWords } from '../shared/editions';
import { SUPABASE_ALTERNATIVES } from '../shared/supabase-alternatives-data';
import { thirdOptionWalk } from './supabase-alternative.walk';

/*
 * The comparisons people make around Supabase : the list of its alternatives (shared/supabase-alternatives-data.ts), and
 * Supabase against Firebase, Appwrite, PocketBase, Neon, Convex, Nhost, Hasura, PlanetScale, MongoDB and AWS Amplify, with
 * API Maker as the third column. They speak for API Maker and stay true (comparison rules of
 * compare.content.ts) :
 * - A fact about another product comes from its own pages, listed in `sources`, read on CHECKED.
 * - A fact about API Maker is about its open source edition, unless the words say Enterprise.
 */

const CHECKED = '29 December 2026';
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
    neonPricing: { label: 'Neon pricing, with its cost examples', url: 'https://neon.com/pricing' },
    neonDataApi: { label: 'Neon Data API', url: 'https://neon.com/docs/data-api/get-started' },
    convexDocs: { label: 'Convex documentation', url: 'https://docs.convex.dev/home' },
    convexSelfHosting: { label: 'Self-hosting Convex', url: 'https://docs.convex.dev/self-hosting' },
    convexPricing: { label: 'Convex pricing', url: 'https://www.convex.dev/pricing' },
    convexGithub: { label: 'Convex backend on GitHub', url: 'https://github.com/get-convex/convex-backend' },
    nhostGithub: { label: 'Nhost on GitHub', url: 'https://github.com/nhost/nhost' },
    nhostPricing: { label: 'Nhost pricing', url: 'https://nhost.io/pricing' },
    hasuraPricing: { label: 'Hasura pricing', url: 'https://hasura.io/pricing' },
    hasuraGithub: { label: 'Hasura on GitHub', url: 'https://github.com/hasura/graphql-engine' },
    planetscaleDocs: { label: 'PlanetScale documentation', url: 'https://planetscale.com/docs' },
    planetscalePricing: { label: 'PlanetScale pricing', url: 'https://planetscale.com/pricing' },
    mongodbStart: { label: 'MongoDB : get started', url: 'https://www.mongodb.com/docs/get-started/' },
    mongodbDataApi: { label: 'MongoDB : the end of the Data API', url: 'https://www.mongodb.com/docs/atlas/app-services/data-api/data-api-deprecation/' },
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
    checked: checked('these products', `${CHECKED_LATER} and ${CHECKED}`),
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
            kind: 'table',
            id: 'which',
            nav: { label: 'Which one fits', icon: 'fa-compass' },
            title: 'Which one',
            accent: 'fits you ?',
            intro: 'Start from the reason you look for one. It decides more than any list of features.',
            rowTitle: 'Your reason',
            columns: ['Look at', 'Why'],
            rows: [
                { label: 'The bill grows with my users', values: ['API Maker, or self-hosted Supabase', 'A server costs the same with a thousand users or a hundred thousand. Your code stays'] },
                { label: 'My data must stay in my country, or my building', values: ['API Maker, self-hosted Supabase, Appwrite, PocketBase', 'They run on a machine you choose'] },
                { label: 'My project was paused', values: ['API Maker, or a paid plan of Supabase', 'Free plans stop what nobody uses. A server of yours does not'] },
                { label: 'I want PostgreSQL alone, with a copy per pull request', values: ['Neon', 'It branches a database, and stops it while idle'] },
                { label: 'I do not want SQL', values: ['Convex, or Firebase', 'Queries are functions, or calls of an SDK'] },
                { label: 'One small program for a small app', values: ['PocketBase', 'One file, SQLite inside, one server'] },
                { label: 'I have MySQL, MariaDB or MongoDB too', values: ['API Maker', 'The others bring a database of their own, or need PostgreSQL'] },
            ],
        },
        thirdOptionWalk(),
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
        { q: 'Which Supabase alternatives use Postgres?', a: 'API Maker, self-hosted Supabase, Neon and Nhost are built on PostgreSQL. Only the first two keep your supabase-js code. AWS Amplify brings a PostgreSQL too, and Hasura connects to one you have.' },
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
        {
            kind: 'table',
            id: 'move',
            nav: { label: 'What a move means', icon: 'fa-route' },
            title: 'What a move means,',
            accent: 'part by part',
            intro: 'Between Firebase and the other two, the shape of the data changes. That is the real work, more than the calls.',
            rowTitle: 'Of a Firebase app',
            columns: ['On Supabase, or on API Maker'],
            rows: [
                { label: 'A collection of documents', values: ['A table. Fields become columns, a list inside a document becomes a table of its own, or a jsonb column'] },
                { label: 'Security Rules', values: ['Policies in SQL, one for each table and action'] },
                { label: 'onSnapshot', values: ['A channel which listens to the changes of a table'] },
                { label: 'Cloud Functions', values: ['Edge Functions in Deno. On API Maker also hooks and schedulers'] },
                { label: 'Users', values: ['auth.users. Firebase hashes passwords in a way of its own : try one account first, and keep a password reset by mail as plan B'] },
                { label: 'Offline work', values: ['Not built in. The Firebase SDKs keep a local copy, supabase-js does not'] },
            ],
        },
        thirdOptionWalk(),
    ],
    faqs: [
        { q: 'Is Supabase an alternative to Firebase?', a: 'Yes : it gives a database, sign-in, files, realtime and functions like Firebase, on Postgres instead of document databases.' },
        { q: 'REST API or Firebase : what is the difference?', a: 'Firebase is a platform which your app reaches through its SDKs. A REST API is plain HTTP, which every language can send. Supabase and API Maker give your PostgreSQL such an API, and a library for JavaScript on top of it.' },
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
                ['Database', 'Postgres, one per project', 'TablesDB by default. On its cloud also PostgreSQL or MySQL, from $10 a month each', API_MAKER.database],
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
        {
            kind: 'table',
            id: 'daily',
            nav: { label: 'In daily work', icon: 'fa-calendar-day' },
            title: 'What differs',
            accent: 'in daily work',
            intro: 'Both have a database, sign-in, files and functions. This is where you feel the difference.',
            rowTitle: 'You want to',
            columns: ['Supabase', 'Appwrite', 'API Maker'],
            rows: [
                { label: 'Change the schema', values: ['SQL migrations in Git', 'Its console, its CLI or its server SDK', 'The same SQL migrations as Supabase'] },
                { label: 'Say who sees a row', values: ['A policy in SQL', 'Permissions on a table or a row, for users, teams and roles', 'The same policy'] },
                { label: 'Report over several tables', values: ['SQL, a view or a function', 'Queries of its SDK', 'SQL, a view or a function'] },
                { label: 'Write a function in Python or Go', values: ['No : TypeScript in Deno', 'Yes', 'No : TypeScript in Deno, or custom APIs in TypeScript and JavaScript'] },
                { label: 'Host the website too', values: ['Not part of it', 'Yes, Sites', 'Pages rendered by the server'] },
            ],
        },
        thirdOptionWalk(),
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
        {
            kind: 'table',
            id: 'enough',
            nav: { label: 'When it is enough', icon: 'fa-scale-balanced' },
            title: 'When PocketBase is enough,',
            accent: 'and when it is not',
            rowTitle: 'Your app',
            columns: ['PocketBase', 'PostgreSQL behind Supabase or API Maker'],
            rows: [
                { label: 'A side project, an internal tool', values: ['A good fit : copy one file and start it', 'Works, with more to run'] },
                { label: 'Many people save at the same moment', values: ['SQLite takes one writer at a time', 'PostgreSQL takes many'] },
                { label: 'A second server, for more load or safety', values: ['No : one server only, says its FAQ', 'Yes'] },
                { label: 'Reports, extensions, pgvector', values: ['What SQLite has', 'What PostgreSQL has'] },
                { label: 'Something your company depends on', values: ['Its docs do not recommend it for critical applications before version 1.0, unless you read each changelog', 'The usual choice'] },
            ],
        },
        thirdOptionWalk(),
    ],
    faqs: [
        { q: 'Is PocketBase a Supabase alternative?', a: 'For small apps, yes : it has sign-in, files, realtime and an admin screen. It uses SQLite and its own SDKs, so a Supabase app needs new code.' },
        { q: 'What are the alternatives to PocketBase?', a: 'With PostgreSQL behind them : API Maker, which is one program too, or Supabase with its set of services. Appwrite is another open source backend with an SDK of its own.' },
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
    more?: TopicSection[];                                          // what else the reader has to know about the two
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
        ...(page.more ?? []),
        { kind: 'cards', title: 'Pick by', accent: 'what you need', cards: page.pick },
        thirdOptionWalk(),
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
    day: CHECKED,
    metaTitle: 'Supabase vs Neon : What Each Costs, and a Third Option',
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
    more: [
        {
            kind: 'table',
            id: 'cost',
            nav: { label: 'What it costs', icon: 'fa-receipt' },
            title: 'One small app,',
            accent: 'three bills',
            intro: 'Neon bills the hours your database is awake, Supabase bills a plan, your own server bills itself. So the answer depends on whether the database sleeps.',
            rowTitle: 'The app',
            columns: ['Supabase', 'Neon', 'API Maker on your server'],
            rows: [
                { label: 'Awake about 9 hours a day, 1 GB of data', values: ['$25 a month on Pro, awake or not', 'About $16 a month, its own estimate', 'A server with 1 GB of memory, $5 a month at Linode'] },
                { label: 'Awake day and night, 5 GB of data', values: ['$25 a month on Pro, with a Micro instance', 'About $26 a month, its own estimate', 'A server with 4 GB of memory, $24 a month at Linode'] },
                { label: 'Ten experiments nobody opens', values: ['Two free projects, paused after a week', 'Free : up to 100 projects, asleep while idle', 'Ten databases on one server'] },
                { label: 'A copy of the database for a pull request', values: ['$0.01344 an hour for each branch', '10 branches in the plan, then $0.002 an hour', 'A local database for each developer, made from the migrations'] },
            ],
            note: 'Neon\'s estimates are the first two examples of its pricing page, on the Launch plan.',
        },
        {
            kind: 'list',
            id: 'keep-neon',
            nav: { label: 'Neon, with APIs', icon: 'fa-plug' },
            title: 'You are on Neon already ?',
            accent: 'Keep it',
            intro: 'A database needs something in front of it before an app can use it. You have three ways.',
            items: [
                'Neon\'s own Data API : it speaks the grammar of PostgREST, and your Row Level Security policies are all that protects a table.',
                'Your own backend, with a driver or an ORM.',
                'API Maker on a server near it : give it the connection string of Neon, and each table gets REST APIs with tokens, groups, hooks and logs.',
            ],
        },
    ],
    pick: [
        { icon: 'fa-code-branch', title: 'Database branches', text: 'Neon : a branch of the database for each pull request, and compute which stops while idle.' },
        KEEP('API Maker : the same supabase-js code and the same users, on your own server.'),
        { icon: 'fa-database', title: 'A database you already have', text: 'API Maker connects to a PostgreSQL by its connection string, a hosted one too, and gives its tables REST APIs.', path: '/rest-api/postgresql' },
    ],
    faqs: [
        { q: 'Neon or Supabase : which one should I choose?', a: 'Neon when you want PostgreSQL alone, with branches, and a database which sleeps while nobody works. Supabase when you want the backend around it too : sign-in, files, live updates and one library for all of it. API Maker when you want that backend on a server of your own.' },
        { q: 'Can I use supabase-js with Neon?', a: 'Not as it is. Neon\'s Data API speaks PostgREST, so queries look alike, but its sign-in is Better Auth and its client is neon-js. A Supabase app needs changes in its sign-in, its files and its live updates.' },
        { q: 'Is Neon a Supabase alternative?', a: 'For the database, yes, and Neon now has sign-in, storage and functions too. Its SDK and APIs are its own, so a Supabase app needs code changes.' },
        { q: 'Which Supabase alternative keeps my users\' passwords?', a: 'API Maker : it answers Supabase Auth and imports the users of a project with their passwords. Self-hosting Supabase itself keeps them too.' },
    ],
    sources: [SOURCES.neonPricing, SOURCES.neonDataApi, SOURCES.neonFromSupabase, SOURCES.neonSdk, SOURCES.neonDocs],
});

const VS_CONVEX = versus({
    slug: 'supabase-vs-convex',
    other: 'Convex',
    day: CHECKED,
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
    more: [
        {
            kind: 'table',
            id: 'counts',
            nav: { label: 'What each counts', icon: 'fa-coins' },
            title: 'What each one',
            accent: 'puts on the bill',
            intro: 'The same app costs differently, because each one counts something else.',
            rowTitle: 'It counts',
            columns: ['Supabase Pro, $25', 'Convex Professional, $25 a developer', 'API Maker'],
            rows: [
                { label: 'People of your team', values: ['No : as many as you like', 'Yes : $25 for each developer a month', 'No'] },
                { label: 'Calls', values: ['No, for the database API', '25 million a month, then $2 a million', 'No'] },
                { label: 'Users who sign in', values: ['100,000 a month, then $0.00325 each', 'Not on its price page', 'No'] },
                { label: 'Data in the database', values: ['8 GB of disk, then $0.125 a GB', '50 GB, then $0.20 a GB', 'Your disk'] },
                { label: 'Files', values: ['100 GB, then $0.0213 a GB', '100 GB, then $0.03 a GB', 'Your disk, or your bucket'] },
            ],
            note: 'A screen which updates by itself is a call each time its data changes. That is what makes Convex pleasant, and what its bill counts.',
        },
    ],
    pick: [
        { icon: 'fa-arrows-rotate', title: 'Screens that update by themselves', text: 'Convex : every query is live, with no code for it.' },
        { icon: 'fa-database', title: 'SQL and relations', text: 'Supabase or API Maker : Postgres, joins, constraints and policies.' },
        KEEP(),
    ],
    faqs: [
        { q: 'Convex or Supabase : which one should I choose?', a: 'Convex when the whole app is TypeScript, every screen is live, and you do not need SQL. Supabase when your data has relations, reports and tools which speak SQL. Moving later means writing the data layer again, so decide by the data.' },
        { q: 'Is Convex open source?', a: 'Its backend is published under FSL-1.1-Apache-2.0, which Convex calls a fair source license : each release becomes Apache-2.0 after two years. API Maker and Supabase are Apache-2.0 today.' },
        { q: 'Can a Supabase app move to Convex?', a: 'By writing its data layer again, as Convex has its own database and SDKs. To move without that, API Maker answers Supabase\'s APIs.' },
    ],
    sources: [SOURCES.convexDocs, SOURCES.convexPricing, SOURCES.convexSelfHosting, SOURCES.convexGithub],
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
    day: CHECKED,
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
    day: CHECKED,
    metaTitle: 'Supabase vs MongoDB : Tables, Documents, and Both',
    metaDescription: 'Supabase vs MongoDB : a Postgres backend against a document database. And API Maker : REST APIs on MongoDB and SQL, with Supabase\'s APIs too.',
    answer: 'Supabase is a backend on Postgres, so its data is tables. MongoDB is a document database, hosted as Atlas or run on your server ; '
        + 'your own code talks to it through a driver. API Maker lets you have both : it gives REST APIs to every MongoDB collection and every '
        + 'SQL table, with sign-in and access groups, on your own server, and answers Supabase\'s APIs on PostgreSQL.',
    rows: [
        ['What it is', 'A backend platform on Postgres', 'A document database, and the Atlas service', 'A backend engine over your databases'],
        ['Data', 'Tables, with SQL', 'Documents in collections', 'Tables of PostgreSQL, MySQL and MariaDB, documents of MongoDB'],
        ['APIs for your app', 'REST, GraphQL, Auth, Storage, Realtime', 'Drivers : you write the API', `REST APIs for every table and collection, and Supabase's`],
        ['Both in one app', 'Postgres alone', 'MongoDB alone', 'One server and one token for both. One call can save into both, a custom API reads both'],
        ['Where it runs', SUPABASE_CELL.hosting, 'Atlas in the cloud, or your server', API_MAKER.hosting],
        ['License', SUPABASE_CELL.license, 'The server under SSPL ; Atlas is a service', API_MAKER.license],
    ],
    more: [
        {
            kind: 'table',
            id: 'which-data',
            nav: { label: 'Table or document', icon: 'fa-table' },
            title: 'Table or document ?',
            accent: 'Ask your data',
            intro: 'The question is not which database is better, but what your data looks like, and who asks for it.',
            rowTitle: 'Your data',
            columns: ['Take', 'Because'],
            rows: [
                { label: 'Orders, stock, invoices, bookings', values: ['Tables', 'Rules between them must hold : no order without a customer, no stock below zero'] },
                { label: 'Reports nobody has thought of yet', values: ['Tables', 'SQL joins what you did not plan to join'] },
                { label: 'Products which each have other properties', values: ['Documents', 'A lamp and a laptop share few fields'] },
                { label: 'What always belongs together : a form, a page, a chat', values: ['Documents', 'One read brings all of it'] },
                { label: 'Events from devices, large logs', values: ['Documents', 'They are written often and changed never'] },
                { label: 'Mostly tables, with one odd part', values: ['Tables, with a jsonb column', 'PostgreSQL keeps and indexes JSON too'] },
            ],
        },
        {
            kind: 'code',
            id: 'same-request',
            nav: { label: 'One request, both', icon: 'fa-right-left' },
            title: 'One request,',
            accent: 'for a table and for a collection',
            intro: 'On API Maker the way to ask is the same. We kept one small shop in PostgreSQL and in MongoDB, and asked both.',
            snippets: [
                {
                    title: 'The table in PostgreSQL',
                    file: 'request.http',
                    code: [
                        'GET /api/schema/admin/postgres/inventory/public.products',
                        '    ?find={"price":{"$lt":50}}&select=name,price&sort=price&limit=2',
                        '',
                        '200 [ { "id": 14, "name": "Plant Pot", "price": "12.50" },',
                        '      { "id": 3, "name": "String Lights", "price": "19.50" } ]',
                    ].join('\n'),
                },
                {
                    title: 'The collection in MongoDB',
                    file: 'request.http',
                    code: [
                        'GET /api/schema/admin/mongodb/shop/products',
                        '    ?find={"price":{"$lt":50}}&select=name,price&sort=price&limit=2',
                        '',
                        '200 [ { "_id": "6b32b8698b4ac84c073fea9f", "name": "Plant Pot", "price": 12.5 },',
                        '      { "_id": "6b32b8698b4ac84c073fea94", "name": "String Lights", "price": 19.5 } ]',
                    ].join('\n'),
                    note: 'The filter is the one of MongoDB. On PostgreSQL API Maker turns it into SQL.',
                },
            ],
        },
    ],
    pick: [
        { icon: 'fa-leaf', title: 'REST APIs on MongoDB', text: 'API Maker : 17 endpoints per collection, with aggregation.', path: '/rest-api/mongodb' },
        { icon: 'fa-database', title: 'SQL and Row Level Security', text: 'Supabase or API Maker on PostgreSQL.' },
        { icon: 'fa-layer-group', title: 'Both in one app', text: 'API Maker : one save can write a row and a document, and takes both back if one fails.', path: '/master-save' },
    ],
    faqs: [
        { q: 'MongoDB or Supabase : which one should I choose?', a: 'Supabase when your data has relations and you want the backend with it. MongoDB when each record has its own shape, and you write the backend, or take one such as API Maker. Both can keep JSON, and both can be hosted for you or run by you.' },
        { q: 'Does MongoDB have a REST API?', a: 'Not any more. Its Atlas Data API and HTTPS endpoints have reached their end of life. Its docs name other ways, such as a backend of your own with Express. API Maker gives each collection REST APIs, with tokens and groups.' },
        { q: 'Is there a Supabase for MongoDB?', a: 'Supabase itself is built on Postgres. API Maker is an open source backend which gives MongoDB collections REST APIs with sign-in and access groups ; Supabase\'s own APIs run on PostgreSQL only.' },
        { q: 'Can one app use Supabase\'s APIs and MongoDB?', a: 'Yes, on API Maker : the Supabase APIs on PostgreSQL, and REST APIs on MongoDB beside them, in the same server.' },
    ],
    sources: [SOURCES.mongodbStart, SOURCES.mongodbDataApi, SOURCES.mongodbLicense],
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

