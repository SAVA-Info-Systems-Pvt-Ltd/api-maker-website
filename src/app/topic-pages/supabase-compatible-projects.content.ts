import { MIDDAY as RUN } from '../shared/midday-data';
import { ATOMIC_CRM_CARD, ATOMIC_CRM_PAGE } from './atomic-crm.content';
import { GRIDA_CARD, GRIDA_PAGE } from './grida.content';
import { ZOLA_CARD, ZOLA_PAGE } from './zola.content';
import { BENCH_LICENSE, blockSide, day, duel, mb, ms, n, secs } from './compatible-parts';
import { yourAppWalk } from './supabase-alternative.walk';
import type { TopicPage, TopicRaceRow, TopicSection } from './topic-page.types';
import MIDDAY_VIDEO from '../videos/data/details/midday-on-api-maker';
import { V_ATOMIC_CRM_ON_API_MAKER } from '../videos/data/videos/atomic-crm-on-api-maker';
import { V_GRIDA_ON_API_MAKER } from '../videos/data/videos/grida-on-api-maker';
import { V_MIDDAY_ON_API_MAKER } from '../videos/data/videos/midday-on-api-maker';
import { V_ZOLA_ON_API_MAKER } from '../videos/data/videos/zola-on-api-maker';

/*
 * /supabase-compatible-projects : open source apps built on Supabase, running on API Maker with their own code, checked with their own
 * tests and with the answers Supabase gave to the calls they make, measured on the same small machine. This file holds the
 * list page and Midday (github.com/midday-ai/midday) ; Atomic CRM is in atomic-crm.content.ts, Grida in grida.content.ts, Zola in zola.content.ts.
 *
 * Every number comes from src/app/shared/midday-data.ts, which the work of the move writes
 * (api_maker_internal_work/OS_project_migration/supabase_to_api_maker/midday/scripts/website-data.mjs) : never type one here.
 * Owner's rules : the page speaks of API Maker, the open source one, and of nothing else of it ; every word true.
 */

const BENCH = RUN.benchmark;
if (!BENCH) throw new Error('supabase-compatible-projects.content.ts : midday-data.ts has no benchmark : run scripts/website-data.mjs after the run');
const AM = BENCH.apiMaker;
const SB = BENCH.supabase;
const T = RUN.tests;
const MIDDAY_PAGE = 'https://apimaker.dev/supabase-compatible-projects/midday';

const DATE = day(AM.at);
const COMMIT = RUN.midday.commit.slice(0, 8);
const COMMIT_DATE = day(RUN.midday.date);

// The tests, as a reader counts them
const MIDDAY_RUN = T.midday.apiMaker.passed;                         // Midday's own tests which ran
const MIDDAY_SKIPPED = T.midday.apiMaker.skipped;                    // skipped by Midday itself, on Supabase too
const E2E = T.e2e.apiMaker.rest.passed;
const FILES = T.e2e.apiMaker.files.passed;
const CALLS = T.conformance.apiMaker.passed;
const ALL_PASSED = MIDDAY_RUN + E2E + FILES + CALLS;
const NONE_FAILED = T.midday.apiMaker.failed + T.e2e.apiMaker.rest.failed + T.e2e.apiMaker.files.failed + T.conformance.apiMaker.failed === 0;
if (!NONE_FAILED) throw new Error('supabase-compatible-projects.content.ts : a test failed on API Maker : the page says none did');
const LINES = RUN.change.linesAdded;
// The move, timed by scripts/move.mjs : null until it ran
const MOVE = RUN.move as { seconds: number; working: number; of: number; steps: readonly string[] } | null;

// ── The benchmark ──

// The rows every scenario ran on, counted in the database after the seed (bench/run.mjs) : the same seed on both sides
const SEEDED = (AM as unknown as { seeded: { people: number; teams: number; transactions: number; inbox: number; customers: number; activities: number; contractKb: number } }).seeded;
if (!SEEDED) throw new Error('supabase-compatible-projects.content.ts : the run of API Maker has no count of its rows');

type Key = keyof typeof AM.scenarios;
const am = (key: Key) => AM.scenarios[key];
const sb = (key: Key) => SB.scenarios[key];

