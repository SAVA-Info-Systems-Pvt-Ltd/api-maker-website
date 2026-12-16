import { Kit, Pt, TableCol, TableRow, pt } from '../feature-kit';
import { FeatureLog, FeatureScene, Frame, Tone, clamp01, pulse, ramp, span, typed } from '../feature-scene';

/*
 * Single sign on : a token of Google, Azure AD or AWS Cognito, verified by API Maker and mapped to your groups.
 *
 *   app : sign in with Google ─▶ ID token ─▶ GET …/crm/main/leads + x-google-authorization
 *   API Maker : header ▸ providers of the API ▸ verify (clientId) ▸ user row (email) ▸ groups ▸ run
 *                              │                      │                  │                │
 *                        auth providers           Google           app_users table   API Maker groups
 *
 * From the backend (utils/CrudHelperUtils.validateSpecificAuthorizationHeader / fillGroupsDataSourceInJWTObject,
 * utils/TokenValidationUtils, models/ApiUsersMUtils.getAuthTokenInfoForAPI, interfaces IAuthProvider, utils/TU) and the docs
 * (authorization/sign-in-providers.md) : the providers of an API come from its settings (authProviders), else from common.authProviders of the
 * secret. Google : verifyIdToken with the clientId as audience ; Azure : keys of the tenant for the appId ; AWS : the Cognito user pool,
 * region and tokenUse. With groupsDataSource, the token field sourceFieldOfUniqueId finds the row of the user and its groups column
 * gives the groups ('*' : all). Errors : AM_00092, AM_00093, AM_00109. Code reads the token with g.req.auth.authGoogle.
 */

interface Box { x: number; y: number; w: number; h: number; }

interface Layout {
    compact: boolean;
    app: Box;
    req: Box;
    core: Box;
    providers: Box;
    users: Box;
    groups: Box;
    stageH: number;
    stageTop: number;
}

const WIDE: Layout = {
    compact: false,
    app: { x: 16, y: 14, w: 220, h: 168 },
    req: { x: 16, y: 194, w: 220, h: 222 },
    core: { x: 252, y: 14, w: 256, h: 402 },
    providers: { x: 524, y: 14, w: 220, h: 168 },
    users: { x: 524, y: 194, w: 220, h: 118 },
    groups: { x: 524, y: 324, w: 220, h: 92 },
    stageH: 54,
    stageTop: 44,
};

const COMPACT: Layout = {
    compact: true,
    app: { x: 12, y: 10, w: 356, h: 96 },
    req: { x: 12, y: 116, w: 356, h: 156 },
    core: { x: 12, y: 282, w: 346, h: 290 },
    providers: { x: 12, y: 584, w: 346, h: 122 },
    users: { x: 12, y: 718, w: 202, h: 104 },
    groups: { x: 224, y: 718, w: 134, h: 104 },
    stageH: 40,
    stageTop: 40,
};

interface Stage { title: string; detail: string; icon: string; tone: Tone; }

const STAGES: Stage[] = [
    { title: 'Read the header', detail: 'x-google-authorization', icon: 'magnifying-glass', tone: 'req' },
    { title: 'Providers of this API', detail: 'API settings, else the secret', icon: 'sliders', tone: 'info' },
    { title: 'Verify with Google', detail: 'signature · clientId · expiry', icon: 'shield-halved', tone: 'b' },
    { title: 'Find the user', detail: 'token email → app_users.email', icon: 'table', tone: 'res' },
    { title: 'Its groups', detail: 'groups column → API Maker groups', icon: 'users', tone: 'cache' },
    { title: 'Run with those permissions', detail: 'g.req.auth.authGoogle in your code', icon: 'play', tone: 'ok' },
];

