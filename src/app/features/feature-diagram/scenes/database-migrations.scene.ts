import { Kit, Pt, pt } from '../feature-kit';
import { FeatureLog, FeatureScene, Frame, Tone, pulse, ramp, typed } from '../feature-scene';

/*
 * Database migrations : scripts that check the database first and change it only when needed, run in order on deploy.
 *
 *   scripts (order) ─▶ add-description.ts : getTableMeta ─▶ no 'description' ─▶ ALTER TABLE ... ADD COLUMN ─▶ order_transactions
 *   Git pull : ... COMMITTING ─▶ MIGRATION_SCRIPTS (not yet executed, by order) ─▶ CACHE_RESET ─▶ COMPLETED
 *   executedMigrationScripts : { create-tables: true, seed-countries: true, add-description: true }
 *
 * From the backend (models/model-utils/InstancesMUtils.executeDataMigrationScriptInternal, utils/GitUtils, schema types EGitPullStage)
 * and the page / docs example : a script is TypeScript run in the sandbox (MIGRATION_SCRIPT) ; after the pull transaction commits, the
 * active scripts of the account, in ascending order, whose name is not in executedMigrationScripts run one by one and are then marked ;
 * a script that throws is reported and not marked. Scripts can also be run on demand.
 */

interface Box { x: number; y: number; w: number; h: number; }

interface Layout {
    compact: boolean;
    scripts: Box;
    editor: Box;
    output: Box;
    table: Box;
    deploy: Box;
    executed: Box;
}

const WIDE: Layout = {
    compact: false,
    scripts: { x: 16, y: 14, w: 230, h: 136 },
    editor: { x: 262, y: 14, w: 300, h: 256 },
    output: { x: 262, y: 282, w: 300, h: 134 },
    table: { x: 578, y: 14, w: 166, h: 186 },
    deploy: { x: 16, y: 162, w: 230, h: 254 },
    executed: { x: 578, y: 212, w: 166, h: 204 },
};

const COMPACT: Layout = {
    compact: true,
    scripts: { x: 12, y: 10, w: 356, h: 124 },
    editor: { x: 12, y: 146, w: 356, h: 250 },
    output: { x: 12, y: 408, w: 356, h: 112 },
    table: { x: 12, y: 532, w: 172, h: 170 },
    deploy: { x: 12, y: 714, w: 356, h: 178 },
    executed: { x: 196, y: 532, w: 172, h: 170 },
};

const CODE = [
    'import * as T from \'types\';',
    '',
    '// Number 3 in order: runs once per environment',
    'async function main(g: T.IAMGlobal) {',
    '    const meta = await g.sys.system.getTableMeta({',
    '        instance: \'mysql8\', database: \'inventory\',',
    '        table: \'order_transactions\' });',
    '    if (meta.find(c => c.name === \'description\')) return;',
    '    await g.sys.system.executeQuery({',
    '        instance: \'mysql8\',',
    '        query: \'ALTER TABLE `inventory`.`order_transactions`\'',
    '            + \' ADD COLUMN `description` varchar(255)\'',
    '            + \' NULL AFTER `qty`\',',
    '    });',
    '}',
    'module.exports = main;',
];

const SCRIPTS: [number, string][] = [[1, 'create-tables'], [2, 'seed-countries'], [3, 'add-description']];
const STAGES = ['COMMITTING', 'MIGRATION_SCRIPTS', 'CACHE_RESET', 'COMPLETED'];

// ── The story, as times from the start of each step ──────────
const T1 = { pull: 0.3, commit: 0.8, stage: 1.4, pick: 1.9 };
const T2 = { meta: 0.4, cols: 0.9, check: 1.6, alter: 2.2, added: 2.9, mark: 3.4, reset: 3.9, done: 4.4 };
const T3 = { pull: 0.3, stage: 0.9, none: 1.4, manual: 2.4, meta: 2.8, skip: 3.4 };

