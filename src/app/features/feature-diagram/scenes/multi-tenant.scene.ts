import { Kit, Pt, TableRow, pt } from '../feature-kit';
import { FeatureLog, FeatureScene, Frame, Tone, pulse, ramp, span, typed } from '../feature-scene';

/*
 * Multi-tenant : one instance, the same APIs for every customer, each customer in a database of its own.
 *
 *   GET …/crm::acme/crm/customers ── API Maker ── tenants (catalog) : row of acme, connection string decrypted
 *                                        │
 *                                        ├── pool crm::acme ── database of Acme
 *                                        └── pool crm::globex ── database of Globex
 *
 * From the backend (FillDataUtils.processBaseParamsBeforeApiCall, MultiTenantUtils, db_utils/*.connectToClientOriginal) :
 * the tenant comes after the instance with two colons, or in the header x-am-tenant-username. When a connection of the
 * tenant is opened, its row is read from the tenants table named by the secret entry the instance chose (usernameColumn =
 * tenant, and the find of the entry), its connection string decrypted when the column is encrypted. Connections are pooled
 * per instance and tenant (instance::tenant), so the next requests of a tenant reuse them.
 */

interface Box { x: number; y: number; w: number; h: number; }

interface Layout {
    compact: boolean;
    editor: Box;
    core: Box;
    pools: Box;
    tenants: Box;
    dbs: Box[]; // acme, globex
    toCore: Pt[];
    toTenants: Pt[];
    toDb: Pt[][];
}

const WIDE: Layout = {
    compact: false,
    editor: { x: 16, y: 14, w: 312, h: 150 },
    core: { x: 16, y: 176, w: 312, h: 56 },
    pools: { x: 16, y: 244, w: 312, h: 172 },
    tenants: { x: 356, y: 14, w: 388, h: 150 },
    dbs: [
        { x: 356, y: 176, w: 186, h: 240 },
        { x: 558, y: 176, w: 186, h: 240 },
    ],
    toCore: [pt(172, 164), pt(172, 176)],
    toTenants: [pt(328, 186), pt(338, 186), pt(338, 89), pt(356, 89)],
    toDb: [
        [pt(328, 222), pt(342, 222), pt(342, 296), pt(356, 296)],
        [pt(328, 198), pt(346, 198), pt(346, 170), pt(651, 170), pt(651, 176)],
    ],
};

const COMPACT: Layout = {
    compact: true,
    editor: { x: 12, y: 10, w: 356, h: 136 },
    core: { x: 12, y: 156, w: 348, h: 52 },
    pools: { x: 12, y: 584, w: 356, h: 100 },
    tenants: { x: 12, y: 220, w: 348, h: 136 },
    dbs: [
        { x: 12, y: 382, w: 168, h: 190 },
        { x: 192, y: 382, w: 168, h: 190 },
    ],
    toCore: [pt(186, 146), pt(186, 156)],
    toTenants: [pt(360, 176), pt(368, 176), pt(368, 288), pt(360, 288)],
    toDb: [
        [pt(360, 188), pt(368, 188), pt(368, 370), pt(96, 370), pt(96, 382)],
        [pt(360, 188), pt(368, 188), pt(368, 370), pt(276, 370), pt(276, 382)],
    ],
};

const REQ_ACME = [
    'GET /api/gen/admin/crm::acme/crm/customers',
    'x-am-authorization: <API user token>',
];

const REQ_GLOBEX = [
    'GET /api/gen/admin/crm/crm/customers',
    'x-am-authorization: <API user token>',
    'x-am-tenant-username: globex',
];

const TENANTS = [
    ['acme', 'U2FsdGVkX1+8Lq3nW…', 'true'],
    ['globex', 'U2FsdGVkX1+Rz0vKp…', 'true'],
    ['initech', 'U2FsdGVkX1+Wm4kTd…', 'false'],
];

interface TenantDb { name: string; database: string; customers: string[][]; orders: string[][]; }

