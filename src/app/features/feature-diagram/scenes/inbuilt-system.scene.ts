import { Kit, Pt, pt } from '../feature-kit';
import { FeatureLog, FeatureScene, Frame, Tone, pulse, ramp, typed } from '../feature-scene';

/*
 * Inbuilt system APIs : 22 ready tools, as REST APIs and in code through g.sys (the table of am-core/src/system/mod.rs of the
 * open source API Maker). The diagram draws 19 of them in six groups ; the three APIs of indexes are named in its first step.
 *
 *   Encryption ─────┐                    ┌───── Data validation
 *   Secret & Redis ─┼─ API Maker (g.sys) ─┼───── Events
 *   Cache reset ────┘   code · results    └───── Utility
 *
 * From the backend (controllers/utils/SystemApiCUtils, sutils/SysGlobal, utils/EncryptionUtils, utils/ErrorUtils, utils/TU,
 * utils/EventUtils) and the docs (examples/sys/system, examples/sys/cache) : POST /api/system-api/<api path>/<name>, with pre and post
 * hooks ; in code g.sys.system.encrypt(data, algorithm?, pass?) / decrypt / hash / getSecret(path) / getToken / callExternalApi /
 * emitEvent(name, data, listeners) / isValidDataFor… and g.sys.cache.setKey(key, value, ttl) / getKey / removeKey / resetCacheDB /
 * resetCacheCustomApis(name). encrypt : JSON of the data with crypto-js, algorithm and key from common.encryptionAlgorithm /
 * common.secret of the Secret (AES by default, RC4, TRIPLEDES) ; hash : HMAC SHA-256 in hex with common.nonce. The values shown were
 * computed that way (key 'your-secret'). isValidDataForTable runs the validation of a save and returns its errors
 * (ErrorUtils.required = AM_00001, ErrorUtils.min = AM_00002). resetCache… return the number of Redis keys removed. emitEvent with a
 * list of listeners runs only those listeners.
 */

interface Box { x: number; y: number; w: number; h: number; }

interface Layout {
    compact: boolean;
    groups: Box[];
    core: Box;
    editor: Box;
    result: Box;
    note: Box | null;
}

const WIDE: Layout = {
    compact: false,
    groups: [
        { x: 16, y: 14, w: 204, h: 107 },
        { x: 16, y: 143, w: 204, h: 128 },
        { x: 16, y: 294, w: 204, h: 107 },
        { x: 540, y: 14, w: 204, h: 86 },
        { x: 540, y: 133, w: 204, h: 86 },
        { x: 540, y: 252, w: 204, h: 149 },
    ],
    core: { x: 236, y: 14, w: 288, h: 58 },
    editor: { x: 236, y: 84, w: 288, h: 160 },
    result: { x: 236, y: 256, w: 288, h: 145 },
    note: null, // the five APIs of Utility take its room
};

const COMPACT: Layout = {
    compact: true,
    groups: [0, 1, 2, 3, 4, 5].map(i => ({ x: 12 + i * 60, y: 10, w: 56, h: 66 })),
    core: { x: 12, y: 100, w: 356, h: 50 },
    editor: { x: 12, y: 162, w: 356, h: 146 },
    result: { x: 12, y: 320, w: 356, h: 150 },
    note: null,
};

interface Group { name: string; short: string; icon: string; tone: Tone; apis: string[]; }

// 19 of the 22 system APIs, in 6 groups
const GROUPS: Group[] = [
    { name: 'Encryption', short: 'Crypto', icon: 'lock', tone: 'write', apis: ['Encrypt data', 'Decrypt data', 'Hash data'] },
    { name: 'Secret & Redis', short: 'Secret', icon: 'key', tone: 'cache', apis: ['Get secret', 'Get redis key', 'Set redis key', 'Remove redis key'] },
    { name: 'Cache reset', short: 'Cache', icon: 'broom', tone: 'c', apis: ['Reset database cache', 'Reset custom API cache', 'Reset system API cache'] },
    { name: 'Data validation', short: 'Validate', icon: 'shield-halved', tone: 'ok', apis: ['Valid data for table', 'Valid data for custom API'] },
    { name: 'Events', short: 'Events', icon: 'tower-broadcast', tone: 'event', apis: ['Emit event', 'Emit event WS'] },
    { name: 'Utility', short: 'Utility', icon: 'toolbox', tone: 'info', apis: ['Get token', 'Call external API', 'Get table meta', 'Execute plain query', 'Valid connection string'] },
];