// ── The story, as times from the start of each step ──────────
const T0 = { press: 0.8, token: 1.6, claims: 2.2 };
const T1 = { line: 0.3, header: 0.9, send: 1.6, s0: 2.0, s1: 2.6, row: 3.0 };
const T2 = { s2: 0.4, ask: 0.6, back: 1.2, ok: 1.6 };
const T3 = { s3: 0.4, ask: 0.6, row: 1.0, back: 1.3, s4: 1.9, groups: 2.4, ok: 2.9 };
const T4 = { s5: 0.4, done: 0.9, reply: 1.1, code: 1.8 };
const T5 = [0.4, 2.4, 4.4];          // the three refused requests
const FAIL_AT = [0, 2, 4];           // the stage each one stops at

export const SINGLE_SIGN: FeatureScene = {
    id: 'single-sign',
    aria: 'Diagram of single sign on with API Maker: a user signs in with Google and the app gets an ID token. The app sends it in the '
        + 'x-google-authorization header. API Maker reads the header, takes the auth providers of the API, verifies the token with Google '
        + 'against the client id, finds the user in your app_users table by email and reads the groups column, so the call runs with the '
        + 'permissions of the groups Sales and Support. A request without the header, with an invalid token or for a user without groups '
        + 'is refused with 401.',
    wide: [760, 430],
    compact: [380, 834],
    steps: [
        {
            label: 'Sign in',
            icon: 'fa-right-to-bracket',
            title: 'Users sign in with the account they have.',
            text: 'Google, Microsoft Azure AD or AWS Cognito signs the user in and gives your app a token. No password for you to store.',
            duration: 5,
            stillAt: 4.5,
        },
        {
            label: 'Send the token',
            icon: 'fa-paper-plane',
            title: 'The token goes in a header.',
            text: 'x-google-authorization, x-azure-authorization or x-aws-authorization. The settings of each API name its auth providers, else the secret does.',
            duration: 5,
            stillAt: 4.5,
        },
        {
            label: 'Verify',
            icon: 'fa-shield-halved',
            title: 'Verified with the keys of the provider.',
            text: 'For Google: the signature, the expiry, and that the token was made for your client id. Azure uses the keys of your tenant and app, AWS your Cognito user pool.',
            duration: 5,
            stillAt: 4.5,
        },
        {
            label: 'Groups',
            icon: 'fa-users',
            title: 'Mapped to your groups.',
            text: 'A field of the token, here the email, finds the user in your own table. Its groups column gives the API Maker groups, * gives all of them.',
            duration: 5.5,
            stillAt: 5,
        },
        {
            label: 'Run',
            icon: 'fa-play',
            title: 'The call runs with those permissions.',
            text: 'Tables, columns and APIs follow the groups of the user. Your code reads the verified token in g.req.auth.authGoogle.',
            duration: 5,
            stillAt: 4.5,
        },
        {
            label: 'Refused',
            icon: 'fa-ban',
            title: 'Everything else gets 401.',
            text: 'No token, a token that is invalid or expired, a user without a row or without groups: the request stops before any data is read.',
            duration: 7,
            stillAt: 6.5,
        },
    ],
    legend: [['req', 'Request'], ['b', 'Provider'], ['cache', 'Groups'], ['bad', 'Refused']],
    metrics: [
        { label: 'Providers', unit: 'Google · Azure · AWS', initial: '3', value: () => '3' },
        { label: 'Passwords', unit: 'stored by you', initial: '0', value: () => '0' },
        { label: 'Groups', unit: 'of the user', initial: '—', value: f => (f.T >= f.s[3] + T3.groups ? '2' : '—') },
        { label: 'Refused', unit: '401', initial: '0', value: f => String(T5.filter(t => f.T >= f.s[5] + t + 0.5).length) },
    ],
    logs: (s: number[]): FeatureLog[] => [
        { at: s[0] + T0.token, text: 'Google sign in · ID token for priya@acme.com', tone: 'b' },
        { at: s[1] + T1.send, text: 'GET …/crm/main/leads · x-google-authorization', tone: 'req' },
        { at: s[1] + T1.row, text: 'auth provider google-login · GOOGLE', tone: 'info' },
        { at: s[2] + T2.ok, text: 'token valid · aud = clientId · not expired', tone: 'ok' },
        { at: s[3] + T3.row, text: 'app_users · email = priya@acme.com', tone: 'res' },
        { at: s[3] + T3.groups, text: 'groups · Sales, Support', tone: 'cache' },
        { at: s[4] + T4.reply, text: '200 · 12 leads · permissions of Sales, Support', tone: 'ok' },
        { at: s[5] + T5[0] + 0.5, text: '401 · Please provide \'x-google-authorization\' token in request headers.', tone: 'bad' },
        { at: s[5] + T5[1] + 0.5, text: '401 · Invalid token provided in \'x-google-authorization\' header.', tone: 'bad' },
        { at: s[5] + T5[2] + 0.5, text: '401 · Access groups not assigned to user.', tone: 'bad' },
    ],
    draw,
};

