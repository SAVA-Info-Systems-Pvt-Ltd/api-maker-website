import { BENCH_SERVERS } from '../shared/benchmark-data';
import { VS_HASURA as RUN, type VsHasuraResult, type VsHasuraSide } from '../shared/hasura-benchmark-data';
import type { TopicBlockSide, TopicDuel, TopicFigure, TopicHop, TopicLogo, TopicMeasure, TopicRaceRow, TopicSection } from './topic-page.types';

/*
 * The benchmark of the page API Maker vs Hasura (/compare/hasura) : one server, API Maker measured first, then the same
 * server rebuilt blank for Hasura v2 and the Hasura v3 engine. The same rows in PostgreSQL and MongoDB, the same load.
 * Every number comes from src/app/shared/hasura-benchmark-data.ts, which the run writes
 * (bench_api_maker_vs_hasura/scripts/website_data.py) : never type one here.
 * The words follow the report of the run : internal/SEO/comparisions/api_maker_vs_hasura.md
 */

const AM = RUN.apiMaker;
const V2 = RUN.hasuraV2;
const V3 = RUN.hasuraV3;
const V2_NAME = 'Hasura v2';
const V3_NAME = 'Hasura v3';
const PAGE = 'https://apimaker.dev/compare/hasura';
const DATASET = 'https://apimaker.dev/json/benchmark_dataset.json';

function find<T extends { key: string }>(list: T[], key: string, who: string): T {
    const item = list.find(entry => entry.key === key);
    if (!item) throw new Error(`hasura-benchmark.content.ts : no ${key} for ${who} in the run`);
    return item;
}

const am = (key: string) => find(AM.results, key, 'API Maker');
const v2 = (key: string) => find(V2.results, key, V2_NAME);
const v3 = (key: string) => find(V3.results, key, V3_NAME);
const part = (side: VsHasuraSide, key: string) => find(side.parts, key, 'a part');

// How the numbers read
const n = (value: number) => Math.round(value).toLocaleString('en-US');
const one = (value: number) => value.toLocaleString('en-US', { maximumFractionDigits: 1 });
const ms = (value: number) => `${one(value)} ms`;
const cpuMs = (value: number) => `${value.toFixed(2)} ms`;
const mb = (value: number) => `${n(value)} MB`;
const secs = (value: number) => `${one(value)} s`;
// How many times as much : one decimal under 100
const x = (ratio: number) => (ratio >= 100 ? `${Math.round(ratio)}` : ratio.toFixed(1));
const times = (ratio: number) => `${x(ratio)}×`;
// Against one product or two : '5.8×', '4.8–7.5×'
function leads(ratios: number[]): string {
    const low = Math.min(...ratios);
    const high = Math.max(...ratios);
    return x(low) === x(high) ? `${x(low)}×` : `${x(low)}–${x(high)}×`;
}
const major = (version: string) => version.split('.')[0];

