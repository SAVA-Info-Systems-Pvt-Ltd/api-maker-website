import type { LogoKey } from '../../../architectures/diagram/diagram.types';
import { Kit, MorphLine, Pt, TableRow, pt } from '../feature-kit';
import { FeatureLog, FeatureScene, Frame, Tone, pulse, ramp, span, typed } from '../feature-scene';

/*
 * Master save : one nested payload saved in the tables of several databases, children first.
 *
 *   { city_name, state_id: { state_name, country_id: { country_name } } }
 *        │ countries · PostgreSQL ← saved first, the object becomes its id
 *        │ states · MariaDB     ← then its parent, with that id
 *        │ cities · MySQL          ← the payload itself, last
 *
 * From the backend (CrudHelperUtils.saveOrUpdateObjToDbAndGetPrimaryKeyApiCall, algorithms/ConvertObjectToSchema,
 * CrudHelperUtils.revertTransactions) : while a payload is converted, a property of the schema pointing to a table whose value
 * is an object is saved first in that table and replaced by the primary key it got. An object holding its primary key, whose
 * row exists, is updated (the row is backed up) instead of inserted. Every operation is recorded; when anything fails, updates
 * are restored and inserts deleted. The parent is validated after its children are saved. The docs use cities, states, countries.
 */

interface Box { x: number; y: number; w: number; h: number; }

interface Layout {
    compact: boolean;
    editor: Box;
    core: Box;
    ops: Box;
    tables: Box[]; // countries, states, cities
}

const WIDE: Layout = {
    compact: false,
    editor: { x: 16, y: 14, w: 300, h: 196 },
    core: { x: 16, y: 222, w: 300, h: 56 },
    ops: { x: 16, y: 290, w: 300, h: 126 },
    tables: [
        { x: 344, y: 14, w: 400, h: 114 },
        { x: 344, y: 136, w: 400, h: 132 },
        { x: 344, y: 276, w: 400, h: 132 },
    ],
};

const COMPACT: Layout = {
    compact: true,
    editor: { x: 12, y: 10, w: 356, h: 172 },
    core: { x: 12, y: 192, w: 350, h: 52 },
    ops: { x: 12, y: 658, w: 356, h: 70 },
    tables: [
        { x: 12, y: 256, w: 350, h: 116 },
        { x: 12, y: 382, w: 350, h: 128 },
        { x: 12, y: 520, w: 350, h: 128 },
    ],
};

interface TableDef { name: string; logo: LogoKey; where: string; tone: Tone; cols: string[]; }

const TABLES: TableDef[] = [
    { name: 'countries', logo: 'postgresql', where: 'PostgreSQL · geo', tone: 'c', cols: ['id', 'country_name'] },
    { name: 'states', logo: 'mariadb', where: 'MariaDB · geo', tone: 'b', cols: ['id', 'state_name', 'country_id'] },
    { name: 'cities', logo: 'mysql', where: 'MySQL · geo', tone: 'd', cols: ['id', 'city_name', 'state_id'] },
];

// Nested payload of the first save, and what is left of it as its objects are saved
const A: MorphLine[] = [
    { key: 'o', text: '{' },
    { key: 'cn', text: '  "city_name": "Wembley",' },
    { key: 'so', text: '  "state_id": {' },
    { key: 'sn', text: '    "state_name": "London",' },
    { key: 'co', text: '    "country_id": {' },
    { key: 'cc', text: '      "country_name": "UK"' },
    { key: 'cx', text: '    }' },
    { key: 'sx', text: '  }' },
    { key: 'x', text: '}' },
];
const B: MorphLine[] = [
    { key: 'o', text: '{' },
    { key: 'cn', text: '  "city_name": "Wembley",' },
    { key: 'so', text: '  "state_id": {' },
    { key: 'sn', text: '    "state_name": "London",' },
    { key: 'co', text: '    "country_id": 303', logo: 'postgresql' },
    { key: 'sx', text: '  }' },
    { key: 'x', text: '}' },
];
const C: MorphLine[] = [
    { key: 'o', text: '{' },
    { key: 'cn', text: '  "city_name": "Wembley",' },
    { key: 'so', text: '  "state_id": 204', logo: 'mariadb' },
    { key: 'x', text: '}' },
];

