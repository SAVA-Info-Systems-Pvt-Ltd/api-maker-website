import { Kit, MorphLine, Pt, TableCol, TableRow, pt } from '../feature-kit';
import { FeatureLog, FeatureScene, Frame, Tone, pulse, ramp, typed } from '../feature-scene';

/*
 * Schema & validation : every write through the schema APIs is converted and checked, with your own functions in the chain.
 *
 *   request ─▶ API Maker : version check (update) ▸ unknown keys ▸ types ▸ trim · case ▸ conversionFun ▸ encrypt · hash
 *                           ▸ ids · defaults ▸ rules ▸ validatorFun ─▶ 201 and the row, or 400 with every error at once
 *
 * From the backend (algorithms/ConvertObjectToSchema : process → removeKeys, convertKeys, validateValues ;
 * getConvertedValueHelperWrapper, validateValueOfOneProperty, generateValueForAutoIncrement / Defaults ; utils/ErrorUtils ; utils/TU) :
 * a key missing from the schema is refused (schemaKeyNotFound). Values are converted to the field type, trimmed and cased, then
 * conversionFun(value, wholeObject) runs and its return is stored, then encryption / hashing. On a save, ids are generated
 * (isAutoGenerateByAM) or incremented (isAutoIncrementByAM, start + step), defaults fill missing values. Then the rules : required,
 * min, max, minLength, maxLength, email, enum, validatorFun(value, wholeObject) (a falsy return : "Please provide valid value in
 * {field}.", a throw : its message). Errors of an object are collected and returned together. Messages : AM_00004 minLength,
 * AM_00116 enum, AM_00002 min.
 *
 * Optimistic concurrency control (controllers/CrudGenApi update-by-id / replace-by-id → DBOpsController.validateUpdateObjectForConcurrencyUpdate,
 * before convertAndValidate ; SchemasMUtils.calculated.concurrencyControlField) : the field marked isConcurrencyControlField is a
 * version. An update or replace by id, or a master save, must send it (else AM_00001 required), and API Maker reads the row first :
 * a different value is refused with AM_00117 "Concurrency version mismatch in '{field}'. This row/document is already updated." and
 * nothing is written. Calls from custom code skip the check unless skipConcurrencyControl: false ; update many never checks.
 */

interface Box { x: number; y: number; w: number; h: number; }

interface Layout {
    compact: boolean;
    req: Box;
    res: Box;
    core: Box;
    schema: Box;
    table: Box | null;
}

const WIDE: Layout = {
    compact: false,
    req: { x: 16, y: 14, w: 250, h: 206 },
    res: { x: 16, y: 232, w: 250, h: 184 },
    core: { x: 282, y: 14, w: 212, h: 402 },
    schema: { x: 510, y: 14, w: 234, h: 250 },
    table: { x: 510, y: 276, w: 234, h: 140 },
};

const COMPACT: Layout = {
    compact: true,
    req: { x: 12, y: 10, w: 356, h: 198 },
    core: { x: 12, y: 220, w: 356, h: 244 },
    res: { x: 12, y: 476, w: 356, h: 158 },
    schema: { x: 12, y: 646, w: 356, h: 196 },
    table: null,
};

// ── The stages of a write, in the order API Maker runs them ───
const STAGES: [string, string, string, boolean][] = [
    ['Version check', 'code-compare', 'update · replace : row vs sent', false],
    ['Unknown keys', 'ban', 'not in the schema : refused', false],
    ['Types', 'right-left', '"25" becomes 25', false],
    ['trim · case', 'broom', 'trim, toUpperCase…', false],
    ['conversionFun', 'wand-magic-sparkles', 'your function', true],
    ['Encrypt · hash', 'lock', 'with your secret', false],
    ['Ids · defaults', 'fingerprint', 'ObjectID, auto increment', false],
    ['Rules', 'list-check', 'required, min, length, enum…', false],
    ['validatorFun', 'code', 'your function', true],
];

// Index of a stage of a save in STAGES (the version check comes first, only an update runs it)
const SAVE = 1;

