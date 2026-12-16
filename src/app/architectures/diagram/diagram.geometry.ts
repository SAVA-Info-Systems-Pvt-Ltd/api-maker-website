import { GroupKind, LayoutDef, LinkStyle, NodeDef, NodeKind, SceneDef } from './diagram.types';

/*
 * Geometry of a scene in one of its layouts : the box of every node, the frames around their members and
 * the path of every wire. Pure functions : the diagram engine draws from it, and the architectures list
 * draws its blueprints from it on the server.
 */

export interface Pt { x: number; y: number; }
export interface Box { x: number; y: number; w: number; h: number; cx: number; cy: number; }

export interface LinkGeo {
    key: string; // 'a>b'
    a: string;
    b: string;
    style: LinkStyle;
    hidden: boolean;
    pts: Pt[];   // from a to b
    cum: number[];
    len: number;
}

export interface Geometry {
    tall: boolean;
    W: number;
    H: number;
    nodes: Map<string, Box>;
    groups: Map<string, Box>;
    links: LinkGeo[];
    linkMap: Map<string, LinkGeo>;
}

export const NODE_H: Record<NodeKind, number> = { client: 30, tile: 50, am: 88, store: 54 };
export const NODE_W: Record<Exclude<NodeKind, 'client' | 'am'>, number> = { tile: 146, store: 156 };

// Padding of a frame around its members : its tab sits on the top edge, a region has its title inside
export const GROUP_PAD: Record<GroupKind, { x: number; top: number; bottom: number }> = {
    vps: { x: 14, top: 22, bottom: 14 },
    cluster: { x: 10, top: 20, bottom: 10 },
    region: { x: 18, top: 42, bottom: 18 },
};

export const POD_W = 24;
export const POD_GAP = 4;
// The one sandbox of a server, at the end of the row of its threads
export const SANDBOX_W = 22;
export const SANDBOX_GAP = 6;

export function amWidth(threads: number): number {
    return Math.max(166, 28 + threads * POD_W + (threads - 1) * POD_GAP);
}

// Estimate for the layout only, the pill is sized to its text when drawn
export function clientWidth(label: string): number {
    return Math.round(40 + label.length * 6.9);
}

export function defaultSize(node: NodeDef): [number, number] {
    if (node.kind === 'client') return [clientWidth(node.label), NODE_H.client];
    if (node.kind === 'am') return [amWidth(node.threads ?? 4), NODE_H.am];
    return [NODE_W[node.kind], NODE_H[node.kind]];
}

export const pt = (x: number, y: number): Pt => ({ x, y });

export function box(x: number, y: number, w: number, h: number): Box {
    return { x, y, w, h, cx: x + w / 2, cy: y + h / 2 };
}

export function resolveLayout(scene: SceneDef, tall: boolean): Geometry {
    const layout: LayoutDef = tall ? scene.layouts.tall : scene.layouts.wide;
    const nodes = new Map<string, Box>();
    for (const node of scene.nodes) {
        const at = layout.at[node.id];
        if (!at) continue; // not in this layout
        const [dw, dh] = defaultSize(node);
        const w = at[2] ?? dw;
        const h = at[3] ?? dh;
        nodes.set(node.id, box(at[0] - w / 2, at[1] - h / 2, w, h));
    }

    // Frames : around their members, inner frames first
    const groups = new Map<string, Box>();
    const byId = new Map(scene.groups.map(group => [group.id, group]));
    const frame = (id: string, depth: number): Box | null => {
        const known = groups.get(id);
        if (known) return known;
        const group = byId.get(id);
        if (!group || depth > 8) return null;
        let x0 = Infinity;
        let y0 = Infinity;
        let x1 = -Infinity;
        let y1 = -Infinity;
        for (const member of group.members) {
            const b = nodes.get(member) ?? frame(member, depth + 1);
            if (!b) continue;
            x0 = Math.min(x0, b.x);
            y0 = Math.min(y0, b.y);
            x1 = Math.max(x1, b.x + b.w);
            y1 = Math.max(y1, b.y + b.h);
        }
        if (x0 === Infinity) return null;
        const pad = GROUP_PAD[group.kind];
        const b = box(x0 - pad.x, y0 - pad.top, x1 - x0 + 2 * pad.x, y1 - y0 + pad.top + pad.bottom);
        groups.set(id, b);
        return b;
    };
    scene.groups.forEach(group => frame(group.id, 0));

    const links: LinkGeo[] = [];
    const linkMap = new Map<string, LinkGeo>();
    for (const [a, b, style, hidden] of scene.links) {
        const ba = nodes.get(a);
        const bb = nodes.get(b);
        if (!ba || !bb) continue;
        const key = `${a}>${b}`;
        const vias = layout.vias?.[key];
        const pts = vias?.length
            ? viaRoute(ba, bb, vias.map(([x, y]) => pt(x, y)), layout.ports?.[key])
            : route(ba, bb, layout.lanes?.[key], layout.ports?.[key]);
        const link: LinkGeo = { key, a, b, style: style ?? 'line', hidden: !!hidden, pts, ...measure(pts) };
        links.push(link);
        linkMap.set(key, link);
    }

    return { tall, W: layout.w, H: layout.h, nodes, groups, links, linkMap };
}

export function measure(pts: Pt[]): { cum: number[]; len: number } {
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    return { cum, len: cum[cum.length - 1] };
}

