import { Kit, Pt, pt } from '../feature-kit';
import { FeatureLog, FeatureScene, Frame, Tone, clamp01, pulse, ramp, span, typed } from '../feature-scene';

/*
 * Secure sandbox : your code runs in Docker containers next to API Maker, never inside its process.
 *
 *   app ─▶ API Maker (one process) ══TCP══▶ sandbox container (image of the language, with your packages) : your code
 *                  ▲                              │ g.sys.db.query : a function call in the sandbox, which reads the database
 *                  └──────── the answer ◀─────────┘
 *
 * From the backend, api_maker_be_rust (README « Sandboxes » and « The agent », am-sandbox/src/sandboxes.rs) and the docs (languages,
 * sandbox settings) : an account has sandboxes per language, up to its sandbox count on each server (Auto : one, its runners up to the cores) ; the
 * server connects to the port a container publishes and hands it the request whole ; the sandbox holds API Maker itself as a library
 * of the runner of its language, so a call of g is a function call there, which runs the real API with its checks and reads the
 * database from the container. Timeout : sandboxReqTimeout 13000 ms, x-am-sandbox-timeout, custom API and scheduler / listener
 * settings ; then "API didn't respond in 13000ms.", the sandbox is taken out of use, gets no new request, is removed once the runs
 * inside are over, and the next request starts a new one. The time to get a sandbox is left out of the logged time. An image is
 * built per language from the runtime, its version, the packages and the Dockerfile, and named after what it is made of
 * (am/sandbox-rs:<hash>) ; saving the settings starts the sandboxes anew from the new image.
 *
 * A server has one sandbox by default, for the whole process : the two cards of API Maker are two of its threads, and both hand
 * their custom code to the same sandbox. Another one starts only while it is busy, up to the sandbox count.
 */

interface Box { x: number; y: number; w: number; h: number; }

interface Layout {
    compact: boolean;
    app: Pt;
    resp: Box;
    info: Box;
    server: Box;
    threads: Box[];
    db: Box;
    docker: Box;
    boxes: Box[];     // the sandbox, the one which replaces it
    image: Box;
}

// The sandbox sits level with the first thread, the one which replaces it level with the second
const WIDE: Layout = {
    compact: false,
    app: pt(111, 18),
    resp: { x: 16, y: 70, w: 190, h: 100 },
    info: { x: 16, y: 182, w: 190, h: 234 },
    server: { x: 222, y: 14, w: 214, h: 402 },
    threads: [{ x: 232, y: 118, w: 194, h: 96 }, { x: 232, y: 226, w: 194, h: 96 }],
    db: { x: 232, y: 50, w: 194, h: 52 },
    docker: { x: 452, y: 14, w: 292, h: 402 },
    boxes: [{ x: 464, y: 118, w: 268, h: 96 }, { x: 464, y: 226, w: 268, h: 96 }],
    image: { x: 464, y: 50, w: 268, h: 52 },
};

const COMPACT: Layout = {
    compact: true,
    app: pt(150, 16),
    resp: { x: 12, y: 448, w: 356, h: 76 },
    info: { x: 12, y: 536, w: 356, h: 166 },
    server: { x: 12, y: 40, w: 356, h: 136 },
    threads: [{ x: 20, y: 84, w: 166, h: 80 }, { x: 194, y: 84, w: 166, h: 80 }],
    db: { x: 0, y: 0, w: 0, h: 0 },
    docker: { x: 12, y: 188, w: 356, h: 248 },
    boxes: [{ x: 20, y: 232, w: 166, h: 92 }, { x: 194, y: 232, w: 166, h: 92 }],
    image: { x: 20, y: 334, w: 340, h: 92 },
};

// ── The story, as times from the start of each step ──────────
const T0 = { send: 0.4, tcp: 0.9, run: 1.4, back: 2.6, reply: 3.1 };
const T1 = { send: 0.3, tcp: 0.7, run: 1.1, call: 1.6, query: 2.0, data: 2.6, back: 3.4, reply: 3.8 };
const T2 = { send: 0.3, tcp: 0.7, other: 1.0, run: 1.1, timeout: 4.0, reply: 4.3 };
const T3 = { mark: 0.3, next: 1.0, spin: 1.3, ready: 2.3, run: 2.5, finish: 2.2, reply: 3.6, gone: 4.3, note: 4.6 };
const T4 = { build: 0.6, built: 2.4, restart: 3.0, fresh: 3.6 };

