import { Kit, Pt, pt } from '../feature-kit';
import { FeatureLog, FeatureScene, Frame, Tone, pulse, ramp, typed } from '../feature-scene';

/*
 * Developer tools : what is around the APIs, inside API Maker, and the team which uses it.
 *
 *   API testing page ─▶ client code in 21 languages ─▶ typed code from the schemas ─▶ your own editor, in sync ─▶ an account each
 *
 * From the backend and the admin panel (models/model-utils/InstancesMUtils : getDBInterfacesOfAMForAdminUser ;
 * algorithms/GetInterfaceFromSchema ; local-client) and the docs (features/developer-tools.md, features/team-work.md) : db-interfaces
 * holds one namespace per instance and database and an interface I + PascalCase(table) per table. `npm run start` keeps a folder in
 * sync, and its terminal says where each change comes from. Swagger docs, the debugger and the IDE of the panel are features of API
 * Maker Enterprise, which this page does not show.
 */

interface Box { x: number; y: number; w: number; h: number; }

interface Layout {
    compact: boolean;
    tool: Box;      // the window of the tool of the step
    side: Box;      // what it gives
}

const WIDE: Layout = {
    compact: false,
    tool: { x: 16, y: 14, w: 470, h: 402 },
    side: { x: 502, y: 14, w: 242, h: 402 },
};

const COMPACT: Layout = {
    compact: true,
    tool: { x: 12, y: 10, w: 356, h: 420 },
    side: { x: 12, y: 442, w: 356, h: 300 },
};

const TOOLS: [string, string][] = [
    ['API testing', 'flask'],
    ['Client code', 'code'],
    ['Types', 'file-code'],
    ['Your editor', 'laptop-code'],
    ['Accounts', 'users'],
];

const LANGS = ['cURL', 'JavaScript', 'Node.js', 'Python', 'Java', 'Go', 'C#', 'PHP', 'Swift', 'Dart', 'Kotlin', 'Rust', '+ 9 more'];

const CURL = [
    'curl -X POST \\',
    '  \'https://api.example.com/api/schema/admin/shop/main/products/query\' \\',
    '  -H \'x-am-authorization: $TOKEN\' \\',
    '  -H \'Content-Type: application/json\' \\',
    '  -d \'{ "find": { "price": { "$lt": 100 } }, "limit": 2 }\'',
];

const JS = [
    'const res = await fetch(',
    '  \'https://api.example.com/api/schema/admin/shop/main/products/query\', {',
    '  method: \'POST\',',
    '  headers: { \'x-am-authorization\': token,',
    '    \'Content-Type\': \'application/json\' },',
    '  body: JSON.stringify({ find: { price: { $lt: 100 } }, limit: 2 }),',
    '});',
];

const INTERFACE = [
    '// db-interfaces · generated from the schema',
    'export namespace shop {',
    'export namespace main {',
    '    export interface IProducts {',
    '        _id?: ObjectId;',
    '        name?: string;',
    '        price?: number;',
    '        stock?: number;',
    '    }',
    '} }',
];

const TYPED = [
    'import * as T from \'types\';',
    'import * as db from \'db-interfaces\';',
    '',
    'async function main(g: T.IAMGlobal) {',
    '  const rows = await g.sys.db',
    '    .getAll<db.shop.main.IProducts>({',
    '      instance: \'shop\', database: \'main\',',
    '      collection: \'products\' });',
    '  return rows.map(p => p.',
];

// The file saved in the editor : its fourth line is written while we watch
const SAVED = [
    'async function main(g: T.IAMGlobal) {',
    '  const { net } = g.req.body;',
    '  const tax = net * 0.12;',
    '  return { net, tax, total: net + tax };',
    '}',
];
const WRITTEN_LINE = 2;

