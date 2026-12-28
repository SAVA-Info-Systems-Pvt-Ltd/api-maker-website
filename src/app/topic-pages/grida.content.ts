import { GRIDA as RUN } from '../shared/grida-data';
import GRIDA_VIDEO from '../videos/data/details/grida-on-api-maker';
import { V_GRIDA_ON_API_MAKER } from '../videos/data/videos/grida-on-api-maker';
import { BENCH_LICENSE, blockSide, day, duel, mb, n, one, secs } from './compatible-parts';
import type { TopicPage, TopicRaceRow, TopicSection } from './topic-page.types';

/*
 * /supabase-compatible-projects/grida : Grida (github.com/gridaco/grida), an open source canvas for design with forms,
 * customers, campaigns and a library of pictures beside it, on API Maker with its own code : its own tests, the answers
 * Supabase gave to the calls it makes, every page of its editor in a browser, and its screens measured on the same small
 * machine.
 *
 * Every number comes from src/app/shared/grida-data.ts, which the work writes
 * (api_maker_internal_work/OS_project_migration/supabase_to_api_maker/grida/scripts/website-data.mjs) : never type one here.
 * Owner's rules : the page speaks of API Maker, the open source one, and of nothing else of it ; every word true.
 */

const PATH = '/supabase-compatible-projects/grida';
const URL_OF_PAGE = `https://apimaker.dev${PATH}`;
const fail = (text: string): never => { throw new Error(`grida.content.ts : ${text}`); };

const BENCH = RUN.benchmark ?? fail('grida-data.ts has no benchmark : run scripts/website-data.mjs after the run');
const AM = BENCH.apiMaker;
const SB = BENCH.supabase;
const T = RUN.tests;
const P = RUN.project;
const DATE = day(AM.at);
const COMMIT = RUN.app.commit.slice(0, 8);
const MACHINE_WORDS = `${BENCH.machine.given.cpus} vCPUs and ${BENCH.machine.given.memoryMb / 1024} GB`;

// ── The tests ──

const CALLS = T.conformance.apiMaker.passed;
const SUITES = [T.conformance, T.database, T.browser, T.acts];
if (SUITES.some(({ apiMaker, supabase }) => apiMaker.failed + supabase.failed > 0) || !T.proofs.apiMaker.passed || T.client.acts.failed + T.client.unit.failed > 0) fail('a test failed : the page says none did');
if (T.database.apiMaker.passed !== T.database.supabase.passed || T.proofs.apiMaker.groups !== T.proofs.supabase.groups || T.browser.apiMaker.passed !== T.browser.supabase.passed
    || T.pages.apiMaker.pages !== T.pages.supabase.pages || T.acts.apiMaker.passed !== T.acts.supabase.passed) fail('the two sides did not pass the same tests');
if (T.pages.apiMaker.refused !== T.pages.supabase.refused || T.pages.apiMaker.broken > 0) fail('a page of Grida was refused something on API Maker which Supabase answers');
const OWN = T.database.apiMaker.passed + T.proofs.apiMaker.groups + T.browser.apiMaker.passed;     // Grida's own, against its backend
const ALL_PASSED = OWN + CALLS + T.pages.apiMaker.pages + T.acts.apiMaker.passed;

// ── The benchmark ──

type Key = keyof typeof AM.scenarios;
const am = (key: Key) => AM.scenarios[key];
const sb = (key: Key) => SB.scenarios[key];

