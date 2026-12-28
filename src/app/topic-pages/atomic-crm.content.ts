import { ATOMIC_CRM as RUN } from '../shared/atomic-crm-data';
import ATOMIC_CRM_VIDEO from '../videos/data/details/atomic-crm-on-api-maker';
import { V_ATOMIC_CRM_ON_API_MAKER } from '../videos/data/videos/atomic-crm-on-api-maker';
import { BENCH_LICENSE, blockSide, day, duel, mb, n, one, secs } from './compatible-parts';
import type { TopicPage, TopicRaceRow, TopicSection } from './topic-page.types';

/*
 * /supabase-compatible-projects/atomic-crm : Atomic CRM (github.com/marmelab/atomic-crm), an open source CRM built with React and
 * Supabase, on API Maker with its own code : its tests, the answers Supabase gave to the calls it makes, and its screens
 * measured on the same small machine.
 *
 * Every number comes from src/app/shared/atomic-crm-data.ts, which the work writes
 * (api_maker_internal_work/OS_project_migration/supabase_to_api_maker/atomic_crm/scripts/website-data.mjs) : never type one here.
 * Owner's rules : the page speaks of API Maker, the open source one, and of nothing else of it ; every word true.
 */

const PATH = '/supabase-compatible-projects/atomic-crm';
const URL_OF_PAGE = `https://apimaker.dev${PATH}`;
const fail = (text: string): never => { throw new Error(`atomic-crm.content.ts : ${text}`); };

const BENCH = RUN.benchmark ?? fail('atomic-crm-data.ts has no benchmark : run scripts/website-data.mjs after the run');
const AM = BENCH.apiMaker;
const SB = BENCH.supabase;
const T = RUN.tests;
const DATE = day(AM.at);
const COMMIT = RUN.app.commit.slice(0, 8);
const MACHINE_WORDS = `${BENCH.machine.given.cpus} vCPUs and ${BENCH.machine.given.memoryMb / 1024} GB`;

// ── The tests ──

const CALLS = T.conformance.apiMaker.passed;
const BROWSER = T.browser.apiMaker.passed;
const UNIT = T.unit.app.passed + T.unit.functions.passed;
const ALL_PASSED = CALLS + BROWSER + UNIT;
if (T.conformance.apiMaker.failed + T.browser.apiMaker.failed + T.browser.apiMakerClient.failed + T.unit.app.failed + T.unit.functions.failed > 0) fail('a test failed on API Maker : the page says none did');
if (T.conformance.apiMaker.passed !== T.conformance.supabase.passed || T.browser.apiMaker.passed !== T.browser.supabase.passed) fail('the two sides did not pass the same tests');
// Tests skipped by Atomic CRM itself, on Supabase too
const SKIPPED = T.browser.apiMaker.skipped;

// ── The benchmark ──

type Key = keyof typeof AM.scenarios;
const am = (key: Key) => AM.scenarios[key];
const sb = (key: Key) => SB.scenarios[key];

