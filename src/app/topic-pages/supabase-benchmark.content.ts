import { BENCH_SERVERS } from '../shared/benchmark-data';
import { VS_SUPABASE as RUN, type VsPart } from '../shared/supabase-benchmark-data';
import type { TopicBlockSide, TopicDuel, TopicFigure, TopicHop, TopicLogo, TopicRaceRow, TopicSection } from './topic-page.types';

/*
 * The benchmark of the page API Maker vs Supabase (/compare/supabase) : two identical servers, the same rows in
 * PostgreSQL, HTTPS on both. Every number comes from src/app/shared/supabase-benchmark-data.ts, which the run writes
 * (api_maker_be_rust/tools/bench_linode_helper_files/supabase_compare/cmp_website.mjs) : never type one here.
 * The words follow the report of the run : internal/SEO/comparisions/api_maker_vs_supabase.md
 */

const AM = RUN.apiMaker;
const SB = RUN.supabase;
const NAME = 'Supabase';
const PAGE = 'https://apimaker.dev/compare/supabase';
const DATASET = 'https://apimaker.dev/json/benchmark_dataset.json';

function find<T extends { key: string }>(list: T[], key: string): T {
    const item = list.find(entry => entry.key === key);
    if (!item) throw new Error(`supabase-benchmark.content.ts : no ${key} in the run`);
    return item;
}

const am = (key: string) => find(AM.results, key);
const sb = (key: string) => find(SB.results, key);

// How the numbers read
const n = (value: number) => Math.round(value).toLocaleString('en-US');
const one = (value: number) => value.toLocaleString('en-US', { maximumFractionDigits: 1 });
const ms = (value: number) => `${one(value)} ms`;
const mb = (value: number) => `${n(value)} MB`;
const gb = (value: number) => `${one(value)} GB`;
const pct = (value: number) => `${one(value)} %`;
const secs = (value: number) => `${one(value)} s`;
const minutes = (seconds: number) => (seconds < 60 ? `${seconds} s` : `${Math.floor(seconds / 60)} min ${seconds % 60} s`);
// How many times as much : one decimal under 100
const times = (a: number, b: number) => (a / b >= 100 ? `${Math.round(a / b)}×` : `${(a / b).toFixed(1)}×`);
const major = (version: string) => version.split('.')[0];

