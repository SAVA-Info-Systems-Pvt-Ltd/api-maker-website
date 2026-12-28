/**
 * Writes the numbers of the benchmark pages as data files, public/json/*.json, from the same data files the pages read
 * (src/app/shared/*-data.ts, which the benchmark runs write : never type a number here). The Dataset markup of a page
 * points at its file with a DataDownload, so search engines (Google Dataset Search) and AI assistants get the rows, not
 * only the page. License of the numbers : CC BY 4.0 (owner's choice, 10 Dec 2026).
 *
 * - atomic_crm_benchmark.json and .csv : /supabase-compatible-projects/atomic-crm, the screens and calls of Atomic CRM on both
 * - atomic_crm_tests.json and .csv : the same page, the tests which passed on both
 * - grida_benchmark.json and .csv, grida_tests.json and .csv : /supabase-compatible-projects/grida, the same two for Grida
 * - zola_benchmark.json and .csv, zola_tests.json and .csv : /supabase-compatible-projects/zola, the same two for Zola
 * - midday_benchmark.json   : /supabase-compatible-projects/midday, API Maker and Supabase answering the calls of Midday
 * - midday_tests.json       : the same page, the tests which passed on both
 * - rest_benchmark.json     : /benchmarks, requests a second of every API on every Linode server
 * - websocket_benchmark.json : /benchmarks, WebSocket clients, notifications and memory on every Linode server
 * - supabase_alternatives.json and .csv : /compare/supabase-alternatives, the products people compare with Supabase
 *
 * Runs first in `pnpm run build` (npm run generate-datasets) : the files are committed, like llms.txt.
 */
import * as fs from 'fs';
import * as path from 'path';
import { ATOMIC_CRM } from '../src/app/shared/atomic-crm-data';
import { GRIDA } from '../src/app/shared/grida-data';
import { MIDDAY } from '../src/app/shared/midday-data';
import { SUPABASE_ALTERNATIVES } from '../src/app/shared/supabase-alternatives-data';
import { ZOLA } from '../src/app/shared/zola-data';
import { BENCH_RUN, BENCH_SERVERS } from '../src/app/shared/benchmark-data';
import { WS_BENCH_CLUSTERS, WS_BENCH_RUN, WS_BENCH_SERVERS } from '../src/app/shared/websocket-benchmark-data';

