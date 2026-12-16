import { Kit, MorphLine, Pt, pt } from '../feature-kit';
import { FeatureLog, FeatureScene, Frame, Tone, pulse, ramp, typed } from '../feature-scene';

/*
 * Pre & post hooks : your code around any API, set once on an instance, a database, a table or one API.
 *
 *   instance shop ⊃ database main ⊃ table orders ⊃ API save-single-or-multiple
 *   pre hooks from the outside in : 1 instance, 2 database, 3 table, 4 API ─▶ the API runs ─▶ post hooks from the inside out : 5 API … 8 instance
 *
 * From the backend (utils/ApiHookUtils.executePreHooksInstanceApis / executePreHooks / executePostHooks, sutils/EvalUtils,
 * controllers/CrudGenApi) : pre hooks are gathered instance, database, collection, API, in the order of each level ; post hooks are
 * gathered the other way round. A hook runs when it is active and, with group names, only for API users in one of those groups. A
 * hook that returns a value ends the call with it : the API and the post hooks do not run. A hook that throws stops the call with its
 * message. Post hooks read and replace g.res.output.
 */

interface Box { x: number; y: number; w: number; h: number; }

interface Layout {
    compact: boolean;
    req: Box;
    res: Box;
    frames: Box[];    // instance, database, table, API
    core: Box;        // the API itself
    track: number;    // x of the path of the request through the levels
    band: number;     // height of the band of a level, at its top (pre) and bottom (post)
}

const BAND = 26;

const WIDE: Layout = {
    compact: false,
    req: { x: 16, y: 36, w: 220, h: 176 },
    res: { x: 16, y: 224, w: 220, h: 192 },
    frames: [
        { x: 252, y: 14, w: 492, h: 402 },
        { x: 264, y: 42, w: 468, h: 346 },
        { x: 276, y: 70, w: 444, h: 290 },
        { x: 288, y: 98, w: 420, h: 234 },
    ],
    core: { x: 322, y: 130, w: 374, h: 170 },
    track: 304,
    band: BAND,
};

const COMPACT: Layout = {
    compact: true,
    req: { x: 12, y: 36, w: 356, h: 132 },
    res: { x: 12, y: 596, w: 356, h: 176 },
    frames: [
        { x: 12, y: 180, w: 356, h: 402 },
        { x: 20, y: 208, w: 340, h: 346 },
        { x: 28, y: 236, w: 324, h: 290 },
        { x: 36, y: 264, w: 308, h: 234 },
    ],
    core: { x: 62, y: 296, w: 274, h: 170 },
    track: 49,
    band: BAND,
};

const LEVELS: [string, string, string][] = [
    ['Instance', 'shop', 'server'],
    ['Database', 'main', 'database'],
    ['Table', 'orders', 'table'],
    ['API', 'save-single-or-multiple', 'bolt'],
];

// The hooks of each level : name, pre or post, groups
interface Hook { level: number; post: boolean; name: string; groups?: string; }

const HOOKS: Hook[] = [
    { level: 0, post: false, name: 'block-banned-users' },
    { level: 2, post: false, name: 'stamp-user' },
    { level: 2, post: false, name: 'partner-audit', groups: 'Partners' },
    { level: 3, post: false, name: 'require-lines' },
    { level: 3, post: false, name: 'store-closed' },
    { level: 3, post: true, name: 'hide-cost' },
];

// ── Bodies and outputs ────────────────────────────────────────
const BODY: MorphLine[] = [
    { key: 'o', text: '{' },
    { key: 'cust', text: '  "customer_id": 12,' },
    { key: 'lines', text: '  "lines": [{ "sku": "MX-7", "qty": 2 }]' },
    { key: 'c', text: '}' },
];

const STAMPED: MorphLine[] = [
    { key: 'o', text: '{' },
    { key: 'cust', text: '  "customer_id": 12,' },
    { key: 'lines', text: '  "lines": [{ "sku": "MX-7", "qty": 2 }],' },
    { key: 'by', text: '  "created_by": "priya"' },
    { key: 'c', text: '}' },
];

