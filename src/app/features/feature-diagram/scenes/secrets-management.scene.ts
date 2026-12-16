import { Kit, pt } from '../feature-kit';
import { FeatureLog, FeatureScene, Frame, Tone, pulse, ramp, span, typed } from '../feature-scene';

/*
 * Secrets : one encrypted place for every key, read by instances, encryption, API users, sign in and your code.
 *
 *   Secret (TypeScript) ──▶ instances : connectionString = a path in the secret ──▶ database
 *        │                  encryption, API users, SSO, g.sys.system.getSecret
 *        └─ saved : sealed in the browser → compiled → run by API Maker itself → stored AES-encrypted → every cache reset
 *
 * From the backend (models/model-utils/SecretsMUtils, utils/GeneralUtils.getConnectionStringFromInstance, utils/EncryptionUtilsAM,
 * utils/DefaultContentCUtils) and the docs (secrets/secrets.md) : keysCode arrives inside the encrypted channel of the admin panel, is
 * compiled from TypeScript and run by the server itself, with no sandbox (api_maker_be_rust : settings run in QuickJS, README
 * « Settings are TypeScript ») ; keys, keysCode, keysCodeJS and keysCodeMap are stored encrypted with the
 * database secret. After a save, all internal and external Redis caches are reset. An instance keeps the path of its connection string
 * in the secret ; a request uses the default secret, and code reads another one by its name (getSecret(keys, fromSecretName)). Secrets
 * are not pushed to Git.
 */

interface Box { x: number; y: number; w: number; h: number; }

interface Layout {
    compact: boolean;
    editor: Box;
    stored: Box;
    view: Box;
}

const WIDE: Layout = {
    compact: false,
    editor: { x: 16, y: 14, w: 300, h: 270 },
    stored: { x: 16, y: 296, w: 300, h: 120 },
    view: { x: 332, y: 14, w: 412, h: 402 },
};

const COMPACT: Layout = {
    compact: true,
    editor: { x: 12, y: 10, w: 356, h: 262 },
    stored: { x: 12, y: 616, w: 356, h: 112 },
    view: { x: 12, y: 284, w: 356, h: 320 },
};

const HOST = '10.0.0.5';
const HOST_NEW = '10.0.0.8';
const PG_LINE = 9;

function secretCode(host: string): string[] {
    return [
        'import * as T from \'types\';',
        '',
        'let Secret: T.ISecretType | any = {',
        '    common: <T.ISecretTypeCommon>{',
        '        encryptionAlgorithm: \'AES\',',
        '        secret: \'1eaa••••-••••\',',
        '        hashingAlgorithm: \'SHA256\',',
        '        nonce: \'8549••••-••••\',',
        '        connectionString: {',
        `            postgresql: 'postgresql://app:••••@${host}',`,
        '        },',
        '    },',
        '    stripe: { secretKey: \'sk_live_••••\' },',
        '};',
        'module.exports = Secret;',
    ];
}

// ── The story, as times from the start of each step ──────────
const T1 = { save: 0.3, stages: 0.8, every: 0.55, stored: 3.8 };
const T2 = { path: 0.6, lookup: 1.4, value: 2.0, connect: 2.7 };
const T3 = { req1: 0.8, req2: 2.6 };
const T4 = { edit: 0.3, save: 1.5, reset: 2.1, req: 3.1, connect: 3.8 };

