import { Kit, Pt, pt } from '../feature-kit';
import { FeatureLog, FeatureScene, Frame, Tone, clamp01, pulse, ramp, span, typed } from '../feature-scene';

/*
 * Events : code that runs after an API call, or when your code emits it. WebSockets have their own page.
 *
 *   app ─▶ API Maker ─▶ ① response ② events of this API ─▶ sandbox : listener 1, listener 2 ─▶ emitEvent ─▶ chained event
 *   your code ─▶ emitEvent('order-placed', order, ['send-receipt']) ─▶ only send-receipt runs ─▶ { outputArr } back to your code
 *
 * From the backend (utils/EventUtils.executeEvent / triggerEvents, utils/CrudHelperUtils.triggerEventAndSaveLog, sutils/SysGlobal
 * emitEvent, controllers/utils/SystemApiCUtils.emitEvent, models IAmEvent) : the response is written first, then the events whose
 * triggerOnApis match the API run with eventData = the response. Their listeners run one after another in the sandbox (or on the
 * native process), each with eventListenerTimeoutInMinutes, and read g.req.eventData. g.sys.system.emitEvent(name, data, listeners?)
 * runs an event from any code, all its listeners or only the ones named, and returns { name, executeListeners, outputArr:
 * [{ listenerName, output }] } ; the system API POST /api/system-api/<path>/emit-event does the same over REST. An event already in
 * the chain of the call stops it : "Circular chain found in event emitting. (a) ➜ (b) ➜ (a)".
 */

interface Box { x: number; y: number; w: number; h: number; }

interface Layout {
    compact: boolean;
    app: Pt;
    core: Box;
    card: Box;        // the event, then the code that emits it
    lane: Box;        // the listeners in the sandbox
}

const WIDE: Layout = {
    compact: false,
    app: pt(141, 16),
    core: { x: 16, y: 72, w: 250, h: 92 },
    card: { x: 16, y: 178, w: 250, h: 238 },
    lane: { x: 282, y: 14, w: 462, h: 402 },
};

const COMPACT: Layout = {
    compact: true,
    app: pt(190, 14),
    core: { x: 12, y: 66, w: 356, h: 84 },
    card: { x: 12, y: 162, w: 356, h: 182 },
    lane: { x: 12, y: 356, w: 356, h: 342 },
};

const PATH_ORDER = '/api/custom-api/admin/place-order';
const PATH_RESEND = '/api/custom-api/admin/resend-receipt';

const EMIT = [
    '// custom API · resend-receipt',
    'const out = await g.sys.system.emitEvent(',
    '    \'order-placed\', order,',
    '    [\'send-receipt\'], // only this listener',
    ');',
    'return out.outputArr[0].output;',
];

const RETURNED = [
    '{ name: \'order-placed\',',
    '  executeListeners: [\'send-receipt\'],',
    '  outputArr: [{ listenerName: \'send-receipt\',',
    '    output: { sent: true } }] }',
];

// ── The story, as times from the start of each step ──────────
const T0 = { send: 0.6, reply: 1.3, events: 2.0, data: 2.4 };
const T1 = { l1: 0.4, l1done: 1.8, l2: 2.4 };
const T2 = { line: 0.4, emit: 0.9, chained: 1.2, reorder: 1.6 };
const T3 = { line: 0.4, emit: 0.9, blocked: 1.3, message: 1.7 };
const T4 = { code: 0.2, send: 1.4, emit: 1.9, run: 2.3, done: 3.4, back: 3.7, reply: 4.2, rest: 4.6 };

