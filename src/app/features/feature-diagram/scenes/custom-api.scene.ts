import { Kit, Pt, TableRow, pt } from '../feature-kit';
import { FeatureLog, FeatureScene, Frame, pulse, ramp, span, typed } from '../feature-scene';

/*
 * Custom APIs : write a function, save it, it is an API.
 *
 *   order-total.ts ──save──▶ POST /api/custom-api/admin/order-total  (live, no deployment)
 *   app ──▶ API Maker : token · pre hooks · validation · sandbox (your code) · post hooks ──▶ response
 *                                                        └─ g.sys.db.query ─▶ orders · MongoDB
 *
 * From the backend (CustomApiC, controllers/utils/CustomApiCUtils.engine, SGeneralUtils.handleSandboxError) and the docs
 * (settings/customApiSettings.md, examples/req, examples/res) : the TypeScript of a custom API is compiled on save, every
 * method of /api/custom-api/* is routed by the path of its settings, then pre hooks, validation of the body against
 * reqBodySchema, the code and its post hooks run in the sandbox, and the value returned becomes { success, statusCode, data }.
 * g.res.errors sets the errors and the status code of the response. A custom API keeps versions (ITPInstalledApiVersion), each
 * with its own pre and post hooks : calls run the active one (functionCodeJS and the hooks of the active version).
 */

interface Box { x: number; y: number; w: number; h: number; }

interface Layout {
    compact: boolean;
    editor: Box;
    settings: Box | null;
    app: Pt;
    core: Box;
    db: Box;
    response: Box;
}

const WIDE: Layout = {
    compact: false,
    editor: { x: 16, y: 14, w: 340, h: 258 },
    settings: { x: 16, y: 284, w: 340, h: 132 },
    app: pt(560, 26),
    core: { x: 376, y: 84, w: 368, h: 150 },
    db: { x: 376, y: 248, w: 170, h: 168 },
    response: { x: 558, y: 248, w: 186, h: 168 },
};

const COMPACT: Layout = {
    compact: true,
    editor: { x: 12, y: 10, w: 356, h: 236 },
    settings: null,
    app: pt(190, 266),
    core: { x: 12, y: 322, w: 356, h: 136 },
    db: { x: 12, y: 470, w: 172, h: 150 },
    response: { x: 196, y: 470, w: 172, h: 150 },
};

const CODE = [
    'import * as T from \'types\';',
    '',
    'async function main(g: T.IAMGlobal) {',
    '    const { customerId } = g.req.body;',
    '    const orders = await g.sys.db.query({',
    '        instance: \'shop\', database: \'main\',',
    '        collection: \'orders\', find: { customer_id: customerId },',
    '    });',
    '    if (!orders.length) {',
    '        g.res.errors = [{ code: 404, message: \'No orders.\' }];',
    '        return;',
    '    }',
    '    const total = orders.reduce((sum, o) => sum + o.total, 0);',
    '    return { customerId, total };',
    '}',
    'module.exports = main;',
];

const SETTINGS = [
    'let customApi: T.ICustomApiSettingsTypes = {',
    '    name: \'order-total\',',
    '    requestMethod: T.ERequestMethod.POST,',
    '    path: \'/order-total\',',
    '    apiAccessType: T.EAPIAccessType.TOKEN_ACCESS,',
    '};',
];

const PATH = '/api/custom-api/admin/order-total';
const STAGES: [string, string][] = [['token', 'key'], ['pre hooks', 'forward'], ['validate', 'shield-halved'], ['sandbox', 'cube'], ['post hooks', 'forward']];

const CODE_V2 = CODE.map((line, i) => (i === 12 ? '    const total = orders.reduce((sum, o) => sum + o.total, 0) * 0.9;' : line));

// Three calls : customer 12 has two orders, customer 99 none, then customer 12 again on version 2
const CALL1 = 0.4;      // into step 2
const CALL2 = 0.4;      // into step 5
const T6 = { save: 0.4, activate: 1.3, call: 2.1, run: 2.8, db: 3.2, reply: 4.3 };

