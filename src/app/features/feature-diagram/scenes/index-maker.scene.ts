import { Kit, Pt, pt } from '../feature-kit';
import { FeatureLog, FeatureScene, Frame, Tone, counted, pulse, ramp, tween, typed } from '../feature-scene';

/*
 * Index Maker, automatic mode : a scanning period records the query shapes of the APIs, explain says which ones use
 * no index, the picker decides with the thresholds of the settings, the index is created here and written into the
 * migration script am_index_maker, which every environment runs on deploy.
 *
 *   period (recording) ─▶ shapes : orders {customer_id, status} · 1,240 calls · 310 ms ─▶ explain ─▶ no index
 *   decide : orders → WRITTEN (2.4M rows, 310 ms) · customers → SMALL_TABLE (599 rows) · products → COVERED_BY_EXISTING_INDEX
 *   am_index_maker.ts : INDEXES = [{ instance, database, collection, name, fields, ... }] ─▶ CREATE INDEX here ─▶ CREATED
 *   git pull PROD ─▶ MIGRATION_SCRIPTS ─▶ createIndexes ─▶ CREATED on PROD ─▶ next period in 6 h ─▶ 310 ms → 4 ms
 *
 * From the backend : utils/index-maker/IndexMakerAutoUtils (the loop), IndexMakerUtils.evaluatePeriod (explain, the
 * picker, the script, the databases), algorithms/index-maker/IndexMakerCandidatePicker (the decisions and their reasons),
 * IndexMakerScriptCodec (the JSON region of the script), the defaults of enums/shared/index-maker/EIndexMaker.
 */

interface Box { x: number; y: number; w: number; h: number; }

interface Layout {
    compact: boolean;
    period: Box;
    shapes: Box;
    decisions: Box;
    script: Box;
    db: Box;
    deploy: Box;
}

const WIDE: Layout = {
    compact: false,
    period: { x: 16, y: 14, w: 226, h: 126 },
    decisions: { x: 16, y: 152, w: 226, h: 264 },
    shapes: { x: 258, y: 14, w: 276, h: 150 },
    script: { x: 258, y: 176, w: 276, h: 240 },
    db: { x: 550, y: 14, w: 194, h: 150 },
    deploy: { x: 550, y: 176, w: 194, h: 240 },
};

const COMPACT: Layout = {
    compact: true,
    period: { x: 12, y: 10, w: 356, h: 112 },
    shapes: { x: 12, y: 134, w: 356, h: 150 },
    decisions: { x: 12, y: 296, w: 356, h: 214 },
    script: { x: 12, y: 522, w: 356, h: 238 },
    db: { x: 12, y: 772, w: 172, h: 168 },
    deploy: { x: 196, y: 772, w: 172, h: 168 },
};

// The recorded shapes : the query, its calls during the period, its average time, and what explain says.
interface Shape { api: string; find: string; table: string; calls: number; ms: number; rows: string; index: 'none' | 'full' | 'covered'; }

const SHAPES: Shape[] = [
    { api: 'POST /orders/query', find: '{ customer_id, status }', table: 'orders', calls: 1240, ms: 310, rows: '2.4M', index: 'none' },
    { api: 'GET /customers', find: '{ first_name }', table: 'customers', calls: 12, ms: 4, rows: '599', index: 'none' },
    { api: 'POST /products/query', find: '{ sku }', table: 'products', calls: 86, ms: 2, rows: '18k', index: 'full' },
];

const DECISIONS: [string, string, Tone][] = [
    ['orders · customer_id, status', 'WRITTEN · 2.4M rows, 310 ms', 'write'],
    ['customers · first_name', 'SMALL_TABLE · 599 rows', 'info'],
    ['products · sku', 'USES_INDEX · ux_products_sku', 'ok'],
];

