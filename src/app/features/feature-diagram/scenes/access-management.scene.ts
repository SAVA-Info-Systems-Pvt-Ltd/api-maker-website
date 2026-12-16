import { Kit, Pt, TableCol, TableRow, pt } from '../feature-kit';
import { FeatureLog, FeatureScene, Frame, Tone, ramp } from '../feature-scene';

/*
 * Access management : API users belong to groups, groups allow APIs and fields, every request is checked.
 *
 *   API users (priya : Sales, Support · omar : Analysts) ─▶ API Maker : token ▸ groups ▸ API allowed ▸ fields ─▶ response
 *   Analysts on hr.main.employees : name (read, write) · email (read) · salary (none)
 *
 * From the backend (algorithms/access/CheckAPIAccess, algorithms/access/CheckFieldAccess, utils/CrudHelperUtils, utils/TU) :
 * a group allows all or some instances, databases, collections and their APIs, custom and system APIs ; access is
 * granted when one of the user's groups allows it, else 403 AM_00034 "User '{name}' with username '{username}' is not having access
 * to this API '{url}'." ; without a valid token 401 AM_00035 "Authorization header 'x-am-authorization' is not valid." Field rules
 * per group : fields without read are removed from responses, a field without read and write in find/query and a field without
 * write in a save/update give 403 with the messages below.
 */

interface Box { x: number; y: number; w: number; h: number; }

interface Layout {
    compact: boolean;
    users: Box;
    groups: Box;
    core: Box;
    calls: Box;
}

const WIDE: Layout = {
    compact: false,
    users: { x: 16, y: 14, w: 220, h: 122 },
    groups: { x: 16, y: 148, w: 220, h: 268 },
    core: { x: 252, y: 14, w: 214, h: 402 },
    calls: { x: 482, y: 14, w: 262, h: 402 },
};

const COMPACT: Layout = {
    compact: true,
    users: { x: 12, y: 10, w: 172, h: 122 },
    groups: { x: 196, y: 10, w: 172, h: 122 },
    core: { x: 12, y: 144, w: 356, h: 168 },
    calls: { x: 12, y: 324, w: 356, h: 330 },
};

// ── Requests of each step ─────────────────────────────────────
interface Call {
    user: string | null;
    method: string;
    path: string;
    body?: string;
    status: number;
    lines: string[];
    fail: number;         // stage that stops it, -1 none
}

const CALLS: Call[][] = [
    [],
    [
        { user: 'priya', method: 'GET', path: '/api/gen/admin/shop/main/orders', status: 200, lines: ['42 orders · group Sales'], fail: -1 },
        { user: 'priya', method: 'DELETE', path: '/api/gen/admin/shop/main/orders/1042', status: 403, lines: ['User \'Priya\' with username \'priya\' is not', 'having access to this API \'/api/gen/admin/', 'shop/main/orders/1042\'.'], fail: 2 },
    ],
    [
        { user: 'omar', method: 'GET', path: '/api/schema/admin/hr/main/employees', status: 200, lines: ['{ name: \'Asha\', email: \'asha@acme.com\' }', 'salary removed : no read access'], fail: -1 },
    ],
    [
        { user: 'omar', method: 'POST', path: '/api/schema/admin/hr/main/employees/query', body: '{ find: { salary: { $gt: 5000 } } }', status: 403, lines: ['API User [omar] does not have access to', 'field [salary] in group [Analysts].'], fail: 3 },
        { user: 'omar', method: 'PUT', path: '/api/schema/admin/hr/main/employees/update-by-id/7', body: '{ email: \'a@acme.com\' }', status: 403, lines: ['API User [omar] does not have write access', 'to field [email] in group [Analysts].'], fail: 3 },
    ],
    [
        { user: null, method: 'GET', path: '/api/gen/admin/shop/main/orders', status: 401, lines: ['Authorization header \'x-am-authorization\'', 'is not valid.'], fail: 0 },
        { user: 'omar', method: 'GET', path: '/api/schema/admin/hr/main/employees', status: 200, lines: ['{ name, email, salary: 6200 }', 'read on salary given : next request'], fail: -1 },
    ],
];