const IMAGE_OLD = '9c2a5e7b61f0…';
const IMAGE_NEW = '4d0eb81366a2…';

export const SECURE_SANDBOX: FeatureScene = {
    id: 'secure-sandbox',
    aria: 'Diagram of the API Maker sandbox: a request reaches API Maker, one process, which hands it over TCP to the sandbox, a Docker '
        + 'container, and returns its answer. A server has one sandbox by default, which every thread of the process uses. The sandbox holds API Maker itself as a library of the runner of your language, so a call '
        + 'of g inside the code, like a database query, is a function call there: it runs the real API with its checks and reads the '
        + 'database from the sandbox. Code that runs longer than the timeout, 13 seconds by default, returns the error API did not '
        + 'respond in 13000ms; that sandbox gets no new requests, lets the requests inside finish and is replaced by a new one. Sandbox '
        + 'images are built for each language the code of an account is written in, with its runtime, its version and your own '
        + 'packages.',
    wide: [760, 430],
    compact: [380, 714],
    steps: [
        {
            label: 'Containers',
            icon: 'fa-cube',
            title: 'Your code runs outside API Maker.',
            text: 'Custom APIs, hooks, event listeners, schedulers, migrations and test cases run in Docker containers, each language in a sandbox of its own, which every thread of API Maker uses. API Maker hands the request to the sandbox over TCP and gets the answer back.',
            duration: 5,
            stillAt: 4.5,
        },
        {
            label: 'g in the sandbox',
            icon: 'fa-right-left',
            title: 'API Maker is inside the sandbox too.',
            text: 'The sandbox holds API Maker itself, as a library of the runner of your language. g.sys.db.query is a function call there: it runs the real API with its checks, and reads the database from the sandbox.',
            duration: 5,
            stillAt: 4.5,
        },
        {
            label: 'Timeout',
            icon: 'fa-hourglass-half',
            title: 'Every run has a time limit.',
            text: '13 seconds by default. Change it per request with the x-am-sandbox-timeout header, or in the settings of a custom API, a scheduler or a listener.',
            duration: 5.5,
            stillAt: 5,
        },
        {
            label: 'Replaced',
            icon: 'fa-arrows-rotate',
            title: 'A stuck sandbox is replaced.',
            text: 'It gets no new requests, the ones inside it finish, then it is removed and a new sandbox takes its place. The time to get a sandbox is not counted in the logs.',
            duration: 5.5,
            stillAt: 5,
        },
        {
            label: 'Your packages',
            icon: 'fa-box-open',
            title: 'Your own image, your own packages.',
            text: 'Each language your code is written in gets an image built from its runtime, your packages and your Dockerfile, on every server. Save the settings and the sandboxes start anew from the new image.',
            duration: 5,
            stillAt: 4.5,
        },
        {
            label: 'Settings',
            icon: 'fa-sliders',
            title: 'Tune it to your load.',
            text: 'A runtime and a version per language, the sandbox count of every server or of each one, a separate sandbox for a heavy API, or the native process for code you trust.',
            duration: 5,
            stillAt: 4.5,
        },
    ],
    legend: [['req', 'Request'], ['event', 'TCP'], ['res', 'g call, in the sandbox'], ['bad', 'Timeout']],
    metrics: [
        { label: 'Timeout', unit: 'ms, default', initial: '13000', value: () => '13000' },
        { label: 'Sandboxes', unit: 'running', initial: '1', value: f => String(sandboxesRunning(f)) },
        { label: 'Replaced', unit: 'after a timeout', initial: '0', value: f => String(Number(f.T >= f.s[3] + T3.ready)) },
        { label: 'User code', unit: 'in API Maker', initial: '0', value: () => '0' },
    ],
    logs: (s: number[]): FeatureLog[] => [
        { at: s[0] + T0.tcp, text: 'API Maker → sandbox · the request, whole, over TCP', tone: 'event' },
        { at: s[0] + T0.reply, text: 'order-total · 200 · output from the sandbox', tone: 'ok' },
        { at: s[1] + T1.call, text: 'sandbox · g.sys.db.query · a function call', tone: 'res' },
        { at: s[1] + T1.data, text: 'the query API ran in the sandbox · 42 rows · access checked', tone: 'res' },
        { at: s[2] + T2.timeout, text: 'API didn\'t respond in 13000ms.', tone: 'bad' },
        { at: s[3] + T3.mark, text: 'sandbox taken out of use · no new requests', tone: 'warn' },
        { at: s[3] + T3.ready, text: 'new sandbox · ready', tone: 'ok' },
        { at: s[4] + T4.built, text: `image am/sandbox-rs:${IMAGE_NEW} built`, tone: 'info' },
        { at: s[4] + T4.fresh, text: 'sandbox started anew · from the new image', tone: 'ok' },
    ],
    draw,
};

