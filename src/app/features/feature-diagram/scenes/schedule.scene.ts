import { Kit, Pt, TableCol, TableRow, pt } from '../feature-kit';
import { FeatureLog, FeatureScene, Frame, Tone, clamp01, pulse, ramp, span, typed } from '../feature-scene';

/*
 * Schedulers : your code, run on intervals, once in the whole cluster.
 *
 *   daily-report.ts          Server A   Server B   Server C      (each server works out which schedulers are its own)
 *   intervals (cron, tz)        └──────────┼──────────┘
 *                              Redis (a key per scheduler, + TTL)   Schedulers page (the server of each)
 *                                          └─ runs : one log per run
 *
 * From the backend, api_maker_be_rust (am-core/src/jobs/schedulers.rs) : every scheduler runs on one server of the installation. The
 * schedulers are spread evenly over the servers which are up (rendezvous hashing : every server works it out by itself, from the same
 * list of servers). A server looks at what it should run when it starts, every 5 seconds, and at once when a scheduler changed
 * (SCHEDULER_UPDATED) : it takes a scheduler with a key of its own on Redis, AM:important:scheduler:<id>, set only when no server holds
 * it, for 20 seconds, and renews it at every look. A server which stops gives its keys back : its schedulers move within a second ;
 * one which dies lets them run out, within twenty seconds. A run : the code in a sandbox of its account with the timeout of the
 * scheduler (schedulerTimeoutInMinutes, 5 minutes when it names none), then its log. A save stops the scheduler where it runs and
 * starts it again with the new code. Schedulers of developer accounts never run in the background.
 */

interface Box { x: number; y: number; w: number; h: number; }

interface Layout {
    compact: boolean;
    editor: Box;
    intervals: Box;
    servers: Box[];
    redis: Box;
    doc: Box;
    runs: Box;
}

const WIDE: Layout = {
    compact: false,
    editor: { x: 16, y: 14, w: 286, h: 232 },
    intervals: { x: 16, y: 258, w: 286, h: 158 },
    servers: [
        { x: 318, y: 14, w: 134, h: 98 },
        { x: 464, y: 14, w: 134, h: 98 },
        { x: 610, y: 14, w: 134, h: 98 },
    ],
    redis: { x: 318, y: 128, w: 206, h: 104 },
    doc: { x: 536, y: 128, w: 208, h: 104 },
    runs: { x: 318, y: 246, w: 426, h: 170 },
};

const COMPACT: Layout = {
    compact: true,
    editor: { x: 12, y: 10, w: 356, h: 214 },
    intervals: { x: 12, y: 234, w: 356, h: 144 },
    servers: [
        { x: 12, y: 390, w: 112, h: 92 },
        { x: 134, y: 390, w: 112, h: 92 },
        { x: 256, y: 390, w: 112, h: 92 },
    ],
    redis: { x: 12, y: 498, w: 172, h: 100 },
    doc: { x: 196, y: 498, w: 172, h: 100 },
    runs: { x: 12, y: 610, w: 356, h: 124 },
};

const CODE = [
    'import * as T from \'types\';',
    '',
    'async function main(g: T.IAMGlobal) {',
    '    const paid = await g.sys.db.query({',
    '        instance: \'shop\', database: \'main\',',
    '        collection: \'orders\',',
    '        find: { status: \'paid\' } });',
    '    let total = 0;',
    '    for (const o of paid) total += o.amount;',
    '    await g.sys.db.saveSingleOrMultiple({',
    '        instance: \'shop\', database: \'main\',',
    '        collection: \'sales\', saveData: { total } });',
    '    return { orders: paid.length, total };',
    '}',
    'module.exports = main;',
];
const EDIT_LINE = 6;

const SERVERS = ['Server A', 'Server B', 'Server C'];

// Interval presets (ESchedulerInterval), and the two intervals of the example
const PRESETS = ['every 5 s', 'minute', 'hour', 'day', 'working days', 'month', 'year'];
const CRON = ['0', '30', '18', '*', '*', '1-5'];
const CRON_PARTS = ['sec', 'min', 'hour', 'day', 'month', 'weekday'];

