import { Kit, Pt, pt } from '../feature-kit';
import { FeatureLog, FeatureScene, Frame, Tone, pulse, ramp, span, typed } from '../feature-scene';

/*
 * Utility classes and process initializers : code written once and imported everywhere, and code that prepares every sandbox.
 *
 *   utils/Pricing.ts (versions v1, v2, v3 · one active) ─▶ custom API, pre hook, event listener, scheduler, test case
 *   a new sandbox ─▶ initializers 1, 2 in their order ─▶ ready for requests
 *
 * From the backend (models IUtilityClasses : folderPath + name = utilPath, versions ; models IProcessInitializer : order, active ;
 * utils/SandboxUtils.runAllProcessInitializers, runProcessInitializerInSandbox ; utils/CronJobUtils) : a utility class is imported
 * by its folder and name, the active version is the one every importer gets. When a sandbox is created, the active initializers run
 * one after another in their order, before it takes requests. Ten seconds after API Maker starts, and every 30 minutes, it runs a
 * small call for the accounts that have initializers, so their sandboxes are created and ready before the first request.
 */

interface Box { x: number; y: number; w: number; h: number; }

interface Layout {
    compact: boolean;
    code: Box;
    versions: Box;
    users: Box[];     // the code that imports the class
    sandbox: Box;
}

function column(x: number, y: number, w: number, h: number, n: number, gap: number): Box[] {
    const ih = (h - gap * (n - 1)) / n;
    return Array.from({ length: n }, (_, i) => ({ x, y: y + i * (ih + gap), w, h: ih }));
}

const WIDE: Layout = {
    compact: false,
    code: { x: 16, y: 14, w: 250, h: 214 },
    versions: { x: 16, y: 240, w: 250, h: 176 },
    users: column(282, 14, 214, 402, 5, 10),
    sandbox: { x: 512, y: 14, w: 232, h: 402 },
};

const COMPACT: Layout = {
    compact: true,
    code: { x: 12, y: 10, w: 356, h: 196 },
    versions: { x: 12, y: 218, w: 356, h: 112 },
    users: column(12, 342, 356, 250, 5, 6),
    sandbox: { x: 12, y: 604, w: 356, h: 214 },
};

const CODE = [
    'import * as T from \'types\';',
    '',
    'class Pricing {',
    '    taxRate = 0.18;',
    '    total(lines: T.ILine[]) {',
    '        const net = lines.reduce(',
    '            (s, l) => s + l.qty * l.price, 0);',
    '        return Math.round(net * (1 + this.taxRate));',
    '    }',
    '}',
    'export = new Pricing();',
];

const USERS: [string, string, string, Tone][] = [
    ['Custom API', 'checkout', 'code', 'req'],
    ['Pre hook', 'orders · stamp-total', 'link', 'write'],
    ['Event listener', 'send-invoice', 'bolt', 'event'],
    ['Scheduler', 'monthly-report', 'clock', 'cache'],
    ['Test case', 'pricing.test', 'vial', 'ok'],
];

const INITS: [string, string][] = [
    ['connect-mqtt', 'subscribes to prices/#'],
    ['load-rates', 'reads the tax rates once'],
];

// ── The story, as times from the start of each step ──────────
const T0 = { code: 0.2 };
const T1 = { at: 0.5, every: 0.35, call: 2.6 };
const T2 = { save: 0.5, active: 1.5, spread: 2.0 };
const T3 = { start: 0.4, init: [1.2, 2.2], ready: 3.2, req: 3.8 };
const T4 = { boot: 0.4, warm: 1.2, restart: 2.6, again: 3.2 };

