import { Kit, Pt, pt } from '../feature-kit';
import { FeatureLog, FeatureScene, Frame, Tone, clamp01, pulse, ramp, span, typed } from '../feature-scene';

/*
 * Inbuilt testing : test cases written in API Maker, run in the sandbox, with mocks in place of the database.
 *
 *   order-totals.test.ts ──▶ Orders.totalOf(g, 12) ──▶ g.sys.db.query ──✕──▶ orders (not called)
 *                                                            └──▶ mock SCHEMA_POST_QUERY { collection: 'orders' } ─▶ rows
 *   results : ✓ sums paid orders   ✓ 10% off from 1000   (then a change breaks one : 0 !== 129)
 *
 * From the backend (models/model-utils/AmTestCasesMUtils, sutils/EvalUtils, sutils/SGeneralUtils.getDataFromTestCase / isConditionMatching,
 * sutils/SysGlobal) and the docs (test-cases/test-cases.md) : the code of a test case exports [{ name, code: async (g) => {} }] and
 * imports utility classes ; it runs in the sandbox (AM_TEST_CASE) ; each item passes when it does not throw. A mock is an API method
 * (g.sys.db.query is SCHEMA_POST_QUERY) with conditions per argument (object : each key equal) and a return value, given back
 * instead of calling the API. Errors keep the lines of the TypeScript. Execute runs all, Run the checked ones.
 */

interface Box { x: number; y: number; w: number; h: number; }

interface Layout {
    compact: boolean;
    test: Box;
    util: Box;
    mocks: Box;
    run: Box;
    db: Box;
}

const WIDE: Layout = {
    compact: false,
    test: { x: 16, y: 14, w: 300, h: 262 },
    util: { x: 332, y: 14, w: 412, h: 136 },
    mocks: { x: 16, y: 288, w: 300, h: 128 },
    run: { x: 332, y: 186, w: 412, h: 230 },
    db: { x: 596, y: 232, w: 136, h: 58 },
};

const COMPACT: Layout = {
    compact: true,
    test: { x: 12, y: 10, w: 356, h: 262 },
    util: { x: 12, y: 284, w: 356, h: 132 },
    mocks: { x: 12, y: 440, w: 356, h: 118 },
    run: { x: 12, y: 572, w: 356, h: 204 },
    db: { x: 226, y: 616, w: 134, h: 56 },
};

const TEST = [
    'import * as T from \'types\';',
    'import * as assert from \'node:assert\';',
    'import * as Orders from \'orders/total\';',
    '',
    'module.exports = [{',
    '    name: \'sums paid orders\',',
    '    code: async (g: T.IAMGlobal) => {',
    '        const total = await Orders.totalOf(g, 12);',
    '        assert.strictEqual(total, 1290);',
    '    },',
    '}, {',
    '    name: \'10% off from 1000\',',
    '    code: async () => {',
    '        assert.strictEqual(Orders.discountOf(1290), 129);',
    '    },',
    '}];',
];

function utilCode(broken: string | null): string[] {
    return [
        'export async function totalOf(g: T.IAMGlobal, id: number) {',
        '    const rows = await g.sys.db.query({ instance: \'shop\', database: \'main\',',
        '        collection: \'orders\', find: { customer_id: id, status: \'paid\' } });',
        '    return rows.reduce((t, o) => t + o.amount, 0);',
        '}',
        `export const discountOf = (t: number) => (${broken ?? 't >= 1000'} ? t * 0.1 : 0);`,
    ];
}

// ── The story, as times from the start of each step ──────────
const T1 = { method: 0.4, arg: 1.0, ret: 1.6, link: 2.2 };
const T2 = { press: 0.3, t1: 0.7, call: 1.1, query: 1.5, fly: 1.6, cut: 1.9, mock: 2.4, back: 2.6, sum: 3.1, assert: 3.5, pass1: 3.9, t2: 4.3, disc: 4.6, pass2: 5.2 };
const T3 = { list: 0.3, check: 1.2, run: 2.0 };
const T4 = { edit: 0.3, run: 1.6, t1: 1.9, pass1: 2.6, t2: 2.9, fail: 3.5, msg: 3.8 };