function sandboxesRunning(f: Frame): number {
    const s = f.s;
    if (f.T >= s[3] + T3.gone) return 1;
    if (f.T >= s[3] + T3.spin) return 2;
    return 1;
}

// ── State ─────────────────────────────────────────────────────
// The sandbox until it is gone, and the new one which takes its place
function oldAlive(f: Frame): number {
    const t = f.s[3] + T3.gone;
    return 1 - clamp01((f.T - t) / 0.5);
}

function newAlive(f: Frame): number {
    return ramp(f.T, f.s[3] + T3.spin, 0.4);
}

// The wires go over the frames of API Maker and Docker, under the cards inside them
function draw(k: Kit, f: Frame): void {
    const L = f.compact ? COMPACT : WIDE;
    drawApp(k, f, L);
    drawResponse(k, f, L);
    drawInfo(k, f, L);
    drawServerFrame(k, f, L);
    drawDockerFrame(k, f, L);
    drawWires(k, f, L);
    drawServer(k, f, L);
    drawDocker(k, f, L);
    drawTrips(k, f, L);
}

// ── Paths ─────────────────────────────────────────────────────
function appToThread(L: Layout, i: number): Pt[] {
    const w = L.threads[i];
    const y = w.y + 24;
    if (L.compact) {
        if (i === 0) return [pt(L.app.x, L.app.y + 11), pt(L.app.x, w.y)];
        return [pt(L.app.x, L.app.y + 11), pt(L.app.x, 33), pt(w.x + 30, 33), pt(w.x + 30, w.y)];
    }
    const x = L.server.x - 8;
    return [pt(L.resp.x + L.resp.w, L.app.y + 26), pt(x, L.app.y + 26), pt(x, y), pt(w.x, y)];
}

function tcp(L: Layout, i: number, box: number): Pt[] {
    const w = L.threads[i];
    const b = L.boxes[box];
    if (L.compact) {
        const x0 = w.x + w.w / 2;
        if (i === box) return [pt(x0, w.y + w.h), pt(x0, b.y)];
        // The other thread : between the two frames, to the side of the sandbox it comes from
        const x1 = b.x + b.w / 2 + (x0 > b.x ? 24 : -24);
        const y = (L.server.y + L.server.h + L.docker.y) / 2;
        return [pt(x0, w.y + w.h), pt(x0, y), pt(x1, y), pt(x1, b.y)];
    }
    const y0 = w.y + w.h / 2;
    const y1 = b.y + b.h / 2;
    const x = (w.x + w.w + b.x) / 2;
    return [pt(w.x + w.w, y0), pt(x, y0), pt(x, y1), pt(b.x, y1)];
}

// The sandbox reads the database itself : around the frames, in the gap between them
function sandboxToDb(L: Layout): Pt[] {
    const b = L.boxes[0];
    const d = L.db;
    const x = (L.server.x + L.server.w + L.docker.x) / 2;
    const y = d.y + d.h / 2;
    return [pt(b.x, b.y + 22), pt(x, b.y + 22), pt(x, y), pt(d.x + d.w, y)];
}

const back = (pts: Pt[]) => pts.slice().reverse();

function drawWires(k: Kit, f: Frame, L: Layout): void {
    const s = f.s;
    const a = ramp(f.T, s[0] + 0.2, 0.4);
    k.wire(appToThread(L, 0), { flow: 'req', active: 0.2, alpha: a });
    k.wire(appToThread(L, 1), { flow: 'req', active: 0.2, alpha: a * 0.7 });
    // Both threads use the one sandbox, then the one which replaces it
    const marked = f.T >= s[3] + T3.mark;
    for (const i of [0, 1]) {
        k.wire(tcp(L, i, 0), { flow: 'event', active: 0.5, alpha: a * oldAlive(f) * (marked ? 0.4 : 1), dash: marked ? [3, 4] : undefined });
        if (newAlive(f) > 0) k.wire(tcp(L, i, 1), { flow: 'event', active: 0.5, alpha: newAlive(f) });
    }
    // The wire to the database leaves with the sandbox it starts from
    if (!L.compact) k.wire(sandboxToDb(L), { flow: 'res', active: 0.3, alpha: a * oldAlive(f) });
}

