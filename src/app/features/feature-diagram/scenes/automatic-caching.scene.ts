import { Kit, Pt, pt } from '../feature-kit';
import { FeatureLog, FeatureScene, Frame, Tone, counted, pulse, ramp, span, typed } from '../feature-scene';

/*
 * Automatic caching : reads answered from Redis, writes reset the cache of their table.
 *
 *   API users ──▶ API Maker ──▶ PostgreSQL · products
 *                    │
 *                  Redis : one key per table + hash of the request and its API user
 *
 * From the backend (FillDataUtils, RedisUtils.getRedisKey, MetaHeaderHandler.shouldResetCache) :
 * - enableCaching : database and table settings of database APIs (MergeApiAndCollectionSettings.getEnableCaching),
 *   and the settings of each custom and system API
 * - key : <table>:<hash of API user, headers, body, query, params> ; x-am-data-source: cache | api on the response
 * - a write (MODIFY_DATA API) removes <table>:* ; x-am-cache-control: reset_cache removes the key before the lookup
 * - redisValueExpireInSeconds 7200 by default ; g.sys.cache.resetCacheDB({ instance, database, collection })
 */

interface Box { x: number; y: number; w: number; h: number; }

interface Layout {
    settings: Box;
    levels: Pt | null;  // chips of the levels caching is set at
    userA: Pt;
    userB: Pt;
    core: Box;
    db: Box;
    redis: Box;
    panel: Box;
    compact: boolean;
    half: number;       // half the width of a user pill, measured
}

const WIDE: Layout = {
    settings: { x: 250, y: 18, w: 220, h: 88 },
    levels: pt(360, 124),
    userA: pt(104, 180),
    userB: pt(104, 234),
    core: { x: 250, y: 148, w: 220, h: 106 },
    db: { x: 548, y: 132, w: 194, h: 136 },
    redis: { x: 250, y: 296, w: 220, h: 116 },
    panel: { x: 18, y: 292, w: 176, h: 120 },
    compact: false,
    half: 0,
};

const COMPACT: Layout = {
    settings: { x: 16, y: 10, w: 348, h: 76 },
    levels: pt(190, 100),
    userA: pt(104, 134),
    userB: pt(276, 134),
    core: { x: 16, y: 164, w: 348, h: 84 },
    db: { x: 16, y: 280, w: 170, h: 124 },
    redis: { x: 194, y: 280, w: 170, h: 124 },
    panel: { x: 16, y: 414, w: 348, h: 94 },
    compact: true,
    half: 0,
};

const SETTINGS_CODE = [
    'let instanceColSetting = {',
    '    enableCaching: true,',
    '};',
];

const RESET_CODE = [
    'await g.sys.cache.resetCacheDB({',
    '    instance: \'shop\', database: \'main\',',
    '    collection: \'products\',',
    '});',
];

const PATH = '/api/gen/admin/shop/main/products';
const KEY_A = 'products:9f3a2c';
const KEY_B = 'products:5be71d';

type Kind = 'miss' | 'hit' | 'write' | 'forced';

// A request and when it leaves the app. Every trip below starts from these times.
interface Req { kind: Kind; user: 'A' | 'B'; at: number; }

function requests(s: number[]): Req[] {
    return [
        { kind: 'miss', user: 'A', at: s[1] + 0.4 },
        { kind: 'hit', user: 'A', at: s[2] + 0.4 },
        { kind: 'hit', user: 'A', at: s[2] + 2.9 },
        { kind: 'write', user: 'A', at: s[3] + 0.4 },
        { kind: 'miss', user: 'A', at: s[3] + 3.6 },
        { kind: 'miss', user: 'B', at: s[4] + 0.4 },
        { kind: 'hit', user: 'A', at: s[4] + 4.2 },
        { kind: 'forced', user: 'A', at: s[5] + 0.4 },
    ];
}

// When a read reaches the database, the cache or answers the app
const DB_AT = 1.55;
const STORE_AT = 2.9;
const LOOKUP_AT = 0.8;
function answerAt(r: Req): number {
    return r.at + (r.kind === 'hit' ? 1.65 : r.kind === 'write' ? 2.65 : 3.45);
}

// Keys held by Redis : who asked, when stored, when removed
interface KeyLife { key: string; user: 'A' | 'B'; born: number; dies: number; }