// ── The story, as times from the start of each step ──────────
const T1 = { send: 0.3, at: 0.9, every: 0.8 };             // stages 0, 1, 2
const T2 = { at: 0.6, done: 2.2 };                           // stage 3
const T3 = { at: 0.4, every: 0.55, saved: 3.4 };             // stages 4 to 8, then the row
const T4 = { send: 0.4, at: 1.0, every: 0.22, rules: 2.4, fun: 3.1, reply: 3.7 };
const T5 = { other: 0.5, send: 1.2, at: 1.8, check: 2.9, reply: 3.5 };

// Stage i of the first request is done at this time
function firstDone(s: number[], i: number): number {
    if (i <= 2) return s[1] + T1.at + i * T1.every;
    if (i === 3) return s[2] + T2.done;
    return s[3] + T3.at + (i - 4) * T3.every;
}

// ── Bodies of the requests ────────────────────────────────────
const RAW: MorphLine[] = [
    { key: 'o', text: '{' },
    { key: 'name', text: '  "name": "  Wireless Mouse ",' },
    { key: 'status', text: '  "status": "active",' },
    { key: 'price', text: '  "price": "25",' },
    { key: 'slug', text: '  "slug": "Wireless Mouse",' },
    { key: 'tax', text: '  "tax_id": "29ABCDE1234F1Z5"' },
    { key: 'c', text: '}' },
];

const CONVERTED: MorphLine[] = [
    { key: 'o', text: '{' },
    { key: 'name', text: '  "name": "Wireless Mouse",' },
    { key: 'status', text: '  "status": "ACTIVE",' },
    { key: 'price', text: '  "price": 25,' },
    { key: 'slug', text: '  "slug": "Wireless Mouse",' },
    { key: 'tax', text: '  "tax_id": "29ABCDE1234F1Z5"' },
    { key: 'c', text: '}' },
];

const WITH_FUN: MorphLine[] = [
    { key: 'o', text: '{' },
    { key: 'name', text: '  "name": "Wireless Mouse",' },
    { key: 'status', text: '  "status": "ACTIVE",' },
    { key: 'price', text: '  "price": 25,' },
    { key: 'slug', text: '  "slug": "wireless-mouse",' },
    { key: 'tax', text: '  "tax_id": "29ABCDE1234F1Z5"' },
    { key: 'c', text: '}' },
];

const STORED: MorphLine[] = [
    { key: 'o', text: '{' },
    { key: 'id', text: '  "_id": ObjectId("66fa1c…"),' },
    { key: 'no', text: '  "product_no": 1001,' },
    { key: 'name', text: '  "name": "Wireless Mouse",' },
    { key: 'status', text: '  "status": "ACTIVE",' },
    { key: 'price', text: '  "price": 25,' },
    { key: 'slug', text: '  "slug": "wireless-mouse",' },
    { key: 'tax', text: '  "tax_id": "U2FsdGVkX1+8Qm…",' },
    { key: 'ver', text: '  "version": 1727683200850' },
    { key: 'c', text: '}' },
];

const BAD = [
    '{',
    '  "name": "M",',
    '  "status": "sold",',
    '  "price": -5,',
    '  "discount_pct": 10',
    '}',
];

// An update that carries the version it read, but the row changed since
const STALE = [
    '{',
    '  "price": 22,',
    '  "version": 1727683200850',
    '}',
];

const ROW_VERSION = '1727683200850';
const NEW_VERSION = '1727683201962';