export const UTILITY_CLASSES: FeatureScene = {
    id: 'utility-classes',
    aria: 'Diagram of API Maker utility classes and process initializers: the class utils/Pricing is written once and imported by a '
        + 'custom API, a pre hook, an event listener, a scheduler and a test case. A new version is saved and activated, and every '
        + 'importer uses it at once. When a sandbox starts, the initializers connect-mqtt and load-rates run one after the other before '
        + 'it takes requests. Ten seconds after API Maker starts it creates the sandboxes of accounts with initializers, and a restarted '
        + 'sandbox runs them again.',
    wide: [760, 430],
    compact: [380, 830],
    steps: [
        {
            label: 'Write once',
            icon: 'fa-toolbox',
            title: 'Shared code in a utility class.',
            text: 'Give it a folder and a name, write it in the language of the code which uses it (TypeScript here) and export what that code needs. Price rules, formatting and API clients live in one place.',
            duration: 4.5,
            stillAt: 4,
        },
        {
            label: 'Import anywhere',
            icon: 'fa-file-import',
            title: 'Import it by its folder and name.',
            text: 'Custom APIs, hooks, event listeners, schedulers and test cases import it like a module, with autocompletion in the editor.',
            duration: 4.5,
            stillAt: 4,
        },
        {
            label: 'Versions',
            icon: 'fa-code-branch',
            title: 'Keep versions, activate one.',
            text: 'Save a new version and activate it: every importer uses it at once, on every server. Go back by activating the old one.',
            duration: 4.5,
            stillAt: 4,
        },
        {
            label: 'Initializers',
            icon: 'fa-play',
            title: 'Setup code for every sandbox.',
            text: 'When a sandbox starts, the active process initializers run one after another, in your order, before it takes any request.',
            duration: 5,
            stillAt: 4.5,
        },
        {
            label: 'Always ready',
            icon: 'fa-fire',
            title: 'Ready before the first call.',
            text: 'Ten seconds after API Maker starts it creates the sandboxes of accounts with initializers. A restarted sandbox runs them again: make them safe to run twice.',
            duration: 5,
            stillAt: 4.5,
        },
    ],
    legend: [['req', 'Import'], ['event', 'Sandbox'], ['ok', 'Ready'], ['warn', 'New version']],
    metrics: [
        { label: 'Copies', unit: 'of the code', initial: '1', value: () => '1' },
        { label: 'Importers', unit: 'use it', initial: '0', value: f => String(importers(f)) },
        { label: 'Active', unit: 'version', initial: 'v2', value: f => (f.T >= f.s[2] + T2.active ? 'v3' : 'v2') },
        { label: 'Initializers', unit: 'runs', initial: '0', value: f => String(initRuns(f)) },
    ],
    logs: (s: number[]): FeatureLog[] => [
        { at: s[0] + 2.4, text: 'utils/Pricing · saved · v2 active', tone: 'info' },
        { at: s[1] + T1.call, text: 'checkout · pricing.total(lines) → 118', tone: 'req' },
        { at: s[2] + T2.active, text: 'utils/Pricing · v3 activated · taxRate 0.12', tone: 'warn' },
        { at: s[2] + T2.spread, text: '5 importers now use v3 · every server', tone: 'ok' },
        { at: s[3] + T3.init[0], text: 'new sandbox · initializer 1 · connect-mqtt', tone: 'event' },
        { at: s[3] + T3.ready, text: 'sandbox ready · takes requests', tone: 'ok' },
        { at: s[4] + T4.warm, text: '10 s after start · sandboxes created and initialized', tone: 'ok' },
        { at: s[4] + T4.again, text: 'sandbox restarted · initializers run again', tone: 'warn' },
    ],
    draw,
};

function initRuns(f: Frame): number {
    const s = f.s;
    const times = [s[3] + T3.init[0], s[3] + T3.init[1], s[4] + T4.warm - 0.5, s[4] + T4.warm, s[4] + T4.again - 0.2, s[4] + T4.again + 0.4];
    return times.filter(t => f.T >= t).length;
}

function importers(f: Frame): number {
    if (f.step === 0) return 0;
    if (f.step > 1) return 5;
    return Math.min(5, Math.max(0, Math.floor((f.T - f.s[1] - T1.at) / T1.every) + 1));
}

function draw(k: Kit, f: Frame): void {
    const L = f.compact ? COMPACT : WIDE;
    drawCode(k, f, L);
    drawVersions(k, f, L);
    drawUsers(k, f, L);
    drawSandbox(k, f, L);
    drawWires(k, f, L);
    drawTrips(k, f, L);
}

// ── Paths ─────────────────────────────────────────────────────
function codeToUser(L: Layout, i: number): Pt[] {
    const c = L.code;
    const u = L.users[i];
    if (L.compact) {
        const x = c.x + c.w + 6;
        return [pt(c.x + c.w, c.y + 40), pt(x, c.y + 40), pt(x, u.y + u.h / 2), pt(u.x + u.w, u.y + u.h / 2)];
    }
    const y0 = c.y + c.h / 2;
    const x = c.x + c.w + 8;
    return [pt(c.x + c.w, y0), pt(x, y0), pt(x, u.y + u.h / 2), pt(u.x, u.y + u.h / 2)];
}