const SCREENS: { key: Key; label: string }[] = [
    { key: 'screen-dashboard', label: 'The dashboard' },
    { key: 'screen-contacts', label: 'The list of contacts' },
    { key: 'screen-contact', label: 'One contact, with notes and tasks' },
    { key: 'screen-companies', label: 'The companies, as cards' },
    { key: 'screen-company', label: 'One company, with its activity' },
    { key: 'screen-deals', label: 'The board of deals' },
    { key: 'screen-deal', label: 'One deal, with its notes' },
];
const SINGLE: { key: Key; label: string }[] = [
    { key: 'search', label: 'The search over the whole CRM' },
    { key: 'note-create', label: 'A new note on a contact' },
    { key: 'function-user', label: 'An Edge Function : an administrator edits a person' },
    { key: 'auth-user', label: 'Who is signed in (getUser)' },
    { key: 'auth-sign-in', label: 'A sign-in with a password' },
    { key: 'file-download', label: `An attachment of 50 KB, downloaded` },
    { key: 'file-upload', label: `An attachment of 20 KB, uploaded` },
];
const EVERY = [...SCREENS, ...SINGLE];
const factor = (key: Key) => am(key).rps / sb(key).rps;
const wins = (list: typeof EVERY) => list.filter(({ key }) => factor(key) > 1);
const range = (list: typeof EVERY) => {
    const all = list.map(({ key }) => factor(key));
    return `${Math.min(...all).toFixed(1)}× to ${Math.max(...all).toFixed(1)}×`;
};
const top = (list: typeof EVERY) => Math.max(...list.map(({ key }) => factor(key))).toFixed(1);
const lower = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);
const listed = (items: string[]) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`);
const MORE_EVERYWHERE = wins(EVERY).length === EVERY.length;
const SCREENS_ALL = wins(SCREENS).length === SCREENS.length;
const LOSSES = EVERY.filter(({ key }) => factor(key) <= 1);
const FAILED = { us: EVERY.reduce((sum, { key }) => sum + am(key).failed, 0), them: EVERY.reduce((sum, { key }) => sum + sb(key).failed, 0) };
const LESS_MEMORY = SB.rest.usedMb - AM.rest.usedMb;
if (LESS_MEMORY <= 0) fail('API Maker used no less memory at rest : the page says it did');
const ENGINE_MB = AM.rest.processes.reduce((sum: number, process: { rssMb: number }) => sum + process.rssMb, 0);
const SPEED_WORDS = SCREENS_ALL ? `its screens ${range(SCREENS)} as often` : `${wins(SCREENS).length} of its ${SCREENS.length} screens more often, up to ${top(SCREENS)}×`;

const screenDuel = (key: Key, icon: string, label: string) => (factor(key) > 1
    ? [duel(icon, label, `screens a second, ${am(key).requestCount} request${am(key).requestCount > 1 ? 's' : ''} each`, 'more', am(key).screens ?? 0, sb(key).screens ?? 0, one, 'more')]
    : []);

const callDuel = (key: Key, icon: string, label: string, what: string) => (factor(key) > 1 ? [duel(icon, label, what, 'more', am(key).rps, sb(key).rps, n, 'more')] : []);

const HEADLINE: TopicSection = {
    kind: 'duels',
    id: 'results',
    nav: { label: 'Results', icon: 'fa-flag-checkered' },
    title: 'The same CRM,',
    accent: 'the same machine',
    intro: `One virtual machine of ${MACHINE_WORDS}, Supabase then API Maker, each alone on it, with the same contacts, companies and deals. `
        + 'A screen is counted when every request the browser sends for it is answered.',
    vs: 'Supabase',
    duels: [
        ...screenDuel('screen-companies', 'fa-building', 'The companies screen'),
        ...screenDuel('screen-contact', 'fa-address-card', 'A contact, opened'),
        ...screenDuel('screen-deals', 'fa-table-columns', 'The board of deals'),
        ...screenDuel('screen-deal', 'fa-handshake', 'One deal, opened'),
        ...callDuel('file-download', 'fa-paperclip', 'An attachment, downloaded', '50 KB, downloads a second'),
        ...callDuel('function-user', 'fa-bolt', 'An Edge Function', 'an administrator edits a person, a second'),
        duel('fa-memory', 'Memory used at rest', 'the whole machine, Ubuntu included', 'less', AM.rest.usedMb, SB.rest.usedMb, mb, 'less'),
        ...(AM.startedSeconds < SB.startedSeconds ? [duel('fa-power-off', 'A restart', 'until sign-in, data and files answer', 'less', AM.startedSeconds, SB.startedSeconds, secs, 'quicker')] : []),
    ],
    note: (FAILED.us + FAILED.them === 0 ? 'Every request of every round was answered well, on both sides. ' : `Requests which were not answered well, in all rounds : ${n(FAILED.us)} on API Maker, ${n(FAILED.them)} on Supabase${FAILED.them === sb('function-user').failed ? ' (its Edge Functions answered 503)' : ''}. `)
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
        { label: "Atomic CRM's own browser tests : a desktop and a phone, sign-up to deals", values: [`${T.browser.supabase.passed} passed`, `${BROWSER} passed`] },
        ...T.conformance.apiMaker.areas.map((area, index) => ({
            label: `${area.name}, call by call`,
            values: [`${T.conformance.supabase.areas[index].passed} passed (recorded)`, `${area.passed} passed`],
        })),
        { label: "The same browser tests, with API Maker's client in the place of supabase-js", values: ['Not run', `${T.browser.apiMakerClient.passed} passed`] },
    ],
    note: `None failed. Atomic CRM's ${n(UNIT)} unit tests, which need no backend, pass too with API Maker's client in the place of supabase-js. `
        + `${SKIPPED} browser tests are skipped by Atomic CRM itself, on Supabase too. The recorded answers are ${T.goldens} files. `
        + 'One answer differs on purpose : API Maker says sign-in by phone is on, since it shows the text messages of a project on your computer.',
};

const SOURCE = RUN.change.items.find(item => item.file.startsWith('src/')) ?? fail('no change of a source file in the patch');
// The change as the page names it : the two imports of supabase-js, now of API Maker's client
const IMPORTS = `${RUN.change.lines} import lines`;
if (SOURCE.after.length !== RUN.change.lines || !SOURCE.after.every(line => line.startsWith('import '))) fail('the change of the source is more than imports : the page says import lines');
const CODE: TopicSection = {
    kind: 'code',
    id: 'change',
    nav: { label: 'The change', icon: 'fa-code-compare' },
    title: 'How many lines',
    accent: 'change',
    intro: `${IMPORTS}, in ${RUN.change.files} file : they name API Maker's client in the place of supabase-js, and so does the dependency in package.json. `
        + 'Atomic CRM can also keep supabase-js. Then no line changes : API Maker answers at the same address, with the same key.',
    snippets: [
        {
            title: `Swap the library : ${IMPORTS}`,
            file: SOURCE.file.split('/').pop() ?? 'supabase.ts',
            lang: 'ts',
            code: ['// Before', ...SOURCE.before, '', '// After', ...SOURCE.after].join('\n'),
            note: 'The client of API Maker is supabase-js with API Maker behind it : same functions, same types. Nothing else of the app changes.',
        },
        {
            title: 'Or keep supabase-js : 0 lines',
            file: 'terminal',
            lang: 'bash',
            code: [
                'git clone https://github.com/marmelab/atomic-crm.git',
                'cd atomic-crm && npm install',
                '',
                "# API Maker's program, not written into package.json",
                'npm install --no-save @sava-info-systems/api-maker-client',
                'npx api-maker supabase import --start',
                '',
                'npm run dev',
            ].join('\n'),
            note: `The import took ${secs(RUN.move.seconds)} on a Mac : ${RUN.move.working} of ${RUN.move.of} parts of the project work as on Supabase. Use API Maker 4.8.1 or newer.`,
        },
    ],
};

