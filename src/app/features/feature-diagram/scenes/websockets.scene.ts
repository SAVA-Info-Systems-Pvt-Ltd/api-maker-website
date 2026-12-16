import { Kit, Pt, pt } from '../feature-kit';
import { FeatureLog, FeatureScene, Frame, Tone, pulse, ramp, span, typed } from '../feature-scene';

/*
 * WebSockets : web and mobile apps subscribe to APIs and events, API Maker pushes what matches.
 *
 *   kitchen screen, manager app ══wss══▶ Caddy (TLS) ──ws──▶ API Maker :38246 (the port of the APIs)
 *   REGISTER { eventType, apiName, table, condition.criteria, select } ─▶ validOnEvents [eventId] / invalidOnEvents [errors]
 *   a save of the orders table ─▶ response first ─▶ criteria matched ─▶ Redis publish ─▶ the server holding the socket ─▶ NOTIFICATION
 *   g.sys.system.emitEventWS('order-ready', data) ─▶ the sockets registered for that custom event with a matching criteria
 *
 * From the backend (utils/WebSocketUtils : isValidToken, handleMessage REGISTER / UNREGISTER, executeCodeAndGetOutput ;
 * utils/RedisUtils.triggerWSEvent ; controllers/utils/SystemApiCUtils.emitEventWS ; sutils/SysGlobal.emitEventWS ; models
 * IWebSocketEvents) : tokens come in the query string, a bad one gets { type: 'TOKEN_VALIDATION', errors } and the socket is closed,
 * a good one { type: 'CONNECTED', response: { connected: true } }. Each registration is checked : the API exists and has a WebSocket
 * event, a group of the API user allows it, the token of one of the auth providers of the event was given, the criteria is valid,
 * and the "can user connect" code of the event returns { canConnect, errorText }. The answer lists validOnEvents, each with its
 * eventId, and invalidOnEvents with their errors. After a successful call, the registrations whose criteria equal the response
 * get { type: 'NOTIFICATION', response: { eventId, eventData } }, the fields of `select` only, published on Redis to the server that
 * holds the socket. emitEventWS returns the number of sockets it reached. UNREGISTER takes eventIds. API Maker speaks plain WebSocket
 * on the port of its APIs, 38246 (API Maker v4 ; the Node.js edition used 38245) : Caddy, set up by the installer, serves it as wss.
 */

interface Box { x: number; y: number; w: number; h: number; }

interface Layout {
    compact: boolean;
    app: Pt;
    core: Box;
    code: Box;
    clients: Box[];
    caddy: Box;
    bar: Box;
}

const WIDE: Layout = {
    compact: false,
    app: pt(141, 16),
    core: { x: 16, y: 66, w: 250, h: 100 },
    code: { x: 16, y: 178, w: 250, h: 238 },
    clients: [{ x: 282, y: 14, w: 225, h: 232 }, { x: 519, y: 14, w: 225, h: 232 }],
    caddy: { x: 282, y: 258, w: 462, h: 40 },
    bar: { x: 282, y: 310, w: 462, h: 106 },
};

const COMPACT: Layout = {
    compact: true,
    app: pt(190, 14),
    core: { x: 12, y: 60, w: 356, h: 84 },
    code: { x: 12, y: 554, w: 356, h: 250 },
    clients: [{ x: 12, y: 156, w: 172, h: 232 }, { x: 196, y: 156, w: 172, h: 232 }],
    caddy: { x: 12, y: 400, w: 356, h: 34 },
    bar: { x: 12, y: 446, w: 356, h: 96 },
};

// ── Code shown in the editor, one per step ────────────────────
const CONNECT = [
    'const ws = new WebSocket(\'wss://ws.example.com/\'',
    '  + \'?x-am-authorization=\' + apiUserToken',
    '  + \'&x-am-user-authorization=\' + userToken);',
    '',
    'ws.onmessage = e => {',
    '  const msg = JSON.parse(e.data);',
    '  if (msg.type === \'CONNECTED\') register();',
    '  if (msg.type === \'NOTIFICATION\')',
    '    show(msg.response.eventData);',
    '};',
];

