import { Kit, Pt, TableCol, TableRow, pt } from '../feature-kit';
import { FeatureLog, FeatureScene, Frame, Tone, clamp01, pulse, ramp } from '../feature-scene';

/*
 * Import & Export : a database out into one file by its own program, and back into another one, compared and chosen table by table.
 *
 *   shop_pg · shop (PostgreSQL 16.4) ─▶ pg_dump 16 (the most compatible) ─▶ shop_pg-shop-….zip (manifest.json + snapshot, README, dump)
 *                                                                              │ download (a link of 15 minutes) · send to a storage
 *   staging · shop ◀─ compared : new, changed, the same, there now only ◀───┘ ─▶ the tables chosen ─▶ each one counted after
 *
 * From the backend, api_maker_be_rust (am-core/src/import_export) : an export runs the program of the database (mongodump, pg_dump,
 * mysqldump, mariadb-dump, SqlPackage, Data Pump) chosen by tools::resolve : the version an admin chose, else the line of the server of
 * the database (pg_dump of its major version), installed from its publisher when the server lacks it. The .zip holds manifest.json
 * (with a snapshot of each table : rows, bytes, columns, indexes), README.txt and the files of the program. An import reads the file,
 * compares it with the database it goes into (compare.rs : NEW, CHANGED, SAME, ONLY_NOW), and imports what the person chose of each
 * table (options.selection : REPLACE, MERGE, SKIP, DROP), then counts every table (verification). A job may run gently (lowPriority).
 */

interface Box { x: number; y: number; w: number; h: number; }

interface Layout {
    compact: boolean;
    source: Box;
    tool: Box;
    file: Box;
    target: Box;
    check: Box;
    compare: Box;
    jobs: Box;
}

const WIDE: Layout = {
    compact: false,
    source: { x: 16, y: 14, w: 220, h: 118 },
    tool: { x: 16, y: 144, w: 220, h: 128 },
    file: { x: 252, y: 14, w: 240, h: 258 },
    target: { x: 508, y: 14, w: 236, h: 118 },
    check: { x: 508, y: 144, w: 236, h: 128 },
    compare: { x: 252, y: 284, w: 492, h: 132 },
    jobs: { x: 16, y: 284, w: 220, h: 132 },
};

const COMPACT: Layout = {
    compact: true,
    source: { x: 12, y: 10, w: 356, h: 104 },
    tool: { x: 12, y: 126, w: 356, h: 118 },
    file: { x: 12, y: 256, w: 356, h: 220 },
    target: { x: 12, y: 488, w: 356, h: 110 },
    compare: { x: 12, y: 610, w: 356, h: 150 },
    check: { x: 12, y: 772, w: 356, h: 118 },
    jobs: { x: 12, y: 902, w: 356, h: 96 },
};

// The tables : in the file, in the database of now, what the comparison says, what is chosen, the rows after
interface Row { name: string; file: number | null; now: number | null; status: string; tone: Tone; choice: string; after: number | null; }

const ROWS: Row[] = [
    { name: 'orders', file: 1252, now: 1240, status: 'changed', tone: 'warn', choice: 'Merge', after: 1252 },
    { name: 'items', file: 64, now: null, status: 'new', tone: 'ok', choice: 'Replace', after: 64 },
    { name: 'customers', file: 410, now: 410, status: 'the same', tone: 'info', choice: 'Keep', after: 410 },
    { name: 'coupons', file: null, now: 12, status: 'now only', tone: 'event', choice: 'Keep', after: 12 },
];

// ── The story, as times from the start of each step ──────────
const T0 = { menu: 0.3, server: 0.9, line: 1.6, ready: 2.4 };
const T1 = { start: 0.2, end: 2.6, manifest: 2.8, sha: 3.4 };
const T2 = { link: 0.4, send: 1.6 };
const T3 = { read: 0.3, compare: 1.0, rows: 1.4 };
const T4 = { choose: 0.4, run: 1.6, checked: 3.2 };