// The folder of the local client
const FILES: [string, number, string][] = [
    ['shop-api', 0, 'folder-open'], ['AGENTS.md', 1, 'file-lines'], ['src', 1, 'folder-open'], ['custom_apis', 2, 'folder-open'],
    ['order-total', 3, 'folder-open'], ['order-total.ts', 4, 'file-code'], ['schemas', 2, 'folder'], ['hooks', 2, 'folder'], ['test_cases', 2, 'folder'],
];

// Three developers of one project, each in an account
const TEAM: { name: string; path: string; branch: string; work: string; tone: Tone }[] = [
    { name: 'Priya', path: '/api/…/priya', branch: 'orders-api', work: 'adds an orders API', tone: 'a' },
    { name: 'Omar', path: '/api/…/omar', branch: 'product-schema', work: 'changes a schema', tone: 'c' },
    { name: 'Lin', path: '/api/…/lin', branch: 'new-migration', work: 'writes a migration', tone: 'd' },
];

// ── The story, as times from the start of each step ──────────
const T0 = { pick: 0.5, body: 1.1, send: 2.4, reply: 3.0, save: 3.8 };
const T1 = { curl: 0.4, js: 2.6 };
const T2 = { iface: 0.3, code: 1.4, pop: 3.0 };
const T3 = { start: 0.3, type: 0.8, send: 2.2, saved: 2.8, receive: 4.0 };
const T4 = { dev: [0.3, 0.9, 1.5], merge: [2.8, 3.3, 3.8] };

export const DEVELOPER_TOOLS: FeatureScene = {
    id: 'developer-tools',
    aria: 'Diagram of the developer tools of API Maker: the API testing page sends a query to the products table and saves the '
        + 'request; the same request is shown as client code in cURL and JavaScript, among 21 languages; the schema of products becomes '
        + 'the TypeScript interface IProducts used with autocompletion; a file saved in an editor on a computer is saved on the server '
        + 'at once, and a change of another developer comes back to the folder; and three developers work in accounts of their own on '
        + 'one server, each on a branch which goes to main by a pull request.',
    wide: [760, 430],
    compact: [380, 752],
    steps: [
        {
            label: 'API testing',
            icon: 'fa-flask',
            title: 'Try any API in the panel.',
            text: 'Pick an API, get a sample payload, set the token of a test user and send it. Save the request as a state, it goes to Git with your code.',
            duration: 5,
            stillAt: 4.5,
        },
        {
            label: 'Client code',
            icon: 'fa-code',
            title: 'The same request as code.',
            text: 'Copy it for cURL, JavaScript, Node.js, Python, Java, Go, C#, PHP, Swift, Dart and more: 21 languages with their variants.',
            duration: 5,
            stillAt: 4.5,
        },
        {
            label: 'Types',
            icon: 'fa-file-code',
            title: 'Your schemas become TypeScript interfaces.',
            text: 'db-interfaces has an interface for every table, grouped by instance and database. Your code imports them and the editor completes the fields.',
            duration: 5,
            stillAt: 4.5,
        },
        {
            label: 'Your editor',
            icon: 'fa-laptop-code',
            title: 'All your code in your own editor.',
            text: 'The local client keeps a folder of your computer in sync, both ways: VS Code, WebStorm, Zed or any other. A file you save is live, and what the others save comes to you within a second.',
            duration: 6,
            stillAt: 5.4,
        },
        {
            label: 'Accounts',
            icon: 'fa-users',
            title: 'A workspace for each developer.',
            text: 'One server, an account each: its own sign-in, API path, secrets and Git branch. Nobody touches the work of the others before the pull request.',
            duration: 5.5,
            stillAt: 5,
        },
    ],
    legend: [['req', 'Request'], ['ok', 'Answer'], ['write', 'Code'], ['info', 'In sync']],
    metrics: [
        { label: 'Snippets', unit: 'languages', initial: '21', value: () => '21' },
        { label: 'Types', unit: 'from schemas', initial: '0', value: f => (f.step > 2 || (f.step === 2 && f.T >= f.s[2] + T2.pop) ? '1' : '0') },
        { label: 'Editors', unit: 'in sync', initial: '0', value: f => (f.step > 3 || (f.step === 3 && f.T >= f.s[3] + T3.start) ? '2' : '0') },
        { label: 'Developers', unit: 'on one server', initial: '0', value: f => (f.step === 4 ? String(T4.dev.filter(t => f.T >= f.s[4] + t).length) : '0') },
    ],
    logs: (s: number[]): FeatureLog[] => [
        { at: s[0] + T0.reply, text: 'POST …/products/query · 200 · 2 rows · 18 ms', tone: 'ok' },
        { at: s[0] + T0.save, text: 'state "cheap products" saved · goes to Git', tone: 'info' },
        { at: s[1] + T1.js, text: 'snippet · JavaScript · fetch', tone: 'write' },
        { at: s[2] + T2.pop, text: 'autocomplete · IProducts · name, price, stock', tone: 'write' },
        { at: s[3] + T3.saved, text: '✓ Saved on server : src/custom_apis/order-total', tone: 'ok' },
        { at: s[3] + T3.receive, text: '✓ Receive : src/schemas/products ← the local client of Bob', tone: 'info' },
        { at: s[4] + T4.dev[2], text: '3 accounts · 3 branches · one server', tone: 'info' },
        { at: s[4] + T4.merge[2], text: 'main · 3 pull requests merged', tone: 'ok' },
    ],
    draw,
};