const SCREENS: { key: Key; label: string }[] = [
    { key: 'screen-workspace', label: 'The home of the studio' },
    { key: 'screen-design', label: 'A design on the canvas' },
    { key: 'screen-form', label: 'A form in the editor' },
    { key: 'screen-answers', label: `Its answers, 100 of ${n(AM.seeded['grida_forms.response'])}` },
    { key: 'screen-customers', label: `The customers, 100 of ${n(AM.seeded['public.customer'])}` },
    { key: 'screen-campaign', label: 'A referral campaign' },
    { key: 'screen-files', label: 'A drive of files' },
    { key: 'screen-library', label: `The library, 60 of ${n(AM.seeded['grida_library.object'])} pictures` },
    { key: 'screen-picture', label: 'One picture, and the ones like it' },
    { key: 'visitor-answers', label: 'A visitor answers a form' },
];
const SINGLE: { key: Key; label: string }[] = [
    { key: 'design-save', label: 'The canvas saves a design' },
    { key: 'library-search', label: 'A search of the library by meaning (pgvector)' },
    { key: 'auth-user', label: 'Who is signed in (getUser)' },
    { key: 'auth-sign-in', label: 'A sign-in with a password' },
    { key: 'file-download', label: 'A picture of 67 KB, downloaded' },
    { key: 'file-upload', label: 'A file of 40 KB, sent through a signed link' },
];
const EVERY = [...SCREENS, ...SINGLE];
// How often a second : a screen, or a call
const rate = (side: typeof am | typeof sb, key: Key) => side(key).screens ?? side(key).rps;
const factor = (key: Key) => am(key).rps / sb(key).rps;
// Within three hundredths the two are the same : rounds of one side differ by as much
const SAME = 0.03;
const wins = (list: typeof EVERY) => list.filter(({ key }) => factor(key) >= 1 + SAME);
const same = (list: typeof EVERY) => list.filter(({ key }) => Math.abs(factor(key) - 1) < SAME);
const range = (list: typeof EVERY) => {
    const all = list.map(({ key }) => factor(key));
    return `${Math.min(...all).toFixed(1)}× to ${Math.max(...all).toFixed(1)}×`;
};
const top = (list: typeof EVERY) => Math.max(...list.map(({ key }) => factor(key))).toFixed(1);
const finely = (value: number) => `${one(value)} ms`;     // under a few milliseconds, a tenth of one matters
const lower = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);
const listed = (items: string[]) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`);
const SCREENS_ALL = wins(SCREENS).length === SCREENS.length;
const LOSSES = EVERY.filter(({ key }) => factor(key) <= 1 - SAME);
const AS_OFTEN = same(SCREENS).length ? `, and ${same(SCREENS).length === 1 ? 'the other one' : `${same(SCREENS).length} others`} as often` : '';
const FAILED = { us: EVERY.reduce((sum, { key }) => sum + am(key).failed, 0), them: EVERY.reduce((sum, { key }) => sum + sb(key).failed, 0) };
const LESS_MEMORY = SB.rest.usedMb - AM.rest.usedMb;
if (LESS_MEMORY <= 0) fail('API Maker used no less memory at rest : the page says it did');
const ENGINE_MB = AM.rest.processes.reduce((sum: number, process: { rssMb: number }) => sum + process.rssMb, 0);
const SPEED_WORDS = SCREENS_ALL ? `its screens ${range(SCREENS)} as often as Supabase` : `${wins(SCREENS).length} of its ${SCREENS.length} screens more often than Supabase, up to ${top(SCREENS)}×${AS_OFTEN}`;
if (LOSSES.length) fail(`API Maker is behind on ${listed(LOSSES.map(({ label }) => label))} : read the words of the page again`);

const screenDuel = (key: Key, icon: string, label: string, what = 'screens') => (factor(key) >= 1 + SAME
    ? [duel(icon, label, `${what} a second, ${am(key).requestCount} requests each`, 'more', am(key).screens ?? 0, sb(key).screens ?? 0, one, 'more')]
    : []);
const callDuel = (key: Key, icon: string, label: string, what: string) => (factor(key) >= 1 + SAME ? [duel(icon, label, what, 'more', rate(am, key), rate(sb, key), n, 'more')] : []);

const HEADLINE: TopicSection = {
    kind: 'duels',
    id: 'results',
    nav: { label: 'Results', icon: 'fa-flag-checkered' },
    title: 'The same Grida,',
    accent: 'two equal machines',
    intro: `Two copies of one virtual machine of ${MACHINE_WORDS} : Supabase on one, API Maker on the other, with the same designs, forms, answers and pictures. `
        + 'A screen is counted when every request Grida sends for it is answered.',
    vs: 'Supabase',
    duels: [
        ...screenDuel('screen-design', 'fa-pen-nib', 'A design, opened'),
        ...callDuel('design-save', 'fa-floppy-disk', 'A design, saved', 'saves a second'),
        ...screenDuel('screen-library', 'fa-images', 'The library of pictures'),
        ...screenDuel('screen-files', 'fa-folder-open', 'A drive of files'),
        ...screenDuel('visitor-answers', 'fa-clipboard-list', 'A visitor answers a form', 'visits'),
        ...callDuel('file-upload', 'fa-cloud-arrow-up', 'A file, uploaded', 'through a signed link, uploads a second'),
        duel('fa-memory', 'Memory used at rest', 'the whole machine, Ubuntu included', 'less', AM.rest.usedMb, SB.rest.usedMb, mb, 'less'),
        ...(AM.startedSeconds < SB.startedSeconds ? [duel('fa-power-off', 'A restart', 'until sign-in, data and files answer', 'less', AM.startedSeconds, SB.startedSeconds, secs, 'quicker')] : []),
    ],
    note: (FAILED.us + FAILED.them === 0 ? 'Every request of every round was answered well, on both sides. ' : `Requests which were not answered well, in all rounds : ${n(FAILED.us)} on API Maker, ${n(FAILED.them)} on Supabase. `)
        + `API Maker ran as one program with PostgreSQL and Redis ; Supabase ran ${SB.rest.containers.length} containers.`,
};

const TESTS: TopicSection = {
    kind: 'table',
    id: 'tests',
    nav: { label: 'Tests', icon: 'fa-vial' },
    title: 'What was tested,',
    accent: 'on both',
    intro: 'Each check ran on Supabase first, then on API Maker, with the same code. Call by call : each answer of API Maker is compared with the one Supabase gave.',
    rowTitle: 'Check',
    columns: ['On Supabase', 'On API Maker'],
    rows: [
        { label: `Grida's own database tests (pgTAP, ${T.database.apiMaker.files} files) : who may read and write what`, values: [`${n(T.database.supabase.passed)} passed`, `${n(T.database.apiMaker.passed)} passed`] },
        { label: "Grida's own proofs : its Forms API, its sign-in for programs, its command line", values: [`${T.proofs.supabase.groups} steps passed`, `${T.proofs.apiMaker.groups} steps passed`] },
        { label: "Grida's own browser tests (Playwright)", values: [`${T.browser.supabase.passed} passed`, `${T.browser.apiMaker.passed} passed`] },
        ...T.conformance.apiMaker.areas.map(area => ({
            label: `${area.name}, call by call`,
            values: [`${T.conformance.supabase.areas.find(other => other.name === area.name)?.passed} passed (recorded)`, `${area.passed} passed`],
        })),
        { label: `Every page which uses the backend, opened in a browser : ${n(T.pages.apiMaker.requests)} requests`, values: [`${T.pages.supabase.pages} pages`, `${T.pages.apiMaker.pages} pages`] },
        { label: 'A working day in the browser : draw, upload, answer a form, export, two people in one design', values: [`${T.acts.supabase.passed} passed`, `${T.acts.apiMaker.passed} passed`] },
        { label: "The same pages and the same day, with API Maker's client in the place of supabase-js", values: ['Not run', `${T.client.pages.pages} pages, ${T.client.acts.passed} passed`] },
    ],
    note: `None failed. Grida's ${n(T.client.unit.passed)} unit tests of the packages which speak to the backend need no backend, and pass with API Maker's client too. `
        + `${T.browser.apiMaker.skipped} browser tests are skipped by Grida itself, on Supabase too. ${T.conformance.supabase.skipped === 1 ? "One call puts the key into the address, which Supabase's local stack does not take : it was skipped there. " : ''}The recorded answers are ${T.goldens} files.`,
};

