import type { LogoKey } from '../../../architectures/diagram/diagram.types';
import { Kit, MorphLine, Pt, TableRow, pt } from '../feature-kit';
import { FeatureLog, FeatureScene, Frame, Tone, clamp01, pulse, ramp, span, typed } from '../feature-scene';

/*
 * Deep populate : one call returns nested data read from several tables, in any database of the instance.
 *
 *   GET cities?deep=[…]  ──  API Maker  ──  cities · database geo
 *                                      ──  states · database geo          one query per level :
 *                                      ──  countries · database catalog   { t_key: { $in: [ keys ] } }
 *   nested JSON  ◀──────────────────────
 *
 * From the backend (CrudHelperUtils.getDeep / getDataForDeep) : for each deep item, the s_key values of the rows read so far
 * are collected and the target table is read once with { [t_key]: { $in: [...] } } through its own query API, the rows are
 * keyed by t_key (grouped with isMultiple) and put in place, then the nested deep runs. Field access is checked at every level.
 * The tables are the ones of the docs (query-params/deep.md), on one PostgreSQL instance : related rows on another instance are a
 * feature of API Maker Enterprise, which this page does not show. An item without t_db and t_instance stays where it is.
 */

interface Box { x: number; y: number; w: number; h: number; }

interface Layout {
    compact: boolean;
    request: Box;
    core: Box;
    queries: Box;
    tables: Box[] | null; // cities, states, countries
    response: Box;
}

const WIDE: Layout = {
    compact: false,
    request: { x: 16, y: 14, w: 300, h: 172 },
    core: { x: 16, y: 200, w: 300, h: 60 },
    queries: { x: 16, y: 274, w: 300, h: 142 },
    tables: [
        { x: 336, y: 14, w: 196, h: 110 },
        { x: 336, y: 138, w: 196, h: 128 },
        { x: 336, y: 280, w: 196, h: 92 },
    ],
    response: { x: 550, y: 14, w: 196, h: 402 },
};

const COMPACT: Layout = {
    compact: true,
    request: { x: 12, y: 10, w: 356, h: 160 },
    core: { x: 12, y: 180, w: 356, h: 50 },
    queries: { x: 12, y: 240, w: 356, h: 118 },
    tables: null,
    response: { x: 12, y: 368, w: 356, h: 254 },
};

const REQUEST = [
    'deep: [{',
    '  s_key: \'state_id\',',
    '  t_col: \'states\', t_key: \'id\',',
    '  deep: [{',
    '    s_key: \'country_id\',',
    '    t_db: \'catalog\',',
    '    t_col: \'countries\', t_key: \'id\',',
    '  }],',
    '}]',
];

interface TableDef {
    name: string;
    logo: LogoKey;
    where: string;
    cols: string[];
    rows: string[][];
    hit: string[];        // ids read by the query
}

const TABLES: TableDef[] = [
    {
        name: 'cities', logo: 'postgresql', where: 'geo', cols: ['id', 'city_name', 'state_id'],
        rows: [['101', 'AHMEDABAD', '201'], ['105', 'KOCHI', '202'], ['108', 'AMRITSAR', '203']], hit: ['101', '105', '108'],
    },
    {
        name: 'states', logo: 'postgresql', where: 'geo', cols: ['id', 'state_name', 'country_id'],
        rows: [['201', 'GUJARAT', '301'], ['202', 'KERALA', '301'], ['203', 'PUNJAB', '301'], ['204', 'ARIZONA', '302']],
        hit: ['201', '202', '203'],
    },
    {
        name: 'countries', logo: 'postgresql', where: 'catalog', cols: ['id', 'country_name'],
        rows: [['301', 'INDIA'], ['302', 'USA']], hit: ['301'],
    },
];

// The query of each level : when it leaves API Maker (seconds into its step), what it asks
const QUERIES: { step: number; at: number; find: string; rows: number }[] = [
    { step: 1, at: 0.4, find: 'find: {}', rows: 3 },
    { step: 2, at: 1.5, find: 'id: { $in: [201, 202, 203] }', rows: 3 },
    { step: 3, at: 1.5, find: 'id: { $in: [301] }', rows: 1 },
];
const QUERY_TRIP = 0.45;  // API Maker to the table
const ROWS_BACK = 0.9;    // after arriving, the rows leave for API Maker
const FILLED = 1.9;       // after the query left, the JSON starts to change

