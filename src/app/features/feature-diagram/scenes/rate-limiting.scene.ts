import { Kit, Pt, TableCol, TableRow, pt } from '../feature-kit';
import { FeatureLog, FeatureScene, Frame, Tone, counted, pulse, ramp, span, typed } from '../feature-scene';

/*
 * Rate limiting : the plans and the rules are rows of tables in your own database ; each server counts in its memory, and the
 * servers add their counts together in one Redis.
 *
 *   callers (through Cloudflare) ─▶ servers (rules and counts in memory : who calls, which plan) ─▶ answers ; Redis (the counts added together)
 *                                        ▲                                                  ▲   │
 *   your database : rate_limit_plans, rate_limit_rules ──┘          your code (every runner) ──┘   └─▶ rate_limit_usage
 *
 * From the backend, api_maker_be_rust (am-core/src/rate_limit) : the tables are read through the APIs of the account and kept in
 * memory by every server ; a row written through API Maker is told to every server (on_table_changed). Once the caller is known
 * (after the access check), a rule which blocks answers 403 with no count ; the plan is the first place which says one : a rule
 * of the user, the plan column of the user, a rule of the API user, tenant, header or address, a group, the default plan. Every
 * limit of the call is checked, then counted, in the memory of the server : all or none, with no wait. In the background the servers add
 * their counts together in the installation's Redis, several times a second, so a limit holds for every server. A call
 * which passes carries RateLimit-* headers ; one too many is answered 429 with Retry-After. g.sys.system.rateLimit is answered
 * by the agent of the runner with its own connection to Redis. One server writes the totals into rate_limit_usage once a period (a minute by default) is over.
 */

interface Box { x: number; y: number; w: number; h: number; }

interface Layout {
    compact: boolean;
    callers: Box;
    servers: Box;
    redis: Box;
    answers: Box;
    code: Box;
    db: Box;
}

const WIDE: Layout = {
    compact: false,
    callers: { x: 16, y: 14, w: 200, h: 170 },
    servers: { x: 232, y: 14, w: 272, h: 170 },
    redis: { x: 520, y: 14, w: 224, h: 170 },
    answers: { x: 424, y: 198, w: 320, h: 100 },
    code: { x: 424, y: 312, w: 320, h: 108 },
    db: { x: 16, y: 198, w: 392, h: 222 },
};

const COMPACT: Layout = {
    compact: true,
    callers: { x: 12, y: 10, w: 356, h: 150 },
    servers: { x: 12, y: 174, w: 356, h: 136 },
    redis: { x: 12, y: 324, w: 356, h: 156 },
    answers: { x: 12, y: 494, w: 356, h: 100 },
    code: { x: 12, y: 608, w: 356, h: 108 },
    db: { x: 12, y: 730, w: 356, h: 232 },
};

const SERVERS = ['server1', 'server2', 'server3'];

interface Caller { name: string; sub: string; icon: string; tone: Tone; }

const CALLERS: Caller[] = [
    { name: 'Ada', sub: 'end user · tenant acme', icon: 'user', tone: 'b' },
    { name: 'Ben', sub: 'end user · no plan of his own', icon: 'user', tone: 'a' },
    { name: '198.51.100.7', sub: 'a scraper', icon: 'robot', tone: 'bad' },
];

const CODE = [
    'const ai = await g.sys.system.rateLimit({',
    '    key: `ai:${tenant}`, maxCalls: 60, windowSeconds: 60,',
    "    algorithm: 'tokenBucket', burst: 10, cost: 3 });",
];
const CODE_ANSWER = '// ai.allowed : true · ai.remaining : 7';
const CODE_CHARS = CODE.reduce((n, line) => n + line.length, 0);

// ── The story, as times from the start of each step ──────────
const T0 = { rows: 0.3, write: 1.6, told: 2.6 };
const T1 = { ada: 0.3, chain: 0.8, count: 2.3, answer: 2.8, scraper: 3.3 };
const T2 = { calls: 0.3, redis: 1.0, count: 1.5, answer: 1.9 };
const T3 = { call: 0.3, redis: 0.9, no: 1.3, answer: 1.7 };
const T4 = { type: 0.2, ask: 2.0, answer: 2.5, usage: 3.4 };

