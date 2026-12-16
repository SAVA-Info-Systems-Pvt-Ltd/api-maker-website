import type { LogoKey } from '../../../architectures/diagram/diagram.types';
import { Kit, Pt, TableRow, pt } from '../feature-kit';
import { FeatureLog, FeatureScene, Frame, clamp01, easeInOut, pulse, ramp, span } from '../feature-scene';

/*
 * Auto generated APIs : connect a database, get the APIs of every table.
 *
 *   Database (8 types) ── API Maker ── Generated APIs of products (17 + 17 schema APIs)
 *                             │
 *                    what the APIs do : query params, schema validation, streams
 *
 * From the backend (SupportedAPIListUtils, CrudGenApi, EAPIId, MongodbUtils.getTableMeta, ValidationUtils, TU) :
 * - MongoDB : 17 generated APIs, 17 schema APIs once the collection has a schema (detected from its first 100 documents)
 * - SQL tables : 14 of them (no replace by id, aggregate, array operations)
 * - /api/gen/<api path>/<instance>/<database>/<table>/... ; query params find, sort, skip, limit (1000), select, deep, getTotalCount
 * - schema APIs validate : AM_00001 "Please provide valid '{field}' field with type '{type}'.", AM_00002 minimum ; 400, saves 201
 * - streams send bunches of 1000 rows
 */

interface Box { x: number; y: number; w: number; h: number; }

interface Layout {
    compact: boolean;
    db: Box;
    app: Pt;
    core: Box;
    stage: Box;     // what the APIs do
    list: Box;      // generated APIs
    listRows: number;
}

const WIDE: Layout = {
    compact: false,
    db: { x: 16, y: 16, w: 182, h: 290 },
    app: pt(361, 34),
    core: { x: 226, y: 118, w: 270, h: 70 },
    stage: { x: 226, y: 204, w: 270, h: 210 },
    list: { x: 522, y: 16, w: 222, h: 398 },
    listRows: 17,
};

const COMPACT: Layout = {
    compact: true,
    db: { x: 12, y: 10, w: 356, h: 112 },
    app: pt(190, 142),
    core: { x: 12, y: 172, w: 356, h: 56 },
    stage: { x: 12, y: 240, w: 356, h: 212 },
    list: { x: 12, y: 464, w: 356, h: 126 },
    listRows: 4,
};

const DATABASES: [LogoKey, string][] = [
    ['mongodb', 'MongoDB'], ['postgresql', 'PostgreSQL'], ['mysql', 'MySQL'], ['sqlserver', 'SQL Server'],
    ['oracle', 'Oracle'], ['mariadb', 'MariaDB'], ['tidb', 'TiDB'], ['percona', 'Percona'],
];

const COLLECTIONS = ['customers', 'orders', 'products'];

// Generated APIs of a MongoDB collection : method, path after /api/gen/admin/shop/main/products, name
const APIS: [string, string, string][] = [
    ['GET', '/', 'Get all'],
    ['GET', '/stream', 'Get all by stream'],
    ['GET', '/get-by-id/:id', 'Get by id'],
    ['POST', '/save-single-or-multiple', 'Save single or multiple'],
    ['POST', '/master-save', 'Master save'],
    ['PUT', '/array-operations', 'Array operations'],
    ['PUT', '/update-many', 'Update many'],
    ['PUT', '/update-by-id/:id', 'Update by id'],
    ['PUT', '/replace-by-id/:id', 'Replace by id'],
    ['DELETE', '/:id', 'Remove by id'],
    ['POST', '/query', 'Query'],
    ['POST', '/query-stream', 'Query by stream'],
    ['POST', '/query/delete', 'Remove by query'],
    ['POST', '/aggregate', 'Aggregate'],
    ['POST', '/count', 'Count'],
    ['GET', '/distinct/:field', 'Distinct'],
    ['POST', '/distinct/:field', 'Distinct with query'],
];

const GEN_START = 1.0;   // first API row, in the second step
const GEN_GAP = 0.2;     // between two rows

// Products of the query step : name, price, stock
const PRODUCTS: [string, number, number][] = [
    ['Keyboard', 49, 12],
    ['Mouse', 19, 40],
    ['Monitor', 199, 5],
    ['Cable', 9, 100],
    ['Webcam', 79, 8],
];