// Nested JSON, level by level
const L1: MorphLine[] = [
    { key: 'o', text: '[' },
    { key: 'c1o', text: '  {', logo: 'postgresql' },
    { key: 'c1id', text: '    "id": 101,' },
    { key: 'c1n', text: '    "city_name": "AHMEDABAD",' },
    { key: 'c1s', text: '    "state_id": 201' },
    { key: 'c1c', text: '  },' },
    { key: 'c2', text: '  { "id": 105, "state_id": 202 },' },
    { key: 'c3', text: '  { "id": 108, "state_id": 203 }' },
    { key: 'x', text: ']' },
];

const L2: MorphLine[] = [
    { key: 'o', text: '[' },
    { key: 'c1o', text: '  {', logo: 'postgresql' },
    { key: 'c1id', text: '    "id": 101,' },
    { key: 'c1n', text: '    "city_name": "AHMEDABAD",' },
    { key: 'c1s', text: '    "state_id": {', logo: 'postgresql' },
    { key: 's1id', text: '      "id": 201,' },
    { key: 's1n', text: '      "state_name": "GUJARAT",' },
    { key: 's1c', text: '      "country_id": 301' },
    { key: 's1x', text: '    }' },
    { key: 'c1c', text: '  },' },
    { key: 'c2', text: '  { "id": 105, "state_id": {…} },' },
    { key: 'c3', text: '  { "id": 108, "state_id": {…} }' },
    { key: 'x', text: ']' },
];

const L3: MorphLine[] = [
    { key: 'o', text: '[' },
    { key: 'c1o', text: '  {', logo: 'postgresql' },
    { key: 'c1id', text: '    "id": 101,' },
    { key: 'c1n', text: '    "city_name": "AHMEDABAD",' },
    { key: 'c1s', text: '    "state_id": {', logo: 'postgresql' },
    { key: 's1id', text: '      "id": 201,' },
    { key: 's1n', text: '      "state_name": "GUJARAT",' },
    { key: 's1c', text: '      "country_id": {', logo: 'postgresql' },
    { key: 'k1id', text: '        "id": 301,' },
    { key: 'k1n', text: '        "country_name": "INDIA"' },
    { key: 'k1x', text: '      }' },
    { key: 's1x', text: '    }' },
    { key: 'c1c', text: '  },' },
    { key: 'c2', text: '  { "id": 105, "state_id": {…} },' },
    { key: 'c3', text: '  { "id": 108, "state_id": {…} }' },
    { key: 'x', text: ']' },
];