const REGISTER = [
    'ws.send(JSON.stringify({',
    '  objType: \'REGISTER\',',
    '  onEvents: [{',
    '    eventType: \'INSTANCES\',',
    '    apiName: \'SCHEMA_POST_BULK_INSERT\',',
    '    instance: \'shop\', database: \'main\',',
    '    collection: \'orders\',',
    '    condition: { conditionType: \'RESPONSE\',',
    '      criteria: { store_id: 7 } },',
    '    select: { _id: 1, items: 1 },',
    '    getEventData: true }] }));',
];

const NOTIFICATION = [
    '{ type: \'NOTIFICATION\',',
    '  response: { eventId: \'e7b2…\',',
    '    eventData: { _id: 1042,',
    '      items: [\'pizza\', \'soda\'] } } }',
];

const EMIT_WS = [
    '// custom API · order-ready',
    'const reached = await g.sys.system',
    '  .emitEventWS(\'order-ready\', {',
    '    store_id: 9, order_id: 1043 });',
    '',
    '// reached : 1 socket',
    '// the manager app registered with',
    '// eventType: \'CUSTOM_WS_EVENTS\',',
    '// apiName: \'order-ready\',',
    '// criteria: { store_id: 9 }',
];

const GUARD = [
    '// WebSocket event · orders · can user connect',
    'async function main(g: T.IAMGlobal) {',
    '  const user = g.req.auth.authAMDB;',
    '  const want = g.req.eventData.condition.criteria;',
    '  if (want.store_id !== user.store_id)',
    '    return { canConnect: false,',
    '      errorText: \'Not your store.\' };',
    '  return { canConnect: true, errorText: \'\' };',
    '}',
];

// ── The story, as times from the start of each step ──────────
const T0 = { code: 0.2, open: [0.8, 1.2], ok: [1.7, 2.1], bad: 3.0 };
const T1 = { code: 0.2, reg: [1.6, 2.0], id: [2.5, 2.9] };
const T2 = { send: 0.5, reply: 1.2, match: 1.7, push: 2.3, inbox: 2.8 };
const T3 = { send: 0.5, reply: 1.1, pub: 1.7, hold: 2.3, push: 2.8, inbox: 3.2 };
const T4 = { code: 0.2, reg: 0.8, id: 1.3, send: 2.4, emit: 2.9, push: 3.4, inbox: 3.8 };
const T5 = { code: 0.2, reg: 1.8, run: 2.3, refuse: 2.9, unreg: 4.0, gone: 4.6 };