export const SECRETS_MANAGEMENT: FeatureScene = {
    id: 'secrets-management',
    aria: 'Diagram of API Maker secrets: a secret is TypeScript code with the encryption and hashing keys, database connection strings and '
        + 'keys of other services. It is sent encrypted from the browser, compiled, run by API Maker itself and stored encrypted with the database '
        + 'secret. Instances keep only the path of their connection string in the secret. Each environment has its own secret, every request '
        + 'uses the default one and your code can read another one by its name. After a change is saved every cache is reset, so the next '
        + 'request already connects with the new value.',
    wide: [760, 430],
    compact: [380, 740],
    steps: [
        {
            label: 'One place',
            icon: 'fa-key',
            title: 'Every key in one secret.',
            text: 'A secret is TypeScript: encryption and hashing keys, database connection strings, sign in settings, keys of Stripe or any service. Your code reads them with getSecret.',
            duration: 5.5,
            stillAt: 5,
        },
        {
            label: 'Encrypted',
            icon: 'fa-lock',
            title: 'Encrypted on the way and at rest.',
            text: 'The browser sends it encrypted. API Maker compiles it, runs it itself to get the keys, with no sandbox, and stores all of it encrypted with the database secret.',
            duration: 5.5,
            stillAt: 5,
        },
        {
            label: 'Instances',
            icon: 'fa-database',
            title: 'Instances keep a path, not the password.',
            text: 'The connection string of an instance is a path in the secret. API Maker reads the value from the secret when it connects.',
            duration: 5,
            stillAt: 4.5,
        },
        {
            label: 'Environments',
            icon: 'fa-layer-group',
            title: 'One secret per environment.',
            text: 'DEV, QA, UAT and PROD get their own secret, and every developer too. Every request uses the default one, and your code can read another one by its name. Secrets never go to Git.',
            duration: 5.5,
            stillAt: 5,
        },
        {
            label: 'Live change',
            icon: 'fa-bolt',
            title: 'Change it, it applies at once.',
            text: 'Saving a secret resets every cache. The next request already uses the new connection string or key: no restart, no deployment.',
            duration: 5.5,
            stillAt: 5,
        },
    ],
    legend: [['cache', 'Secret'], ['write', 'Encrypted'], ['res', 'Database'], ['ok', 'Applied']],
    metrics: [
        { label: 'Secrets', unit: 'DEV · QA · PROD', initial: '3', value: () => '3' },
        { label: 'Stored', unit: 'encrypted', initial: 'AES', value: () => 'AES' },
        { label: 'Requests use', unit: 'the default secret', initial: 'DEV', value: () => 'DEV' },
        { label: 'Restarts', unit: 'after a change', initial: '0', value: () => '0' },
    ],
    logs: (s: number[]): FeatureLog[] => [
        { at: s[0] + 2.4, text: 'secret DEV · keys, connection strings, stripe', tone: 'cache' },
        { at: s[1] + T1.save, text: 'keysCode sent AES-encrypted from the browser', tone: 'write' },
        { at: s[1] + T1.stored, text: 'compiled · run in the sandbox · stored encrypted', tone: 'write' },
        { at: s[2] + T2.lookup, text: 'instance shop · common.connectionString.postgresql', tone: 'cache' },
        { at: s[2] + T2.connect, text: `connected · postgresql://app:••••@${HOST}`, tone: 'res' },
        { at: s[3] + T3.req1, text: `request · default secret DEV · ${HOST}`, tone: 'info' },
        { at: s[3] + T3.req2, text: 'code · getSecret(…, \'PROD\') · 10.2.0.9', tone: 'cache' },
        { at: s[4] + T4.reset, text: 'saved · every Redis cache reset', tone: 'warn' },
        { at: s[4] + T4.connect, text: `next request · ${HOST_NEW} · 200`, tone: 'ok' },
    ],
    draw,
};

function host(f: Frame): string {
    const t0 = f.s[4] + T4.edit;
    if (f.T < t0) return HOST;
    // '5' erased, '8' typed
    return f.T < t0 + 0.4 ? '10.0.0.' : f.T < t0 + 0.7 ? HOST.slice(0, 7) : HOST_NEW;
}

function draw(k: Kit, f: Frame): void {
    const L = f.compact ? COMPACT : WIDE;
    drawEditor(k, f, L);
    drawStored(k, f, L);
    // The view of the step, and the one before it fading out
    const t0 = f.s[f.step];
    const a = ramp(f.T, t0, 0.45);
    if (f.step > 0 && a < 1) {
        k.push(1 - a);
        drawView(k, f, L, f.step - 1);
        k.pop();
    }
    k.push(a);
    drawView(k, f, L, f.step);
    k.pop();
}

function drawView(k: Kit, f: Frame, L: Layout, step: number): void {
    if (step === 0) drawUsers(k, f, L);
    else if (step === 1) drawSave(k, f, L);
    else if (step === 2) drawInstance(k, f, L);
    else if (step === 3) drawEnvironments(k, f, L);
    else drawLive(k, f, L);
}

