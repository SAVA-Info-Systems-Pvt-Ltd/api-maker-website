import { Kit, Pt, TableCol, TableRow, pt } from '../feature-kit';
import { FeatureLog, FeatureScene, Frame, Tone, clamp01, pulse, ramp } from '../feature-scene';

/*
 * Monitoring and logs : a log profile picks the calls to log, they are written after their answer, many at once, and the Log
 * Explorer finds one of them again. Then the servers, Redis and the ER diagram.
 *
 *   requests ─▶ API Maker : answer first, then the log waits in memory ─▶ one write for many ─▶ log database ─▶ Log Explorer
 *
 * From the backend (am-core/src/logs/store.rs : BATCH 1000 logs in a write, EVERY 5 s after the first one, MOST 10,000 waiting, then
 * the oldest are dropped ; logs/profile.rs) and the docs (logs/logs-and-dashboards.md). Counting every call, its percentiles and
 * alerts (Analytics) is a feature of API Maker Enterprise, which this page does not show.
 */

interface Box { x: number; y: number; w: number; h: number; }

interface Layout {
    compact: boolean;
    app: Pt;
    server: Box;
    store: Box;
    view: Box;
}

const WIDE: Layout = {
    compact: false,
    app: pt(166, 18),
    server: { x: 16, y: 58, w: 300, h: 178 },
    store: { x: 16, y: 248, w: 300, h: 168 },
    view: { x: 332, y: 14, w: 412, h: 402 },
};

const COMPACT: Layout = {
    compact: true,
    app: pt(190, 16),
    server: { x: 12, y: 50, w: 356, h: 138 },
    store: { x: 12, y: 200, w: 356, h: 120 },
    view: { x: 12, y: 332, w: 356, h: 300 },
};

// The calls of the last hour, a demo : the profile picks the first two APIs
const APIS: [string, number, boolean][] = [
    ['POST custom order-total', 312, true],
    ['GET shop.main.orders', 1204, true],
    ['GET shop.main.products', 877, false],
];
const LOGGED = APIS.reduce((sum, [, n, picked]) => sum + (picked ? n : 0), 0);

// What a profile picks, in the tree of the account : what it is, and the second its box is ticked
const TREE: { head?: string; name?: string; at?: number; note?: string }[] = [
    { head: 'Tables' },
    { name: 'shop.main.orders', at: 0.9 },
    { name: 'shop.main.products' },
    { head: 'Custom APIs' },
    { name: 'order-total', at: 1.6, note: 'response kept too' },
    { head: 'Schedulers and events' },
    { name: 'nightly-report', at: 2.3 },
    { name: 'order-created' },
];

// Logs of the explorer : time, API, status, duration in ms. The filters keep the slow ones
const LOGS: [string, string, string, number][] = [
    ['10:42:07', 'order-total', '200', 1840],
    ['10:41:52', 'orders · get all', '200', 48],
    ['10:40:13', 'order-total', '500', 2310],
    ['10:38:40', 'orders · get all', '200', 61],
    ['10:31:05', 'order-total', '200', 960],
    ['10:22:19', 'nightly-report', '200', 410],
    ['10:15:44', 'orders · get all', '200', 39],
];
const SLOW_MS = 500;
const FOUND = LOGS.filter(([, , , ms]) => ms >= SLOW_MS).length;

const CALL_EVERY = 0.22;
const T1 = { in: 0.4, sent: 1.3, wait: 1.5, write: 3.1, written: 3.6 };
const T2 = { chips: [0.5, 1.1], filtered: 1.8, sorted: 2.9 };
const T3 = { parts: [0.3, 1.0, 1.7, 2.4] };