function draw(k: Kit, f: Frame): void {
    const L = f.compact ? COMPACT : WIDE;
    drawTool(k, f, L);
    drawSide(k, f, L);
    drawWire(k, f, L);
}

// ── Paths ─────────────────────────────────────────────────────
function toolToSide(L: Layout): Pt[] {
    const t = L.tool;
    const s = L.side;
    if (L.compact) return [pt(t.x + 40, t.y + t.h), pt(t.x + 40, s.y)];
    const y = t.y + 200;
    return [pt(t.x + t.w, y), pt(s.x, y)];
}

function drawWire(k: Kit, f: Frame, L: Layout): void {
    const tone: Tone = f.step === 1 || f.step === 2 ? 'write' : f.step === 3 ? 'info' : 'ok';
    k.wire(toolToSide(L), { flow: tone, active: 0.5, alpha: ramp(f.T, f.s[0] + 0.3, 0.4) });
    k.flight(toolToSide(L), f.T, f.s[f.step] + 1.2, 0.5, tone);
}

// ── The window of the tool of the step, with the tools as tabs ─
function drawTool(k: Kit, f: Frame, L: Layout): void {
    const b = L.tool;
    const c = L.compact;
    k.card(b.x, b.y, b.w, b.h, { r: 12 });
    // Tabs
    let x = b.x + 10;
    const ty = b.y + 16;
    TOOLS.forEach(([name, icon], i) => {
        const on = i === f.step;
        const label = c && !on ? '' : name;
        const w = c && !on ? 24 : k.pillWidth(name, { size: 7.8, icon }) ;
        k.rr(x, ty - 10, w, 20, 10);
        k.ctx.fillStyle = on ? k.tone('info') : k.pal.row;
        k.ctx.fill();
        if (label) k.chip(x, ty, name, { size: 7.8, icon, tone: 'info', solid: on });
        else k.icon(icon, x + 12, ty, 9, k.pal.muted);
        x += w + 5;
    });
    k.ctx.strokeStyle = k.pal.rowEdge;
    k.ctx.lineWidth = 1;
    k.ctx.beginPath();
    k.ctx.moveTo(b.x + 1, b.y + 33);
    k.ctx.lineTo(b.x + b.w - 1, b.y + 33);
    k.ctx.stroke();
    const inner: Box = { x: b.x + 12, y: b.y + 44, w: b.w - 24, h: b.h - 56 };
    const a = ramp(f.T, f.s[f.step] + 0.05, 0.35);
    k.push(a);
    switch (f.step) {
        case 0: drawTesting(k, f, L, inner); break;
        case 1: drawSnippets(k, f, L, inner); break;
        case 2: drawInterface(k, f, L, inner); break;
        case 3: drawEditorSync(k, f, L, inner); break;
        default: drawAccounts(k, f, L, inner); break;
    }
    k.pop();
}