// ── The story, as times from the start of each step ──────────
const T2 = { tryLock: 0.4, got: 0.9, read: 1.4, check: 2.0, start: 2.5, running: 3.0, key: 3.5, free: 4.0, a: 4.1, c: 4.6 };
const T3 = { fire1: 0.6, log1: 2.4, refresh: 3.4, fire2: 4.4, log2: 6.0 };
const T4 = { down: 0.4, drain: 0.6, gone: 2.7, dump: 3.2, flag: 3.6, lock: 4.4, start: 4.9, running: 5.2, key: 5.5, fire: 6.0, log: 7.1 };
const T5 = { edit: 0.3, save: 1.4, flag: 1.9, publish: 2.1, stop: 2.5, del: 2.7, lock: 3.6, start: 4.1, running: 4.4, key: 4.7, fire: 5.4, log: 6.6 };
const RUN = 1.5;       // a run in the sandbox
const KEY_SECONDS = 20;   // a server holds a scheduler with a key which lives this long
const RENEW_SECONDS = 5;  // and renews it at every look

interface Run { at: (s: number[]) => number; time: string; server: number; ver: string; took: string; }

const RUNS: Run[] = [
    { at: s => s[3] + T3.log1, time: '00:00:00 · Kolkata', server: 1, ver: 'v1', took: '1.24 s' },
    { at: s => s[3] + T3.log2, time: '18:30:00 · New York', server: 1, ver: 'v1', took: '0.98 s' },
    { at: s => s[4] + T4.log, time: '00:00:00 · Kolkata', server: 2, ver: 'v1', took: '1.31 s' },
    { at: s => s[5] + T5.log, time: '18:30:00 · New York', server: 2, ver: 'v2', took: '1.05 s' },
];

export const SCHEDULE: FeatureScene = {
    id: 'schedule',
    aria: 'Diagram of API Maker schedulers: a function, here in TypeScript, with two intervals, every day at midnight in Asia/Kolkata '
        + 'and a cron at 18:30 Monday to Friday in America/New_York. Each of three servers works out which schedulers are its own, one '
        + 'takes this one with a Redis key which lives 20 seconds and which it renews every 5 seconds, so each run happens once in the '
        + 'cluster. The owner runs the code in a sandbox with a 10 minute timeout and logs each run. When the owner goes down its key '
        + 'runs out and another server takes the scheduler. Saving new code stops the jobs and starts them again with the new code.',
    wide: [760, 430],
    compact: [380, 746],
    steps: [
        {
            label: 'Write it',
            icon: 'fa-code',
            title: 'A scheduler is your code and its intervals.',
            text: 'Write a function with g, add one or more intervals and press Ctrl + S. It is saved and scheduled: no cron server to set up.',
            duration: 6.5,
            stillAt: 6,
        },
        {
            label: 'Intervals',
            icon: 'fa-clock',
            title: 'Presets or cron, in any time zone.',
            text: 'From every 5 seconds to every year, or your own cron with seconds. Each interval has its time zone and can be switched off.',
            duration: 5.5,
            stillAt: 5,
        },
        {
            label: 'One owner',
            icon: 'fa-lock',
            title: 'Many servers, one owner.',
            text: 'The schedulers are spread evenly over the servers which are up. The server a scheduler belongs to takes it with a key in Redis, so each run happens once in the cluster.',
            duration: 6.5,
            stillAt: 6,
        },
        {
            label: 'Runs',
            icon: 'fa-play',
            title: 'On time, in the sandbox, logged.',
            text: 'The owner runs your code in a sandbox, with the timeout of the scheduler, and saves the log of each run. It renews its Redis key every 5 seconds.',
            duration: 7,
            stillAt: 6.6,
        },
        {
            label: 'Failover',
            icon: 'fa-heart-pulse',
            title: 'A server goes down, another takes over.',
            text: 'A server that stops hands its schedulers over within a second. When it dies, its key is not renewed and runs out after 20 seconds: another server takes the scheduler.',
            duration: 8,
            stillAt: 7.6,
        },
        {
            label: 'Save',
            icon: 'fa-floppy-disk',
            title: 'Save, and the next run uses the new code.',
            text: 'The owner stops its jobs, a run in progress finishes, and the scheduler starts again with the new code. No redeploy.',
            duration: 7.5,
            stillAt: 7.2,
        },
    ],
    legend: [['req', 'Look'], ['cache', 'Redis key'], ['ok', 'Run'], ['bad', 'Server down']],
    metrics: [
        { label: 'Intervals', unit: '2 time zones', initial: '2', value: () => '2' },
        { label: 'Owner', unit: 'one server', initial: '—', value: f => { const o = owner(f); return o < 0 ? '—' : SERVERS[o].slice(-1); } },
        { label: 'Runs', unit: 'logged', initial: '0', value: f => String(RUNS.filter(r => f.T >= r.at(f.s)).length) },
        { label: 'Timeout', unit: 'min, this scheduler', initial: '10', value: () => '10' },
    ],
    logs: (s: number[]): FeatureLog[] => [
        { at: s[0] + 4.2, text: 'daily-report saved · TypeScript → JavaScript', tone: 'ok' },
        { at: s[1] + 2.6, text: 'interval 2 · 0 30 18 * * 1-5 · America/New_York', tone: 'info' },
        { at: s[2] + T2.got, text: 'daily-report belongs on Server B · it takes it', tone: 'req' },
        { at: s[2] + T2.key, text: 'SET AM:important:scheduler:<id> = Server B · EX 20', tone: 'cache' },
        { at: s[2] + T2.c + 0.4, text: 'Servers A and C : not theirs · they leave it', tone: 'info' },
        { at: s[3] + T3.log1, text: 'run · Server B · sandbox · log saved', tone: 'ok' },
        { at: s[3] + T3.refresh, text: 'Server B renews its key · every 5 seconds', tone: 'cache' },
        { at: s[4] + T4.down, text: 'Server B is down · its key is not renewed', tone: 'bad' },
        { at: s[4] + T4.flag, text: 'key ran out after 20 s · nobody holds daily-report', tone: 'warn' },
        { at: s[4] + T4.start, text: 'Server C takes daily-report', tone: 'req' },
        { at: s[5] + T5.publish, text: 'saved · SCHEDULER_UPDATED · the owner stops its jobs', tone: 'event' },
        { at: s[5] + T5.start, text: 'started again with the new code · Server C', tone: 'ok' },
    ],
    draw,
};

