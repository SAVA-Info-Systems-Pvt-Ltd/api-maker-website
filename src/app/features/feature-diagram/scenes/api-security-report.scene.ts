import { Kit, MorphLine, Pt, TableCol, TableRow, pt } from '../feature-kit';
import { FeatureLog, FeatureScene, Frame, Tone, clamp01, easeInOut, easeOut, easeOutBack, lerp, pulse, ramp, span, typed } from '../feature-scene';

/*
 * APIs Security Report & Actions : the account is read and scored, a leak is shown with the request that proves it,
 * fixed in one click, the other findings are fixed or skipped with a reason, and the report stays fresh in git.
 *
 *   your account (groups, API users, auth providers, pre-hooks, tables, settings) ─scan─▶ score and grade ─▶ findings ─▶ actions
 *
 * From the backend (utils/security/SecurityRules, SecurityOwnerColumn, SecurityHookAnalyzer, SecurityFixTemplates,
 * SecurityActionUtils, SecurityReportRender, SecurityAutoScanUtils and enums/shared/security/ESecurityReport) :
 * - score = 100 minus 20 per open critical finding, 10 per high, 4 per medium, 1 per low ; skipped and fixed ones take
 *   nothing. Grades : A ≥ 90 "Well protected", B ≥ 75 "Good, a few gaps", C ≥ 60 "Needs attention", D ≥ 40 "Data at risk",
 *   F "Unprotected".
 * - the findings as the rules write them : '"orders" is not scoped to the rows of the caller' is critical because
 *   customer_id is named after the users table "customers" of the auth provider (90 %), and medium on products which has no
 *   owner column (the rule itself says to skip reference data with that reason) ; 'Group "Shop App" grants sensitive system
 *   APIs' (high, EXECUTE_PLAIN_QUERY) ; 'Tokens of "app_users" live 90 days' (medium above 30 days). The settings of the
 *   database name the auth provider, so every API of shop asks for the token of a person : read, and fine.
 * - pre-hooks are parsed as TypeScript, never run. The row scoping hook merges { customer_id: <id of the person> } into
 *   query.find and body.find with $and, stamps the owner on writes, lets internal calls through and refuses aggregate and
 *   distinct : 403 "API SCHEMA_POST_AGGREGATE is not available for row scoped users.". Every action scans again.
 * - automatic scans while a local client is connected : the next one 100 times the last duration after it (1 to 30
 *   minutes), nothing is scanned while the fingerprint of the inputs is unchanged, a changed report is saved and the folder
 *   src/api_security_report/ is committed as "API Security Report : score 100/100 (A), 0 open findings - automatic scan …".
 *   An auth provider lives in the repository as src/Auth Providers/app_users/app_users.yaml.
 */

// ── Layout ────────────────────────────────────────────────────
interface Box { x: number; y: number; w: number; h: number; }

type ItemId = 'group' | 'grants' | 'apiuser' | 'provider' | 'hooks' | 'orders' | 'products' | 'customers' | 'setting';

// A line of the account : its text starts at x, its mark (read, finding, fixed) sits at its right end
interface Item { x: number; y: number; w: number; }

// The light of the scan over a column of the account : [time into the first step, y]
interface Beam { x: number; w: number; keys: [number, number][]; }

interface Layout {
    compact: boolean;
    account: Box;
    core: Box;
    stage: Box;
    ring: { cx: number; cy: number; r: number };
    side: Box;    // grade, open findings by severity, score after every scan
    auto: Box;    // automatic scans
    labels: { text: string; x: number; y: number; logo?: boolean }[];
    items: Record<ItemId, Item>;
    beams: Beam[];
}

const WIDE: Layout = {
    compact: false,
    account: { x: 16, y: 14, w: 214, h: 402 },
    core: { x: 246, y: 14, w: 226, h: 402 },
    stage: { x: 488, y: 14, w: 256, h: 402 },
    ring: { cx: 359, cy: 124, r: 50 },
    side: { x: 256, y: 206, w: 206, h: 100 },
    auto: { x: 256, y: 316, w: 206, h: 90 },
    labels: [
        { text: 'GROUPS', x: 26, y: 49 },
        { text: 'API USERS', x: 26, y: 99 },
        { text: 'AUTH PROVIDERS', x: 26, y: 134 },
        { text: 'PRE-HOOKS', x: 26, y: 169 },
        { text: 'TABLES', x: 26, y: 204, logo: true },
        { text: 'SETTINGS', x: 26, y: 271 },
    ],
    items: {
        group: { x: 26, y: 63, w: 196 },
        grants: { x: 26, y: 79, w: 196 },
        apiuser: { x: 26, y: 114, w: 196 },
        provider: { x: 26, y: 149, w: 196 },
        hooks: { x: 26, y: 184, w: 196 },
        orders: { x: 26, y: 219, w: 196 },
        products: { x: 26, y: 235, w: 196 },
        customers: { x: 26, y: 251, w: 196 },
        setting: { x: 26, y: 286, w: 196 },
    },
    beams: [{ x: 21, w: 204, keys: [[0.35, 44], [2.97, 298]] }],
};

const COMPACT: Layout = {
    compact: true,
    account: { x: 12, y: 10, w: 356, h: 170 },
    core: { x: 12, y: 196, w: 356, h: 214 },
    stage: { x: 12, y: 426, w: 356, h: 384 },
    ring: { cx: 94, cy: 300, r: 44 },
    side: { x: 174, y: 224, w: 184, h: 96 },
    auto: { x: 174, y: 330, w: 184, h: 72 },
    labels: [
        { text: 'GROUPS', x: 20, y: 44 },
        { text: 'API USERS', x: 20, y: 91 },
        { text: 'AUTH PROVIDERS', x: 20, y: 123 },
        { text: 'PRE-HOOKS', x: 196, y: 44 },
        { text: 'TABLES', x: 196, y: 74, logo: true },
        { text: 'SETTINGS', x: 196, y: 134 },
    ],
    items: {
        group: { x: 20, y: 58, w: 166 },
        grants: { x: 20, y: 73, w: 166 },
        apiuser: { x: 20, y: 105, w: 166 },
        provider: { x: 20, y: 137, w: 166 },
        hooks: { x: 196, y: 58, w: 166 },
        orders: { x: 196, y: 90, w: 166 },
        products: { x: 196, y: 104, w: 166 },
        customers: { x: 196, y: 118, w: 166 },
        setting: { x: 196, y: 150, w: 166 },
    },
    beams: [
        { x: 15, w: 175, keys: [[0.35, 40], [0.55, 58], [0.71, 73], [1.07, 105], [1.43, 137], [1.58, 152]] },
        { x: 191, w: 175, keys: [[1.6, 40], [1.79, 58], [2.16, 90], [2.32, 104], [2.49, 118], [2.85, 150], [2.97, 162]] },
    ],
};

// ── The story ─────────────────────────────────────────────────
type Sev = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO';
type Status = 'HIDDEN' | 'OPEN' | 'FIXED' | 'SKIPPED';

const SEVERITIES: Sev[] = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'INFO'];
const SEV_TONE: Record<Sev, Tone> = { CRITICAL: 'bad', HIGH: 'c', MEDIUM: 'warn', LOW: 'info', INFO: 'info' };
const WEIGHT: Record<Sev, number> = { CRITICAL: 20, HIGH: 10, MEDIUM: 4, LOW: 1, INFO: 0 };

// When the scan reads each line of the account, into the first step : the finding of a line is seen then
const READ: Record<ItemId, number> = {
    group: 0.55, grants: 0.71, apiuser: 1.07, provider: 1.43, hooks: 1.79, orders: 2.16, products: 2.32, customers: 2.49, setting: 2.85,
};
const TRAVEL = 0.35; // from the line to the report
const FLY = 0.5;     // from the report to the list

// Times into each step
const S0 = { beam: 0.35, sweepEnd: 3.35, done: 3.85, pick: 5.3 };
const S1 = { show: 0.3, headers: 0.55, send: 0.9, apiGate: 1.25, rowGate: 1.65, query: 2.05, rows: 2.4, back: 3.2, leak: 3.95, curl: 4.35 };
const S2 = { fields: 0.35, switches: 0.9, code: 1.45, press: 4.05, installed: 4.5, sweep: 4.6, fixed: 5.3, toast: 5.55 };
const S3 = {
    show: 0.3, send: 0.75, apiGate: 1.05, rowGate: 1.35, filter: 1.55, narrow: 2.05, back: 2.8, widen: 3.45, merged: 3.85, zero: 4.25,
    agg: 4.85, aggSend: 5.15, refused: 5.5, review: 6.0,
};
const S4: Record<'sysapi' | 'products', { open: number; press: number; end: number; close: number }> = {
    sysapi: { open: 0.35, press: 1.0, end: 1.45, close: 1.85 },
    products: { open: 2.2, press: 3.6, end: 4.0, close: 4.45 },
};
const S5 = { files: 0.3, read: 0.85, edit: 2.35, sync: 3.05, sweep: 3.25, fixed: 4.15, commit: 4.75, next: 5.6 };

interface Finding {
    id: 'orders' | 'sysapi' | 'expiry' | 'products';
    sev: Sev;
    title: string;
    target: string;
    item: ItemId;
    log: string;
    end: [number, number]; // step, time into it : fixed, or skipped when it has a reason
    reason?: string;
    action?: string;       // button of the step "Fix or skip"
}

// In the order of the report : the worst first, then as the scan found them
const FINDINGS: Finding[] = [
    {
        id: 'orders', sev: 'CRITICAL', title: '"orders" is not scoped to the rows of the caller', target: 'shop / main / orders',
        item: 'hooks', log: 'CRITICAL · orders is not scoped to the caller', end: [2, S2.fixed],
    },
    {
        id: 'sysapi', sev: 'HIGH', title: 'Group "Shop App" grants sensitive system APIs', target: 'group Shop App',
        item: 'grants', log: 'HIGH · Shop App grants EXECUTE_PLAIN_QUERY', end: [4, S4.sysapi.end], action: 'Revoke these system APIs',
    },
    {
        id: 'expiry', sev: 'MEDIUM', title: 'Tokens of "app_users" live 90 days', target: 'auth provider app_users',
        item: 'provider', log: 'MEDIUM · app_users tokens live 90 days', end: [5, S5.fixed],
    },
    {
        id: 'products', sev: 'MEDIUM', title: '"products" is not scoped to the rows of the caller', target: 'shop / main / products',
        item: 'products', log: 'MEDIUM · products is not scoped to the caller', end: [4, S4.products.end],
        reason: 'Reference data : every customer sees every product.', action: 'Skip the finding',
    },
];

// Scans of the report : [step, start, duration]. The first one, then one after every action, then the automatic one.
const SWEEPS: [number, number, number][] = [
    [0, S0.beam, S0.sweepEnd - S0.beam],
    [2, S2.sweep, 0.8],
    [4, S4.sysapi.press + 0.05, 0.7],
    [4, S4.products.press + 0.05, 0.6],
    [5, S5.sweep, 0.8],
];

// Score after each scan : [step, time, score]
const TREND: [number, number, number][] = [
    [0, S0.done, 62], [2, S2.fixed + 0.3, 82], [4, S4.sysapi.end + 0.35, 92], [4, S4.products.end + 0.35, 96],
    [5, S5.fixed + 0.3, 100],
];

// orders in the database : alice is customer 17
const ORDERS: { id: string; owner: string; total: string; hers: boolean }[] = [
    { id: '1042', owner: '17 · alice', total: '64.00', hers: true },
    { id: '1043', owner: '23 · bob', total: '120.50', hers: false },
    { id: '1044', owner: '31 · carol', total: '18.90', hers: false },
    { id: '1045', owner: '17 · alice', total: '12.00', hers: true },
    { id: '1046', owner: '42 · dan', total: '250.00', hers: false },
];

// "How it is exploited" of the finding, as the report writes it
const CURL = [
    '# every row of "orders", with any person token :',
    'curl "$BASE/api/schema/$ADMIN/shop/main/orders?limit=1000"',
    '  -H "x-am-authorization: $APP_TOKEN"',
    '  -H "x-am-user-authorization: $PERSON_TOKEN"',
];

// Lines of the generated pre-hook
const HOOK = [
    'const OWNER_COLUMN = \'customer_id\';',
    'const IDENTITY_FIELD = \'id\';',
    'async function main(g: T.IAMGlobal) {',
    '  if (!g.req.isApiRequestFromUser) return;',
    '  const person = g.req.auth?.authAMDB;',
    '  const scope = { [OWNER_COLUMN]: me };',
    '  // MERGE, never replace : $and',
    '  if (QUERY_FIND_APIS.has(apiId)) {',
    '    g.req.query.find = merge(g.req.query.find);',
    '  if (BODY_FIND_APIS.has(apiId)) {',
    '    g.req.body.find = merge(g.req.body.find);',
    '  for (const row of rows) stamp(row);',
    '  g.res.statusCode = T.EStatusCode.FORBIDDEN;',
    '}',
];
const HOOK_CHARS = Kit.chars(HOOK);