// One result of a step : the API called (group, row), the line of code calling it, what comes back
interface Result {
    group: number;
    row: number;
    line: number;
    call: boolean;   // a new call : a packet goes to the group and back
    label: string;
    value: string;
    tone: Tone;
    mono?: boolean;
}

interface Demo { title: string; code: string[]; results: Result[]; }

const DEMOS: Demo[] = [
    {
        title: 'two ways to call',
        code: [
            '// REST, from any client',
            'POST /api/system-api/admin/encrypt-data',
            '',
            '// in code, with g',
            'await g.sys.system.encrypt(data);',
            'await g.sys.cache.getKey(\'otp:42\');',
        ],
        results: [],
    },
    {
        title: 'custom API · code',
        code: [
            'const card = \'4111 1111 1111 1111\';',
            'const enc = await g.sys.system.encrypt(card);',
            'const dec = await g.sys.system.decrypt(enc);',
            'const sig = await g.sys.system.hash(card);',
            '',
            '// from your Secret : common.encryptionAlgorithm',
            '// and common.secret, common.nonce for the hash',
        ],
        results: [
            { group: 0, row: 0, line: 1, call: true, label: 'enc · AES', value: 'U2FsdGVkX18b01upw1YfXIIFElr1U372NAohNk3m8wtjknEGUQEduQprjP+2LL12', tone: 'write', mono: true },
            { group: 0, row: 1, line: 2, call: true, label: 'dec · back to the data', value: '4111 1111 1111 1111', tone: 'ok', mono: true },
            { group: 0, row: 2, line: 3, call: true, label: 'sig · HMAC SHA-256, one way', value: 'e18a2a575b63271dbe1de45a4931623aad4a45da6234585f9ad89c5389693e57', tone: 'info', mono: true },
        ],
    },
    {
        title: 'custom API · code',
        code: [
            'const key = await g.sys.system',
            '    .getSecret(\'stripe.secretKey\');',
            'await g.sys.cache.setKey(\'otp:42\', \'815032\', 300);',
            'const otp = await g.sys.cache.getKey(\'otp:42\');',
            'await g.sys.cache.removeKey(\'otp:42\');',
        ],
        results: [
            { group: 1, row: 0, line: 1, call: true, label: 'key · from the encrypted Secret', value: 'sk_live_••••••••••••', tone: 'cache', mono: true },
            { group: 1, row: 2, line: 2, call: true, label: 'Redis · otp:42', value: '815032 · expires in 300 s', tone: 'cache', mono: true },
            { group: 1, row: 1, line: 3, call: true, label: 'otp', value: '815032', tone: 'ok', mono: true },
            { group: 1, row: 3, line: 4, call: true, label: 'removeKey', value: 'true · otp:42 is gone', tone: 'bad', mono: true },
        ],
    },
    {
        title: 'custom API · code',
        code: [
            'await g.sys.cache.resetCacheDB({ instance: \'shop\',',
            '    database: \'main\', collection: \'products\' });',
            '',
            'await g.sys.cache.resetCacheCustomApis(\'order-total\');',
        ],
        results: [
            { group: 2, row: 0, line: 1, call: true, label: 'resetCacheDB · shop.main.products', value: '12 · Redis keys removed', tone: 'c', mono: true },
            { group: 2, row: 1, line: 3, call: true, label: 'resetCacheCustomApis · order-total', value: '3 · Redis keys removed', tone: 'c', mono: true },
        ],
    },
    {
        title: 'custom API · code',
        code: [
            '// products : name required, price min 0',
            'const errors = await g.sys.system',
            '    .isValidDataForTable({',
            '        instance: \'shop\', database: \'main\',',
            '        collection: \'products\',',
            '        data: { name: \'\', price: -5 } });',
        ],
        results: [
            { group: 3, row: 0, line: 2, call: true, label: 'name', value: 'Please provide valid \'name\' field with type \'string\'.', tone: 'bad' },
            { group: 3, row: 0, line: 5, call: false, label: 'price', value: 'Please provide minimum \'0\' for \'price\' field.', tone: 'bad' },
            { group: 3, row: 0, line: 5, call: false, label: 'saved', value: 'nothing : it only checks', tone: 'ok' },
        ],
    },
    {
        title: 'custom API · code',
        code: [
            'await g.sys.system.emitEvent(\'order-paid\',',
            '    order, [\'send-receipt\']);',
            'const { token } = await g.sys.system.getToken({',
            '    authTokenType: \'AM\', authTokenAM: { u, p } });',
            'const [rates] = await g.sys.system',
            '    .callExternalApi([{ url, method: \'GET\' }]);',
        ],
        results: [
            { group: 4, row: 0, line: 0, call: true, label: 'emitEvent · order-paid', value: 'only the listener send-receipt runs', tone: 'event' },
            { group: 5, row: 0, line: 2, call: true, label: 'getToken', value: '{ token: \'eyJhbGciOi…\', refresh_token, … }', tone: 'info', mono: true },
            { group: 5, row: 1, line: 5, call: true, label: 'callExternalApi', value: '[ response of each call ]', tone: 'info', mono: true },
        ],
    },
];