function drawTrips(k: Kit, f: Frame, L: Layout): void {
    const s = f.s;
    const T = f.T;
    // Step 1 : a request, handed to the sandbox over TCP, the answer
    k.flight(appToThread(L, 0), T, s[0] + T0.send, 0.45, 'req');
    k.flight(tcp(L, 0, 0), T, s[0] + T0.tcp, 0.4, 'event');
    k.flight(back(tcp(L, 0, 0)), T, s[0] + T0.back, 0.4, 'ok');
    k.flight(back(appToThread(L, 0)), T, s[0] + T0.reply, 0.45, 'ok');
    // Step 2 : the call of g is a function call in the sandbox, which reads the database from there
    k.flight(appToThread(L, 0), T, s[1] + T1.send, 0.4, 'req');
    k.flight(tcp(L, 0, 0), T, s[1] + T1.tcp, 0.4, 'event');
    if (!L.compact) {
        k.flight(sandboxToDb(L), T, s[1] + T1.call, 0.5, 'res');
        k.flight(back(sandboxToDb(L)), T, s[1] + T1.query + 0.25, 0.5, 'res');
    }
    k.flight(back(tcp(L, 0, 0)), T, s[1] + T1.back, 0.4, 'ok');
    k.flight(back(appToThread(L, 0)), T, s[1] + T1.reply, 0.4, 'ok');
    // Step 3 : a run that does not end
    k.flight(appToThread(L, 1), T, s[2] + T2.send, 0.4, 'req');
    k.flight(tcp(L, 1, 0), T, s[2] + T2.tcp, 0.4, 'event');
    k.flight(back(appToThread(L, 1)), T, s[2] + T2.reply, 0.4, 'bad');
    // Step 4 : the next request goes to the new sandbox
    k.flight(appToThread(L, 1), T, s[3] + T3.next, 0.4, 'req');
    k.flight(tcp(L, 1, 1), T, s[3] + T3.run - 0.4, 0.4, 'event');
    k.flight(back(tcp(L, 1, 1)), T, s[3] + T3.reply - 0.5, 0.4, 'ok');
    k.flight(back(appToThread(L, 1)), T, s[3] + T3.reply - 0.1, 0.4, 'ok');
}

// ── App ───────────────────────────────────────────────────────
function drawApp(k: Kit, f: Frame, L: Layout): void {
    const s = f.s;
    k.push(ramp(f.T, s[0] + 0.1, 0.4));
    k.pill(L.app.x, L.app.y, 'Your app', { icon: 'mobile-screen', tone: 'info', size: 9.4, h: 22 });
    const slow = f.step === 2 || f.step === 3;
    const path = slow ? '…/custom-api/admin/big-report' : '…/custom-api/admin/order-total';
    k.request(L.compact ? L.app.x + 52 : L.resp.x, L.compact ? L.app.y : L.app.y + 28, 'POST', path, { size: 7.6, max: L.compact ? 368 - L.app.x - 52 : L.resp.w });
    k.pop();
}

function drawResponse(k: Kit, f: Frame, L: Layout): void {
    const b = L.resp;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    k.push(ramp(T, s[0] + 0.3, 0.4));
    // The last request sent or answered decides what shows
    const events: [number, number | null, Tone, string[]][] = [
        [s[0] + T0.send, null, 'ok', []],
        [s[0] + T0.reply + 0.3, 200, 'ok', ['{ total: 1290 }', 'output of your code']],
        [s[1] + T1.send, null, 'ok', []],
        [s[1] + T1.reply + 0.3, 200, 'ok', ['{ count: 42 }', 'rows through g.sys.db.query']],
        [s[2] + T2.send, null, 'ok', []],
        [s[2] + T2.reply, 500, 'bad', ['API didn\'t respond', 'in 13000ms.']],
        [s[3] + T3.next, null, 'ok', []],
        [s[3] + T3.reply, 200, 'ok', ['{ rows: 18000 }', 'from the new sandbox']],
    ];
    let code: number | null = null;
    let tone: Tone = 'ok';
    let lines: string[] = [];
    let sent = false;
    for (const [t, c2, t2, l2] of events) {
        if (T < t) break;
        code = c2;
        tone = t2;
        lines = l2;
        sent = c2 === null;
    }
    k.card(b.x, b.y, b.w, b.h, { title: 'Response', icon: 'code', tone, glow: pulse(T, s[2] + T2.reply + 0.3, 1.2) });
    if (code === null) k.text(sent ? 'waiting for the output…' : 'no request yet', b.x + 12, b.y + 46, { size: 8.4, weight: 500, color: k.pal.muted });
    else {
        const w = k.status(b.x + 12, b.y + (c ? 44 : 46), code, { size: 8 });
        k.text(lines[0], b.x + 18 + w, b.y + (c ? 44 : 46), { size: 8.4, weight: 700, mono: code === 200, color: k.tone(tone), max: b.w - w - 30 });
        k.text(lines[1], b.x + 12, b.y + (c ? 62 : 68), { size: 8, weight: 600, color: code === 500 ? k.tone('bad') : k.pal.muted, max: b.w - 24 });
    }
    k.pop();
}