// report.md, as the AI assistant reads it
const REPORT_MD = [
    '- Score : **96 / 100** (grade A, Well protected)',
    '### Auth providers : the tokens of the persons',
    '#### [MEDIUM] Tokens of "app_users" live 90 days',
    'Lower expiresInSeconds and use the refresh token.',
];

const YAML_BEFORE: MorphLine[] = [
    { key: 'table', text: 'table: customers' },
    { key: 'expiry', text: 'expiresInSeconds: 7776000' },
];
const YAML_AFTER: MorphLine[] = [
    { key: 'table', text: 'table: customers' },
    { key: 'expiry', text: 'expiresInSeconds: 604800' },
];

const COMMIT = ['API Security Report : score 100/100 (A),', '0 open findings - automatic scan 2026-09-29 10:12 UTC'];

export const API_SECURITY_REPORT: FeatureScene = {
    id: 'api-security-report',
    aria: 'Diagram of the APIs Security Report of API Maker. The scan reads the groups, API users, auth providers, pre-hooks, tables '
        + 'and settings of an account and finds four problems: orders is not scoped to the rows of the caller (critical), the group '
        + 'Shop App grants EXECUTE_PLAIN_QUERY (high), app_users tokens live 90 days (medium) and products is not scoped (medium). '
        + 'The score is 62 out of 100, grade C. The request that exploits the first finding returns the orders of every customer to '
        + 'alice. One click adds a row scoping pre-hook: the same request then returns only her two orders and aggregate is refused '
        + 'with 403, and the score rises to 82. Revoking the system API fixes one more finding, products is skipped as reference '
        + 'data, and the score reaches 96. While a local client is connected, '
        + 'an AI assistant reads report.md in the repository and shortens the token lifetime, the automatic scan sees it, the score '
        + 'reaches 100 and the report is committed to git.',
    wide: [760, 430],
    compact: [380, 820],
    steps: [
        {
            label: 'Scan',
            icon: 'fa-magnifying-glass',
            title: 'It reads the whole account.',
            text: 'Groups, API users, auth providers, settings and the code of every pre-hook, read and never run. Each open finding '
                + 'takes points off 100: 20 for a critical one, 10 high, 4 medium, 1 low.',
            duration: 6.4,
            stillAt: 5.9,
        },
        {
            label: 'The leak',
            icon: 'fa-user-secret',
            title: 'Allowed is not the same as scoped.',
            text: 'The group lets the shop app read orders and alice signs in with her own token, but no pre-hook limits the rows: '
                + 'she gets the orders of every customer. The finding comes with the request that proves it.',
            duration: 6.6,
            stillAt: 6.2,
        },
        {
            label: 'One-click fix',
            icon: 'fa-wand-magic-sparkles',
            title: 'One click installs the fix.',
            text: 'A row scoping pre-hook: the owner column goes into every filter with $and, the owner is stamped on every write, '
                + 'aggregate is refused. You can edit the code first. The account is scanned again right after.',
            duration: 6.9,
            stillAt: 6.5,
        },
        {
            label: 'Proof',
            icon: 'fa-circle-check',
            title: 'Only her own rows now.',
            text: 'The same request returns the two orders of alice. Asking for the orders of customer 23 matches nothing: her '
                + 'filter is joined to the owner with $and. Aggregate, which no filter can scope, gets 403.',
            duration: 7.4,
            stillAt: 7.0,
        },
        {
            label: 'Fix or skip',
            icon: 'fa-list-check',
            title: 'Every finding has its action.',
            text: 'Revoke a sensitive system API, or skip a finding with a reason, like reference data everyone may read. A '
                + 'skipped finding leaves the score and its reason is kept in git.',
            duration: 5.2,
            stillAt: 4.8,
        },
        {
            label: 'Automatic',
            icon: 'fa-robot',
            title: 'It keeps watching while you work.',
            text: 'With a local client connected, a change in the account is scanned within minutes and the report is committed '
                + 'to git. Your AI assistant reads it there, fixes the finding, and the next scan confirms it.',
            duration: 7.2,
            stillAt: 6.8,
        },
    ],
    legend: [['sync', 'Scan'], ['bad', 'Critical'], ['c', 'High'], ['warn', 'Medium'], ['ok', 'Fixed']],
    metrics: [
        { label: 'Score', unit: '/ 100', initial: '–', value: f => scoreText(f) },
        { label: 'Open findings', unit: 'to fix', initial: '0', value: f => String(countStatus(f, 'OPEN')) },
        { label: 'Fixed', unit: 'by actions or git', initial: '0', value: f => String(countStatus(f, 'FIXED')) },
        { label: 'Skipped', unit: 'with a reason', initial: '0', value: f => String(countStatus(f, 'SKIPPED')) },
    ],
    logs: (s: number[]): FeatureLog[] => [
        { at: s[0] + S0.beam, text: 'scan · groups, API users, providers, hooks, settings', tone: 'sync' },
        ...FINDINGS.map(x => ({ at: s[0] + READ[x.item] + TRAVEL, text: x.log, tone: SEV_TONE[x.sev] })),
        { at: s[0] + S0.done, text: 'scanned in 0.3 s · 62 / 100 · grade C, needs attention', tone: 'warn' },
        { at: s[1] + S1.back, text: 'GET orders as alice · 200 · 3 orders of other customers', tone: 'bad' },
        { at: s[2] + S2.press, text: 'pre-hook Row scope - orders added', tone: 'write' },
        { at: s[2] + S2.fixed, text: 'scanned again · orders fixed · 82 / 100', tone: 'ok' },
        { at: s[3] + S3.back, text: 'GET orders as alice · 200 · her 2 orders only', tone: 'ok' },
        { at: s[3] + S3.zero, text: 'find customer_id 23 as alice · joined with $and · 0 rows', tone: 'ok' },
        { at: s[3] + S3.refused, text: 'aggregate as alice · 403 · refused by the hook', tone: 'bad' },
        { at: s[4] + S4.sysapi.end, text: 'EXECUTE_PLAIN_QUERY revoked · 92 / 100 · grade A', tone: 'ok' },
        { at: s[4] + S4.products.end, text: 'products skipped · reference data · 96 / 100', tone: 'warn' },
        { at: s[5] + S5.read, text: 'AI assistant reads src/api_security_report/report.md', tone: 'info' },
        { at: s[5] + S5.sync, text: 'app_users.yaml changed · synced by the local client', tone: 'sync' },
        { at: s[5] + S5.fixed, text: 'automatic scan · report changed · 100 / 100', tone: 'ok' },
        { at: s[5] + S5.commit, text: 'committed to main · score 100/100 (A)', tone: 'ok' },
    ],
    draw,
};

// ── State ─────────────────────────────────────────────────────
// Reaches the report, and the list half a second later
function foundAt(f: Frame, x: Finding): number {
    return f.s[0] + READ[x.item] + TRAVEL;
}

function landAt(f: Frame, x: Finding): number {
    return foundAt(f, x) + 0.05 + FLY;
}

function endAt(f: Frame, x: Finding): number {
    return f.s[x.end[0]] + x.end[1];
}

function statusOf(f: Frame, x: Finding): Status {
    if (f.T < foundAt(f, x)) return 'HIDDEN';
    if (f.T < endAt(f, x)) return 'OPEN';
    return x.reason ? 'SKIPPED' : 'FIXED';
}

function countStatus(f: Frame, status: Status): number {
    return FINDINGS.filter(x => statusOf(f, x) === status).length;
}

// 100 minus the weight of the open findings, moving smoothly : 0 before the first scan fills it
function scoreAt(f: Frame): number {
    let v = 100 * ramp(f.T, f.s[0] + S0.beam, 0.45, easeOut);
    for (const x of FINDINGS) {
        const on = ramp(f.T, foundAt(f, x), 0.45, easeOut);
        const off = ramp(f.T, endAt(f, x), 0.9, easeInOut);
        v -= WEIGHT[x.sev] * on * (1 - off);
    }
    return v;
}

function scoreText(f: Frame): string {
    return f.T < f.s[0] + S0.beam ? '–' : String(Math.round(scoreAt(f)));
}

interface Grade { letter: string; label: string; tone: Tone; }

function gradeOf(score: number): Grade {
    if (score >= 90) return { letter: 'A', label: 'Well protected', tone: 'ok' };
    if (score >= 75) return { letter: 'B', label: 'Good, a few gaps', tone: 'res' };
    if (score >= 60) return { letter: 'C', label: 'Needs attention', tone: 'warn' };
    if (score >= 40) return { letter: 'D', label: 'Data at risk', tone: 'c' };
    return { letter: 'F', label: 'Unprotected', tone: 'bad' };
}

// The color of the grade, blended across a boundary while the score moves
function scoreColor(k: Kit, score: number): string {
    for (const edge of [40, 60, 75, 90]) {
        if (Math.abs(score - edge) < 2) return mix(k.tone(gradeOf(edge - 0.01).tone), k.tone(gradeOf(edge).tone), (score - edge + 2) / 4);
    }
    return k.tone(gradeOf(score).tone);
}

// How much a scan is running : lights the wires
function scanning(f: Frame): number {
    let v = 0;
    for (const [step, t0, dur] of SWEEPS) {
        const start = f.s[step] + t0;
        v = Math.max(v, span(f.T, start, start + dur, 0.2, 0.3));
    }
    return v;
}

// The frame at the end of a step : the stage shows it while the next step fades in
function endOf(f: Frame, step: number): Frame {
    const T = f.s[step + 1] - 0.001;
    return { ...f, T, step, st: T - f.s[step] };
}