// Second save : the state has its primary key, it is updated
const D = [
    '{',
    '  "city_name": "Vadodara",',
    '  "state_id": {',
    '    "id": 201,',
    '    "state_name": "Gujarat State"',
    '  }',
    '}',
];

// Third save : city_name is missing, the children are saved, then everything is reverted
const F = [
    '{',
    '  "state_id": {',
    '    "state_name": "Kent",',
    '    "country_id": {',
    '      "country_name": "Wales"',
    '    }',
    '  }',
    '}',
];

export const MASTER_SAVE: FeatureScene = {
    id: 'master-save',
    aria: 'Diagram of master save in API Maker. One payload holds a city, its state and the country of the state. API Maker saves the '
        + 'country in PostgreSQL first and replaces the object by its new id 303, then the state in MariaDB with that id, then the city '
        + 'in MySQL, and answers 201. A state sent with its primary key is updated instead of inserted, its row backed up. When the city '
        + 'fails its validation, the state and the country saved for it are deleted again: all or nothing.',
    wide: [760, 430],
    compact: [380, 736],
    steps: [
        {
            label: 'One payload',
            icon: 'fa-file-code',
            title: 'Send the whole tree in one call.',
            text: 'A city, its state and the country of that state, as nested objects. The schema knows which table, database and type each goes to.',
            duration: 6,
            stillAt: 5,
        },
        {
            label: 'Deepest first',
            icon: 'fa-arrow-down',
            title: 'The deepest object is saved first.',
            text: 'The country goes to PostgreSQL and gets id 303. In the payload, the object is replaced by that id.',
            duration: 6.5,
            stillAt: 5.4,
        },
        {
            label: 'Walk up',
            icon: 'fa-arrow-up',
            title: 'Each parent is saved with the ids of its children.',
            text: 'The state is saved in MariaDB with country_id 303 and gets id 204, which takes its place in turn.',
            duration: 6.5,
            stillAt: 5.4,
        },
        {
            label: 'Save the parent',
            icon: 'fa-floppy-disk',
            title: 'Three databases, one call, one answer.',
            text: 'The city is saved in MySQL with state_id 204 and the API answers 201 Created with the saved row.',
            duration: 6,
            stillAt: 5,
        },
        {
            label: 'Update or insert',
            icon: 'fa-pen-to-square',
            title: 'Objects with their key are updated.',
            text: 'The state carries id 201 and its row exists: it is updated, its old values kept as a backup, and the new city points to it.',
            duration: 7.5,
            stillAt: 6.4,
        },
        {
            label: 'All or nothing',
            icon: 'fa-rotate-left',
            title: 'A failure reverts everything.',
            text: 'The city has no city_name: after its country and state were saved, it fails validation. Both are deleted again and the API answers 400.',
            duration: 8,
            stillAt: 5.1,
        },
    ],
    legend: [['req', 'Save'], ['res', 'Saved id'], ['write', 'Update'], ['bad', 'Reverted']],
    metrics: [
        { label: 'Databases', unit: 'in one call', initial: '3', value: () => '3' },
        { label: 'Rows saved', unit: 'this call', initial: '0', value: f => String(rowsSaved(f)) },
        { label: 'API calls', unit: 'from the app', initial: '0', value: f => String(apiCalls(f)) },
        { label: 'Last status', unit: 'HTTP', initial: '–', value: f => lastStatus(f) },
    ],
    logs: (s: number[]): FeatureLog[] => [
        { at: s[0] + 0.3, text: 'POST /api/schema/admin/mysql/geo/cities/master-save', tone: 'req' },
        { at: s[0] + 4.8, text: 'state_id → mariadb · states · country_id → postgresql · countries', tone: 'info' },
        { at: s[1] + 0.6, text: 'postgresql · countries · INSERT { country_name: "UK" }', tone: 'req' },
        { at: s[1] + 1.5, text: 'countries → id 303 · object replaced by its id', tone: 'res' },
        { at: s[2] + 0.6, text: 'mariadb · states · INSERT { state_name: "London", country_id: 303 }', tone: 'req' },
        { at: s[2] + 1.5, text: 'states → id 204', tone: 'res' },
        { at: s[3] + 0.5, text: 'mysql · cities · INSERT { city_name: "Wembley", state_id: 204 }', tone: 'req' },
        { at: s[3] + 2.0, text: '201 Created · { "id": 104, "city_name": "Wembley", "state_id": 204 }', tone: 'ok' },
        { at: s[4] + 2.7, text: 'states · get-by-id 201 · found → update, row backed up', tone: 'write' },
        { at: s[4] + 3.8, text: 'mariadb · states · UPDATE 201 { state_name: "Gujarat State" }', tone: 'write' },
        { at: s[4] + 5.8, text: '201 Created · cities 105 · state_id 201', tone: 'ok' },
        { at: s[5] + 1.8, text: 'countries → 304 · states → 205', tone: 'res' },
        { at: s[5] + 3.8, text: '400 · Please provide valid \'city_name\' field with type \'string\'.', tone: 'bad' },
        { at: s[5] + 4.6, text: 'revert · DELETE states 205 · DELETE countries 304 · nothing saved', tone: 'bad' },
    ],
    draw,
};