// Every scenario, in the order the page shows them, with the words of a reader
const SCENARIOS: { key: Key; label: string }[] = [
    { key: 'rest-profile', label: 'A person and the team (row level security, one embedded relation)' },
    { key: 'rest-transactions', label: `The 50 newest of ${n(SEEDED.transactions)} transactions (row level security)` },
    { key: 'rest-bank-sync', label: 'Bank accounts with their connection (the bank sync)' },
    { key: 'rest-upsert', label: 'A new transaction, skipped when it is there (upsert)' },
    { key: 'auth-user', label: 'Who is signed in (getUser)' },
    { key: 'auth-sign-in', label: 'A sign-in with a password' },
    { key: 'storage-sign', label: 'A signed link to a file of the Vault' },
    { key: 'storage-download', label: `The file of ${n(SEEDED.contractKb)} KB, through its signed link` },
    { key: 'storage-upload', label: `An upload of ${n(BENCH.settings.uploadKb)} KB to the Vault` },
];
const KEYS = SCENARIOS.map(scenario => scenario.key);
const FACTORS = KEYS.map(key => am(key).rps / sb(key).rps);
const HIGH = Math.max(...FACTORS);
const LOW = Math.min(...FACTORS);
// In the rounds kept : answers which were no success, and requests which ended at the connection (autocannon's errors)
const NOT_2XX = KEYS.reduce((sum, key) => sum + am(key).non2xx + sb(key).non2xx, 0);
const BROKEN = { us: KEYS.reduce((sum, key) => sum + am(key).errors, 0), them: KEYS.reduce((sum, key) => sum + sb(key).errors, 0) };
const ANSWERS_WORDS = (NOT_2XX === 0 ? 'Every answer was a success on both sides' : `${n(NOT_2XX)} answers were no success`)
    + (BROKEN.us + BROKEN.them === 0
        ? '.'
        : ` ; ${n(BROKEN.them)} requests to Supabase and ${n(BROKEN.us)} to API Maker ended at the connection, in the rounds kept.`);

const containersOf = (side: typeof AM | typeof SB) => side.rest.containers.length;
const restMemory = (side: typeof AM | typeof SB) => side.rest.usedMb;
const MORE_EVERYWHERE = KEYS.every(key => am(key).rps > sb(key).rps);
// The calls each side answered more of : in the words of a reader
const WINS = SCENARIOS.filter(({ key }) => am(key).rps > sb(key).rps);
const LOSSES = SCENARIOS.filter(({ key }) => am(key).rps <= sb(key).rps);
const BEST = SCENARIOS.reduce((best, one) => (am(one.key).rps / sb(one.key).rps > am(best.key).rps / sb(best.key).rps ? one : best));
const lower = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);
// What API Maker answered of `calls` : '1.2× to 3.3× as many … a second' when it answered more of every call, else of how
// many of them it answered more, and up to how many
const speedOf = (calls: string) => (MORE_EVERYWHERE
    ? `${LOW.toFixed(1)}× to ${HIGH.toFixed(1)}× as many ${calls} a second`
    : `more ${calls} a second on ${WINS.length} of ${KEYS.length}, up to ${HIGH.toFixed(1)}× as many`);
const LESS_MEMORY = restMemory(SB) - restMemory(AM);
if (LESS_MEMORY <= 0) throw new Error('supabase-compatible-projects.content.ts : API Maker used no less memory at rest : the page says it did');

// The headline : one call of each part Midday uses, where API Maker answered more (all of them are in the race below)
const HEADLINE_CALLS: { key: Key; icon: string; label: string }[] = [
    { key: 'rest-profile', icon: 'fa-user-shield', label: 'A person and the team' },
    { key: 'rest-transactions', icon: 'fa-list', label: 'The newest transactions' },
    { key: 'auth-user', icon: 'fa-id-card', label: 'Who is signed in' },
    { key: 'storage-sign', icon: 'fa-link', label: 'A signed link to a file' },
    { key: 'storage-upload', icon: 'fa-cloud-arrow-up', label: 'Uploads to the Vault' },
];

const HEADLINE: TopicSection = {
    kind: 'duels',
    id: 'results',
    nav: { label: 'Results', icon: 'fa-flag-checkered' },
    title: 'Midday on',
    accent: 'the same machine',
    intro: `One virtual machine of ${BENCH.machine.given.cpus} vCPUs and ${BENCH.machine.given.memoryMb / 1024} GB, Supabase then API Maker, `
        + 'each alone on it, with the same rows and the same calls of Midday.',
    vs: 'Supabase',
    duels: [
        duel('fa-memory', 'Memory used at rest', 'the whole machine, Ubuntu included', 'less', restMemory(AM), restMemory(SB), mb, 'less'),
        ...HEADLINE_CALLS.filter(call => am(call.key).rps > sb(call.key).rps).slice(0, 4)
            .map(call => duel(call.icon, call.label, 'answers a second', 'more', am(call.key).rps, sb(call.key).rps, n, 'more')),
        ...(AM.startedSeconds < SB.startedSeconds
            ? [duel('fa-power-off', 'A restart', 'until Auth, REST and Storage answer', 'less', AM.startedSeconds, SB.startedSeconds, secs, 'quicker')]
            : []),
    ],
    note: `${ANSWERS_WORDS} API Maker ran as one program, with PostgreSQL and Redis in ${containersOf(AM)} containers ; `
        + `Supabase ran ${containersOf(SB)} containers.`,
};

const METRICS = [
    { label: 'Answers a second', unit: '/s', better: 'more' as const, digits: 0 },
    { label: '99 % answered within', unit: 'ms', better: 'less' as const, digits: 0 },
];
const row = ({ key, label }: { key: Key; label: string }): TopicRaceRow => ({ label, us: [am(key).rps, am(key).p99], them: [sb(key).rps, sb(key).p99] });

