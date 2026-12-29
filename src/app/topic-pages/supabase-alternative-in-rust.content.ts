import type { TopicPage } from './topic-page.types';
import { GITHUB, OPEN_SOURCE, PACKAGES, PUBLISHED } from '../shared/editions';
import { REALTIME_MEASURED, RUST_CLIENT } from './supabase-alternative.walk';

/*
 * /supabase-alternative-in-rust : API Maker is written in Rust, and says what is Rust and what is not. It answers the
 * searches "Supabase alternative in Rust", "Rust backend as a service" and "self-hosted backend in Rust".
 *
 * Every word must be true (owner's rule, 16 Dec 2026) :
 * - A fact about the code comes from the code of the open source edition (api_maker_community/api_maker_be, read 18 Dec 2026) :
 *   36 crates in crates/, 413,747 lines of Rust in them (edition 2024), tokio + hyper + rustls in Cargo.toml (rustls for PostgreSQL
 *   and MongoDB : MySQL goes through mysql_async without TLS here, so the page does not name it), rust-toolchain.toml pinned to nightly.
 *   Supabase's own pg_graphql and edge-runtime are Rust too : the table of languages leaves GraphQL and functions out, on purpose.
 * - A fact about Supabase comes from its own pages : the language of each repository is the one GitHub shows, read on CHECKED.
 *   A sentence never says that Rust makes API Maker faster : the benchmark page says what was measured.
 * - What is not Rust is said on the page : the code of the user (TypeScript and JavaScript), Edge Functions (Deno), the admin
 *   panel (Angular), the client libraries (the language of each).
 * - The page never names API Maker Enterprise (it is a page of the open source edition, like /open-source).
 */

const CHECKED = '18 December 2026';