export const IMPORT_EXPORT: FeatureScene = {
    id: 'import-export',
    aria: 'Diagram of Import & Export in API Maker: the PostgreSQL database shop is exported by pg_dump 16, the version most compatible with '
        + 'its server, into a zip file with a manifest which describes every table, a README and the dump. The file is downloaded through a '
        + 'link of 15 minutes or sent to a storage of S3. Imported into the staging database, it is compared with what is there now: orders '
        + 'changed, items new, customers the same, coupons there only now. The orders are merged, the items made, the rest kept, and every '
        + 'table is counted after the import.',
    wide: [760, 430],
    compact: [380, 1000],
    steps: [
        {
            label: 'The right program',
            icon: 'fa-toolbox',
            title: 'The database\'s own program, in the right version.',
            text: 'Export from the ⋮ menu of a database. The server of shop says PostgreSQL 16.4, so the job runs pg_dump 16: installed from its publisher the first time a server needs it, unless an admin chose a version.',
            duration: 3.8,
            stillAt: 3.5,
        },
        {
            label: 'One file',
            icon: 'fa-file-export',
            title: 'One file which describes itself.',
            text: 'A .zip with the dump, a README which says how to restore it by hand, and manifest.json: the version, the program, and every table with its rows, columns and indexes. Each entry has its SHA-256.',
            duration: 4.4,
            stillAt: 4.1,
        },
        {
            label: 'Anywhere',
            icon: 'fa-cloud',
            title: 'Download it, or send it to S3.',
            text: 'The download is a link of 15 minutes: the browser takes the file itself, gigabytes included. Or send it to a storage of Automatic Backup, beside the backups.',
            duration: 3.4,
            stillAt: 3.1,
        },
        {
            label: 'Compared',
            icon: 'fa-code-compare',
            title: 'Before anything changes, the file beside the database of now.',
            text: 'Imported into staging, each table of the file is set beside the table there: orders changed (12 rows more in the file), items new, customers the same, coupons there only now.',
            duration: 4,
            stillAt: 3.7,
        },
        {
            label: 'You choose',
            icon: 'fa-list-check',
            title: 'Choose each table, then check it.',
            text: 'Merge the orders (the 12 rows the database lacks are added), make the items, keep the rest. After the import, every table is counted: its rows now beside the rows of the file.',
            duration: 4.6,
            stillAt: 4.3,
        },
    ],
    legend: [['write', 'Export'], ['req', 'File'], ['warn', 'Changed'], ['ok', 'New / checked'], ['event', 'There now only']],
    metrics: [
        { label: 'pg_dump', unit: 'for PostgreSQL 16.4', initial: '—', value: f => (f.T >= f.s[0] + T0.line ? '16.6' : '—') },
        { label: 'Tables', unit: 'in the file', initial: '3', value: () => '3' },
        { label: 'Changes', unit: 'chosen', initial: '0', value: f => (f.T >= f.s[4] + T4.choose ? '2' : '0') },
        { label: 'Checked', unit: 'tables after', initial: '0', value: f => String(Math.round(4 * ramp(f.T, f.s[4] + T4.checked, 0.6))) },
    ],
    logs: (s: number[]): FeatureLog[] => [
        { at: s[0] + T0.server, text: 'shop_pg says PostgreSQL 16.4 · the line of pg_dump : 16', tone: 'info' },
        { at: s[0] + T0.ready, text: 'pg_dump 16.6 · from the publisher · checksum checked', tone: 'ok' },
        { at: s[1] + T1.start, text: 'pg_dump --format=custom shop · gently', tone: 'write' },
        { at: s[1] + T1.sha, text: 'shop_pg-shop-20261031-012233.zip · 3 tables · SHA-256 of each entry', tone: 'req' },
        { at: s[2] + T2.link, text: 'a link of 15 minutes · the browser downloads it', tone: 'req' },
        { at: s[2] + T2.send, text: 'sent to the storage Production backups', tone: 'ok' },
        { at: s[3] + T3.compare, text: 'compared with staging · 1 new · 1 changed · 1 the same · 1 there now only', tone: 'warn' },
        { at: s[4] + T4.run, text: 'pg_restore -t items · orders merged : rows of a key not there', tone: 'write' },
        { at: s[4] + T4.checked, text: 'checked : orders 1,252 · items 64 · customers 410 · coupons 12', tone: 'ok' },
    ],
    draw,
};