const SCREEN_RACE: TopicSection = {
    kind: 'race',
    id: 'speed',
    nav: { label: 'Speed', icon: 'fa-gauge-high' },
    title: 'Screen by screen,',
    accent: 'side by side',
    intro: `The requests were recorded from the app itself, in a browser. Opening the companies sends ${am('screen-companies').requestCount} of them : one for the list, then one for the contacts of each card. `
        + `Each screen ran ${BENCH.settings.rounds} rounds of ${BENCH.settings.duration} seconds, and the middle one is shown.`,
    vs: 'Supabase',
    metrics: [
        { label: 'Screens a second', unit: '/s', better: 'more', digits: 1 },
        { label: '99 % of requests within', unit: 'ms', better: 'less', digits: 0 },
    ],
    groups: [{
        title: 'The screens of the CRM',
        rows: SCREENS.map(({ key, label }): TopicRaceRow => ({ label: `${label} (${am(key).requestCount} requests)`, us: [am(key).screens ?? 0, am(key).p99], them: [sb(key).screens ?? 0, sb(key).p99] })),
    }],
    note: `Every screen reads through row level security. ${SCREENS_ALL ? `API Maker showed each of them more often : ${range(SCREENS)}.` : `API Maker showed ${wins(SCREENS).length} of the ${SCREENS.length} more often.`} `
        + 'Where a screen reads a view which counts and joins (contacts, dashboard), most of the time is the work of PostgreSQL, the same on both sides.',
};