// Step 1 : the API testing page
function drawTesting(k: Kit, f: Frame, L: Layout, b: Box): void {
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    // The list of APIs
    const lw = c ? 0 : 150;
    if (!c) {
        k.rr(b.x, b.y, lw, b.h, 8);
        k.ctx.fillStyle = k.pal.row;
        k.ctx.fill();
        const items: [string, number][] = [['shop', 0], ['main', 1], ['products', 2], ['get all', 3], ['query', 3], ['save-single-or-multiple', 3], ['orders', 2], ['Custom APIs', 0], ['order-total', 1], ['System APIs', 0]];
        items.forEach(([name, depth], i) => {
            const y = b.y + 16 + i * 22;
            const on = name === 'query' && T >= s[0] + T0.pick;
            if (on) {
                k.rr(b.x + 4, y - 9, lw - 8, 18, 5);
                k.ctx.fillStyle = k.tint('info');
                k.ctx.fill();
            }
            k.icon(depth < 3 ? (depth === 0 ? 'database' : depth === 1 ? 'layer-group' : 'table') : 'bolt', b.x + 14 + depth * 10, y, 8, on ? k.tone('info') : k.pal.muted);
            k.text(name, b.x + 24 + depth * 10, y, { size: 7.8, weight: on ? 700 : 500, color: on ? k.tone('info') : k.pal.text, max: lw - 30 - depth * 10 });
        });
    }
    const x = b.x + lw + (c ? 0 : 12);
    const w = b.w - lw - (c ? 0 : 12);
    let y = b.y + 10;
    k.request(x, y, 'POST', '…/products/query', { size: 7.8, max: w - 60 });
    // Send button
    const sent = T >= s[0] + T0.send;
    k.chip(x + w - 50, y, sent ? 'Sent' : 'Send', { size: 8, tone: 'ok', icon: 'paper-plane', solid: !sent || T < s[0] + T0.reply });
    y += 26;
    k.header(x, y, 'x-am-authorization', 'test user · priya', { size: 7.4, tone: 'info' });
    y += 24;
    const body = ['{', '  "find": { "price": { "$lt": 100 } },', '  "limit": 2', '}'];
    k.text('Body · sample payload', x, y, { size: 7.6, weight: 700, color: k.pal.muted });
    k.rr(x, y + 8, w, 70, 6);
    k.ctx.fillStyle = k.pal.code.bg;
    k.ctx.fill();
    k.code(x + 8, y + 14, body, { size: 7.4, lh: 14, lang: 'json', reveal: typed(T, s[0] + T0.body, 90, Kit.chars(body)), max: w - 16 });
    y += 92;
    const ra = ramp(T, s[0] + T0.reply, 0.3);
    if (ra > 0) {
        k.push(ra);
        const sw = k.status(x, y, 200, { size: 7.8 });
        k.text('18 ms · 2 rows', x + sw + 8, y, { size: 7.8, weight: 700, color: k.tone('ok') });
        k.code(x, y + 12, ['[{ "name": "Mouse", "price": 25 },', ' { "name": "Keyboard", "price": 49 }]'], { size: 7.2, lh: 14, onCard: true, lang: 'json', max: w });
        k.pop();
    }
    const sa = ramp(T, s[0] + T0.save, 0.3);
    if (sa > 0) {
        k.push(sa);
        k.chip(x, b.y + b.h - 12, 'state saved · cheap products · in Git', { size: 7.4, tone: 'info', icon: 'floppy-disk' });
        k.pop();
    }
}

