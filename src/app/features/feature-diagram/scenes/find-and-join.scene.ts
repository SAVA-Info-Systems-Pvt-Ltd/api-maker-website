import type { LogoKey } from '../../../architectures/diagram/diagram.types';
import { Kit, Pt, TableRow, pt } from '../feature-kit';
import { FeatureLog, FeatureScene, Frame, Tone, clamp01, pulse, ramp, span, typed } from '../feature-scene';

/*
 * Find & Join : filter a table on the fields of the tables it points to, in other databases of the instance.
 *
 *   find: { "customer_id.city_id.name": "Surat" }  on orders
 *
 *   shop.orders ──customer_id──▶ crm.customers ──city_id──▶ geo.cities
 *        ◀── [12, 15] ─────────────────── ◀── [7] ─────────────
 *
 * From the backend (algorithms/CreateFindJoinFromFind, CrudHelperUtils.fillFindFromFindJoin / getIdArrayFromFindQuery) :
 * the dotted key is cut at every relation of the schemas (instance, database, collection, column) into a find_join list,
 * the innermost table first. Each table is queried for its primary keys, the next one with { key: { $in: ids } }, and the
 * table asked for gets { customer_id: { $in: ids } }. Works inside $and / $or, with sort, limit, getTotalCount and deep.
 * One MySQL instance here : a path from one instance to another is a feature of API Maker Enterprise, which this page does
 * not show.
 */

interface Box { x: number; y: number; w: number; h: number; }

interface Layout {
    compact: boolean;
    editor: Box;
    core: Box;
    plan: Box;
    tables: Box[];   // orders, customers, cities
}

const WIDE: Layout = {
    compact: false,
    editor: { x: 16, y: 14, w: 360, h: 120 },
    core: { x: 16, y: 146, w: 360, h: 56 },
    plan: { x: 396, y: 14, w: 348, h: 188 },
    tables: [
        { x: 16, y: 226, w: 220, h: 150 },
        { x: 270, y: 226, w: 220, h: 150 },
        { x: 524, y: 226, w: 220, h: 150 },
    ],
};

const COMPACT: Layout = {
    compact: true,
    editor: { x: 12, y: 10, w: 356, h: 118 },
    core: { x: 12, y: 138, w: 350, h: 58 },
    plan: { x: 12, y: 616, w: 356, h: 120 },
    tables: [
        { x: 12, y: 210, w: 350, h: 130 },
        { x: 12, y: 366, w: 350, h: 115 },
        { x: 12, y: 507, w: 350, h: 100 },
    ],
};

interface TableDef {
    name: string;
    logo: LogoKey;
    where: string;
    tone: Tone;
    cols: string[];
    rows: string[][];
}

const TABLES: TableDef[] = [
    {
        name: 'orders', logo: 'mysql', where: 'database shop', tone: 'd', cols: ['id', 'customer_id', 'total'],
        rows: [['501', '12', '120'], ['502', '13', '80'], ['503', '15', '45'], ['504', '16', '60'], ['505', '12', '30']],
    },
    {
        name: 'customers', logo: 'mysql', where: 'database crm', tone: 'b', cols: ['id', 'name', 'city_id'],
        rows: [['12', 'Asha', '7'], ['13', 'Ravi', '8'], ['15', 'Meera', '7'], ['16', 'John', '9']],
    },
    {
        name: 'cities', logo: 'mysql', where: 'database geo', tone: 'c', cols: ['id', 'name'],
        rows: [['7', 'Surat'], ['8', 'Pune'], ['9', 'Delhi']],
    },
];

const SCHEMA = [
    '// orders · schema',
    'customer_id: <ISchemaProperty>{',
    '    __type: EType.number,',
    '    instance: \'mysql\', database: \'crm\',',
    '    collection: \'customers\', column: \'id\',',
    '},',
];

const QUERY = [
    '{',
    '    "find": {',
    '        "customer_id.city_id.name": "Surat"',
    '    }',
    '}',
];