const EMPTY = ['{', '  "customer_id": 12,', '  "lines": []', '}'];

const OUTPUT = ['{ "_id": 1042, "total": 50,', '  "internal_cost": 31.4,', '  "created_by": "priya" }'];
const SHOWN = ['{ "_id": 1042, "total": 50,', '  "created_by": "priya" }'];

// ── The story, as times from the start of each step ──────────
const T0 = { level: 0.4, every: 0.45, hooks: 2.4 };
const T1 = { send: 0.3, at: [0.9, 1.5, 2.1, 2.9], api: 3.6 };
const T2 = { run: 0.4, out: 2.0 };
const T3 = { at: [0.6, 1.3, 1.8, 2.3], reply: 2.9 };
const T4 = { send: 0.3, at: [0.9, 1.4, 1.9], thrown: 2.6, reply: 3.1 };
const T5 = { send: 0.3, at: [0.9, 1.4, 1.9, 2.5], reply: 3.1 };

export const HOOKS_SCENE: FeatureScene = {
    id: 'hooks',
    aria: 'Diagram of API Maker hooks on four nested levels: the instance shop, its database main, its table orders and the API '
        + 'save-single-or-multiple. An order is saved: the pre hooks run from the outside in, the instance checks the user, the table '
        + 'stamps created_by, a hook for the Partners group is skipped, the API checks the lines. The API runs, then the post hooks run '
        + 'from the inside out and hide the internal cost. An order without lines is stopped by a pre hook that throws, and at night a '
        + 'pre hook returns its own answer, so the API and the post hooks do not run.',
    wide: [760, 430],
    compact: [380, 786],
    steps: [
        {
            label: 'Levels',
            icon: 'fa-layer-group',
            title: 'Hooks on four levels.',
            text: 'Put a hook on an instance and it runs for every table in it. On a table, for all its APIs. Or on one API. Generated, schema, custom and system APIs all have hooks.',
            duration: 4.5,
            stillAt: 4,
        },
        {
            label: 'Pre hooks',
            icon: 'fa-arrow-down-wide-short',
            title: 'Pre hooks run from the outside in.',
            text: 'Instance, database, table, then the API. They read and change g.req.body. A hook with group names runs only for API users in those groups.',
            duration: 5,
            stillAt: 4.5,
        },
        {
            label: 'The API',
            icon: 'fa-bolt',
            title: 'The API runs with the request as the hooks left it.',
            text: 'The order is saved with created_by, stamped by the table hook: no client can forget it or fake it.',
            duration: 4.5,
            stillAt: 4,
        },
        {
            label: 'Post hooks',
            icon: 'fa-arrow-up-wide-short',
            title: 'Post hooks run from the inside out.',
            text: 'API level first, instance last. They read the result and can replace it with g.res.output: the internal cost never leaves the server.',
            duration: 4.5,
            stillAt: 4,
        },
        {
            label: 'Stop',
            icon: 'fa-ban',
            title: 'Throw to stop a call.',
            text: 'A pre hook that throws ends the call with your message. The API does not run, nothing is saved.',
            duration: 4.5,
            stillAt: 4,
        },
        {
            label: 'Answer early',
            icon: 'fa-reply',
            title: 'Return a value to answer the call.',
            text: 'When a hook returns something, that is the response: the API and the post hooks do not run. A plain return only leaves the hook.',
            duration: 4.5,
            stillAt: 4,
        },
    ],
    legend: [['req', 'Request'], ['write', 'Pre hook'], ['event', 'Post hook'], ['bad', 'Stopped']],
    metrics: [
        { label: 'Levels', unit: 'instance to API', initial: '4', value: () => '4' },
        { label: 'Hooks run', unit: 'in this tour', initial: '0', value: f => String(hooksRun(f)) },
        { label: 'Skipped', unit: 'not in the group', initial: '0', value: f => String([f.s[1] + T1.at[2], f.s[4] + T4.at[2], f.s[5] + T5.at[2]].filter(t => f.T >= t).length) },
        { label: 'Saved', unit: 'orders', initial: '0', value: f => String(Number(f.T >= f.s[2] + T2.out)) },
    ],
    logs: (s: number[]): FeatureLog[] => [
        { at: s[0] + T0.hooks, text: '6 hooks · instance shop, table orders, API save', tone: 'info' },
        { at: s[1] + T1.at[0], text: 'pre · instance · block-banned-users · passed', tone: 'write' },
        { at: s[1] + T1.at[2], text: 'pre · table · stamp-user · created_by = priya · partner-audit skipped', tone: 'write' },
        { at: s[1] + T1.at[3], text: 'pre · API · require-lines · passed', tone: 'write' },
        { at: s[2] + T2.out, text: 'insert orders · _id 1042', tone: 'ok' },
        { at: s[3] + T3.at[0], text: 'post · API · hide-cost · internal_cost removed', tone: 'event' },
        { at: s[3] + T3.reply, text: '201 · sent without internal_cost', tone: 'ok' },
        { at: s[4] + T4.thrown, text: 'pre · API · require-lines threw · An order needs at least one line.', tone: 'bad' },
        { at: s[5] + T5.reply, text: 'pre · API · store-closed returned · API and post hooks skipped', tone: 'warn' },
    ],
    draw,
};