// ── State of the stages ───────────────────────────────────────
// 0 waiting, 1 running, 2 done
function stageState(f: Frame, i: number): number {
    const s = f.s;
    const T = f.T;
    const starts = [s[1] + T1.s0, s[1] + T1.s1, s[2] + T2.s2, s[3] + T3.s3, s[3] + T3.s4, s[4] + T4.s5];
    const ends = [s[1] + T1.s0 + 0.5, s[1] + T1.row + 0.2, s[2] + T2.ok, s[3] + T3.back + 0.2, s[3] + T3.ok, s[4] + T4.done];
    if (T < starts[i]) return 0;
    return T < ends[i] ? 1 : 2;
}

function draw(k: Kit, f: Frame): void {
    const L = f.compact ? COMPACT : WIDE;
    drawWires(k, f, L);
    drawApp(k, f, L);
    drawRequest(k, f, L);
    drawCore(k, f, L);
    drawProviders(k, f, L);
    drawUsers(k, f, L);
    drawGroups(k, f, L);
    drawTrips(k, f, L);
}

// ── Wires ─────────────────────────────────────────────────────
function stageY(L: Layout, i: number): number {
    return L.core.y + L.stageTop + i * L.stageH + (L.stageH - 6) / 2;
}

function reqToCore(L: Layout): Pt[] {
    const r = L.req;
    const c = L.core;
    if (L.compact) return [pt(r.x + r.w / 2, r.y + r.h), pt(r.x + r.w / 2, c.y)];
    const y = stageY(L, 0);
    return [pt(r.x + r.w, r.y + 44), pt(r.x + r.w + 8, r.y + 44), pt(r.x + r.w + 8, y), pt(c.x, y)];
}

function coreTo(L: Layout, stage: number, b: Box, rowY?: number): Pt[] {
    const c = L.core;
    const y0 = stageY(L, stage);
    const y1 = rowY ?? b.y + b.h / 2;
    if (!L.compact) {
        const x = c.x + c.w + 8;
        return [pt(c.x + c.w, y0), pt(x, y0), pt(x, y1), pt(b.x, y1)];
    }
    const x = 373;
    if (b.x + b.w >= c.x + c.w - 1) return [pt(c.x + c.w, y0), pt(x, y0), pt(x, y1), pt(b.x + b.w, y1)];
    const top = b.y - 6;
    return [pt(c.x + c.w, y0), pt(x, y0), pt(x, top), pt(b.x + b.w / 2, top), pt(b.x + b.w / 2, b.y)];
}

function providerRowY(L: Layout, i: number): number {
    const b = L.providers;
    return b.y + (L.compact ? 44 : 50) + i * (L.compact ? 26 : 40);
}

const back = (pts: Pt[]) => pts.slice().reverse();

