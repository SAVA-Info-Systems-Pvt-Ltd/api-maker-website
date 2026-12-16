import { Kit, Pt, TableCol, TableRow, pt } from '../feature-kit';
import { FeatureLog, FeatureScene, Frame, Tone, clamp01, pulse, ramp, span } from '../feature-scene';

/*
 * Automatic Backup : a plan backs a database up on its schedule into a bucket of S3, and a backup comes back table by table.
 *
 *   plan (every day 02:00, Europe/Berlin) ─▶ servers (one takes the moment) ─▶ mongodump, gently ─▶ AES-256-GCM ─▶ bucket of S3
 *                                                                                                 (parts of 8 MB)  └─ rules : old ones go
 *   log (kept where Analytics is, never in git)                                     restore : compared with now, chosen, checked ◀─┘
 *
 * From the backend, api_maker_be_rust (am-core/src/backups, am-core/src/s3, am-crypto/src/stream.rs) : every server looks at the active
 * plans every 20 seconds and the first which claims a moment (firedAt in MongoDB) runs it ; a moment missed by more than 6 hours is noted,
 * not run. A backup is an export of Import & Export by the database's own program, its processes at nice 19 and the idle class of I/O
 * (gently, on by default). The archive is encrypted on the disk with the password of the plan, 1 MB at a time (AES-256-GCM, PBKDF2), then
 * sent in parts of 8 MB, two at a time, a part which fails tried again, with a description (.json) beside it. The rules of the plan
 * (the newest, days, one a day, a week, a month) remove the old backups ; the run is written in am_backup_logs, in the database of the
 * logs. The driver of S3 is made on first use and let go 2 minutes after the last one. A restore brings the backup back by ranges,
 * decrypts it, checks its SHA-256, compares it with the database of now and imports the tables chosen, each counted after.
 */

interface Box { x: number; y: number; w: number; h: number; }

interface Layout {
    compact: boolean;
    plan: Box;
    servers: Box;
    dump: Box;
    crypt: Box;
    bucket: Box;
    log: Box;
    restore: Box;
}

const WIDE: Layout = {
    compact: false,
    plan: { x: 16, y: 14, w: 232, h: 132 },
    servers: { x: 16, y: 158, w: 232, h: 110 },
    dump: { x: 264, y: 14, w: 236, h: 132 },
    crypt: { x: 264, y: 158, w: 236, h: 110 },
    bucket: { x: 516, y: 14, w: 228, h: 254 },
    log: { x: 16, y: 280, w: 484, h: 136 },
    restore: { x: 516, y: 280, w: 228, h: 136 },
};

const COMPACT: Layout = {
    compact: true,
    plan: { x: 12, y: 10, w: 356, h: 118 },
    servers: { x: 12, y: 140, w: 356, h: 96 },
    dump: { x: 12, y: 248, w: 356, h: 118 },
    crypt: { x: 12, y: 378, w: 356, h: 96 },
    bucket: { x: 12, y: 486, w: 356, h: 214 },
    log: { x: 12, y: 712, w: 356, h: 128 },
    restore: { x: 12, y: 852, w: 356, h: 136 },
};

const SERVERS = ['server1', 'server2', 'server3'];
const TAKER = 1;
const PARTS = 6;
const BLOCKS = 12;
// The backups in the bucket before this one, newest first : the last one is the one the rules remove
const KEPT: [string, string][] = [
    ['30 Oct 02:00', '45.8 MB'], ['29 Oct 02:00', '45.1 MB'], ['28 Oct 02:00', '44.9 MB'], ['21 Oct 02:00', '43.2 MB'], ['30 Sep 02:00', '39.7 MB'],
];

// ── The story, as times from the start of each step ──────────
const T0 = { plan: 0.3, next: 1.2, moment: 2.6, claim: 3.2 };
const T1 = { start: 0.3, end: 4.0 };
const T2 = { lock: 0.3, locked: 2.2, part: 0.6, gap: 0.55, fail: 2, retry: 0.5, done: 4.6 };
const T3 = { rules: 0.4, gone: 1.4, log: 2.2, idle: 3.2 };
const T4 = { pick: 0.3, bring: 0.8, compare: 1.8, choose: 3.0, run: 3.8, checked: 4.8 };

