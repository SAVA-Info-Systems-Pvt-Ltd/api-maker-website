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
 * - midday_benchmark, midday_tests : /supabase-compatible-projects/midday, the same two for Midday
 * - rest_benchmark, websocket_benchmark : /benchmarks, every API and WebSockets on every Linode server
 * - supabase_benchmark, hasura_benchmark, directus_benchmark : /compare/supabase, /compare/hasura, /compare/directus
 * - supabase_self_hosted_containers : /compare/supabase, the memory and CPU of each container
 * - supabase_pricing : /supabase-alternative/pricing, the price list of Supabase
 * - supabase_alternatives : /compare/supabase-alternatives, the products people compare with Supabase
 * - supabase_answers_compared : /supabase-alternative/compatibility, how many answers of Supabase are compared, by area
 * - open_source_supabase_projects : /datasets/open-source-supabase-projects, what projects on GitHub do with Supabase
 * - html_to_pdf_benchmark : /blog/html-to-pdf-nodejs-without-puppeteer, nine PDF tools on one invoice
 * - backend_benchmarks : /datasets, every measurement of the ones above in one table
 * - backend_speed_by_connections : /datasets, the same read with more and more connections, on every product
 *
 * Each one is a JSON file (everything, with how it was measured) and a CSV file (its rows). Their names, descriptions and columns
 * are in datasets-meta.ts. What a page and its structured data (src/app/shared/dataset-ld.ts) say of one goes into a file of its
 * own, src/app/shared/datasets/<name>.ts, so a page loads the ones it shows and no other. all.ts beside them is for /datasets : it
 * has the datasets of the docs too (docs/data/index.json of api-maker-docs, when that repository is next to this one ; else what
 * it already says of them stays). `modified` is the day the rows or the words of a file changed last : a build with nothing new
 * changes no file.
 *
 * Runs first in `pnpm run build` (npm run generate-datasets) : the files are committed, like llms.txt.
 */
import * as fs from 'fs';
import * as path from 'path';
import { ATOMIC_CRM } from '../src/app/shared/atomic-crm-data';
import { GRIDA } from '../src/app/shared/grida-data';
import { MIDDAY } from '../src/app/shared/midday-data';
import { PDF_BENCHMARK } from '../src/app/shared/pdf-benchmark-data';
import { SUPABASE_ALTERNATIVES } from '../src/app/shared/supabase-alternatives-data';
import { ZOLA } from '../src/app/shared/zola-data';
import { VS_DIRECTUS } from '../src/app/shared/directus-benchmark-data';
import { VS_HASURA } from '../src/app/shared/hasura-benchmark-data';
import { VS_SUPABASE } from '../src/app/shared/supabase-benchmark-data';
import { SUPABASE_ADDONS, SUPABASE_COMPUTE, SUPABASE_METERS, SUPABASE_PRICES } from '../src/app/shared/supabase-pricing-data';
import type { Meter } from '../src/app/shared/supabase-pricing-data';
import { BENCH_RUN, BENCH_SERVERS } from '../src/app/shared/benchmark-data';
import { COLUMNS, DOCS_META, META } from './datasets-meta';
import { WS_BENCH_CLUSTERS, WS_BENCH_RUN, WS_BENCH_SERVERS } from '../src/app/shared/websocket-benchmark-data';