function keyLives(s: number[]): KeyLife[] {
    const resetDb = s[5] + 5.3;
    return [
        { key: KEY_A, user: 'A', born: s[1] + 0.4 + STORE_AT, dies: s[3] + 0.4 + 2.1 },
        { key: KEY_A, user: 'A', born: s[3] + 3.6 + STORE_AT, dies: s[5] + 0.4 + LOOKUP_AT },
        { key: KEY_B, user: 'B', born: s[4] + 0.4 + STORE_AT, dies: resetDb },
        { key: KEY_A, user: 'A', born: s[5] + 0.4 + STORE_AT, dies: resetDb },
    ];
}

const PRICE_CHANGE = (s: number[]) => s[3] + 0.4 + 0.9;

export const AUTOMATIC_CACHING: FeatureScene = {
    id: 'automatic-caching',
    aria: 'Diagram of automatic caching in API Maker. Caching is switched on in the settings of the products table. The first read '
        + 'of an API user misses the Redis cache, reads PostgreSQL and stores the response in Redis for 7200 seconds. The same read '
        + 'is then answered from Redis with the header x-am-data-source: cache. A write to the table removes every cached read of '
        + 'products, so the next read is fresh. Each API user has its own cache entry. The header x-am-cache-control: reset_cache '
        + 'and g.sys.cache.resetCacheDB reset the cache on demand.',
    wide: [760, 430],
    compact: [380, 520],
    steps: [
        {
            label: 'Switch on',
            icon: 'fa-toggle-on',
            title: 'Caching is one setting.',
            text: 'Set enableCaching: true in the settings of a database or a table, or of a custom or system API. No caching code to write.',
            duration: 5.5,
            stillAt: 4.6,
        },
        {
            label: 'First read',
            icon: 'fa-database',
            title: 'The first read fills the cache.',
            text: 'The key is the table plus a hash of the request and its API user. On a miss, API Maker reads the database and keeps the response in Redis.',
            duration: 6.5,
            stillAt: 4.4,
        },
        {
            label: 'Cache hit',
            icon: 'fa-bolt',
            title: 'Repeat reads skip the database.',
            text: 'The same request is answered straight from Redis, with the header x-am-data-source: cache. The database is not touched.',
            duration: 6,
            stillAt: 1.9,
        },
        {
            label: 'Write resets',
            icon: 'fa-rotate',
            title: 'A write resets the cache of its table.',
            text: 'Insert, update or delete through API Maker, and every cached read of products is removed. The next read gets the new price.',
            duration: 8,
            stillAt: 2.7,
        },
        {
            label: 'Per API user',
            icon: 'fa-users',
            title: 'Every API user has its own entry.',
            text: 'The API user is part of the key, so users with different field access never share a response. Keys expire after 7200 s.',
            duration: 7,
            stillAt: 6.4,
        },
        {
            label: 'Manual reset',
            icon: 'fa-broom',
            title: 'Reset it yourself when you need to.',
            text: 'Send x-am-cache-control: reset_cache to force a fresh read, or call g.sys.cache.resetCacheDB from your code.',
            duration: 8,
            stillAt: 5.6,
        },
    ],
    legend: [['req', 'Request'], ['res', 'From the database'], ['cache', 'From the Redis cache'], ['write', 'Write / reset']],
    metrics: [
        { label: 'Requests', unit: 'sent', initial: '0', value: f => String(counted(f.T, requests(f.s).map(r => r.at))) },
        { label: 'Cache hits', unit: 'from Redis', initial: '0', value: f => String(counted(f.T, requests(f.s).filter(r => r.kind === 'hit').map(r => r.at + LOOKUP_AT))) },
        { label: 'DB reads', unit: 'PostgreSQL', initial: '0', value: f => String(counted(f.T, requests(f.s).filter(r => r.kind !== 'hit' && r.kind !== 'write').map(r => r.at + DB_AT))) },
        { label: 'Keys', unit: 'in Redis', initial: '0', value: f => String(keyLives(f.s).filter(k => f.T >= k.born && f.T < k.dies).length) },
    ],
    logs: (s: number[]): FeatureLog[] => [
        { at: s[0] + 0.3, text: 'products · collection settings · enableCaching: true', tone: 'ok' },
        { at: s[1] + 0.4, text: `GET ${PATH} · API user priya`, tone: 'req' },
        { at: s[1] + 1.2, text: `cache miss · ${KEY_A}`, tone: 'warn' },
        { at: s[1] + 1.95, text: 'read from PostgreSQL · 3 rows', tone: 'res' },
        { at: s[1] + 3.3, text: `stored in Redis · ${KEY_A} · TTL 7200 s`, tone: 'cache' },
        { at: s[1] + 3.85, text: '200 · x-am-data-source: api', tone: 'ok' },
        { at: s[2] + 1.2, text: `cache hit · ${KEY_A}`, tone: 'cache' },
        { at: s[2] + 2.05, text: '200 · x-am-data-source: cache · database not touched', tone: 'cache' },
        { at: s[2] + 3.7, text: `cache hit · ${KEY_A}`, tone: 'cache' },
        { at: s[3] + 0.4, text: `PUT ${PATH}/update-by-id/7 · price 179`, tone: 'write' },
        { at: s[3] + 2.5, text: 'table changed · products:* removed from Redis', tone: 'write' },
        { at: s[3] + 3.05, text: '200 · 1 row updated', tone: 'ok' },
        { at: s[3] + 4.4, text: 'cache miss · reading fresh data', tone: 'warn' },
        { at: s[3] + 6.5, text: 'stored again · Monitor now 179', tone: 'ok' },
        { at: s[4] + 0.4, text: `GET ${PATH} · API user omar`, tone: 'req' },
        { at: s[4] + 1.2, text: `cache miss · ${KEY_B} · another API user, another key`, tone: 'warn' },
        { at: s[4] + 3.3, text: `stored · ${KEY_B} · TTL 7200 s`, tone: 'cache' },
        { at: s[4] + 5.0, text: `cache hit · ${KEY_A} · priya`, tone: 'cache' },
        { at: s[5] + 0.4, text: `GET ${PATH} · x-am-cache-control: reset_cache`, tone: 'write' },
        { at: s[5] + 1.2, text: `${KEY_A} removed before the lookup · fresh read`, tone: 'write' },
        { at: s[5] + 3.85, text: '200 · x-am-data-source: api', tone: 'ok' },
        { at: s[5] + 4.6, text: 'await g.sys.cache.resetCacheDB({ collection: \'products\' })', tone: 'info' },
        { at: s[5] + 5.3, text: 'products cache reset · 2 keys removed', tone: 'write' },
    ],
    draw,
};