const SPEED: TopicSection = {
    kind: 'race',
    id: 'speed',
    nav: { label: 'Speed', icon: 'fa-gauge-high' },
    title: 'Each call,',
    accent: 'side by side',
    intro: `The calls Midday makes, on its own tables : ${BENCH.settings.rounds} rounds of ${BENCH.settings.duration} seconds each, `
        + `the middle one kept.${MORE_EVERYWHERE ? ' API Maker answered more on every one of them.' : ''}`,
    vs: 'Supabase',
    metrics: METRICS,
    groups: [
        { title: 'The Data API (as the dashboard and the jobs call it)', rows: SCENARIOS.slice(0, 4).map(row) },
        { title: 'Auth', rows: SCENARIOS.slice(4, 6).map(row) },
        { title: 'Storage (the Vault)', rows: SCENARIOS.slice(6).map(row) },
    ],
    note: (MORE_EVERYWHERE
        ? `From ${LOW.toFixed(1)}× to ${HIGH.toFixed(1)}× as many answers a second. `
        : `API Maker answered more on ${WINS.length} of the ${KEYS.length} calls, up to ${HIGH.toFixed(1)}× as many (${lower(BEST.label)}) ; `
            + `Supabase on ${LOSSES.map(one => lower(one.label)).join(' and ')}. `)
        + `Each sign-in checks a password hashed with bcrypt, `
        + 'at the same cost (10) on both : most of its time is that work.',
};

const MEMORY: TopicSection = {
    kind: 'blocks',
    id: 'memory',
    nav: { label: 'Memory', icon: 'fa-memory' },
    title: 'Memory,',
    accent: 'part by part',
    intro: 'What each part held at rest, a minute after its start, before the load. Each square is 10 MB.',
    unit: 10,
    sides: [blockSide('API Maker', AM, AM.rest.engineRssMb, 'Auth, REST, Storage, Realtime'), blockSide('Supabase', SB)],
    note: `The whole machine, Ubuntu and Docker included : ${mb(restMemory(AM))} with API Maker, ${mb(restMemory(SB))} with Supabase, `
        + `of ${mb(BENCH.machine.memoryMb)}.`,
};

type Live = {
    subscribers: number; rows: number; perSecond: number; expected: number; delivered: number; settleMs?: number | null;
    latencyMs: { p99: number | null }; limits?: { before: string; after: string };
};
const LIVE_AM = AM.realtime as Live;
const LIVE_SB = SB.realtime as Live;
// Supabase only : its Realtime once more, its limits of messages raised (bench/realtime-raised.mjs) : all delivered
const LIVE_RAISED = (SB as unknown as { realtimeRaised: Live | null }).realtimeRaised;
// The delays beside API Maker's : Supabase's when it delivers every change
const LIVE_SB_ALL = LIVE_RAISED ?? LIVE_SB;
const LIVE_DUELS = [
    ...(LIVE_AM.delivered > LIVE_SB.delivered
        ? [duel('fa-envelope-circle-check', 'Changes delivered', `of ${n(LIVE_AM.expected)}, each as installed`, 'more', LIVE_AM.delivered, LIVE_SB.delivered, n, 'more')]
        : []),
    ...((LIVE_AM.latencyMs.p99 ?? Infinity) < (LIVE_SB_ALL.latencyMs.p99 ?? 0)
        ? [duel('fa-stopwatch', '99 % delivered within', LIVE_RAISED ? "from the write to the page ; Supabase's limit raised" : 'from the write to the page', 'less', LIVE_AM.latencyMs.p99 ?? 0, LIVE_SB_ALL.latencyMs.p99 ?? 0, ms, 'quicker')]
        : []),
];
// How long API Maker took to catch up with the writes of the calls measured before (bench/realtime.mjs)
const CAUGHT_UP = LIVE_AM.settleMs ?? 0;
// Supabase's limit of messages a second, as its tenant had it before it was raised
const SB_LIMIT = Number(LIVE_RAISED?.limits?.before.split(' ')[0]);

