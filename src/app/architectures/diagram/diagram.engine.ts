import { capacity } from '../../shared/benchmark';
import { Box, Geometry, LinkGeo, POD_GAP, POD_W, SANDBOX_GAP, SANDBOX_W, Pt, box, measure, pointAt, pt, resolveLayout } from './diagram.geometry';
import { BRAND_FONT, BRAND_ICONS, DARK, ICONS, ICON_FONT, LIGHT, LOGOS, MONO_FONT, Palette, UI_FONT } from './diagram.theme';
import { Cue, GroupDef, IconKey, LinkStyle, LogoKey, NodeDef, SceneDef, TokenDef, Tone } from './diagram.types';

/*
 * Draws an architecture on a canvas and brings it to life : requests travel wire by wire from the apps, through
 * Caddy, to the databases and back, API Maker servers share them over their threads, and the steps of the scene
 * script what happens on top (a server fails, a tenant is added, a deployment goes out...).
 *
 * Everything is laid out in design units (a wide and a tall layout of the scene) and scaled to the canvas.
 * On the full canvas the visitor zooms and pans, and the camera frames what each step is about.
 */

export interface DiagramHooks {
    step(index: number): void;
    progress(value: number): void;  // 0 to 1, time spent in the current step
    metrics(values: string[]): void;
    log(text: string, tone: Tone): void;
    zoom(percent: number): void;
    redraw(): void;                 // an image or a font loaded : paint again, needed while the animation is held
    ended(): void;                  // played to its end : its last step holds
}

export type Status = 'up' | 'down' | 'boot' | 'off' | 'ghost';

// A hop of a trip : a node, or a choice made when the request gets there (a load balancer picking a server)
export type Hop = string | (() => string | null);

export interface SendOpts {
    tone?: Tone;         // outbound color, 'req' when missing
    back?: Tone | null;  // color of the way back, 'res' when missing, null : one way
    code?: boolean;      // custom code : lights the sandbox of the server that takes it
    work?: number;       // seconds spent at the last hop
    speed?: number;      // multiplier
    size?: number;       // multiplier of the dot
    onHop?: (e: DiagramEngine, node: string, path: string[]) => void; // reached a node, both ways; path : the nodes so far
    onEnd?: (e: DiagramEngine) => void;               // trip over : back at the start, or at the last hop one way
}

interface ThreadRt { inflight: number; load: number; hit: number; born: number; }

interface NodeRt {
    def: NodeDef;
    status: Status;
    prev: Status;
    since: number;
    hit: number;
    hitTone: Tone;
    inflight: number;
    load: number;
    threads: ThreadRt[];
    code: number;        // am : when its sandbox ran custom code last
    role: string;
    prevRole: string;
    roleAt: number;
    sub: string;
    pulse: number;
    pulseTone: Tone;
    meter: number;
    meterTo: number;
    parents: string[]; // frames around it, innermost first
}

interface GroupRt {
    def: GroupDef;
    status: Status;
    prev: Status;
    since: number;
    sub: string;
    tag: string;
    parents: string[];
}

interface Particle {
    hops: Hop[];
    path: string[];  // nodes of the trip, resolved as it goes
    i: number;       // index in path of the node it is at or has left
    back: boolean;
    tone: Tone;
    backTone: Tone | null;
    opts: SendOpts;
    link: LinkGeo | null;
    pts: Pt[];
    cum: number[];
    len: number;
    d: number;
    moving: boolean;
    wait: number;
    speed: number;
    held: { node: string; slot: ThreadRt }[];
    fade: number;    // > 0 : fading out, lost with a failed server
    done: boolean;
}

interface TokenRt { def: TokenDef; holder: string; from: string | null; at: number; }
interface Toast { node: string; text: string; tone: Tone; at: number; life: number; }
interface Timer { at: number; run: () => void; }
interface View { x: number; y: number; z: number; }

const TALL_BELOW = 620;    // canvas width (CSS px) under which the tall layout is used
const MAX_ZOOM = 6;
const SPEED = 290;         // design units per second
const MAX_PARTICLES = 170;
const DETAIL_SCALE = 1.25; // CSS px per design unit from which the details of the nodes show
const DIM = 0.38;          // opacity of what the step is not about
const SEAL_AT = 17;        // distance of the seal of a wire from the app it leaves

// What the seal of a wire from an app to Caddy says
const SEALS: Partial<Record<LinkStyle, string>> = { https: 'HTTPS', wss: 'WSS', tls: 'HTTPS · WSS' };

export class DiagramEngine {
    // ── State the scenes read ─────────────────────────────────
    mode = '';
    vars: Record<string, unknown> = {};

    private geo: Geometry | null = null;
    private w = 0;
    private h = 0;
    private fit = 1;
    private px = 1;
    private view: View = { x: 0, y: 0, z: 1 };
    private camera: { from: View; to: View; at: number; dur: number } | null = null;
    private full = false;
    private follow = true;
    private userMoved = false;

    private simTime = 0;
    private lastT = -1;
    private stepIndex = 0;
    private stepTime = 0;
    private hold = false;
    private frozen = false;
    private still: boolean;
    private stillPending: boolean;
    private entering = false; // a step is setting its start state
    private speed = 1;
    private autoAdvance = true;
    private loop = false;
    private done = false; // at the end : the last step holds, reported once
    private trafficLevel = 1;
    private cues: Cue[] = [];
    private cueIndex = 0;
    private timers: Timer[] = [];
    private rand: () => number;

    private readonly nodes = new Map<string, NodeRt>();
    private readonly groups = new Map<string, GroupRt>();
    private readonly descendants = new Map<string, string[]>(); // group → every node and frame inside
    private tokens: TokenRt[] = [];
    private particles: Particle[] = [];
    private toasts: Toast[] = [];
    private readonly glow = new Map<string, { at: number; tone: Tone }>();
    private trafficAcc: number[];
    private focusSet: Set<string> | null = null;
    private focusRing: string[] = [];
    private focusAt = -9;
    private metricsAt = 0;
    private readonly rr = new Map<string, number>();
    private readonly averages = new Map<string, number>();
    private readonly counters = new Map<string, number>();
    private readonly shownLinks = new Map<string, number>(); // hidden links a step has shown, and when
    // Drawn in the current frame, for the labels placed after them : nodes, tabs, tags, badges, markers, notes
    private occupied: Box[] = [];
    private readonly tabs = new Map<string, { box: Box; alpha: number }>(); // tab of each frame, its note follows it
    private marks: { token: TokenRt; box: Box }[] = [];

    private readonly images = new Map<string, HTMLImageElement>();
    private readonly rasters = new Map<string, HTMLCanvasElement>();
    private readonly sprites = new Map<string, HTMLCanvasElement>();
    private readonly widths = new Map<string, number>();
    private readonly reversed = new Map<string, Pt[]>();
    private readonly urls: string[] = [];
    private iconFont = false;
    private brandFont = false;
    private destroyed = false;
    private readonly scratch: Pt = { x: 0, y: 0 };
    private readonly trail: Pt = { x: 0, y: 0 };

    constructor(private readonly scene: SceneDef, private readonly hooks: DiagramHooks, still: boolean) {
        this.still = still;
        this.stillPending = still;
        this.rand = seededRandom(hash(scene.id));
        this.trafficAcc = scene.traffic.map(() => 0);

        for (const def of scene.groups) {
            this.groups.set(def.id, { def, status: initialStatus(def), prev: 'up', since: -9, sub: def.sub ?? '', tag: def.tag ?? '', parents: [] });
        }
        for (const def of scene.nodes) {
            this.nodes.set(def.id, {
                def,
                status: initialStatus(def),
                prev: 'up',
                since: -9,
                hit: -9,
                hitTone: 'req',
                inflight: 0,
                load: 0,
                threads: Array.from({ length: this.threadsOf(def) }, () => ({ inflight: 0, load: 0, hit: -9, born: -9 })),
                code: -9,
                role: def.role ?? '',
                prevRole: def.role ?? '',
                roleAt: -9,
                sub: def.sub ?? '',
                pulse: -9,
                pulseTone: 'ok',
                meter: 0,
                meterTo: 0,
                parents: [],
            });
        }
        // Frames around every node and frame, innermost first
        const parentOf = new Map<string, string>();
        for (const group of scene.groups) group.members.forEach(member => parentOf.set(member, group.id));
        const ancestors = (id: string): string[] => {
            const list: string[] = [];
            let parent = parentOf.get(id);
            while (parent && list.length < 8) {
                list.push(parent);
                parent = parentOf.get(parent);
            }
            return list;
        };
        this.nodes.forEach((node, id) => (node.parents = ancestors(id)));
        this.groups.forEach((group, id) => (group.parents = ancestors(id)));
        for (const group of scene.groups) {
            const inside: string[] = [];
            const walk = (id: string) => {
                const g = this.groups.get(id);
                if (!g || inside.length > 200) return;
                for (const member of g.def.members) {
                    inside.push(member);
                    walk(member);
                }
            };
            walk(group.id);
            this.descendants.set(group.id, inside);
        }

        const logos = new Set(scene.nodes.map(node => node.logo).filter((logo): logo is LogoKey => !!logo));
        logos.add('logo');
        logos.forEach(logo => this.loadSvg(logo, LOGOS[logo]));
        this.fontsChanged();
        document.fonts?.load(`900 12px ${ICON_FONT}`).then(() => this.fontsChanged(), () => undefined);
        if (this.usesBrandIcons()) document.fonts?.load(`400 12px ${BRAND_FONT}`).then(() => this.fontsChanged(), () => undefined);

        this.enterStep(0);
    }

    // ── Player ────────────────────────────────────────────────
    get time(): number {
        return this.simTime;
    }

    get step(): number {
        return this.stepIndex;
    }

    paint(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
        this.layout(ctx, w, h);
        if (this.still || this.frozen) {
            if (this.stillPending) this.simulateStill();
            this.updateCamera();
        } else {
            // Clamped : after a hidden tab or a slow frame the diagram continues instead of jumping
            const dt = this.lastT < 0 ? 0 : Math.min(Math.max(t - this.lastT, 0), 0.1);
            this.lastT = t;
            this.advance(dt * this.speed, false);
        }
        this.draw(ctx, w, h);
    }

    // A step chosen while nothing moves shows its key moment
    goTo(index: number): void {
        const count = this.scene.steps.length;
        this.enterStep(((index % count) + count) % count);
        if (this.still || this.frozen) this.stillPending = true;
    }

    // The keyboard focus is on the diagram : the step waits, the traffic flows
    setHold(hold: boolean): void {
        this.hold = hold;
    }

    setFrozen(frozen: boolean): void {
        this.frozen = frozen;
        this.lastT = -1;
    }

    setStill(still: boolean): void {
        this.still = still;
        this.lastT = -1;
        if (still) this.stillPending = true;
    }

    setSpeed(speed: number): void {
        this.speed = speed;
    }

    setAutoAdvance(autoAdvance: boolean): void {
        this.autoAdvance = autoAdvance;
    }

    setLoop(loop: boolean): void {
        this.loop = loop;
    }

    setTraffic(level: number): void {
        this.trafficLevel = level;
    }

    setFollow(follow: boolean): void {
        this.follow = follow;
        this.userMoved = false;
        if (follow) this.cameraToStep();
    }

    // Full canvas : margins around the drawing, zoom and pan, the camera follows the steps
    setFull(full: boolean): void {
        this.full = full;
        this.userMoved = false;
        this.camera = null;
        this.view = this.geo ? { x: this.geo.W / 2, y: this.geo.H / 2, z: 1 } : this.view;
        this.hooks.zoom(100);
        if (full) this.cameraToStep();
    }