export const EVENTS_MANAGEMENT: FeatureScene = {
    id: 'events-management',
    aria: 'Diagram of API Maker events: an app calls the custom API place-order and gets its response first, then the event order-placed '
        + 'triggered by that API runs its listeners send-receipt and update-stock one after another in the sandbox, with the response as '
        + 'event data. update-stock emits the event stock-low, whose listener reorder runs. When reorder emits order-placed again, API '
        + 'Maker stops the loop with the error: circular chain found in event emitting. Last, a custom API emits order-placed with only '
        + 'the listener send-receipt: update-stock is skipped and the output of send-receipt comes back to the code that emitted it.',
    wide: [760, 430],
    compact: [380, 710],
    steps: [
        {
            label: 'After a call',
            icon: 'fa-bolt',
            title: 'The response first, then the events.',
            text: 'An event can run on every call of an API: generated, schema, custom or system. The caller gets its response first, the event gets that response as its data.',
            duration: 5.5,
            stillAt: 5,
        },
        {
            label: 'Listeners',
            icon: 'fa-list-check',
            title: 'Listeners run one after another.',
            text: 'Each listener is code in the language you chose, run in the sandbox, with its own timeout. It reads the data in g.req.eventData: send a receipt, update the stock, call any API.',
            duration: 5,
            stillAt: 4.5,
        },
        {
            label: 'Chain',
            icon: 'fa-link',
            title: 'Events can emit events.',
            text: 'Any listener can run another event with g.sys.system.emitEvent. Workflows grow step by step, each step in its own listener.',
            duration: 5,
            stillAt: 4.5,
        },
        {
            label: 'No loops',
            icon: 'fa-ban',
            title: 'A loop is stopped at once.',
            text: 'API Maker keeps the chain of events of each call. An event that is already in it is not run again, the caller gets the chain in the error.',
            duration: 5.5,
            stillAt: 5,
        },
        {
            label: 'From your code',
            icon: 'fa-code',
            title: 'Emit an event from any code, or over REST.',
            text: 'Name the listeners to run only those. emitEvent returns the output of each listener. Other systems use the emit-event system API.',
            duration: 6,
            stillAt: 5.6,
        },
    ],
    legend: [['req', 'Request'], ['event', 'Event'], ['ok', 'Done'], ['bad', 'Stopped']],
    metrics: [
        { label: 'Events run', unit: 'in this tour', initial: '0', value: f => String(eventsRun(f)) },
        { label: 'Listeners', unit: 'run in order', initial: '0', value: f => String(listenersRun(f)) },
        { label: 'Loops', unit: 'stopped', initial: '0', value: f => String(Number(f.T >= f.s[3] + T3.blocked)) },
        { label: 'Skipped', unit: 'not in the list', initial: '0', value: f => String(Number(f.T >= f.s[4] + T4.run)) },
    ],
    logs: (s: number[]): FeatureLog[] => [
        { at: s[0] + T0.reply, text: 'place-order · 200 · response sent', tone: 'ok' },
        { at: s[0] + T0.data, text: 'event order-placed · eventData = the response', tone: 'event' },
        { at: s[1] + T1.l1done, text: 'listener send-receipt · done · sandbox', tone: 'ok' },
        { at: s[1] + T1.l2, text: 'listener update-stock · running', tone: 'info' },
        { at: s[2] + T2.emit, text: 'emitEvent(\'stock-low\') · chained event', tone: 'event' },
        { at: s[2] + T2.reorder, text: 'listener reorder · running', tone: 'info' },
        { at: s[3] + T3.blocked, text: 'Circular chain found in event emitting. (order-placed) ➜ (stock-low) ➜ (order-placed)', tone: 'bad' },
        { at: s[4] + T4.emit, text: 'emitEvent(\'order-placed\', order, [\'send-receipt\'])', tone: 'event' },
        { at: s[4] + T4.run, text: 'update-stock skipped · not in the list', tone: 'warn' },
        { at: s[4] + T4.back, text: 'outputArr · send-receipt → { sent: true }', tone: 'ok' },
    ],
    draw,
};

function eventsRun(f: Frame): number {
    const s = f.s;
    return [s[0] + T0.data, s[2] + T2.chained, s[4] + T4.emit].filter(t => f.T >= t).length;
}

function listenersRun(f: Frame): number {
    const s = f.s;
    return [s[1] + T1.l1, s[1] + T1.l2, s[2] + T2.reorder, s[4] + T4.run].filter(t => f.T >= t).length;
}

// The last step changes the cards : the code that emits the event, and what it gets back
function lastStep(f: Frame): number {
    return ramp(f.T, f.s[4], 0.45);
}

function draw(k: Kit, f: Frame): void {
    const L = f.compact ? COMPACT : WIDE;
    const e = lastStep(f);
    drawApp(k, f, L);
    drawCore(k, f, L);
    if (e < 1) {
        k.push(1 - e);
        drawEvent(k, f, L);
        drawLane(k, f, L);
        k.pop();
    }
    if (e > 0) {
        k.push(e);
        drawEmitCode(k, f, L);
        drawEmitLane(k, f, L);
        k.pop();
    }
    drawWires(k, f, L);
    drawTrips(k, f, L);
}