export const MONITORING: FeatureScene = {
    id: 'monitoring',
    aria: 'Diagram of monitoring and logs in API Maker. A log profile picks the calls to log: the orders table, a custom API and a '
        + 'scheduler. A call is answered first, then its log waits in memory and is written with many others in one write to the log '
        + 'database. In the Log Explorer, a filter on the last hour and on a duration of 500 milliseconds or more finds 3 calls, the '
        + 'slowest first, and one of them shows its request, its response, the console output of the code and its error. The servers, '
        + 'Redis and ER diagram dashboards complete the picture.',
    wide: [760, 430],
    compact: [380, 644],
    steps: [
        {
            label: 'Choose',
            icon: 'fa-list-check',
            title: 'A log profile picks what is logged.',
            text: 'Tick tables, custom APIs, events, schedulers and WebSocket events in the tree of your account. Nothing else is logged, and a profile is switched on and off.',
            duration: 5,
            stillAt: 4.5,
        },
        {
            label: 'Written after',
            icon: 'fa-paper-plane',
            title: 'The answer goes out first.',
            text: 'The log of the call waits in memory, then goes to the log database with the others: up to 1,000 in one write, after 5 seconds at most.',
            duration: 5.5,
            stillAt: 5,
        },
        {
            label: 'Find',
            icon: 'fa-magnifying-glass',
            title: 'The Log Explorer finds the call you need.',
            text: 'Filter by time, text, status, field or duration, exclude what you do not want, and put the slowest first. The list goes out as CSV or JSON.',
            duration: 5.5,
            stillAt: 5,
        },
        {
            label: 'Read',
            icon: 'fa-file-lines',
            title: 'One call, with everything about it.',
            text: 'Its request and its response, the console output of your code, its errors, who called and which server answered. Copy it as a cURL command to send it again.',
            duration: 5,
            stillAt: 4.5,
        },
        {
            label: 'Servers & more',
            icon: 'fa-server',
            title: 'Servers, Redis and your data model.',
            text: 'The servers dashboard shows the threads, version, platform and DB connections of every server. The Redis dashboard edits keys and TTLs. The ER diagram draws your instances and tables.',
            duration: 5,
            stillAt: 4.5,
        },
    ],
    legend: [['req', 'Call'], ['ok', 'Answer'], ['res', 'Logs written'], ['warn', 'Slow call']],
    metrics: [
        { label: 'Calls', unit: 'this hour', initial: '0', value: f => calls(f).toLocaleString('en-US') },
        { label: 'Logged', unit: 'by the profile', initial: '0', value: f => stored(f).toLocaleString('en-US') },
        { label: 'Found', unit: 'by the filters', initial: '–', value: f => (f.T >= f.s[2] + T2.filtered ? String(FOUND) : '–') },
        { label: 'Servers', unit: 'up', initial: '2', value: () => '2' },
    ],
    logs: (s: number[]): FeatureLog[] => [
        { at: s[0] + 2.8, text: 'log profile orders · active · 3 picked', tone: 'ok' },
        { at: s[1] + T1.sent, text: 'POST order-total · 200 sent in 42 ms · its log waits in memory', tone: 'ok' },
        { at: s[1] + T1.written, text: 'log database · 184 logs in one write', tone: 'res' },
        { at: s[2] + T2.filtered, text: `log explorer · last hour · duration ≥ ${SLOW_MS} ms · ${FOUND} calls`, tone: 'info' },
        { at: s[3] + T3.parts[3], text: 'order-total · 500 · tax is not defined', tone: 'bad' },
        { at: s[4] + 0.8, text: 'servers · 2 up · the same version on both', tone: 'ok' },
    ],
    draw,
};

// ── Timeline values ───────────────────────────────────────────
function calls(f: Frame): number {
    const total = APIS.reduce((sum, [, n]) => sum + n, 0);
    return f.step === 0 ? Math.round(total * clamp01((f.T - f.s[0] - 0.4) / 3.6)) : total;
}

// Logs in the log database : the ones of the profile, the last ones once they are written
function stored(f: Frame): number {
    if (f.step === 0) return Math.round((LOGGED - 184) * clamp01((f.T - f.s[0] - 2.6) / 1.8));
    return f.T >= f.s[1] + T1.written ? LOGGED : LOGGED - 184;
}

// Logs waiting in memory for the next write
function waiting(f: Frame): number {
    if (f.step !== 1 || f.T >= f.s[1] + T1.written) return 0;
    return Math.round(184 * clamp01((f.T - f.s[1] - T1.wait) / (T1.write - T1.wait)));
}