export const WEBSOCKETS: FeatureScene = {
    id: 'websockets',
    aria: 'Diagram of API Maker WebSockets: a kitchen screen and a manager app connect over wss through Caddy to API Maker with their '
        + 'tokens and get CONNECTED. The kitchen screen registers for inserts in the orders table with the criteria store 7 and gets an '
        + 'eventId. When an order of store 7 is saved, the app gets its response first, then only the kitchen screen receives the '
        + 'notification with the selected fields, even when another server ran the save, through Redis. The manager app registers for '
        + 'the custom event order-ready, which your code emits with emitEventWS. Last, the can user connect code of the event refuses a '
        + 'registration for another store, and the kitchen screen unregisters with its eventId.',
    wide: [760, 430],
    compact: [380, 816],
    steps: [
        {
            label: 'Connect',
            icon: 'fa-plug',
            title: 'Apps connect with their tokens.',
            text: 'Web and mobile apps open wss:// with the API user token and the user token. Caddy ends TLS, API Maker checks the tokens and answers CONNECTED, or closes the socket.',
            duration: 5.5,
            stillAt: 5,
        },
        {
            label: 'Register',
            icon: 'fa-satellite-dish',
            title: 'Register for an API, a table and a condition.',
            text: 'Each registration is checked: the WebSocket event of that API, the groups of the API user, the auth provider. It gets an eventId.',
            duration: 5.5,
            stillAt: 5,
        },
        {
            label: 'Live push',
            icon: 'fa-tower-broadcast',
            title: 'Only matching sockets get the data.',
            text: 'After a successful call, the response goes to the caller first. Then the registrations whose criteria match it get a NOTIFICATION with the fields they selected.',
            duration: 5.5,
            stillAt: 5,
        },
        {
            label: 'Any server',
            icon: 'fa-server',
            title: 'One socket, a whole cluster.',
            text: 'Registrations live in Redis. The process that ran the API publishes the notification, the one that holds the socket pushes it, on any server.',
            duration: 5,
            stillAt: 4.5,
        },
        {
            label: 'Your events',
            icon: 'fa-bolt',
            title: 'Push your own events from code.',
            text: 'Create a custom WebSocket event, and emit it from a custom API, a hook, a listener or a scheduler with g.sys.system.emitEventWS. It returns how many sockets it reached.',
            duration: 6,
            stillAt: 5.5,
        },
        {
            label: 'Who may listen',
            icon: 'fa-user-lock',
            title: 'Your code decides who may listen.',
            text: 'The can user connect code of a WebSocket event refuses a registration with your own message. Apps stop listening with UNREGISTER and the eventId.',
            duration: 6,
            stillAt: 5.6,
        },
    ],
    legend: [['req', 'Request'], ['event', 'WebSocket'], ['sync', 'Redis pub/sub'], ['bad', 'Refused']],
    metrics: [
        { label: 'Sockets', unit: 'connected', initial: '0', value: f => String([f.s[0] + T0.ok[0], f.s[0] + T0.ok[1]].filter(t => f.T >= t).length) },
        { label: 'Registrations', unit: 'with an eventId', initial: '0', value: f => String(registrations(f)) },
        { label: 'Pushed', unit: 'notifications', initial: '0', value: f => String(pushed(f)) },
        { label: 'Refused', unit: 'token or rule', initial: '0', value: f => String([f.s[0] + T0.bad, f.s[5] + T5.refuse].filter(t => f.T >= t).length) },
    ],
    logs: (s: number[]): FeatureLog[] => [
        { at: s[0] + T0.ok[0], text: 'kitchen screen · CONNECTED', tone: 'ok' },
        { at: s[0] + T0.ok[1], text: 'manager app · CONNECTED', tone: 'ok' },
        { at: s[0] + T0.bad, text: 'old token · TOKEN_VALIDATION · socket closed', tone: 'bad' },
        { at: s[1] + T1.id[0], text: 'REGISTER · INSTANCES · shop.main.orders · store_id 7 · eventId e7b2…', tone: 'req' },
        { at: s[1] + T1.id[1], text: 'REGISTER · INSTANCES · shop.main.orders · store_id 9 · eventId a91c…', tone: 'req' },
        { at: s[2] + T2.reply, text: 'save-single-or-multiple · 201 · response sent', tone: 'ok' },
        { at: s[2] + T2.push, text: 'NOTIFICATION → kitchen screen · store_id 7 matches', tone: 'event' },
        { at: s[3] + T3.pub, text: 'server A · Redis publish · the socket is on server B', tone: 'info' },
        { at: s[3] + T3.push, text: 'server B · NOTIFICATION → kitchen screen', tone: 'event' },
        { at: s[4] + T4.emit, text: 'emitEventWS(\'order-ready\') · 1 socket reached', tone: 'event' },
        { at: s[5] + T5.refuse, text: 'REGISTER refused · invalidOnEvents · Not your store.', tone: 'bad' },
        { at: s[5] + T5.unreg, text: 'UNREGISTER · e7b2… · no more pushes', tone: 'warn' },
    ],
    draw,
};

function registrations(f: Frame): number {
    const s = f.s;
    const on = [s[1] + T1.id[0], s[1] + T1.id[1], s[4] + T4.id].filter(t => f.T >= t).length;
    return on - Number(f.T >= s[5] + T5.gone);
}

function pushed(f: Frame): number {
    const s = f.s;
    return [s[2] + T2.push, s[3] + T3.push, s[4] + T4.push].filter(t => f.T >= t).length;
}

function draw(k: Kit, f: Frame): void {
    const L = f.compact ? COMPACT : WIDE;
    drawApp(k, f, L);
    drawCore(k, f, L);
    drawCode(k, f, L);
    drawClient(k, f, L, 0);
    drawClient(k, f, L, 1);
    drawCaddy(k, f, L);
    drawBar(k, f, L);
    drawWires(k, f, L);
    drawTrips(k, f, L);
}