export const DATABASE_MIGRATIONS: FeatureScene = {
    id: 'database-migrations',
    aria: 'Diagram of database migrations in API Maker: the script add-description, number 3 in order, reads the metadata of the MySQL '
        + 'table order_transactions and, when the column description is missing, runs ALTER TABLE to add it after qty. On a Git pull to '
        + 'production, after the pull is committed, the migration stage runs the active scripts in order that were not executed yet on that '
        + 'account and marks them in executedMigrationScripts. On the next pull nothing runs again, and running the script by hand again '
        + 'changes nothing because the column is already there.',
    wide: [760, 430],
    compact: [380, 904],
    steps: [
        {
            label: 'A script',
            icon: 'fa-file-code',
            title: 'A migration is a script in order.',
            text: 'Code in your language, run in the sandbox with g: read metadata, run SQL on any of your databases, import data. Each script has a number that sets its turn.',
            duration: 5,
            stillAt: 4.5,
        },
        {
            label: 'On deploy',
            icon: 'fa-code-pull-request',
            title: 'A deploy runs what is pending.',
            text: 'After a Git pull is committed, the scripts not executed yet on this account run one by one, in order. create-tables and seed-countries ran before, add-description is pending.',
            duration: 4.5,
            stillAt: 4,
        },
        {
            label: 'Checks first',
            icon: 'fa-magnifying-glass',
            title: 'It checks, then changes only what is missing.',
            text: 'It reads the columns of order_transactions: description is missing, so it runs ALTER TABLE and adds it after qty, then the script is marked done. A script that fails is reported and runs again next time.',
            duration: 5.5,
            stillAt: 5,
        },
        {
            label: 'Once only',
            icon: 'fa-repeat',
            title: 'Run it again: nothing breaks.',
            text: 'The next pull finds nothing pending. Even run by hand, the script sees the column already there and changes nothing.',
            duration: 5,
            stillAt: 4.5,
        },
    ],
    legend: [['req', 'Check'], ['write', 'Change'], ['ok', 'Done'], ['info', 'Skipped']],
    metrics: [
        { label: 'Scripts', unit: 'in order', initial: '3', value: () => '3' },
        { label: 'Executed', unit: 'on PROD', initial: '2', value: f => (f.T >= f.s[2] + T2.mark ? '3' : '2') },
        { label: 'Columns', unit: 'order_transactions', initial: '4', value: f => (columnAdded(f) ? '5' : '4') },
        { label: 'ALTER TABLE', unit: 'runs', initial: '0', value: f => String(Number(f.T >= f.s[2] + T2.alter)) },
    ],
    logs: (s: number[]): FeatureLog[] => [
        { at: s[0] + 2.4, text: 'add-description.ts · order 3 · TypeScript', tone: 'info' },
        { at: s[1] + T1.stage, text: 'git pull PROD · MIGRATION_SCRIPTS · 1 pending', tone: 'req' },
        { at: s[2] + T2.cols, text: 'getTableMeta · order_transactions · 4 columns', tone: 'req' },
        { at: s[2] + T2.alter, text: 'ALTER TABLE `inventory`.`order_transactions` ADD COLUMN `description` …', tone: 'write' },
        { at: s[2] + T2.mark, text: 'executedMigrationScripts · add-description: true', tone: 'ok' },
        { at: s[3] + T3.none, text: 'next pull · MIGRATION_SCRIPTS · nothing pending', tone: 'info' },
        { at: s[3] + T3.skip, text: 'run by hand · description exists · no change', tone: 'info' },
    ],
    draw,
};

// The column is there from the first run on
function columnAdded(f: Frame): boolean {
    return f.T >= f.s[2] + T2.added;
}

function draw(k: Kit, f: Frame): void {
    const L = f.compact ? COMPACT : WIDE;
    drawWires(k, f, L);
    drawScripts(k, f, L);
    drawEditor(k, f, L);
    drawOutput(k, f, L);
    drawTable(k, f, L);
    drawDeploy(k, f, L);
    drawExecuted(k, f, L);
    drawTrips(k, f, L);
}

// ── Paths ─────────────────────────────────────────────────────
function editorToTable(L: Layout): Pt[] {
    const e = L.editor;
    const t = L.table;
    if (L.compact) {
        const x = t.x + t.w / 2;
        return [pt(e.x + 40, e.y + e.h), pt(e.x + 40, L.output.y + L.output.h + 6), pt(x, L.output.y + L.output.h + 6), pt(x, t.y)];
    }
    const y = t.y + 60;
    return [pt(e.x + e.w, y), pt(t.x, y)];
}