export const CUSTOM_API: FeatureScene = {
    id: 'custom-api',
    aria: 'Diagram of a custom API in API Maker. A function named order-total, here in TypeScript, reads the orders of a customer with '
        + 'g.sys.db.query and returns their total. Saving it makes POST /api/custom-api/admin/order-total live at once. A call '
        + 'passes the token check, the pre hooks and the validation of its body, runs the code in the sandbox, which queries MongoDB, '
        + 'passes the post hooks and is answered with success, statusCode 200 and the data. For a customer without orders the code sets '
        + 'g.res.errors and the API answers 404. Last, a version 2 with a 10 percent discount is saved and activated, and the next call '
        + 'runs version 2 and answers a total of 135.',
    wide: [760, 430],
    compact: [380, 632],
    steps: [
        {
            label: 'Write',
            icon: 'fa-code',
            title: 'Your logic is one function.',
            text: 'In TypeScript or JavaScript: main(g) gets the request in g.req and API Maker in g.sys: databases, cache, system APIs, events. Return what the API answers.',
            duration: 6.5,
            stillAt: 5.6,
        },
        {
            label: 'Save = live',
            icon: 'fa-floppy-disk',
            title: 'Save it and the API is live.',
            text: 'The code is compiled when you save it and POST /api/custom-api/admin/order-total answers at once. No build, no deployment.',
            duration: 5.5,
            stillAt: 4.6,
        },
        {
            label: 'Call',
            icon: 'fa-paper-plane',
            title: 'Every call is checked first.',
            text: 'The token is verified, the pre hooks run and the body is validated against the schema of the API, before your code.',
            duration: 6,
            stillAt: 3,
        },
        {
            label: 'Run',
            icon: 'fa-cube',
            title: 'Your code runs in the sandbox.',
            text: 'In a Docker container, apart from API Maker, it queries MongoDB through g.sys.db like any API, and computes the total.',
            duration: 7,
            stillAt: 4.8,
        },
        {
            label: 'Respond',
            icon: 'fa-reply',
            title: 'The answer has the usual shape.',
            text: 'After the post hooks, the returned object becomes { success, statusCode, data }. The call is logged with its execution time.',
            duration: 5.5,
            stillAt: 4.6,
        },
        {
            label: 'Errors',
            icon: 'fa-triangle-exclamation',
            title: 'Errors are yours to shape.',
            text: 'No orders for customer 99: g.res.errors sets the message and the status code, and the API answers 404.',
            duration: 6.5,
            stillAt: 5.6,
        },
        {
            label: 'Versions',
            icon: 'fa-code-branch',
            title: 'Keep versions, run the active one.',
            text: 'Save a new version next to the old one, each with its own pre and post hooks. Activate it and the next call runs it; activate the old one to roll back.',
            duration: 5.5,
            stillAt: 5,
        },
    ],
    legend: [['req', 'Request'], ['info', 'Your code'], ['res', 'Data'], ['bad', 'Error']],
    metrics: [
        { label: 'Deploy steps', unit: 'after save', initial: '0', value: () => '0' },
        { label: 'Calls', unit: 'received', initial: '0', value: f => String([f.s[2] + CALL1, f.s[5] + CALL2, f.s[6] + T6.call].filter(t => f.T >= t).length) },
        { label: 'Sandbox runs', unit: 'of the code', initial: '0', value: f => String([f.s[3] + 0.3, f.s[5] + 1.6, f.s[6] + T6.run].filter(t => f.T >= t).length) },
        { label: 'Last status', unit: 'HTTP', initial: '–', value: f => (f.T >= f.s[6] + T6.reply ? '200' : f.T >= f.s[5] + 4.2 ? '404' : f.T >= f.s[4] + 1.4 ? '200' : '–') },
    ],
    logs: (s: number[]): FeatureLog[] => [
        { at: s[0] + 0.3, text: 'custom API order-total · editing order-total.ts', tone: 'info' },
        { at: s[1] + 0.5, text: 'saved · TypeScript compiled to JavaScript', tone: 'ok' },
        { at: s[1] + 1.4, text: `POST ${PATH} is live`, tone: 'ok' },
        { at: s[2] + CALL1, text: `POST ${PATH} · { "customerId": 12 }`, tone: 'req' },
        { at: s[2] + 1.0, text: 'x-am-authorization · token valid', tone: 'ok' },
        { at: s[2] + 2.0, text: 'body validated against reqBodySchema', tone: 'ok' },
        { at: s[3] + 1.6, text: 'sandbox · g.sys.db.query · shop.main.orders', tone: 'req' },
        { at: s[3] + 2.9, text: 'orders · 2 rows · total 150', tone: 'res' },
        { at: s[4] + 1.4, text: '200 · { "customerId": 12, "total": 150 } · logged', tone: 'ok' },
        { at: s[5] + CALL2, text: `POST ${PATH} · { "customerId": 99 }`, tone: 'req' },
        { at: s[5] + 2.9, text: 'orders · 0 rows · g.res.errors set', tone: 'bad' },
        { at: s[5] + 4.2, text: '404 · No orders.', tone: 'bad' },
        { at: s[6] + T6.save, text: 'order-total · version 2 saved · 10% off', tone: 'info' },
        { at: s[6] + T6.activate, text: 'version 2 active · version 1 kept', tone: 'ok' },
        { at: s[6] + T6.reply, text: '200 · { "customerId": 12, "total": 135 } · version 2', tone: 'ok' },
    ],
    draw,
};