export const INBUILT_TESTING: FeatureScene = {
    id: 'inbuilt-testing',
    aria: 'Diagram of test cases in API Maker: a test file imports the utility class orders/total and checks that totalOf returns 1290 '
        + 'for customer 12 and that discountOf gives 10 percent from 1000. A mock of g.sys.db.query for the collection orders returns two '
        + 'rows, so the test runs in the sandbox without calling the database. Both tests pass. After the utility is changed, running '
        + 'again shows the failing test with the message Expected values to be strictly equal, 0 !== 129.',
    wide: [760, 430],
    compact: [380, 788],
    steps: [
        {
            label: 'Write tests',
            icon: 'fa-vial',
            title: 'Test cases live next to your code.',
            text: 'A test case is a file of small tests in TypeScript: an array, each test with a name and an async function using node:assert. Import your utility classes and call them with g.',
            duration: 5,
            stillAt: 4.5,
        },
        {
            label: 'Mock',
            icon: 'fa-masks-theater',
            title: 'Mocks stand in for the database.',
            text: 'Pick an API method, here g.sys.db.query, the values its arguments must have and what it returns. A matching call gets that value, no database needed.',
            duration: 5,
            stillAt: 4.5,
        },
        {
            label: 'Run',
            icon: 'fa-play',
            title: 'They run in the sandbox.',
            text: 'Each test calls your real code. The query is answered by the mock, the database is not called, and every assert is checked.',
            duration: 6,
            stillAt: 5.6,
        },
        {
            label: 'Execute or pick',
            icon: 'fa-list-check',
            title: 'Run them all, or the ones you pick.',
            text: 'Execute runs every test of the test case you are on. Run lets you check the test cases you want. Each small test shows its own result.',
            duration: 4.5,
            stillAt: 4,
        },
        {
            label: 'Catch it',
            icon: 'fa-bug',
            title: 'A change that breaks a rule is caught.',
            text: 'Someone moves the discount threshold. The failing test shows the assert message and its line in your code, before anything is deployed.',
            duration: 5.5,
            stillAt: 5,
        },
    ],
    legend: [['req', 'Call'], ['warn', 'Mock'], ['ok', 'Passed'], ['bad', 'Failed']],
    metrics: [
        { label: 'Tests', unit: 'in the case', initial: '2', value: () => '2' },
        { label: 'Passed', unit: 'last run', initial: '0', value: f => String(passed(f)) },
        { label: 'Database calls', unit: 'mocked', initial: '0', value: () => '0' },
        { label: 'Runs in', unit: 'the sandbox', initial: '1', value: () => '1' },
    ],
    logs: (s: number[]): FeatureLog[] => [
        { at: s[0] + 2.4, text: 'order-totals.test.ts · 2 tests · imports orders/total', tone: 'info' },
        { at: s[1] + T1.ret, text: 'mock · SCHEMA_POST_QUERY · { "collection": "orders" } → 2 rows', tone: 'warn' },
        { at: s[2] + T2.cut, text: 'g.sys.db.query matched the mock · orders not called', tone: 'warn' },
        { at: s[2] + T2.pass1, text: '✓ sums paid orders · 1290', tone: 'ok' },
        { at: s[2] + T2.pass2, text: '✓ 10% off from 1000 · 129', tone: 'ok' },
        { at: s[3] + T3.run, text: 'Run · the 2 checked test cases', tone: 'req' },
        { at: s[4] + T4.fail, text: '✗ 10% off from 1000 · 0 !== 129', tone: 'bad' },
    ],
    draw,
};

function passed(f: Frame): number {
    const s = f.s;
    const T = f.T;
    if (T >= s[4] + T4.run) return T >= s[4] + T4.pass1 ? 1 : 0;
    return Number(T >= s[2] + T2.pass1) + Number(T >= s[2] + T2.pass2);
}

// ── Paths ─────────────────────────────────────────────────────
function queryPoint(L: Layout): Pt {
    return pt(L.db.x + L.db.w / 2, L.util.y + L.util.h);
}

function toDb(L: Layout): Pt[] {
    const q = queryPoint(L);
    return [q, pt(q.x, L.db.y)];
}

// Cut before the database, sent to the mock
function toMock(L: Layout): Pt[] {
    const q = queryPoint(L);
    if (L.compact) return [q, pt(q.x, L.mocks.y + 30)];
    const y = (L.util.y + L.util.h + L.run.y) / 2;
    const x = (L.mocks.x + L.mocks.w + L.util.x) / 2;
    return [q, pt(q.x, y), pt(x, y), pt(x, L.mocks.y + 40), pt(L.mocks.x + L.mocks.w, L.mocks.y + 40)];
}

const back = (pts: Pt[]) => pts.slice().reverse();

function draw(k: Kit, f: Frame): void {
    const L = f.compact ? COMPACT : WIDE;
    drawWires(k, f, L);
    drawTest(k, f, L);
    drawUtil(k, f, L);
    drawMocks(k, f, L);
    drawRun(k, f, L);
    drawTrips(k, f, L);
}

