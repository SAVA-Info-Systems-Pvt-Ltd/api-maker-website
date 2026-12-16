import { Kit, Pt, pt } from '../feature-kit';
import { FeatureLog, FeatureScene, Frame, Tone, clamp01, ramp, span } from '../feature-scene';

/*
 * Git deployment : Git pull is deployment.
 *
 *   PROD ──●──●──────────●  (merge)          PROD server : Git pull or deployment hook
 *            └ feature_1 ●──●                  QUEUED … CLONING … COMMITTING · MIGRATION_SCRIPTS · CACHE_RESET … COMPLETED
 *   GitHub / GitLab / Bitbucket : pull request #42 reviewed, merged      a failure before the commit : nothing stored
 *
 * From the backend (utils/GitUtils.gitPullAndSyncBranch, schema types EGitPullStage, InstancesMUtils.deployUserCode, routes of
 * CommonApiController) and the page : every write of a pull runs in one MongoDB transaction, nothing is stored until COMMITTING
 * succeeds ("✖ Nothing of this pull was stored."), then the pending migration scripts run, caches are reset and the sandboxes of the
 * account removed. A deployment hook is GET /api/sites/deploy/<api path>/<hook url>?token=…&secret=…, optionally from allowed IPs
 * only ; it pulls the branch and runs the migration scripts unless runMigrationScripts=false. Secrets are not pushed to Git.
 */

interface Box { x: number; y: number; w: number; h: number; }

interface Layout {
    compact: boolean;
    graph: Box;
    side: Box;
    deploy: Box;
    cols: number;
}

const WIDE: Layout = {
    compact: false,
    graph: { x: 16, y: 14, w: 300, h: 150 },
    side: { x: 16, y: 176, w: 300, h: 240 },
    deploy: { x: 332, y: 14, w: 412, h: 402 },
    cols: 2,
};

const COMPACT: Layout = {
    compact: true,
    graph: { x: 12, y: 10, w: 356, h: 140 },
    side: { x: 12, y: 162, w: 356, h: 186 },
    deploy: { x: 12, y: 360, w: 356, h: 420 },
    cols: 2,
};

const STAGES = [
    'QUEUED', 'SANDBOX_WARMUP', 'LOCK', 'CLONING', 'TRANSACTION_START', 'ADMIN_USER', 'CORE_APIS', 'UTILITY_CLASSES',
    'EVENTS_AND_MASTERS', 'SETTINGS_AND_HOOKS', 'API_USERS', 'COMMITTING', 'MIGRATION_SCRIPTS', 'CACHE_RESET', 'POST_PROCESSING', 'COMPLETED',
];
const COMMIT = 11;
const FAIL_AT = 9;          // the bad pull fails while writing settings & hooks

// ── The story, as times from the start of each step ──────────
const T0 = { branch: 0.6, c1: 1.3, c2: 2.0, push: 2.7 };
const T1 = { pr: 0.4, review: 1.4, merge: 2.4, merged: 2.8 };
const T2 = { press: 0.5, hook: 1.6, ip: 2.3, queued: 3.0 };
const T3 = { first: 0.2, every: 0.26, live: 4.8 };
const T4 = { start: 0.3, every: 0.2, rollback: 2.6, failed: 3.1, message: 3.4, still: 4.2 };