// ── State of the story at a time ──────────────────────────────
// The server which runs the scheduler : -1 when none. A save does not move it : it belongs on the same server
function owner(f: Frame): number {
    const s = f.s;
    const T = f.T;
    if (T >= s[5] + T5.start) return 2;
    if (T >= s[5] + T5.stop) return -1;
    if (T >= s[4] + T4.start) return 2;
    if (T >= s[4] + T4.down) return -1;
    if (T >= s[2] + T2.start) return 1;
    return -1;
}

// The server the Schedulers page shows for the scheduler, null while none runs it
function shownServer(f: Frame): string | null {
    const s = f.s;
    const T = f.T;
    if (T >= s[5] + T5.running) return SERVERS[2];
    if (T >= s[5] + T5.flag) return null;
    if (T >= s[4] + T4.running) return SERVERS[2];
    if (T >= s[4] + T4.flag) return null;
    return T >= s[2] + T2.running ? SERVERS[1] : null;
}

// Seconds left on the Redis key, null when there is none : set for 20 s, renewed every 5 s. Time runs 4× in the diagram.
function ttl(f: Frame): number | null {
    const s = f.s;
    const T = f.T;
    const held = (t: number, at = T) => KEY_SECONDS - (((at - t) * 4) % RENEW_SECONDS);
    if (T >= s[5] + T5.key) return held(s[5] + T5.key);
    if (T >= s[5] + T5.del) return null;
    if (T >= s[4] + T4.key) return held(s[4] + T4.key);
    if (T >= s[4] + T4.gone) return null;
    if (T >= s[4] + T4.drain) {
        const v0 = held(s[2] + T2.key, s[4] + T4.drain);
        return v0 * (1 - clamp01((T - s[4] - T4.drain) / (T4.gone - T4.drain - 0.1)));
    }
    if (T >= s[2] + T2.key) return held(s[2] + T2.key);
    return null;
}

function isDown(f: Frame, i: number): boolean {
    return i === 1 && f.T >= f.s[4] + T4.down;
}

// The server which looks at its schedulers now, and whether the scheduler of the story is its own to take
function lookOf(f: Frame): { server: number; takes: boolean } | null {
    const s = f.s;
    const T = f.T;
    const inside = (t0: number, t1: number) => T >= t0 && T < t1;
    if (inside(s[2] + T2.got, s[2] + T2.free)) return { server: 1, takes: true };
    if (inside(s[2] + T2.a, s[2] + T2.c - 0.05)) return { server: 0, takes: false };
    if (inside(s[2] + T2.c, s[2] + T2.c + 0.4)) return { server: 2, takes: false };
    if (inside(s[4] + T4.dump - 0.2, s[4] + T4.flag + 0.3)) return { server: 0, takes: false };
    if (inside(s[4] + T4.lock, s[4] + T4.key + 0.2)) return { server: 2, takes: true };
    if (inside(s[5] + T5.lock, s[5] + T5.key + 0.2)) return { server: 2, takes: true };
    return null;
}