const CALL_RACE: TopicSection = {
    kind: 'race',
    id: 'calls',
    nav: { label: 'Single calls', icon: 'fa-bolt' },
    title: 'The calls',
    accent: 'behind a click',
    vs: 'Supabase',
    metrics: [
        { label: 'Answers a second', unit: '/s', better: 'more', digits: 0 },
        { label: '99 % answered within', unit: 'ms', better: 'less', digits: 0 },
    ],
    groups: [{ title: 'One request each', rows: SINGLE.map(({ key, label }): TopicRaceRow => ({ label, us: [am(key).rps, am(key).p99], them: [sb(key).rps, sb(key).p99] })) }],
    note: (LOSSES.length ? `Supabase answered more on ${listed(LOSSES.map(({ label }) => lower(label)))}. ` : '')
        + 'A sign-in checks a password hashed with bcrypt at the same cost on both : most of its time is that work.',
};

const MEMORY: TopicSection = {
    kind: 'blocks',
    id: 'memory',
    nav: { label: 'Memory', icon: 'fa-memory' },
    title: 'Memory,',
    accent: 'part by part',
    intro: 'What each part held at rest, a minute after its start, before anyone used the CRM. Each square is 10 MB.',
    unit: 10,
    sides: [blockSide('API Maker', AM, ENGINE_MB, 'Auth, REST, Storage, Functions'), blockSide('Supabase', SB)],
    note: `The whole machine, Ubuntu and Docker included : ${mb(AM.rest.usedMb)} with API Maker, ${mb(SB.rest.usedMb)} with Supabase, of ${mb(BENCH.machine.memoryMb)}.`,
};

const P = RUN.project;
const USES: TopicSection = {
    kind: 'cards',
    id: 'what-it-uses',
    nav: { label: 'What it uses', icon: 'fa-cubes' },
    title: 'What Atomic CRM',
    accent: 'asks of its backend',
    intro: 'Atomic CRM has no server of its own. Its React app talks to Supabase for everything, so each of these has to work :',
    cards: [
        { icon: 'fa-table', title: 'All its data, over REST', text: `${P.tables} tables and ${P.views} views, read and written by react-admin : lists, filters, sorting, pages, counts, a search.` },
        { icon: 'fa-user-shield', title: 'Who may see what', text: `Row level security on all ${P.tablesWithRls} tables : ${P.policies} policies, checked by PostgreSQL at each request.` },
        { icon: 'fa-user-plus', title: 'Accounts', text: 'The first person who signs up is the administrator. The others are invited by email, or added with a password.' },
        { icon: 'fa-bolt', title: 'Edge Functions', text: `${P.edgeFunctions.length} of them, in Deno : invite a person, merge two contacts, take in an email, change a password, clean up files, talk to an AI assistant.` },
        { icon: 'fa-robot', title: 'AI assistants', text: 'An MCP server for ChatGPT, Claude and others. They sign in as a person, with OAuth 2.1, and see only what that person may see.' },
        { icon: 'fa-paperclip', title: 'Files', text: 'Attachments of notes, pictures of people, logos of companies.' },
        { icon: 'fa-database', title: 'PostgreSQL', text: `${P.migrations} migrations, ${P.functions} SQL functions, ${P.triggers} triggers. Two of them make the CRM's person when an account is made.` },
        { icon: 'fa-envelope-open-text', title: 'Email', text: 'Templates for the invitation and the new password. A developer reads the messages in the admin panel, none leaves the computer.' },
    ],
};

// Pictures of the app itself, taken by atomic_crm/scripts/screens.mjs : the CRM of a made-up studio, on API Maker
const shot = (name: string, title: string, text: string, alt: string) => ({ src: `assets/images/atomic-crm/${name}`, title, text, alt });
const SCREENSHOTS: TopicSection = {
    kind: 'shots',
    id: 'screens',
    nav: { label: 'Real screens', icon: 'fa-display' },
    title: 'Atomic CRM,',
    accent: 'running on API Maker',
    intro: 'Real pictures of the app, with the made-up customers of a small design studio. The accounts were made by its sign-up and its invitations, the customers came in from a CSV file.',
    shots: [
        shot('dashboard', 'The dashboard', 'Hot contacts, the revenue of the coming deals, and the tasks of today.', 'The dashboard of Atomic CRM running on API Maker : hot contacts, a chart of deals and the tasks of the day'),
        shot('deals', 'The board of deals', 'From opportunity to won : a deal moves with the mouse.', 'The board of deals of the open source CRM Atomic CRM on API Maker, with columns from Opportunity to Won'),
        shot('contact', 'A contact', 'Every note, every task, and who wrote it.', 'A contact in Atomic CRM on API Maker, with its notes, its tags and its next task'),
        shot('consent', 'An AI assistant asks to come in', 'The person signs in, sees who asks, and says yes or no.', 'The page of Atomic CRM where a person lets an AI assistant in, with OAuth 2.1 answered by API Maker'),
    ],
};

