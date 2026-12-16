import { IconKey, LogoKey, Tone } from './diagram.types';

/*
 * Look of the architecture diagrams : the palettes of both themes (same colors as the live diagram of the
 * home hero), fonts, Font Awesome glyphs and logos.
 */

export interface Palette {
    dark: boolean;
    text: string;
    muted: string;
    faint: string;
    title: string;
    node: string;
    nodeEdge: string;
    shadow: string;
    amTop: string;
    amBottom: string;
    edgeA: string;
    edgeB: string;
    badge: string;
    badgeEdge: string;
    frame: string;
    frameEdge: string;
    tab: string;
    tabEdge: string;
    region: string;
    regionEdge: string;
    trace: string;
    track: string;
    boxFill: string;
    boxEdge: string;
    sandbox: string;
    ghost: string;
    tones: Record<Tone, string>;
    tints: Record<Tone, string>; // light backgrounds of the same colors
}

export const LIGHT: Palette = {
    dark: false,
    text: '#0f172a',
    muted: '#475569',
    faint: '#94a3b8',
    title: '#0C53A4',
    node: '#ffffff',
    nodeEdge: 'rgba(15, 23, 42, 0.13)',
    shadow: 'rgba(15, 23, 42, 0.10)',
    amTop: 'rgba(255, 255, 255, 0.98)',
    amBottom: 'rgba(239, 246, 253, 0.98)',
    edgeA: 'rgba(0, 137, 63, 0.75)',
    edgeB: 'rgba(3, 128, 208, 0.75)',
    badge: '#f8fafc',
    badgeEdge: 'rgba(15, 23, 42, 0.07)',
    frame: 'rgba(241, 245, 249, 0.72)',
    frameEdge: 'rgba(15, 23, 42, 0.14)',
    tab: '#ffffff',
    tabEdge: 'rgba(15, 23, 42, 0.16)',
    region: 'rgba(3, 128, 208, 0.035)',
    regionEdge: 'rgba(3, 128, 208, 0.3)',
    trace: 'rgba(15, 23, 42, 0.16)',
    track: 'rgba(15, 23, 42, 0.08)',
    boxFill: 'rgba(36, 150, 237, 0.10)',
    boxEdge: 'rgba(36, 150, 237, 0.5)',
    sandbox: '#1d8fe0',
    ghost: 'rgba(15, 23, 42, 0.28)',
    tones: {
        req: '#0380d0',
        res: '#00893f',
        cache: '#d97706',
        write: '#7c3aed',
        event: '#db2777',
        sync: '#0891b2',
        ok: '#059669',
        bad: '#dc2626',
        warn: '#d97706',
        info: '#0380d0',
        a: '#0284c7',
        b: '#c026d3',
        c: '#ea580c',
        d: '#0d9488',
    },
    tints: {
        req: 'rgba(3, 128, 208, 0.09)',
        res: 'rgba(0, 137, 63, 0.09)',
        cache: 'rgba(217, 119, 6, 0.1)',
        write: 'rgba(124, 58, 237, 0.09)',
        event: 'rgba(219, 39, 119, 0.09)',
        sync: 'rgba(8, 145, 178, 0.09)',
        ok: 'rgba(5, 150, 105, 0.1)',
        bad: 'rgba(220, 38, 38, 0.09)',
        warn: 'rgba(217, 119, 6, 0.1)',
        info: 'rgba(3, 128, 208, 0.09)',
        a: 'rgba(2, 132, 199, 0.09)',
        b: 'rgba(192, 38, 211, 0.08)',
        c: 'rgba(234, 88, 12, 0.09)',
        d: 'rgba(13, 148, 136, 0.09)',
    },
};

export const DARK: Palette = {
    dark: true,
    text: '#e2e8f0',
    muted: '#94a3b8',
    faint: '#55657b',
    title: '#e2e8f0',
    node: '#0d192b',
    nodeEdge: 'rgba(148, 163, 184, 0.22)',
    shadow: 'rgba(0, 0, 0, 0.45)',
    amTop: 'rgba(14, 31, 54, 0.97)',
    amBottom: 'rgba(8, 19, 35, 0.97)',
    edgeA: 'rgba(52, 211, 153, 0.75)',
    edgeB: 'rgba(96, 165, 250, 0.75)',
    badge: '#f1f5f9',
    badgeEdge: 'rgba(255, 255, 255, 0.12)',
    frame: 'rgba(15, 30, 52, 0.55)',
    frameEdge: 'rgba(148, 163, 184, 0.2)',
    tab: '#0b1829',
    tabEdge: 'rgba(148, 163, 184, 0.3)',
    region: 'rgba(96, 165, 250, 0.04)',
    regionEdge: 'rgba(96, 165, 250, 0.32)',
    trace: 'rgba(148, 163, 184, 0.2)',
    track: 'rgba(148, 163, 184, 0.14)',
    boxFill: 'rgba(56, 170, 255, 0.12)',
    boxEdge: 'rgba(96, 180, 255, 0.55)',
    sandbox: '#6cbcff',
    ghost: 'rgba(148, 163, 184, 0.4)',
    tones: {
        req: '#60a5fa',
        res: '#34d399',
        cache: '#fbbf24',
        write: '#a78bfa',
        event: '#f472b6',
        sync: '#22d3ee',
        ok: '#34d399',
        bad: '#f87171',
        warn: '#fbbf24',
        info: '#60a5fa',
        a: '#38bdf8',
        b: '#e879f9',
        c: '#fb923c',
        d: '#2dd4bf',
    },
    tints: {
        req: 'rgba(96, 165, 250, 0.12)',
        res: 'rgba(52, 211, 153, 0.12)',
        cache: 'rgba(251, 191, 36, 0.12)',
        write: 'rgba(167, 139, 250, 0.13)',
        event: 'rgba(244, 114, 182, 0.12)',
        sync: 'rgba(34, 211, 238, 0.11)',
        ok: 'rgba(52, 211, 153, 0.12)',
        bad: 'rgba(248, 113, 113, 0.13)',
        warn: 'rgba(251, 191, 36, 0.12)',
        info: 'rgba(96, 165, 250, 0.12)',
        a: 'rgba(56, 189, 248, 0.12)',
        b: 'rgba(232, 121, 249, 0.12)',
        c: 'rgba(251, 146, 60, 0.12)',
        d: 'rgba(45, 212, 191, 0.12)',
    },
};