function drawWires(k: Kit, f: Frame, L: Layout): void {
    const a = ramp(f.T, f.s[0] + 0.3, 0.4);
    k.wire(reqToCore(L), { flow: 'req', active: 0.3, alpha: a });
    k.wire(coreTo(L, 2, L.providers, providerRowY(L, 0)), { flow: 'b', active: stageState(f, 2) === 1 ? 0.9 : 0.15, alpha: a });
    k.wire(coreTo(L, 3, L.users), { flow: 'res', active: stageState(f, 3) === 1 ? 0.9 : 0.15, alpha: a });
    k.wire(coreTo(L, 4, L.groups), { flow: 'cache', active: stageState(f, 4) === 1 ? 0.9 : 0.15, alpha: a });
}

function drawTrips(k: Kit, f: Frame, L: Layout): void {
    const s = f.s;
    const T = f.T;
    k.flight(reqToCore(L), T, s[1] + T1.send, 0.4, 'req');
    const toGoogle = coreTo(L, 2, L.providers, providerRowY(L, 0));
    k.flight(toGoogle, T, s[2] + T2.ask, 0.4, 'b');
    k.flight(back(toGoogle), T, s[2] + T2.back, 0.4, 'ok');
    const toUsers = coreTo(L, 3, L.users);
    k.flight(toUsers, T, s[3] + T3.ask, 0.4, 'res');
    k.flight(back(toUsers), T, s[3] + T3.back, 0.4, 'res');
    k.flight(coreTo(L, 4, L.groups), T, s[3] + T3.s4 + 0.2, 0.4, 'cache');
    k.flight(back(reqToCore(L)), T, s[4] + T4.reply, 0.4, 'ok');
    for (const t of T5) {
        k.flight(reqToCore(L), T, s[5] + t - 0.3, 0.3, 'req', { r: 2.6 });
        k.flight(back(reqToCore(L)), T, s[5] + t + 0.2, 0.3, 'bad', { r: 2.6 });
    }
}

// ── The app : sign in, the token ──────────────────────────────
function drawApp(k: Kit, f: Frame, L: Layout): void {
    const b = L.app;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    k.push(ramp(T, s[0] + 0.2, 0.4));
    k.card(b.x, b.y, b.w, b.h, { title: 'Your app', icon: 'mobile-screen', tone: 'info', tag: 'priya' });
    const buttons: [string, string, string][] = [['google', 'Google', 'Sign in with Google'], ['microsoft', 'Microsoft', 'Sign in with Microsoft'], ['aws', 'AWS', 'Sign in with AWS']];
    const pressed = T >= s[0] + T0.press;
    buttons.forEach(([icon, short, label], i) => {
        const bw = c ? (b.w - 24 - 12) / 3 : b.w - 24;
        const bx = c ? b.x + 12 + i * (bw + 6) : b.x + 12;
        const by = c ? b.y + 38 : b.y + 38 + i * 30;
        const on = i === 0 && pressed;
        k.rr(bx, by, bw, 24, 7);
        k.ctx.fillStyle = on ? k.tint('b') : k.pal.row;
        k.ctx.fill();
        k.ctx.strokeStyle = on ? k.tone('b') : k.pal.rowEdge;
        k.ctx.lineWidth = 1;
        k.ctx.stroke();
        k.icon(icon, bx + 14, by + 12, 10, on ? k.tone('b') : k.pal.muted);
        k.text(c ? short : label, bx + 26, by + 12, { size: 8.6, weight: 700, color: on ? k.tone('b') : k.pal.text, max: bw - 32 });
        if (i === 0) k.ring(bx, by, bw, 24, T - s[0] - T0.press, 'b', { dur: 0.6, grow: 3, r: 7 });
    });
    const ta = ramp(T, s[0] + T0.token, 0.35);
    if (ta > 0) {
        k.push(ta);
        const y = b.y + b.h - (c ? 18 : 20);
        const w = k.chip(b.x + 12, y, 'ID token', { size: 8, tone: 'b', icon: 'id-badge', solid: true });
        k.text('eyJhbGciOiJSUzI1NiIs…', b.x + 12 + w + 8, y, { size: 8, weight: 600, mono: true, color: k.tone('b'), max: b.w - w - 32 });
        k.pop();
    }
    k.pop();
}