const IMPORTS = `${RUN.change.lines} import lines`;
const [SERVER] = RUN.change.shown;
const NEEDS = 'API Maker 4.8.1 or newer';
const CODE: TopicSection = {
    kind: 'code',
    id: 'change',
    nav: { label: 'The change', icon: 'fa-code-compare' },
    title: 'How many lines',
    accent: 'change',
    intro: `${IMPORTS}, one in each of ${RUN.change.files} files : they name API Maker's client in the place of supabase-js. ${RUN.change.dependencyLines} lines of its package files name it too, and ${RUN.change.testLines} lines of its unit tests. `
        + 'Grida can also keep supabase-js. Then no line changes : API Maker answers at the same address, with the same keys.',
    snippets: [
        {
            title: `Swap the library : ${IMPORTS}, all like this one`,
            file: SERVER.file.split('/').pop() ?? 'server.ts',
            lang: 'ts',
            code: ['// Before', ...SERVER.before, '', '// After', ...SERVER.after].join('\n'),
            note: 'The client of API Maker is supabase-js with API Maker behind it : same functions, same types. Nothing else of Grida changes.',
        },
        {
            title: 'Or keep supabase-js : 0 lines',
            file: 'terminal',
            lang: 'bash',
            code: [
                'git clone https://github.com/gridaco/grida.git',
                'cd grida && pnpm install && pnpm build:packages',
                '',
                "# API Maker in the place of `supabase start` : its program comes from npm",
                'npx --package=@sava-info-systems/api-maker-client \\',
                '    api-maker supabase import --start',
                '',
                "# The address and the keys, for Grida's editor/.env.local",
                'npx --package=@sava-info-systems/api-maker-client \\',
                '    api-maker supabase status -o env',
                '',
                'pnpm dev:editor',
            ].join('\n'),
            note: `The import took ${secs(RUN.move.seconds)} on a Mac : ${n(RUN.move.working)} of ${n(RUN.move.of)} parts of the project work as on Supabase. Use ${NEEDS}.`,
        },
    ],
};

// Why the library differs so much : a long list of columns costs PostgREST time before PostgreSQL is asked
const COLUMNS = BENCH.columns;
if (COLUMNS.supabase.star < 2 * COLUMNS.supabase.named || factor('screen-library') < 2) fail('the library is no longer slow because of its columns : the page says it is');
const LIBRARY_WORDS = `The library is far apart for a reason : each of its ${am('screen-library').requestCount} requests names ${COLUMNS.named} columns. `
    + `Supabase's REST server, PostgREST, answered ${n(COLUMNS.supabase.named)} of them a second, and ${n(COLUMNS.supabase.star)} when the same request asks for all columns with a star. API Maker answered ${n(COLUMNS.apiMaker.named)} and ${n(COLUMNS.apiMaker.star)}.`;