// ── The schema, the part that matters in each step ────────────
const SCHEMA: string[][] = [
    [
        '// detected from your table, then yours',
        'const schema: ISchemaType = {',
        '  _id: { __type: EType.objectId },',
        '  product_no: { __type: EType.number },',
        '  name: { __type: EType.string },',
        '  status: { __type: EType.string },',
        '  price: { __type: EType.number },',
        '  slug: { __type: EType.string },',
        '  discount_pct: { __type: EType.number },',
        '  tax_id: { __type: EType.string },',
        '};',
    ],
    [
        'name: { __type: EType.string,',
        '  conversions: { trim: true },',
        '  validations: { required: true,',
        '    minLength: 2 } },',
        'status: { __type: EType.string,',
        '  conversions: { toUpperCase: true,',
        '    defaults: { defaultValue: \'DRAFT\' } },',
        '  validations: {',
        '    enum: [\'DRAFT\', \'ACTIVE\', \'ARCHIVED\'] } },',
        'price: { __type: EType.number,',
        '  validations: { min: 0 } },',
    ],
    [
        'slug: { __type: EType.string,',
        '  conversions: {',
        '    // your function : its return is stored',
        '    conversionFun: (value, all) =>',
        '      (value || all.name).toLowerCase()',
        '        .replace(/[^a-z0-9]+/g, \'-\'),',
        '  },',
        '  validations: { required: true } },',
        '',
        '// it runs too when slug is not sent :',
        '// value is then undefined',
    ],
    [
        '_id: { __type: EType.objectId,',
        '  isAutoGenerateByAM: {',
        '    valueGeneratorType: \'ObjectID\' } },',
        'product_no: { __type: EType.number,',
        '  isAutoIncrementByAM: {',
        '    start: 1000, step: 1 } },',
        'tax_id: { __type: EType.string,',
        '  // AES with the key of your secret',
        '  conversions: { encryption: true } },',
    ],
    [
        'discount_pct: { __type: EType.number,',
        '  validations: {',
        '    min: 0, max: 100,',
        '    // your rule, with the whole object',
        '    validatorFun: (value, all) => {',
        '      if (value > 0 && !all.approved_by)',
        '        throw new Error(',
        '          \'Discount needs approved_by.\');',
        '      return true;',
        '    } } },',
    ],
    [
        'version: { __type: EType.number,',
        '  // a new value on every save or update',
        '  conversions: { conversionFun: () =>',
        '    new Date().getTime() },',
        '  // the version sent must be the row\'s',
        '  isConcurrencyControlField: true },',
        '',
        '// checked first by update by id,',
        '// replace by id and master save',
        'module.exports = { schema };',
    ],
];

const SCHEMA_HL: (number | undefined)[] = [undefined, 1, 3, 1, 4, 5];

export const SCHEMA_VALIDATION: FeatureScene = {
    id: 'schema-validation',
    aria: 'Diagram of the API Maker schema of a products table. A save goes through nine stages: keys that are not in the schema are '
        + 'refused, values get their type, are trimmed and upper-cased, your conversion function turns the sent slug into '
        + 'wireless-mouse, the tax id is encrypted, the id and the product number are generated, then the rules and your validator '
        + 'function check the data and the row is saved with 201. A bad save returns 400 with every error at once, including the '
        + 'message thrown by your validator function. An update that sends the version it read, after another client changed the row, '
        + 'is refused by the version check before anything else runs, so the other change is not overwritten.',
    wide: [760, 430],
    compact: [380, 852],
    steps: [
        {
            label: 'Schema',
            icon: 'fa-file-code',
            title: 'Your table, described in TypeScript.',
            text: 'API Maker detects a first schema from your table. You add the types, conversions, rules and relations, and every write through the schema APIs follows them.',
            duration: 4.5,
            stillAt: 4,
        },
        {
            label: 'Conversions',
            icon: 'fa-broom',
            title: 'The data is cleaned first.',
            text: 'Keys that are not in the schema are refused. Values get their type, "25" becomes 25, and strings are trimmed or cased.',
            duration: 5,
            stillAt: 4.5,
        },
        {
            label: 'conversionFun',
            icon: 'fa-wand-magic-sparkles',
            title: 'Your own conversion function.',
            text: 'conversionFun(value, all) gets the value and the whole object, and its return is stored: "Wireless Mouse" becomes the slug wireless-mouse.',
            duration: 5,
            stillAt: 4.5,
        },
        {
            label: 'Ids & encryption',
            icon: 'fa-fingerprint',
            title: 'Ids, numbers and secrets are filled in.',
            text: 'Fields are encrypted or hashed with your secret, ids are generated, numbers incremented, defaults set. Then the rules pass and the row is saved.',
            duration: 5.5,
            stillAt: 5,
        },
        {
            label: 'validatorFun',
            icon: 'fa-code',
            title: 'Your own rules, and every error at once.',
            text: 'validatorFun(value, all) refuses a value by returning false or throwing: the message you throw goes to the caller, next to the errors of the other rules.',
            duration: 5.5,
            stillAt: 5,
        },
        {
            label: 'Concurrency',
            icon: 'fa-code-compare',
            title: 'Safe concurrent updates.',
            text: 'The field marked isConcurrencyControlField is a version. An update sends the version it read: when the row changed meanwhile, API Maker refuses it instead of overwriting the other change.',
            duration: 5,
            stillAt: 4.5,
        },
    ],
    legend: [['req', 'Request'], ['write', 'Your function'], ['ok', 'Passed'], ['bad', 'Refused']],
    metrics: [
        { label: 'Saved', unit: 'rows', initial: '0', value: f => String(Number(f.T >= f.s[3] + T3.saved)) },
        { label: 'Refused', unit: 'writes', initial: '0', value: f => String([f.s[4] + T4.reply, f.s[5] + T5.reply].filter(t => f.T >= t).length) },
        { label: 'Errors', unit: 'in one reply', initial: '0', value: f => (f.T >= f.s[4] + T4.fun ? '4' : f.T >= f.s[4] + T4.rules ? '3' : '0') },
        { label: 'Your functions', unit: 'in the chain', initial: '2', value: () => '2' },
    ],
    logs: (s: number[]): FeatureLog[] => [
        { at: s[0] + 1.2, text: 'schema of shop.main.products · 8 fields', tone: 'info' },
        { at: s[1] + T1.send, text: 'POST …/api/schema/admin/shop/main/products/save-single-or-multiple', tone: 'req' },
        { at: firstDone(s, 2), text: 'price "25" → 25 · name trimmed · status → ACTIVE', tone: 'ok' },
        { at: firstDone(s, 3) - 0.6, text: 'conversionFun · slug = "wireless-mouse"', tone: 'write' },
        { at: firstDone(s, 5), text: '_id ObjectID · product_no 1001 · tax_id encrypted', tone: 'ok' },
        { at: s[3] + T3.saved, text: '201 Created · 1 row in products', tone: 'ok' },
        { at: s[4] + T4.rules, text: 'minLength · enum · min : 3 errors', tone: 'bad' },
        { at: s[4] + T4.fun, text: 'validatorFun · Discount needs approved_by.', tone: 'bad' },
        { at: s[4] + T4.reply, text: '400 · 4 errors in one reply · nothing saved', tone: 'bad' },
        { at: s[5] + T5.other, text: 'another client · PUT …/update-by-id/1001 · 200 · version 1727683201962', tone: 'info' },
        { at: s[5] + T5.send, text: 'PUT …/update-by-id/1001 · price 22 · version 1727683200850', tone: 'req' },
        { at: s[5] + T5.reply, text: '400 · Concurrency version mismatch in \'version\'. This row/document is already updated.', tone: 'bad' },
    ],
    draw,
};