export const GIT_DEPLOYMENT: FeatureScene = {
    id: 'git-deployment',
    aria: 'Diagram of Git based deployment in API Maker: a developer creates the branch feature_1 from PROD in API Maker, commits and pushes '
        + 'changes, except secrets which never go to Git. A pull request is reviewed and merged on GitHub, GitLab or Bitbucket. On the PROD '
        + 'server a Git pull, from the panel or from a deployment hook with a token and a secret, runs 16 stages: the branch is cloned in '
        + 'memory, everything is written in one database transaction and committed, the pending migration scripts run, caches are reset and '
        + 'the change is live. A pull that fails before the commit stores nothing and the server keeps its previous version.',
    wide: [760, 430],
    compact: [380, 792],
    steps: [
        {
            label: 'Branch',
            icon: 'fa-code-branch',
            title: 'Work on a branch, from API Maker.',
            text: 'Create feature_1 from PROD, change APIs, schemas or settings, commit and push. Everything you build goes to Git, secrets never do.',
            duration: 5,
            stillAt: 4.5,
        },
        {
            label: 'Pull request',
            icon: 'fa-code-pull-request',
            title: 'Review it where you review code.',
            text: 'Open a pull request on GitHub, GitLab or Bitbucket, review the changes and merge them into the branch of the environment.',
            duration: 4.5,
            stillAt: 4,
        },
        {
            label: 'Pull',
            icon: 'fa-download',
            title: 'On the server, a pull is the deployment.',
            text: 'Press Git pull in the panel, or let your pipeline call the deployment hook with its token and secret, from allowed IPs only if you want.',
            duration: 4.5,
            stillAt: 4,
        },
        {
            label: 'Stages',
            icon: 'fa-list-check',
            title: 'Cloned, written, committed, live.',
            text: 'The branch is cloned in memory and written in one database transaction. After the commit, pending migration scripts run, caches and sandboxes are renewed.',
            duration: 5.5,
            stillAt: 5,
        },
        {
            label: 'All or nothing',
            icon: 'fa-shield-halved',
            title: 'A failed pull changes nothing.',
            text: 'If anything fails before the commit, the transaction is dropped: nothing of the pull is stored and the server keeps serving the version it had.',
            duration: 5,
            stillAt: 4.5,
        },
    ],
    legend: [['req', 'Git'], ['info', 'Stage'], ['ok', 'Done'], ['bad', 'Failed']],
    metrics: [
        { label: 'Stages', unit: 'per pull', initial: '16', value: () => '16' },
        { label: 'Done', unit: 'of this pull', initial: '0', value: f => String(stagesDone(f)) },
        { label: 'Pipelines', unit: 'to build', initial: '0', value: () => '0' },
        { label: 'Secrets', unit: 'in Git', initial: '0', value: () => '0' },
    ],
    logs: (s: number[]): FeatureLog[] => [
        { at: s[0] + T0.branch, text: 'branch feature_1 from PROD', tone: 'req' },
        { at: s[0] + T0.push, text: 'git push · 2 commits · secrets left out', tone: 'req' },
        { at: s[1] + T1.merged, text: 'pull request #42 merged into PROD', tone: 'ok' },
        { at: s[2] + T2.hook, text: 'GET /api/sites/deploy/admin/prod-hook?token=…&secret=…', tone: 'req' },
        { at: s[3] + T3.first + COMMIT * T3.every, text: '✔ Transaction committed. The database now holds what the branch holds.', tone: 'ok' },
        { at: s[3] + T3.live, text: 'COMPLETED · order-total 10% off is live', tone: 'ok' },
        { at: s[4] + T4.message, text: '✖ Nothing of this pull was stored.', tone: 'bad' },
    ],
    draw,
};

// ── State ─────────────────────────────────────────────────────
// Stage i of the pull on screen : 0 waiting, 1 running, 2 done, 3 failed
function stageState(f: Frame, i: number): number {
    const s = f.s;
    const T = f.T;
    if (f.step < 2) return 0;
    if (f.step === 2) return i === 0 && T >= s[2] + T2.queued ? 1 : 0;
    if (f.step === 3) {
        const t = s[3] + T3.first + i * T3.every;
        if (T < t) return 0;
        if (i === STAGES.length - 1) return 2;
        return T < t + T3.every ? 1 : 2;
    }
    // The bad pull
    const t = s[4] + T4.start + i * T4.every;
    if (i > FAIL_AT) return 0;
    if (T < t) return 0;
    if (i === FAIL_AT) return T >= s[4] + T4.rollback ? 3 : 1;
    return 2;
}

function stagesDone(f: Frame): number {
    let n = 0;
    for (let i = 0; i < STAGES.length; i++) if (stageState(f, i) === 2) n++;
    return n;
}

function draw(k: Kit, f: Frame): void {
    const L = f.compact ? COMPACT : WIDE;
    drawGraph(k, f, L);
    drawSide(k, f, L);
    drawDeploy(k, f, L);
    drawLinks(k, f, L);
}

