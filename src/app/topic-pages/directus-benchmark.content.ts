import { BENCH_SERVERS } from '../shared/benchmark-data';
import { VS_DIRECTUS as RUN, type DxDb, type DxMemory, type DxResult, type DxTry } from '../shared/directus-benchmark-data';
import type { TopicDuel, TopicFigure, TopicHop, TopicLogo, TopicMetric, TopicRaceGroup, TopicRaceRow, TopicSection } from './topic-page.types';

/*
 * The benchmark of the page API Maker vs Directus (/compare/directus) : two identical servers, the same ten rows in
 * PostgreSQL and MySQL (MongoDB on API Maker only), the same load. Every number comes from
 * src/app/shared/directus-benchmark-data.ts, which the run writes
 * (api_maker_be_rust/tools/bench_linode_helper_files/vs_directus/vs_website.mjs) : never type one here.
 * The words follow the report of the run : internal/SEO/comparisions/api_maker_vs_directus.md
 * A sentence which reads a number as "about one" or "fewer" is checked below : the build stops if the data says otherwise.
 */

const AM = RUN.apiMaker;
const DX = RUN.directus;
const NAME = 'Directus';
const PAGE = 'https://apimaker.dev/compare/directus';
const DATASET = 'https://apimaker.dev/json/benchmark_dataset.json';

function fail(what: string): never {
    throw new Error(`directus-benchmark.content.ts : ${what}`);
}

function result(list: DxResult[], db: DxDb, key: string): DxResult {
    return list.find(entry => entry.db === db && entry.key === key) ?? fail(`no ${key} on ${db} in the run`);
}

const am = (db: DxDb, key: string) => result(AM.results, db, key);
const dx = (db: DxDb, key: string) => result(DX.results, db, key);
const hasDx = (db: DxDb, key: string) => DX.results.some(entry => entry.db === db && entry.key === key);
const memoryOf = (list: DxMemory[], db: DxDb) => list.find(entry => entry.db === db) ?? fail(`no memory of ${db}`);

// How the numbers read
const n = (value: number) => Math.round(value).toLocaleString('en-US');
const one = (value: number) => value.toLocaleString('en-US', { maximumFractionDigits: 1 });
const two = (value: number) => value.toFixed(2);
const ms = (value: number) => `${n(value)} ms`;
const mb = (value: number) => `${n(value)} MB`;
const gb = (megabytes: number) => `${(megabytes / 1000).toFixed(2)} GB`;
const pct = (value: number) => `${n(value)} %`;
const vcpu = (value: number) => `${two(value)} vCPU`;
const minutes = (seconds: number) => {
    const whole = Math.round(seconds);
    return whole < 60 ? `${whole} s` : `${Math.floor(whole / 60)} min ${whole % 60} s`;
};
// A time in ms, in seconds from one second on
const span = (value: number) => (value < 1000 ? ms(value) : `${one(value / 1000)} s`);
// How many times as much : one decimal under 100
const times = (a: number, b: number) => (a / b >= 100 ? `${Math.round(a / b)}×` : `${(a / b).toFixed(1)}×`);
const median = (values: number[]) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
const min = (values: number[]) => Math.min(...values);
const max = (values: number[]) => Math.max(...values);