function draw(k: Kit, f: Frame): void {
    const L = f.compact ? COMPACT : WIDE;
    drawWires(k, f, L);
    drawEditor(k, f, L);
    if (L.settings) drawSettings(k, f, L, L.settings);
    drawApp(k, f, L);
    drawCore(k, f, L);
    drawDb(k, f, L);
    drawResponse(k, f, L);
    drawTrips(k, f, L);
}

// ── Paths ─────────────────────────────────────────────────────
function appToCore(L: Layout): Pt[] {
    return [pt(L.app.x, L.app.y + 12), pt(L.app.x, L.core.y)];
}

function coreToDb(L: Layout): Pt[] {
    const x = L.db.x + L.db.w / 2;
    return [pt(x, L.core.y + L.core.h), pt(x, L.db.y)];
}

function coreToResponse(L: Layout): Pt[] {
    const x = L.response.x + L.response.w / 2;
    return [pt(x, L.core.y + L.core.h), pt(x, L.response.y)];
}

function editorToCore(L: Layout): Pt[] {
    if (L.compact) return [pt(L.editor.x + 60, L.editor.y + L.editor.h), pt(L.editor.x + 60, L.core.y)];
    const y = L.core.y + 40;
    return [pt(L.editor.x + L.editor.w, y), pt(L.core.x, y)];
}

const rev = (pts: Pt[]) => pts.slice().reverse();

function drawWires(k: Kit, f: Frame, L: Layout): void {
    const live = ramp(f.T, f.s[1] + 1.2, 0.5);
    k.wire(editorToCore(L), { flow: 'info', active: 0.2 + 0.5 * pulse(f.T, f.s[1] + 0.6, 1), alpha: 0.5 + 0.5 * live });
    k.wire(appToCore(L), { flow: 'req', active: 0.2, alpha: live });
    k.wire(coreToDb(L), { flow: 'res', active: 0.15, alpha: live });
    k.wire(coreToResponse(L), { flow: 'ok', active: 0.15, alpha: live });
}

function drawTrips(k: Kit, f: Frame, L: Layout): void {
    const s = f.s;
    k.flight(editorToCore(L), f.T, s[1] + 0.6, 0.5, 'info', { r: 3.4 });
    for (const t0 of [s[2] + CALL1, s[5] + CALL2, s[6] + T6.call]) k.flight(appToCore(L), f.T, t0, 0.45, 'req');
    k.flight(coreToDb(L), f.T, s[6] + T6.db - 0.4, 0.4, 'req');
    k.flight(rev(coreToDb(L)), f.T, s[6] + T6.db + 0.2, 0.4, 'res');
    k.flight(coreToResponse(L), f.T, s[6] + T6.reply - 0.4, 0.4, 'ok');
    // Queries of the code : customer 12, then customer 99
    k.flight(coreToDb(L), f.T, s[3] + 1.6, 0.4, 'req');
    k.flight(rev(coreToDb(L)), f.T, s[3] + 2.5, 0.4, 'res');
    k.flight(coreToDb(L), f.T, s[5] + 1.9, 0.4, 'req');
    k.flight(rev(coreToDb(L)), f.T, s[5] + 2.6, 0.4, 'bad', { r: 2.4 });
    k.flight(coreToResponse(L), f.T, s[4] + 1.0, 0.4, 'ok');
    k.flight(coreToResponse(L), f.T, s[5] + 3.8, 0.4, 'bad');
}