function draw(k: Kit, f: Frame): void {
    const base = f.compact ? COMPACT : WIDE;
    const L: Layout = { ...base, half: k.pillWidth('API user priya', { size: USER_SIZE(base), icon: 'user' }) / 2 };
    const reqs = requests(f.s);
    drawWires(k, f, L);
    drawSettings(k, f, L);
    drawUsers(k, f, L);
    drawCore(k, f, L, reqs);
    drawDb(k, f, L, reqs);
    drawRedis(k, f, L, reqs);
    drawPanel(k, f, L, reqs);
    drawTrips(k, f, L, reqs);
}

// ── Paths ─────────────────────────────────────────────────────
function userPt(L: Layout, user: 'A' | 'B'): Pt {
    return user === 'A' ? L.userA : L.userB;
}

function toCore(L: Layout, user: 'A' | 'B'): Pt[] {
    const u = userPt(L, user);
    if (L.compact) return [pt(u.x, u.y + 12), pt(u.x, L.core.y)];
    return [pt(u.x + L.half, u.y), pt(L.core.x, u.y)];
}

function toRedis(L: Layout): Pt[] {
    if (L.compact) return [pt(L.redis.x + L.redis.w / 2, L.core.y + L.core.h), pt(L.redis.x + L.redis.w / 2, L.redis.y)];
    const x = L.core.x + L.core.w / 2;
    return [pt(x, L.core.y + L.core.h), pt(x, L.redis.y)];
}

function toDb(L: Layout): Pt[] {
    if (L.compact) return [pt(L.db.x + L.db.w / 2, L.core.y + L.core.h), pt(L.db.x + L.db.w / 2, L.db.y)];
    const y = L.db.y + 70;
    return [pt(L.core.x + L.core.w, y), pt(L.db.x, y)];
}

const rev = (pts: Pt[]) => pts.slice().reverse();

