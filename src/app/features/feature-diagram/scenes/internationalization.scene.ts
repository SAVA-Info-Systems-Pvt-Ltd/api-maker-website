import { Kit, pt } from '../feature-kit';
import { FeatureLog, FeatureScene, Frame, Tone, pulse, ramp, span, typed } from '../feature-scene';

/*
 * Internationalization : error messages in the language of the caller, from language packs you edit.
 *
 *   request + x-am-internationalization: Hindi ─▶ API Maker : error AM_00012 ▸ pack Hindi ▸ its template, else Default ▸ COMMON words ─▶ message
 *
 * From the backend (utils/TU.getI18NMessage / getTUString, utils/CrudHelperUtils.getI18N, utils/GeneralUtils.getErrorResponse,
 * utils/FillDataUtils) : the header names a pack by name or _id, "Default" (or no header) uses the built-in English templates. A message
 * is its code's template from pack.keys, else the Default one, filled with the data of the error after each value found in
 * pack.keys.COMMON is replaced. Errors of custom APIs are translated through CUSTOM_API_ERRORS of the pack. Translations shown for AM_00012 are the ones of the page ; 'No orders.' is the error of the custom API scene.
 */

interface Box { x: number; y: number; w: number; h: number; }

interface Layout {
    compact: boolean;
    request: Box;
    core: Box;
    response: Box;
    pack: Box;
}

const WIDE: Layout = {
    compact: false,
    request: { x: 16, y: 14, w: 300, h: 110 },
    core: { x: 16, y: 136, w: 300, h: 280 },
    response: { x: 332, y: 14, w: 412, h: 150 },
    pack: { x: 332, y: 176, w: 412, h: 240 },
};

const COMPACT: Layout = {
    compact: true,
    request: { x: 12, y: 10, w: 356, h: 104 },
    response: { x: 12, y: 126, w: 356, h: 142 },
    core: { x: 12, y: 280, w: 356, h: 214 },
    pack: { x: 12, y: 506, w: 356, h: 196 },
};

// Step 1 : the same error in five languages (the page's own examples)
const LANGS: [string, string][] = [
    ['Default', 'Please provide id param value'],
    ['Hindi', 'कृपया आईडी पैरामीटर का मान प्रदान करें.'],
    ['Spanish', 'Proporcione el valor del parámetro id.'],
    ['Japanese', 'id パラメータの値を入力してください'],
    ['Chinese simple', '请提供id参数的值'],
];
const LANG_EVERY = 1.0;

interface Case {
    header: string;
    method: string;
    path: string;
    code: string;          // error code or map
    status: number;
    message: string;
    pack: string | null;
    packLines: string[];
    hl: number | null;     // line of the pack used
    rows: [string, string, Tone][];
}

const CASES: Case[] = [
    {
        header: 'Hindi', method: 'GET', path: '…/shop/main/orders/get-by-id', code: 'AM_00012', status: 400,
        message: 'कृपया आईडी पैरामीटर का मान प्रदान करें.', pack: 'Hindi',
        packLines: ['{', '  "AM_00012": {', '    "template": "कृपया आईडी पैरामीटर का मान प्रदान करें."', '  },', '  "COMMON": {},', '  "CUSTOM_API_ERRORS": {}', '}'],
        hl: 2,
        rows: [['error', 'AM_00012 · no data', 'bad'], ['pack', 'Hindi · found by name', 'cache'], ['template', 'AM_00012 of the pack', 'ok'], ['COMMON', 'nothing to replace', 'info']],
    },
    {
        header: 'Hindi', method: 'POST', path: '…/shop/main/products', code: 'AM_00002', status: 400,
        message: 'Please provide minimum \'0\' for \'price\' field.', pack: 'Hindi',
        packLines: ['{', '  "AM_00012": { … },', '  // no AM_00002 in this pack', '  "COMMON": {},', '  "CUSTOM_API_ERRORS": {}', '}'],
        hl: 2,
        rows: [['error', 'AM_00002 · { value: 0, field: price }', 'bad'], ['pack', 'Hindi', 'cache'], ['template', 'not in the pack → Default', 'warn'], ['COMMON', 'nothing to replace', 'info']],
    },
    {
        header: 'English friendly', method: 'POST', path: '…/crm/main/customers', code: 'AM_00001', status: 400,
        message: 'Please provide valid \'customer name\' field with type \'string\'.', pack: 'English friendly',
        packLines: ['{', '  "COMMON": {', '    "cust_nm": "customer name"', '  },', '  "CUSTOM_API_ERRORS": {}', '}'],
        hl: 2,
        rows: [['error', 'AM_00001 · { field: cust_nm, type: string }', 'bad'], ['pack', 'English friendly', 'cache'], ['template', 'Default', 'info'], ['COMMON', 'cust_nm → customer name', 'ok']],
    },
    {
        header: 'Spanish', method: 'POST', path: '…/custom-api/admin/order-total', code: 'custom API', status: 404,
        message: 'No hay pedidos.', pack: 'Spanish',
        packLines: ['{', '  "CUSTOM_API_ERRORS": {', '    "No orders.": "No hay pedidos."', '  }', '}'],
        hl: 2,
        rows: [['error', 'order-total · \'No orders.\'', 'bad'], ['pack', 'Spanish', 'cache'], ['custom API errors', '\'No orders.\' → \'No hay pedidos.\'', 'ok'], ['status', '404 stays', 'info']],
    },
];