export const AUTOMATIC_BACKUPS: FeatureScene = {
    id: 'automatic-backups',
    aria: 'Diagram of Automatic Backup in API Maker: the plan Shop nightly backs up the MongoDB database shop every day at 02:00 Europe/Berlin. '
        + 'Of three servers, the one which takes the moment first runs it; mongodump writes the dump at the least priority of the server, '
        + 'while the APIs keep their speed. The archive is encrypted with the password of the plan, 1 MB at a time, and sent into the bucket '
        + 'of S3 in parts of 8 MB, two at a time; a part which fails is sent again. The rules of the plan remove the oldest backup, the run '
        + 'goes into the log, and the driver of S3 is let go. A restore brings a backup back, compares it with the database of now, replaces '
        + 'the table you choose and counts it after.',
    wide: [760, 430],
    compact: [380, 1000],
    steps: [
        {
            label: 'A plan',
            icon: 'fa-calendar-days',
            title: 'A plan says what, when and where.',
            text: 'Shop nightly backs up the database shop every day at 02:00, Europe/Berlin, into a bucket of S3. Of all the servers, the first one which takes the moment runs it: one backup per moment.',
            duration: 4.5,
            stillAt: 4.2,
        },
        {
            label: 'Gently',
            icon: 'fa-feather',
            title: 'The database\'s own program, at the least priority.',
            text: 'mongodump writes the dump (pg_dump, mysqldump, SqlPackage or Data Pump for the other databases) at nice 19 and the idle class of I/O. The APIs of the server go first and keep their speed.',
            duration: 4.6,
            stillAt: 4.3,
        },
        {
            label: 'Encrypted, in parts',
            icon: 'fa-lock',
            title: 'Encrypted, then sent in parts.',
            text: 'The archive is encrypted with the password of the plan, 1 MB at a time, then sent in parts of 8 MB, two at a time. A part which fails is sent again; nothing is held in memory.',
            duration: 5.4,
            stillAt: 5.1,
        },
        {
            label: 'Kept by rules',
            icon: 'fa-broom',
            title: 'Your rules keep the right ones.',
            text: 'This plan keeps every backup of the last 30 days, so the one of 30 Sep goes (others keep the newest 7, one a day, a week, a month). The run is written in the log, and the driver of S3 is let go once nothing uses it.',
            duration: 4.4,
            stillAt: 4.1,
        },
        {
            label: 'Restore',
            icon: 'fa-clock-rotate-left',
            title: 'One click back, table by table.',
            text: 'The backup comes back, is decrypted and checked, then compared with the database of now. You replace only the orders: the other tables stay as they are, and every table is counted after.',
            duration: 6,
            stillAt: 5.6,
        },
    ],
    legend: [['event', 'Schedule'], ['write', 'Dump'], ['sync', 'Encrypt'], ['req', 'Upload'], ['ok', 'Kept'], ['bad', 'Removed']],
    metrics: [
        { label: 'Backups', unit: 'in the bucket', initial: '5', value: kept },
        { label: 'Uploaded', unit: 'MB', initial: '0', value: f => uploadedMb(f).toFixed(1) },
        { label: 'APIs', unit: 'p95 during the backup', initial: '4 ms', value: () => '4 ms' },
        { label: 'S3 driver', unit: 'in memory', initial: 'not loaded', value: driverState },
    ],
    logs: (s: number[]): FeatureLog[] => [
        { at: s[0] + T0.moment, text: '02:00 Europe/Berlin · the moment of Shop nightly', tone: 'event' },
        { at: s[0] + T0.claim, text: 'server2 takes it · server1 and server3 leave it', tone: 'info' },
        { at: s[1] + T1.start, text: 'mongodump --archive --gzip · nice 19 · idle I/O', tone: 'write' },
        { at: s[2] + T2.lock, text: 'AES-256-GCM · 1 MB at a time · the password of the plan', tone: 'sync' },
        { at: s[2] + partAt(T2.fail), text: 'part 3 of 6 · 503 Slow Down · sent again', tone: 'warn' },
        { at: s[2] + T2.done, text: 'shop_db-shop-20261031-020000.zip.enc · 46.2 MB · and its .json', tone: 'ok' },
        { at: s[3] + T3.gone, text: 'rules : 30 days · 30 Sep 02:00 removed · 5 kept', tone: 'bad' },
        { at: s[3] + T3.idle, text: 'the driver of S3 is let go : nothing used it for 2 minutes', tone: 'info' },
        { at: s[4] + T4.compare, text: 'compared · orders changed · items, customers the same', tone: 'req' },
        { at: s[4] + T4.checked, text: 'orders replaced · 1,240 rows, as in the backup', tone: 'ok' },
    ],
    draw,
};