// ── API Maker : one process, two of its threads, which use the same sandbox ──
function drawServerFrame(k: Kit, f: Frame, L: Layout): void {
    const b = L.server;
    k.core(b.x, b.y, b.w, b.h, { sub: L.compact ? '' : 'one process' });
    if (L.compact) return;
    // Under the threads : what never runs in them
    const y = L.threads[1].y + L.threads[1].h + 22;
    k.push(ramp(f.T, f.s[0] + 1.2, 0.4));
    k.icon('shield-halved', b.x + 22, y, 10, k.tone('ok'));
    k.text('Your code never runs here,', b.x + 34, y, { size: 8.4, weight: 700, color: k.pal.text, max: b.w - 46 });
    k.text('unless you choose the native', b.x + 34, y + 15, { size: 7.8, weight: 500, color: k.pal.muted, max: b.w - 46 });
    k.text('process for code you trust.', b.x + 34, y + 28, { size: 7.8, weight: 500, color: k.pal.muted, max: b.w - 46 });
    k.pop();
}

function drawServer(k: Kit, f: Frame, L: Layout): void {
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    L.threads.forEach((w, i) => {
        let text = 'idle';
        let tone: Tone | null = null;
        if (i === 0) {
            if ((T >= s[0] + T0.tcp && T < s[0] + T0.reply + 0.3) || (T >= s[1] + T1.tcp && T < s[1] + T1.reply + 0.3)) {
                text = 'waits for the sandbox';
                tone = 'event';
            }
        } else {
            if (T >= s[2] + T2.tcp && T < s[2] + T2.timeout) {
                text = 'waits for the sandbox';
                tone = 'event';
            } else if (T >= s[2] + T2.timeout && T < s[3] + T3.mark + 0.5) {
                text = 'timeout · 500';
                tone = 'bad';
            } else if (T >= s[3] + T3.next && T < s[3] + T3.ready) {
                text = 'gets a new sandbox';
                tone = 'warn';
            } else if (T >= s[3] + T3.ready && T < s[3] + T3.reply + 0.3) {
                text = 'runs on the new one';
                tone = 'ok';
            }
        }
        k.card(w.x, w.y, w.w, w.h, { r: 10, title: `Thread ${i + 1}`, icon: 'microchip', tone: tone ?? 'info', glow: tone ? 0.8 : 0 });
        if (tone) k.dot(w.x + 14, w.y + 46, 3, k.tone(tone));
        k.text(text, w.x + (tone ? 22 : 12), w.y + 46, { size: c ? 8 : 8.6, weight: 600, color: tone ? k.tone(tone) : k.pal.muted, max: w.w - 30 });
        k.text('runs no user code', w.x + 12, w.y + (c ? 64 : 70), { size: 7.8, weight: 500, color: k.pal.muted, max: w.w - 24 });
    });
    if (c) return;
    // The database the sandbox reads
    const d = L.db;
    const lit = span(T, s[1] + T1.query - 0.1, s[1] + T1.data + 0.4, 0.15, 0.4);
    k.card(d.x, d.y, d.w, d.h, { r: 10, tone: 'res', glow: lit });
    k.logoBadge(d.x + 20, d.y + d.h / 2, 22, 'mongodb');
    k.text('orders', d.x + 38, d.y + d.h / 2 - 8, { size: 9, weight: 700 });
    k.text(lit > 0.2 ? '42 rows · access checked' : 'read from the sandbox', d.x + 38, d.y + d.h / 2 + 8, { size: 7.8, weight: 600, color: lit > 0.2 ? k.tone('res') : k.pal.muted, max: d.w - 46 });
}