// ── Paths ─────────────────────────────────────────────────────
// The request is written under the app, the wire goes on below it
function appToCore(L: Layout): Pt[] {
    return [pt(L.app.x, L.app.y + 36), pt(L.app.x, L.core.y)];
}

function coreToLane(L: Layout): Pt[] {
    const c = L.core;
    const y = c.y + c.h / 2;
    if (!L.compact) return [pt(c.x + c.w, y), pt(L.lane.x, y)];
    const x = c.x + c.w + 6;
    return [pt(c.x + c.w, y), pt(x, y), pt(x, L.lane.y + 22), pt(L.lane.x + L.lane.w, L.lane.y + 22)];
}

const back = (pts: Pt[]) => pts.slice().reverse();

function drawWires(k: Kit, f: Frame, L: Layout): void {
    const a = ramp(f.T, f.s[0] + 0.2, 0.4);
    k.wire(appToCore(L), { flow: 'req', active: 0.25, alpha: a });
    k.wire(coreToLane(L), { flow: 'event', active: 0.5, alpha: a * ramp(f.T, f.s[0] + T0.events, 0.4) });
}

function drawTrips(k: Kit, f: Frame, L: Layout): void {
    const s = f.s;
    const T = f.T;
    // Calls of the app and their responses
    k.flight(appToCore(L), T, s[0] + T0.send, 0.4, 'req');
    k.flight(back(appToCore(L)), T, s[0] + T0.reply, 0.4, 'ok');
    // The response goes on as the data of the event
    k.flight(coreToLane(L), T, s[0] + T0.data - 0.3, 0.45, 'event', { r: 3.4 });
    // The custom API emits the event, its listener runs, the output comes back
    k.flight(appToCore(L), T, s[4] + T4.send, 0.4, 'req');
    k.flight(coreToLane(L), T, s[4] + T4.emit - 0.2, 0.45, 'event', { r: 3.4 });
    k.flight(back(coreToLane(L)), T, s[4] + T4.back - 0.3, 0.45, 'ok');
    k.flight(back(appToCore(L)), T, s[4] + T4.reply, 0.4, 'ok');
}

// ── The app and its call ──────────────────────────────────────
function drawApp(k: Kit, f: Frame, L: Layout): void {
    const s = f.s;
    const T = f.T;
    k.push(ramp(T, s[0] + 0.1, 0.4));
    k.pill(L.app.x, L.app.y, 'Your app', { icon: 'mobile-screen', tone: 'info', size: L.compact ? 9.2 : 9.6, h: 22 });
    const resend = f.step === 4;
    const a = resend ? ramp(T, s[4] + 0.2, 0.3) : ramp(T, s[0] + 0.3, 0.3);
    if (a > 0) {
        k.push(a);
        k.request(L.core.x, L.app.y + 25, 'POST', resend ? PATH_RESEND : PATH_ORDER, { size: 7.8, max: L.core.w });
        k.pop();
    }
    // Status of the last call, at the right of the app
    const r1 = span(T, s[0] + T0.reply + 0.4, s[4], 0.3, 0.3);
    const r2 = ramp(T, s[4] + T4.reply + 0.4, 0.3);
    const x = L.app.x + k.pillWidth('Your app', { icon: 'mobile-screen', size: L.compact ? 9.2 : 9.6 }) / 2 + 8;
    if (r1 > 0) {
        k.push(r1);
        k.status(x, L.app.y, 200, { size: 7.6 });
        k.pop();
    }
    if (r2 > 0) {
        k.push(r2);
        const w = k.status(x, L.app.y, 200, { size: 7.6 });
        if (L.compact) k.chip(x + w + 6, L.app.y, '{ sent: true }', { size: 7.6, tone: 'ok', mono: true });
        k.pop();
    }
    k.pop();
}