export const DEEP_POPULATE: FeatureScene = {
    id: 'deep-populate',
    aria: 'Diagram of deep populate in API Maker. One request to the cities table of a PostgreSQL instance asks to populate state_id '
        + 'from the states table and, inside it, country_id from the countries table of another database. API Maker reads the cities, '
        + 'collects their state ids and reads the states once with id in 201, 202 and 203, then reads the countries once with id in 301, '
        + 'and puts every object in place. Three queries for three levels, whatever the number of rows, and one nested JSON response.',
    wide: [760, 430],
    compact: [380, 630],
    steps: [
        {
            label: 'Ask once',
            icon: 'fa-paper-plane',
            title: 'Say what to populate, in one request.',
            text: 'deep names the key to follow and where its rows live: the database, the table and its key. Levels nest.',
            duration: 6,
            stillAt: 4.9,
        },
        {
            label: 'First table',
            icon: 'fa-table',
            title: 'The first table is read as usual.',
            text: 'API Maker reads the cities. Each row holds a state_id: a key into the states.',
            duration: 5.5,
            stillAt: 4.6,
        },
        {
            label: 'Batch keys',
            icon: 'fa-layer-group',
            title: 'Keys are collected, then read in one query.',
            text: 'The state ids of all rows go in a single $in query. The rows come back keyed by id and replace the numbers.',
            duration: 7,
            stillAt: 4.8,
        },
        {
            label: 'Next level',
            icon: 'fa-sitemap',
            title: 'Every level repeats it, in any database of the instance.',
            text: 'Inside each state, country_id is read from the database catalog the same way: one query with $in, however many rows point to it.',
            duration: 6.5,
            stillAt: 4.6,
        },
        {
            label: 'No N+1',
            icon: 'fa-gauge-high',
            title: 'One query per level, not per row.',
            text: 'Three levels cost three queries. Reading row by row would have cost seven here, and thousands on real data.',
            duration: 5.5,
            stillAt: 4.2,
        },
        {
            label: 'Shape it',
            icon: 'fa-sliders',
            title: 'Filter and shape every level.',
            text: 'Each deep item takes find, select, sort, skip, limit and isMultiple. With relations in the schema, deep=state_id is enough.',
            duration: 7,
            stillAt: 5.6,
        },
    ],
    legend: [['req', 'Query'], ['res', 'Rows'], ['cache', 'Collected keys'], ['ok', 'Response']],
    metrics: [
        { label: 'Levels', unit: 'populated', initial: '0', value: f => String(level(f)) },
        { label: 'DB queries', unit: 'sent', initial: '0', value: f => String(queriesSent(f)) },
        { label: 'Databases', unit: 'read', initial: '0', value: f => String(databasesRead(f)) },
        { label: 'API calls', unit: 'from the app', initial: '0', value: f => (f.T >= f.s[0] + 4.3 ? '1' : '0') },
    ],
    logs: (s: number[]): FeatureLog[] => [
        { at: s[0] + 0.3, text: 'GET /api/gen/admin/postgresql/geo/cities?deep=[…]', tone: 'req' },
        { at: s[0] + 4.6, text: 'deep · 2 levels · geo.states · catalog.countries', tone: 'info' },
        { at: s[1] + 0.4, text: 'postgresql · geo.cities · find {} · 3 rows', tone: 'req' },
        { at: s[2] + 0.4, text: 'collect state_id of 3 rows · [201, 202, 203]', tone: 'cache' },
        { at: s[2] + 1.5, text: 'postgresql · geo.states · { id: { $in: [201, 202, 203] } }', tone: 'req' },
        { at: s[2] + 3.4, text: 'states keyed by id · put in place of state_id', tone: 'ok' },
        { at: s[3] + 0.4, text: 'collect country_id · [301, 301, 301] → [301]', tone: 'cache' },
        { at: s[3] + 1.5, text: 'postgresql · catalog.countries · { id: { $in: [301] } }', tone: 'req' },
        { at: s[3] + 3.4, text: '200 · nested response · 3 queries for 3 levels', tone: 'ok' },
        { at: s[4] + 0.4, text: 'row by row : 1 + 3 + 3 = 7 queries · deep : 3', tone: 'info' },
        { at: s[5] + 0.4, text: 'deep item options : find · select · sort · skip · limit · isMultiple', tone: 'info' },
        { at: s[5] + 3.6, text: 'relations in the schema : ?deep=state_id', tone: 'ok' },
    ],
    draw,
};

// ── Timeline values ───────────────────────────────────────────
function queryAt(f: Frame, i: number): number {
    return f.s[QUERIES[i].step] + QUERIES[i].at;
}

function queriesSent(f: Frame): number {
    return QUERIES.filter((_, i) => f.T >= queryAt(f, i)).length;
}

// The databases of the tables read so far : cities and states are in one
function databasesRead(f: Frame): number {
    return new Set(TABLES.slice(0, queriesSent(f)).map(t => t.where)).size;
}

function level(f: Frame): number {
    let n = 0;
    for (let i = 1; i < QUERIES.length; i++) if (f.T >= queryAt(f, i) + FILLED) n++;
    return n;
}

// ── Drawing ───────────────────────────────────────────────────
function draw(k: Kit, f: Frame): void {
    const L = f.compact ? COMPACT : WIDE;
    drawWires(k, f, L);
    drawRequest(k, f, L);
    drawCore(k, f, L);
    drawQueries(k, f, L);
    if (L.tables) L.tables.forEach((b, i) => drawTable(k, f, b, i));
    drawResponse(k, f, L);
    drawTrips(k, f, L);
    drawKeys(k, f, L);
    if (f.step === 4) drawCompare(k, f, L);
}

// Wires : API Maker to every table (wide), or to its row of the queries card (phones)
function toTable(L: Layout, i: number): Pt[] {
    const c = L.core;
    if (L.tables) {
        const t = L.tables[i];
        const bus = c.x + c.w + 10;
        const y0 = c.y + 18 + i * 12;
        return [pt(c.x + c.w, y0), pt(bus, y0), pt(bus, t.y + t.h / 2), pt(t.x, t.y + t.h / 2)];
    }
    const q = L.queries;
    const x = q.x + 40 + i * 120;
    return [pt(x, c.y + c.h), pt(x, q.y)];
}