const LIVE: TopicSection = {
    kind: 'duels',
    id: 'realtime',
    nav: { label: 'Realtime', icon: 'fa-tower-broadcast' },
    title: 'Live',
    accent: 'updates',
    intro: `${LIVE_AM.subscribers} pages of one team listen to new transactions, as Midday's list of transactions does ; `
        + `${LIVE_AM.rows} transactions are written, ${LIVE_AM.perSecond} a second : ${n(LIVE_AM.expected)} changes to deliver.`,
    vs: 'Supabase',
    duels: LIVE_DUELS,
    note: 'Every page had heard "Subscribed to PostgreSQL" before the first row was written. Self-hosted, Supabase\'s Realtime sends a '
        + `project at most ${Number.isFinite(SB_LIMIT) ? n(SB_LIMIT) : 'a set number of'} messages a second (TENANT_MAX_EVENTS_PER_SECOND) and drops the changes over it : `
        + `it delivered ${n(LIVE_SB.delivered)}.`
        + (LIVE_RAISED ? ` With that limit raised, it delivered ${n(LIVE_RAISED.delivered)}, 99 % within ${ms(LIVE_RAISED.latencyMs.p99 ?? 0)}.` : '')
        + (CAUGHT_UP >= 1000
            ? ` In this run, API Maker followed the tables of the imported project all the time, for their WebSocket events : after the calls measured before, `
                + `it took ${secs(CAUGHT_UP / 1000)} to catch up before this measure began.`
            : ''),
};
const TESTS: TopicSection = {
    kind: 'table',
    id: 'tests',
    nav: { label: 'Tests', icon: 'fa-vial' },
    title: 'Every test,',
    accent: 'on both',
    intro: 'Each suite ran on Supabase first, then on API Maker, with the same code.',
    rowTitle: 'Suite',
    columns: ['On Supabase', 'On API Maker'],
    rows: [
        {
            label: `Midday's own tests, in its ${T.midday.apiMaker.packages.length} packages, with its database tests`,
            values: [`${n(T.midday.supabase.passed)} passed`, `${n(T.midday.apiMaker.passed)} passed`],
        },
        { label: "Midday's end-to-end tests of its REST API, against its live API", values: [`${n(T.e2e.supabase.rest.passed)} passed`, `${n(T.e2e.apiMaker.rest.passed)} passed`] },
        { label: 'The calls Midday makes to Supabase, each answer compared with the one Supabase gave', values: [`${n(T.conformance.supabase.passed)} passed (recorded)`, `${n(T.conformance.apiMaker.passed)} passed`] },
        { label: "Files of a team through Midday's API : signed links, downloads", values: [`${n(T.e2e.supabase.files.passed)} passed`, `${n(T.e2e.apiMaker.files.passed)} passed`] },
    ],
    note: `None failed. ${MIDDAY_SKIPPED} test of Midday is skipped by Midday itself, on Supabase too. `
        + `The recorded answers are ${n(T.conformance.goldens)} files : Auth, the Data API, Storage and Realtime, as supabase-js ${RUN.midday.clients.supabaseJs} gets them.`,
};

const CHANGE = RUN.change.items[0];
const CODE: TopicSection = {
    kind: 'code',
    id: 'change',
    nav: { label: 'The change', icon: 'fa-code-compare' },
    title: 'The line',
    accent: 'that changed',
    intro: `Midday's dashboard sent its resumable uploads to an address of supabase.co. It now takes the URL of its settings, `
        + 'so it works on Supabase as before, and on API Maker.',
    snippets: [
        {
            title: CHANGE.file,
            file: 'upload.ts',
            lang: 'ts',
            code: ['// Before : hosted Supabase only', ...CHANGE.before, '', '// After : the URL of its settings', ...CHANGE.after].join('\n'),
        },
        {
            title: 'The import, in the folder of its Supabase project',
            file: 'terminal',
            lang: 'bash',
            code: [
                'npx api-maker supabase import --start',
                '',
                '# Midday keeps @supabase/supabase-js and @supabase/ssr. Its settings point at API Maker :',
                '# NEXT_PUBLIC_SUPABASE_URL, SUPABASE_URL and the two keys `npx api-maker supabase status` prints.',
            ].join('\n'),
            note: MOVE ? `On the Mac the import took ${secs(MOVE.seconds)} : ${MOVE.working} of ${MOVE.of} parts of the project work as on Supabase.` : undefined,
        },
    ],
};

const USES: TopicSection = {
    kind: 'cards',
    id: 'what-it-uses',
    nav: { label: 'What it uses', icon: 'fa-cubes' },
    title: 'What Midday',
    accent: 'uses of Supabase',
    intro: 'Midday reads most of its data with Drizzle, straight from PostgreSQL. What it asks of Supabase is the rest :',
    cards: [
        { icon: 'fa-envelope', title: 'Sign-in by code', text: 'signInWithOtp and verifyOtp : a six-digit code by email, no password. The session lives in cookies (@supabase/ssr).' },
        { icon: 'fa-right-to-bracket', title: 'Google, Apple, Microsoft, GitHub', text: 'signInWithOAuth, and the way back with a code : exchangeCodeForSession.' },
        { icon: 'fa-mobile-screen', title: 'An authenticator app', text: 'TOTP as the second factor : enroll, challenge, verify, the level of the session in every page.' },
        { icon: 'fa-key', title: 'Tokens checked by its API', text: 'getClaims() and its API check each token with the JWKS of Auth (ES256).' },
        { icon: 'fa-folder-open', title: 'The Vault', text: `${RUN.project.buckets} buckets, resumable uploads from the browser, signed links, a trigger which lists each file.` },
        { icon: 'fa-tower-broadcast', title: 'Live pages', text: `Changes of ${RUN.project.realtimeTables} tables : transactions, inbox, documents, customers, notifications, insights.` },
        { icon: 'fa-table', title: 'The Data API', text: 'A few queries with supabase-js : embedded relations, upserts, rows given back after a change.' },
        { icon: 'fa-database', title: 'PostgreSQL', text: `${RUN.project.tables} tables, ${RUN.project.policies} policies of row level security, its own SQL functions and triggers.` },
    ],
};