function hooksRun(f: Frame): number {
    const s = f.s;
    const times = [
        s[1] + T1.at[0], s[1] + T1.at[2], s[1] + T1.at[3], s[3] + T3.at[0],
        s[4] + T4.at[0], s[4] + T4.at[2], s[4] + T4.thrown,
        s[5] + T5.at[0], s[5] + T5.at[2], s[5] + T5.at[3],
    ];
    return times.filter(t => f.T >= t).length;
}

// ── Geometry ──────────────────────────────────────────────────
function preY(L: Layout, level: number): number {
    return L.frames[level].y + L.band / 2;
}

function postY(L: Layout, level: number): number {
    const b = L.frames[level];
    return b.y + b.h - L.band / 2;
}

function apiY(L: Layout): number {
    return L.core.y + L.core.h / 2;
}

// Into the instance, down through the pre hooks to the API
function inPath(L: Layout): Pt[] {
    const r = L.req;
    if (L.compact) return [pt(L.track, r.y + r.h), pt(L.track, apiY(L))];
    const y = r.y + 24;
    return [pt(r.x + r.w, y), pt(L.frames[0].x - 6, y), pt(L.frames[0].x - 6, preY(L, 0)), pt(L.track, preY(L, 0)), pt(L.track, apiY(L))];
}

// From the API down through the post hooks, out to the response
function outPath(L: Layout): Pt[] {
    const r = L.res;
    if (L.compact) return [pt(L.track, apiY(L)), pt(L.track, r.y)];
    return [pt(L.track, apiY(L)), pt(L.track, postY(L, 0)), pt(r.x + r.w, postY(L, 0))];
}

// A stretch of a path between two heights on the track
function down(L: Layout, y0: number, y1: number): Pt[] {
    return [pt(L.track, y0), pt(L.track, y1)];
}

function draw(k: Kit, f: Frame): void {
    const L = f.compact ? COMPACT : WIDE;
    drawApp(k, f, L);
    drawRequest(k, f, L);
    drawResponse(k, f, L);
    drawFrames(k, f, L);
    drawWires(k, f, L);
    drawBands(k, f, L);
    drawCore(k, f, L);
    drawTrips(k, f, L);
}

function drawWires(k: Kit, f: Frame, L: Layout): void {
    const a = ramp(f.T, f.s[0] + 0.3, 0.4);
    k.wire(inPath(L), { flow: 'write', active: 0.3, alpha: a });
    k.wire(outPath(L), { flow: 'event', active: 0.3, alpha: a });
    k.wire([pt(L.track, apiY(L)), pt(L.core.x, apiY(L))], { flow: 'req', active: 0.3, alpha: a, ends: false });
}