// ── Colors ────────────────────────────────────────────────────
function rgb(hex: string): [number, number, number] {
    const v = parseInt(hex.slice(1, 7), 16);
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

function mix(a: string, b: string, t: number): string {
    const x = rgb(a);
    const y = rgb(b);
    const k = clamp01(t);
    return `rgb(${Math.round(x[0] + (y[0] - x[0]) * k)}, ${Math.round(x[1] + (y[1] - x[1]) * k)}, ${Math.round(x[2] + (y[2] - x[2]) * k)})`;
}

function alpha(hex: string, a: number): string {
    const [r, g, b] = rgb(hex);
    return `rgba(${r}, ${g}, ${b}, ${a})`;
}

// ── Drawing ───────────────────────────────────────────────────
function draw(k: Kit, f: Frame): void {
    const L = f.compact ? COMPACT : WIDE;
    drawWires(k, f, L);
    drawAccount(k, f, L);
    drawCore(k, f, L);
    drawStage(k, f, L);
    drawFlights(k, f, L);
    drawBursts(k, f, L);
    drawPointer(k, f, L);
}

// ── Paths ─────────────────────────────────────────────────────
// From a line of the account to the edge of the radar
function inPath(L: Layout, id: ItemId): Pt[] {
    const it = L.items[id];
    const { cx, cy, r } = L.ring;
    const mx = it.x + it.w - 5;
    if (!L.compact) {
        const bus = L.account.x + L.account.w + 8;
        return [pt(mx, it.y), pt(bus, it.y), pt(bus, cy), pt(cx - r - 20, cy)];
    }
    const gutter = it.x < 190 ? 190 : L.account.x + L.account.w - 5;
    const bus = L.account.y + L.account.h + 8;
    return [pt(mx, it.y), pt(gutter, it.y), pt(gutter, bus), pt(cx, bus), pt(cx, cy - r - 20)];
}

// From the edge of the radar to a line of the list
function outPath(L: Layout, y: number): Pt[] {
    const { cx, cy, r } = L.ring;
    const S = L.stage;
    if (!L.compact) {
        const bus = S.x - 8;
        return [pt(cx + r + 20, cy), pt(bus, cy), pt(bus, y), pt(S.x + 14, y)];
    }
    const bus = S.y - 8;
    return [pt(cx, cy + r + 20), pt(cx, bus), pt(S.x + 5, bus), pt(S.x + 5, y), pt(S.x + 14, y)];
}

function drawWires(k: Kit, f: Frame, L: Layout): void {
    const a = ramp(f.T, f.s[0] + 0.1, 0.4);
    const lit = scanning(f);
    const { cx, cy } = L.ring;
    const A = L.account;
    const C = L.core;
    const S = L.stage;
    if (L.compact) {
        k.wire([pt(cx, A.y + A.h), pt(cx, C.y)], { flow: 'sync', active: lit, alpha: a });
        k.wire([pt(cx, C.y + C.h), pt(cx, S.y)], { flow: 'sync', active: lit, alpha: a });
        return;
    }
    const busL = A.x + A.w + 8;
    const ys = (Object.keys(L.items) as ItemId[]).map(id => L.items[id].y);
    k.wire([pt(busL, Math.min(...ys)), pt(busL, Math.max(...ys))], { alpha: a });
    for (const y of ys) k.wire([pt(A.x + A.w, y), pt(busL, y)], { alpha: a });
    k.wire([pt(busL, cy), pt(C.x, cy)], { flow: 'sync', active: lit, alpha: a });
    const busR = S.x - 8;
    const top = listTop(L) + rowH(L) / 2 - 2.5;
    k.wire([pt(C.x + C.w, cy), pt(busR, cy)], { flow: 'sync', active: lit, alpha: a });
    k.wire([pt(busR, top), pt(busR, top + rowH(L) * (FINDINGS.length - 1))], { alpha: a });
}

// ── Your account ──────────────────────────────────────────────
function drawAccount(k: Kit, f: Frame, L: Layout): void {
    const A = L.account;
    const c = L.compact;
    k.card(A.x, A.y, A.w, A.h, { title: 'Your account', icon: 'folder-tree', tone: 'info', tag: 'admin' });
    drawBeams(k, f, L);
    for (const label of L.labels) {
        const w = k.text(label.text, label.x, label.y, { size: 6.2, weight: 700, color: k.pal.muted });
        if (label.logo) {
            k.logo('postgresql', label.x + w + 8, label.y, 10);
            k.text('shop · main', label.x + w + 16, label.y, { size: 6.2, weight: 600, color: k.pal.faint, mono: true });
        }
    }
    (Object.keys(L.items) as ItemId[]).forEach(id => drawItem(k, f, L, id));
    if (c) return;
    // Below the lines : the database, and what the scan does with the code of the hooks
    k.db(A.x + 10, 306, A.w - 20, 40, 'postgresql', 'shop', { sub: 'PostgreSQL · main' });
    k.icon('code', A.x + 18, 368, 8, k.tone('write'));
    k.text('Pre-hooks are parsed as TypeScript', A.x + 28, 368, { size: 7, weight: 600, color: k.pal.muted });
    k.text('by the scan, never run.', A.x + 28, 380, { size: 7, weight: 600, color: k.pal.muted });
    k.icon('shield-halved', A.x + 18, 398, 8, k.tone('ok'));
    k.text('Nothing changes until you click.', A.x + 28, 398, { size: 7, weight: 600, color: k.pal.muted });
}

// The light of the scan going down the lines
function drawBeams(k: Kit, f: Frame, L: Layout): void {
    if (f.step !== 0) return;
    const t = f.T - f.s[0];
    const ctx = k.ctx;
    const color = k.tone('sync');
    for (const b of L.beams) {
        const first = b.keys[0][0];
        const last = b.keys[b.keys.length - 1][0];
        const a = span(t, first - 0.05, last + 0.2, 0.15, 0.25);
        if (a <= 0) continue;
        const y = keyed(b.keys, t);
        const base = ctx.globalAlpha;
        const grad = ctx.createLinearGradient(0, y - 30, 0, y);
        grad.addColorStop(0, alpha(color, 0));
        grad.addColorStop(1, alpha(color, k.pal.dark ? 0.2 : 0.14));
        ctx.globalAlpha = base * a;
        ctx.fillStyle = grad;
        ctx.fillRect(b.x, y - 30, b.w, 30);
        ctx.fillStyle = color;
        ctx.globalAlpha = base * a * 0.85;
        ctx.fillRect(b.x, y - 0.6, b.w, 1.2);
        ctx.globalAlpha = base;
        k.glow(b.x + 3, y, 9, color, a);
        k.glow(b.x + b.w - 3, y, 9, color, a);
    }
}

function keyed(keys: [number, number][], t: number): number {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
        const [t0, y0] = keys[i - 1];
        const [t1, y1] = keys[i];
        if (t <= t1) return lerp(y0, y1, (t - t0) / (t1 - t0));
    }
    return keys[keys.length - 1][1];
}

function drawItem(k: Kit, f: Frame, L: Layout, id: ItemId): void {
    const it = L.items[id];
    const T = f.T;
    const s = f.s;
    const c = L.compact;
    const pal = k.pal;
    const x = it.x;
    const y = it.y;
    const readAt = s[0] + READ[id];
    const finding = FINDINGS.find(o => o.item === id);
    const flagged = !!finding && T >= readAt && T < endAt(f, finding);
    // The line lights up when the scan reads it, and keeps the color of its finding until it is fixed
    const flash = pulse(T, readAt, 0.8) * (finding ? 1 : 0.8);
    const alarm = flagged ? (f.step === 1 && id === 'hooks' ? 0.75 + 0.25 * Math.sin(k.A * 5) : 0.5) : 0;
    const bg = Math.max(flash, alarm);
    if (bg > 0) {
        k.push(bg);
        k.rr(x - 5, y - 7.5, it.w + 3, 15, 5);
        k.ctx.fillStyle = k.tint(finding ? SEV_TONE[finding.sev] : 'sync');
        k.ctx.fill();
        k.pop();
    }
    const tx = x + 15;
    const max = it.w - 30;
    const muted = pal.muted;
    switch (id) {
        case 'group': {
            k.badge(x + 5, y, 12, 'users', 'cache');
            const w = k.text('Shop App', tx, y, { size: 8, weight: 700 });
            k.text('1 API user', tx + w + 5, y, { size: 6.6, color: muted });
            break;
        }
        case 'grants': {
            const revoked = finding ? ramp(T, endAt(f, finding), 0.4) : 0;
            let cx = tx;
            if (!c) {
                cx += k.chip(cx, y, 'orders', { plain: true, size: 6, h: 11, mono: true }) + 3;
                cx += k.chip(cx, y, 'products', { plain: true, size: 6, h: 11, mono: true }) + 3;
            }
            k.push(1 - 0.55 * revoked);
            const w = k.chip(cx, y, 'EXECUTE_PLAIN_QUERY', flagged ? { tone: 'c', size: 6, h: 11, mono: true } : { plain: true, size: 6, h: 11, mono: true });
            k.pop();
            if (revoked > 0) {
                k.ctx.strokeStyle = k.tone('bad');
                k.ctx.lineWidth = 1.1;
                k.ctx.beginPath();
                k.ctx.moveTo(cx + 3, y);
                k.ctx.lineTo(cx + 3 + (w - 6) * revoked, y);
                k.ctx.stroke();
            }
            if (c) k.text('orders, products', cx + w + 4, y, { size: 6.4, color: muted, max: x + it.w - 12 - (cx + w + 4) });
            break;
        }
        case 'apiuser': {
            k.badge(x + 5, y, 12, 'user', 'req');
            const w = k.text('shop_web', tx, y, { size: 7.4, weight: 600, mono: true });
            k.text('in Shop App', tx + w + 5, y, { size: 6.6, color: muted });
            break;
        }
        case 'provider': {
            k.badge(x + 5, y, 12, 'id-badge', 'b');
            const w = k.text('app_users', tx, y, { size: 7.4, weight: 600, mono: true });
            const changed = s.length > 5 && T >= s[5] + S5.sync;
            const glow = s.length > 5 ? pulse(T, s[5] + S5.sync, 1.2) : 0;
            if (glow > 0) {
                k.push(glow);
                k.rr(tx + w + 2, y - 6.5, 76, 13, 4);
                k.ctx.fillStyle = k.tint('ok');
                k.ctx.fill();
                k.pop();
            }
            k.text(changed ? 'customers · 7 days' : 'customers · 90 days', tx + w + 5, y, {
                size: 6.6, color: changed ? k.tone('ok') : flagged ? k.tone('warn') : muted, weight: changed || flagged ? 600 : 500, max: max - w,
            });
            break;
        }
        case 'hooks': {
            k.badge(x + 5, y, 12, 'code', 'write');
            const w = k.text('orders', tx, y, { size: 7.2, weight: 600, mono: true });
            const installed = ramp(T, s[2] + S2.installed, 0.35);
            if (installed <= 0) {
                k.text('no pre-hook', tx + w + 6, y, { size: 6.6, weight: flagged ? 700 : 500, color: flagged ? k.tone('bad') : muted });
            } else {
                k.push(installed);
                k.ctx.save();
                const cw = k.pillWidth('Row scope - orders', { size: 6, icon: 'check' });
                k.scaleAt(tx + w + 6 + cw / 2, y, k.pop01(installed, 0.4));
                k.chip(tx + w + 6, y, 'Row scope - orders', { tone: 'ok', size: 6, h: 11, icon: 'check' });
                k.ctx.restore();
                k.pop();
            }
            break;
        }
        case 'orders':
        case 'products':
        case 'customers': {
            k.icon('table', x + 5, y, 7, pal.faint);
            const w = k.text(id, tx - 2, y, { size: 7.2, weight: 600, mono: true });
            const extra = id === 'orders' ? 'customer_id' : id === 'products' ? 'name, price' : 'users of app_users';
            k.text(extra, tx + w + 3, y, { size: 6.4, color: muted, mono: id === 'orders', max: max - w });
            break;
        }
        case 'setting': {
            k.badge(x + 5, y, 12, 'sliders', 'info');
            const w = k.text('shop', tx, y, { size: 7.2, weight: 600, mono: true });
            k.text('token of app_users', tx + w + 5, y, { size: 6.6, color: muted, max: max - w });
            break;
        }
    }
    drawMark(k, f, L, id, finding);
}

// Right end of a line : not read yet, read and fine, a finding in its color, fixed, skipped
function drawMark(k: Kit, f: Frame, L: Layout, id: ItemId, finding: Finding | undefined): void {
    const it = L.items[id];
    const mx = it.x + it.w - 5;
    const y = it.y;
    const T = f.T;
    const readAt = f.s[0] + READ[id];
    if (T < readAt) {
        k.ctx.strokeStyle = k.pal.faint;
        k.ctx.lineWidth = 1;
        k.ctx.beginPath();
        k.ctx.arc(mx, y, 2.6, 0, Math.PI * 2);
        k.ctx.stroke();
        return;
    }
    if (finding && T < endAt(f, finding)) {
        const tone = k.tone(SEV_TONE[finding.sev]);
        k.glow(mx, y, 8 + 2 * Math.sin(k.A * 4 + y), tone, 0.9);
        k.dot(mx, y, 3, tone);
        return;
    }
    if (finding?.reason) {
        k.icon('forward', mx, y, 7, k.tone('warn'));
        return;
    }
    k.tick(mx, y, 8.5, ramp(T, finding ? endAt(f, finding) : readAt, 0.35), 'ok');
}

// ── The report : score, grade, severities, trend, automatic scans ──
function drawCore(k: Kit, f: Frame, L: Layout): void {
    const C = L.core;
    const score = scoreAt(f);
    const perfect = f.s.length > 5 ? ramp(f.T, f.s[5] + S5.fixed + 0.9, 0.6) : 0;
    k.core(C.x, C.y, C.w, C.h, { sub: 'security report', glow: perfect });
    drawRadar(k, f, L);
    drawScore(k, f, L, score);
    drawSide(k, f, L, score);
    drawAuto(k, f, L);
}

const OMEGA = Math.PI * 1.5; // turn of the radar : 0.75 per second

function sweepAngle(t: number): number {
    return -Math.PI / 2 + OMEGA * t;
}

// A finding shows on the radar where the sweep of the first scan is when it arrives
function blipAngle(x: Finding): number {
    return sweepAngle(READ[x.item] + TRAVEL - S0.beam);
}