const COMBINED = [
    '{',
    '  "find": { "$and": [',
    '    { "customer_id.city_id.name": "Surat" },',
    '    { "total": { "$gt": 40 } } ] },',
    '  "sort": "-total", "deep": ["customer_id"]',
    '}',
];

export const FIND_AND_JOIN: FeatureScene = {
    id: 'find-and-join',
    aria: 'Diagram of the find and join feature of API Maker, on three databases of one MySQL instance. The schema of orders says that '
        + 'customer_id points to the id of customers, whose city_id points to cities. A query on orders asks for '
        + 'customer_id.city_id.name equal to Surat. API Maker reads cities first and finds id 7, then the customers of city 7, ids 12 and '
        + '15, then the orders of these customers, and answers with 3 orders. The same find works inside $and and $or with sort, limit '
        + 'and deep.',
    wide: [760, 430],
    compact: [380, 748],
    steps: [
        {
            label: 'Relations',
            icon: 'fa-diagram-project',
            title: 'Relations live in the schema.',
            text: 'The schema of orders says customer_id points to customers.id; the one of customers says city_id points to cities.',
            duration: 6,
            stillAt: 5,
        },
        {
            label: 'Ask',
            icon: 'fa-filter',
            title: 'Filter on a field of another table.',
            text: 'One find on orders: customer_id.city_id.name = "Surat". API Maker cuts the path at every relation.',
            duration: 6,
            stillAt: 5,
        },
        {
            label: 'Innermost',
            icon: 'fa-arrow-down',
            title: 'The last table of the path is read first.',
            text: 'cities is queried with name = "Surat" and only its primary key is kept: [7].',
            duration: 6,
            stillAt: 4.6,
        },
        {
            label: 'Walk back',
            icon: 'fa-right-left',
            title: 'The ids walk back, one $in per table.',
            text: 'customers with city_id $in [7] give [12, 15]; orders with customer_id $in [12, 15] are the answer.',
            duration: 7,
            stillAt: 5.8,
        },
        {
            label: 'Result',
            icon: 'fa-list-check',
            title: 'One request, three databases, one answer.',
            text: 'The orders of customers living in Surat, although orders, customers and cities are in three databases of the instance.',
            duration: 5.5,
            stillAt: 4.4,
        },
        {
            label: 'Combine',
            icon: 'fa-layer-group',
            title: 'Mix it with everything else.',
            text: 'The same path works inside $and and $or, next to plain conditions, with sort, limit, getTotalCount and deep.',
            duration: 7,
            stillAt: 6,
        },
    ],
    legend: [['req', 'Query'], ['cache', 'Ids passed back'], ['res', 'Matching rows'], ['ok', 'Response']],
    metrics: [
        { label: 'Tables', unit: 'joined', initial: '0', value: f => String(Math.min(3, counted3(f))) },
        { label: 'Databases', unit: 'read', initial: '0', value: f => String(Math.min(3, counted3(f))) },
        { label: 'Ids passed', unit: 'back', initial: '–', value: f => idsPassed(f) },
        { label: 'Orders', unit: 'found', initial: '–', value: f => ordersFound(f) },
    ],
    logs: (s: number[]): FeatureLog[] => [
        { at: s[0] + 0.8, text: 'orders.customer_id → crm.customers.id', tone: 'info' },
        { at: s[0] + 3.2, text: 'customers.city_id → geo.cities.id', tone: 'info' },
        { at: s[1] + 0.4, text: 'POST /api/schema/admin/mysql/shop/orders/query', tone: 'req' },
        { at: s[1] + 3.0, text: 'find_join · cities → customers → orders', tone: 'info' },
        { at: s[2] + 0.6, text: 'geo.cities · { name: "Surat" } · select id', tone: 'req' },
        { at: s[2] + 1.9, text: 'cities → [7]', tone: 'cache' },
        { at: s[3] + 1.5, text: 'crm.customers · { city_id: { $in: [7] } } → [12, 15]', tone: 'cache' },
        { at: s[3] + 3.8, text: 'shop.orders · { customer_id: { $in: [12, 15] } }', tone: 'req' },
        { at: s[4] + 0.8, text: '200 · 3 orders · 501, 503, 505', tone: 'ok' },
        { at: s[5] + 0.4, text: '$and : customer_id.city_id.name = "Surat" and total > 40 · sort -total · deep', tone: 'req' },
        { at: s[5] + 4.2, text: '200 · 2 orders · customers populated', tone: 'ok' },
    ],
    draw,
};