// ── API Maker : the response, then what comes after it ────────
function drawCore(k: Kit, f: Frame, L: Layout): void {
    const b = L.core;
    const s = f.s;
    const T = f.T;
    const last = f.step === 4;
    k.core(b.x, b.y, b.w, b.h, { sub: last ? 'resend-receipt' : 'place-order', glow: pulse(T, s[0] + T0.reply, 1) + pulse(T, s[4] + T4.reply, 1) });
    const rows: [string, string, Tone, number][] = last
        ? [['your code emits order-placed', 'code', 'req', s[4] + T4.emit], ['only send-receipt runs', 'list-check', 'event', s[4] + T4.run]]
        : [['response 200 sent to the app', 'circle-check', 'ok', s[0] + T0.reply], ['then : the events of place-order', 'bolt', 'event', s[0] + T0.events]];
    rows.forEach(([text, icon, tone, t], i) => {
        const y = b.y + (L.compact ? 40 : 44) + i * (L.compact ? 20 : 22);
        const a = ramp(T, t, 0.3);
        k.push(0.25 + 0.75 * a);
        k.text(`${i + 1}`, b.x + 16, y, { size: 8.4, weight: 700, color: k.pal.muted, align: 'center' });
        k.icon(icon, b.x + 32, y, 9, a > 0.5 ? k.tone(tone) : k.pal.muted);
        k.text(text, b.x + 44, y, { size: 8.8, weight: 600, color: a > 0.5 ? k.pal.text : k.pal.muted, max: b.w - 56 });
        k.pop();
        k.ring(b.x + 6, y - 9, b.w - 12, 18, T - t, tone, { dur: 0.6, grow: 2, r: 5 });
    });
}

// ── The event : what triggers it, its listeners ───────────────
function drawToggle(k: Kit, x: number, cy: number): void {
    k.rr(x, cy - 5.5, 20, 11, 5.5);
    k.ctx.fillStyle = k.tone('ok');
    k.ctx.fill();
    k.dot(x + 14.5, cy, 4, '#ffffff');
}

function drawEvent(k: Kit, f: Frame, L: Layout): void {
    const b = L.card;
    const s = f.s;
    const a = ramp(f.T, s[0] + 0.5, 0.4);
    if (a <= 0) return;
    k.push(a);
    k.card(b.x, b.y, b.w, b.h, { title: 'order-placed', icon: 'bolt', tone: 'event', tag: 'event', glow: pulse(f.T, s[0] + T0.events, 1.2) });
    const c = L.compact;
    let y = b.y + (c ? 42 : 46);
    k.text('Trigger on API hit', b.x + 12, y, { size: 8.6, weight: 600 });
    drawToggle(k, b.x + b.w - 32, y);
    y += c ? 20 : 24;
    k.chip(b.x + 12, y, 'Custom API · place-order', { size: 8, tone: 'req', icon: 'code' });
    y += c ? 22 : 28;
    k.text('Listeners, one after another', b.x + 12, y, { size: 8.2, weight: 700, color: k.pal.muted });
    const names = ['send-receipt', 'update-stock'];
    names.forEach((name, i) => {
        const ly = y + (c ? 18 : 22) + i * (c ? 18 : 22);
        k.dot(b.x + 20, ly, 7.5, k.tone('event'));
        k.text(`${i + 1}`, b.x + 20, ly, { size: 8, weight: 700, color: '#ffffff', align: 'center' });
        k.text(name, b.x + 34, ly, { size: 8.8, weight: 600, mono: true });
        k.text('timeout 2 min', b.x + b.w - 12, ly, { size: 8, weight: 500, color: k.pal.muted, align: 'right' });
    });
    if (!c) {
        y += 22 * 2 + 30;
        k.text('Listener code reads the response :', b.x + 12, y, { size: 8.2, weight: 700, color: k.pal.muted });
        k.code(b.x + 12, y + 18, ['const order = g.req.eventData.data;'], { size: 7.8, onCard: true, max: b.w - 24 });
    }
    k.pop();
}

// ── The sandbox : listeners, the chained event, the loop ──────
interface Row { x: number; y: number; w: number; h: number; }