// ── State of each stage : 0 idle, 1 working, 2 passed, 3 refused, 4 skipped, 5 not needed (a save has no version check) ──
function stageState(f: Frame, i: number): number {
    const s = f.s;
    const T = f.T;
    if (i === 0) {
        // The version check : only an update runs it, first
        if (f.step === 5) return T >= s[5] + T5.check ? 3 : T >= s[5] + T5.at ? 1 : 0;
        if (f.step === 4) return T >= s[4] + T4.at ? 5 : 0;
        return f.step >= 1 && T >= s[1] + T1.at ? 5 : 0;
    }
    const j = i - SAVE;
    if (f.step >= 1 && f.step <= 3) {
        const done = firstDone(s, j);
        const start = j === 3 ? s[2] + T2.at : done - 0.4;
        return T >= done ? 2 : T >= start ? 1 : 0;
    }
    if (f.step === 4) {
        if (j <= 5) return T >= s[4] + T4.at + j * T4.every ? 2 : T >= s[4] + T4.at + (j - 1) * T4.every ? 1 : 0;
        if (j === 6) return T >= s[4] + T4.rules ? 3 : T >= s[4] + T4.rules - 0.5 ? 1 : 0;
        return T >= s[4] + T4.fun ? 3 : T >= s[4] + T4.fun - 0.5 ? 1 : 0;
    }
    if (f.step === 5) return T >= s[5] + T5.check ? 4 : 0;
    return 0;
}

function draw(k: Kit, f: Frame): void {
    const L = f.compact ? COMPACT : WIDE;
    drawRequest(k, f, L);
    drawResponse(k, f, L);
    drawCore(k, f, L);
    drawSchema(k, f, L);
    if (L.table) drawTable(k, f, L, L.table);
    drawWires(k, f, L);
    drawTrips(k, f, L);
}