const SCRIPT = [
    'import * as T from \'types\';',
    '',
    '// <am-index-maker-indexes>',
    'const INDEXES: T.IIndexMakerScriptEntry[] = [',
    '    {',
    '        "instance": "mysql8",',
    '        "database": "inventory",',
    '        "collection": "orders",',
    '        "name": "am_ix_orders_customer_id_status_3f9a1c",',
    '        "fields": [{ "name": "customer_id" },',
    '                   { "name": "status" }],',
    '        "source": "AUTOMATIC",',
    '        "reason": "1,240 calls, 310 ms, 2.4M rows"',
    '    }',
    '];',
    '// </am-index-maker-indexes>',
    '',
    'async function main(g: T.IAMGlobal) {',
    '    return g.sys.system.createIndexes({',
    '        indexes: INDEXES, ifNotExists: true });',
    '}',
];
const SCRIPT_HEAD = 4; // lines typed before the entry
const SCRIPT_ENTRY = [4, 13]; // lines of the entry, typed while the script is written

const STAGES = ['COMMITTING', 'MIGRATION_SCRIPTS', 'CACHE_RESET', 'COMPLETED'];

// ── The story, as times from the start of each step ──────────
const T0 = { start: 0.3, q1: 1.0, q2: 1.6, q3: 2.2, q4: 2.9, q5: 3.5, end: 4.4 };
const T1 = { ask: 0.4, back: 1.2, verdict: 1.6, ask2: 2.0, verdict2: 2.9, ask3: 3.1, verdict3: 3.8 };
const T2 = { settings: 0.3, size: 1.0, d0: 1.9, d1: 2.7, d2: 3.4, name: 4.1 };
const T3 = { type: 0.3, done: 2.6, mark: 3.2 };
const T4 = { create: 0.3, created: 1.0, pull: 1.8, commit: 2.4, stage: 3.0, run: 3.6, prodCreated: 4.4, done: 5.0 };
const T5 = { fast: 0.5, next: 1.6, tick: 2.4 };