export const RATE_LIMITING: FeatureScene = {
    id: 'rate-limiting',
    aria: 'Diagram of rate limiting in API Maker: the plans and the rules are rows of tables in your own database. Your billing app '
        + 'writes a rule which puts the tenant acme on the plan pro, and every server reads the rules again at once. Ada of acme calls: '
        + 'the server finds her plan from the rule and counts the call in its memory, with no wait, and the answer says what is left. '
        + 'A scraper whose network a rule blocks is refused with 403 and counted nowhere. Ben, on the free plan of two exports an hour, '
        + 'calls two servers: the servers add their counts together, so both exports count against one limit. His third export is '
        + 'refused with 429 and Retry-After, and none '
        + 'of his other limits is used. Code limits itself with g.sys.system.rateLimit, and one server writes the totals into the '
        + 'table rate_limit_usage once a minute.',
    wide: [760, 430],
    compact: [380, 972],
    steps: [
        {
            label: 'Rows of your tables',
            icon: 'fa-table',
            title: 'The plans and the rules are rows of your own tables.',
            text: 'rate_limit_plans says what each plan allows, rate_limit_rules who is on which plan, blocked or allowed. Your billing app writes a row when acme buys the plan pro, and every server reads the rules again at once.',
            duration: 4.8,
            stillAt: 4.5,
        },
        {
            label: 'Who calls',
            icon: 'fa-user-tag',
            title: 'Every call finds its caller and its plan.',
            text: 'Ada belongs to the tenant acme, and a rule gives acme the plan pro: her call is counted against 10 000 a day, and the answer says what is left. A scraper whose network a rule blocks gets 403, counted nowhere.',
            duration: 5.2,
            stillAt: 4.9,
        },
        {
            label: 'One count',
            icon: 'fa-server',
            title: 'One count for every server.',
            text: 'Ben has no plan of his own, so he gets the default plan free: two exports an hour. His two exports reach two servers. Each server counts in its memory, with no wait, and the servers add their counts together in Redis several times a second.',
            duration: 4.6,
            stillAt: 4.3,
        },
        {
            label: '429',
            icon: 'fa-ban',
            title: 'One too many: 429, and when to come back.',
            text: 'The third export is refused with 429 and Retry-After. The check is all or none: a call one limit refuses uses up none of the others, so Ben keeps the calls of his day.',
            duration: 4.4,
            stillAt: 4.1,
        },
        {
            label: 'Code and usage',
            icon: 'fa-code',
            title: 'Your code limits itself, your tables keep the totals.',
            text: 'g.sys.system.rateLimit counts what your code names, here the calls to an AI service, in a token bucket: the runner asks Redis itself, in every language. Once a minute one server writes the totals into rate_limit_usage, for billing.',
            duration: 5.6,
            stillAt: 5.3,
        },
    ],
    legend: [['sync', 'Told to every server'], ['req', 'Calls'], ['cache', 'Counts added together'], ['ok', 'Passes'], ['bad', 'Refused'], ['write', 'Usage']],
    metrics: [
        { label: 'Refused', unit: '403 and 429', initial: '0', value: f => String(refused(f)) },
        { label: 'Servers', unit: 'sharing one count', initial: '3', value: () => '3' },
        { label: 'Redis', unit: 'round trips per call', initial: '0', value: () => '0' },
        { label: 'Tables', unit: 'read per call', initial: '0', value: () => '0' },
    ],
    logs: (s: number[]): FeatureLog[] => [
        { at: s[0] + T0.write, text: 'INSERT INTO rate_limit_rules · tenant acme → plan pro', tone: 'write' },
        { at: s[0] + T0.told, text: 'rate_limit_rules changed · every server reads it again', tone: 'sync' },
        { at: s[1] + T1.chain, text: 'Ada · tenant acme · a rule gives the plan pro', tone: 'info' },
        { at: s[1] + T1.answer, text: '200 · RateLimit-Remaining: 2587', tone: 'ok' },
        { at: s[1] + T1.scraper + 0.4, text: '198.51.100.7 · a rule blocks 198.51.100.0/24 · 403', tone: 'bad' },
        { at: s[2] + T2.count, text: 'server1 and server3 at the same moment · exports 2 of 2', tone: 'cache' },
        { at: s[3] + T3.answer, text: '429 · Retry-After: 2280 · the other limits keep their count', tone: 'bad' },
        { at: s[4] + T4.ask, text: 'g.sys.system.rateLimit · the runner asks Redis itself', tone: 'cache' },
        { at: s[4] + T4.usage, text: 'rate_limit_usage · the totals of the last minute', tone: 'write' },
    ],
    draw,
};

