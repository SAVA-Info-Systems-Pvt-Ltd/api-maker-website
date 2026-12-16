import { Kit, Pt, pt } from '../feature-kit';
import { FeatureLog, FeatureScene, Frame, Tone, pulse, ramp, typed } from '../feature-scene';

/*
 * Security features : allowed origins, encrypted payloads with a replay window, encrypted answers, two-factor sign-in, fields
 * encrypted or hashed in the database.
 *
 *   browser (allowed origin) ─▶ ✓      browser (other origin) ─▶ 403
 *   mobile app ─▶ { dataEncFE } + x-am-encrypted-payload ─▶ decrypted, checked on time ─▶ answer, encrypted when asked
 *
 * From the backend (utils/CrudHelperUtils.checkAllowedOriginHeader, setPayloadFromEncryptedUserData, checkDataIsOnTimeOrThrowError ;
 * utils/TU AM_00103, AM_00106 ; EGetEncryptedData) : with allowed origins set, a request whose Origin header
 * is not in the list gets 403 "Cross-Origin Request Blocked: The Same Origin Policy disallows reading the remote resource at {origin}" ;
 * a request without an Origin header is not checked. With x-am-encrypted-payload: true, dataEncFE is decrypted with
 * encryptionAlgorithmFETransfer and secretFETransfer of the secret into { data, createdAt } ; older than feTransferDataValidityInSeconds :
 * 400 "Payload expired.". acceptOnlyEncryptedData refuses plain bodies : "Please provide encrypted payload, as this API supports only
 * encrypted payload.". x-am-get-encrypted-data : no_encryption, get_only_encryption, get_data_and_encryption. The conversions
 * `encryption` and `hashing` of a schema store a field as cipher text, or as an HMAC SHA-256 hash (docs : schema/schema.md).
 * Codes by email and the audit of packages are features of API Maker Enterprise, which this page does not show.
 */

interface Box { x: number; y: number; w: number; h: number; }

interface Layout {
    compact: boolean;
    clients: Box[];
    core: Box;
    detail: Box;
}

const WIDE: Layout = {
    compact: false,
    clients: [{ x: 16, y: 14, w: 220, h: 122 }, { x: 16, y: 146, w: 220, h: 122 }, { x: 16, y: 278, w: 220, h: 138 }],
    core: { x: 252, y: 14, w: 236, h: 402 },
    detail: { x: 504, y: 14, w: 240, h: 402 },
};

const COMPACT: Layout = {
    compact: true,
    clients: [{ x: 12, y: 10, w: 114, h: 92 }, { x: 133, y: 10, w: 114, h: 92 }, { x: 254, y: 10, w: 114, h: 92 }],
    core: { x: 12, y: 114, w: 356, h: 250 },
    detail: { x: 12, y: 376, w: 356, h: 330 },
};

const CHECKS: [string, string, string][] = [
    ['Allowed origins', 'globe', 'browsers of your apps only'],
    ['Token · groups', 'id-card', 'who may call what'],
    ['Encrypted payload', 'unlock-keyhole', 'x-am-encrypted-payload'],
    ['On time', 'clock', 'createdAt within 300 s'],
    ['Encrypted answer', 'lock', 'x-am-get-encrypted-data'],
    ['Two-factor sign-in', 'mobile-screen-button', 'admin panel'],
    ['Fields at rest', 'fingerprint', 'encrypted or hashed'],
];

// Which checks light up in each step
const STEP_CHECKS: number[][] = [[0, 1], [0, 1, 2, 3], [0, 1, 2, 3], [0, 1, 2, 3, 4], [5], [6]];

// ── The story, as times from the start of each step ──────────
const T0 = { ok: 0.5, okReply: 1.6, bad: 2.4, badReply: 3.2 };
const T1 = { enc: 0.4, send: 1.6, dec: 2.3, reply: 3.3 };
const T2 = { later: 0.5, send: 1.2, reply: 2.2 };
const T3 = { send: 0.4, reply: 1.6 };
const T4 = { pass: 0.5, code: 1.3, ok: 2.9 };
const T5 = { done: [1.2, 2.2] };