// Places where g.sys is there, as their code templates show : main(g: T.IAMGlobal)
const PLACES = ['custom APIs', 'pre & post hooks', 'event listeners', 'schedulers', 'DB migrations', 'test cases'];

const CPS = 220;         // code typed, characters per second
const FIRST = 1.5;       // first result of a step
const EVERY = 0.95;      // between two results
const TRIP = 0.62;       // packet to the group and back, before its result

export const INBUILT_SYSTEM: FeatureScene = {
    id: 'inbuilt-system',
    aria: 'Diagram of the inbuilt system APIs of API Maker: 22 APIs, drawn in six groups, encryption, secret and Redis, cache reset, '
        + 'data validation, events and utility, next to the APIs of indexes. Each is a REST API under /api/system-api and a function of g.sys in code. The diagram encrypts a '
        + 'card number with AES, decrypts it and hashes it with HMAC SHA-256, reads a key of the Secret, sets, reads and removes a Redis key '
        + 'with a TTL, resets the cache of a table and of a custom API, checks data against the schema of a table without saving it, emits '
        + 'an event, gets a token and calls an external API.',
    wide: [760, 430],
    compact: [380, 482],
    steps: [
        {
            label: 'Toolbox',
            icon: 'fa-toolbox',
            title: '22 system APIs, ready to use.',
            text: 'Encryption, secrets and Redis, cache reset, data validation, events and utilities, plus the APIs of indexes. Call them as REST APIs, or with g.sys in your code.',
            duration: 5.5,
            stillAt: 4.8,
        },
        {
            label: 'Encrypt',
            icon: 'fa-lock',
            title: 'Encrypt, decrypt and hash, one line each.',
            text: 'AES, with the key of your Secret, or a key of your own. The hash is an HMAC SHA-256, it can not be reversed.',
            duration: 6,
            stillAt: 5.3,
        },
        {
            label: 'Secret & Redis',
            icon: 'fa-key',
            title: 'Secrets and Redis at hand.',
            text: 'Read any key of your encrypted Secret. Set, read and remove Redis keys with a TTL: OTPs, sessions, locks.',
            duration: 7,
            stillAt: 6.3,
        },
        {
            label: 'Cache reset',
            icon: 'fa-broom',
            title: 'Reset a cache when your logic needs it.',
            text: 'The cache of a table, of a custom API or of the system APIs. You get back how many Redis keys were removed.',
            duration: 5,
            stillAt: 4.3,
        },
        {
            label: 'Validate',
            icon: 'fa-shield-halved',
            title: 'Check data without saving it.',
            text: 'The validation of a save runs against the schema of a table or of a custom API, and every error comes back.',
            duration: 5.5,
            stillAt: 4.8,
        },
        {
            label: 'Events & utility',
            icon: 'fa-tower-broadcast',
            title: 'Events, tokens and external APIs.',
            text: 'Emit events to their listeners or to WebSockets, get tokens for your users, call external APIs in parallel or in sequence.',
            duration: 5.5,
            stillAt: 4.8,
        },
    ],
    legend: [['req', 'Call'], ['ok', 'Result'], ['cache', 'Secret / Redis'], ['bad', 'Error']],
    metrics: [
        { label: 'System APIs', unit: 'ready', initial: '22', value: () => '22' },
        { label: 'Groups', unit: 'of tools', initial: '6', value: () => '6' },
        { label: 'Ways to call', unit: 'REST · g.sys', initial: '2', value: () => '2' },
        { label: 'Calls', unit: 'in this tour', initial: '0', value: f => String(callsMade(f)) },
    ],
    logs: (s: number[]): FeatureLog[] => [
        { at: s[0] + 0.4, text: '22 system APIs · POST /api/system-api/admin/<name> · g.sys in code', tone: 'info' },
        { at: s[1] + FIRST, text: 'encrypt · AES · U2FsdGVkX18b01upw1Yf…', tone: 'write' },
        { at: s[1] + FIRST + 2 * EVERY, text: 'hash · HMAC SHA-256 · e18a2a57…9693e57', tone: 'info' },
        { at: s[2] + FIRST, text: 'getSecret · stripe.secretKey · from the encrypted Secret', tone: 'cache' },
        { at: s[2] + FIRST + EVERY, text: 'setKey · otp:42 · ttl 300 s', tone: 'cache' },
        { at: s[3] + FIRST, text: 'resetCacheDB · shop.main.products · 12 keys removed', tone: 'c' },
        { at: s[4] + FIRST, text: 'isValidDataForTable · 2 errors · nothing saved', tone: 'bad' },
        { at: s[5] + FIRST, text: 'emitEvent · order-paid → send-receipt', tone: 'event' },
        { at: s[5] + FIRST + 2 * EVERY, text: 'callExternalApi · GET · done', tone: 'ok' },
    ],
    draw,
};