// ── What the story says at a time ─────────────────────────────
function refused(f: Frame): number {
    return counted(f.T, [f.s[1] + T1.scraper + 0.4, f.s[3] + T3.answer]);
}

function proUsed(f: Frame): number {
    return 7412 + counted(f.T, [f.s[1] + T1.count]);
}

function exportsUsed(f: Frame): number {
    return counted(f.T, [f.s[2] + T2.count, f.s[2] + T2.count + 0.15]);
}

function freeUsed(f: Frame): number {
    return 41 + exportsUsed(f);
}

function draw(k: Kit, f: Frame): void {
    const L = f.compact ? COMPACT : WIDE;
    drawWires(k, f, L);
    drawCallers(k, f, L);
    drawServers(k, f, L);
    drawRedis(k, f, L);
    drawAnswers(k, f, L);
    drawCode(k, f, L);
    drawDb(k, f, L);
    drawTrips(k, f, L);
}

// ── Places and paths ──────────────────────────────────────────
function callerY(L: Layout, i: number): number {
    return L.callers.y + (L.compact ? 46 : 52) + i * (L.compact ? 32 : 38);
}

function serverAt(L: Layout, i: number): Pt {
    const b = L.servers;
    const gap = (b.w - 24) / SERVERS.length;
    return pt(b.x + 12 + gap * i + gap / 2, b.y + (L.compact ? 50 : 54));
}

// The lane of the servers' card the calls take, clear of the servers and their names
function lane(L: Layout): number {
    return L.servers.y + (L.compact ? 29 : 120);
}

function callerToServer(L: Layout, i: number, server: number): Pt[] {
    const c = L.callers;
    const s = serverAt(L, server);
    if (L.compact) {
        const x = c.x + c.w - 24;
        return [pt(x, c.y + c.h), pt(x, lane(L)), pt(s.x, lane(L)), pt(s.x, s.y - 13)];
    }
    const y = callerY(L, i);
    const x = c.x + c.w + 8;
    return [pt(c.x + c.w, y), pt(x, y), pt(x, lane(L)), pt(s.x, lane(L)), pt(s.x, s.y + 14)];
}

function serverToRedis(L: Layout, server: number): Pt[] {
    const s = serverAt(L, server);
    const r = L.redis;
    if (L.compact) return [pt(s.x, s.y + 13), pt(s.x, L.servers.y + L.servers.h), pt(s.x, r.y)];
    const x = L.servers.x + L.servers.w - 8;
    const y = r.y + 60;
    return [pt(s.x, s.y + 14), pt(s.x, lane(L)), pt(x, lane(L)), pt(x, y), pt(r.x, y)];
}

function redisToAnswers(L: Layout): Pt[] {
    const r = L.redis;
    const x = L.compact ? r.x + r.w / 2 : r.x + 112;
    return [pt(x, r.y + r.h), pt(x, L.answers.y)];
}

function dbToServers(L: Layout): Pt[] {
    const d = L.db;
    const s = L.servers;
    if (L.compact) return [pt(d.x, d.y + 22), pt(d.x - 6, d.y + 22), pt(d.x - 6, s.y + 22), pt(s.x, s.y + 22)];
    const x = d.x + 304;
    return [pt(x, d.y), pt(x, s.y + s.h)];
}

function codeToRedis(L: Layout): Pt[] {
    const c = L.code;
    const r = L.redis;
    const x = L.compact ? c.x + c.w + 4 : c.x + c.w + 8;
    const y = L.compact ? r.y + 104 : r.y + 120;
    return [pt(c.x + c.w, c.y + 40), pt(x, c.y + 40), pt(x, y), pt(r.x + r.w, y)];
}

function usageY(L: Layout): number {
    return L.db.y + (L.compact ? 196 : 192);
}

function redisToUsage(L: Layout): Pt[] {
    const r = L.redis;
    const d = L.db;
    const y = usageY(L);
    if (L.compact) {
        const x = r.x + r.w + 9;
        return [pt(r.x + r.w, r.y + r.h - 24), pt(x, r.y + r.h - 24), pt(x, y), pt(d.x + d.w, y)];
    }
    const top = r.y + r.h + 7;
    const x = d.x + d.w + 8;
    return [pt(r.x + 20, r.y + r.h), pt(r.x + 20, top), pt(x, top), pt(x, y), pt(d.x + d.w, y)];
}