function drawWires(k: Kit, f: Frame, L: Layout): void {
    const s = f.s;
    const a = ramp(f.T, s[1] + T1.link, 0.4);
    if (a <= 0) return;
    k.wire(toMock(L), { flow: 'warn', active: 0.6, alpha: a });
    // The way to the database, cut by the mock
    k.wire(toDb(L), { color: k.pal.muted, dash: [3, 4], alpha: a * 0.6 });
}

function drawTrips(k: Kit, f: Frame, L: Layout): void {
    const s = f.s;
    const T = f.T;
    const q = queryPoint(L);
    // The cut on the way to the database
    const ca = ramp(T, s[1] + T1.link, 0.4);
    if (ca > 0 && !L.compact) {
        k.push(ca);
        k.fail(q.x, (q.y + L.run.y) / 2 + 9, 12, 1);
        k.pop();
    }
    // The query leaves for the database, the mock takes it
    k.flight([q, pt(q.x, q.y + (L.compact ? 8 : 16))], T, s[2] + T2.fly, T2.cut - T2.fly, 'req', { r: 3.2 });
    k.flight(toMock(L), T, s[2] + T2.cut, T2.mock - T2.cut, 'warn', { r: 3.2 });
    k.flight(back(toMock(L)), T, s[2] + T2.back, 0.45, 'warn', { r: 3.2 });
    for (const t of [s[4] + T4.t1]) {
        k.flight(toMock(L), T, t + 0.1, 0.3, 'warn', { r: 2.6 });
        k.flight(back(toMock(L)), T, t + 0.4, 0.3, 'warn', { r: 2.6 });
    }
}

// ── The test file ─────────────────────────────────────────────
function drawTest(k: Kit, f: Frame, L: Layout): void {
    const b = L.test;
    const s = f.s;
    const T = f.T;
    const total = Kit.chars(TEST);
    const reveal = typed(T, s[0] + 0.3, 200, total);
    let hl: number | undefined;
    let tone: Tone = 'req';
    const inRun = (t0: number, t1: number) => T >= t0 && T < t1;
    if (inRun(s[2] + T2.t1, s[2] + T2.assert)) hl = 7;
    else if (inRun(s[2] + T2.assert, s[2] + T2.t2)) {
        hl = 8;
        tone = 'ok';
    } else if (inRun(s[2] + T2.t2, s[3])) {
        hl = 13;
        tone = T >= s[2] + T2.pass2 ? 'ok' : 'req';
    } else if (inRun(s[4] + T4.t1, s[4] + T4.t2)) hl = 8;
    else if (T >= s[4] + T4.t2) {
        hl = 13;
        tone = T >= s[4] + T4.fail ? 'bad' : 'req';
    }
    k.editor(b.x, b.y, b.w, b.h, TEST, {
        title: 'order-totals.test.ts', size: L.compact ? 7.2 : 7.1, lh: 12.6, padY: 8, reveal, cursor: reveal < total, hl, hlTone: tone,
        tag: 'type : utility class', tagTone: 'info',
    });
}

// ── The code under test ───────────────────────────────────────
function drawUtil(k: Kit, f: Frame, L: Layout): void {
    const b = L.util;
    const s = f.s;
    const T = f.T;
    const a = ramp(T, s[0] + 0.4, 0.4);
    k.push(a);
    // The threshold changed before the last run
    const t0 = s[4] + T4.edit;
    let broken: string | null = null;
    if (T >= t0) {
        const from = 't >= 1000';
        const to = 't > 2000';
        const e = clamp01((T - t0) / 0.9);
        broken = e < 0.5 ? from.slice(0, Math.round(from.length * (1 - e / 0.5))) : to.slice(0, Math.round(to.length * ((e - 0.5) / 0.5)));
    }
    const lines = utilCode(broken);
    let hl: number | undefined;
    let tone: Tone = 'req';
    const inRun = (x0: number, x1: number) => T >= x0 && T < x1;
    if (inRun(s[2] + T2.call, s[2] + T2.query)) hl = 0;
    else if (inRun(s[2] + T2.query, s[2] + T2.sum)) {
        hl = 1;
        tone = 'warn';
    } else if (inRun(s[2] + T2.sum, s[2] + T2.t2)) {
        hl = 3;
        tone = 'ok';
    } else if (inRun(s[2] + T2.disc, s[3])) {
        hl = 5;
        tone = 'ok';
    } else if (inRun(s[1] + T1.link, s[2])) {
        hl = 1;
        tone = 'warn';
    } else if (T >= t0 && T < s[4] + T4.run) {
        hl = 5;
        tone = 'write';
    } else if (T >= s[4] + T4.t2) {
        hl = 5;
        tone = T >= s[4] + T4.fail ? 'bad' : 'req';
    }
    k.editor(b.x, b.y, b.w, b.h, lines, {
        title: 'orders/total.ts · utility class', size: L.compact ? 6.7 : 7.2, lh: 14, padY: 8, hl, hlTone: tone,
        cursor: T >= t0 && T < s[4] + T4.run, tag: T >= t0 ? 'changed' : undefined, tagTone: 'write',
    });
    k.pop();
}