const SCREEN_RACE: TopicSection = {
    kind: 'race',
    id: 'speed',
    nav: { label: 'Speed', icon: 'fa-gauge-high' },
    title: 'Screen by screen,',
    accent: 'side by side',
    intro: `The requests were recorded from Grida's own production build, in a browser and on its server. Opening a form in the editor sends ${am('screen-form').requestCount} of them. `
        + `Each screen ran in rounds of ${BENCH.settings.duration} seconds, on one side, then on the other, until ${BENCH.settings.rounds === 3 ? 'three' : n(BENCH.settings.rounds)} of each side agreed within a tenth. The middle one is shown.`,
    vs: 'Supabase',
    metrics: [
        { label: 'Screens a second', unit: '/s', better: 'more', digits: 1 },
        { label: '99 % of requests within', unit: 'ms', better: 'less', digits: 0 },
    ],
    groups: [{
        title: 'The screens of Grida',
        rows: SCREENS.map(({ key, label }): TopicRaceRow => ({ label: `${label} (${am(key).requestCount} requests)`, us: [am(key).screens ?? 0, am(key).p99], them: [sb(key).screens ?? 0, sb(key).p99] })),
    }],
    note: `Every screen of the studio reads through row level security. ${SCREENS_ALL ? `API Maker showed each of them more often : ${range(SCREENS)}.` : `API Maker showed ${wins(SCREENS).length} of the ${SCREENS.length} more often${AS_OFTEN}.`} `
        + 'Where a screen waits for PostgreSQL, as the policies of the answers and the customers make it do, both sides do the same work there. '
        + LIBRARY_WORDS,
};

const CALL_RACE: TopicSection = {
    kind: 'race',
    id: 'calls',
    nav: { label: 'Single calls', icon: 'fa-bolt' },
    title: 'The calls',
    accent: 'behind a click',
    vs: 'Supabase',
    metrics: [
        { label: 'How often a second', unit: '/s', better: 'more', digits: 0 },
        { label: '99 % answered within', unit: 'ms', better: 'less', digits: 0 },
    ],
    groups: [{ title: 'What the studio lives on', rows: SINGLE.map(({ key, label }): TopicRaceRow => ({ label, us: [rate(am, key), am(key).p99], them: [rate(sb, key), sb(key).p99] })) }],
    note: (LOSSES.length ? `Supabase did more of ${listed(LOSSES.map(({ label }) => lower(label)))}. ` : '')
        + `Ten people moved their cursors in one design : half of the moves reached the others within ${finely(AM.cursors.p50)} on API Maker and ${finely(SB.cursors.p50)} on Supabase, 99 % within ${finely(AM.cursors.p99)} and ${finely(SB.cursors.p99)}. `
        + 'A sign-in checks a password hashed with bcrypt at the same cost on both : most of its time is that work.',
};

const MEMORY: TopicSection = {
    kind: 'blocks',
    id: 'memory',
    nav: { label: 'Memory', icon: 'fa-memory' },
    title: 'Memory,',
    accent: 'part by part',
    intro: 'What each part held at rest, a minute after its start, before anyone used Grida. Each square is 10 MB.',
    unit: 10,
    sides: [blockSide('API Maker', AM, ENGINE_MB, 'Auth, REST, Storage, Realtime', 'PostgreSQL 15'), blockSide('Supabase', SB, 0, '', 'PostgreSQL 15')],
    note: `The whole machine, Ubuntu and Docker included : ${mb(AM.rest.usedMb)} with API Maker, ${mb(SB.rest.usedMb)} with Supabase, of ${mb(BENCH.machine.memoryMb)}.`,
};

const USES: TopicSection = {
    kind: 'cards',
    id: 'what-it-uses',
    nav: { label: 'What it uses', icon: 'fa-cubes' },
    title: 'What Grida',
    accent: 'asks of its backend',
    intro: 'Grida keeps its work in its Supabase project : designs, forms, answers, customers, pictures. So each of these has to work :',
    cards: [
        { icon: 'fa-table', title: 'Data, over REST', text: `${P.tables} tables and ${P.views} views in ${P.schemas} schemas, ${P.exposedSchemas} of them open to the app. Rows come with their relations, from one schema to the next.` },
        { icon: 'fa-user-shield', title: 'Who may see what', text: `Row level security on all ${P.tablesWithRls} tables : ${P.policies} policies. A person sees the projects of their own studio, and nobody else's.` },
        { icon: 'fa-arrow-pointer', title: 'Live cursors', text: 'Two people in one design see each other : who is there, where they point, what they pick. Realtime carries it.' },
        { icon: 'fa-clipboard-list', title: 'Forms for visitors', text: 'Somebody without an account opens a form, proves their email with a code, attaches a file through a signed link, and sends it.' },
        { icon: 'fa-right-to-bracket', title: 'Sign-in', text: "Google, or a code by email. Grida's command line signs in through the browser, with OAuth 2.1 and a token of its own." },
        { icon: 'fa-images', title: 'Search by meaning', text: 'The library finds pictures which look alike, with pgvector : 1,536 numbers for each picture.' },
        { icon: 'fa-cloud-arrow-up', title: 'Files', text: `${P.buckets} buckets : pictures of the library, files of a studio, attachments of answers, avatars. Policies decide who reads and writes them.` },
        { icon: 'fa-database', title: 'PostgreSQL', text: `${P.migrations} migrations, ${P.functions} SQL functions, ${P.triggers} triggers, a queue with pgmq, time series with TimescaleDB, secrets in Vault.` },
    ],
};