// ── Drawing ───────────────────────────────────────────────────
function draw(k: Kit, f: Frame): void {
    const L = f.compact ? COMPACT : WIDE;
    drawWires(k, f, L);
    k.pill(L.app.x, L.app.y, 'Your apps', { icon: 'mobile-screen', tone: 'info', size: 9.2, h: 22 });
    drawServer(k, f, L);
    drawStore(k, f, L);
    const a = ramp(f.T, f.s[f.step], 0.45);
    if (f.step > 0 && a < 1) {
        k.push(1 - a);
        drawView(k, f, L, f.step - 1);
        k.pop();
    }
    k.push(a);
    drawView(k, f, L, f.step);
    k.pop();
}

function appToServer(L: Layout): Pt[] {
    return [pt(L.app.x, L.app.y + 11), pt(L.app.x, L.server.y)];
}

function serverToStore(L: Layout): Pt[] {
    const x = L.server.x + L.server.w - 40;
    return [pt(x, L.server.y + L.server.h), pt(x, L.store.y)];
}

function storeToView(L: Layout): Pt[] {
    const s = L.store;
    const v = L.view;
    if (L.compact) {
        const x = s.x + s.w - 40;
        return [pt(x, s.y + s.h), pt(x, v.y)];
    }
    const y = s.y + s.h / 2;
    return [pt(s.x + s.w, y), pt(v.x, y)];
}

function drawWires(k: Kit, f: Frame, L: Layout): void {
    const { s, T } = f;
    k.wire(appToServer(L), { flow: 'req', active: 0.4 });
    k.wire(serverToStore(L), { flow: 'res', active: f.step === 1 ? 0.8 : 0.15 });
    k.wire(storeToView(L), { flow: 'info', active: f.step === 2 || f.step === 3 ? 0.6 : 0.15 });
    const back = appToServer(L).slice().reverse();
    for (let i = 0; i < 16; i++) {
        const t = s[0] + 0.4 + i * CALL_EVERY;
        k.flight(appToServer(L), T, t, 0.3, 'req', { r: 2.4 });
        k.flight(back, T, t + 0.3, 0.3, 'ok', { r: 2.4 });
    }
    k.flight(appToServer(L), T, s[1] + T1.in, 0.35, 'req');
    k.flight(back, T, s[1] + T1.sent - 0.1, 0.35, 'ok');
    k.flight(serverToStore(L), T, s[1] + T1.write, 0.5, 'res', { r: 4.2 });
    k.flight(storeToView(L), T, s[2] + 0.3, 0.5, 'info', { r: 3.4 });
    k.flight(storeToView(L), T, s[3] + 0.1, 0.45, 'info', { r: 3.4 });
}

// ── API Maker : its APIs, and the ones a profile picked ───────
function drawServer(k: Kit, f: Frame, L: Layout): void {
    const b = L.server;
    const { s, T } = f;
    const c = L.compact;
    k.core(b.x, b.y, b.w, b.h, { sub: 'answers first' });
    const lit = [f.step === 1 && T >= s[1] + T1.sent && T < s[1] + T1.wait + 0.6, f.step === 1 && T >= s[1] + T1.wait + 0.3 && T < s[1] + T1.written];
    let x = b.x + 12;
    const labels: [string, Tone][] = [['1 · answer sent', 'ok'], ['2 · log waits', 'cache']];
    labels.forEach(([label, tone], i) => (x += k.chip(x, b.y + 42, label, { size: 7.6, tone, solid: lit[i] }) + 6));
    const cols: TableCol[] = c
        ? [{ label: 'API', w: 176 }, { label: 'calls', w: 80, align: 'right', mono: true }, { label: 'logged', w: 76, align: 'right', mono: true }]
        : [{ label: 'API', w: 150 }, { label: 'calls', w: 64, align: 'right', mono: true }, { label: 'logged', w: 62, align: 'right', mono: true }];
    const grown = f.step === 0 ? clamp01((T - s[0] - 0.4) / 3.6) : 1;
    const picked = f.step === 0 ? clamp01((T - s[0] - 2.6) / 1.8) : 1;
    const rows: TableRow[] = APIS.map(([name, n, logged]) => ({
        cells: [name, Math.round(n * grown).toLocaleString('en-US'), logged && picked > 0 ? Math.round(n * picked).toLocaleString('en-US') : '–'],
        cellTone: [null, null, logged && picked > 0 ? 'res' : null],
        alpha: logged || picked === 0 ? 1 : 0.6,
    }));
    k.table(b.x + 12, b.y + 58, cols, rows, { rowH: c ? 18 : 20, size: c ? 7.6 : 8 });
}