// ── Paths ─────────────────────────────────────────────────────
function appToCore(L: Layout): Pt[] {
    return [pt(L.app.x, L.app.y + 36), pt(L.app.x, L.core.y)];
}

function coreToCaddy(L: Layout): Pt[] {
    const c = L.core;
    const d = L.caddy;
    const y1 = d.y + d.h / 2;
    if (L.compact) {
        const y0 = c.y + c.h / 2;
        return [pt(c.x, y0), pt(c.x - 6, y0), pt(c.x - 6, y1), pt(d.x, y1)];
    }
    const y0 = c.y + c.h / 2;
    const x = c.x + c.w + 8;
    return [pt(c.x + c.w, y0), pt(x, y0), pt(x, y1), pt(d.x, y1)];
}

function caddyToClient(L: Layout, i: number): Pt[] {
    const b = L.clients[i];
    const x = b.x + b.w / 2;
    return [pt(x, L.caddy.y), pt(x, b.y + b.h)];
}

// From API Maker through Caddy to a client, and back
function coreToClient(L: Layout, i: number): Pt[] {
    return [...coreToCaddy(L), ...caddyToClient(L, i)];
}

const back = (pts: Pt[]) => pts.slice().reverse();

function drawWires(k: Kit, f: Frame, L: Layout): void {
    const a = ramp(f.T, f.s[0] + 0.2, 0.4);
    k.wire(appToCore(L), { flow: 'req', active: 0.25, alpha: a });
    k.wire(coreToCaddy(L), { flow: 'event', active: 0.5, alpha: a });
    for (const i of [0, 1]) k.wire(caddyToClient(L, i), { flow: 'event', active: 0.4, alpha: a * (i === 0 ? 1 - 0.6 * ramp(f.T, f.s[5] + T5.gone, 0.4) : 1) });
}

function drawTrips(k: Kit, f: Frame, L: Layout): void {
    const s = f.s;
    const T = f.T;
    // Step 1 : both apps connect, each gets CONNECTED
    for (const i of [0, 1]) {
        k.flight(back(coreToClient(L, i)), T, s[0] + T0.open[i], 0.5, 'req', { r: 2.8 });
        k.flight(coreToClient(L, i), T, s[0] + T0.ok[i] - 0.4, 0.4, 'ok', { r: 2.6 });
        // Step 2 : REGISTER, then the eventId
        k.flight(back(coreToClient(L, i)), T, s[1] + T1.reg[i], 0.45, 'req', { r: 2.8 });
        k.flight(coreToClient(L, i), T, s[1] + T1.id[i] - 0.4, 0.4, 'event', { r: 2.6 });
    }
    // Step 3 and 4 : a save, its response, the push to the kitchen screen
    k.flight(appToCore(L), T, s[2] + T2.send, 0.4, 'req');
    k.flight(back(appToCore(L)), T, s[2] + T2.reply, 0.4, 'ok');
    k.flight(coreToClient(L, 0), T, s[2] + T2.push - 0.4, 0.5, 'event', { r: 3.4 });
    k.flight(appToCore(L), T, s[3] + T3.send, 0.4, 'req');
    k.flight(back(appToCore(L)), T, s[3] + T3.reply, 0.4, 'ok');
    k.flight(coreToClient(L, 0), T, s[3] + T3.push - 0.4, 0.5, 'event', { r: 3.4 });
    // Step 5 : the manager app registers for the custom event, your code emits it
    k.flight(back(coreToClient(L, 1)), T, s[4] + T4.reg, 0.45, 'req', { r: 2.8 });
    k.flight(coreToClient(L, 1), T, s[4] + T4.id - 0.4, 0.4, 'event', { r: 2.6 });
    k.flight(appToCore(L), T, s[4] + T4.send, 0.4, 'req');
    k.flight(coreToClient(L, 1), T, s[4] + T4.push - 0.4, 0.5, 'event', { r: 3.4 });
    // Step 6 : a refused registration, then UNREGISTER
    k.flight(back(coreToClient(L, 1)), T, s[5] + T5.reg, 0.45, 'req', { r: 2.8 });
    k.flight(coreToClient(L, 1), T, s[5] + T5.refuse - 0.4, 0.4, 'bad', { r: 2.8 });
    k.flight(back(coreToClient(L, 0)), T, s[5] + T5.unreg - 0.45, 0.45, 'warn', { r: 2.8 });
}