// ── Docker : the sandbox containers ───────────────────────────
function drawDockerFrame(k: Kit, f: Frame, L: Layout): void {
    const d = L.docker;
    k.card(d.x, d.y, d.w, d.h, { title: 'Docker', icon: 'cubes', tone: 'event', tag: L.compact ? undefined : 'sandbox containers', dashed: true, shadow: false });
    if (L.compact) return;
    // Under the sandboxes : how many there are
    const y = L.boxes[1].y + L.boxes[1].h + 22;
    k.push(ramp(f.T, f.s[0] + 1.2, 0.4));
    k.icon('cube', d.x + 22, y, 10, k.tone('event'));
    k.text('One sandbox by default,', d.x + 34, y, { size: 8.4, weight: 700, color: k.pal.text, max: d.w - 46 });
    k.text('for every thread of the process.', d.x + 34, y + 15, { size: 7.8, weight: 500, color: k.pal.muted, max: d.w - 46 });
    k.text('Another starts only while it is busy.', d.x + 34, y + 28, { size: 7.8, weight: 500, color: k.pal.muted, max: d.w - 46 });
    k.pop();
}

function drawDocker(k: Kit, f: Frame, L: Layout): void {
    const s = f.s;
    const T = f.T;
    const newImage = T >= s[4] + T4.fresh;
    drawBox(k, f, L, 0, 'sandbox', oldAlive(f), false);
    if (newAlive(f) > 0) drawBox(k, f, L, 1, oldAlive(f) > 0 ? 'new sandbox' : 'sandbox', newAlive(f), newImage);
    drawImage(k, f, L);
}

function drawBox(k: Kit, f: Frame, L: Layout, i: number, title: string, alpha: number, newImage: boolean): void {
    if (alpha <= 0) return;
    const b = L.boxes[i];
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    const marked = i === 0 && T >= s[3] + T3.mark;
    k.push(alpha);
    // What runs inside
    let text = 'ready';
    let tone: Tone = 'info';
    let busy = false;
    if (i === 0) {
        if ((T >= s[0] + T0.run && T < s[0] + T0.back) || (T >= s[1] + T1.run && T < s[1] + T1.call) || (T >= s[1] + T1.data + 0.4 && T < s[1] + T1.back)) {
            text = 'runs order-total.ts';
            tone = 'event';
            busy = true;
        } else if (T >= s[1] + T1.call && T < s[1] + T1.data + 0.4) {
            text = 'g.sys.db.query · reads orders';
            tone = 'res';
            busy = true;
        } else if (T >= s[2] + T2.run && T < s[2] + T2.timeout) {
            text = 'runs big-report.ts';
            tone = 'event';
            busy = true;
        } else if (marked) {
            text = T >= s[3] + T3.finish ? 'empty · removed' : 'taken out of use';
            tone = 'bad';
        } else if (T >= s[2] + T2.timeout) {
            text = 'did not answer in time';
            tone = 'bad';
        }
    } else {
        if (T < s[3] + T3.ready) {
            text = 'starting…';
            tone = 'warn';
            busy = true;
        } else if (T < s[3] + T3.reply - 0.5) {
            text = 'runs big-report.ts';
            tone = 'event';
            busy = true;
        }
    }
    k.card(b.x, b.y, b.w, b.h, { r: 10, title, icon: 'cube', tone, glow: busy || tone === 'bad' ? 0.9 : 0, dashed: marked });
    const y1 = b.y + 44;
    if (busy) k.spinner(b.x + 16, y1, 4.4, tone);
    else k.dot(b.x + 16, y1, 3, k.tone(tone));
    k.text(text, b.x + 26, y1, { size: c ? 8 : 8.6, weight: 600, color: k.tone(tone), max: b.w - 36 });
    // Timeout meter while the long run goes on
    if (i === 0 && T >= s[2] + T2.run && T < s[3] + T3.mark + 0.4) {
        const v = clamp01((T - s[2] - T2.run) / (T2.timeout - T2.run));
        k.bar(b.x + 12, y1 + 14, b.w - 70, 5, v, v >= 1 ? 'bad' : 'warn');
        k.text(`${Math.round(v * 13000)} ms`, b.x + b.w - 12, y1 + 16, { size: 7.6, weight: 700, mono: true, align: 'right', color: k.tone(v >= 1 ? 'bad' : 'warn') });
    } else {
        k.text(`am/sandbox-rs:${newImage ? IMAGE_NEW : IMAGE_OLD}`, b.x + 12, y1 + 18, { size: 7.2, weight: 500, mono: true, color: newImage ? k.tone('ok') : k.pal.muted, max: b.w - 24 });
    }
    // The other request inside the marked sandbox finishes
    if (i === 0) {
        const other = T >= s[2] + T2.other && T < s[3] + T3.finish + 0.6;
        if (other) {
            const done = T >= s[3] + T3.finish;
            k.push(done ? 1 - clamp01((T - s[3] - T3.finish) / 0.6) : 1);
            k.chip(b.x + 12, b.y + b.h - 14, done ? 'other request · done' : 'other request inside', { size: 7.4, tone: done ? 'ok' : 'info' });
            k.pop();
        }
    }
    k.pop();
    if (i === 0 && marked) k.ring(b.x, b.y, b.w, b.h, T - s[3] - T3.mark, 'bad', { dur: 0.7, grow: 3, r: 10 });
}