// ── The secret ────────────────────────────────────────────────
function drawEditor(k: Kit, f: Frame, L: Layout): void {
    const b = L.editor;
    const s = f.s;
    const T = f.T;
    const lines = secretCode(host(f));
    const total = Kit.chars(secretCode(HOST));
    const reveal = typed(T, s[0] + 0.2, 220, total);
    const editing = T >= s[4] + T4.edit && T < s[4] + T4.save;
    let hl: number | undefined;
    let hlTone: Tone = 'cache';
    if (f.step === 0) {
        const lit = [[4, 1.8], [8, 2.3], [12, 2.8]].filter(([, t]) => T >= s[0] + t);
        if (lit.length) hl = lit[lit.length - 1][0];
    } else if (f.step === 2 && T >= s[2] + T2.lookup) hl = PG_LINE;
    else if (f.step === 4 && T >= s[4] + T4.edit) {
        hl = PG_LINE;
        hlTone = 'write';
    }
    k.editor(b.x, b.y, b.w, b.h, lines, {
        title: 'secret · DEV', size: 7.2, lh: L.compact ? 14.4 : 14.8, padY: 8, reveal: reveal >= total ? Kit.chars(lines) : reveal,
        cursor: (f.step === 0 && reveal < total) || editing, hl, hlTone,
        tag: T >= s[4] + T4.save ? 'saved · live' : 'default', tagTone: T >= s[4] + T4.save ? 'ok' : 'cache',
    });
    for (const t of [s[1] + T1.save - 0.2, s[4] + T4.save - 0.2]) {
        const a = span(T, t, t + 1.3, 0.2, 0.4);
        if (a > 0) k.toast(b.x + b.w - 60, b.y + b.h - 22, 'ctrl + s', 'ok', a, { icon: 'floppy-disk', size: 8.4 });
    }
}

// ── How it is stored ──────────────────────────────────────────
function drawStored(k: Kit, f: Frame, L: Layout): void {
    const b = L.stored;
    const s = f.s;
    const T = f.T;
    const a = ramp(T, s[0] + 0.6, 0.4);
    if (a <= 0) return;
    k.push(a);
    const glow = pulse(T, s[1] + T1.stored, 1.2) + pulse(T, s[4] + T4.save + 0.3, 1);
    k.card(b.x, b.y, b.w, b.h, { title: 'secrets', logo: 'mongodb', tone: 'write', tag: 'stored encrypted', glow });
    const fields: [string, string][] = [
        ['keys', '9f3c1a7e5b20d4c8e1f7…'],
        ['keysCode', '4be07c19a3d5f28e6c90…'],
        ['keysCodeJS', 'c2d9e41f07ab3856d1e4…'],
        ['keysCodeMap', '71a5f0c3e98b2d64fa17…'],
    ];
    const shown = T >= s[1] + T1.stored - 0.4;
    fields.forEach(([name, hex], i) => {
        const y = b.y + (L.compact ? 40 : 42) + i * (L.compact ? 17 : 18);
        k.text(`${name} :`, b.x + 12, y, { size: 8, weight: 600, mono: true, color: k.pal.text });
        const value = shown ? hex.slice(0, typed(T, s[1] + T1.stored - 0.4 + i * 0.12, 60, hex.length)) : '—';
        k.text(value, b.x + 104, y, { size: 8, weight: 500, mono: true, color: shown ? k.tone('write') : k.pal.muted, max: b.w - 116 });
    });
    k.pop();
}

// ── Step 1 : what reads the secret ────────────────────────────
function drawUsers(k: Kit, f: Frame, L: Layout): void {
    const R = L.view;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    const rows: [string, string, string, Tone][] = [
        ['Instances', 'connection strings · common.connectionString.*', 'database', 'res'],
        ['Encryption and hashing', 'common.encryptionAlgorithm · secret · nonce', 'lock', 'write'],
        ['API users', 'passwords · common.apiUserPasswords', 'users', 'info'],
        ['Sign in providers', 'common.authProviders · Google, Azure, AWS…', 'user-shield', 'b'],
        ['Your code', 'await g.sys.system.getSecret(\'stripe.secretKey\')', 'code', 'event'],
    ];
    const rowH = c ? 52 : 62;
    const gap = c ? 6 : 8;
    rows.forEach(([title, detail, icon, tone], i) => {
        const y = R.y + i * (rowH + gap);
        const a = ramp(T, s[0] + 1.2 + i * 0.3, 0.35);
        if (a <= 0) return;
        k.push(a);
        if (!c) {
            const e = L.editor;
            const wy = y + rowH / 2;
            k.wire([pt(e.x + e.w, Math.min(Math.max(wy, e.y + 30), e.y + e.h - 20)), pt(e.x + e.w + 8, Math.min(Math.max(wy, e.y + 30), e.y + e.h - 20)), pt(e.x + e.w + 8, wy), pt(R.x, wy)], { flow: tone, active: 0.5 });
        }
        k.card(R.x, y, R.w, rowH, { r: 10, tone, glow: pulse(T, s[0] + 1.2 + i * 0.3, 1) });
        k.badge(R.x + 24, y + rowH / 2, 26, icon, tone);
        k.text(title, R.x + 46, y + rowH / 2 - 9, { size: 9.6, weight: 700, max: R.w - 60 });
        k.text(detail, R.x + 46, y + rowH / 2 + 9, { size: c ? 7.6 : 8, weight: 500, mono: true, color: k.pal.muted, max: R.w - 60 });
        k.pop();
    });
}