// ── Timeline values ───────────────────────────────────────────
function rowsSaved(f: Frame): number {
    const s = f.s;
    if (f.T >= s[5] + 4.6) return 0;
    if (f.T >= s[5] + 0.2) return (f.T >= s[5] + 2.0 ? 1 : 0) + (f.T >= s[5] + 3.1 ? 1 : 0);
    if (f.T >= s[4] + 0.2) return (f.T >= s[4] + 3.8 ? 1 : 0) + (f.T >= s[4] + 5.3 ? 1 : 0);
    return (f.T >= s[1] + 1.1 ? 1 : 0) + (f.T >= s[2] + 1.1 ? 1 : 0) + (f.T >= s[3] + 1.0 ? 1 : 0);
}

function apiCalls(f: Frame): number {
    return (f.T >= f.s[0] + 4.4 ? 1 : 0) + (f.T >= f.s[4] + 2.2 ? 1 : 0) + (f.T >= f.s[5] + 1.0 ? 1 : 0);
}

function lastStatus(f: Frame): string {
    if (f.T >= f.s[5] + 3.8) return '400';
    if (f.T >= f.s[4] + 5.8) return '201';
    if (f.T >= f.s[3] + 2.0) return '201';
    return '–';
}

// Rows of a table at a time : [cells, when it appeared, when it goes, tone of its change]
interface RowLife { cells: string[]; born: number; dies: number; changedAt?: number; changed?: string[]; }