// Runs in progress : server and start
function runsOf(f: Frame): { server: number; t0: number }[] {
    const s = f.s;
    return [
        { server: 1, t0: s[3] + T3.fire1 },
        { server: 1, t0: s[3] + T3.fire2 },
        { server: 2, t0: s[4] + T4.fire },
        { server: 0, t0: s[5] + T5.fire },
    ];
}

function codeVersion(f: Frame): number {
    return f.T >= f.s[5] + T5.save ? 2 : 1;
}

function draw(k: Kit, f: Frame): void {
    const L = f.compact ? COMPACT : WIDE;
    drawBus(k, f, L);
    drawEditor(k, f, L);
    drawIntervals(k, f, L);
    L.servers.forEach((_, i) => drawServer(k, f, L, i));
    drawRedis(k, f, L);
    drawDoc(k, f, L);
    drawRuns(k, f, L);
    drawTrips(k, f, L);
}

// ── Wires : servers, Redis, the Schedulers page, the log ──────
function busY(L: Layout): number {
    const b = L.servers[0];
    return (b.y + b.h + L.redis.y) / 2;
}

function gapX(L: Layout): number {
    return (L.redis.x + L.redis.w + L.doc.x) / 2;
}

function toRedis(L: Layout, i: number): Pt[] {
    const b = L.servers[i];
    const x = b.x + b.w / 2;
    const tx = L.redis.x + L.redis.w / 2;
    return [pt(x, b.y + b.h), pt(x, busY(L)), pt(tx, busY(L)), pt(tx, L.redis.y)];
}

function toDoc(L: Layout, i: number): Pt[] {
    const b = L.servers[i];
    const x = b.x + b.w / 2;
    const tx = L.doc.x + L.doc.w / 2;
    return [pt(x, b.y + b.h), pt(x, busY(L)), pt(tx, busY(L)), pt(tx, L.doc.y)];
}

function toRuns(L: Layout, i: number): Pt[] {
    const b = L.servers[i];
    const x = b.x + b.w / 2;
    const gx = gapX(L);
    return [pt(x, b.y + b.h), pt(x, busY(L)), pt(gx, busY(L)), pt(gx, L.runs.y)];
}

const back = (pts: Pt[]) => pts.slice().reverse();

function drawBus(k: Kit, f: Frame, L: Layout): void {
    const a = ramp(f.T, f.s[0] + 0.3, 0.5);
    const y = busY(L);
    const xs = L.servers.map(b => b.x + b.w / 2);
    const on = owner(f);
    k.wire([pt(xs[0], y), pt(xs[2], y)], { flow: 'req', active: 0.1, alpha: a });
    L.servers.forEach((b, i) => k.wire([pt(xs[i], b.y + b.h), pt(xs[i], y)], { flow: isDown(f, i) ? 'bad' : 'req', active: on === i ? 0.7 : 0.1, alpha: a * (isDown(f, i) ? 0.4 : 1) }));
    k.wire([pt(L.redis.x + L.redis.w / 2, y), pt(L.redis.x + L.redis.w / 2, L.redis.y)], { flow: 'cache', active: 0.2, alpha: a });
    k.wire([pt(L.doc.x + L.doc.w / 2, y), pt(L.doc.x + L.doc.w / 2, L.doc.y)], { flow: 'res', active: 0.2, alpha: a });
    k.wire([pt(gapX(L), y), pt(gapX(L), L.runs.y)], { flow: 'ok', active: on >= 0 ? 0.4 : 0.1, alpha: a });
}