export const AUTO_GENERATED_APIS: FeatureScene = {
    id: 'auto-generated-apis-from-database',
    aria: 'Diagram of the auto generated APIs of API Maker. A MongoDB database is connected with the connection string of a secret and '
        + 'its collections are found. For the products collection API Maker generates 17 APIs, and 17 schema APIs once a schema is '
        + 'detected from its documents; SQL tables get 14 of each. A get all call filters, sorts, limits and selects fields with query '
        + 'parameters, a schema API rejects invalid data with 400 errors and saves valid data with 201, and the stream API sends rows in '
        + 'bunches of 1000.',
    wide: [760, 430],
    compact: [380, 600],
    steps: [
        {
            label: 'Connect',
            icon: 'fa-plug',
            title: 'Connect your database.',
            text: 'Pick the connection string from your Secret. API Maker connects and lists every database, table and collection.',
            duration: 5.5,
            stillAt: 4.6,
        },
        {
            label: 'Generate',
            icon: 'fa-wand-magic-sparkles',
            title: 'Every table gets its APIs at once.',
            text: 'A MongoDB collection gets 17 generated APIs, from get all and streams to aggregate. A SQL table gets 14. No code.',
            duration: 7,
            stillAt: 6.2,
        },
        {
            label: 'Schema APIs',
            icon: 'fa-table-list',
            title: 'Schema APIs double them.',
            text: 'The schema is detected from the data (the first 100 documents, or the table columns). Its 17 schema APIs validate every write.',
            duration: 6.5,
            stillAt: 5.6,
        },
        {
            label: 'Query',
            icon: 'fa-filter',
            title: 'Ask for exactly the data you need.',
            text: 'find, sort, limit and select shape the answer on the server. skip, deep and getTotalCount are there too.',
            duration: 8,
            stillAt: 6.6,
        },
        {
            label: 'Validate',
            icon: 'fa-shield-halved',
            title: 'Invalid data never reaches the table.',
            text: 'A schema API answers 400 with a clear message for every field, and saves valid data with 201.',
            duration: 7.5,
            stillAt: 6.4,
        },
        {
            label: 'Stream',
            icon: 'fa-bars-staggered',
            title: 'Stream millions of rows.',
            text: 'The stream APIs read and send 1000 rows at a time and wait for the client, so memory stays flat whatever the size.',
            duration: 6.5,
            stillAt: 4.8,
        },
    ],
    legend: [['req', 'Request'], ['res', 'Data'], ['ok', 'Generated'], ['bad', 'Rejected']],
    metrics: [
        { label: 'Collections', unit: 'found', initial: '0', value: f => String(collectionsFound(f)) },
        { label: 'APIs', unit: 'for products', initial: '0', value: f => String(apisShown(f).gen + apisShown(f).schema) },
        { label: 'Last status', unit: 'HTTP', initial: '–', value: f => lastStatus(f) },
        { label: 'Rows streamed', unit: 'so far', initial: '0', value: f => streamed(f).toLocaleString('en-US') },
    ],
    logs: (s: number[]): FeatureLog[] => [
        { at: s[0] + 0.4, text: 'instance shop · MongoDB · connectionString.mongodb from Secret', tone: 'info' },
        { at: s[0] + 1.9, text: 'connected · reading databases and collections', tone: 'ok' },
        { at: s[0] + 3.1, text: 'shop · 3 collections found', tone: 'ok' },
        { at: s[1] + 0.8, text: 'products · generating APIs', tone: 'info' },
        { at: s[1] + GEN_START + 16 * GEN_GAP, text: 'products · 17 APIs live under /api/gen/admin/shop/main/products', tone: 'ok' },
        { at: s[2] + 0.4, text: 'schema detected from the first 100 documents', tone: 'info' },
        { at: s[2] + 3.0, text: 'products · 17 schema APIs under /api/schema/…', tone: 'ok' },
        { at: s[3] + 0.5, text: 'GET …/products?find={"price":{"$gt":20}}&sort=-price&limit=2&select=name,price', tone: 'req' },
        { at: s[3] + 5.4, text: '200 · 2 rows · name, price', tone: 'ok' },
        { at: s[4] + 0.4, text: 'POST /api/schema/admin/shop/main/products/save-single-or-multiple', tone: 'req' },
        { at: s[4] + 1.6, text: '400 · Please provide valid \'name\' field with type \'string\'.', tone: 'bad' },
        { at: s[4] + 4.7, text: '201 · saved · { "name": "Mic", "price": 25 }', tone: 'ok' },
        { at: s[5] + 0.4, text: 'GET /api/gen/admin/shop/main/products/stream', tone: 'req' },
        { at: s[5] + 1.2, text: 'streaming · 1000 rows per bunch · waits for the client', tone: 'res' },
    ],
    draw,
};

// ── Timeline values ───────────────────────────────────────────
function collectionsFound(f: Frame): number {
    return COLLECTIONS.filter((_, i) => f.T >= f.s[0] + 2.2 + i * 0.35).length;
}

function apisShown(f: Frame): { gen: number; schema: number } {
    let gen = 0;
    for (let i = 0; i < APIS.length; i++) if (f.T >= f.s[1] + GEN_START + i * GEN_GAP) gen++;
    return { gen, schema: f.T >= f.s[2] + 3.0 ? APIS.length : 0 };
}