function drawRadar(k: Kit, f: Frame, L: Layout): void {
    const { cx, cy, r } = L.ring;
    const r1 = r + 9;
    const r2 = r + 21;
    const ctx = k.ctx;
    const base = ctx.globalAlpha;
    const a = ramp(f.T, f.s[0] + 0.1, 0.4);
    // The dial
    ctx.globalAlpha = base * a;
    ctx.strokeStyle = k.pal.trace;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, r2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = base * a * 0.55;
    ctx.beginPath();
    ctx.arc(cx, cy, r1, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i < 60; i++) {
        const ang = (i / 60) * Math.PI * 2;
        const len = i % 5 === 0 ? 4 : 1.8;
        ctx.moveTo(cx + Math.cos(ang) * r2, cy + Math.sin(ang) * r2);
        ctx.lineTo(cx + Math.cos(ang) * (r2 - len), cy + Math.sin(ang) * (r2 - len));
    }
    ctx.stroke();
    ctx.globalAlpha = base;
    // The sweeps of the scans
    for (const [step, t0, dur] of SWEEPS) {
        const start = f.s[step] + t0;
        if (f.T < start || f.T > start + dur + 0.35) continue;
        wedge(k, cx, cy, r1 - 1, r2 + 1, sweepAngle(f.T - start), span(f.T, start, start + dur + 0.35, 0.15, 0.35));
    }
    // Findings : a blip in the color of the severity, green once fixed, then gone
    for (const x of FINDINGS) {
        const at = foundAt(f, x);
        if (f.T < at) continue;
        const end = endAt(f, x);
        const gone = ramp(f.T, end + 0.3, 1);
        if (gone >= 1) continue;
        const tone: Tone = f.T < end ? SEV_TONE[x.sev] : x.reason ? 'warn' : 'ok';
        const ang = blipAngle(x);
        const rr = (r1 + r2) / 2;
        const px = cx + Math.cos(ang) * rr;
        const py = cy + Math.sin(ang) * rr;
        const color = k.tone(tone);
        k.push(1 - gone);
        k.glow(px, py, 10, color, 0.9);
        k.dot(px, py, 2.7, color);
        const age = f.T - at;
        if (age < 1) {
            ctx.globalAlpha = base * (1 - gone) * (1 - age);
            ctx.strokeStyle = color;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(px, py, 3 + 11 * easeOut(age), 0, Math.PI * 2);
            ctx.stroke();
        }
        k.pop();
    }
}

// The sweep : a bright edge and a fading trail, in the band of the dial
function wedge(k: Kit, cx: number, cy: number, r1: number, r2: number, a: number, alphaK: number): void {
    const ctx = k.ctx;
    const base = ctx.globalAlpha;
    const color = k.tone('sync');
    const trail = 1.35;
    const strength = k.pal.dark ? 0.42 : 0.3;
    if (typeof ctx.createConicGradient === 'function') {
        const grad = ctx.createConicGradient(a - trail, cx, cy);
        const end = trail / (Math.PI * 2);
        grad.addColorStop(0, alpha(color, 0));
        grad.addColorStop(end, alpha(color, strength));
        grad.addColorStop(Math.min(1, end + 0.001), alpha(color, 0));
        grad.addColorStop(1, alpha(color, 0));
        ctx.globalAlpha = base * alphaK;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, r2, a - trail, a);
        ctx.arc(cx, cy, r1, a, a - trail, true);
        ctx.closePath();
        ctx.fill();
    } else {
        ctx.fillStyle = color;
        const n = 14;
        for (let i = 0; i < n; i++) {
            const a1 = a - (i / n) * trail;
            const a0 = a - ((i + 1) / n) * trail;
            ctx.globalAlpha = base * alphaK * strength * Math.pow(1 - i / n, 1.5);
            ctx.beginPath();
            ctx.arc(cx, cy, r2, a0, a1);
            ctx.arc(cx, cy, r1, a1, a0, true);
            ctx.closePath();
            ctx.fill();
        }
    }
    ctx.globalAlpha = base * alphaK;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
    ctx.stroke();
    ctx.globalAlpha = base;
    k.glow(cx + Math.cos(a) * (r1 + r2) / 2, cy + Math.sin(a) * (r1 + r2) / 2, 12, color, alphaK);
}

// The score in its ring, in the color of its grade
function drawScore(k: Kit, f: Frame, L: Layout, score: number): void {
    const { cx, cy, r } = L.ring;
    const ctx = k.ctx;
    const pal = k.pal;
    const lw = L.compact ? 8 : 9;
    const base = ctx.globalAlpha;
    ctx.lineWidth = lw;
    ctx.strokeStyle = pal.track;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    const started = f.T >= f.s[0] + S0.beam;
    if (!started) {
        k.icon('magnifying-glass', cx, cy - 5, 15, pal.faint);
        k.text('not scanned', cx, cy + 14, { size: 7, weight: 600, color: pal.faint, align: 'center' });
        return;
    }
    const color = scoreColor(k, score);
    if (score > 0.3) {
        const a0 = -Math.PI / 2;
        const a1 = a0 + Math.PI * 2 * Math.min(score, 100) / 100;
        ctx.strokeStyle = color;
        ctx.globalAlpha = base * (pal.dark ? 0.22 : 0.14);
        ctx.lineWidth = lw + 8;
        ctx.beginPath();
        ctx.arc(cx, cy, r, a0, a1);
        ctx.stroke();
        ctx.globalAlpha = base;
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.arc(cx, cy, r, a0, a1);
        ctx.stroke();
        k.glow(cx + Math.cos(a1) * r, cy + Math.sin(a1) * r, 11, color, 0.9);
        k.dot(cx + Math.cos(a1) * r, cy + Math.sin(a1) * r, lw * 0.24, '#ffffff');
    }
    // A fix : a wave of the new color around the ring
    for (const x of FINDINGS) {
        const age = f.T - endAt(f, x);
        if (age < 0 || age > 0.9) continue;
        ctx.globalAlpha = base * (1 - age / 0.9) * 0.7;
        ctx.strokeStyle = k.tone(x.reason ? 'warn' : 'ok');
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, r - lw / 2 - 3 - 10 * easeOut(age / 0.9), 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = base;
    }
    const scanned = f.T >= f.s[0] + S0.done;
    const shown = Math.round(score);
    k.text(String(shown), cx, cy - 5, { size: L.compact ? 22 : 25, weight: 800, color, align: 'center' });
    k.text(scanned ? `grade ${gradeOf(shown).letter}` : 'scanning', cx, cy + 14, {
        size: 7.4, weight: 700, color: scanned ? color : pal.muted, align: 'center',
    });
}

// Grade, open findings by severity, the score after every scan
function drawSide(k: Kit, f: Frame, L: Layout, score: number): void {
    const b = L.side;
    const c = L.compact;
    const T = f.T;
    const s = f.s;
    const pal = k.pal;
    const ctx = k.ctx;
    const mid = c ? b.x : L.ring.cx;
    const align: CanvasTextAlign = c ? 'left' : 'center';
    // Grade
    const ly = b.y + 6;
    if (T < s[0] + S0.done) {
        if (T >= s[0] + S0.beam) {
            const w = k.measure('reading the account…', 8.4, 600);
            const sx = c ? b.x + 6 : mid - w / 2 - 6;
            k.spinner(sx, ly, 3.6, 'sync');
            k.text('reading the account…', sx + 8, ly, { size: 8.4, weight: 600, color: pal.muted });
        }
    } else {
        const g = gradeOf(Math.round(score));
        k.push(ramp(T, s[0] + S0.done, 0.35));
        const w = k.measure(g.label, 9.6, 700);
        const dx = c ? b.x : mid - w / 2 - 5;
        k.dot(dx + 3, ly, 3, scoreColor(k, score));
        k.text(g.label, dx + 10, ly, { size: 9.6, weight: 700, color: pal.text });
        k.pop();
    }
    // Open findings by severity
    const gy = b.y + 18;
    const ch = 27;
    const gap = 4;
    const cw = (b.w - gap * 4) / 5;
    SEVERITIES.forEach((sev, i) => {
        const n = FINDINGS.filter(x => x.sev === sev && statusOf(f, x) === 'OPEN').length;
        const x0 = b.x + i * (cw + gap);
        const tone = SEV_TONE[sev];
        k.rr(x0, gy, cw, ch, 6);
        ctx.fillStyle = n ? k.tint(tone) : pal.row;
        ctx.fill();
        ctx.strokeStyle = n ? alpha(k.tone(tone), 0.45) : pal.rowEdge;
        ctx.lineWidth = 1;
        ctx.stroke();
        k.text(String(n), x0 + cw / 2, gy + 10, { size: 10.5, weight: 800, color: n ? k.tone(tone) : pal.faint, align: 'center' });
        k.text(sev, x0 + cw / 2, gy + 21, { size: 5.3, weight: 700, color: pal.muted, align: 'center', max: cw - 3 });
        // Its count changed : a ring
        let last = -1;
        for (const x of FINDINGS) {
            if (x.sev !== sev) continue;
            for (const t of [foundAt(f, x), endAt(f, x)]) if (t <= T && t > last) last = t;
        }
        if (last >= 0) k.ring(x0, gy, cw, ch, T - last, tone, { dur: 0.6, grow: 3, r: 6 });
    });
    // Score after each scan
    const ty = gy + ch + 12;
    const bars = TREND.filter(([step, t]) => T >= s[step] + t);
    const bw = 9;
    const bg = 4.5;
    const full = TREND.length * bw + (TREND.length - 1) * bg;
    const bx = c ? b.x + 72 : mid - full / 2;
    const bottom = ty + 25;
    k.text(c ? 'score, scan by scan' : 'score, scan after scan', c ? b.x : mid, c ? bottom - 6 : ty - 1, {
        size: 6.2, weight: 600, color: pal.faint, align,
    });
    const top0 = c ? ty : ty + 5;
    ctx.strokeStyle = pal.rowEdge;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(bx - 3, bottom + 0.5);
    ctx.lineTo(bx + full + 3, bottom + 0.5);
    ctx.stroke();
    bars.forEach(([step, t, value], i) => {
        const at = s[step] + t;
        const grow = easeOutBack(clamp01((T - at) / 0.4));
        const h = (3 + (bottom - top0 - 3) * value / 100) * grow;
        const x0 = bx + i * (bw + bg);
        const color = scoreColor(k, value);
        k.rr(x0, bottom - h, bw, h, 2.5);
        ctx.fillStyle = color;
        ctx.fill();
        if (i === bars.length - 1) k.glow(x0 + bw / 2, bottom - h, 10, color, 1 - ramp(T, at + 0.6, 1));
    });
}

// Automatic scans : the local client, what the last cycle did, the pace
function drawAuto(k: Kit, f: Frame, L: Layout): void {
    const b = L.auto;
    const c = L.compact;
    const T = f.T;
    const s = f.s;
    const pal = k.pal;
    const ctx = k.ctx;
    const t5 = s.length > 5 ? T - s[5] : -1;
    const lit = f.step === 5 ? ramp(T, s[5], 0.4) : 0;
    k.rr(b.x, b.y, b.w, b.h, 8);
    ctx.fillStyle = pal.node;
    ctx.fill();
    k.push(0.5 + 0.5 * lit);
    ctx.fillStyle = k.tint('sync');
    ctx.fill();
    k.pop();
    ctx.strokeStyle = lit > 0 ? alpha(k.tone('sync'), 0.3 + 0.5 * lit) : pal.rowEdge;
    ctx.lineWidth = 1;
    ctx.stroke();
    const x = b.x + 9;
    const hy = b.y + (c ? 11 : 13);
    k.icon('robot', x + 4, hy, 8.5, k.tone('sync'));
    k.text('Automatic scans', x + 14, hy, { size: 8.2, weight: 700 });
    // The local client : connected, the dot breathes
    const live = 0.5 + 0.5 * Math.sin(k.A * 3);
    k.glow(b.x + b.w - 12, hy, 7 + 3 * live, k.tone('ok'), 0.9);
    k.dot(b.x + b.w - 12, hy, 2.8, k.tone('ok'));
    const l1 = hy + (c ? 15 : 17);
    const l2 = l1 + (c ? 13 : 15);
    const l3 = l2 + (c ? 13 : 15);
    k.icon('laptop-code', x + 4, l1, 7.5, pal.muted);
    k.text('local client connected', x + 14, l1, { size: 7, weight: 600, color: pal.muted });
    // What the last cycle did
    let text = T >= s[0] + S0.done ? 'last scan 0.3 s · the next one in 1 min' : 'scans on its own while you work';
    let tone: Tone | null = null;
    let icon = 'clock';
    if (t5 >= 0) {
        if (t5 < S5.sync) {
            text = 'inputs unchanged · nothing to scan';
            icon = 'circle-check';
        } else if (t5 < S5.fixed) {
            text = 'inputs changed · scanning…';
            tone = 'sync';
            icon = '';
        } else if (t5 < S5.commit) {
            text = 'report changed · saved';
            tone = 'ok';
            icon = 'floppy-disk';
        } else if (t5 < S5.next) {
            text = 'committed · pushed to main';
            tone = 'ok';
            icon = 'code-commit';
        } else {
            text = 'next scan in 1 min at the earliest';
            icon = 'clock';
        }
    }
    if (icon) k.icon(icon, x + 4, l2, 7.5, tone ? k.tone(tone) : pal.muted);
    else k.spinner(x + 4, l2, 3.2, 'sync');
    k.text(text, x + 14, l2, { size: 7, weight: tone ? 700 : 600, color: tone ? k.tone(tone) : pal.text, max: b.w - 26 });
    // The pace : 100 times the last scan, 1 to 30 minutes. Only the folder of the report is committed.
    k.text('pace : 100 × the last scan, 1 to 30 min', x, l3, { size: 6.4, weight: 500, color: pal.faint, max: b.w - 18 });
    if (!c) k.text('commits src/api_security_report/ only', x, l3 + 13, { size: 6.4, weight: 500, color: pal.faint, max: b.w - 18 });
}