// ── Paths ─────────────────────────────────────────────────────
function reqToCore(L: Layout): Pt[] {
    const r = L.req;
    const c = L.core;
    if (L.compact) return [pt(c.x + 60, r.y + r.h), pt(c.x + 60, c.y)];
    const y = r.y + 110;
    return [pt(r.x + r.w, y), pt(c.x, y)];
}

function coreToRes(L: Layout): Pt[] {
    const r = L.res;
    const c = L.core;
    if (L.compact) return [pt(c.x + 60, c.y + c.h), pt(c.x + 60, r.y)];
    const y = r.y + 60;
    return [pt(c.x, y), pt(r.x + r.w, y)];
}

function schemaToCore(L: Layout): Pt[] {
    const sc = L.schema;
    const c = L.core;
    if (L.compact) {
        const y0 = sc.y + 30;
        const y1 = c.y + 30;
        return [pt(sc.x, y0), pt(sc.x - 6, y0), pt(sc.x - 6, y1), pt(c.x, y1)];
    }
    const y = sc.y + 124;
    return [pt(sc.x, y), pt(c.x + c.w, y)];
}

function coreToTable(L: Layout): Pt[] {
    const t = L.table!;
    const c = L.core;
    const y = t.y + 60;
    return [pt(c.x + c.w, y), pt(t.x, y)];
}

const back = (pts: Pt[]) => pts.slice().reverse();

function drawWires(k: Kit, f: Frame, L: Layout): void {
    const a = ramp(f.T, f.s[0] + 0.3, 0.4);
    k.wire(reqToCore(L), { flow: 'req', active: 0.3, alpha: a });
    k.wire(coreToRes(L), { flow: 'ok', active: 0.3, alpha: a });
    k.wire(schemaToCore(L), { flow: 'write', active: 0.3, alpha: a });
    if (L.table) k.wire(coreToTable(L), { flow: 'res', active: 0.3, alpha: a });
}

function drawTrips(k: Kit, f: Frame, L: Layout): void {
    const s = f.s;
    const T = f.T;
    k.flight(reqToCore(L), T, s[1] + T1.send, 0.45, 'req');
    k.flight(schemaToCore(L), T, s[2] + T2.at - 0.4, 0.4, 'write');
    if (L.table) k.flight(coreToTable(L), T, s[3] + T3.saved - 0.4, 0.4, 'res');
    k.flight(coreToRes(L), T, s[3] + T3.saved - 0.2, 0.4, 'ok');
    k.flight(reqToCore(L), T, s[4] + T4.send, 0.45, 'req');
    k.flight(coreToRes(L), T, s[4] + T4.reply - 0.4, 0.4, 'bad');
    if (L.table) k.flight(coreToTable(L), T, s[5] + T5.other - 0.35, 0.35, 'info');
    k.flight(reqToCore(L), T, s[5] + T5.send, 0.45, 'req');
    if (L.table) {
        // The version check reads the row first
        k.flight(coreToTable(L), T, s[5] + T5.at, 0.35, 'info');
        k.flight(back(coreToTable(L)), T, s[5] + T5.at + 0.4, 0.35, 'info');
    }
    k.flight(coreToRes(L), T, s[5] + T5.reply - 0.4, 0.4, 'bad');
}

