/*
 * Data of the live diagram of the home hero (hero-live.engine.ts) : its types, the palettes of both themes,
 * what it shows, the wide and the compact layouts, and small drawing helpers.
 */

export type Tone = 'req' | 'res' | 'cache' | 'write' | 'ok' | 'bad' | 'warn' | 'info';
export type ThreadMode = 'sleep' | 'boot' | 'up';
export type ContainerMode = 'up' | 'out' | 'in';
export type ParticleKind = 'read' | 'write' | 'code' | 'blocked' | 'signal';
export type Target = 'db' | 'cache' | 'box' | 'gate';

export interface Pt { x: number; y: number; }
export interface Box { x: number; y: number; w: number; h: number; }
export interface Spot extends Box { cx: number; cy: number; }

export interface Fonts {
    client: number;
    tab: number;
    band: number;
    chip: number;
    thread: number;
    small: number;
    db: number;
    log: number;
    toast: number;
    api: number;
}

export interface Geometry {
    compact: boolean;
    W: number;
    H: number;
    clients: Spot[];
    engine: Box;
    band: Box;
    bandY: number;     // requests travel along the middle of the gateway
    threads: Spot[];   // one per CPU core : the threads of the one process
    sandbox: Spot;     // the one sandbox of the server : your code runs in it, whichever thread took the request
    redis: Box;
    redisIn: number;   // x where requests enter Redis
    innerBusY: number; // threads to Redis
    dbBusY: number;    // threads to the databases
    dbs: Spot[];
    logY: number;
    dot: number;       // radius of a request
    speed: number;
    font: Fonts;
}

export interface Thread { mode: ThreadMode; since: number; load: number; inflight: number; draining: boolean; }
export interface Db { connected: boolean; since: number; flash: number; hit: number; }
// hung : when the code in it ran past its time limit, -9 otherwise
export interface Container { mode: ContainerMode; since: number; hit: number; inflight: number; draining: boolean; hung: number; }

export interface Particle {
    kind: ParticleKind;
    target: Target;
    client: number;
    thread: number;
    db: number;
    stage: number; // 0 to the thread, 1 at the thread, 2 to the target, 3 at the target, 4 back to the client
    pts: Pt[];
    cum: number[];
    len: number;
    d: number;
    speed: number;
    wait: number;
    tone: Tone;
    done: boolean;
}

export interface ApiChip { db: number; method: number; at: number; }
export interface Toast { text: string; x: number; y: number; tone: Tone; at: number; life: number; }
export interface Flash { x: number; at: number; }
export interface Cue { at: number; run: () => void; }

export interface Palette {
    dark: boolean;
    text: string;
    muted: string;
    faint: string;
    title: string;
    node: string;
    nodeEdge: string;
    shadow: string;
    engineTop: string;
    engineBottom: string;
    edgeA: string;
    edgeB: string;
    tab: string;
    tabEdge: string;
    band: string;
    bandEdge: string;
    chipEdge: string;
    trace: string;
    junction: string;
    port: string;
    badge: string;
    badgeEdge: string;
    boxFill: string;
    boxEdge: string;
    sandbox: string;
    sweep: string;
    tones: Record<Tone, string>;
}

export const LIGHT: Palette = {
    dark: false,
    text: '#0f172a',
    muted: '#475569',
    faint: '#a3b1c2',
    title: '#0C53A4',
    node: '#ffffff',
    nodeEdge: 'rgba(15, 23, 42, 0.12)',
    shadow: 'rgba(15, 23, 42, 0.10)',
    engineTop: 'rgba(255, 255, 255, 0.97)',
    engineBottom: 'rgba(239, 246, 253, 0.97)',
    edgeA: 'rgba(0, 137, 63, 0.7)',
    edgeB: 'rgba(3, 128, 208, 0.7)',
    tab: '#ffffff',
    tabEdge: 'rgba(3, 128, 208, 0.3)',
    band: 'rgba(3, 128, 208, 0.05)',
    bandEdge: 'rgba(3, 128, 208, 0.2)',
    chipEdge: 'rgba(71, 85, 105, 0.26)',
    trace: 'rgba(15, 23, 42, 0.12)',
    junction: 'rgba(15, 23, 42, 0.24)',
    port: 'rgba(3, 128, 208, 0.45)',
    badge: '#f8fafc',
    badgeEdge: 'rgba(15, 23, 42, 0.07)',
    boxFill: 'rgba(36, 150, 237, 0.10)',
    boxEdge: 'rgba(36, 150, 237, 0.55)',
    sandbox: '#1d8fe0',
    sweep: 'rgba(0, 137, 63, 0.2)',
    tones: {
        req: '#0380d0',
        res: '#00893f',
        cache: '#d97706',
        write: '#7c3aed',
        ok: '#059669',
        bad: '#dc2626',
        warn: '#d97706',
        info: '#0380d0',
    },
};