// ── Step 2 : the way to the database, encrypted ───────────────
function drawSave(k: Kit, f: Frame, L: Layout): void {
    const R = L.view;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    const stages: [string, string, string, Tone][] = [
        ['In the browser', 'sealed in the encrypted channel', 'lock', 'write'],
        ['API Maker opens it', 'keysCode : TypeScript', 'lock-open', 'info'],
        ['Compiled', 'TypeScript → JavaScript', 'code', 'info'],
        ['Run by API Maker itself', '→ { common: {…}, stripe: {…} }', 'microchip', 'cache'],
        ['Stored encrypted', 'AES with the database secret', 'database', 'write'],
    ];
    const rowH = c ? 46 : 58;
    const gap = c ? 10 : 18;
    const x = R.x + (c ? 0 : 20);
    const w = R.w - (c ? 0 : 40);
    stages.forEach(([title, detail, icon, tone], i) => {
        const y = R.y + i * (rowH + gap);
        const t = s[1] + T1.stages + i * T1.every;
        const on = ramp(T, t, 0.3);
        k.push(0.35 + 0.65 * on);
        k.card(x, y, w, rowH, { r: 10, tone, glow: pulse(T, t, 0.9) });
        k.badge(x + 24, y + rowH / 2, 26, icon, tone, on > 0.5);
        k.text(title, x + 46, y + rowH / 2 - 8, { size: 9.4, weight: 700, max: w - 60 });
        k.text(detail, x + 46, y + rowH / 2 + 9, { size: 8, weight: 500, mono: true, color: k.pal.muted, max: w - 60 });
        k.pop();
        if (i < stages.length - 1) {
            const pts = [pt(x + 24, y + rowH), pt(x + 24, y + rowH + gap)];
            k.wire(pts, { flow: 'write', active: on, arrow: !c });
            k.flight(pts, T, t + 0.25, 0.3, 'write', { r: 2.6 });
        }
    });
}

// ── Step 3 : an instance reads its connection string ──────────
function drawInstance(k: Kit, f: Frame, L: Layout): void {
    const R = L.view;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    // The instance : its connection string is a path
    const ih = c ? 96 : 112;
    k.card(R.x, R.y, R.w, ih, { title: 'Instance · shop', logo: 'postgresql', tone: 'res', tag: 'PostgreSQL' });
    k.code(R.x + 12, R.y + 40, [
        'name: \'shop\',',
        'connectionString:',
        '    \'common.connectionString.postgresql\',',
    ], { size: c ? 7.6 : 8.2, lh: c ? 14 : 16, onCard: true, hl: T >= s[2] + T2.path ? 2 : undefined, hlTone: 'cache', max: R.w - 24 });
    // Looked up in the secret of the request
    const y1 = R.y + ih + (c ? 22 : 30);
    const la = ramp(T, s[2] + T2.lookup, 0.35);
    k.push(la);
    k.icon('magnifying-glass', R.x + 16, y1, 10, k.tone('cache'));
    k.text('read in the secret of the request :', R.x + 32, y1, { size: 8.8, weight: 600, color: k.pal.muted, max: R.w - 40 });
    k.chip(R.x + 32, y1 + 22, 'secret · DEV (default)', { size: 8, tone: 'cache', icon: 'key' });
    k.pop();
    const y2 = y1 + (c ? 52 : 62);
    const va = ramp(T, s[2] + T2.value, 0.35);
    if (va > 0) {
        k.push(va);
        k.text('value :', R.x + 16, y2, { size: 8.8, weight: 600, color: k.pal.muted });
        k.chip(R.x + 62, y2, `postgresql://app:••••@${HOST}`, { size: 8, tone: 'res', mono: true });
        k.pop();
    }
    // Connected
    const y3 = y2 + (c ? 40 : 52);
    const ca = ramp(T, s[2] + T2.connect, 0.35);
    if (ca > 0) {
        k.push(ca);
        const dx = R.x + R.w / 2;
        k.wire([pt(dx, y2 + 14), pt(dx, y3 - 4)], { flow: 'res', active: 0.8, arrow: true });
        k.card(R.x + (c ? 60 : 100), y3, R.w - (c ? 120 : 200), c ? 44 : 52, { r: 10, tone: 'res', glow: pulse(T, s[2] + T2.connect, 1) });
        k.logoBadge(R.x + (c ? 84 : 124), y3 + (c ? 22 : 26), 22, 'postgresql');
        k.text('dev database', R.x + (c ? 102 : 144), y3 + (c ? 15 : 18), { size: 9.2, weight: 700 });
        k.text(`${HOST}:5432 · connected`, R.x + (c ? 102 : 144), y3 + (c ? 31 : 36), { size: 8, weight: 600, mono: true, color: k.tone('ok') });
        k.pop();
    }
    if (!c) {
        const na = ramp(T, s[2] + T2.connect + 0.8, 0.4);
        k.push(na);
        k.text('No password in the instance, in Git or in the code.', R.x + R.w / 2, R.y + R.h - 12, { size: 8.6, weight: 600, align: 'center', color: k.pal.muted });
        k.pop();
    }
}