const DATE = new Date(`${RUN.date}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const RAM_GB = Math.round(RUN.ramMB / 1000);    // 3,915 MB usable of 4 GB
const PLAN = BENCH_SERVERS.find(server => server.kind === 'dedicated' && server.vcpus === RUN.vcpus && server.ramGB === RAM_GB);
if (!PLAN) throw new Error(`hasura-benchmark.content.ts : no dedicated server of ${RUN.vcpus} vCPU and ${RAM_GB} GB in the benchmarks`);
if (PLAN.price !== RUN.plan.price) throw new Error(`hasura-benchmark.content.ts : the plan costs $${PLAN.price} in benchmark-data.ts, $${RUN.plan.price} in the run`);
if (2 * PLAN.price / 720 >= 1) throw new Error('hasura-benchmark.content.ts : two servers for an hour cost a dollar or more now');

const GET_ALL = { us: am('postgres:get-all-public'), v2: v2('postgres:get-all-public'), v3: v3('postgres:get-all-public') };
const MONGO_GET_ALL = { us: am('mongodb:get-all-public'), v3: v3('mongodb:get-all-public') };

// The APIs that API Maker and a Hasura both serve : API Maker answered LOW to HIGH times as many requests a second
const PAIRED_V2 = ['postgres:get-all-public', 'postgres:get-all-auth', 'postgres:get-all-row-rule', 'postgres:get-by-id-public',
    'postgres:get-by-id-auth', 'postgres:insert-public', 'postgres:custom-db-public', 'postgres:custom-db-auth', 'none:custom-no-db'];
const PAIRED_V3 = ['postgres:get-all-public', 'postgres:get-all-auth', 'postgres:get-all-row-rule', 'postgres:get-by-id-public',
    'postgres:get-by-id-auth', 'postgres:insert-public', 'mongodb:get-all-public', 'mongodb:get-all-auth', 'mongodb:get-all-row-rule',
    'mongodb:get-by-id-public', 'mongodb:get-by-id-auth'];
const FACTORS = [...PAIRED_V2.map(key => am(key).rps / v2(key).rps), ...PAIRED_V3.map(key => am(key).rps / v3(key).rps)];
const LOW = x(Math.min(...FACTORS));
const HIGH = x(Math.max(...FACTORS));

// Memory at rest : the product, its proxy and its helpers (the databases were the same for all and are left out)
const restOf = (side: VsHasuraSide, keys: string[]) => keys.reduce((sum, key) => sum + part(side, key).restMB, 0);
const REST = {
    us: restOf(AM, ['api-maker', 'redis']),
    v2: restOf(V2, ['engine', 'caddy', 'action-handler']),
    v3: restOf(V3, ['engine', 'ndc-postgres', 'ndc-mongodb', 'caddy']),
};

// Every request of every run, the probes without the request log of Hasura v2 included
const NOLOG = RUN.hasuraV2NoLog;
const SIDES = [AM, V2, V3];
const REQUESTS = SIDES.reduce((sum, side) => sum + side.requests + side.sweepRequests, 0) + NOLOG.reduce((sum, run) => sum + run.requests, 0);
const FAILURES = SIDES.reduce((sum, side) => sum + side.failures + side.sweepFailures, 0) + NOLOG.reduce((sum, run) => sum + run.failures, 0);
const ERRORS = FAILURES === 0 ? '0 errors' : `${n(FAILURES)} errors`;
const LOADGEN = Math.max(...SIDES.map(side => side.loadgenBusyMaxPercent));

// ── The board of the page : speed, all on the same server ─────────────────────────────────────────────────────

const DIAL_MAX = Math.ceil((GET_ALL.us.rps * 1.15) / 1000) * 1000;

export const HASURA_SPEED: { us: { name: string; text: string; figure: TopicFigure }; them: { text: string; figure: TopicFigure; lead: string } } = {
    us: {
        name: 'API Maker',
        text: `On the same ${RUN.vcpus} vCPU server as Hasura, reading a whole table from PostgreSQL. ${ERRORS} in ${(REQUESTS / 1e6).toFixed(1)} million requests.`,
        figure: { kind: 'speed', low: GET_ALL.us.rps, high: GET_ALL.us.rps, max: DIAL_MAX, unit: 'answers a second' },
    },
    them: {
        text: `Hasura v2 answered ${n(GET_ALL.v2.rps)} a second and the v3 engine ${n(GET_ALL.v3.rps)}, on the same server with the same rows.`,
        figure: { kind: 'speed', low: GET_ALL.v2.rps, high: GET_ALL.v3.rps, max: DIAL_MAX, unit: 'answers a second' },
        lead: `${leads([GET_ALL.us.rps / GET_ALL.v3.rps, GET_ALL.us.rps / GET_ALL.v2.rps])} faster`,
    },
};

// ── What the hero and the search engines read ───────────────────────────────────────────────────────────────

export const HASURA_BENCH_ANSWER = `On the same ${RUN.vcpus} vCPU server it answered ${x(GET_ALL.us.rps / GET_ALL.v2.rps)} times as many requests a second `
    + `as Hasura v2 and ${x(GET_ALL.us.rps / GET_ALL.v3.rps)} times as many as the Hasura v3 engine, with ${mb(REST.us)} of memory at rest `
    + `against ${mb(REST.v2)} for Hasura v2.`;

export const HASURA_BENCH_META = `API Maker vs Hasura on one server : ${leads([GET_ALL.us.rps / GET_ALL.v3.rps, GET_ALL.us.rps / GET_ALL.v2.rps])} the requests `
    + `a second, ${leads([REST.v3 / REST.us, REST.v2 / REST.us])} less memory. Open source REST APIs on SQL and MongoDB.`;
if (HASURA_BENCH_META.length > 160) throw new Error(`hasura-benchmark.content.ts : the meta description has ${HASURA_BENCH_META.length} characters`);

// ── The sections ─────────────────────────────────────────────────────────────────────────────────────────────

// A value of a product, or why it has none
type Value = number | string;

const measure = (value: Value, show: (value: number) => string): TopicMeasure =>
    (typeof value === 'number' ? { value, text: show(value) } : { value: 0, text: value, none: true });

// API Maker, Hasura v2, Hasura v3. The badge : how many times API Maker leads the products which have a number, else `word` alone
function duel(icon: string, label: string, unit: string, better: 'more' | 'less', values: [number, Value, Value],
    show: (value: number) => string, word: string): TopicDuel {
    const [us, ...others] = values;
    const ratios = others.flatMap(value => (typeof value === 'number' ? [better === 'more' ? us / value : value / us] : []));
    return {
        icon,
        label,
        unit,
        better,
        us: measure(us, show),
        them: measure(others[0], show),
        also: [measure(others[1], show)],
        lead: ratios.length ? `${leads(ratios)} ${word}` : word,
    };
}

const NO_MONGODB_V2 = 'Not in open source v2';
const NO_CACHE_V2 = 'Hasura Cloud and Enterprise only';
const NO_CACHE_V3 = 'Not in the open source engine';
const NOT_MEASURED = 'Not measured';
const INSTALL = RUN.install;

const HEADLINE: TopicSection = {
    kind: 'duels',
    id: 'benchmark',
    nav: { label: 'Benchmark', icon: 'fa-gauge-high' },
    title: 'Measured on the',
    accent: 'same server',
    intro: `One ${PLAN.plan} server at Akamai Cloud, ${RUN.vcpus} dedicated vCPUs and ${RAM_GB} GB. API Maker first, then the same server `
        + `rebuilt blank for Hasura. The same ten rows in PostgreSQL and MongoDB, the same load. ${DATE}.`,
    vs: V2_NAME,
    also: [V3_NAME],
    duels: [
        duel('fa-gauge-high', 'Read a whole table', 'PostgreSQL, requests a second', 'more',
            [GET_ALL.us.rps, GET_ALL.v2.rps, GET_ALL.v3.rps], n, 'more'),
        duel('fa-leaf', 'Read from MongoDB', 'a whole collection, requests a second', 'more',
            [MONGO_GET_ALL.us.rps, NO_MONGODB_V2, MONGO_GET_ALL.v3.rps], n, 'more'),
        duel('fa-stopwatch', '99 % of answers within', 'reading the whole table, PostgreSQL', 'less',
            [GET_ALL.us.p99, GET_ALL.v2.p99, GET_ALL.v3.p99], ms, 'quicker'),
        duel('fa-pen-to-square', 'Write one row', 'PostgreSQL, requests a second', 'more',
            [am('postgres:insert-public').rps, v2('postgres:insert-public').rps, v3('postgres:insert-public').rps], n, 'more'),
        duel('fa-code', 'Your own code', 'reading the table, requests a second', 'more',
            [am('postgres:custom-db-public').rps, v2('postgres:custom-db-public').rps, NOT_MEASURED], n, 'more'),
        duel('fa-bolt', 'With caching on', 'a whole table, requests a second', 'more',
            [am('postgres:get-all-cached-public').rps, NO_CACHE_V2, NO_CACHE_V3], n, 'Only in API Maker'),
        duel('fa-memory', 'Memory at rest', 'the product, its proxy and its helpers', 'less',
            [REST.us, REST.v2, REST.v3], mb, 'less'),
        duel('fa-download', 'Install', 'from a fresh server to the first answer', 'less',
            [INSTALL.apiMakerSeconds, INSTALL.hasuraSeconds, 'Needs the DDN CLI and a Hasura account'], secs, 'sooner'),
    ],
    note: `${ERRORS} : ${n(REQUESTS)} requests in all, each answered with status 200 or 201, no timeout. Every answer was checked before `
        + `each run, and Hasura’s after each run too. The load generator was ${LOADGEN} % busy at most, so it was never the limit.`,
};

// A row of a race : requests a second and p99 of each product, or why one has none
const pair = (result: VsHasuraResult): number[] => [result.rps, result.p99];
const maybe = (side: VsHasuraSide, key: string) => side.results.find(result => result.key === key);

function row(label: string, key: string, why: { v2?: string; v3?: string } = {}): TopicRaceRow {
    const them = maybe(V2, key);
    const also = maybe(V3, key);
    return {
        label,
        us: pair(am(key)),
        them: them ? pair(them) : undefined,
        missing: them ? undefined : why.v2 ?? NOT_MEASURED,
        also: [also ? pair(also) : why.v3 ?? NOT_MEASURED],
    };
}

const METRICS = [
    { label: 'Answers a second', unit: '/s', better: 'more' as const },
    { label: '99 % answered within', unit: 'ms', better: 'less' as const },
];

// The switch of a race : the groups of one database at a time
const PG = 'PostgreSQL';
const MDB = 'MongoDB';
const SETS = [{ label: PG, logo: 'postgresql' as TopicLogo }, { label: MDB, logo: 'mongodb' as TopicLogo }];
const MONGO = { v2: NO_MONGODB_V2 };
const PG_CACHE = { v2: NO_CACHE_V2, v3: NO_CACHE_V3 };
const MONGO_CACHE = { v2: NO_MONGODB_V2, v3: NO_CACHE_V3 };

const RACE: TopicSection = {
    kind: 'race',
    id: 'api-by-api',
    nav: { label: 'API by API', icon: 'fa-chart-simple' },
    title: 'API by',
    accent: 'API',
    intro: `Each bar is the average of ${RUN.rounds} rounds of ${RUN.duration} seconds with ${RUN.connections} connections. `
        + 'Pick a database, then switch between the answers a second and the time 99 % of them took.',
    vs: V2_NAME,
    also: [V3_NAME],
    metrics: METRICS,
    sets: SETS,
    groups: [
        {
            set: PG,
            title: 'Read a whole table',
            text: 'Ten customers of nine columns. API Maker answers REST, Hasura answers GraphQL asking for the same nine columns. '
                + 'The row rule shows only the rows of the user’s country : a pre hook in API Maker, a permission filter in Hasura.',
            rows: [
                row('Public', 'postgres:get-all-public'),
                row('Signed in', 'postgres:get-all-auth'),
                row('Signed in, with a row rule', 'postgres:get-all-row-rule'),
                {
                    label: 'Public, Hasura v2 as a REST endpoint',
                    us: pair(GET_ALL.us),
                    them: pair(v2('postgres:rest-get-all-public')),
                    also: [NOT_MEASURED],
                },
            ],
        },
        {
            set: PG,
            title: 'Read one row',
            text: 'One customer, by its id.',
            rows: [row('Public', 'postgres:get-by-id-public'), row('Signed in', 'postgres:get-by-id-auth')],
        },
        {
            set: PG,
            title: 'Write one row',
            text: 'A new row with each request.',
            rows: [row('Insert', 'postgres:insert-public')],
        },
        {
            set: PG,
            title: 'Your own code',
            text: 'API Maker : a custom API in TypeScript, run inside its own process. Hasura v2 : an Action, a Node.js service of ours '
                + 'with a pg pool, which Hasura calls. The v3 engine was not measured here.',
            rows: [
                row('Reading the table, public', 'postgres:custom-db-public'),
                row('Reading the table, signed in', 'postgres:custom-db-auth'),
            ],
        },
        {
            set: PG,
            title: 'Only in API Maker',
            text: 'Hasura v2 caches answers on Hasura Cloud and Enterprise only, and the open source v3 engine has no cache. '
                + 'The sandbox runs code that needs Node.js : the Action of Hasura is above.',
            rows: [
                row('Cached, whole table', 'postgres:get-all-cached-public', PG_CACHE),
                row('Cached, whole table, signed in', 'postgres:get-all-cached-auth', PG_CACHE),
                row('Cached, one row', 'postgres:get-by-id-cached-public', PG_CACHE),
                row('Code in the sandbox (Node.js), reading the table', 'postgres:custom-db-sandbox', { v2: 'An Action, above' }),
            ],
        },
        {
            set: MDB,
            title: 'Read a whole collection',
            text: 'The same ten customers. Open source Hasura v2 has no MongoDB : its docs list it on Hasura Cloud and Self-Hosted '
                + 'Enterprise only. Hasura v3 reads it through its MongoDB connector.',
            rows: [
                row('Public', 'mongodb:get-all-public', MONGO),
                row('Signed in', 'mongodb:get-all-auth', MONGO),
                row('Signed in, with a row rule', 'mongodb:get-all-row-rule', MONGO),
            ],
        },
        {
            set: MDB,
            title: 'Read one document',
            text: 'One customer, by its id.',
            rows: [row('Public', 'mongodb:get-by-id-public', MONGO), row('Signed in', 'mongodb:get-by-id-auth', MONGO)],
        },
        {
            set: MDB,
            title: 'Write one document',
            text: 'The MongoDB connector of Hasura v3 makes no insert, update or delete.',
            rows: [row('Insert', 'mongodb:insert-public', { v2: NO_MONGODB_V2, v3: 'Its connector makes no insert' })],
        },
        {
            set: MDB,
            title: 'Your own code',
            text: 'API Maker : the same custom API in TypeScript, reading the collection inside its own process.',
            rows: [
                row('Reading the collection, public', 'mongodb:custom-db-public', MONGO),
                row('Reading the collection, signed in', 'mongodb:custom-db-auth', MONGO),
            ],
        },
        {
            set: MDB,
            title: 'Only in API Maker',
            text: 'Open source Hasura has no cache of answers. The sandbox runs code that needs Node.js.',
            rows: [
                row('Cached, whole collection', 'mongodb:get-all-cached-public', MONGO_CACHE),
                row('Cached, whole collection, signed in', 'mongodb:get-all-cached-auth', MONGO_CACHE),
                row('Cached, one document', 'mongodb:get-by-id-cached-public', MONGO_CACHE),
                row('Code in the sandbox (Node.js), reading the collection', 'mongodb:custom-db-sandbox', MONGO),
            ],
        },
        {
            title: 'Your own code, no database',
            text: 'Code that answers an object and reads no database : the same on every database. Hasura v2 : an Action.',
            rows: [
                row('In API Maker’s own process', 'none:custom-no-db'),
                row('In the sandbox (Node.js)', 'none:custom-no-db-sandbox', { v2: 'The Action, above' }),
            ],
        },
    ],
    note: 'Hasura answers a refused query with status 200 and a list of errors, which a load tool counts as a success. '
        + 'So its answers were read again after every run : none had an error.',
};

// The road of one read of the whole table : the CPU of each part under load, and of the whole server for each read
const GET_ALL_KEY = 'postgres:get-all-public';
const vcpu = (side: VsHasuraSide, key: string) => `${part(side, key).cpu.toFixed(2)} vCPU`;
const pgPerRead = (side: VsHasuraSide, rps: number) => ((part(side, 'postgres').cpu * 1000) / rps).toFixed(2);
const APP: TopicHop = { icon: 'fa-mobile-screen', name: 'Your app', text: 'Sends the request' };
const POSTGRES = (side: VsHasuraSide): TopicHop => ({
    icon: 'fa-database',
    name: `PostgreSQL ${major(RUN.versions['postgres'])}`,
    text: 'Reads the rows',
    cpu: vcpu(side, 'postgres'),
    box: true,
    logo: 'postgresql' as TopicLogo,
});
const CADDY = (side: VsHasuraSide): TopicHop => ({ icon: 'fa-shield-halved', name: 'Caddy', text: 'The proxy in front, for HTTPS', cpu: vcpu(side, 'caddy') });

const PATHS: TopicSection = {
    kind: 'paths',
    id: 'why-the-gap',
    nav: { label: 'Why the gap', icon: 'fa-route' },
    title: 'Why the',
    accent: 'gap',
    intro: `The road of one request that reads the whole table from PostgreSQL. Under each part : its share of the ${RUN.vcpus} vCPUs under load.`,
    paths: [
        {
            name: 'API Maker',
            cost: cpuMs(am(GET_ALL_KEY).cpuMs),
            costLabel: 'of CPU for each read',
            hops: [
                APP,
                { icon: 'fa-bolt', name: 'API Maker', text: 'Answers HTTP, checks access and reads, in one process', cpu: vcpu(AM, 'api-maker'), logo: 'api-maker' },
                POSTGRES(AM),
            ],
        },
        {
            name: V2_NAME,
            cost: cpuMs(v2(GET_ALL_KEY).cpuMs),
            costLabel: 'of CPU for each read',
            hops: [
                APP,
                CADDY(V2),
                { icon: 'fa-diagram-project', name: 'Hasura v2 engine', text: 'Checks the role, turns GraphQL into SQL', cpu: vcpu(V2, 'engine'), box: true },
                POSTGRES(V2),
            ],
        },
        {
            name: V3_NAME,
            cost: cpuMs(v3(GET_ALL_KEY).cpuMs),
            costLabel: 'of CPU for each read',
            hops: [
                APP,
                CADDY(V3),
                { icon: 'fa-diagram-project', name: 'Hasura v3 engine', text: 'Checks the role, plans the query', cpu: vcpu(V3, 'engine'), box: true },
                { icon: 'fa-plug', name: 'PostgreSQL connector', text: 'Turns the query into SQL', cpu: vcpu(V3, 'ndc-postgres'), box: true },
                POSTGRES(V3),
            ],
        },
    ],
    note: `PostgreSQL itself worked harder for Hasura : ${pgPerRead(V2, GET_ALL.v2.rps)} ms of CPU a request under Hasura v2, `
        + `${pgPerRead(V3, GET_ALL.v3.rps)} ms under v3, ${pgPerRead(AM, GET_ALL.us.rps)} ms under API Maker. The whole server was `
        + `${Math.round(GET_ALL.us.busyPercent)} % busy under API Maker, ${Math.round(GET_ALL.v2.busyPercent)} % under Hasura v2 and `
        + `${Math.round(GET_ALL.v3.busyPercent)} % under v3. Here Caddy only passed the requests on : in production it also does HTTPS, `
        + 'which API Maker’s web server does in its own process.',
};

// The parts of each server, in squares of memory : the name a reader knows, what it does, its color
const PART_INFO: Record<string, { name: string; role: string; tone: number }> = {
    'api-maker': { name: 'API Maker', role: 'APIs, web server, admin panel', tone: 0 },
    redis: { name: 'Redis', role: 'cache', tone: 2 },
    engine: { name: 'Engine', role: 'GraphQL', tone: 13 },
    caddy: { name: 'Caddy', role: 'proxy', tone: 9 },
    'action-handler': { name: 'Action service', role: 'your code, Node.js', tone: 4 },
    'ndc-postgres': { name: 'PostgreSQL connector', role: 'SQL', tone: 11 },
    'ndc-mongodb': { name: 'MongoDB connector', role: 'MongoDB', tone: 10 },
};

function blockSide(name: string, side: VsHasuraSide, keys: string[]): TopicBlockSide {
    const parts = keys.map(key => {
        const info = PART_INFO[key];
        if (!info) throw new Error(`hasura-benchmark.content.ts : no name for the part ${key}`);
        return { ...info, mb: part(side, key).restMB };
    });
    return { name, total: mb(parts.reduce((sum, item) => sum + item.mb, 0)), parts };
}

const QUICK = INSTALL.hasuraQuickStart;
const quick = (key: string) => mb(find(QUICK, key, 'the quick start').restMB);

const MEMORY: TopicSection = {
    kind: 'blocks',
    id: 'memory',
    nav: { label: 'Memory', icon: 'fa-memory' },
    title: 'Memory,',
    accent: 'part by part',
    intro: 'What each part held at rest, the minute after a fresh start. The databases were the same for both and are left out. '
        + 'Each square is 5 MB.',
    unit: 5,
    sides: [
        blockSide('API Maker', AM, ['api-maker', 'redis']),
        blockSide(V2_NAME, V2, ['engine', 'caddy', 'action-handler']),
        blockSide(V3_NAME, V3, ['engine', 'ndc-postgres', 'ndc-mongodb', 'caddy']),
    ],
    note: `Under load API Maker grew to ${mb(part(AM, 'api-maker').peakMB)} at most, the Hasura v2 engine to ${mb(part(V2, 'engine').peakMB)} `
        + `and the v3 engine to ${mb(part(V3, 'engine').peakMB)}. API Maker’s sandbox runs only while code needs Node.js : `
        + `${mb(part(AM, 'sandbox').peakMB)} at most. Hasura’s Docker Compose file, as installed, ran `
        + `${mb(QUICK.reduce((sum, item) => sum + item.restMB, 0))} : the engine ${quick('engine')}, its data connector agent `
        + `${quick('data-connector')}, its own PostgreSQL ${quick('postgres')} and Caddy ${quick('caddy')}.`,
};

// More connections at once : PostgreSQL for the three, MongoDB for API Maker and Hasura v3
function sweepOf(side: VsHasuraSide, db: string) {
    return side.sweeps.find(sweep => sweep.db === db)?.rows ?? [];
}

function sweepRows(db: string, v2Missing?: string): TopicRaceRow[] {
    return sweepOf(AM, db).map(item => {
        const them = sweepOf(V2, db).find(other => other.connections === item.connections);
        const also = sweepOf(V3, db).find(other => other.connections === item.connections);
        return {
            label: `${item.connections} connections`,
            us: [item.rps, item.p99],
            them: them ? [them.rps, them.p99] : undefined,
            missing: them ? undefined : v2Missing ?? NOT_MEASURED,
            also: [also ? [also.rps, also.p99] : NOT_MEASURED],
        };
    });
}

const SWEEP_FAILURES = SIDES.reduce((sum, side) => sum + side.sweepFailures, 0);
const MOST = sweepOf(AM, 'postgres')[sweepOf(AM, 'postgres').length - 1];
const mostOf = (side: VsHasuraSide) => sweepOf(side, 'postgres').find(item => item.connections === MOST.connections);

const SWEEP: TopicSection = {
    kind: 'race',
    id: 'connections',
    title: 'More',
    accent: 'connections',
    intro: `Reading the whole table or collection, public : one run of ${RUN.duration} seconds for each number of connections at once.`,
    vs: V2_NAME,
    also: [V3_NAME],
    metrics: METRICS,
    sets: SETS,
    groups: [
        { set: PG, title: 'Reading the whole table', rows: sweepRows('postgres') },
        { set: MDB, title: 'Reading the whole collection', rows: sweepRows('mongodb', NO_MONGODB_V2) },
    ],
    note: `${SWEEP_FAILURES === 0 ? 'No errors at any number of connections.' : `${n(SWEEP_FAILURES)} errors in all.`} With ${MOST.connections} `
        + `at once, 99 % of the answers came within ${ms(MOST.p99)} on API Maker, ${ms(mostOf(V2)?.p99 ?? 0)} on Hasura v2 and `
        + `${ms(mostOf(V3)?.p99 ?? 0)} on Hasura v3.`,
};

// Hasura v2 without its log of every request, and without Caddy : was it held back ?
const NOLOG_GET_ALL = find(NOLOG, 'postgres:get-all-public', 'Hasura v2 without its log');
const NOLOG_BY_ID = find(NOLOG, 'postgres:get-by-id-public', 'Hasura v2 without its log');
const PROBES = RUN.probes;

function fair(icon: string, label: string, unit: string, us: number, them: number): TopicDuel {
    return {
        icon,
        label,
        unit,
        better: 'more',
        us: { value: us, text: n(us) },
        them: { value: them, text: n(them) },
        lead: `${times(us / them)} more`,
    };
}

const HELD_BACK: TopicSection = {
    kind: 'duels',
    id: 'held-back',
    title: 'Was Hasura',
    accent: 'held back?',
    intro: 'We checked. By default Hasura v2 writes a log line for every request, and Caddy sits in front of it. '
        + 'Here it is without them, against API Maker as it ran above.',
    vs: V2_NAME,
    duels: [
        fair('fa-file-lines', 'No request log', 'a whole table, requests a second', GET_ALL.us.rps, NOLOG_GET_ALL.rps),
        fair('fa-file-circle-xmark', 'No request log, one row', 'one row by its id, requests a second', am('postgres:get-by-id-public').rps, NOLOG_BY_ID.rps),
        fair('fa-plug', 'No Caddy, no log', 'called on its own port, a 10 second probe', GET_ALL.us.rps, PROBES.direct),
    ],
    note: `Its connections to PostgreSQL were not the limit : ${PROBES.idleConnections} of its ${PROBES.connections} were idle under load. `
        + 'Its runtime used both vCPUs : the Hasura v2 image runs its engine with -N, a thread for each core. API Maker wrote no line '
        + 'per request, and its web server is part of its own process.',
};

const METHOD: TopicSection = {
    kind: 'specs',
    id: 'how-we-tested',
    nav: { label: 'How we tested', icon: 'fa-flask' },
    title: 'How we',
    accent: 'tested',
    intro: 'Each product installed its fastest way, then set up the way its docs advise for production. Everything else was the same.',
    specs: [
        { icon: 'fa-server', label: 'Server', value: `One ${PLAN.plan} (${RUN.plan.code}) at Akamai Cloud : ${RUN.vcpus} dedicated vCPUs, ${RAM_GB} GB of RAM, $${PLAN.price} a month` },
        { icon: 'fa-microchip', label: 'CPU', value: `${RUN.cpu}, the same host for both` },
        { icon: 'fa-location-dot', label: 'Region', value: `${RUN.plan.region}. The load generator in the same data centre, on its private network` },
        { icon: 'fa-terminal', label: 'System', value: `${RUN.os}, Linux ${RUN.kernel}, Docker ${RUN.docker}. The same kernel settings and swap for both` },
        { icon: 'fa-cube', label: 'API Maker', value: `API Maker ${AM.version}, built as Enterprise, its own data in SQLite, Redis ${RUN.versions['redis']} for its cache. Its built-in web server, no proxy` },
        { icon: 'fa-cubes', label: 'Hasura v2', value: `Hasura GraphQL Engine ${V2.version}, open source, behind Caddy ${RUN.versions['caddy']}. Console and dev mode off, JWT for signed-in users` },
        { icon: 'fa-cubes', label: 'Hasura v3', value: `The v3 engine ${V3.version} with its PostgreSQL connector ${RUN.versions['ndcPostgres']} and MongoDB connector ${RUN.versions['ndcMongodb']}, behind Caddy` },
        { icon: 'fa-database', label: 'Databases', value: `PostgreSQL ${RUN.versions['postgres']} and MongoDB ${RUN.versions['mongodb']}, official images, the same settings and the same ten rows for both` },
        { icon: 'fa-bolt', label: 'Load', value: `autocannon ${RUN.autocannon} on Node.js ${RUN.node}, ${RUN.workers} workers, from a second server of the same plan` },
        { icon: 'fa-network-wired', label: 'Network', value: 'Plain HTTP on the private network. Every container on the host network, so no Docker NAT in the way' },
        { icon: 'fa-check-double', label: 'Answers', value: 'Read and checked before every run. Hasura’s after every run too : a refused query still gets status 200' },
        { icon: 'fa-calendar-day', label: 'Date', value: DATE },
    ],
    steps: [
        { title: 'Two servers', text: `The server under test and the load generator, both ${PLAN.plan} in ${RUN.plan.region.split(',')[0]}.` },
        {
            title: 'API Maker first',
            text: 'Its installer, timed. PostgreSQL and MongoDB in Docker with the ten rows, then the APIs, users, cache, pre hook and custom '
                + 'APIs through its admin routes, closed again before the load.',
        },
        {
            title: 'Its runs',
            text: `${AM.results.length} APIs, ${RUN.rounds} rounds of ${RUN.duration} seconds each with ${RUN.connections} connections after a `
                + `${RUN.warmup}-second warm-up, then 10 to 400 connections.`,
        },
        { title: 'The same server, rebuilt', text: 'Blank again. Docker, Caddy and Hasura’s own Docker Compose file, timed. The same databases and rows.' },
        {
            title: 'Hasura v2, then v3',
            text: 'v2 set up through its metadata API : tables, permissions, Actions and a REST endpoint. Then the v3 engine and its two '
                + 'connectors, its OpenDD metadata written by hand.',
        },
        { title: 'Collected, then deleted', text: 'A sampler read the CPU and memory of every process each second. Both servers were deleted once their data was saved.' },
    ],
    note: 'Hasura’s documented way to build v3 metadata is its DDN CLI, which needs a Hasura account and its hosted build service. '
        + 'We wrote the same OpenDD metadata by hand from the schemas the connectors serve, and ran Hasura’s own open source engine image.',
};

const LIMITS: TopicSection = {
    kind: 'list',
    title: 'What it does',
    accent: 'not show',
    items: [
        'Plain HTTP on a private network. In production both sit behind HTTPS : API Maker’s web server does it itself, with kernel TLS ; Hasura needs its proxy for it.',
        'Small answers. Ten rows a request show what each product adds. Large answers and heavy queries spend more time in the database, the same for both.',
        `One server size : ${RUN.vcpus} dedicated vCPUs and ${RAM_GB} GB. The API Maker benchmarks show it from 1 to 8 vCPUs.`,
        'Hasura’s paid offers : Hasura Cloud, Enterprise and the DDN plans were not tested.',
    ],
};

const RUN_IT: TopicSection = {
    kind: 'code',
    id: 'run-it-yourself',
    title: 'Run it',
    accent: 'yourself',
    intro: `Two ${PLAN.plan} servers for an hour cost less than a dollar. The ten rows are public : ${DATASET}`,
    snippets: [
        {
            title: 'API Maker : one command on a fresh Ubuntu server',
            file: 'api-maker-server.sh',
            code: 'curl -fsSL https://apimaker.dev/v4/install.sh | sudo bash',
        },
        {
            title: 'Hasura v2 : Docker, Caddy, then its Docker Compose file',
            file: 'hasura-server.sh',
            code: [
                'curl -fsSL https://get.docker.com | sh',
                '# Caddy : add its apt repository (caddyserver.com/docs/install), then',
                'apt-get install -y caddy',
                'curl -fsSL https://raw.githubusercontent.com/hasura/graphql-engine/stable/install-manifests/docker-compose/docker-compose.yaml -o docker-compose.yml',
                'docker compose up -d',
            ].join('\n'),
        },
        {
            title: 'The load : the same table from both',
            file: 'load-generator.sh',
            code: [
                `npm install autocannon@${RUN.autocannon}`,
                '# API Maker : REST',
                `npx autocannon -c ${RUN.connections} -d ${RUN.duration} -w ${RUN.workers} "http://<server>:8080/api/schema/<api path>/<instance>/<database>/<table>"`,
                '# Hasura : the GraphQL query of the same nine columns',
                `npx autocannon -c ${RUN.connections} -d ${RUN.duration} -w ${RUN.workers} -m POST -H "content-type: application/json" \\`,
                '  -b \'{"query":"query { customers_public { customer_id first_name last_name phone last_update pincode shipping_id dob country } }"}\' \\',
                '  "http://<server>/v1/graphql"',
            ].join('\n'),
            note: 'API Maker answers the APIs on port 8080 of its built-in web server. Caddy answers on port 80 in front of Hasura.',
        },
    ],
};

export const HASURA_BENCH = {
    headline: HEADLINE,
    race: RACE,
    paths: PATHS,
    memory: MEMORY,
    sweep: SWEEP,
    heldBack: HELD_BACK,
    method: METHOD,
    limits: LIMITS,
    runIt: RUN_IT,
};

export const HASURA_BENCH_WHY: [icon: string, title: string, text: string] = ['fa-gauge-high', 'Faster on the same server',
    `${LOW} to ${HIGH} times the requests a second of Hasura on every API both serve, with ${mb(REST.us)} of memory at rest against ${mb(REST.v2)}.`];

export const HASURA_BENCH_FAQS: { q: string; a: string }[] = [
    {
        q: 'Is API Maker faster than Hasura?',
        a: `On the same ${RUN.vcpus} vCPU server, with the same rows, API Maker answered ${LOW} to ${HIGH} times as many requests a second as `
            + `Hasura on every API both serve : ${n(GET_ALL.us.rps)} a second for a whole PostgreSQL table, against ${n(GET_ALL.v2.rps)} `
            + `for Hasura v2 and ${n(GET_ALL.v3.rps)} for the v3 engine.`,
    },
    {
        q: 'Why is the gap so large?',
        a: 'A request to Hasura passes Caddy, then the engine, and on v3 a connector too, before PostgreSQL. API Maker answers HTTP itself, '
            + `in one process. For each read of the table the whole server spent ${cpuMs(am(GET_ALL_KEY).cpuMs)} of CPU under API Maker, `
            + `${cpuMs(v2(GET_ALL_KEY).cpuMs)} under Hasura v2 and ${cpuMs(v3(GET_ALL_KEY).cpuMs)} under v3.`,
    },
    {
        q: 'Was Hasura held back in this test?',
        a: `We checked. Without its log of every request, Hasura v2 answered ${n(NOLOG_GET_ALL.rps)} a second for a whole table. Called on `
            + `its own port, with no Caddy and no log, ${n(PROBES.direct)}. API Maker answered ${n(GET_ALL.us.rps)}. ${PROBES.idleConnections} of `
            + `Hasura’s ${PROBES.connections} database connections were idle under load, and its runtime used both vCPUs.`,
    },
    {
        q: 'Does Hasura support MongoDB?',
        a: 'Not open source Hasura v2 : its docs list MongoDB on Hasura Cloud and Self-Hosted Enterprise, for queries only. Hasura v3 reads '
            + `MongoDB through its connector, which makes no insert, update or delete. API Maker reads and writes MongoDB : here it read a `
            + `whole collection ${n(MONGO_GET_ALL.us.rps)} times a second, ${x(MONGO_GET_ALL.us.rps / MONGO_GET_ALL.v3.rps)} times as many as Hasura v3.`,
    },
    {
        q: 'Does Hasura cache answers?',
        a: 'Hasura v2 caches with @cached on Hasura Cloud Professional, Cloud Enterprise and Self-Hosted Enterprise only. The open source v3 '
            + `engine has no cache. API Maker caches in Redis with one switch per table : ${n(am('postgres:get-all-cached-public').rps)} answers `
            + 'a second for a whole table here.',
    },
    {
        q: 'How is a custom API different from a Hasura Action?',
        a: 'A Hasura Action calls a web service that you write, host and keep running. In API Maker you save the code in the admin panel and '
            + `it answers at once, in its own process : ${n(am('postgres:custom-db-public').rps)} requests a second reading a table, against `
            + `${n(v2('postgres:custom-db-public').rps)} for the Action.`,
    },
    {
        q: 'Can I run this benchmark myself?',
        a: `Yes. The install commands and the load are on this page and the ten rows are public. Two ${PLAN.plan} servers for an hour cost less than a dollar.`,
    },
];

// The benchmark as data, for search engines and AI assistants
export const HASURA_BENCH_DATASET: Record<string, unknown> = {
    '@type': 'Dataset',
    '@id': `${PAGE}#benchmark`,
    name: `API Maker vs Hasura benchmark, ${DATE}`,
    description: `API Maker ${AM.version}, Hasura ${V2.version} and the Hasura v3 engine ${V3.version} on the same ${PLAN.plan} server `
        + `(${RUN.vcpus} vCPUs, ${RAM_GB} GB, ${RUN.cpu}), with the same rows in PostgreSQL and MongoDB : requests a second and p99 latency `
        + `of ${AM.results.length + V2.results.length + V3.results.length} measured APIs, memory and CPU of every process, install time.`,
    url: `${PAGE}#benchmark`,
    datePublished: RUN.date,
    creator: { '@id': 'https://apimaker.dev/#organization' },
    isAccessibleForFree: true,
    keywords: ['API Maker', 'Hasura', 'benchmark', 'PostgreSQL', 'MongoDB', 'REST API', 'GraphQL', 'self-hosted'],
    measurementTechnique: `autocannon ${RUN.autocannon}, ${RUN.connections} connections, ${RUN.duration} s, ${RUN.rounds} rounds`,
    variableMeasured: ['Requests per second', 'p99 latency', 'Memory at rest', 'CPU use', 'Install time'],
    distribution: [{ '@type': 'DataDownload', encodingFormat: 'text/markdown', contentUrl: `${PAGE}.md` }],
};