function draw(k: Kit, f: Frame): void {
    const L = f.compact ? COMPACT : WIDE;
    drawWires(k, f, L);
    drawSource(k, f, L);
    drawTool(k, f, L);
    drawFile(k, f, L);
    drawTarget(k, f, L);
    drawCompare(k, f, L);
    drawCheck(k, f, L);
    drawJobs(k, f, L);
    drawTrips(k, f, L);
}

// ── Paths ─────────────────────────────────────────────────────
function down(a: Box, b: Box, x?: number): Pt[] {
    const cx = x ?? a.x + a.w / 2;
    return [pt(cx, a.y + a.h), pt(cx, b.y)];
}

function toolToFile(L: Layout): Pt[] {
    const a = L.tool;
    const b = L.file;
    if (L.compact) return down(a, b);
    const y = a.y + 64;
    return [pt(a.x + a.w, y), pt(b.x, y)];
}

function fileToTarget(L: Layout): Pt[] {
    const a = L.file;
    const b = L.target;
    if (L.compact) return down(a, b);
    const y = b.y + 60;
    return [pt(a.x + a.w, y), pt(b.x, y)];
}

function targetToCompare(L: Layout): Pt[] {
    const a = L.target;
    const b = L.compare;
    if (L.compact) return down(a, b);
    const x = a.x - 8;
    return [pt(a.x, a.y + a.h - 24), pt(x, a.y + a.h - 24), pt(x, b.y)];
}

function compareToCheck(L: Layout): Pt[] {
    const a = L.compare;
    const b = L.check;
    if (L.compact) return down(a, b);
    const x = b.x + b.w / 2;
    return [pt(x, a.y), pt(x, b.y + b.h)];
}

function drawWires(k: Kit, f: Frame, L: Layout): void {
    const a = ramp(f.T, f.s[0] + 0.3, 0.4);
    k.wire(down(L.source, L.tool), { flow: 'write', active: f.step === 0 ? 0.8 : 0.15, alpha: a });
    k.wire(toolToFile(L), { flow: 'write', active: f.step === 1 ? 0.8 : 0.15, alpha: a });
    k.wire(fileToTarget(L), { flow: 'req', active: f.step === 2 || f.step === 3 ? 0.8 : 0.15, alpha: a });
    k.wire(targetToCompare(L), { flow: 'warn', active: f.step === 3 ? 0.8 : 0.15, alpha: a });
    k.wire(compareToCheck(L), { flow: 'ok', active: f.step === 4 ? 0.8 : 0.15, alpha: a });
}

function drawTrips(k: Kit, f: Frame, L: Layout): void {
    const s = f.s;
    const T = f.T;
    k.flight(down(L.source, L.tool), T, s[0] + T0.server - 0.3, 0.35, 'info');
    k.flight(toolToFile(L), T, s[1] + T1.start, 0.4, 'write');
    k.flight(toolToFile(L), T, s[1] + T1.start + 0.9, 0.4, 'write');
    k.flight(toolToFile(L), T, s[1] + T1.start + 1.8, 0.4, 'write');
    k.flight(fileToTarget(L), T, s[3] + T3.read - 0.2, 0.45, 'req', { r: 3.6 });
    k.flight(targetToCompare(L), T, s[3] + T3.compare - 0.3, 0.35, 'warn');
    k.flight(compareToCheck(L), T, s[4] + T4.run, 0.5, 'ok');
}

// ── The database exported ─────────────────────────────────────
function drawSource(k: Kit, f: Frame, L: Layout): void {
    const b = L.source;
    const s = f.s;
    const T = f.T;
    k.card(b.x, b.y, b.w, b.h, { title: 'Export database', icon: 'file-export', tone: 'write', tag: '⋮ menu', glow: pulse(T, s[0] + T0.menu, 1) });
    k.db(b.x + 10, b.y + 38, b.w - 20, 40, 'postgresql', 'shop_pg · shop', { sub: 'PostgreSQL 16.4', tone: 'write' });
    const a = ramp(T, s[0] + T0.server, 0.3);
    k.push(a);
    k.text('orders · items · customers', b.x + 12, b.y + b.h - 18, { size: 8.2, weight: 600, mono: true, color: k.pal.muted, max: b.w - 24 });
    k.pop();
}