// ── What the story says at a time ─────────────────────────────
function partAt(i: number): number {
    return T2.part + i * T2.gap + (i > T2.fail ? T2.retry : 0);
}

function partsDone(f: Frame): number {
    if (f.T < f.s[2]) return 0;
    if (f.T >= f.s[3]) return PARTS;
    let n = 0;
    for (let i = 0; i < PARTS; i++) if (f.T >= f.s[2] + partAt(i) + 0.45 + (i === T2.fail ? T2.retry : 0)) n++;
    return n;
}

function uploadedMb(f: Frame): number {
    return Math.min(46.2, partsDone(f) * 7.7);
}

function uploaded(f: Frame): boolean {
    return f.T >= f.s[2] + T2.done;
}

function removed(f: Frame): number {
    return ramp(f.T, f.s[3] + T3.rules, 1);
}

function kept(f: Frame): string {
    if (f.T >= f.s[3] + T3.gone) return '5';
    return uploaded(f) ? '6' : '5';
}

function driverState(f: Frame): string {
    if (f.T >= f.s[3] + T3.idle && f.T < f.s[4] + T4.pick) return 'let go';
    if (f.T >= f.s[2] + T2.part - 0.2) return 'loaded';
    return 'not loaded';
}

function draw(k: Kit, f: Frame): void {
    const L = f.compact ? COMPACT : WIDE;
    drawWires(k, f, L);
    drawPlan(k, f, L);
    drawServers(k, f, L);
    drawDump(k, f, L);
    drawCrypt(k, f, L);
    drawBucket(k, f, L);
    drawLog(k, f, L);
    drawRestore(k, f, L);
    drawTrips(k, f, L);
}

// ── Paths ─────────────────────────────────────────────────────
function down(a: Box, b: Box, x?: number): Pt[] {
    const cx = x ?? a.x + a.w / 2;
    return [pt(cx, a.y + a.h), pt(cx, b.y)];
}

function serversToDump(L: Layout): Pt[] {
    const a = L.servers;
    const b = L.dump;
    if (L.compact) return down(a, b);
    const y = a.y + 42;
    const x = a.x + a.w + 8;
    return [pt(a.x + a.w, y), pt(x, y), pt(x, b.y + 66), pt(b.x, b.y + 66)];
}

function cryptToBucket(L: Layout): Pt[] {
    const a = L.crypt;
    const b = L.bucket;
    if (L.compact) return down(a, b);
    const y = a.y + 56;
    return [pt(a.x + a.w, y), pt(b.x, y)];
}

function bucketToLog(L: Layout): Pt[] {
    const b = L.bucket;
    const g = L.log;
    if (L.compact) return down(b, g);
    const x = b.x - 8;
    return [pt(b.x, b.y + b.h - 26), pt(x, b.y + b.h - 26), pt(x, g.y + 22), pt(g.x + g.w, g.y + 22)];
}

function bucketToRestore(L: Layout): Pt[] {
    const b = L.bucket;
    const r = L.restore;
    if (L.compact) {
        const x = b.x + b.w - 24;
        return [pt(x, b.y + b.h), pt(x, L.log.y - 6), pt(r.x + r.w + 6, L.log.y - 6), pt(r.x + r.w + 6, r.y + 20), pt(r.x + r.w, r.y + 20)];
    }
    return down(b, r);
}