    fontsChanged(): void {
        this.widths.clear();
        if (!document.fonts) return;
        document.fonts.forEach(face => {
            if (face.status !== 'loaded') return;
            const family = face.family.replace(/["']/g, '');
            if (family === 'Font Awesome 6 Free' && face.weight === '900') this.iconFont = true;
            if (family === 'Font Awesome 6 Brands') this.brandFont = true;
        });
    }

    destroy(): void {
        this.destroyed = true;
        this.urls.forEach(url => URL.revokeObjectURL(url));
    }

    // ── View : zoom and pan, in CSS px of the canvas ─────────
    zoomAt(factor: number, sx: number, sy: number): void {
        if (!this.geo) return;
        const s = this.fit * this.view.z;
        const dx = (sx - this.w / 2) / s + this.view.x;
        const dy = (sy - this.h / 2) / s + this.view.y;
        const z = clamp(this.view.z * factor, 1, MAX_ZOOM);
        const s2 = this.fit * z;
        this.view = { x: dx - (sx - this.w / 2) / s2, y: dy - (sy - this.h / 2) / s2, z };
        this.userMove();
    }

    zoomBy(factor: number): void {
        this.zoomAt(factor, this.w / 2, this.h / 2);
    }

    panBy(dx: number, dy: number): void {
        const s = this.fit * this.view.z;
        this.view = { x: this.view.x - dx / s, y: this.view.y - dy / s, z: this.view.z };
        this.userMove();
    }

    fitView(): void {
        if (!this.geo) return;
        this.moveCamera({ x: this.geo.W / 2, y: this.geo.H / 2, z: 1 }, 0.6);
        this.userMoved = false;
    }

    // ── Scene API : what the traffic and the steps of a scene use ──
    rnd(): number {
        return this.rand();
    }

    chance(p: number): boolean {
        return this.rand() < p;
    }

    up(id: string): boolean {
        return this.effective(id) === 'up';
    }

    // The node or frame is drawn in the current layout : a tall layout may leave some out
    has(id: string): boolean {
        return !!this.geo && (this.geo.nodes.has(id) || this.geo.groups.has(id));
    }

    // The least busy of the nodes that are up, like a load balancer with least connections
    pick(ids: string[]): string | null {
        let best: string | null = null;
        let bestLoad = Infinity;
        for (const id of ids) {
            if (!this.up(id)) continue;
            const load = (this.nodes.get(id)?.inflight ?? 0) + this.rand() * 0.9;
            if (load < bestLoad) {
                bestLoad = load;
                best = id;
            }
        }
        return best;
    }

    // One of the nodes that are up, weighted
    weighted(ids: string[], weights: number[]): string | null {
        let total = 0;
        ids.forEach((id, i) => (total += this.up(id) ? weights[i] ?? 1 : 0));
        if (total <= 0) return null;
        let r = this.rand() * total;
        for (let i = 0; i < ids.length; i++) {
            if (!this.up(ids[i])) continue;
            r -= weights[i] ?? 1;
            if (r <= 0) return ids[i];
        }
        return ids.find(id => this.up(id)) ?? null;
    }

    // The next node that is up, in turn
    roundRobin(key: string, ids: string[]): string | null {
        const start = this.rr.get(key) ?? 0;
        for (let k = 0; k < ids.length; k++) {
            const i = (start + k) % ids.length;
            if (this.up(ids[i])) {
                this.rr.set(key, i + 1);
                return ids[i];
            }
        }
        return null;
    }

    // A request, or any message, travels from node to node : [client, 'lb', () => e.pick(servers), 'db']
    send(hops: Hop[], opts: SendOpts = {}): void {
        if (!this.geo || this.particles.length >= MAX_PARTICLES || hops.length < 2) return;
        const first = typeof hops[0] === 'string' ? hops[0] : hops[0]();
        if (!first || !this.visible(first) || !this.geo.nodes.has(first)) return;
        const p: Particle = {
            hops,
            path: [first],
            i: 0,
            back: false,
            tone: opts.tone ?? 'req',
            backTone: opts.back === undefined ? 'res' : opts.back,
            opts,
            link: null,
            pts: [],
            cum: [],
            len: 0,
            d: 0,
            moving: false,
            wait: 0,
            speed: SPEED * (opts.speed ?? 1),
            held: [],
            fade: 0,
            done: false,
        };
        this.particles.push(p);
        this.depart(p);
    }

    fail(id: string): void {
        this.setStatus(id, 'down');
    }

    recover(id: string): void {
        this.setStatus(id, 'boot');
    }

    boot(id: string): void {
        this.setStatus(id, 'boot');
    }

    show(id: string): void {
        this.setStatus(id, 'up');
    }

    hide(id: string): void {
        this.setStatus(id, 'off');
    }

    ghost(id: string): void {
        this.setStatus(id, 'ghost');
    }

    // A hidden wire appears ('a>b' as declared)
    showLink(key: string): void {
        if (!this.shownLinks.has(key)) this.shownLinks.set(key, this.changeAt);
    }

    hideLink(key: string): void {
        this.shownLinks.delete(key);
    }

    // Sets a frame and everything inside it
    setAll(groupId: string, status: Status): void {
        this.setStatus(groupId, status);
        (this.descendants.get(groupId) ?? []).forEach(id => this.setStatus(id, status));
    }

    status(id: string): Status {
        return this.nodes.get(id)?.status ?? this.groups.get(id)?.status ?? 'off';
    }

    role(id: string): string {
        return this.nodes.get(id)?.role ?? '';
    }

    setRole(id: string, role: string): void {
        const node = this.nodes.get(id);
        if (!node || node.role === role) return;
        node.prevRole = node.role;
        node.role = role;
        node.roleAt = this.changeAt;
    }

    setSub(id: string, sub: string): void {
        const node = this.nodes.get(id);
        if (node) node.sub = sub;
        const group = this.groups.get(id);
        if (group) group.sub = sub;
    }

    setTag(id: string, tag: string): void {
        const group = this.groups.get(id);
        if (group) group.tag = tag;
    }

    setMeter(id: string, value: number): void {
        const node = this.nodes.get(id);
        if (node) node.meterTo = clamp(value, 0, 1);
    }

    meter(id: string): number {
        return this.nodes.get(id)?.meter ?? 0;
    }

    // More CPU cores, more threads : the new ones pop in
    setThreads(id: string, count: number): void {
        const node = this.nodes.get(id);
        if (!node || node.def.kind !== 'am') return;
        while (node.threads.length < count) node.threads.push({ inflight: 0, load: 0, hit: -9, born: this.changeAt });
        if (node.threads.length > count) {
            node.threads.length = count;
            node.inflight = node.threads.reduce((sum, th) => sum + th.inflight, 0);
        }
    }

    // Smoothed share of events, e.g. the reads answered by the cache : track('cache', hit ? 1 : 0)
    track(key: string, value: number): void {
        const last = this.averages.get(key);
        this.averages.set(key, last === undefined ? value : last + (value - last) * 0.08);
    }

    average(key: string, fallback = 0): number {
        return this.averages.get(key) ?? fallback;
    }

    pulse(id: string, tone: Tone = 'ok'): void {
        const node = this.nodes.get(id);
        if (!node) return;
        node.pulse = this.simTime;
        node.pulseTone = tone;
    }

    toast(id: string, text: string, tone: Tone = 'ok', life = 1.6): void {
        this.toasts.push({ node: id, text, tone, at: this.simTime, life });
    }

    token(key: string, holder: string): void {
        const token = this.tokens.find(t => t.def.key === key);
        if (!token || token.holder === holder) return;
        token.from = token.holder;
        token.holder = holder;
        token.at = this.changeAt;
    }

    holder(key: string): string {
        return this.tokens.find(t => t.def.key === key)?.holder ?? '';
    }

    log(text: string, tone: Tone = 'info'): void {
        this.hooks.log(text, tone);
    }

    after(seconds: number, run: () => void): void {
        this.timers.push({ at: this.simTime + seconds, run });
    }

    // Spotlight on some nodes for the rest of the step
    focus(ids: string[] | null): void {
        this.focusSet = ids ? this.expand(ids) : null;
        this.focusRing = ids ?? [];
        this.focusAt = this.simTime;
    }

    // ── Metrics helpers : what is drawn in the current layout ─
    count(ids: string[]): number {
        return ids.filter(id => this.has(id) && this.up(id)).length;
    }

    // Nodes of the list drawn in the current layout, up or not
    total(ids: string[]): number {
        return ids.filter(id => this.has(id) && this.status(id) !== 'off' && this.status(id) !== 'ghost').length;
    }

    threads(ids: string[]): number {
        return ids.reduce((sum, id) => sum + (this.has(id) && this.up(id) ? this.nodes.get(id)?.threads.length ?? 0 : 0), 0);
    }

    // Req/s of the servers that are up, from the benchmark of the home page
    capacity(ids: string[]): number {
        return ids.reduce((sum, id) => sum + (this.has(id) && this.up(id) ? capacity(this.nodes.get(id)?.threads.length ?? 0) : 0), 0);
    }

    // A running count that lasts across the steps, e.g. events delivered
    bump(key: string, by = 1): void {
        this.counters.set(key, (this.counters.get(key) ?? 0) + by);
    }

    counter(key: string): number {
        return this.counters.get(key) ?? 0;
    }

    // ── Steps ─────────────────────────────────────────────────
    // When a change happened. The start state of a step shows as it is, without transitions
    private get changeAt(): number {
        return this.entering ? -9 : this.simTime;
    }

    private enterStep(index: number): void {
        const step = this.scene.steps[index];
        this.stepIndex = index;
        this.stepTime = 0;
        this.done = false;
        this.cueIndex = 0;
        this.timers = [];
        this.resetState();
        this.mode = step.mode ?? '';
        this.vars = {};
        this.focus(step.focus ?? null);
        this.userMoved = false;
        this.entering = true;
        step.enter?.(this);
        this.entering = false;
        this.cues = (step.cues ?? []).slice().sort((a, b) => a.at - b.at);
        this.hooks.step(index);
        this.hooks.progress(0);
        this.cameraToStep();
    }

    // Every step starts from the state of the scene, so any step can be shown on its own
    private resetState(): void {
        this.groups.forEach((group, id) => {
            this.setStatus(id, initialStatus(group.def));
            group.sub = group.def.sub ?? '';
            group.tag = group.def.tag ?? '';
        });
        this.nodes.forEach((node, id) => {
            this.setStatus(id, initialStatus(node.def));
            this.setRole(id, node.def.role ?? '');
            this.setThreads(id, this.threadsOf(node.def));
            node.sub = node.def.sub ?? '';
            node.meterTo = 0;
        });
        this.shownLinks.clear();
        const defs = this.scene.tokens ?? [];
        if (!this.tokens.length) this.tokens = defs.map(def => ({ def, holder: def.holder, from: null, at: -9 }));
        else defs.forEach(def => this.token(def.key, def.holder));
    }

    private advance(dt: number, holdStep: boolean): void {
        if (dt <= 0) return;
        this.simTime += dt;

        if (!this.hold || holdStep) {
            this.stepTime += dt;
            const duration = this.scene.steps[this.stepIndex].duration;
            if (this.stepTime >= duration && !holdStep) this.stepEnded(duration);
        }
        while (this.cueIndex < this.cues.length && this.cues[this.cueIndex].at <= this.stepTime) {
            this.cues[this.cueIndex++].run(this);
        }
        if (this.timers.length) {
            const due = this.timers.filter(timer => timer.at <= this.simTime);
            if (due.length) {
                this.timers = this.timers.filter(timer => timer.at > this.simTime);
                due.forEach(timer => timer.run());
            }
        }

        this.nodes.forEach((node, id) => {
            if (node.status === 'boot' && this.simTime - node.since > 0.9) this.setStatus(id, 'up');
            node.load += (node.inflight - node.load) * Math.min(1, dt * 4);
            node.threads.forEach(th => (th.load += (th.inflight - th.load) * Math.min(1, dt * 5)));
            node.meter += (node.meterTo - node.meter) * Math.min(1, dt * 2.5);
        });
        this.groups.forEach((group, id) => {
            if (group.status === 'boot' && this.simTime - group.since > 0.9) this.setStatus(id, 'up');
        });

        this.updateTraffic(dt);
        this.updateParticles(dt);
        this.toasts = this.toasts.filter(toast => this.simTime - toast.at < toast.life);
        this.updateCamera();

        if (this.simTime >= this.metricsAt && !holdStep) {
            this.metricsAt = this.simTime + 0.2;
            this.emitMetrics();
        }
        if (!holdStep) this.hooks.progress(Math.min(this.stepTime / this.scene.steps[this.stepIndex].duration, 1));
    }

    // The next step, the story or the step again with the loop setting, else the end : once, the step holds
    private stepEnded(duration: number): void {
        const last = this.stepIndex === this.scene.steps.length - 1;
        if (this.autoAdvance && !last) {
            this.enterStep(this.stepIndex + 1);
        } else if (this.loop) {
            this.enterStep(this.autoAdvance ? 0 : this.stepIndex);
        } else {
            this.stepTime = duration;
            if (!this.done) {
                this.done = true;
                this.hooks.ended();
            }
        }
    }

    private emitMetrics(): void {
        this.hooks.metrics(this.scene.metrics.map(metric => metric.value(this)));
    }

    private threadsOf(def: NodeDef): number {
        return def.kind === 'am' ? def.threads ?? 4 : 0;
    }

    // Reduced motion, or a step chosen while paused : the step at its key moment, the same frame every time
    private simulateStill(): void {
        this.stillPending = false;
        this.rand = seededRandom(hash(this.scene.id) + this.stepIndex * 7919);
        this.particles.forEach(p => this.releaseAll(p));
        this.particles = [];
        this.toasts = [];
        this.glow.clear();
        this.trafficAcc = this.scene.traffic.map(() => 0.5);
        this.tokens = [];
        this.enterStep(this.stepIndex);
        this.tokens.forEach(token => (token.at = -9));
        const until = this.scene.steps[this.stepIndex].stillAt;
        while (this.stepTime < until) this.advance(1 / 30, true);
        this.emitMetrics();
    }

    // ── Statuses ──────────────────────────────────────────────
    private setStatus(id: string, status: Status): void {
        const node = this.nodes.get(id);
        const item = node ?? this.groups.get(id);
        if (!item || item.status === status) return;
        item.prev = item.status;
        item.status = status;
        item.since = this.changeAt;
        if (status !== 'up' && status !== 'boot') {
            if (node) this.dropAt(id);
            else (this.descendants.get(id) ?? []).forEach(member => this.dropAt(member));
        }
    }

    // A node counts with the frames around it : a server that is down takes down everything it runs
    private effective(id: string): Status {
        const node = this.nodes.get(id);
        const item = node ?? this.groups.get(id);
        if (!item) return 'off';
        let status = item.status;
        for (const parent of item.parents) {
            const outer = this.groups.get(parent)?.status ?? 'up';
            if (outer === 'off' || outer === 'ghost') return outer;
            if (outer === 'down') status = status === 'off' ? 'off' : 'down';
            else if (outer === 'boot' && status === 'up') status = 'boot';
        }
        return status;
    }

    private visible(id: string): boolean {
        const status = this.effective(id);
        return status !== 'off' && status !== 'ghost';
    }

    // Requests inside a node that stops are lost : they fade away
    private dropAt(id: string): void {
        const node = this.nodes.get(id);
        if (node) {
            node.inflight = 0;
            node.threads.forEach(th => (th.inflight = 0));
        }
        for (const p of this.particles) {
            if (p.done || p.fade > 0) continue;
            p.held = p.held.filter(h => h.node !== id);
            if (!p.moving && p.path[p.i] === id) this.lose(p);
        }
    }

    // ── Traffic ───────────────────────────────────────────────
    private updateTraffic(dt: number): void {
        const step = this.scene.steps[this.stepIndex];
        const level = this.trafficLevel * (step.traffic ?? 1);
        if (level <= 0) return;
        this.scene.traffic.forEach((traffic, i) => {
            this.trafficAcc[i] += traffic.rate * level * dt;
            while (this.trafficAcc[i] >= 1) {
                this.trafficAcc[i] -= 1;
                traffic.spawn(this);
            }
        });
    }

    private updateParticles(dt: number): void {
        for (const p of this.particles) {
            if (p.done) continue;
            if (p.fade > 0) {
                p.fade -= dt;
                if (p.fade <= 0) p.done = true;
                continue;
            }
            if (!p.moving) {
                p.wait -= dt;
                if (p.wait <= 0) this.depart(p);
                continue;
            }
            p.d += p.speed * dt;
            if (p.link) this.glow.set(p.link.key, { at: this.simTime, tone: p.tone });
            if (p.d >= p.len) {
                p.d = p.len;
                this.arrive(p);
            }
        }
        this.particles = this.particles.filter(p => !p.done);
    }

    private depart(p: Particle): void {
        const from = p.path[p.i];
        // Leaving a server for the last time frees its thread
        if (p.back || p.backTone === null) this.release(p, from);
        let to: string | null;
        if (!p.back) {
            const hop = p.hops[p.i + 1];
            to = typeof hop === 'string' ? hop : hop();
            if (to) p.path[p.i + 1] = to;
        } else {
            to = p.path[p.i - 1];
        }
        if (!to || !this.up(to) || !this.geo?.nodes.has(to)) {
            this.lose(p);
            return;
        }
        this.setPath(p, from, to);
        p.moving = true;
    }

    private arrive(p: Particle): void {
        p.i += p.back ? -1 : 1;
        const id = p.path[p.i];
        const node = this.nodes.get(id);
        p.moving = false;
        if (!node || !this.up(id)) {
            this.lose(p);
            return;
        }
        node.hit = this.simTime;
        node.hitTone = p.tone;
        if (node.def.kind === 'am' && !p.back && !p.held.some(h => h.node === id)) this.occupy(p, node);
        p.opts.onHop?.(this, id, p.path);

        if (!p.back && p.i === p.hops.length - 1) {
            if (p.backTone === null) {
                this.finish(p);
                return;
            }
            p.back = true;
            p.tone = p.backTone;
            p.wait = p.opts.work ?? this.workAt(node);
        } else if (p.back && p.i === 0) {
            this.finish(p);
        } else {
            p.wait = this.passAt(node);
        }
    }

    // Time spent where the trip turns back, and in a node on the way
    private workAt(node: NodeRt): number {
        if (node.def.kind === 'am') return 0.16 + this.rand() * 0.1;
        if (node.def.kind === 'store') return node.def.logo === 'redis' ? 0.03 : 0.08 + this.rand() * 0.08;
        return 0.05;
    }

    private passAt(node: NodeRt): number {
        if (node.def.kind === 'am') return 0.05 + this.rand() * 0.05;
        if (node.def.kind === 'client') return 0;
        return 0.03;
    }

    private occupy(p: Particle, node: NodeRt): void {
        if (!node.threads.length) return;
        let slot = node.threads[0];
        let best = Infinity;
        for (const th of node.threads) {
            const load = th.inflight + this.rand() * 0.8;
            if (load < best) {
                best = load;
                slot = th;
            }
        }
        slot.inflight++;
        slot.hit = this.simTime;
        if (p.opts.code) node.code = this.simTime;
        node.inflight++;
        p.held.push({ node: node.def.id, slot });
    }

    private release(p: Particle, id: string): void {
        const index = p.held.findIndex(h => h.node === id);
        if (index < 0) return;
        const { slot } = p.held[index];
        p.held.splice(index, 1);
        slot.inflight = Math.max(0, slot.inflight - 1);
        const node = this.nodes.get(id);
        if (node) node.inflight = Math.max(0, node.inflight - 1);
    }

    private releaseAll(p: Particle): void {
        [...p.held].forEach(h => this.release(p, h.node));
    }

    private finish(p: Particle): void {
        this.releaseAll(p);
        p.done = true;
        p.opts.onEnd?.(this);
    }

    private lose(p: Particle): void {
        this.releaseAll(p);
        p.fade = p.moving || p.d > 0 ? 0.35 : 0.01;
        p.moving = false;
    }

    private setPath(p: Particle, from: string, to: string): void {
        const g = this.geo;
        if (!g) return;
        const forward = g.linkMap.get(`${from}>${to}`);
        const backward = forward ? null : g.linkMap.get(`${to}>${from}`);
        if (forward) {
            p.link = forward;
            p.pts = forward.pts;
            p.cum = forward.cum;
            p.len = forward.len;
        } else if (backward) {
            p.link = backward;
            let pts = this.reversed.get(backward.key);
            if (!pts) {
                pts = backward.pts.slice().reverse();
                this.reversed.set(backward.key, pts);
            }
            p.pts = pts;
            const m = measure(pts);
            p.cum = m.cum;
            p.len = m.len;
        } else {
            // No wire : straight from box to box
            const a = g.nodes.get(from);
            const b = g.nodes.get(to);
            p.link = null;
            p.pts = a && b ? [pt(a.cx, a.cy), pt(b.cx, b.cy)] : [pt(0, 0), pt(0, 0)];
            const m = measure(p.pts);
            p.cum = m.cum;
            p.len = m.len;
        }
        p.d = 0;
    }

    // ── Layout and view ───────────────────────────────────────
    private layout(ctx: CanvasRenderingContext2D, w: number, h: number): void {
        const tall = w < TALL_BELOW;
        if (!this.geo || this.geo.tall !== tall) {
            this.geo = resolveLayout(this.scene, tall);
            // Requests follow wires of the previous layout : start the traffic again
            this.particles.forEach(p => this.releaseAll(p));
            this.particles = [];
            this.reversed.clear();
            this.glow.clear();
            this.view = { x: this.geo.W / 2, y: this.geo.H / 2, z: 1 };
            this.camera = null;
            if (this.still || this.frozen) this.stillPending = true;
            if (this.full) this.cameraToStep();
        }
        const g = this.geo;
        const margin = this.full ? 28 : 0;
        const fit = Math.min((w - 2 * margin) / g.W, (h - 2 * margin) / g.H);
        const resized = w !== this.w || h !== this.h;
        this.w = w;
        this.h = h;
        this.fit = fit > 0 ? fit : 1;
        // The full canvas opened or the window changed : frame the step again for the new size
        if (resized && this.full) this.cameraToStep();
        this.clampView();
        const px = this.fit * this.view.z * ctx.getTransform().a;
        if (Math.abs(px - this.px) > 0.001) {
            this.px = px;
            this.rasters.clear();
        }
    }

    private clampView(): void {
        const g = this.geo;
        if (!g) return;
        const s = this.fit * this.view.z;
        const halfW = this.w / (2 * s);
        const halfH = this.h / (2 * s);
        const slack = 40;
        const x = g.W <= 2 * halfW ? g.W / 2 : clamp(this.view.x, halfW - slack, g.W - halfW + slack);
        const y = g.H <= 2 * halfH ? g.H / 2 : clamp(this.view.y, halfH - slack, g.H - halfH + slack);
        this.view = { x, y, z: this.view.z };
    }

    private userMove(): void {
        this.camera = null;
        this.userMoved = true;
        this.clampView();
        this.hooks.zoom(Math.round(this.view.z * 100));
        this.hooks.redraw();
    }

    private moveCamera(to: View, dur: number): void {
        this.camera = { from: { ...this.view }, to, at: this.simTime, dur };
        if (this.still || this.frozen || dur <= 0) {
            this.view = to;
            this.camera = null;
            this.clampView();
        }
        this.hooks.zoom(Math.round(to.z * 100));
    }

    // Full canvas : frames what the step is about
    private cameraToStep(): void {
        const g = this.geo;
        if (!g || !this.full || !this.follow || this.userMoved || !this.w) return;
        let x0 = Infinity;
        let y0 = Infinity;
        let x1 = -Infinity;
        let y1 = -Infinity;
        for (const id of this.focusRing) {
            const b = g.nodes.get(id) ?? g.groups.get(id);
            if (!b) continue;
            x0 = Math.min(x0, b.x);
            y0 = Math.min(y0, b.y);
            x1 = Math.max(x1, b.x + b.w);
            y1 = Math.max(y1, b.y + b.h);
        }
        if (x0 === Infinity) {
            this.moveCamera({ x: g.W / 2, y: g.H / 2, z: 1 }, 1.1);
            return;
        }
        const pad = 70;
        const z = clamp(Math.min(this.w / (x1 - x0 + 2 * pad), this.h / (y1 - y0 + 2 * pad)) / this.fit, 1, 2.4);
        this.moveCamera({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, z }, 1.1);
    }

    private updateCamera(): void {
        const cam = this.camera;
        if (!cam) return;
        const k = easeInOut((this.simTime - cam.at) / cam.dur);
        this.view = {
            x: cam.from.x + (cam.to.x - cam.from.x) * k,
            y: cam.from.y + (cam.to.y - cam.from.y) * k,
            z: cam.from.z + (cam.to.z - cam.from.z) * k,
        };
        if (k >= 1) this.camera = null;
        this.clampView();
    }

    // ── Assets ────────────────────────────────────────────────
    private usesBrandIcons(): boolean {
        const icons: (IconKey | undefined)[] = [...this.scene.nodes.map(n => n.icon), ...this.scene.groups.map(g => g.icon)];
        return icons.some(icon => !!icon && BRAND_ICONS.has(icon));
    }

    // Firefox only draws SVG images that have a size : it is taken from the viewBox when missing
    private loadSvg(key: string, src: string): void {
        fetch(src)
            .then(res => (res.ok ? res.text() : Promise.reject(res.status)))
            .then(svg => {
                if (this.destroyed) return;
                const tag = svg.match(/<svg[^>]*>/)?.[0] ?? '';
                const vb = tag.match(/viewBox="\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)\s*"/);
                const sized = /\swidth=/.test(tag) && /\sheight=/.test(tag);
                const text = sized || !vb ? svg : svg.replace('<svg', `<svg width="${vb[1]}" height="${vb[2]}"`);
                const url = URL.createObjectURL(new Blob([text], { type: 'image/svg+xml' }));
                this.urls.push(url);
                const img = new Image();
                img.onload = () => {
                    if (this.destroyed) return;
                    this.images.set(key, img);
                    this.rasters.clear();
                    this.hooks.redraw();
                };
                img.src = url;
            })
            .catch(() => undefined);
    }

    // The image drawn once at the device size, so every frame only copies pixels
    private raster(key: string, size: number): HTMLCanvasElement | null {
        const img = this.images.get(key);
        if (!img) return null;
        const dim = Math.max(1, Math.round(size * this.px));
        const cacheKey = `${key}|${dim}`;
        let canvas = this.rasters.get(cacheKey);
        if (!canvas) {
            canvas = document.createElement('canvas');
            canvas.width = dim;
            canvas.height = dim;
            const iw = img.naturalWidth || dim;
            const ih = img.naturalHeight || dim;
            const k = Math.min(dim / iw, dim / ih);
            canvas.getContext('2d')?.drawImage(img, (dim - iw * k) / 2, (dim - ih * k) / 2, iw * k, ih * k);
            this.rasters.set(cacheKey, canvas);
        }
        return canvas;
    }

    // Soft round light, drawn under the requests
    private sprite(color: string): HTMLCanvasElement {
        let canvas = this.sprites.get(color);
        if (!canvas) {
            canvas = document.createElement('canvas');
            canvas.width = 64;
            canvas.height = 64;
            const ctx = canvas.getContext('2d');
            if (ctx) {
                const light = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
                light.addColorStop(0, color);
                light.addColorStop(1, 'rgba(0, 0, 0, 0)');
                ctx.fillStyle = light;
                ctx.fillRect(0, 0, 64, 64);
            }
            this.sprites.set(color, canvas);
        }
        return canvas;
    }

    private measure(ctx: CanvasRenderingContext2D, text: string, size: number, weight: number, family = UI_FONT): number {
        const key = `${weight}|${size}|${family}|${text}`;
        let width = this.widths.get(key);
        if (width === undefined) {
            ctx.font = `${weight} ${size}px ${family}`;
            width = ctx.measureText(text).width;
            this.widths.set(key, width);
        }
        return width;
    }

    private text(
        ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, weight: number,
        color: string, align: CanvasTextAlign = 'left', family = UI_FONT,
    ): void {
        ctx.font = `${weight} ${size}px ${family}`;
        ctx.fillStyle = color;
        ctx.textAlign = align;
        ctx.textBaseline = 'middle';
        ctx.fillText(text, x, y);
    }

    // Shortened with an ellipsis to fit
    private fitText(ctx: CanvasRenderingContext2D, text: string, size: number, weight: number, maxW: number, family = UI_FONT): string {
        let shown = text;
        while (shown.length > 3 && this.measure(ctx, shown, size, weight, family) > maxW) shown = `${shown.slice(0, -2)}…`;
        return shown;
    }

    private icon(ctx: CanvasRenderingContext2D, key: IconKey, x: number, y: number, size: number, color: string): void {
        const brand = BRAND_ICONS.has(key);
        if (brand ? !this.brandFont : !this.iconFont) return;
        ctx.font = brand ? `400 ${size}px ${BRAND_FONT}` : `900 ${size}px ${ICON_FONT}`;
        ctx.fillStyle = color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(ICONS[key], x, y);
    }

    private logo(ctx: CanvasRenderingContext2D, key: string, cx: number, cy: number, size: number): void {
        const img = this.raster(key, size);
        if (img) ctx.drawImage(img, cx - size / 2, cy - size / 2, size, size);
    }

    // ── Drawing ───────────────────────────────────────────────
    private draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
        const g = this.geo;
        if (!g) return;
        const pal = document.documentElement.getAttribute('data-theme') === 'dark' ? DARK : LIGHT;
        const s = this.fit * this.view.z;

        ctx.clearRect(0, 0, w, h);
        ctx.save();
        ctx.translate(w / 2 - this.view.x * s, h / 2 - this.view.y * s);
        ctx.scale(s, s);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // Details of the nodes fade in once the visitor zooms in on the full canvas
        const detail = this.full ? clamp((s - DETAIL_SCALE) / 0.3, 0, 1) * clamp((this.view.z - 1.15) / 0.35, 0, 1) : 0;
        this.occupied = [];
        this.tabs.clear();
        this.placeMarks(ctx, g);
        this.drawFrames(ctx, g, pal);
        this.drawLinks(ctx, g, pal);
        this.drawFocus(ctx, g, pal);
        this.drawNodes(ctx, g, pal);
        this.drawTabs(ctx, g, pal);
        this.drawSeals(ctx, g, pal);
        if (detail > 0) this.drawNotes(ctx, g, pal, detail);
        this.drawParticles(ctx, pal);
        this.drawTokens(ctx, g, pal);
        this.drawToasts(ctx, g, pal);

        ctx.restore();
    }

    // Opacity of what the step is not about, faded in at the start of the step
    private dimOf(id: string): number {
        if (!this.focusSet || this.focusSet.has(id)) return 1;
        const k = clamp((this.simTime - this.focusAt) / 0.45, 0, 1);
        return 1 - (1 - DIM) * k;
    }

    // Frames and nodes named by a step, with everything inside them and the frames around them
    private expand(ids: string[]): Set<string> {
        const set = new Set<string>();
        for (const id of ids) {
            set.add(id);
            (this.descendants.get(id) ?? []).forEach(inner => set.add(inner));
            const item = this.nodes.get(id) ?? this.groups.get(id);
            item?.parents.forEach(parent => set.add(parent));
        }
        return set;
    }

    // Appearing, disappearing and failing : scale and opacity of a node or frame
    private presence(status: Status, prev: Status, since: number): { alpha: number; scale: number } {
        const age = this.simTime - since;
        if (status === 'off') {
            if (prev === 'off' || age > 0.35) return { alpha: 0, scale: 1 };
            const k = clamp(age / 0.35, 0, 1);
            return { alpha: 1 - k, scale: 1 - 0.12 * k };
        }
        if ((prev === 'off' || prev === 'ghost') && age < 0.5 && status !== 'ghost') {
            const k = clamp(age / 0.5, 0, 1);
            return { alpha: clamp(age / 0.2, 0, 1), scale: 0.86 + 0.14 * easeOutBack(k) };
        }
        return { alpha: 1, scale: 1 };
    }

    private drawFrames(ctx: CanvasRenderingContext2D, g: Geometry, pal: Palette): void {
        // Regions first, servers and clusters on top
        const order = [...this.scene.groups].sort((a, b) => (a.kind === 'region' ? 0 : 1) - (b.kind === 'region' ? 0 : 1));
        for (const def of order) {
            const b = g.groups.get(def.id);
            const rt = this.groups.get(def.id);
            if (!b || !rt) continue;
            const status = this.effective(def.id);
            const pres = this.presence(status === 'off' ? 'off' : rt.status, rt.prev, rt.since);
            if (pres.alpha <= 0) continue;
            ctx.save();
            ctx.globalAlpha = pres.alpha * this.dimOf(def.id);
            const tone = def.tone ?? 'info';
            const r = def.kind === 'region' ? 22 : def.kind === 'vps' ? 14 : 12;
            roundRect(ctx, b.x, b.y, b.w, b.h, r);
            if (status === 'ghost') {
                ctx.setLineDash([5, 4]);
                ctx.strokeStyle = pal.ghost;
                ctx.lineWidth = 1.2;
                ctx.stroke();
                ctx.setLineDash([]);
                ctx.restore();
                continue;
            }
            if (def.kind === 'region') {
                ctx.fillStyle = def.tone ? pal.tints[tone] : pal.region;
                ctx.fill();
                ctx.setLineDash([6, 5]);
                ctx.strokeStyle = def.tone ? pal.tones[tone] : pal.regionEdge;
                ctx.globalAlpha *= def.tone ? 0.55 : 1;
                ctx.lineWidth = 1.2;
                ctx.stroke();
                ctx.setLineDash([]);
            } else if (def.kind === 'cluster') {
                ctx.fillStyle = pal.tints[tone];
                ctx.fill();
                ctx.setLineDash([4, 3]);
                ctx.strokeStyle = pal.tones[tone];
                ctx.globalAlpha *= 0.6;
                ctx.lineWidth = 1.1;
                ctx.stroke();
                ctx.setLineDash([]);
            } else {
                ctx.fillStyle = pal.frame;
                ctx.fill();
                ctx.strokeStyle = pal.frameEdge;
                ctx.lineWidth = 1;
                ctx.stroke();
            }
            // Down : tinted red. Starting : an amber edge
            ctx.globalAlpha = pres.alpha * this.dimOf(def.id);
            const downK = this.downMix(status, rt.prev, rt.since);
            if (downK > 0) {
                roundRect(ctx, b.x, b.y, b.w, b.h, r);
                ctx.globalAlpha *= downK;
                ctx.fillStyle = pal.tints.bad;
                ctx.fill();
                ctx.strokeStyle = pal.tones.bad;
                ctx.lineWidth = 1.5;
                ctx.stroke();
            } else if (status === 'boot') {
                roundRect(ctx, b.x, b.y, b.w, b.h, r);
                ctx.globalAlpha *= 0.5 + 0.5 * Math.sin((this.simTime - rt.since) * 14);
                ctx.strokeStyle = pal.tones.warn;
                ctx.lineWidth = 1.5;
                ctx.stroke();
            }
            ctx.restore();
        }
    }

    // 1 while down, fading in when it fails and out when it recovers
    private downMix(status: Status, prev: Status, since: number): number {
        const age = this.simTime - since;
        if (status === 'down') return clamp(age / 0.25, 0, 1);
        if (prev === 'down' && age < 0.5) return 1 - clamp(age / 0.5, 0, 1);
        return 0;
    }

    // A wire is drawn when both ends are, a hidden one once a step shows it. reveal : its fade in, alpha : with the dimming
    private linkShown(link: LinkGeo): { reveal: number; alpha: number } | null {
        if (!this.visible(link.a) || !this.visible(link.b)) return null;
        const shownAt = this.shownLinks.get(link.key);
        if (link.hidden && shownAt === undefined) return null;
        const reveal = link.hidden && shownAt !== undefined ? clamp((this.simTime - shownAt) / 0.4, 0, 1) : 1;
        return { reveal, alpha: Math.min(this.dimOf(link.a), this.dimOf(link.b)) * reveal };
    }

    private drawLinks(ctx: CanvasRenderingContext2D, g: Geometry, pal: Palette): void {
        for (const link of g.links) {
            const shown = this.linkShown(link);
            if (!shown) continue;
            const alpha = shown.alpha;
            const dead = !this.up(link.a) || !this.up(link.b);
            ctx.save();
            ctx.globalAlpha = alpha * (dead ? 0.45 : 1);
            tracePath(ctx, link.pts);
            switch (link.style) {
                case 'ws':
                case 'wss':
                    ctx.setLineDash([5, 4]);
                    ctx.lineDashOffset = -this.simTime * 16;
                    ctx.strokeStyle = pal.tones.event;
                    ctx.globalAlpha *= 0.55;
                    ctx.lineWidth = 1.4;
                    ctx.stroke();
                    break;
                case 'sync':
                    ctx.setLineDash([1.5, 4.5]);
                    ctx.lineDashOffset = -this.simTime * 10;
                    ctx.strokeStyle = pal.tones.sync;
                    ctx.globalAlpha *= 0.7;
                    ctx.lineWidth = 1.6;
                    ctx.stroke();
                    break;
                case 'tunnel':
                    ctx.strokeStyle = pal.trace;
                    ctx.globalAlpha *= 0.55;
                    ctx.lineWidth = 7;
                    ctx.stroke();
                    ctx.globalAlpha = alpha * (dead ? 0.45 : 1);
                    ctx.setLineDash([7, 5]);
                    ctx.strokeStyle = pal.tones.ok;
                    ctx.lineWidth = 1.2;
                    ctx.stroke();
                    break;
                case 'dashed':
                    ctx.setLineDash([4, 4]);
                    ctx.strokeStyle = pal.trace;
                    ctx.lineWidth = 1.2;
                    ctx.stroke();
                    break;
                default:
                    ctx.strokeStyle = pal.trace;
                    ctx.lineWidth = 1.25;
                    ctx.stroke();
            }
            ctx.setLineDash([]);

            // A request passed : the wire lights up for a moment
            const lit = this.glow.get(link.key);
            const k = lit ? 1 - clamp((this.simTime - lit.at) / 0.55, 0, 1) : 0;
            if (lit && k > 0) {
                ctx.globalAlpha = alpha * k * 0.55;
                ctx.strokeStyle = pal.tones[lit.tone];
                ctx.lineWidth = 1.9;
                tracePath(ctx, link.pts);
                ctx.stroke();
            }

            // Connectors at both ends
            ctx.globalAlpha = alpha;
            ctx.fillStyle = pal.trace;
            const a = link.pts[0];
            const b = link.pts[link.pts.length - 1];
            dot(ctx, a.x, a.y, 1.7);
            dot(ctx, b.x, b.y, 1.7);
            ctx.restore();
        }
    }

    private drawNodes(ctx: CanvasRenderingContext2D, g: Geometry, pal: Palette): void {
        for (const def of this.scene.nodes) {
            const b = g.nodes.get(def.id);
            const node = this.nodes.get(def.id);
            if (!b || !node) continue;
            const status = this.effective(def.id);
            // A frame that is off hides what it holds; a node that is off fades out
            const pres = this.presence(status === 'off' ? 'off' : node.status, node.prev, node.since);
            if (pres.alpha <= 0) continue;
            this.occupied.push(b);
            ctx.save();
            ctx.globalAlpha = pres.alpha * this.dimOf(def.id);
            if (pres.scale !== 1) {
                ctx.translate(b.cx, b.cy);
                ctx.scale(pres.scale, pres.scale);
                ctx.translate(-b.cx, -b.cy);
            }
            // A crash shakes the node
            const age = this.simTime - node.since;
            if (node.status === 'down' && age < 0.4) ctx.translate(Math.sin(age * 70) * 1.8 * (1 - age / 0.4), 0);

            if (status === 'ghost') this.drawGhost(ctx, b, pal, def);
            else if (def.kind === 'client') this.drawClient(ctx, b, pal, node);
            else if (def.kind === 'am') this.drawAm(ctx, b, pal, node, status);
            else this.drawTile(ctx, b, pal, node, status);

            if (status !== 'ghost') this.drawState(ctx, b, pal, node, status);
            // Over the rings of the state, which cross the top edge
            if (status !== 'ghost' && (def.kind === 'tile' || def.kind === 'store')) this.drawRole(ctx, b, pal, node);
            ctx.restore();
        }
    }

    // Card with a soft shadow, drawn without canvas blur so many cards stay cheap
    private card(ctx: CanvasRenderingContext2D, b: Box, r: number, fill: string | CanvasGradient, pal: Palette): void {
        const alpha = ctx.globalAlpha;
        ctx.fillStyle = pal.shadow;
        ctx.globalAlpha = alpha * (pal.dark ? 0.9 : 0.55);
        roundRect(ctx, b.x + 0.5, b.y + 3, b.w - 1, b.h, r);
        ctx.fill();
        ctx.globalAlpha = alpha * (pal.dark ? 0.5 : 0.35);
        roundRect(ctx, b.x - 1, b.y + 1.5, b.w + 2, b.h + 2, r + 1);
        ctx.fill();
        ctx.globalAlpha = alpha;
        roundRect(ctx, b.x, b.y, b.w, b.h, r);
        ctx.fillStyle = fill;
        ctx.fill();
    }

    private drawGhost(ctx: CanvasRenderingContext2D, b: Box, pal: Palette, def: NodeDef): void {
        roundRect(ctx, b.x, b.y, b.w, b.h, def.kind === 'client' ? b.h / 2 : 10);
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = pal.ghost;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.setLineDash([]);
        this.text(ctx, `+ ${def.label}`, b.cx, b.cy, 11, 600, pal.faint, 'center');
    }

    private drawClient(ctx: CanvasRenderingContext2D, b: Box, pal: Palette, node: NodeRt): void {
        const def = node.def;
        const size = 11.5;
        const iconW = def.icon && this.iconReady(def.icon) ? size + 6 : 0;
        const w = 24 + iconW + this.measure(ctx, def.label, size, 500);
        const box: Box = { x: b.cx - w / 2, y: b.y, w, h: b.h, cx: b.cx, cy: b.cy };
        this.card(ctx, box, b.h / 2, pal.node, pal);
        ctx.strokeStyle = pal.nodeEdge;
        ctx.lineWidth = 1;
        ctx.stroke();
        const hit = 1 - clamp((this.simTime - node.hit) / 0.35, 0, 1);
        if (hit > 0) {
            const alpha = ctx.globalAlpha;
            ctx.globalAlpha = alpha * hit * 0.7;
            ctx.strokeStyle = pal.tones[node.hitTone];
            ctx.lineWidth = 1.4;
            ctx.stroke();
            ctx.globalAlpha = alpha;
        }
        if (iconW) this.icon(ctx, def.icon as IconKey, box.x + 12 + size / 2, b.cy, size, pal.tones[def.tone ?? 'info']);
        this.text(ctx, def.label, box.x + 12 + iconW, b.cy + 0.5, size, 500, pal.text);
    }

    // Load balancer, DNS, Git... and databases : a badge (icon or logo), a name and a second line
    private drawTile(ctx: CanvasRenderingContext2D, b: Box, pal: Palette, node: NodeRt, status: Status): void {
        const def = node.def;
        const tone = def.tone ?? 'info';
        this.card(ctx, b, 10, pal.node, pal);
        ctx.strokeStyle = pal.nodeEdge;
        ctx.lineWidth = 1;
        ctx.stroke();

        const bs = Math.min(32, b.h - 14);
        const bx = b.x + 9;
        const by = b.cy - bs / 2;
        roundRect(ctx, bx, by, bs, bs, 8);
        if (def.logo) {
            ctx.fillStyle = pal.badge;
            ctx.fill();
            ctx.strokeStyle = pal.badgeEdge;
            ctx.stroke();
            this.logo(ctx, def.logo, bx + bs / 2, b.cy, bs - 8);
        } else {
            ctx.fillStyle = pal.tints[tone];
            ctx.fill();
            if (def.icon) this.icon(ctx, def.icon, bx + bs / 2, b.cy, bs * 0.46, pal.tones[tone]);
        }

        const tx = bx + bs + 9;
        const maxW = b.x + b.w - tx - 8;
        const hasSub = !!node.sub;
        const label = this.fitText(ctx, def.label, 12, 600, maxW);
        this.text(ctx, label, tx, b.cy - (hasSub ? 7 : 0) + 0.5, 12, 600, status === 'down' ? pal.tones.bad : pal.text);
        if (hasSub) this.text(ctx, this.fitText(ctx, node.sub, 9.8, 500, maxW), tx, b.cy + 8, 9.8, 500, pal.muted);

        // Load of a database
        if (node.meter > 0.01) {
            const mx = tx;
            const mw = b.x + b.w - 10 - mx;
            const my = b.y + b.h - 6;
            roundRect(ctx, mx, my, mw, 2.6, 1.3);
            ctx.fillStyle = pal.track;
            ctx.fill();
            roundRect(ctx, mx, my, mw * node.meter, 2.6, 1.3);
            ctx.fillStyle = node.meter > 0.85 ? pal.tones.bad : node.meter > 0.65 ? pal.tones.warn : pal.tones.ok;
            ctx.fill();
        }

        // Status light, top right
        ctx.fillStyle = status === 'down' ? pal.tones.bad : status === 'boot' ? pal.tones.warn : pal.tones.ok;
        const blink = status === 'boot' ? (Math.sin((this.simTime - node.since) * 22) > 0 ? 1 : 0.35) : 1;
        const alpha = ctx.globalAlpha;
        ctx.globalAlpha = alpha * blink;
        dot(ctx, b.x + b.w - 7, b.y + 7, 2);
        ctx.globalAlpha = alpha;
    }

    // Badge on the top edge : PRIMARY, REPLICA, MASTER...
    private drawRole(ctx: CanvasRenderingContext2D, b: Box, pal: Palette, node: NodeRt): void {
        if (!node.role && !node.prevRole) return;
        const k = clamp((this.simTime - node.roleAt) / 0.4, 0, 1);
        const draw = (role: string, alpha: number, dy: number) => {
            if (!role || alpha <= 0) return;
            const size = 8;
            const w = this.measure(ctx, role, size, 700) + 10;
            const h = 13;
            const x = b.x + b.w - 14 - w;
            const y = b.y - h / 2 + dy;
            const strong = /^(PRIMARY|MASTER|LEADER|ACTIVE|LIVE)/.test(role);
            const base = ctx.globalAlpha;
            ctx.globalAlpha = base * alpha;
            roundRect(ctx, x, y, w, h, h / 2);
            ctx.fillStyle = strong ? pal.tones.ok : pal.node;
            ctx.fill();
            if (!strong) {
                ctx.strokeStyle = pal.nodeEdge;
                ctx.lineWidth = 1;
                ctx.stroke();
            }
            this.text(ctx, role, x + w / 2, y + h / 2 + 0.5, size, 700, strong ? '#ffffff' : pal.muted, 'center');
            ctx.globalAlpha = base;
            if (role === node.role) this.occupied.push(box(x, y - dy, w, h));
        };
        if (k < 1) {
            draw(node.prevRole, 1 - k, -k * 6);
            draw(node.role, k, (1 - k) * 6);
        } else {
            draw(node.role, 1, 0);
        }
    }

    // API Maker : one process, a thread per CPU core, and the one sandbox of the server for custom code
    private drawAm(ctx: CanvasRenderingContext2D, b: Box, pal: Palette, node: NodeRt, status: Status): void {
        const fill = ctx.createLinearGradient(0, b.y, 0, b.y + b.h);
        fill.addColorStop(0, pal.amTop);
        fill.addColorStop(1, pal.amBottom);
        this.card(ctx, b, 12, fill, pal);
        // Brand edge, its light turning slowly
        const a = this.simTime * 0.5 + b.cx * 0.01;
        const dx = (Math.cos(a) * b.w) / 2;
        const dy = (Math.sin(a) * b.h) / 2;
        const edge = ctx.createLinearGradient(b.cx - dx, b.cy - dy, b.cx + dx, b.cy + dy);
        edge.addColorStop(0, pal.edgeA);
        edge.addColorStop(1, pal.edgeB);
        ctx.strokeStyle = edge;
        ctx.lineWidth = 1.3;
        ctx.stroke();

        // Header : logo, name, version
        this.logo(ctx, 'logo', b.x + 20, b.y + 16, 15);
        const version = node.role;
        const vw = version ? this.measure(ctx, version, 9, 600, MONO_FONT) + 16 : 10;
        this.text(ctx, this.fitText(ctx, node.def.label, 12, 700, b.w - 44 - vw), b.x + 31, b.y + 16.5, 12, 700,
            status === 'down' ? pal.tones.bad : pal.title);
        ctx.fillStyle = status === 'down' ? pal.tones.bad : status === 'boot' ? pal.tones.warn : pal.tones.ok;
        const blink = status === 'boot' ? (Math.sin((this.simTime - node.since) * 22) > 0 ? 1 : 0.35) : 1;
        const alpha = ctx.globalAlpha;
        ctx.globalAlpha = alpha * blink;
        dot(ctx, b.x + b.w - vw - 1, b.y + 16, 2.2);
        ctx.globalAlpha = alpha;
        if (version) {
            // A new version flips in
            const k = clamp((this.simTime - node.roleAt) / 0.45, 0, 1);
            if (k < 1 && node.prevRole) {
                ctx.save();
                roundRect(ctx, b.x + b.w - vw + 2, b.y + 9, vw - 6, 14, 3);
                ctx.clip();
                ctx.globalAlpha = alpha * (1 - k);
                this.text(ctx, node.prevRole, b.x + b.w - 10, b.y + 16.5 - k * 9, 9, 600, pal.muted, 'right', MONO_FONT);
                ctx.globalAlpha = alpha * k;
                this.text(ctx, version, b.x + b.w - 10, b.y + 16.5 + (1 - k) * 9, 9, 600, pal.tones.ok, 'right', MONO_FONT);
                ctx.restore();
            } else {
                this.text(ctx, version, b.x + b.w - 10, b.y + 16.5, 9, 600, k < 1 ? pal.tones.ok : pal.muted, 'right', MONO_FONT);
            }
        }

        // The threads of the process, then the one sandbox of the server, which runs the custom code of all of them.
        // More threads than the tile was drawn for : narrower threads
        const n = node.threads.length;
        const podW = Math.min(POD_W, (b.w - 24 - SANDBOX_W - SANDBOX_GAP - (n - 1) * POD_GAP) / n);
        const total = n * podW + (n - 1) * POD_GAP + SANDBOX_GAP + SANDBOX_W;
        const top = b.y + 29;
        const ph = 31;
        const left = b.cx - total / 2;
        node.threads.forEach((th, i) => {
            const x = left + i * (podW + POD_GAP);
            const load = clamp(th.load / 3, 0, 1);
            const born = clamp((this.simTime - th.born) / 0.45, 0, 1);
            const podAlpha = alpha * clamp(born * 2.5, 0, 1);
            ctx.save();
            // A new thread pops in
            if (born < 1) {
                const k = 0.4 + 0.6 * easeOutBack(born);
                ctx.translate(x + podW / 2, top + ph / 2);
                ctx.scale(k, k);
                ctx.translate(-(x + podW / 2), -(top + ph / 2));
            }
            ctx.globalAlpha = podAlpha;
            ctx.save();
            roundRect(ctx, x, top, podW, ph, 4);
            ctx.fillStyle = pal.node;
            ctx.fill();
            ctx.clip();
            // Load : the thread fills up with the requests in progress
            if (load > 0.02) {
                const lh = (ph - 6) * load;
                ctx.fillStyle = load > 0.66 ? pal.tones.info : pal.tones.res;
                ctx.globalAlpha = podAlpha * (0.35 + 0.5 * load);
                ctx.fillRect(x + 3, top + ph - 3 - lh, podW - 6, lh);
            }
            ctx.restore();
            roundRect(ctx, x, top, podW, ph, 4);
            const hit = 1 - clamp((this.simTime - th.hit) / 0.3, 0, 1);
            ctx.strokeStyle = hit > 0 ? pal.tones.req : pal.boxEdge;
            ctx.globalAlpha = podAlpha * (hit > 0 ? 0.5 + 0.5 * hit : 0.45 + 0.4 * load);
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.restore();
        });

        // The sandbox : lit for a moment when a thread hands it custom code
        const sx = left + total - SANDBOX_W;
        const code = 1 - clamp((this.simTime - node.code) / 0.4, 0, 1);
        ctx.save();
        roundRect(ctx, sx, top, SANDBOX_W, ph, 4);
        ctx.fillStyle = pal.boxFill;
        ctx.fill();
        if (code > 0) {
            ctx.globalAlpha = alpha * code * 0.4;
            ctx.fillStyle = pal.tones.info;
            ctx.fill();
        }
        ctx.strokeStyle = code > 0 ? pal.tones.info : pal.boxEdge;
        ctx.globalAlpha = alpha * (code > 0 ? 0.5 + 0.5 * code : 0.6);
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.globalAlpha = alpha;
        this.icon(ctx, 'cube', sx + SANDBOX_W / 2, top + ph / 2 + 0.5, 8, pal.sandbox);
        ctx.restore();

        // Footer : systemd, which runs the process, then the ports or the path it serves, centered when there is room
        const footY = b.y + b.h - 12;
        const chipEnd = this.drawSystemd(ctx, b.x + 6, footY, pal, status === 'boot' ? this.simTime - node.since : -1);
        if (node.sub) {
            // Next to the badge on the narrowest cards, the line is a size smaller rather than cut short
            const room = b.x + b.w - 7 - (chipEnd + 5);
            const size = this.measure(ctx, node.sub, 9, 500, MONO_FONT) <= room - 2 ? 9 : 8.4;
            const sub = this.fitText(ctx, node.sub, size, 500, room, MONO_FONT);
            const x = Math.max(b.cx - this.measure(ctx, sub, size, 500, MONO_FONT) / 2, chipEnd + 5);
            this.text(ctx, sub, x, footY, size, 500, pal.muted, 'left', MONO_FONT);
        }
    }

    // systemd runs API Maker : it starts it at boot and again if it stops. Its arrows turn while it starts it. Returns its right edge
    private drawSystemd(ctx: CanvasRenderingContext2D, x: number, cy: number, pal: Palette, booting: number): number {
        const size = 7.4;
        const h = 12;
        const iconW = this.iconReady('rotate') ? size + 2 : 0;
        const w = 9 + iconW + this.measure(ctx, 'systemd', size, 700);
        const alpha = ctx.globalAlpha;
        roundRect(ctx, x, cy - h / 2, w, h, h / 2);
        ctx.fillStyle = pal.tints.ok;
        ctx.fill();
        ctx.strokeStyle = pal.tones.ok;
        ctx.globalAlpha = alpha * 0.45;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.globalAlpha = alpha;
        if (iconW) {
            ctx.save();
            ctx.translate(x + 4.5 + (size - 1) / 2, cy);
            if (booting >= 0) ctx.rotate(booting * 7);
            this.icon(ctx, 'rotate', 0, 0, size - 1, pal.tones.ok);
            ctx.restore();
        }
        this.text(ctx, 'systemd', x + 4.5 + iconW, cy + 0.5, size, 700, pal.tones.ok);
        return x + w;
    }

    // Down : red, with a cross. Starting : a ring opens. A request arrived : the edge lights up
    private drawState(ctx: CanvasRenderingContext2D, b: Box, pal: Palette, node: NodeRt, status: Status): void {
        const alpha = ctx.globalAlpha;
        const r = node.def.kind === 'client' ? b.h / 2 : node.def.kind === 'am' ? 12 : 10;
        const client = node.def.kind === 'client';
        // Clients light their pill, API Maker its threads : only tiles light their edge
        const hit = client || node.def.kind === 'am' ? 0 : 1 - clamp((this.simTime - node.hit) / 0.4, 0, 1);
        if (hit > 0 && status === 'up') {
            roundRect(ctx, b.x, b.y, b.w, b.h, r);
            ctx.globalAlpha = alpha * hit * 0.75;
            ctx.strokeStyle = pal.tones[node.hitTone];
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.globalAlpha = alpha;
        }
        const downK = this.downMix(status, node.prev, node.since);
        if (downK > 0 && !client) {
            roundRect(ctx, b.x, b.y, b.w, b.h, r);
            ctx.globalAlpha = alpha * downK;
            ctx.fillStyle = pal.tints.bad;
            ctx.fill();
            ctx.strokeStyle = pal.tones.bad;
            ctx.lineWidth = 1.5;
            ctx.stroke();
            if (status === 'down') {
                ctx.fillStyle = pal.node;
                dot(ctx, b.cx, b.cy, 9);
                this.icon(ctx, 'cross', b.cx, b.cy + 0.5, 11, pal.tones.bad);
            }
            ctx.globalAlpha = alpha;
        }
        if (status === 'boot' || (status === 'up' && node.prev === 'boot' && this.simTime - node.since < 0.3)) {
            const k = status === 'boot' ? clamp((this.simTime - node.since) / 0.9, 0, 1) : 1;
            ctx.globalAlpha = alpha * (1 - k) * 0.9;
            ctx.strokeStyle = pal.tones.warn;
            ctx.lineWidth = 1.3;
            roundRect(ctx, b.x - k * 6, b.y - k * 6, b.w + k * 12, b.h + k * 12, r + k * 5);
            ctx.stroke();
            ctx.globalAlpha = alpha;
        }
        const pulse = clamp((this.simTime - node.pulse) / 0.8, 0, 1);
        if (pulse < 1) {
            ctx.globalAlpha = alpha * (1 - pulse) * 0.9;
            ctx.strokeStyle = pal.tones[node.pulseTone];
            ctx.lineWidth = 1.6;
            roundRect(ctx, b.x - pulse * 9, b.y - pulse * 9, b.w + pulse * 18, b.h + pulse * 18, r + pulse * 7);
            ctx.stroke();
            ctx.globalAlpha = alpha;
        }
    }

    // Names of the servers and clusters on their top edge, titles of the regions : over the wires
    private drawTabs(ctx: CanvasRenderingContext2D, g: Geometry, pal: Palette): void {
        for (const def of this.scene.groups) {
            const b = g.groups.get(def.id);
            const rt = this.groups.get(def.id);
            if (!b || !rt) continue;
            const status = this.effective(def.id);
            const pres = this.presence(status === 'off' ? 'off' : rt.status, rt.prev, rt.since);
            if (pres.alpha <= 0) continue;
            const tone = def.tone ?? 'info';
            const down = status === 'down';
            // Labels keep an opaque background when dimmed, so the wires under them never show through
            const base = pres.alpha * (status === 'ghost' ? 0.6 : 1);
            const alpha = { base, content: base * this.dimOf(def.id) };
            ctx.save();
            if (def.kind === 'region') this.drawRegionTitle(ctx, g, b, def, rt.sub, rt.tag, down, pal, alpha);
            else this.drawTab(ctx, g, b, def, rt.sub, rt.tag, down, pal, alpha);
            ctx.restore();
        }
    }

    // Title of a region, on a chip inside its top left corner, or top right when a wire runs there
    private drawRegionTitle(
        ctx: CanvasRenderingContext2D, g: Geometry, b: Box, def: GroupDef, sub: string, tag: string, down: boolean, pal: Palette,
        alpha: { base: number; content: number },
    ): void {
        const tone = def.tone ?? 'info';
        const y = b.y + 20;
        const iconW = def.icon && this.iconReady(def.icon) ? 20 : 0;
        const labelW = this.measure(ctx, def.label, 13, 700);
        const subW = sub ? this.measure(ctx, sub, 10.5, 500) + 8 : 0;
        const w = iconW + labelW + subW + 20;
        const tagW = tag ? this.measure(ctx, tag, 9.2, 600) + 14 : 0;
        let x = b.x + 8;
        if (this.wireAcross(g, y, x, x + w) && !this.wireAcross(g, y, b.x + b.w - 8 - w - (tagW ? tagW + 8 : 0), b.x + b.w - 8)) {
            x = b.x + b.w - 8 - w - (tagW ? tagW + 8 : 0);
        }
        this.occupied.push(box(x, y - 12, w, 24));
        roundRect(ctx, x, y - 12, w, 24, 12);
        ctx.globalAlpha = alpha.base;
        ctx.fillStyle = pal.tab;
        ctx.fill();
        ctx.strokeStyle = down ? pal.tones.bad : pal.tones[tone];
        ctx.globalAlpha = alpha.content * 0.35;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.globalAlpha = alpha.content;
        if (iconW) this.icon(ctx, def.icon as IconKey, x + 10 + 7, y, 13, down ? pal.tones.bad : pal.tones[tone]);
        this.text(ctx, def.label, x + 10 + iconW, y + 0.5, 13, 700, down ? pal.tones.bad : pal.text);
        if (sub) this.text(ctx, sub, x + 10 + iconW + labelW + 8, y + 1, 10.5, 500, pal.muted);
        if (tag) this.pill(ctx, tag, b.x + b.w - 14, y, tone, pal, 'right', alpha);
    }

    /*
     * Tab of a server or cluster : icon, name and size on its top edge, and its tag (provider, role) at the
     * right. The tab moves to the bottom edge when a wire crosses the top edge where it would sit, the size
     * is left out when the tab would touch the tag or a marker, and the tag moves down when it is in the way too.
     */
    private drawTab(
        ctx: CanvasRenderingContext2D, g: Geometry, b: Box, def: GroupDef, sub: string, tag: string, down: boolean, pal: Palette,
        alpha: { base: number; content: number },
    ): void {
        const tone = def.tone ?? 'info';
        const h = def.kind === 'vps' ? 20 : 18;
        const size = def.kind === 'vps' ? 10.5 : 9.8;
        const icon: IconKey = def.icon ?? (def.kind === 'vps' ? 'server' : 'layers');
        const label = down ? `${def.label} · down` : def.label;
        const iconW = this.iconReady(icon) ? size + 5 : 0;
        const labelW = this.measure(ctx, label, size, 700);
        const subW = sub ? this.measure(ctx, sub, size - 0.8, 500) + 8 : 0;
        const tagW = tag ? this.measure(ctx, tag, 9.2, 600) + 14 : 0;
        const x = b.x + 12;
        const tagX = b.x + b.w - 12 - tagW;
        const top = b.y;
        const bottom = b.y + b.h;

        // Tab : the first place that is free, the tag being on the top edge
        const fits = (y: number, w: number) => x + w <= b.x + b.w - 8
            && !this.wireAcross(g, y, x - 2, x + w + 2) && (y !== top || !tagW || x + w + 8 <= tagX);
        const full = 18 + iconW + labelW + subW;
        const short = 18 + iconW + labelW;
        // The size matters more than the edge : a full tab at the bottom before a short one on top
        const options: [number, number, boolean][] = [[top, full, true], [bottom, full, true], [top, short, false], [bottom, short, false]];
        const [tabY, , sized] = options.find(([y, width]) => fits(y, width)) ?? [top, short, false];
        // A marker on the bottom corner of a node (the schedulers...) : the tab keeps its edge, the size makes room
        const withSub = sized && !this.marks.some(mark => overlap(mark.box, box(x, tabY - h / 2, full, h), 4) > 0);
        const w = withSub ? full : short;
        const at = box(x, tabY - h / 2, w, h);
        this.tabs.set(def.id, { box: at, alpha: alpha.content });
        this.occupied.push(at);
        // Tag : top right, else bottom right, as long as it does not meet a wire or the tab
        let tagY = top;
        if (tagW && this.wireAcross(g, top, tagX - 2, tagX + tagW + 2)) {
            const meetsTab = tabY === bottom && x + w + 8 > tagX;
            if (!this.wireAcross(g, bottom, tagX - 2, tagX + tagW + 2) && !meetsTab) tagY = bottom;
        }

        roundRect(ctx, x, tabY - h / 2, w, h, h / 2);
        ctx.globalAlpha = alpha.base;
        ctx.fillStyle = pal.tab;
        ctx.fill();
        ctx.globalAlpha = alpha.content;
        ctx.strokeStyle = down ? pal.tones.bad : def.kind === 'cluster' ? pal.tones[tone] : pal.tabEdge;
        ctx.lineWidth = 1;
        ctx.stroke();
        const color = down ? pal.tones.bad : def.kind === 'cluster' ? pal.tones[tone] : pal.text;
        if (iconW) this.icon(ctx, icon, x + 9 + size / 2 - 1, tabY + 0.5, size - 1, down ? pal.tones.bad : pal.tones[tone]);
        this.text(ctx, label, x + 9 + iconW, tabY + 0.5, size, 700, color);
        if (withSub && sub) this.text(ctx, sub, x + 9 + iconW + labelW + 8, tabY + 0.5, size - 0.8, 500, pal.muted);
        if (tag) this.pill(ctx, tag, b.x + b.w - 12, tagY, tone, pal, 'right', alpha);
    }

    // A wire runs across the horizontal line y between x0 and x1
    private wireAcross(g: Geometry, y: number, x0: number, x1: number): boolean {
        for (const link of g.links) {
            const pts = link.pts;
            for (let i = 1; i < pts.length; i++) {
                const a = pts[i - 1];
                const c = pts[i];
                if (Math.abs(a.x - c.x) > 0.5) continue; // only vertical segments cross an edge
                if (a.x < x0 || a.x > x1) continue;
                if (Math.min(a.y, c.y) < y - 1 && Math.max(a.y, c.y) > y + 1) return true;
            }
        }
        return false;
    }

    /*
     * Seals of the wires from the apps to Caddy : a lock and what the wire carries, HTTPS or WSS. Encrypted up to Caddy,
     * which holds the certificates. API Maker behind it speaks plain HTTP and WebSocket. Over the wire, near the app.
     * Wires leaving an app at the same point share one seal, in the same place whichever of them a step shows.
     */
    private drawSeals(ctx: CanvasRenderingContext2D, g: Geometry, pal: Palette): void {
        const seals = new Map<string, { text: string; tone: Tone; at: Pt; d: number; reveal: number; alpha: number }>();
        for (const link of g.links) {
            const text = SEALS[link.style];
            if (!text) continue;
            const start = link.pts[0];
            const key = `${Math.round(start.x)},${Math.round(start.y)}`;
            const at = sealAt(link.pts);
            const d = Math.hypot(at.x - start.x, at.y - start.y);
            const shown = this.linkShown(link);
            const seal = seals.get(key);
            if (!seal) {
                seals.set(key, { text, tone: link.style === 'wss' ? 'event' : 'ok', at, d, reveal: shown?.reveal ?? 0, alpha: shown?.alpha ?? 0 });
                continue;
            }
            if (d > seal.d) {
                seal.at = at;
                seal.d = d;
            }
            seal.reveal = Math.max(seal.reveal, shown?.reveal ?? 0);
            seal.alpha = Math.max(seal.alpha, shown?.alpha ?? 0);
        }
        const size = 7.6;
        const h = 13;
        const iconW = this.iconReady('lock') ? size + 2.5 : 0;
        seals.forEach(({ text, tone, at, reveal, alpha }) => {
            if (reveal <= 0) return;
            const w = 12 + iconW + this.measure(ctx, text, size, 700);
            const x = at.x - w / 2;
            this.occupied.push(box(x, at.y - h / 2, w, h));
            ctx.save();
            // An opaque background, even dimmed : the wire under it never shows through
            roundRect(ctx, x, at.y - h / 2, w, h, h / 2);
            ctx.globalAlpha = reveal;
            ctx.fillStyle = pal.tab;
            ctx.fill();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = pal.tints[tone];
            ctx.fill();
            ctx.strokeStyle = pal.tones[tone];
            ctx.globalAlpha = alpha * 0.55;
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.globalAlpha = alpha;
            if (iconW) this.icon(ctx, 'lock', x + 6 + (size - 1) / 2, at.y, size - 1, pal.tones[tone]);
            this.text(ctx, text, x + 6 + iconW, at.y + 0.5, size, 700, pal.tones[tone]);
            ctx.restore();
        });
    }

    /*
     * Details, once zoomed in : the note of a frame after its tab, else beyond it outside the frame, the note of a
     * node under it, else over it, centered or slid along it. Each takes the first spot that covers no node, label,
     * marker or other note, or the one covering the least.
     */
    private drawNotes(ctx: CanvasRenderingContext2D, g: Geometry, pal: Palette, detail: number): void {
        ctx.save();
        for (const def of this.scene.groups) {
            const tab = this.tabs.get(def.id);
            const b = g.groups.get(def.id);
            if (!def.detail || !tab || !b) continue;
            const w = this.noteWidth(ctx, def.detail);
            const out = tab.box.cy > b.cy ? 1 : -1;
            const at = this.freeSpot(w, 13, [
                pt(tab.box.x + tab.box.w + 6 + w / 2, tab.box.cy),
                pt(tab.box.x + w / 2, tab.box.cy + out * (tab.box.h / 2 + 3 + 6.5)),
            ]);
            ctx.globalAlpha = tab.alpha * detail;
            this.note(ctx, def.detail, at, pal);
        }
        for (const def of this.scene.nodes) {
            const b = g.nodes.get(def.id);
            const node = this.nodes.get(def.id);
            if (!def.detail || !b || !node) continue;
            const status = this.effective(def.id);
            const pres = this.presence(status === 'off' ? 'off' : node.status, node.prev, node.since);
            if (status === 'ghost' || pres.alpha <= 0) continue;
            const w = this.noteWidth(ctx, def.detail);
            // Over the node, above its badge when it has one
            const over = b.y - (def.kind !== 'am' && node.role ? 16 : 10);
            const spots: Pt[] = [];
            for (const y of [b.y + b.h + 10, over]) {
                spots.push(pt(b.cx, y));
                for (let dx = 6; dx <= (b.w - w) / 2 + 20; dx += 6) spots.push(pt(b.cx - dx, y), pt(b.cx + dx, y));
            }
            const at = this.freeSpot(w, 13, spots);
            ctx.globalAlpha = pres.alpha * this.dimOf(def.id) * detail;
            this.note(ctx, def.detail, at, pal);
        }
        ctx.restore();
    }

    // Box of that size at the first of the spots (centers) where it covers nothing drawn, else where it covers the least
    private freeSpot(w: number, h: number, spots: Pt[]): Box {
        let best = box(spots[0].x - w / 2, spots[0].y - h / 2, w, h);
        let least = Infinity;
        for (const spot of spots) {
            const at = box(spot.x - w / 2, spot.y - h / 2, w, h);
            const covered = this.occupied.reduce((sum, taken) => sum + overlap(at, taken, 3), 0);
            if (covered < least) {
                least = covered;
                best = at;
            }
            if (!covered) break;
        }
        this.occupied.push(best);
        return best;
    }

    private noteWidth(ctx: CanvasRenderingContext2D, text: string): number {
        return this.measure(ctx, text, 8.5, 500, MONO_FONT) + 10;
    }

    // Detail of a node or a frame, on a label of its own so the wires pass under it
    private note(ctx: CanvasRenderingContext2D, text: string, at: Box, pal: Palette): void {
        roundRect(ctx, at.x, at.y, at.w, at.h, 4);
        ctx.fillStyle = pal.tab;
        ctx.fill();
        ctx.strokeStyle = pal.badgeEdge;
        ctx.lineWidth = 1;
        ctx.stroke();
        this.text(ctx, text, at.cx, at.cy + 0.5, 8.5, 500, pal.muted, 'center', MONO_FONT);
    }

    private pill(
        ctx: CanvasRenderingContext2D, text: string, x: number, cy: number, tone: Tone, pal: Palette, align: 'left' | 'right',
        alpha?: { base: number; content: number },
    ): void {
        const size = 9.2;
        const w = this.measure(ctx, text, size, 600) + 14;
        const h = 17;
        const left = align === 'right' ? x - w : x;
        const content = alpha?.content ?? ctx.globalAlpha;
        this.occupied.push(box(left, cy - h / 2, w, h));
        roundRect(ctx, left, cy - h / 2, w, h, h / 2);
        ctx.globalAlpha = alpha?.base ?? content;
        ctx.fillStyle = pal.node;
        ctx.fill();
        ctx.globalAlpha = content;
        ctx.fillStyle = pal.tints[tone];
        ctx.fill();
        ctx.strokeStyle = pal.tones[tone];
        ctx.globalAlpha = content * 0.5;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.globalAlpha = content;
        this.text(ctx, text, left + w / 2, cy + 0.5, size, 600, pal.tones[tone], 'center');
    }

    // What the step is about : a soft ring in the brand colors, under the nodes and the labels on the edges
    private drawFocus(ctx: CanvasRenderingContext2D, g: Geometry, pal: Palette): void {
        if (!this.focusRing.length) return;
        const k = clamp((this.simTime - this.focusAt) / 0.45, 0, 1);
        const breathe = 0.55 + 0.25 * Math.sin(this.simTime * 2.6);
        ctx.save();
        for (const id of this.focusRing) {
            const b = g.nodes.get(id) ?? g.groups.get(id);
            if (!b || !this.visible(id)) continue;
            const node = this.nodes.get(id);
            const group = this.groups.get(id);
            const r = node ? (node.def.kind === 'client' ? b.h / 2 : node.def.kind === 'am' ? 12 : 10) : group?.def.kind === 'region' ? 22 : 14;
            const pad = 5;
            // A client pill is only as wide as its text
            let x = b.x;
            let w = b.w;
            if (node?.def.kind === 'client') {
                w = 24 + (node.def.icon && this.iconReady(node.def.icon) ? 17.5 : 0) + this.measure(ctx, node.def.label, 11.5, 500);
                x = b.cx - w / 2;
            }
            roundRect(ctx, x - pad, b.y - pad, w + 2 * pad, b.h + 2 * pad, r + pad);
            const edge = ctx.createLinearGradient(x, b.y, x + w, b.y + b.h);
            edge.addColorStop(0, pal.tones.res);
            edge.addColorStop(1, pal.tones.req);
            ctx.strokeStyle = edge;
            ctx.globalAlpha = k * breathe;
            ctx.lineWidth = 1.6;
            ctx.setLineDash(group ? [6, 5] : []);
            ctx.stroke();
            ctx.setLineDash([]);
        }
        ctx.restore();
    }

    private drawParticles(ctx: CanvasRenderingContext2D, pal: Palette): void {
        const head = this.scratch;
        const trail = this.trail;
        for (const p of this.particles) {
            if (p.done || (!p.moving && p.fade <= 0) || p.len <= 0) continue;
            const r = 3 * (p.opts.size ?? 1);
            const color = pal.tones[p.tone];
            const alpha = p.fade > 0 ? clamp(p.fade / 0.35, 0, 1) : 1;
            pointAt(p.pts, p.cum, p.len, p.d, head);

            const light = this.sprite(color);
            if (pal.dark) {
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha = 0.6 * alpha;
                ctx.drawImage(light, head.x - r * 3.4, head.y - r * 3.4, r * 6.8, r * 6.8);
                ctx.globalCompositeOperation = 'source-over';
            } else {
                ctx.globalAlpha = 0.24 * alpha;
                ctx.drawImage(light, head.x - r * 2.8, head.y - r * 2.8, r * 5.6, r * 5.6);
            }
            ctx.fillStyle = color;
            if (p.moving) {
                for (let k = 1; k <= 4; k++) {
                    const d = p.d - k * 5.2;
                    if (d <= 0) break;
                    pointAt(p.pts, p.cum, p.len, d, trail);
                    ctx.globalAlpha = alpha * (0.5 - k * 0.1);
                    dot(ctx, trail.x, trail.y, r * (1 - k * 0.14));
                }
            }
            ctx.globalAlpha = alpha;
            dot(ctx, head.x, head.y, r);
        }
        ctx.globalAlpha = 1;
    }

    // Where the markers rest : on the bottom right corner of their node, side by side when a node holds several
    private placeMarks(ctx: CanvasRenderingContext2D, g: Geometry): void {
        this.marks = [];
        const used = new Map<string, number>();
        for (const token of this.tokens) {
            const to = this.anchor(g, token.holder);
            if (!to || !this.visible(token.holder)) continue;
            const iconW = this.iconReady(token.def.icon) ? 13 : 0;
            const w = 14 + iconW + this.measure(ctx, token.def.label, 9, 700);
            const shift = used.get(token.holder) ?? 0;
            used.set(token.holder, shift + w + 4);
            const mark = { token, box: box(to.x - shift - w, to.y - 9, w, 18) };
            this.marks.push(mark);
            this.occupied.push(mark.box);
        }
    }

    // Markers, flying to their new node when they move
    private drawTokens(ctx: CanvasRenderingContext2D, g: Geometry, pal: Palette): void {
        for (const { token, box: to } of this.marks) {
            const def = token.def;
            const size = 9;
            const iconW = this.iconReady(def.icon) ? size + 4 : 0;
            const w = to.w;
            const h = to.h;
            const k = easeInOut((this.simTime - token.at) / 0.9);
            const from = token.from ? this.anchor(g, token.from) : null;
            let x = to.x + w;
            let y = to.cy;
            if (from && k < 1) {
                x = from.x + (to.x + w - from.x) * k;
                y = from.y + (to.cy - from.y) * k - Math.sin(k * Math.PI) * 26;
            }
            const left = x - w;
            ctx.save();
            ctx.globalAlpha = Math.min(this.dimOf(token.holder) + 0.3, 1);
            if (from && k < 1) {
                const light = this.sprite(pal.tones[def.tone]);
                ctx.globalAlpha = 0.5 * Math.sin(k * Math.PI);
                ctx.drawImage(light, left + w / 2 - 30, y - 30, 60, 60);
                ctx.globalAlpha = 1;
            }
            roundRect(ctx, left, y - h / 2, w, h, h / 2);
            ctx.fillStyle = pal.node;
            ctx.fill();
            ctx.fillStyle = pal.tints[def.tone];
            ctx.fill();
            ctx.strokeStyle = pal.tones[def.tone];
            ctx.lineWidth = 1.2;
            ctx.stroke();
            if (iconW) this.icon(ctx, def.icon, left + 7 + size / 2, y + 0.5, size, pal.tones[def.tone]);
            this.text(ctx, def.label, left + 7 + iconW, y + 0.5, size, 700, pal.tones[def.tone]);
            ctx.restore();
        }
    }

    // Bottom right corner of a node, a bit outside : wires come in from the top
    private anchor(g: Geometry, id: string): Pt | null {
        const b = g.nodes.get(id) ?? g.groups.get(id);
        return b ? pt(b.x + b.w + 6, b.y + b.h + 1) : null;
    }

    private drawToasts(ctx: CanvasRenderingContext2D, g: Geometry, pal: Palette): void {
        for (const toast of this.toasts) {
            const b = g.nodes.get(toast.node) ?? g.groups.get(toast.node);
            if (!b) continue;
            const age = this.simTime - toast.at;
            const k = age / toast.life;
            const size = 9.5;
            const w = this.measure(ctx, toast.text, size, 700, MONO_FONT) + 14;
            const h = size + 8;
            const y = b.y - 14 - easeOut(k) * 8;
            ctx.globalAlpha = age < 0.12 ? age / 0.12 : 1 - clamp((k - 0.7) / 0.3, 0, 1);
            roundRect(ctx, b.cx - w / 2, y - h / 2, w, h, h / 2);
            ctx.fillStyle = pal.node;
            ctx.fill();
            ctx.strokeStyle = pal.tones[toast.tone];
            ctx.lineWidth = 1.1;
            ctx.stroke();
            this.text(ctx, toast.text, b.cx, y + 0.5, size, 700, pal.tones[toast.tone], 'center', MONO_FONT);
        }
        ctx.globalAlpha = 1;
    }

    private iconReady(key: IconKey): boolean {
        return BRAND_ICONS.has(key) ? this.brandFont : this.iconFont;
    }
}

// ── Helpers ──────────────────────────────────────────────────
function initialStatus(def: { off?: boolean; ghost?: boolean }): Status {
    return def.off ? 'off' : def.ghost ? 'ghost' : 'up';
}

const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);
const easeOut = (v: number) => 1 - Math.pow(1 - clamp(v, 0, 1), 3);
const easeInOut = (v: number) => {
    const x = clamp(v, 0, 1);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const easeOutBack = (v: number) => {
    const x = clamp(v, 0, 1) - 1;
    return 1 + 2.70158 * x * x * x + 1.70158 * x * x;
};

function hash(text: string): number {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
    return h >>> 0;
}

// Seeded random numbers : the same traffic on every visit, still frames never change
function seededRandom(seed: number): () => number {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
    const rad = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
}

// Area where two boxes meet, each grown by half the gap : 0 when they stay that far apart
function overlap(a: Box, b: Box, gap: number): number {
    const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) + gap;
    const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) + gap;
    return w > 0 && h > 0 ? w * h : 0;
}

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number): void {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
}

// Center of the seal of a wire : on its first segment, a little way from the app, or halfway along a short one
function sealAt(pts: Pt[]): Pt {
    const a = pts[0];
    const b = pts[1];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    const d = len >= 2 * SEAL_AT ? SEAL_AT : len / 2;
    return len > 0 ? pt(a.x + ((b.x - a.x) * d) / len, a.y + ((b.y - a.y) * d) / len) : a;
}

// A wire with rounded bends
function tracePath(ctx: CanvasRenderingContext2D, pts: Pt[]): void {
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length - 1; i++) {
        const seg = Math.min(
            Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y),
            Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y),
        );
        ctx.arcTo(pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y, Math.min(8, seg / 2));
    }
    ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
}