// Every trip of every request, from its start time
interface Leg { pts: Pt[]; at: number; dur: number; tone: Tone; r?: number; }

function legsOf(L: Layout, r: Req): Leg[] {
    const t = r.at;
    const up = toCore(L, r.user);
    const redis = toRedis(L);
    const db = toDb(L);
    if (r.kind === 'hit') {
        return [
            { pts: up, at: t, dur: 0.45, tone: 'req' },
            { pts: redis, at: t + 0.5, dur: 0.3, tone: 'req', r: 2.4 },
            { pts: rev(redis), at: t + 0.85, dur: 0.3, tone: 'cache' },
            { pts: rev(up), at: t + 1.2, dur: 0.45, tone: 'cache' },
        ];
    }
    if (r.kind === 'write') {
        return [
            { pts: up, at: t, dur: 0.45, tone: 'write' },
            { pts: db, at: t + 0.5, dur: 0.4, tone: 'write' },
            { pts: rev(db), at: t + 1.35, dur: 0.4, tone: 'res' },
            { pts: redis, at: t + 1.8, dur: 0.3, tone: 'write' },
            { pts: rev(up), at: t + 2.2, dur: 0.45, tone: 'res' },
        ];
    }
    // A miss, or a read forced to be fresh : the key is looked up (or removed), the database answers, the response is kept
    return [
        { pts: up, at: t, dur: 0.45, tone: r.kind === 'forced' ? 'write' : 'req' },
        { pts: redis, at: t + 0.5, dur: 0.3, tone: r.kind === 'forced' ? 'write' : 'req', r: 2.4 },
        { pts: rev(redis), at: t + 0.85, dur: 0.25, tone: 'req', r: 2.2 },
        { pts: db, at: t + 1.15, dur: 0.4, tone: 'req' },
        { pts: rev(db), at: t + 2.15, dur: 0.4, tone: 'res' },
        { pts: redis, at: t + 2.6, dur: 0.3, tone: 'cache' },
        { pts: rev(up), at: t + 3.0, dur: 0.45, tone: 'res' },
    ];
}

function drawWires(k: Kit, f: Frame, L: Layout): void {
    const bOn = ramp(f.T, f.s[4], 0.4);
    k.wire(toCore(L, 'A'), { flow: 'req', active: 0.2 });
    if (bOn > 0) k.wire(toCore(L, 'B'), { flow: 'req', active: 0.2, alpha: bOn });
    k.wire(toRedis(L), { flow: 'cache', active: 0.2 });
    k.wire(toDb(L), { flow: 'res', active: 0.2, alpha: f.step === 2 ? 0.5 : 1 });
}

function drawTrips(k: Kit, f: Frame, L: Layout, reqs: Req[]): void {
    for (const r of reqs) {
        if (f.T < r.at || f.T > answerAt(r) + 0.1) continue;
        for (const leg of legsOf(L, r)) k.flight(leg.pts, f.T, leg.at, leg.dur, leg.tone, { r: leg.r ?? 3 });
    }
    // resetCacheDB : the reset leaves API Maker for Redis
    const t = f.s[5] + 4.9;
    k.flight(toRedis(L), f.T, t, 0.35, 'write', { r: 3.2 });
}