// ── The log database ──────────────────────────────────────────
function drawStore(k: Kit, f: Frame, L: Layout): void {
    const b = L.store;
    const { s, T } = f;
    const c = L.compact;
    k.card(b.x, b.y, b.w, b.h, { title: 'Log database', icon: 'database', tone: 'res', tag: 'cleaned every day', glow: pulse(T, s[1] + T1.written, 1.2) });
    const y = b.y + 44;
    const full = f.step === 1 ? clamp01((T - s[1] - T1.wait) / (T1.write - T1.wait)) * (T >= s[1] + T1.written ? 0 : 1) : 0.12;
    k.gauge(b.x + 22, y, 9, full, 'res');
    k.text('many logs in one write', b.x + 38, y, { size: 8.2, weight: 600, color: k.pal.text, max: b.w - 48 });
    k.text('up to 1,000, after 5 s at most', b.x + 38, y + 18, { size: 7.8, weight: 500, color: k.pal.muted, max: b.w - 48 });
    const tiles: [string, string][] = [
        ['waiting', String(waiting(f))], ['stored', stored(f).toLocaleString('en-US')], ['kept in', 'SQLite'], ['or in', 'MongoDB'],
    ];
    const w = (b.w - 24) / (c ? 4 : 2);
    tiles.forEach(([name, value], i) => {
        const tx = b.x + 12 + (c ? i : i % 2) * w;
        const ty = y + 50 + (c ? 0 : Math.floor(i / 2)) * 34;
        k.rr(tx, ty - 12, w - 6, 28, 6);
        k.ctx.fillStyle = k.pal.row;
        k.ctx.fill();
        k.text(name, tx + 8, ty - 3, { size: 7.2, weight: 700, color: k.pal.muted });
        k.text(value, tx + 8, ty + 9, { size: 8.6, weight: 700, mono: i < 2, color: k.tone('res') });
    });
}

function drawView(k: Kit, f: Frame, L: Layout, step: number): void {
    const b = L.view;
    if (step === 0) drawProfile(k, f, L, b);
    else if (step === 1) drawCall(k, f, L, b);
    else if (step === 2) drawExplorer(k, f, L, b);
    else if (step === 3) drawEntry(k, f, L, b);
    else drawDashboards(k, f, L, b);
}

// ── 1 : the log profile ───────────────────────────────────────
function drawProfile(k: Kit, f: Frame, L: Layout, b: Box): void {
    const { s, T } = f;
    const c = L.compact;
    const active = ramp(T, s[0] + 2.8, 0.3);
    k.card(b.x, b.y, b.w, b.h, { title: 'Log profile · orders', icon: 'list-check', tone: 'ok', glow: pulse(T, s[0] + 2.8, 1.2) });
    const aw = k.pillWidth('active', { size: 8 });
    k.chip(b.x + b.w - 14 - aw, b.y + 15, 'active', { size: 8, tone: 'ok', solid: active > 0.5 });
    let y = b.y + (c ? 48 : 56);
    const rowH = c ? 24 : 31;
    for (const item of TREE) {
        if (item.head) {
            k.text(item.head, b.x + 16, y, { size: c ? 8 : 8.6, weight: 700, color: k.pal.muted });
            y += rowH - (c ? 4 : 6);
            continue;
        }
        const on = item.at === undefined ? 0 : ramp(T, s[0] + item.at, 0.25);
        const h = rowH - 5;
        k.rr(b.x + 14, y - h / 2, b.w - 28, h, 7);
        k.ctx.fillStyle = on > 0.5 ? k.tint('ok') : k.pal.row;
        k.ctx.fill();
        // The box, ticked or not
        const size = c ? 11 : 13;
        k.rr(b.x + 24, y - size / 2, size, size, 3);
        k.ctx.fillStyle = on > 0 ? k.tone('ok') : k.pal.node;
        k.ctx.fill();
        k.ctx.strokeStyle = on > 0 ? k.tone('ok') : k.pal.faint;
        k.ctx.lineWidth = 1;
        k.ctx.stroke();
        if (on > 0) {
            k.push(on);
            k.icon('check', b.x + 24 + size / 2, y, c ? 7 : 8, '#ffffff');
            k.pop();
        }
        k.text(item.name!, b.x + 24 + size + 9, y, { size: c ? 8.2 : 9, weight: 600, mono: true, color: on > 0.5 ? k.pal.text : k.pal.muted });
        if (item.note && on > 0) {
            const nw = k.pillWidth(item.note, { size: 7.6 });
            k.push(on);
            k.chip(b.x + b.w - 24 - nw, y, item.note, { size: 7.6, tone: 'info' });
            k.pop();
        }
        y += rowH;
    }
    k.text('Nothing is logged until a profile picks it.', b.x + 16, b.y + b.h - (c ? 14 : 20), { size: c ? 7.8 : 8.4, weight: 600, color: k.pal.muted, max: b.w - 32 });
}