function toResponse(L: Layout): Pt[] {
    const c = L.core;
    const r = L.response;
    if (L.tables) {
        const y = r.y + r.h - 12;
        return [pt(c.x + c.w - 30, c.y + c.h), pt(c.x + c.w - 30, c.y + c.h + 6), pt(c.x + c.w + 10, c.y + c.h + 6), pt(c.x + c.w + 10, y), pt(r.x, y)];
    }
    return [pt(r.x + r.w - 40, c.y + c.h), pt(r.x + r.w - 40, r.y)];
}

function fromRequest(L: Layout): Pt[] {
    const q = L.request;
    const c = L.core;
    return [pt(q.x + q.w / 2, q.y + q.h), pt(c.x + c.w / 2, c.y)];
}

const rev = (pts: Pt[]) => pts.slice().reverse();

function drawWires(k: Kit, f: Frame, L: Layout): void {
    for (let i = 0; i < 3; i++) {
        const lit = span(f.T, queryAt(f, i), queryAt(f, i) + FILLED, 0.2, 0.4);
        k.wire(toTable(L, i), { flow: 'req', active: lit, alpha: 0.5 + 0.5 * ramp(f.T, f.s[0] + 4.4, 0.4) });
    }
    k.wire(toResponse(L), { flow: 'ok', active: 0.2, alpha: ramp(f.T, f.s[1] + 1.8, 0.4) });
    k.wire(fromRequest(L), { flow: 'req', active: 0.15 });
}

function drawTrips(k: Kit, f: Frame, L: Layout): void {
    k.flight(fromRequest(L), f.T, f.s[0] + 4.3, 0.35, 'req');
    QUERIES.forEach((q, i) => {
        const t = queryAt(f, i);
        k.flight(toTable(L, i), f.T, t, QUERY_TRIP, 'req', { r: 3.2 });
        k.flight(rev(toTable(L, i)), f.T, t + QUERY_TRIP + ROWS_BACK - QUERY_TRIP, QUERY_TRIP, 'res', { r: 3.2 });
        k.flight(toResponse(L), f.T, t + FILLED - 0.35, 0.35, 'ok', { r: 2.6 });
    });
}

// Keys collected from the rows read, on their way to the next query
function drawKeys(k: Kit, f: Frame, L: Layout): void {
    const c = L.core;
    const chips: [number, string][] = [[2, '[201, 202, 203]'], [3, '[301, 301, 301] → [301]']];
    for (const [step, text] of chips) {
        const t0 = f.s[step];
        const a = span(f.T, t0 + 0.3, t0 + 1.6, 0.25, 0.3);
        if (a <= 0) continue;
        const p = clamp01((f.T - t0 - 0.3) / 0.8);
        const x = c.x + c.w / 2;
        const y = c.y - 10 - 8 * (1 - p);
        k.toast(x, y, text, 'cache', a, { icon: 'layer-group', size: L.compact ? 8.2 : 8.4 });
    }
}

// ── Request ───────────────────────────────────────────────────
function drawRequest(k: Kit, f: Frame, L: Layout): void {
    const b = L.request;
    const t0 = f.s[0];
    const reveal = typed(f.T, t0 + 0.3, 95, Kit.chars(REQUEST));
    const opts = ramp(f.T, f.s[5] + 0.3, 0.4);
    let hl: number | undefined;
    let hlTone: Tone | undefined;
    if (f.step === 2) { hl = 1; hlTone = 'cache'; }
    if (f.step === 3) { hl = 4; hlTone = 'cache'; }
    k.push(1 - 0.75 * ramp(f.T, f.s[5] + 3.2, 0.4));
    k.editor(b.x, b.y, b.w, b.h, REQUEST, {
        title: 'GET /api/gen/admin/postgresql/geo/cities', size: L.compact ? 8.4 : 8.6, lh: L.compact ? 12.4 : 13.2, reveal,
        cursor: f.step === 0 && reveal < Kit.chars(REQUEST), hl, hlTone, padY: 8,
    });
    k.pop();
    // Options of a deep item, then the short form with relations in the schema
    if (opts > 0) {
        k.push(opts * (1 - 0.8 * ramp(f.T, f.s[5] + 3.2, 0.4)));
        const names = ['find', 'select', 'sort', 'skip', 'limit', 'isMultiple'];
        let x = b.x + b.w - 12;
        const y = b.y + 36;
        for (let i = names.length - 1; i >= 0; i--) {
            const w = k.pillWidth(names[i], { size: 8.2, mono: true });
            const a = ramp(f.T, f.s[5] + 0.4 + i * 0.25, 0.3);
            k.push(a);
            k.chip(x - w, y + (i % 2) * 18, names[i], { size: 8.2, mono: true, tone: 'write', solid: true });
            k.pop();
            if (i % 2 === 0) x -= Math.max(w, k.pillWidth(names[i + 1] ?? '', { size: 8.2, mono: true })) + 5;
        }
        k.pop();
    }
    const short = ramp(f.T, f.s[5] + 3.4, 0.5);
    if (short > 0) {
        k.push(short);
        const w = b.w - 40;
        const x = b.x + 20;
        const y = b.y + b.h / 2 + 10;
        k.card(x, y - 34, w, 68, { tone: 'ok', glow: 0.8 });
        k.text('relations in the schema :', x + 12, y - 14, { size: 9, weight: 600, color: k.pal.muted });
        k.text('GET …/cities?deep=state_id', x + 12, y + 6, { size: L.compact ? 9.4 : 10, weight: 700, mono: true, color: k.tone('ok') });
        k.text('same nested result', x + 12, y + 22, { size: 8.6, color: k.pal.muted });
        k.pop();
    }
}