// ── Settings ──────────────────────────────────────────────────
function drawSettings(k: Kit, f: Frame, L: Layout): void {
    const b = L.settings;
    const reset = ramp(f.T, f.s[5] + 4.3, 0.4);
    const size = L.compact ? 9 : 9.6;
    // Collection settings, typed in the first step ; the reset call of the last step takes their place
    if (reset < 1) {
        k.push(1 - reset);
        const reveal = typed(f.T, f.s[0] + 0.5, 30, Kit.chars(SETTINGS_CODE));
        const lit = pulse(f.T, f.s[0] + 2.4, 1.6);
        k.editor(b.x, b.y, b.w, b.h, SETTINGS_CODE, {
            title: 'products · collection settings', size, lh: size * 1.6, reveal, cursor: f.step === 0 && reveal < Kit.chars(SETTINGS_CODE),
            hl: f.T > f.s[0] + 2.2 ? 1 : undefined, hlTone: lit > 0 || f.step === 0 ? 'ok' : undefined,
            tag: f.T > f.s[0] + 2.4 ? 'saved' : undefined, padY: L.compact ? 6 : 10,
        });
        k.pop();
    }
    if (reset > 0) {
        k.push(reset);
        k.editor(b.x, b.y, b.w, b.h, RESET_CODE, {
            title: 'custom API · clean-up', size: size - (L.compact ? 0.8 : 1.2), lh: L.compact ? 10.6 : 14.2,
            reveal: typed(f.T, f.s[5] + 4.4, 70, Kit.chars(RESET_CODE)),
            hl: 0, hlTone: f.T > f.s[5] + 4.9 ? 'write' : undefined, padY: L.compact ? 3 : 7,
        });
        k.pop();
    }
    // Levels caching can be switched on at
    if (L.levels) {
        const on = ramp(f.T, f.s[0] + 2.6, 0.5);
        const names = ['Database', 'Table'];
        const size2 = L.compact ? 8.2 : 8.6;
        const widths = names.map(n => k.pillWidth(n, { size: size2, icon: 'check' }));
        const gap = 6;
        const total = widths.reduce((a, w) => a + w, 0) + gap * (names.length - 1);
        let x = L.levels.x - total / 2;
        k.push(0.35 + 0.65 * on);
        names.forEach((name, i) => {
            const active = name === 'Table';
            k.chip(x, L.levels!.y, name, { size: size2, tone: active ? 'ok' : 'info', icon: active ? 'check' : undefined, plain: !active });
            x += widths[i] + gap;
        });
        k.pop();
    }
}

// ── API users ─────────────────────────────────────────────────
const USER_SIZE = (L: Layout) => (L.compact ? 9.4 : 10);

function drawUsers(k: Kit, f: Frame, L: Layout): void {
    const size = USER_SIZE(L);
    const w = k.pillWidth('API user priya', { size, icon: 'user' });
    let hitA = 0;
    for (const r of requests(f.s)) if (r.user === 'A') hitA = Math.max(hitA, pulse(f.T, r.at, 0.4), pulse(f.T, answerAt(r), 0.5));
    k.pill(L.userA.x, L.userA.y, 'API user priya', { icon: 'user', tone: 'info', size, h: 24 });
    if (hitA > 0) k.ring(L.userA.x - w / 2, L.userA.y - 12, w, 24, (1 - hitA) * 0.5, 'req', { dur: 0.5, grow: 4, r: 12 });
    const bOn = ramp(f.T, f.s[4], 0.45);
    if (bOn > 0) {
        k.push(bOn);
        k.pill(L.userB.x, L.userB.y, 'API user omar', { icon: 'user', tone: 'd', size, h: 24 });
        if (!L.compact) k.text('two API users, same URL', L.userA.x, L.userA.y - 26, { size: 8.6, weight: 600, color: k.pal.muted, align: 'center' });
        k.pop();
    }
}

// ── API Maker ─────────────────────────────────────────────────
function drawCore(k: Kit, f: Frame, L: Layout, reqs: Req[]): void {
    const b = L.core;
    const on = f.T >= f.s[0] + 3;
    k.core(b.x, b.y, b.w, b.h, { sub: on ? 'caching on' : 'caching off', glow: pulse(f.T, f.s[0] + 3, 1.4) });

    // The key of the request being answered, and what the lookup found
    const current = [...reqs].reverse().find(r => f.T >= r.at && f.T <= answerAt(r) + 1.6);
    const rowY = b.y + (L.compact ? 44 : 48);
    const size = L.compact ? 9.2 : 9.6;
    k.text('cache key', b.x + 14, rowY, { size: 8.6, weight: 600, color: k.pal.muted });
    if (current && current.kind !== 'write') {
        const key = current.user === 'B' ? KEY_B : KEY_A;
        k.text(key, b.x + 72, rowY, { size, weight: 600, mono: true, color: k.pal.text });
    } else if (current && current.kind === 'write') {
        k.text('products:*', b.x + 72, rowY, { size, weight: 600, mono: true, color: k.tone('write') });
    } else {
        k.text('products : hash(API user, request)', b.x + 72, rowY, { size: size - 0.6, mono: true, color: k.pal.faint, max: b.w - 84 });
    }

    const resY = b.y + (L.compact ? 66 : 76);
    let shown = false;
    for (const r of reqs) {
        // A read shows what its lookup found ; a write, the change of its table until the reset
        const look = r.at + (r.kind === 'write' ? 0.9 : LOOKUP_AT);
        const a = span(f.T, look, look + (r.kind === 'write' ? 1.7 : 1.5), 0.15, 0.3);
        if (a <= 0) continue;
        shown = true;
        k.push(a);
        const label = r.kind === 'hit' ? 'HIT · answered from Redis' : r.kind === 'write' ? 'WRITE · table changed'
            : r.kind === 'forced' ? 'RESET · key removed first' : 'MISS · read the database';
        const tone: Tone = r.kind === 'hit' ? 'cache' : r.kind === 'miss' ? 'warn' : 'write';
        k.chip(b.x + 14, resY, label, { tone, size: L.compact ? 8.4 : 8.8, icon: r.kind === 'hit' ? 'bolt' : r.kind === 'miss' ? 'magnifying-glass' : 'rotate' });
        k.pop();
    }
    if (!shown) {
        const idle = f.T < f.s[1] ? 'waiting for a request' : 'ready';
        k.text(idle, b.x + 14, resY, { size: 8.8, color: k.pal.faint });
    }
}