export const SECURITY: FeatureScene = {
    id: 'security',
    aria: 'Diagram of the security features of API Maker: a browser on an allowed origin gets its answer while a browser on another '
        + 'origin gets 403. A mobile app sends an encrypted payload that API Maker decrypts with the transfer key of the secret; the same '
        + 'payload sent again ten minutes later is refused as expired. The answer comes back encrypted when the app asks for it. Admin '
        + 'users sign in with a code from their authenticator app, and the schema stores sensitive fields encrypted or hashed.',
    wide: [760, 430],
    compact: [380, 716],
    steps: [
        {
            label: 'Origins',
            icon: 'fa-globe',
            title: 'Only the browsers of your apps.',
            text: 'List the origins of your web apps. A browser request from any other origin gets 403 before anything runs. Calls without an Origin header, like servers, are not affected.',
            duration: 4.5,
            stillAt: 4,
        },
        {
            label: 'Encrypted in',
            icon: 'fa-unlock-keyhole',
            title: 'Bodies stay unreadable on the way.',
            text: 'The app encrypts { data, createdAt } with the transfer key of your secret and sends dataEncFE. Turn on acceptOnlyEncryptedData and plain bodies are refused.',
            duration: 5,
            stillAt: 4.5,
        },
        {
            label: 'Replay',
            icon: 'fa-clock',
            title: 'A captured request expires.',
            text: 'The payload carries its creation time. Sent again after feTransferDataValidityInSeconds, 300 seconds here, it is refused: Payload expired.',
            duration: 4.5,
            stillAt: 4,
        },
        {
            label: 'Encrypted out',
            icon: 'fa-lock',
            title: 'The answer can go back encrypted.',
            text: 'x-am-get-encrypted-data asks for the answer in encryptedData, alone or next to data.',
            duration: 4.5,
            stillAt: 4,
        },
        {
            label: 'Two-factor',
            icon: 'fa-mobile-screen-button',
            title: 'Two-factor sign-in for the admin panel.',
            text: 'The root user can require a code from an authenticator app. Recovery codes are shown once and stored hashed.',
            duration: 4.5,
            stillAt: 4,
        },
        {
            label: 'At rest',
            icon: 'fa-fingerprint',
            title: 'Sensitive fields, encrypted or hashed.',
            text: 'The schema says which ones, with the keys of your secret. Your code on the server reads an encrypted field back; a hashed one can only be looked up.',
            duration: 4.5,
            stillAt: 4,
        },
    ],
    legend: [['req', 'Request'], ['ok', 'Allowed'], ['write', 'Encrypted'], ['bad', 'Refused']],
    metrics: [
        { label: 'Origins', unit: 'allowed', initial: '2', value: () => '2' },
        { label: 'Refused', unit: 'requests', initial: '0', value: f => String([f.s[0] + T0.badReply, f.s[2] + T2.reply].filter(t => f.T >= t).length) },
        { label: 'Replay window', unit: 'seconds', initial: '300', value: () => '300' },
        { label: 'Encrypted', unit: 'in and out', initial: '0', value: f => String([f.s[1] + T1.dec, f.s[3] + T3.reply].filter(t => f.T >= t).length) },
    ],
    logs: (s: number[]): FeatureLog[] => [
        { at: s[0] + T0.okReply, text: 'Origin https://app.shop.com · allowed · 200', tone: 'ok' },
        { at: s[0] + T0.badReply, text: '403 · Cross-Origin Request Blocked · https://evil.example', tone: 'bad' },
        { at: s[1] + T1.dec, text: 'dataEncFE decrypted with secretFETransfer · createdAt 4 s ago', tone: 'write' },
        { at: s[2] + T2.reply, text: '400 · Payload expired. · created 10 min ago', tone: 'bad' },
        { at: s[3] + T3.reply, text: 'x-am-get-encrypted-data: get_only_encryption · encryptedData', tone: 'write' },
        { at: s[4] + T4.ok, text: 'admin priya · authenticator code · signed in', tone: 'ok' },
        { at: s[5] + T5.done[1], text: 'customers · contact_email encrypted · tax_id hashed', tone: 'write' },
    ],
    draw,
};

function draw(k: Kit, f: Frame): void {
    const L = f.compact ? COMPACT : WIDE;
    drawClients(k, f, L);
    drawCore(k, f, L);
    drawDetail(k, f, L);
    drawWires(k, f, L);
    drawTrips(k, f, L);
}

// ── Paths ─────────────────────────────────────────────────────
function clientToCore(L: Layout, i: number): Pt[] {
    const b = L.clients[i];
    const c = L.core;
    if (L.compact) {
        const x = b.x + b.w / 2;
        return [pt(x, b.y + b.h), pt(x, c.y)];
    }
    const y = b.y + b.h / 2;
    return [pt(b.x + b.w, y), pt(c.x, y)];
}