function lastStatus(f: Frame): string {
    if (f.T >= f.s[4] + 4.7) return '201';
    if (f.T >= f.s[4] + 1.6) return '400';
    if (f.T >= f.s[3] + 5.4) return '200';
    return '–';
}

function streamed(f: Frame): number {
    const t = f.T - (f.s[5] + 1.2);
    if (t < 0) return 0;
    return Math.min(Math.floor(t / 0.42) + 1, 12) * 1000;
}

// ── Drawing ───────────────────────────────────────────────────
function draw(k: Kit, f: Frame): void {
    const L = f.compact ? COMPACT : WIDE;
    drawWires(k, f, L);
    drawDb(k, f, L);
    drawApp(k, f, L);
    drawCore(k, f, L);
    drawList(k, f, L);
    drawStage(k, f, L);
    drawTrips(k, f, L);
}

function appToCore(L: Layout): Pt[] {
    return [pt(L.app.x, L.app.y + 13), pt(L.app.x, L.core.y)];
}

function coreToDb(L: Layout): Pt[] {
    if (L.compact) return [pt(L.core.x + 60, L.core.y), pt(L.core.x + 60, L.db.y + L.db.h)];
    const y = L.core.y + L.core.h / 2;
    return [pt(L.core.x, y), pt(L.db.x + L.db.w, y)];
}

function coreToList(L: Layout): Pt[] {
    if (L.compact) return [pt(L.core.x + L.core.w - 60, L.core.y + L.core.h), pt(L.core.x + L.core.w - 60, L.list.y)];
    const y = L.core.y + L.core.h / 2;
    return [pt(L.core.x + L.core.w, y), pt(L.list.x, y)];
}

const rev = (pts: Pt[]) => pts.slice().reverse();

function drawWires(k: Kit, f: Frame, L: Layout): void {
    const connected = ramp(f.T, f.s[0] + 1.7, 0.5);
    k.wire(coreToDb(L), { flow: 'res', active: 0.3 * connected, alpha: 0.4 + 0.6 * connected, dash: connected > 0 ? undefined : [3, 4] });
    k.wire(coreToList(L), { flow: 'ok', active: 0.2, alpha: ramp(f.T, f.s[1] + 0.8, 0.4) });
    if (!L.compact) k.wire(appToCore(L), { flow: 'req', active: 0.2 });
}

function drawTrips(k: Kit, f: Frame, L: Layout): void {
    const s = f.s;
    const db = coreToDb(L);
    const up = appToCore(L);
    // The connection string leaves the secret for API Maker, API Maker reaches the database
    k.flight(rev(db), f.T, s[0] + 1.2, 0.5, 'info', { r: 3.2, ease: true });
    // Products : read, then APIs out to the list
    k.flight(db, f.T, s[1] + 0.3, 0.45, 'res');
    for (let i = 0; i < APIS.length; i++) k.flight(coreToList(L), f.T, s[1] + GEN_START - 0.3 + i * GEN_GAP, 0.3, 'ok', { r: 2.4 });
    // Query : request, database, response
    k.flight(up, f.T, s[3] + 0.6, 0.4, 'req');
    k.flight(rev(db), f.T, s[3] + 1.05, 0.35, 'req');
    k.flight(db, f.T, s[3] + 1.5, 0.35, 'res');
    k.flight(rev(up), f.T, s[3] + 5.0, 0.4, 'res');
    // Validation : the invalid body stops in API Maker, the valid one reaches the table
    k.flight(up, f.T, s[4] + 0.6, 0.4, 'req');
    k.flight(rev(up), f.T, s[4] + 1.2, 0.4, 'bad');
    k.flight(up, f.T, s[4] + 3.4, 0.4, 'req');
    k.flight(rev(db), f.T, s[4] + 3.9, 0.35, 'write');
    k.flight(rev(up), f.T, s[4] + 4.35, 0.4, 'ok');
    // Stream : bunches keep coming
    k.flight(up, f.T, s[5] + 0.4, 0.4, 'req');
    for (let i = 0; i < 12; i++) {
        const t = s[5] + 1.0 + i * 0.42;
        k.flight(db, f.T, t, 0.3, 'res', { r: 2.6 });
        k.flight(rev(up), f.T, t + 0.25, 0.3, 'res', { r: 2.6 });
    }
}