// ── 2 : one call, its answer and its log ──────────────────────
function drawCall(k: Kit, f: Frame, L: Layout, b: Box): void {
    const { s, T } = f;
    const c = L.compact;
    k.card(b.x, b.y, b.w, b.h, { title: 'One call of order-total', icon: 'stopwatch', tone: 'req' });
    const x0 = b.x + 16;
    const w = b.w - 32;
    const at = s[1];
    // The caller, then the log : two lanes on the same clock
    const lanes: { name: string; icon: string; bars: [number, number, number, number, Tone, string][] }[] = [
        { name: 'The caller', icon: 'mobile-screen', bars: [[0, 0.36, at + T1.in, at + T1.sent, 'ok', 'answer in 42 ms']] },
        {
            name: 'The log', icon: 'file-lines',
            bars: [
                [0.36, 0.8, at + T1.wait, at + T1.write, 'cache', 'waits in memory'],
                [0.8, 1, at + T1.write, at + T1.written, 'res', 'written'],
            ],
        },
    ];
    const laneH = c ? 62 : 84;
    lanes.forEach((lane, i) => {
        const y = b.y + (c ? 54 : 62) + i * laneH;
        k.icon(lane.icon, x0 + 6, y, 9, k.pal.muted);
        k.text(lane.name, x0 + 18, y, { size: 8.8, weight: 700, color: k.pal.text });
        const by = y + 14;
        const bh = c ? 24 : 30;
        k.rr(x0, by, w, bh, 7);
        k.ctx.fillStyle = k.pal.row;
        k.ctx.fill();
        for (const [from, to, t0, t1, tone, label] of lane.bars) {
            const p = clamp01((T - t0) / (t1 - t0));
            if (p <= 0) continue;
            const bw = (to - from) * w * p;
            k.rr(x0 + from * w, by, Math.max(bw, 4), bh, 7);
            k.ctx.fillStyle = k.tint(tone);
            k.ctx.fill();
            k.ctx.fillStyle = k.tone(tone);
            k.ctx.fillRect(x0 + from * w + Math.max(bw, 4) - 3, by + 4, 2.4, bh - 8);
            if (p > 0.35) k.text(label, x0 + from * w + 8, by + bh / 2, { size: c ? 7.8 : 8.4, weight: 700, color: k.tone(tone), max: bw - 14 });
        }
    });
    // The moment the answer left : the log starts there
    const sent = ramp(T, at + T1.sent, 0.3);
    if (sent > 0) {
        const x = x0 + 0.36 * w;
        const y = b.y + (c ? 54 : 62) + 14;
        k.push(sent);
        k.ctx.strokeStyle = k.tone('ok');
        k.ctx.lineWidth = 1.2;
        k.ctx.setLineDash([3, 3]);
        k.ctx.beginPath();
        k.ctx.moveTo(x, y);
        k.ctx.lineTo(x, y + laneH + (c ? 24 : 30));
        k.ctx.stroke();
        k.ctx.setLineDash([]);
        k.chip(x + 8, y + (c ? 12 : 15), '200 sent', { size: 8, tone: 'ok', solid: true });
        k.pop();
    }
    const facts: [string, string][] = [
        ['bolt', 'The caller never waits for its log.'],
        ['layer-group', 'One write holds the logs of many calls.'],
        ['shield-halved', 'At 10,000 waiting logs, the oldest are dropped.'],
    ];
    const fy = b.y + (c ? 54 : 62) + 2 * laneH + (c ? 8 : 14);
    facts.forEach(([icon, text], i) => {
        const y = fy + i * (c ? 22 : 32);
        k.icon(icon, x0 + 7, y, 10, k.tone('info'));
        k.text(text, x0 + 24, y, { size: c ? 7.8 : 8.6, weight: 600, color: k.pal.muted, max: w - 26 });
    });
}