// Pictures of the app itself, taken by grida/scripts/screens.mjs : a made-up studio, on API Maker
const shot = (name: string, title: string, text: string, alt: string) => ({ src: `assets/images/grida/${name}`, title, text, alt });
const SCREENSHOTS: TopicSection = {
    kind: 'shots',
    id: 'screens',
    nav: { label: 'Real screens', icon: 'fa-display' },
    title: 'Grida,',
    accent: 'running on API Maker',
    intro: 'Real pictures of the app, with the work of a made-up print studio : a poster for its autumn fair, the form of the fair, and the people who answered.',
    shots: [
        shot('design', 'Two people in one design', 'The pink pointer is Ben, in another browser. The circles at the top say who is there.', 'The canvas of Grida running on API Maker : a poster, a ticket and a card, with the live cursor of a second person'),
        shot('answers', 'The answers of a form', `${n(AM.seeded['grida_forms.response'])} and more, in a grid which filters and exports them.`, 'The answers of a form in Grida on API Maker, in a table with names, emails, days and workshops'),
        shot('visitor', 'What a visitor sees', 'The form on the address of the project, without an account.', 'A form of Grida as a visitor sees it, served by API Maker'),
        shot('library', 'The library', 'Pictures by category, and a search by meaning.', 'The library of pictures of Grida on API Maker, with categories such as nature, paper and city'),
        shot('customers', 'The customers', 'Everybody who answered, with tags.', 'The customers of a project in Grida on API Maker, with tags such as workshop, press and vip'),
        shot('files', 'A drive', 'Folders and files, looked at in place.', 'The drive of a project in Grida on API Maker, with a picture opened beside the list of files'),
    ],
};

// ── Why API Maker, besides speed : what was measured above, and what scripts/benefits.mjs did live on this very project ──

const GAINS: TopicSection = {
    kind: 'table',
    id: 'why-api-maker',
    nav: { label: 'Why API Maker', icon: 'fa-circle-plus' },
    title: 'What you gain',
    accent: 'besides speed',
    intro: `The first three lines were measured on the machines above. What API Maker adds in the next four was tried on this very project : ${RUN.benefits.passed} checks, all passed.`,
    rowTitle: 'What',
    columns: ['Grida on Supabase, self-hosted', 'Grida on API Maker'],
    rows: [
        { label: 'What runs on your server', values: [`${SB.rest.containers.length} containers, for the services Grida uses`, 'One program, with PostgreSQL and Redis'] },
        { label: 'Memory at rest, the whole machine', values: [mb(SB.rest.usedMb), mb(AM.rest.usedMb)] },
        { label: 'A restart, until everything answers', values: [secs(SB.startedSeconds), secs(AM.startedSeconds)] },
        { label: 'Databases', values: ['PostgreSQL', "PostgreSQL for Grida. Beside it, tables of MySQL and MariaDB and collections of MongoDB, over API Maker's own REST APIs"], logos: [['postgresql'], ['postgresql', 'mysql', 'mariadb', 'mongodb']] },
        { label: 'A second API for your tables', values: ['REST (PostgREST), and GraphQL where its extension is on', "The same, and API Maker's own REST API, with the same policies of PostgreSQL"] },
        { label: 'Cached answers', values: ['Not built in : every read goes to PostgreSQL', "One setting for a table : its answers on API Maker's own API come from Redis. A write drops them, Grida's own writes too"] },
        { label: 'Your own server code', values: ['Edge Functions in Deno, SQL functions', 'The same, and APIs and hooks in TypeScript, as files in the project. One API can read PostgreSQL and MySQL together'] },
        { label: 'License', values: ['Open source, no price per person', 'Open source under the Apache License 2.0, no price per person'] },
    ],
    note: 'Both are open source and cost nothing to host yourself. If you change your mind, api-maker supabase restore puts the project back as it was before the move.',
};

