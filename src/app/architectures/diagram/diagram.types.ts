import type { DiagramEngine } from './diagram.engine';

/*
 * A scene describes one architecture for the diagram engine : its boxes (nodes), the frames around them
 * (servers, clusters, regions), the wires between them, where everything sits in a wide and in a tall
 * layout, the traffic, and the guided steps that tell its story.
 */

// Colors of the requests and highlights. a, b, c and d tell tenants, projects or environments apart.
export type Tone = 'req' | 'res' | 'cache' | 'write' | 'event' | 'sync' | 'ok' | 'bad' | 'warn' | 'info' | 'a' | 'b' | 'c' | 'd';

export type IconKey =
    | 'web' | 'mobile' | 'iot' | 'partners' | 'dashboard' | 'laptop' | 'desktop' | 'globe' | 'route' | 'balance'
    | 'server' | 'shield' | 'branch' | 'cube' | 'check' | 'cross' | 'bolt' | 'lock' | 'clock' | 'users' | 'user'
    | 'building' | 'cloud' | 'gauge' | 'table' | 'key' | 'plug' | 'rotate' | 'crown' | 'terminal' | 'bell' | 'code'
    | 'location' | 'layers' | 'database' | 'file' | 'store' | 'cart' | 'hospital' | 'bank' | 'rocket' | 'flask'
    | 'network' | 'europe' | 'americas' | 'asia' | 'heart' | 'userTie' | 'truck' | 'gear' | 'eye' | 'box' | 'tag'
    | 'git' | 'docker' | 'linux';

export type LogoKey = 'mongodb' | 'postgresql' | 'mysql' | 'sqlserver' | 'oracle' | 'mariadb' | 'tidb' | 'percona' | 'redis' | 'logo';

/*
 * client : a pill with an icon (apps, users, devices)
 * tile   : a box with an icon (Caddy, DNS, Git, dashboard, laptop)
 * am     : an API Maker server, one process run by systemd, and its threads, one per CPU core, with the one sandbox of the server
 * store  : a database or Redis, with its logo
 */
export type NodeKind = 'client' | 'tile' | 'am' | 'store';

export interface NodeDef {
    id: string;
    kind: NodeKind;
    label: string;
    sub?: string;     // second line (tile, store), footer (am)
    icon?: IconKey;
    logo?: LogoKey;
    threads?: number; // am : threads of the process, one per CPU core
    role?: string;    // store : badge (PRIMARY, REPLICA...), am : version
    tone?: Tone;      // accent color (icon, tenant, environment)
    detail?: string;  // shown once zoomed in : ports, sizes
    off?: boolean;    // not there at the start of a step
    ghost?: boolean;  // a dashed place for it at the start of a step, e.g. room for one more server
}

/*
 * vps     : one server, its name and size on a tab of its top edge, its provider at the right
 * cluster : a group of database or Redis nodes working as one
 * region  : a place (data center, continent, provider) holding servers
 */
export type GroupKind = 'vps' | 'cluster' | 'region';

export interface GroupDef {
    id: string;
    kind: GroupKind;
    label: string;
    sub?: string;       // vps : size, region : second line
    tag?: string;       // provider, cloud or latency, at the right of the top edge
    icon?: IconKey;
    tone?: Tone;
    members: string[];  // nodes and groups inside
    detail?: string;
    off?: boolean;
    ghost?: boolean;
}

/*
 * line   : a network path. Behind Caddy : plain HTTP and WebSocket, on the server or the private network
 * https  : HTTPS from an app to Caddy, which holds the TLS certificates. A seal on the wire says so
 * wss    : a secure WebSocket from an app to Caddy, animated, with its seal
 * tls    : HTTPS calls and secure WebSockets of the same app to Caddy, with its seal
 * ws     : an open WebSocket, animated
 * sync   : replication or pub/sub between data nodes
 * tunnel : private encrypted link between providers or sites
 * dashed : optional or occasional path
 */
export type LinkStyle = 'line' | 'https' | 'wss' | 'tls' | 'ws' | 'sync' | 'tunnel' | 'dashed';

// hidden : drawn only once a step shows it, e.g. the servers reaching a promoted replica
export type LinkDef = [a: string, b: string, style?: LinkStyle, hidden?: boolean];

// Center of a node, and optionally its size
export type At = [cx: number, cy: number, w?: number, h?: number];

export interface LayoutDef {
    w: number;
    h: number;
    at: Record<string, At>;
    lanes?: Record<string, number>;           // 'a>b' : where the middle segment of that wire runs
    ports?: Record<string, [number, number]>; // 'a>b' : shift of both ends along the sides of the boxes
    vias?: Record<string, [number, number][]>; // 'a>b' : points the wire runs through, e.g. a bus between columns
}

export interface Cue {
    at: number; // seconds after the start of the step
    run: (e: DiagramEngine) => void;
}

export interface StepDef {
    label: string;    // step button
    icon: string;     // Font Awesome class of the step button
    title: string;    // caption under the diagram
    text: string;     // caption under the diagram
    detail: string;   // longer explanation, "How it works" section of the page
    duration: number; // seconds
    stillAt: number;  // reduced motion, or a step chosen while paused : the moment shown
    focus?: string[]; // nodes and groups in the spotlight, the rest is dimmed
    traffic?: number; // amount of the background traffic, 1 when missing
    mode?: string;    // read by the traffic of the scene
    enter?: (e: DiagramEngine) => void; // state of the step, set on top of the start state of the scene
    cues?: Cue[];
}

export interface TrafficDef {
    rate: number; // requests per second at normal traffic
    spawn: (e: DiagramEngine) => void;
}

export interface MetricDef {
    label: string;
    unit: string;
    initial: string; // in the prerendered page, before the diagram starts
    value: (e: DiagramEngine) => string;
}

// A color of the legend under the diagram, with its own name when the default one does not fit
export type LegendItem = Tone | [Tone, string];

// A marker that sits on one node and can move to another : scheduler lock, floating IP, primary
export interface TokenDef {
    key: string;
    icon: IconKey;
    label: string;
    tone: Tone;
    holder: string;
}

export interface SceneDef {
    id: string;
    aria: string; // what the diagram shows, for screen readers
    nodes: NodeDef[];
    groups: GroupDef[];
    links: LinkDef[];
    layouts: { wide: LayoutDef; tall: LayoutDef };
    tokens?: TokenDef[];
    traffic: TrafficDef[];
    steps: StepDef[];
    metrics: MetricDef[];
    legend: LegendItem[];
}