function drawWires(k: Kit, f: Frame, L: Layout): void {
    const a = ramp(f.T, f.s[0] + 0.2, 0.4);
    const lit = (step: number, on = 0.8) => (f.step === step ? on : 0.15);
    k.wire(dbToServers(L), { flow: 'sync', active: lit(0), alpha: a });
    if (L.compact) {
        k.wire([pt(L.callers.x + L.callers.w - 24, L.callers.y + L.callers.h), pt(L.callers.x + L.callers.w - 24, L.servers.y)], { flow: 'req', active: f.step === 1 || f.step === 2 || f.step === 3 ? 0.7 : 0.15, alpha: a });
    } else {
        CALLERS.forEach((_, i) => k.wire([pt(L.callers.x + L.callers.w, callerY(L, i)), pt(L.servers.x, callerY(L, i))], { flow: i === 2 ? 'bad' : 'req', active: callerLit(f, i), alpha: a }));
    }
    const sr = L.compact
        ? [pt(L.servers.x + L.servers.w / 2, L.servers.y + L.servers.h), pt(L.servers.x + L.servers.w / 2, L.redis.y)]
        : [pt(L.servers.x + L.servers.w, L.redis.y + 60), pt(L.redis.x, L.redis.y + 60)];
    k.wire(sr, { flow: 'cache', active: f.step >= 1 && f.step <= 3 ? 0.7 : 0.15, alpha: a });
    k.wire(redisToAnswers(L), { flow: f.step === 3 ? 'bad' : 'ok', active: f.step >= 1 && f.step <= 3 ? 0.7 : 0.15, alpha: a });
    k.wire(codeToRedis(L), { flow: 'cache', active: lit(4, 0.7), alpha: a });
    k.wire(redisToUsage(L), { flow: 'write', active: f.step === 4 && f.T >= f.s[4] + T4.usage - 0.5 ? 0.8 : 0.15, alpha: a });
}

function callerLit(f: Frame, i: number): number {
    if (i === 0) return f.step === 1 ? 0.8 : 0.15;
    if (i === 1) return f.step === 2 || f.step === 3 ? 0.8 : 0.15;
    return f.step === 1 && f.st >= T1.scraper ? 0.8 : 0.15;
}

function drawTrips(k: Kit, f: Frame, L: Layout): void {
    const s = f.s;
    const T = f.T;
    k.flight(dbToServers(L), T, s[0] + T0.told - 0.4, 0.5, 'sync', { r: 3.6 });
    // Ada : server1, then Redis
    k.flight(callerToServer(L, 0, 0), T, s[1] + T1.ada, 0.45, 'req');
    k.flight(serverToRedis(L, 0), T, s[1] + T1.count - 0.4, 0.4, 'cache');
    k.flight(redisToAnswers(L), T, s[1] + T1.answer - 0.3, 0.3, 'ok');
    // The scraper : server2, refused there
    k.flight(callerToServer(L, 2, 1), T, s[1] + T1.scraper, 0.4, 'bad');
    // Ben's two exports, on two servers at once
    k.flight(callerToServer(L, 1, 0), T, s[2] + T2.calls, 0.5, 'req');
    k.flight(callerToServer(L, 1, 2), T, s[2] + T2.calls, 0.5, 'req');
    k.flight(serverToRedis(L, 0), T, s[2] + T2.redis, 0.45, 'cache');
    k.flight(serverToRedis(L, 2), T, s[2] + T2.redis, 0.45, 'cache');
    k.flight(redisToAnswers(L), T, s[2] + T2.answer - 0.3, 0.3, 'ok');
    // The third export
    k.flight(callerToServer(L, 1, 1), T, s[3] + T3.call, 0.45, 'req');
    k.flight(serverToRedis(L, 1), T, s[3] + T3.redis - 0.15, 0.4, 'cache');
    k.flight(redisToAnswers(L), T, s[3] + T3.answer - 0.3, 0.3, 'bad');
    // The code, then the usage
    k.flight(codeToRedis(L), T, s[4] + T4.ask - 0.5, 0.5, 'cache');
    k.flight(redisToUsage(L), T, s[4] + T4.usage - 0.5, 0.5, 'write', { r: 3.6 });
}

// ── The callers ───────────────────────────────────────────────
function lastStatus(f: Frame, i: number): number | null {
    const s = f.s;
    const T = f.T;
    if (i === 0) return T >= s[1] + T1.answer ? 200 : null;
    if (i === 1) {
        if (T >= s[3] + T3.answer) return 429;
        return T >= s[2] + T2.answer ? 200 : null;
    }
    return T >= s[1] + T1.scraper + 0.4 ? 403 : null;
}