function drawWires(k: Kit, f: Frame, L: Layout): void {
    const a = ramp(f.T, f.s[0] + 0.3, 0.4);
    k.wire(down(L.plan, L.servers), { flow: 'event', active: f.step === 0 ? 0.8 : 0.15, alpha: a });
    k.wire(serversToDump(L), { flow: 'write', active: f.step === 1 ? 0.8 : 0.15, alpha: a });
    k.wire(down(L.dump, L.crypt), { flow: 'sync', active: f.step === 2 ? 0.7 : 0.15, alpha: a });
    k.wire(cryptToBucket(L), { flow: 'req', active: f.step === 2 ? 0.8 : 0.15, alpha: a });
    k.wire(bucketToLog(L), { flow: 'ok', active: f.step === 3 ? 0.8 : 0.15, alpha: a });
    k.wire(bucketToRestore(L), { flow: 'event', active: f.step === 4 ? 0.8 : 0.15, alpha: a });
}

function drawTrips(k: Kit, f: Frame, L: Layout): void {
    const s = f.s;
    const T = f.T;
    k.flight(down(L.plan, L.servers), T, s[0] + T0.moment, 0.4, 'event');
    k.flight(serversToDump(L), T, s[1] + T1.start - 0.25, 0.4, 'write');
    k.flight(down(L.dump, L.crypt), T, s[2] + T2.lock - 0.2, 0.3, 'sync');
    for (let i = 0; i < PARTS; i++) {
        const t0 = s[2] + partAt(i);
        if (i === T2.fail) {
            k.flight(cryptToBucket(L), T, t0, 0.45, 'bad', { r: 3.4 });
            k.flight(cryptToBucket(L), T, t0 + T2.retry, 0.45, 'req', { r: 3.4 });
        } else {
            k.flight(cryptToBucket(L), T, t0, 0.45, 'req', { r: 3.4 });
        }
    }
    k.flight(bucketToLog(L), T, s[3] + T3.log - 0.4, 0.4, 'ok');
    k.flight(bucketToRestore(L), T, s[4] + T4.bring, 0.6, 'event', { r: 3.6 });
}

// ── The plan ──────────────────────────────────────────────────
function drawPlan(k: Kit, f: Frame, L: Layout): void {
    const b = L.plan;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    k.card(b.x, b.y, b.w, b.h, { title: 'Plan · Shop nightly', icon: 'calendar-days', tone: 'event', tag: 'active', glow: pulse(T, s[0] + T0.moment, 1) });
    const a = ramp(T, s[0] + T0.plan, 0.4);
    k.push(a);
    k.logoBadge(b.x + 22, b.y + 48, 20, 'mongodb');
    k.text('shop_db · shop', b.x + 38, b.y + 44, { size: 9.6, weight: 700, mono: true, color: k.pal.text, max: b.w - 50 });
    k.text('every day 02:00 · Europe/Berlin', b.x + 38, b.y + 58, { size: 8.4, weight: 600, color: k.tone('event'), max: b.w - 50 });
    k.pop();
    const moments = ['31 Oct 02:00', '1 Nov 02:00', '2 Nov 02:00'];
    let x = b.x + 12;
    moments.forEach((moment, i) => {
        const ma = ramp(T, s[0] + T0.next + i * 0.2, 0.3);
        if (ma <= 0) return;
        k.push(ma);
        const came = i === 0 && T >= s[0] + T0.moment;
        x += k.chip(x, b.y + 84, moment, { tone: came ? 'event' : 'info', solid: came, size: c ? 8 : 7.8, mono: true }) + 5;
        k.pop();
    });
    k.push(a);
    k.text('keeps every backup of the last 30 days', b.x + 12, b.y + 108, { size: 7.8, weight: 600, color: k.pal.muted, max: b.w - 24 });
    if (b.h > 122) k.text('encrypted · gently', b.x + 12, b.y + 122, { size: 7.8, weight: 700, color: k.tone('sync'), max: b.w - 24 });
    k.pop();
}