// ── 3 : the Log Explorer ──────────────────────────────────────
function drawExplorer(k: Kit, f: Frame, L: Layout, b: Box): void {
    const { s, T } = f;
    const c = L.compact;
    const filtered = ramp(T, s[2] + T2.filtered, 0.5);
    const sorted = ramp(T, s[2] + T2.sorted, 0.6);
    k.card(b.x, b.y, b.w, b.h, { title: 'Log Explorer', icon: 'magnifying-glass', tone: 'info', tag: filtered > 0.5 ? `${FOUND} logs` : `${LOGGED.toLocaleString('en-US')} logs` });
    let x = b.x + 14;
    const fy = b.y + 50;
    const chips: [string, string][] = [['last hour', 'clock'], [`duration ≥ ${SLOW_MS} ms`, 'stopwatch']];
    chips.forEach(([label, icon], i) => {
        const a = ramp(T, s[2] + T2.chips[i], 0.3);
        k.push(0.35 + 0.65 * a);
        x += k.chip(x, fy, label, { size: c ? 7.8 : 8.4, tone: 'info', icon, solid: a > 0.5 }) + 6;
        k.pop();
    });
    const cw = b.w - 28;
    const cols: TableCol[] = [
        { label: 'time', w: cw * 0.21, mono: true }, { label: 'call', w: cw * 0.41 }, { label: 'status', w: cw * 0.16, mono: true, align: 'right' },
        { label: sorted > 0.5 ? 'duration ↓' : 'duration', w: cw * 0.22, mono: true, align: 'right' },
    ];
    const rowH = c ? 24 : 30;
    // The rows kept close up, then go in the order of their duration
    const kept = LOGS.filter(log => log[3] >= SLOW_MS);
    const slowest = [...kept].sort((a, d) => d[3] - a[3]);
    const rows: TableRow[] = LOGS.map((log, i) => {
        const slow = log[3] >= SLOW_MS;
        const close = kept.indexOf(log);
        const order = slowest.indexOf(log);
        const target = slow ? close + (order - close) * sorted : i;
        return {
            cells: [log[0], log[1], log[2], `${log[3].toLocaleString('en-US')} ms`],
            alpha: slow ? 1 : 1 - filtered,
            dy: slow ? (target - i) * rowH * filtered : 0,
            tone: slow && filtered > 0 ? 'warn' : undefined,
            glow: filtered,
            cellTone: [null, null, log[2] === '500' ? 'bad' : 'ok', slow ? 'warn' : null],
        };
    });
    k.table(b.x + 14, b.y + 68, cols, rows, { rowH, size: c ? 8 : 8.8, headH: c ? 16 : 18 });
    const ea = ramp(T, s[2] + T2.sorted + 0.6, 0.4);
    if (ea > 0) {
        k.push(ea);
        let ex = b.x + 14;
        const ey = b.y + b.h - (c ? 20 : 26);
        for (const [label, icon] of [['Export CSV', 'file-export'], ['Export JSON', 'file-export'], ['Save this search', 'star']]) {
            ex += k.chip(ex, ey, label, { size: c ? 7.6 : 8.2, icon, plain: true }) + 6;
        }
        k.pop();
    }
}