function coreToDetail(L: Layout): Pt[] {
    const c = L.core;
    const d = L.detail;
    if (L.compact) return [pt(c.x + c.w / 2, c.y + c.h), pt(c.x + c.w / 2, d.y)];
    const y = c.y + c.h / 2;
    return [pt(c.x + c.w, y), pt(d.x, y)];
}

const back = (pts: Pt[]) => pts.slice().reverse();

function drawWires(k: Kit, f: Frame, L: Layout): void {
    const a = ramp(f.T, f.s[0] + 0.3, 0.4);
    const tones: Tone[] = ['ok', 'bad', 'write'];
    tones.forEach((tone, i) => k.wire(clientToCore(L, i), { flow: tone, active: f.step <= 3 ? 0.4 : 0.1, alpha: a * (f.step <= 3 ? 1 : 0.4) }));
    k.wire(coreToDetail(L), { flow: 'info', active: 0.3, alpha: a });
}

function drawTrips(k: Kit, f: Frame, L: Layout): void {
    const s = f.s;
    const T = f.T;
    k.flight(clientToCore(L, 0), T, s[0] + T0.ok, 0.45, 'req');
    k.flight(back(clientToCore(L, 0)), T, s[0] + T0.okReply - 0.45, 0.45, 'ok');
    k.flight(clientToCore(L, 1), T, s[0] + T0.bad, 0.45, 'req');
    k.flight(back(clientToCore(L, 1)), T, s[0] + T0.badReply - 0.45, 0.45, 'bad');
    k.flight(clientToCore(L, 2), T, s[1] + T1.send, 0.45, 'write');
    k.flight(back(clientToCore(L, 2)), T, s[1] + T1.reply - 0.45, 0.45, 'ok');
    k.flight(clientToCore(L, 2), T, s[2] + T2.send, 0.45, 'write');
    k.flight(back(clientToCore(L, 2)), T, s[2] + T2.reply - 0.45, 0.45, 'bad');
    k.flight(clientToCore(L, 2), T, s[3] + T3.send, 0.45, 'req');
    k.flight(back(clientToCore(L, 2)), T, s[3] + T3.reply - 0.45, 0.45, 'write');
}

// ── The callers ───────────────────────────────────────────────
function drawClients(k: Kit, f: Frame, L: Layout): void {
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    const list: [string, string, string, Tone][] = [
        ['Web app', 'globe', 'https://app.shop.com', 'ok'],
        ['Other site', 'globe', 'https://evil.example', 'bad'],
        ['Mobile app', 'mobile-screen', 'encrypts its bodies', 'write'],
    ];
    list.forEach(([name, icon, sub, tone], i) => {
        const b = L.clients[i];
        const active = f.step <= 3 && (i < 2 ? f.step === 0 : f.step >= 1);
        k.push(active ? 1 : 0.5);
        const glow = i === 0 ? pulse(T, s[0] + T0.okReply, 1.2) : i === 1 ? pulse(T, s[0] + T0.badReply, 1.2) : pulse(T, s[1] + T1.reply, 1.2) + pulse(T, s[2] + T2.reply, 1.2);
        k.card(b.x, b.y, b.w, b.h, { title: name, icon, tone, glow });
        const x = b.x + 12;
        const w = b.w - 24;
        k.text(c ? sub.replace('https://', '') : sub, x, b.y + 46, { size: c ? 6.8 : 7.8, weight: 700, mono: i < 2, color: k.tone(tone), max: w });
        let status = '';
        let st: Tone = 'info';
        if (i === 0 && T >= s[0] + T0.okReply) {
            status = '200 · allowed';
            st = 'ok';
        } else if (i === 1 && T >= s[0] + T0.badReply) {
            status = '403 · blocked';
            st = 'bad';
        } else if (i === 2) {
            if (f.step === 2 && T >= s[2] + T2.reply) {
                status = '400 · expired';
                st = 'bad';
            } else if ((f.step === 1 && T >= s[1] + T1.reply) || (f.step === 3 && T >= s[3] + T3.reply)) {
                status = f.step === 3 ? '200 · encrypted' : '201 · decrypted';
                st = f.step === 3 ? 'write' : 'ok';
            }
        }
        if (status) k.chip(x, b.y + (c ? 70 : 72), status, { size: c ? 6.8 : 7.6, tone: st, solid: true, mono: true });
        if (!c && i === 2) {
            k.text('shares secretFETransfer', x, b.y + 98, { size: 7.4, weight: 500, color: k.pal.muted, max: w });
            k.text('with API Maker', x, b.y + 112, { size: 7.4, weight: 500, color: k.pal.muted, max: w });
        }
        k.pop();
    });
}