export const INDEX_MAKER: FeatureScene = {
    id: 'index-maker',
    aria: 'Diagram of the automatic mode of Index Maker in API Maker: an automatic scanning period records the query shapes of the APIs '
        + 'with their number of calls and average time; explain on the MySQL database says the orders query on customer_id and status uses '
        + 'no index; the picker decides with the settings: orders gets an index because the table has 2.4 million rows and the query takes '
        + '310 milliseconds, customers is too small, products already uses an index; the index definition is written as JSON into the '
        + 'migration script am_index_maker and created on this server; a Git pull to production runs the script and creates the same index '
        + 'there; the next period starts six hours later and the orders query now takes 4 milliseconds.',
    wide: [760, 430],
    compact: [380, 952],
    steps: [
        {
            label: 'Record',
            icon: 'fa-play',
            title: 'A period records on its own.',
            text: 'Every six hours the loop starts a scanning period of thirty minutes. The queries of your APIs are grouped by the shape of their condition, with their calls and their time.',
            duration: 5,
            stillAt: 4.5,
        },
        {
            label: 'Explain',
            icon: 'fa-magnifying-glass-chart',
            title: 'Your database says which ones use no index.',
            text: 'When the period ends, every shape is run through explain with a recorded sample. The orders query reads the whole table.',
            duration: 4.5,
            stillAt: 4.1,
        },
        {
            label: 'Decide',
            icon: 'fa-scale-balanced',
            title: 'The picker weighs each shape against your thresholds.',
            text: 'Slow or frequent, on a table big enough, not covered by an existing index, under the limit of indexes per table. Every decision is kept with its reason.',
            duration: 5,
            stillAt: 4.6,
        },
        {
            label: 'Script',
            icon: 'fa-file-code',
            title: 'The index goes into am_index_maker as JSON.',
            text: 'A migration script that always exists and can not be deleted. Index Maker rewrites only the list between the markers; the code applies it.',
            duration: 4,
            stillAt: 3.6,
        },
        {
            label: 'Apply & deploy',
            icon: 'fa-code-pull-request',
            title: 'Created here, created everywhere.',
            text: 'The index is created on this server at once. Every other environment runs the script on its next deploy: an index which exists already is left alone, so the script can run again and again.',
            duration: 6,
            stillAt: 5.4,
        },
        {
            label: 'Watch',
            icon: 'fa-repeat',
            title: 'The query is fast, the loop keeps watching.',
            text: 'The orders query drops from 310 ms to 4 ms. One server of the cluster ticks once a minute; nothing is added to your requests.',
            duration: 4.5,
            stillAt: 4,
        },
    ],
    legend: [['req', 'Recorded'], ['warn', 'No index'], ['write', 'Written'], ['ok', 'Created']],
    metrics: [
        { label: 'Shapes', unit: 'recorded', initial: '3', value: f => String(shapesSeen(f)) },
        { label: 'No index', unit: 'shapes', initial: '2', value: f => (f.T >= f.s[1] + T1.verdict ? String(noIndexCount(f)) : '0') },
        { label: 'Indexes', unit: 'written', initial: '1', value: f => (f.T >= f.s[3] + T3.done ? '1' : '0') },
        { label: 'orders query', unit: 'ms', initial: '4', value: f => (f.T >= f.s[5] + T5.fast ? '4' : f.T >= f.s[0] + T0.q1 ? '310' : '–') },
    ],
    logs: (s: number[]): FeatureLog[] => [
        { at: s[0] + T0.start, text: 'Automatic 2026-09-29 10:00 · recording · 30 min', tone: 'req' },
        { at: s[0] + T0.q1, text: 'POST /orders/query · find { customer_id, status } · 310 ms', tone: 'req' },
        { at: s[1] + T1.verdict, text: 'explain · orders · full scan of 2.4M rows · no index', tone: 'warn' },
        { at: s[2] + T2.d0, text: 'orders · customer_id, status → WRITTEN', tone: 'write' },
        { at: s[2] + T2.d1, text: 'customers · first_name → SMALL_TABLE (599 rows, under 10,000)', tone: 'info' },
        { at: s[3] + T3.done, text: 'am_index_maker.ts · 1 entry · am_ix_orders_customer_id_status_3f9a1c', tone: 'write' },
        { at: s[4] + T4.created, text: 'CREATE INDEX on mysql8 · inventory.orders · CREATED', tone: 'ok' },
        { at: s[4] + T4.prodCreated, text: 'git pull PROD · MIGRATION_SCRIPTS · am_index_maker · CREATED', tone: 'ok' },
        { at: s[5] + T5.fast, text: 'POST /orders/query · 4 ms · index am_ix_orders_customer_id_status_3f9a1c', tone: 'ok' },
        { at: s[5] + T5.next, text: 'next automatic period in 6 h', tone: 'info' },
    ],
    draw,
};

// ── What the frame knows ──────────────────────────────────────
function shapeTimes(s: number[]): number[] {
    return [s[0] + T0.q1, s[0] + T0.q3, s[0] + T0.q5];
}

function shapesSeen(f: Frame): number {
    return counted(f.T, shapeTimes(f.s));
}

function verdictTimes(s: number[]): number[] {
    return [s[1] + T1.verdict, s[1] + T1.verdict2, s[1] + T1.verdict3];
}

function noIndexCount(f: Frame): number {
    let n = 0;
    verdictTimes(f.s).forEach((t, i) => {
        if (f.T >= t && SHAPES[i].index === 'none') n++;
    });
    return n;
}

function indexCreatedHere(f: Frame): boolean {
    return f.T >= f.s[4] + T4.created;
}

function draw(k: Kit, f: Frame): void {
    const L = f.compact ? COMPACT : WIDE;
    drawWires(k, f, L);
    drawPeriod(k, f, L);
    drawShapes(k, f, L);
    drawDecisions(k, f, L);
    drawScript(k, f, L);
    drawDb(k, f, L);
    drawDeploy(k, f, L);
    drawTrips(k, f, L);
}