function drawTrips(k: Kit, f: Frame, L: Layout): void {
    const s = f.s;
    const T = f.T;
    const fly = (pts: Pt[], t: number, tone: Tone, dur = 0.36) => k.flight(pts, T, t, dur, tone, { r: 3 });
    // Every server looks : the one the scheduler belongs to takes it
    for (const i of [0, 1, 2]) fly(toRedis(L, i), s[2] + T2.tryLock, 'req');
    fly(back(toRedis(L, 1)), s[2] + T2.got - 0.2, 'ok');
    fly(toDoc(L, 1), s[2] + T2.read, 'req');
    fly(back(toDoc(L, 1)), s[2] + T2.read + 0.36, 'res');
    fly(toRedis(L, 1), s[2] + T2.check - 0.2, 'req');
    fly(back(toRedis(L, 1)), s[2] + T2.check + 0.16, 'cache');
    fly(toDoc(L, 1), s[2] + T2.running - 0.36, 'write');
    fly(toRedis(L, 1), s[2] + T2.key - 0.36, 'cache');
    for (const [i, t] of [[0, T2.a], [2, T2.c]]) {
        fly(toRedis(L, i), s[2] + t - 0.3, 'req', 0.3);
        fly(toDoc(L, i), s[2] + t + 0.05, 'req', 0.3);
    }
    // Runs : the log of each one
    for (const r of RUNS) fly(toRuns(L, r.server), r.at(s) - 0.4, 'ok', 0.4);
    fly(toRedis(L, 1), s[3] + T3.refresh - 0.36, 'cache');
    // Failover
    fly(toRedis(L, 0), s[4] + T4.dump - 0.36, 'req');
    fly(toDoc(L, 0), s[4] + T4.flag - 0.36, 'req');
    fly(toRedis(L, 2), s[4] + T4.lock - 0.36, 'req');
    fly(toDoc(L, 2), s[4] + T4.lock + 0.1, 'req');
    fly(toDoc(L, 2), s[4] + T4.running - 0.36, 'write');
    fly(toRedis(L, 2), s[4] + T4.key - 0.36, 'cache');
    // Save : SCHEDULER_UPDATED to every server, the owner stops and starts the scheduler again
    for (const i of [0, 2]) fly(back(toRedis(L, i)), s[5] + T5.publish, 'event', 0.4);
    fly(toRedis(L, 2), s[5] + T5.del - 0.3, 'bad', 0.3);
    fly(toRedis(L, 2), s[5] + T5.lock - 0.36, 'req');
    fly(toDoc(L, 2), s[5] + T5.lock + 0.1, 'req');
    fly(toDoc(L, 2), s[5] + T5.running - 0.36, 'write');
    fly(toRedis(L, 2), s[5] + T5.key - 0.36, 'cache');
}

// ── The code ──────────────────────────────────────────────────
function codeLines(f: Frame): string[] {
    const t0 = f.s[5] + T5.edit;
    if (f.T < t0) return CODE;
    // 'paid' erased, then 'shipped' typed
    const e = clamp01((f.T - t0) / 0.9);
    const word = e < 0.4 ? 'paid'.slice(0, Math.round(4 * (1 - e / 0.4))) : 'shipped'.slice(0, Math.round(7 * ((e - 0.4) / 0.6)));
    const lines = CODE.slice();
    lines[EDIT_LINE] = `        find: { status: '${word}' } });`;
    return lines;
}

function drawEditor(k: Kit, f: Frame, L: Layout): void {
    const b = L.editor;
    const s = f.s;
    const lines = codeLines(f);
    const total = Kit.chars(CODE);
    const reveal = typed(f.T, s[0] + 0.3, 190, total);
    const saved = f.T >= s[0] + 4.2;
    const editing = f.T >= s[5] + T5.edit && f.T < s[5] + T5.save;
    const v = codeVersion(f);
    k.editor(b.x, b.y, b.w, b.h, lines, {
        title: 'daily-report.ts', size: L.compact ? 7.3 : 7.4, lh: L.compact ? 11.9 : 12.4, padY: 8, reveal: reveal >= total ? Kit.chars(lines) : reveal,
        cursor: (f.step === 0 && reveal < total) || editing,
        hl: f.T >= s[5] + T5.edit && f.T < s[5] + T5.save + 1.4 ? EDIT_LINE : undefined, hlTone: 'write',
        tag: saved ? `saved · v${v}` : undefined, tagTone: 'ok',
    });
    // Ctrl + S : compiled and saved
    for (const t of [s[0] + 3.9, s[5] + T5.save - 0.2]) {
        const a = span(f.T, t, t + 1.5, 0.2, 0.4);
        if (a <= 0) continue;
        k.toast(b.x + b.w - 62, b.y + b.h - 44, 'ctrl + s', 'ok', a, { icon: 'floppy-disk', size: 8.4 });
        k.toast(b.x + b.w - 92, b.y + b.h - 20, 'TypeScript → JavaScript', 'info', span(f.T, t + 0.3, t + 1.8, 0.2, 0.4), { size: 8.2 });
    }
}

// ── Intervals ─────────────────────────────────────────────────
function drawToggle(k: Kit, x: number, cy: number, on: boolean): void {
    k.rr(x, cy - 5.5, 20, 11, 5.5);
    k.ctx.fillStyle = on ? k.tone('ok') : k.pal.track;
    k.ctx.fill();
    k.dot(on ? x + 14.5 : x + 5.5, cy, 4, '#ffffff');
}