function resultAt(f: Frame, d: number, i: number): number {
    return f.s[d] + FIRST + i * EVERY;
}

function callsMade(f: Frame): number {
    let n = 0;
    DEMOS.forEach((demo, d) => demo.results.forEach((r, i) => {
        if (r.call && f.T >= resultAt(f, d, i)) n++;
    }));
    return n;
}

// Groups the step calls
function groupsOf(step: number): number[] {
    return [...new Set(DEMOS[step].results.map(r => r.group))];
}

function draw(k: Kit, f: Frame): void {
    const L = f.compact ? COMPACT : WIDE;
    drawWires(k, f, L);
    GROUPS.forEach((g, i) => drawGroup(k, f, L, g, i));
    drawCore(k, f, L);
    drawEditor(k, f, L);
    drawResults(k, f, L);
    if (L.note) drawNote(k, f, L.note);
    drawTrips(k, f, L);
}

// ── Wires : API Maker to each group ───────────────────────────
function toGroup(L: Layout, i: number): Pt[] {
    const c = L.core;
    const g = L.groups[i];
    if (L.compact) return [pt(g.x + g.w / 2, c.y), pt(g.x + g.w / 2, g.y + g.h)];
    const left = i < 3;
    const y = g.y + g.h / 2;
    const cy = c.y + c.h / 2;
    const bus = left ? c.x - 8 : c.x + c.w + 8;
    return [pt(left ? c.x : c.x + c.w, cy), pt(bus, cy), pt(bus, y), pt(left ? g.x + g.w : g.x, y)];
}

function drawWires(k: Kit, f: Frame, L: Layout): void {
    const used = groupsOf(f.step);
    GROUPS.forEach((g, i) => {
        const on = used.includes(i);
        const alpha = ramp(f.T, f.s[0] + 0.3 + i * 0.2, 0.4) * (on || !used.length ? 1 : 0.55);
        k.wire(toGroup(L, i), { flow: g.tone, active: on ? 0.75 : 0.12, alpha });
    });
}