// ── Paths ─────────────────────────────────────────────────────
function shapesToDb(L: Layout): Pt[] {
    const a = L.shapes;
    const b = L.db;
    if (L.compact) {
        const x = a.x + a.w - 30;
        return [pt(x, a.y + a.h), pt(x, a.y + a.h + 6), pt(b.x + b.w - 20, a.y + a.h + 6), pt(b.x + b.w - 20, b.y)];
    }
    const y = a.y + 70;
    return [pt(a.x + a.w, y), pt(b.x, y)];
}

function scriptToDb(L: Layout): Pt[] {
    const a = L.script;
    const b = L.db;
    if (L.compact) {
        const x = b.x + b.w / 2;
        return [pt(x, a.y + a.h), pt(x, b.y)];
    }
    const y = a.y + 40;
    return [pt(a.x + a.w, y), pt(b.x + 30, y), pt(b.x + 30, b.y + b.h)];
}

function scriptToDeploy(L: Layout): Pt[] {
    const a = L.script;
    const b = L.deploy;
    if (L.compact) {
        const x = b.x + b.w / 2;
        return [pt(x, a.y + a.h), pt(x, b.y)];
    }
    const y = a.y + a.h - 40;
    return [pt(a.x + a.w, y), pt(b.x, y)];
}

function decisionsToScript(L: Layout): Pt[] {
    const a = L.decisions;
    const b = L.script;
    if (L.compact) {
        const x = a.x + 40;
        return [pt(x, a.y + a.h), pt(x, b.y)];
    }
    const y = a.y + 60;
    return [pt(a.x + a.w, y), pt(b.x, y)];
}

const back = (pts: Pt[]) => pts.slice().reverse();

function drawWires(k: Kit, f: Frame, L: Layout): void {
    const a = ramp(f.T, f.s[0] + 0.3, 0.4);
    k.wire(shapesToDb(L), { flow: 'req', active: f.step === 1 ? 0.7 : 0.15, alpha: a });
    k.wire(decisionsToScript(L), { flow: 'write', active: f.step === 3 ? 0.7 : 0.15, alpha: a });
    k.wire(scriptToDb(L), { flow: 'ok', active: f.step === 4 && f.st < T4.pull ? 0.7 : 0.15, alpha: a });
    k.wire(scriptToDeploy(L), { flow: 'ok', active: f.step === 4 && f.st >= T4.pull ? 0.7 : 0.15, alpha: a });
}

function drawTrips(k: Kit, f: Frame, L: Layout): void {
    const s = f.s;
    const T = f.T;
    // explain : a question to the database and its verdict back, for every shape
    k.flight(shapesToDb(L), T, s[1] + T1.ask, 0.5, 'req');
    k.flight(back(shapesToDb(L)), T, s[1] + T1.back, 0.4, 'warn');
    k.flight(shapesToDb(L), T, s[1] + T1.ask2, 0.45, 'req');
    k.flight(back(shapesToDb(L)), T, s[1] + T1.verdict2 - 0.4, 0.4, 'warn');
    k.flight(shapesToDb(L), T, s[1] + T1.ask3, 0.4, 'req');
    k.flight(back(shapesToDb(L)), T, s[1] + T1.verdict3 - 0.35, 0.35, 'ok');
    // the decision becomes an entry of the script
    k.flight(decisionsToScript(L), T, s[3] + 0.0, 0.5, 'write', { r: 3.6 });
    // CREATE INDEX on this server
    k.flight(scriptToDb(L), T, s[4] + T4.create, 0.6, 'write', { r: 3.6 });
    k.flight(back(scriptToDb(L)), T, s[4] + T4.created, 0.4, 'ok');
    // the script goes with the deploy
    k.flight(scriptToDeploy(L), T, s[4] + T4.run, 0.5, 'write', { r: 3.6 });
}