function listenerRow(k: Kit, f: Frame, r: Row, n: number, name: string, t0: number, t1: number | null, output: string, code: string | null, codeLit: number, blocked: boolean): void {
    const T = f.T;
    const a = ramp(T, t0 - 0.3, 0.3);
    if (a <= 0) return;
    const running = T >= t0 && (t1 === null || T < t1);
    const done = t1 !== null && T >= t1;
    k.push(a);
    k.rr(r.x, r.y, r.w, r.h, 8);
    k.ctx.fillStyle = running ? k.tint('info') : done ? k.tint('ok') : k.pal.row;
    k.ctx.fill();
    const cy = r.y + 15;
    k.dot(r.x + 14, cy, 8, k.tone(done ? 'ok' : 'event'));
    k.text(`${n}`, r.x + 14, cy, { size: 8.4, weight: 700, color: '#ffffff', align: 'center' });
    k.text(name, r.x + 28, cy, { size: 9, weight: 700, mono: true });
    // Status at the right
    const sx = r.x + r.w - 12;
    if (blocked) {
        k.text('emit refused', sx, cy, { size: 8.2, weight: 700, color: k.tone('bad'), align: 'right' });
    } else if (running) {
        k.spinner(sx - 4, cy, 4.2, 'info');
        k.text('runs in the sandbox', sx - 14, cy, { size: 8.2, weight: 600, color: k.tone('info'), align: 'right' });
    } else if (done) {
        k.tick(sx - 5, cy, 12, clamp01((T - t1!) / 0.4), 'ok');
        k.text(output, sx - 16, cy, { size: 8, weight: 600, mono: true, color: k.tone('ok'), align: 'right' });
    } else {
        k.text('waits', sx, cy, { size: 8.2, weight: 600, color: k.pal.muted, align: 'right' });
    }
    if (code) {
        const ly = r.y + r.h - 13;
        if (codeLit > 0) {
            k.push(codeLit);
            k.rr(r.x + 22, ly - 8, r.w - 30, 16, 4);
            k.ctx.fillStyle = k.tint('event');
            k.ctx.fill();
            k.pop();
        }
        k.code(r.x + 26, ly - 6, [code], { size: 7.6, onCard: true, max: r.w - 36 });
    }
    k.pop();
}

function drawLane(k: Kit, f: Frame, L: Layout): void {
    const R = L.lane;
    const s = f.s;
    const T = f.T;
    const a = ramp(T, s[0] + T0.data - 0.2, 0.4);
    if (a <= 0) return;
    const c = L.compact;
    k.push(a);
    k.card(R.x, R.y, R.w, R.h, { title: 'Sandbox', icon: 'cube', tone: 'info', tag: 'listeners' });
    // The data of the event
    let y = R.y + (c ? 44 : 48);
    const x = R.x + 12;
    const w = R.w - 24;
    let cx = x + k.chip(x, y, 'order-placed', { size: 8, tone: 'event', icon: 'bolt', solid: true }) + 8;
    k.text('eventData :', cx, y, { size: 8.2, weight: 700, color: k.pal.muted });
    cx += c ? 52 : 56;
    k.text('{ success: true, statusCode: 200, data }', cx, y, { size: 7.8, weight: 600, mono: true, color: k.pal.text, max: R.x + R.w - 12 - cx });
    y += c ? 16 : 20;
    const l2Done = s[3] + T3.message + 1.4;
    const reorderDone = s[3] + T3.message + 1.0;
    listenerRow(k, f, { x, y, w, h: 30 }, 1, 'send-receipt', s[1] + T1.l1, s[1] + T1.l1done, '{ sent: true }', null, 0, false);
    y += c ? 36 : 40;
    const code2 = 'await g.sys.system.emitEvent(\'stock-low\', { sku, left });';
    const lit2 = span(T, s[2] + T2.line, s[2] + T2.chained + 0.8, 0.2, 0.4);
    listenerRow(k, f, { x, y, w, h: c ? 48 : 52 }, 2, 'update-stock', s[1] + T1.l2, l2Done, '{ updated: 2 }', code2, lit2, false);
    // The event it emits : stock-low, and its listener
    const y2 = y + (c ? 48 : 52);
    y += c ? 56 : 64;
    const ca = ramp(T, s[2] + T2.chained, 0.35);
    if (ca > 0) {
        k.push(ca);
        k.wire([pt(x + 16, y2), pt(x + 16, y + 11), pt(x + 26, y + 11)], { flow: 'event', active: 0.8, ends: false });
        k.chip(x + 28, y + 11, 'stock-low', { size: 8, tone: 'event', icon: 'bolt', solid: true });
        k.text('chained event · its listener :', x + 28 + k.pillWidth('stock-low', { size: 8, icon: 'bolt' }) + 8, y + 11, { size: 8.2, weight: 600, color: k.pal.muted });
        k.pop();
    }
    y += c ? 22 : 26;
    const code3 = 'await g.sys.system.emitEvent(\'order-placed\', order);';
    const lit3 = span(T, s[3] + T3.line, s[3] + T3.message + 1.2, 0.2, 0.4);
    const blocked = T >= s[3] + T3.blocked;
    listenerRow(k, f, { x: x + 16, y, w: w - 16, h: c ? 48 : 52 }, 1, 'reorder', s[2] + T2.reorder, blocked ? null : reorderDone, '{ ordered: true }', code3, lit3, blocked);
    y += c ? 58 : 66;
    drawChain(k, f, L, x, y, w);
    k.pop();
}