// ── The program, in the version which suits ───────────────────
function drawTool(k: Kit, f: Frame, L: Layout): void {
    const b = L.tool;
    const s = f.s;
    const T = f.T;
    const ready = T >= s[0] + T0.ready;
    k.card(b.x, b.y, b.w, b.h, { title: 'The program', icon: 'toolbox', tone: 'info', tag: 'Automatic', glow: pulse(T, s[0] + T0.ready, 1) });
    const lines: [string, string, Tone, number][] = [
        ['the server', '16.4', 'info', s[0] + T0.server],
        ['its line', 'pg_dump 16', 'warn', s[0] + T0.line],
        ['installed', ready ? '16.6 · checked' : '…', 'ok', s[0] + T0.line + 0.3],
    ];
    lines.forEach(([label, value, tone, at], i) => {
        const a = ramp(T, at, 0.3);
        if (a <= 0) return;
        const y = b.y + 46 + i * 20;
        k.push(a);
        k.text(label, b.x + 12, y, { size: 8.4, weight: 600, color: k.pal.muted });
        k.text(value, b.x + b.w - 12, y, { size: 8.6, weight: 700, mono: true, color: k.tone(tone), align: 'right' });
        k.pop();
    });
    if (!ready && T >= s[0] + T0.line + 0.3) k.spinner(b.x + b.w / 2, b.y + 86, 4, 'ok');
    const g = ramp(T, s[1], 0.3);
    if (g > 0) {
        k.push(g);
        k.chip(b.x + 12, b.y + b.h - 16, 'gently : nice 19, idle I/O', { tone: 'write', size: 7.6, icon: 'gauge-high' });
        k.pop();
    }
}

// ── The file ──────────────────────────────────────────────────
function drawFile(k: Kit, f: Frame, L: Layout): void {
    const b = L.file;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    const p = clamp01((T - (s[1] + T1.start)) / (T1.end - T1.start));
    const made = T >= s[1] + T1.end;
    k.card(b.x, b.y, b.w, b.h, { title: 'shop_pg-shop-20261031-012233.zip', icon: 'box-open', tone: 'req', glow: pulse(T, s[1] + T1.end, 1.2) });
    if (T < s[1]) {
        k.text('the file of the export', b.x + 12, b.y + 46, { size: 8.6, weight: 600, color: k.pal.muted });
        return;
    }
    if (!made) {
        k.text('pg_dump writes shop.dump', b.x + 12, b.y + 46, { size: 8.6, weight: 600, mono: true, color: k.tone('write') });
        k.bar(b.x + 12, b.y + 58, b.w - 24, 6, p, 'write');
        return;
    }
    const entries: [string, string, number][] = [
        ['manifest.json', 'what it holds', s[1] + T1.manifest],
        ['README.txt', 'restore it by hand', s[1] + T1.end + 0.2],
        ['shop.dump', '18.4 MB', s[1] + T1.end],
    ];
    entries.forEach(([name, about, at], i) => {
        const a = ramp(T, at, 0.3);
        if (a <= 0) return;
        const y = b.y + 46 + i * 20;
        k.push(a);
        k.icon(i === 2 ? 'database' : 'file-lines', b.x + 18, y, 10, k.tone(i === 0 ? 'req' : 'info'));
        k.text(name, b.x + 30, y, { size: 8.6, weight: 700, mono: true, color: k.pal.text });
        k.text(about, b.x + b.w - 12, y, { size: 7.8, weight: 600, color: k.pal.muted, align: 'right' });
        k.pop();
    });
    // The snapshot in the manifest : what the import compares
    const ma = ramp(T, s[1] + T1.manifest, 0.4);
    if (ma > 0) {
        const cols: TableCol[] = [{ label: 'table', w: (b.w - 24) * 0.4, mono: true }, { label: 'rows', w: (b.w - 24) * 0.24, align: 'right', mono: true }, { label: 'cols · idx', w: (b.w - 24) * 0.36, align: 'right', mono: true }];
        const rows: TableRow[] = ROWS.filter(row => row.file !== null).map(row => ({ cells: [row.name, (row.file ?? 0).toLocaleString('en-US'), row.name === 'orders' ? '7 · 3' : row.name === 'items' ? '4 · 1' : '6 · 2'], alpha: ma }));
        k.table(b.x + 12, b.y + 110, cols, rows, { rowH: c ? 17 : 18, size: 7.8 });
    }
    const sa = ramp(T, s[1] + T1.sha, 0.3);
    if (sa > 0) {
        k.push(sa);
        k.text('SHA-256 of each entry · checked on import', b.x + 12, b.y + (c ? 186 : 196), { size: 7.8, weight: 600, color: k.pal.muted, max: b.w - 24 });
        k.pop();
    }
    // Where it goes : a link, or a storage of S3
    const la = ramp(T, s[2] + T2.link, 0.3);
    const ta = ramp(T, s[2] + T2.send, 0.3);
    if (la > 0) {
        k.push(la);
        const w = k.chip(b.x + 12, b.y + b.h - 18, 'Download · 15 min', { tone: 'req', icon: 'download', size: 7.8, solid: f.step === 2 && T < s[2] + T2.send });
        k.pop();
        if (ta > 0) {
            k.push(ta);
            k.chip(b.x + 18 + w, b.y + b.h - 18, 'Sent to S3', { tone: 'ok', icon: 'cloud', size: 7.8, solid: f.step === 2 && T >= s[2] + T2.send });
            k.pop();
        }
    }
}