export const DARK: Palette = {
    dark: true,
    text: '#e2e8f0',
    muted: '#94a3b8',
    faint: '#4f5d71',
    title: '#e2e8f0',
    node: '#0d192b',
    nodeEdge: 'rgba(148, 163, 184, 0.2)',
    shadow: 'rgba(0, 0, 0, 0.45)',
    engineTop: 'rgba(13, 29, 51, 0.95)',
    engineBottom: 'rgba(7, 18, 33, 0.95)',
    edgeA: 'rgba(52, 211, 153, 0.7)',
    edgeB: 'rgba(96, 165, 250, 0.7)',
    tab: '#0b1829',
    tabEdge: 'rgba(96, 165, 250, 0.38)',
    band: 'rgba(96, 165, 250, 0.06)',
    bandEdge: 'rgba(96, 165, 250, 0.22)',
    chipEdge: 'rgba(148, 163, 184, 0.3)',
    trace: 'rgba(148, 163, 184, 0.15)',
    junction: 'rgba(148, 163, 184, 0.36)',
    port: 'rgba(96, 165, 250, 0.55)',
    badge: '#f1f5f9',
    badgeEdge: 'rgba(255, 255, 255, 0.12)',
    boxFill: 'rgba(56, 170, 255, 0.12)',
    boxEdge: 'rgba(96, 180, 255, 0.6)',
    sandbox: '#6cbcff',
    sweep: 'rgba(52, 211, 153, 0.24)',
    tones: {
        req: '#60a5fa',
        res: '#34d399',
        cache: '#fbbf24',
        write: '#a78bfa',
        ok: '#34d399',
        bad: '#f87171',
        warn: '#fbbf24',
        info: '#60a5fa',
    },
};

export const UI_FONT = 'Rubik, system-ui, -apple-system, "Segoe UI", sans-serif';
export const MONO_FONT = 'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace';
export const ICON_FONT = '"Font Awesome 6 Free"';

// Font Awesome 6 solid glyphs
export const ICON = {
    web: '',
    mobile: '',
    iot: '',
    partners: '',
    shield: '',
    branch: '',
    cube: '',
    check: '',
    cross: '',
    bolt: '',
    lock: '',
    rotate: '\u{f2f1}',
};

export const CLIENTS = [
    { label: 'Web', icon: ICON.web },
    { label: 'Mobile', icon: ICON.mobile },
    { label: 'IoT', icon: ICON.iot },
    { label: 'Partners', icon: ICON.partners },
];
export const CLIENT_WEIGHTS = [0.36, 0.3, 0.14, 0.2];

export const DATABASES = [
    { name: 'MongoDB', logo: 'mongodb' },
    { name: 'PostgreSQL', logo: 'postgresql' },
    { name: 'MySQL', logo: 'mysql' },
    { name: 'SQL Server', logo: 'sqlserver' },
    { name: 'Oracle', logo: 'oracle' },
    { name: 'MariaDB', logo: 'mariadb' },
    { name: 'TiDB', logo: 'tidb' },
    { name: 'Percona', logo: 'percona' },
];
export const DB_WEIGHTS = [1.25, 1.2, 1.1, 0.9, 0.8, 0.8, 0.6, 0.6];

export const GATEWAY_CHECKS = ['JWT', 'RBAC', 'SSO', 'Secrets', 'Logs'];
export const METHODS = ['GET', 'POST', 'PUT', 'DEL'];
export const METHOD_TONES: Tone[] = ['res', 'req', 'warn', 'bad'];