// ── The app that saves orders ─────────────────────────────────
function drawApp(k: Kit, f: Frame, L: Layout): void {
    const s = f.s;
    const T = f.T;
    k.push(ramp(T, s[0] + 0.1, 0.4));
    k.pill(L.app.x, L.app.y, 'Your app', { icon: 'mobile-screen', tone: 'info', size: L.compact ? 9.2 : 9.6, h: 22 });
    let path = '';
    let t0 = 0;
    if (f.step === 2 || f.step === 3) {
        path = '…/shop/main/orders/save-single-or-multiple';
        t0 = s[f.step] + 0.2;
    } else if (f.step === 4) {
        path = '/api/custom-api/admin/order-ready';
        t0 = s[4] + T4.send - 0.4;
    }
    const a = path ? ramp(T, t0, 0.3) : 0;
    if (a > 0) {
        k.push(a);
        k.request(L.core.x, L.app.y + 25, 'POST', path, { size: 7.8, max: L.core.w });
        k.pop();
    }
    // Status of the save, at the right of the app
    const x = L.app.x + k.pillWidth('Your app', { icon: 'mobile-screen', size: L.compact ? 9.2 : 9.6 }) / 2 + 8;
    const r = f.step === 2 ? ramp(T, s[2] + T2.reply + 0.4, 0.3) : f.step === 3 ? ramp(T, s[3] + T3.reply + 0.4, 0.3) : 0;
    if (r > 0) {
        k.push(r);
        k.status(x, L.app.y, 201, { size: 7.6 });
        k.pop();
    }
    k.pop();
}

// ── API Maker ─────────────────────────────────────────────────
function drawCore(k: Kit, f: Frame, L: Layout): void {
    const b = L.core;
    const s = f.s;
    const T = f.T;
    const step = f.step;
    k.core(b.x, b.y, b.w, b.h, { sub: L.compact ? 'ws :38246' : 'WebSocket :38246', glow: pulse(T, s[2] + T2.reply, 1) + pulse(T, s[3] + T3.reply, 1) });
    const rows: [string, string, Tone, number][][] = [
        [['tokens checked on connect', 'key', 'req', s[0] + T0.open[0] + 0.4], ['CONNECTED, or the socket is closed', 'plug', 'ok', s[0] + T0.ok[0]]],
        [['event, groups, auth provider checked', 'list-check', 'req', s[1] + T1.reg[0] + 0.4], ['an eventId for each registration', 'tag', 'event', s[1] + T1.id[0]]],
        [['response 201 sent to the app first', 'circle-check', 'ok', s[2] + T2.reply], ['then the sockets whose criteria match', 'tower-broadcast', 'event', s[2] + T2.match]],
        [['server A ran the save, published it', 'server', 'sync', s[3] + T3.pub], ['server B holds the socket, pushes it', 'tower-broadcast', 'event', s[3] + T3.push]],
        [['your code emits order-ready', 'code', 'req', s[4] + T4.emit], ['sockets of that event, criteria matched', 'tower-broadcast', 'event', s[4] + T4.push]],
        [['can user connect code runs', 'user-lock', 'req', s[5] + T5.run], ['refused : invalidOnEvents + your text', 'ban', 'bad', s[5] + T5.refuse]],
    ];
    rows[step].forEach(([text, icon, tone, t], i) => {
        const y = b.y + (L.compact ? 40 : 46) + i * (L.compact ? 20 : 24);
        const a = ramp(T, t, 0.3);
        k.push(0.25 + 0.75 * a);
        k.text(`${i + 1}`, b.x + 16, y, { size: 8.4, weight: 700, color: k.pal.muted, align: 'center' });
        k.icon(icon, b.x + 32, y, 9, a > 0.5 ? k.tone(tone) : k.pal.muted);
        k.text(text, b.x + 44, y, { size: 8.6, weight: 600, color: a > 0.5 ? k.pal.text : k.pal.muted, max: b.w - 56 });
        k.pop();
        k.ring(b.x + 6, y - 9, b.w - 12, 18, T - t, tone, { dur: 0.6, grow: 2, r: 5 });
    });
}