// ── The branches ──────────────────────────────────────────────
function drawGraph(k: Kit, f: Frame, L: Layout): void {
    const b = L.graph;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    k.card(b.x, b.y, b.w, b.h, { title: 'Branches', icon: 'code-branch', tone: 'req', tag: 'in API Maker' });
    const yP = b.y + 62;
    const yF = b.y + (c ? 104 : 112);
    const x0 = b.x + 60;
    const x1 = b.x + b.w - 20;
    const px = (v: number) => x0 + (x1 - x0) * v;
    // Lanes
    k.text('PROD', b.x + 12, yP, { size: 8.2, weight: 700, mono: true, color: k.tone('ok') });
    k.wire([pt(x0, yP), pt(x1, yP)], { color: k.tone('ok'), w: 2 });
    const bA = ramp(T, s[0] + T0.branch, 0.4);
    if (bA > 0) {
        k.push(bA);
        k.text('feature_1', b.x + 12, yF, { size: 8.2, weight: 700, mono: true, color: k.tone('req'), max: 46 });
        const end = px(0.34 + 0.4 * clamp01((T - s[0] - T0.branch) / 2));
        k.wire([pt(px(0.2), yP), pt(px(0.28), yF), pt(end, yF)], { color: k.tone('req'), w: 2 });
        k.pop();
    }
    // PROD commits
    for (const v of [0.06, 0.2]) k.dot(px(v), yP, 5, k.tone('ok'));
    // Feature commits
    const commits: [number, number, string][] = [[0.44, s[0] + T0.c1, '10% off'], [0.62, s[0] + T0.c2, 'coupon field']];
    commits.forEach(([v, t, label]) => {
        const a = ramp(T, t, 0.3);
        if (a <= 0) return;
        k.push(a);
        k.dot(px(v), yF, 5, k.tone('req'));
        if (!c || v < 0.5) k.text(label, px(v), yF + 14, { size: 7.4, weight: 600, color: k.pal.muted, align: 'center' });
        k.pop();
        k.ring(px(v) - 7, yF - 7, 14, 14, T - t, 'req', { dur: 0.5, grow: 3, r: 7 });
    });
    // Pushed
    const pa = span(T, s[0] + T0.push, s[1], 0.3, 0.3);
    if (pa > 0) k.toast(px(0.62), yF - 18, 'pushed', 'req', pa, { icon: 'upload', size: 7.6 });
    // The merge into PROD
    const ma = ramp(T, s[1] + T1.merged, 0.4);
    if (ma > 0) {
        k.push(ma);
        k.wire([pt(px(0.62), yF), pt(px(0.78), yP)], { color: k.tone('req'), w: 2 });
        k.dot(px(0.8), yP, 6, k.tone('ok'));
        k.text('merge', px(0.8), yP - 13, { size: 7.4, weight: 700, color: k.tone('ok'), align: 'center' });
        k.pop();
        k.ring(px(0.8) - 8, yP - 8, 16, 16, T - s[1] - T1.merged, 'ok', { dur: 0.6, grow: 3, r: 8 });
    }
}