const DBS: TenantDb[] = [
    {
        name: 'acme', database: 'acme_db',
        customers: [['1', 'Ava Stone'], ['2', 'Ben Ortiz']],
        orders: [['1', '120.00'], ['2', '80.50']],
    },
    {
        name: 'globex', database: 'globex_db',
        customers: [['1', 'Chen Li'], ['2', 'Dana Cruz'], ['3', 'Eli Park']],
        orders: [['1', '64.50'], ['2', '310.00']],
    },
];

export const MULTI_TENANT: FeatureScene = {
    id: 'multi-tenant',
    aria: 'Diagram of multi-tenant APIs in API Maker. A request names the tenant acme after the instance crm in its path. API Maker '
        + 'reads the row of acme in the tenants table, decrypts its connection string, opens a pool for crm::acme and runs the '
        + 'query on the database of Acme, which answers with its own customers. A second request names globex in a header and '
        + 'gets the database of Globex through a pool of its own. A third request of acme reuses its open pool, without reading '
        + 'the tenants table again.',
    wide: [760, 430],
    compact: [380, 696],
    steps: [
        {
            label: 'Name the tenant',
            icon: 'fa-signs-post',
            title: 'The request names its tenant.',
            text: 'crm::acme in the path: the instance crm, the tenant acme. The same API serves every customer.',
            duration: 6,
            stillAt: 5,
        },
        {
            label: 'Find its row',
            icon: 'fa-table',
            title: 'API Maker reads the row of the tenant.',
            text: 'It finds acme in the tenants table, with the find of the secret entry, and decrypts its connection string.',
            duration: 6,
            stillAt: 5,
        },
        {
            label: 'Its database',
            icon: 'fa-database',
            title: 'The database of the tenant answers.',
            text: 'A pool opens for crm::acme and the query runs on the database of Acme. Only the customers of Acme come back.',
            duration: 6,
            stillAt: 5,
        },
        {
            label: 'Another tenant',
            icon: 'fa-building',
            title: 'Same API, another customer.',
            text: 'globex comes in a header. Its row gives another connection string, another pool and another database.',
            duration: 8,
            stillAt: 7.2,
        },
        {
            label: 'Pool reused',
            icon: 'fa-rotate',
            title: 'The next requests reuse the pool.',
            text: 'Acme asks again. Its pool is open, so the query goes straight to its database, without reading the tenants table.',
            duration: 6,
            stillAt: 5,
        },
    ],
    legend: [['req', 'Request'], ['info', 'Tenant lookup'], ['res', 'Tenant data']],
    metrics: [
        { label: 'Active tenants', unit: 'in the table', initial: '2', value: () => '2' },
        { label: 'Pools open', unit: 'one per tenant', initial: '0', value: f => String(poolsOpen(f)) },
        { label: 'Tenant lookups', unit: 'rows read', initial: '0', value: f => String(lookups(f)) },
        { label: 'Last status', unit: 'HTTP', initial: '–', value: f => (f.T >= f.s[2] + 3.4 ? '200' : '–') },
    ],
    logs: (s: number[]): FeatureLog[] => [
        { at: s[0] + 0.3, text: 'GET /api/gen/admin/crm::acme/crm/customers', tone: 'req' },
        { at: s[0] + 3.6, text: 'instance crm · tenant acme', tone: 'info' },
        { at: s[1] + 0.4, text: 'catalog · tenants · find { username: "acme", active: true }', tone: 'info' },
        { at: s[1] + 2.4, text: 'connection string of acme decrypted with the default secret', tone: 'res' },
        { at: s[2] + 0.4, text: 'pool crm::acme opened', tone: 'res' },
        { at: s[2] + 1.0, text: 'crm::acme · customers · query', tone: 'req' },
        { at: s[2] + 3.4, text: '200 OK · 2 customers of acme', tone: 'ok' },
        { at: s[3] + 0.4, text: 'GET /api/gen/admin/crm/crm/customers · x-am-tenant-username: globex', tone: 'req' },
        { at: s[3] + 3.0, text: 'catalog · tenants · find { username: "globex", active: true }', tone: 'info' },
        { at: s[3] + 4.4, text: 'pool crm::globex opened', tone: 'res' },
        { at: s[3] + 6.7, text: '200 OK · 3 customers of globex', tone: 'ok' },
        { at: s[4] + 0.4, text: 'GET /api/gen/admin/crm::acme/crm/customers', tone: 'req' },
        { at: s[4] + 1.5, text: 'pool crm::acme is open · tenants table not read', tone: 'res' },
        { at: s[4] + 3.8, text: '200 OK · 2 customers of acme', tone: 'ok' },
    ],
    draw,
};