// ── PostgreSQL ────────────────────────────────────────────────
function drawDb(k: Kit, f: Frame, L: Layout, reqs: Req[]): void {
    const b = L.db;
    const idle = f.step === 2 ? 0.5 : 1;
    let read = 0;
    for (const r of reqs) if (r.kind !== 'hit' && r.kind !== 'write') read = Math.max(read, span(f.T, r.at + DB_AT, r.at + DB_AT + 0.9, 0.1, 0.4));
    const write = span(f.T, PRICE_CHANGE(f.s) - 0.1, PRICE_CHANGE(f.s) + 1.1, 0.1, 0.5);
    k.push(idle);
    k.card(b.x, b.y, b.w, b.h, { title: 'products', logo: 'postgresql', tone: 'res', tag: 'PostgreSQL', glow: Math.max(read, write) });
    const price = f.T >= PRICE_CHANGE(f.s) ? '179' : '199';
    const cw = b.w - 20;
    k.table(b.x + 10, b.y + 36, [
        { label: 'id', w: cw * 0.18 },
        { label: 'name', w: cw * 0.5 },
        { label: 'price', w: cw * 0.32, align: 'right', mono: true },
    ], [
        { cells: ['5', 'Keyboard', '49'], tone: read > 0 ? 'res' : undefined, glow: read },
        { cells: ['6', 'Mouse', '19'], tone: read > 0 ? 'res' : undefined, glow: read },
        { cells: ['7', 'Monitor', price], tone: write > 0 ? 'write' : read > 0 ? 'res' : undefined, glow: Math.max(read, write), cellTone: [null, null, write > 0 ? 'write' : null] },
    ], { rowH: L.compact ? 19 : 21, size: L.compact ? 8.8 : 9.4 });
    if (f.step === 2) k.text('not touched', b.x + b.w / 2, b.y + b.h - 10, { size: 8.6, weight: 600, color: k.pal.muted, align: 'center' });
    k.pop();
}