// ── Why API Maker, besides speed : what was measured above, and what scripts/benefits.mjs did live on this very project ──

const TRIED = RUN.benefits;
const GAINS: TopicSection = {
    kind: 'table',
    id: 'why-api-maker',
    nav: { label: 'Why API Maker', icon: 'fa-circle-plus' },
    title: 'What you gain',
    accent: 'besides speed',
    intro: `The first three lines were measured on the machine above. What API Maker adds in the next four was tried on this very project : ${TRIED.passed} checks, all passed.`,
    rowTitle: 'What',
    columns: ['Atomic CRM on Supabase, self-hosted', 'Atomic CRM on API Maker'],
    rows: [
        { label: 'What runs on your server', values: [`${SB.rest.containers.length} containers, for the services this CRM uses`, 'One program, with PostgreSQL and Redis'] },
        { label: 'Memory at rest, the whole machine', values: [mb(SB.rest.usedMb), mb(AM.rest.usedMb)] },
        { label: 'A restart, until everything answers', values: [secs(SB.startedSeconds), secs(AM.startedSeconds)] },
        { label: 'Databases', values: ['PostgreSQL', "PostgreSQL for the CRM. Beside it, tables of MySQL and MariaDB and collections of MongoDB, over API Maker's own REST APIs"], logos: [['postgresql'], ['postgresql', 'mysql', 'mariadb', 'mongodb']] },
        { label: 'A second API for your tables', values: ['REST (PostgREST), and GraphQL where its extension is on', "The same, and API Maker's own REST API, with the same policies of PostgreSQL"] },
        { label: 'Cached answers', values: ['Not built in : every read goes to PostgreSQL', "One setting for a table : its answers on API Maker's own API come from Redis. A write drops them, the CRM's own writes too"] },
        { label: 'Your own server code', values: ['Edge Functions in Deno, SQL functions', 'The same, and APIs and hooks in TypeScript, as files in the project. One API can read PostgreSQL and MySQL together'] },
        { label: 'License', values: ['Open source, no price per person', 'Open source under the Apache License 2.0, no price per person'] },
    ],
    note: 'Both are open source and cost nothing to host yourself. If you change your mind, npx api-maker supabase restore puts the project back as it was before the move.',
};

const STEPS: TopicSection = {
    kind: 'steps',
    id: 'how',
    nav: { label: 'How it was done', icon: 'fa-list-check' },
    title: 'How it was',
    accent: 'set up and checked',
    steps: [
        { title: 'Atomic CRM as it is', text: `Its last commit, ${COMMIT} of ${day(RUN.app.date)}, cloned from GitHub. The calls and the browser tests ran first with supabase-js, no line changed. Then its ${IMPORTS} were changed to API Maker's client, and its browser and unit tests ran with it.` },
        { title: 'Supabase answers first', text: `Its Supabase project ran on Supabase's own local stack. The calls the app makes were sent to it, and its answers recorded in ${T.goldens} files.` },
        { title: 'One command', text: `npx api-maker supabase import moved the project : settings, ${RUN.move.migrations} migrations, policies, functions, files. ${secs(RUN.move.seconds)} on a Mac.` },
        { title: 'The same tests, on API Maker', text: `${CALLS} checks of the calls it makes, then its own ${BROWSER} browser tests, on a desktop and a phone.` },
        { title: 'What the tests found', text: 'Atomic CRM uses corners of Supabase few apps reach, like the OAuth server its AI assistants sign in with. What was missing in API Maker was added, with tests of its own.' },
        { title: 'A CRM with years of work', text: `${n(AM.seeded.contacts)} contacts, ${n(AM.seeded.companies)} companies, ${n(AM.seeded.deals)} deals, ${n(AM.seeded.contact_notes + AM.seeded.deal_notes)} notes, ${n(AM.seeded.tasks)} tasks, the same on both sides.` },
        { title: 'The same small machine', text: `Supabase, then API Maker, each alone on ${MACHINE_WORDS}, opening the same screens.` },
    ],
};