// The request moves station by station : the times it reaches each one
function drawTrips(k: Kit, f: Frame, L: Layout): void {
    const s = f.s;
    const T = f.T;
    const run = (t0: number, stops: number[], times: number[], tone: Tone) => {
        // From the app to the first station, then from station to station
        const first = inPath(L);
        const cut = first.slice(0, L.compact ? 1 : 4);
        k.flight([...cut, pt(L.track, stops[0])], T, t0, times[0] - t0, tone);
        for (let i = 1; i < stops.length; i++) k.flight(down(L, stops[i - 1], stops[i]), T, times[i - 1] + 0.1, times[i] - times[i - 1] - 0.1, tone);
    };
    const pre = [0, 1, 2, 3].map(i => preY(L, i));
    run(s[1] + T1.send, [...pre, apiY(L)], [...T1.at.map(t => s[1] + t), s[1] + T1.api], 'write');
    const post = [3, 2, 1, 0].map(i => postY(L, i));
    const stops = [apiY(L), ...post];
    for (let i = 1; i < stops.length; i++) k.flight(down(L, stops[i - 1], stops[i]), T, s[3] + T3.at[i - 1] - 0.4, 0.4, 'event');
    k.flight(L.compact ? [pt(L.track, postY(L, 0)), pt(L.track, L.res.y)] : [pt(L.track, postY(L, 0)), pt(L.res.x + L.res.w, postY(L, 0))], T, s[3] + T3.reply - 0.4, 0.4, 'ok');
    run(s[4] + T4.send, pre.slice(0, 3).concat(pre[3]), [...T4.at.map(t => s[4] + t), s[4] + T4.thrown], 'write');
    run(s[5] + T5.send, pre, T5.at.map(t => s[5] + t), 'write');
}

// ── The app, its request and the answer ───────────────────────
function drawApp(k: Kit, f: Frame, L: Layout): void {
    const x = L.req.x + L.req.w / 2;
    k.push(ramp(f.T, f.s[0] + 0.1, 0.4));
    k.pill(x, 18, 'Your app · priya', { icon: 'mobile-screen', tone: 'info', size: 9.2, h: 22 });
    k.pop();
}

function drawRequest(k: Kit, f: Frame, L: Layout): void {
    const b = L.req;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    const p = k.editorFrame(b.x, b.y, b.w, b.h, { title: 'POST …/shop/main/orders/save-single-or-multiple', padY: 9 });
    const size = c ? 7.4 : 7.2;
    const lh = c ? 14 : 15;
    const max = b.w - 24;
    if (f.step === 4) k.code(p.x, p.y, EMPTY, { size, lh, max, lang: 'json', reveal: typed(T, s[4] + 0.05, 140, Kit.chars(EMPTY)), hl: T >= s[4] + T4.thrown ? 2 : undefined, hlTone: 'bad' });
    else if (f.step === 5) {
        k.code(p.x, p.y, ['{', '  "customer_id": 12,', '  "lines": [{ "sku": "MX-7", "qty": 1 }]', '}'], { size, lh, max, lang: 'json' });
        k.text('sent at 23:40', p.x, p.y + lh * 4 + 12, { size: 7.8, weight: 700, color: k.tone('warn') });
    } else {
        const stamped = f.step >= 2 ? 1 : ramp(T, s[1] + T1.at[2], 0.6);
        k.morph(p.x, p.y, BODY, STAMPED, f.step >= 1 ? stamped : 0, { size, lh, max, lang: 'json', tone: 'write' });
        if (stamped > 0.5 && !c) k.text('added by the pre hook stamp-user', p.x, p.y + lh * 5 + 12, { size: 7.6, weight: 700, color: k.tone('write'), max });
    }
    k.pop();
}