const STEPS: TopicSection = {
    kind: 'steps',
    id: 'how',
    nav: { label: 'How it was done', icon: 'fa-list-check' },
    title: 'How it was',
    accent: 'set up and checked',
    steps: [
        { title: 'Midday as it is', text: `Its last commit, ${COMMIT} of ${COMMIT_DATE}, cloned from GitHub. Its packages installed with Bun.` },
        { title: 'Its Supabase project, written down', text: `Midday's repository holds its code, not its database : that lived in its hosted Supabase project. `
            + `Its ${RUN.project.migrations} migrations were written from its Drizzle schema and from the migrations its history keeps, then run on Supabase.` },
        { title: 'Supabase answers first', text: `Supabase's own local stack ran it. The calls Midday makes were sent to it, and its answers recorded in ${n(T.conformance.goldens)} files. Midday's tests ran on it too.` },
        {
            title: 'One command',
            text: `npx api-maker supabase import : Supabase stopped, the project written for API Maker, a new database with Midday's migrations`
                + `${MOVE?.steps.includes('Copying the files of Storage') ? ', the files of Storage copied' : ''}, the engine started`
                + `${MOVE ? ` : ${secs(MOVE.seconds)} on the Mac` : ''}.`,
        },
        { title: 'The same tests, on API Maker', text: `${n(ALL_PASSED)} tests passed : Midday's own, its API's end-to-end tests, the recorded answers, the files of its API.` },
        { title: 'Midday, in a browser', text: 'Its dashboard on API Maker : a sign-in with an email code, its onboarding, a PDF into the Vault, and the Vault updated live when the title of a document changed.' },
        { title: 'The same machine, one after the other', text: `Supabase's self-hosted stack, then API Maker, each alone on a virtual machine of ${BENCH.machine.given.cpus} vCPUs and ${BENCH.machine.given.memoryMb / 1024} GB.` },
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
        { icon: 'fa-microchip', label: 'Machine', value: `${BENCH.machine.given.cpus} vCPUs, ${BENCH.machine.given.memoryMb / 1024} GB (${mb(BENCH.machine.memoryMb)} for Linux), ${BENCH.machine.os}, Linux ${BENCH.machine.kernel}, no swap` },
        { icon: 'fa-server', label: 'Where', value: `${BENCH.machine.hypervisor}, on an ${BENCH.machine.host}` },
        { icon: 'fa-box', label: 'Docker', value: BENCH.machine.docker.replace('Docker version ', '').replace(/, build .*/, '') },
        { icon: 'fa-database', label: 'PostgreSQL, both', value: 'supabase/postgres 17.6.1.136, its own settings' },
        { icon: 'fa-bolt', label: 'API Maker', value: `${AM.version} : one program, with PostgreSQL and Redis 7 in Docker` },
        {
            icon: 'fa-layer-group',
            label: 'Supabase',
            value: `Self-hosted ${SB.version.split(' : ')[0].replace('self-hosted/', '')}, as its docs install it (Docker Compose) : `
                + `${SB.version.split(' : ')[1] ?? 'db, auth, rest, realtime, storage, imgproxy, Envoy'}. Studio, meta, functions, the pooler and the logs left out : Midday uses none of them`,
        },
        { icon: 'fa-gauge-high', label: 'Load', value: `autocannon 8 from the Mac, ${BENCH.settings.rounds} rounds of ${BENCH.settings.duration} s after ${BENCH.settings.warmup} s of warm-up ; 10 to 50 connections` },
        { icon: 'fa-users', label: 'Data', value: `${n(SEEDED.people)} people in ${n(SEEDED.teams)} teams, ${n(SEEDED.transactions)} transactions, ${n(SEEDED.inbox)} items of the inbox, ${n(SEEDED.customers)} customers, ${n(SEEDED.activities)} notifications, a contract of ${n(SEEDED.contractKb)} KB` },
    ],
};

const FAQS = [
    {
        q: 'How many lines of Midday changed?',
        a: `${LINES} line in ${RUN.change.files} file : where its dashboard sends resumable uploads. It named an address of supabase.co, so it could only reach hosted Supabase. It now reads NEXT_PUBLIC_SUPABASE_URL, which is the same address on Supabase. Everything else of Midday stays as it is.`,
    },
    {
        q: 'Does Midday still use supabase-js?',
        a: `Yes. It keeps @supabase/supabase-js ${RUN.midday.clients.supabaseJs} and @supabase/ssr ${RUN.midday.clients.ssr}. API Maker answers the same APIs : Auth, the Data API, Storage and Realtime, on the same ports.`,
    },
    {
        q: 'Can I self-host Midday without Supabase?',
        a: `Yes. Run npx api-maker supabase import in the folder of its Supabase project, then point Midday's Supabase settings at API Maker. What Midday uses besides Supabase stays the same : Redis for its cache and queue, its mail and banking providers.`,
    },
    {
        q: 'Where is the Supabase project of Midday?',
        a: `Midday's repository has no migrations : its database lived in its hosted Supabase project. We wrote its ${RUN.project.migrations} migrations from its Drizzle code and from the migrations of its history, and checked them on Supabase before the move.`,
    },
    {
        q: 'How fast is it?',
        a: `On a machine of ${BENCH.machine.given.cpus} vCPUs and ${BENCH.machine.given.memoryMb / 1024} GB, API Maker answered ${speedOf("of Midday's calls")}, and the machine used ${mb(restMemory(AM))} at rest instead of ${mb(restMemory(SB))}.`,
    },
];