const T = { send: 0.3, rows: 0.8, every: 0.35, reply: 2.4 };

export const INTERNATIONALIZATION: FeatureScene = {
    id: 'internationalization',
    aria: 'Diagram of internationalization in API Maker: the same request without an id answers "Please provide id param value" by '
        + 'default, and in Hindi, Spanish, Japanese or Chinese with the header x-am-internationalization. A language pack holds templates '
        + 'by error code; a code the pack does not translate falls back to the default English message. Its COMMON map translates words such '
        + 'as field names, turning cust_nm into customer name, and its custom API errors map translates the errors of your own APIs, like No '
        + 'orders into No hay pedidos.',
    wide: [760, 430],
    compact: [380, 714],
    steps: [
        {
            label: 'Languages',
            icon: 'fa-language',
            title: 'Errors in the language of the caller.',
            text: 'Send x-am-internationalization with the name of a language pack. The same request gets its error in English, Hindi, Spanish, Japanese or Chinese.',
            duration: 5.8,
            stillAt: 5.3,
        },
        {
            label: 'Packs',
            icon: 'fa-book',
            title: 'A pack maps error codes to your words.',
            text: 'Each system error has a code and a template. A pack gives your own template for the codes you want, in any script: Unicode just works.',
            duration: 4.5,
            stillAt: 4,
        },
        {
            label: 'Fallback',
            icon: 'fa-life-ring',
            title: 'Missing translations never break.',
            text: 'A code the pack does not have uses the Default English template, so a half done pack is already safe to use.',
            duration: 4.5,
            stillAt: 4,
        },
        {
            label: 'Field names',
            icon: 'fa-spell-check',
            title: 'Even field names read well.',
            text: 'The COMMON map of a pack replaces words in the message data: cust_nm becomes customer name. A pack can also reword the English messages for a region.',
            duration: 4.5,
            stillAt: 4,
        },
        {
            label: 'Your errors',
            icon: 'fa-code',
            title: 'Your own API errors too.',
            text: 'Errors your custom APIs return are listed in each pack to translate. Save a pack and the next request uses it: no restart.',
            duration: 4.5,
            stillAt: 4,
        },
    ],
    legend: [['req', 'Request'], ['cache', 'Pack'], ['ok', 'Translated'], ['warn', 'Fallback']],
    metrics: [
        { label: 'Language', unit: 'pack', initial: 'Default', value: f => header(f) },
        { label: 'Packs', unit: 'as many as you want', initial: '5', value: () => '5' },
        { label: 'Code changes', unit: 'to translate', initial: '0', value: () => '0' },
        { label: 'Restarts', unit: 'after an edit', initial: '0', value: () => '0' },
    ],
    logs: (s: number[]): FeatureLog[] => [
        { at: s[0] + 0.5, text: 'x-am-internationalization: Default · Please provide id param value', tone: 'info' },
        { at: s[0] + 0.5 + LANG_EVERY, text: 'Hindi · कृपया आईडी पैरामीटर का मान प्रदान करें.', tone: 'ok' },
        { at: s[0] + 0.5 + 2 * LANG_EVERY, text: 'Spanish · Proporcione el valor del parámetro id.', tone: 'ok' },
        { at: s[1] + T.reply, text: 'pack Hindi · AM_00012 · translated', tone: 'ok' },
        { at: s[2] + T.reply, text: 'pack Hindi · no AM_00002 · Default template', tone: 'warn' },
        { at: s[3] + T.reply, text: 'COMMON · cust_nm → customer name', tone: 'ok' },
        { at: s[4] + T.reply, text: 'CUSTOM_API_ERRORS · No orders. → No hay pedidos.', tone: 'ok' },
    ],
    draw,
};