function drawResponse(k: Kit, f: Frame, L: Layout): void {
    const b = L.res;
    const s = f.s;
    const T = f.T;
    const done = f.step === 3 && T >= s[3] + T3.reply;
    const stopped = f.step === 4 && T >= s[4] + T4.reply;
    const early = f.step === 5 && T >= s[5] + T5.reply;
    const tone: Tone = stopped ? 'bad' : early ? 'warn' : 'ok';
    k.card(b.x, b.y, b.w, b.h, { title: 'Response', icon: 'code', tone, glow: pulse(T, s[3] + T3.reply, 1.2) + pulse(T, s[4] + T4.reply, 1.2) + pulse(T, s[5] + T5.reply, 1.2) });
    const x = b.x + 12;
    const w = b.w - 24;
    const y = b.y + 46;
    if (done) {
        const sw = k.status(x, y, 201, { label: 'Created', size: 8 });
        k.text('after the post hooks', x + sw + 8, y, { size: 8, weight: 700, color: k.tone('ok'), max: w - sw - 8 });
        k.code(x, y + 20, SHOWN, { size: 7.4, lh: 14, onCard: true, lang: 'json', max: w });
        k.text('internal_cost : removed by hide-cost', x, y + 66, { size: 7.6, weight: 600, color: k.tone('event'), max: w });
    } else if (stopped) {
        k.fail(x + 6, y, 11, 1);
        k.text('stopped by require-lines', x + 16, y, { size: 8.2, weight: 700, color: k.tone('bad'), max: w - 16 });
        k.code(x, y + 20, ['"errors": [{', '  "message": "An order needs', '    at least one line." }]'], { size: 7.4, lh: 14, onCard: true, lang: 'json', max: w });
        k.text('The API did not run : nothing saved.', x, y + 72, { size: 7.6, weight: 600, color: k.pal.muted, max: w });
    } else if (early) {
        k.icon('reply', x + 6, y, 10, k.tone('warn'));
        k.text('answered by store-closed', x + 16, y, { size: 8.2, weight: 700, color: k.tone('warn'), max: w - 16 });
        k.code(x, y + 20, ['{ "closed": true,', '  "opensAt": "08:00" }'], { size: 7.4, lh: 14, onCard: true, lang: 'json', max: w });
        k.text('The API and the post hooks did not run.', x, y + 58, { size: 7.6, weight: 600, color: k.pal.muted, max: w });
    } else {
        k.text(f.step === 0 ? 'no request yet' : 'the hooks run…', x, y, { size: 8.2, weight: 600, color: k.pal.muted });
    }
}

// ── The four levels, one inside the other ─────────────────────
function drawFrames(k: Kit, f: Frame, L: Layout): void {
    const s = f.s;
    L.frames.forEach((b, i) => {
        const a = ramp(f.T, s[0] + T0.level + i * T0.every, 0.4);
        if (a <= 0) return;
        k.push(a);
        k.rr(b.x, b.y, b.w, b.h, 12 - i * 1.5);
        k.ctx.fillStyle = i === 0 ? k.pal.node : k.pal.region;
        k.ctx.fill();
        k.ctx.setLineDash(i === 0 ? [] : [4, 3]);
        k.ctx.strokeStyle = k.pal.regionEdge;
        k.ctx.lineWidth = 1;
        k.ctx.stroke();
        k.ctx.setLineDash([]);
        k.pop();
    });
}