// ── The stage : the findings, the proof, the fix, the repository ──
const HEADS: [string, string, Tone][] = [
    ['Findings', 'list-check', 'bad'],
    ['How it is exploited', 'user-secret', 'bad'],
    ['Add a row scoping pre-hook', 'wand-magic-sparkles', 'write'],
    ['After the fix', 'circle-check', 'ok'],
    ['Findings', 'list-check', 'info'],
    ['In your repository', 'code-branch', 'sync'],
];

function inner(L: Layout): Box {
    const S = L.stage;
    return { x: S.x + 10, y: S.y + 38, w: S.w - 20, h: S.h - 46 };
}

function drawStage(k: Kit, f: Frame, L: Layout): void {
    const S = L.stage;
    k.card(S.x, S.y, S.w, S.h, {});
    // A new step fades in over the end of the one before
    const fadeIn = f.step > 0 ? ramp(f.T, f.s[f.step], 0.4) : 1;
    if (fadeIn < 1) {
        k.push(1 - fadeIn);
        stageContent(k, endOf(f, f.step - 1), L);
        k.pop();
    }
    k.push(fadeIn);
    stageContent(k, f, L);
    k.pop();
}

function stageContent(k: Kit, f: Frame, L: Layout): void {
    const S = L.stage;
    const [title, icon, tone] = HEADS[f.step];
    const open = countStatus(f, 'OPEN');
    const tag = f.step === 0 || f.step === 4 ? `${open} open` : f.step === 5 ? 'git' : 'orders';
    k.cardHead(S.x, S.y, S.w, { title, icon, tone, tag });
    switch (f.step) {
        case 0: drawList(k, f, L, false); break;
        case 1: drawExploit(k, f, L); break;
        case 2: drawFix(k, f, L); break;
        case 3: drawProof(k, f, L); break;
        case 4: drawList(k, f, L, true); break;
        default: drawRepo(k, f, L); break;
    }
}

// ── Findings ──────────────────────────────────────────────────
function rowH(L: Layout): number {
    return L.compact ? 38 : 40;
}

function listTop(L: Layout): number {
    return inner(L).y + 2;
}

const BY_SEVERITY = (a: Finding, b: Finding) => SEVERITIES.indexOf(a.sev) - SEVERITIES.indexOf(b.sev) || READ[a.item] - READ[b.item];

function listed(f: Frame, T: number): Finding[] {
    return FINDINGS.filter(x => T >= landAt(f, x)).sort(BY_SEVERITY);
}

// Place of a row : the rows are sorted by severity, a new row pushes the ones below it down
function slotOf(f: Frame, x: Finding): number {
    const lands = FINDINGS.map(o => landAt(f, o)).filter(t => t <= f.T);
    const now = listed(f, f.T).indexOf(x);
    if (!lands.length) return now;
    const last = Math.max(...lands);
    const before = listed(f, last - 1e-4).indexOf(x);
    return before < 0 ? now : lerp(before, now, ramp(f.T, last, 0.35));
}

// Extra height of a row while its action is shown, in the step "Fix or skip"
function expandOf(f: Frame, x: Finding): number {
    if (f.step !== 4 || !(x.id in S4)) return 0;
    const a = S4[x.id as keyof typeof S4];
    const t = f.T - f.s[4];
    return (x.reason ? 46 : 22) * easeInOut(clamp01((t - a.open) / 0.3)) * (1 - easeInOut(clamp01((t - a.close) / 0.3)));
}

// Top of each row in the step "Fix or skip", the actions pushing the rows below them
function actionRows(f: Frame, L: Layout): { x: Finding; y: number; extra: number }[] {
    let y = listTop(L);
    return FINDINGS.slice().sort(BY_SEVERITY).map(x => {
        const extra = expandOf(f, x);
        const row = { x, y, extra };
        y += rowH(L) + extra;
        return row;
    });
}

function drawList(k: Kit, f: Frame, L: Layout, actions: boolean): void {
    const b = inner(L);
    const T = f.T;
    const rh = rowH(L);
    if (!actions && T < landAt(f, FINDINGS[1])) {
        k.push(1 - ramp(T, landAt(f, FINDINGS[1]) - 0.3, 0.3));
        k.text('What the scan finds lands here, the worst first.', b.x + 2, b.y + 12, { size: 7.4, weight: 600, color: k.pal.faint, max: b.w });
        k.pop();
    }
    let py = listTop(L) + FINDINGS.length * rh + 6;
    if (actions) {
        const rows = actionRows(f, L);
        for (const row of rows) drawRow(k, f, L, row.x, b.x, row.y, b.w, 1, row.extra);
        const last = rows[rows.length - 1];
        py = last.y + rh + last.extra + 6;
    } else {
        for (const x of listed(f, T)) {
            const a = ramp(T, landAt(f, x) - 0.08, 0.3);
            drawRow(k, f, L, x, b.x + (1 - a) * 14, listTop(L) + slotOf(f, x) * rh, b.w, a, 0);
        }
    }
    drawPoints(k, f, L, py);
    if (!actions) drawScope(k, f, L, py + 60);
}

// What the scan went through, as report.md lists it
function drawScope(k: Kit, f: Frame, L: Layout, y: number): void {
    const b = inner(L);
    const a = ramp(f.T, f.s[0] + S0.done, 0.4);
    if (a <= 0 || y + 40 > b.y + b.h) return;
    k.push(a);
    k.text('Scope', b.x + 1, y, { size: 7, weight: 700, color: k.pal.muted });
    const lines = ['Instances : shop (POSTGRESQL)', 'Databases : 1, collections : 3', 'Groups : 1, API users : 1, auth providers : 1'];
    lines.forEach((line, i) => k.text(`- ${line}`, b.x + 1, y + 13 + i * 11, { size: 6.2, mono: true, color: k.pal.muted, max: b.w - 2 }));
    k.pop();
}

function drawRow(k: Kit, f: Frame, L: Layout, x: Finding, rx: number, ry: number, rw: number, a: number, extra: number): void {
    if (a <= 0) return;
    const T = f.T;
    const pal = k.pal;
    const ctx = k.ctx;
    const c = L.compact;
    const st = statusOf(f, x);
    const done = st === 'FIXED' || st === 'SKIPPED';
    const tone = SEV_TONE[x.sev];
    const h = rowH(L) - 5 + extra;
    const picked = x.id === 'orders' && f.step === 0 ? ramp(T, f.s[0] + S0.pick, 0.25) : 0;
    k.push(a);
    k.rr(rx, ry, rw, h, 7);
    ctx.fillStyle = pal.node;
    ctx.fill();
    if (picked > 0) {
        const base = ctx.globalAlpha;
        ctx.globalAlpha = base * picked;
        ctx.fillStyle = k.tint(tone);
        ctx.fill();
        ctx.globalAlpha = base;
    }
    ctx.strokeStyle = picked > 0.5 ? alpha(k.tone(tone), 0.7) : pal.rowEdge;
    ctx.lineWidth = picked > 0.5 ? 1.3 : 1;
    ctx.stroke();
    // Its color on the left : the severity, green once fixed, amber once skipped
    ctx.fillStyle = k.tone(st === 'FIXED' ? 'ok' : st === 'SKIPPED' ? 'warn' : tone);
    k.rr(rx + 3, ry + 6, 2.6, rowH(L) - 17, 1.3);
    ctx.fill();
    // Severity, target, status
    const l1 = ry + 11;
    k.push(done ? 0.55 : 1);
    const pw = k.chip(rx + 10, l1, x.sev, { tone, solid: true, size: 5.8, h: 10.5, weight: 700 });
    k.pop();
    let right = rx + rw - 8;
    if (done) {
        const pop = k.pop01(ramp(T, endAt(f, x), 0.35), 0.5);
        const label = st === 'FIXED' ? 'fixed' : 'skipped';
        const o = { tone: (st === 'FIXED' ? 'ok' : 'warn') as Tone, icon: st === 'FIXED' ? 'check' : 'forward', size: 6, h: 11 };
        const w = k.pillWidth(label, o);
        ctx.save();
        k.scaleAt(right - w / 2, l1, pop);
        k.chip(right - w, l1, label, o);
        ctx.restore();
        right -= w + 5;
    }
    k.text(x.target, rx + 15 + pw, l1, { size: 6.4, mono: true, color: pal.muted, max: right - (rx + 15 + pw) });
    // Title
    const l2 = ry + 24.5;
    const size = c ? 7.6 : 7.7;
    const tw = k.text(x.title, rx + 10, l2, { size, weight: 600, color: done ? pal.muted : pal.text, max: rw - 18 });
    if (st === 'FIXED') {
        const strike = ramp(T, endAt(f, x), 0.4);
        ctx.strokeStyle = alpha(k.tone('ok'), 0.8);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(rx + 10, l2 + 0.5);
        ctx.lineTo(rx + 10 + tw * strike, l2 + 0.5);
        ctx.stroke();
    }
    if (extra > 1) drawRowAction(k, f, L, x, rx, ry + rowH(L) - 8, rw, extra);
    k.pop();
}

// The action of a row : a button, or a reason and the button that skips
function drawRowAction(k: Kit, f: Frame, L: Layout, x: Finding, rx: number, y: number, rw: number, extra: number): void {
    if (!(x.id in S4)) return;
    const a = S4[x.id as keyof typeof S4];
    const T = f.T;
    const t = T - f.s[4];
    const pal = k.pal;
    const ctx = k.ctx;
    const full = x.reason ? 46 : 22;
    k.push(clamp01(extra / full) * clamp01((extra - 6) / 8));
    const pressed = pulse(T, f.s[4] + a.press, 0.25);
    const busy = t >= a.press && t < a.end;
    if (!x.reason) {
        const label = x.action ?? '';
        const o = { tone: 'req' as Tone, solid: true, icon: 'wand-magic-sparkles', size: 6.8, h: 14 };
        const w = k.pillWidth(label, o);
        const cy = y + 10;
        ctx.save();
        k.scaleAt(rx + 10 + w / 2, cy, 1 - 0.08 * pressed);
        k.chip(rx + 10, cy, label, o);
        ctx.restore();
        k.ring(rx + 10, cy - 7, w, 14, T - (f.s[4] + a.press), 'req', { dur: 0.5, grow: 4, r: 7 });
        if (busy) {
            k.spinner(rx + 18 + w, cy, 3.2, 'info');
            k.text('applying and scanning again…', rx + 25 + w, cy, { size: 6.4, color: pal.muted, max: rw - w - 32 });
        }
    } else {
        // Why is this acceptable ? The reason, typed, then "Skip the finding"
        const iy = y + 8;
        k.text('Why is this acceptable ?', rx + 10, iy, { size: 6.2, weight: 700, color: pal.muted });
        const boxY = iy + 5;
        const boxW = rw - 20;
        k.rr(rx + 10, boxY, boxW, 13, 4);
        ctx.fillStyle = pal.tab;
        ctx.fill();
        ctx.strokeStyle = alpha(k.tone('warn'), 0.55);
        ctx.lineWidth = 1;
        ctx.stroke();
        const reason = x.reason ?? '';
        const n = typed(T, f.s[4] + a.open + 0.35, 42, reason.length);
        const tw = k.text(reason.slice(0, n), rx + 14, boxY + 6.5, { size: 6.2, weight: 500, color: pal.text, max: boxW - 8 });
        if (n < reason.length) k.caret(rx + 15 + tw, boxY + 6.5, 8, k.tone('warn'));
        const label = x.action ?? '';
        const o = { tone: 'warn' as Tone, solid: true, icon: 'forward', size: 6.4, h: 13 };
        const w = k.pillWidth(label, o);
        const cy = boxY + 23;
        ctx.save();
        k.scaleAt(rx + 10 + w / 2, cy, 1 - 0.08 * pressed);
        k.chip(rx + 10, cy, label, o);
        ctx.restore();
        k.ring(rx + 10, cy - 6.5, w, 13, T - (f.s[4] + a.press), 'warn', { dur: 0.5, grow: 4, r: 6.5 });
        if (busy) {
            k.spinner(rx + 18 + w, cy, 3.2, 'warn');
            k.text('skipping and scanning again…', rx + 25 + w, cy, { size: 6.4, color: pal.muted, max: rw - w - 32 });
        } else {
            k.text('leaves the score · the reason goes to git', rx + 16 + w, cy, { size: 6.2, color: pal.faint, max: rw - w - 24 });
        }
    }
    k.pop();
}