// ── The code of the step ──────────────────────────────────────
function drawCode(k: Kit, f: Frame, L: Layout): void {
    const b = L.code;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    const step = f.step;
    // Steps 3 and 4 keep the REGISTER message, with the criteria that matched lit
    const which = step === 0 ? CONNECT : step <= 3 ? REGISTER : step === 4 ? EMIT_WS : GUARD;
    const t0 = step === 0 ? s[0] + T0.code : step === 1 ? s[1] + T1.code : step === 4 ? s[4] + T4.code : step === 5 ? s[5] + T5.code : -1;
    const reveal = t0 >= 0 ? typed(T, t0, 150, Kit.chars(which)) : undefined;
    let hl: number | undefined;
    let hlTone: Tone = 'event';
    let tag: string | undefined;
    let tagTone: Tone = 'ok';
    if (step === 0 && T >= s[0] + T0.ok[0]) {
        hl = 6;
        tag = 'CONNECTED';
    } else if (step === 1 && T >= s[1] + T1.id[0]) tag = 'eventId e7b2…';
    else if ((step === 2 && T >= s[2] + T2.match) || (step === 3 && T >= s[3] + T3.pub)) {
        hl = 8;
        hlTone = 'ok';
        tag = 'matched';
    } else if (step === 4 && T >= s[4] + T4.emit) {
        hl = 2;
        tag = '1 socket reached';
    } else if (step === 5 && T >= s[5] + T5.run) {
        hl = T >= s[5] + T5.refuse ? 5 : 4;
        hlTone = T >= s[5] + T5.refuse ? 'bad' : 'event';
        if (T >= s[5] + T5.refuse) {
            tag = 'canConnect: false';
            tagTone = 'bad';
        }
    }
    const title = step <= 3 ? 'kitchen-screen.js' : step === 4 ? 'order-ready.ts' : 'connect-guard.ts';
    k.editor(b.x, b.y, b.w, b.h, which, {
        title, size: c ? 7.4 : 6.9, lh: c ? 16 : which.length > 10 ? 17.8 : 19, padY: c ? 10 : 9, reveal,
        cursor: reveal !== undefined && reveal < Kit.chars(which), hl, hlTone, tag, tagTone,
    });
}

// ── The two apps with their sockets ───────────────────────────
interface Reg { text: string; id: string; tone: Tone; on: number; off?: number; }