// A band per level at the top (pre hooks) and at the bottom (post hooks)
function drawBands(k: Kit, f: Frame, L: Layout): void {
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    L.frames.forEach((b, level) => {
        const a = ramp(T, s[0] + T0.level + level * T0.every, 0.4);
        if (a <= 0) return;
        k.push(a);
        for (const post of [false, true]) {
            const y = post ? postY(L, level) : preY(L, level);
            const hooks = HOOKS.filter(h => h.level === level && h.post === post);
            const state = bandState(f, level, post);
            // Station on the track : its number in the order of the call
            const n = post ? 8 - level : level + 1;
            const tone: Tone = state === 'bad' ? 'bad' : post ? 'event' : 'write';
            const lit = state === 'ok' || state === 'bad' || state === 'returned';
            k.dot(L.track, y, 7.5, lit ? k.tone(state === 'returned' ? 'warn' : tone) : hooks.length ? k.tint(tone) : k.pal.row);
            k.text(String(n), L.track, y, { size: 7.8, weight: 700, color: lit ? '#ffffff' : hooks.length ? k.tone(tone) : k.pal.faint, align: 'center' });
            // Level and kind
            const [kind, name] = LEVELS[level];
            let x = L.track + 14;
            const label = c ? `${post ? 'post' : 'pre'} · ${kind.toLowerCase()}` : `${post ? 'post' : 'pre'} · ${kind} ${name}`;
            x += k.text(label, x, y, { size: 7.6, weight: 700, color: k.pal.muted, max: c ? 70 : 170 }) + 8;
            // Its hooks
            if (!hooks.length) {
                k.text('no hook', x, y, { size: 7.4, weight: 500, color: k.pal.faint });
                continue;
            }
            for (const h of hooks) {
                const hs = hookState(f, h);
                const opts = { size: 7.2, tone: hs === 'skip' || hs === 'idle' ? 'info' as Tone : hs === 'bad' ? 'bad' as Tone : hs === 'returned' ? 'warn' as Tone : tone, solid: hs === 'ok' || hs === 'bad' || hs === 'returned', mono: true };
                if (hs === 'skip') k.push(0.55);
                const pw = k.chip(x, y, h.name, opts);
                if (hs === 'skip') k.pop();
                x += pw + 4;
                if (h.groups && !c) {
                    const gw = k.chip(x, y, hs === 'skip' ? `${h.groups} only · skipped` : `${h.groups} only`, { size: 6.8, tone: 'c', icon: 'users' });
                    x += gw + 6;
                }
            }
        }
        k.pop();
    });
}

type State = 'idle' | 'ok' | 'bad' | 'skip' | 'returned' | 'off';

// What happened to a hook in the current step
function hookState(f: Frame, h: Hook): State {
    const s = f.s;
    const T = f.T;
    const at = (times: number[], i: number, t0: number) => (i < times.length && T >= t0 + times[i]);
    if (h.post) {
        if (f.step === 3 && T >= s[3] + T3.at[0]) return 'ok';
        return f.step >= 4 && f.step <= 5 ? 'off' : 'idle';
    }
    const i = h.level;
    if (h.groups) {
        if ((f.step === 1 && at(T1.at, 2, s[1])) || f.step === 2 || f.step === 3 || (f.step === 4 && at(T4.at, 2, s[4])) || (f.step === 5 && at(T5.at, 2, s[5]))) return 'skip';
        return 'idle';
    }
    if (h.name === 'store-closed') {
        if (f.step === 5 && T >= s[5] + T5.at[3]) return 'returned';
        if ((f.step === 1 && at(T1.at, 3, s[1])) || f.step === 2 || f.step === 3) return 'ok';
        return 'idle';
    }
    if (h.name === 'require-lines' && f.step === 4) return T >= s[4] + T4.thrown ? 'bad' : 'idle';
    if (h.name === 'require-lines' && f.step === 5) return T >= s[5] + T5.at[3] ? 'ok' : 'idle';
    if (f.step === 1) return at(T1.at, i, s[1]) ? 'ok' : 'idle';
    if (f.step === 2 || f.step === 3) return 'ok';
    if (f.step === 4) return at(T4.at, i >= 3 ? 2 : i, s[4]) ? 'ok' : 'idle';
    if (f.step === 5) return at(T5.at, i, s[5]) ? 'ok' : 'idle';
    return 'idle';
}