function fireAt(f: Frame): { row: number; t: number }[] {
    const s = f.s;
    return [
        { row: 0, t: s[3] + T3.fire1 },
        { row: 1, t: s[3] + T3.fire2 },
        { row: 0, t: s[4] + T4.fire },
        { row: 1, t: s[5] + T5.fire },
    ];
}

function drawIntervals(k: Kit, f: Frame, L: Layout): void {
    const b = L.intervals;
    const s = f.s;
    const a = ramp(f.T, s[0] + 2.2, 0.4);
    if (a <= 0) return;
    k.push(a);
    k.card(b.x, b.y, b.w, b.h, { title: 'Intervals', icon: 'clock', tone: 'info', tag: 'timeout 10 min', glow: f.step === 1 ? 1 : 0 });
    const rows: [string, string, string][] = [['Every day', '0 0 0 * * *', 'Asia/Kolkata'], ['Custom', '0 30 18 * * 1-5', 'America/New_York']];
    rows.forEach(([name, cron, tz], i) => {
        const y = b.y + (L.compact ? 42 : 44) + i * (L.compact ? 22 : 24);
        const ra = ramp(f.T, s[0] + 2.4 + i * 0.4, 0.3);
        k.push(ra);
        const fire = fireAt(f).filter(x => x.row === i).map(x => pulse(f.T, x.t, 1.1));
        const lit = Math.max(i === 1 && f.step === 1 ? 1 : 0, ...fire);
        if (lit > 0) {
            k.push(lit);
            k.rr(b.x + 6, y - 10, b.w - 12, 20, 5);
            k.ctx.fillStyle = k.tint(i === 1 && f.step === 1 ? 'info' : 'ok');
            k.ctx.fill();
            k.pop();
        }
        drawToggle(k, b.x + 12, y, true);
        let x = b.x + 38;
        x += k.chip(x, y, name, { size: 8, tone: i ? 'write' : 'info' }) + 6;
        x += k.text(cron, x, y, { size: 8.2, weight: 600, mono: true, color: k.pal.text }) + 8;
        k.text(tz, b.x + b.w - 10, y, { size: 8.2, weight: 500, color: k.pal.muted, align: 'right', max: b.x + b.w - 10 - x });
        k.pop();
    });
    // Presets at first, then how a cron reads
    const y0 = b.y + (L.compact ? 88 : 94);
    if (f.step === 0) {
        k.text('Presets, or your own cron :', b.x + 12, y0, { size: 8.4, weight: 700, color: k.pal.muted });
        let x = b.x + 12;
        let y = y0 + 22;
        PRESETS.forEach((name, i) => {
            const w = k.pillWidth(name, { size: 7.8 });
            if (x + w > b.x + b.w - 8) {
                x = b.x + 12;
                y += 21;
            }
            k.push(ramp(f.T, s[0] + 3.2 + i * 0.15, 0.3));
            k.chip(x, y, name, { size: 7.8, tone: 'info' });
            k.pop();
            x += w + 5;
        });
    } else {
        const cellW = (b.w - 24) / 6;
        CRON.forEach((field, i) => {
            const cx = b.x + 12 + cellW * (i + 0.5);
            const fa = f.step === 1 ? ramp(f.T, s[1] + 0.5 + i * 0.3, 0.3) : 1;
            k.push(fa);
            k.rr(cx - cellW / 2 + 2, y0 - 8, cellW - 4, 22, 5);
            k.ctx.fillStyle = k.tint(i === 5 ? 'write' : 'info');
            k.ctx.fill();
            k.text(field, cx, y0 + 3, { size: 10, weight: 700, mono: true, align: 'center', color: k.tone(i === 5 ? 'write' : 'info') });
            k.text(CRON_PARTS[i], cx, y0 + 25, { size: 7.6, weight: 600, align: 'center', color: k.pal.muted });
            k.pop();
        });
        const ra = f.step === 1 ? ramp(f.T, s[1] + 2.6, 0.4) : 1;
        k.push(ra);
        k.text('18:30:00, Monday to Friday, New York time', b.x + b.w / 2, y0 + (L.compact ? 42 : 46), { size: 8.6, weight: 700, align: 'center', color: k.tone('write'), max: b.w - 20 });
        k.pop();
    }
    k.pop();
}