// ── The mock ──────────────────────────────────────────────────
function drawMocks(k: Kit, f: Frame, L: Layout): void {
    const b = L.mocks;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    const a = ramp(T, s[0] + 0.6, 0.4);
    k.push(a);
    const hit = pulse(T, s[2] + T2.mock, 1.2) + pulse(T, s[4] + T4.t1 + 0.4, 1);
    k.card(b.x, b.y, b.w, b.h, { title: 'Mock', icon: 'mask', tone: 'warn', tag: T >= s[2] + T2.mock ? 'matched' : undefined, glow: hit });
    const rows: [string, string, string, number][] = [
        ['method', 'SCHEMA_POST_QUERY', 'g.sys.db.query', s[1] + T1.method],
        ['argument 1', '{ "collection": "orders" }', 'object', s[1] + T1.arg],
        ['returns', '[{ "amount": 1000 }, { "amount": 290 }]', 'object', s[1] + T1.ret],
    ];
    rows.forEach(([label, value, note, t], i) => {
        const y = b.y + (c ? 42 : 46) + i * (c ? 24 : 26);
        const ra = f.step >= 1 ? ramp(T, t, 0.3) : 0;
        if (ra <= 0) {
            k.text(label, b.x + 12, y, { size: 8, weight: 700, color: k.pal.muted });
            return;
        }
        k.push(ra);
        k.text(label, b.x + 12, y, { size: 8, weight: 700, color: k.pal.muted });
        const x = b.x + (c ? 84 : 80);
        k.text(value, x, y - (c ? 0 : 5), { size: c ? 7.6 : 7.8, weight: 600, mono: true, color: k.tone(i === 0 ? 'warn' : 'info'), max: b.x + b.w - x - (c ? 70 : 10) });
        if (!c) k.text(note, x, y + 8, { size: 7.2, weight: 500, mono: true, color: k.pal.muted });
        else k.text(note, b.x + b.w - 12, y, { size: 7.2, weight: 500, mono: true, color: k.pal.muted, align: 'right' });
        k.pop();
    });
    k.pop();
}