// ── Code ──────────────────────────────────────────────────────
// Line run by the sandbox at a time of the timeline
function runningLine(f: Frame): number | undefined {
    const s = f.s;
    const plan: [number, number][] = [
        [s[3] + 0.4, 3], [s[3] + 0.9, 4], [s[3] + 2.9, 8], [s[3] + 3.4, 12], [s[3] + 4.3, 13],
        [s[5] + 1.5, 3], [s[5] + 1.9, 4], [s[5] + 3.0, 8], [s[5] + 3.4, 9], [s[5] + 3.9, 10],
        [s[6] + T6.run, 3], [s[6] + T6.run + 0.3, 4], [s[6] + T6.db + 0.5, 12], [s[6] + T6.reply - 0.2, 13],
    ];
    let line: number | undefined;
    for (const [at, l] of plan) if (f.T >= at) line = l;
    if (line === undefined) return undefined;
    if (f.T > s[4] + 0.2 && f.T < s[5] + 1.5) return undefined;
    if (f.T > s[5] + 4.6 && f.T < s[6] + T6.run) return undefined;
    return line;
}

function drawEditor(k: Kit, f: Frame, L: Layout): void {
    const b = L.editor;
    const s = f.s;
    const saved = f.T >= s[1] + 0.5;
    const line = runningLine(f);
    const reveal = typed(f.T, s[0] + 0.3, 140, Kit.chars(CODE));
    const v2 = f.step === 6;
    const v2Saved = v2 && f.T >= s[6] + T6.save;
    const v2Active = v2 && f.T >= s[6] + T6.activate;
    const editLine = v2 && !v2Saved ? 12 : undefined;
    k.editor(b.x, b.y, b.w, b.h, v2 ? CODE_V2 : CODE, {
        title: v2 ? 'order-total.ts · version 2' : 'order-total.ts', size: L.compact || v2 ? 8 : 8.4, lh: L.compact ? 13 : 14.2, reveal: v2 ? undefined : reveal,
        cursor: f.step === 0 && reveal < Kit.chars(CODE),
        tag: v2 ? (v2Active ? 'v2 · active' : v2Saved ? 'v2 · saved' : 'v2 · editing') : saved ? (f.T >= s[1] + 1.2 ? 'live' : 'saved') : undefined,
        tagTone: v2 && !v2Active ? 'warn' : 'ok',
        hl: editLine ?? (v2 && !line ? 12 : line), hlTone: editLine !== undefined || (v2 && !line) ? 'warn' : line === 9 || line === 10 ? 'bad' : line !== undefined ? 'info' : undefined, padY: 9,
    });
    // Ctrl + S, then the compilation
    const saveA = span(f.T, s[1] + 0.2, s[1] + 1.6, 0.2, 0.4);
    if (saveA > 0) {
        k.toast(b.x + b.w - 70, b.y + 40, 'ctrl + s', 'ok', saveA, { icon: 'floppy-disk', size: 8.6 });
        k.toast(b.x + b.w - 90, b.y + 62, 'TypeScript → JavaScript', 'info', span(f.T, s[1] + 0.5, s[1] + 2.2, 0.2, 0.4), { size: 8.4 });
    }
}