// ── Timeline values ───────────────────────────────────────────
function counted3(f: Frame): number {
    let n = 0;
    if (f.T >= f.s[2] + 0.6) n++;
    if (f.T >= f.s[3] + 1.2) n++;
    if (f.T >= f.s[3] + 3.4) n++;
    return n;
}

function idsPassed(f: Frame): string {
    if (f.T >= f.s[3] + 1.5) return '[12, 15]';
    if (f.T >= f.s[2] + 1.9) return '[7]';
    return '–';
}

function ordersFound(f: Frame): string {
    if (f.T >= f.s[5] + 4.2) return '2';
    if (f.T >= f.s[3] + 3.8) return '3';
    return '–';
}

// ── Drawing ───────────────────────────────────────────────────
function draw(k: Kit, f: Frame): void {
    const L = f.compact ? COMPACT : WIDE;
    drawWires(k, f, L);
    drawRelations(k, f, L);
    drawEditor(k, f, L);
    drawCore(k, f, L);
    L.tables.forEach((b, i) => drawTable(k, f, L, b, i));
    drawPlan(k, f, L);
    drawTrips(k, f, L);
}

function toTable(L: Layout, i: number): Pt[] {
    const c = L.core;
    const t = L.tables[i];
    if (L.compact) {
        // Along the right margin, outside the cards
        const bus = c.x + c.w + 9;
        const y = t.y + 14;
        return [pt(c.x + c.w, c.y + c.h - 14), pt(bus, c.y + c.h - 14), pt(bus, y), pt(t.x + t.w, y)];
    }
    const bus = c.y + c.h + 12;
    const cx = c.x + c.w / 2;
    return [pt(cx, c.y + c.h), pt(cx, bus), pt(t.x + t.w / 2, bus), pt(t.x + t.w / 2, t.y)];
}

function toPlan(L: Layout): Pt[] {
    const c = L.core;
    const p = L.plan;
    if (L.compact) return [pt(c.x + 30, c.y + c.h), pt(c.x + 4, c.y + c.h + 10), pt(c.x + 4, p.y - 10), pt(c.x + 30, p.y)];
    return [pt(c.x + c.w, c.y + c.h / 2), pt(p.x, c.y + c.h / 2)];
}

// The relation from table i to table i + 1, drawn under the tables (wide) or between them (phones)
function relation(L: Layout, i: number): Pt[] {
    const a = L.tables[i];
    const b = L.tables[i + 1];
    if (L.compact) {
        const x = a.x + a.w - 60;
        return [pt(x, a.y + a.h), pt(x, b.y)];
    }
    const y = a.y + a.h + 22;
    const ax = a.x + a.w * (i === 0 ? 0.55 : 0.8);
    const bx = b.x + b.w * 0.16;
    return [pt(ax, a.y + a.h), pt(ax, y), pt(bx, y), pt(bx, b.y + b.h)];
}

const rev = (pts: Pt[]) => pts.slice().reverse();

function drawWires(k: Kit, f: Frame, L: Layout): void {
    for (let i = 0; i < 3; i++) k.wire(toTable(L, i), { flow: 'req', active: 0.15, alpha: ramp(f.T, f.s[1] + 2.6, 0.5) });
    k.wire(toPlan(L), { flow: 'ok', active: 0.15, alpha: ramp(f.T, f.s[2] + 0.2, 0.5) });
}