// ── The database it goes into ─────────────────────────────────
function drawTarget(k: Kit, f: Frame, L: Layout): void {
    const b = L.target;
    const s = f.s;
    const T = f.T;
    k.card(b.x, b.y, b.w, b.h, { title: 'Import into database', icon: 'file-import', tone: 'req', tag: 'staging', glow: pulse(T, s[3] + T3.read, 1) });
    k.db(b.x + 10, b.y + 38, b.w - 20, 40, 'postgresql', 'staging · shop', { sub: 'PostgreSQL 16.2 · now', tone: 'req' });
    const a = ramp(T, s[3] + T3.read, 0.3);
    if (a > 0) {
        k.push(a);
        k.text('the file read · its 3 tables', b.x + 12, b.y + b.h - 18, { size: 8.2, weight: 600, color: k.pal.muted, max: b.w - 24 });
        k.pop();
    }
}

// ── The comparison, and the choices ───────────────────────────
function drawCompare(k: Kit, f: Frame, L: Layout): void {
    const b = L.compare;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    k.card(b.x, b.y, b.w, b.h, { title: 'Compared with the database of now', icon: 'code-compare', tone: 'warn', tag: 'table by table' });
    const a = ramp(T, s[3] + T3.compare, 0.4);
    if (a <= 0) {
        k.text('each table of the file beside the table there', b.x + 12, b.y + 46, { size: 8.4, weight: 600, color: k.pal.muted, max: b.w - 24 });
        return;
    }
    const chosen = T >= s[4] + T4.choose;
    const w = b.w - 24;
    const cols: TableCol[] = c
        ? [{ label: 'Table', w: w * 0.3, mono: true }, { label: 'File · now', w: w * 0.28, align: 'right', mono: true }, { label: 'Is', w: w * 0.2 }, { label: 'Choice', w: w * 0.22 }]
        : [{ label: 'Table', w: w * 0.22, mono: true }, { label: 'In the file', w: w * 0.16, align: 'right', mono: true }, { label: 'Now', w: w * 0.14, align: 'right', mono: true }, { label: 'Is', w: w * 0.2 }, { label: 'Choice', w: w * 0.28 }];
    const n = (v: number | null) => (v === null ? '—' : v.toLocaleString('en-US'));
    const rows: TableRow[] = ROWS.map((row, i) => {
        const ra = ramp(T, s[3] + T3.rows + i * 0.2, 0.3);
        const choice = chosen ? row.choice : row.status === 'changed' ? 'Replace' : row.status === 'new' ? 'Replace' : 'Keep';
        const changes = chosen && (row.choice === 'Merge' || row.choice === 'Replace');
        const cells = c ? [row.name, `${n(row.file)} · ${n(row.now)}`, row.status, choice] : [row.name, n(row.file), n(row.now), row.status, choice];
        const statusAt = c ? 2 : 3;
        const cellTone: (Tone | null)[] = cells.map((_, at) => (at === statusAt ? row.tone : at === cells.length - 1 && changes ? 'write' : null));
        return { cells, alpha: a * ra, tone: changes ? row.tone : undefined, glow: changes ? 0.8 : 0, cellTone };
    });
    k.table(b.x + 12, b.y + 38, cols, rows, { rowH: c ? 20 : 19, size: 8.2 });
}