function userToSandbox(L: Layout, i: number): Pt[] {
    const u = L.users[i];
    const b = L.sandbox;
    if (L.compact) {
        const last = L.users[L.users.length - 1];
        return [pt(u.x + 18, u.y + u.h), pt(u.x + 18, last.y + last.h), pt(u.x + 18, b.y)].filter((p, j, a) => j === 0 || p.y !== a[j - 1].y);
    }
    const x = u.x + u.w + 8;
    const y = b.y + b.h / 2;
    return [pt(u.x + u.w, u.y + u.h / 2), pt(x, u.y + u.h / 2), pt(x, y), pt(b.x, y)];
}

function drawWires(k: Kit, f: Frame, L: Layout): void {
    const s = f.s;
    USERS.forEach((_, i) => {
        const on = f.step === 0 ? 0 : f.step > 1 ? 1 : ramp(f.T, s[1] + T1.at + i * T1.every, 0.3);
        k.wire(codeToUser(L, i), { flow: 'req', active: on, alpha: 0.25 + 0.75 * on });
        if (!L.compact || i === 0) k.wire(userToSandbox(L, i), { flow: 'event', active: 0.3, alpha: 0.5 + 0.5 * on });
    });
}

function drawTrips(k: Kit, f: Frame, L: Layout): void {
    const s = f.s;
    const T = f.T;
    USERS.forEach((_, i) => {
        k.flight(codeToUser(L, i), T, s[1] + T1.at + i * T1.every - 0.4, 0.4, 'req', { r: 2.8 });
        k.flight(codeToUser(L, i), T, s[2] + T2.active + i * 0.08, 0.45, 'warn', { r: 2.8 });
    });
    k.flight(userToSandbox(L, 0), T, s[1] + T1.call - 0.4, 0.4, 'event');
    k.flight(userToSandbox(L, 0), T, s[3] + T3.req - 0.4, 0.4, 'event');
}

// ── The utility class ─────────────────────────────────────────
function drawCode(k: Kit, f: Frame, L: Layout): void {
    const b = L.code;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    const v3 = T >= s[2] + T2.active;
    const lines = v3 ? CODE.map(l => l.replace('0.18', '0.12')) : CODE;
    const reveal = f.step === 0 ? typed(T, s[0] + T0.code, 120, Kit.chars(CODE)) : undefined;
    const hl = f.step === 2 && T >= s[2] + T2.save ? 3 : f.step === 1 ? 10 : undefined;
    k.editor(b.x, b.y, b.w, b.h, lines, {
        title: 'utils/Pricing.ts', size: c ? 7.2 : 6.9, lh: c ? 14.4 : 16.2, padY: 9, reveal, cursor: reveal !== undefined && reveal < Kit.chars(CODE),
        hl, hlTone: f.step === 2 ? 'warn' : 'ok', tag: v3 ? 'v3 · active' : 'v2 · active', tagTone: v3 ? 'warn' : 'ok',
    });
}

// ── Its versions ──────────────────────────────────────────────
function drawVersions(k: Kit, f: Frame, L: Layout): void {
    const b = L.versions;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    k.card(b.x, b.y, b.w, b.h, { title: 'Versions', icon: 'code-branch', tone: 'warn', tag: 'one active', glow: pulse(T, s[2] + T2.active, 1.2) });
    const saved = ramp(T, s[2] + T2.save, 0.3);
    const v3 = T >= s[2] + T2.active;
    const rows: [string, string, number, boolean][] = [
        ['v1', 'taxRate 0.2', 1, false],
        ['v2', 'taxRate 0.18', 1, !v3],
        ['v3', 'taxRate 0.12 · new law', saved, v3],
    ];
    const x = b.x + 12;
    const w = b.w - 24;
    rows.forEach(([name, text, a, active], i) => {
        if (a <= 0) return;
        const y = b.y + (c ? 42 : 46) + i * (c ? 20 : 28);
        k.push(a);
        k.rr(x, y - (c ? 8 : 10), w, c ? 16 : 20, 6);
        k.ctx.fillStyle = active ? k.tint(name === 'v3' ? 'warn' : 'ok') : k.pal.row;
        k.ctx.fill();
        k.text(name, x + 10, y, { size: 8.2, weight: 700, mono: true, color: k.pal.text });
        k.text(text, x + 36, y, { size: 7.6, weight: 500, mono: true, color: k.pal.muted, max: w - 110 });
        if (active) k.chip(x + w - k.pillWidth('active', { size: 7.2, icon: 'toggle-on' }) - 6, y, 'active', { size: 7.2, tone: name === 'v3' ? 'warn' : 'ok', icon: 'toggle-on', solid: true });
        k.pop();
    });
    if (!c) {
        const na = f.step >= 2 ? ramp(T, s[2] + T2.spread, 0.4) : 0;
        k.push(0.6 + 0.4 * na);
        k.text('Importers get the active one.', x, b.y + b.h - 34, { size: 7.8, weight: 600, color: na > 0.5 ? k.tone('warn') : k.pal.muted, max: w });
        k.text('Activate an old one to go back.', x, b.y + b.h - 18, { size: 7.8, weight: 500, color: k.pal.muted, max: w });
        k.pop();
    }
}