const MACHINE: TopicSection = {
    kind: 'specs',
    id: 'machine',
    nav: { label: 'The machine', icon: 'fa-microchip' },
    title: 'The machine',
    accent: 'and the method',
    intro: `Measured on ${DATE}. Each side was alone on the machine, started fresh, with the same rows.`,
    specs: [
        { icon: 'fa-microchip', label: 'Machine', value: `${MACHINE_WORDS} (${mb(BENCH.machine.memoryMb)} for Linux), ${BENCH.machine.os}, Linux ${BENCH.machine.kernel}, no swap` },
        { icon: 'fa-server', label: 'Where', value: `${BENCH.machine.hypervisor}, on an ${BENCH.machine.host}` },
        { icon: 'fa-database', label: 'PostgreSQL, both', value: 'supabase/postgres 17.6.1.136, its own settings' },
        { icon: 'fa-bolt', label: 'API Maker', value: `${AM.version.replace(/^api_maker_be /, 'API Maker ')} with the fixes of this work, its release build for Linux, every setting as installed` },
        { icon: 'fa-layer-group', label: 'Supabase', value: `Self-hosted ${SB.version.split(' : ')[0].replace('self-hosted/', '')}, as its docs install it : ${SB.version.split(' : ')[1]}. What Atomic CRM does not use was left out (Studio, Realtime, the pooler, the logs), so it took nothing of the machine` },
        { icon: 'fa-sliders', label: 'Supabase, tuned', value: `PostgREST was tried with ${BENCH.pool.tried.map(one => one.size).join(', ')} connections to PostgreSQL. The fastest was kept : ${BENCH.pool.best}` },
        { icon: 'fa-gauge-high', label: 'Load', value: `${BENCH.settings.tool} from the Mac, ${BENCH.settings.rounds} rounds of ${BENCH.settings.duration} s after ${BENCH.settings.warmup} s of warm-up ; 50 connections for the screens, 10 to 50 for the calls` },
        { icon: 'fa-users', label: 'Data', value: `${AM.seeded.sales} people, ${n(AM.seeded.contacts)} contacts, ${n(AM.seeded.companies)} companies, ${n(AM.seeded.deals)} deals, ${n(AM.seeded.tasks)} tasks` },
    ],
};