function deployToExecuted(L: Layout): Pt[] {
    const d = L.deploy;
    const x = L.executed;
    if (L.compact) {
        const cx = x.x + x.w / 2;
        return [pt(d.x + d.w - 40, d.y), pt(d.x + d.w - 40, d.y - 6), pt(cx, d.y - 6), pt(cx, x.y + x.h)];
    }
    const y = x.y + x.h - 30;
    return [pt(d.x + d.w, y), pt(x.x, y)];
}

const back = (pts: Pt[]) => pts.slice().reverse();

function drawWires(k: Kit, f: Frame, L: Layout): void {
    const a = ramp(f.T, f.s[0] + 0.4, 0.4);
    k.wire(editorToTable(L), { flow: 'write', active: f.step === 1 ? 0.7 : 0.15, alpha: a });
    k.wire(deployToExecuted(L), { flow: 'ok', active: f.step === 2 ? 0.7 : 0.15, alpha: a });
}

function drawTrips(k: Kit, f: Frame, L: Layout): void {
    const s = f.s;
    const T = f.T;
    k.flight(editorToTable(L), T, s[2] + T2.meta, 0.4, 'req');
    k.flight(back(editorToTable(L)), T, s[2] + T2.cols - 0.3, 0.35, 'req');
    k.flight(editorToTable(L), T, s[2] + T2.alter, 0.45, 'write', { r: 3.6 });
    k.flight(deployToExecuted(L), T, s[2] + T2.mark - 0.4, 0.4, 'ok');
    k.flight(editorToTable(L), T, s[3] + T3.meta, 0.4, 'req');
    k.flight(back(editorToTable(L)), T, s[3] + T3.meta + 0.4, 0.35, 'info');
}

// ── The scripts, in order ─────────────────────────────────────
function drawScripts(k: Kit, f: Frame, L: Layout): void {
    const b = L.scripts;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    k.card(b.x, b.y, b.w, b.h, { title: 'Migration scripts', icon: 'list', tone: 'info', tag: 'order' });
    SCRIPTS.forEach(([n, name], i) => {
        const y = b.y + (c ? 44 : 48) + i * (c ? 24 : 28);
        const a = ramp(T, s[0] + 0.3 + i * 0.25, 0.3);
        k.push(a);
        const current = i === 2;
        if (current) {
            k.rr(b.x + 6, y - 11, b.w - 12, 22, 6);
            k.ctx.fillStyle = k.tint('info');
            k.ctx.fill();
        }
        k.dot(b.x + 18, y, 8, k.tone(current ? 'info' : 'ok'));
        k.text(String(n), b.x + 18, y, { size: 8.4, weight: 700, color: '#ffffff', align: 'center' });
        k.text(`${name}.ts`, b.x + 32, y, { size: 8.6, weight: current ? 700 : 500, mono: true, color: current ? k.tone('info') : k.pal.text, max: b.w - 80 });
        k.text('active', b.x + b.w - 12, y, { size: 7.6, weight: 700, color: k.tone('ok'), align: 'right' });
        k.pop();
    });
}

function drawEditor(k: Kit, f: Frame, L: Layout): void {
    const b = L.editor;
    const s = f.s;
    const T = f.T;
    const total = Kit.chars(CODE);
    const reveal = typed(T, s[0] + 0.3, 210, total);
    let hl: number | undefined;
    let tone: Tone = 'req';
    const inRun = (t0: number, t1: number) => T >= t0 && T < t1;
    if (inRun(s[2] + T2.meta, s[2] + T2.check)) hl = 4;
    else if (inRun(s[2] + T2.check, s[2] + T2.alter)) hl = 7;
    else if (inRun(s[2] + T2.alter, s[3])) {
        hl = 8;
        tone = 'write';
    } else if (inRun(s[3] + T3.meta, s[3] + T3.skip)) hl = 4;
    else if (T >= s[3] + T3.skip) {
        hl = 7;
        tone = 'ok';
    }
    k.editor(b.x, b.y, b.w, b.h, CODE, {
        title: 'add-description.ts', size: L.compact ? 7.2 : 7, lh: L.compact ? 13.6 : 13.8, padY: 8, reveal, cursor: reveal < total, hl, hlTone: tone,
        tag: 'order 3', tagTone: 'info',
    });
}