// Step 2 : client code
function drawSnippets(k: Kit, f: Frame, L: Layout, b: Box): void {
    const s = f.s;
    const T = f.T;
    const js = T >= s[1] + T1.js;
    let x = b.x;
    let y = b.y + 8;
    LANGS.forEach(lang => {
        const w = k.pillWidth(lang, { size: 7.4 });
        if (x + w > b.x + b.w) {
            x = b.x;
            y += 20;
        }
        const on = (lang === 'cURL' && !js) || (lang === 'JavaScript' && js);
        k.chip(x, y, lang, { size: 7.4, tone: on ? 'write' : 'info', solid: on, plain: !on && lang === '+ 9 more' });
        x += w + 4;
    });
    y += 22;
    const lines = js ? JS : CURL;
    const t0 = js ? s[1] + T1.js : s[1] + T1.curl;
    k.editor(b.x, y, b.w, b.y + b.h - y, lines, {
        title: js ? 'products-query.js' : 'products-query.sh', lang: js ? 'ts' : 'sh', size: L.compact ? 6.4 : 7, lh: 16, padY: 10,
        reveal: typed(T, t0, 160, Kit.chars(lines)), cursor: typed(T, t0, 160, Kit.chars(lines)) < Kit.chars(lines), tag: 'Copy', tagTone: 'write',
    });
}

// Step 3 : the interface of a table
function drawInterface(k: Kit, f: Frame, L: Layout, b: Box): void {
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    const h = c ? 172 : b.h;
    const w = c ? b.w : 190;
    k.editor(b.x, b.y, w, h, INTERFACE, {
        title: 'db-interfaces.d.ts', size: c ? 6.8 : 6.6, lh: c ? 14 : 16, padY: 10, reveal: typed(T, s[2] + T2.iface, 160, Kit.chars(INTERFACE)),
        hl: T >= s[2] + T2.pop ? 5 : undefined, hlTone: 'write',
    });
    const x = c ? b.x : b.x + w + 10;
    const y = c ? b.y + h + 10 : b.y;
    const ew = c ? b.w : b.w - w - 10;
    const eh = c ? b.h - h - 10 : b.h;
    k.editor(x, y, ew, eh, TYPED, {
        title: 'custom API · product-names', size: c ? 6.6 : 6.6, lh: c ? 14 : 16, padY: 10, reveal: typed(T, s[2] + T2.code, 140, Kit.chars(TYPED)),
        cursor: true, hl: T >= s[2] + T2.pop ? 5 : undefined, hlTone: 'write',
    });
    // Autocompletion under the last line
    const pa = ramp(T, s[2] + T2.pop, 0.25);
    if (pa > 0) {
        const px = x + 12 + k.measure('  return rows.map(p => p.', c ? 6.6 : 6.6, 500, true);
        const py = y + 21 + 10 + (c ? 14 : 16) * 9 + 2;
        k.push(pa);
        k.rr(px, py, 118, 64, 6);
        k.ctx.fillStyle = k.pal.node;
        k.ctx.fill();
        k.ctx.strokeStyle = k.tone('write');
        k.ctx.lineWidth = 1;
        k.ctx.stroke();
        const items: [string, string][] = [['name', 'string'], ['price', 'number'], ['stock', 'number']];
        items.forEach(([n, t], i) => {
            const iy = py + 11 + i * 20;
            if (i === 0) {
                k.rr(px + 3, iy - 8, 112, 16, 4);
                k.ctx.fillStyle = k.tint('write');
                k.ctx.fill();
            }
            k.icon('tag', px + 12, iy, 7, k.tone('write'));
            k.text(n, px + 22, iy, { size: 7.6, weight: 700, mono: true, color: k.pal.text });
            k.text(t, px + 112, iy, { size: 7, weight: 500, mono: true, color: k.pal.muted, align: 'right' });
        });
        k.pop();
    }
}