// ── The request, its response ─────────────────────────────────
const REFUSED: [string, string, string][] = [
    ['no header', 'Please provide \'x-google-authorization\'', 'token in request headers.'],
    ['expired token', 'Invalid token provided in', '\'x-google-authorization\' header.'],
    ['omar@acme.com', 'Access groups not assigned', 'to user.'],
];

function drawRequest(k: Kit, f: Frame, L: Layout): void {
    const b = L.req;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    const a = ramp(T, s[0] + 0.4, 0.4);
    if (a <= 0) return;
    k.push(a);
    // Before it is sent : what the token says
    if (f.step === 0) {
        k.card(b.x, b.y, b.w, b.h, { title: 'ID token · claims', icon: 'id-badge', tone: 'b' });
        const claims = [
            '{ iss: \'accounts.google.com\',',
            '  aud: \'4817…apps.googleusercontent.com\',',
            '  email: \'priya@acme.com\',',
            '  email_verified: true,',
            '  exp: 1790451200 }',
        ];
        const reveal = typed(T, s[0] + T0.claims, 110, Kit.chars(claims));
        if (T >= s[0] + T0.claims) k.code(b.x + 12, b.y + 42, claims, { size: c ? 7.8 : 7.6, lh: c ? 15 : 17, onCard: true, reveal, hl: T >= s[0] + T0.claims + 1.4 ? 2 : undefined, hlTone: 'b', max: b.w - 22 });
        else k.text('Sign in first…', b.x + 12, b.y + 50, { size: 8.6, weight: 500, color: k.pal.muted });
        k.pop();
        return;
    }
    const refused = f.step === 5;
    k.card(b.x, b.y, b.w, b.h, { title: 'Request', icon: 'paper-plane', tone: refused ? 'bad' : 'req' });
    if (!refused) {
        const la = ramp(T, s[1] + T1.line, 0.3);
        k.push(la);
        k.request(b.x + 12, b.y + 44, 'GET', '…/crm/main/leads', { size: 8.2, max: b.w - 24 });
        k.pop();
        const ha = ramp(T, s[1] + T1.header, 0.3);
        k.push(ha);
        k.text('x-google-authorization :', b.x + 14, b.y + 70, { size: 8, weight: 700, mono: true, color: k.tone('b'), max: b.w - 24 });
        k.text('eyJhbGciOiJSUzI1NiIs…', b.x + 14, b.y + 86, { size: 8, weight: 500, mono: true, color: k.pal.text, max: b.w - 24 });
        k.pop();
        // The answer
        const ra = ramp(T, s[4] + T4.reply + 0.3, 0.3);
        if (ra > 0) {
            k.push(ra);
            const y = b.y + (c ? 110 : 116);
            const w = k.status(b.x + 12, y, 200, { size: 8 });
            k.text('12 leads · Sales, Support', b.x + 18 + w, y, { size: 8.4, weight: 600, color: k.tone('ok'), max: b.w - w - 30 });
            k.pop();
            const ca = ramp(T, s[4] + T4.code, 0.35);
            if (ca > 0) {
                k.push(ca);
                k.code(b.x + 12, y + (c ? 20 : 24), ['const user = g.req.auth.authGoogle;', '// user.email : \'priya@acme.com\''], { size: 7.6, lh: 15, onCard: true, max: b.w - 22 });
                k.pop();
            }
        } else if (f.step >= 1) {
            k.text('waiting for API Maker…', b.x + 14, b.y + (c ? 112 : 120), { size: 8.4, weight: 500, color: k.pal.muted });
        }
        k.pop();
        return;
    }
    // Refused : three tries
    REFUSED.forEach(([what, m1, m2], i) => {
        const t = s[5] + T5[i];
        const ta = ramp(T, t - 0.3, 0.3);
        if (ta <= 0) return;
        const y = b.y + 44 + i * (c ? 44 : 58);
        k.push(ta);
        const w = k.chip(b.x + 12, y, what, { size: 7.8, tone: 'req', mono: i === 2 });
        const ra = ramp(T, t + 0.5, 0.3);
        if (ra > 0) {
            k.push(ra);
            k.status(b.x + 18 + w, y, 401, { size: 7.8 });
            k.text(m1, b.x + 14, y + 16, { size: 8, weight: 600, color: k.tone('bad'), max: b.w - 24 });
            k.text(m2, b.x + 14, y + 29, { size: 8, weight: 600, color: k.tone('bad'), max: b.w - 24 });
            k.pop();
        }
        k.pop();
    });
    k.pop();
}