const FIRST = 0.5;
const EVERY = 2.2;
const STAGE = 0.3;      // between two checks

const STAGES: [string, string, string][] = [
    ['token', 'x-am-authorization', 'key'],
    ['groups', 'of the API user', 'users'],
    ['API allowed', 'by one of its groups', 'shield-halved'],
    ['fields', 'read removes · write blocks', 'table-cells'],
];

export const ACCESS_MANAGEMENT: FeatureScene = {
    id: 'access-management',
    aria: 'Diagram of access management in API Maker: API user priya belongs to the groups Sales and Support, omar to Analysts. Each request '
        + 'is checked: the token, the groups of the user, whether one group allows the API, then field rules. priya can get orders but '
        + 'deleting an order returns 403. For omar the salary field is removed from employees, a query on salary and a write to email '
        + 'return 403. A request without a valid token returns 401, and a permission change applies from the next request.',
    wide: [760, 430],
    compact: [380, 666],
    steps: [
        {
            label: 'Groups',
            icon: 'fa-users',
            title: 'Users get their access from groups.',
            text: 'A group allows APIs: generated APIs of some tables or all of them, custom and system APIs. A user can be in several groups.',
            duration: 4.5,
            stillAt: 4,
        },
        {
            label: 'API level',
            icon: 'fa-shield-halved',
            title: 'Only the APIs a group allows.',
            text: 'priya\'s groups allow reading orders, not deleting them. The delete stops with 403 before anything runs.',
            duration: 5.5,
            stillAt: 5,
        },
        {
            label: 'Read fields',
            icon: 'fa-eye-slash',
            title: 'Hidden fields leave the response.',
            text: 'Analysts can read name and email of employees, not salary. salary is removed from every response omar gets.',
            duration: 4.5,
            stillAt: 4,
        },
        {
            label: 'Write & query',
            icon: 'fa-pen-to-square',
            title: 'No filtering or writing around the rules.',
            text: 'Querying on salary, or writing email without write access, returns 403 with the field and the group in the message.',
            duration: 6,
            stillAt: 5.5,
        },
        {
            label: 'Tokens & changes',
            icon: 'fa-key',
            title: 'No token, no data. Changes are instant.',
            text: 'A request without a valid token gets 401. Give Analysts read on salary and omar\'s next request already includes it: no restart.',
            duration: 5.5,
            stillAt: 5,
        },
    ],
    legend: [['req', 'Request'], ['cache', 'Group'], ['ok', 'Allowed'], ['bad', 'Denied']],
    metrics: [
        { label: 'Groups', unit: 'defined', initial: '3', value: () => '3' },
        { label: 'Allowed', unit: 'requests', initial: '0', value: f => String(countCalls(f, true)) },
        { label: 'Denied', unit: '401 · 403', initial: '0', value: f => String(countCalls(f, false)) },
        { label: 'Restarts', unit: 'after a change', initial: '0', value: () => '0' },
    ],
    logs: (s: number[]): FeatureLog[] => [
        { at: s[0] + 2.4, text: 'priya : Sales, Support · omar : Analysts', tone: 'cache' },
        { at: s[1] + FIRST + 1.2, text: 'GET orders · priya · 200', tone: 'ok' },
        { at: s[1] + FIRST + EVERY + 1.2, text: 'DELETE orders/1042 · priya · 403', tone: 'bad' },
        { at: s[2] + FIRST + 1.4, text: 'employees · omar · salary removed', tone: 'warn' },
        { at: s[3] + FIRST + 1.4, text: 'query on salary · omar · 403', tone: 'bad' },
        { at: s[3] + FIRST + EVERY + 1.4, text: 'write email · omar · 403', tone: 'bad' },
        { at: s[4] + FIRST + 0.6, text: 'no token · 401', tone: 'bad' },
        { at: s[4] + FIRST + EVERY + 1.4, text: 'Analysts can read salary · applied on the next request', tone: 'ok' },
    ],
    draw,
};

function callAt(f: Frame, step: number, i: number): number {
    return f.s[step] + FIRST + i * EVERY;
}

// When the answer of a call comes : after the stages it went through
function answerAt(f: Frame, step: number, i: number): number {
    const c = CALLS[step][i];
    const n = c.fail >= 0 ? c.fail + 1 : STAGES.length;
    return callAt(f, step, i) + 0.4 + n * STAGE + 0.2;
}