// ── Database ──────────────────────────────────────────────────
function drawDb(k: Kit, f: Frame, L: Layout): void {
    const b = L.db;
    const connected = f.T >= f.s[0] + 1.7;
    k.card(b.x, b.y, b.w, b.h, { title: 'Database', icon: 'database', tone: 'res', tag: '8 types', glow: pulse(f.T, f.s[0] + 1.7, 1) });
    // The 8 database types, MongoDB picked
    const pick = ramp(f.T, f.s[0] + 0.3, 0.4);
    const size = L.compact ? 22 : 26;
    const cols = L.compact ? 8 : 4;
    const gapX = L.compact ? 41 : 42;
    const x0 = L.compact ? b.x + 26 : b.x + 28;
    const y0 = b.y + (L.compact ? 50 : 54);
    DATABASES.forEach(([logo], i) => {
        const cx = x0 + (i % cols) * gapX;
        const cy = y0 + Math.floor(i / cols) * (size + 10);
        k.push(i === 0 ? 1 : 0.55 + 0.45 * (1 - pick));
        k.logoBadge(cx, cy, size, logo);
        k.pop();
        if (i === 0 && pick > 0) {
            k.push(pick);
            k.ctx.strokeStyle = k.tone('ok');
            k.ctx.lineWidth = 1.6;
            k.rr(cx - size / 2 - 3, cy - size / 2 - 3, size + 6, size + 6, 8);
            k.ctx.stroke();
            k.pop();
        }
    });
    // shop and its collections
    const listY = L.compact ? b.y + 86 : b.y + 134;
    if (!L.compact) {
        k.ctx.strokeStyle = k.pal.rowEdge;
        k.ctx.lineWidth = 1;
        k.ctx.beginPath();
        k.ctx.moveTo(b.x + 10, listY - 14);
        k.ctx.lineTo(b.x + b.w - 10, listY - 14);
        k.ctx.stroke();
        k.logo('mongodb', b.x + 18, listY + 2, 14);
        k.text('shop', b.x + 30, listY + 2, { size: 10.5, weight: 700 });
        k.text(connected ? 'connected' : 'not connected', b.x + b.w - 12, listY + 2, {
            size: 8.4, weight: 600, align: 'right', color: connected ? k.tone('ok') : k.pal.faint,
        });
    }
    const selected = f.T >= f.s[1] + 0.2;
    COLLECTIONS.forEach((name, i) => {
        const a = ramp(f.T, f.s[0] + 2.2 + i * 0.35, 0.35);
        if (a <= 0) return;
        const isProducts = name === 'products';
        const glow = isProducts && selected ? 1 : 0;
        k.push(a);
        if (L.compact) {
            const w = 104;
            const cx = b.x + 10 + i * (w + 8);
            k.chip(cx, listY + 10, name, { tone: glow ? 'ok' : 'info', icon: 'table', size: 9, plain: !glow });
        } else {
            const y = listY + 18 + i * 25;
            k.rr(b.x + 10, y, b.w - 20, 21, 6);
            k.ctx.fillStyle = glow ? k.tint('ok') : k.pal.row;
            k.ctx.fill();
            if (glow) {
                k.ctx.fillStyle = k.tone('ok');
                k.ctx.fillRect(b.x + 10, y + 4, 2, 13);
            }
            k.icon('table', b.x + 22, y + 10.5, 9, glow ? k.tone('ok') : k.pal.muted);
            k.text(name, b.x + 32, y + 10.5, { size: 10, weight: glow ? 700 : 500 });
            if (isProducts && apisShown(f).gen > 0) {
                const n = apisShown(f).gen + apisShown(f).schema;
                k.text(`${n} APIs`, b.x + b.w - 16, y + 10.5, { size: 8.6, weight: 700, color: k.tone('ok'), align: 'right' });
            }
        }
        k.pop();
    });
    // SQL tables get 14 + 14
    if (!L.compact) {
        const a = ramp(f.T, f.s[1] + 5.2, 0.5);
        if (a > 0) {
            k.push(a);
            k.text('SQL tables : 14 + 14 APIs', b.x + b.w / 2, b.y + b.h - 34, { size: 8.6, weight: 600, color: k.pal.muted, align: 'center' });
            k.text('no aggregate, array ops, replace', b.x + b.w / 2, b.y + b.h - 20, { size: 8.2, color: k.pal.faint, align: 'center' });
            k.pop();
        }
    }
}

// ── App and API Maker ─────────────────────────────────────────
function drawApp(k: Kit, f: Frame, L: Layout): void {
    k.pill(L.app.x, L.app.y, 'Your app', { icon: 'laptop-code', tone: 'info', size: L.compact ? 9.4 : 10, h: 24 });
}