function statusAt(f: Frame, i: number): number {
    const s = f.s;
    if (i === 0) return s[1] + T1.answer;
    if (i === 1) return f.T >= s[3] + T3.answer ? s[3] + T3.answer : s[2] + T2.answer;
    return s[1] + T1.scraper + 0.4;
}

function drawCallers(k: Kit, f: Frame, L: Layout): void {
    const b = L.callers;
    const c = L.compact;
    k.card(b.x, b.y, b.w, b.h, { title: 'Callers', icon: 'users', tone: 'req', tag: 'through Cloudflare' });
    CALLERS.forEach((caller, i) => {
        const y = callerY(L, i);
        const blocked = i === 2 && f.T >= f.s[1] + T1.scraper + 0.4;
        k.push(blocked ? 0.7 : 1);
        k.badge(b.x + 24, y, c ? 22 : 24, caller.icon, caller.tone, lastStatus(f, i) !== null && f.step > 0);
        const status = lastStatus(f, i);
        const sw = status !== null ? k.pillWidth(String(status), { size: 8, mono: true, weight: 700 }) : 0;
        const max = b.w - 46 - sw - 10;
        k.text(caller.name, b.x + 42, y - 6, { size: 9.4, weight: 700, color: k.pal.text, mono: i === 2, max });
        k.text(caller.sub, b.x + 42, y + 8, { size: 7.6, weight: 600, color: k.pal.muted, max });
        k.pop();
        if (status !== null) {
            const a = ramp(f.T, statusAt(f, i), 0.3);
            k.push(a);
            k.status(b.x + b.w - 12 - sw, y, status, { size: 8 });
            k.pop();
            k.ring(b.x + b.w - 14 - sw, y - 9, sw + 4, 18, f.T - statusAt(f, i), status === 200 ? 'ok' : 'bad', { r: 8, dur: 1 });
        }
    });
    k.text('CF-Connecting-IP : the real address', b.x + 12, b.y + b.h - 13, { size: 7.6, weight: 600, mono: true, color: k.pal.muted, max: b.w - 24 });
}

// ── The servers : the rules in memory, who calls ──────────────
function chainOf(f: Frame): [string, Tone][] {
    if (f.step === 1) return [['Ada', 'b'], ['tenant acme', 'info'], ['a rule', 'sync'], ['plan pro', 'ok']];
    if (f.step === 2 || f.step === 3) return [['Ben', 'a'], ['no rule', 'info'], ['the default', 'sync'], ['plan free', 'ok']];
    return [];
}

function serverBusy(f: Frame, i: number): number {
    const s = f.s;
    if (i === 0) return Math.max(pulse(f.T, s[1] + T1.ada + 0.45, 1.6), pulse(f.T, s[2] + T2.calls + 0.5, 1.4));
    if (i === 1) return Math.max(pulse(f.T, s[1] + T1.scraper + 0.4, 1.2), pulse(f.T, s[3] + T3.call + 0.45, 1.4));
    return pulse(f.T, s[2] + T2.calls + 0.5, 1.4);
}

function drawServers(k: Kit, f: Frame, L: Layout): void {
    const b = L.servers;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    const told = pulse(T, s[0] + T0.told, 1.4);
    k.core(b.x, b.y, b.w, b.h, { title: 'API Maker', sub: '3 servers', glow: told });
    SERVERS.forEach((name, i) => {
        const at = serverAt(L, i);
        const busy = serverBusy(f, i);
        k.badge(at.x, at.y, 26, 'server', busy > 0 ? 'req' : 'info', busy > 0.2);
        k.text(name, at.x, at.y + 21, { size: 8.2, weight: 600, mono: true, color: k.pal.text, align: 'center' });
        const fresh = T >= s[0] + T0.told;
        k.push(ramp(T, s[0] + T0.rows, 0.4));
        k.pill(at.x, at.y + (c ? 37 : 38), fresh ? 'rules · fresh' : 'rules', { tone: 'sync', size: 7, solid: told > 0.3, icon: 'table-list' });
        k.pop();
        k.ring(at.x - 13, at.y - 13, 26, 26, T - (s[0] + T0.told), 'sync', { r: 13, dur: 1.2 });
    });
    // What the server finds out of the call
    const y = b.y + b.h - (c ? 22 : 24);
    const chain = chainOf(f);
    if (chain.length) {
        const t0 = f.step === 1 ? s[1] + T1.chain : f.step === 2 ? s[2] + T2.calls + 0.5 : s[3] + T3.call + 0.45;
        let x = b.x + 12;
        chain.forEach(([text, tone], i) => {
            const a = f.step === 3 ? 1 : ramp(T, t0 + i * 0.3, 0.3);
            if (a <= 0) return;
            k.push(a);
            if (i > 0) {
                k.icon('arrow-right', x + 4, y, 7, k.pal.muted);
                x += 11;
            }
            x += k.chip(x, y, text, { tone, size: c ? 7.6 : 7.4, solid: i === chain.length - 1 }) + 3;
            k.pop();
        });
    } else {
        const text = f.step === 4 ? 'your code asks Redis itself, not the server' : 'the plans and the rules, kept in memory';
        k.text(text, b.x + 12, y, { size: 8, weight: 600, color: k.pal.muted, max: b.w - 24 });
    }
}