const STEPS: TopicSection = {
    kind: 'steps',
    id: 'how',
    nav: { label: 'How it was done', icon: 'fa-list-check' },
    title: 'How it was',
    accent: 'set up and checked',
    steps: [
        { title: 'Grida as it is', text: `Its last commit, ${COMMIT} of ${day(RUN.app.date)}, cloned from GitHub. Everything ran first with supabase-js ${RUN.app.supabaseJs}, no line changed. Then its ${IMPORTS} were changed to API Maker's client, the app was built again, and its pages and its unit tests ran with it.` },
        { title: 'Supabase answers first', text: `Its Supabase project ran on Supabase's own local stack. The calls Grida makes were sent to it, and its answers recorded in ${T.goldens} files.` },
        { title: 'One command', text: `api-maker supabase import moved the project : settings, ${RUN.move.migrations} migrations, policies, functions, buckets. ${secs(RUN.move.seconds)} on a Mac.` },
        { title: "Grida's own tests", text: `${n(T.database.apiMaker.passed)} tests of its database, the proofs its own team runs on every pull request, and its browser tests. Not one line of them changed.` },
        { title: 'Every page, in a browser', text: `${T.pages.apiMaker.pages} pages of its production build, on Supabase and on API Maker : ${n(T.pages.apiMaker.requests)} requests. API Maker refused what Supabase refuses, and nothing else.` },
        { title: 'What the tests found', text: 'Grida reaches corners of Supabase few apps do : relations across 15 schemas, the OpenAPI document of the Data API, upload links for people without an account. What API Maker did not do yet was added, with tests of its own.' },
        { title: 'A studio with years of work', text: `${n(AM.seeded['public.document'])} documents, ${n(AM.seeded['grida_forms.response'])} answers with ${n(AM.seeded['grida_forms.response_field'])} fields, ${n(AM.seeded['public.customer'])} customers, ${n(AM.seeded['grida_library.object'])} pictures, the same on both sides.` },
        { title: 'Two equal small machines', text: `Supabase on one, API Maker on the other, ${MACHINE_WORDS} each, showing the same screens in turns.` },
    ],
};

const MACHINE: TopicSection = {
    kind: 'specs',
    id: 'machine',
    nav: { label: 'The machine', icon: 'fa-microchip' },
    title: 'The machine',
    accent: 'and the method',
    intro: `Measured on ${DATE}. Each side was alone on its machine, started fresh, with the same rows. Only one was under load at a time, and their rounds took turns.`,
    specs: [
        { icon: 'fa-microchip', label: 'Machine', value: `${MACHINE_WORDS} (${mb(BENCH.machine.memoryMb)} for Linux), ${BENCH.machine.os}, Linux ${BENCH.machine.kernel}, no swap` },
        { icon: 'fa-server', label: 'Where', value: `${BENCH.machine.hypervisor}, on an ${BENCH.machine.host}` },
        { icon: 'fa-database', label: 'PostgreSQL, both', value: 'supabase/postgres 15.8.1.085, its own settings. Grida needs version 15 : its migrations use TimescaleDB' },
        { icon: 'fa-bolt', label: 'API Maker', value: `${AM.version.replace(/^api_maker_be /, 'API Maker ')} with the fixes of this work, its release build for Linux, every setting as installed` },
        { icon: 'fa-layer-group', label: 'Supabase', value: `Self-hosted ${SB.version.split(' : ')[0].replace('self-hosted/', '')}, as its docs install it : ${SB.version.split(' : ')[1]}. What Grida does not use was left out (Studio, Edge Functions, the pooler, the logs), so it took nothing of the machine` },
        { icon: 'fa-sliders', label: 'Supabase, tuned', value: `PostgREST was tried with ${BENCH.pool.tried.map(({ size }) => size).join(', ')} connections to PostgreSQL. The fastest was kept : ${BENCH.pool.best}` },
        { icon: 'fa-gauge-high', label: 'Load', value: `${BENCH.settings.tool} from the Mac : rounds of ${BENCH.settings.duration} s after ${BENCH.settings.warmup} s of warm-up, the two sides in turns, until ${BENCH.settings.rounds} of each lie within a tenth of its best one ; 50 connections for the screens, 10 to 50 for the rest` },
        { icon: 'fa-users', label: 'Data', value: `${n(AM.seeded['public.document'])} documents, ${n(AM.seeded['grida_canvas.canvas_document'])} designs, ${n(AM.seeded['grida_forms.form'])} forms, ${n(AM.seeded['grida_forms.response'])} answers, ${n(AM.seeded['public.customer'])} customers, ${n(AM.seeded['storage.objects'])} files` },
    ],
};