// ── Servers ───────────────────────────────────────────────────
function drawServer(k: Kit, f: Frame, L: Layout, i: number): void {
    const b = L.servers[i];
    const s = f.s;
    const T = f.T;
    const a = ramp(T, s[0] + 0.3 + i * 0.15, 0.4);
    if (a <= 0) return;
    const down = isDown(f, i);
    const mine = owner(f) === i;
    const lock = lookOf(f);
    const ver = mine ? `v${T >= s[5] + T5.start ? 2 : 1}` : undefined;
    k.push(a);
    k.card(b.x, b.y, b.w, b.h, {
        title: SERVERS[i], icon: 'server', tone: down ? 'bad' : mine ? 'ok' : 'info', glow: down ? 1 : mine ? 0.9 : lock?.server === i ? 0.7 : 0, tag: ver,
    });
    // What the server does now
    const run = runsOf(f).find(r => r.server === i && T >= r.t0 && T < r.t0 + RUN + 0.6);
    const fire = fireAt(f).find(x => T >= x.t && T < x.t + RUN);
    const skipped = [[0, T2.a], [2, T2.c]].some(([j, t]) => j === i && T >= s[2] + t + 0.3 && T < s[2] + t + 1.9);
    let text = 'idle';
    let tone: Tone | null = null;
    let icon: string | null = null;
    if (down) {
        text = 'down';
        tone = 'bad';
    } else if (lock?.server === i) {
        text = lock.takes ? 'takes its scheduler' : 'looks · not its own';
        tone = 'req';
    } else if (skipped) {
        text = 'held by Server B';
        tone = 'info';
    } else if (mine && fire) {
        text = fire.row ? '18:30:00 · New York' : '00:00:00 · Kolkata';
        tone = 'ok';
        icon = 'clock';
    } else if (mine) {
        text = 'owner · 2 jobs';
        tone = 'ok';
    } else if (T >= s[2] + T2.tryLock && T < s[2] + (i === 0 ? T2.a : T2.c)) {
        text = 'looks every 5 s';
        tone = 'warn';
    } else if (i === 2 && T >= s[5] + T5.publish && T < s[5] + T5.stop + 0.5) {
        text = 'stops its jobs';
        tone = 'event';
    }
    const y1 = b.y + 44;
    if (icon && tone) k.icon(icon, b.x + 14, y1, 9, k.tone(tone));
    else if (tone) k.dot(b.x + 13, y1, 3, k.tone(tone));
    k.text(text, b.x + (tone ? 22 : 11), y1, { size: 8.6, weight: 600, mono: !!icon, color: tone ? k.tone(tone) : k.pal.muted, max: b.w - 26 });
    // The sandbox it runs the code in
    const sy = b.y + b.h - 28;
    k.rr(b.x + 9, sy, b.w - 18, 18, 5);
    k.ctx.fillStyle = k.pal.row;
    k.ctx.fill();
    if (run && !down) {
        const busy = T < run.t0 + RUN;
        k.push(busy ? 1 : 1 - clamp01((T - run.t0 - RUN) / 0.6));
        k.rr(b.x + 9, sy, b.w - 18, 18, 5);
        k.ctx.fillStyle = k.tint('ok');
        k.ctx.fill();
        if (busy) k.spinner(b.x + 19, sy + 9, 4.2, 'ok');
        else k.tick(b.x + 19, sy + 9, 11, 1, 'ok');
        k.text(busy ? 'runs in the sandbox' : 'done · log saved', b.x + 29, sy + 9, { size: 7.8, weight: 600, color: k.tone('ok'), max: b.w - 42 });
        k.pop();
    } else {
        k.text('sandbox', b.x + 17, sy + 9, { size: 7.8, weight: 600, color: k.pal.muted });
    }
    if (down) k.fail(b.x + b.w - 16, b.y + 44, 14, ramp(T, s[4] + T4.down, 0.3));
    k.pop();
}