// ── What the run says ─────────────────────────────────────────
function drawOutput(k: Kit, f: Frame, L: Layout): void {
    const b = L.output;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    k.card(b.x, b.y, b.w, b.h, { title: 'Run', icon: 'terminal', tone: 'info', tag: 'sandbox' });
    let lines: [string, Tone, number][] = [];
    if (f.step === 0) {
        lines = [['not run yet', 'info', s[0] + 0.3]];
    } else if (f.step === 1) {
        lines = [
            ['pull PROD · committed', 'ok', s[1] + T1.commit],
            ['create-tables · already executed', 'info', s[1] + T1.stage + 0.2],
            ['seed-countries · already executed', 'info', s[1] + T1.stage + 0.4],
            ['pending : add-description (order 3)', 'req', s[1] + T1.pick],
        ];
    } else if (f.step === 2) {
        lines = [
            ['getTableMeta → id, product_id, qty, created_at', 'req', s[2] + T2.cols],
            ['description : missing', 'warn', s[2] + T2.check],
            ['ALTER TABLE … ADD COLUMN description', 'write', s[2] + T2.alter],
            ['marked in executedMigrationScripts', 'ok', s[2] + T2.mark],
        ];
    } else {
        lines = [
            ['next pull · nothing pending', 'info', s[3] + T3.none],
            ['run by hand · add-description', 'req', s[3] + T3.manual],
            ['getTableMeta → description found', 'req', s[3] + T3.meta + 0.4],
            ['return · no change', 'ok', s[3] + T3.skip],
        ];
    }
    lines.forEach(([text, tone, t], i) => {
        const a = ramp(T, t, 0.3);
        if (a <= 0) return;
        const y = b.y + (c ? 42 : 46) + i * (c ? 17 : 21);
        k.push(a);
        k.dot(b.x + 16, y, 3, k.tone(tone));
        k.text(text, b.x + 26, y, { size: c ? 8 : 8.2, weight: 600, mono: true, color: k.pal.text, max: b.w - 36 });
        k.pop();
    });
}

// ── The table in MySQL ────────────────────────────────────────
function drawTable(k: Kit, f: Frame, L: Layout): void {
    const b = L.table;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    const added = columnAdded(f);
    k.card(b.x, b.y, b.w, b.h, { title: 'order_transactions', logo: 'mysql', tone: 'res', glow: pulse(T, s[2] + T2.added, 1.2) });
    const cols: [string, string][] = [['id', 'int'], ['product_id', 'int'], ['qty', 'int'], ['description', 'varchar(255)'], ['created_at', 'datetime']];
    const addA = ramp(T, s[2] + T2.added - 0.2, 0.4);
    let y = b.y + (c ? 44 : 46);
    cols.forEach(([name, type], i) => {
        const isNew = i === 3;
        if (isNew && !added && addA <= 0) return;
        const a = isNew ? addA : 1;
        k.push(a);
        if (isNew) {
            k.rr(b.x + 6, y - 9, b.w - 12, 18, 5);
            k.ctx.fillStyle = k.tint('write');
            k.ctx.fill();
        }
        k.text(name, b.x + 12, y, { size: 8.2, weight: isNew ? 700 : 500, mono: true, color: isNew ? k.tone('write') : k.pal.text });
        k.text(type, b.x + b.w - 10, y, { size: 7.4, weight: 500, mono: true, color: k.pal.muted, align: 'right' });
        k.pop();
        y += (c ? 20 : 22) * (isNew ? a : 1);
    });
    k.text('mysql8 · inventory', b.x + 12, b.y + b.h - 14, { size: 7.8, weight: 600, color: k.pal.muted });
}