function drawCore(k: Kit, f: Frame, L: Layout): void {
    const b = L.core;
    const s = f.s;
    k.core(b.x, b.y, b.w, b.h, { sub: f.T >= s[0] + 1.7 ? 'shop · MongoDB' : 'shop', glow: pulse(f.T, s[1] + GEN_START + 16 * GEN_GAP, 1.4) });
    let status = 'waiting for a database';
    let tone: 'info' | 'ok' | 'bad' | 'res' | 'warn' = 'info';
    if (f.T >= s[0] + 0.8) status = 'connectionString.mongodb · from your Secret';
    if (f.T >= s[0] + 1.7) { status = 'connected · reading collections'; tone = 'ok'; }
    if (f.T >= s[0] + 3.2) { status = '3 collections ready'; tone = 'ok'; }
    if (f.T >= s[1] + 0.8) { status = 'generating the APIs of products…'; tone = 'info'; }
    if (f.T >= s[1] + GEN_START + 16 * GEN_GAP) { status = '17 APIs generated'; tone = 'ok'; }
    if (f.T >= s[2] + 0.3) { status = 'schema detected · validations ready'; tone = 'ok'; }
    if (f.T >= s[3] + 0.9) { status = 'find · sort · limit · select'; tone = 'res'; }
    if (f.T >= s[4] + 0.9) { status = 'validating against the schema'; tone = 'warn'; }
    if (f.T >= s[4] + 1.5) { status = '2 fields invalid · nothing saved'; tone = 'bad'; }
    if (f.T >= s[4] + 3.7) { status = 'valid · saving'; tone = 'ok'; }
    if (f.T >= s[4] + 4.4) { status = 'saved · 201 Created'; tone = 'ok'; }
    if (f.T >= s[5] + 0.8) { status = 'streaming · 1000 rows per bunch'; tone = 'res'; }
    const y = b.y + (L.compact ? 40 : 47);
    k.dot(b.x + 16, y, 3, k.tone(tone));
    k.text(status, b.x + 26, y, { size: L.compact ? 9 : 9.6, weight: 600, color: k.pal.text, max: b.w - 38 });
}

// ── Generated APIs ────────────────────────────────────────────
function drawList(k: Kit, f: Frame, L: Layout): void {
    const b = L.list;
    const { gen, schema } = apisShown(f);
    const flip = ramp(f.T, f.s[2] + 3.0, 0.5);
    k.card(b.x, b.y, b.w, b.h, { title: 'products · APIs', icon: 'plug', tone: 'ok', tag: `${gen + schema}`, glow: pulse(f.T, f.s[2] + 3.0, 1) });

    // Tabs : generated, and schema once there is a schema
    const tabY = b.y + 42;
    const genW = k.pillWidth(`gen ${gen}`, { size: 8.4 });
    k.chip(b.x + 10, tabY, `gen ${gen}`, { size: 8.4, tone: 'ok', solid: flip < 0.5 });
    k.push(0.35 + 0.65 * flip);
    k.chip(b.x + 16 + genW, tabY, `schema ${schema}`, { size: 8.4, tone: 'write', solid: flip >= 0.5, plain: flip <= 0 });
    k.pop();
    const base = flip >= 0.5 ? '/api/schema/admin/shop/main/products' : '/api/gen/admin/shop/main/products';
    k.text(base, b.x + 10, tabY + 18, { size: 7.8, mono: true, color: k.pal.muted, max: b.w - 20 });

    // Rows : a window over the list on phones, the newest at the bottom
    const top = tabY + 30;
    const rowH = L.compact ? 15 : 18.6;
    const used = usedRow(f);
    // Phones : the window follows the newest API, or the one in use
    const first = used >= 0 ? Math.max(0, Math.min(used - 1, APIS.length - L.listRows)) : Math.max(0, Math.min(gen - L.listRows, APIS.length - L.listRows));
    for (let i = first; i < Math.min(gen, first + L.listRows); i++) {
        const [method, path, name] = APIS[i];
        const born = f.s[1] + GEN_START + i * GEN_GAP;
        const a = ramp(f.T, born, 0.25);
        const y = top + (i - first) * rowH + (1 - a) * 6;
        k.push(a);
        const lit = used === i ? 1 : 0;
        if (lit) {
            k.rr(b.x + 6, y - rowH / 2 + 1, b.w - 12, rowH - 2, 5);
            k.ctx.fillStyle = k.tint('req');
            k.ctx.fill();
        }
        const mw = k.method(b.x + 10, y, method, L.compact ? 7.6 : 7.8);
        k.text(path, b.x + 16 + mw, y, { size: L.compact ? 8.4 : 8.6, mono: true, weight: 500, max: b.w - mw - 30 });
        if (L.compact) k.text(name, b.x + b.w - 10, y, { size: 8.2, color: k.pal.muted, align: 'right' });
        k.pop();
        const flash = pulse(f.T, born, 0.5);
        if (flash > 0) k.dot(b.x + b.w - 12, y, 2.6 * flash, k.tone('ok'));
    }
}

// The API used by the current step
function usedRow(f: Frame): number {
    if (f.step === 3) return 0;
    if (f.step === 4) return 3;
    if (f.step === 5) return 1;
    return -1;
}