// ── Step 4 : one secret per environment ───────────────────────
function drawEnvironments(k: Kit, f: Frame, L: Layout): void {
    const R = L.view;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    const envs: [string, string, string, Tone][] = [['DEV', 'default', HOST, 'info'], ['QA', '', '10.1.0.5', 'b'], ['PROD', '', '10.2.0.9', 'bad']];
    const cw = (R.w - 16) / 3;
    const ch = c ? 64 : 72;
    const useProd = T >= s[3] + T3.req2;
    envs.forEach(([name, note, ip, tone], i) => {
        const x = R.x + i * (cw + 8);
        const used = (i === 0 && T >= s[3] + T3.req1 && !useProd) || (i === 2 && useProd);
        k.card(x, R.y, cw, ch, { r: 10, tone, glow: used ? 1 : 0 });
        k.icon('key', x + 16, R.y + 18, 10, k.tone(tone));
        const tw = k.text(c ? name : `secret · ${name}`, x + 28, R.y + 18, { size: 9, weight: 700, max: cw - 36 });
        if (note) k.text(note, x + cw - 10, R.y + 18, { size: 7.6, weight: 600, mono: true, color: k.pal.muted, align: 'right', max: cw - 46 - tw });
        k.text('postgresql :', x + 12, R.y + 40, { size: 7.8, weight: 600, mono: true, color: k.pal.muted });
        k.text(ip, x + 12, R.y + 56, { size: c ? 8 : 8.6, weight: 700, mono: true, color: k.tone(tone), max: cw - 20 });
    });
    // A request uses the default secret ; code names another one
    const reqs: [string | null, string, number, number][] = [
        ['GET …/shop/main/products', 'every request → the default secret', s[3] + T3.req1, 0],
        [null, 'your code names another secret', s[3] + T3.req2, 2],
    ];
    reqs.forEach(([path, note, t, env], i) => {
        const y = R.y + ch + (c ? 26 : 34) + i * (c ? 62 : 74);
        const a = ramp(T, t - 0.3, 0.3);
        if (a <= 0) return;
        k.push(a);
        if (path) k.request(R.x, y, 'GET', path.slice(4), { size: 8 });
        else k.chip(R.x, y, 'getSecret(\'common.connectionString.postgresql\', \'PROD\')', { size: c ? 7.4 : 8, tone: 'cache', mono: true });
        k.text(note, R.x + 8, y + 22, { size: 8.2, weight: 600, color: k.pal.muted, max: R.w - 16 });
        const ra = ramp(T, t + 0.5, 0.3);
        k.push(ra);
        const ip = envs[env][2];
        k.text(`→ secret · ${envs[env][0]} → ${ip}`, R.x + 8, y + 40, { size: 8.4, weight: 700, mono: true, color: k.tone(envs[env][3]), max: R.w - 16 });
        k.pop();
        k.pop();
    });
    // The database behind each secret
    const dy = R.y + ch + (c ? 26 : 34) + 2 * (c ? 62 : 74) - (c ? 2 : 2);
    const dh = c ? 40 : 52;
    envs.forEach(([name, , ip, tone], i) => {
        const x = R.x + i * (cw + 8);
        const t = i === 0 ? s[3] + T3.req1 + 0.5 : Infinity; // the request connects ; the code only reads a value.
        const used = i === 0 && T >= t;
        k.push(used ? 1 : 0.55);
        k.card(x, dy, cw, dh, { r: 10, tone: 'res', glow: used ? 1 : 0 });
        k.logoBadge(x + 18, dy + dh / 2, c ? 18 : 22, 'postgresql');
        k.text(`${name.toLowerCase()} database`, x + (c ? 32 : 36), dy + dh / 2 - (c ? 6 : 8), { size: c ? 7.8 : 8.8, weight: 700, max: cw - (c ? 38 : 44) });
        k.text(ip, x + (c ? 32 : 36), dy + dh / 2 + (c ? 7 : 9), { size: c ? 7.4 : 8, weight: 600, mono: true, color: k.tone(tone), max: cw - (c ? 38 : 44) });
        k.pop();
        if (t !== Infinity) k.ring(x, dy, cw, dh, T - t, 'res', { dur: 0.7, grow: 3, r: 10 });
    });
    // Per developer, never in Git
    const na = ramp(T, s[3] + T3.req2 + 1, 0.4);
    if (na > 0) {
        k.push(na);
        const y = R.y + R.h - (c ? 22 : 26);
        let x = R.x;
        x += k.chip(x, y, 'each developer has own secrets', { size: 8, tone: 'info', icon: 'user' }) + 8;
        if (!c) k.chip(x, y, 'secrets are not pushed to Git', { size: 8, tone: 'warn', icon: 'code-branch' });
        else k.chip(R.x, y + 22, 'secrets are not pushed to Git', { size: 8, tone: 'warn', icon: 'code-branch' });
        k.pop();
    }
}