// The score as a bar : what is left, and a piece in the color of every open finding
function drawPoints(k: Kit, f: Frame, L: Layout, y: number): void {
    const b = inner(L);
    const T = f.T;
    const pal = k.pal;
    const ctx = k.ctx;
    if (T < f.s[0] + S0.beam) return;
    k.push(ramp(T, f.s[0] + S0.beam, 0.4));
    k.text('Score = 100 minus the points of the open findings', b.x + 1, y, { size: 7, weight: 600, color: pal.muted, max: b.w });
    const by = y + 8;
    const bh = 9;
    const score = scoreAt(f);
    ctx.save();
    k.rr(b.x, by, b.w, bh, bh / 2);
    ctx.fillStyle = pal.track;
    ctx.fill();
    ctx.clip();
    // What is left in a light shade of the grade, what the findings take in their own solid colors
    ctx.fillStyle = scoreColor(k, score);
    ctx.globalAlpha *= 0.5;
    ctx.fillRect(b.x, by, (b.w * score) / 100, bh);
    ctx.globalAlpha *= 2;
    let xr = b.x + b.w;
    for (const x of FINDINGS.slice().sort(BY_SEVERITY).reverse()) {
        const on = ramp(T, foundAt(f, x), 0.45, easeOut) * (1 - ramp(T, endAt(f, x), 0.9, easeInOut));
        const w = (b.w * WEIGHT[x.sev] * on) / 100;
        if (w < 0.4) continue;
        xr -= w;
        ctx.fillStyle = k.tone(SEV_TONE[x.sev]);
        ctx.fillRect(xr + 0.6, by, w - 1.2, bh);
    }
    ctx.restore();
    // 100 − 20 − 10 … = score, from the open findings
    const open = FINDINGS.filter(x => statusOf(f, x) === 'OPEN').sort(BY_SEVERITY);
    const ey = by + bh + 11;
    let x = b.x + 1;
    x += k.text('100', x, ey, { size: 7.4, weight: 700, mono: true, color: pal.text });
    for (const o of open) {
        x += k.text(` − ${WEIGHT[o.sev]}`, x, ey, { size: 7.4, weight: 700, mono: true, color: k.tone(SEV_TONE[o.sev]) });
    }
    k.text(` = ${Math.round(score)}`, x, ey, { size: 7.4, weight: 700, mono: true, color: scoreColor(k, score) });
    k.text('critical 20 · high 10 · medium 4 · low 1 · skipped and fixed 0', b.x + 1, ey + 12, {
        size: 6.2, weight: 600, color: pal.faint, max: b.w - 2,
    });
    k.pop();
}

// ── The leak : alice reads the orders of everyone ──
function whoLine(k: Kit, L: Layout, y: number, note: string, noteTone: Tone | null): void {
    const b = inner(L);
    k.badge(b.x + 7, y, 14, 'user', 'b', true);
    const w = k.text('alice', b.x + 18, y, { size: 8.4, weight: 700, color: k.tone('b') });
    k.text(note, b.x + 23 + w, y, {
        size: 6.8, weight: noteTone ? 700 : 500, color: noteTone ? k.tone(noteTone) : k.pal.muted, max: b.w - 30 - w,
    });
}

type GateState = 'idle' | 'checking' | 'ok' | 'open' | 'refused';

// One of the two gates of a request : the API gate (groups) or the row gate (pre-hooks)
function gate(k: Kit, x: number, y: number, w: number, h: number, title: string, text: string, icon: string, state: GateState): void {
    const ctx = k.ctx;
    const pal = k.pal;
    const tone: Tone = state === 'ok' ? 'ok' : state === 'open' || state === 'refused' ? 'bad' : state === 'checking' ? 'info' : 'info';
    const on = state !== 'idle';
    k.rr(x, y, w, h, 8);
    ctx.fillStyle = pal.node;
    ctx.fill();
    if (on) {
        ctx.fillStyle = k.tint(tone);
        ctx.fill();
    }
    ctx.strokeStyle = on ? alpha(k.tone(tone), 0.7) : pal.rowEdge;
    ctx.lineWidth = on ? 1.3 : 1;
    ctx.stroke();
    const badgeIcon = state === 'open' ? 'lock-open' : state === 'refused' ? 'ban' : icon;
    k.badge(x + 15, y + h / 2, 20, badgeIcon, tone, state === 'ok' || state === 'refused' || state === 'open');
    k.text(title, x + 29, y + h / 2 - 7, { size: 7.8, weight: 700, color: pal.text, max: w - 44 });
    k.text(text, x + 29, y + h / 2 + 6, { size: 6.4, weight: 600, color: on && tone !== 'info' ? k.tone(tone) : pal.muted, max: w - 34 });
    if (state === 'checking') k.spinner(x + w - 10, y + 10, 3.4, 'info');
}

// The table in the database, the rows the query matched lit
function ordersTable(k: Kit, L: Layout, x: number, y: number, rows: TableRow[]): number {
    const b = inner(L);
    const cols: TableCol[] = L.compact
        ? [{ label: 'id', w: 70, mono: true }, { label: 'customer_id', w: 160, mono: true }, { label: 'total', w: b.w - 230, align: 'right', mono: true }]
        : [{ label: 'id', w: 46, mono: true }, { label: 'customer_id', w: 110, mono: true }, { label: 'total', w: b.w - 156, align: 'right', mono: true }];
    return k.table(x, y, cols, rows, { rowH: 14, headH: 12, size: 7 });
}

function drawExploit(k: Kit, f: Frame, L: Layout): void {
    const b = inner(L);
    const T = f.T;
    const t = T - f.s[1];
    const pal = k.pal;
    const y0 = b.y + 6;
    const leaked = t >= S1.leak;
    k.push(ramp(t, S1.show, 0.3));
    whoLine(k, L, y0, leaked ? 'got 3 orders of other customers' : 'customer 17 · token of app_users', leaked ? 'bad' : null);
    if (leaked) k.ring(b.x, y0 - 7, 14, 14, t - S1.leak, 'bad', { dur: 0.8, grow: 6, r: 7 });
    const y1 = y0 + 18;
    k.request(b.x, y1, 'GET', '…/shop/main/orders?limit=1000', { size: 7, max: b.w });
    k.pop();
    // The two identities of the request
    const y2 = y1 + 18;
    const y3 = y2 + 15;
    k.push(ramp(t, S1.headers, 0.3));
    k.header(b.x, y2, 'x-am-authorization', 'shop_web', { size: 6.4, tone: 'req' });
    k.header(b.x, y3, 'x-am-user-authorization', 'alice', { size: 6.4, tone: 'b' });
    k.pop();
    // The gates
    const gy = y3 + 13;
    const gh = 36;
    const gw = (b.w - 8) / 2;
    k.push(ramp(t, S1.headers + 0.15, 0.3));
    const apiState: GateState = t >= S1.apiGate ? 'ok' : t >= S1.send + 0.2 ? 'checking' : 'idle';
    const rowState: GateState = t >= S1.rowGate ? 'open' : t >= S1.apiGate ? 'checking' : 'idle';
    gate(k, b.x, gy, gw, gh, 'API gate', t >= S1.apiGate ? 'Shop App allows get-all' : 'groups of shop_web', 'shield-halved', apiState);
    gate(k, b.x + gw + 8, gy, gw, gh, 'Row gate', t >= S1.rowGate ? 'no pre-hook reads alice' : 'pre-hooks of orders', 'user-shield', rowState);
    k.pop();
    k.tick(b.x + gw - 9, gy + 9, 9, ramp(t, S1.apiGate, 0.3), 'ok');
    // The request on its way : to the gates, through them, to the table
    k.flight([pt(b.x - 5, y1), pt(b.x - 5, gy + gh / 2), pt(b.x + 4, gy + gh / 2)], T, f.s[1] + S1.send, 0.35, 'req');
    k.flight([pt(b.x + gw - 4, gy + gh / 2), pt(b.x + gw + 12, gy + gh / 2)], T, f.s[1] + S1.apiGate + 0.1, 0.3, 'req');
    const qx = b.x + gw + 8 + gw / 2;
    // The answer
    const sy = gy + gh + 13;
    const ty = sy + 10;
    k.flight([pt(qx, gy + gh), pt(qx, ty)], T, f.s[1] + S1.query, 0.3, 'bad');
    k.push(ramp(t, S1.rows, 0.3));
    const sw = k.status(b.x, sy, 200, { size: 7 });
    k.text('5 rows · 3 of them belong to other customers', b.x + sw + 5, sy, { size: 6.6, weight: 600, color: k.tone('bad'), max: b.w - sw - 6 });
    k.pop();
    const rows: TableRow[] = ORDERS.map((o, i) => ({
        cells: [o.id, o.owner, o.total],
        alpha: ramp(t, S1.rows + 0.1 + i * 0.1, 0.2),
        tone: o.hers ? 'ok' : 'bad',
        glow: o.hers ? 0.55 : ramp(t, S1.rows + 0.5, 0.4),
        cellTone: [null, o.hers ? 'ok' : 'bad', null],
    }));
    k.push(ramp(t, S1.rows - 0.1, 0.3));
    const th = ordersTable(k, L, b.x, ty, rows);
    k.pop();
    // Every row goes back to alice, the ones of the others too
    ORDERS.forEach((o, i) => {
        const ry = ty + 12 + i * 14 + 7;
        k.flight([pt(b.x + b.w - 4, ry), pt(b.x + b.w + 5, ry), pt(b.x + b.w + 5, y0), pt(b.x + 16, y0)], T,
            f.s[1] + S1.back + i * 0.12, 0.7, o.hers ? 'ok' : 'bad', { ease: true });
    });
    // "How it is exploited", with the tokens of any person
    const ey = ty + th + 10;
    const lh = L.compact ? 11 : 10.2;
    const eh = 21 + 8 + CURL.length * lh + 8;
    const shown = typed(T, f.s[1] + S1.curl, 110, Kit.chars(CURL));
    k.push(ramp(t, S1.curl - 0.3, 0.3));
    k.editor(b.x, ey, b.w, eh, CURL, {
        title: 'the request that proves it', tag: 'copy', tagTone: 'bad', lang: 'sh', size: L.compact ? 6.8 : 6.1, lh,
        reveal: shown, cursor: shown < Kit.chars(CURL), padX: 9, padY: 8,
    });
    k.pop();
    // "What to do", as the finding says it
    const wy = ey + eh + 12;
    const lines = L.compact
        ? ['Add a pre-hook at collection level which merges the owner of the rows into every filter',
            '($and, never a spread) and stamps the owner on every write.']
        : ['Add a pre-hook at collection level which merges the owner of', 'the rows into every filter ($and, never a spread) and stamps',
            'the owner on every write.'];
    if (wy + 12 + lines.length * 11 > b.y + b.h) return;
    k.push(ramp(t, S1.curl + 0.8, 0.4));
    k.icon('screwdriver-wrench', b.x + 5, wy, 7.5, k.tone('write'));
    k.text('What to do', b.x + 14, wy, { size: 7, weight: 700, color: pal.muted });
    lines.forEach((line, i) => k.text(line, b.x + 1, wy + 13 + i * 11, { size: 6.6, weight: 500, color: pal.text, max: b.w - 2 }));
    k.pop();
}

// ── The fix : the row scoping pre-hook ────────────────────────
function field(k: Kit, x: number, y: number, w: number, label: string, value: string, a: number): void {
    if (a <= 0) return;
    const pal = k.pal;
    k.push(a);
    k.text(label, x, y, { size: 6.2, weight: 700, color: pal.muted, max: w });
    k.rr(x, y + 5, w, 14, 4);
    k.ctx.fillStyle = pal.tab;
    k.ctx.fill();
    k.ctx.strokeStyle = pal.nodeEdge;
    k.ctx.lineWidth = 1;
    k.ctx.stroke();
    k.text(value, x + 5, y + 12, { size: 6.8, weight: 600, mono: true, color: pal.text, max: w - 16 });
    k.icon('caret-down', x + w - 7, y + 12, 6.5, pal.faint);
    k.pop();
}

function applyButton(k: Kit, x: number, cy: number, label: string, pressAt: number, T: number): number {
    const o = { tone: 'req' as Tone, solid: true, icon: 'check', size: 7, h: 15 };
    const w = k.pillWidth(label, o);
    const pressed = pulse(T, pressAt, 0.25);
    k.ctx.save();
    k.scaleAt(x + w / 2, cy, 1 - 0.08 * pressed);
    k.chip(x, cy, label, o);
    k.ctx.restore();
    k.ring(x, cy - 7.5, w, 15, T - pressAt, 'req', { dur: 0.5, grow: 4, r: 7.5 });
    return w;
}