function drawRelations(k: Kit, f: Frame, L: Layout): void {
    const labels = ['customer_id → customers.id', 'city_id → cities.id'];
    for (let i = 0; i < 2; i++) {
        const a = ramp(f.T, f.s[0] + 2.4 + i * 0.8, 0.6);
        if (a <= 0) continue;
        const pts = relation(L, i);
        const lit = span(f.T, f.s[3] + (i === 1 ? 0.3 : 2.4), f.s[3] + (i === 1 ? 1.4 : 3.5), 0.2, 0.3);
        k.push(a);
        k.wire(pts, { color: k.tone(TABLES[i].tone), w: 1.4, dash: [4, 3], arrow: true, alpha: 0.7 });
        if (lit > 0) k.wire(pts, { color: k.tone('cache'), w: 2.2, alpha: lit });
        const mid = L.compact ? pt(pts[0].x, (pts[0].y + pts[1].y) / 2) : pt((pts[1].x + pts[2].x) / 2, pts[1].y);
        k.note(L.compact ? mid.x - 70 : mid.x, mid.y, labels[i], { size: L.compact ? 8 : 8.2, mono: true, color: k.tone(TABLES[i].tone), align: L.compact ? 'right' : 'center' });
        k.pop();
    }
}

function drawTrips(k: Kit, f: Frame, L: Layout): void {
    const s = f.s;
    const up = [pt(L.editor.x + L.editor.w / 2, L.editor.y + L.editor.h), pt(L.core.x + L.core.w / 2, L.core.y)];
    k.flight(up, f.T, s[1] + 2.3, 0.35, 'req');
    k.flight(up, f.T, s[5] + 2.2, 0.35, 'req');
    // cities, then customers, then orders : query out, rows back
    const legs: [number, number][] = [[2, s[2] + 0.6], [1, s[3] + 1.0], [0, s[3] + 3.3]];
    for (const [i, t] of legs) {
        k.flight(toTable(L, i), f.T, t, 0.45, 'req');
        k.flight(rev(toTable(L, i)), f.T, t + 0.9, 0.45, i === 0 ? 'res' : 'cache');
    }
    for (let i = 0; i < 3; i++) {
        k.flight(toTable(L, i), f.T, s[5] + 2.7 + i * 0.25, 0.45, 'req');
        k.flight(rev(toTable(L, i)), f.T, s[5] + 3.4 + i * 0.25, 0.45, 'res');
    }
    k.flight(toPlan(L), f.T, s[4] + 0.3, 0.4, 'ok');
    k.flight(toPlan(L), f.T, s[5] + 4.0, 0.4, 'ok');
    // The ids ride the relations back
    const carries: [number, number, string][] = [[1, s[3] + 0.3, '[7]'], [0, s[3] + 2.4, '[12, 15]']];
    for (const [i, t, text] of carries) {
        const p = clamp01((f.T - t) / 1.0);
        if (f.T < t || f.T > t + 1.0) continue;
        k.carry(rev(relation(L, i)), p, text, 'cache', { size: 8.4, mono: true, solid: true });
    }
}