const MIDDAY_DATASET: Record<string, unknown> = {
    '@type': 'Dataset',
    '@id': `${MIDDAY_PAGE}#speed`,
    name: `Midday on API Maker and on Supabase : benchmark, ${DATE}`,
    description: `The calls Midday (an open source finance app built on Supabase) makes, measured on API Maker and on self-hosted Supabase, `
        + `each alone on one virtual machine of ${BENCH.machine.given.cpus} vCPUs and ${BENCH.machine.given.memoryMb / 1024} GB : answers a second, `
        + 'p99 latency, memory at rest, start time, live updates.',
    url: `${MIDDAY_PAGE}#speed`,
    datePublished: AM.at.slice(0, 10),
    creator: { '@id': 'https://apimaker.dev/#organization' },
    isAccessibleForFree: true,
    keywords: ['Midday', 'API Maker', 'Supabase', 'self-hosted', 'benchmark', 'supabase-js', 'migration'],
    measurementTechnique: `autocannon, ${BENCH.settings.rounds} rounds of ${BENCH.settings.duration} s, QEMU virtual machine (HVF)`,
    variableMeasured: ['Requests per second', 'p99 latency', 'Memory at rest', 'Start time', 'Realtime delivery'],
    license: BENCH_LICENSE.url,
    distribution: [
        { '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: 'https://apimaker.dev/json/midday_benchmark.json' },
        { '@type': 'DataDownload', encodingFormat: 'text/markdown', contentUrl: `${MIDDAY_PAGE}.md` },
    ],
};

// The tests as data : the file is written by build-work/datasets.ts from the same data
const MIDDAY_TESTS_DATASET: Record<string, unknown> = {
    '@type': 'Dataset',
    '@id': `${MIDDAY_PAGE}#tests`,
    name: `Midday on API Maker and on Supabase : tests passed, ${DATE}`,
    description: `The tests of Midday (an open source finance app built on Supabase) run on API Maker and on self-hosted Supabase : `
        + `its own ${n(MIDDAY_RUN)} tests, the ${n(E2E)} end-to-end tests of its API, ${n(FILES)} of its files and ${n(CALLS)} calls to Supabase checked `
        + `against ${n(T.conformance.goldens)} recorded answers. Passed, failed and skipped, per suite and per package of Midday.`,
    url: `${MIDDAY_PAGE}#tests`,
    datePublished: RUN.checked,
    creator: { '@id': 'https://apimaker.dev/#organization' },
    isAccessibleForFree: true,
    keywords: ['Midday', 'API Maker', 'Supabase', 'tests', 'compatibility', 'supabase-js', 'end-to-end'],
    measurementTechnique: "Midday's own test runner, end-to-end tests over REST, and the recorded answers of Supabase",
    variableMeasured: ['Tests passed', 'Tests failed', 'Tests skipped'],
    license: BENCH_LICENSE.url,
    distribution: [{ '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: 'https://apimaker.dev/json/midday_tests.json' }],
};

export const MIDDAY_ARTICLE: Record<string, unknown> = {
    '@type': 'TechArticle',
    headline: 'Midday on API Maker : a Supabase compatible project with one line changed',
    about: [{ '@type': 'SoftwareApplication', name: 'Midday', url: RUN.midday.repository, applicationCategory: 'BusinessApplication', license: 'https://www.gnu.org/licenses/agpl-3.0.html' }],
    url: MIDDAY_PAGE,
    datePublished: AM.at.slice(0, 10),
    author: { '@id': 'https://apimaker.dev/#organization' },
    publisher: { '@id': 'https://apimaker.dev/#organization' },
};

const MIDDAY: TopicPage = {
    path: '/supabase-compatible-projects/midday',
    name: 'Midday',
    parent: { name: 'Supabase Compatible Projects', path: '/supabase-compatible-projects' },
    metaTitle: 'Midday on API Maker : Supabase Compatible, 1 Line Changed',
    metaDescription: `Midday, the open source finance app built on Supabase, runs on API Maker with ${LINES} line changed : ${n(ALL_PASSED)} tests pass, `
        + `${MORE_EVERYWHERE ? 'every call is faster' : `${WINS.length} of ${KEYS.length} calls are faster`}, ${mb(LESS_MEMORY)} less memory.`,
    chip: { icon: 'fa-plug', label: 'Supabase compatible' },
    edition: 'open',
    title: 'Midday, a Supabase compatible project with API Maker',
    answer: `Midday is an open source app for the finances of freelancers and small companies : invoices, time tracking, receipts, a Vault of files. `
        + `It was built on Supabase. It runs on API Maker with ${LINES} line of its code changed, and ${n(ALL_PASSED)} tests pass : its own, `
        + `its API's end-to-end tests, and the calls it makes to Supabase. On the same small machine API Maker answered `
        + `${speedOf('of those calls')}, with ${mb(LESS_MEMORY)} less memory used at rest.`,
    checked: day(RUN.checked),
    facts: [
        { icon: 'fa-code-compare', label: 'Midday code changed', value: `${LINES} line, ${RUN.change.files} file` },
        { icon: 'fa-vial', label: 'Tests passed', value: `${n(ALL_PASSED)}, none failed` },
        { icon: 'fa-plug', label: 'Supabase calls checked', value: `${CALLS} tests, ${n(T.conformance.goldens)} recorded answers` },
        ...(MOVE ? [{ icon: 'fa-stopwatch', label: 'The import', value: `One command, ${secs(MOVE.seconds)}` }] : []),
        { icon: 'fa-gauge-high', label: 'Answers a second', value: MORE_EVERYWHERE ? `${LOW.toFixed(1)}× to ${HIGH.toFixed(1)}× Supabase's` : `More on ${WINS.length} of ${KEYS.length} calls, up to ${HIGH.toFixed(1)}×` },
        { icon: 'fa-memory', label: 'Memory at rest', value: `${mb(restMemory(AM))} vs ${mb(restMemory(SB))}` },
    ],
    actions: [
        { label: 'Move your Supabase app', icon: 'fa-right-left', path: '/supabase-alternative/migrate' },
        { label: 'Midday on GitHub', icon: 'fa-brands fa-github', url: RUN.midday.repository },
    ],
    sections: [HEADLINE, TESTS, CODE, SPEED, MEMORY, ...(LIVE_DUELS.length ? [LIVE] : []), USES, STEPS, MACHINE],
    topVideos: {
        title: 'Watch',
        accent: 'the story',
        sub: 'Midday on API Maker, step by step, in under five minutes.',
        items: [{ video: V_MIDDAY_ON_API_MAKER, chapters: MIDDAY_VIDEO.chapters }],
    },
    faqs: FAQS,
    sources: [
        { label: `Midday's repository (commit ${COMMIT})`, url: `${RUN.midday.repository}/tree/${RUN.midday.commit}` },
        { label: 'Supabase : self-hosting with Docker', url: 'https://supabase.com/docs/guides/self-hosting/docker' },
        { label: 'Supabase self-hosted v0.8.6', url: 'https://github.com/supabase/supabase/tree/self-hosted/v0.8.6/docker' },
        { label: 'autocannon', url: 'https://github.com/mcollina/autocannon' },
    ],
    related: [
        { label: 'Supabase alternative', path: '/supabase-alternative', text: 'What API Maker answers of Supabase, part by part.', icon: 'fa-right-left' },
        { label: 'The move, step by step', path: '/supabase-alternative/migrate', text: 'One command moves a Supabase project, and one brings it back.', icon: 'fa-route' },
        { label: 'API Maker vs Supabase', path: '/compare/supabase', text: 'The two on identical servers of the cloud, every API measured.', icon: 'fa-scale-balanced' },
        { label: 'Atomic CRM', path: '/supabase-compatible-projects/atomic-crm', text: `An open source CRM on API Maker, ${ATOMIC_CRM_CARD.lines} changed.`, icon: 'fa-address-book' },
        { label: 'Grida', path: GRIDA_PAGE.path, text: `An open source design canvas on API Maker, ${GRIDA_CARD.lines} changed.`, icon: 'fa-pen-nib' },
        { label: 'Zola', path: ZOLA_PAGE.path, text: `An open source AI chat on API Maker, ${ZOLA_CARD.lines} changed.`, icon: 'fa-comments' },
    ],
    markdown: true,
    jsonLd: [MIDDAY_DATASET, MIDDAY_TESTS_DATASET, MIDDAY_ARTICLE],
    dataLicense: BENCH_LICENSE,
};

// The apps of the family, as their pages name them
const APPS = [ZOLA_PAGE.name, GRIDA_PAGE.name, ATOMIC_CRM_PAGE.name, MIDDAY.name];

const INDEX: TopicPage = {
    path: '/supabase-compatible-projects',
    name: 'Supabase Compatible Projects',
    metaTitle: 'Supabase Compatible Projects With API Maker, Tested',
    metaDescription: 'Open source apps built on Supabase, running on API Maker with their own code : their tests passed, their calls to Supabase checked, both measured.',
    chip: { icon: 'fa-plug', label: 'Supabase compatible' },
    edition: 'open',
    title: 'Supabase Compatible Projects With API Maker',
    answer: 'Open source apps built on Supabase, running on API Maker with their own code : a few lines change in each, most of them the name of one library. Their own tests, or ones written for them, run on both, '
        + 'the calls they make to Supabase are compared with the answers Supabase gave, and both are measured on small machines of the same size.',
    facts: [
        { icon: 'fa-plug', label: 'Projects', value: `${APPS.length} : ${APPS.join(', ')}` },
        { icon: 'fa-code-compare', label: 'Code changed', value: `Zola : ${ZOLA_CARD.lines}, Grida : ${GRIDA_CARD.lines}, Atomic CRM : ${ATOMIC_CRM_CARD.lines}, ${MIDDAY.name} : ${LINES} line` },
        { icon: 'fa-vial', label: 'Tests passed', value: n(ZOLA_CARD.tests + GRIDA_CARD.tests + ATOMIC_CRM_CARD.tests + ALL_PASSED) },
    ],
    actions: [
        { label: 'Zola', icon: 'fa-comments', path: ZOLA_PAGE.path },
        { label: 'Grida', icon: 'fa-pen-nib', path: GRIDA_PAGE.path },
        { label: 'Atomic CRM', icon: 'fa-address-book', path: ATOMIC_CRM_PAGE.path },
        { label: 'Midday', icon: 'fa-file-invoice-dollar', path: '/supabase-compatible-projects/midday' },
        { label: 'Move your Supabase app', icon: 'fa-right-left', path: '/supabase-alternative/migrate' },
    ],
    sections: [
        {
            kind: 'cards',
            id: 'apps',
            title: 'The apps',
            accent: 'so far',
            cards: [
                { icon: 'fa-comments', title: ZOLA_PAGE.name, text: ZOLA_CARD.text, path: ZOLA_PAGE.path, leads: ZOLA_CARD.leads },
                { icon: 'fa-pen-nib', title: GRIDA_PAGE.name, text: GRIDA_CARD.text, path: GRIDA_PAGE.path, leads: GRIDA_CARD.leads },
                { icon: 'fa-address-book', title: ATOMIC_CRM_PAGE.name, text: ATOMIC_CRM_CARD.text, path: ATOMIC_CRM_PAGE.path, leads: ATOMIC_CRM_CARD.leads },
                {
                    icon: 'fa-file-invoice-dollar',
                    title: 'Midday',
                    text: `Invoices, time tracking, receipts and a Vault for freelancers. ${LINES} line changed, ${n(ALL_PASSED)} tests passed. `
                        + `On ${BENCH.machine.given.cpus} vCPUs : ${MORE_EVERYWHERE ? `${LOW.toFixed(1)}× to ${HIGH.toFixed(1)}× Supabase's answers a second` : `more answers a second than Supabase on ${WINS.length} of ${KEYS.length} calls, up to ${HIGH.toFixed(1)}×`}.`,
                    path: '/supabase-compatible-projects/midday',
                    leads: [`${LINES} line changed`, `${n(ALL_PASSED)} tests passed`, `${mb(LESS_MEMORY)} less memory`],
                },
            ],
        },
        {
            kind: 'steps',
            id: 'method',
            title: 'How each app is',
            accent: 'set up and checked',
            steps: [
                { title: 'The app as it is', text: 'Its newest commit, cloned from GitHub : nothing of it is rewritten for API Maker.' },
                { title: 'Supabase answers first', text: 'The calls the app makes are sent to Supabase and its answers recorded. The app\'s own tests, where it has some, run on Supabase.' },
                { title: 'One command', text: 'npx api-maker supabase import moves the project : settings, migrations, policies, buckets and files.' },
                { title: 'The same tests', text: 'The recorded answers, then the app\'s own tests and its pages in a browser, on API Maker.' },
                { title: 'Equal machines', text: 'Supabase and API Maker, each alone on a small virtual machine of the same size, with the same data and the same calls.' },
            ],
        },
        yourAppWalk(),
    ],
    topVideos: {
        title: 'Watch the apps',
        accent: 'on API Maker',
        sub: 'API Maker as a drop-in replacement for Supabase, shown on real apps.',
        items: [
            {
                video: V_ZOLA_ON_API_MAKER,
                name: ZOLA_PAGE.name,
                text: 'An open source AI chat : one conversation, begun on Supabase, continued on API Maker.',
                path: ZOLA_PAGE.path,
            },
            {
                video: V_GRIDA_ON_API_MAKER,
                name: GRIDA_PAGE.name,
                text: 'An open source design canvas : two people in one poster, first on Supabase, then on API Maker.',
                path: GRIDA_PAGE.path,
            },
            {
                video: V_ATOMIC_CRM_ON_API_MAKER,
                name: ATOMIC_CRM_PAGE.name,
                text: 'An open source CRM, on its real screens, in under two minutes.',
                path: ATOMIC_CRM_PAGE.path,
            },
            {
                video: V_MIDDAY_ON_API_MAKER,
                name: MIDDAY.name,
                text: 'An open source finance app, told step by step, in under five minutes.',
                path: MIDDAY.path,
            },
        ],
    },
    related: [
        { label: 'Supabase alternative', path: '/supabase-alternative', text: 'What API Maker answers of Supabase, part by part.', icon: 'fa-right-left' },
        ...MIDDAY.related.filter(link => !['/supabase-alternative', ATOMIC_CRM_PAGE.path, GRIDA_PAGE.path, ZOLA_PAGE.path].includes(link.path)),
        { label: 'Open source', path: '/open-source', text: 'API Maker is free and open source, under the Apache License 2.0.', icon: 'fa-code-fork' },
    ],
    markdown: true,
};

export const COMPATIBLE_PAGES: Record<string, TopicPage> = {
    index: INDEX,
    zola: ZOLA_PAGE,
    grida: GRIDA_PAGE,
    'atomic-crm': ATOMIC_CRM_PAGE,
    midday: MIDDAY,
};