function drawClient(k: Kit, f: Frame, L: Layout, i: number): void {
    const b = L.clients[i];
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    const kitchen = i === 0;
    const got = kitchen ? pulse(T, s[2] + T2.inbox, 1.4) + pulse(T, s[3] + T3.inbox, 1.4) : pulse(T, s[4] + T4.inbox, 1.4);
    const refused = !kitchen ? pulse(T, s[5] + T5.refuse, 1.4) : 0;
    k.card(b.x, b.y, b.w, b.h, {
        title: kitchen ? 'Kitchen screen' : 'Manager app', icon: kitchen ? 'desktop' : 'mobile-screen', tone: refused > 0 ? 'bad' : kitchen ? 'info' : 'b',
        tag: kitchen ? 'store 7' : 'store 9', glow: Math.max(got, refused),
    });
    const x = b.x + 12;
    const w = b.w - 24;
    let y = b.y + (c ? 42 : 46);
    // Connection
    const connected = T >= s[0] + T0.ok[i];
    const opening = !connected && T >= s[0] + T0.open[i];
    k.dot(x + 2, y, 3.2, connected ? k.tone('ok') : opening ? k.tone('warn') : k.pal.faint);
    k.text(connected ? 'CONNECTED' : opening ? 'connecting…' : 'not connected', x + 10, y, { size: 8, weight: 700, mono: true, color: connected ? k.tone('ok') : k.pal.muted });
    if (!c) k.text('wss', b.x + b.w - 12, y, { size: 7.6, weight: 700, mono: true, color: k.pal.muted, align: 'right' });
    y += c ? 18 : 22;
    // Registrations and their eventIds
    const regs: Reg[] = kitchen
        ? [{ text: c ? 'orders · store_id 7' : 'orders inserts · store_id: 7', id: 'e7b2…', tone: 'info', on: s[1] + T1.id[0], off: s[5] + T5.gone }]
        : [
            { text: c ? 'orders · store_id 9' : 'orders inserts · store_id: 9', id: 'a91c…', tone: 'b', on: s[1] + T1.id[1] },
            { text: c ? 'order-ready · 9' : 'order-ready · store_id: 9', id: '5d0f…', tone: 'b', on: s[4] + T4.id },
        ];
    k.text('Registered', x, y, { size: 7.8, weight: 700, color: k.pal.muted });
    y += c ? 14 : 16;
    let shown = 0;
    for (const r of regs) {
        const a = ramp(T, r.on, 0.3) * (r.off !== undefined ? 1 - ramp(T, r.off, 0.4) : 1);
        if (a <= 0) continue;
        k.push(a);
        const iw = k.chip(x, y, r.id, { size: c ? 6.8 : 7.2, tone: 'event', mono: true });
        k.text(r.text, x + iw + 6, y, { size: c ? 7 : 7.8, weight: 600, mono: true, color: k.tone(r.tone), max: w - iw - 6 });
        k.pop();
        y += c ? 17 : 19;
        shown++;
    }
    if (!shown) {
        k.text(T >= s[5] + T5.gone && kitchen ? 'unregistered : e7b2…' : 'nothing yet', x, y, { size: 7.8, weight: 500, color: kitchen && T >= s[5] + T5.gone ? k.tone('warn') : k.pal.muted });
        y += c ? 17 : 19;
    }
    // A refused registration
    if (!kitchen && T >= s[5] + T5.refuse) {
        k.push(ramp(T, s[5] + T5.refuse, 0.3));
        k.fail(x + 5, y, 10, 1);
        k.text(c ? 'store 7 : refused' : 'store_id 7 : Not your store.', x + 14, y, { size: 7.6, weight: 700, color: k.tone('bad'), max: w - 14 });
        k.pop();
        y += c ? 17 : 19;
    }
    // What arrives
    y = Math.max(y + 4, b.y + (c ? 118 : 132));
    k.text('Last message', x, y, { size: 7.8, weight: 700, color: k.pal.muted });
    const ny = y + 10;
    const inbox = kitchen
        ? Math.max(ramp(T, s[2] + T2.inbox, 0.3) * (f.step === 2 ? 1 : 0), ramp(T, s[3] + T3.inbox, 0.3) * (f.step >= 3 ? 1 : 0))
        : ramp(T, s[4] + T4.inbox, 0.3) * (f.step >= 4 ? 1 : 0);
    if (inbox > 0) {
        k.push(inbox);
        const lines = kitchen ? NOTIFICATION : ['{ type: \'NOTIFICATION\',', '  response: { eventId: \'5d0f…\',', '    eventData: { store_id: 9,', '      order_id: 1043 } } }'];
        k.rr(x - 4, ny - 2, w + 8, (c ? 12 : 14) * lines.length + 8, 6);
        k.ctx.fillStyle = k.tint('event');
        k.ctx.fill();
        k.code(x + 2, ny + 2, lines, { size: c ? 6.4 : 7.2, lh: c ? 12 : 14, onCard: true, max: w - 6 });
        k.pop();
    } else if (!kitchen && f.step >= 2 && f.step <= 3 && T >= s[f.step] + (f.step === 2 ? T2.match : T3.push) + 0.2) {
        k.fail(x + 5, ny + 10, 10, 1);
        k.text('no match · nothing sent', x + 14, ny + 10, { size: 7.8, weight: 700, color: k.tone('bad'), max: w - 14 });
        k.text('store_id 7 ≠ 9', x + 14, ny + 25, { size: 7.4, weight: 500, mono: true, color: k.pal.muted, max: w - 14 });
    } else if (connected && f.step === 0) {
        k.code(x, ny + 2, ['{ type: \'CONNECTED\',', '  response: { connected: true } }'], { size: c ? 6.4 : 7.2, lh: c ? 12 : 14, onCard: true, max: w });
    } else {
        k.text('none yet', x, ny + 8, { size: 7.8, weight: 500, color: k.pal.muted });
    }
}