// ── What the APIs do ──────────────────────────────────────────
function drawStage(k: Kit, f: Frame, L: Layout): void {
    const b = L.stage;
    const s = f.s;
    const schemaA = span(f.T, s[2] + 0.2, s[3] + 0.2, 0.4, 0.4);
    const queryA = span(f.T, s[3] + 0.3, s[4] + 0.2, 0.4, 0.4);
    const validA = span(f.T, s[4] + 0.2, s[5] + 0.2, 0.4, 0.4);
    const streamA = span(f.T, s[5] + 0.2, s[5] + 6.5, 0.4, 0.4);
    const secretA = span(f.T, s[0] + 0.2, s[1] + 0.3, 0.4, 0.4);
    const urlA = span(f.T, s[1] + 0.4, s[2] + 0.2, 0.4, 0.4);
    if (secretA > 0) drawSecret(k, f, L, b, secretA);
    if (urlA > 0) drawAnatomy(k, f, L, b, urlA);
    if (schemaA > 0) drawSchema(k, f, L, b, schemaA);
    if (queryA > 0) drawQuery(k, f, L, b, queryA);
    if (validA > 0) drawValidation(k, f, L, b, validA);
    if (streamA > 0) drawStream(k, f, L, b, streamA);
}

// The connection string comes from a Secret, stored encrypted
function drawSecret(k: Kit, f: Frame, L: Layout, b: Box, alpha: number): void {
    const t0 = f.s[0];
    k.push(alpha);
    const lines = [
        'connectionString: {',
        '    mongodb: \'mongodb://••••@10.0.0.5:27017\',',
        '    postgresql: \'postgresql://••••@10.0.0.6\',',
        '},',
    ];
    k.editor(b.x, b.y, b.w, L.compact ? b.h : 128, lines, {
        title: 'Secret · default', tag: 'encrypted', tagTone: 'write', size: L.compact ? 8.4 : 8.8, lh: L.compact ? 14 : 16,
        hl: f.T >= t0 + 0.8 ? 1 : undefined, hlTone: f.T >= t0 + 0.8 && f.T < t0 + 2.2 ? 'info' : undefined,
    });
    if (!L.compact) {
        const a = ramp(f.T, t0 + 2.2, 0.4);
        k.push(a);
        k.text('Instances pick a connection string by its path :', b.x + 4, b.y + 150, { size: 8.8, color: k.pal.muted });
        k.chip(b.x + 4, b.y + 172, 'connectionString.mongodb', { size: 8.6, mono: true, tone: 'info', icon: 'key' });
        k.text('change it once, every API follows', b.x + 4, b.y + 196, { size: 8.8, color: k.pal.muted });
        k.pop();
    }
    k.pop();
}

// Every generated API has its own URL
function drawAnatomy(k: Kit, f: Frame, L: Layout, b: Box, alpha: number): void {
    const t0 = f.s[1];
    k.push(alpha);
    k.card(b.x, b.y, b.w, b.h, { title: 'One URL per API', icon: 'link', tone: 'info', tag: 'GET · Get by id' });
    const parts: [string, string, 'req' | 'ok' | 'write' | 'res' | 'info' | 'warn'][] = [
        ['/api/gen', 'generated', 'ok'],
        ['/admin', 'your API path', 'info'],
        ['/shop', 'instance', 'res'],
        ['/main', 'database', 'res'],
        ['/products', 'table', 'write'],
        ['/get-by-id/7', 'the API', 'warn'],
    ];
    const size = L.compact ? 8.8 : 9.2;
    const perRow = L.compact ? 3 : 3;
    const rowGap = L.compact ? 46 : 58;
    const top = b.y + (L.compact ? 50 : 58);
    for (let r = 0; r < 2; r++) {
        const row = parts.slice(r * perRow, r * perRow + perRow);
        const widths = row.map(([t]) => k.pillWidth(t, { size, mono: true }));
        const total = widths.reduce((a, w) => a + w, 0) + (row.length - 1) * 4;
        let x = b.x + (b.w - total) / 2;
        row.forEach(([text, label, tone], i) => {
            const a = ramp(f.T, t0 + 0.6 + (r * perRow + i) * 0.35, 0.3);
            k.push(a);
            k.chip(x, top + r * rowGap, text, { size, mono: true, tone, solid: true });
            k.text(label, x + widths[i] / 2, top + r * rowGap + 17, { size: 8.2, color: k.pal.muted, align: 'center' });
            k.pop();
            x += widths[i] + 4;
        });
    }
    if (!L.compact) {
        const a = ramp(f.T, t0 + 3.2, 0.4);
        k.push(a);
        k.text('and /api/schema/… once the table has a schema', b.x + b.w / 2, b.y + b.h - 18, { size: 8.6, color: k.pal.muted, align: 'center' });
        k.pop();
    }
    k.pop();
}