// The station of a band : lit once the request passed it
function bandState(f: Frame, level: number, post: boolean): State {
    const s = f.s;
    const T = f.T;
    if (post) {
        if (f.step === 3) return T >= s[3] + T3.at[3 - level] ? 'ok' : 'idle';
        return f.step >= 4 ? 'off' : 'idle';
    }
    if (f.step === 1) return T >= s[1] + T1.at[level] ? 'ok' : 'idle';
    if (f.step === 2 || f.step === 3) return 'ok';
    if (f.step === 4) {
        if (level === 3) return T >= s[4] + T4.thrown ? 'bad' : 'idle';
        return T >= s[4] + T4.at[level] ? 'ok' : 'idle';
    }
    if (f.step === 5) {
        if (level === 3) return T >= s[5] + T5.at[3] ? 'returned' : 'idle';
        return T >= s[5] + T5.at[level] ? 'ok' : 'idle';
    }
    return 'idle';
}

// ── The API itself ────────────────────────────────────────────
function drawCore(k: Kit, f: Frame, L: Layout): void {
    const b = L.core;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    const skipped = f.step >= 4;
    const running = f.step === 2 && T < s[2] + T2.out;
    k.push(skipped ? 0.5 : 1);
    k.core(b.x, b.y, b.w, b.h, { title: c ? 'API · save' : 'API · save-single-or-multiple', sub: '', glow: pulse(T, s[2] + T2.out, 1.2) });
    const x = b.x + 14;
    const w = b.w - 28;
    let y = b.y + 44;
    if (skipped) {
        k.text(f.step === 4 ? 'not run : a pre hook threw' : 'not run : a pre hook returned', x, y, { size: 8.4, weight: 700, color: k.tone(f.step === 4 ? 'bad' : 'warn'), max: w });
        k.text('its post hooks do not run either', x, y + 18, { size: 7.8, weight: 500, color: k.pal.muted, max: w });
        k.pop();
        return;
    }
    if (f.step < 2) {
        k.text(f.step === 1 && T >= s[1] + T1.api ? 'gets the request…' : 'waits for the pre hooks', x, y, { size: 8.4, weight: 600, color: k.pal.muted, max: w });
        k.text('Generated query or your custom code:', x, y + 22, { size: 7.8, weight: 500, color: k.pal.muted, max: w });
        k.text('it always sees the request as the', x, y + 36, { size: 7.8, weight: 500, color: k.pal.muted, max: w });
        k.text('pre hooks left it.', x, y + 50, { size: 7.8, weight: 500, color: k.pal.muted, max: w });
        k.pop();
        return;
    }
    if (running) {
        k.spinner(x + 5, y, 4.2, 'req');
        k.text('insert into shop.main.orders…', x + 16, y, { size: 8.4, weight: 700, color: k.tone('req'), max: w - 16 });
    } else {
        k.tick(x + 5, y, 12, ramp(T, s[2] + T2.out, 0.4), 'ok');
        k.text('saved · created_by: "priya"', x + 16, y, { size: 8.4, weight: 700, color: k.tone('ok'), max: w - 16 });
    }
    y += 20;
    k.text('g.res.output :', x, y, { size: 7.8, weight: 700, color: k.pal.muted });
    const out = f.step === 3 ? OUTPUT : OUTPUT;
    const hide = f.step === 3 ? ramp(T, s[3] + T3.at[0] - 0.2, 0.4) : 0;
    k.code(x, y + 12, out, { size: c ? 7 : 7.4, lh: 14, onCard: true, lang: 'json', max: w, reveal: f.step === 2 ? typed(T, s[2] + T2.out, 120, Kit.chars(out)) : undefined, lineAlpha: i => (i === 1 ? 1 - 0.75 * hide : 1) });
    if (hide > 0.5) {
        k.push(hide);
        k.ctx.strokeStyle = k.tone('event');
        k.ctx.lineWidth = 1.2;
        k.ctx.beginPath();
        k.ctx.moveTo(x, y + 12 + 21);
        k.ctx.lineTo(x + k.measure('  "internal_cost": 31.4,', c ? 7 : 7.4, 500, true), y + 12 + 21);
        k.ctx.stroke();
        k.pop();
    }
    k.pop();
}