// ── Editor : schema, then the query ───────────────────────────
function drawEditor(k: Kit, f: Frame, L: Layout): void {
    const b = L.editor;
    const s = f.s;
    const toQuery = ramp(f.T, s[1] + 0.2, 0.4);
    const toCombined = ramp(f.T, s[5] + 0.2, 0.4);
    const size = L.compact ? 8.4 : 8.8;
    const lh = L.compact ? 13 : 13.8;
    if (toQuery < 1) {
        k.push(1 - toQuery);
        k.editor(b.x, b.y, b.w, b.h, SCHEMA, {
            title: 'orders · schema', size, lh, reveal: typed(f.T, s[0] + 0.6, 90, Kit.chars(SCHEMA)), padY: 7,
            hl: f.T > s[0] + 2.3 ? 3 : undefined, hlTone: 'b',
        });
        k.pop();
    }
    if (toQuery > 0 && toCombined < 1) {
        k.push(toQuery * (1 - toCombined));
        k.editor(b.x, b.y, b.w, b.h, QUERY, {
            title: 'POST …/schema/admin/mysql/shop/orders/query', lang: 'json', size, lh, padY: 8,
            reveal: typed(f.T, s[1] + 0.4, 60, Kit.chars(QUERY)), cursor: f.step === 1,
            hl: f.T > s[1] + 1.6 ? 2 : undefined, hlTone: 'req',
        });
        k.pop();
    }
    if (toCombined > 0) {
        k.push(toCombined);
        k.editor(b.x, b.y, b.w, b.h, COMBINED, {
            title: 'POST …/orders/query', lang: 'json', size: size - 0.4, lh: lh - 0.8, padY: 7,
            reveal: typed(f.T, s[5] + 0.4, 90, Kit.chars(COMBINED)), cursor: f.T < s[5] + 2.4,
        });
        k.pop();
    }
}

// ── API Maker : the path cut in parts ─────────────────────────
function drawCore(k: Kit, f: Frame, L: Layout): void {
    const b = L.core;
    const s = f.s;
    k.core(b.x, b.y, b.w, b.h, { sub: 'find_join', glow: pulse(f.T, s[3] + 3.8, 1.4) });
    const y = b.y + (L.compact ? 40 : 40);
    const parts: [string, Tone, number][] = [['customer_id', 'b', 3.0], ['city_id', 'c', 3.3], ['name = "Surat"', 'c', 3.6]];
    if (f.T >= s[1] + 2.9) {
        let x = b.x + 14;
        parts.forEach(([text, tone, at], i) => {
            const a = ramp(f.T, s[1] + at, 0.3);
            if (a <= 0) return;
            k.push(a);
            const w = k.chip(x, y, text, { size: L.compact ? 8.2 : 8.6, mono: true, tone, solid: i < 2 });
            k.pop();
            x += w + 4;
            if (i < 2) {
                k.text('›', x + 3, y, { size: 11, weight: 700, color: k.pal.faint });
                x += 12;
            }
        });
    } else {
        k.dot(b.x + 16, y, 3, k.tone('info'));
        k.text(f.T >= s[0] + 0.6 ? 'relations read from the schemas' : 'waiting for a query', b.x + 26, y, { size: 9.2, weight: 600 });
    }
}

// ── Tables ────────────────────────────────────────────────────
function drawTable(k: Kit, f: Frame, L: Layout, b: Box, i: number): void {
    const t = TABLES[i];
    const s = f.s;
    const shown = ramp(f.T, s[0] + 0.2 + i * 0.2, 0.4);
    if (shown <= 0) return;
    // When each table is read, and which of its rows match
    const readAt = [s[3] + 3.75, s[3] + 1.45, s[2] + 1.05][i];
    const read = span(f.T, readAt, s[5] + 0.3, 0.25, 0.4);
    const matchIds = [['501', '503', '505'], ['12', '15'], ['7']][i];
    const combined = ramp(f.T, s[5] + 3.4 + i * 0.25, 0.3);
    k.push(shown);
    k.card(b.x, b.y, b.w, b.h, { title: t.name, logo: t.logo, tone: t.tone, tag: t.where, glow: read });
    const cw = b.w - 20;
    const widths = t.cols.length === 3 ? [0.3, 0.4, 0.3] : [0.35, 0.65];
    const rows: TableRow[] = t.rows.map(r => {
        const hit = matchIds.includes(r[0]);
        let tone: Tone | undefined = hit && read > 0 ? (i === 0 ? 'res' : 'cache') : undefined;
        let glow = read;
        let alpha = read > 0 && !hit ? 1 - 0.55 * read : 1;
        if (combined > 0 && i === 0) {
            // $and total > 40 keeps 501 and 503
            const keep = r[0] === '501' || r[0] === '503';
            tone = keep ? 'ok' : undefined;
            glow = combined;
            alpha = keep ? 1 : 0.45;
        }
        return { cells: r, tone, glow, alpha };
    });
    const rowH = L.compact ? 15 : 18.5;
    k.table(b.x + 10, b.y + 34, t.cols.map((label, c) => ({ label, w: cw * widths[c], mono: t.cols.length === 3 ? c !== 1 : c === 0 })), rows, {
        rowH, size: L.compact ? 8.4 : 8.8, headH: 15,
    });
    k.pop();
}