// ── The servers : one takes the moment ────────────────────────
function drawServers(k: Kit, f: Frame, L: Layout): void {
    const b = L.servers;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    k.card(b.x, b.y, b.w, b.h, { title: 'Servers', icon: 'server', tone: 'info', tag: 'look every 20 s' });
    const claimed = T >= s[0] + T0.claim;
    const gap = (b.w - 24) / SERVERS.length;
    SERVERS.forEach((name, i) => {
        const cx = b.x + 12 + gap * i + gap / 2;
        const cy = b.y + (c ? 54 : 58);
        const taker = i === TAKER;
        const busy = taker && claimed && T < s[3];
        k.push(claimed && !taker ? 0.55 : 1);
        k.badge(cx, cy, 24, 'server', taker && claimed ? 'write' : 'info', taker && claimed);
        k.text(name, cx, cy + 20, { size: 8.2, weight: 600, mono: true, color: k.pal.text, align: 'center' });
        const said = !claimed ? 'looks' : taker ? (busy ? 'runs it' : 'ran it') : 'leaves it';
        k.text(said, cx, cy + (c ? 32 : 33), { size: 7.6, weight: 700, color: taker && claimed ? k.tone('write') : k.pal.muted, align: 'center' });
        k.pop();
        if (busy) k.spinner(cx + 16, cy - 10, 4, 'write');
    });
    k.ring(b.x + 12 + gap * TAKER + gap / 2 - 16, b.y + (c ? 38 : 42), 32, 32, T - (s[0] + T0.claim), 'write', { r: 16, dur: 1 });
}

// ── The dump, gently ──────────────────────────────────────────
function drawDump(k: Kit, f: Frame, L: Layout): void {
    const b = L.dump;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    const p = clamp01((T - (s[1] + T1.start)) / (T1.end - T1.start));
    const done = T >= s[1] + T1.end;
    k.card(b.x, b.y, b.w, b.h, { title: 'mongodump · gently', logo: 'mongodb', tone: 'write', tag: done ? 'done' : p > 0 ? `${Math.round(p * 100)} %` : 'waits', glow: pulse(T, s[1] + T1.end, 1) });
    k.text('nice 19 · idle class of I/O', b.x + 12, b.y + 44, { size: 8.4, weight: 700, mono: true, color: k.tone('write'), max: b.w - 24 });
    k.bar(b.x + 12, b.y + 56, b.w - 24, 6, p, 'write');
    // The share of the server : the APIs go first
    const rows: [string, number, Tone][] = [['APIs', 0.9, 'res'], ['backup', 0.1 + 0.05 * Math.sin(f.A * 3), 'write']];
    rows.forEach(([name, v, tone], i) => {
        const y = b.y + (c ? 80 : 82) + i * 18;
        const live = f.step === 1 || f.step === 2 ? 1 : 0.5;
        k.push(live);
        k.text(name, b.x + 12, y, { size: 8.2, weight: 600, color: k.pal.text });
        k.bar(b.x + 64, y - 3, b.w - 120, 6, name === 'APIs' ? v : p > 0 && !done ? v : 0.02, tone);
        k.text(name === 'APIs' ? 'first' : 'the rest', b.x + b.w - 12, y, { size: 7.6, weight: 700, color: k.tone(tone), align: 'right' });
        k.pop();
    });
    if (done) k.tick(b.x + b.w - 20, b.y + 44, 12, ramp(T, s[1] + T1.end, 0.3), 'ok');
}

// ── Encrypted, 1 MB at a time ─────────────────────────────────
function drawCrypt(k: Kit, f: Frame, L: Layout): void {
    const b = L.crypt;
    const s = f.s;
    const T = f.T;
    k.card(b.x, b.y, b.w, b.h, { title: 'AES-256-GCM', icon: 'lock', tone: 'sync', tag: 'password of the plan' });
    const size = Math.min(14, (b.w - 24 - (BLOCKS - 1) * 4) / BLOCKS);
    for (let i = 0; i < BLOCKS; i++) {
        const x = b.x + 12 + i * (size + 4);
        const y = b.y + 42;
        const at = s[2] + T2.lock + (i / BLOCKS) * (T2.locked - T2.lock);
        const on = ramp(T, at, 0.2);
        k.rr(x, y, size, size, 3);
        k.ctx.fillStyle = on > 0.5 ? k.tone('sync') : k.pal.row;
        k.ctx.fill();
        if (on > 0.5) k.icon('lock', x + size / 2, y + size / 2, size * 0.55, '#ffffff');
    }
    k.text('1 MB at a time · the key from PBKDF2', b.x + 12, b.y + 74, { size: 8.2, weight: 600, color: k.pal.muted, max: b.w - 24 });
    k.text('on the disk : nothing held in memory', b.x + 12, b.y + 90, { size: 8.2, weight: 600, color: k.pal.muted, max: b.w - 24 });
}