const DATE = new Date(`${RUN.date}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const RAM_GB = Math.round(RUN.ramMB / 1000);    // 3,915 MB usable of 4 GB
const PLAN = BENCH_SERVERS.find(server => server.kind === 'dedicated' && server.vcpus === RUN.vcpus && server.ramGB === RAM_GB);
if (!PLAN) throw new Error(`supabase-benchmark.content.ts : no dedicated server of ${RUN.vcpus} vCPU and ${RAM_GB} GB in the benchmarks`);
if (4 * PLAN.price / 720 >= 1) throw new Error('supabase-benchmark.content.ts : four servers for an hour cost a dollar or more now');

const GET_ALL = { us: am('get-all-public'), them: sb('get-all-public') };
const FIRST_CALL = { us: am('code-no-db').firstCallMs, them: sb('code-no-db').firstCallMs };

// The APIs both serve : API Maker answered LOW to HIGH times as many requests a second
const PAIRED = ['get-all-public', 'get-all-auth', 'get-all-rule', 'get-by-id-public', 'get-by-id-auth', 'insert-public', 'update-public',
    'code-no-db', 'code-get-all-public', 'code-get-all-auth'];
const FACTORS = PAIRED.map(key => am(key).rps / sb(key).rps);
const LOW = Math.round(Math.min(...FACTORS));
const HIGH = Math.round(Math.max(...FACTORS));

const ERRORS = AM.errors === 0 && SB.errors === 0
    ? '0 errors on both sides'
    : `${n(AM.errors)} errors for API Maker and ${n(SB.errors)} for Supabase`;

// ── The parts of each server : the name a reader knows, what it does, its color in the squares of memory ──────────

const PART_INFO: Record<string, { name: string; role: string; tone: number }> = {
    'API Maker': { name: 'API Maker', role: 'APIs, HTTPS and access', tone: 0 },
    postgres: { name: `PostgreSQL ${major(AM.postgres)}`, role: 'database', tone: 1 },
    redis_api_maker: { name: 'Redis', role: 'cache', tone: 2 },
    'API Maker sandbox': { name: 'Sandbox', role: 'your code in a container', tone: 14 },
    'supabase-db': { name: `PostgreSQL ${major(SB.postgres)}`, role: 'database', tone: 1 },
    'supabase-studio': { name: 'Studio', role: 'admin screen', tone: 3 },
    'realtime-dev.supabase-realtime': { name: 'Realtime', role: 'live updates', tone: 4 },
    'supabase-pooler': { name: 'Supavisor', role: 'connection pooler', tone: 5 },
    'supabase-storage': { name: 'Storage', role: 'files', tone: 6 },
    'supabase-meta': { name: 'postgres-meta', role: 'database API for Studio', tone: 7 },
    'supabase-edge-functions': { name: 'Edge Functions', role: 'your code', tone: 8 },
    'supabase-envoy': { name: 'Envoy', role: 'API gateway', tone: 9 },
    'supabase-imgproxy': { name: 'imgproxy', role: 'image resizing', tone: 10 },
    'supabase-rest': { name: 'PostgREST', role: 'REST API', tone: 11 },
    'supabase-caddy': { name: 'Caddy', role: 'HTTPS', tone: 12 },
    'supabase-auth': { name: 'Auth', role: 'sign-in', tone: 13 },
};

function info(key: string) {
    const part = PART_INFO[key];
    if (!part) throw new Error(`supabase-benchmark.content.ts : no name for the part ${key}`);
    return part;
}

const names = (keys: string[]) => {
    const list = keys.map(key => info(key).name);
    return `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`;
};

// ── The board of the page : speed, both on the same server ───────────────────────────────────────────────────

const DIAL_MAX = Math.ceil((GET_ALL.us.rps * 1.15) / 1000) * 1000;
const dial = (value: number): TopicFigure => ({ kind: 'speed', low: value, high: value, max: DIAL_MAX, unit: 'answers a second' });

export const SUPABASE_SPEED = {
    us: {
        name: 'API Maker',
        text: `On the same ${RUN.vcpus} vCPU server as Supabase, reading a whole table over HTTPS. ${ERRORS.charAt(0).toUpperCase()}${ERRORS.slice(1)}.`,
        figure: dial(GET_ALL.us.rps),
    },
    them: {
        text: `${n(GET_ALL.them.rps)} answers a second on the same server, with the same rows.`,
        figure: dial(GET_ALL.them.rps),
        lead: `${times(GET_ALL.us.rps, GET_ALL.them.rps)} faster`,
    },
};

// ── What the hero and the search engines read ───────────────────────────────────────────────────────────────

export const SUPABASE_BENCH_ANSWER = `On two identical ${RUN.vcpus} vCPU servers, API Maker's own REST APIs answered ${(GET_ALL.us.rps / GET_ALL.them.rps).toFixed(1)} `
    + `times as many requests a second as self-hosted Supabase, and the server used ${mb(AM.memoryRestMB)} of memory against ${mb(SB.memoryRestMB)}.`;

export const SUPABASE_BENCH_META = `API Maker vs self-hosted Supabase on the same server : ${times(GET_ALL.us.rps, GET_ALL.them.rps)} the requests a second, `
    + `${times(SB.memoryRestMB, AM.memoryRestMB)} less memory. Open source, and it answers Supabase's APIs.`;
if (SUPABASE_BENCH_META.length > 160) throw new Error(`supabase-benchmark.content.ts : the meta description has ${SUPABASE_BENCH_META.length} characters`);

// ── The sections ─────────────────────────────────────────────────────────────────────────────────────────────

function duel(icon: string, label: string, unit: string, better: 'more' | 'less', us: number, them: number, show: (value: number) => string, word: string): TopicDuel {
    return {
        icon,
        label,
        unit,
        better,
        us: { value: us, text: show(us) },
        them: { value: them, text: show(them) },
        lead: `${better === 'more' ? times(us, them) : times(them, us)} ${word}`,
    };
}

const busyLow = Math.round(Math.min(AM.busyMinPercent, SB.busyMinPercent));
const busyHigh = Math.round(Math.max(AM.busyMaxPercent, SB.busyMaxPercent));

const HEADLINE: TopicSection = {
    kind: 'duels',
    id: 'benchmark',
    nav: { label: 'Benchmark', icon: 'fa-gauge-high' },
    title: 'Measured on the',
    accent: 'same server',
    intro: `Two identical ${PLAN.plan} servers at Akamai Cloud, ${RUN.vcpus} dedicated vCPUs and ${RAM_GB} GB each. The same ten rows in `
        + `PostgreSQL, HTTPS on both, the same load. ${DATE}.`,
    vs: NAME,
    duels: [
        duel('fa-gauge-high', 'Read a whole table', 'requests a second', 'more', GET_ALL.us.rps, GET_ALL.them.rps, n, 'more'),
        duel('fa-stopwatch', '99 % of answers within', 'reading the whole table', 'less', GET_ALL.us.p99, GET_ALL.them.p99, ms, 'quicker'),
        duel('fa-memory', 'Memory used at rest', 'the whole server', 'less', AM.memoryRestMB, SB.memoryRestMB, mb, 'less'),
        duel('fa-fan', 'CPU busy with no request', `of the ${RUN.vcpus} vCPUs`, 'less', AM.idleBusyPercent, SB.idleBusyPercent, pct, 'less'),
        duel('fa-download', 'Install', 'from a fresh server to the first answer', 'less', AM.installSeconds, SB.installSeconds, minutes, 'sooner'),
        duel('fa-rotate-right', 'Restart', 'the whole stack, to its first answer', 'less', AM.restartMs / 1000, SB.restartMs / 1000, secs, 'sooner'),
        duel('fa-bolt', 'Your code, first call', 'after a restart, no database', 'less', FIRST_CALL.us, FIRST_CALL.them, ms, 'sooner'),
        duel('fa-box-archive', 'Docker images', 'on the disk of the server', 'less', AM.imagesGB, SB.imagesGB, gb, 'less'),
    ],
    note: `${ERRORS.charAt(0).toUpperCase()}${ERRORS.slice(1)} : ${n(AM.requests)} requests to API Maker, ${n(SB.requests)} to Supabase. `
        + `In every run the server under test was the limit, ${busyLow} % to ${busyHigh} % busy, not its load generator.`,
};

const both = (label: string, key: string): TopicRaceRow => ({ label, us: [am(key).rps, am(key).p99], them: [sb(key).rps, sb(key).p99] });
const onlyUs = (label: string, key: string, missing: string): TopicRaceRow => ({ label, us: [am(key).rps, am(key).p99], missing });
const onlyThem = (label: string, key: string, missing: string): TopicRaceRow => ({ label, them: [sb(key).rps, sb(key).p99], missing });

const METRICS = [
    { label: 'Answers a second', unit: '/s', better: 'more' as const },
    { label: '99 % answered within', unit: 'ms', better: 'less' as const },
];

const RACE: TopicSection = {
    kind: 'race',
    id: 'api-by-api',
    nav: { label: 'API by API', icon: 'fa-chart-simple' },
    title: 'API by',
    accent: 'API',
    intro: `Each bar is the average of ${RUN.rounds} rounds of ${RUN.duration} seconds with ${RUN.connections} connections, over HTTPS. `
        + 'Switch between the answers a second and the time 99 % of them took.',
    vs: NAME,
    metrics: METRICS,
    groups: [
        {
            title: 'Read a whole table',
            text: 'Ten customers of nine columns. The row rule shows only the rows of the user’s country : a pre hook in API Maker, '
                + 'Row Level Security in Supabase.',
            rows: [both('Public', 'get-all-public'), both('Signed in', 'get-all-auth'), both('Signed in, with a row rule', 'get-all-rule')],
        },
        {
            title: 'Read one row',
            text: 'One customer, by its id.',
            rows: [both('Public', 'get-by-id-public'), both('Signed in', 'get-by-id-auth')],
        },
        {
            title: 'Write one row',
            text: 'Both answer the saved row.',
            rows: [both('Insert', 'insert-public'), both('Update by id', 'update-public')],
        },
        {
            title: 'Your own code',
            text: 'API Maker : a custom API in TypeScript, run inside its process. Supabase : an Edge Function, TypeScript on Deno.',
            rows: [both('No database', 'code-no-db'), both('Reading the table, public', 'code-get-all-public'), both('Reading the table, signed in', 'code-get-all-auth')],
        },
        {
            title: 'Only in API Maker',
            text: 'Supabase keeps no cache of answers : every read goes to PostgreSQL. Its code runs as Edge Functions, above.',
            rows: [
                onlyUs('Cached, one row', 'cached-get-by-id-public', 'No cache of answers'),
                onlyUs('Cached, whole table', 'cached-get-all-public', 'No cache of answers'),
                onlyUs('Cached, whole table, signed in', 'cached-get-all-auth', 'No cache of answers'),
                onlyUs('Code in the sandbox (Node.js), no database', 'sandbox-no-db', 'Edge Functions, above'),
                onlyUs('Code in the sandbox, reading the table', 'sandbox-get-all', 'Edge Functions, above'),
            ],
        },
        {
            title: 'Only in Supabase',
            text: 'A SQL function called through /rest/v1/rpc. In API Maker a custom API does this job.',
            rows: [onlyThem('SQL function (RPC), reading the table', 'rpc-get-all', 'A custom API, above')],
        },
    ],
    note: `The two rounds of an API differed by ${pct(AM.roundSpreadPercent)} at most on API Maker, ${pct(SB.roundSpreadPercent)} on Supabase.`,
};

// CPU of the whole server for each read of the table, and the share of PostgreSQL in it
const perRead = (busyPercent: number, rps: number) => ((busyPercent / 100) * RUN.vcpus * 1000) / rps;
const cpuOf = (parts: VsPart[], key: string) => `${find(parts, key).cpu.toFixed(2)} vCPU`;
const dbPerRead = (parts: VsPart[], key: string, rps: number) => ((find(parts, key).cpu * 1000) / rps).toFixed(2);
const APP: TopicHop = { icon: 'fa-mobile-screen', name: 'Your app', text: 'Sends the request over HTTPS' };
const hop = (key: string, icon: string, text: string, parts: VsPart[], more: Partial<TopicHop> = {}): TopicHop =>
    ({ icon, name: info(key).name, text, cpu: cpuOf(parts, key), ...more });
const postgresLogo: { logo: TopicLogo } = { logo: 'postgresql' };

const PATHS: TopicSection = {
    kind: 'paths',
    id: 'why-the-gap',
    nav: { label: 'Why the gap', icon: 'fa-route' },
    title: 'Why the',
    accent: 'gap',
    intro: `The road of one request that reads the whole table. Under each part : its share of the ${RUN.vcpus} vCPUs under load.`,
    paths: [
        {
            name: 'API Maker',
            cost: `${perRead(AM.loadBusyPercent, GET_ALL.us.rps).toFixed(2)} ms`,
            costLabel: 'of CPU for each read',
            hops: [
                APP,
                hop('API Maker', 'fa-bolt', 'Ends TLS, checks access and answers, in one process', AM.parts, { logo: 'api-maker' }),
                hop('postgres', 'fa-database', 'Reads the rows', AM.parts, postgresLogo),
            ],
        },
        {
            name: NAME,
            cost: `${perRead(SB.loadBusyPercent, GET_ALL.them.rps).toFixed(2)} ms`,
            costLabel: 'of CPU for each read',
            hops: [
                APP,
                hop('supabase-caddy', 'fa-lock', 'Ends TLS', SB.parts, { box: true }),
                hop('supabase-envoy', 'fa-shield-halved', 'Checks the API key, with Lua filters', SB.parts, { box: true }),
                hop('supabase-rest', 'fa-plug', 'Turns the request into SQL', SB.parts, { box: true }),
                hop('supabase-db', 'fa-database', 'Reads the rows', SB.parts, { box: true, ...postgresLogo }),
            ],
        },
    ],
    note: `PostgreSQL worked harder too : ${dbPerRead(SB.parts, 'supabase-db', GET_ALL.them.rps)} ms of CPU a request under PostgREST, `
        + `${dbPerRead(AM.parts, 'postgres', GET_ALL.us.rps)} ms under API Maker. With no request at all the Supabase server kept `
        + `${pct(SB.idleBusyPercent)} of its CPU busy, API Maker’s ${pct(AM.idleBusyPercent)} : the containers of Supabase run their `
        + 'Docker health checks every few seconds, and the one of Studio starts a Node.js program each time.',
};

function blockSide(name: string, parts: { key: string; restMB: number | null }[]): TopicBlockSide {
    const held = parts.flatMap(part => (part.restMB === null ? [] : [{ ...info(part.key), mb: part.restMB }]));
    return { name, total: mb(held.reduce((sum, part) => sum + part.mb, 0)), parts: held };
}

const SANDBOX = find(AM.parts, 'API Maker sandbox');
const NO_SWAP = AM.swapMaxMB === 0 && SB.swapMaxMB === 0 ? ' Neither server used its swap.' : '';

const MEMORY: TopicSection = {
    kind: 'blocks',
    id: 'memory',
    nav: { label: 'Memory', icon: 'fa-memory' },
    title: 'Memory,',
    accent: 'part by part',
    intro: 'What each part of the servers held at rest, a minute with no request after a restart. Each square is 10 MB.',
    unit: 10,
    sides: [blockSide('API Maker', AM.parts), blockSide(NAME, SB.parts)],
    note: `The whole server, Ubuntu included : ${mb(AM.memoryRestMB)} for API Maker, ${mb(SB.memoryRestMB)} for Supabase. The sandbox of `
        + `API Maker starts when code needs it : it held ${mb(SANDBOX.peakMB)} at most under load.${NO_SWAP}`,
};

const sweepErrors = [...AM.sweep, ...SB.sweep].reduce((sum, row) => sum + row.errors, 0);
function sweepOf(connections: number) {
    const row = SB.sweep.find(item => item.connections === connections);
    if (!row) throw new Error(`supabase-benchmark.content.ts : Supabase has no run with ${connections} connections`);
    return row;
}
const LAST = AM.sweep[AM.sweep.length - 1];
const LAST_SB = sweepOf(LAST.connections);

const SWEEP: TopicSection = {
    kind: 'race',
    title: 'More',
    accent: 'connections',
    intro: `Reading the whole table, public : one run of ${RUN.duration} seconds for each number of connections at once.`,
    vs: NAME,
    metrics: METRICS,
    groups: [{
        title: 'Connections at once',
        rows: AM.sweep.map(row => ({ label: `${row.connections} connections`, us: [row.rps, row.p99], them: [sweepOf(row.connections).rps, sweepOf(row.connections).p99] })),
    }],
    note: `${sweepErrors === 0 ? 'No errors at any number of connections.' : `${n(sweepErrors)} errors in all.`} With ${LAST.connections} at once, `
        + `99 % of the answers came within ${ms(LAST.p99)} on API Maker and ${ms(LAST_SB.p99)} on Supabase.`,
};

const LEAN_GET_ALL = find(SB.lean.results, 'get-all-public');
const KEPT = SB.lean.parts.map(part => part.key);
const STOPPED = SB.parts.map(part => part.key).filter(key => !KEPT.includes(key));

const REST_ONLY: TopicSection = {
    kind: 'duels',
    title: 'Supabase with only its',
    accent: 'REST parts',
    intro: `Supabase’s docs say services you don’t need can be left out. After its run we stopped ${STOPPED.length} of them : ${names(STOPPED)}. `
        + `${names(KEPT)} kept running.`,
    vs: `${NAME}, REST only`,
    duels: [
        duel('fa-gauge-high', 'Read a whole table', 'requests a second', 'more', GET_ALL.us.rps, LEAN_GET_ALL.rps, n, 'more'),
        duel('fa-stopwatch', '99 % of answers within', 'reading the whole table', 'less', GET_ALL.us.p99, LEAN_GET_ALL.p99, ms, 'quicker'),
        duel('fa-memory', 'Memory used at rest', 'the whole server', 'less', AM.memoryRestMB, SB.lean.memoryRestMB, mb, 'less'),
    ],
    note: `Without ${STOPPED.length} of its services, Supabase answered ${Math.round((LEAN_GET_ALL.rps / GET_ALL.them.rps - 1) * 100)} % more. `
        + 'Its processes had grown under the main run, so this memory is not a fresh start.',
};

const METHOD: TopicSection = {
    kind: 'specs',
    id: 'how-we-tested',
    nav: { label: 'How we tested', icon: 'fa-flask' },
    title: 'How we',
    accent: 'tested',
    intro: 'Each product installed the way its own docs say is fastest, with its default settings. Everything else was the same.',
    specs: [
        { icon: 'fa-server', label: 'Servers', value: `4 × ${PLAN.plan} at Akamai Cloud : ${RUN.vcpus} dedicated vCPUs, ${RAM_GB} GB of RAM, $${PLAN.price} a month each` },
        { icon: 'fa-microchip', label: 'CPU', value: `${RUN.cpu} on all four` },
        { icon: 'fa-location-dot', label: 'Region', value: 'Mumbai, India. The two servers under test on two different hosts' },
        { icon: 'fa-terminal', label: 'System', value: `${RUN.os}, Docker ${RUN.docker}, 4 GB of swap` },
        { icon: 'fa-cube', label: 'API Maker server', value: `API Maker ${AM.version}, built as Enterprise, with PostgreSQL ${AM.postgres} and Redis ${AM.redis}. A sandbox container for code starts when needed` },
        { icon: 'fa-cubes', label: 'Supabase server', value: `Supabase self-hosted ${SB.version} with all its default services : ${SB.parts.length} containers, Caddy included. Its PostgreSQL is ${SB.postgres}` },
        { icon: 'fa-lock', label: 'HTTPS', value: 'API Maker : the built-in web server of Enterprise. Supabase : Caddy, with its own setup, in front of its Envoy gateway' },
        { icon: 'fa-database', label: 'Data', value: 'The same ten rows in PostgreSQL, in tables with the same columns and types' },
        { icon: 'fa-key', label: 'Signed in', value: 'API Maker : an API user’s token and a user’s token. Supabase : the publishable key and a Supabase Auth token. New for every run' },
        { icon: 'fa-bolt', label: 'Load', value: `autocannon ${RUN.autocannon} on Node.js ${RUN.node}, from a load generator of the same plan for each server, over the private network` },
        { icon: 'fa-sliders', label: 'Settings', value: 'Defaults everywhere. Only the operating system was tuned, the same way on both servers' },
        { icon: 'fa-calendar-day', label: 'Date', value: DATE },
    ],
    steps: [
        { title: 'The same start', text: 'Both installs began at the same second on fresh servers, each with the one-line installer of its docs.' },
        { title: 'The same data and rules', text: 'Ten rows in PostgreSQL. Public reads, signed-in reads and a rule that shows only the rows of the user’s country.' },
        { title: 'Every API checked', text: 'Each answer was checked before the load : ten rows, one row, the saved row, the message.' },
        {
            title: 'The measured run',
            text: `A restart, a minute at rest, then each API for ${RUN.duration} seconds with ${RUN.connections} connections, twice, after a `
                + `${RUN.warmup}-second warm-up. A sampler wrote the CPU and memory of every process each second.`,
        },
        { title: 'Collected, then deleted', text: 'Every file was copied off the servers and checked. The four servers were deleted about 40 minutes after they were made.' },
    ],
};

const RUN_IT: TopicSection = {
    kind: 'code',
    id: 'run-it-yourself',
    title: 'Run it',
    accent: 'yourself',
    intro: `Four ${PLAN.plan} servers for an hour cost less than one dollar. The ten rows are public : ${DATASET}`,
    snippets: [
        {
            title: 'API Maker : its installer, then PostgreSQL',
            file: 'api-maker-server.sh',
            code: [
                'curl -fsSL https://apimaker.dev/v4/install.sh | AM_API_DOMAIN=<name> bash',
                'docker run -d --name postgres --network host --restart unless-stopped \\',
                `  -e POSTGRES_PASSWORD=<password> -v am_postgres:/var/lib/postgresql postgres:${major(AM.postgres)}`,
            ].join('\n'),
        },
        {
            title: 'Supabase : the quick start of its docs, with Caddy for HTTPS',
            file: 'supabase-server.sh',
            code: [
                'curl -fsSL https://supabase.link/setup.sh | sh -s -- -y',
                'cd supabase-project',
                '# .env : SUPABASE_PUBLIC_URL, API_EXTERNAL_URL, SITE_URL and PROXY_DOMAIN',
                'sh run.sh config add caddy',
                'sh run.sh start',
            ].join('\n'),
        },
        {
            title: 'The load : reading the whole table',
            file: 'load-generator.sh',
            code: [
                '# API Maker',
                `autocannon -c ${RUN.connections} -d ${RUN.duration} -w ${RUN.workers} "https://<api-maker-server>/api/schema/bench/postgres/am_bench/public.customers_public"`,
                '# Supabase',
                `autocannon -c ${RUN.connections} -d ${RUN.duration} -w ${RUN.workers} -H "apikey: <publishable key>" "https://<supabase-server>/rest/v1/customers_public?select=*"`,
            ].join('\n'),
            note: 'Each load generator sends its requests to the HTTPS name of its server, which its /etc/hosts points to the private address.',
        },
    ],
};

export const SUPABASE_BENCH = {
    headline: HEADLINE,
    race: RACE,
    paths: PATHS,
    memory: MEMORY,
    sweep: SWEEP,
    restOnly: REST_ONLY,
    method: METHOD,
    runIt: RUN_IT,
};

// What other pages quote of the run (the pages of the move from Supabase ; build-work/llms.ts writes them for the home
// page into src/app/shared/supabase-numbers.ts, so the home page loads none of the data). The benchmark measured API
// Maker's own REST APIs (/api/schema/…) against Supabase's : a page which quotes it says so.
export const SUPABASE_NUMBERS = {
    date: DATE,
    vcpus: RUN.vcpus,
    ramGB: RAM_GB,
    apiMakerVersion: AM.version,
    supabaseVersion: SB.version,
    // A whole table read, requests a second : how many times as many
    readsTimes: (GET_ALL.us.rps / GET_ALL.them.rps).toFixed(1),
    readsUs: n(GET_ALL.us.rps),
    readsThem: n(GET_ALL.them.rps),
    // Every API both serve : API Maker answered LOW to HIGH times as many requests a second
    pairedLow: LOW,
    pairedHigh: HIGH,
    memoryUs: mb(AM.memoryRestMB),
    memoryThem: mb(SB.memoryRestMB),
    idleCpuUs: pct(AM.idleBusyPercent),
    idleCpuThem: pct(SB.idleBusyPercent),
    restartUs: secs(AM.restartMs / 1000),
    restartThem: secs(SB.restartMs / 1000),
    imagesUs: gb(AM.imagesGB),
    imagesThem: gb(SB.imagesGB),
    // The containers of self-hosted Supabase in the run : its default services, and Caddy for HTTPS
    containers: SB.parts.length,
    postgresUs: AM.postgres,
    postgresThem: SB.postgres,
};

export const SUPABASE_BENCH_WHY: [icon: string, title: string, text: string] = ['fa-gauge-high', 'Faster on the same server',
    `${LOW} to ${HIGH} times the requests a second of Supabase on every API both serve, with ${mb(AM.memoryRestMB)} of memory in use against ${mb(SB.memoryRestMB)}.`];

export const SUPABASE_BENCH_FAQS: { q: string; a: string }[] = [
    {
        q: 'Is API Maker faster than Supabase?',
        a: `On the same ${RUN.vcpus} vCPU server, with the same rows in PostgreSQL and HTTPS on both, API Maker answered ${LOW} to ${HIGH} times as `
            + `many requests a second on every API both of them serve, with lower latency : ${n(GET_ALL.us.rps)} against ${n(GET_ALL.them.rps)} `
            + 'for a whole table.',
    },
    {
        q: 'Why is the gap so large?',
        a: 'On the Supabase server a request passes Caddy, the Envoy gateway and PostgREST, each in its own container, before PostgreSQL, and '
            + 'its other services keep part of the CPU busy even with no request. On the API Maker server one process ends TLS, checks access and answers.',
    },
    {
        q: 'Is it fair to run all of Supabase’s services?',
        a: `It is what Supabase’s quick start installs, and its docs ask for 4 GB and 2 cores for it. With only its REST parts running, Supabase `
            + `answered ${n(LEAN_GET_ALL.rps)} requests a second for a whole table, API Maker ${n(GET_ALL.us.rps)}.`,
    },
    {
        q: 'Did you tune anything?',
        a: 'Only the operating system, the same way on both servers. API Maker, Supabase, PostgreSQL, Caddy and Envoy kept their default settings.',
    },
    {
        q: 'Can I run this benchmark myself?',
        a: `Yes. The install commands and the load are on this page and the ten rows are public. Four ${PLAN.plan} servers for an hour cost less than one dollar.`,
    },
];

// The benchmark as data, for search engines and AI assistants
export const SUPABASE_BENCH_DATASET: Record<string, unknown> = {
    '@type': 'Dataset',
    '@id': `${PAGE}#benchmark`,
    name: `API Maker vs Supabase benchmark, ${DATE}`,
    description: `API Maker ${AM.version} and self-hosted Supabase ${SB.version} on two identical ${PLAN.plan} servers (${RUN.vcpus} vCPUs, `
        + `${RAM_GB} GB, ${RUN.cpu}), with the same rows in PostgreSQL and HTTPS on both : requests a second and p99 latency of `
        + `${AM.results.length + SB.results.length} measured APIs, memory and CPU of every process, install and restart times.`,
    url: `${PAGE}#benchmark`,
    datePublished: RUN.date,
    creator: { '@id': 'https://apimaker.dev/#organization' },
    isAccessibleForFree: true,
    keywords: ['API Maker', 'Supabase', 'benchmark', 'PostgreSQL', 'REST API', 'PostgREST', 'Edge Functions', 'self-hosted'],
    measurementTechnique: `autocannon ${RUN.autocannon}, ${RUN.connections} connections, ${RUN.duration} s, ${RUN.rounds} rounds, over HTTPS`,
    variableMeasured: ['Requests per second', 'p99 latency', 'Memory at rest', 'CPU use', 'Install time', 'Restart time'],
    distribution: [{ '@type': 'DataDownload', encodingFormat: 'text/markdown', contentUrl: `${PAGE}.md` }],
};