// ── What goes to Git, then the pull request ───────────────────
function drawSide(k: Kit, f: Frame, L: Layout): void {
    const b = L.side;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    if (f.step === 0) {
        k.card(b.x, b.y, b.w, b.h, { title: 'Pushed to Git', icon: 'upload', tone: 'req' });
        const items = ['custom APIs', 'schemas', 'utility classes', 'events', 'schedulers', 'settings & hooks', 'groups', 'test cases', 'API users', 'migrations'];
        let x = b.x + 12;
        let y = b.y + 46;
        items.forEach((name, i) => {
            const w = k.pillWidth(name, { size: 8 });
            if (x + w > b.x + b.w - 8) {
                x = b.x + 12;
                y += 24;
            }
            k.push(ramp(T, s[0] + 0.5 + i * 0.12, 0.3));
            k.chip(x, y, name, { size: 8, tone: 'req' });
            k.pop();
            x += w + 5;
        });
        const na = ramp(T, s[0] + 2.2, 0.4);
        k.push(na);
        k.chip(b.x + 12, y + 32, 'secrets : never in Git', { size: 8.2, tone: 'bad', icon: 'key', solid: true });
        k.text('Each developer has own secrets.', b.x + 12, y + 56, { size: 8, weight: 600, color: k.pal.muted, max: b.w - 24 });
        k.pop();
        return;
    }
    const second = f.step === 4;
    k.card(b.x, b.y, b.w, b.h, { title: second ? 'Pull request #43' : 'Pull request #42', icon: 'code-pull-request', tone: 'b', tag: T >= s[1] + T1.merged ? 'merged' : 'open' });
    // The platforms
    let x = b.x + 12;
    for (const [icon, name] of [['github', 'GitHub'], ['gitlab', 'GitLab'], ['bitbucket', 'Bitbucket']]) {
        k.icon(icon, x + 6, b.y + 46, 10, k.pal.text);
        x += 16 + k.text(name, x + 16, b.y + 46, { size: 8.2, weight: 600, color: k.pal.muted }) + 12;
    }
    const rows: [string, string, Tone, number][] = [
        [second ? 'feature_2 → PROD' : 'feature_1 → PROD', 'code-merge', 'b', s[1] + T1.pr],
        [second ? '1 commit · a setting that fails' : '2 commits · 3 files', 'file-code', second ? 'warn' : 'info', s[1] + T1.pr + 0.3],
        ['review · approved', 'circle-check', 'ok', s[1] + T1.review],
        [T >= s[1] + T1.merged ? 'merged into PROD' : 'merge', 'code-merge', 'ok', s[1] + T1.merge],
    ];
    rows.forEach(([text, icon, tone, t], i) => {
        const y = b.y + (c ? 74 : 80) + i * (c ? 28 : 34);
        const a = ramp(T, t, 0.3);
        k.push(0.25 + 0.75 * a);
        k.badge(b.x + 24, y, 22, icon, tone, i === 3 && a > 0.5);
        k.text(text, b.x + 42, y, { size: 9, weight: i === 0 || i === 3 ? 700 : 500, mono: i === 0, color: k.pal.text, max: b.w - 54 });
        k.pop();
    });
}