// The chain of events of this call, and the loop it refuses
function drawChain(k: Kit, f: Frame, L: Layout, x: number, y: number, w: number): void {
    const s = f.s;
    const T = f.T;
    const a = ramp(T, s[3] + T3.emit, 0.35);
    if (a <= 0) return;
    const c = L.compact;
    k.push(a);
    k.text('Chain of this call :', x, y, { size: 8.2, weight: 700, color: k.pal.muted });
    let cx = x + (c ? 92 : 96);
    const names = ['order-placed', 'stock-low', 'order-placed'];
    names.forEach((name, i) => {
        const last = i === 2;
        const pa = last ? ramp(T, s[3] + T3.emit + 0.3, 0.3) : 1;
        k.push(pa);
        const pw = k.chip(cx, y, name, { size: c ? 7.4 : 8, tone: last ? 'bad' : 'event', solid: last && T >= s[3] + T3.blocked });
        k.pop();
        cx += pw + 4;
        if (i < 2) {
            k.text('➜', cx + 2, y, { size: 9, weight: 700, color: k.pal.muted });
            cx += 14;
        }
    });
    if (T >= s[3] + T3.blocked) k.fail(cx + 6, y, 13, ramp(T, s[3] + T3.blocked, 0.3));
    // The error the caller gets
    const ea = ramp(T, s[3] + T3.message, 0.35);
    if (ea > 0) {
        const by = y + (c ? 14 : 18);
        const bh = c ? 40 : 44;
        k.push(ea);
        k.rr(x, by, w, bh, 8);
        k.ctx.fillStyle = k.tint('bad');
        k.ctx.fill();
        k.icon('circle-xmark', x + 14, by + bh / 2, 10, k.tone('bad'));
        const msg = 'Circular chain found in event emitting. (order-placed) ➜ (stock-low) ➜ (order-placed)';
        const shown = msg.slice(0, typed(T, s[3] + T3.message, 60, msg.length));
        const split = shown.indexOf('(');
        const line1 = split > 0 ? shown.slice(0, split).trim() : shown;
        const line2 = split > 0 ? shown.slice(split) : '';
        k.text(line1, x + 28, by + bh / 2 - 8, { size: 8.4, weight: 700, color: k.tone('bad'), max: w - 36 });
        if (line2) k.text(line2, x + 28, by + bh / 2 + 8, { size: 8, weight: 600, mono: true, color: k.tone('bad'), max: w - 36 });
        k.pop();
    }
    k.pop();
}

// ── From your code : the custom API that emits the event ──────
function drawEmitCode(k: Kit, f: Frame, L: Layout): void {
    const b = L.card;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    const reveal = typed(T, s[4] + T4.code, 120, Kit.chars(EMIT));
    const hl = T >= s[4] + T4.emit && T < s[4] + T4.back ? 2 : T >= s[4] + T4.back ? 5 : undefined;
    k.editor(b.x, b.y, b.w, c ? b.h : 140, EMIT, {
        title: 'resend-receipt.ts', size: 7.2, lh: c ? 16 : 16.5, padY: 8, reveal, cursor: reveal < Kit.chars(EMIT),
        hl, hlTone: hl === 5 ? 'ok' : 'event', tag: T >= s[4] + T4.reply ? 'returned' : undefined, tagTone: 'ok',
    });
    if (c) return;
    // Other systems : the same over REST
    const ra = ramp(T, s[4] + T4.rest, 0.4);
    if (ra <= 0) return;
    const y = b.y + 152;
    k.push(ra);
    k.card(b.x, y, b.w, b.h - 152, { title: 'Or from another system', icon: 'globe', tone: 'req' });
    k.request(b.x + 12, y + 46, 'POST', '…/api/system-api/admin/emit-event', { size: 7.2, max: b.w - 24 });
    k.code(b.x + 12, y + 60, ['{ "name": "order-placed", "eventData": { … } }'], { size: 7, onCard: true, max: b.w - 24 });
    k.pop();
}