// ── The deploy : a Git pull and its stages ────────────────────
function drawDeploy(k: Kit, f: Frame, L: Layout): void {
    const b = L.deploy;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    k.card(b.x, b.y, b.w, b.h, { title: 'Git pull · PROD', icon: 'code-pull-request', tone: 'req', tag: f.step === 3 ? 'next pull' : undefined });
    const inPull = f.step >= 1;
    const times = f.step === 3
        ? [s[3] + T3.pull + 0.2, s[3] + T3.stage, s[3] + T3.none + 0.3, s[3] + T3.none + 0.7]
        : [s[1] + T1.commit, s[1] + T1.stage, s[2] + T2.reset, s[2] + T2.done];
    k.text('… CLONING, TRANSACTION_START, APIs …', b.x + 12, b.y + (c ? 42 : 46), { size: 7.4, weight: 600, mono: true, color: k.pal.muted, max: b.w - 24 });
    STAGES.forEach((stage, i) => {
        const y = b.y + (c ? 64 : 72) + i * (c ? 30 : 40);
        const on = inPull ? ramp(T, times[i], 0.3) : 0;
        const running = inPull && T >= times[i] && (i === STAGES.length - 1 ? false : T < times[i + 1]);
        const tone: Tone = i === 1 ? 'write' : i === 3 ? 'ok' : 'req';
        k.push(0.4 + 0.6 * on);
        k.rr(b.x + 10, y - 12, b.w - 20, 24, 7);
        k.ctx.fillStyle = on > 0.5 ? k.tint(tone) : k.pal.row;
        k.ctx.fill();
        if (running) k.spinner(b.x + 24, y, 4.4, tone);
        else if (on > 0.5) k.tick(b.x + 24, y, 12, 1, tone === 'write' ? 'ok' : tone);
        else k.dot(b.x + 24, y, 3, k.pal.muted);
        k.text(stage, b.x + 38, y, { size: 8.2, weight: 700, mono: true, color: on > 0.5 ? k.tone(tone) : k.pal.muted, max: b.w - 50 });
        k.pop();
        if (i < STAGES.length - 1) k.wire([pt(b.x + 24, y + 12), pt(b.x + 24, y + (c ? 18 : 28))], { flow: tone, active: on, alpha: 0.6 });
    });
    // Under the migration stage : what it picks
    if (inPull) {
        const y = b.y + (c ? 64 : 72) + (c ? 30 : 40) + (c ? 14 : 17);
        const note = f.step === 3 ? 'nothing pending' : 'not executed yet · by order';
        const na = ramp(T, f.step === 3 ? s[3] + T3.none : s[1] + T1.pick, 0.3);
        if (!c && na > 0) {
            k.push(na);
            k.text(note, b.x + 38, y, { size: 7.6, weight: 600, color: k.pal.muted });
            k.pop();
        }
    }
}

// ── What this account has executed ────────────────────────────
function drawExecuted(k: Kit, f: Frame, L: Layout): void {
    const b = L.executed;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    k.card(b.x, b.y, b.w, b.h, { title: c ? 'executed' : 'executed on PROD', icon: 'circle-check', tone: 'ok', glow: pulse(T, s[2] + T2.mark, 1.2) });
    k.text('executedMigrationScripts', b.x + 12, b.y + 44, { size: 7.4, weight: 700, mono: true, color: k.pal.muted, max: b.w - 20 });
    SCRIPTS.forEach(([, name], i) => {
        const y = b.y + (c ? 66 : 70) + i * (c ? 22 : 26);
        const isNew = i === 2;
        const done = !isNew || T >= s[2] + T2.mark;
        const a = isNew ? (done ? ramp(T, s[2] + T2.mark, 0.3) : 1) : 1;
        k.push(done ? a : 0.45);
        if (done) k.tick(b.x + 18, y, 12, 1, 'ok');
        else k.dot(b.x + 18, y, 3, k.pal.muted);
        k.text(`${name}`, b.x + 30, y - (c ? 0 : 0), { size: 8, weight: 600, mono: true, color: done ? k.pal.text : k.pal.muted, max: b.w - 40 });
        k.pop();
    });
    const pending = T < s[2] + T2.mark ? 1 : 0;
    k.text(pending ? '1 pending' : 'nothing pending', b.x + 12, b.y + b.h - 16, { size: 8, weight: 700, color: pending ? k.tone('warn') : k.tone('ok') });
}