// ── The bucket of S3 ──────────────────────────────────────────
function drawBucket(k: Kit, f: Frame, L: Layout): void {
    const b = L.bucket;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    k.card(b.x, b.y, b.w, b.h, { title: 'S3 · my-backups', icon: 'cloud', tone: 'req', tag: 'eu-central-1', glow: pulse(T, s[2] + T2.done, 1.2) });
    k.text('apimaker/production/shop_db/Shop-nightly/', b.x + 12, b.y + 42, { size: 7.6, weight: 600, mono: true, color: k.pal.muted, max: b.w - 24 });
    const cols: TableCol[] = [{ label: 'Backup', w: b.w - 24 - 64, mono: true }, { label: 'Size', w: 64, align: 'right', mono: true }];
    const rows: TableRow[] = [];
    const rowH = c ? 18 : 19;
    const sending = T >= s[2] + T2.part && !uploaded(f);
    const newA = ramp(T, s[2] + T2.part, 0.3);
    if (newA > 0) {
        rows.push({
            cells: ['31 Oct 02:00 · .zip.enc', sending ? `${partsDone(f)}/${PARTS}` : '46.2 MB'],
            alpha: newA, tone: uploaded(f) ? 'ok' : 'req', glow: 1, cellTone: [null, sending ? 'req' : 'ok'],
        });
    }
    const gone = removed(f);
    KEPT.forEach(([when, size], i) => {
        const last = i === KEPT.length - 1;
        rows.push({ cells: [`${when} · .zip.enc`, size], strike: last ? gone : 0, alpha: last ? 1 - ramp(T, s[3] + T3.gone, 0.4) * 0.75 : 1, tone: last && gone > 0 ? 'bad' : undefined, glow: last ? gone : 0 });
    });
    k.table(b.x + 12, b.y + 56, cols, rows, { rowH, size: 8 });
    // The parts of the backup being sent, under its row
    if (sending) k.bar(b.x + 14, b.y + 56 + 16 + rowH - 3, b.w - 28, 2, partsDone(f) / PARTS, 'req');
    const da = ramp(T, s[2] + T2.done, 0.3);
    if (da > 0) {
        k.push(da);
        k.chip(b.x + 12, b.y + b.h - 18, '.json : plan, SHA-256, tables, rows', { tone: 'ok', size: 7.6 });
        k.pop();
    }
}

// ── The log ───────────────────────────────────────────────────
function drawLog(k: Kit, f: Frame, L: Layout): void {
    const b = L.log;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    k.card(b.x, b.y, b.w, b.h, { title: 'Log', icon: 'list', tone: 'ok', tag: c ? 'never in git' : 'kept 90 days · never in git' });
    const cols: TableCol[] = c
        ? [{ label: 'Run', w: 96 }, { label: 'State', w: 70 }, { label: 'Size', w: 80, align: 'right', mono: true }, { label: 'Took', w: 86, align: 'right', mono: true }]
        : [{ label: 'When', w: 104, mono: true }, { label: 'Run', w: 134 }, { label: 'State', w: 76 }, { label: 'Size', w: 78, align: 'right', mono: true }, { label: 'Took', w: 68, align: 'right', mono: true }];
    const row = (when: string, run: string, state: string, size: string, took: string, tone: Tone, alpha: number, glow: number): TableRow => ({
        cells: c ? [run, state, size, took] : [when, run, state, size, took], alpha, tone, glow, cellTone: c ? [null, tone, null, null] : [null, null, tone, null, null],
    });
    const rows: TableRow[] = [];
    const restoreA = ramp(T, s[4] + T4.checked, 0.3);
    if (restoreA > 0) rows.push(row('31 Oct 09:14', 'restore · orders', 'DONE', '46.2 MB', '6 s', 'event', restoreA, pulse(T, s[4] + T4.checked, 1.4)));
    const backupA = ramp(T, s[3] + T3.log, 0.3);
    const running = T >= s[0] + T0.claim && T < s[3] + T3.log;
    if (running) rows.push(row('31 Oct 02:00', 'Shop nightly', 'RUNNING', `${uploadedMb(f).toFixed(1)} MB`, '…', 'write', 1, 0.6));
    else if (backupA > 0) rows.push(row('31 Oct 02:00', 'Shop nightly', 'DONE', '46.2 MB', '41 s', 'ok', backupA, pulse(T, s[3] + T3.log, 1.4)));
    rows.push(row('30 Oct 02:00', 'Shop nightly', 'DONE', '45.8 MB', '39 s', 'ok', 1, 0));
    rows.push(row('29 Oct 02:00', 'Shop nightly', 'DONE', '45.1 MB', '40 s', 'ok', 1, 0));
    k.table(b.x + 12, b.y + 38, cols, rows.slice(0, 4), { rowH: c ? 18 : 19, size: 8 });
}