// ── Each table counted after ──────────────────────────────────
function drawCheck(k: Kit, f: Frame, L: Layout): void {
    const b = L.check;
    const s = f.s;
    const T = f.T;
    const running = T >= s[4] + T4.run && T < s[4] + T4.checked;
    const checked = ramp(T, s[4] + T4.checked, 0.3);
    k.card(b.x, b.y, b.w, b.h, { title: 'Checked after', icon: 'list-check', tone: 'ok', tag: running ? 'importing' : undefined, glow: pulse(T, s[4] + T4.checked, 1.2) });
    if (T < s[4] + T4.run) {
        k.text('every table counted, beside the file', b.x + 12, b.y + 46, { size: 8.4, weight: 600, color: k.pal.muted, max: b.w - 24 });
        return;
    }
    if (running) {
        k.spinner(b.x + 20, b.y + 46, 4.4, 'write');
        k.text('pg_restore -t items · orders merged', b.x + 32, b.y + 46, { size: 8.2, weight: 600, mono: true, color: k.tone('write'), max: b.w - 44 });
        return;
    }
    ROWS.forEach((row, i) => {
        const a = ramp(T, s[4] + T4.checked + i * 0.15, 0.3);
        if (a <= 0) return;
        const y = b.y + 44 + i * 19;
        k.push(a * checked);
        k.tick(b.x + 18, y, 11, a, 'ok');
        k.text(row.name, b.x + 30, y, { size: 8.4, weight: 600, mono: true, color: k.pal.text });
        const said = row.choice === 'Keep' ? 'kept' : `${(row.after ?? 0).toLocaleString('en-US')} = ${(row.file ?? 0).toLocaleString('en-US')}`;
        k.text(said, b.x + b.w - 12, y, { size: 8.2, weight: 700, mono: true, color: k.tone('ok'), align: 'right' });
        k.pop();
    });
}

// ── The jobs of the account ───────────────────────────────────
function drawJobs(k: Kit, f: Frame, L: Layout): void {
    const b = L.jobs;
    const s = f.s;
    const T = f.T;
    k.card(b.x, b.y, b.w, b.h, { title: 'Jobs', icon: 'list', tone: 'info', tag: 'two at a time' });
    const exportState = T < s[1] ? 'waits' : T < s[1] + T1.end ? 'RUNNING' : 'DONE';
    const importState = T < s[3] ? '' : T < s[4] + T4.run ? 'READY' : T < s[4] + T4.checked ? 'RUNNING' : 'DONE';
    const tone = (state: string): Tone => (state === 'DONE' ? 'ok' : state === 'RUNNING' ? 'write' : 'info');
    const cols: TableCol[] = [{ label: 'Job', w: (b.w - 24) * 0.62 }, { label: 'State', w: (b.w - 24) * 0.38, align: 'right' }];
    const rows: TableRow[] = [];
    if (importState) rows.push({ cells: ['import · staging', importState], cellTone: [null, tone(importState)], alpha: ramp(T, s[3], 0.3) });
    rows.push({ cells: ['export · shop', exportState], cellTone: [null, tone(exportState)] });
    k.table(b.x + 12, b.y + 38, cols, rows, { rowH: 20, size: 8.2 });
}