function fixButtonAt(L: Layout): Pt {
    const b = inner(L);
    return pt(b.x, b.y + b.h - (L.compact ? 22 : 24));
}

function drawFix(k: Kit, f: Frame, L: Layout): void {
    const b = inner(L);
    const T = f.T;
    const t = T - f.s[2];
    const pal = k.pal;
    const c = L.compact;
    const y0 = b.y + 6;
    k.push(ramp(t, 0.2, 0.3));
    k.text('For "orders" : each person reaches only their own rows', b.x + 1, y0, { size: 6.8, weight: 600, color: pal.muted, max: b.w });
    k.pop();
    // Owner column and identity, as suggested by the report
    const gw = (b.w - 8) / 2;
    const fy = y0 + 12;
    field(k, b.x, fy, gw, 'Owner column (90 %)', 'customer_id', ramp(t, S2.fields, 0.3));
    field(k, b.x + gw + 8, fy, gw, 'Identity in the token', 'authAMDB.id', ramp(t, S2.fields + 0.12, 0.3));
    field(k, b.x, fy + 29, gw, 'Hook name', 'Row scope - orders', ramp(t, S2.fields + 0.24, 0.3));
    field(k, b.x + gw + 8, fy + 29, gw, 'Level', 'Collection', ramp(t, S2.fields + 0.36, 0.3));
    // What the hook does
    const sy = fy + 64;
    const switches = ['Stamp the owner on every write', 'Refuse aggregate / distinct (fail closed)', 'Let internal calls through unscoped'];
    switches.forEach((label, i) => {
        const y = sy + i * 12;
        const on = ramp(t, S2.switches + i * 0.18, 0.25);
        k.push(ramp(t, S2.switches - 0.2 + i * 0.1, 0.3));
        k.rr(b.x + 1, y - 4.5, 9, 9, 2.5);
        k.ctx.fillStyle = on > 0.5 ? k.tone('req') : pal.tab;
        k.ctx.fill();
        k.ctx.strokeStyle = on > 0.5 ? k.tone('req') : pal.nodeEdge;
        k.ctx.lineWidth = 1;
        k.ctx.stroke();
        if (on > 0.5) k.icon('check', b.x + 5.5, y, 6, '#ffffff');
        k.text(label, b.x + 15, y, { size: 6.8, weight: 600, color: pal.text, max: b.w - 16 });
        k.pop();
    });
    // The code, generated from the choices above, editable
    const ey = sy + 32;
    const btn = fixButtonAt(L);
    const eh = btn.y - 14 - ey;
    k.push(ramp(t, S2.code - 0.25, 0.3));
    const typedChars = typed(T, f.s[2] + S2.code, 240, HOOK_CHARS);
    k.editor(b.x, ey, b.w, eh, HOOK, {
        title: 'Row scope - orders', tag: 'pre-hook', tagTone: 'write', size: c ? 6.4 : 6.2, lh: c ? 9.6 : 10.6,
        reveal: typedChars, cursor: typedChars < HOOK_CHARS, padX: 9, padY: 7,
        hl: t >= S2.press - 0.9 && t < S2.fixed ? 8 : undefined, hlTone: 'ok',
    });
    k.pop();
    // Apply and scan again
    k.push(ramp(t, S2.code, 0.3));
    const bw = applyButton(k, btn.x, btn.y, 'Apply and scan again', f.s[2] + S2.press, T);
    const rx = btn.x + bw + 7;
    if (t >= S2.press && t < S2.fixed) {
        k.spinner(rx + 3, btn.y, 3.2, 'info');
        k.text(t < S2.installed ? 'saving the hook…' : 'scanning again…', rx + 10, btn.y, { size: 6.8, weight: 600, color: pal.muted });
    } else if (t >= S2.fixed) {
        k.push(ramp(t, S2.fixed, 0.3));
        const w = k.chip(rx, btn.y, 'fixed', { tone: 'ok', icon: 'check', size: 6.6, h: 12 });
        k.text('62 → 82 · grade B', rx + w + 5, btn.y, { size: 6.8, weight: 700, mono: true, color: k.tone('ok') });
        k.pop();
    }
    k.pop();
}

// ── Proof : her rows only, aggregate refused ──────────────────
function drawProof(k: Kit, f: Frame, L: Layout): void {
    const b = inner(L);
    const T = f.T;
    const t = T - f.s[3];
    const pal = k.pal;
    const c = L.compact;
    const y0 = b.y + 6;
    k.push(ramp(t, S3.show, 0.3));
    whoLine(k, L, y0, t >= S3.back + 0.5 ? 'got her 2 orders, nothing else' : 'same tokens, same request', t >= S3.back + 0.5 ? 'ok' : null);
    const y1 = y0 + 18;
    k.request(b.x, y1, 'GET', '…/shop/main/orders?limit=1000', { size: 7, max: b.w });
    k.pop();
    const gy = y1 + 13;
    const gh = 34;
    const gw = (b.w - 8) / 2;
    const refused = t >= S3.refused;
    k.push(ramp(t, S3.show + 0.1, 0.3));
    gate(k, b.x, gy, gw, gh, 'API gate', 'Shop App allows get-all', 'shield-halved', t >= S3.apiGate ? 'ok' : t >= S3.send + 0.2 ? 'checking' : 'idle');
    gate(k, b.x + gw + 8, gy, gw, gh, 'Row gate', t >= S3.rowGate ? 'Row scope - orders' : 'pre-hooks of orders',
        'user-shield', t >= S3.rowGate ? 'ok' : t >= S3.apiGate ? 'checking' : 'idle');
    k.pop();
    k.ring(b.x + gw + 8, gy, gw, gh, t - S3.refused, 'bad', { dur: 0.7, grow: 4, r: 8 });
    k.flight([pt(b.x - 5, y1), pt(b.x - 5, gy + gh / 2), pt(b.x + 4, gy + gh / 2)], T, f.s[3] + S3.send, 0.3, 'req');
    k.flight([pt(b.x + gw - 4, gy + gh / 2), pt(b.x + gw + 12, gy + gh / 2)], T, f.s[3] + S3.apiGate + 0.05, 0.25, 'req');
    // The owner goes into the filter
    const qx = b.x + gw + 8 + gw / 2;
    const fy = gy + gh + 11;
    const filter = 'find = { customer_id: 17 }';
    const fa = ramp(t, S3.filter, 0.3);
    if (fa > 0) {
        k.push(fa);
        const w = k.pillWidth(filter, { mono: true, size: 6.8 });
        k.pill(Math.min(qx, b.x + b.w - w / 2), fy, filter, { tone: 'ok', mono: true, size: 6.8 });
        k.pop();
    }
    const sy = fy + 16;
    const ty = sy + 10;
    k.flight([pt(qx, fy + 7), pt(qx, ty)], T, f.s[3] + S3.narrow - 0.3, 0.3, 'ok');
    // Only her rows match : the others stay in the database
    const narrow = ramp(t, S3.narrow, 0.4);
    const rows: TableRow[] = ORDERS.map(o => ({
        cells: [o.id, o.owner, o.total],
        alpha: o.hers ? 1 : 1 - 0.65 * narrow,
        tone: o.hers ? 'ok' : undefined,
        glow: o.hers ? narrow : 0,
        cellTone: [null, o.hers ? 'ok' : null, null],
    }));
    k.push(ramp(t, S3.show + 0.2, 0.3));
    const th = ordersTable(k, L, b.x, ty, rows);
    k.pop();
    k.push(ramp(t, S3.back - 0.2, 0.3));
    const sw = k.status(b.x, sy, 200, { size: 7 });
    k.text('2 rows · both hers', b.x + sw + 5, sy, { size: 6.6, weight: 700, color: k.tone('ok') });
    k.pop();
    ORDERS.forEach((o, i) => {
        if (!o.hers) return;
        const ry = ty + 12 + i * 14 + 7;
        k.flight([pt(b.x + b.w - 4, ry), pt(b.x + b.w + 5, ry), pt(b.x + b.w + 5, y0), pt(b.x + 16, y0)], T,
            f.s[3] + S3.back + i * 0.05, 0.6, 'ok', { ease: true });
    });
    // Another customer asked for : her filter is joined to the owner with $and, nothing matches
    const wy = ty + th + 12;
    k.push(ramp(t, S3.widen, 0.3));
    const lw = k.text('alice asks for customer 23', b.x + 1, wy, { size: 6.6, weight: 600, color: pal.muted });
    k.chip(b.x + lw + 6, wy, 'find = { customer_id: 23 }', { tone: 'c', mono: true, size: 6.2, h: 12 });
    k.pop();
    const merged = ramp(t, S3.merged, 0.35);
    if (merged > 0) {
        const text = '{ $and: [ { customer_id: 23 }, { customer_id: 17 } ] }';
        const o = { tone: 'ok' as Tone, mono: true, size: c ? 6.4 : 5.9, h: 12 };
        const w = k.pillWidth(text, o);
        k.push(merged);
        k.chip(b.x, wy + 15, text, o);
        k.pop();
        k.ring(b.x, wy + 9, w, 12, t - S3.merged, 'ok', { dur: 0.6, grow: 3, r: 6 });
        if (t >= S3.zero) {
            k.push(ramp(t, S3.zero, 0.3));
            k.text('0 rows', b.x + b.w, wy + 15, { size: 6.8, weight: 700, color: k.tone('ok'), align: 'right' });
            k.pop();
        }
    }
    // Aggregate : no filter can scope it, the hook refuses it
    const ay = wy + 34;
    k.push(ramp(t, S3.agg, 0.3));
    k.request(b.x, ay, 'POST', '…/shop/main/orders/aggregate', { size: 7, max: b.w });
    k.pop();
    k.flight([pt(b.x + b.w - 4, ay), pt(b.x + b.w + 5, ay), pt(b.x + b.w + 5, gy + gh / 2), pt(b.x + b.w - 3, gy + gh / 2)], T,
        f.s[3] + S3.aggSend, 0.35, 'req');
    const my = ay + 18;
    if (refused) {
        k.push(ramp(t, S3.refused, 0.3));
        const w = k.status(b.x, my, 403, { size: 7 });
        k.text('API SCHEMA_POST_AGGREGATE is not available', b.x + w + 5, my, { size: 6.5, weight: 600, color: k.tone('bad'), max: b.w - w - 6 });
        k.text('for row scoped users.', b.x + w + 5, my + 11, { size: 6.5, weight: 600, color: k.tone('bad') });
        k.pop();
    }
    // What the report read in the hook
    const ry = my + (c ? 30 : 28);
    const checks = ['query.find', 'body.find', 'stamps writes', 'refuses aggregate', 'merge $and'];
    k.push(ramp(t, S3.review - 0.2, 0.3));
    k.text('Pre-hook reviewed by the scan', b.x + 1, ry, { size: 6.6, weight: 700, color: pal.muted });
    k.pop();
    let cx = b.x;
    let cy = ry + 13;
    checks.forEach((label, i) => {
        const a = ramp(t, S3.review + i * 0.12, 0.25);
        const o = { tone: 'ok' as Tone, icon: 'check', size: 6.2, h: 12 };
        const w = k.pillWidth(label, o);
        if (cx + w > b.x + b.w) {
            cx = b.x;
            cy += 15;
        }
        if (a > 0) {
            k.push(a);
            k.ctx.save();
            k.scaleAt(cx + w / 2, cy, k.pop01(a, 0.6));
            k.chip(cx, cy, label, o);
            k.ctx.restore();
            k.pop();
        }
        cx += w + 4;
    });
}