// ── A restore : compared, chosen, checked ─────────────────────
function drawRestore(k: Kit, f: Frame, L: Layout): void {
    const b = L.restore;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    const on = f.step === 4;
    k.card(b.x, b.y, b.w, b.h, { title: 'Restore · shop', icon: 'clock-rotate-left', tone: 'event', tag: on ? '31 Oct 02:00' : undefined, glow: pulse(T, s[4] + T4.pick, 1) });
    if (!on) {
        k.text('a backup, back in a click :', b.x + 12, b.y + 46, { size: 8.4, weight: 600, color: k.pal.muted, max: b.w - 24 });
        k.text('compared, chosen, checked', b.x + 12, b.y + 62, { size: 8.4, weight: 600, color: k.pal.muted, max: b.w - 24 });
        return;
    }
    const brought = span(T, s[4] + T4.bring, s[4] + T4.compare, 0.2, 0.2);
    if (brought > 0) {
        k.push(brought);
        k.text('bringing it back · decrypting · SHA-256', b.x + 12, b.y + 44, { size: 8, weight: 600, color: k.tone('event'), max: b.w - 40 });
        k.spinner(b.x + b.w - 18, b.y + 44, 4, 'event');
        k.pop();
    }
    const rowsA = ramp(T, s[4] + T4.compare, 0.4);
    if (rowsA <= 0) return;
    const chosen = T >= s[4] + T4.choose;
    const checked = ramp(T, s[4] + T4.checked, 0.3);
    const table: [string, string, Tone, string][] = [
        ['orders', '−40 rows', 'warn', chosen ? 'Replace' : '…'],
        ['items', 'the same', 'info', 'Keep'],
        ['customers', 'the same', 'info', 'Keep'],
    ];
    const cols: TableCol[] = [{ label: 'Table', w: c ? 110 : 76, mono: true }, { label: 'Now', w: c ? 100 : 66 }, { label: 'Choice', w: b.w - 24 - (c ? 210 : 142) }];
    const rows: TableRow[] = table.map(([name, diff, tone, choice], i) => ({
        cells: [name, diff, choice], alpha: rowsA, tone: i === 0 ? (checked > 0 ? 'ok' : 'warn') : undefined, glow: i === 0 ? 1 : 0,
        cellTone: [null, tone, i === 0 && chosen ? 'write' : null],
    }));
    k.table(b.x + 12, b.y + 38, cols, rows, { rowH: 19, size: 8 });
    if (checked > 0) {
        k.push(checked);
        k.tick(b.x + 20, b.y + b.h - 18, 12, checked, 'ok');
        k.text('orders : 1,240 rows, as in the backup', b.x + 32, b.y + b.h - 18, { size: 8, weight: 700, color: k.tone('ok'), max: b.w - 44 });
        k.pop();
    } else if (T >= s[4] + T4.run) {
        k.spinner(b.x + 20, b.y + b.h - 18, 4, 'write');
        k.text('replacing the orders…', b.x + 32, b.y + b.h - 18, { size: 8, weight: 600, color: k.pal.muted });
    }
}