// ── Redis : the key of the owner ──────────────────────────────
function drawRedis(k: Kit, f: Frame, L: Layout): void {
    const b = L.redis;
    const a = ramp(f.T, f.s[0] + 0.6, 0.4);
    if (a <= 0) return;
    const lock = lookOf(f);
    const left = ttl(f);
    k.push(a);
    k.card(b.x, b.y, b.w, b.h, { title: 'Redis', logo: 'redis', tone: 'cache', tag: 'internal', glow: lock ? 0.7 : 0 });
    // Who asks for the key now
    const y1 = b.y + 44;
    k.icon(lock && !lock.takes ? 'eye' : 'key', b.x + 16, y1, 9, lock ? k.tone('req') : k.pal.muted);
    k.text(lock ? (lock.takes ? 'takes the key' : 'reads the key') : 'one key per scheduler', b.x + 28, y1, { size: 8.4, weight: 600, color: lock ? k.tone('req') : k.pal.muted, max: b.w - 60 });
    if (lock) k.chip(b.x + b.w - 26, y1, SERVERS[lock.server].slice(-1), { size: 8, tone: 'req', solid: true });
    // The key and its TTL
    const y2 = b.y + 66;
    const y3 = b.y + 86;
    if (left === null) {
        k.text('no key', b.x + 12, y2, { size: 8.2, weight: 600, mono: true, color: k.pal.muted });
        const gone = span(f.T, f.s[4] + T4.gone, f.s[4] + T4.gone + 1.6, 0.1, 0.4);
        if (gone > 0) k.toast(b.x + b.w - 50, y2, 'expired', 'bad', gone, { size: 7.8 });
    } else {
        k.text('AM:important:scheduler:66f2…', b.x + 12, y2, { size: 8, weight: 600, mono: true, color: k.pal.text, max: b.w - 24 });
        const low = left < KEY_SECONDS - RENEW_SECONDS - 1;
        k.bar(b.x + 12, y3 - 3, b.w - 70, 6, left / KEY_SECONDS, low ? 'bad' : 'cache');
        k.text(`${Math.round(left)} s`, b.x + b.w - 12, y3, { size: 8.2, weight: 700, mono: true, align: 'right', color: k.tone(low ? 'bad' : 'cache') });
    }
    k.pop();
}

// ── The scheduler, as the Schedulers page shows it ────────────
function drawDoc(k: Kit, f: Frame, L: Layout): void {
    const b = L.doc;
    const s = f.s;
    const a = ramp(f.T, s[0] + 0.8, 0.4);
    if (a <= 0) return;
    const server = shownServer(f);
    const flips = [s[2] + T2.running, s[4] + T4.flag, s[4] + T4.running, s[5] + T5.flag, s[5] + T5.running];
    const glow = Math.max(...flips.map(t => pulse(f.T, t, 1)), pulse(f.T, s[0] + 4.4, 1));
    k.push(a);
    k.card(b.x, b.y, b.w, b.h, { title: 'Schedulers page', icon: 'table-list', tone: 'res', tag: 'admin panel', glow });
    const lines = [
        'name: \'daily-report\',',
        'intervals: 2,',
        'active: true,',
        `server: ${server ? `'${server}'` : 'none yet'},`,
    ];
    k.code(b.x + 12, b.y + 40, lines, { size: L.compact ? 7.8 : 8, lh: L.compact ? 13 : 14, onCard: true, hl: glow > 0.05 ? 3 : undefined, hlTone: server ? 'ok' : 'warn', max: b.w - 24 });
    k.pop();
}

// ── The log of each run ───────────────────────────────────────
function drawRuns(k: Kit, f: Frame, L: Layout): void {
    const b = L.runs;
    const a = ramp(f.T, f.s[0] + 1, 0.4);
    if (a <= 0) return;
    const done = RUNS.filter(r => f.T >= r.at(f.s)).length;
    k.push(a);
    k.card(b.x, b.y, b.w, b.h, { title: 'Runs', icon: 'clock-rotate-left', tone: 'ok', tag: done ? `${done} logged` : 'log profile' });
    const cols: TableCol[] = L.compact
        ? [{ label: 'run at', w: 118, mono: true }, { label: 'server', w: 52 }, { label: 'code', w: 38 }, { label: 'took', w: 52, align: 'right' }, { label: 'result', w: 72 }]
        : [{ label: 'run at', w: 140, mono: true }, { label: 'server', w: 70 }, { label: 'code', w: 50 }, { label: 'took', w: 60, align: 'right' }, { label: 'result', w: 86 }];
    const rows: TableRow[] = RUNS.map(r => {
        const at = r.at(f.s);
        return {
            cells: [r.time, SERVERS[r.server], r.ver, r.took, 'success'],
            alpha: ramp(f.T, at, 0.35),
            tone: 'ok',
            glow: 1 - clamp01((f.T - at) / 1.6),
            cellTone: [null, null, r.ver === 'v2' ? 'write' : null, null, 'ok'],
        };
    });
    const tx = b.x + 10;
    k.table(tx, b.y + 38, cols, rows, { rowH: L.compact ? 18 : 22, size: L.compact ? 8 : 8.6 });
    if (!done) k.text('Each run is written to the logs.', b.x + b.w / 2, b.y + b.h - 20, { size: 8.4, weight: 500, align: 'center', color: k.pal.muted, max: b.w - 20 });
    k.pop();
}