// ── The request and its body, as API Maker changes it ─────────
function drawRequest(k: Kit, f: Frame, L: Layout): void {
    const b = L.req;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    const size = c ? 7.4 : 7.2;
    const lh = c ? 14 : 14.6;
    const title = f.step === 5 ? 'PUT …/schema/admin/shop/main/products/update-by-id/1001/product_no' : 'POST …/schema/admin/shop/main/products/save-single-or-multiple';
    const p = k.editorFrame(b.x, b.y, b.w, b.h, { title, padY: 9 });
    const max = b.w - 24;
    if (f.step === 0) {
        k.text('Every write of the schema APIs goes', p.x, p.y + 12, { size: 8.2, weight: 600, color: k.pal.code.muted, max });
        k.text('through the stages of API Maker.', p.x, p.y + 28, { size: 8.2, weight: 600, color: k.pal.code.muted, max });
        k.code(p.x, p.y + 50, ['/api/schema/<path>/<instance>/', '  <database>/<table>/…'], { size, lh, max });
    } else if (f.step <= 3) {
        // One body that changes as the stages pass
        let from = RAW;
        let to = CONVERTED;
        let k01 = ramp(T, firstDone(s, 1) - 0.3, 0.8);
        if (f.step === 2) {
            from = CONVERTED;
            to = WITH_FUN;
            k01 = ramp(T, s[2] + T2.done - 0.8, 0.8);
        } else if (f.step === 3) {
            from = WITH_FUN;
            to = STORED;
            k01 = ramp(T, s[3] + T3.at, 1.4);
        }
        k.morph(p.x, p.y, from, to, k01, { size, lh, max, lang: 'json', tone: f.step === 2 ? 'write' : 'ok' });
    } else if (f.step === 4) {
        k.code(p.x, p.y, BAD, { size, lh, max, lang: 'json', reveal: typed(T, s[4] + 0.1, 140, Kit.chars(BAD)) });
    } else {
        k.code(p.x, p.y, STALE, { size, lh, max, lang: 'json', reveal: typed(T, s[5] + 0.1, 140, Kit.chars(STALE)) });
        const y = p.y + STALE.length * lh + 10;
        const a = ramp(T, s[5] + 0.9, 0.4);
        if (a > 0) {
            k.push(a);
            k.text('the version this client read,', p.x, y, { size: 7.6, weight: 600, color: k.pal.muted, max });
            k.text('before the other client saved', p.x, y + 13, { size: 7.6, weight: 600, color: k.pal.muted, max });
            k.pop();
        }
    }
    k.pop();
}

// ── The response ──────────────────────────────────────────────
function drawResponse(k: Kit, f: Frame, L: Layout): void {
    const b = L.res;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    const bad = (f.step === 4 && T >= s[4] + T4.reply) || (f.step === 5 && T >= s[5] + T5.reply);
    const ok = f.step === 3 && T >= s[3] + T3.saved;
    k.card(b.x, b.y, b.w, b.h, { title: 'Response', icon: 'code', tone: bad ? 'bad' : 'ok', glow: pulse(T, s[3] + T3.saved, 1.2) + pulse(T, s[4] + T4.reply, 1.2) + pulse(T, s[5] + T5.reply, 1.2) });
    const x = b.x + 12;
    const w = b.w - 24;
    let y = b.y + 46;
    if (ok) {
        const sw = k.status(x, y, 201, { label: 'Created', size: 8 });
        k.text('saved in products', x + sw + 8, y, { size: 8.2, weight: 700, color: k.tone('ok'), max: w - sw - 8 });
        y += 22;
        k.code(x, y, ['"product_no": 1001,', '"slug": "wireless-mouse"'], { size: 7.4, lh: 14, onCard: true, lang: 'json', max: w });
        return;
    }
    if (f.step === 4) {
        const errors: [string, string, number][] = [
            ['name', 'Property \'name\' should have minimum length of \'2\'.', s[4] + T4.rules - 0.2],
            ['status', 'Property \'status\' should have any value from [DRAFT, ACTIVE, ARCHIVED].', s[4] + T4.rules],
            ['price', 'Please provide minimum \'0\' for \'price\' field.', s[4] + T4.rules + 0.2],
            ['discount_pct', 'Discount needs approved_by.', s[4] + T4.fun],
        ];
        if (bad) {
            const sw = k.status(x, y, 400, { label: 'Bad Request', size: 8 });
            k.text('nothing saved', x + sw + 8, y, { size: 8.2, weight: 700, color: k.tone('bad') });
        } else k.text('checking…', x, y, { size: 8.2, weight: 600, color: k.pal.muted });
        y += c ? 20 : 22;
        errors.forEach(([field, msg, t], i) => {
            const a = ramp(T, t, 0.3);
            if (a <= 0) return;
            k.push(a);
            const mine = i === 3;
            k.fail(x + 5, y, 9, 1);
            const fw = k.text(field, x + 14, y, { size: 7.6, weight: 700, mono: true, color: mine ? k.tone('write') : k.tone('bad') });
            if (mine) k.chip(x + 20 + fw, y, 'your validatorFun', { size: 6.8, tone: 'write' });
            // A long message takes two lines
            const lines = wrap(k, msg, 7.2, w - 14);
            lines.forEach((line, j) => k.text(line, x + 14, y + 12 + j * 11, { size: 7.2, weight: 500, color: k.pal.text, max: w - 14 }));
            k.pop();
            y += (c ? 25 : 27) + (lines.length - 1) * 11;
        });
        return;
    }
    if (f.step === 5) {
        if (bad) {
            const sw = k.status(x, y, 400, { label: 'Bad Request', size: 8 });
            k.text('nothing changed', x + sw + 8, y, { size: 8.2, weight: 700, color: k.tone('bad') });
            k.push(ramp(T, s[5] + T5.reply, 0.3));
            k.fail(x + 5, y + 24, 9, 1);
            const fw = k.text('version', x + 14, y + 24, { size: 7.6, weight: 700, mono: true, color: k.tone('bad') });
            k.text('invalidValue', x + 20 + fw, y + 24, { size: 7.2, weight: 500, mono: true, color: k.pal.muted });
            const msg = 'Concurrency version mismatch in \'version\'. This row/document is already updated.';
            wrap(k, msg, 7.2, w - 14).forEach((line, j) => k.text(line, x + 14, y + 36 + j * 11, { size: 7.2, weight: 500, color: k.pal.text, max: w - 14 }));
            k.text(`sent ${ROW_VERSION} · row ${NEW_VERSION}`, x, y + 66, { size: 7.2, weight: 500, mono: true, color: k.pal.muted, max: w });
            k.text('Read the row again, then update it with', x, y + 84, { size: 7.4, weight: 500, color: k.pal.muted, max: w });
            k.text('its version : no change is overwritten.', x, y + 98, { size: 7.4, weight: 500, color: k.pal.muted, max: w });
            k.pop();
        } else if (T >= s[5] + T5.at) k.text('comparing the version with the row…', x, y, { size: 8.2, weight: 600, color: k.pal.muted, max: w });
        else k.text('the update is on its way…', x, y, { size: 8.2, weight: 600, color: k.pal.muted, max: w });
        return;
    }
    k.text(f.step === 0 ? 'no request yet' : 'the stages run…', x, y, { size: 8.2, weight: 600, color: k.pal.muted });
    if (f.step === 0) {
        k.text('Generated APIs (/api/gen) write what', x, y + 22, { size: 7.6, weight: 500, color: k.pal.muted, max: w });
        k.text('they get. Schema APIs apply all of this.', x, y + 36, { size: 7.6, weight: 500, color: k.pal.muted, max: w });
    }
}