function drawSettings(k: Kit, f: Frame, L: Layout, b: Box): void {
    const s = f.s;
    if (f.step === 6) {
        drawVersions(k, f, b);
        return;
    }
    k.editor(b.x, b.y, b.w, b.h, SETTINGS, {
        title: 'order-total · settings', size: 8.2, lh: 13.4, padY: 8,
        reveal: typed(f.T, s[0] + 2.8, 140, Kit.chars(SETTINGS)), hl: f.step === 1 ? 3 : undefined, hlTone: 'ok',
    });
}

// The versions of the custom API : one active, each with its hooks
function drawVersions(k: Kit, f: Frame, b: Box): void {
    const s = f.s;
    const T = f.T;
    const active2 = T >= s[6] + T6.activate;
    k.card(b.x, b.y, b.w, b.h, { title: 'Versions of order-total', icon: 'code-branch', tone: 'warn', tag: 'one active', glow: pulse(T, s[6] + T6.activate, 1.2) });
    const rows: [string, string, string, boolean, number][] = [
        ['v1', 'Original', 'pre hooks 1 · post hooks 0', !active2, 1],
        ['v2', '10% off', 'pre hooks 1 · post hooks 1', active2, ramp(T, s[6] + T6.save, 0.3)],
    ];
    rows.forEach(([v, name, hooks, active, a], i) => {
        if (a <= 0) return;
        const y = b.y + 50 + i * 38;
        const x = b.x + 12;
        const w = b.w - 24;
        k.push(a);
        k.rr(x, y - 14, w, 32, 8);
        k.ctx.fillStyle = active ? k.tint(i ? 'warn' : 'ok') : k.pal.row;
        k.ctx.fill();
        k.text(v, x + 10, y - 2, { size: 9, weight: 800, mono: true, color: k.pal.text });
        k.text(name, x + 34, y - 2, { size: 8.8, weight: 700, color: k.pal.text });
        k.text(hooks, x + 34, y + 10, { size: 7.6, weight: 500, color: k.pal.muted });
        if (active) {
            const label = 'active';
            k.chip(x + w - k.pillWidth(label, { size: 7.6, icon: 'toggle-on' }) - 8, y + 2, label, { size: 7.6, tone: i ? 'warn' : 'ok', icon: 'toggle-on', solid: true });
        }
        k.pop();
    });
}

// ── App and its request ───────────────────────────────────────
function drawApp(k: Kit, f: Frame, L: Layout): void {
    const s = f.s;
    const live = ramp(f.T, s[1] + 1.2, 0.5);
    k.pill(L.app.x, L.app.y, 'Your app', { icon: 'mobile-screen', tone: 'info', size: L.compact ? 9.4 : 10, h: 24 });
    // The endpoint, live once saved, then the body of each call
    const y = L.app.y + (L.compact ? 30 : 30);
    k.push(live);
    const size = L.compact ? 8.4 : 8.8;
    const w = k.pillWidth(PATH, { size, mono: true }) + 40;
    const x = L.app.x - w / 2;
    k.request(x, y, 'POST', PATH, { size });
    k.pop();
    if (!L.compact) {
        const bodyA = span(f.T, s[2] + 0.2, s[5] - 0.2, 0.3, 0.3);
        const body2 = ramp(f.T, s[5] + 0.2, 0.3);
        if (bodyA > 0) k.toast(L.app.x + 128, L.app.y, '{ "customerId": 12 }', 'req', bodyA, { size: 8.4 });
        const body3 = ramp(f.T, s[6] + T6.call - 0.3, 0.3);
        if (body2 > 0) k.toast(L.app.x + 128, L.app.y, '{ "customerId": 99 }', 'bad', body2 * (1 - body3), { size: 8.4 });
        if (body3 > 0) k.toast(L.app.x + 128, L.app.y, '{ "customerId": 12 }', 'req', body3, { size: 8.4 });
    }
}

// ── API Maker : checks, sandbox, hooks ────────────────────────
function stageAt(f: Frame, i: number, call: 1 | 2 | 3): number {
    const s = f.s;
    if (call === 1) return [s[2] + 1.0, s[2] + 1.5, s[2] + 2.0, s[3] + 0.3, s[4] + 0.4][i];
    if (call === 2) return [s[5] + 0.8, s[5] + 1.0, s[5] + 1.2, s[5] + 1.5, s[5] + 3.6][i];
    return [s[6] + 2.4, s[6] + 2.55, s[6] + 2.7, s[6] + 2.8, s[6] + 4.0][i];
}