const FAQS = [
    { q: 'Can I self-host Atomic CRM without Supabase?', a: 'Yes. Clone Atomic CRM, run npx api-maker supabase import --start in its folder, and start its app. API Maker is one program which answers what Supabase answers : accounts, data, files and Edge Functions. It needs PostgreSQL and Redis, and starts both in Docker for you.' },
    { q: 'How many lines of Atomic CRM change?', a: `${IMPORTS} in ${RUN.change.files} file, plus the dependency in package.json : API Maker's client takes the place of supabase-js. If Atomic CRM keeps supabase-js, no line changes. The address and the key are the same as with Supabase on your computer.` },
    { q: 'Is Atomic CRM free?', a: 'Yes. Atomic CRM is open source under the MIT license, made by Marmelab. API Maker is open source too, under the Apache License 2.0. You pay only for the server you run them on.' },
    { q: 'Do its AI assistants work without Supabase?', a: 'Yes. Atomic CRM has an MCP server, so ChatGPT or Claude can read and update the CRM. The assistant registers itself, the person signs in and agrees, and API Maker gives it a token of that person. All of it was tested.' },
    { q: 'How fast is it?', a: `On a machine of ${MACHINE_WORDS}, API Maker showed ${SPEED_WORDS} as Supabase, and the machine used ${mb(AM.rest.usedMb)} at rest instead of ${mb(SB.rest.usedMb)}.` },
    { q: 'Why API Maker and not Supabase for Atomic CRM?', a: `Both are open source, and Atomic CRM works on both. API Maker is one program instead of ${SB.rest.containers.length} containers, uses ${mb(LESS_MEMORY)} less memory at rest and answers ${secs(AM.startedSeconds)} after a restart instead of ${secs(SB.startedSeconds)}. It also gives REST APIs to MySQL, MariaDB and MongoDB, keeps answers in a cache, and runs APIs of your own in TypeScript.` },
    { q: 'Can I go back to Supabase?', a: 'Yes. The import keeps a restore point : npx api-maker supabase restore puts the project back as it was. The supabase folder of Atomic CRM is never changed.' },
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
    keywords: ['Atomic CRM', 'open source CRM', 'API Maker', 'Supabase', ...keywords],
    measurementTechnique: id === 'speed' ? `autocannon, ${BENCH.settings.rounds} rounds of ${BENCH.settings.duration} s, QEMU virtual machine (HVF)` : 'Playwright, Vitest, and the recorded answers of Supabase',
    variableMeasured: measured,
    license: BENCH_LICENSE.url,
    distribution: [
        { '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: `https://apimaker.dev/json/${file}.json` },
        { '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: `https://apimaker.dev/json/${file}.csv` },
    ],
});

const META = `Atomic CRM, the open source React CRM, runs on API Maker in place of Supabase with ${IMPORTS} changed. ${ALL_PASSED.toLocaleString('en-US')} tests pass, ${mb(LESS_MEMORY)} less memory.`;
if (META.length > 160) fail(`the meta description has ${META.length} characters`);

export const ATOMIC_CRM_PAGE: TopicPage = {
    path: PATH,
    name: 'Atomic CRM',
    parent: { name: 'Supabase Compatible Projects', path: '/supabase-compatible-projects' },
    metaTitle: `Self-Host Atomic CRM on API Maker : ${RUN.change.lines} Import Lines Changed`,
    metaDescription: META,
    chip: { icon: 'fa-plug', label: 'Supabase compatible' },
    edition: 'open',
    title: 'Atomic CRM, a Supabase compatible project with API Maker',
    answer: `Atomic CRM is an open source CRM made by Marmelab : contacts, companies, deals, notes and tasks, in a React app. It has no server of its own : Supabase does that work. `
        + `API Maker does it too, with ${IMPORTS} of Atomic CRM changed. Its own ${BROWSER} browser tests pass, and so do ${CALLS} checks of the calls it makes. `
        + `On the same small machine API Maker showed ${SPEED_WORDS}, with ${mb(LESS_MEMORY)} less memory used at rest.`,
    checked: day(RUN.checked),
    topVideos: {
        title: 'See it',
        accent: 'running',
        sub: 'Atomic CRM with API Maker in the place of Supabase, on its real screens, in under two minutes.',
        items: [{ video: V_ATOMIC_CRM_ON_API_MAKER, chapters: ATOMIC_CRM_VIDEO.chapters }],
    },
    facts: [
        { icon: 'fa-code-compare', label: 'Atomic CRM code changed', value: `${IMPORTS}, ${RUN.change.files} file` },
        { icon: 'fa-right-left', label: 'If it keeps supabase-js', value: '0 lines' },
        { icon: 'fa-vial', label: 'Tests passed', value: `${n(ALL_PASSED)}, none failed` },
        { icon: 'fa-stopwatch', label: 'The import', value: `One command, ${secs(RUN.move.seconds)}` },
        { icon: 'fa-gauge-high', label: 'Screens a second', value: SCREENS_ALL ? `${range(SCREENS)} Supabase's` : `More on ${wins(SCREENS).length} of ${SCREENS.length}, up to ${top(SCREENS)}×` },
        { icon: 'fa-memory', label: 'Memory at rest', value: `${mb(AM.rest.usedMb)} vs ${mb(SB.rest.usedMb)}` },
    ],
    actions: [
        { label: 'Move your Supabase app', icon: 'fa-right-left', path: '/supabase-alternative/migrate' },
        { label: 'Atomic CRM on GitHub', icon: 'fa-brands fa-github', url: RUN.app.repository },
    ],
    sections: [HEADLINE, SCREENSHOTS, CODE, TESTS, SCREEN_RACE, CALL_RACE, MEMORY, GAINS, USES, STEPS, MACHINE],
    faqs: FAQS,
    sources: [
        { label: `Atomic CRM's repository (commit ${COMMIT})`, url: `${RUN.app.repository}/tree/${RUN.app.commit}` },
        { label: 'Supabase : features', url: 'https://supabase.com/docs/guides/getting-started/features' },
        { label: 'Supabase : self-hosting with Docker', url: 'https://supabase.com/docs/guides/self-hosting/docker' },
        { label: `Supabase ${SB.version.split(' : ')[0]}`, url: `https://github.com/supabase/supabase/tree/${SB.version.split(' : ')[0]}/docker` },
        { label: 'autocannon', url: 'https://github.com/mcollina/autocannon' },
    ],
    related: [
        { label: 'Zola', path: '/supabase-compatible-projects/zola', text: 'An open source AI chat, on API Maker with 9 import lines changed.', icon: 'fa-comments' },
        { label: 'Grida', path: '/supabase-compatible-projects/grida', text: 'An open source design canvas, on API Maker with 24 import lines changed.', icon: 'fa-pen-nib' },
        { label: 'Midday', path: '/supabase-compatible-projects/midday', text: 'A finance app for freelancers, on API Maker with 1 line changed.', icon: 'fa-file-invoice-dollar' },
        { label: 'The move, step by step', path: '/supabase-alternative/migrate', text: 'One command moves a Supabase project, and one brings it back.', icon: 'fa-route' },
        { label: 'Edge Functions', path: '/supabase-alternative/edge-functions', text: 'The functions of a Supabase project, run as they are.', icon: 'fa-bolt' },
        { label: 'API Maker vs Supabase', path: '/compare/supabase', text: 'The two on identical servers of the cloud, every API measured.', icon: 'fa-scale-balanced' },
    ],
    markdown: true,
    jsonLd: [
        dataset('speed', `Atomic CRM on API Maker and on Supabase : benchmark, ${DATE}`,
            `The screens and calls of Atomic CRM (an open source CRM built on Supabase), measured on API Maker and on self-hosted Supabase, each alone on one virtual machine of ${MACHINE_WORDS} : screens a second, requests a second, latency, memory at rest, start time.`,
            'atomic_crm_benchmark', ['Screens per second', 'Requests per second', 'p99 latency', 'Memory at rest', 'Start time'], ['self-hosted CRM', 'benchmark', 'react-admin']),
        dataset('tests', `Atomic CRM on API Maker and on Supabase : tests passed, ${DATE}`,
            `The browser tests of Atomic CRM and ${CALLS} checks of the calls it makes, on API Maker and on Supabase : passed, failed and skipped, for each part.`,
            'atomic_crm_tests', ['Tests passed', 'Tests failed', 'Tests skipped'], ['compatibility', 'supabase-js', 'end-to-end tests']),
        {
            '@type': 'TechArticle',
            headline: `Atomic CRM on API Maker : an open source CRM without Supabase, ${IMPORTS} changed`,
            about: [{ '@type': 'SoftwareApplication', name: 'Atomic CRM', url: RUN.app.repository, applicationCategory: 'BusinessApplication', license: 'https://opensource.org/license/mit' }],
            url: URL_OF_PAGE,
            datePublished: AM.at.slice(0, 10),
            author: { '@id': 'https://apimaker.dev/#organization' },
            publisher: { '@id': 'https://apimaker.dev/#organization' },
        },
    ],
    dataLicense: BENCH_LICENSE,
};

// What the list page of the family says of it
export const ATOMIC_CRM_CARD = {
    lines: IMPORTS,
    tests: ALL_PASSED,
    text: `Contacts, companies, deals and tasks, with AI assistants. ${IMPORTS} changed, ${n(ALL_PASSED)} tests passed. On ${BENCH.machine.given.cpus} vCPUs it showed ${SPEED_WORDS} as on Supabase.`,
    leads: [`${IMPORTS} changed`, `${n(ALL_PASSED)} tests passed`, `${mb(LESS_MEMORY)} less memory`],
};