function countCalls(f: Frame, ok: boolean): number {
    let n = 0;
    CALLS.forEach((calls, step) => calls.forEach((c, i) => {
        if (f.T >= answerAt(f, step, i) && (c.status === 200) === ok) n++;
    }));
    return n;
}

// The call on screen : the last one sent in this step
function current(f: Frame): { c: Call; i: number } | null {
    let found: { c: Call; i: number } | null = null;
    CALLS[f.step].forEach((c, i) => {
        if (f.T >= callAt(f, f.step, i)) found = { c, i };
    });
    return found;
}

// Salary becomes readable for Analysts in the last step
function salaryRead(f: Frame): boolean {
    return f.step === 4 && f.T >= callAt(f, 4, 1) - 0.8;
}

// The wires come last : they only cross margins and gaps, from the user into the first check, from the last one out
function draw(k: Kit, f: Frame): void {
    const L = f.compact ? COMPACT : WIDE;
    drawUsers(k, f, L);
    drawGroups(k, f, L);
    drawCore(k, f, L);
    drawCalls(k, f, L);
    drawWires(k, f, L);
}

// ── Wires ─────────────────────────────────────────────────────
// Box of a check inside API Maker
function stageBox(L: Layout, i: number): Box {
    const b = L.core;
    const c = L.compact;
    const cols = c ? 2 : 1;
    const col = c ? i % 2 : 0;
    const row = c ? Math.floor(i / 2) : i;
    const w = (b.w - 20 - (cols - 1) * 8) / cols;
    const h = c ? 50 : 76;
    return { x: b.x + 10 + col * (w + 8), y: b.y + (c ? 40 : 44) + row * (h + (c ? 8 : 10)), w, h };
}

function usersToCore(L: Layout): Pt[] {
    const u = L.users;
    if (L.compact) return [pt(u.x + u.w / 2, u.y + u.h), pt(u.x + u.w / 2, L.core.y)];
    const s = stageBox(L, 0);
    const y = s.y + s.h / 2;
    return [pt(u.x + u.w, y), pt(s.x, y)];
}

function coreToCalls(L: Layout): Pt[] {
    const c = L.core;
    const r = L.calls;
    if (L.compact) return [pt(c.x + c.w / 2, c.y + c.h), pt(c.x + c.w / 2, r.y)];
    const s = stageBox(L, STAGES.length - 1);
    const y = s.y + s.h / 2;
    return [pt(s.x + s.w, y), pt(r.x, y)];
}

function drawWires(k: Kit, f: Frame, L: Layout): void {
    const a = ramp(f.T, f.s[0] + 0.3, 0.4);
    k.wire(usersToCore(L), { flow: 'req', active: 0.3, alpha: a });
    k.wire(coreToCalls(L), { flow: 'ok', active: 0.3, alpha: a });
    CALLS[f.step].forEach((c, i) => {
        k.flight(usersToCore(L), f.T, callAt(f, f.step, i), 0.4, 'req');
        k.flight(coreToCalls(L), f.T, answerAt(f, f.step, i) - 0.3, 0.3, c.status === 200 ? 'ok' : 'bad');
    });
}

// ── API users ─────────────────────────────────────────────────
function drawUsers(k: Kit, f: Frame, L: Layout): void {
    const b = L.users;
    const T = f.T;
    const s = f.s;
    const c = L.compact;
    k.card(b.x, b.y, b.w, b.h, { title: 'API users', icon: 'user', tone: 'req' });
    const cur = current(f);
    const users: [string, string[], Tone][] = [['priya', ['Sales', 'Support'], 'b'], ['omar', ['Analysts'], 'c']];
    users.forEach(([name, groups, tone], i) => {
        const y = b.y + 46 + i * (c ? 38 : 40);
        const lit = cur?.c.user === name;
        k.push(ramp(T, s[0] + 0.3 + i * 0.3, 0.3));
        if (lit) {
            k.rr(b.x + 6, y - 13, b.w - 12, c ? 34 : 26, 6);
            k.ctx.fillStyle = k.tint(tone);
            k.ctx.fill();
        }
        k.badge(b.x + 20, y, 18, 'user', tone, lit);
        k.text(name, b.x + 34, y, { size: 9, weight: 700, mono: true, color: k.pal.text });
        let x = c ? b.x + 34 : b.x + 82;
        const gy = c ? y + 15 : y;
        groups.forEach(g => {
            x += k.chip(x, gy, g, { size: 7.2, tone: 'cache' }) + 3;
        });
        k.pop();
    });
}