function drawCore(k: Kit, f: Frame, L: Layout): void {
    const b = L.core;
    const s = f.s;
    k.core(b.x, b.y, b.w, b.h, { sub: f.step === 6 && f.T >= s[6] + T6.activate ? 'custom-api · v2' : 'custom-api', glow: pulse(f.T, s[4] + 1.4, 1.2) + pulse(f.T, s[6] + T6.reply, 1.2) });
    // The checks and hooks every call goes through
    const call: 1 | 2 | 3 = f.T >= s[6] + T6.call ? 3 : f.T >= s[5] + CALL2 ? 2 : 1;
    const y = b.y + 44;
    const size = L.compact ? 7.8 : 8.4;
    const gap = L.compact ? 3 : 5;
    const widths = STAGES.map(([name, icon]) => k.pillWidth(name, { size, icon }));
    const total = widths.reduce((a, w) => a + w, 0) + gap * (STAGES.length - 1);
    let x = b.x + (b.w - total) / 2;
    STAGES.forEach(([name, icon], i) => {
        const at = stageAt(f, i, call);
        const on = f.T >= at && f.T >= (call === 1 ? s[2] : call === 2 ? s[5] : s[6] + T6.call);
        const lit = pulse(f.T, at, 0.8);
        k.chip(x, y, name, { size, icon: on ? (i === 3 ? 'cube' : 'check') : icon, tone: on ? (i === 3 ? 'info' : 'ok') : 'info', solid: lit > 0.3, plain: !on });
        x += widths[i] + gap;
    });
    // The sandbox : where the code runs
    const box = { x: b.x + 12, y: b.y + 62, w: b.w - 24, h: b.h - 72 };
    const running = span(f.T, s[3] + 0.3, s[3] + 4.6, 0.2, 0.3) + span(f.T, s[5] + 1.5, s[5] + 4.0, 0.2, 0.3) + span(f.T, s[6] + T6.run, s[6] + T6.reply, 0.2, 0.3);
    k.rr(box.x, box.y, box.w, box.h, 8);
    k.ctx.fillStyle = k.pal.boxFill;
    k.ctx.fill();
    k.ctx.strokeStyle = k.pal.boxEdge;
    k.ctx.lineWidth = 1;
    k.ctx.setLineDash([4, 3]);
    k.ctx.stroke();
    k.ctx.setLineDash([]);
    if (running > 0) {
        k.push(Math.min(1, running));
        k.ctx.strokeStyle = k.tone('info');
        k.ctx.lineWidth = 1.6;
        k.rr(box.x, box.y, box.w, box.h, 8);
        k.ctx.stroke();
        k.pop();
    }
    k.icon('docker', box.x + 16, box.y + 16, 12, k.pal.sandbox);
    k.text('sandbox · your code', box.x + 30, box.y + 16, { size: L.compact ? 8.8 : 9.2, weight: 700, color: k.pal.text });
    const line = runningLine(f);
    const detail = line === undefined
        ? (f.T < s[1] + 1.2 ? 'waiting for the code' : 'in its own container')
        : line <= 3 ? 'reading g.req.body'
            : line <= 7 ? 'g.sys.db.query → orders'
                : line <= 11 ? (call === 2 ? 'no orders · g.res.errors' : 'checking the orders')
                    : call === 3 ? 'version 2 · total = 135 · return' : 'total = 150 · return';
    k.text(detail, box.x + 12, box.y + (L.compact ? 38 : 42), { size: 8.8, color: line !== undefined ? k.tone(line >= 9 && line <= 10 ? 'bad' : 'info') : k.pal.muted, mono: true, max: box.w - 24 });
    if (running > 0) k.spinner(box.x + box.w - 16, box.y + 16, 5, 'info');
}