// ── Timeline values ───────────────────────────────────────────
function poolsOpen(f: Frame): number {
    return (f.T >= f.s[2] + 0.8 ? 1 : 0) + (f.T >= f.s[3] + 4.8 ? 1 : 0);
}

function lookups(f: Frame): number {
    return (f.T >= f.s[1] + 1.2 ? 1 : 0) + (f.T >= f.s[3] + 3.6 ? 1 : 0);
}

// ── Drawing ───────────────────────────────────────────────────
function draw(k: Kit, f: Frame): void {
    const L = f.compact ? COMPACT : WIDE;
    drawWires(k, L);
    drawEditor(k, f, L);
    drawCore(k, f, L);
    drawPools(k, f, L);
    drawTenants(k, f, L);
    L.dbs.forEach((b, i) => drawDb(k, f, L, b, i));
    drawTrips(k, f, L);
}

const rev = (pts: Pt[]) => pts.slice().reverse();

function drawWires(k: Kit, L: Layout): void {
    k.wire(L.toCore, { flow: 'req', active: 0.15 });
    k.wire(L.toTenants, { flow: 'info', active: 0.15 });
    for (const path of L.toDb) k.wire(path, { flow: 'res', active: 0.15 });
}

function drawTrips(k: Kit, f: Frame, L: Layout): void {
    const s = f.s;
    // [path, leaves at, duration, tone]
    const trips: [Pt[], number, number, Tone][] = [
        // acme
        [L.toCore, s[0] + 3.2, 0.4, 'req'],
        [L.toTenants, s[1] + 0.4, 0.5, 'info'],
        [rev(L.toTenants), s[1] + 1.7, 0.5, 'info'],
        [L.toDb[0], s[2] + 1.0, 0.5, 'req'],
        [rev(L.toDb[0]), s[2] + 2.2, 0.5, 'res'],
        [rev(L.toCore), s[2] + 3.0, 0.4, 'res'],
        // globex
        [L.toCore, s[3] + 2.6, 0.4, 'req'],
        [L.toTenants, s[3] + 3.0, 0.5, 'info'],
        [rev(L.toTenants), s[3] + 3.9, 0.5, 'info'],
        [L.toDb[1], s[3] + 4.8, 0.6, 'req'],
        [rev(L.toDb[1]), s[3] + 5.7, 0.6, 'res'],
        [rev(L.toCore), s[3] + 6.3, 0.4, 'res'],
        // acme again, through its open pool
        [L.toCore, s[4] + 1.0, 0.4, 'req'],
        [L.toDb[0], s[4] + 2.0, 0.5, 'req'],
        [rev(L.toDb[0]), s[4] + 2.8, 0.5, 'res'],
        [rev(L.toCore), s[4] + 3.4, 0.4, 'res'],
    ];
    for (const [path, t0, dur, tone] of trips) k.flight(path, f.T, t0, dur, tone, { r: 3.2 });
}

// ── The request ───────────────────────────────────────────────
interface Req { lines: string[]; from: number; to: number; typedAt: number; cps: number; tenantAt: number; tenant: string; answerAt: number; answer: string; }