// ── API Maker ─────────────────────────────────────────────────
function drawCore(k: Kit, f: Frame, L: Layout): void {
    const b = L.core;
    const s = f.s;
    k.core(b.x, b.y, b.w, b.h, { sub: 'getDeep', glow: pulse(f.T, s[3] + 1.5 + FILLED, 1.4) });
    let status = 'waiting for a request';
    let tone: Tone = 'info';
    if (f.T >= s[0] + 4.6) { status = 'deep · 2 levels · 2 databases'; tone = 'info'; }
    if (f.T >= s[1] + 0.4) { status = 'reading cities'; tone = 'req'; }
    if (f.T >= s[2] + 0.3) { status = 'collecting state_id of every row'; tone = 'cache'; }
    if (f.T >= s[2] + 1.5) { status = 'one query to states · $in [201, 202, 203]'; tone = 'req'; }
    if (f.T >= s[2] + 3.4) { status = 'states put in place · keyed by id'; tone = 'ok'; }
    if (f.T >= s[3] + 0.3) { status = 'collecting country_id · unique [301]'; tone = 'cache'; }
    if (f.T >= s[3] + 1.5) { status = 'one query to countries · $in [301]'; tone = 'req'; }
    if (f.T >= s[3] + 3.4) { status = 'done · 3 queries · 1 response'; tone = 'ok'; }
    if (f.T >= s[5] + 0.3) { status = 'every level can be filtered and shaped'; tone = 'info'; }
    const y = b.y + (L.compact ? 36 : 42);
    k.dot(b.x + 16, y, 3, k.tone(tone));
    k.text(status, b.x + 26, y, { size: L.compact ? 8.8 : 9.4, weight: 600, max: b.w - 36 });
}

// ── Queries sent ──────────────────────────────────────────────
function drawQueries(k: Kit, f: Frame, L: Layout): void {
    const b = L.queries;
    const n = queriesSent(f);
    const compare = f.step === 4 ? 1 : 0;
    k.card(b.x, b.y, b.w, b.h, { title: 'Queries sent', icon: 'database', tone: 'req', tag: `${n} / 3 levels`, glow: compare });
    const rowH = L.compact ? 28 : 34;
    QUERIES.forEach((q, i) => {
        const a = ramp(f.T, queryAt(f, i), 0.35);
        if (a <= 0) return;
        const t = TABLES[i];
        const y = b.y + 44 + i * rowH;
        k.push(a);
        k.logoBadge(b.x + 20, y, 20, t.logo);
        k.text(t.name, b.x + 36, y - (L.compact ? 0 : 6), { size: 9.6, weight: 700 });
        const done = f.T >= queryAt(f, i) + ROWS_BACK;
        if (!L.compact) k.text(done ? `${q.rows} row${q.rows > 1 ? 's' : ''}` : 'reading…', b.x + 36, y + 8, { size: 8.4, color: done ? k.tone('res') : k.pal.muted });
        const fx = L.compact ? b.x + 110 : b.x + 104;
        k.chip(fx, y, q.find, { size: L.compact ? 8 : 8.2, mono: true, tone: i === 0 ? 'info' : 'cache' });
        if (L.compact && done) k.text(`${q.rows}`, b.x + b.w - 14, y, { size: 9, weight: 700, color: k.tone('res'), align: 'right' });
        k.pop();
    });
}