// Req/s of the benchmark for 1, 2, 4 and 8 cores (Linode shared CPU, MongoDB), shared with the architecture pages
export { BENCHMARK, capacity } from '../../shared/benchmark';

export const SPEED = { req: 230, res: 260, cache: 360 }; // design units per second
export const CHIP_LIFE = 1.15; // seconds a generated API chip is shown
export const COMPACT_BELOW = 440; // canvas width (CSS px) under which the compact layout is used

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const easeOut = (v: number) => 1 - Math.pow(1 - clamp01(v), 3);
export const easeOutBack = (v: number) => {
    const x = clamp01(v) - 1;
    return 1 + 2.70158 * x * x * x + 1.70158 * x * x;
};
export const pt = (x: number, y: number): Pt => ({ x, y });
export const formatNumber = (n: number) => n.toLocaleString('en-US');

// Seeded random numbers : the same traffic on every visit, still frames never change
export function seededRandom(seed: number): () => number {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

export function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
}

export function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number): void {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
}

export function buildGeometry(compact: boolean): Geometry {
    const W = compact ? 340 : 540;
    const H = compact ? 262 : 300;
    const m = compact ? 4 : 8;

    const clientY = compact ? 6 : 8;
    const clientH = compact ? 24 : 26;
    const lane = (W - 2 * m) / 4;
    const clients = [0, 1, 2, 3].map(i => {
        const cx = m + lane * (i + 0.5);
        return { x: cx - lane / 2, y: clientY, w: lane, h: clientH, cx, cy: clientY + clientH / 2 };
    });

    const engine = { x: m, y: compact ? 48 : 54, w: W - 2 * m, h: compact ? 116 : 124 };
    const pad = compact ? 10 : 12;
    const band = { x: engine.x + pad, y: engine.y + pad, w: engine.w - 2 * pad, h: compact ? 18 : 20 };

    const rowY = band.y + band.h + 10;
    const redisW = compact ? 42 : 72;
    const redisH = compact ? 62 : 66;
    const redis = { x: band.x + band.w - redisW, y: rowY, w: redisW, h: redisH };

    // The threads of the process, then the one sandbox of the server, next to Redis
    const podH = compact ? 42 : 48;
    const sandboxW = compact ? 30 : 50;
    const sandboxX = redis.x - (compact ? 6 : 12) - sandboxW;
    const sandbox = { x: sandboxX, y: rowY, w: sandboxW, h: podH, cx: sandboxX + sandboxW / 2, cy: rowY + podH / 2 };
    const podW = compact ? 25 : 38;
    const podGap = (sandbox.x - (compact ? 6 : 10) - band.x - 8 * podW) / 7;
    const threads: Spot[] = [];
    for (let i = 0; i < 8; i++) {
        const x = band.x + i * (podW + podGap);
        threads.push({ x, y: rowY, w: podW, h: podH, cx: x + podW / 2, cy: rowY + podH / 2 });
    }

    const dbBusY = engine.y + engine.h + (compact ? 16 : 18);
    const dbY = dbBusY + (compact ? 14 : 16);
    const dbW = compact ? 37 : 58;
    const dbH = compact ? 38 : 58;
    const dbGap = (W - 2 * m - 8 * dbW) / 7;
    const dbs = [0, 1, 2, 3, 4, 5, 6, 7].map(i => {
        const x = m + i * (dbW + dbGap);
        return { x, y: dbY, w: dbW, h: dbH, cx: x + dbW / 2, cy: dbY + dbH / 2 };
    });

    return {
        compact,
        W,
        H,
        clients,
        engine,
        band,
        bandY: band.y + band.h / 2,
        threads,
        sandbox,
        redis,
        redisIn: redis.x + (compact ? 10 : 14),
        innerBusY: rowY + redisH - 8,
        dbBusY,
        dbs,
        logY: dbY + dbH + 16,
        dot: compact ? 2 : 2.3,
        speed: compact ? 0.85 : 1,
        font: compact
            ? { client: 9.5, tab: 9.5, band: 8, chip: 7, thread: 7.5, small: 7, db: 0, log: 8.4, toast: 8, api: 5.6 }
            : { client: 10.5, tab: 10.5, band: 9, chip: 7.8, thread: 8.5, small: 8.5, db: 8.6, log: 9.2, toast: 8.5, api: 6.2 },
    };
}