function drawEmitLane(k: Kit, f: Frame, L: Layout): void {
    const R = L.lane;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    k.card(R.x, R.y, R.w, R.h, { title: 'Sandbox', icon: 'cube', tone: 'info', tag: 'listeners' });
    let y = R.y + (c ? 44 : 48);
    const x = R.x + 12;
    const w = R.w - 24;
    const cx = x + k.chip(x, y, 'order-placed', { size: 8, tone: 'event', icon: 'bolt', solid: true }) + 8;
    k.text('emitted by your code · listeners : [\'send-receipt\']', cx, y, { size: 8.2, weight: 600, color: k.pal.muted, max: R.x + R.w - 12 - cx });
    y += c ? 16 : 20;
    listenerRow(k, f, { x, y, w, h: 30 }, 1, 'send-receipt', s[4] + T4.run, s[4] + T4.done, '{ sent: true }', null, 0, false);
    y += c ? 36 : 40;
    // The listener that is not named : skipped, the stock is not taken twice
    const sa = ramp(T, s[4] + T4.run - 0.3, 0.3);
    if (sa > 0) {
        k.push(sa);
        k.rr(x, y, w, 30, 8);
        k.ctx.setLineDash([4, 3]);
        k.ctx.strokeStyle = k.pal.nodeEdge;
        k.ctx.lineWidth = 1;
        k.ctx.stroke();
        k.ctx.setLineDash([]);
        k.dot(x + 14, y + 15, 8, k.pal.faint);
        k.text('2', x + 14, y + 15, { size: 8.4, weight: 700, color: '#ffffff', align: 'center' });
        k.text('update-stock', x + 28, y + 15, { size: 9, weight: 700, mono: true, color: k.pal.muted });
        k.text(c ? 'skipped' : 'skipped · not in the list', x + w - 12, y + 15, { size: 8.2, weight: 600, color: k.tone('warn'), align: 'right' });
        k.pop();
    }
    y += c ? 44 : 50;
    // What emitEvent returns to the code
    const oa = ramp(T, s[4] + T4.back, 0.35);
    if (oa > 0) {
        k.push(oa);
        k.text('emitEvent returns :', x, y, { size: 8.2, weight: 700, color: k.pal.muted });
        const reveal = typed(T, s[4] + T4.back, 110, Kit.chars(RETURNED));
        k.rr(x, y + 10, w, c ? 74 : 80, 8);
        k.ctx.fillStyle = k.tint('ok');
        k.ctx.fill();
        k.code(x + 10, y + 16, RETURNED, { size: c ? 7 : 7.6, lh: c ? 16 : 17, onCard: true, reveal, max: w - 20 });
        k.pop();
    }
    y += c ? 98 : 108;
    // Where events come from
    const wa = ramp(T, s[4] + T4.rest, 0.4);
    if (wa > 0) {
        k.push(wa);
        k.text('What runs an event :', x, y, { size: 8.2, weight: 700, color: k.pal.muted });
        const chips: [string, string][] = [['generated & schema APIs', 'table'], ['custom APIs', 'code'], ['system APIs', 'gears'], ['emitEvent in code', 'bolt'], ['the emit-event API', 'globe']];
        let px = x;
        let py = y + 20;
        chips.forEach(([name, icon]) => {
            const pw = k.pillWidth(name, { size: 7.8, icon });
            if (px + pw > R.x + R.w - 12) {
                px = x;
                py += 22;
            }
            k.chip(px, py, name, { size: 7.8, tone: 'event', icon });
            px += pw + 5;
        });
        k.pop();
    }
}