// The image of a language of the account : its runtime, its version, its packages and its Dockerfile
function drawImage(k: Kit, f: Frame, L: Layout): void {
    const b = L.image;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    const building = T >= s[4] + T4.build && T < s[4] + T4.built;
    const built = T >= s[4] + T4.built;
    k.rr(b.x, b.y, b.w, b.h, 8);
    k.ctx.fillStyle = building ? k.tint('warn') : built ? k.tint('ok') : k.pal.row;
    k.ctx.fill();
    k.icon('layer-group', b.x + 14, b.y + 14, 9, k.tone(built ? 'ok' : building ? 'warn' : 'info'));
    k.text(building ? 'building the image…' : built ? 'image built' : 'image of your sandboxes', b.x + 26, b.y + 14, { size: 8.4, weight: 700, color: k.pal.text, max: b.w - 36 });
    if (building) k.bar(b.x + 12, b.y + (c ? 34 : 30), b.w - 24, 5, (T - s[4] - T4.build) / (T4.built - T4.build), 'warn');
    else k.text(`am/sandbox-rs:${built ? IMAGE_NEW : IMAGE_OLD}`, b.x + 12, b.y + (c ? 34 : 31), { size: 7.2, weight: 500, mono: true, color: built ? k.tone('ok') : k.pal.muted, max: b.w - 24 });
    if (c) {
        k.text('runtime · version · packages', b.x + 12, b.y + 52, { size: 7.2, weight: 500, mono: true, color: k.pal.muted, max: b.w - 24 });
        k.text('a hash of them is its name', b.x + 12, b.y + 66, { size: 7.2, weight: 500, color: k.pal.muted, max: b.w - 24 });
    }
    k.ring(b.x, b.y, b.w, b.h, T - s[4] - T4.built, 'ok', { dur: 0.7, grow: 3, r: 8 });
}