// ── The automatic scanning period ─────────────────────────────
function drawPeriod(k: Kit, f: Frame, L: Layout): void {
    const b = L.period;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    const recording = f.step === 0;
    const nextDue = T >= s[5] + T5.next;
    const tag = recording ? 'recording' : nextDue ? 'next in 6 h' : f.step === 5 ? 'ended' : 'evaluating';
    k.card(b.x, b.y, b.w, b.h, { title: 'Automatic 10:00', icon: 'stopwatch', tone: recording ? 'req' : 'info', tag, glow: pulse(T, s[0] + T0.start, 1) });
    // the window fills while the period records
    const progress = recording ? tween(T, s[0] + T0.start, s[1] - s[0] - T0.start, 0, 1) : 1;
    const barY = b.y + (c ? 40 : 44);
    k.text('30 min window', b.x + 12, barY, { size: 7.6, weight: 600, color: k.pal.muted });
    k.text(`${Math.round(progress * 30)} min`, b.x + b.w - 12, barY, { size: 7.6, weight: 700, color: k.tone(recording ? 'req' : 'ok'), align: 'right' });
    k.bar(b.x + 12, barY + 9, b.w - 24, 6, progress, recording ? 'req' : 'ok');
    // what it watches
    const rows: [string, string][] = [['every instance', 'database APIs'], ['shapes', String(shapesSeen(f))], ['calls', String(callsSeen(f))]];
    rows.forEach(([label, value], i) => {
        const y = barY + (c ? 30 : 34) + i * (c ? 17 : 20);
        k.text(label, b.x + 12, y, { size: 7.8, weight: 600, color: k.pal.muted });
        k.text(value, b.x + b.w - 12, y, { size: 8, weight: 700, mono: true, color: k.pal.text, align: 'right' });
    });
}

function callsSeen(f: Frame): number {
    const s = f.s;
    const T = f.T;
    const t = shapeTimes(s);
    let n = 0;
    SHAPES.forEach((shape, i) => {
        const start = t[i];
        if (T < start) return;
        const full = i === 0 ? 2.2 : 0.9; // the count runs up during the step
        n += Math.round(shape.calls * Math.min(1, (T - start) / full));
    });
    return n;
}

// ── The recorded query shapes ─────────────────────────────────
function drawShapes(k: Kit, f: Frame, L: Layout): void {
    const b = L.shapes;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    k.card(b.x, b.y, b.w, b.h, { title: 'Recorded query shapes', icon: 'list', tone: 'req', tag: `${shapesSeen(f)} shapes` });
    const times = shapeTimes(s);
    const verdicts = verdictTimes(s);
    const y0 = b.y + (c ? 42 : 46);
    const rowH = c ? 34 : 34;
    SHAPES.forEach((shape, i) => {
        const a = ramp(T, times[i], 0.35);
        if (a <= 0) return;
        const y = y0 + i * rowH;
        k.push(a);
        // the API and its shape
        k.method(b.x + 12, y, shape.api.split(' ')[0], 7.6);
        k.text(shape.api.split(' ')[1], b.x + (c ? 52 : 54), y, { size: 8, weight: 600, mono: true, color: k.pal.text, max: c ? 110 : 120 });
        k.text(`find ${shape.find}`, b.x + 12, y + 14, { size: 7.4, weight: 500, mono: true, color: k.pal.muted, max: b.w - 120 });
        // the numbers
        const calls = Math.round(shape.calls * Math.min(1, (T - times[i]) / (i === 0 ? 2.2 : 0.9)));
        const fast = i === 0 && T >= s[5] + T5.fast;
        k.text(`${calls.toLocaleString('en-US')} calls`, b.x + b.w - 12, y, { size: 7.8, weight: 700, mono: true, color: k.pal.text, align: 'right' });
        k.text(`${fast ? 4 : shape.ms} ms`, b.x + b.w - 12, y + 14, { size: 7.8, weight: 700, mono: true, color: fast ? k.tone('ok') : shape.ms >= 100 ? k.tone('warn') : k.pal.muted, align: 'right' });
        // the verdict of explain
        const va = ramp(T, verdicts[i], 0.3);
        if (va > 0) {
            k.push(va);
            const usesIndex = shape.index !== 'none' || fast;
            const label = usesIndex ? 'index' : 'no index';
            k.pill(b.x + b.w - (c ? 96 : 100), y + 7, label, { tone: usesIndex ? 'ok' : 'warn', solid: !usesIndex, size: 7, h: 14 });
            k.pop();
        }
        k.pop();
    });
}