function drawTrips(k: Kit, f: Frame, L: Layout): void {
    // Step 1 : a wave from every group, all of them plugged to API Maker
    GROUPS.forEach((g, i) => k.flight(toGroup(L, i).slice().reverse(), f.T, f.s[0] + 1.1 + i * 0.22, 0.5, g.tone, { r: 2.8 }));
    DEMOS.forEach((demo, d) => demo.results.forEach((r, i) => {
        if (!r.call) return;
        const t = resultAt(f, d, i) - TRIP;
        k.flight(toGroup(L, r.group), f.T, t, 0.3, 'req', { r: 2.8 });
        k.flight(toGroup(L, r.group).slice().reverse(), f.T, t + 0.32, 0.28, GROUPS[r.group].tone, { r: 2.8 });
    }));
}

// ── Groups ────────────────────────────────────────────────────
function rowLit(f: Frame, group: number, row: number): number {
    let lit = 0;
    DEMOS[f.step].results.forEach((r, i) => {
        if (r.group === group && r.row === row) lit = Math.max(lit, ramp(f.T, resultAt(f, f.step, i) - TRIP + 0.3, 0.25));
    });
    return lit;
}

function drawGroup(k: Kit, f: Frame, L: Layout, g: Group, i: number): void {
    const b = L.groups[i];
    const a = ramp(f.T, f.s[0] + 0.3 + i * 0.2, 0.35);
    if (a <= 0) return;
    const used = groupsOf(f.step);
    const on = used.includes(i);
    const dim = used.length && !on ? 0.45 : 1;
    const glow = on ? Math.max(...g.apis.map((_, r) => rowLit(f, i, r))) : pulse(f.T, f.s[0] + 1.1 + i * 0.22, 0.8);
    k.push(a * dim);
    if (L.compact) {
        k.card(b.x, b.y, b.w, b.h, { r: 10, tone: g.tone, glow });
        const cx = b.x + b.w / 2;
        k.badge(cx, b.y + 19, 22, g.icon, g.tone, glow > 0.5);
        k.text(g.short, cx, b.y + 41, { size: 8.4, weight: 700, align: 'center', max: b.w - 6 });
        k.text(`${g.apis.length} APIs`, cx, b.y + 54, { size: 7.6, weight: 600, color: k.pal.muted, align: 'center' });
        k.pop();
        return;
    }
    k.card(b.x, b.y, b.w, b.h, { title: g.name, icon: g.icon, tone: g.tone, tag: `${g.apis.length}`, glow });
    g.apis.forEach((api, r) => {
        const y = b.y + 46 + r * 21;
        const lit = rowLit(f, i, r);
        if (lit > 0) {
            k.push(lit);
            k.rr(b.x + 7, y - 9.5, b.w - 14, 19, 5);
            k.ctx.fillStyle = k.tint(g.tone);
            k.ctx.fill();
            k.pop();
        }
        const w = k.method(b.x + 12, y, 'POST', 7);
        k.text(api, b.x + 12 + w + 7, y, { size: 9, weight: lit > 0.5 ? 700 : 500, color: lit > 0.5 ? k.tone(g.tone) : k.pal.text, max: b.w - w - 30 });
    });
    k.pop();
}

// ── API Maker ─────────────────────────────────────────────────
function drawCore(k: Kit, f: Frame, L: Layout): void {
    const b = L.core;
    const used = groupsOf(f.step);
    const last = DEMOS[f.step].results.length - 1;
    k.core(b.x, b.y, b.w, b.h, { sub: 'g.sys', glow: last >= 0 ? pulse(f.T, resultAt(f, f.step, last), 1) : pulse(f.T, f.s[0] + 2.4, 1.2) });
    const y = b.y + (L.compact ? 36 : 41);
    const calls = DEMOS[f.step].results.filter(r => r.call).length;
    const text = used.length
        ? `${used.map(g => GROUPS[g].name).join(' · ')} · ${calls} call${calls > 1 ? 's' : ''}`
        : '22 APIs · REST and code';
    let x = b.x + 14;
    for (const g of used.length ? used : [0, 1, 2, 3, 4, 5]) {
        k.dot(x, y, 3, k.tone(GROUPS[g].tone));
        x += 8;
    }
    k.text(text, x + 4, y, { size: L.compact ? 8.6 : 9, weight: 600, max: b.x + b.w - x - 14 });
}