// ── The code that imports it ──────────────────────────────────
function drawUsers(k: Kit, f: Frame, L: Layout): void {
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    USERS.forEach(([kind, name, icon, tone], i) => {
        const b = L.users[i];
        const on = f.step === 0 ? 0 : f.step > 1 ? 1 : ramp(T, s[1] + T1.at + i * T1.every, 0.3);
        const lit = pulse(T, s[1] + T1.at + i * T1.every, 1) + pulse(T, s[2] + T2.spread + i * 0.08, 1);
        k.push(0.55 + 0.45 * on);
        k.card(b.x, b.y, b.w, b.h, { r: 9, tone, glow: lit });
        const cy = b.y + (c ? b.h / 2 : 20);
        k.badge(b.x + 16, cy, c ? 18 : 20, icon, tone, on > 0.5);
        k.text(kind, b.x + 32, cy - (c ? 0 : 6), { size: 7.4, weight: 700, color: k.pal.muted, max: c ? 70 : b.w - 44 });
        k.text(name, c ? b.x + 110 : b.x + 32, cy + (c ? 0 : 7), { size: 8.2, weight: 700, mono: true, color: k.pal.text, max: c ? 120 : b.w - 44 });
        const v3 = T >= s[2] + T2.spread + i * 0.08;
        if (on > 0) k.chip(b.x + b.w - (c ? 36 : 34), cy, v3 ? 'v3' : 'v2', { size: 7, tone: v3 ? 'warn' : 'ok', mono: true });
        if (!c && on > 0) k.code(b.x + 12, b.y + b.h - 17, ['import * as pricing from \'utils/Pricing\';'], { size: 6.8, onCard: true, max: b.w - 24 });
        k.pop();
    });
}