// ── The decisions of the picker ───────────────────────────────
function drawDecisions(k: Kit, f: Frame, L: Layout): void {
    const b = L.decisions;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    const on = f.step >= 2;
    k.card(b.x, b.y, b.w, b.h, { title: 'Decisions', icon: 'scale-balanced', tone: 'write', tag: on ? '1 of 3 gets an index' : undefined, glow: pulse(T, s[2] + T2.d0, 1.2) });
    // the settings the run uses
    const sa = on ? ramp(T, s[2] + T2.settings, 0.4) : 0;
    let x = b.x + 12;
    const chipY = b.y + (c ? 42 : 46);
    if (sa > 0) {
        k.push(sa);
        for (const text of ['rows ≥ 10,000', 'avg ≥ 100 ms', 'calls ≥ 50']) {
            const w = k.chip(x, chipY, text, { tone: 'info', size: 6.8, mono: true });
            x += w + 5;
        }
        k.pop();
    } else {
        k.text('waiting for the period to end', b.x + 12, chipY, { size: 7.8, weight: 600, color: k.pal.muted });
    }
    // the table sizes, read from the catalog (never counted beyond the threshold)
    const sizeA = on ? ramp(T, s[2] + T2.size, 0.4) : 0;
    if (sizeA > 0) {
        k.push(sizeA);
        k.text('sizes : orders 2.4M · customers 599 · products 18k', b.x + 12, chipY + (c ? 18 : 20), { size: 7.2, weight: 600, color: k.pal.muted, max: b.w - 24 });
        k.pop();
    }
    // one line per shape
    const dTimes = [s[2] + T2.d0, s[2] + T2.d1, s[2] + T2.d2];
    DECISIONS.forEach(([what, verdict, tone], i) => {
        const a = on ? ramp(T, dTimes[i], 0.35) : 0;
        if (a <= 0) return;
        const y = chipY + (c ? 40 : 46) + i * (c ? 40 : 52);
        k.push(a);
        const hot = i === 0;
        k.rr(b.x + 8, y - 12, b.w - 16, c ? 34 : 44, 7);
        k.ctx.fillStyle = hot ? k.tint('write') : k.pal.row;
        k.ctx.fill();
        k.dot(b.x + 20, y, 4, k.tone(tone));
        k.text(what, b.x + 30, y, { size: 8, weight: 700, mono: true, color: k.pal.text, max: b.w - 46 });
        k.text(verdict, b.x + 30, y + 15, { size: 7.4, weight: 600, mono: true, color: k.tone(tone), max: b.w - 46 });
        if (hot && !c) {
            const na = ramp(T, s[2] + T2.name, 0.4);
            if (na > 0) {
                k.push(na);
                k.text('am_ix_orders_customer_id_status_3f9a1c', b.x + 30, y + 28, { size: 6.8, weight: 600, mono: true, color: k.pal.muted, max: b.w - 46 });
                k.pop();
            }
        }
        k.pop();
    });
    // the loop, once the story is told
    if (f.step === 5) {
        const a = ramp(T, s[5] + T5.tick, 0.4);
        if (a > 0) {
            k.push(a);
            k.chip(b.x + 12, b.y + b.h - 16, 'loop : one server of the cluster ticks each minute', { tone: 'info', size: 6.8 });
            k.pop();
        }
    }
}