export const UI_FONT = 'Rubik, system-ui, -apple-system, "Segoe UI", sans-serif';
export const MONO_FONT = 'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace';
export const ICON_FONT = '"Font Awesome 6 Free"';
export const BRAND_FONT = '"Font Awesome 6 Brands"';

// Font Awesome 6 glyphs, solid unless listed in BRAND_ICONS
export const ICONS: Record<IconKey, string> = {
    web: '\u{f0ac}',
    mobile: '\u{f3cf}',
    iot: '\u{f519}',
    partners: '\u{f2b5}',
    dashboard: '\u{f201}',
    laptop: '\u{f5fc}',
    desktop: '\u{f390}',
    globe: '\u{f0ac}',
    route: '\u{f4d7}',
    balance: '\u{f24e}',
    server: '\u{f233}',
    shield: '\u{f3ed}',
    branch: '\u{f126}',
    cube: '\u{f1b2}',
    check: '\u{f00c}',
    cross: '\u{f00d}',
    bolt: '\u{f0e7}',
    lock: '\u{f023}',
    clock: '\u{f017}',
    users: '\u{f0c0}',
    user: '\u{f007}',
    building: '\u{f1ad}',
    cloud: '\u{f0c2}',
    gauge: '\u{f625}',
    table: '\u{f0ce}',
    key: '\u{f084}',
    plug: '\u{f1e6}',
    rotate: '\u{f2f1}',
    crown: '\u{f521}',
    terminal: '\u{f120}',
    bell: '\u{f0f3}',
    code: '\u{f121}',
    location: '\u{f3c5}',
    layers: '\u{f5fd}',
    database: '\u{f1c0}',
    file: '\u{f15c}',
    store: '\u{f54e}',
    cart: '\u{f07a}',
    hospital: '\u{f0f8}',
    bank: '\u{f66f}',
    rocket: '\u{f135}',
    flask: '\u{f0c3}',
    network: '\u{f6ff}',
    europe: '\u{f7a2}',
    americas: '\u{f57d}',
    asia: '\u{f57e}',
    heart: '\u{f21e}',
    userTie: '\u{f508}',
    truck: '\u{f0d1}',
    gear: '\u{f013}',
    eye: '\u{f06e}',
    box: '\u{f187}',
    tag: '\u{f02b}',
    git: '\u{f841}',
    docker: '\u{f395}',
    linux: '\u{f17c}',
};

export const BRAND_ICONS = new Set<IconKey>(['git', 'docker', 'linux']);

export const LOGOS: Record<LogoKey, string> = {
    mongodb: 'assets/images/local-run/databases/mongodb.svg',
    postgresql: 'assets/images/local-run/databases/postgresql.svg',
    mysql: 'assets/images/local-run/databases/mysql.svg',
    sqlserver: 'assets/images/local-run/databases/sqlserver.svg',
    oracle: 'assets/images/local-run/databases/oracle.svg',
    mariadb: 'assets/images/local-run/databases/mariadb.svg',
    tidb: 'assets/images/local-run/databases/tidb.svg',
    percona: 'assets/images/local-run/databases/percona.svg',
    redis: 'assets/images/local-run/databases/redis.svg',
    logo: 'assets/images/logo-icon.svg',
};

// Brand colors of the logos : the dots of the blueprints of the architectures list
export const LOGO_COLORS: Record<LogoKey, string> = {
    mongodb: '#00a35c',
    postgresql: '#336791',
    mysql: '#00758f',
    sqlserver: '#cc2927',
    oracle: '#c74634',
    mariadb: '#1f305f',
    tidb: '#e30c34',
    percona: '#d7282f',
    redis: '#dc382d',
    logo: '#0380d0',
};

// Names of the particles in the legend under a diagram
export const TONE_NAMES: Record<Tone, string> = {
    req: 'Request',
    res: 'Response',
    cache: 'Cache hit',
    write: 'Write',
    event: 'WebSocket event',
    sync: 'Replication / pub-sub',
    ok: 'Healthy',
    bad: 'Failure',
    warn: 'Warning',
    info: 'Info',
    a: 'Tenant A',
    b: 'Tenant B',
    c: 'Tenant C',
    d: 'Tenant D',
};