// ── 4 : one log ───────────────────────────────────────────────
function drawEntry(k: Kit, f: Frame, L: Layout, b: Box): void {
    const { s, T } = f;
    const c = L.compact;
    k.card(b.x, b.y, b.w, b.h, { title: 'POST order-total', icon: 'file-lines', tone: 'warn', tag: '10:40:13' });
    const x = b.x + 14;
    const w = b.w - 28;
    let fx = x;
    const facts: [string, Tone][] = [['500', 'bad'], ['2,310 ms', 'warn'], ['API user shop-app', 'info'], ['server 2', 'info']];
    for (const [label, tone] of facts) fx += k.chip(fx, b.y + 48, label, { size: c ? 7.4 : 8, tone, solid: tone === 'bad', mono: tone !== 'info' }) + 5;
    const parts: [string, string, string[], Tone][] = [
        ['Request', 'arrow-down', ['{ "orderId": 503, "coupon": "DIWALI" }'], 'req'],
        ['Console output', 'terminal', ['order 503 · 4 lines', 'coupon DIWALI found'], 'info'],
        ['Error', 'circle-xmark', ['tax is not defined'], 'bad'],
        ['Response', 'reply', ['{ "success": false, "statusCode": 500 }'], 'warn'],
    ];
    let y = b.y + (c ? 66 : 72);
    parts.forEach(([name, icon, lines, tone], i) => {
        const a = ramp(T, s[3] + T3.parts[i], 0.35);
        const h = (c ? 24 : 30) + lines.length * (c ? 12 : 15);
        k.push(0.25 + 0.75 * a);
        k.rr(x, y, w, h, 8);
        k.ctx.fillStyle = a > 0.5 ? k.tint(tone) : k.pal.row;
        k.ctx.fill();
        k.icon(icon, x + 13, y + (c ? 11 : 14), 9, k.tone(tone));
        k.text(name, x + 25, y + (c ? 11 : 14), { size: c ? 8 : 8.8, weight: 700, color: k.pal.text });
        lines.forEach((line, j) => k.text(line, x + 25, y + (c ? 25 : 32) + j * (c ? 12 : 15), {
            size: c ? 7.6 : 8.4, weight: 600, mono: true, color: tone === 'bad' ? k.tone('bad') : k.pal.muted, max: w - 34,
        }));
        k.pop();
        y += h + (c ? 6 : 9);
    });
    const a = ramp(T, s[3] + T3.parts[3] + 0.7, 0.4);
    if (a > 0) {
        k.push(a);
        let bx = x;
        for (const [label, icon] of [['Copy as cURL', 'terminal'], ['Copy as JSON', 'code']]) {
            bx += k.chip(bx, b.y + b.h - (c ? 16 : 22), label, { size: c ? 7.6 : 8.2, icon, plain: true }) + 6;
        }
        k.pop();
    }
}

// ── 5 : servers, Redis, ER diagram ────────────────────────────
function drawDashboards(k: Kit, f: Frame, L: Layout, b: Box): void {
    const { s, T } = f;
    const c = L.compact;
    k.card(b.x, b.y, b.w, b.h, { title: 'Dashboards', icon: 'gauge-high', tone: 'info' });
    const tiles: [string, string, string[], Tone][] = [
        ['Servers', 'server', ['threads · version · uptime', 'runtimes of the sandboxes', 'platform · CPU count', 'DB connections · max, used'], 'info'],
        ['Redis', 'bolt', ['keys and values · search', 'edit a value or its TTL', 'create a key with a TTL'], 'cache'],
        ['ER diagram', 'diagram-project', ['instances → databases', '→ tables and collections'], 'b'],
    ];
    let y = b.y + 44;
    tiles.forEach(([name, icon, lines, tone], i) => {
        const h = 22 + lines.length * (c ? 14 : 16) + 8;
        const a = ramp(T, s[4] + 0.3 + i * 0.4, 0.35);
        k.push(a);
        k.rr(b.x + 12, y, b.w - 24, h, 8);
        k.ctx.fillStyle = k.tint(tone);
        k.ctx.fill();
        k.badge(b.x + 30, y + 18, 22, icon, tone, true);
        k.text(name, b.x + 48, y + 18, { size: 9.4, weight: 800, color: k.pal.text });
        lines.forEach((line, j) => k.text(line, b.x + 48, y + 36 + j * (c ? 14 : 16), { size: c ? 7.4 : 8, weight: 600, color: k.pal.muted, max: b.w - 64 }));
        k.pop();
        y += h + 10;
    });
}