// ── The migration script ──────────────────────────────────────
function drawScript(k: Kit, f: Frame, L: Layout): void {
    const b = L.script;
    const s = f.s;
    const T = f.T;
    const before = f.step < 3;
    // before the write : the script exists, its list is empty
    const lines = before ? SCRIPT.slice(0, SCRIPT_HEAD).concat(['];', '// </am-index-maker-indexes>', '', ...SCRIPT.slice(17)]) : SCRIPT;
    let reveal: number | undefined;
    if (!before) {
        const head = Kit.chars(SCRIPT.slice(0, SCRIPT_HEAD));
        const entry = Kit.chars(SCRIPT.slice(SCRIPT_ENTRY[0], SCRIPT_ENTRY[1] + 1));
        const t = typed(T, s[3] + T3.type, 260, entry);
        reveal = T >= s[3] + T3.done ? undefined : head + t;
    }
    let hl: number | undefined;
    let hlTone: Tone = 'write';
    if (f.step === 4 && f.st < T4.pull) hl = 18;
    else if (f.step === 4) {
        hl = 18;
        hlTone = 'ok';
    } else if (!before && f.step === 3 && T >= s[3] + T3.done) hl = 8;
    const executed = T >= s[4] + T4.created;
    const changed = T >= s[3] + T3.done && !executed;
    k.editor(b.x, b.y, b.w, b.h, lines, {
        title: 'am_index_maker.ts', size: L.compact ? 6.4 : 6.6, lh: L.compact ? 9.6 : 9.8, padY: 7, reveal, cursor: reveal !== undefined, hl, hlTone,
        tag: changed ? 'to run on deploy' : executed ? 'executed here' : before ? 'empty · can not be deleted' : undefined, tagTone: changed ? 'warn' : executed ? 'ok' : 'info',
    });
}

// ── The database of this server ───────────────────────────────
function drawDb(k: Kit, f: Frame, L: Layout): void {
    const b = L.db;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    const created = indexCreatedHere(f);
    k.card(b.x, b.y, b.w, b.h, { title: 'orders', logo: 'mysql', tone: created ? 'ok' : f.step === 1 ? 'warn' : 'res', tag: '2.4M rows', glow: pulse(T, s[4] + T4.created, 1.2) });
    k.text('mysql8 · inventory · this server', b.x + 12, b.y + (c ? 40 : 44), { size: 7.4, weight: 600, color: k.pal.muted, max: b.w - 24 });
    const y0 = b.y + (c ? 60 : 66);
    k.text('indexes', b.x + 12, y0, { size: 7.4, weight: 700, color: k.pal.muted });
    const idx: [string, boolean][] = [['PRIMARY (id)', true], ['am_ix_orders_customer_id_status_3f9a1c', created]];
    idx.forEach(([name, there], i) => {
        const y = y0 + 16 + i * 20;
        const a = there ? (i === 1 ? ramp(T, s[4] + T4.created, 0.4) : 1) : 0.35;
        k.push(a);
        if (there) k.tick(b.x + 18, y, 11, 1, i === 1 ? 'ok' : 'info');
        else k.dot(b.x + 18, y, 3, k.pal.muted);
        k.text(there ? name : 'no index on customer_id, status', b.x + 30, y, { size: 7.2, weight: 600, mono: true, color: there ? k.pal.text : k.pal.muted, max: b.w - 40 });
        k.pop();
    });
    // explain, while it runs
    if (f.step === 1) {
        const a = ramp(T, s[1] + T1.ask, 0.3);
        if (a > 0) {
            k.push(a);
            k.chip(b.x + 12, b.y + b.h - 16, T < s[1] + T1.verdict ? 'EXPLAIN … full scan' : 'EXPLAIN · 3 shapes checked', { tone: T < s[1] + T1.verdict ? 'warn' : 'info', size: 6.8, mono: true });
            k.pop();
        }
    } else if (f.step === 4 && f.st >= T4.create && f.st < T4.pull) {
        const a = ramp(T, s[4] + T4.create, 0.3);
        k.push(a);
        k.chip(b.x + 12, b.y + b.h - 16, created ? 'CREATED' : 'CREATE INDEX …', { tone: created ? 'ok' : 'write', size: 6.8, mono: true, solid: created });
        k.pop();
    } else if (f.step === 5) {
        const a = ramp(T, s[5] + T5.fast, 0.3);
        if (a > 0) {
            k.push(a);
            k.chip(b.x + 12, b.y + b.h - 16, 'orders query · 310 ms → 4 ms', { tone: 'ok', size: 6.8, mono: true });
            k.pop();
        }
    }
}