// ── API Maker : the checks in order ───────────────────────────
function drawCore(k: Kit, f: Frame, L: Layout): void {
    const b = L.core;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    k.core(b.x, b.y, b.w, b.h, { sub: 'authorization', glow: pulse(T, s[4] + T4.done, 1) });
    STAGES.forEach((st, i) => {
        const y = b.y + L.stageTop + i * L.stageH;
        const h = L.stageH - 6;
        const state = stageState(f, i);
        // In the last step : the check each refused request stops at
        const failIdx = FAIL_AT.indexOf(i);
        const failed = f.step === 5 && failIdx >= 0 && T >= s[5] + T5[failIdx];
        const tone: Tone = failed ? 'bad' : st.tone;
        k.push(f.step === 5 && !failed ? 0.45 : 1);
        k.rr(b.x + 10, y, b.w - 20, h, 8);
        k.ctx.fillStyle = failed ? k.tint('bad') : state === 1 ? k.tint(st.tone) : k.pal.node;
        k.ctx.fill();
        k.ctx.strokeStyle = state >= 1 || failed ? k.tone(tone) : k.pal.rowEdge;
        k.ctx.lineWidth = state === 1 || failed ? 1.4 : 1;
        k.ctx.stroke();
        k.badge(b.x + 28, y + h / 2, c ? 22 : 26, st.icon, tone, state === 1 || failed);
        k.text(st.title, b.x + (c ? 46 : 48), y + h / 2 - (c ? 7 : 8), { size: c ? 8.8 : 9.4, weight: 700, max: b.w - 90 });
        k.text(st.detail, b.x + (c ? 46 : 48), y + h / 2 + (c ? 7 : 9), { size: c ? 7.4 : 7.8, weight: 500, mono: true, color: k.pal.muted, max: b.w - (c ? 70 : 90) });
        const mx = b.x + b.w - 26;
        if (failed) k.fail(mx, y + h / 2, 14, ramp(T, s[5] + T5[failIdx], 0.3));
        else if (state === 1) k.spinner(mx, y + h / 2, 5, st.tone);
        else if (state === 2) k.tick(mx, y + h / 2, 14, 1, 'ok');
        k.pop();
    });
}