function langIndex(f: Frame): number {
    return Math.max(0, Math.min(LANGS.length - 1, Math.floor((f.T - f.s[0] - 0.3) / LANG_EVERY)));
}

function header(f: Frame): string {
    if (f.step === 0) return LANGS[langIndex(f)][0];
    return CASES[f.step - 1].header;
}

function draw(k: Kit, f: Frame): void {
    const L = f.compact ? COMPACT : WIDE;
    drawWires(k, f, L);
    drawRequest(k, f, L);
    drawCore(k, f, L);
    drawResponse(k, f, L);
    drawPack(k, f, L);
}

// ── Wires ─────────────────────────────────────────────────────
function drawWires(k: Kit, f: Frame, L: Layout): void {
    const r = L.request;
    const c = L.core;
    const o = L.response;
    const toCore = L.compact
        ? [pt(r.x + 30, r.y + r.h), pt(r.x + 30, c.y)]
        : [pt(r.x + r.w / 2, r.y + r.h), pt(r.x + r.w / 2, c.y)];
    const toResp = L.compact
        ? [pt(c.x + c.w - 30, c.y), pt(c.x + c.w - 30, o.y + o.h)]
        : [pt(c.x + c.w, c.y + 40), pt(o.x - 8, c.y + 40), pt(o.x - 8, o.y + o.h / 2), pt(o.x, o.y + o.h / 2)];
    k.wire(toCore, { flow: 'req', active: 0.4 });
    k.wire(toResp, { flow: 'ok', active: 0.4 });
    if (f.step === 0) {
        for (let i = 0; i < LANGS.length; i++) {
            const t = f.s[0] + 0.3 + i * LANG_EVERY;
            k.flight(toCore, f.T, t - 0.25, 0.25, 'req', { r: 2.6 });
            k.flight(toResp, f.T, t + 0.05, 0.25, 'ok', { r: 2.6 });
        }
    } else {
        k.flight(toCore, f.T, f.s[f.step] + T.send, 0.4, 'req');
        k.flight(toResp, f.T, f.s[f.step] + T.reply - 0.35, 0.35, CASES[f.step - 1].status === 404 ? 'ok' : 'ok');
    }
}

// ── Request ───────────────────────────────────────────────────
function drawRequest(k: Kit, f: Frame, L: Layout): void {
    const b = L.request;
    const c = L.compact;
    k.card(b.x, b.y, b.w, b.h, { title: 'Request', icon: 'paper-plane', tone: 'req' });
    const cs = f.step === 0 ? null : CASES[f.step - 1];
    k.request(b.x + 12, b.y + 46, cs?.method ?? 'GET', cs?.path ?? '…/shop/main/orders/get-by-id', { size: c ? 7.4 : 7.8, max: b.w - 24 });
    const h = header(f);
    const changed = f.step === 0 ? pulse(f.T, f.s[0] + 0.3 + langIndex(f) * LANG_EVERY, 0.6) : pulse(f.T, f.s[f.step] + 0.1, 0.8);
    k.text('x-am-internationalization', b.x + 14, b.y + 74, { size: 7.8, weight: 700, mono: true, color: k.tone('req') });
    const w = k.chip(b.x + 14, b.y + 92, h, { size: 8.4, tone: 'cache', solid: changed > 0.3, mono: true });
    if (f.step === 0 && langIndex(f) === 0) k.text('(also when no header)', b.x + 22 + w, b.y + 92, { size: 7.6, weight: 600, color: k.pal.muted });
}

// ── API Maker : building the message ──────────────────────────
function drawCore(k: Kit, f: Frame, L: Layout): void {
    const b = L.core;
    const c = L.compact;
    k.core(b.x, b.y, b.w, b.h, { sub: 'error message' });
    let rows: [string, string, Tone][];
    let t0: number;
    if (f.step === 0) {
        const i = langIndex(f);
        const lang = LANGS[i][0];
        rows = [
            ['error', 'AM_00012 · Please provide id param value', 'bad'],
            ['pack', i === 0 ? 'Default · built-in English' : `${lang} · by name or _id`, 'cache'],
            ['template', i === 0 ? 'Default' : `AM_00012 of ${lang}`, i === 0 ? 'info' : 'ok'],
        ];
        t0 = f.s[0] + 0.3;
    } else {
        rows = CASES[f.step - 1].rows;
        t0 = f.s[f.step] + T.rows;
    }
    const rowH = c ? 38 : 50;
    rows.forEach(([name, text, tone], i) => {
        const y = b.y + (c ? 44 : 50) + i * rowH;
        const a = f.step === 0 ? 1 : ramp(f.T, t0 + i * T.every, 0.25);
        k.push(0.3 + 0.7 * a);
        k.rr(b.x + 10, y - (rowH - 10) / 2, b.w - 20, rowH - 10, 7);
        k.ctx.fillStyle = a > 0.5 ? k.tint(tone) : k.pal.row;
        k.ctx.fill();
        k.dot(b.x + 24, y, 8, k.tone(tone));
        k.text(String(i + 1), b.x + 24, y, { size: 8.2, weight: 700, color: '#ffffff', align: 'center' });
        k.text(name, b.x + 38, y - (c ? 6 : 8), { size: c ? 8.2 : 8.8, weight: 700, color: k.pal.text });
        k.text(text, b.x + 38, y + (c ? 7 : 9), { size: c ? 7.2 : 7.8, weight: 600, mono: true, color: k.tone(tone), max: b.w - 50 });
        k.pop();
    });
}