function requests(s: number[]): Req[] {
    return [
        {
            lines: REQ_ACME, from: -1, to: s[3] + 0.2, typedAt: s[0] + 0.3, cps: 60,
            tenantAt: s[0] + 2.2, tenant: 'tenant acme · in the path', answerAt: s[2] + 3.4, answer: '2 customers of acme',
        },
        {
            lines: REQ_GLOBEX, from: s[3] + 0.2, to: s[4] + 0.2, typedAt: s[3] + 0.4, cps: 75,
            tenantAt: s[3] + 2.3, tenant: 'tenant globex · in the header', answerAt: s[3] + 6.7, answer: '3 customers of globex',
        },
        {
            lines: REQ_ACME, from: s[4] + 0.2, to: 1e9, typedAt: s[4] + 0.3, cps: 110,
            tenantAt: s[4] + 0.8, tenant: 'tenant acme · in the path', answerAt: s[4] + 3.8, answer: '2 customers of acme',
        },
    ];
}

function drawEditor(k: Kit, f: Frame, L: Layout): void {
    const b = L.editor;
    const size = L.compact ? 8.6 : 9.2;
    const lh = L.compact ? 15 : 17;
    const max = b.w - 24;
    for (const r of requests(f.s)) {
        const a = (r.from < 0 ? 1 : ramp(f.T, r.from, 0.4)) * (1 - ramp(f.T, r.to, 0.4));
        if (a <= 0) continue;
        k.push(a);
        const answered = f.T >= r.answerAt;
        const o = k.editorFrame(b.x, b.y, b.w, b.h, { title: 'request', tag: answered ? '200 OK' : undefined, tagTone: 'ok', padY: 10 });
        k.code(o.x, o.y, r.lines, {
            lang: 'http', size, lh, max, reveal: typed(f.T, r.typedAt, r.cps, Kit.chars(r.lines)), cursor: f.T < r.tenantAt,
        });
        const chipY = o.y + r.lines.length * lh + (L.compact ? 10 : 12);
        const chipSize = L.compact ? 8.2 : 8.6;
        if (f.T >= r.tenantAt) {
            k.push(ramp(f.T, r.tenantAt, 0.3));
            k.chip(o.x, chipY, r.tenant, { tone: 'info', icon: 'building', size: chipSize });
            k.pop();
        }
        if (answered) {
            k.push(ramp(f.T, r.answerAt, 0.3));
            k.chip(o.x, chipY + (L.compact ? 19 : 22), r.answer, { tone: 'res', icon: 'circle-check', size: chipSize });
            k.pop();
        }
        k.pop();
        k.pop();
    }
}

// ── API Maker ─────────────────────────────────────────────────
function drawCore(k: Kit, f: Frame, L: Layout): void {
    const b = L.core;
    const s = f.s;
    const glow = Math.max(pulse(f.T, s[2] + 3.0, 1.2), pulse(f.T, s[3] + 6.3, 1.2), pulse(f.T, s[4] + 3.4, 1.2));
    k.core(b.x, b.y, b.w, b.h, { sub: 'instance crm', glow });
    let status = 'waiting for a request';
    let tone: Tone = 'info';
    const at = (t: number, text: string, t2: Tone) => {
        if (f.T >= t) {
            status = text;
            tone = t2;
        }
    };
    at(s[0] + 3.6, 'instance crm · tenant acme', 'info');
    at(s[1] + 0.4, 'reading the row of acme', 'info');
    at(s[1] + 2.4, 'connection string decrypted', 'res');
    at(s[2] + 0.4, 'opening a pool for crm::acme', 'req');
    at(s[2] + 1.0, 'querying the database of acme', 'req');
    at(s[2] + 3.4, '200 OK · data of acme only', 'ok');
    at(s[3] + 3.0, 'tenant globex · reading its row', 'info');
    at(s[3] + 4.4, 'pool crm::globex opened', 'res');
    at(s[3] + 4.8, 'querying the database of globex', 'req');
    at(s[3] + 6.7, '200 OK · data of globex only', 'ok');
    at(s[4] + 1.5, 'pool crm::acme is open · no lookup', 'res');
    at(s[4] + 2.0, 'querying the database of acme', 'req');
    at(s[4] + 3.8, '200 OK · data of acme only', 'ok');
    const y = b.y + (L.compact ? 36 : 40);
    k.dot(b.x + 16, y, 3, k.tone(tone));
    k.text(status, b.x + 26, y, { size: L.compact ? 8.8 : 9.4, weight: 600, max: b.w - 36 });
}