// ── Code of the step ──────────────────────────────────────────
function drawEditor(k: Kit, f: Frame, L: Layout): void {
    const b = L.editor;
    const demo = DEMOS[f.step];
    const t0 = f.s[f.step];
    const total = Kit.chars(demo.code);
    const reveal = typed(f.T, t0 + 0.25, CPS, total);
    // The line calling the API whose result comes
    let hl: number | undefined;
    let tone: Tone = 'info';
    demo.results.forEach((r, i) => {
        if (f.T >= resultAt(f, f.step, i) - TRIP) {
            hl = r.line;
            tone = GROUPS[r.group].tone;
        }
    });
    if (f.step === 0) hl = f.T >= t0 + 2.2 ? (f.T < t0 + 3.4 ? 1 : 4) : undefined;
    k.push(ramp(f.T, t0, 0.3));
    k.editor(b.x, b.y, b.w, b.h, demo.code, {
        title: demo.title, size: 7.8, lh: L.compact ? 14.5 : 15.5, reveal, cursor: reveal < total, hl, hlTone: tone, padY: 10,
        tag: f.step === 0 ? undefined : 'TypeScript', tagTone: 'info',
    });
    k.pop();
}

// ── Results ───────────────────────────────────────────────────
function drawResults(k: Kit, f: Frame, L: Layout): void {
    const b = L.result;
    const demo = DEMOS[f.step];
    if (f.step === 0) {
        k.card(b.x, b.y, b.w, b.h, { title: 'g.sys is in all your code', icon: 'code', tone: 'info' });
        let x = b.x + 12;
        let y = b.y + 46;
        PLACES.forEach((name, i) => {
            const w = k.pillWidth(name, { size: 8.4 });
            if (x + w > b.x + b.w - 10) {
                x = b.x + 12;
                y += 25;
            }
            k.push(ramp(f.T, f.s[0] + 1.4 + i * 0.22, 0.3));
            k.chip(x, y, name, { size: 8.4, tone: 'info' });
            k.pop();
            x += w + 6;
        });
        return;
    }
    const shown = demo.results.filter((_, i) => f.T >= resultAt(f, f.step, i)).length;
    const errors = demo.results.filter(r => r.tone === 'bad').length;
    const tag = !shown ? undefined : f.step === 4 && shown >= errors ? `${errors} errors` : `${shown}/${demo.results.length}`;
    k.card(b.x, b.y, b.w, b.h, { title: 'Results', icon: 'list-check', tone: 'ok', tag });
    const rowH = demo.results.length > 3 ? 26 : 32;
    demo.results.forEach((r, i) => {
        const at = resultAt(f, f.step, i);
        const a = ramp(f.T, at, 0.35);
        if (a <= 0) return;
        const y = b.y + 45 + i * rowH;
        k.ring(b.x + 7, y - 13, b.w - 14, 26, f.T - at, r.tone, { dur: 0.7, grow: 3, r: 6 });
        k.push(a);
        k.dot(b.x + 15, y - 6, 3, k.tone(r.tone));
        k.text(r.label, b.x + 24, y - 6, { size: 8.4, weight: 700, color: k.tone(r.tone), max: b.w - 36 });
        k.text(r.value, b.x + 24, y + 7, { size: r.mono ? 7.8 : 8.4, weight: 500, mono: r.mono, color: k.pal.text, max: b.w - 36 });
        k.pop();
    });
}

// ── Each system API is an API like the others ────────────────
function drawNote(k: Kit, f: Frame, b: Box): void {
    k.push(ramp(f.T, f.s[0] + 2.2, 0.4));
    k.card(b.x, b.y, b.w, b.h, { r: 10, dashed: true, shadow: false });
    k.text('Like any API of API Maker', b.x + 11, b.y + 14, { size: 8.6, weight: 700, color: k.pal.muted });
    let x = b.x + 10;
    for (const name of ['access type', 'pre & post hooks', 'caching']) x += k.chip(x, b.y + 35, name, { size: 8, tone: 'info' }) + 5;
    k.pop();
}