// ── Tables ────────────────────────────────────────────────────
function drawTable(k: Kit, f: Frame, b: Box, i: number): void {
    const t = TABLES[i];
    const arrive = queryAt(f, i) + QUERY_TRIP;
    const read = span(f.T, arrive, arrive + 1.4, 0.15, 0.5);
    const active = f.T >= queryAt(f, i) - 0.2;
    k.push(active ? 1 : 0.55);
    k.card(b.x, b.y, b.w, b.h, { title: t.name, logo: t.logo, tone: 'res', tag: t.where, glow: read });
    const cw = b.w - 20;
    const widths = t.cols.length === 3 ? [0.26, 0.46, 0.28] : [0.3, 0.7];
    const rows: TableRow[] = t.rows.map(r => {
        const hit = t.hit.includes(r[0]);
        return { cells: r, tone: hit && read > 0 ? 'res' : undefined, glow: read, alpha: hit || read <= 0 ? 1 : 0.45 };
    });
    k.table(b.x + 10, b.y + 34, t.cols.map((label, c) => ({ label, w: cw * widths[c], mono: c !== 1, align: c === 1 ? 'left' : 'left' })), rows, {
        rowH: 17, size: 8.6, headH: 15,
    });
    k.pop();
}

// ── Response ──────────────────────────────────────────────────
function drawResponse(k: Kit, f: Frame, L: Layout): void {
    const b = L.response;
    const lv = level(f);
    const first = queryAt(f, 0) + FILLED;
    const k1 = ramp(f.T, first, 0.6);
    const k2 = ramp(f.T, queryAt(f, 1) + FILLED, 0.7);
    const k3 = ramp(f.T, queryAt(f, 2) + FILLED, 0.7);
    k.card(b.x, b.y, b.w, b.h, { title: 'Response', icon: 'code', tone: 'ok', tag: f.T >= first ? `200 · ${lv + 1} level${lv ? 's' : ''}` : '' });
    const size = L.compact ? 8.4 : 8.2;
    const lh = L.compact ? 13.2 : 13.6;
    const x = b.x + 12;
    const y = b.y + 36;
    const max = b.w - 24;
    if (k1 <= 0) {
        k.text('waiting…', b.x + b.w / 2, b.y + 70, { size: 9, color: k.pal.faint, align: 'center' });
        return;
    }
    if (k2 <= 0) {
        k.push(k1);
        k.morph(x, y, [], L1, 1, { lang: 'json', size, lh, max, onCard: true, tone: 'res', glow: 0 });
        k.pop();
    } else if (k3 <= 0) {
        k.morph(x, y, L1, L2, k2, { lang: 'json', size, lh, max, onCard: true, tone: 'res', glow: 1 - 0.7 * ramp(f.T, queryAt(f, 1) + FILLED + 1, 0.8) });
    } else {
        k.morph(x, y, L2, L3, k3, { lang: 'json', size, lh, max, onCard: true, tone: 'res', glow: 1 - 0.7 * ramp(f.T, queryAt(f, 2) + FILLED + 1, 0.8) });
    }
}

// ── Row by row, or one query per level ───────────────────────
function drawCompare(k: Kit, f: Frame, L: Layout): void {
    const t0 = f.s[4];
    const a = span(f.T, t0 + 0.3, t0 + 5.5, 0.4, 0.3);
    if (a <= 0) return;
    const b = L.compact ? { x: 24, y: 400, w: 332, h: 108 } : { x: 336, y: 132, w: 196, h: 146 };
    k.push(a);
    k.card(b.x, b.y, b.w, b.h, { title: 'Queries for this call', icon: 'gauge-high', tone: 'ok' });
    const bars: [string, number, Tone][] = [['deep populate', 3, 'ok'], ['row by row', 7, 'bad']];
    bars.forEach(([label, n, tone], i) => {
        const y = b.y + 48 + i * 36;
        const grow = ramp(f.T, t0 + 0.6 + i * 0.5, 0.8);
        k.text(label, b.x + 12, y - 8, { size: 8.8, weight: 600, color: k.pal.muted });
        k.bar(b.x + 12, y, (b.w - 60) * (n / 7) * grow + 6, 9, 1, tone);
        k.text(String(Math.round(n * grow)), b.x + 20 + (b.w - 60) * (n / 7) * grow + 6, y + 4.5, { size: 10, weight: 700, color: k.tone(tone) });
    });
    k.text('1 + 3 + 3 when each row asks for itself', b.x + 12, b.y + b.h - 14, { size: 8.2, color: k.pal.muted, max: b.w - 24 });
    k.pop();
}