// ── The deploy : every other environment runs the script ──────
function drawDeploy(k: Kit, f: Frame, L: Layout): void {
    const b = L.deploy;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    const inPull = f.step >= 4 && T >= s[4] + T4.pull;
    const prodCreated = T >= s[4] + T4.prodCreated;
    k.card(b.x, b.y, b.w, b.h, { title: c ? 'PROD deploy' : 'Git pull · PROD', icon: 'code-pull-request', tone: 'req', tag: prodCreated ? 'created' : inPull ? 'running' : 'next deploy', glow: pulse(T, s[4] + T4.prodCreated, 1.2) });
    const times = [s[4] + T4.commit, s[4] + T4.stage, s[4] + T4.prodCreated + 0.2, s[4] + T4.done];
    STAGES.forEach((stage, i) => {
        const y = b.y + (c ? 44 : 48) + i * (c ? 22 : 26);
        const on = inPull ? ramp(T, times[i], 0.3) : 0;
        const running = inPull && T >= times[i] && (i === STAGES.length - 1 ? false : T < times[i + 1]);
        const tone: Tone = i === 1 ? 'write' : i === 3 ? 'ok' : 'req';
        k.push(0.4 + 0.6 * on);
        if (running) k.spinner(b.x + 20, y, 4, tone);
        else if (on > 0.5) k.tick(b.x + 20, y, 11, 1, tone === 'write' ? 'ok' : tone);
        else k.dot(b.x + 20, y, 3, k.pal.muted);
        k.text(stage, b.x + 32, y, { size: 7.4, weight: 700, mono: true, color: on > 0.5 ? k.tone(tone) : k.pal.muted, max: b.w - 44 });
        k.pop();
    });
    // the PROD database, under the stages
    const dbY = b.y + (c ? 44 : 48) + STAGES.length * (c ? 22 : 26) + (c ? 2 : 6);
    const dbH = b.y + b.h - dbY - 10;
    if (dbH > 30) {
        k.rr(b.x + 10, dbY, b.w - 20, dbH, 8);
        k.ctx.fillStyle = prodCreated ? k.tint('ok') : k.pal.row;
        k.ctx.fill();
        k.logo('mysql', b.x + 26, dbY + 14, 14);
        k.text('orders · PROD', b.x + 38, dbY + 14, { size: 7.6, weight: 700, color: k.pal.text, max: b.w - 56 });
        const runA = inPull ? ramp(T, s[4] + T4.run, 0.3) : 0;
        const line = prodCreated ? 'am_ix_orders_… · CREATED' : runA > 0 ? 'createIndexes · ifNotExists' : 'no index yet';
        k.text(line, b.x + 18, dbY + 30, { size: 6.9, weight: 600, mono: true, color: prodCreated ? k.tone('ok') : k.pal.muted, max: b.w - 36 });
        if (dbH > 48 && T >= s[4] + T4.done) {
            const a = ramp(T, s[4] + T4.done, 0.4);
            k.push(a);
            k.text('run again : EXISTS, no change', b.x + 18, dbY + 44, { size: 6.9, weight: 600, mono: true, color: k.pal.muted, max: b.w - 36 });
            k.pop();
        }
    }
}