// ── Redis : every limit of a call, one script ─────────────────
function drawRedis(k: Kit, f: Frame, L: Layout): void {
    const b = L.redis;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    const full = T >= s[3] + T3.no;
    k.card(b.x, b.y, b.w, b.h, { title: 'Redis · one count', logo: 'redis', tone: 'cache', tag: 'one clock', glow: Math.max(pulse(T, s[2] + T2.count, 1.2), pulse(T, s[3] + T3.no, 1.2)) });
    const rows: [string, number, number, string, number][] = [
        ['plan pro · tenant acme', proUsed(f), 10000, 'a day', pulse(T, s[1] + T1.count, 1.2)],
        ['plan free · Ben', freeUsed(f), 100, 'a day', pulse(T, s[2] + T2.count, 1.2)],
        ['exports · Ben', exportsUsed(f), 2, 'an hour', Math.max(pulse(T, s[2] + T2.count, 1.2), pulse(T, s[3] + T3.no, 1.4))],
    ];
    const codeA = ramp(T, s[4] + T4.ask, 0.3);
    if (codeA > 0) rows.push(['ai:acme · token bucket', 3, 10, 'tokens', pulse(T, s[4] + T4.ask, 1.2)]);
    const gap = c ? 29 : 30;
    rows.forEach(([label, used, limit, per, glow], i) => {
        const y = b.y + 42 + i * gap;
        const isFull = i === 2 && full;
        const tone: Tone = isFull ? 'bad' : i === 3 ? 'write' : 'cache';
        k.push(i === 3 ? codeA : 1);
        if (glow > 0) {
            k.push(glow * 0.5);
            k.rr(b.x + 6, y - 9, b.w - 12, gap - 2, 5);
            k.ctx.fillStyle = k.tint(tone);
            k.ctx.fill();
            k.pop();
        }
        k.text(label, b.x + 12, y, { size: 8, weight: 600, color: k.pal.text, max: b.w - 110 });
        k.text(`${used.toLocaleString('en-US')} / ${limit.toLocaleString('en-US')} ${per}`, b.x + b.w - 12, y, { size: 7.6, weight: 700, mono: true, color: k.tone(tone), align: 'right' });
        k.bar(b.x + 12, y + 7, b.w - 24, 3.5, used / limit, tone);
        k.pop();
    });
    const noA = span(T, s[3] + T3.no, s[4] + T4.ask - 0.2, 0.3, 0.3);
    if (noA > 0) {
        k.push(noA);
        k.text('the third export : refused · nothing counted', b.x + 12, b.y + b.h - 13, { size: 7.6, weight: 700, color: k.tone('bad'), max: b.w - 24 });
        k.pop();
    } else if (codeA <= 0) {
        k.text('every limit of a call, one script : all or none', b.x + 12, b.y + b.h - 13, { size: 7.6, weight: 600, color: k.pal.muted, max: b.w - 24 });
    }
}