/*
 * Wires run like on a circuit board : out of the facing sides of both boxes, with one bend in the middle.
 * Boxes on top of each other : down, across, down. Boxes side by side : across, down, across.
 * `lane` moves the middle segment, e.g. to share a bus or to go around another box. `ports` moves both
 * ends along the sides, so wires into the same box do not overlap.
 */
export function route(a: Box, b: Box, lane?: number, ports?: [number, number]): Pt[] {
    const [from, to] = ports ?? [0, 0];
    if (b.y >= a.y + a.h + 4) return vertical(a.cx + from, a.y + a.h, b.cx + to, b.y, lane);
    if (a.y >= b.y + b.h + 4) return vertical(a.cx + from, a.y, b.cx + to, b.y + b.h, lane);
    if (b.x >= a.x + a.w) return horizontal(a.x + a.w, a.cy + from, b.x, b.cy + to, lane);
    if (a.x >= b.x + b.w) return horizontal(a.x, a.cy + from, b.x + b.w, b.cy + to, lane);
    return [pt(a.cx, a.cy), pt(b.cx, b.cy)];
}

function vertical(x0: number, y0: number, x1: number, y1: number, lane?: number): Pt[] {
    if (Math.abs(x0 - x1) < 3) return [pt(x0, y0), pt(x0, y1)];
    const ly = lane ?? (y0 + y1) / 2;
    return [pt(x0, y0), pt(x0, ly), pt(x1, ly), pt(x1, y1)];
}

function horizontal(x0: number, y0: number, x1: number, y1: number, lane?: number): Pt[] {
    if (Math.abs(y0 - y1) < 3) return [pt(x0, y0), pt(x1, y0)];
    const lx = lane ?? (x0 + x1) / 2;
    return [pt(x0, y0), pt(lx, y0), pt(lx, y1), pt(x1, y1)];
}

type Side = 'top' | 'bottom' | 'left' | 'right';

// The side of a box that faces a point
function sideToward(b: Box, p: Pt): Side {
    if (p.y >= b.y + b.h) return 'bottom';
    if (p.y <= b.y) return 'top';
    return p.x >= b.cx ? 'right' : 'left';
}

function anchor(b: Box, side: Side, shift: number): Pt {
    if (side === 'bottom') return pt(b.cx + shift, b.y + b.h);
    if (side === 'top') return pt(b.cx + shift, b.y);
    if (side === 'right') return pt(b.x + b.w, b.cy + shift);
    return pt(b.x, b.cy + shift);
}

/*
 * A wire through given points, e.g. along a bus between two columns of servers. It leaves and enters the
 * boxes by the sides facing its first and last point, and bends where two points are not aligned.
 */
export function viaRoute(a: Box, b: Box, vias: Pt[], ports?: [number, number]): Pt[] {
    const [from, to] = ports ?? [0, 0];
    const startSide = sideToward(a, vias[0]);
    const endSide = sideToward(b, vias[vias.length - 1]);
    const start = anchor(a, startSide, from);
    const end = anchor(b, endSide, to);
    const pts: Pt[] = [start];
    const aligned = (p: Pt, q: Pt) => Math.abs(p.x - q.x) < 0.5 || Math.abs(p.y - q.y) < 0.5;
    // Leaving the box : first along its exit, then towards the point
    const first = vias[0];
    if (!aligned(start, first)) pts.push(startSide === 'top' || startSide === 'bottom' ? pt(start.x, first.y) : pt(first.x, start.y));
    vias.forEach((p, i) => {
        const prev = pts[pts.length - 1];
        if (i > 0 && !aligned(prev, p)) pts.push(pt(p.x, prev.y));
        pts.push(p);
    });
    // Entering the box : across its side
    const last = pts[pts.length - 1];
    if (!aligned(last, end)) pts.push(endSide === 'top' || endSide === 'bottom' ? pt(end.x, last.y) : pt(last.x, end.y));
    pts.push(end);
    // Points on a straight line add nothing
    return pts.filter((p, i) => {
        if (i === 0 || i === pts.length - 1) return true;
        const prev = pts[i - 1];
        const next = pts[i + 1];
        const same = Math.abs(prev.x - p.x) < 0.5 && Math.abs(prev.y - p.y) < 0.5;
        const straight = (Math.abs(prev.x - p.x) < 0.5 && Math.abs(p.x - next.x) < 0.5) || (Math.abs(prev.y - p.y) < 0.5 && Math.abs(p.y - next.y) < 0.5);
        return !same && !straight;
    });
}

// Point at a distance along a path
export function pointAt(pts: Pt[], cum: number[], len: number, d: number, out: Pt): Pt {
    if (d <= 0 || len <= 0) {
        out.x = pts[0].x;
        out.y = pts[0].y;
        return out;
    }
    if (d >= len) {
        out.x = pts[pts.length - 1].x;
        out.y = pts[pts.length - 1].y;
        return out;
    }
    let i = 1;
    while (i < cum.length - 1 && cum[i] < d) i++;
    const seg = cum[i] - cum[i - 1];
    const k = seg > 0 ? (d - cum[i - 1]) / seg : 0;
    out.x = pts[i - 1].x + (pts[i].x - pts[i - 1].x) * k;
    out.y = pts[i - 1].y + (pts[i].y - pts[i - 1].y) * k;
    return out;
}