const FAQS = [
    { q: 'Can I self-host Grida without Supabase?', a: "Yes. Clone Grida, run api-maker supabase import --start in its folder, copy the address and the keys into editor/.env.local, and start its editor. API Maker is one program which answers what Supabase answers : accounts, data, files and live cursors. It needs PostgreSQL and Redis, and starts both in Docker for you." },
    { q: 'How many lines of Grida change?', a: `${IMPORTS} in ${RUN.change.files} files : API Maker's client takes the place of supabase-js. If Grida keeps supabase-js, no line changes, and only its settings name another server. On your computer even the address stays the same.` },
    { q: 'Is Grida free?', a: 'Yes. Grida is open source under the Apache License 2.0, and so is API Maker. You pay for the server you run them on, and for the services Grida can call besides, such as an AI provider or a mail service.' },
    { q: 'Do two people still see each other on the canvas?', a: `Yes. Grida sends each cursor over Realtime, and API Maker carries it. It was tested with two browsers in one design, and measured with ten people : 99 % of their moves arrived within ${finely(AM.cursors.p99)}.` },
    { q: 'Do its forms work for visitors without an account?', a: 'Yes. A visitor opens the form, proves their email with a code, attaches a file through a signed link and sends it. The proof Grida runs for its own Forms API passed on API Maker, unchanged.' },
    { q: "Does the search of the library work ? It uses pgvector.", a: 'Yes. API Maker works on the same PostgreSQL with the same extensions, so pgvector, TimescaleDB, pgmq and Vault are there. The search by meaning, and the pictures which look alike, were tested and measured.' },
    { q: "Do Grida's own commands work, such as supabase db reset?", a: 'Yes. Put api-maker in front : api-maker supabase start, status -o env, db reset, migration new, migration up, test db and gen types. They do what the Supabase CLI does in that folder.' },
    { q: 'How fast is it?', a: `On a machine of ${MACHINE_WORDS}, API Maker showed ${SPEED_WORDS}. The machine used ${mb(AM.rest.usedMb)} at rest instead of ${mb(SB.rest.usedMb)}.` },
    { q: 'Why API Maker and not Supabase for Grida?', a: `Both are open source, and Grida works on both. API Maker is one program instead of ${SB.rest.containers.length} containers, uses ${mb(LESS_MEMORY)} less memory at rest and answers ${secs(AM.startedSeconds)} after a restart instead of ${secs(SB.startedSeconds)}. It also gives REST APIs to MySQL, MariaDB and MongoDB, keeps answers in a cache, and runs APIs of your own in TypeScript.` },
    { q: 'Can I go back to Supabase?', a: 'Yes. The import keeps a restore point : api-maker supabase restore puts the project back as it was. The supabase folder of Grida is never changed.' },
];