// Step 4 : the folder on a computer, its editor and the terminal of the local client
function drawEditorSync(k: Kit, f: Frame, L: Layout, b: Box): void {
    const { s, T } = f;
    const c = L.compact;
    const t = s[3];
    // The folder
    const fw = c ? 116 : 146;
    const fh = c ? 208 : 236;
    k.rr(b.x, b.y, fw, fh, 8);
    k.ctx.fillStyle = k.pal.row;
    k.ctx.fill();
    FILES.forEach(([name, depth, icon], i) => {
        const y = b.y + 16 + i * (c ? 21.5 : 24);
        const open = name === 'order-total.ts';
        const comes = name === 'schemas' ? pulse(T, t + T3.receive, 1.6) : 0;
        if (open || comes > 0) {
            k.push(open ? 1 : comes);
            k.rr(b.x + 4, y - 9, fw - 8, 18, 5);
            k.ctx.fillStyle = k.tint(open ? 'write' : 'info');
            k.ctx.fill();
            k.pop();
        }
        const x = b.x + 12 + depth * (c ? 6 : 8);
        k.icon(icon, x, y, 8, open ? k.tone('write') : comes > 0 ? k.tone('info') : k.pal.muted);
        k.text(name, x + 10, y, { size: c ? 7 : 7.8, weight: open ? 700 : 500, color: open ? k.tone('write') : k.pal.text, max: fw - 24 - depth * (c ? 6 : 8) });
    });
    // The file, one of its lines written now
    const ex = b.x + fw + 10;
    const typing = typed(T, t + T3.type, 22, SAVED[WRITTEN_LINE].length);
    const lines = SAVED.map((line, i) => (i === WRITTEN_LINE ? line.slice(0, typing) : line));
    k.editor(ex, b.y, b.w - fw - 10, fh, lines, {
        title: 'order-total.ts', size: c ? 6.6 : 7.6, lh: c ? 17 : 20, padY: 12, gutter: !c, hl: typing < SAVED[WRITTEN_LINE].length || T < t + T3.saved ? WRITTEN_LINE : undefined,
        hlTone: 'write', tag: T >= t + T3.send ? 'saved' : undefined, tagTone: 'ok',
    });
    // Its terminal
    const ty = b.y + fh + 10;
    const said: [number, string, Tone][] = [
        [t + T3.start, '$ npm run start', 'info'],
        [t + T3.send, '✓ Send : src/custom_apis/order-total/order-total.ts', 'write'],
        [t + T3.saved, '✓ Saved on server : src/custom_apis/order-total', 'ok'],
        [t + T3.receive, '✓ Receive : src/schemas/products ← the local client of Bob', 'info'],
    ];
    const o = k.editorFrame(b.x, ty, b.w, b.y + b.h - ty, { title: 'terminal · local client', padY: 10 });
    said.forEach(([at, text, tone], i) => {
        const a = ramp(T, at, 0.2);
        if (a <= 0) return;
        k.push(a);
        k.text(text, o.x, o.y + 4 + i * (c ? 16 : 16), { size: c ? 6.8 : 7.4, weight: 600, mono: true, color: tone === 'info' && i === 0 ? k.pal.code.muted : k.tone(tone), max: b.w - 24 });
        k.pop();
    });
    k.pop();
}