// ── Step 5 : saved, caches reset, the next request ────────────
function drawLive(k: Kit, f: Frame, L: Layout): void {
    const R = L.view;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    const rows: [string, string, string, Tone, number][] = [
        ['Edit', `postgresql host : ${HOST} → ${HOST_NEW}`, 'pen-to-square', 'write', s[4] + T4.edit],
        ['Save', 'encrypted, compiled, stored', 'floppy-disk', 'write', s[4] + T4.save],
        ['Every cache reset', 'Redis : internal and external', 'arrows-rotate', 'warn', s[4] + T4.reset],
        ['Next request', 'GET …/shop/main/products', 'paper-plane', 'req', s[4] + T4.req],
        ['Connected', `postgresql://app:••••@${HOST_NEW} · 200`, 'circle-check', 'ok', s[4] + T4.connect],
    ];
    const rowH = c ? 46 : 58;
    const gap = c ? 10 : 18;
    const x = R.x + (c ? 0 : 20);
    const w = R.w - (c ? 0 : 40);
    rows.forEach(([title, detail, icon, tone, t], i) => {
        const y = R.y + i * (rowH + gap);
        const on = ramp(T, t, 0.3);
        k.push(0.35 + 0.65 * on);
        k.card(x, y, w, rowH, { r: 10, tone, glow: pulse(T, t, 0.9) });
        k.badge(x + 24, y + rowH / 2, 26, icon, tone, on > 0.5);
        k.text(title, x + 46, y + rowH / 2 - 8, { size: 9.4, weight: 700, max: w - 60 });
        k.text(detail, x + 46, y + rowH / 2 + 9, { size: 8, weight: 500, mono: true, color: k.pal.muted, max: w - 60 });
        k.pop();
        if (i < rows.length - 1) {
            const pts = [pt(x + 24, y + rowH), pt(x + 24, y + rowH + gap)];
            k.wire(pts, { flow: tone, active: on, arrow: !c });
            k.flight(pts, T, (rows[i + 1][4]) - 0.3, 0.3, rows[i + 1][3], { r: 2.6 });
        }
    });
    const na = ramp(T, s[4] + T4.connect + 0.5, 0.4);
    if (na > 0) {
        k.push(na);
        const cx = c ? x : x + w - k.pillWidth('no restart · no deployment', { size: 8.2, icon: 'bolt' });
        k.chip(cx, R.y + R.h - 12, 'no restart · no deployment', { size: 8.2, tone: 'ok', icon: 'bolt', solid: true });
        k.pop();
    }
}