// Words of a text on as many lines as needed to fit in `max`
function wrap(k: Kit, text: string, size: number, max: number): string[] {
    const out: string[] = [];
    let line = '';
    for (const word of text.split(' ')) {
        const next = line ? `${line} ${word}` : word;
        if (line && k.measure(next, size, 500) > max) {
            out.push(line);
            line = word;
        } else line = next;
    }
    if (line) out.push(line);
    return out;
}

// ── API Maker : the stages ────────────────────────────────────
function drawCore(k: Kit, f: Frame, L: Layout): void {
    const b = L.core;
    const T = f.T;
    const c = L.compact;
    k.core(b.x, b.y, b.w, b.h, { sub: c ? 'every write' : 'schema APIs' });
    const cols = c ? 2 : 1;
    const rowH = c ? 38 : 38.4;
    STAGES.forEach(([name, icon, sub, mine], i) => {
        const col = c ? (i < 5 ? 0 : 1) : 0;
        const row = c ? (i < 5 ? i : i - 5) : i;
        const w = (b.w - 20 - (cols - 1) * 8) / cols;
        const x = b.x + 10 + col * (w + 8);
        const y = b.y + (c ? 38 : 40) + row * rowH;
        const h = rowH - 5;
        const st = stageState(f, i);
        const tone: Tone = st === 3 ? 'bad' : st === 2 ? (mine ? 'write' : 'ok') : st === 1 ? 'info' : mine ? 'write' : 'info';
        const lit = st >= 1 && st <= 3;
        k.rr(x, y, w, h, 7);
        k.ctx.fillStyle = lit ? k.tint(tone) : k.pal.node;
        k.ctx.fill();
        k.ctx.strokeStyle = lit ? k.tone(tone) : mine ? k.tone('write') : k.pal.rowEdge;
        k.ctx.lineWidth = lit || mine ? 1.2 : 1;
        if (mine && st === 0) k.ctx.setLineDash([3, 2.5]);
        k.rr(x, y, w, h, 7);
        k.ctx.stroke();
        k.ctx.setLineDash([]);
        const cy = y + h / 2;
        k.push(st === 5 ? 0.55 : 1);
        k.badge(x + 14, cy, 18, st === 3 ? 'xmark' : st === 2 ? 'check' : icon, tone, st === 2 || st === 3);
        k.text(name, x + 28, cy - 6, { size: 8.2, weight: 700, mono: mine, color: mine ? k.tone('write') : k.pal.text, max: w - 34 });
        const note = st === 4 ? 'not run' : st === 5 ? 'a save : nothing to compare' : sub;
        k.text(note, x + 28, cy + 7, { size: 6.8, weight: 500, color: st >= 4 ? k.pal.faint : k.pal.muted, max: w - 34 });
        k.pop();
        if (st === 1) k.spinner(x + w - 12, cy, 3.6, 'info');
        if (!c && i > 0) k.icon('caret-down', x + w / 2, y - 2.5, 7, k.pal.faint);
    });
}