// ── API Maker : its checks ────────────────────────────────────
function drawCore(k: Kit, f: Frame, L: Layout): void {
    const b = L.core;
    const T = f.T;
    const s = f.s;
    const c = L.compact;
    k.core(b.x, b.y, b.w, b.h, { sub: 'before your API' });
    const lit = STEP_CHECKS[f.step];
    const refused = f.step === 0 ? (T >= s[0] + T0.bad + 0.3 ? 0 : -1) : f.step === 2 ? (T >= s[2] + T2.reply - 0.4 ? 3 : -1) : -1;
    CHECKS.forEach(([name, icon, sub], i) => {
        const cols = c ? 2 : 1;
        const col = c ? i % 2 : 0;
        const row = c ? Math.floor(i / 2) : i;
        const w = (b.w - 20 - (cols - 1) * 8) / cols;
        const x = b.x + 10 + col * (w + 8);
        const h = c ? 44 : 44;
        const y = b.y + (c ? 38 : 40) + row * (h + (c ? 8 : 7)) + (!c && i >= 5 ? 10 : 0);
        const on = lit.includes(i);
        const bad = refused === i;
        const tone: Tone = bad ? 'bad' : on ? (i === 2 || i === 4 ? 'write' : 'ok') : 'info';
        k.rr(x, y, w, h, 8);
        k.ctx.fillStyle = on || bad ? k.tint(tone) : k.pal.node;
        k.ctx.fill();
        k.ctx.strokeStyle = on || bad ? k.tone(tone) : k.pal.rowEdge;
        k.ctx.lineWidth = on ? 1.3 : 1;
        k.rr(x, y, w, h, 8);
        k.ctx.stroke();
        k.badge(x + 18, y + h / 2, 22, bad ? 'xmark' : icon, tone, on || bad);
        k.text(name, x + 34, y + h / 2 - 7, { size: 8.4, weight: 700, color: k.pal.text, max: w - 40 });
        k.text(sub, x + 34, y + h / 2 + 8, { size: 7, weight: 500, mono: i === 2 || i === 4, color: k.pal.muted, max: w - 40 });
    });
    if (!c) {
        const y = b.y + 40 + 5 * 51 + 2;
        k.text('the admin panel, and the data at rest', b.x + 12, y, { size: 7, weight: 700, color: k.pal.faint });
    }
}