// ── The run and its results ───────────────────────────────────
function drawRun(k: Kit, f: Frame, L: Layout): void {
    const b = L.run;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    const a = ramp(T, s[0] + 0.8, 0.4);
    k.push(a);
    k.card(b.x, b.y, b.w, b.h, { title: c ? 'Test run' : 'Test run · sandbox', icon: 'vial', tone: 'ok' });
    // Execute and Run
    const pressedExec = span(T, s[2] + T2.press, s[2] + T2.press + 0.8, 0.1, 0.3);
    const pressedRun = span(T, s[3] + T3.run, s[3] + T3.run + 0.8, 0.1, 0.3) + span(T, s[4] + T4.run, s[4] + T4.run + 0.8, 0.1, 0.3);
    let bx = b.x + b.w - 12 - k.pillWidth('Run', { size: 8, icon: 'play' });
    k.chip(bx, b.y + 14, 'Run', { size: 8, tone: 'info', icon: 'play', solid: pressedRun > 0.3 });
    bx -= k.pillWidth('Execute', { size: 8, icon: 'forward' }) + 6;
    k.chip(bx, b.y + 14, 'Execute', { size: 8, tone: 'ok', icon: 'forward', solid: pressedExec > 0.3 });
    // The database the tests do not call
    const d = L.db;
    const cut = T >= s[2] + T2.cut;
    k.push(0.9);
    k.card(d.x, d.y, d.w, d.h, { r: 10, tone: 'res', dashed: true, shadow: false });
    k.logoBadge(d.x + 18, d.y + d.h / 2, 20, 'mongodb');
    k.text('orders', d.x + 34, d.y + d.h / 2 - 8, { size: 8.8, weight: 700 });
    k.text(cut ? 'not called' : 'the real table', d.x + 34, d.y + d.h / 2 + 8, { size: 7.8, weight: 600, color: cut ? k.tone('warn') : k.pal.muted });
    k.pop();
    // Test cases, then their small tests
    const x = b.x + 12;
    const w = d.x - b.x - 24;
    let y = b.y + (c ? 44 : 48);
    const run2 = T >= s[4] + T4.run;
    const inPick = f.step === 3;
    // The test case line
    const casePass = run2 ? T >= s[4] + T4.fail ? false : null : T >= s[2] + T2.pass2 ? true : null;
    drawCheck(k, x, y, inPick ? ramp(T, s[3] + T3.check, 0.3) : 0);
    k.text('order totals', x + (inPick ? 16 : 0), y, { size: 9.2, weight: 700, max: w - 40 });
    status(k, x + w, y, casePass, casePass === null && (T >= s[2] + T2.t1 && T < s[2] + T2.pass2 || T >= s[4] + T4.t1 && T < s[4] + T4.fail));
    // Other test cases, when picking
    if (inPick) {
        const others: [string, boolean][] = [['invoice pdf', false], ['user signup', true]];
        others.forEach(([name, checked], i) => {
            const oy = y + (c ? 20 : 22) * (i + 1);
            k.push(inPick ? ramp(T, s[3] + T3.list + i * 0.2, 0.3) : 0.45);
            drawCheck(k, x, oy, inPick && checked ? ramp(T, s[3] + T3.check + 0.3, 0.3) : 0);
            k.text(name, x + 16, oy, { size: 8.8, weight: 600, color: k.pal.text, max: w - 40 });
            k.pop();
        });
        y += (c ? 20 : 22) * 2;
    }
    y += c ? 22 : 26;
    // Small tests
    const items: [string, number, number | null, number, number | null][] = [
        ['sums paid orders', s[2] + T2.t1, s[2] + T2.pass1, s[4] + T4.t1, s[4] + T4.pass1],
        ['10% off from 1000', s[2] + T2.t2, s[2] + T2.pass2, s[4] + T4.t2, null],
    ];
    items.forEach(([name, a1, p1, a2, p2], i) => {
        const iy = y + i * (c ? 20 : 24);
        let state: boolean | null = null;
        let busy = false;
        if (T >= a2) {
            if (p2 !== null) state = T >= p2 ? true : null;
            else state = T >= s[4] + T4.fail ? false : null;
            busy = state === null;
        } else if (T >= a1) {
            state = p1 !== null && T >= p1 ? true : null;
            busy = state === null;
        }
        k.text(name, x + 14, iy, { size: 8.6, weight: 500, max: w - 50 });
        k.dot(x + 5, iy, 2.2, k.pal.muted);
        status(k, x + w, iy, state, busy);
    });
    // The failure : message and line
    const ma = ramp(T, s[4] + T4.msg, 0.35);
    if (ma > 0) {
        const my = y + (c ? 44 : 54);
        const mh = c ? 58 : 64;
        k.push(ma);
        k.rr(x, my, b.x + b.w - 12 - x, mh, 8);
        k.ctx.fillStyle = k.tint('bad');
        k.ctx.fill();
        k.text('Expected values to be strictly equal:', x + 10, my + 14, { size: 8.4, weight: 700, color: k.tone('bad'), max: b.w - 44 });
        k.text('0 !== 129', x + 10, my + 31, { size: 9, weight: 700, mono: true, color: k.tone('bad') });
        k.text('order-totals.test.ts · line 14', x + 10, my + (c ? 47 : 49), { size: 7.8, weight: 600, mono: true, color: k.pal.muted });
        k.pop();
    } else if (f.step === 2 && T >= s[2] + T2.pass2) {
        k.push(ramp(T, s[2] + T2.pass2, 0.4));
        k.chip(x, y + (c ? 50 : 64), '2 / 2 passed · no database call', { size: 8.2, tone: 'ok', icon: 'circle-check', solid: true });
        k.pop();
    }
    k.pop();
}

function drawCheck(k: Kit, x: number, cy: number, on: number): void {
    if (on <= 0) return;
    k.push(on);
    k.rr(x, cy - 5.5, 11, 11, 3);
    k.ctx.fillStyle = k.tone('info');
    k.ctx.fill();
    k.icon('check', x + 5.5, cy, 7, '#ffffff');
    k.pop();
}

// ✓, ✗ or a spinner at the right of a line
function status(k: Kit, right: number, cy: number, state: boolean | null, busy: boolean): void {
    if (state === true) k.tick(right - 7, cy, 13, 1, 'ok');
    else if (state === false) k.fail(right - 7, cy, 13, 1);
    else if (busy) k.spinner(right - 7, cy, 4.5, 'req');
    else k.dot(right - 7, cy, 3, k.pal.muted);
}