// ── Redis ─────────────────────────────────────────────────────
function drawRedis(k: Kit, f: Frame, L: Layout, reqs: Req[]): void {
    const b = L.redis;
    let hit = 0;
    for (const r of reqs) if (r.kind === 'hit') hit = Math.max(hit, pulse(f.T, r.at + LOOKUP_AT, 0.7));
    k.card(b.x, b.y, b.w, b.h, { title: 'Redis cache', logo: 'redis', tone: 'cache', tag: 'TTL 7200 s', glow: hit });

    const lives = keyLives(f.s);
    const rowH = L.compact ? 26 : 28;
    const top = b.y + 36;
    let any = false;
    for (const life of lives) {
        const born = ramp(f.T, life.born, 0.35);
        if (born <= 0 || f.T > life.dies + 0.8) continue;
        any = true;
        const strike = ramp(f.T, life.dies, 0.35);
        const gone = ramp(f.T, life.dies + 0.4, 0.4);
        const slot = life.user === 'A' ? 0 : 1;
        const y = top + slot * rowH + (1 - born) * 8;
        k.push(born * (1 - gone));
        k.rr(b.x + 10, y, b.w - 20, rowH - 5, 6);
        k.ctx.fillStyle = k.tint(life.user === 'A' ? 'cache' : 'd');
        k.ctx.fill();
        const size = L.compact ? 8.4 : 9;
        k.text(life.key, b.x + 17, y + (rowH - 5) / 2, { size, weight: 600, mono: true, color: k.pal.text });
        const ttl = Math.max(0, 7200 - Math.floor(f.T - life.born));
        k.text(`${ttl} s`, b.x + b.w - 16, y + (rowH - 5) / 2, { size: size - 0.4, weight: 600, mono: true, color: k.pal.muted, align: 'right' });
        if (strike > 0) {
            k.ctx.strokeStyle = k.tone('write');
            k.ctx.lineWidth = 1.4;
            k.ctx.beginPath();
            k.ctx.moveTo(b.x + 14, y + (rowH - 5) / 2);
            k.ctx.lineTo(b.x + 14 + (b.w - 28) * strike, y + (rowH - 5) / 2);
            k.ctx.stroke();
        }
        k.pop();
        k.ring(b.x + 10, y, b.w - 20, rowH - 5, f.T - life.born, 'cache', { dur: 0.6, grow: 5, r: 6 });
    }
    if (!any) k.text('empty', b.x + b.w / 2, top + 22, { size: 9, color: k.pal.faint, align: 'center' });

    // Removed keys : a toast over Redis
    const resets: [number, string][] = [
        [f.s[3] + 2.5, 'products:* removed'],
        [f.s[5] + 1.2, `${KEY_A} removed`],
        [f.s[5] + 5.3, 'resetCacheDB · 2 keys'],
    ];
    for (const [at, text] of resets) {
        const a = span(f.T, at, at + 1.6, 0.15, 0.5);
        if (a > 0) k.toast(b.x + b.w / 2, b.y + b.h - 13, text, 'write', a, { icon: 'broom', size: L.compact ? 8.2 : 8.6, rise: (f.T - at) * 3 });
    }
}

// ── Request and response of the app ───────────────────────────
function drawPanel(k: Kit, f: Frame, L: Layout, reqs: Req[]): void {
    const b = L.panel;
    k.card(b.x, b.y, b.w, b.h, { title: 'Request · response', icon: 'arrow-right', tone: 'info' });
    const current = [...reqs].reverse().find(r => f.T >= r.at);
    const x = b.x + 10;
    const size = L.compact ? 8.8 : 8.8;
    if (!current) {
        k.text('no request yet', b.x + b.w / 2, b.y + 64, { size: 9, color: k.pal.faint, align: 'center' });
        return;
    }
    const y1 = b.y + 42;
    const method = current.kind === 'write' ? 'PUT' : 'GET';
    const path = current.kind === 'write' ? '…/products/update-by-id/7' : '…/shop/main/products';
    let w = k.method(x, y1, method, size - 0.6);
    k.text(path, x + w + 6, y1, { size, weight: 500, mono: true, max: b.w - w - 26 });
    if (current.kind === 'forced') {
        w = k.header(x, y1 + 20, 'x-am-cache-control', 'reset_cache', { size: L.compact ? 7.8 : 7.6, tone: 'write' });
    }

    const answered = f.T >= answerAt(current);
    const y2 = b.y + (current.kind === 'forced' ? 84 : 70);
    if (!answered) {
        k.spinner(x + 6, y2, 5, 'req');
        k.text('waiting for the response…', x + 18, y2, { size: 8.6, color: k.pal.muted });
        return;
    }
    const a = ramp(f.T, answerAt(current), 0.3);
    k.push(a);
    const sw = k.status(x, y2, 200, { size: 8.4 });
    const source = current.kind === 'hit' ? 'cache' : 'api';
    if (current.kind === 'write') {
        k.text('1 row updated', x + sw + 8, y2, { size: 8.8, weight: 600, color: k.pal.text });
    } else {
        k.header(x + sw + 6, y2, 'x-am-data-source', source, { size: L.compact ? 7.8 : 7.4, tone: source === 'cache' ? 'cache' : 'res' });
    }
    if (current.kind !== 'forced' || L.compact) {
        const price = answerAt(current) >= PRICE_CHANGE(f.s) ? 179 : 199;
        const y3 = y2 + (L.compact ? 18 : 22);
        k.text(`{ "id": 7, "price": ${price} }`, x, y3, { size: 8.6, mono: true, color: k.pal.muted, max: b.w - 20 });
    }
    k.pop();
}