// ── The answers ───────────────────────────────────────────────
function drawAnswers(k: Kit, f: Frame, L: Layout): void {
    const b = L.answers;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    const size = c ? 7.4 : 7.2;
    const y1 = b.y + 44;
    const y2 = b.y + 64;
    const y3 = b.y + 84;
    const which = T >= s[3] + T3.answer ? 'limited' : T >= s[2] + T2.answer ? 'exports' : T >= s[1] + T1.scraper + 0.4 ? 'blocked' : T >= s[1] + T1.answer ? 'ada' : '';
    const at = which === 'limited' ? s[3] + T3.answer : which === 'exports' ? s[2] + T2.answer : which === 'blocked' ? s[1] + T1.scraper + 0.4 : s[1] + T1.answer;
    k.card(b.x, b.y, b.w, b.h, { title: 'Answers', icon: 'reply', tone: which === 'limited' || which === 'blocked' ? 'bad' : 'ok', tag: which === 'limited' ? 'Ben' : which === 'exports' ? 'Ben' : which === 'blocked' ? '198.51.100.7' : which ? 'Ada' : undefined, glow: pulse(T, at, 1) });
    if (!which) {
        k.text('each answer says what is left of the limit', b.x + 12, y1, { size: 8, weight: 600, color: k.pal.muted, max: b.w - 24 });
        k.text('the caller meets first', b.x + 12, y1 + 16, { size: 8, weight: 600, color: k.pal.muted, max: b.w - 24 });
        return;
    }
    k.push(ramp(T, at, 0.3));
    if (which === 'ada' || which === 'exports') {
        const sw = k.status(b.x + 12, y1, 200, { size: 8 });
        k.header(b.x + 18 + sw, y1, 'RateLimit-Remaining', which === 'ada' ? '2587' : '0', { size, tone: 'ok' });
        k.header(b.x + 12, y2, 'RateLimit-Policy', which === 'ada' ? '10000;w=86400' : '2;w=3600', { size, tone: 'info' });
        k.text(which === 'ada' ? 'plan pro, from the rule of tenant acme' : 'two servers, one count : the second export took the last', b.x + 12, y3, { size: 7.8, weight: 600, color: k.pal.muted, max: b.w - 24 });
    } else if (which === 'blocked') {
        const sw = k.status(b.x + 12, y1, 403, { label: 'Forbidden', size: 8 });
        k.text('a rule blocks it', b.x + 20 + sw, y1, { size: 8, weight: 700, color: k.tone('bad'), max: b.w - 32 - sw });
        k.text('ip 198.51.100.0/24 · block · ends at 18:00', b.x + 12, y2, { size: 7.8, weight: 600, mono: true, color: k.pal.text, max: b.w - 24 });
        k.text('counted nowhere : no call to Redis at all', b.x + 12, y3, { size: 7.8, weight: 600, color: k.pal.muted, max: b.w - 24 });
    } else {
        const sw = k.status(b.x + 12, y1, 429, { label: 'Too Many Requests', size: 8 });
        if (!c || b.w > 300) k.header(b.x + 18 + sw, y1, 'Retry-After', '2280', { size, tone: 'bad' });
        k.header(b.x + 12, y2, 'RateLimit-Policy', '2;w=3600', { size, tone: 'info' });
        k.text('plan free allows 2 calls per hour for each end user', b.x + 12, y3, { size: 7.8, weight: 600, color: k.pal.muted, max: b.w - 24 });
    }
    k.pop();
}

// ── Your code : a limit of its own ────────────────────────────
function drawCode(k: Kit, f: Frame, L: Layout): void {
    const b = L.code;
    const s = f.s;
    const T = f.T;
    const answered = T >= s[4] + T4.answer;
    const lines = answered ? [...CODE, CODE_ANSWER] : CODE;
    const reveal = f.step < 4 ? CODE_CHARS : answered ? undefined : typed(T, s[4] + T4.type, 48, CODE_CHARS);
    k.editor(b.x, b.y, b.w, b.h, lines, {
        title: 'ask-ai.ts', tag: 'every runner', tagTone: 'cache', size: L.compact ? 7.6 : 7.8, lh: 13, padY: 10,
        reveal, cursor: f.step === 4 && !answered,
        lineAlpha: i => (i === 3 ? ramp(T, s[4] + T4.answer, 0.3) : f.step === 4 ? 1 : 0.55),
        hl: f.step === 4 && answered ? 3 : undefined, hlTone: 'ok',
    });
}

// ── Your database : the plans, the rules, the usage ───────────
function scaled(cols: TableCol[], width: number): TableCol[] {
    const total = cols.reduce((sum, c) => sum + c.w, 0);
    return cols.map(c => ({ ...c, w: (c.w * width) / total }));
}