// ── What each step shows ──────────────────────────────────────
function drawDetail(k: Kit, f: Frame, L: Layout): void {
    const b = L.detail;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    const x = b.x + 12;
    const w = b.w - 24;
    const size = c ? 7 : 6.9;
    const a = ramp(T, s[f.step] + 0.05, 0.35);
    k.push(a);
    if (f.step === 0) {
        const lines = ['// root settings', 'allowedOrigins: [', '  \'https://app.shop.com\',', '  \'https://admin.shop.com\',', '],'];
        k.editor(b.x, b.y, b.w, 118, lines, { title: 'settings', size, lh: 15, padY: 8 });
        const ra = ramp(T, s[0] + T0.badReply, 0.3);
        let y = b.y + 136;
        const oa = ramp(T, s[0] + T0.okReply, 0.3);
        k.push(oa);
        const sw = k.status(x - 12 + 12, y, 200, { size: 7.8 });
        k.text('Origin: https://app.shop.com', x + sw + 6, y, { size: 7.4, weight: 700, mono: true, color: k.tone('ok'), max: w - sw - 6 });
        k.pop();
        y += 28;
        k.push(ra);
        k.status(x, y, 403, { size: 7.8 });
        const msg = ['Cross-Origin Request Blocked: The Same', 'Origin Policy disallows reading the', 'remote resource at https://evil.example'];
        msg.forEach((m, i) => k.text(m, x, y + 18 + i * 13, { size: 7.2, weight: 600, color: k.tone('bad'), max: w }));
        k.pop();
        k.text('No Origin header, like servers :', x, b.y + b.h - 36, { size: 7.6, weight: 700, color: k.pal.muted, max: w });
        k.text('not checked.', x, b.y + b.h - 22, { size: 7.6, weight: 600, color: k.pal.muted, max: w });
    } else if (f.step === 1 || f.step === 2) {
        const req = [
            'POST …/bank/main/transfers/save-single-or-multiple',
            'x-am-authorization: <API user token>',
            'x-am-encrypted-payload: true',
            '',
            '{ "dataEncFE": "U2FsdGVkX1+q3n0T…" }',
        ];
        k.editor(b.x, b.y, b.w, 124, req, { title: f.step === 2 ? 'the same request, 10 min later' : 'request', lang: 'http', size: 6.4, lh: 15, padY: 8, reveal: f.step === 1 ? typed(T, s[1] + T1.enc, 140, Kit.chars(req)) : undefined });
        let y = b.y + 142;
        if (f.step === 1) {
            const da = ramp(T, s[1] + T1.dec, 0.3);
            k.text('decrypted with secretFETransfer :', x - 12 + 12, y, { size: 7.6, weight: 700, color: k.pal.muted, max: w });
            k.push(da);
            k.code(x, y + 12, ['{ data: { amount: 250, to: \'ACC-77\' },', '  createdAt: \'2026-09-30T10:42:07Z\' }'], { size: 7.2, lh: 14, onCard: true, max: w });
            k.pop();
            y += 58;
            k.push(ramp(T, s[1] + T1.reply, 0.3));
            k.text('acceptOnlyEncryptedData on the table :', x, y, { size: 7.6, weight: 700, color: k.pal.muted, max: w });
            k.text('a plain body gets', x, y + 16, { size: 7.4, weight: 500, color: k.pal.muted, max: w });
            k.text('"Please provide encrypted payload, as', x, y + 30, { size: 7.2, weight: 600, color: k.tone('bad'), max: w });
            k.text('this API supports only encrypted payload."', x, y + 43, { size: 7.2, weight: 600, color: k.tone('bad'), max: w });
            k.pop();
        } else {
            // The validity window
            k.text('createdAt : 10:42:07 · now : 10:52:07', x, y, { size: 7.6, weight: 700, mono: true, color: k.pal.text, max: w });
            const v = Math.min(1, ramp(T, s[2] + T2.later, 1.2) * 2);
            k.bar(x, y + 14, w, 6, v, v >= 1 ? 'bad' : 'warn');
            k.text('300 s', x + w * 0.5, y + 30, { size: 7.2, weight: 700, mono: true, color: k.tone('warn'), align: 'center' });
            k.text('600 s', x + w, y + 30, { size: 7.2, weight: 700, mono: true, color: k.tone('bad'), align: 'right' });
            const ra = ramp(T, s[2] + T2.reply, 0.3);
            k.push(ra);
            const sw = k.status(x, y + 56, 400, { size: 7.8 });
            k.text('Payload expired.', x + sw + 8, y + 56, { size: 8.4, weight: 700, color: k.tone('bad') });
            k.text('A captured request can not be replayed', x, y + 80, { size: 7.6, weight: 600, color: k.pal.muted, max: w });
            k.text('after the window of your secret.', x, y + 94, { size: 7.6, weight: 600, color: k.pal.muted, max: w });
            k.pop();
        }
    } else if (f.step === 3) {
        const req = ['GET …/bank/main/transfers/get-by-id/77', 'x-am-authorization: <API user token>', 'x-am-get-encrypted-data: get_only_encryption'];
        k.editor(b.x, b.y, b.w, 96, req, { title: 'request', lang: 'http', size: 6.4, lh: 15, padY: 8 });
        const ra = ramp(T, s[3] + T3.reply, 0.3);
        let y = b.y + 114;
        k.push(ra);
        const sw = k.status(x, y, 200, { size: 7.8 });
        k.text('the answer, encrypted', x + sw + 8, y, { size: 7.8, weight: 700, color: k.tone('write') });
        k.code(x, y + 14, ['{ "success": true,', '  "encryptedData": "U2FsdGVkX19…" }'], { size: 7.2, lh: 14, onCard: true, lang: 'json', max: w });
        k.pop();
        y += 64;
        k.text('x-am-get-encrypted-data :', x, y, { size: 7.6, weight: 700, color: k.pal.muted });
        const vals: [string, string][] = [['no_encryption', 'data only'], ['get_only_encryption', 'encryptedData only'], ['get_data_and_encryption', 'both']];
        vals.forEach(([v, t], i) => {
            const yy = y + 18 + i * 20;
            const on = i === 1;
            k.chip(x, yy, v, { size: 7, tone: on ? 'write' : 'info', solid: on, mono: true });
            k.text(t, x + w, yy, { size: 7.2, weight: 500, color: k.pal.muted, align: 'right' });
        });
    } else if (f.step === 4) {
        k.card(b.x, b.y, b.w, b.h, { title: 'Sign in · admin panel', icon: 'user-lock', tone: 'ok' });
        let y = b.y + 48;
        const pa = ramp(T, s[4] + T4.pass, 0.3);
        k.push(0.4 + 0.6 * pa);
        k.text('priya · password', x, y, { size: 8, weight: 700, color: k.pal.text });
        if (pa > 0.5) k.tick(x + w - 6, y, 11, ramp(T, s[4] + T4.pass, 0.3), 'ok');
        k.pop();
        y += 28;
        k.text('code from your authenticator app', x, y, { size: 7.8, weight: 700, color: k.pal.muted, max: w });
        const code = '482915';
        const shown = typed(T, s[4] + T4.code, 5, code.length);
        const cw = (w - 25) / 6;
        for (let i = 0; i < 6; i++) {
            const cx = x + i * (cw + 5);
            k.rr(cx, y + 12, cw, 24, 5);
            k.ctx.fillStyle = i < shown ? k.tint('ok') : k.pal.row;
            k.ctx.fill();
            if (i < shown) k.text(code[i], cx + cw / 2, y + 24, { size: 10, weight: 700, mono: true, color: k.tone('ok'), align: 'center' });
        }
        y += 52;
        const oa = ramp(T, s[4] + T4.ok, 0.3);
        k.push(oa);
        k.chip(x, y, 'signed in', { size: 7.8, tone: 'ok', icon: 'circle-check', solid: true });
        k.pop();
        y += 30;
        const rows = ['any authenticator app', 'recovery codes : shown once, stored hashed', 'required by the root user'];
        rows.forEach((r, i) => {
            k.dot(x + 3, y + i * 18, 2.4, k.tone('ok'));
            k.text(r, x + 10, y + i * 18, { size: 7.4, weight: 500, color: k.pal.muted, max: w - 10 });
        });
    } else {
        // What the schema says, then each field as the database keeps it
        const lines = ['contact_email: { __type: EType.string,', '  conversions: { encryption: true } },', 'tax_id: { __type: EType.string,', '  conversions: { hashing: true } },'];
        k.editor(b.x, b.y, b.w, 106, lines, { title: 'customers · schema', size, lh: 15, padY: 8 });
        k.text('in the database :', x, b.y + 126, { size: 7.6, weight: 700, color: k.pal.muted });
        const fields: [string, string, string, string][] = [
            ['contact_email', 'asha@shop.com', 'U2FsdGVkX19tQx7…', 'lock'],
            ['tax_id', 'GB 214 5571 08', '9c41f0a7d2be5e18…', 'fingerprint'],
        ];
        fields.forEach(([name, sent, stored, icon], i) => {
            const y = b.y + 152 + i * 64;
            const done = ramp(T, s[5] + T5.done[i], 0.35);
            k.rr(x, y - 14, w, 54, 8);
            k.ctx.fillStyle = done > 0 ? k.tint('write') : k.pal.row;
            k.ctx.fill();
            k.text(name, x + 10, y, { size: 8, weight: 700, mono: true, color: k.pal.text, max: w - 40 });
            k.push(1 - done);
            k.text(sent, x + 10, y + 20, { size: 7.8, weight: 500, mono: true, color: k.pal.muted, max: w - 40 });
            k.pop();
            k.push(done);
            k.text(stored, x + 10, y + 20, { size: 7.8, weight: 700, mono: true, color: k.tone('write'), max: w - 40 });
            k.badge(x + w - 18, y + 13, 20, icon, 'write', true);
            k.pop();
        });
        const y = b.y + 284;
        k.text('encryption : read back on the server', x, y, { size: 7.6, weight: 600, color: k.pal.muted, max: w });
        k.text('hashing : the same text, the same hash', x, y + 15, { size: 7.6, weight: 600, color: k.pal.muted, max: w });
    }
    k.pop();
}