// ── The PROD server : trigger, stages, result ─────────────────
function drawDeploy(k: Kit, f: Frame, L: Layout): void {
    const b = L.deploy;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    k.core(b.x, b.y, b.w, b.h, { title: 'API Maker · PROD', sub: 'branch PROD' });
    // How the pull starts
    const ta = f.step >= 2 ? 1 : 0.35;
    k.push(ta);
    const y1 = b.y + (c ? 46 : 50);
    const pressed = span(T, s[2] + T2.press, s[2] + T2.press + 0.8, 0.1, 0.3) > 0.3 || span(T, s[4] + T4.start - 0.2, s[4] + T4.start + 0.5, 0.1, 0.3) > 0.3;
    let x = b.x + 14;
    x += k.chip(x, y1, 'Git pull', { size: 8.2, tone: 'req', icon: 'download', solid: pressed }) + 8;
    k.text('or', x, y1, { size: 8.2, weight: 600, color: k.pal.muted });
    x += 16;
    const hookLit = f.step === 2 && T >= s[2] + T2.hook;
    k.chip(x, y1, 'deployment hook', { size: 8.2, tone: 'event', icon: 'link', solid: hookLit });
    const ha = f.step === 2 ? ramp(T, s[2] + T2.hook, 0.3) : f.step > 2 ? 1 : 0;
    if (ha > 0) {
        k.push(ha);
        k.text('GET /api/sites/deploy/admin/prod-hook', b.x + 14, y1 + 22, { size: 7.6, weight: 600, mono: true, color: k.tone('event'), max: b.w - 28 });
        k.text('?token=…&secret=…', b.x + 14, y1 + 36, { size: 7.6, weight: 600, mono: true, color: k.pal.muted, max: b.w - 28 });
        const ia = f.step === 2 ? ramp(T, s[2] + T2.ip, 0.3) : 1;
        k.push(ia);
        k.chip(b.x + b.w - 14 - k.pillWidth('allowed IP ✓', { size: 7.6 }), y1 + 29, 'allowed IP ✓', { size: 7.6, tone: 'ok' });
        k.pop();
        k.pop();
    }
    k.pop();
    // Stages
    const top = y1 + (c ? 58 : 60);
    const colW = (b.w - 28 - 8) / L.cols;
    const rowH = c ? 29 : 26;
    const perCol = Math.ceil(STAGES.length / L.cols);
    STAGES.forEach((name, i) => {
        const col = Math.floor(i / perCol);
        const row = i % perCol;
        const sx = b.x + 14 + col * (colW + 8);
        const sy = top + row * rowH;
        const st = stageState(f, i);
        const tone: Tone = st === 3 ? 'bad' : i === COMMIT ? 'ok' : i === 12 ? 'write' : 'info';
        k.push(st === 0 ? 0.4 : 1);
        k.rr(sx, sy - 10, colW, 20, 6);
        k.ctx.fillStyle = st === 3 ? k.tint('bad') : st === 1 ? k.tint(tone) : st === 2 ? k.pal.node : k.pal.row;
        k.ctx.fill();
        if (st === 1) k.spinner(sx + 11, sy, 4.2, tone);
        else if (st === 2) k.tick(sx + 11, sy, 11, 1, i === STAGES.length - 1 || i === COMMIT ? 'ok' : 'info');
        else if (st === 3) k.fail(sx + 11, sy, 11, 1);
        else k.dot(sx + 11, sy, 2.6, k.pal.muted);
        k.text(name, sx + 22, sy, { size: c ? 7.2 : 7.6, weight: 700, mono: true, color: st === 3 ? k.tone('bad') : st >= 1 ? k.tone(tone === 'info' ? 'info' : tone) : k.pal.muted, max: colW - 28 });
        k.pop();
    });
    // The result
    const ry = top + perCol * rowH + (c ? 4 : 6);
    const rh = b.y + b.h - 12 - ry;
    if (f.step === 3) {
        const la = ramp(T, s[3] + T3.live, 0.4);
        const ca = ramp(T, s[3] + T3.first + COMMIT * T3.every, 0.3);
        if (ca > 0) {
            k.push(ca);
            k.rr(b.x + 14, ry, b.w - 28, rh, 8);
            k.ctx.fillStyle = k.tint('ok');
            k.ctx.fill();
            k.text('✔ Transaction committed.', b.x + 26, ry + 16, { size: 8.6, weight: 700, color: k.tone('ok'), max: b.w - 52 });
            k.push(la);
            k.text('Live : order-total gives 10% off · caches and sandboxes renewed.', b.x + 26, ry + 34, { size: 8.2, weight: 600, color: k.pal.text, max: b.w - 52 });
            k.pop();
            k.pop();
        }
    } else if (f.step === 4) {
        const fa = ramp(T, s[4] + T4.message, 0.35);
        if (fa > 0) {
            k.push(fa);
            k.rr(b.x + 14, ry, b.w - 28, rh, 8);
            k.ctx.fillStyle = k.tint('bad');
            k.ctx.fill();
            k.text('✖ Nothing of this pull was stored.', b.x + 26, ry + 16, { size: 8.6, weight: 700, color: k.tone('bad'), max: b.w - 52 });
            k.push(ramp(T, s[4] + T4.still, 0.4));
            k.text('PROD keeps serving the version it had.', b.x + 26, ry + 34, { size: 8.2, weight: 600, color: k.pal.text, max: b.w - 52 });
            k.pop();
            k.pop();
        }
    } else if (f.step < 2) {
        k.text('Waiting for a pull of PROD…', b.x + b.w / 2, ry + 18, { size: 8.6, weight: 600, align: 'center', color: k.pal.muted });
    }
}

// ── From the merge to the server ──────────────────────────────
function drawLinks(k: Kit, f: Frame, L: Layout): void {
    const s = f.s;
    const T = f.T;
    if (L.compact) return;
    const g = L.graph;
    const d = L.deploy;
    const from: Pt = pt(g.x + g.w, g.y + 62);
    const to: Pt = pt(d.x, d.y + 50);
    const pts = [from, pt((from.x + to.x) / 2, from.y), pt((from.x + to.x) / 2, to.y), to];
    const a = ramp(T, s[1] + T1.merged, 0.4);
    if (a <= 0) return;
    k.wire(pts, { flow: 'req', active: f.step >= 2 ? 0.7 : 0.2, alpha: a });
    k.flight(pts, T, s[2] + T2.press, 0.5, 'req');
    k.flight(pts, T, s[4] + T4.start - 0.2, 0.4, 'req', { r: 2.6 });
}