function drawSchema(k: Kit, f: Frame, L: Layout, b: Box, alpha: number): void {
    const s = f.s;
    k.push(alpha);
    k.card(b.x, b.y, b.w, b.h, { title: 'products · schema', icon: 'table-list', tone: 'write', tag: '100 docs read' });
    const fields: [string, string, string][] = [
        ['_id', 'objectId', 'primary key'],
        ['name', 'string', 'required'],
        ['price', 'number', 'min 0'],
        ['stock', 'number', ''],
    ];
    const cw = b.w - 20;
    const rows: TableRow[] = fields.map((row, i) => ({
        cells: row,
        alpha: ramp(f.T, s[2] + 0.5 + i * 0.3, 0.3),
        cellTone: [null, 'write', row[2] ? 'warn' : null],
    }));
    k.table(b.x + 10, b.y + 36, [
        { label: 'field', w: cw * 0.28, mono: true },
        { label: '__type', w: cw * 0.34, mono: true },
        { label: 'validations', w: cw * 0.38 },
    ], rows, { rowH: L.compact ? 19 : 22, size: L.compact ? 8.8 : 9.4 });
    if (!L.compact) {
        k.text('SQL : read from the table columns', b.x + b.w / 2, b.y + b.h - 16, { size: 8.6, color: k.pal.muted, align: 'center' });
    }
    k.pop();
}

function drawQuery(k: Kit, f: Frame, L: Layout, b: Box, alpha: number): void {
    const t0 = f.s[3];
    k.push(alpha);
    k.card(b.x, b.y, b.w, b.h, { title: 'GET …/products', icon: 'filter', tone: 'req', tag: '?find&sort&limit&select' });

    // Params, lit one after the other as they shape the answer
    const params: [string, number][] = [
        ['find: { price: { $gt: 20 } }', 2.0],
        ['sort: -price', 2.8],
        ['limit: 2', 3.7],
        ['select: name,price', 4.4],
    ];
    const size = L.compact ? 7.8 : 8;
    let px = b.x + 10;
    let py = b.y + 40;
    for (const [text, at] of params) {
        const w = k.pillWidth(text, { size, mono: true });
        if (px + w > b.x + b.w - 8) {
            px = b.x + 10;
            py += 18;
        }
        const on = f.T >= t0 + at;
        const lit = pulse(f.T, t0 + at, 0.9);
        k.push(0.35 + 0.65 * ramp(f.T, t0 + 0.5, 0.4));
        k.chip(px, py, text, { size, mono: true, tone: on ? 'req' : 'info', solid: lit > 0.2, plain: !on });
        k.pop();
        px += w + 5;
    }

    // Rows : filtered, sorted, limited, then the stock column goes
    const find = ramp(f.T, t0 + 2.0, 0.5);
    const sort = ramp(f.T, t0 + 2.8, 0.7, easeInOut);
    const limit = ramp(f.T, t0 + 3.7, 0.5);
    const select = ramp(f.T, t0 + 4.4, 0.5);
    const kept = PRODUCTS.filter(p => p[1] > 20).sort((a, c) => c[1] - a[1]).map(p => p[0]);
    const dropped = PRODUCTS.filter(p => p[1] <= 20).map(p => p[0]);
    const rowH = L.compact ? 14.5 : 17;
    const cw = b.w - 20;
    const top = py + 14;
    const rows: TableRow[] = PRODUCTS.map((p, i) => {
        const out = p[1] <= 20;
        const order = kept.indexOf(p[0]);
        // Filtered rows sink under the kept ones while those are sorted
        const target = out ? kept.length + dropped.indexOf(p[0]) : order;
        const dy = (target - i) * rowH * sort;
        const cut = order >= 2 ? limit : 0;
        return {
            cells: [p[0], String(p[1]), String(p[2])],
            alpha: out ? 1 - 0.85 * find : 1 - 0.85 * cut,
            strike: out ? find : cut,
            dy,
            tone: !out && order < 2 && limit > 0.5 ? 'res' : undefined,
            glow: limit,
        };
    });
    k.table(b.x + 10, top, [
        { label: 'name', w: cw * 0.44 },
        { label: 'price', w: cw * 0.28, align: 'right', mono: true },
        { label: 'stock', w: cw * 0.28, align: 'right', mono: true },
    ], rows, { rowH, size: L.compact ? 8.4 : 8.8, headH: 15, colAlpha: [1, 1, 1 - 0.85 * select] });

    // The answer
    const done = ramp(f.T, t0 + 5.4, 0.3);
    if (done > 0) {
        k.push(done);
        const y = b.y + b.h - 13;
        const w = k.status(b.x + 12, y, 200, { size: 8 });
        k.text('[{ name: "Monitor", price: 199 }, …]', b.x + 18 + w, y, { size: 8, mono: true, color: k.pal.muted, max: b.w - w - 28 });
        k.pop();
    }
    k.pop();
}