// ── Caddy : wss for the apps, plain WebSocket to API Maker ────
function drawCaddy(k: Kit, f: Frame, L: Layout): void {
    const b = L.caddy;
    const T = f.T;
    const lit = span(T, f.s[0] + T0.open[0], f.s[0] + T0.ok[1] + 0.6, 0.2, 0.5);
    k.card(b.x, b.y, b.w, b.h, { r: 10, tone: 'ok', glow: lit });
    const cy = b.y + b.h / 2;
    k.badge(b.x + 20, cy, c(L) ? 20 : 24, 'lock', 'ok', lit > 0.3);
    k.text('Caddy', b.x + 38, cy - (c(L) ? 0 : 7), { size: 9.6, weight: 700, color: k.pal.text });
    if (!c(L)) k.text('TLS ends here · certificates renewed by itself', b.x + 38, cy + 8, { size: 7.6, weight: 500, color: k.pal.muted, max: 210 });
    const right = c(L) ? 'wss → ws 127.0.0.1:38246' : 'wss://ws.example.com → ws://127.0.0.1:38246';
    k.text(right, b.x + b.w - 12, cy, { size: c(L) ? 7.2 : 7.8, weight: 700, mono: true, color: k.tone('ok'), align: 'right', max: c(L) ? 200 : 230 });
}

function c(L: Layout): boolean {
    return L.compact;
}

// How a notification travels : matched on the response, published on Redis, pushed by the server holding the socket
function drawBar(k: Kit, f: Frame, L: Layout): void {
    const b = L.bar;
    const s = f.s;
    const T = f.T;
    const step = f.step;
    const cluster = step === 3;
    const t0 = step === 2 ? s[2] + T2.match : step === 3 ? s[3] + T3.pub - 0.4 : step === 4 ? s[4] + T4.emit : -1;
    k.card(b.x, b.y, b.w, b.h, { title: cluster ? 'Across the cluster' : 'After each successful call', icon: cluster ? 'server' : 'tower-broadcast', tone: cluster ? 'sync' : 'event', tag: 'Redis' });
    const chips = cluster
        ? ['server A runs the save', 'Redis publish', 'server B has the socket', 'push']
        : step === 4
            ? ['emitEventWS', 'criteria matched', 'Redis publish', 'process with the socket', 'push']
            : ['response', 'criteria matched', 'Redis publish', 'process with the socket', 'push'];
    let x = b.x + 12;
    let y = b.y + (L.compact ? 44 : 48);
    const size = L.compact ? 7.4 : 7.8;
    chips.forEach((name, i) => {
        const w = k.pillWidth(name, { size });
        if (x + w > b.x + b.w - 10) {
            x = b.x + 12;
            y += 22;
        }
        const lit = t0 >= 0 && T >= t0 + i * 0.3;
        k.chip(x, y, name, { size, tone: lit ? (cluster && i < 3 ? 'sync' : 'event') : 'info', solid: lit });
        x += w + 4;
        const next = chips[i + 1];
        if (next && x + 12 + k.pillWidth(next, { size }) <= b.x + b.w - 10) {
            k.text('›', x + 2, y, { size: 10, weight: 700, color: k.pal.muted });
            x += 12;
        } else if (next) x = b.x + b.w;
    });
    // One line under the chips
    const note = step === 0 ? 'A bad or old token : TOKEN_VALIDATION, and the socket is closed.'
        : step === 1 ? 'Stream APIs can not be registered. Criteria compare flat fields of the response.'
            : step === 5 ? 'UNREGISTER with the eventId : that registration gets nothing more.'
                : step === 4 ? 'emitEventWS returns how many sockets it reached.'
                : cluster ? 'Registrations are kept in Redis : any server finds the sockets to notify.'
                    : 'The fields in select only. A call that fails sends nothing.';
    const na = step === 0 ? ramp(T, s[0] + T0.bad, 0.3) : step === 5 ? ramp(T, s[5] + T5.unreg, 0.3) : ramp(T, s[step] + 0.6, 0.3);
    k.push(na);
    k.text(note, b.x + 12, b.y + b.h - 14, { size: 7.8, weight: 600, color: step === 0 ? k.tone('bad') : step === 5 ? k.tone('warn') : k.pal.muted, max: b.w - 24 });
    k.pop();
}