// ── Groups and what they allow ────────────────────────────────
function drawGroups(k: Kit, f: Frame, L: Layout): void {
    const b = L.groups;
    const T = f.T;
    const s = f.s;
    const c = L.compact;
    k.card(b.x, b.y, b.w, b.h, { title: 'Groups', icon: 'users', tone: 'cache' });
    if (c) {
        // Phone : the rules in short
        const rows: [string, string][] = [['Sales', 'orders · read'], ['Support', 'custom APIs'], ['Analysts', 'hr · employees']];
        rows.forEach(([g, text], i) => {
            const y = b.y + 44 + i * 24;
            k.push(ramp(T, s[0] + 0.8 + i * 0.3, 0.3));
            k.text(g, b.x + 12, y, { size: 8.4, weight: 700, color: k.tone('cache') });
            k.text(text, b.x + 72, y, { size: 7.4, weight: 600, color: k.pal.muted, max: b.w - 80 });
            k.pop();
        });
        return;
    }
    const groups: [string, string[]][] = [
        ['Sales', ['shop.main.orders : get all, query', 'custom API order-total']],
        ['Support', ['all custom APIs']],
        ['Analysts', ['hr.main.employees : get all, query, update']],
    ];
    let y = b.y + 44;
    groups.forEach(([name, rules], i) => {
        k.push(ramp(T, s[0] + 0.8 + i * 0.4, 0.3));
        k.text(name, b.x + 12, y, { size: 9, weight: 700, color: k.tone('cache') });
        y += 15;
        rules.forEach(r => {
            k.text(`· ${r}`, b.x + 14, y, { size: 7.6, weight: 500, color: k.pal.text, max: b.w - 26 });
            y += 14;
        });
        y += 6;
        k.pop();
    });
    // Field rules of Analysts on employees
    const fa = ramp(T, s[0] + 2.2, 0.4);
    k.push(fa);
    k.text('Analysts · fields of employees', b.x + 12, y + 2, { size: 7.8, weight: 700, color: k.pal.muted });
    const cols: TableCol[] = [{ label: 'field', w: 90, mono: true }, { label: 'read', w: 50, align: 'center' }, { label: 'write', w: 50, align: 'center' }];
    const readSalary = salaryRead(f);
    const rows: TableRow[] = [
        { cells: ['name', '✓', '✓'], cellTone: [null, 'ok', 'ok'] },
        { cells: ['email', '✓', '✗'], cellTone: [null, 'ok', 'bad'], tone: 'bad', glow: f.step === 3 && T >= callAt(f, 3, 1) + 1 ? 1 : 0 },
        { cells: ['salary', readSalary ? '✓' : '✗', '✗'], cellTone: [null, readSalary ? 'ok' : 'bad', 'bad'], tone: readSalary ? 'ok' : 'bad', glow: (f.step === 2 || (f.step === 3 && T < callAt(f, 3, 1) + 0.5)) ? 0.7 : readSalary ? 1 : 0 },
    ];
    k.table(b.x + 10, y + 12, cols, rows, { rowH: 20, size: 8 });
    k.pop();
    if (readSalary) k.ring(b.x + 10, y + 12 + 16 + 40, 190, 20, T - (callAt(f, 4, 1) - 0.8), 'ok', { dur: 0.8, grow: 3, r: 5 });
}