// ── Connection pools ──────────────────────────────────────────
interface PoolRow { key: string; database: string; born: number; busy: [number, number][]; reusedAt?: number; }

function drawPools(k: Kit, f: Frame, L: Layout): void {
    const b = L.pools;
    const s = f.s;
    k.card(b.x, b.y, b.w, b.h, { title: 'Connection pools', icon: 'plug', tone: 'res', tag: 'one per tenant' });
    const rows: PoolRow[] = [
        { key: 'crm::acme', database: 'acme_db', born: s[2] + 0.4, busy: [[s[2] + 0.4, s[2] + 3.0], [s[4] + 1.5, s[4] + 3.4]], reusedAt: s[4] + 1.5 },
        { key: 'crm::globex', database: 'globex_db', born: s[3] + 4.4, busy: [[s[3] + 4.4, s[3] + 6.3]] },
    ];
    const first = L.compact ? b.y + 46 : b.y + 50;
    const rowH = L.compact ? 24 : 30;
    const size = L.compact ? 8.8 : 9.4;
    if (f.T < rows[0].born + 0.3) {
        k.push(1 - ramp(f.T, rows[0].born, 0.3));
        k.text('Opened on the first request of a tenant', b.x + 14, first, { size, color: k.pal.muted, max: b.w - 28 });
        k.pop();
    }
    rows.forEach((row, i) => {
        if (f.T < row.born) return;
        const a = ramp(f.T, row.born, 0.35);
        const y = first + i * rowH;
        k.push(a);
        const busy = row.busy.some(([t0, t1]) => f.T >= t0 && f.T < t1);
        const reused = row.reusedAt !== undefined && f.T >= row.reusedAt;
        k.badge(b.x + 22, y, L.compact ? 16 : 18, 'database', busy ? 'req' : 'res');
        const tx = b.x + 38;
        const w = k.text(row.key, tx, y, { size, weight: 700, mono: true });
        k.text(row.database, tx + w + 8, y, { size: size - 0.6, color: k.pal.muted, mono: true });
        const label = reused ? 'reused' : busy ? 'in use' : 'open';
        const chipSize = L.compact ? 7.8 : 8.2;
        const cw = k.pillWidth(label, { size: chipSize });
        if (label === 'open') k.chip(b.x + b.w - 12 - cw, y, label, { size: chipSize, plain: true });
        else k.chip(b.x + b.w - 12 - cw, y, label, { size: chipSize, tone: reused ? 'ok' : 'req', solid: reused });
        k.pop();
        if (f.T >= row.born && f.T < row.born + 0.7) k.ring(b.x + 10, y - rowH / 2 + 2, b.w - 20, rowH - 4, f.T - row.born, 'res', { dur: 0.7, grow: 4, r: 6 });
        if (row.reusedAt !== undefined) k.ring(b.x + 10, y - rowH / 2 + 2, b.w - 20, rowH - 4, f.T - row.reusedAt, 'ok', { dur: 0.7, grow: 4, r: 6 });
    });
    if (!L.compact) {
        k.push(ramp(f.T, s[3] + 5.0, 0.4));
        k.text('Each process keeps its pools and reuses them.', b.x + 14, b.y + b.h - 18, { size: 8.8, color: k.pal.muted, max: b.w - 28 });
        k.pop();
    }
}