const OUT = path.join(__dirname, '..', 'public', 'json');
const LICENSE = { name: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/' };
const CREDIT = 'Credit API Maker (https://apimaker.dev) when you use these numbers.';

// The data of each JSON file, until publish() gives it its head and writes it with its CSV file
const jsons: Record<string, Record<string, any>> = {};
function write(file: string, data: Record<string, any>): void {
    jsons[file.replace(/\.json$/, '')] = data;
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
const same = (file: string, text: string) => fs.existsSync(file) && fs.readFileSync(file, 'utf8') === text;
const TODAY = new Date().toLocaleDateString('en-CA');      // 2026-12-31

// What src/app/shared/datasets/<name>.ts says of each dataset. `ld` : the @id of its schema.org Dataset, which never changes ;
// `covers` : the day, or the first and the last day, the data is of
const facts: Record<string, Record<string, unknown>> = {};
function writeCsv(file: string, rows: Record<string, unknown>[], ld: string, days?: string[]): void {
    const id = file.replace(/\.csv$/, '');
    const { [id]: data } = jsons;
    const { [id]: meta } = META;
    if (!data || !meta) throw new Error(`datasets.ts : ${id} has no ${data ? 'words in datasets-meta.ts' : 'JSON'}`);
    const columns = Object.keys(rows[0]);
    if (rows.some(row => Object.keys(row).join() !== columns.join())) throw new Error(`datasets.ts : the rows of ${file} have different columns`);
    if (!/^\d{4}-\d\d-\d\d$/.test(data['date'])) throw new Error(`datasets.ts : ${id}.json has no day`);
    const words = Object.fromEntries(columns.map(column => {
        const said = data['columns']?.[column] ?? COLUMNS[column];
        if (!said) throw new Error(`datasets.ts : no words for the column ${column} of ${file}`);
        return [column, said];
    }));
    const description = meta.description(rows.length, data);
    if (description.length < 200 || description.length > 5000 || /undefined|NaN/.test(description)) throw new Error(`datasets.ts : the description of ${id} is not good : ${description}`);

    const { name: _name, page, license, credit, columns: _columns, date, ...rest } = data;
    const json = (modified: string) => JSON.stringify({ name: meta.name, description, page, license, credit, date, modified, columns: words, ...rest }, null, 2) + '\n';
    const csv = [columns.join(','), ...rows.map(row => columns.map(column => csvCell(row[column])).join(','))].join('\n') + '\n';
    const [jsonFile, csvFile] = [path.join(OUT, `${id}.json`), path.join(OUT, file)];
    // The day of before stays when nothing else changed
    const before = fs.existsSync(jsonFile) ? JSON.parse(fs.readFileSync(jsonFile, 'utf8'))['modified'] : undefined;
    const modified = before && same(jsonFile, json(before)) && same(csvFile, csv) ? before : TODAY;
    fs.mkdirSync(OUT, { recursive: true });
    fs.writeFileSync(jsonFile, json(modified), { encoding: 'utf8' });
    fs.writeFileSync(csvFile, csv, { encoding: 'utf8' });

    const all = [...(days ?? [date])].sort();
    facts[id] = {
        id, group: meta.group, icon: meta.icon, path: meta.path, text: meta.text, name: meta.name, ...(meta.aliases ? { aliases: meta.aliases } : {}), description, keywords: meta.keywords,
        ...(meta.technique ? { technique: meta.technique(data) } : {}), variables: meta.variables,
        rows: rows.length, columns: columns.length, date, covers: all[0] === all.at(-1) ? all[0] : `${all[0]}/${all.at(-1)}`,
        published: meta.published, modified, ld,
        files: [jsonFile, csvFile].map(at => ({ format: path.extname(at).slice(1).toUpperCase(), url: `/json/${path.basename(at)}`, kb: Math.max(1, Math.round(fs.statSync(at).size / 1024)) })),
    };
    console.log(`datasets: public/json/${id}.json and .csv, ${rows.length} rows${modified === TODAY && modified !== before ? ', changed' : ''}`);
}
writeCsv('supabase_alternatives.csv', alternatives, '/compare/supabase-alternatives#dataset', alternatives.map(a => a.checked));

// ── The blog : nine tools which make a PDF of the same invoice ──

const PDF_PAGE = '/blog/html-to-pdf-nodejs-without-puppeteer';
const pdfRows = PDF_BENCHMARK.tools.flatMap(tool => [
    { tool: tool.name, toolVersion: tool.version, input: tool.input, runsOn: tool.engine, license: tool.license, document: 'An invoice of 8 lines', pages: tool.pages,
        pdfsPerSecond: tool.perSecond, msPerPdf: tool.msEach, peakMemoryMb: tool.memoryMb, firstPdfMs: tool.coldMs, fileKb: tool.fileKb, diskMb: tool.diskMb },
    { tool: tool.name, toolVersion: tool.version, input: tool.input, runsOn: tool.engine, license: tool.license, document: 'An invoice of 500 lines', pages: tool.longPages,
        pdfsPerSecond: tool.longPerSecond, msPerPdf: tool.longMsEach, peakMemoryMb: tool.longMemoryMb, firstPdfMs: null, fileKb: tool.longFileKb, diskMb: tool.diskMb },
]);
write('html_to_pdf_benchmark.json', {
    page: `https://apimaker.dev${PDF_PAGE}`,
    license: LICENSE,
    credit: CREDIT,
    date: PDF_BENCHMARK.date,
    machine: {
        cores: PDF_BENCHMARK.box.cores, shareOfTheCore: PDF_BENCHMARK.box.cap, memoryGb: PDF_BENCHMARK.box.memoryGb, swapMb: PDF_BENCHMARK.box.swapMb, host: PDF_BENCHMARK.box.machine, os: PDF_BENCHMARK.box.os,
        nodeJs: PDF_BENCHMARK.box.node, madeToBeLike: 'Linode Nanode 1 GB, $5 a month', geekbench6OfTheNanode: PDF_BENCHMARK.box.nanodeScore, geekbench6OfTheHost: PDF_BENCHMARK.box.machineScore,
    },
    settings: { rounds: PDF_BENCHMARK.rounds, secondsPerRound: PDF_BENCHMARK.secondsPerRound, warmupSeconds: PDF_BENCHMARK.warmupSeconds, coldStarts: PDF_BENCHMARK.coldStarts, kept: 'the median of the rounds' },
    results: pdfRows,
    // Each round by itself, and the processor time of one PDF on a full core of the host
    rounds: PDF_BENCHMARK.tools.map(tool => ({ tool: tool.name, onePage: tool.rounds, fiveHundredLines: tool.longRounds, cpuMsPerPdf: tool.cpuMsEach })),
    // The invoice API of the post, on API Maker : HTTP, the check of the body, the HTML and the PDF by bloodpdf
    invoiceApi: { apiMaker: PDF_BENCHMARK.apiMaker, redis: PDF_BENCHMARK.redis, memoryAtRestMb: PDF_BENCHMARK.api.restMb, loads: PDF_BENCHMARK.api.loads },
});
writeCsv('html_to_pdf_benchmark.csv', pdfRows, `${PDF_PAGE}#dataset`);

// ── Midday : the speed ──

const B = MIDDAY.benchmark as any;
if (!B) throw new Error('datasets.ts : midday-data.ts has no benchmark');
const SIDES: { system: string; key: 'apiMaker' | 'supabase' }[] = [
    { system: 'API Maker', key: 'apiMaker' },
    { system: 'Supabase (self-hosted)', key: 'supabase' },
];

const middayCalls = SIDES.flatMap(({ system, key }) => Object.entries(B[key].scenarios).map(([call, s]: [string, any]) => ({
    system, call, description: s.title, connections: s.connections, requestsPerSecond: s.rps, p50Ms: s.p50, p99Ms: s.p99,
    notSuccess: s.non2xx, connectionErrors: s.errors, cpuBusyPercent: s.cpuBusyPercent,
})));
write('midday_benchmark.json', {
    name: 'Midday on API Maker and on Supabase : requests a second, latency and memory',
    page: 'https://apimaker.dev/supabase-compatible-projects/midday',
    license: LICENSE,
    credit: CREDIT,
    date: B.apiMaker.at.slice(0, 10),
    machine: { vcpus: B.machine.given.cpus, memoryMb: B.machine.given.memoryMb, os: B.machine.os, hypervisor: B.machine.hypervisor },
    settings: { secondsPerRound: B.settings.duration, rounds: B.settings.rounds, warmupSeconds: B.settings.warmup, tool: 'autocannon' },
    midday: { repository: MIDDAY.midday.repository, commit: MIDDAY.midday.commit, license: MIDDAY.midday.license },
    calls: middayCalls.map(row => ({ ...row, roundsRequestsPerSecond: B[row.system === 'API Maker' ? 'apiMaker' : 'supabase'].scenarios[row.call].rounds })),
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

writeCsv('midday_benchmark.csv', middayCalls, '/supabase-compatible-projects/midday#speed');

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
writeCsv('atomic_crm_benchmark.csv', crmCalls, '/supabase-compatible-projects/atomic-crm#speed');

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
writeCsv('atomic_crm_tests.csv', crmTests, '/supabase-compatible-projects/atomic-crm#tests');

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
writeCsv('grida_benchmark.csv', gridaCalls, '/supabase-compatible-projects/grida#speed');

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
writeCsv('grida_tests.csv', gridaTests, '/supabase-compatible-projects/grida#tests');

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
writeCsv('zola_benchmark.csv', zolaRuns.map(({ row }) => row), '/supabase-compatible-projects/zola#speed');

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
writeCsv('zola_tests.csv', zolaTests, '/supabase-compatible-projects/zola#tests');

// ── Midday : the tests ──

const T = MIDDAY.tests as any;
const tests = (system: string, key: 'apiMaker' | 'supabase') => [
    { system, suite: "Midday's own tests", passed: T.midday[key].passed, failed: T.midday[key].failed, skipped: T.midday[key].skipped },
    { system, suite: "Midday API's end-to-end tests (REST)", passed: T.e2e[key].rest.passed, failed: T.e2e[key].rest.failed, skipped: 0 },
    { system, suite: 'Midday files end-to-end tests', passed: T.e2e[key].files.passed, failed: T.e2e[key].files.failed, skipped: 0 },
    { system, suite: 'Calls to Supabase (recorded answers)', passed: T.conformance[key].passed, failed: T.conformance[key].failed, skipped: 0 },
];

const middayTests = [...tests('API Maker', 'apiMaker'), ...tests('Supabase (self-hosted)', 'supabase')];
write('midday_tests.json', {
    name: 'Midday on API Maker and on Supabase : tests passed',
    page: 'https://apimaker.dev/supabase-compatible-projects/midday',
    license: LICENSE,
    credit: CREDIT,
    date: MIDDAY.checked,
    midday: { repository: MIDDAY.midday.repository, commit: MIDDAY.midday.commit, license: MIDDAY.midday.license },
    codeChanged: { files: MIDDAY.change.files, linesAdded: MIDDAY.change.linesAdded, linesRemoved: MIDDAY.change.linesRemoved },
    suites: middayTests,
    middayPackages: SIDES.flatMap(({ system, key }) => T.midday[key].packages.map((p: any) => ({ system, package: p.name, passed: p.pass, failed: p.fail, skipped: p.skip }))),
});

writeCsv('midday_tests.csv', middayTests, '/supabase-compatible-projects/midday#tests');

// ── /benchmarks : requests a second ──

// These runs, and the three comparisons below, were made on Enterprise (methodology.md of the docs : API Maker 4.0.0)
const REST_VERSION = '4.0.0';
const MEASURED_ON = 'API Maker Enterprise, which runs on the same engine as the open source API Maker';
const restResults = BENCH_SERVERS.flatMap(s => s.databases.map(d => ({
    server: s.slug, vcpus: s.vcpus, ramGB: s.ramGB, database: d.name,
    getAll: d.getAll, getAllBothTokens: d.getAllTokens, getAllCached: d.getAllCached,
    getById: d.getById, getByIdCached: d.getByIdCached, getByIdBothTokens: d.getByIdTokens,
    getAllByStream: d.stream, getAllByStreamBothTokens: d.streamTokens,
    customApi: d.custom, customApiSandbox: d.customSandbox, customApiBothTokens: d.customTokens,
    getAllWithPreHook: d.preHook, insert: d.insert, getAllP99Ms: d.getAllP99,
})));
write('rest_benchmark.json', {
    name: 'API Maker benchmark : requests a second on Linode servers',
    page: 'https://apimaker.dev/benchmarks',
    license: LICENSE,
    credit: CREDIT,
    date: BENCH_SERVERS.map(s => s.date).sort().at(-1),
    version: REST_VERSION,
    measuredOn: MEASURED_ON,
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
    results: restResults,
});
writeCsv('rest_benchmark.csv', restResults.map(({ server, vcpus, ramGB, ...rest }) => {
    const { kind, price, cpu } = BENCH_SERVERS.find(s => s.slug === server)!;
    return { server, kind, vcpus, ramGB, priceUsdPerMonth: price, cpu, ...rest };
}), '/benchmarks#requests', BENCH_SERVERS.map(s => s.date));

// ── /benchmarks : WebSockets ──

const wsServers = WS_BENCH_SERVERS.map(s => ({
    slug: s.slug, plan: s.plan, kind: s.kind, vcpus: s.vcpus, ramGB: s.ramGB, priceUsdPerMonth: s.price, cpu: s.cpu, date: s.date, endedBy: s.limit,
    clientsConnected: s.clients, memoryPerClientKb: s.perClientKB, apiMakerKbPerClient: s.apiMakerKB, kernelKbPerClient: s.kernelKB, redisKbPerClient: s.redisKB,
    connectPerSecond: s.connect, subscribePerSecond: s.subscribe, checkedPerSecond: s.checked, checkedDatabasePerSecond: s.checkedDb, checkedSandboxPerSecond: s.checkedSandbox,
    deliveryP50Ms: s.deliveryP50, deliveryP99Ms: s.deliveryP99, notificationsPerSecond: s.onePerSecond, broadcastNotificationsPerSecond: s.broadcastPerSecond,
    broadcastP50Ms: s.broadcastP50, insertNotificationsPerSecond: s.insertPerSecond, notificationsReceived: s.notifications, failures: s.failures,
    apiMakerMemoryNoClientMb: s.apiMakerRestMB, apiMakerMemoryFullMb: s.apiMakerFullMB, serverMemoryUsedFullMb: s.usedFullMB,
    getAllBothTokensPerSecond: s.getAll, getAllBothTokensFullPerSecond: s.getAllFull, restartClients: s.restartClients, restartSeconds: s.restartSeconds,
    report: `https://docs.apimaker.dev/v4/docs/benchmarks/websockets/${s.slug}.html`,
}));
write('websocket_benchmark.json', {
    name: 'API Maker WebSocket benchmark : clients and notifications on Linode servers',
    page: 'https://apimaker.dev/benchmarks',
    license: LICENSE,
    credit: CREDIT,
    date: WS_BENCH_RUN.date,
    version: WS_BENCH_RUN.version,
    measuredOn: MEASURED_ON,
    method: { secondsPerRun: WS_BENCH_RUN.duration, lanes: WS_BENCH_RUN.lanes, broadcastClients: WS_BENCH_RUN.broadcastClients, tableClients: WS_BENCH_RUN.tableClients },
    servers: wsServers,
    clusters: WS_BENCH_CLUSTERS.map(c => ({
        servers: c.servers, vcpusEach: c.vcpus, ramGBEach: c.ramGB, priceUsdPerMonth: c.price, clientsConnected: c.clients,
        memoryPerClientKb: c.perClientKB, notificationsPerSecond: c.onePerSecond, broadcastNotificationsPerSecond: c.broadcastPerSecond,
        clientsDroppedWhenOneServerStopped: c.dropped, of: c.droppedOf, backAfterSeconds: c.backSeconds, redisMb: c.redisMB, failures: c.failures,
    })),
});
writeCsv('websocket_benchmark.csv', wsServers, '/benchmarks#websockets', wsServers.map(s => s.date));

// ── API Maker beside Supabase, Hasura and Directus ──

// What each call of the three comparisons did, in words. A key without its words stops the build.
const CALLS: Record<string, string> = {
    'get-all': 'Read a whole table (10 rows)',
    'get-all-cached': 'Read a whole table (10 rows) from the cache',
    'get-by-id': 'Read one row by its id',
    'get-by-id-cached': 'Read one row by its id from the cache',
    query: 'Filter, sort, limit and pick fields',
    insert: 'Insert one row',
    update: 'Update one row by its id',
    hook: 'Read a whole table, a hook or rule keeps the rows of the user',
    code: 'Your own code, no database',
    'code-get-all': 'Your own code, reading the table',
    'sandbox-code': 'Your own code in the sandbox, no database',
    'sandbox-get-all': 'Your own code in the sandbox, reading the table',
    rpc: 'SQL function which returns the table, through RPC',
    'rest-get-all': 'Read a whole table through a REST endpoint made of a GraphQL query',
};
// The names the runs gave their calls : one name for the same call, and who called
function callOf(key: string): { call: string; description: string; caller: string } {
    const rule = /-(rule|row-rule)$/.test(key) || key === 'hook-token';
    const caller = rule || /-(auth|token)$/.test(key) ? 'signed in' : 'public';
    const bare = key.replace(/-(public|auth|token|rule|row-rule)$/, '');
    const call = rule ? 'hook' : ({
        'cached-get-all': 'get-all-cached', 'cached-get-by-id': 'get-by-id-cached', 'custom-no-db': 'code', 'code-no-db': 'code', 'custom-db': 'code-get-all',
        'custom-no-db-sandbox': 'sandbox-code', 'sandbox-no-db': 'sandbox-code', 'custom-db-sandbox': 'sandbox-get-all', 'rpc-get-all': 'rpc',
    } as Record<string, string>)[bare] ?? bare;
    if (!CALLS[call]) throw new Error(`datasets.ts : no words for the call ${key}`);
    return { call, description: CALLS[call], caller };
}
const DB_NAMES: Record<string, string> = { postgres: 'PostgreSQL', mysql: 'MySQL', mongodb: 'MongoDB', none: '' };
const benchHead = (page: string, run: { date: string; vcpus: number; ramMB: number; cpu: string; os: string; autocannon: string; connections: number; duration: number; rounds: number; warmup: number }, kept: string) => ({
    page: `https://apimaker.dev${page}`,
    license: LICENSE,
    credit: CREDIT,
    date: run.date,
    measuredOn: MEASURED_ON,
    machine: { vcpus: run.vcpus, memoryMb: run.ramMB, cpu: run.cpu, os: run.os },
    settings: { tool: `autocannon ${run.autocannon}`, connections: run.connections, secondsPerRound: run.duration, rounds: run.rounds, warmupSeconds: run.warmup, kept, tableData: BENCH_RUN.dataset },
});

const S = VS_SUPABASE;
const vsSupabase = [{ system: 'API Maker', side: S.apiMaker }, { system: 'Supabase (self-hosted)', side: S.supabase }];
const supabaseCalls = vsSupabase.flatMap(({ system, side }) => side.results.map(r => ({
    system, version: side.version, database: 'PostgreSQL', ...callOf(r.key), requestsPerSecond: r.rps, p50Ms: r.p50, p99Ms: r.p99,
    firstCallAfterRestartMs: r.firstCallMs, requests: r.requests, errors: r.errors, answerBytes: r.bytes,
})));
write('supabase_benchmark.json', {
    name: 'API Maker and self-hosted Supabase on identical servers : requests a second, latency, memory, install and restart',
    ...benchHead('/compare/supabase', S, 'average of the rounds'),
    protocol: 'HTTPS',
    servers: vsSupabase.map(({ system, side }) => ({
        system, version: side.version, postgres: side.postgres, installSeconds: side.installSeconds, dockerImagesGb: side.imagesGB, restartMs: side.restartMs,
        serverMemoryAtRestMb: side.memoryRestMB, serverMemoryHighestMb: side.memoryPeakMB, cpuBusyAtRestPercent: side.idleBusyPercent,
        requests: side.requests, errors: side.errors,
    })),
    calls: supabaseCalls,
    getAllByConnections: vsSupabase.flatMap(({ system, side }) => side.sweep.map(s => ({ system, connections: s.connections, requestsPerSecond: s.rps, p99Ms: s.p99, errors: s.errors }))),
});
writeCsv('supabase_benchmark.csv', supabaseCalls, '/compare/supabase#benchmark');

// ── The containers of self-hosted Supabase ──

const PARTS: Record<string, [name: string, role: string]> = {
    'supabase-db': ['PostgreSQL', 'The database'], 'supabase-studio': ['Studio', 'The admin screen'], 'realtime-dev.supabase-realtime': ['Realtime', 'Live updates over WebSockets'],
    'supabase-pooler': ['Supavisor', 'The connection pooler'], 'supabase-storage': ['Storage', 'The API of the files'], 'supabase-meta': ['postgres-meta', 'The database API of Studio'],
    'supabase-edge-functions': ['Edge Runtime', 'Edge Functions'], 'supabase-envoy': ['Envoy', 'The API gateway'], 'supabase-imgproxy': ['imgproxy', 'Resizing of images'],
    'supabase-rest': ['PostgREST', 'The REST API of the tables'], 'supabase-caddy': ['Caddy', 'HTTPS in front'], 'supabase-auth': ['GoTrue', 'Sign-in and users'],
    'API Maker': ['API Maker', 'The APIs, HTTPS and access'], postgres: ['PostgreSQL', 'The database'], redis_api_maker: ['Redis', 'The cache'],
    'API Maker sandbox': ['Sandbox', 'Your own code'],
};
const containers = vsSupabase.flatMap(({ system, side }) => side.parts.map(part => {
    if (!PARTS[part.key]) throw new Error(`datasets.ts : no name for the container ${part.key}`);
    const version = system === 'API Maker' ? ({ 'API Maker': S.apiMaker.version, postgres: S.apiMaker.postgres, redis_api_maker: S.apiMaker.redis } as Record<string, string>)[part.key] ?? null
        : S.supabase.versions[part.key];
    return {
        system, container: part.key, name: PARTS[part.key][0], role: PARTS[part.key][1], version, memoryAtRestMb: part.restMB, memoryHighestUnderLoadMb: part.peakMB,
        cpuAtRestVcpu: part.idleCpu, cpuUnderLoadVcpu: part.cpu,
        memoryAtRestOnlyRestApiMb: system === 'API Maker' ? null : S.supabase.lean.parts.find(p => p.key === part.key)?.restMB ?? null,
    };
}));
write('supabase_self_hosted_containers.json', {
    name: 'Self-hosted Supabase : memory and CPU of each container, beside API Maker',
    ...benchHead('/compare/supabase#memory', S, 'the highest of every run'),
    columns: {
        system: 'Self-hosted Supabase, or API Maker on an identical server', container: 'The name of the container or the process', name: 'The program in it', role: 'What it does',
        version: 'The version of the program or of its image', memoryAtRestMb: 'Memory with no request ; empty : not started then',
        memoryHighestUnderLoadMb: 'The most memory in the runs of the benchmark', cpuAtRestVcpu: 'CPU with no request, in vCPU',
        cpuUnderLoadVcpu: 'CPU while a whole table is read by 100 connections, in vCPU of 2',
        memoryAtRestOnlyRestApiMb: 'Memory at rest with only the containers the REST API needs ; empty : not started then',
    },
    servers: vsSupabase.map(({ system, side }) => ({ system, version: side.version, serverMemoryAtRestMb: side.memoryRestMB, serverMemoryHighestMb: side.memoryPeakMB, cpuBusyAtRestPercent: side.idleBusyPercent, dockerImagesGb: side.imagesGB })),
    containers,
});
writeCsv('supabase_self_hosted_containers.csv', containers, '/compare/supabase#containers');

const H = VS_HASURA;
const vsHasura = [{ system: 'API Maker', side: H.apiMaker }, { system: 'Hasura v2', side: H.hasuraV2 }, { system: 'Hasura v3 engine', side: H.hasuraV3 }];
const hasuraCalls = vsHasura.flatMap(({ system, side }) => side.results.map(r => {
    const [db, key] = r.key.split(':');
    return {
        system, version: side.version, database: DB_NAMES[db], ...callOf(key), requestsPerSecond: r.rps, p50Ms: r.p50, p99Ms: r.p99, cpuMsPerRequest: r.cpuMs,
        serverBusyPercent: r.busyPercent, requests: r.requests, errors: r.failures, answerBytes: r.bytes,
    };
}));
write('hasura_benchmark.json', {
    name: 'API Maker, Hasura v2 and the Hasura v3 engine on the same server : requests a second, latency, CPU and memory',
    ...benchHead('/compare/hasura', H, 'average of the rounds'),
    protocol: 'HTTP',
    versions: H.versions,
    install: H.install,
    restartSeconds: H.restartSeconds,
    calls: hasuraCalls,
    parts: vsHasura.flatMap(({ system, side }) => side.parts.map(p => ({ system, part: p.key, memoryAtRestMb: p.restMB || null, memoryHighestUnderLoadMb: p.peakMB, cpuUnderLoadVcpu: p.cpu }))),
    getAllByConnections: vsHasura.flatMap(({ system, side }) => side.sweeps.flatMap(sweep => sweep.rows.map(s => ({ system, database: DB_NAMES[sweep.db] ?? sweep.db, connections: s.connections, requestsPerSecond: s.rps, p99Ms: s.p99, errors: s.failures })))),
});
writeCsv('hasura_benchmark.csv', hasuraCalls, '/compare/hasura#benchmark');

const D = VS_DIRECTUS;
const vsDirectus = [{ system: 'API Maker', side: D.apiMaker }, { system: 'Directus', side: D.directus }];
const directusCalls = vsDirectus.flatMap(({ system, side }) => side.results.map(r => ({
    system, version: side.version, database: DB_NAMES[r.db], ...callOf(r.key), requestsPerSecond: r.rps, p50Ms: r.p50, p99Ms: r.p99, cpuMsPerRequest: r.cpuMs,
    serverBusyPercent: r.busyPercent, requests: r.requests, errors: r.errors, answerBytes: r.bytes,
})));
write('directus_benchmark.json', {
    name: 'API Maker and Directus on identical servers : requests a second, latency, CPU, memory, install and restart',
    ...benchHead('/compare/directus', D, 'median of the rounds'),
    protocol: 'HTTP',
    servers: vsDirectus.map(({ system, side }) => ({ system, version: side.version, installSeconds: side.installSeconds, diskMb: side.diskMB, restartMs: side.restartMs, requests: side.requests, errors: side.errors })),
    calls: directusCalls.map((row, i) => ({ ...row, roundsRequestsPerSecond: vsDirectus.flatMap(({ side }) => side.results)[i].rounds })),
    memory: vsDirectus.flatMap(({ system, side }) => side.memory.map(m => ({ system, database: DB_NAMES[m.db], productMb: m.product, proxyMb: m.proxy, redisMb: m.redis, databaseMb: m.database, serverMb: m.server, each: 'at rest, highest under load' }))),
    directusSettingsTried: D.directus.tries.map(({ key, ...rest }) => ({ ...rest, kept: key === D.directus.kept })),
    getAllByConnections: vsDirectus.flatMap(({ system, side }) => side.sweep.map(s => ({ system, connections: s.connections, requestsPerSecond: s.rps, p50Ms: s.p50, p99Ms: s.p99, errors: s.errors }))),
});
writeCsv('directus_benchmark.csv', directusCalls, '/compare/directus#benchmark');

// ── The prices of Supabase ──

const included = (value: number | null) => (value === null ? 'not included' : value);
const PER_MONTH = 'a month';
const prices: Record<string, unknown>[] = [
    ...Object.entries(SUPABASE_PRICES.plans).map(([plan, usd]) => ({ kind: 'plan', item: plan[0].toUpperCase() + plan.slice(1), priceUsd: usd, per: PER_MONTH })),
    ...SUPABASE_COMPUTE.map(c => ({ kind: 'compute', item: c.name, priceUsd: c.usd, per: 'project, a month', vcpus: c.vcpus ?? 'shared', memoryGb: c.memoryGB, directConnections: c.direct, poolerConnections: c.pooler })),
    ...(Object.values(SUPABASE_METERS) as Meter[]).map(m => ({
        kind: 'usage', item: m.item, priceUsd: m.usd, per: `${m.per === 1 ? '' : `${m.per.toLocaleString('en-US')} `}${m.unit}${m.per === 1 || m.unit === 'GB' ? '' : 's'} over the quota`,
        unit: m.unit, includedFree: included(m.free), includedPro: included(m.pro), includedTeam: included(m.team),
    })),
    ...Object.values(SUPABASE_ADDONS).map(a => ({ kind: 'add-on', item: a.item, priceUsd: a.usd, per: a.per })),
];
const PRICE_COLUMNS = {
    kind: 'plan, compute, usage or add-on', item: 'What is sold', priceUsd: 'The price in US dollars', per: 'What the price is for',
    unit: 'The unit of the quotas', includedFree: 'How much the Free plan includes', includedPro: 'How much the Pro plan includes', includedTeam: 'How much the Team plan includes',
    vcpus: 'The vCPUs of a compute size', memoryGb: 'Its memory', directConnections: 'Its direct connections to the database', poolerConnections: 'Its connections through the pooler',
};
const priceRows = prices.map(row => Object.fromEntries(Object.keys(PRICE_COLUMNS).map(column => [column, row[column] ?? null])));
write('supabase_pricing.json', {
    name: 'Supabase pricing : plans, compute sizes, quotas and overage',
    page: 'https://apimaker.dev/supabase-alternative/pricing',
    license: LICENSE,
    credit: 'Credit API Maker (https://apimaker.dev) when you use this data.',
    date: SUPABASE_PRICES.checked,
    source: SUPABASE_PRICES.source,
    note: 'Read on the public pricing page of Supabase on the day of `date`. Prices change : check that page before you decide. The Enterprise plan has no public prices.',
    computeCreditsUsdPerMonth: SUPABASE_PRICES.computeCredits,
    columns: PRICE_COLUMNS,
    prices: priceRows,
});
writeCsv('supabase_pricing.csv', priceRows, '/supabase-alternative/pricing#dataset');

// ── Every measurement in one table ──

interface Measured {
    benchmark: string; date: string; system: string; version: string; machine: string; vcpus: number; memoryGb: number; protocol: string; database: string; call: string; caller: string;
    unit: 'request' | 'screen'; connections: number; perSecond: number; p50Ms: number | null; p99Ms: number | null; errors: number | null; source: string;
}
const gb = (mb: number) => Math.round(mb / 1024);
const versionOf = (text: string) => text.replace(/^(api_maker_be|API Maker) /, '').replace(/^self-hosted\/v?/, '').split(' : ')[0];
type Row = { system: string; version: string; database: string; description: string; caller: string; requestsPerSecond: number; p50Ms: number; p99Ms: number; errors: number };
const compared = (benchmark: string, rows: Row[], run: { date: string; vcpus: number; ramMB: number; connections: number }, protocol: string, source: string): Measured[] => rows.map(r => ({
    benchmark, date: run.date, system: r.system, version: r.version, machine: 'Linode cloud server', vcpus: run.vcpus, memoryGb: gb(run.ramMB), protocol, database: r.database,
    call: r.description, caller: r.caller, unit: 'request', connections: run.connections, perSecond: r.requestsPerSecond, p50Ms: r.p50Ms, p99Ms: r.p99Ms, errors: r.errors, source,
}));
const ofApp = (app: string, run: any, rows: any[], source: string): Measured[] => rows.map(r => ({
    benchmark: app, date: run.apiMaker.at.slice(0, 10), system: r.system, version: versionOf((r.system === 'API Maker' ? run.apiMaker : run.supabase).version),
    machine: 'virtual machine', vcpus: run.machine.given.cpus, memoryGb: gb(run.machine.given.memoryMb), protocol: 'HTTP', database: 'PostgreSQL',
    call: r.part && r.part !== 'the backend alone' ? `${r.description} (${r.part})` : r.description, caller: '',
    unit: r.screensPerSecond ? 'screen' : 'request', connections: r.connections, perSecond: r.screensPerSecond || r.requestsPerSecond, p50Ms: r.p50Ms, p99Ms: r.p99Ms,
    errors: r.failedRequests ?? r.notSuccess + r.connectionErrors, source,
}));
const REST_CALLS: [key: keyof (typeof restResults)[number], call: string, caller: string][] = [
    ['getAll', CALLS['get-all'], 'public'], ['getAllBothTokens', CALLS['get-all'], 'signed in'], ['getAllCached', CALLS['get-all-cached'], 'public'],
    ['getById', CALLS['get-by-id'], 'public'], ['getByIdBothTokens', CALLS['get-by-id'], 'signed in'], ['getByIdCached', CALLS['get-by-id-cached'], 'public'],
    ['getAllByStream', 'Read a whole table (10 rows) as a stream', 'public'], ['getAllByStreamBothTokens', 'Read a whole table (10 rows) as a stream', 'signed in'],
    ['customApi', CALLS['code-get-all'], 'public'], ['customApiBothTokens', CALLS['code-get-all'], 'signed in'], ['customApiSandbox', CALLS['sandbox-get-all'], 'public'],
    ['getAllWithPreHook', CALLS['hook'], 'signed in'], ['insert', CALLS['insert'], 'public'],
];
const COMPATIBLE = 'https://apimaker.dev/supabase-compatible-projects';
const measurements: Measured[] = [
    ...compared('API Maker vs Supabase', supabaseCalls, S, 'HTTPS', 'https://apimaker.dev/compare/supabase'),
    ...compared('API Maker vs Hasura', hasuraCalls, H, 'HTTP', 'https://apimaker.dev/compare/hasura'),
    ...compared('API Maker vs Directus', directusCalls, D, 'HTTP', 'https://apimaker.dev/compare/directus'),
    ...ofApp('Midday', B, middayCalls, `${COMPATIBLE}/midday`),
    ...ofApp('Atomic CRM', C, crmCalls, `${COMPATIBLE}/atomic-crm`),
    ...ofApp('Grida', G, gridaCalls, `${COMPATIBLE}/grida`),
    ...ofApp('Zola', Z, zolaRuns.map(({ row }) => row), `${COMPATIBLE}/zola`),
    ...restResults.flatMap(r => REST_CALLS.map(([key, call, caller]): Measured => ({
        benchmark: 'API Maker on seven servers', date: BENCH_SERVERS.find(s => s.slug === r.server)!.date, system: 'API Maker', version: REST_VERSION, machine: r.server, vcpus: r.vcpus,
        memoryGb: r.ramGB, protocol: 'HTTP', database: r.database, call, caller, unit: 'request', connections: BENCH_RUN.connections, perSecond: Number(r[key]), p50Ms: null,
        p99Ms: key === 'getAll' ? r.getAllP99Ms : null, errors: null, source: `https://docs.apimaker.dev/v4/docs/benchmarks/${r.server}.html`,
    }))),
];
if (measurements.some(m => !(m.perSecond > 0) || !m.version || !m.call)) throw new Error('datasets.ts : a measurement without its number, its version or its call');
write('backend_benchmarks.json', {
    name: 'Backend benchmarks in one table : API Maker, Supabase, Hasura and Directus',
    page: 'https://apimaker.dev/datasets#backend-benchmarks',
    license: LICENSE,
    credit: CREDIT,
    date: measurements.map(m => m.date).sort().at(-1),
    note: 'Compare rows of the same benchmark only : another one ran on another machine, with other data. The page in `source` says how each was measured.',
    columns: {
        benchmark: 'The run a row belongs to', date: 'The day of the run', system: 'The product', version: 'Its version', machine: 'The kind of machine, or the server of the docs',
        vcpus: 'vCPUs of the machine', memoryGb: 'Memory of the machine', protocol: 'HTTP or HTTPS', database: 'The database, empty when the call reads none', call: 'What was asked',
        caller: 'public or signed in, where the run tells them apart', unit: 'request, or screen : every request one screen of an app makes', connections: 'Connections at once',
        perSecond: 'Requests or screens answered in a second', p50Ms: 'Half of the answers came within', p99Ms: '99 % of the answers came within', errors: 'Failed answers', source: 'The page with the method',
    },
    measurements,
});
writeCsv('backend_benchmarks.csv', measurements as unknown as Record<string, unknown>[], '/datasets#backend-benchmarks', measurements.map(m => m.date));

// ── More and more connections ──

const byConnections = [
    ...vsSupabase.flatMap(({ system, side }) => side.sweep.map(row => ({ benchmark: 'API Maker vs Supabase', protocol: 'HTTPS', database: 'PostgreSQL', system, side, row, errors: row.errors, date: S.date }))),
    ...vsHasura.flatMap(({ system, side }) => side.sweeps.flatMap(sweep => sweep.rows.map(row => ({
        benchmark: 'API Maker vs Hasura', protocol: 'HTTP', database: DB_NAMES[sweep.db], system, side, row, errors: row.failures, date: H.date,
    })))),
    ...vsDirectus.flatMap(({ system, side }) => side.sweep.map(row => ({ benchmark: 'API Maker vs Directus', protocol: 'HTTP', database: 'PostgreSQL', system, side, row, errors: row.errors, date: D.date }))),
].map(({ benchmark, protocol, database, system, side, row, errors, date }) => ({
    benchmark, date, system, version: side.version, protocol, database, connections: row.connections, requestsPerSecond: row.rps, p99Ms: row.p99, errors,
}));
write('backend_speed_by_connections.json', {
    page: 'https://apimaker.dev/datasets#speed-by-connections',
    license: LICENSE,
    credit: CREDIT,
    date: byConnections.map(row => row.date).sort().at(-1),
    note: 'Compare rows of the same benchmark only : another one ran on other servers.',
    measuredOn: MEASURED_ON,
    call: CALLS['get-all'],
    machine: { vcpus: S.vcpus, memoryMb: S.ramMB, cpu: S.cpu, os: S.os },
    columns: { benchmark: 'The run a row belongs to', connections: 'Clients which ask at the same time', errors: 'Failed answers' },
    rows: byConnections,
});
writeCsv('backend_speed_by_connections.csv', byConnections, '/datasets#speed-by-connections', byConnections.map(row => row.date));

// ── The answers of Supabase which are compared (datasets-import.ts) ──

const ANSWERS = JSON.parse(fs.readFileSync(path.join(__dirname, 'datasets', 'supabase-answers.json'), 'utf8'));
const answers = ANSWERS.rows.map((row: any) => ({ area: row.area, asked: row.asked, answersCompared: row.answers, listedDifferences: row.noted, answersCoveredByADifference: row.covered, story: row.story }));
const sum = (rows: any[], key: string) => rows.reduce((all, row) => all + row[key], 0);
write('supabase_answers_compared.json', {
    page: 'https://apimaker.dev/supabase-alternative/compatibility#answers',
    license: LICENSE,
    credit: 'Credit API Maker (https://apimaker.dev) when you use this data.',
    date: ANSWERS.recorded,
    supabase: ANSWERS.supabase,
    answers: sum(answers, 'answersCompared'),
    source: 'https://github.com/SAVA-Info-Systems-Pvt-Ltd/api-maker/tree/main/api_maker_be/tools/supabase_compat',
    columns: {
        area: 'The part of Supabase', asked: 'What is asked', answersCompared: 'Answers of Supabase which API Maker must give too',
        listedDifferences: 'Entries in the list of differences on purpose, each with its reason', answersCoveredByADifference: 'Answers these entries cover : they may differ. Every other one is the same',
        story: 'The name of the story in the repository, which asks them',
    },
    rows: answers,
});
writeCsv('supabase_answers_compared.csv', answers, '/supabase-alternative/compatibility#answers');

// ── Open source projects which use Supabase (datasets-projects.py) ──

const PROJECTS = JSON.parse(fs.readFileSync(path.join(__dirname, 'datasets', 'open-source-supabase-projects.json'), 'utf8'));
write('open_source_supabase_projects.json', {
    page: 'https://apimaker.dev/datasets/open-source-supabase-projects',
    license: LICENSE,
    credit: 'Credit API Maker (https://apimaker.dev) when you use this data. The names and descriptions belong to the projects.',
    date: PROJECTS.read,
    stars: PROJECTS.stars,
    repositoriesRead: PROJECTS.searched,
    columns: {
        repository: 'The repository on GitHub', url: 'Its address', description: 'What it says of itself on GitHub', language: 'Its main language, by GitHub',
        license: 'Its license by GitHub ; Other : one GitHub does not know, empty : none found', stars: 'Its stars on the day it was read', lastPush: 'The day of its last push',
        migrations: 'SQL files in supabase/migrations', edgeFunctions: 'Functions in supabase/functions', tables: 'CREATE TABLE statements in the migrations',
        policies: 'CREATE POLICY statements in the migrations', functions: 'CREATE FUNCTION statements in the migrations', triggers: 'CREATE TRIGGER statements in the migrations',
        storage: 'Whether the migrations name the buckets or the objects of Storage', realtime: 'Whether they name Realtime', cron: 'Whether they plan a job with pg_cron',
        vector: 'Whether they use pgvector', commit: 'The commit which was read',
    },
    projects: PROJECTS.rows,
});
writeCsv('open_source_supabase_projects.csv', PROJECTS.rows, '/datasets/open-source-supabase-projects#dataset');

// ── What the pages say of each file, and the rows a page shows ──

const SHARED = path.join(__dirname, '..', 'src', 'app', 'shared');
const LIST = path.join(SHARED, 'datasets', 'all.ts');
const DOCS_DATA = path.join(__dirname, '..', '..', 'api-maker-docs', 'docs', 'data');
const kb = (file: string) => Math.max(1, Math.round(fs.statSync(file).size / 1024));
const missing = Object.keys(META).filter(id => !facts[id]);
if (missing.length) throw new Error(`datasets.ts : no data for ${missing.join(', ')}`);
const docsIndex = path.join(DOCS_DATA, 'index.json');
const ofDocs: Record<string, unknown>[] = fs.existsSync(docsIndex)
    ? JSON.parse(fs.readFileSync(docsIndex, 'utf8')).datasets.map((d: any) => {
        if (!DOCS_META[d.name]) throw new Error(`datasets.ts : ${d.name} of the docs has no card in datasets-meta.ts`);
        const [page] = d.page.split('#');
        return {
            id: d.name, ...DOCS_META[d.name], url: d.page, ld: `${page}#dataset-${d.name.replace(/_/g, '-')}`, name: d.title, description: d.description,
            rows: d.rows, columns: Object.keys(d.columns).length, date: d.date,
            files: d.files.map((f: any) => ({ format: f.format.toUpperCase(), url: f.url, kb: kb(path.join(DOCS_DATA, path.basename(f.url))) })),
        };
    })
    : require(LIST).DOCS_DATASETS;
const titles = [...Object.values(facts), ...ofDocs].map(item => item['name']);
if (new Set(titles).size !== titles.length) throw new Error('datasets.ts : two datasets have the same name');
const made = (file: string, lines: string[]) => {
    const at = path.join(SHARED, file);
    fs.mkdirSync(path.dirname(at), { recursive: true });
    fs.writeFileSync(at, ['// Made by build-work/datasets.ts (npm run generate-datasets) from the data itself : do not edit.', ...lines, ''].join('\n'), { encoding: 'utf8' });
};
const constant = (id: string) => id.toUpperCase();
for (const [id, fact] of Object.entries(facts)) {
    made(`datasets/${id}.ts`, ["import type { SiteDataset } from '../dataset-ld';", '', `export const ${constant(id)}: SiteDataset = ${JSON.stringify(fact, null, 4)};`]);
}
for (const file of fs.readdirSync(path.join(SHARED, 'datasets'))) {
    if (file !== 'all.ts' && !facts[file.replace(/\.ts$/, '')]) fs.rmSync(path.join(SHARED, 'datasets', file));
}
made('datasets/all.ts', [
    '// Every dataset, in the order of /datasets : the ones of this site, and the ones of the docs (docs/data of api-maker-docs)',
    "import type { DocsDataset, SiteDataset } from '../dataset-ld';",
    ...Object.keys(META).map(id => `import { ${constant(id)} } from './${id}';`),
    '',
    `export const SITE_DATASETS: SiteDataset[] = [\n${Object.keys(META).map(id => `    ${constant(id)},`).join('\n')}\n];`,
    '',
    `export const DOCS_DATASETS: DocsDataset[] = ${JSON.stringify(ofDocs, null, 4)};`,
]);
made('datasets-tables.ts', [
    '// The rows the pages show in a table : /datasets and /supabase-alternative/compatibility.',
    '',
    '// The same read on every product, a row for each run : [benchmark, protocol, product, version, answers a second, p99 in ms]',
    `export const SPEEDS: [string, string, string, string, number, number][] = ${JSON.stringify(measurements
        .filter(m => m.benchmark.startsWith('API Maker vs') && m.database === 'PostgreSQL' && m.call === CALLS['get-all'] && m.caller === 'public')
        .map(m => [m.benchmark, m.protocol, m.system, m.version, m.perSecond, m.p99Ms]))};`,
    '',
    '// The same read with more connections, on PostgreSQL : [benchmark, product, connections, answers a second, p99 in ms]',
    `export const BY_CONNECTIONS: [string, string, number, number, number][] = ${JSON.stringify(byConnections.filter(row => row.database === 'PostgreSQL')
        .map(row => [row.benchmark, row.system, row.connections, row.requestsPerSecond, row.p99Ms]))};`,
    '',
    '// The answers of Supabase which are compared : [area, what is asked, answers, listed differences, answers they cover]',
    `export const ANSWERS: [string, string, number, number, number][] = ${JSON.stringify(answers.map((row: any) =>
        [row.area, row.asked, row.answersCompared, row.listedDifferences, row.answersCoveredByADifference]))};`,
]);
made('open-source-supabase-projects-data.ts', [
    '// Open source projects which use Supabase, for /datasets/open-source-supabase-projects. The files have more : public/json/open_source_supabase_projects.*',
    '',
    'export interface SupabaseProject {',
    '    repository: string; description: string | null; language: string | null; license: string | null; stars: number;',
    '    migrations: number; edgeFunctions: number; tables: number; policies: number; functions: number; triggers: number;',
    '    storage: boolean; realtime: boolean; cron: boolean; vector: boolean;',
    '}',
    '',
    `export const PROJECTS_READ = { date: '${PROJECTS.read}', stars: ${PROJECTS.stars}, repositories: ${PROJECTS.searched} };`,
    `export const SUPABASE_PROJECTS: SupabaseProject[] = [\n${PROJECTS.rows.map(({ url: _url, lastPush: _push, commit: _commit, ...row }: any) => `    ${JSON.stringify(row)},`).join('\n')}\n];`,
]);
console.log(`datasets: ${Object.keys(facts).length} of the site and ${ofDocs.length} of the docs`);