// Step 5 : three developers, an account each
function drawAccounts(k: Kit, f: Frame, L: Layout, b: Box): void {
    const { s, T } = f;
    const c = L.compact;
    const gap = c ? 8 : 10;
    const h = (b.h - gap * (TEAM.length - 1)) / TEAM.length;
    TEAM.forEach((dev, i) => {
        const a = ramp(T, s[4] + T4.dev[i], 0.35);
        const y = b.y + i * (h + gap);
        k.push(0.25 + 0.75 * a);
        k.rr(b.x, y, b.w, h, 10);
        k.ctx.fillStyle = k.pal.row;
        k.ctx.fill();
        const cy = y + (c ? 22 : 24);
        k.badge(b.x + 24, cy, 26, 'user', dev.tone, true);
        k.text(dev.name, b.x + 44, cy - 6, { size: 9.6, weight: 700, color: k.pal.text });
        k.text(dev.work, b.x + 44, cy + 8, { size: 7.8, weight: 500, color: k.pal.muted });
        const pw = k.pillWidth(dev.path, { size: 7.6, mono: true });
        k.chip(b.x + b.w - 12 - pw, cy, dev.path, { size: 7.6, mono: true, tone: dev.tone });
        // Its branch : a commit after the other
        const by = y + h - (c ? 46 : 44);
        const bx = b.x + 18;
        const bw = b.w - 36;
        const done = ramp(T, s[4] + T4.dev[i] + 0.4, 1.6);
        k.ctx.strokeStyle = k.tone(dev.tone);
        k.ctx.lineWidth = 2;
        k.ctx.beginPath();
        k.ctx.moveTo(bx, by);
        k.ctx.lineTo(bx + bw * done, by);
        k.ctx.stroke();
        for (let n = 0; n < 4; n++) if (done >= (n + 0.5) / 4) k.dot(bx + (bw * (n + 0.5)) / 4, by, 3.6, k.tone(dev.tone));
        let x = b.x + 14;
        const ly = y + h - 18;
        for (const [label, icon] of [[dev.branch, 'code-branch'], ['own secrets', 'key'], ['own sign-in', 'user-lock']]) {
            x += k.chip(x, ly, label, { size: 7.4, icon, plain: true }) + 5;
        }
        k.pop();
    });
}