export const RUST_PAGE: TopicPage = {
    path: '/supabase-alternative-in-rust',
    name: 'Supabase alternative in Rust',
    parent: { name: 'Supabase alternative', path: '/supabase-alternative' },
    metaTitle: 'Supabase Alternative Written in Rust, Open Source – API Maker',
    metaDescription: 'API Maker is an open source Supabase alternative written in Rust : one self-hosted program answers REST, Auth, Storage, Realtime, functions and GraphQL.',
    chip: { icon: 'fa-gears', label: 'Written in Rust' },
    edition: 'open',
    title: 'The Supabase alternative written in Rust',
    answer: 'API Maker is an open source backend written in Rust. One program answers the APIs of Supabase (REST, Auth, Storage, Realtime, '
        + 'Edge Functions and GraphQL) on your own server, so your app keeps supabase-js. It also gives every table of PostgreSQL, MySQL, '
        + 'MariaDB and MongoDB secure REST APIs. The engine is a Cargo workspace of 36 crates, under the Apache License 2.0.',
    checked: CHECKED,
    factsTitle: 'The engine at a glance',
    facts: [
        { icon: 'fa-gears', label: 'Language', value: 'Rust, edition 2024' },
        { icon: 'fa-cubes', label: 'Size', value: '36 crates, 410,000+ lines' },
        { icon: 'fa-server', label: 'Runtime', value: 'Tokio, hyper and rustls' },
        { icon: 'fa-layer-group', label: 'Process', value: 'One program for every API' },
        { icon: 'fa-code-fork', label: 'License', value: OPEN_SOURCE.licenseName },
        { icon: 'fa-right-left', label: 'Supabase\'s APIs', value: 'REST, Auth, Storage, Realtime, functions, GraphQL' },
    ],
    actions: [
        { label: 'Source on GitHub', icon: 'fa-brands fa-github', url: PUBLISHED.github },
        { label: 'Move a Supabase project', icon: 'fa-right-left', path: '/supabase-alternative/migrate' },
        { label: 'Read the docs', icon: 'fa-book', url: 'https://docs.apimaker.dev' },
    ],
    sections: [
        {
            kind: 'table',
            id: 'languages',
            nav: { label: 'Languages', icon: 'fa-code' },
            title: 'One language for the engine,',
            accent: 'not one for each service',
            intro: 'Self-hosted Supabase is a set of services, in several languages. API Maker answers the same APIs from one program.',
            rowTitle: 'What answers',
            columns: ['Self-hosted Supabase', 'API Maker'],
            rows: [
                { label: 'REST, /rest/v1', values: ['PostgREST, in Haskell', 'The engine, in Rust'] },
                { label: 'Auth, /auth/v1', values: ['Auth, in Go', 'The engine, in Rust'] },
                { label: 'Realtime, /realtime/v1', values: ['Realtime, in Elixir', 'The engine, in Rust'] },
                { label: 'Storage, /storage/v1', values: ['The Storage API, in TypeScript', 'The engine, in Rust'] },
            ],
            note: `The languages are those GitHub shows for each repository of Supabase, read on ${CHECKED}.`,
        },
        {
            kind: 'table',
            id: 'what-is-rust',
            nav: { label: 'What is Rust', icon: 'fa-list-check' },
            title: 'What is written in Rust,',
            accent: 'and what is not',
            intro: 'Said plainly : the engine is Rust, and the parts that face a developer are in the languages developers know.',
            rowTitle: 'Part',
            columns: ['Written in', 'Notes'],
            rows: [
                { label: 'The engine', values: ['Rust', 'Every API, the Supabase APIs, the sandboxes, the stores, the SSR engine : a Cargo workspace of 36 crates'] },
                { label: 'Your custom APIs, hooks, events and schedulers', values: [OPEN_SOURCE.languages, `One function, live on save, in a sandbox on ${OPEN_SOURCE.runtimes}`] },
                { label: 'Your Edge Functions', values: ['TypeScript or JavaScript', 'Your Supabase files as they are, in Deno'] },
                { label: 'The admin panel', values: ['Angular', 'Served by the engine'] },
                { label: 'The client libraries', values: ['The language of each', 'JavaScript and TypeScript, Python, Go, Rust, C# and .NET, Kotlin and Java, and PHP'] },
            ],
        },
        RUST_CLIENT,
        REALTIME_MEASURED,
        {
            kind: 'steps',
            id: 'engine',
            nav: { label: 'The engine', icon: 'fa-gears' },
            title: 'How the engine is',
            accent: 'built',
            steps: [
                { title: 'Async I/O on Tokio', text: 'The server runs on Tokio, the asynchronous runtime of Rust.' },
                { title: 'HTTP on hyper', text: 'hyper, the HTTP library of Rust, answers HTTP/1.1 and HTTP/2 for the APIs.' },
                { title: 'TLS on rustls', text: 'Encrypted connections to PostgreSQL and MongoDB servers use rustls, a TLS library written in Rust.' },
                { title: 'No garbage collector', text: 'Rust frees memory when a value goes out of scope, and its compiler checks the memory safety of the code.' },
            ],
        },
        {
            kind: 'code',
            id: 'build',
            nav: { label: 'Build it', icon: 'fa-hammer' },
            title: 'Build it',
            accent: 'yourself',
            intro: 'The code is on GitHub. rustup reads the toolchain from rust-toolchain.toml.',
            snippets: [
                {
                    title: 'The engine, from source',
                    file: 'terminal',
                    lang: 'bash',
                    code: [
                        `git clone ${GITHUB.engine}.git`,
                        'cd api-maker/api_maker_be',
                        'cargo build --release                  # target/release/api_maker_be',
                        'cargo build --release --bin am_tools   # target/release/am_tools, which the server starts beside itself',
                    ].join('\n'),
                    note: 'The admin panel is built with pnpm, in api_maker_fe. The README of the repository has every step.',
                },
                {
                    title: 'Or install the build of your system',
                    file: 'terminal',
                    lang: 'bash',
                    code: [
                        `npm install -g ${PACKAGES.engine}`,
                        'api-maker init --docker     # its settings, and a Redis in Docker',
                        'api-maker                   # the APIs on port 48246, the admin panel on port 4626',
                    ].join('\n'),
                    note: `Or with Docker : the image is ${PACKAGES.docker}.`,
                },
            ],
        },
        {
            kind: 'cards',
            id: 'more',
            nav: { label: 'More', icon: 'fa-compass' },
            title: 'Where to',
            accent: 'go next',
            cards: [
                { icon: 'fa-right-left', title: 'Move a Supabase project', text: 'A restore point, a copy of the database, then one import changes. Back whenever you like.', path: '/supabase-alternative/migrate' },
                { icon: 'fa-vial-circle-check', title: 'The proof', text: 'A Supabase app with its tests ran on Supabase first, then on API Maker : the same answers.', path: '/supabase-alternative/compatibility' },
                { icon: 'fa-scale-balanced', title: 'API Maker vs Supabase', text: 'Side by side, with the benchmark and what each one costs.', path: '/compare/supabase' },
                { icon: 'fa-code-fork', title: 'Open source', text: 'The license, what you get, and how it scales from one server to many.', path: '/open-source' },
                { icon: 'fa-brands fa-github', title: 'Read the Rust', text: 'The engine on GitHub. Read it, change it, send a pull request.', url: PUBLISHED.github },
            ],
        },
    ],
    faqs: [
        {
            q: 'Rust or Supabase : which one should I take?',
            a: 'They are not alternatives. Rust is a language, Supabase is a finished backend : tables, sign-in, files. You can write a backend in Rust yourself, for example with Axum, call Supabase from a Rust program, or take API Maker, a finished backend which is written in Rust.',
        },
        {
            q: 'Can I use Supabase from Rust?',
            a: 'Yes. Its APIs are plain HTTP, so reqwest is enough : the program above signs a person in and reads their rows. The crate postgrest, made by users of Supabase, wraps the requests for tables.',
        },
        {
            q: 'Is there a Supabase alternative written in Rust?',
            a: 'Yes. API Maker is an open source backend written in Rust that answers Supabase\'s REST, Auth, Storage, Realtime, Edge Functions and GraphQL APIs from one program. Your app keeps supabase-js.',
        },
        {
            q: 'Is API Maker written only in Rust?',
            a: 'The engine is. Your own code (custom APIs, hooks, events, schedulers) is TypeScript or JavaScript, your Edge Functions run in Deno, the admin panel is Angular, and each client library is written in the language it serves.',
        },
        {
            q: 'Can I write my own APIs in Rust?',
            a: 'Not in the open source edition : your own code is TypeScript or JavaScript. Rust is the language of API Maker itself, and a pull request in Rust is welcome.',
        },
        {
            q: 'Is API Maker a Rust backend framework, like Axum or Actix?',
            a: 'No. It is a finished backend you run, not a library you build one with : connect a database and every table answers secure REST APIs, then add your logic. The engine uses Tokio and hyper underneath.',
        },
        {
            q: 'Do I need to know Rust to use it?',
            a: 'No. You install the build for your system with npm, Docker or Launchpad, and write your APIs in TypeScript or JavaScript. You need Rust only to build the engine from source.',
        },
        {
            q: 'Is it free?',
            a: `Yes. It is open source under the ${OPEN_SOURCE.licenseName}, with no plan and no meter. You host it, and pay for your server only.`,
        },
    ],
    sources: [
        { label: 'PostgREST on GitHub', url: 'https://github.com/PostgREST/postgrest' },
        { label: 'Supabase Auth on GitHub', url: 'https://github.com/supabase/auth' },
        { label: 'Supabase Realtime on GitHub', url: 'https://github.com/supabase/realtime' },
        { label: 'Supabase Storage on GitHub', url: 'https://github.com/supabase/storage' },
    ],
    related: [
        { label: 'Supabase alternative', path: '/supabase-alternative', text: 'The open source, drop-in replacement for Supabase', icon: 'fa-right-left' },
        { label: 'Self-hosted Supabase', path: '/supabase-alternative/self-hosted', text: 'One program instead of a set of services', icon: 'fa-server' },
        { label: 'Open source', path: '/open-source', text: 'The license, the source and how it scales', icon: 'fa-code-fork' },
        { label: 'Install API Maker', path: '/api-maker-one-click-install-options', text: 'The desktop app, npm or Docker', icon: 'fa-download' },
    ],
};