function rowsOf(f: Frame, i: number): RowLife[] {
    const s = f.s;
    const never = 1e9;
    if (i === 0) {
        return [
            { cells: ['301', 'India'], born: -1, dies: never },
            { cells: ['302', 'USA'], born: -1, dies: never },
            { cells: ['303', 'UK'], born: s[1] + 1.1, dies: never },
            { cells: ['304', 'Wales'], born: s[5] + 2.0, dies: s[5] + 5.0 },
        ];
    }
    if (i === 1) {
        return [
            { cells: ['201', 'Gujarat', '301'], born: -1, dies: never, changedAt: s[4] + 3.8, changed: ['201', 'Gujarat State', '301'] },
            { cells: ['202', 'Kerala', '301'], born: -1, dies: never },
            { cells: ['203', 'Texas', '302'], born: -1, dies: never },
            { cells: ['204', 'London', '303'], born: s[2] + 1.1, dies: never },
            { cells: ['205', 'Kent', '304'], born: s[5] + 3.1, dies: s[5] + 4.8 },
        ];
    }
    return [
        { cells: ['101', 'Ahmedabad', '201'], born: -1, dies: never },
        { cells: ['102', 'Surat', '201'], born: -1, dies: never },
        { cells: ['103', 'Austin', '203'], born: -1, dies: never },
        { cells: ['104', 'Wembley', '204'], born: s[3] + 1.0, dies: never },
        { cells: ['105', 'Vadodara', '201'], born: s[4] + 5.3, dies: never },
    ];
}

// ── Drawing ───────────────────────────────────────────────────
function draw(k: Kit, f: Frame): void {
    const L = f.compact ? COMPACT : WIDE;
    drawWires(k, f, L);
    drawEditor(k, f, L);
    drawCore(k, f, L);
    drawOps(k, f, L);
    L.tables.forEach((b, i) => drawTable(k, f, L, b, i));
    drawTrips(k, f, L);
}

function toTable(L: Layout, i: number): Pt[] {
    const c = L.core;
    const t = L.tables[i];
    if (L.compact) {
        const bus = c.x + c.w + 9;
        const y = t.y + 14;
        return [pt(c.x + c.w, c.y + c.h / 2), pt(bus, c.y + c.h / 2), pt(bus, y), pt(t.x + t.w, y)];
    }
    const bus = c.x + c.w + 14;
    const y0 = c.y + 14 + i * 14;
    return [pt(c.x + c.w, y0), pt(bus, y0), pt(bus, t.y + t.h / 2), pt(t.x, t.y + t.h / 2)];
}

function fromEditor(L: Layout): Pt[] {
    return [pt(L.editor.x + L.editor.w / 2, L.editor.y + L.editor.h), pt(L.core.x + L.core.w / 2, L.core.y)];
}

const rev = (pts: Pt[]) => pts.slice().reverse();

function drawWires(k: Kit, f: Frame, L: Layout): void {
    for (let i = 0; i < 3; i++) k.wire(toTable(L, i), { flow: 'req', active: 0.15 });
    k.wire(fromEditor(L), { flow: 'req', active: 0.15 });
}

function drawTrips(k: Kit, f: Frame, L: Layout): void {
    const s = f.s;
    const up = fromEditor(L);
    k.flight(up, f.T, s[0] + 4.4, 0.4, 'req');
    k.flight(up, f.T, s[4] + 2.2, 0.4, 'req');
    k.flight(up, f.T, s[5] + 1.0, 0.4, 'req');
    // [table, leaves API Maker, tone out, tone back]
    const saves: [number, number, Tone, Tone][] = [
        [0, s[1] + 0.6, 'req', 'res'], [1, s[2] + 0.6, 'req', 'res'], [2, s[3] + 0.5, 'req', 'res'],
        [1, s[4] + 2.7, 'info', 'info'], [1, s[4] + 3.4, 'write', 'res'], [2, s[4] + 4.9, 'req', 'res'],
        [0, s[5] + 1.6, 'req', 'res'], [1, s[5] + 2.7, 'req', 'res'],
        [1, s[5] + 4.4, 'bad', 'bad'], [0, s[5] + 4.6, 'bad', 'bad'],
    ];
    for (const [i, t, out, back] of saves) {
        k.flight(toTable(L, i), f.T, t, 0.4, out, { r: 3.2 });
        k.flight(rev(toTable(L, i)), f.T, t + 0.9, 0.4, back, { r: 3 });
    }
}