// ── The sandbox and its initializers ──────────────────────────
function drawSandbox(k: Kit, f: Frame, L: Layout): void {
    const b = L.sandbox;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    const x = b.x + 12;
    const w = b.w - 24;
    k.card(b.x, b.y, b.w, b.h, { title: 'Sandbox', icon: 'cube', tone: 'event', tag: 'process initializers' });
    let y = b.y + (c ? 44 : 48);
    // What starts it : a new sandbox, API Maker starting, a restart
    let state = 'running';
    let tone: Tone = 'ok';
    let runAt: number[] = [];
    let readyAt = -1;
    if (f.step === 3) {
        runAt = T3.init.map(t => s[3] + t);
        readyAt = s[3] + T3.ready;
        state = T < s[3] + T3.start ? 'running' : T < readyAt ? 'new sandbox · starting' : 'ready · takes requests';
        tone = T < readyAt && T >= s[3] + T3.start ? 'warn' : 'ok';
    } else if (f.step === 4) {
        const boot = T < s[4] + T4.restart;
        runAt = boot ? [s[4] + T4.warm - 0.5, s[4] + T4.warm] : [s[4] + T4.again - 0.2, s[4] + T4.again + 0.4];
        readyAt = boot ? s[4] + T4.warm + 0.4 : s[4] + T4.again + 0.8;
        state = boot ? (T < s[4] + T4.warm ? 'API Maker started · warming up' : 'warmed up · ready') : (T < readyAt ? 'restarted · initializing again' : 'ready again');
        tone = T < readyAt ? 'warn' : 'ok';
    }
    if (f.step < 3) {
        k.dot(x + 4, y, 3.2, k.tone('ok'));
        k.text('runs your code', x + 12, y, { size: 8.4, weight: 700, color: k.tone('ok') });
        y += c ? 20 : 24;
        k.text('Every importer gets the class', x, y, { size: 7.8, weight: 500, color: k.pal.muted, max: w });
        k.text('as a module, from its active version.', x, y + 14, { size: 7.8, weight: 500, color: k.pal.muted, max: w });
        if (f.step >= 1) {
            const ca = ramp(T, s[1] + T1.call, 0.3);
            k.push(f.step === 1 ? ca : 1);
            k.code(x, y + (c ? 34 : 40), ['pricing.total(lines)', f.step === 2 && T >= s[2] + T2.spread ? '→ 112  (v3)' : '→ 118  (v2)'], { size: c ? 7.4 : 7.8, lh: 16, onCard: true, max: w });
            k.pop();
        }
        if (!c) drawInitList(k, f, L, b.y + 190, [], -1, true);
        return;
    }
    if (T >= s[f.step] + (f.step === 3 ? T3.start : T4.boot)) {
        if (tone === 'warn') k.spinner(x + 4, y, 4, 'warn');
        else k.dot(x + 4, y, 3.2, k.tone('ok'));
        k.text(state, x + 12, y, { size: 8.4, weight: 700, color: k.tone(tone), max: w - 12 });
    }
    drawInitList(k, f, L, y + (c ? 16 : 22), runAt, readyAt, false);
    if (f.step === 4) {
        const na = ramp(T, s[4] + T4.warm, 0.4);
        const ny = b.y + b.h - (c ? 44 : 58);
        k.push(na);
        k.text('10 s after start, and every 30 min :', x, ny, { size: 7.8, weight: 700, color: k.pal.muted, max: w });
        k.text('sandboxes of accounts with initializers', x, ny + 14, { size: 7.8, weight: 500, color: k.pal.muted, max: w });
        k.text('are created before the first request.', x, ny + 28, { size: 7.8, weight: 500, color: k.pal.muted, max: w });
        k.pop();
    }
}

function drawInitList(k: Kit, f: Frame, L: Layout, y0: number, runAt: number[], readyAt: number, idle: boolean): void {
    const b = L.sandbox;
    const T = f.T;
    const c = L.compact;
    const x = b.x + 12;
    const w = b.w - 24;
    k.text('Initializers, in their order', x, y0, { size: 7.8, weight: 700, color: k.pal.muted });
    INITS.forEach(([name, text], i) => {
        const y = y0 + (c ? 20 : 24) + i * (c ? 32 : 40);
        const running = !idle && runAt.length > 0 && T >= runAt[i] - 0.5 && T < runAt[i];
        const done = !idle && runAt.length > 0 && T >= runAt[i];
        k.rr(x, y - 10, w, c ? 28 : 32, 7);
        k.ctx.fillStyle = running ? k.tint('warn') : done ? k.tint('ok') : k.pal.row;
        k.ctx.fill();
        k.dot(x + 12, y + (c ? 4 : 6), 7, k.tone(done ? 'ok' : 'event'));
        k.text(String(i + 1), x + 12, y + (c ? 4 : 6), { size: 7.6, weight: 700, color: '#ffffff', align: 'center' });
        k.text(name, x + 26, y, { size: 8, weight: 700, mono: true, color: k.pal.text, max: w - 60 });
        k.text(text, x + 26, y + 13, { size: 7.2, weight: 500, color: k.pal.muted, max: w - 60 });
        if (running) k.spinner(x + w - 12, y + 4, 4, 'warn');
        else if (done) k.tick(x + w - 12, y + 4, 11, ramp(T, runAt[i], 0.3), 'ok');
    });
    if (!idle && readyAt >= 0) {
        const ra = span(T, readyAt, readyAt + 99, 0.3, 0);
        if (ra > 0) {
            const y = y0 + (c ? 20 : 24) + INITS.length * (c ? 32 : 40) + 4;
            k.push(ra);
            k.chip(x, y, 'then it takes requests', { size: 7.6, tone: 'ok', icon: 'circle-check', solid: true });
            k.pop();
        }
    }
}