const OUT = path.join(__dirname, '..', 'public', 'json');
const LICENSE = { name: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/' };
const CREDIT = 'Credit API Maker (https://apimaker.dev) when you use these numbers.';

function write(file: string, data: unknown): void {
    fs.mkdirSync(OUT, { recursive: true });
    fs.writeFileSync(path.join(OUT, file), JSON.stringify(data, null, 2) + '\n', { encoding: 'utf8' });
    console.log(`datasets: public/json/${file}`);
}

// ── Supabase and its alternatives ──

const alternatives = SUPABASE_ALTERNATIVES.map(({ page, ...rest }) => ({ ...rest, comparison: page ? `https://apimaker.dev${page}` : null }));

write('supabase_alternatives.json', {
    name: 'Supabase alternatives : database, hosting, license and supabase-js compatibility',
    page: 'https://apimaker.dev/compare/supabase-alternatives',
    license: LICENSE,
    credit: 'Credit API Maker (https://apimaker.dev) when you use this data.',
    publisher: 'API Maker, one of the products in the list',
    date: SUPABASE_ALTERNATIVES.map(a => a.checked).sort().at(-1),
    products: alternatives,
});

const csvCell = (value: unknown) => `"${String(Array.isArray(value) ? value.join(' ') : value ?? '').replace(/"/g, '""')}"`;
function writeCsv(file: string, rows: Record<string, unknown>[]): void {
    const columns = Object.keys(rows[0]);
    fs.writeFileSync(path.join(OUT, file), [columns.join(','), ...rows.map(row => columns.map(column => csvCell(row[column])).join(','))].join('\n') + '\n', { encoding: 'utf8' });
    console.log(`datasets: public/json/${file}`);
}
writeCsv('supabase_alternatives.csv', alternatives);

// ── Midday : the speed ──

const B = MIDDAY.benchmark as any;
if (!B) throw new Error('datasets.ts : midday-data.ts has no benchmark');
const SIDES: { system: string; key: 'apiMaker' | 'supabase' }[] = [
    { system: 'API Maker', key: 'apiMaker' },
    { system: 'Supabase (self-hosted)', key: 'supabase' },
];

write('midday_benchmark.json', {
    name: 'Midday on API Maker and on Supabase : requests a second, latency and memory',
    page: 'https://apimaker.dev/supabase-compatible-projects/midday',
    license: LICENSE,
    credit: CREDIT,
    date: B.apiMaker.at.slice(0, 10),
    machine: { vcpus: B.machine.given.cpus, memoryMb: B.machine.given.memoryMb, os: B.machine.os, hypervisor: B.machine.hypervisor },
    settings: { secondsPerRound: B.settings.duration, rounds: B.settings.rounds, warmupSeconds: B.settings.warmup, tool: 'autocannon' },
    midday: { repository: MIDDAY.midday.repository, commit: MIDDAY.midday.commit, license: MIDDAY.midday.license },
    calls: SIDES.flatMap(({ system, key }) => Object.entries(B[key].scenarios).map(([call, s]: [string, any]) => ({
        system,
        call,
        description: s.title,
        connections: s.connections,
        requestsPerSecond: s.rps,
        p50Ms: s.p50,
        p99Ms: s.p99,
        notSuccess: s.non2xx,
        connectionErrors: s.errors,
        cpuBusyPercent: s.cpuBusyPercent,
        roundsRequestsPerSecond: s.rounds,
    }))),
    atRest: SIDES.map(({ system, key }) => ({
        system,
        startSeconds: B[key].startedSeconds,
        memoryUsedMb: B[key].rest.usedMb,
        cpuBusyPercent: B[key].rest.cpuBusyPercent,
        processes: B[key].rest.containers.length,
    })),
    realtime: SIDES.map(({ system, key }) => ({
        system,
        subscribers: B[key].realtime.subscribers,
        rowsInserted: B[key].realtime.rows,
        expectedNotifications: B[key].realtime.expected,
        deliveredNotifications: B[key].realtime.delivered,
        latencyP50Ms: B[key].realtime.latencyMs.p50,
        latencyP99Ms: B[key].realtime.latencyMs.p99,
    })),
});

// ── Atomic CRM : its screens and calls, its tests ──

const C = ATOMIC_CRM.benchmark as any;
if (!C) throw new Error('datasets.ts : atomic-crm-data.ts has no benchmark');
const crm = {
    page: 'https://apimaker.dev/supabase-compatible-projects/atomic-crm',
    license: LICENSE,
    credit: CREDIT,
    atomicCrm: { repository: ATOMIC_CRM.app.repository, commit: ATOMIC_CRM.app.commit, license: ATOMIC_CRM.app.license },
};
const crmCalls = SIDES.flatMap(({ system, key }) => Object.entries(C[key].scenarios).map(([call, s]: [string, any]) => ({
    system, call, description: s.title, requestsPerScreen: s.screens === null ? null : s.requestCount, connections: s.connections,
    screensPerSecond: s.screens, requestsPerSecond: s.rps, p50Ms: s.p50, p99Ms: s.p99, cpuBusyPercent: s.cpuBusyPercent, failedRequests: s.failed,
})));
write('atomic_crm_benchmark.json', {
    name: 'Atomic CRM on API Maker and on Supabase : screens a second, requests a second, latency and memory',
    ...crm,
    date: C.apiMaker.at.slice(0, 10),
    machine: { vcpus: C.machine.given.cpus, memoryMb: C.machine.given.memoryMb, os: C.machine.os, hypervisor: C.machine.hypervisor },
    settings: { secondsPerRound: C.settings.duration, rounds: C.settings.rounds, warmupSeconds: C.settings.warmup, tool: 'autocannon', postgrestPool: C.pool.best },
    rows: C.apiMaker.seeded,
    versions: { apiMaker: C.apiMaker.version, supabase: C.supabase.version },
    calls: crmCalls.map((call, index) => ({ ...call, roundsRequestsPerSecond: (Object.values(C[index < crmCalls.length / 2 ? 'apiMaker' : 'supabase'].scenarios) as any[])[index % (crmCalls.length / 2)].rounds })),
    atRest: SIDES.map(({ system, key }) => ({ system, startSeconds: C[key].startedSeconds, memoryUsedMb: C[key].rest.usedMb, cpuBusyPercent: C[key].rest.cpuBusyPercent, containers: C[key].rest.containers.length })),
});
writeCsv('atomic_crm_benchmark.csv', crmCalls);

const V = ATOMIC_CRM.tests as any;
const crmTests = SIDES.flatMap(({ system, key }) => [
    { system, suite: "Atomic CRM's own browser tests (Playwright)", passed: V.browser[key].passed, failed: V.browser[key].failed, skipped: V.browser[key].skipped },
    ...V.conformance[key].areas.map((area: any) => ({ system, suite: `Calls to Supabase, recorded answers : ${area.name}`, passed: area.passed, failed: area.failed, skipped: 0 })),
]).concat([
    { system: 'API Maker', suite: "Atomic CRM's browser tests, with API Maker's client in the place of supabase-js", passed: V.browser.apiMakerClient.passed, failed: V.browser.apiMakerClient.failed, skipped: V.browser.apiMakerClient.skipped },
]);
write('atomic_crm_tests.json', {
    name: 'Atomic CRM on API Maker and on Supabase : tests passed',
    ...crm,
    date: ATOMIC_CRM.checked,
    codeChanged: { withSupabaseJs: 0, withApiMakerClient: { files: ATOMIC_CRM.change.files, lines: ATOMIC_CRM.change.lines, dependencyLines: ATOMIC_CRM.change.dependencyLines } },
    import: ATOMIC_CRM.move,
    suites: crmTests,
});
writeCsv('atomic_crm_tests.csv', crmTests);

// ── Grida : its screens and calls, its tests ──

const G = GRIDA.benchmark as any;
if (!G) throw new Error('datasets.ts : grida-data.ts has no benchmark');
const grida = {
    page: 'https://apimaker.dev/supabase-compatible-projects/grida',
    license: LICENSE,
    credit: CREDIT,
    grida: { repository: GRIDA.app.repository, commit: GRIDA.app.commit, license: GRIDA.app.license },
};
const gridaCalls = SIDES.flatMap(({ system, key }) => Object.entries(G[key].scenarios).map(([call, s]: [string, any]) => ({
    system, call, description: s.title, requestsPerScreen: s.screens === null ? null : s.requestCount, connections: s.connections,
    screensPerSecond: s.screens, requestsPerSecond: s.rps, p50Ms: s.p50, p99Ms: s.p99, cpuBusyPercent: s.cpuBusyPercent, failedRequests: s.failed,
})));
write('grida_benchmark.json', {
    name: 'Grida on API Maker and on Supabase : screens a second, requests a second, latency, live cursors and memory',
    ...grida,
    date: G.apiMaker.at.slice(0, 10),
    machine: { vcpus: G.machine.given.cpus, memoryMb: G.machine.given.memoryMb, os: G.machine.os, hypervisor: G.machine.hypervisor },
    settings: { secondsPerRound: G.settings.duration, rounds: G.settings.rounds, warmupSeconds: G.settings.warmup, tool: 'autocannon', postgrestPool: G.pool.best },
    rows: G.apiMaker.seeded,
    versions: { apiMaker: G.apiMaker.version, supabase: G.supabase.version },
    calls: gridaCalls.map((call, index) => ({ ...call, roundsRequestsPerSecond: (Object.values(G[index < gridaCalls.length / 2 ? 'apiMaker' : 'supabase'].scenarios) as any[])[index % (gridaCalls.length / 2)].rounds })),
    liveCursors: SIDES.map(({ system, key }) => ({ system, people: G[key].cursors.people, deliveredMoves: G[key].cursors.delivered, expectedMoves: G[key].cursors.expected, p50Ms: G[key].cursors.p50, p99Ms: G[key].cursors.p99 })),
    atRest: SIDES.map(({ system, key }) => ({ system, startSeconds: G[key].startedSeconds, memoryUsedMb: G[key].rest.usedMb, cpuBusyPercent: G[key].rest.cpuBusyPercent, containers: G[key].rest.containers.length })),
    // One row of one table, 50 connections : its columns named in `select`, as Grida asks, and `*`
    namedColumns: { columns: G.columns.named, requestsPerSecond: SIDES.map(({ system, key }) => ({ system, columnsNamed: G.columns[key].named, star: G.columns[key].star })) },
});
writeCsv('grida_benchmark.csv', gridaCalls);

const GT = GRIDA.tests as any;
const gridaTests = SIDES.flatMap(({ system, key }) => [
    { system, suite: "Grida's own database tests (pgTAP)", passed: GT.database[key].passed, failed: GT.database[key].failed, skipped: 0 },
    { system, suite: "Grida's own proofs : Forms API, OAuth sign-in, command line (steps)", passed: GT.proofs[key].groups, failed: GT.proofs[key].passed ? 0 : 1, skipped: 0 },
    { system, suite: "Grida's own browser tests (Playwright)", passed: GT.browser[key].passed, failed: GT.browser[key].failed, skipped: GT.browser[key].skipped },
    ...GT.conformance[key].areas.map((area: any) => ({ system, suite: `Calls to Supabase, recorded answers : ${area.name}`, passed: area.passed, failed: area.failed, skipped: 0 })),
    { system, suite: 'Pages opened in a browser', passed: GT.pages[key].pages, failed: 0, skipped: 0 },
    { system, suite: 'A working day in the browser', passed: GT.acts[key].passed, failed: GT.acts[key].failed, skipped: 0 },
]).concat([
    { system: 'API Maker', suite: "Pages opened in a browser, with API Maker's client in the place of supabase-js", passed: GT.client.pages.pages, failed: 0, skipped: 0 },
    { system: 'API Maker', suite: "A working day in the browser, with API Maker's client in the place of supabase-js", passed: GT.client.acts.passed, failed: GT.client.acts.failed, skipped: 0 },
]);
write('grida_tests.json', {
    name: 'Grida on API Maker and on Supabase : tests passed',
    ...grida,
    date: GRIDA.checked,
    codeChanged: { withSupabaseJs: 0, withApiMakerClient: { files: GRIDA.change.files, lines: GRIDA.change.lines, dependencyLines: GRIDA.change.dependencyLines, testLines: GRIDA.change.testLines } },
    import: GRIDA.move,
    suites: gridaTests,
});
writeCsv('grida_tests.csv', gridaTests);

// ── Zola : its screens and calls, Zola itself beside its backend, its tests ──

const Z = ZOLA.benchmark as any;
if (!Z) throw new Error('datasets.ts : zola-data.ts has no benchmark');
const zola = {
    page: 'https://apimaker.dev/supabase-compatible-projects/zola',
    license: LICENSE,
    credit: CREDIT,
    zola: { repository: ZOLA.app.repository, commit: ZOLA.app.commit, license: ZOLA.app.license },
};
const zolaCall = (system: string, part: string, call: string, s: any) => ({
    system, part, call, description: s.title, requestsPerScreen: s.screens === null ? null : s.requestCount, connections: s.connections,
    screensPerSecond: s.screens, requestsPerSecond: s.rps, p50Ms: s.p50, p99Ms: s.p99, cpuBusyPercent: s.cpuBusyPercent, memoryUsedMb: s.memoryMb ?? null, failedRequests: s.failed,
});
const zolaRuns = SIDES.flatMap(({ system, key }) => [
    ...Object.entries(Z[key].scenarios).map(([call, s]: [string, any]) => ({ row: zolaCall(system, 'the backend alone', call, s), rounds: s.rounds })),
    // Zola's own server beside its backend, on the same two processors
    ...Object.entries(Z[key].zola).flatMap(([library, list]: [string, any]) => Object.entries(list).map(([call, s]: [string, any]) => ({
        row: zolaCall(system, library === 'client' ? "Zola on the same machine, with API Maker's client" : 'Zola on the same machine, with supabase-js', call, s), rounds: s.rounds,
    }))),
]);
write('zola_benchmark.json', {
    name: 'Zola on API Maker and on Supabase : screens a second, requests a second, latency, live updates and memory',
    ...zola,
    date: Z.apiMaker.at.slice(0, 10),
    machine: { vcpus: Z.machine.given.cpus, memoryMb: Z.machine.given.memoryMb, os: Z.machine.os, hypervisor: Z.machine.hypervisor },
    settings: { secondsPerRound: Z.settings.duration, rounds: Z.settings.rounds, warmupSeconds: Z.settings.warmup, tool: 'autocannon', postgrestPool: Z.pool.rest.best, authPool: Z.pool.auth.best },
    rows: Z.apiMaker.seeded,
    versions: { apiMaker: Z.apiMaker.version, supabase: Z.supabase.version },
    calls: zolaRuns.map(({ row, rounds }) => ({ ...row, roundsRequestsPerSecond: rounds })),
    liveUpdates: SIDES.map(({ system, key }) => ({ system, openWindows: Z[key].live.windows, delivered: Z[key].live.delivered, expected: Z[key].live.expected, p50Ms: Z[key].live.p50, p99Ms: Z[key].live.p99 })),
    atRest: SIDES.map(({ system, key }) => ({ system, startSeconds: Z[key].startedSeconds, memoryUsedMb: Z[key].rest.usedMb, cpuBusyPercent: Z[key].rest.cpuBusyPercent, containers: Z[key].rest.containers.length })),
    // Counted while its pages were opened in a browser : what its server and the browser sent to the backend over HTTP
    requestsOfThePages: { pages: ZOLA.tests.pages.supabase.pages, withSupabaseJs: ZOLA.tests.pages.supabase.requests, withApiMakerClient: ZOLA.tests.client.pages.requests },
});
writeCsv('zola_benchmark.csv', zolaRuns.map(({ row }) => row));

const ZT = ZOLA.tests as any;
const zolaTests = SIDES.flatMap(({ system, key }) => [
    ...ZT.conformance[key].areas.map((area: any) => ({ system, suite: `Functions of Zola, recorded answers : ${area.name}`, passed: area.passed, failed: area.failed, skipped: 0 })),
    { system, suite: 'Pages opened in a browser', passed: ZT.pages[key].pages, failed: ZT.pages[key].failed, skipped: 0 },
    { system, suite: 'A day of use in the browser', passed: ZT.acts[key].passed, failed: ZT.acts[key].failed, skipped: 0 },
]).concat([
    { system: 'API Maker', suite: "Pages opened in a browser, with API Maker's client in the place of supabase-js", passed: ZT.client.pages.pages, failed: ZT.client.pages.failed, skipped: 0 },
    { system: 'API Maker', suite: "A day of use in the browser, with API Maker's client in the place of supabase-js", passed: ZT.client.acts.passed, failed: ZT.client.acts.failed, skipped: 0 },
]);
write('zola_tests.json', {
    name: 'Zola on API Maker and on Supabase : tests passed',
    ...zola,
    date: ZOLA.checked,
    codeChanged: { withSupabaseJs: 0, withApiMakerClient: { files: ZOLA.change.files, lines: ZOLA.change.lines, dependencyLines: ZOLA.change.dependencyLines } },
    recordedAnswers: { compared: ZT.goldens, different: 0 },
    import: ZOLA.move,
    suites: zolaTests,
});
writeCsv('zola_tests.csv', zolaTests);

// ── Midday : the tests ──

const T = MIDDAY.tests as any;
const tests = (system: string, key: 'apiMaker' | 'supabase') => [
    { system, suite: "Midday's own tests", passed: T.midday[key].passed, failed: T.midday[key].failed, skipped: T.midday[key].skipped },
    { system, suite: "Midday API's end-to-end tests (REST)", passed: T.e2e[key].rest.passed, failed: T.e2e[key].rest.failed, skipped: 0 },
    { system, suite: 'Midday files end-to-end tests', passed: T.e2e[key].files.passed, failed: T.e2e[key].files.failed, skipped: 0 },
    { system, suite: 'Calls to Supabase (recorded answers)', passed: T.conformance[key].passed, failed: T.conformance[key].failed, skipped: 0 },
];

write('midday_tests.json', {
    name: 'Midday on API Maker and on Supabase : tests passed',
    page: 'https://apimaker.dev/supabase-compatible-projects/midday',
    license: LICENSE,
    credit: CREDIT,
    date: MIDDAY.checked,
    midday: { repository: MIDDAY.midday.repository, commit: MIDDAY.midday.commit, license: MIDDAY.midday.license },
    codeChanged: { files: MIDDAY.change.files, linesAdded: MIDDAY.change.linesAdded, linesRemoved: MIDDAY.change.linesRemoved },
    suites: [...tests('API Maker', 'apiMaker'), ...tests('Supabase (self-hosted)', 'supabase')],
    middayPackages: SIDES.flatMap(({ system, key }) => T.midday[key].packages.map((p: any) => ({ system, package: p.name, passed: p.pass, failed: p.fail, skipped: p.skip }))),
});

// ── /benchmarks : requests a second ──

write('rest_benchmark.json', {
    name: 'API Maker benchmark : requests a second on Linode servers',
    page: 'https://apimaker.dev/benchmarks',
    license: LICENSE,
    credit: CREDIT,
    date: BENCH_SERVERS.map(s => s.date).sort().at(-1),
    method: {
        tool: 'autocannon 8 from a second server', connections: BENCH_RUN.connections, secondsPerRound: BENCH_RUN.duration,
        rounds: BENCH_RUN.rounds, kept: BENCH_RUN.kept, table: '10 rows x 10 columns', tableData: BENCH_RUN.dataset,
    },
    servers: BENCH_SERVERS.map(s => ({
        slug: s.slug, plan: s.plan, kind: s.kind, vcpus: s.vcpus, ramGB: s.ramGB, priceUsdPerMonth: s.price, cpu: s.cpu, date: s.date,
        apiMakerMemoryAtRestMb: s.apiMakerMB, apiMakerMemoryPeakMb: s.apiMakerPeakMB, requests: s.requests, errors: s.errors,
        customApiNoDatabaseRequestsPerSecond: s.noDbCustom, customApiNoDatabaseSandboxRequestsPerSecond: s.noDbSandbox,
        report: `https://docs.apimaker.dev/v4/docs/benchmarks/${s.slug}.html`,
    })),
    results: BENCH_SERVERS.flatMap(s => s.databases.map(d => ({
        server: s.slug, vcpus: s.vcpus, ramGB: s.ramGB, database: d.name,
        getAll: d.getAll, getAllBothTokens: d.getAllTokens, getAllCached: d.getAllCached,
        getById: d.getById, getByIdCached: d.getByIdCached, getByIdBothTokens: d.getByIdTokens,
        getAllByStream: d.stream, getAllByStreamBothTokens: d.streamTokens,
        customApi: d.custom, customApiSandbox: d.customSandbox, customApiBothTokens: d.customTokens,
        getAllWithPreHook: d.preHook, insert: d.insert, getAllP99Ms: d.getAllP99,
    }))),
});

// ── /benchmarks : WebSockets ──

write('websocket_benchmark.json', {
    name: 'API Maker WebSocket benchmark : clients and notifications on Linode servers',
    page: 'https://apimaker.dev/benchmarks',
    license: LICENSE,
    credit: CREDIT,
    date: WS_BENCH_RUN.date,
    version: WS_BENCH_RUN.version,
    method: { secondsPerRun: WS_BENCH_RUN.duration, lanes: WS_BENCH_RUN.lanes, broadcastClients: WS_BENCH_RUN.broadcastClients, tableClients: WS_BENCH_RUN.tableClients },
    servers: WS_BENCH_SERVERS.map(s => ({
        slug: s.slug, plan: s.plan, kind: s.kind, vcpus: s.vcpus, ramGB: s.ramGB, priceUsdPerMonth: s.price, cpu: s.cpu, date: s.date, endedBy: s.limit,
        clientsConnected: s.clients, memoryPerClientKb: s.perClientKB, apiMakerKbPerClient: s.apiMakerKB, kernelKbPerClient: s.kernelKB, redisKbPerClient: s.redisKB,
        connectPerSecond: s.connect, subscribePerSecond: s.subscribe, checkedPerSecond: s.checked, checkedDatabasePerSecond: s.checkedDb, checkedSandboxPerSecond: s.checkedSandbox,
        deliveryP50Ms: s.deliveryP50, deliveryP99Ms: s.deliveryP99, notificationsPerSecond: s.onePerSecond, broadcastNotificationsPerSecond: s.broadcastPerSecond,
        broadcastP50Ms: s.broadcastP50, insertNotificationsPerSecond: s.insertPerSecond, notificationsReceived: s.notifications, failures: s.failures,
        apiMakerMemoryNoClientMb: s.apiMakerRestMB, apiMakerMemoryFullMb: s.apiMakerFullMB, serverMemoryUsedFullMb: s.usedFullMB,
        getAllBothTokensPerSecond: s.getAll, getAllBothTokensFullPerSecond: s.getAllFull, restartClients: s.restartClients, restartSeconds: s.restartSeconds,
        report: `https://docs.apimaker.dev/v4/docs/benchmarks/websockets/${s.slug}.html`,
    })),
    clusters: WS_BENCH_CLUSTERS.map(c => ({
        servers: c.servers, vcpusEach: c.vcpus, ramGBEach: c.ramGB, priceUsdPerMonth: c.price, clientsConnected: c.clients,
        memoryPerClientKb: c.perClientKB, notificationsPerSecond: c.onePerSecond, broadcastNotificationsPerSecond: c.broadcastPerSecond,
        clientsDroppedWhenOneServerStopped: c.dropped, of: c.droppedOf, backAfterSeconds: c.backSeconds, redisMb: c.redisMB, failures: c.failures,
    })),
});