// ── Tenants table ─────────────────────────────────────────────
function drawTenants(k: Kit, f: Frame, L: Layout): void {
    const b = L.tenants;
    const s = f.s;
    const litAcme = span(f.T, s[1] + 0.9, s[2] + 0.6, 0.2, 0.5);
    const litGlobex = span(f.T, s[3] + 3.4, s[3] + 5.2, 0.2, 0.5);
    k.card(b.x, b.y, b.w, b.h, { title: 'tenants', logo: 'postgresql', tone: 'info', tag: 'catalog · public', glow: Math.max(litAcme, litGlobex) });
    const cw = b.w - 20;
    const widths = [0.24, 0.56, 0.2];
    const rows: TableRow[] = TENANTS.map((cells, i) => {
        const lit = i === 0 ? litAcme : i === 1 ? litGlobex : 0;
        return { cells, tone: lit > 0 ? 'info' : undefined, glow: lit, alpha: i === 2 ? 0.6 : 1 };
    });
    const rowH = L.compact ? 15 : 16;
    k.table(b.x + 10, b.y + 36, ['username', 'connection_string', 'active'].map((label, c) => ({ label, w: cw * widths[c], mono: true })), rows, {
        rowH, size: L.compact ? 8.2 : 8.8, headH: 14,
    });

    // What happens to the table now
    let note: { text: string; tone: Tone; icon: string; from: number; to: number } | null = null;
    const notes = [
        { text: 'find { username: "acme", active: true }', tone: 'info' as Tone, icon: 'filter', from: s[1] + 0.4, to: s[1] + 2.4 },
        { text: 'connection string decrypted', tone: 'res' as Tone, icon: 'lock-open', from: s[1] + 2.4, to: s[2] + 1.0 },
        { text: 'find { username: "globex", active: true }', tone: 'info' as Tone, icon: 'filter', from: s[3] + 3.0, to: s[3] + 4.4 },
        { text: 'connection string decrypted', tone: 'res' as Tone, icon: 'lock-open', from: s[3] + 4.4, to: s[3] + 5.8 },
        { text: 'not read: the pool of acme is open', tone: 'info' as Tone, icon: 'eye-slash', from: s[4] + 1.5, to: s[4] + 99 },
    ];
    for (const n of notes) if (f.T >= n.from && f.T < n.to) note = n;
    if (note) {
        const a = span(f.T, note.from, note.to, 0.25, 0.25);
        k.push(a);
        k.chip(b.x + 10, b.y + b.h - (L.compact ? 16 : 18), note.text, { tone: note.tone, icon: note.icon, size: L.compact ? 8 : 8.6, mono: note.icon === 'filter' });
        k.pop();
    }
}

// ── Databases of the tenants ──────────────────────────────────
function drawDb(k: Kit, f: Frame, L: Layout, b: Box, i: number): void {
    const s = f.s;
    const t = DBS[i];
    const lit = i === 0
        ? Math.max(span(f.T, s[2] + 1.4, s[3] + 0.4, 0.2, 0.4), span(f.T, s[4] + 2.4, s[4] + 99, 0.2, 0))
        : span(f.T, s[3] + 5.3, s[4] + 0.4, 0.2, 0.4);
    k.card(b.x, b.y, b.w, b.h, { title: t.name, logo: 'postgresql', tone: 'res', tag: t.database, glow: lit });
    const cw = b.w - 20;
    const rowH = L.compact ? 14 : 16;
    const headH = L.compact ? 13 : 14;
    const size = L.compact ? 8 : 8.8;
    let y = b.y + (L.compact ? 40 : 44);
    k.text('customers', b.x + 12, y, { size: size - 0.2, weight: 700, color: k.pal.muted, mono: true });
    y += L.compact ? 8 : 9;
    const customers: TableRow[] = t.customers.map(cells => ({ cells, tone: lit > 0 ? 'res' : undefined, glow: lit }));
    y += k.table(b.x + 10, y, [{ label: 'id', w: cw * 0.22, mono: true }, { label: 'name', w: cw * 0.78 }], customers, { rowH, size, headH });
    y += L.compact ? 14 : 18;
    k.text('orders', b.x + 12, y, { size: size - 0.2, weight: 700, color: k.pal.muted, mono: true });
    y += L.compact ? 8 : 9;
    const orders: TableRow[] = t.orders.map(cells => ({ cells }));
    k.table(b.x + 10, y, [{ label: 'id', w: cw * 0.22, mono: true }, { label: 'total', w: cw * 0.78, mono: true }], orders, { rowH, size, headH });
    if (!L.compact) k.text('Same tables, its own rows', b.x + 12, b.y + b.h - 16, { size: 8.6, color: k.pal.muted, max: b.w - 24 });
}