// ── The auth providers ────────────────────────────────────────
function drawProviders(k: Kit, f: Frame, L: Layout): void {
    const b = L.providers;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    k.push(ramp(T, s[0] + 0.5, 0.4));
    const lit = T >= s[1] + T1.row && f.step < 5;
    k.card(b.x, b.y, b.w, b.h, { title: 'Auth providers', icon: 'user-shield', tone: 'b', tag: 'of this API', glow: pulse(T, s[1] + T1.row, 1) + pulse(T, s[2] + T2.ok, 1) });
    const rows: [string, string, string, string][] = [
        ['google', 'google-login', 'GOOGLE', 'clientId 4817…apps.googleusercontent.com'],
        ['microsoft', 'azure-login', 'AZURE', 'tenant · appId · audience · issuer'],
        ['aws', 'aws-login', 'AWS', 'user pool · region · tokenUse'],
    ];
    rows.forEach(([icon, name, type, detail], i) => {
        const y = providerRowY(L, i);
        const on = i === 0 && lit;
        if (on) {
            k.rr(b.x + 6, y - (c ? 11 : 16), b.w - 12, c ? 22 : 32, 6);
            k.ctx.fillStyle = k.tint('b');
            k.ctx.fill();
        }
        k.icon(icon, b.x + 18, y - (c ? 0 : 6), 10, on ? k.tone('b') : k.pal.muted);
        k.text(name, b.x + 32, y - (c ? 0 : 6), { size: 8.8, weight: 700, mono: true, color: on ? k.tone('b') : k.pal.text });
        k.text(type, b.x + b.w - 12, y - (c ? 0 : 6), { size: 7.6, weight: 700, mono: true, color: k.pal.muted, align: 'right' });
        if (!c) k.text(detail, b.x + 32, y + 9, { size: 7.6, weight: 500, mono: true, color: k.pal.muted, max: b.w - 44 });
        if (i === 0 && T >= s[2] + T2.ok && f.step < 5) k.tick(b.x + b.w - 60, y - (c ? 0 : 6), 12, clamp01((T - s[2] - T2.ok) / 0.4), 'ok');
    });
    k.pop();
}

// ── Your users table : the groups of each user ───────────────
function drawUsers(k: Kit, f: Frame, L: Layout): void {
    const b = L.users;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    k.push(ramp(T, s[0] + 0.6, 0.4));
    const found = T >= s[3] + T3.row;
    k.card(b.x, b.y, b.w, b.h, { title: 'app_users', logo: 'postgresql', tone: 'res', tag: c ? undefined : 'your table', glow: pulse(T, s[3] + T3.row, 1) });
    const cols: TableCol[] = c
        ? [{ label: 'email', w: 104, mono: true }, { label: 'groups', w: 86 }]
        : [{ label: 'email', w: 108, mono: true }, { label: 'groups', w: 92 }];
    const omarLit = f.step === 5 && T >= s[5] + T5[2];
    const rows: TableRow[] = [
        { cells: ['priya@acme.com', 'Sales, Support'], tone: 'res', glow: found && f.step < 5 ? 1 : 0, cellTone: [null, found ? 'cache' : null] },
        { cells: ['omar@acme.com', '—'], tone: 'bad', glow: omarLit ? 1 : 0, cellTone: [null, omarLit ? 'bad' : null] },
    ];
    k.table(b.x + 8, b.y + 36, cols, rows, { rowH: c ? 20 : 22, size: c ? 7.6 : 8.2 });
    k.pop();
}

// ── API Maker groups ──────────────────────────────────────────
function drawGroups(k: Kit, f: Frame, L: Layout): void {
    const b = L.groups;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    k.push(ramp(T, s[0] + 0.7, 0.4));
    const on = T >= s[3] + T3.groups && f.step < 5;
    k.card(b.x, b.y, b.w, b.h, { title: c ? 'Groups' : 'API Maker groups', icon: 'users', tone: 'cache', glow: pulse(T, s[3] + T3.groups, 1) });
    const names = ['Sales', 'Support', 'Admin'];
    let x = b.x + 12;
    let y = b.y + (c ? 44 : 50);
    names.forEach(name => {
        const w = k.pillWidth(name, { size: 8 });
        if (x + w > b.x + b.w - 8) {
            x = b.x + 12;
            y += 22;
        }
        const lit = on && name !== 'Admin';
        k.chip(x, y, name, { size: 8, tone: lit ? 'cache' : 'info', solid: lit });
        x += w + 6;
    });
    if (!c && on) {
        k.push(span(T, s[3] + T3.groups, Infinity, 0.3, 0));
        k.text('their permissions apply', b.x + 12, b.y + b.h - 14, { size: 8, weight: 600, color: k.tone('cache') });
        k.pop();
    }
    k.pop();
}