function drawDb(k: Kit, f: Frame, L: Layout): void {
    const b = L.db;
    const s = f.s;
    const T = f.T;
    const c = L.compact;
    const width = b.w - 24;
    const opts = { rowH: 15, headH: 14, size: 7.4 };
    k.card(b.x, b.y, b.w, b.h, { title: 'Your database · shop', logo: 'mysql', tone: 'write', tag: 'rows your apps write', glow: pulse(T, s[0] + T0.write, 1.2) });
    const label = (text: string, y: number) => k.text(text, b.x + 12, y, { size: 7.6, weight: 700, mono: true, color: k.pal.muted });

    label('rate_limit_plans', b.y + 38);
    const plans: [string, string, string, string, string][] = [
        ['free', '*', 'authUser', '100', '1 day'],
        ['free', 'custom/export*', 'authUser', '2', '1 hour'],
        ['pro', '*', 'tenant', '10 000', '1 day'],
    ];
    const planCols = scaled([
        { label: 'plan_name', w: 62, mono: true }, { label: 'apis', w: 96, mono: true }, { label: 'count_by', w: 70, mono: true },
        { label: 'max_calls', w: 62, align: 'right', mono: true }, { label: 'window', w: 78, align: 'right' },
    ], width);
    const exportRow = Math.max(pulse(T, s[2] + T2.count, 1.2), pulse(T, s[3] + T3.no, 1.4));
    k.table(b.x + 12, b.y + 44, planCols, plans.map((cells, i) => ({
        cells, alpha: ramp(T, s[0] + T0.rows + i * 0.15, 0.3),
        tone: i === 1 ? 'cache' : i === 2 ? 'ok' : undefined, glow: i === 1 ? exportRow : i === 2 ? pulse(T, s[1] + T1.chain + 0.9, 1.4) : 0,
    })), opts);

    label('rate_limit_rules', b.y + 114);
    const written = ramp(T, s[0] + T0.write, 0.4);
    const rules: TableRow[] = [
        { cells: ['ip', '198.51.100.0/24', 'block', 'ends 18:00'], alpha: ramp(T, s[0] + T0.rows + 0.45, 0.3), tone: 'bad', glow: pulse(T, s[1] + T1.scraper + 0.4, 1.4) },
    ];
    if (written > 0) {
        rules.unshift({ cells: ['tenant', 'acme', 'plan', 'pro'], alpha: written, tone: 'write', glow: Math.max(pulse(T, s[0] + T0.write, 2), pulse(T, s[1] + T1.chain + 0.6, 1.4)), dy: (1 - written) * -6 });
    }
    const ruleCols = scaled([
        { label: 'match_type', w: 70, mono: true }, { label: 'match_value', w: 118, mono: true }, { label: 'action', w: 56, mono: true },
        { label: 'plan_name · ends_at', w: 124, mono: true },
    ], width);
    k.table(b.x + 12, b.y + 120, ruleCols, written > 0 ? rules : [rules[0]], opts);
    if (written > 0) {
        const t = span(T, s[0] + T0.write, s[0] + T0.told + 0.6, 0.2, 0.4);
        k.toast(b.x + b.w - (c ? 96 : 100), b.y + 114, 'your billing app', 'write', t, { icon: 'credit-card', size: 7.6 });
    }

    const y = usageY(L);
    label('rate_limit_usage', y - 22 + (c ? 4 : 0));
    const usageCols = scaled([
        { label: 'who', w: 104, mono: true }, { label: 'plan_name', w: 70, mono: true }, { label: 'calls', w: 64, align: 'right', mono: true },
        { label: 'refused', w: 60, align: 'right', mono: true }, { label: 'period', w: 70, align: 'right' },
    ], width);
    const ua = ramp(T, s[4] + T4.usage, 0.4);
    const usage: TableRow[] = [
        { cells: ['user Ben', 'free', '43', '1', '1 min'], alpha: ua, tone: 'write', glow: pulse(T, s[4] + T4.usage, 1.6) },
        { cells: ['tenant acme', 'pro', '7 413', '0', '1 min'], alpha: ramp(T, s[4] + T4.usage + 0.15, 0.4), tone: 'write', glow: pulse(T, s[4] + T4.usage + 0.15, 1.6) },
    ];
    k.table(b.x + 12, y - 16 + (c ? 4 : 0), usageCols, usage, opts);
    if (ua <= 0) k.text('the totals of every caller, once a minute', b.x + 18, y + 13 + (c ? 4 : 0), { size: 7.6, weight: 600, color: k.pal.muted, max: width - 12 });
}