const DATE = new Date(`${RUN.date}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const RAM_GB = Math.round(RUN.ramMB / 1000);    // 3,915 MB usable of 4 GB
const PLAN = BENCH_SERVERS.find(server => server.kind === 'dedicated' && server.vcpus === RUN.vcpus && server.ramGB === RAM_GB)
    ?? fail(`no dedicated server of ${RUN.vcpus} vCPU and ${RAM_GB} GB in the benchmarks`);
if (4 * PLAN.price / 720 >= 1) fail('four servers for an hour cost a dollar or more now');
const REGIONS: Record<string, string> = { 'ap-west': 'Mumbai, India' };
const REGION = REGIONS[RUN.region] ?? fail(`no name for the region ${RUN.region}`);

// ── The databases : their names, logos and the image each ran ────────────────────────────────────────────────

const DBS: { key: Exclude<DxDb, 'none'>; name: string; logo: TopicLogo; rows: string }[] = [
    { key: 'postgres', name: 'PostgreSQL', logo: 'postgresql', rows: 'table' },
    { key: 'mysql', name: 'MySQL', logo: 'mysql', rows: 'table' },
    { key: 'mongodb', name: 'MongoDB', logo: 'mongodb', rows: 'collection' },
];

// 'PostgreSQL 18' : the name and the tag of its official image
function dbVersion(key: DxDb): string {
    const db = DBS.find(entry => entry.key === key) ?? fail(`no database ${key}`);
    const image = AM.databases.find(entry => entry.key === key) ?? fail(`no image of ${key}`);
    return `${db.name} ${image.image.split(':')[1]}`;
}

const DB_NAMES = DBS.map(db => dbVersion(db.key));
const DX_DBS = DBS.filter(db => DX.databases.some(entry => entry.key === db.key));
const AM_ONLY = DBS.filter(db => !DX_DBS.includes(db));
if (AM_ONLY.map(db => db.key).join() !== 'mongodb') fail('Directus ran another set of databases : the words about MongoDB are wrong');
const listOf = (names: string[]) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);

// ── The numbers the page says most ─────────────────────────────────────────────────────────────────────────

const GET_ALL = { us: am('postgres', 'get-all-public'), them: dx('postgres', 'get-all-public') };
const GET_ALL_MYSQL = { us: am('mysql', 'get-all-public'), them: dx('mysql', 'get-all-public') };
const MONGO_GET_ALL = am('mongodb', 'get-all-public');
const AM_PG = memoryOf(AM.memory, 'postgres');
const DX_PG = memoryOf(DX.memory, 'postgres');
const AM_MY = memoryOf(AM.memory, 'mysql');
const DX_MY = memoryOf(DX.memory, 'mysql');
const CADDY_MB = DX_PG.proxy ?? fail('no Caddy on the Directus server');
const RESTART = { us: median(AM.restartMs), them: median(DX.restartMs) };
if (max(AM.restartMs) >= 100) fail('an API Maker restart took 0.1 s or more : "under 0.1 second" is wrong');

// The APIs both serve : API Maker answered LOW to HIGH times as many requests a second
const PAIRS = AM.results.filter(item => hasDx(item.db, item.key)).map(item => ({ us: item, them: dx(item.db, item.key) }));
const FACTORS = PAIRS.map(pair => pair.us.rps / pair.them.rps);
const LOW = min(FACTORS).toFixed(1);
const HIGH = max(FACTORS).toFixed(1);

const ERRORS = AM.errors === 0 && DX.errors === 0
    ? '0 errors on both sides'
    : `${n(AM.errors)} errors for API Maker and ${n(DX.errors)} for Directus`;
const Errors = `${ERRORS.charAt(0).toUpperCase()}${ERRORS.slice(1)}`;

// ── The settings Directus tried before its measured runs ────────────────────────────────────────────────────

const TRY_LABELS: Record<string, string> = {
    '1-info-redis-off': 'The settings of its official Docker Compose example',
    '1-info-redis-on': 'The same, with the schema frozen',
    '2-info-redis-on': 'Two processes',
    '2-warn-redis-on': 'Two processes, fewer logs',
    '1-warn-memory-on': 'One process, fewer logs, its cache in memory',
};
const tryOf = (key: string) => DX.tries.find(item => item.key === key) ?? fail(`no settings ${key}`);
const OFFICIAL = tryOf('1-info-redis-off');
const FROZEN = tryOf('1-info-redis-on');
const KEPT = tryOf(DX.kept);
if (KEPT !== DX.tries.reduce((best, item) => (item.public.rps > best.public.rps ? item : best))) fail('the settings kept are not the fastest');
const TWO = DX.tries.filter(item => item.processes > 1);
if (max(TWO.map(item => item.public.rps)) >= KEPT.public.rps) fail('two processes were as fast as one : the words are wrong');
if (Math.abs(KEPT.directusCpu - 1) > 0.15 || Math.abs(GET_ALL.them.parts.product - 1) > 0.15) fail('Directus did not use about one vCPU');
const TRY_ROUNDS = KEPT.public.rounds.length;

const settingsOf = (item: DxTry) => [
    item.processes === 1 ? '1 process' : `PM2_INSTANCES=${item.processes}`,
    `LOG_LEVEL=${item.logLevel}`,
    `CACHE_STORE=${item.store}`,
    item.frozen ? 'CACHE_SCHEMA_FREEZE_ENABLED=true' : 'Schema not frozen',
];

// ── The board of the page : speed, both on the same server ───────────────────────────────────────────────────

const DIAL_MAX = Math.ceil((GET_ALL.us.rps * 1.15) / 1000) * 1000;
const dial = (value: number): TopicFigure => ({ kind: 'speed', low: Math.round(value), high: Math.round(value), max: DIAL_MAX, unit: 'answers a second' });

export const DIRECTUS_SPEED = {
    us: {
        name: 'API Maker',
        text: `On the same ${RUN.vcpus} vCPU server as Directus, reading a whole table of PostgreSQL. ${Errors}.`,
        figure: dial(GET_ALL.us.rps),
    },
    them: {
        text: 'On the same server, with the same rows and the fastest of the settings we tried.',
        figure: dial(GET_ALL.them.rps),
        lead: `${times(GET_ALL.us.rps, GET_ALL.them.rps)} faster`,
    },
};

// ── What the hero and the search engines read ───────────────────────────────────────────────────────────────

export const DIRECTUS_BENCH_ANSWER = `On two identical ${RUN.vcpus} vCPU servers it answered ${times(GET_ALL.us.rps, GET_ALL.them.rps).replace('×', '')} times `
    + `as many requests a second as Directus for a whole table, with ${mb(AM_PG.product[0])} of memory at rest against `
    + `${mb(DX_PG.product[0])}.`;

export const DIRECTUS_BENCH_META = `API Maker vs Directus on the same server : ${times(GET_ALL.us.rps, GET_ALL.them.rps)} the requests a second, `
    + `${times(DX_PG.product[0], AM_PG.product[0])} less memory, MongoDB too. Open source.`;
if (DIRECTUS_BENCH_META.length > 160) fail(`the meta description has ${DIRECTUS_BENCH_META.length} characters`);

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

const HEADLINE: TopicSection = {
    kind: 'duels',
    id: 'benchmark',
    nav: { label: 'Benchmark', icon: 'fa-gauge-high' },
    title: 'Measured on the',
    accent: 'same server',
    intro: `Two identical ${PLAN.plan} servers at Akamai Cloud, ${RUN.vcpus} dedicated vCPUs and ${RAM_GB} GB each, the same CPU. `
        + `The same ten rows, the same load, ${DATE}. Each product installed the fastest way its own docs give.`,
    vs: NAME,
    duels: [
        duel('fa-gauge-high', 'Read a whole table', 'requests a second, PostgreSQL', 'more', GET_ALL.us.rps, GET_ALL.them.rps, n, 'more'),
        duel('fa-stopwatch', '99 % of answers within', 'reading the whole table', 'less', GET_ALL.us.p99, GET_ALL.them.p99, ms, 'quicker'),
        duel('fa-microchip', 'CPU for each answer', 'the whole server, reading the table', 'less', GET_ALL.us.cpuMs, GET_ALL.them.cpuMs, value => `${two(value)} ms`, 'less'),
        duel('fa-memory', 'Memory at rest', 'API Maker or Directus itself', 'less', AM_PG.product[0], DX_PG.product[0], mb, 'less'),
        duel('fa-weight-hanging', 'Memory under load', 'the same process, at its most', 'less', AM_PG.product[1], DX_PG.product[1], mb, 'less'),
        duel('fa-download', 'Install', 'from the first download to the first answer', 'less', AM.installSeconds, DX.installSeconds, minutes, 'sooner'),
        duel('fa-rotate-right', 'Restart', 'to the first answer of ten rows', 'less', RESTART.us, RESTART.them, span, 'sooner'),
        duel('fa-hard-drive', 'Disk used by the install', 'programs and Docker images', 'less', AM.diskMB, DX.diskMB, gb, 'less'),
    ],
    note: `${Errors} : ${n(AM.requests)} requests to API Maker, ${n(DX.requests)} to Directus. Directus had the fastest of `
        + `${DX.tries.length} sets of settings from its docs, API Maker the defaults of its installer. Caddy, in front of Directus, `
        + `held ${mb(CADDY_MB[0])} more at rest.`,
};

const METRICS: TopicMetric[] = [
    { label: 'Answers a second', unit: '/s', better: 'more', digits: 0 },
    { label: '99 % answered within', unit: 'ms', better: 'less', digits: 0 },
    { label: 'CPU for each answer', unit: 'ms', better: 'less', digits: 2 },
];
const SPEED_METRICS = METRICS.slice(0, 2);

const values = (item: DxResult) => [item.rps, item.p99, item.cpuMs];

// The APIs of the race : a group a kind of request, the same for every database
const RACE_GROUPS: { title: string; text: string; rows: [label: string, key: string][] }[] = [
    {
        title: 'Read a whole table',
        text: 'Ten customers of nine columns. The hook keeps only the rows of the user’s country : a pre hook in API Maker, '
            + 'a filter hook (items.query) in Directus.',
        rows: [['Public', 'get-all-public'], ['Signed in', 'get-all-token'], ['Signed in, a hook keeps the user’s rows', 'hook-token']],
    },
    { title: 'Read one row', text: 'One customer, by its id.', rows: [['Public', 'get-by-id-public'], ['Signed in', 'get-by-id-token']] },
    { title: 'Filter, sort and pick fields', text: 'A filter, a sort, a limit and the fields to send, in the URL.', rows: [['Public', 'query-public']] },
    {
        title: 'Write one row',
        text: 'Both answer the saved row. Directus’s activity and revision tracking was off on the table, so both write one row.',
        rows: [['Insert', 'insert-public']],
    },
    {
        title: 'Your own code, reading the table',
        text: 'API Maker : a custom API in TypeScript, run inside its process. Directus : an endpoint extension.',
        rows: [['Public', 'custom-db-public']],
    },
    {
        title: 'Cached answers',
        text: 'API Maker : caching on for the table, kept in Redis and cleared when a row changes through API Maker. '
            + 'Directus : its data cache on (CACHE_ENABLED), kept in its memory.',
        rows: [['Whole table, public', 'get-all-cached-public'], ['Whole table, signed in', 'get-all-cached-token'], ['One row, public', 'get-by-id-cached-public']],
    },
];

// A MongoDB collection is a table of the other databases
const inWords = (text: string, db: typeof DBS[number]) => text.replace(/\btable\b/g, db.rows);

function raceGroups(db: typeof DBS[number]): TopicRaceGroup[] {
    return RACE_GROUPS.map(group => ({
        set: db.name,
        title: inWords(group.title, db),
        text: hasDx(db.key, group.rows[0][1]) ? inWords(group.text, db) : undefined,
        rows: group.rows.map(([label, key]): TopicRaceRow => (hasDx(db.key, key)
            ? { label: inWords(label, db), us: values(am(db.key, key)), them: values(dx(db.key, key)) }
            : { label: inWords(label, db), us: values(am(db.key, key)), missing: `${NAME} has no ${db.name}` })),
    }));
}

const CACHED = AM.results.filter(item => item.key.includes('cached'));
const NO_DB = { us: am('none', 'custom-no-db'), them: dx('none', 'custom-no-db') };

const RACE: TopicSection = {
    kind: 'race',
    id: 'api-by-api',
    nav: { label: 'API by API', icon: 'fa-chart-simple' },
    title: 'API by',
    accent: 'API',
    intro: `Pick a database. Each bar is the median of ${RUN.rounds} rounds of ${RUN.duration} seconds with ${RUN.connections} connections. `
        + 'Switch between the answers a second, the time 99 % of them took, and the CPU each one cost the server.',
    vs: NAME,
    metrics: METRICS,
    sets: DBS.map(db => ({ label: db.name, logo: db.logo })),
    groups: [
        ...DBS.flatMap(raceGroups),
        {
            title: 'Your own code, no database',
            text: 'The same on every database : a custom API, or an endpoint extension, which answers a short message.',
            rows: [{ label: 'Public', us: values(NO_DB.us), them: values(NO_DB.them) }],
        },
    ],
    note: `${Errors}. On its cached reads, the load generator of API Maker was ${min(CACHED.map(item => item.loadgenBusyPercent))} % to `
        + `${max(CACHED.map(item => item.loadgenBusyPercent))} % busy and held those numbers back a little : see Good to know.`,
};

// The road of one request, and the share of the 2 vCPUs each part took
const APP: TopicHop = { icon: 'fa-mobile-screen', name: 'Your app', text: 'Sends the request' };
const PG = dbVersion('postgres');

const PATHS: TopicSection = {
    kind: 'paths',
    id: 'why-the-gap',
    nav: { label: 'Why the gap', icon: 'fa-route' },
    title: 'Why the',
    accent: 'gap',
    intro: `The road of one request that reads the whole table of ${PG}. Under each part : its share of the ${RUN.vcpus} vCPUs under load.`,
    paths: [
        {
            name: 'API Maker',
            cost: `${two(GET_ALL.us.cpuMs)} ms`,
            costLabel: 'of CPU for each read',
            hops: [
                APP,
                { icon: 'fa-bolt', name: 'API Maker', text: 'Its web server, the access checks and the query, in one process', cpu: vcpu(GET_ALL.us.parts.product), logo: 'api-maker' },
                { icon: 'fa-database', name: PG, text: 'Reads the rows', cpu: vcpu(GET_ALL.us.parts.database), box: true, logo: 'postgresql' },
            ],
        },
        {
            name: NAME,
            cost: `${two(GET_ALL.them.cpuMs)} ms`,
            costLabel: 'of CPU for each read',
            hops: [
                APP,
                { icon: 'fa-shuffle', name: 'Caddy', text: 'The web server in front : passes the request on', cpu: vcpu(GET_ALL.them.parts.proxy) },
                { icon: 'fa-feather', name: 'Directus', text: 'Checks access and builds the query, in JavaScript on one thread', cpu: vcpu(GET_ALL.them.parts.product), box: true },
                { icon: 'fa-database', name: PG, text: 'Reads the rows', cpu: vcpu(GET_ALL.them.parts.database), box: true, logo: 'postgresql' },
            ],
        },
    ],
    note: `On the API Maker server the database did more of the work : ${vcpu(GET_ALL.us.parts.database)} beside API Maker’s `
        + `${vcpu(GET_ALL.us.parts.product)}. Directus spent its time before the database : its process used ${vcpu(GET_ALL.them.parts.product)}, `
        + `about one of the ${RUN.vcpus}, while PostgreSQL used ${vcpu(GET_ALL.them.parts.database)}. With no request at all both servers `
        + `were close to idle : ${one(AM_PG.idleBusyPercent)} % of the CPU on the API Maker server, ${one(DX_PG.idleBusyPercent)} % on the `
        + 'Directus server.',
};

const atRest = (pair: [number, number] | null) => pair?.[0] ?? 0;
const AM_PARTS = [
    { name: 'API Maker', role: 'APIs, web server and access', mb: AM_PG.product[0], tone: 0 },
    { name: PG, role: 'database', mb: AM_PG.database[0], tone: 1 },
    { name: 'Redis', role: 'cache', mb: atRest(AM_PG.redis), tone: 2 },
];
const DX_PARTS = [
    { name: 'Directus', role: 'APIs and access', mb: DX_PG.product[0], tone: 3 },
    // Amber : the red of Redis is on the other side
    { name: 'Caddy', role: 'web server in front', mb: CADDY_MB[0], tone: 4 },
    { name: PG, role: 'database', mb: DX_PG.database[0], tone: 1 },
];
const total = (parts: { mb: number }[]) => mb(parts.reduce((sum, part) => sum + part.mb, 0));
const NO_SWAP = [...AM.memory, ...DX.memory].every(item => item.swapMaxMB === 0) ? ' Neither server used its swap.' : '';

const MEMORY: TopicSection = {
    kind: 'blocks',
    id: 'memory',
    nav: { label: 'Memory', icon: 'fa-memory' },
    title: 'Memory,',
    accent: 'part by part',
    intro: `What each part of the servers held at rest with ${PG}, a minute after a restart, with no request. Each square is 10 MB.`,
    unit: 10,
    sides: [
        { name: 'API Maker', total: total(AM_PARTS), parts: AM_PARTS },
        { name: NAME, total: total(DX_PARTS), parts: DX_PARTS },
    ],
    note: `The whole server, Ubuntu included : ${mb(AM_PG.server[0])} for API Maker, ${mb(DX_PG.server[0])} for Directus. Under load `
        + `API Maker held ${mb(AM_PG.product[1])} at most, Directus ${mb(DX_PG.product[1])}. With MySQL : ${mb(AM_MY.product[0])} against `
        + `${mb(DX_MY.product[0])} at rest. With two processes, Directus alone held up to ${mb(max(TWO.map(item => item.directusPeakMB)))}.${NO_SWAP}`,
};

const sweepOf = (connections: number) => DX.sweep.find(item => item.connections === connections) ?? fail(`Directus has no run with ${connections} connections`);
const sweepErrors = [...AM.sweep, ...DX.sweep].reduce((sum, item) => sum + item.errors, 0);
const LAST = AM.sweep[AM.sweep.length - 1];

const SWEEP: TopicSection = {
    kind: 'race',
    title: 'More',
    accent: 'connections',
    intro: `Reading the whole table of ${PG}, public : one run of ${RUN.duration} seconds for each number of connections at once.`,
    vs: NAME,
    metrics: SPEED_METRICS,
    groups: [{
        title: 'Connections at once',
        rows: AM.sweep.map(item => ({
            label: `${item.connections} connections`,
            us: [item.rps, item.p99],
            them: [sweepOf(item.connections).rps, sweepOf(item.connections).p99],
        })),
    }],
    note: `${sweepErrors === 0 ? 'No errors at any number of connections.' : `${n(sweepErrors)} errors in all.`} With ${LAST.connections} at once, `
        + `99 % of the answers came within ${ms(LAST.p99)} on API Maker and ${span(sweepOf(LAST.connections).p99)} on Directus.`,
};

const TRIES: TopicSection = {
    kind: 'tries',
    id: 'fair-settings',
    nav: { label: 'Fair settings', icon: 'fa-sliders' },
    title: 'Directus got its',
    accent: 'best settings',
    intro: `Before the measured runs we tried ${DX.tries.length} sets of Directus settings, every one from its docs, and kept the fastest `
        + `for every test. Get all on ${PG}, data cache off, ${TRY_ROUNDS} rounds of ${RUN.duration} seconds.`,
    vs: NAME,
    measures: [
        { label: 'Get all, public', unit: '/s', better: 'more', digits: 0 },
        { label: 'Get all, signed in', unit: '/s', better: 'more', digits: 0 },
    ],
    tries: DX.tries.map(item => ({
        label: TRY_LABELS[item.key] ?? fail(`no words for the settings ${item.key}`),
        chips: settingsOf(item),
        values: [item.public.rps, item.token.rps],
        text: `Server ${pct(item.busyPercent)} busy · Directus ${item.directusCpu.toFixed(1)} vCPU`,
        kept: item.key === DX.kept,
    })),
    us: {
        label: 'API Maker, the defaults of its installer',
        values: [GET_ALL.us.rps, am('postgres', 'get-all-token').rps],
        text: `${times(GET_ALL.us.rps, KEPT.public.rps)} the fastest settings of Directus`,
    },
    note: `CACHE_SCHEMA_FREEZE_ENABLED made the biggest difference : it is off by default, and on it gave `
        + `${times(FROZEN.public.rps, OFFICIAL.public.rps)} the answers. A Directus process runs its JavaScript on one thread, so it used about `
        + `one of the ${RUN.vcpus} vCPUs. Two processes kept the server ${pct(min(TWO.map(item => item.busyPercent)))} to `
        + `${pct(max(TWO.map(item => item.busyPercent)))} busy, and still answered fewer requests than one.`,
};

const INSTALL: TopicSection = {
    kind: 'code',
    id: 'install',
    nav: { label: 'Install', icon: 'fa-download' },
    title: 'Install,',
    accent: 'side by side',
    intro: `Each the fastest way its own docs give, at its latest version : API Maker ${AM.version}, Directus ${DX.version}. Both started at `
        + `the same second : ${minutes(AM.installSeconds)} against ${minutes(DX.installSeconds)} to the first answer.`,
    snippets: [
        {
            title: 'API Maker : one line, no setting',
            file: 'api-maker-server.sh',
            code: 'curl -fsSL https://apimaker.dev/v4/install.sh | bash',
            note: 'Its own data goes into SQLite inside API Maker. Its built-in web server answers the APIs on port 8080.',
        },
        {
            title: 'Directus : Docker, Caddy, then the Compose file of its docs',
            file: 'directus-server.sh',
            code: [
                'curl -fsSL https://get.docker.com | sh',
                'apt-get install -y debian-keyring debian-archive-keyring apt-transport-https curl',
                'curl -1sLf \'https://dl.cloudsmith.io/public/caddy/stable/gpg.key\' \\',
                '  | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg',
                'curl -1sLf \'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt\' \\',
                '  > /etc/apt/sources.list.d/caddy-stable.list',
                'apt-get update && apt-get install -y caddy',
                'docker compose up -d database cache     # PostgreSQL and Redis first',
                'docker compose up -d directus           # once PostgreSQL answers',
            ].join('\n'),
            note: 'Directus keeps its own tables in a database, so its install needs one : its Compose file brings PostgreSQL and Redis.',
        },
        {
            title: 'Caddy, in front of Directus',
            file: 'Caddyfile',
            code: [
                ':80 {',
                '\treverse_proxy 127.0.0.1:8055 {',
                '\t\ttransport http {',
                '\t\t\tkeepalive_idle_conns 1024',
                '\t\t\tkeepalive_idle_conns_per_host 1024',
                '\t\t}',
                '\t}',
                '}',
            ].join('\n'),
            note: 'One change from its default : it keeps up to 1,024 idle connections to Directus instead of 32, so 100 clients do not '
                + 'open new ones all the time.',
        },
    ],
    note: `Disk used by the install : ${gb(AM.diskMB)} for API Maker, ${gb(DX.diskMB)} for Directus. The installer of API Maker also made a `
        + `swap file of ${(AM.swapFileMB / 1000).toFixed(1)} GB, left out of that number.`,
};

const METHOD: TopicSection = {
    kind: 'specs',
    id: 'how-we-tested',
    nav: { label: 'How we tested', icon: 'fa-flask' },
    title: 'How we',
    accent: 'tested',
    intro: 'Same servers, same data, same load. Only the database under test ran during its runs.',
    specs: [
        { icon: 'fa-server', label: 'Servers', value: `4 × ${PLAN.plan} at Akamai Cloud : ${RUN.vcpus} dedicated vCPUs, ${RAM_GB} GB of RAM, $${PLAN.price} a month each` },
        { icon: 'fa-microchip', label: 'CPU', value: `${RUN.cpu} on all four, one thread a core` },
        { icon: 'fa-location-dot', label: 'Region', value: `${REGION}, on the private network of the data centre` },
        { icon: 'fa-terminal', label: 'System', value: `${RUN.os}, Linux ${RUN.kernel}, Docker ${RUN.docker}` },
        { icon: 'fa-cube', label: 'API Maker server', value: `API Maker ${AM.version}, built as Enterprise, its own data in SQLite, Redis for its cache. Its built-in web server in front` },
        { icon: 'fa-cubes', label: 'Directus server', value: `Directus ${DX.version} on Node.js ${DX.node}, from the Docker Compose file of its docs. Caddy ${DX.caddy} in front` },
        { icon: 'fa-database', label: 'Databases', value: `${listOf(DB_NAMES)} : the official images, one at a time. ${listOf(AM_ONLY.map(db => db.name))} on API Maker only : Directus does not support it` },
        { icon: 'fa-table', label: 'Data', value: 'The same ten customers of nine columns, in tables made by the same SQL' },
        { icon: 'fa-key', label: 'Signed in', value: 'API Maker : an API user’s token and a user’s token. Directus : the user’s access token from /auth/login. New for every run' },
        { icon: 'fa-bolt', label: 'Load', value: `autocannon ${RUN.autocannon} on Node.js ${RUN.node}, ${RUN.workers} worker threads, from a load generator of the same plan for each server, plain HTTP` },
        { icon: 'fa-sliders', label: 'Settings', value: `API Maker : the defaults of its installer. Directus : the fastest of ${DX.tries.length} sets of settings from its docs` },
        { icon: 'fa-calendar-day', label: 'Date', value: DATE },
    ],
    steps: [
        { title: 'The same start', text: 'Both installs began at the same second on fresh servers, each timed from its first download to its first answer.' },
        { title: 'Quiet servers', text: 'The periodic jobs of Ubuntu were stopped on all four servers. The firewall let in SSH and the server’s own load generator, nothing else.' },
        { title: 'The same data and rules', text: 'Ten rows in each database. Public reads, signed-in reads, a hook that keeps only the rows of the user’s country, inserts and custom code.' },
        { title: 'Every API checked', text: 'Each answer was checked before the load : ten rows, five rows, one row, the saved row, the message. A user of another country got no rows.' },
        { title: 'Directus at its best', text: `${DX.tries.length} sets of Directus settings were tried first. The fastest one ran every measured test.` },
        {
            title: 'The measured runs',
            text: `A restart, a minute at rest, then each API for ${RUN.duration} seconds with ${RUN.connections} connections, ${RUN.rounds} times, after `
                + `a ${RUN.warmup}-second warm-up. A sampler wrote the CPU and memory of every process each second.`,
        },
        { title: 'Collected, then deleted', text: 'Every file was copied off the servers and checked. Then the four servers were deleted.' },
    ],
};

// How far apart the rounds of an API were, in % of its median round
const spread = (item: DxResult) => ((max(item.rounds) - min(item.rounds)) / median(item.rounds)) * 100;
const KERNEL_SWEEP = DX.kernel.sweep[DX.kernel.sweep.length - 1];
const CHECK = AM.cachedCheck.find(item => item.key === 'get-by-id-cached-public') ?? fail('no check of the cached reads');
const AM_BUSY = AM.results.filter(item => !item.key.includes('cached')).map(item => item.busyPercent);

const NOTES: TopicSection = {
    kind: 'list',
    id: 'good-to-know',
    title: 'Good to',
    accent: 'know',
    items: [
        'HTTPS was not measured : both answered plain HTTP on the private network. In production the built-in web server of API Maker '
            + 'ends TLS itself ; Directus needs its proxy for it.',
        'The installer of API Maker tunes the kernel for many connections and adds a swap file ; the Directus server kept Ubuntu’s defaults. '
            + `After the runs Directus got the same kernel settings and ran again : ${listOf(DX.kernel.getAllPublic.map(n))} requests a second `
            + `for a whole table (${n(GET_ALL.them.rps)} before), ${n(KERNEL_SWEEP.rps)} with ${KERNEL_SWEEP.connections} connections `
            + `(${n(sweepOf(KERNEL_SWEEP.connections).rps)} before). No change beyond the noise.`,
        'Directus records an activity row and a revision for each insert by default. We turned that off on the benchmark tables, so both '
            + 'products wrote one row a request. With its default, a Directus insert does more work than measured here.',
        `On every API but the cached reads, the API Maker server itself was the limit : ${pct(min(AM_BUSY))} to ${pct(max(AM_BUSY))} busy. `
            + `On its cached reads its load generator was the limit : from both load generators at once, a cached read by id gave `
            + `${n(CHECK.two.reduce((sum, value) => sum + value, 0))} answers a second, not ${n(CHECK.one)}. The tables keep the numbers of one `
            + `load generator. The load generator of Directus was never more than ${pct(max(DX.results.map(item => item.loadgenBusyPercent)))} busy.`,
        `The ${RUN.rounds} rounds of an API differed by ${pct(median(AM.results.map(spread)))} in the middle case on API Maker, `
            + `${pct(max(AM.results.map(spread)))} at most ; by ${pct(median(DX.results.map(spread)))} on Directus, ${pct(max(DX.results.map(spread)))} at most.`,
        'Directus ran on its Core tier, and API Maker without a license key.',
        'The benchmark pages of API Maker were measured with version 4.0.0, on other servers and from bigger load generators : their '
            + 'numbers are not the ones of this page.',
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
            title: 'Directus : the settings of the measured runs',
            file: 'directus.env',
            code: [
                `PM2_INSTANCES=${KEPT.processes}`,
                `LOG_LEVEL=${KEPT.logLevel}`,
                `CACHE_STORE=${KEPT.store}`,
                `CACHE_SCHEMA_FREEZE_ENABLED=${KEPT.frozen}`,
            ].join('\n'),
            note: 'Its cached APIs ran in a block of their own, with CACHE_ENABLED=true.',
        },
        {
            title: 'The load : reading the whole table',
            file: 'load-generator.sh',
            code: [
                '# API Maker : its built-in web server',
                `autocannon -c ${RUN.connections} -d ${RUN.duration} -w ${RUN.workers} "http://<api-maker-server>:8080/api/schema/bench/postgres/am_bench/public.customers_public"`,
                '# Directus : through Caddy',
                `autocannon -c ${RUN.connections} -d ${RUN.duration} -w ${RUN.workers} "http://<directus-server>/items/customers_public"`,
            ].join('\n'),
            note: 'Each load generator sends its requests to its own server only, over the private network.',
        },
    ],
};

const OUTPUT: TopicSection = {
    kind: 'code',
    title: 'The raw',
    accent: 'output',
    intro: `Reading the whole table of ${PG} : the median round of each, as autocannon printed it.`,
    snippets: [
        { title: 'API Maker', file: 'autocannon.txt', code: AM.output, lang: 'text' },
        { title: 'Directus', file: 'autocannon.txt', code: DX.output, lang: 'text' },
    ],
};

export const DIRECTUS_BENCH = {
    headline: HEADLINE,
    race: RACE,
    paths: PATHS,
    memory: MEMORY,
    sweep: SWEEP,
    tries: TRIES,
    install: INSTALL,
    method: METHOD,
    notes: NOTES,
    runIt: RUN_IT,
    output: OUTPUT,
};

// The restart of each, for the table of features
export const DIRECTUS_RESTART = {
    us: 'Under 0.1 second, measured on this page',
    them: `About ${Math.round(RESTART.them / 1000)} seconds, measured on this page`,
};

export const DIRECTUS_BENCH_WHY: [icon: string, title: string, text: string] = ['fa-gauge-high', 'Faster on the same server',
    `${LOW} to ${HIGH} times the requests a second of Directus on every API both serve, with ${mb(AM_PG.product[0])} of memory at rest `
    + `against ${mb(DX_PG.product[0])}.`];

export const DIRECTUS_BENCH_FAQS: { q: string; a: string }[] = [
    {
        q: 'Is API Maker faster than Directus?',
        a: `On two identical ${RUN.vcpus} vCPU servers with the same rows, API Maker answered ${LOW} to ${HIGH} times as many requests a second `
            + `on every API both of them serve : ${n(GET_ALL.us.rps)} against ${n(GET_ALL.them.rps)} for a whole table of PostgreSQL, `
            + `${n(GET_ALL_MYSQL.us.rps)} against ${n(GET_ALL_MYSQL.them.rps)} on MySQL.`,
    },
    {
        q: 'Why is the gap so large?',
        a: `A Directus process runs its JavaScript on one thread : it used about one of the ${RUN.vcpus} vCPUs, ${two(GET_ALL.them.cpuMs)} ms of CPU `
            + `for each read, while PostgreSQL waited. API Maker is one Rust process which uses every core : ${two(GET_ALL.us.cpuMs)} ms of CPU `
            + 'a read, and the database did more of the work.',
    },
    {
        q: 'Did Directus get fair settings?',
        a: `Its best. We tried ${DX.tries.length} sets of settings from its docs and kept the fastest : ${n(KEPT.public.rps)} requests a second, `
            + `against ${n(OFFICIAL.public.rps)} with the settings of its official Docker Compose example. API Maker kept the defaults of its installer.`,
    },
    {
        q: 'Does Directus work with MongoDB?',
        a: `No, Directus works on SQL databases. API Maker gives MongoDB the same APIs as SQL : on the same server it read a whole collection `
            + `${n(MONGO_GET_ALL.rps)} times a second.`,
    },
    {
        q: 'How much memory do they need?',
        a: `At rest, ${mb(AM_PG.product[0])} for the API Maker process and ${mb(DX_PG.product[0])} for Directus, plus ${mb(CADDY_MB[0])} for `
            + `Caddy in front of it. Under load, ${mb(AM_PG.product[1])} against ${mb(DX_PG.product[1])}.`,
    },
    {
        q: 'Can I run this benchmark myself?',
        a: `Yes. The installs, the settings of Directus and the load are on this page, and the ten rows are public. Four ${PLAN.plan} servers `
            + 'for an hour cost less than one dollar.',
    },
];

// The benchmark as data, for search engines and AI assistants
export const DIRECTUS_BENCH_DATASET: Record<string, unknown> = {
    '@type': 'Dataset',
    '@id': `${PAGE}#benchmark`,
    name: `API Maker vs Directus benchmark, ${DATE}`,
    description: `API Maker ${AM.version} and Directus ${DX.version} on two identical ${PLAN.plan} servers (${RUN.vcpus} vCPUs, ${RAM_GB} GB, `
        + `${RUN.cpu}), with the same rows in PostgreSQL and MySQL, and MongoDB on API Maker : requests a second, p99 latency and CPU of `
        + `${AM.results.length + DX.results.length} measured APIs, memory of every process, install and restart times, and the Directus settings tried.`,
    url: `${PAGE}#benchmark`,
    datePublished: RUN.date,
    creator: { '@id': 'https://apimaker.dev/#organization' },
    isAccessibleForFree: true,
    keywords: ['API Maker', 'Directus', 'benchmark', 'PostgreSQL', 'MySQL', 'MongoDB', 'REST API', 'headless CMS', 'self-hosted'],
    measurementTechnique: `autocannon ${RUN.autocannon}, ${RUN.connections} connections, ${RUN.duration} s, ${RUN.rounds} rounds, plain HTTP`,
    variableMeasured: ['Requests per second', 'p99 latency', 'CPU per request', 'Memory at rest', 'Memory under load', 'Install time', 'Restart time'],
    distribution: [{ '@type': 'DataDownload', encodingFormat: 'text/markdown', contentUrl: `${PAGE}.md` }],
};