// ── Payload ───────────────────────────────────────────────────
function drawEditor(k: Kit, f: Frame, L: Layout): void {
    const b = L.editor;
    const s = f.s;
    const size = L.compact ? 8.8 : 9.2;
    const lh = L.compact ? 14.2 : 16;
    const second = ramp(f.T, s[4] + 0.2, 0.4);
    const third = ramp(f.T, s[5] + 0.2, 0.4);
    if (second < 1) {
        k.push(1 - second);
        const tag = f.T >= s[3] + 2.0 ? '201 Created' : undefined;
        const o = k.editorFrame(b.x, b.y, b.w, b.h, { title: 'POST …/cities/master-save', tag, tagTone: 'ok', padY: 10 });
        const max = b.w - 24;
        if (f.T < s[1] + 2.2) {
            // Typed, then each nested object lit in the color of its table
            const reveal = typed(f.T, s[0] + 0.3, 70, A.reduce((n, line) => n + line.text.length + 1, 0));
            const tint = ramp(f.T, s[0] + 3.2, 0.5);
            const litTable = (key: string): Tone | undefined => {
                if (['co', 'cc', 'cx'].includes(key)) return 'c';
                if (['so', 'sn', 'sx'].includes(key)) return 'b';
                return undefined;
            };
            let left = reveal;
            A.forEach((line, i) => {
                const tone = litTable(line.key);
                const ly = o.y + i * lh;
                if (tone && tint > 0) {
                    const focus = f.step === 1 && tone === 'c' ? 1 : 0.55;
                    k.push(tint * focus);
                    k.ctx.fillStyle = k.tint(tone);
                    k.ctx.fillRect(o.x - 6, ly, max + 12, lh);
                    k.ctx.fillStyle = k.tone(tone);
                    k.ctx.fillRect(o.x - 6, ly, 2, lh);
                    k.pop();
                }
                if (left > 0) k.code(o.x, ly, [line.text], { lang: 'json', size, lh, reveal: left, max });
                left -= line.text.length + 1;
            });
        } else if (f.T < s[2] + 2.2) {
            k.morph(o.x, o.y, A, B, ramp(f.T, s[1] + 2.2, 0.7), { lang: 'json', size, lh, max, tone: 'res', glow: 1 - ramp(f.T, s[1] + 3.4, 0.8) });
        } else {
            k.morph(o.x, o.y, B, C, ramp(f.T, s[2] + 2.2, 0.7), { lang: 'json', size, lh, max, tone: 'res', glow: 1 - ramp(f.T, s[2] + 3.4, 0.8) });
        }
        k.pop();
        k.pop();
    }
    if (second > 0 && third < 1) {
        k.push(second * (1 - third));
        const tag = f.T >= s[4] + 5.8 ? '201 Created' : undefined;
        const E: MorphLine[] = [
            { key: 'o', text: '{' },
            { key: 'cn', text: '  "city_name": "Vadodara",' },
            { key: 'so', text: '  "state_id": 201', logo: 'mariadb' },
            { key: 'x', text: '}' },
        ];
        const Dm: MorphLine[] = D.map((text, i) => ({ key: ['o', 'cn', 'so', 'id', 'sn', 'sx', 'x'][i], text }));
        const o = k.editorFrame(b.x, b.y, b.w, b.h, { title: 'POST …/cities/master-save', tag, tagTone: 'ok', padY: 10 });
        if (f.T < s[4] + 4.2) {
            k.code(o.x, o.y, D, { lang: 'json', size, lh, reveal: typed(f.T, s[4] + 0.3, 70, Kit.chars(D)), hl: f.T > s[4] + 2.6 ? 3 : undefined, hlTone: 'write', max: b.w - 24 });
        } else {
            k.morph(o.x, o.y, Dm, E, ramp(f.T, s[4] + 4.2, 0.7), { lang: 'json', size, lh, max: b.w - 24, tone: 'write', glow: 1 - ramp(f.T, s[4] + 5.2, 0.8) });
        }
        k.pop();
        k.pop();
    }
    if (third > 0) {
        k.push(third);
        const failed = f.T >= s[5] + 3.8;
        const o = k.editorFrame(b.x, b.y, b.w, b.h, {
            title: 'POST …/cities/master-save', tag: failed ? '400 Bad Request' : undefined, tagTone: 'bad', padY: 10,
        });
        k.code(o.x, o.y, F, { lang: 'json', size, lh, reveal: typed(f.T, s[5] + 0.3, 90, Kit.chars(F)), max: b.w - 24 });
        if (failed) {
            k.push(ramp(f.T, s[5] + 3.8, 0.3));
            k.chip(o.x, o.y + F.length * lh + 8, 'city_name is missing', { tone: 'bad', icon: 'circle-xmark', size: 8.4, solid: true });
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
    const failed = f.T >= s[5] + 3.8 && f.T < s[5] + 8;
    k.core(b.x, b.y, b.w, b.h, { sub: 'master-save', glow: pulse(f.T, s[3] + 2.0, 1.4) });
    let status = 'waiting for a payload';
    let tone: Tone = 'info';
    if (f.T >= s[0] + 4.8) { status = '3 tables · 3 databases · children first'; tone = 'info'; }
    if (f.T >= s[1] + 0.4) { status = 'saving country in PostgreSQL'; tone = 'req'; }
    if (f.T >= s[1] + 1.5) { status = 'country → 303 · object replaced'; tone = 'res'; }
    if (f.T >= s[2] + 0.4) { status = 'saving state in MariaDB'; tone = 'req'; }
    if (f.T >= s[2] + 1.5) { status = 'state → 204 · object replaced'; tone = 'res'; }
    if (f.T >= s[3] + 0.3) { status = 'saving city in MySQL'; tone = 'req'; }
    if (f.T >= s[3] + 2.0) { status = '201 Created · 3 rows in 3 databases'; tone = 'ok'; }
    if (f.T >= s[4] + 2.6) { status = 'state 201 exists → update, backup kept'; tone = 'write'; }
    if (f.T >= s[4] + 5.8) { status = '201 Created · 1 update + 1 insert'; tone = 'ok'; }
    if (f.T >= s[5] + 1.4) { status = 'saving children first…'; tone = 'req'; }
    if (failed) { status = 'city invalid · reverting what was saved'; tone = 'bad'; }
    if (f.T >= s[5] + 5.2) { status = '400 · nothing saved'; tone = 'bad'; }
    const y = b.y + (L.compact ? 36 : 40);
    k.dot(b.x + 16, y, 3, k.tone(tone));
    k.text(status, b.x + 26, y, { size: L.compact ? 8.8 : 9.4, weight: 600, max: b.w - 36 });
    if (failed) k.ring(b.x, b.y, b.w, b.h, f.T - (s[5] + 3.8), 'bad', { dur: 0.8, r: 14 });
}

// ── Operations of the call ────────────────────────────────────
function drawOps(k: Kit, f: Frame, L: Layout): void {
    const b = L.ops;
    const s = f.s;
    type Op = [number, string, Tone, number | null]; // at, text, tone, reverted at
    let ops: Op[] = [
        [s[1] + 1.1, 'INSERT countries → 303', 'res', null],
        [s[2] + 1.1, 'INSERT states → 204', 'res', null],
        [s[3] + 1.0, 'INSERT cities → 104', 'res', null],
    ];
    if (f.T >= s[4] + 0.2) {
        ops = [
            [s[4] + 3.8, 'UPDATE states 201 · backup kept', 'write', null],
            [s[4] + 5.3, 'INSERT cities → 105', 'res', null],
        ];
    }
    if (f.T >= s[5] + 0.2) {
        ops = [
            [s[5] + 2.0, 'INSERT countries → 304', 'res', s[5] + 4.6],
            [s[5] + 3.1, 'INSERT states → 205', 'res', s[5] + 4.4],
            [s[5] + 3.8, 'cities · city_name missing · 400', 'bad', null],
        ];
    }
    k.card(b.x, b.y, b.w, b.h, { title: 'Operations of the call', icon: 'list-check', tone: 'info', tag: 'reverted on failure' });
    const rowH = L.compact ? 14 : 22;
    const visible = ops.filter(([at]) => f.T >= at);
    const shown = L.compact ? visible.slice(-2) : visible;
    shown.forEach(([at, text, tone, revertAt], i) => {
        const a = ramp(f.T, at, 0.3);
        const y = b.y + (L.compact ? 38 : 44) + i * rowH;
        k.push(a);
        const reverted = revertAt !== null && f.T >= revertAt;
        k.icon(reverted ? 'rotate-left' : tone === 'bad' ? 'circle-xmark' : 'circle-check', b.x + 18, y, 9, k.tone(reverted ? 'bad' : tone));
        k.text(text, b.x + 30, y, { size: L.compact ? 8.4 : 8.8, weight: 600, mono: true, color: reverted ? k.pal.faint : k.pal.text, max: b.w - 110 });
        if (reverted) {
            const w = k.pillWidth('reverted', { size: 8 });
            k.chip(b.x + b.w - 12 - w, y, 'reverted', { tone: 'bad', size: 8, solid: true });
        }
        k.pop();
    });
}

// ── Tables ────────────────────────────────────────────────────
function drawTable(k: Kit, f: Frame, L: Layout, b: Box, i: number): void {
    const t = TABLES[i];
    const lives = rowsOf(f, i);
    let glow = 0;
    const rows: TableRow[] = [];
    for (const life of lives) {
        if (f.T < life.born) continue;
        const born = life.born < 0 ? 1 : ramp(f.T, life.born, 0.35);
        const gone = ramp(f.T, life.dies + 0.3, 0.4);
        if (gone >= 1) continue;
        const strike = ramp(f.T, life.dies - 0.2, 0.35);
        const changed = life.changedAt !== undefined && f.T >= life.changedAt;
        const change = life.changedAt !== undefined ? span(f.T, life.changedAt, life.changedAt + 1.8, 0.1, 0.6) : 0;
        const fresh = life.born > 0 ? span(f.T, life.born, life.born + 3.6, 0.1, 0.8) : 0;
        glow = Math.max(glow, fresh, change);
        rows.push({
            cells: changed ? life.changed ?? life.cells : life.cells,
            alpha: born * (1 - gone),
            dy: (1 - born) * 8,
            tone: strike > 0 ? 'bad' : change > 0 ? 'write' : fresh > 0 ? 'res' : undefined,
            glow: Math.max(strike, change, fresh),
            strike,
            cellTone: change > 0 ? [null, 'write', null] : undefined,
        });
    }
    k.card(b.x, b.y, b.w, b.h, { title: t.name, logo: t.logo, tone: t.tone, tag: t.where, glow });
    const cw = b.w - 20;
    const widths = t.cols.length === 3 ? [0.22, 0.5, 0.28] : [0.3, 0.7];
    k.table(b.x + 10, b.y + 34, t.cols.map((label, c) => ({ label, w: cw * widths[c], mono: c !== 1 })), rows, {
        rowH: L.compact ? 15 : 15.5, size: L.compact ? 8.4 : 8.8, headH: 14,
    });
    // A new row : a ring around it
    lives.forEach((life, r) => {
        if (life.born > 0 && f.T >= life.born && f.T < life.born + 0.7) {
            const y = b.y + 34 + 14 + rows.findIndex(row => row.cells[0] === life.cells[0]) * (L.compact ? 15 : 15.5);
            if (r >= 0) k.ring(b.x + 10, y, cw, L.compact ? 15 : 15.5, f.T - life.born, 'res', { dur: 0.7, grow: 4, r: 4 });
        }
    });
}