// ── Join plan, then the response ─────────────────────────────
function drawPlan(k: Kit, f: Frame, L: Layout): void {
    const b = L.plan;
    const s = f.s;
    const answer = ramp(f.T, s[4] + 0.6, 0.4);
    const combined = ramp(f.T, s[5] + 4.2, 0.4);
    k.card(b.x, b.y, b.w, b.h, {
        title: answer > 0.5 ? 'Response' : 'Join plan', icon: answer > 0.5 ? 'code' : 'route', tone: answer > 0.5 ? 'ok' : 'cache',
        tag: combined > 0.5 ? '200 · 2 orders' : answer > 0.5 ? '200 · 3 orders' : 'innermost first',
    });
    const x = b.x + 12;
    const size = L.compact ? 8.2 : 8.6;
    if (answer < 1) {
        k.push(1 - answer);
        const lines: [number, string, string, Tone, LogoKey][] = [
            [s[2] + 0.4, 'cities · name = "Surat"', '[7]', 'c', 'mysql'],
            [s[3] + 1.2, 'customers · city_id $in [7]', '[12, 15]', 'b', 'mysql'],
            [s[3] + 3.4, 'orders · customer_id $in [12, 15]', '3 rows', 'd', 'mysql'],
        ];
        const rowH = L.compact ? 26 : 34;
        lines.forEach(([at, text, result, tone, logo], i) => {
            const a = ramp(f.T, at, 0.35);
            if (a <= 0) return;
            const y = b.y + 48 + i * rowH;
            k.push(a);
            k.text(`${i + 1}`, x + 4, y, { size: 10, weight: 700, color: k.tone(tone) });
            k.logoBadge(x + 24, y, 18, logo);
            k.text(text, x + 38, y, { size, mono: true, max: b.w - 120 });
            const done = ramp(f.T, at + 0.7, 0.3);
            if (done > 0) {
                k.push(done);
                const w = k.pillWidth(result, { size: size - 0.2, mono: true });
                k.chip(b.x + b.w - 12 - w, y, result, { size: size - 0.2, mono: true, tone: i === 2 ? 'res' : 'cache', solid: true });
                k.pop();
            }
            k.pop();
        });
        k.pop();
    }
    if (answer > 0) {
        const lines3 = [
            '[ { "id": 501, "customer_id": 12, "total": 120 },',
            '  { "id": 503, "customer_id": 15, "total": 45 },',
            '  { "id": 505, "customer_id": 12, "total": 30 } ]',
        ];
        const lines2 = [
            '[ { "id": 501, "total": 120,',
            '    "customer_id": { "id": 12, "name": "Asha" } },',
            '  { "id": 503, "total": 45,',
            '    "customer_id": { "id": 15, "name": "Meera" } } ]',
        ];
        const size2 = L.compact ? 8 : 8.4;
        k.push(answer * (1 - combined));
        k.code(x, b.y + 38, lines3, { lang: 'json', size: size2, lh: 16, onCard: true, max: b.w - 24 });
        k.pop();
        k.push(combined);
        k.code(x, b.y + 38, lines2, { lang: 'json', size: size2, lh: 16, onCard: true, max: b.w - 24 });
        k.pop();
    }
}