const dataset = (id: string, name: string, description: string, file: string, measured: string[], keywords: string[]): Record<string, unknown> => ({
    '@type': 'Dataset',
    '@id': `${URL_OF_PAGE}#${id}`,
    name,
    description,
    url: `${URL_OF_PAGE}#${id}`,
    datePublished: AM.at.slice(0, 10),
    creator: { '@id': 'https://apimaker.dev/#organization' },
    isAccessibleForFree: true,
    keywords: ['Grida', 'open source design tool', 'API Maker', 'Supabase', ...keywords],
    measurementTechnique: id === 'speed' ? `autocannon, ${BENCH.settings.rounds} rounds of ${BENCH.settings.duration} s within a tenth of the best one, QEMU virtual machine (HVF)` : 'pgTAP, Playwright, Vitest, and the recorded answers of Supabase',
    variableMeasured: measured,
    license: BENCH_LICENSE.url,
    distribution: [
        { '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: `https://apimaker.dev/json/${file}.json` },
        { '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: `https://apimaker.dev/json/${file}.csv` },
    ],
});

const META = `Grida, the open source design canvas, runs on API Maker in place of Supabase with ${IMPORTS} changed. ${n(ALL_PASSED)} tests pass, ${mb(LESS_MEMORY)} less memory.`;
if (META.length > 160) fail(`the meta description has ${META.length} characters`);

export const GRIDA_PAGE: TopicPage = {
    path: PATH,
    name: 'Grida',
    parent: { name: 'Supabase Compatible Projects', path: '/supabase-compatible-projects' },
    metaTitle: `Self-Host Grida on API Maker : ${RUN.change.lines} Import Lines Changed`,
    metaDescription: META,
    chip: { icon: 'fa-plug', label: 'Supabase compatible' },
    edition: 'open',
    title: 'Grida, a Supabase compatible project with API Maker',
    answer: `Grida is an open source canvas for design, with forms, customers, campaigns and a library of pictures beside it. Its accounts, data, files and live cursors are the work of Supabase. `
        + `API Maker does that work too, with ${IMPORTS} of Grida changed. ${n(OWN)} of Grida's own tests pass, and so do ${CALLS} checks of the calls it makes. `
        + `On two equal small machines API Maker showed ${SPEED_WORDS}. At rest it used ${mb(LESS_MEMORY)} less memory.`,
    checked: day(RUN.checked),
    topVideos: {
        title: 'See it',
        accent: 'running',
        sub: 'Grida with API Maker in the place of Supabase, on its real screens, in under two minutes.',
        items: [{ video: V_GRIDA_ON_API_MAKER, chapters: GRIDA_VIDEO.chapters }],
    },
    facts: [
        { icon: 'fa-code-compare', label: 'Grida code changed', value: `${IMPORTS}, ${RUN.change.files} files` },
        { icon: 'fa-right-left', label: 'If it keeps supabase-js', value: '0 lines' },
        { icon: 'fa-vial', label: 'Tests passed', value: `${n(ALL_PASSED)}, none failed` },
        { icon: 'fa-stopwatch', label: 'The import', value: `One command, ${secs(RUN.move.seconds)}` },
        { icon: 'fa-gauge-high', label: 'Screens a second', value: SCREENS_ALL ? `${range(SCREENS)} Supabase's` : `More on ${wins(SCREENS).length} of ${SCREENS.length}, up to ${top(SCREENS)}×` },
        { icon: 'fa-memory', label: 'Memory at rest', value: `${mb(AM.rest.usedMb)} vs ${mb(SB.rest.usedMb)}` },
    ],
    actions: [
        { label: 'Move your Supabase app', icon: 'fa-right-left', path: '/supabase-alternative/migrate' },
        { label: 'Grida on GitHub', icon: 'fa-brands fa-github', url: RUN.app.repository },
    ],
    sections: [HEADLINE, SCREENSHOTS, CODE, TESTS, SCREEN_RACE, CALL_RACE, MEMORY, GAINS, USES, STEPS, MACHINE],
    faqs: FAQS,
    sources: [
        { label: `Grida's repository (commit ${COMMIT})`, url: `${RUN.app.repository}/tree/${RUN.app.commit}` },
        { label: 'Supabase : features', url: 'https://supabase.com/docs/guides/getting-started/features' },
        { label: 'Supabase : self-hosting with Docker', url: 'https://supabase.com/docs/guides/self-hosting/docker' },
        { label: `Supabase ${SB.version.split(' : ')[0]}`, url: `https://github.com/supabase/supabase/tree/${SB.version.split(' : ')[0]}/docker` },
        { label: 'autocannon', url: 'https://github.com/mcollina/autocannon' },
    ],
    related: [
        { label: 'Zola', path: '/supabase-compatible-projects/zola', text: 'An open source AI chat on API Maker, 9 import lines changed.', icon: 'fa-comments' },
        { label: 'Atomic CRM', path: '/supabase-compatible-projects/atomic-crm', text: 'An open source CRM on API Maker, 2 import lines changed.', icon: 'fa-address-book' },
        { label: 'Midday', path: '/supabase-compatible-projects/midday', text: 'A finance app for freelancers, on API Maker with 1 line changed.', icon: 'fa-file-invoice-dollar' },
        { label: 'The move, step by step', path: '/supabase-alternative/migrate', text: 'One command moves a Supabase project, and one brings it back.', icon: 'fa-route' },
        { label: 'API Maker vs Supabase', path: '/compare/supabase', text: 'The two on identical servers of the cloud, every API measured.', icon: 'fa-scale-balanced' },
    ],
    markdown: true,
    jsonLd: [
        dataset('speed', `Grida on API Maker and on Supabase : benchmark, ${DATE}`,
            `The screens and calls of Grida (an open source canvas for design, built on Supabase), measured on API Maker and on self-hosted Supabase, each alone on a virtual machine of ${MACHINE_WORDS} : screens a second, requests a second, latency, live cursors, memory at rest, start time.`,
            'grida_benchmark', ['Screens per second', 'Requests per second', 'p99 latency', 'Latency of live cursors', 'Memory at rest', 'Start time'], ['self-hosted', 'benchmark', 'pgvector', 'realtime', 'form builder']),
        dataset('tests', `Grida on API Maker and on Supabase : tests passed, ${DATE}`,
            `The tests of Grida and ${CALLS} checks of the calls it makes, on API Maker and on Supabase : passed, failed and skipped, for each part.`,
            'grida_tests', ['Tests passed', 'Tests failed', 'Tests skipped'], ['compatibility', 'supabase-js', 'pgTAP', 'end-to-end tests']),
        {
            '@type': 'TechArticle',
            headline: `Grida on API Maker : an open source design canvas without Supabase, ${IMPORTS} changed`,
            about: [{ '@type': 'SoftwareApplication', name: 'Grida', url: RUN.app.repository, applicationCategory: 'DesignApplication', license: 'https://www.apache.org/licenses/LICENSE-2.0' }],
            url: URL_OF_PAGE,
            datePublished: AM.at.slice(0, 10),
            author: { '@id': 'https://apimaker.dev/#organization' },
            publisher: { '@id': 'https://apimaker.dev/#organization' },
        },
    ],
    dataLicense: BENCH_LICENSE,
};

// What the list page of the family says of it
export const GRIDA_CARD = {
    lines: IMPORTS,
    tests: ALL_PASSED,
    text: `A canvas for design, with forms, customers and a library of pictures. ${IMPORTS} changed, ${n(ALL_PASSED)} tests passed. On ${BENCH.machine.given.cpus} vCPUs API Maker showed ${SPEED_WORDS}.`,
    leads: [`${IMPORTS} changed`, `${n(ALL_PASSED)} tests passed`, `${mb(LESS_MEMORY)} less memory`],
};