// ── Response ──────────────────────────────────────────────────
function drawResponse(k: Kit, f: Frame, L: Layout): void {
    const b = L.response;
    const c = L.compact;
    const reply = f.step === 0 ? f.s[0] + 0.3 : f.s[f.step] + T.reply;
    const shown = f.T >= reply;
    const cs = f.step === 0 ? null : CASES[f.step - 1];
    const status = cs?.status ?? 400;
    const message = f.step === 0 ? LANGS[langIndex(f)][1] : cs!.message;
    const at = f.step === 0 ? f.s[0] + 0.3 + langIndex(f) * LANG_EVERY : reply;
    k.card(b.x, b.y, b.w, b.h, { title: 'Response', icon: 'code', tone: 'bad', glow: pulse(f.T, at, 0.8) });
    if (!shown) {
        k.text('…', b.x + 14, b.y + 50, { size: 10, weight: 700, color: k.pal.muted });
        return;
    }
    k.status(b.x + 12, b.y + 46, status, { size: 8 });
    const lines = [
        '"errors": [{',
        `  "code": ${status},`,
        '  "message":',
    ];
    k.code(b.x + 14, b.y + 66, lines, { size: c ? 7.6 : 8.2, lh: c ? 15 : 17, onCard: true, lang: 'json', max: b.w - 28 });
    const reveal = typed(f.T, at, 60, message.length);
    const my = b.y + 66 + (c ? 15 : 17) * 3 + (c ? 8 : 10);
    k.text(`"${message.slice(0, Math.max(reveal, f.step === 0 ? message.length : reveal))}"`, b.x + 30, my, { size: c ? 8.6 : 9.6, weight: 700, color: k.tone(f.step === 2 ? 'warn' : 'ok'), max: b.w - 44 });
}

// ── The language pack ─────────────────────────────────────────
function drawPack(k: Kit, f: Frame, L: Layout): void {
    const b = L.pack;
    const c = L.compact;
    if (f.step === 0) {
        k.card(b.x, b.y, b.w, b.h, { title: 'Language packs', icon: 'language', tone: 'cache' });
        LANGS.forEach(([name], i) => {
            const y = b.y + (c ? 44 : 50) + i * (c ? 28 : 34);
            const on = langIndex(f) === i;
            if (on) {
                k.rr(b.x + 8, y - 12, b.w - 16, 24, 6);
                k.ctx.fillStyle = k.tint('cache');
                k.ctx.fill();
            }
            k.icon('language', b.x + 20, y, 9, k.tone(on ? 'cache' : 'info'));
            k.text(name, b.x + 34, y, { size: 8.8, weight: on ? 700 : 500, color: k.pal.text });
            k.text(i === 0 ? 'built in · English' : 'your pack', b.x + b.w - 14, y, { size: 7.8, weight: 600, color: k.pal.muted, align: 'right' });
        });
        return;
    }
    const cs = CASES[f.step - 1];
    const lit = f.T >= f.s[f.step] + T.rows + T.every * 2;
    k.editor(b.x, b.y, b.w, b.h, cs.packLines, {
        title: `language pack · ${cs.pack}`, size: c ? 7.2 : 8, lh: c ? 17 : 21, padY: 10, lang: 'json',
        hl: lit && cs.hl !== null ? cs.hl : undefined, hlTone: f.step === 2 ? 'warn' : 'ok',
        tag: f.step === 4 ? 'saved · live' : undefined, tagTone: 'ok',
    });
    const na = span(f.T, f.s[f.step] + T.reply + 0.2, Infinity, 0.3, 0);
    if (f.step === 4 && na > 0 && !c) k.toast(b.x + b.w - 90, b.y + b.h - 22, 'next request uses it', 'ok', na, { icon: 'bolt', size: 7.8 });
}