// ── The schema ────────────────────────────────────────────────
function drawSchema(k: Kit, f: Frame, L: Layout): void {
    const b = L.schema;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    const lines = SCHEMA[f.step];
    const a = ramp(T, s[f.step] + 0.05, 0.35);
    const hl = SCHEMA_HL[f.step];
    const lit = f.step === 0 ? false : T >= s[f.step] + 0.8;
    k.push(0.35 + 0.65 * a);
    k.editor(b.x, b.y, b.w, b.h, lines, {
        title: 'products.schema.ts', size: c ? 7 : 6.5, lh: c ? 15.4 : 18.4, padY: c ? 8 : 10,
        hl: lit ? hl : undefined, hlTone: f.step === 2 || f.step === 4 ? 'write' : f.step === 5 ? 'bad' : 'ok',
        tag: f.step === 2 || f.step === 4 ? 'your function' : undefined, tagTone: 'write',
    });
    k.pop();
}

// ── The table ─────────────────────────────────────────────────
function drawTable(k: Kit, f: Frame, L: Layout, b: Box): void {
    const s = f.s;
    const T = f.T;
    k.card(b.x, b.y, b.w, b.h, { title: 'products', logo: 'mongodb', tone: 'res', tag: 'shop · main', glow: pulse(T, s[3] + T3.saved, 1.2) });
    const cols: TableCol[] = [
        { label: 'product_no', w: 56, mono: true },
        { label: 'name', w: 70 },
        { label: 'slug', w: 84, mono: true },
    ];
    const saved = ramp(T, s[3] + T3.saved, 0.4);
    const other = f.step === 5 ? ramp(T, s[5] + T5.other, 0.4) : 0;
    const rows: TableRow[] = [
        { cells: ['1000', 'USB Cable', 'usb-cable'] },
        { cells: ['1001', 'Wireless Mouse', 'wireless-mouse'], alpha: saved, tone: other > 0 ? 'info' : 'ok', glow: f.step === 3 ? 1 : other },
    ];
    k.table(b.x + 12, b.y + 38, cols, rows, { rowH: 20, size: 7.6 });
    if (f.step === 5) {
        // The table ends at b.y + 94 (header 16 + 2 rows of 20)
        const x = b.x + 12;
        const y = b.y + 106;
        k.text('version of 1001', x, y, { size: 7.2, weight: 600, color: k.pal.muted });
        const vw = k.text(other > 0 ? NEW_VERSION : ROW_VERSION, x + 76, y, { size: 7.2, weight: 700, mono: true, color: other > 0 ? k.tone('info') : k.pal.text });
        if (other > 0) {
            k.push(other);
            k.chip(x + 82 + vw, y, 'changed', { size: 6.6, tone: 'info' });
            const done = T >= s[5] + T5.reply;
            k.text(done ? 'price 24 stays : the stale update changed nothing' : 'price 24 saved by another client', x, y + 15, { size: 7.2, weight: 500, color: k.pal.muted, max: b.w - 24 });
            k.pop();
        }
        return;
    }
    if (saved > 0 && f.step >= 4) {
        k.text('nothing new : refused writes save nothing', b.x + 12, b.y + b.h - 14, { size: 7.2, weight: 600, color: k.pal.muted, max: b.w - 24 });
    }
}