// ── MongoDB ───────────────────────────────────────────────────
function drawDb(k: Kit, f: Frame, L: Layout): void {
    const b = L.db;
    const s = f.s;
    const read1 = span(f.T, s[3] + 2.0, s[4] + 0.4, 0.15, 0.5);
    const read2 = span(f.T, s[5] + 2.3, s[5] + 4.5, 0.15, 0.5);
    const read3 = span(f.T, s[6] + T6.db, s[6] + T6.reply + 0.4, 0.15, 0.5);
    k.card(b.x, b.y, b.w, b.h, { title: 'orders', logo: 'mongodb', tone: 'res', tag: 'shop.main', glow: Math.max(read1, read2, read3) });
    const cw = b.w - 20;
    const rows: TableRow[] = [['o1', '12', '120'], ['o2', '13', '80'], ['o5', '12', '30']].map(r => ({
        cells: r,
        tone: r[1] === '12' && Math.max(read1, read3) > 0 ? 'res' : undefined,
        glow: Math.max(read1, read3),
        alpha: Math.max(read1, read3) > 0 && r[1] !== '12' ? 0.45 : read2 > 0 ? 0.45 : 1,
    }));
    k.table(b.x + 10, b.y + 34, [
        { label: '_id', w: cw * 0.26, mono: true },
        { label: 'customer_id', w: cw * 0.46, mono: true },
        { label: 'total', w: cw * 0.28, mono: true, align: 'right' },
    ], rows, { rowH: L.compact ? 16 : 18, size: L.compact ? 8 : 8.6, headH: 14 });
    if (read2 > 0) {
        k.push(read2);
        k.text('customer_id 99 : 0 rows', b.x + b.w / 2, b.y + b.h - 14, { size: 8.4, weight: 700, color: k.tone('bad'), align: 'center' });
        k.pop();
    }
}

// ── Response ──────────────────────────────────────────────────
function drawResponse(k: Kit, f: Frame, L: Layout): void {
    const b = L.response;
    const s = f.s;
    const ok = span(f.T, s[4] + 1.4, s[5] + 3.8, 0.3, 0.3);
    const ok3 = ramp(f.T, s[6] + T6.reply, 0.3);
    const bad = ramp(f.T, s[5] + 4.2, 0.3) * (1 - ramp(f.T, s[6] + T6.call, 0.3));
    const tag = ok3 > 0.5 ? '200 · v2' : bad > 0.5 ? '404' : ok > 0 ? '200' : '';
    k.card(b.x, b.y, b.w, b.h, { title: 'Response', icon: 'code', tone: bad > 0.5 ? 'bad' : 'ok', tag, glow: pulse(f.T, s[4] + 1.4, 1) + pulse(f.T, s[5] + 4.2, 1) });
    const x = b.x + 11;
    const size = L.compact ? 7.8 : 8.2;
    const lh = L.compact ? 13 : 14.5;
    if (ok3 > 0) {
        k.push(ok3);
        k.code(x, b.y + 36, [
            '{',
            '  "success": true,',
            '  "statusCode": 200,',
            '  "data": {',
            '    "customerId": 12,',
            '    "total": 135',
            '  }',
            '}',
        ], { lang: 'json', size, lh, onCard: true, max: b.w - 22 });
        k.pop();
    } else if (ok > 0) {
        k.push(ok);
        k.code(x, b.y + 36, [
            '{',
            '  "success": true,',
            '  "statusCode": 200,',
            '  "data": {',
            '    "customerId": 12,',
            '    "total": 150',
            '  }',
            '}',
        ], { lang: 'json', size, lh, onCard: true, max: b.w - 22 });
        k.pop();
    } else if (bad > 0) {
        k.push(bad);
        k.code(x, b.y + 36, [
            '{',
            '  "success": false,',
            '  "statusCode": 404,',
            '  "errors": [{',
            '    "code": 404,',
            '    "message":',
            '      "No orders."',
            '  }]',
            '}',
        ], { lang: 'json', size, lh: lh - 0.8, onCard: true, max: b.w - 22 });
        k.pop();
    } else {
        k.text('waiting for a call', b.x + b.w / 2, b.y + b.h / 2 + 8, { size: 9, color: k.pal.faint, align: 'center' });
    }
}