function drawValidation(k: Kit, f: Frame, L: Layout, b: Box, alpha: number): void {
    const t0 = f.s[4];
    k.push(alpha);
    k.card(b.x, b.y, b.w, b.h, { title: 'POST …/save-single-or-multiple', icon: 'shield-halved', tone: 'warn', tag: 'schema API' });
    const size = L.compact ? 8.4 : 8.8;
    const compact = L.compact;
    // First try : invalid, answered 400, one message per field
    const y1 = b.y + (compact ? 38 : 42);
    k.code(b.x + 12, y1 - 7, ['{ "name": "", "price": -5 }'], { lang: 'json', size, lh: 14, onCard: true });
    const err = ramp(f.T, t0 + 1.5, 0.3);
    if (err > 0) {
        k.push(err);
        const y = y1 + (compact ? 18 : 22);
        const w = k.status(b.x + 12, y, 400, { label: 'Bad Request', size: 8.2 });
        k.text('nothing saved', b.x + 20 + w, y, { size: 8.4, weight: 600, color: k.tone('bad') });
        const msgs = ['Please provide valid \'name\' field with type \'string\'.', 'Please provide minimum \'0\' for \'price\' field.'];
        msgs.forEach((msg, i) => {
            const a = ramp(f.T, t0 + 1.7 + i * 0.3, 0.3);
            k.push(a);
            const my = y + (compact ? 16 : 19) + i * (compact ? 14 : 17);
            k.icon('circle-xmark', b.x + 18, my, 8.5, k.tone('bad'));
            k.text(msg, b.x + 28, my, { size: compact ? 7.8 : 8.2, color: k.pal.text, max: b.w - 38 });
            k.pop();
        });
        k.pop();
    }
    // Second try : valid, saved with 201
    const y2 = b.y + (compact ? 116 : 148);
    const retry = ramp(f.T, t0 + 3.2, 0.4);
    if (retry > 0) {
        k.push(retry);
        k.ctx.strokeStyle = k.pal.rowEdge;
        k.ctx.lineWidth = 1;
        k.ctx.beginPath();
        k.ctx.moveTo(b.x + 10, y2 - (compact ? 14 : 18));
        k.ctx.lineTo(b.x + b.w - 10, y2 - (compact ? 14 : 18));
        k.ctx.stroke();
        k.code(b.x + 12, y2 - 7, ['{ "name": "Mic", "price": 25 }'], { lang: 'json', size, lh: 14, onCard: true });
        const ok = ramp(f.T, t0 + 4.7, 0.35);
        if (ok > 0) {
            k.push(ok);
            const y = y2 + (compact ? 18 : 24);
            const w = k.status(b.x + 12, y, 201, { label: 'Created', size: 8.2 });
            k.text('saved in products', b.x + 20 + w, y, { size: 8.6, weight: 600, color: k.tone('ok') });
            k.tick(b.x + b.w - 24, y2 + (compact ? 6 : 10), compact ? 18 : 22, ramp(f.T, t0 + 4.8, 0.6), 'ok');
            k.pop();
        }
        k.pop();
    }
    k.pop();
}

function drawStream(k: Kit, f: Frame, L: Layout, b: Box, alpha: number): void {
    const t0 = f.s[5];
    k.push(alpha);
    k.card(b.x, b.y, b.w, b.h, { title: 'GET …/products/stream', icon: 'bars-staggered', tone: 'res', tag: '1000 rows / bunch' });
    // Bunches leave one after the other ; at most two are held
    const n = streamed(f) / 1000;
    const lane = b.y + (L.compact ? 60 : 70);
    const w = L.compact ? 64 : 58;
    k.text('MongoDB cursor', b.x + 12, lane - 20, { size: 8.4, weight: 600, color: k.pal.muted });
    k.text('your app', b.x + b.w - 12, lane - 20, { size: 8.4, weight: 600, color: k.pal.muted, align: 'right' });
    k.wire([pt(b.x + 12, lane), pt(b.x + b.w - 12, lane)], { color: k.pal.track, w: 1, arrow: true });
    for (let i = 0; i < 12; i++) {
        const t = t0 + 1.2 + i * 0.42;
        const p = clamp01((f.T - t) / 1.6);
        if (f.T < t || p >= 1) continue;
        const x = b.x + 10 + p * (b.w - w - 20);
        k.push(Math.min(1, (1 - p) * 3));
        k.chip(x, lane, `${(i * 1000 + 1).toLocaleString('en-US')}+`, { size: 7.8, mono: true, tone: 'res' });
        k.pop();
    }
    const my = lane + (L.compact ? 34 : 44);
    k.text('memory', b.x + 12, my, { size: 8.6, weight: 600, color: k.pal.muted });
    const mem = n > 0 ? 0.22 + 0.04 * Math.sin(f.A * 3) : 0.06;
    k.bar(b.x + 64, my - 3.5, b.w - 76, 7, mem, 'ok');
    k.text('flat : read one bunch while the other is sent', b.x + 12, my + 20, { size: 8.4, color: k.pal.muted, max: b.w - 24 });
    const rowsY = my + (L.compact ? 38 : 44);
    k.text(`${(n * 1000).toLocaleString('en-US')} rows sent`, b.x + 12, rowsY, { size: 10, weight: 700, color: k.tone('res') });
    k.pop();
}