// ── What each step is about ───────────────────────────────────
function drawInfo(k: Kit, f: Frame, L: Layout): void {
    const b = L.info;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    const step = f.step;
    const a = ramp(T, s[step], 0.4);
    k.push(a);
    if (step === 0) {
        k.card(b.x, b.y, b.w, b.h, { title: 'Runs in the sandbox', icon: 'cube', tone: 'event' });
        const names = ['custom APIs', 'pre & post hooks', 'event listeners', 'schedulers', 'DB migrations', 'test cases', 'initializers'];
        let x = b.x + 12;
        let y = b.y + 46;
        names.forEach((name, i) => {
            const w = k.pillWidth(name, { size: 8 });
            if (x + w > b.x + b.w - 8) {
                x = b.x + 12;
                y += 23;
            }
            k.push(ramp(T, s[0] + 0.8 + i * 0.15, 0.3));
            k.chip(x, y, name, { size: 8, tone: 'event' });
            k.pop();
            x += w + 5;
        });
    } else if (step === 1) {
        const code = [
            'const orders = await g.sys.db',
            '  .query({ instance: \'shop\',',
            '    database: \'main\',',
            '    collection: \'orders\',',
            '    find: { status: \'paid\' } });',
            'return { count: orders.length };',
        ];
        const hl = T >= s[1] + T1.call && T < s[1] + T1.data + 0.4 ? 1 : T >= s[1] + T1.data + 0.4 ? 5 : undefined;
        k.editor(b.x, b.y, b.w, b.h, code, { title: 'order-total.ts', size: 7.4, lh: c ? 16 : 17, hl, hlTone: hl === 1 ? 'res' : 'ok', padY: 10 });
    } else if (step === 2) {
        k.card(b.x, b.y, b.w, b.h, { title: 'Time limits', icon: 'hourglass-half', tone: 'warn' });
        const rows: [string, string][] = [
            ['default', '13000 ms'],
            ['per request', 'x-am-sandbox-timeout'],
            ['custom API', 'customApiTimeoutInSeconds'],
            ['scheduler', 'timeout in minutes'],
            ['event listener', 'timeout in minutes'],
        ];
        rows.forEach(([k1, v], i) => {
            const y = b.y + 46 + i * (c ? 22 : 34);
            k.push(ramp(T, s[2] + 0.5 + i * 0.25, 0.3));
            k.text(k1, b.x + 12, y, { size: 8.4, weight: 700, color: k.pal.text });
            k.text(v, c ? b.x + 120 : b.x + 12, c ? y : y + 14, { size: 7.8, weight: 600, mono: true, color: k.tone('warn'), max: b.w - (c ? 130 : 24) });
            k.pop();
        });
    } else if (step === 3) {
        k.card(b.x, b.y, b.w, b.h, { title: 'After a timeout', icon: 'arrows-rotate', tone: 'warn' });
        const rows: [string, number, Tone][] = [
            ['taken out of use', s[3] + T3.mark, 'bad'],
            ['no new request goes in', s[3] + T3.next, 'warn'],
            ['a new sandbox starts', s[3] + T3.spin, 'ok'],
            ['requests inside finish', s[3] + T3.finish, 'info'],
            ['then it is removed', s[3] + T3.gone, 'bad'],
        ];
        rows.forEach(([text, t, tone], i) => {
            const y = b.y + 44 + i * (c ? 19 : 26);
            k.push(0.3 + 0.7 * ramp(T, t, 0.3));
            k.dot(b.x + 16, y, 3.2, k.tone(tone));
            k.text(text, b.x + 26, y, { size: 8.4, weight: 600, max: b.w - 36 });
            k.pop();
        });
        const na = ramp(T, s[3] + T3.note, 0.4);
        if (na > 0) {
            k.push(na);
            if (c) k.text('Getting a sandbox is not counted in the logged time.', b.x + 12, b.y + b.h - 14, { size: 8, weight: 600, color: k.pal.muted, max: b.w - 24 });
            else {
                k.text('Getting a sandbox is left', b.x + 12, b.y + b.h - 38, { size: 8, weight: 600, color: k.pal.muted, max: b.w - 24 });
                k.text('out of the logged time.', b.x + 12, b.y + b.h - 22, { size: 8, weight: 600, color: k.pal.muted, max: b.w - 24 });
            }
            k.pop();
        }
    } else if (step === 4) {
        const lines = [
            'FROM {{AM_BASE_IMAGE}}',
            '# system libraries first',
            'RUN apt-get install libpq5',
            '# then the packages you add',
            '{{AM_PACKAGES}}',
            '# and what runs your code',
            '{{AM_RUNNER}}',
        ];
        const reveal = typed(T, s[4] + 0.2, 90, Kit.chars(lines));
        k.editor(b.x, b.y, b.w, b.h, lines, { title: 'Dockerfile', size: 7.2, lh: c ? 16 : 19, reveal, cursor: reveal < Kit.chars(lines), padY: 10, tag: T >= s[4] + T4.built ? 'built' : undefined, tagTone: 'ok' });
    } else {
        k.card(b.x, b.y, b.w, b.h, { title: 'Settings', icon: 'sliders', tone: 'info' });
        const rows: [string, string][] = [
            ['runtime and version', 'per language'],
            ['sandbox count', 'auto, or per server'],
            ['a separate sandbox', 'for one heavy API'],
            ['native process', 'runOnNativeProcess'],
        ];
        rows.forEach(([k1, v], i) => {
            const y = b.y + 46 + i * (c ? 28 : 44);
            k.push(ramp(T, s[5] + 0.4 + i * 0.3, 0.3));
            k.text(k1, b.x + 12, y, { size: 8.4, weight: 700 });
            k.text(v, b.x + 12, y + 14, { size: 7.6, weight: 600, mono: true, color: k.tone('info'), max: b.w - 24 });
            k.pop();
        });
    }
    k.pop();
}