// ── What the tool gives ───────────────────────────────────────
function drawSide(k: Kit, f: Frame, L: Layout): void {
    const b = L.side;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    const x = b.x + 12;
    const w = b.w - 24;
    const step = f.step;
    const a = ramp(T, s[step] + 0.2, 0.35);
    k.push(a);
    if (step === 0) {
        k.card(b.x, b.y, b.w, b.h, { title: 'Saved states', icon: 'floppy-disk', tone: 'info', tag: 'in Git' });
        const states: [string, string][] = [['cheap products', 'products/query'], ['order of priya', 'custom-api/order-total'], ['bad token', 'products · 401']];
        states.forEach(([n, p], i) => {
            const y = b.y + 48 + i * 34;
            const on = i === 0 && T >= s[0] + T0.save;
            k.rr(x, y - 12, w, 28, 6);
            k.ctx.fillStyle = on ? k.tint('info') : k.pal.row;
            k.ctx.fill();
            k.text(n, x + 10, y - 2, { size: 8, weight: 700, color: k.pal.text, max: w - 20 });
            k.text(p, x + 10, y + 9, { size: 7, weight: 500, mono: true, color: k.pal.muted, max: w - 20 });
        });
        k.text('Run them again after a change.', x, b.y + 170, { size: 7.8, weight: 600, color: k.pal.muted, max: w });
        k.text('Tokens of test users are ready.', x, b.y + 186, { size: 7.8, weight: 600, color: k.pal.muted, max: w });
    } else if (step === 1) {
        k.card(b.x, b.y, b.w, b.h, { title: '21 languages', icon: 'code', tone: 'write' });
        const all = ['C', 'C#', 'cURL', 'Dart', 'Go', 'HTTP', 'Java', 'JavaScript', 'Kotlin', 'Node.js', 'Objective-C', 'OCaml', 'PHP', 'Postman CLI', 'PowerShell', 'Python', 'R', 'Ruby', 'Rust', 'Shell', 'Swift'];
        let cx = x;
        let cy = b.y + 48;
        all.forEach(lang => {
            const pw = k.pillWidth(lang, { size: 7.4 });
            if (cx + pw > b.x + b.w - 10) {
                cx = x;
                cy += 21;
            }
            k.chip(cx, cy, lang, { size: 7.4, tone: 'write' });
            cx += pw + 4;
        });
        k.text('with their variants : fetch, axios,', x, cy + 30, { size: 7.8, weight: 600, color: k.pal.muted, max: w });
        k.text('requests, http.client, OkHttp…', x, cy + 44, { size: 7.8, weight: 600, color: k.pal.muted, max: w });
    } else if (step === 2) {
        k.card(b.x, b.y, b.w, b.h, { title: 'From the schema', icon: 'file-code', tone: 'write' });
        const rows: [string, string][] = [['instance', 'namespace shop'], ['database', 'namespace main'], ['table products', 'interface IProducts'], ['field price : number', 'price?: number']];
        rows.forEach(([from, to], i) => {
            const y = b.y + 48 + i * 34;
            k.text(from, x, y, { size: 7.8, weight: 700, color: k.pal.text, max: w });
            k.text(`→ ${to}`, x + 8, y + 13, { size: 7.4, weight: 600, mono: true, color: k.tone('write'), max: w - 8 });
        });
        k.text('Always from your current schemas.', x, b.y + 196, { size: 7.8, weight: 600, color: k.pal.muted, max: w });
    } else if (step === 3) {
        k.card(b.x, b.y, b.w, b.h, { title: 'Admin panel', icon: 'desktop', tone: 'ok', tag: 'in sync', glow: pulse(T, s[3] + T3.saved, 1.2) });
        const items: [string, string, number][] = [['order-total', 'saved from your editor', T3.saved], ['products', 'saved by Bob', T3.receive]];
        items.forEach(([name, by, at], i) => {
            const y = b.y + 52 + i * 40;
            const on = ramp(T, s[3] + at, 0.3);
            k.rr(x, y - 14, w, 32, 7);
            k.ctx.fillStyle = on > 0.5 ? k.tint('ok') : k.pal.row;
            k.ctx.fill();
            k.text(name, x + 10, y - 3, { size: 8.4, weight: 700, color: k.pal.text });
            k.text(on > 0.5 ? by : 'as it was', x + 10, y + 9, { size: 7.4, weight: 500, color: k.pal.muted });
            if (on > 0) k.tick(x + w - 14, y + 2, 11, on, 'ok');
        });
        const py = b.y + 146;
        k.text('Connected now', x, py, { size: 7.8, weight: 700, color: k.pal.muted });
        const people: [string, string, Tone][] = [['You', 'VS Code', 'info'], ['Bob', 'WebStorm', 'd']];
        people.forEach(([name, editor, tone], i) => {
            const y = py + 22 + i * 26;
            k.badge(x + 10, y, 18, 'user', tone, true);
            k.text(name, x + 26, y, { size: 8.4, weight: 700, color: k.pal.text });
            k.text(editor, x + w, y, { size: 7.8, weight: 600, color: k.pal.muted, align: 'right' });
        });
        k.text('The connection is encrypted, and', x, py + 84, { size: 7.8, weight: 600, color: k.pal.muted, max: w });
        k.text('the sync token never travels.', x, py + 98, { size: 7.8, weight: 600, color: k.pal.muted, max: w });
    } else {
        k.card(b.x, b.y, b.w, b.h, { title: 'main', icon: 'code-branch', tone: 'ok', tag: 'one server', glow: pulse(T, s[4] + T4.merge[2], 1.4) });
        TEAM.forEach((dev, i) => {
            const y = b.y + 56 + i * 44;
            const on = ramp(T, s[4] + T4.merge[i], 0.35);
            k.rr(x, y - 16, w, 36, 7);
            k.ctx.fillStyle = on > 0.5 ? k.tint('ok') : k.pal.row;
            k.ctx.fill();
            k.icon('code-pull-request', x + 14, y + 2, 10, k.tone(dev.tone));
            k.text(dev.branch, x + 28, y - 4, { size: 8.4, weight: 700, color: k.pal.text, max: w - 56 });
            k.text(on > 0.5 ? 'merged' : `pull request of ${dev.name}`, x + 28, y + 10, { size: 7.6, weight: 500, color: k.pal.muted, max: w - 56 });
            if (on > 0) k.tick(x + w - 14, y + 2, 11, on, 'ok');
        });
        k.text('Pull it on PROD, and it is live.', x, b.y + 194, { size: 7.8, weight: 600, color: k.pal.muted, max: w });
    }
    k.pop();
}