// ── The repository : the report in git, read by an AI assistant ──
function drawRepo(k: Kit, f: Frame, L: Layout): void {
    const b = inner(L);
    const T = f.T;
    const t = T - f.s[5];
    const pal = k.pal;
    const ctx = k.ctx;
    const c = L.compact;
    // The folder of the report
    const y0 = b.y + 6;
    k.push(ramp(t, S5.files - 0.2, 0.3));
    k.icon('folder-open', b.x + 5, y0, 8.5, k.tone('cache'));
    k.text('src/api_security_report/', b.x + 14, y0, { size: 7.4, weight: 700, mono: true });
    k.pop();
    const files: [string, string][] = [
        ['README.md', 'for people and AI'], ['report.md', 'the full report'], ['report.yaml', 'machine readable'], ['actions.yaml', 'skips and their reasons'],
    ];
    files.forEach(([name, text], i) => {
        const y = y0 + 14 + i * 13;
        const reading = name === 'report.md' ? span(t, S5.read - 0.1, S5.edit, 0.2, 0.3) : 0;
        k.push(ramp(t, S5.files + i * 0.08, 0.25));
        if (reading > 0) {
            k.push(reading);
            k.rr(b.x + 8, y - 6, b.w - 8, 12, 4);
            ctx.fillStyle = k.tint('info');
            ctx.fill();
            k.pop();
        }
        k.icon('file-lines', b.x + 16, y, 7, pal.faint);
        k.text(name, b.x + 24, y, { size: 6.8, weight: 600, mono: true, color: pal.text });
        k.text(text, b.x + b.w - 2, y, { size: 6.2, color: pal.faint, align: 'right' });
        k.pop();
    });
    // The AI assistant reads report.md
    const ay = y0 + 14 + 4 * 13 + 2;
    const ah = c ? 72 : 70;
    k.push(ramp(t, S5.read - 0.3, 0.3));
    k.rr(b.x, ay, b.w, ah, 8);
    ctx.fillStyle = pal.node;
    ctx.fill();
    ctx.strokeStyle = alpha(k.tone('info'), 0.35);
    ctx.lineWidth = 1;
    ctx.stroke();
    k.badge(b.x + 12, ay + 11, 15, 'robot', 'info', true);
    const w = k.text('AI assistant', b.x + 24, ay + 11, { size: 7.8, weight: 700 });
    k.text(t < S5.edit ? 'reads report.md' : t < S5.sync ? 'edits app_users.yaml' : 'its change is synced', b.x + 29 + w, ay + 11, {
        size: 6.6, weight: 600, color: pal.muted, max: b.w - w - 34,
    });
    // The lines it reads, one after the other
    const readK = clamp01((t - S5.read) / (S5.edit - S5.read - 0.2));
    const reading = 1 - ramp(t, S5.edit, 0.3);
    REPORT_MD.forEach((line, i) => {
        const ly = ay + 25 + i * 11;
        const on = readK * REPORT_MD.length - i;
        if (on > 0 && on < 1.4 && reading > 0) {
            k.push(reading * (1 - Math.abs(on - 0.7) / 0.7));
            k.rr(b.x + 5, ly - 5.5, b.w - 10, 11, 3);
            ctx.fillStyle = k.tint(i >= 2 ? 'warn' : 'info');
            ctx.fill();
            k.pop();
        }
        const tone = line.startsWith('####') ? k.tone('warn') : line.startsWith('###') ? k.tone('req') : pal.text;
        k.text(line, b.x + 9, ly, { size: c ? 6.4 : 5.9, weight: line.startsWith('#') ? 700 : 500, mono: true, color: tone, max: b.w - 16 });
    });
    k.pop();
    // Its change in the repository : the token lives 7 days instead of 90
    const ey = ay + ah + 8;
    const eh = 52;
    k.push(ramp(t, S5.edit - 0.3, 0.3));
    const start = k.editorFrame(b.x, ey, b.w, eh, {
        title: c ? 'src/Auth Providers/app_users/app_users.yaml' : 'app_users.yaml',
        tag: t >= S5.sync ? 'synced' : 'edited', tagTone: t >= S5.sync ? 'ok' : 'warn', padX: 9, padY: 6,
    });
    k.morph(start.x, start.y, YAML_BEFORE, YAML_AFTER, ramp(t, S5.edit + 0.2, 0.5), { lang: 'yaml', size: 6.8, lh: 10, tone: 'ok', max: b.w - 18 });
    k.pop();
    k.pop();
    // git : the commit of the automatic scan
    const gy = ey + eh + 12;
    const bottom = b.y + b.h - 4;
    k.push(ramp(t, S5.files + 0.3, 0.3));
    k.icon('code-branch', b.x + 5, gy, 8, k.tone('sync'));
    k.text('main', b.x + 14, gy, { size: 7.4, weight: 700, mono: true });
    const lx = b.x + 6;
    const older: string[] = ['revoke EXECUTE_PLAIN_QUERY, skip products', 'add pre-hook Row scope - orders'];
    const commitY = gy + 20;
    const shift = 22 * ramp(t, S5.commit, 0.45);
    ctx.strokeStyle = pal.trace;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(lx, gy + 9);
    ctx.lineTo(lx, Math.min(bottom - 4, commitY + (older.length - 1) * 18 + shift + 14));
    ctx.stroke();
    older.forEach((msg, i) => {
        const y = commitY + i * 18 + shift;
        if (y > bottom - 2) return;
        k.dot(lx, y, 3, pal.faint);
        k.text(msg, lx + 9, y, { size: 6.4, weight: 500, color: pal.muted, max: b.w - 16 });
    });
    k.pop();
    const ca = ramp(t, S5.commit, 0.35);
    if (ca > 0) {
        k.push(ca);
        k.glow(lx, commitY, 12, k.tone('ok'), 1 - ramp(t, S5.commit + 0.8, 0.8));
        k.dot(lx, commitY, 4 * k.pop01(ca, 0.3), k.tone('ok'));
        k.dot(lx, commitY, 1.6, '#ffffff');
        k.text(COMMIT[0], lx + 9, commitY - 5, { size: 6.4, weight: 700, mono: true, color: pal.text, max: b.w - 16 });
        k.text(COMMIT[1], lx + 9, commitY + 6, { size: 6.1, weight: 500, mono: true, color: pal.muted, max: b.w - 16 });
        k.pop();
        k.ring(lx - 5, commitY - 5, 10, 10, t - S5.commit, 'ok', { dur: 0.7, grow: 5, r: 5 });
    }
    // The first rules of the README of the folder
    const qy = commitY + (older.length - 1) * 18 + 22 + 30;
    if (qy + 16 <= bottom) {
        k.push(ramp(t, S5.files + 0.5, 0.4));
        k.icon('file-lines', b.x + 5, qy, 7.5, k.tone('info'));
        k.text('README.md, for people and AI assistants :', b.x + 14, qy, { size: 6.6, weight: 700, color: pal.muted, max: b.w - 16 });
        k.text('"Read only. Work on the findings, not on the report."', b.x + 14, qy + 13, { size: 6.6, weight: 600, color: pal.text, max: b.w - 16 });
        k.pop();
    }
}

// ── Motion over the cards ─────────────────────────────────────
function drawFlights(k: Kit, f: Frame, L: Layout): void {
    if (f.step !== 0) return;
    const T = f.T;
    // What each line holds goes to the report ; a problem goes in the color of its severity
    (Object.keys(READ) as ItemId[]).forEach(id => {
        const finding = FINDINGS.find(o => o.item === id);
        k.flight(inPath(L, id), T, f.s[0] + READ[id], TRAVEL, finding ? SEV_TONE[finding.sev] : 'sync', { r: finding ? 3 : 2, ease: true });
    });
    // Each finding flies from the radar to its line of the list
    for (const x of FINDINGS) {
        const t0 = foundAt(f, x) + 0.05;
        const p = (T - t0) / FLY;
        if (p < 0 || p > 1) continue;
        const slot = listed(f, landAt(f, x)).indexOf(x);
        const y = listTop(L) + slot * rowH(L) + (rowH(L) - 5) / 2;
        k.carry(outPath(L, y), easeInOut(p), x.sev, SEV_TONE[x.sev], { solid: true, size: 5.8, h: 10.5, weight: 700 });
    }
}

// Sparks around the ring when a finding is fixed, and a larger burst at 100
function drawBursts(k: Kit, f: Frame, L: Layout): void {
    for (const x of FINDINGS) {
        const age = f.T - endAt(f, x);
        if (age >= 0 && age < 0.9) burst(k, L, age / 0.9, x.reason ? 'warn' : 'ok', 12, 20);
    }
    if (f.s.length > 5) {
        const age = f.T - (f.s[5] + S5.fixed + 0.5);
        if (age >= 0 && age < 1.4) burst(k, L, age / 1.4, 'ok', 26, 42);
    }
}

function burst(k: Kit, L: Layout, p: number, tone: Tone, n: number, dist: number): void {
    const { cx, cy, r } = L.ring;
    const color = k.tone(tone);
    for (let i = 0; i < n; i++) {
        const ang = (i / n) * Math.PI * 2 + i * 0.41;
        const d = r + 4 + dist * easeOut(p) * (0.65 + 0.35 * (((i * 7) % 5) / 4));
        k.push(1 - p);
        k.dot(cx + Math.cos(ang) * d, cy + Math.sin(ang) * d, 1.9 - p, color);
        k.pop();
    }
}

// The pointer of the visitor : picks the critical finding, applies the hook, runs the actions
function drawPointer(k: Kit, f: Frame, L: Layout): void {
    const T = f.T;
    const t = f.st;
    const b = inner(L);
    let keys: [number, number, number][] = [];
    let clicks: number[] = [];
    if (f.step === 0) {
        // The first line of the critical finding, right of its target
        const row = listed(f, T).indexOf(FINDINGS[0]);
        const y = listTop(L) + Math.max(0, row) * rowH(L) + 12;
        const x = b.x + b.w * 0.8;
        keys = [[S0.pick - 1.1, x + 20, y + 110], [S0.pick - 0.15, x, y]];
        clicks = [S0.pick];
    } else if (f.step === 2) {
        const btn = fixButtonAt(L);
        const w = k.pillWidth('Apply and scan again', { icon: 'check', size: 7 });
        keys = [[S2.press - 1.2, btn.x + w + 50, btn.y - 70], [S2.press - 0.15, btn.x + w - 12, btn.y + 2]];
        clicks = [S2.press];
    } else if (f.step === 4) {
        // The right end of each button, where the pointer hides no word, where the rows are when it is pressed
        const at = (id: 'sysapi' | 'products'): [number, number] => {
            const pressedAt = f.s[4] + S4[id].press;
            const row = actionRows({ ...f, T: pressedAt, st: S4[id].press }, L).find(o => o.x.id === id);
            if (!row) return [b.x, b.y];
            const top = row.y + rowH(L) - 8;
            if (row.x.reason) return [b.x + 10 + k.pillWidth(row.x.action ?? '', { icon: 'forward', size: 6.4 }) - 12, top + 38];
            const w = k.pillWidth(row.x.action ?? '', { icon: 'wand-magic-sparkles', size: 6.8 });
            return [b.x + 10 + w - 12, top + 12];
        };
        const [ax, ay] = at('sysapi');
        const [cx, cy] = at('products');
        keys = [[0.2, ax + 70, ay + 70], [S4.sysapi.press - 0.15, ax, ay], [S4.products.press - 1.0, ax + 60, ay + 30],
            [S4.products.press - 0.15, cx, cy]];
        clicks = [S4.sysapi.press, S4.products.press];
    }
    if (!keys.length || t < keys[0][0]) return;
    let x = keys[0][1];
    let y = keys[0][2];
    for (let i = 1; i < keys.length; i++) {
        const [t0, x0, y0] = keys[i - 1];
        const [t1, x1, y1] = keys[i];
        if (t >= t1) {
            x = x1;
            y = y1;
            continue;
        }
        if (t > t0) {
            const e = easeInOut((t - t0) / (t1 - t0));
            x = lerp(x0, x1, e);
            y = lerp(y0, y1, e);
        }
        break;
    }
    // Shows up before its first move, leaves after its last click
    const a = ramp(t, keys[0][0], 0.3) * (1 - ramp(t, clicks[clicks.length - 1] + 0.7, 0.3));
    if (a <= 0) return;
    let press = 0;
    for (const at of clicks) press = Math.max(press, pulse(t, at, 0.3));
    pointer(k, x, y, a, press);
    for (const at of clicks) {
        const age = t - at;
        if (age >= 0 && age < 0.5) {
            k.push(a * (1 - age / 0.5));
            k.ctx.strokeStyle = k.tone('req');
            k.ctx.lineWidth = 1.4;
            k.ctx.beginPath();
            k.ctx.arc(x, y, 3 + 12 * easeOut(age / 0.5), 0, Math.PI * 2);
            k.ctx.stroke();
            k.pop();
        }
    }
}

function pointer(k: Kit, x: number, y: number, a: number, press: number): void {
    if (a <= 0) return;
    const ctx = k.ctx;
    const s = 1 - 0.12 * press;
    const pts: [number, number][] = [[0, 0], [0, 12.5], [3.2, 9.6], [5.6, 14.6], [7.6, 13.7], [5.3, 8.9], [9.4, 8.9]];
    k.push(a);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.25)';
    ctx.shadowBlur = 3;
    ctx.shadowOffsetY = 1;
    ctx.beginPath();
    pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.1;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
    k.pop();
}