// ── API Maker : the checks of a request ───────────────────────
function drawCore(k: Kit, f: Frame, L: Layout): void {
    const b = L.core;
    const T = f.T;
    const c = L.compact;
    k.core(b.x, b.y, b.w, b.h, { sub: 'every request' });
    const cur = current(f);
    STAGES.forEach(([name, text, icon], i) => {
        const { x, y, w, h } = stageBox(L, i);
        // One check after the other : an arrow to the next one
        if (!c && i > 0) k.icon('caret-down', x + w / 2, y - 5, 9, k.pal.muted);
        let state = 0;     // 0 idle, 1 checking, 2 passed, 3 failed
        if (cur) {
            const t = callAt(f, f.step, cur.i) + 0.4 + i * STAGE;
            const n = cur.c.fail >= 0 ? cur.c.fail : STAGES.length;
            if (i <= n && T >= t) state = i === cur.c.fail ? (T >= t + STAGE ? 3 : 1) : T >= t + STAGE ? 2 : 1;
        }
        const tone: Tone = state === 3 ? 'bad' : state === 2 ? 'ok' : 'info';
        k.rr(x, y, w, h, 8);
        k.ctx.fillStyle = state === 3 ? k.tint('bad') : state >= 1 ? k.tint(tone) : k.pal.node;
        k.ctx.fill();
        k.ctx.strokeStyle = state ? k.tone(tone) : k.pal.rowEdge;
        k.ctx.lineWidth = state ? 1.4 : 1;
        k.rr(x, y, w, h, 8);
        k.ctx.stroke();
        k.badge(x + 20, y + h / 2, c ? 22 : 26, state === 3 ? 'xmark' : icon, tone, state >= 2);
        k.text(name, x + (c ? 38 : 42), y + h / 2 - (c ? 7 : 8), { size: c ? 8.4 : 9.2, weight: 700, color: k.pal.text, max: w - 48 });
        k.text(text, x + (c ? 38 : 42), y + h / 2 + (c ? 7 : 9), { size: c ? 6.8 : 7.6, weight: 500, color: k.pal.muted, max: w - 48 });
        if (state === 1) k.spinner(x + w - 14, y + 14, 4, 'info');
    });
}

// ── Requests and answers ──────────────────────────────────────
function drawCalls(k: Kit, f: Frame, L: Layout): void {
    const b = L.calls;
    const T = f.T;
    const s = f.s;
    const c = L.compact;
    k.card(b.x, b.y, b.w, b.h, { title: 'Requests', icon: 'paper-plane', tone: 'req' });
    const calls = CALLS[f.step];
    if (!calls.length) {
        k.text('Groups first, then every request is checked against them.', b.x + 12, b.y + 50, { size: 8.4, weight: 600, color: k.pal.muted, max: b.w - 24 });
        return;
    }
    calls.forEach((call, i) => {
        const t = callAt(f, f.step, i);
        const a = ramp(T, t - 0.2, 0.3);
        if (a <= 0) return;
        const y = b.y + 46 + i * (c ? 136 : 170);
        k.push(a);
        k.text(call.user ? `as ${call.user}` : 'no token', b.x + 12, y, { size: 7.8, weight: 700, color: k.tone(call.user ? 'req' : 'bad') });
        k.request(b.x + 12, y + 20, call.method, call.path.replace('/api/', '…/').replace('admin/', ''), { size: c ? 7 : 7.4, max: b.w - 24 });
        let ly = y + 40;
        if (call.body) {
            k.text(call.body, b.x + 14, ly, { size: 7.4, weight: 600, mono: true, color: k.pal.muted, max: b.w - 28 });
            ly += 16;
        }
        const at = answerAt(f, f.step, i);
        const ra = ramp(T, at, 0.3);
        if (ra > 0) {
            k.push(ra);
            const ok = call.status === 200;
            k.status(b.x + 12, ly + 6, call.status, { size: 8 });
            call.lines.forEach((line, j) => {
                k.text(line, b.x + 14, ly + 24 + j * 14, { size: c ? 7.4 : 7.8, weight: 600, mono: ok && j === 0, color: ok ? (j === 0 ? k.pal.text : k.tone(line.includes('removed') ? 'warn' : 'ok')) : k.tone('bad'), max: b.w - 28 });
            });
            k.pop();
            k.ring(b.x + 6, ly - 6, b.w - 12, 30 + call.lines.length * 14, T - at, ok ? 'ok' : 'bad', { dur: 0.7, grow: 3, r: 6 });
        }
        k.pop();
    });
}
