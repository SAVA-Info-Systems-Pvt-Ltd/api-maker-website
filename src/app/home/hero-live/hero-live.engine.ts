import {
    Tone, ParticleKind, Target, Pt, Geometry, Thread, Db, Container, Particle, ApiChip, Toast, Flash, Cue, Palette,
    LIGHT, DARK, UI_FONT, MONO_FONT, ICON_FONT, ICON, CLIENTS, CLIENT_WEIGHTS, DATABASES, DB_WEIGHTS,
    GATEWAY_CHECKS, METHODS, METHOD_TONES, SPEED, CHIP_LIFE, COMPACT_BELOW, clamp01, easeOut, easeOutBack, pt,
    formatNumber, capacity, seededRandom, roundRect, dot, buildGeometry,
} from './hero-live.model';
import { HERO_LIVE_SCENES } from './hero-live.scenes';

/*
 * Live diagram of the home hero, drawn on a canvas.
 *
 *   Web · Mobile · IoT · Partners                  clients send requests (blue), over HTTPS and WSS
 *        │      │      │      │
 *   ┌─ API Maker ──── Caddy ──────────── PROD v2.4 ─┐ Caddy receives them first
 *   │ [ Gateway            JWT RBAC SSO Secrets Logs ]│  every request enters here, then goes to a thread
 *   │ [T1] [T2] [T3] ...  [T8]    [▣ Sandbox]   Redis │  a thread of the one process per CPU core, and one sandbox
 *   └───────────────────────┬──────────── systemd ──┘ systemd runs API Maker
 *   MongoDB PostgreSQL MySQL ... TiDB Percona          responses go back (green, amber from the cache)
 *   ● log line of the last event                ▣ sandbox of your code
 *
 * Everything is laid out in design units (a wide and a compact layout) and scaled to the canvas.
 * The traffic is a small simulation : requests pick the least busy thread, reads may come from Redis,
 * custom code runs in the sandbox. API Maker is one process whose threads use every core, and a server has one
 * sandbox by default : it belongs to the process, not to a thread, so every thread hands its custom code to the
 * same one. The scenes of hero-live.scenes.ts script events on top.
 */

// Seconds the sandbox whose code hung stays in sight before it is replaced
const HUNG_FOR = 1;

export interface HeroLiveMetrics {
    rps: number;
    threads: number;     // threads of the process serving traffic
    cacheHits: number;   // % of the last reads answered by Redis
    databases: number;   // connected database types
}

export interface HeroLiveHooks {
    scene(index: number): void;
    progress(value: number): void; // 0 to 1, time spent in the current scene
    metrics(metrics: HeroLiveMetrics): void;
    redraw(): void;                // an image loaded : paint again, needed while the animation is still
    ended(): void;                 // the tour played to its end : its last scene holds
}

export class HeroLiveEngine {
    private geo: Geometry | null = null;
    private s = 1;  // design unit → CSS px
    private ox = 0;
    private oy = 0;
    private px = 1; // design unit → device px
    private rand = seededRandom(20260925);

    private time = 0;
    private lastT = -1;
    private scene = 0;
    private sceneTime = 0;
    private entered = false;
    private paused = false;     // the keyboard focus is on the diagram : the scene waits, the traffic flows
    private frozen = false;     // paused with the player bar : nothing moves
    private speed = 1;          // player bar : scales the time of everything
    private autoAdvance = true; // player bar : off, only the current scene plays
    private loop = false;       // player bar : the tour, or the scene, starts again instead of ending
    private done = false;       // at the end : the scene holds, reported once
    private traffic = 1;        // player bar : amount of requests
    private firstRun = true;
    private stillPending: boolean;
    private cues: Cue[] = [];
    private cueIndex = 0;
    private timers: Cue[] = [];

    private readonly threads: Thread[] = [];
    private readonly dbs: Db[] = [];
    private readonly box: Container = { mode: 'out', since: -9, hit: -9, inflight: 0, draining: false, hung: -9 };
    private readonly clientPulse = [-9, -9, -9, -9];
    private readonly laneClient = [-9, -9, -9, -9];
    private readonly laneTop = new Array<number>(8).fill(-9);
    private readonly laneBottom = new Array<number>(8).fill(-9);
    private readonly laneDb = new Array<number>(8).fill(-9);

    private particles: Particle[] = [];
    private chips: ApiChip[] = [];
    private toasts: Toast[] = [];
    private gateFlashes: Flash[] = [];
    private emitAcc = 0;

    private redisHit = -9;
    private redisReset = -9;
    private redisFocus = false;
    private securityFocus = false;
    private chipsLit = 0;
    private readonly chipsLitAt = new Array<number>(5).fill(-9);
    private readonly checkPass = new Array<number>(5).fill(-9);        // a request passed under the check
    private readonly checkBounds: { x0: number; x1: number }[] = []; // checks of the gateway, as last drawn
    private bandMode: 'gate' | 'deploy' = 'gate';
    private bandModeAt = -9;
    private deployStage = -1;
    private deployStageAt = -9;
    private sweepAt = -9;
    private version = 4;
    private versionAt = -9;
    private blocked = 0;

    private rpsShown = 0;
    private jitter = 0;
    private jitterAt = 0;
    private cacheShare = 0.3;
    private writeShare = 0.15;
    private readonly codeShare = 0.12;
    private readonly readLog: boolean[] = [];
    private metricsAt = 0;

    private logText = '';
    private logTone: Tone = 'info';
    private logAt = -9;
    private prevLog = '';
    private prevTone: Tone = 'info';
    private readonly logThrottle = new Map<string, number>();

    private readonly images = new Map<string, HTMLImageElement>();
    private readonly rasters = new Map<string, HTMLCanvasElement>();
    private readonly sprites = new Map<string, HTMLCanvasElement>();
    private readonly widths = new Map<string, number>();
    private readonly urls: string[] = [];
    private iconFont = false;
    private destroyed = false;
    private readonly scratch: Pt = { x: 0, y: 0 };

    constructor(private readonly hooks: HeroLiveHooks, private still: boolean) {
        this.stillPending = still;
        for (let i = 0; i < 8; i++) {
            this.threads.push({ mode: 'sleep', since: -9, load: 0, inflight: 0, draining: false });
            this.dbs.push({ connected: false, since: -9, flash: -9, hit: -9 });
        }
        for (let i = 0; i < 40; i++) this.readLog.push(i % 10 < 3); // cache answers ~30% of the reads

        for (const db of DATABASES) this.loadSvg(db.logo, `assets/images/local-run/databases/${db.logo}.svg`);
        this.loadSvg('redis', 'assets/images/local-run/databases/redis.svg');
        this.loadSvg('logo', 'assets/images/logo-icon.svg');
        this.fontsChanged();
        document.fonts?.load(`900 12px ${ICON_FONT}`).then(() => this.fontsChanged(), () => undefined);

        this.enterScene(0);
    }

    // ── Public ────────────────────────────────────────────────
    paint(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
        this.layout(ctx, w, h);
        if (this.still || this.frozen) {
            if (this.stillPending) this.simulateStill();
        } else {
            // Clamped : after a hidden tab or a slow frame the diagram continues instead of jumping
            const dt = this.lastT < 0 ? 0 : Math.min(Math.max(t - this.lastT, 0), 0.1);
            this.lastT = t;
            this.step(dt * this.speed, false);
        }
        this.draw(ctx, w, h);
    }

    // A scene chosen while nothing moves shows its key moment, like with reduced motion
    goTo(index: number): void {
        this.enterScene(index);
        if (this.still || this.frozen) this.stillPending = true;
    }

    // While paused the scene does not move on, the traffic keeps flowing
    setPaused(paused: boolean): void {
        this.paused = paused;
    }

    // Paused with the player bar : the diagram holds its frame and continues from it
    setFrozen(frozen: boolean): void {
        this.frozen = frozen;
        this.lastT = -1;
    }

    // Reduced motion : still frames until the visitor presses play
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

    // Replay : the deployment as the page opened it, nothing connected yet, and the tour from its first scene
    restart(): void {
        this.clearMoments();
        this.rand = seededRandom(20260925);
        this.firstRun = true;
        this.dbs.forEach(db => Object.assign(db, { connected: false, since: -9, flash: -9, hit: -9 }));
        this.threads.forEach(wk => Object.assign(wk, { mode: 'sleep', since: -9, load: 0, inflight: 0, draining: false }));
        Object.assign(this.box, { mode: 'out', since: -9, hit: -9, inflight: 0, draining: false, hung: -9 });
        this.rpsShown = 0;
        this.jitter = 0;
        this.entered = false;
        this.enterScene(0);
        this.emitMetrics();
        if (this.still || this.frozen) this.stillPending = true;
    }

    setTraffic(traffic: number): void {
        this.traffic = traffic;
    }

    fontsChanged(): void {
        this.widths.clear();
        if (this.iconFont || !document.fonts) return;
        document.fonts.forEach(face => {
            if (face.family.replace(/["']/g, '') === 'Font Awesome 6 Free' && face.weight === '900' && face.status === 'loaded') {
                this.iconFont = true;
            }
        });
    }

    destroy(): void {
        this.destroyed = true;
        this.urls.forEach(url => URL.revokeObjectURL(url));
    }

    // ── Scenes ────────────────────────────────────────────────
    private enterScene(index: number): void {
        this.leaveScene(index);
        this.scene = index;
        this.sceneTime = 0;
        this.done = false;
        this.cueIndex = 0;
        this.cues = this.sceneCues(index).sort((a, b) => a.at - b.at);
        this.hooks.scene(index);
        this.hooks.progress(0);
    }

    // Leaving a scene, also half way when a step is clicked, puts the system back in its normal state
    private leaveScene(next: number): void {
        if (!this.entered) {
            this.entered = true;
            return;
        }
        switch (this.scene) {
            case 0:
                this.dbs.forEach(db => {
                    if (!db.connected) {
                        db.connected = true;
                        db.since = this.time;
                    }
                });
                // The scale scene starts from one thread : no need to start the others first
                if (this.firstRun && next !== 1) this.setThreads(8);
                this.firstRun = false;
                break;
            case 1:
                this.setThreads(8);
                break;
            case 2:
                this.cacheShare = 0.3;
                this.writeShare = 0.15;
                this.redisFocus = false;
                break;
            case 3:
                this.box.draining = false;
                this.box.hung = -9;
                if (this.box.mode === 'out' && this.threads.some(wk => wk.mode !== 'sleep')) this.startBox();
                break;
            case 4:
                if (this.bandMode === 'deploy') {
                    this.bandMode = 'gate';
                    this.bandModeAt = this.time;
                }
                break;
            default:
                this.securityFocus = false;
                this.chipsLit = 0;
        }
    }

    private sceneCues(index: number): Cue[] {
        switch (index) {
            case 0: {
                const cues: Cue[] = DATABASES.map((_, i) => ({ at: 0.45 + i * 0.52, run: () => this.plugDb(i) }));
                if (this.firstRun) cues.push({ at: 0.1, run: () => this.setThreads(1) });
                return cues;
            }
            case 1:
                return [
                    { at: 0, run: () => this.scaleTo(1) },
                    { at: 1.4, run: () => this.scaleTo(2) },
                    { at: 2.8, run: () => this.scaleTo(4) },
                    { at: 4.2, run: () => this.scaleTo(8) },
                ];
            case 2:
                return [{
                    at: 0,
                    run: () => {
                        this.cacheShare = 0.82;
                        this.writeShare = 0.2;
                        this.redisFocus = true;
                        this.log('caching on · repeat reads served from Redis', 'cache');
                    },
                }];
            case 3:
                return [
                    { at: 0, run: () => this.log('systemd · 1 process · 8 threads healthy', 'ok') },
                    { at: 0.3, run: () => this.hangBox() },
                    { at: 3.4, run: () => this.recycleBox() },
                ];
            case 4:
                return [
                    {
                        at: 0,
                        run: () => {
                            this.bandMode = 'deploy';
                            this.bandModeAt = this.time;
                            this.deployStage = -1;
                            this.log('git pull · DEV → QA → UAT → PROD', 'info');
                        },
                    },
                    ...[0, 1, 2, 3].map(i => ({ at: 0.5 + i * 0.45, run: () => this.promote(i) })),
                    {
                        at: 2.25,
                        run: () => {
                            this.sweepAt = this.time;
                        },
                    },
                    {
                        at: 3.35,
                        run: () => {
                            this.version++;
                            this.versionAt = this.time;
                            this.log(`v2.${this.version}.0 live on PROD · one transaction`, 'ok');
                        },
                    },
                ];
            default: {
                const cues: Cue[] = [{
                    at: 0,
                    run: () => {
                        this.securityFocus = true;
                        this.chipsLit = 0;
                        this.log('gateway · JWT · RBAC · SSO · secrets · logs', 'info');
                    },
                }];
                // The purple cow : the security report reads the code, finds a leak, a click fixes it, the rescan confirms it
                cues.push({ at: 2.0, run: () => this.log('security report · "orders" not scoped to the caller · critical', 'warn') });
                cues.push({ at: 3.2, run: () => this.log('row scoping pre-hook installed in one click · rescan · grade A', 'ok') });
                for (let i = 0; i < 5; i++) {
                    cues.push({
                        at: 0.3 + i * 0.35,
                        run: () => {
                            this.chipsLit = i + 1;
                            this.chipsLitAt[i] = this.time;
                        },
                    });
                }
                for (const at of [0.7, 1.6, 2.5, 3.4, 4.3]) cues.push({ at, run: () => this.spawnBlocked() });
                return cues;
            }
        }
    }

    private plugDb(i: number): void {
        const db = this.dbs[i];
        if (!db.connected) {
            db.connected = true;
            db.since = this.time;
        }
        db.flash = this.time;
        for (let m = 0; m < METHODS.length; m++) this.chips.push({ db: i, method: m, at: this.time + m * 0.06 });
        this.log(`${DATABASES[i].name} connected · ~30 APIs per table`, 'ok');
    }

    // Threads 0 to n - 1 serve traffic : the others finish their requests, then sleep
    private setThreads(n: number): void {
        this.threads.forEach((wk, i) => {
            if (i < n) {
                wk.draining = false;
                if (wk.mode === 'sleep') {
                    wk.mode = 'boot';
                    wk.since = this.time;
                    // The first thread : the process starts, and its sandbox with it
                    if (this.box.mode === 'out') this.startBox();
                }
            } else if (wk.mode !== 'sleep') {
                wk.draining = true;
            }
        });
    }

    // A new sandbox container
    private startBox(): void {
        const box = this.box;
        box.mode = 'in';
        box.since = this.time;
        box.draining = false;
        box.hung = -9;
    }

    private stopBox(): void {
        const box = this.box;
        box.mode = 'out';
        box.since = this.time;
        box.draining = false;
    }

    // Custom code runs in the sandbox : it has to be up
    private sandboxReady(): boolean {
        return this.box.mode === 'up' && !this.box.draining;
    }

    private scaleTo(n: number): void {
        this.setThreads(n);
        this.log(`1 process · ${n} thread${n > 1 ? 's' : ''} · ${formatNumber(capacity(n))} req/s`, n === 8 ? 'ok' : 'info');
    }

    // The code of a request runs past its time limit : the run is answered with an error, and the sandbox takes no
    // new code, lets the code inside it end, and is replaced. Every thread keeps serving.
    private hangBox(): void {
        const g = this.geo;
        if (!g || !this.sandboxReady()) return;
        const box = this.box;
        box.hung = this.time;
        box.draining = true;
        this.toast('timeout', g.sandbox.cx, g.sandbox.y + g.sandbox.h + 9, 'bad', 1.4);
        this.log('sandbox · code ran past its time limit', 'bad');
    }

    // The sandbox is renewed when its image changes too : the threads keep serving, only custom code waits for the new one
    private recycleBox(): void {
        if (this.sandboxReady()) this.box.draining = true;
    }

    private promote(stage: number): void {
        this.deployStage = stage;
        this.deployStageAt = this.time;
    }

    private after(seconds: number, run: () => void): void {
        this.timers.push({ at: this.time + seconds, run });
    }

    private log(text: string, tone: Tone, key = '', gap = 0): void {
        if (key) {
            const last = this.logThrottle.get(key);
            if (last !== undefined && this.time - last < gap) return;
            this.logThrottle.set(key, this.time);
        }
        if (this.logText !== text) {
            this.prevLog = this.logText;
            this.prevTone = this.logTone;
        }
        this.logText = text;
        this.logTone = tone;
        this.logAt = this.time;
    }

    private toast(text: string, x: number, y: number, tone: Tone, life = 1.2): void {
        this.toasts.push({ text, x, y, tone, at: this.time, life });
    }

    // ── Simulation ────────────────────────────────────────────
    private step(dt: number, holdScene: boolean): void {
        if (dt <= 0) return;
        this.time += dt;

        if (!this.paused || holdScene) {
            this.sceneTime += dt;
            const duration = HERO_LIVE_SCENES[this.scene].duration;
            if (this.sceneTime >= duration && !holdScene) this.sceneEnded(duration);
        }
        while (this.cueIndex < this.cues.length && this.cues[this.cueIndex].at <= this.sceneTime) {
            this.cues[this.cueIndex++].run();
        }
        if (this.timers.length) {
            const due = this.timers.filter(timer => timer.at <= this.time);
            if (due.length) {
                this.timers = this.timers.filter(timer => timer.at > this.time);
                due.forEach(timer => timer.run());
            }
        }

        this.updateThreads(dt);
        this.updateTraffic(dt);
        this.updateParticles(dt);

        this.chips = this.chips.filter(chip => this.time - chip.at < CHIP_LIFE);
        this.toasts = this.toasts.filter(toast => this.time - toast.at < toast.life);
        this.gateFlashes = this.gateFlashes.filter(flash => this.time - flash.at < 0.9);

        this.updateMetrics(dt, holdScene);
        if (!holdScene) this.hooks.progress(Math.min(this.sceneTime / HERO_LIVE_SCENES[this.scene].duration, 1));
    }

    // The next scene, the tour or the scene again with the loop setting, else the end : once, the scene holds
    private sceneEnded(duration: number): void {
        const last = this.scene === HERO_LIVE_SCENES.length - 1;
        if (this.autoAdvance && !last) {
            this.enterScene(this.scene + 1);
        } else if (this.loop) {
            this.enterScene(this.autoAdvance ? 0 : this.scene);
        } else {
            this.sceneTime = duration;
            if (!this.done) {
                this.done = true;
                this.hooks.ended();
            }
        }
    }

    private updateThreads(dt: number): void {
        this.threads.forEach(wk => {
            if (wk.mode === 'boot' && this.time - wk.since > 0.6) {
                wk.mode = 'up';
                wk.since = this.time;
            }
            if (wk.draining && wk.inflight <= 0) {
                wk.mode = 'sleep';
                wk.since = this.time;
                wk.draining = false;
            }
            wk.load += (wk.inflight - wk.load) * Math.min(1, dt * 4);
        });

        const box = this.box;
        if (box.mode === 'in' && this.time - box.since > 0.5) box.mode = 'up';
        // Replaced once the custom code inside is done : no other request fails. One whose code hung stays in
        // sight for a moment first
        if (box.draining && box.inflight <= 0 && this.time - box.hung > HUNG_FOR) {
            const hung = box.hung > -9;
            this.stopBox();
            this.after(0.45, () => {
                if (box.mode !== 'out' || !this.threads.some(wk => wk.mode === 'up')) return;
                this.startBox();
                const text = hung ? 'sandbox replaced · the other requests were served' : 'sandbox renewed · no request lost';
                this.after(0.5, () => this.log(text, 'ok'));
            });
        }
    }

    private updateTraffic(dt: number): void {
        const connected = this.connectedDbs();
        if (!connected) return;
        let rate = (3 + this.rpsShown / 450) * this.traffic;
        if (this.firstRun && this.scene === 0) rate *= 0.3 + (0.7 * connected) / 8;
        this.emitAcc += rate * dt;
        while (this.emitAcc >= 1) {
            this.emitAcc -= 1;
            this.spawn();
        }
    }

    private spawn(): void {
        const g = this.geo;
        if (!g || this.particles.length > 110) return;
        const r = this.rand();
        let kind: ParticleKind = r < this.codeShare ? 'code' : r < this.codeShare + this.writeShare ? 'write' : 'read';
        // Custom code runs in the sandbox, whichever thread gets the request : while it is being replaced, none is sent
        if (kind === 'code' && !this.sandboxReady()) kind = 'read';
        const thread = this.pickThread();
        if (thread < 0) return;
        const client = this.pickWeighted(CLIENT_WEIGHTS, () => true);

        let target: Target = kind === 'code' ? 'box' : 'db';
        if (kind === 'read' && this.rand() < this.cacheShare) target = 'cache';
        let db = -1;
        if (target === 'db') {
            db = this.pickWeighted(DB_WEIGHTS, i => this.dbs[i].connected);
            if (db < 0) return;
        }

        const p: Particle = {
            kind,
            target,
            client,
            thread,
            db,
            stage: 0,
            pts: [],
            cum: [],
            len: 0,
            d: 0,
            speed: SPEED.req * g.speed,
            wait: 0,
            tone: kind === 'write' && this.scene === 2 ? 'write' : 'req',
            done: false,
        };
        this.setPath(p, this.requestPath(g, client, thread));
        this.threads[thread].inflight++;
        if (target === 'box') this.box.inflight++;
        this.laneClient[client] = this.time;
        this.clientPulse[client] = this.time;
        this.particles.push(p);
    }

    // The least busy thread : the requests are shared between the threads of the one process
    private pickThread(): number {
        let best = -1;
        let bestLoad = Infinity;
        this.threads.forEach((wk, i) => {
            if (wk.mode !== 'up' || wk.draining) return;
            const load = wk.inflight + this.rand() * 0.9;
            if (load < bestLoad) {
                bestLoad = load;
                best = i;
            }
        });
        return best;
    }

    private pickWeighted(weights: number[], allowed: (i: number) => boolean): number {
        let total = 0;
        weights.forEach((w, i) => (total += allowed(i) ? w : 0));
        if (total <= 0) return -1;
        let r = this.rand() * total;
        for (let i = 0; i < weights.length; i++) {
            if (!allowed(i)) continue;
            r -= weights[i];
            if (r <= 0) return i;
        }
        return weights.length - 1;
    }

    private spawnBlocked(): void {
        const g = this.geo;
        if (!g) return;
        const client = [3, 0, 2, 1, 3][this.blocked % 5];
        const c = g.clients[client];
        const p: Particle = {
            kind: 'blocked',
            target: 'gate',
            client,
            thread: -1,
            db: -1,
            stage: 0,
            pts: [],
            cum: [],
            len: 0,
            d: 0,
            speed: SPEED.req * g.speed * 0.8,
            wait: 0,
            tone: 'bad',
            done: false,
        };
        this.setPath(p, [pt(c.cx, c.y + c.h), pt(c.cx, g.band.y - 1.5)]);
        this.particles.push(p);
    }

    private updateParticles(dt: number): void {
        const g = this.geo;
        if (!g) return;
        for (const p of this.particles) {
            if (p.stage === 1 || p.stage === 3) {
                p.wait -= dt;
                if (p.wait > 0) continue;
                if (p.stage === 1) this.toTarget(g, p);
                else this.toClient(g, p);
                continue;
            }
            p.d += p.speed * dt;
            if (p.d < p.len) continue;
            p.d = p.len;
            if (p.stage === 0) this.atThread(g, p);
            else if (p.stage === 2) this.atTarget(g, p);
            else this.finish(p);
        }
        this.particles = this.particles.filter(p => !p.done);
    }

    private atThread(g: Geometry, p: Particle): void {
        if (p.kind === 'blocked') {
            // Refused by the gateway : a flash, the status code, and it goes back
            const x = p.pts[1].x;
            const code = this.blocked++ % 2 === 0 ? 401 : 403;
            this.gateFlashes.push({ x, at: this.time });
            this.toast(String(code), x, g.clients[0].y + g.clients[0].h + 9, 'bad');
            this.log(code === 401 ? '401 · no token · blocked at the gateway' : '403 · viewer role cannot DELETE /orders', 'bad');
            p.stage = 4;
            this.setPath(p, [p.pts[1], p.pts[0]]);
            return;
        }
        p.stage = 1;
        p.wait = 0.04 + this.rand() * 0.06;
        this.laneTop[p.thread] = this.time;
    }

    private toTarget(g: Geometry, p: Particle): void {
        p.stage = 2;
        this.setPath(p, this.targetPath(g, p));
        p.speed = (p.target === 'cache' ? SPEED.cache : SPEED.req) * g.speed;
        if (p.target === 'db') this.laneBottom[p.thread] = this.time;
    }

    private atTarget(g: Geometry, p: Particle): void {
        if (p.kind === 'signal') {
            this.redisReset = this.time;
            p.done = true;
            return;
        }
        p.stage = 3;
        if (p.kind === 'read') {
            this.readLog.push(p.target === 'cache');
            if (this.readLog.length > 40) this.readLog.shift();
        }
        if (p.target === 'db') {
            this.dbs[p.db].hit = this.time;
            this.laneDb[p.db] = this.time;
            p.wait = 0.06 + this.rand() * 0.1;
            if (p.kind === 'write' && this.scene === 2) this.invalidate(g, p);
        } else if (p.target === 'cache') {
            this.redisHit = this.time;
            p.wait = 0.02;
            if (this.scene === 2) this.log('GET …/products · x-am-data-source: cache', 'cache', 'hit', 1.6);
        } else {
            this.box.hit = this.time;
            p.wait = 0.22 + this.rand() * 0.2;
        }
    }

    // A write changed the table : the thread resets its cache in Redis
    private invalidate(g: Geometry, p: Particle): void {
        const d = g.dbs[p.db];
        const w = g.threads[p.thread];
        const signal: Particle = {
            kind: 'signal',
            target: 'cache',
            client: p.client,
            thread: p.thread,
            db: p.db,
            stage: 2,
            pts: [],
            cum: [],
            len: 0,
            d: 0,
            speed: SPEED.cache * g.speed,
            wait: 0,
            tone: 'write',
            done: false,
        };
        this.setPath(signal, [pt(d.cx, d.y), pt(d.cx, g.dbBusY), pt(w.cx, g.dbBusY), pt(w.cx, g.innerBusY), pt(g.redisIn, g.innerBusY)]);
        this.particles.push(signal);
        this.log('PUT …/app/users/42 · users cache reset', 'write', 'reset', 1.8);
    }

    private toClient(g: Geometry, p: Particle): void {
        p.stage = 4;
        this.setPath(p, this.responsePath(g, p));
        p.tone = p.target === 'cache' ? 'cache' : 'res';
        p.speed = (p.target === 'cache' ? SPEED.cache : SPEED.res) * g.speed;
        if (p.target === 'db') this.laneBottom[p.thread] = this.time;
        if (p.target === 'box') this.box.inflight--;
    }

    private finish(p: Particle): void {
        p.done = true;
        if (p.kind === 'blocked') return;
        this.threads[p.thread].inflight--;
        this.clientPulse[p.client] = this.time;
        this.laneClient[p.client] = this.time;
    }

    private updateMetrics(dt: number, holdScene: boolean): void {
        this.rpsShown += (capacity(this.servingThreads()) - this.rpsShown) * (holdScene ? 1 : Math.min(1, dt * 3));
        if (this.time > this.jitterAt) {
            this.jitterAt = this.time + 0.45;
            this.jitter = (this.rand() - 0.5) * 0.012;
        }
        if (this.time < this.metricsAt || holdScene) return;
        this.metricsAt = this.time + 0.15;
        this.emitMetrics();
    }

    private emitMetrics(): void {
        const hits = this.readLog.filter(Boolean).length / this.readLog.length;
        this.hooks.metrics({
            rps: Math.round(this.rpsShown * (1 + this.jitter)),
            threads: this.servingThreads(),
            cacheHits: Math.round(hits * 100),
            databases: this.connectedDbs(),
        });
    }

    private servingThreads(): number {
        return this.threads.filter(wk => wk.mode === 'up' && !wk.draining).length;
    }

    private connectedDbs(): number {
        return this.dbs.filter(db => db.connected).length;
    }

    // With reduced motion, or a scene chosen while paused : the system in its normal state, at the key moment
    // of the scene. The clock starts again at 0 for every still frame, so every moment kept from before is cleared.
    private simulateStill(): void {
        this.stillPending = false;
        this.firstRun = false;
        this.clearMoments();
        this.dbs.forEach(db => Object.assign(db, { connected: true, since: -9, flash: -9, hit: -9 }));
        this.threads.forEach(wk => Object.assign(wk, { mode: 'up', since: -9, load: 0, inflight: 0, draining: false }));
        Object.assign(this.box, { mode: 'up', since: -9, hit: -9, inflight: 0, draining: false, hung: -9 });
        this.rpsShown = capacity(8);
        this.entered = false;
        this.enterScene(this.scene);
        const until = HERO_LIVE_SCENES[this.scene].stillAt;
        while (this.sceneTime < until) this.step(1 / 30, true);
        this.emitMetrics();
    }

    // Every moment of the story so far : requests on their way, events to come, logs, the focus of a scene.
    // The clock starts again at 0.
    private clearMoments(): void {
        this.particles = [];
        this.chips = [];
        this.toasts = [];
        this.gateFlashes = [];
        this.timers = [];
        this.emitAcc = 0;
        this.blocked = 0;
        this.bandMode = 'gate';
        this.bandModeAt = -9;
        this.securityFocus = false;
        this.redisFocus = false;
        this.redisHit = -9;
        this.redisReset = -9;
        this.chipsLit = 0;
        this.deployStage = -1;
        this.deployStageAt = -9;
        this.sweepAt = -9;
        this.version = 4;
        this.versionAt = -9;
        this.cacheShare = 0.3;
        this.writeShare = 0.15;
        for (const times of [this.chipsLitAt, this.checkPass, this.clientPulse, this.laneClient, this.laneTop, this.laneBottom, this.laneDb]) {
            times.fill(-9);
        }
        this.readLog.forEach((_, i) => (this.readLog[i] = i % 10 < 3));
        this.logText = '';
        this.prevLog = '';
        this.logAt = -9;
        this.logThrottle.clear();
        this.time = 0;
        this.jitterAt = 0;
        this.metricsAt = 0;
    }

    // ── Paths ─────────────────────────────────────────────────
    private setPath(p: Particle, pts: Pt[]): void {
        const cum = [0];
        for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
        p.pts = pts;
        p.cum = cum;
        p.len = cum[cum.length - 1];
        p.d = 0;
    }

    // Down its client lane, along the gateway to the thread
    private requestPath(g: Geometry, client: number, thread: number): Pt[] {
        const c = g.clients[client];
        const w = g.threads[thread];
        return [pt(c.cx, c.y + c.h), pt(c.cx, g.bandY), pt(w.cx, g.bandY), pt(w.cx, w.cy)];
    }

    private targetPath(g: Geometry, p: Particle): Pt[] {
        const w = g.threads[p.thread];
        if (p.target === 'db') {
            const d = g.dbs[p.db];
            return [pt(w.cx, w.cy), pt(w.cx, g.dbBusY), pt(d.cx, g.dbBusY), pt(d.cx, d.y)];
        }
        if (p.target === 'cache') return [pt(w.cx, w.cy), pt(w.cx, g.innerBusY), pt(g.redisIn, g.innerBusY)];
        // To the sandbox : along the wire under the threads, which all of them share
        const b = g.sandbox;
        return [pt(w.cx, w.cy), pt(w.cx, g.innerBusY), pt(b.cx, g.innerBusY), pt(b.cx, b.cy)];
    }

    // The way back : through the same thread, to the client that asked
    private responsePath(g: Geometry, p: Particle): Pt[] {
        const back = this.targetPath(g, p).reverse();
        return back.concat(this.requestPath(g, p.client, p.thread).reverse().slice(1));
    }

    private pointAt(p: Particle, d: number, out: Pt): Pt {
        const pts = p.pts;
        if (d <= 0 || p.len <= 0) {
            out.x = pts[0].x;
            out.y = pts[0].y;
            return out;
        }
        if (d >= p.len) {
            out.x = pts[pts.length - 1].x;
            out.y = pts[pts.length - 1].y;
            return out;
        }
        let i = 1;
        while (i < p.cum.length - 1 && p.cum[i] < d) i++;
        const seg = p.cum[i] - p.cum[i - 1];
        const k = seg > 0 ? (d - p.cum[i - 1]) / seg : 0;
        out.x = pts[i - 1].x + (pts[i].x - pts[i - 1].x) * k;
        out.y = pts[i - 1].y + (pts[i].y - pts[i - 1].y) * k;
        return out;
    }

    // ── Layout and assets ─────────────────────────────────────
    private layout(ctx: CanvasRenderingContext2D, w: number, h: number): void {
        const compact = w < COMPACT_BELOW;
        if (!this.geo || this.geo.compact !== compact) {
            this.geo = buildGeometry(compact);
            // Requests follow paths of the previous layout : start the traffic again
            this.particles = [];
            this.chips = [];
            this.toasts = [];
            this.gateFlashes = [];
            this.threads.forEach(wk => (wk.inflight = 0));
            this.box.inflight = 0;
            if (this.still || this.frozen) this.stillPending = true;
        }
        const g = this.geo;
        this.s = Math.min(w / g.W, h / g.H);
        this.ox = (w - g.W * this.s) / 2;
        this.oy = (h - g.H * this.s) / 2;
        const px = this.s * ctx.getTransform().a;
        if (Math.abs(px - this.px) > 0.001) {
            this.px = px;
            this.rasters.clear();
        }
    }

    // Firefox only draws SVG images that have a size : it is taken from the viewBox when missing
    private loadSvg(key: string, src: string): void {
        fetch(src)
            .then(res => (res.ok ? res.text() : Promise.reject(res.status)))
            .then(svg => {
                if (this.destroyed) return;
                const tag = svg.match(/<svg[^>]*>/)?.[0] ?? '';
                const box = tag.match(/viewBox="\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)\s*"/);
                const sized = /\swidth=/.test(tag) && /\sheight=/.test(tag);
                const text = sized || !box ? svg : svg.replace('<svg', `<svg width="${box[1]}" height="${box[2]}"`);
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
                const glow = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
                glow.addColorStop(0, color);
                glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
                ctx.fillStyle = glow;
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

    private icon(ctx: CanvasRenderingContext2D, glyph: string, x: number, y: number, size: number, color: string): void {
        if (!this.iconFont) return;
        ctx.font = `900 ${size}px ${ICON_FONT}`;
        ctx.fillStyle = color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(glyph, x, y);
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

        ctx.clearRect(0, 0, w, h);
        ctx.save();
        ctx.translate(this.ox, this.oy);
        ctx.scale(this.s, this.s);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        this.drawEngine(ctx, g, pal);
        this.drawTraces(ctx, g, pal);
        this.drawBand(ctx, g, pal);
        this.drawRedis(ctx, g, pal);
        this.drawThreads(ctx, g, pal);
        this.drawSandbox(ctx, g, pal);
        this.drawSweep(ctx, g, pal);
        this.drawTabs(ctx, g, pal);
        this.drawClients(ctx, g, pal);
        this.drawDbs(ctx, g, pal);
        this.drawApiChips(ctx, g, pal);
        this.drawSystemd(ctx, g, pal);
        this.drawParticles(ctx, g, pal);
        this.drawBandChips(ctx, g, pal);
        this.drawGate(ctx, g, pal);
        this.drawToasts(ctx, g, pal);
        this.drawLog(ctx, g, pal, this.drawLegend(ctx, g, pal));

        ctx.restore();
    }

    private drawEngine(ctx: CanvasRenderingContext2D, g: Geometry, pal: Palette): void {
        const e = g.engine;
        ctx.save();
        roundRect(ctx, e.x, e.y, e.w, e.h, g.compact ? 12 : 14);
        const fill = ctx.createLinearGradient(0, e.y, 0, e.y + e.h);
        fill.addColorStop(0, pal.engineTop);
        fill.addColorStop(1, pal.engineBottom);
        ctx.fillStyle = fill;
        ctx.shadowColor = pal.shadow;
        ctx.shadowBlur = 18 * this.px;
        ctx.shadowOffsetY = 6 * this.px;
        ctx.fill();
        ctx.shadowColor = 'rgba(0, 0, 0, 0)';

        // Brand edge, its light turning slowly around the engine
        const a = this.time * 0.45;
        const cx = e.x + e.w / 2;
        const cy = e.y + e.h / 2;
        const dx = (Math.cos(a) * e.w) / 2;
        const dy = (Math.sin(a) * e.h) / 2;
        const edge = ctx.createLinearGradient(cx - dx, cy - dy, cx + dx, cy + dy);
        edge.addColorStop(0, pal.edgeA);
        edge.addColorStop(1, pal.edgeB);
        ctx.strokeStyle = edge;
        ctx.lineWidth = 1.3;
        ctx.stroke();

        // Ports on the bottom edge, where the threads reach the databases
        ctx.fillStyle = pal.port;
        for (const wk of g.threads) {
            roundRect(ctx, wk.cx - 3.5, e.y + e.h - 1.5, 7, 3, 1.5);
            ctx.fill();
        }
        ctx.restore();
    }

    private drawTraces(ctx: CanvasRenderingContext2D, g: Geometry, pal: Palette): void {
        ctx.save();
        ctx.lineWidth = 1;
        ctx.strokeStyle = pal.trace;
        ctx.beginPath();
        for (const c of g.clients) {
            ctx.moveTo(c.cx, c.y + c.h);
            ctx.lineTo(c.cx, g.band.y);
        }
        for (const w of g.threads) {
            ctx.moveTo(w.cx, g.band.y + g.band.h);
            ctx.lineTo(w.cx, w.y);
            ctx.moveTo(w.cx, w.y + w.h);
            ctx.lineTo(w.cx, g.dbBusY);
        }
        ctx.moveTo(g.threads[0].cx, g.innerBusY);
        ctx.lineTo(g.redis.x, g.innerBusY);
        ctx.moveTo(g.sandbox.cx, g.innerBusY);
        ctx.lineTo(g.sandbox.cx, g.sandbox.y + g.sandbox.h);
        ctx.moveTo(Math.min(g.dbs[0].cx, g.threads[0].cx), g.dbBusY);
        ctx.lineTo(Math.max(g.dbs[7].cx, g.threads[7].cx), g.dbBusY);
        for (const d of g.dbs) {
            ctx.moveTo(d.cx, g.dbBusY);
            ctx.lineTo(d.cx, d.y);
        }
        ctx.stroke();

        ctx.fillStyle = pal.junction;
        for (const w of g.threads) {
            dot(ctx, w.cx, g.innerBusY, 1.5);
            dot(ctx, w.cx, g.dbBusY, 1.5);
        }
        dot(ctx, g.sandbox.cx, g.innerBusY, 1.5);
        for (const d of g.dbs) dot(ctx, d.cx, g.dbBusY, 1.5);

        // Lanes light up for a moment when a request passes
        ctx.lineWidth = 1.6;
        const glow = (hit: number, color: string, x0: number, y0: number, x1: number, y1: number) => {
            const k = 1 - clamp01((this.time - hit) / 0.6);
            if (k <= 0) return;
            ctx.globalAlpha = k * 0.6;
            ctx.strokeStyle = color;
            ctx.beginPath();
            ctx.moveTo(x0, y0);
            ctx.lineTo(x1, y1);
            ctx.stroke();
        };
        g.clients.forEach((c, i) => glow(this.laneClient[i], pal.tones.req, c.cx, c.y + c.h, c.cx, g.band.y));
        g.threads.forEach((w, i) => {
            glow(this.laneTop[i], pal.tones.req, w.cx, g.band.y + g.band.h, w.cx, w.y);
            glow(this.laneBottom[i], pal.tones.res, w.cx, w.y + w.h, w.cx, g.dbBusY);
        });
        g.dbs.forEach((d, i) => glow(this.laneDb[i], pal.tones.res, d.cx, g.dbBusY, d.cx, d.y));
        ctx.restore();
    }

    private drawBand(ctx: CanvasRenderingContext2D, g: Geometry, pal: Palette): void {
        const b = g.band;
        ctx.save();
        roundRect(ctx, b.x, b.y, b.w, b.h, b.h / 2);
        ctx.fillStyle = pal.band;
        ctx.fill();
        ctx.strokeStyle = pal.bandEdge;
        ctx.lineWidth = 1;
        ctx.stroke();
        if (this.securityFocus) {
            ctx.globalAlpha = 0.45 + 0.35 * Math.sin(this.time * 4);
            ctx.strokeStyle = pal.tones.ok;
            ctx.lineWidth = 1.5;
            ctx.stroke();
        }
        ctx.restore();
    }

    private deployMix(): number {
        const k = clamp01((this.time - this.bandModeAt) / 0.35);
        return this.bandMode === 'deploy' ? k : 1 - k;
    }

    // Drawn over the traffic : requests pass under the name and the checks of the gateway, which flash
    // as they do. Cross fades to the deployment pipeline.
    private drawBandChips(ctx: CanvasRenderingContext2D, g: Geometry, pal: Palette): void {
        const deploy = this.deployMix();
        ctx.save();
        if (deploy < 1) {
            ctx.globalAlpha = 1 - deploy;
            this.drawBandLabel(ctx, g, pal, ICON.shield, pal.tones.ok, 'Gateway', UI_FONT);
            this.drawGatewayChips(ctx, g, pal);
        }
        if (deploy > 0) {
            ctx.globalAlpha = deploy;
            this.drawBandLabel(ctx, g, pal, ICON.branch, pal.tones.info, 'git pull', MONO_FONT);
            this.drawPipeline(ctx, g, pal);
        }
        ctx.restore();
    }

    private drawBandLabel(
        ctx: CanvasRenderingContext2D, g: Geometry, pal: Palette, glyph: string, color: string, text: string, family: string,
    ): void {
        const f = g.font;
        const y = g.bandY;
        const h = g.band.h - (g.compact ? 6 : 7);
        const iconW = this.iconFont ? f.band + 4 : 0;
        const w = iconW + this.measure(ctx, text, f.band, 600, family) + (g.compact ? 10 : 12);
        const x = g.band.x + (g.compact ? 4 : 5);
        roundRect(ctx, x, y - h / 2, w, h, h / 2);
        ctx.fillStyle = pal.node;
        ctx.fill();
        const pad = g.compact ? 5 : 6;
        if (this.iconFont) this.icon(ctx, glyph, x + pad + f.band / 2, y, f.band, color);
        this.text(ctx, text, x + pad + iconW, y + 0.5, f.band, 600, pal.muted, 'left', family);
    }

    private drawGatewayChips(ctx: CanvasRenderingContext2D, g: Geometry, pal: Palette): void {
        const b = g.band;
        const f = g.font;
        const y = g.bandY;
        const names = g.compact ? GATEWAY_CHECKS.slice(0, 3) : GATEWAY_CHECKS;
        const ch = b.h - (g.compact ? 6 : 7);
        const base = ctx.globalAlpha;
        let right = b.x + b.w - (g.compact ? 4 : 5);
        this.checkBounds.length = names.length;
        for (let i = names.length - 1; i >= 0; i--) {
            const cw = this.measure(ctx, names[i], f.chip, 600) + (g.compact ? 8 : 10);
            const cx = right - cw / 2;
            this.checkBounds[i] = { x0: cx - cw / 2, x1: cx + cw / 2 };
            const lit = i < this.chipsLit;
            const pop = lit ? 1 + 0.25 * (1 - easeOut((this.time - this.chipsLitAt[i]) / 0.35)) : 1;
            ctx.save();
            ctx.translate(cx, y);
            ctx.scale(pop, pop);
            roundRect(ctx, -cw / 2, -ch / 2, cw, ch, ch / 2);
            if (lit) {
                const fill = ctx.createLinearGradient(-cw / 2, 0, cw / 2, 0);
                fill.addColorStop(0, pal.tones.ok);
                fill.addColorStop(1, pal.tones.info);
                ctx.fillStyle = fill;
                ctx.fill();
                this.text(ctx, names[i], 0, 0.5, f.chip, 600, '#ffffff', 'center');
            } else {
                ctx.fillStyle = pal.node;
                ctx.fill();
                const pass = 1 - clamp01((this.time - this.checkPass[i]) / 0.45);
                ctx.strokeStyle = pass > 0 ? pal.tones.ok : pal.chipEdge;
                ctx.globalAlpha = base * (pass > 0 ? 0.4 + 0.6 * pass : 1);
                ctx.lineWidth = 0.9 + pass * 0.5;
                ctx.stroke();
                ctx.globalAlpha = base;
                this.text(ctx, names[i], 0, 0.5, f.chip, 600, pass > 0.5 ? pal.text : pal.muted, 'center');
            }
            ctx.restore();
            right -= cw + 4;
        }
    }

    private drawPipeline(ctx: CanvasRenderingContext2D, g: Geometry, pal: Palette): void {
        const b = g.band;
        const f = g.font;
        const y = g.bandY;
        const stages = ['DEV', 'QA', 'UAT', 'PROD'];
        const ch = b.h - (g.compact ? 6 : 7);
        const gap = g.compact ? 9 : 14;
        let right = b.x + b.w - (g.compact ? 4 : 5);
        for (let i = stages.length - 1; i >= 0; i--) {
            const cw = this.measure(ctx, stages[i], f.chip, 700) + (g.compact ? 9 : 12);
            const cx = right - cw / 2;
            const done = i <= this.deployStage;
            const pop = done && i === this.deployStage ? 1 + 0.25 * (1 - easeOut((this.time - this.deployStageAt) / 0.35)) : 1;
            ctx.save();
            ctx.translate(cx, y);
            ctx.scale(pop, pop);
            roundRect(ctx, -cw / 2, -ch / 2, cw, ch, ch / 2);
            if (done) {
                ctx.fillStyle = pal.tones.ok;
                ctx.fill();
                this.text(ctx, stages[i], 0, 0.5, f.chip, 700, '#ffffff', 'center');
            } else {
                ctx.fillStyle = pal.node;
                ctx.fill();
                ctx.strokeStyle = pal.chipEdge;
                ctx.lineWidth = 0.9;
                ctx.stroke();
                this.text(ctx, stages[i], 0, 0.5, f.chip, 700, pal.muted, 'center');
            }
            ctx.restore();
            if (i > 0) this.text(ctx, '›', right - cw - gap / 2, y, f.band, 600, pal.faint, 'center');
            right -= cw + gap;
        }
    }

    // One thread of the process per CPU core
    private drawThreads(ctx: CanvasRenderingContext2D, g: Geometry, pal: Palette): void {
        const f = g.font;
        const r = g.compact ? 4 : 6;
        g.threads.forEach((pod, i) => {
            const wk = this.threads[i];
            const age = this.time - wk.since;
            const x = pod.x;
            const cx = pod.cx;
            const label = g.compact ? `${i + 1}` : `T${i + 1}`;
            ctx.save();
            roundRect(ctx, x, pod.y, pod.w, pod.h, r);

            // A core the server does not have yet : no thread on it
            if (wk.mode === 'sleep') {
                ctx.setLineDash([2.5, 2.5]);
                ctx.strokeStyle = pal.chipEdge;
                ctx.lineWidth = 1;
                ctx.stroke();
                ctx.setLineDash([]);
                this.text(ctx, label, cx, pod.y + pod.h / 2, f.thread, 600, pal.faint, 'center');
                ctx.restore();
                return;
            }

            ctx.fillStyle = pal.node;
            ctx.fill();

            // Load meter : its segments light up with the requests in progress, each busy core a bit differently
            const busy = wk.load / 6;
            const load = clamp01(busy > 0.05 ? busy + 0.07 * Math.sin(this.time * 2.3 + i * 1.9) : busy);
            {
                const segs = g.compact ? 4 : 5;
                const gap = 1.5;
                const top = pod.y + (g.compact ? 15 : 18);
                const bottom = pod.y + pod.h - (g.compact ? 4 : 5);
                const sh = (bottom - top - (segs - 1) * gap) / segs;
                const sx = x + (g.compact ? 3 : 4.5);
                const sw = pod.w - (g.compact ? 6 : 9);
                for (let s = 0; s < segs; s++) {
                    const lit = clamp01(load * segs - s);
                    const sy = bottom - (s + 1) * sh - s * gap;
                    roundRect(ctx, sx, sy, sw, sh, 1.2);
                    ctx.globalAlpha = 1;
                    ctx.fillStyle = pal.trace;
                    ctx.fill();
                    if (lit > 0) {
                        ctx.globalAlpha = 0.25 + 0.75 * lit;
                        ctx.fillStyle = s < segs / 2 ? pal.tones.res : pal.tones.info;
                        ctx.fill();
                    }
                }
                ctx.globalAlpha = 1;
            }

            roundRect(ctx, x, pod.y, pod.w, pod.h, r);
            ctx.lineWidth = wk.mode === 'up' ? 1 + load * 0.6 : 1.3;
            if (wk.mode === 'up') {
                ctx.strokeStyle = pal.tones.info;
                ctx.globalAlpha = 0.35 + 0.5 * load;
            } else {
                ctx.strokeStyle = pal.tones.warn;
            }
            ctx.stroke();
            ctx.globalAlpha = 1;

            this.text(ctx, label, cx, pod.y + (g.compact ? 8 : 10), f.thread, 600, pal.text, 'center');

            // Status light
            const blink = wk.mode === 'boot' ? (Math.sin(age * 22) > 0 ? 1 : 0.35) : 1;
            ctx.globalAlpha = blink;
            ctx.fillStyle = wk.mode === 'up' ? pal.tones.ok : pal.tones.warn;
            dot(ctx, x + pod.w - (g.compact ? 3.2 : 4.5), pod.y + (g.compact ? 3.5 : 5), g.compact ? 1.3 : 1.7);
            ctx.globalAlpha = 1;

            // Starting : a ring opens from the pod
            if (wk.mode === 'boot' || (wk.mode === 'up' && age < 0.35)) {
                const k = wk.mode === 'boot' ? clamp01(age / 0.6) : 1;
                ctx.globalAlpha = (1 - k) * 0.9;
                ctx.strokeStyle = pal.tones.warn;
                ctx.lineWidth = 1.2;
                roundRect(ctx, x - k * 5, pod.y - k * 5, pod.w + k * 10, pod.h + k * 10, r + k * 5);
                ctx.stroke();
                ctx.globalAlpha = 1;
            }

            // Deployed : the sweep leaves a check on every thread
            const fa = this.time - this.sweepHit(g, i);
            if (fa >= 0 && fa < 0.8) {
                const k = 1 - fa / 0.8;
                ctx.globalAlpha = k * 0.3;
                ctx.fillStyle = pal.tones.ok;
                roundRect(ctx, x, pod.y, pod.w, pod.h, r);
                ctx.fill();
                ctx.globalAlpha = k;
                this.icon(ctx, ICON.check, cx, pod.y + pod.h / 2 + 3, f.thread + 2, pal.tones.ok);
                ctx.globalAlpha = 1;
            }
            ctx.restore();
        });
    }

    // The one sandbox of the server : a container every thread hands its custom code to. It is replaced when its code
    // hangs (red until then, and it shakes when it happens) and renewed when its image changes
    private drawSandbox(ctx: CanvasRenderingContext2D, g: Geometry, pal: Palette): void {
        const b = g.sandbox;
        const box = this.box;
        const f = g.font;
        const r = g.compact ? 4 : 6;
        const age = this.time - box.since;
        const hungFor = this.time - box.hung;
        const hung = box.hung > -9 && box.mode !== 'in';
        const dx = hung && hungFor < 0.4 ? Math.sin(hungFor * 70) * 1.2 * (1 - hungFor / 0.4) : 0;
        const cx = b.cx + dx;
        // No thread yet : the process has not started, there is no sandbox
        const asleep = box.mode === 'out' && !this.threads.some(wk => wk.mode !== 'sleep');
        const color = hung ? pal.tones.bad : pal.sandbox;

        ctx.save();
        roundRect(ctx, b.x + dx, b.y, b.w, b.h, r);
        if (asleep) {
            ctx.setLineDash([2.5, 2.5]);
            ctx.strokeStyle = pal.chipEdge;
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.setLineDash([]);
            if (!g.compact) this.text(ctx, 'Sandbox', cx, b.y + 10, f.thread, 600, pal.faint, 'center');
            ctx.restore();
            return;
        }
        // Tinted, and lit for a moment when custom code runs in it
        ctx.fillStyle = pal.boxFill;
        ctx.fill();
        const hit = 1 - clamp01((this.time - box.hit) / 0.35);
        if (hit > 0) {
            ctx.globalAlpha = hit * 0.3;
            ctx.fillStyle = pal.tones.info;
            ctx.fill();
        }
        if (hung) {
            ctx.globalAlpha = 0.24;
            ctx.fillStyle = pal.tones.bad;
            ctx.fill();
        }
        ctx.globalAlpha = hung ? 0.9 : 0.55 + 0.4 * hit;
        ctx.strokeStyle = hung ? pal.tones.bad : pal.boxEdge;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.globalAlpha = 1;
        if (!g.compact) this.text(ctx, 'Sandbox', cx, b.y + 10, f.thread, 600, hung ? pal.tones.bad : pal.text, 'center');

        // The container : it leaves when it is replaced, and a new one comes in
        const iy = g.compact ? b.cy : b.cy + 6;
        let scale = 1;
        let alpha = box.draining && !hung ? 0.45 : 1;
        if (box.mode === 'out') {
            const k = clamp01(age / 0.4);
            scale = 1 - 0.45 * k;
            alpha = 1 - k;
        } else if (box.mode === 'in') {
            const k = easeOut(age / 0.5);
            scale = 0.55 + 0.45 * k;
            alpha = k;
        }
        if (alpha > 0) {
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.translate(cx, iy);
            ctx.scale(scale, scale);
            if (this.iconFont) {
                this.icon(ctx, ICON.cube, 0, 0.5, g.compact ? 12 : 15, color);
            } else {
                const w = g.compact ? 12 : 15;
                roundRect(ctx, -w / 2, -w / 2, w, w, 2);
                ctx.strokeStyle = color;
                ctx.lineWidth = 1;
                ctx.stroke();
            }
            ctx.restore();
        }
        // A new container : a ring opens around it
        if (box.mode === 'in' && age < 0.6) {
            const k = clamp01(age / 0.6);
            const size = (g.compact ? 14 : 18) + k * 8;
            ctx.globalAlpha = 1 - k;
            ctx.strokeStyle = pal.tones.ok;
            ctx.lineWidth = 1.1;
            roundRect(ctx, cx - size / 2, iy - size / 2, size, size, 3 + k * 3);
            ctx.stroke();
            ctx.globalAlpha = 1;
        }

        // Deployed : the sweep leaves a check on the sandbox too
        const fa = this.time - this.sweepAt - 1.3 * ((b.cx - this.sweepFrom(g)) / (this.sweepTo(g) - this.sweepFrom(g)));
        if (this.sweepAt > -9 && fa >= 0 && fa < 0.8) {
            const k = 1 - fa / 0.8;
            ctx.globalAlpha = k * 0.3;
            ctx.fillStyle = pal.tones.ok;
            roundRect(ctx, b.x, b.y, b.w, b.h, r);
            ctx.fill();
            ctx.globalAlpha = 1;
        }
        ctx.restore();
    }

    // The sweep of a deployment crosses the threads and the sandbox
    private sweepFrom(g: Geometry): number {
        return g.threads[0].x - 16;
    }

    private sweepTo(g: Geometry): number {
        return g.sandbox.x + g.sandbox.w + 16;
    }

    private sweepHit(g: Geometry, i: number): number {
        const x0 = this.sweepFrom(g);
        return this.sweepAt + ((g.threads[i].cx - x0) / (this.sweepTo(g) - x0)) * 1.3;
    }

    private drawSweep(ctx: CanvasRenderingContext2D, g: Geometry, pal: Palette): void {
        const age = this.time - this.sweepAt;
        if (age < 0 || age > 1.3) return;
        const x0 = this.sweepFrom(g);
        const x1 = this.sweepTo(g);
        const x = x0 + (x1 - x0) * (age / 1.3);
        const top = g.threads[0].y - 4;
        const h = g.threads[0].h + 8;
        const light = ctx.createLinearGradient(x - 20, 0, x + 20, 0);
        light.addColorStop(0, 'rgba(0, 0, 0, 0)');
        light.addColorStop(0.5, pal.sweep);
        light.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = light;
        ctx.fillRect(x - 20, top, 40, h);
    }

    private drawRedis(ctx: CanvasRenderingContext2D, g: Geometry, pal: Palette): void {
        const r = g.redis;
        const f = g.font;
        const cx = r.x + r.w / 2;
        ctx.save();
        roundRect(ctx, r.x, r.y, r.w, r.h, g.compact ? 6 : 8);
        ctx.fillStyle = pal.node;
        ctx.fill();
        const hit = 1 - clamp01((this.time - this.redisHit) / 0.3);
        if (hit > 0) {
            ctx.globalAlpha = hit * 0.14;
            ctx.fillStyle = pal.tones.cache;
            ctx.fill();
            ctx.globalAlpha = 1;
        }
        ctx.strokeStyle = pal.nodeEdge;
        ctx.lineWidth = 1;
        ctx.stroke();
        if (this.redisFocus) {
            ctx.globalAlpha = 0.5 + 0.35 * Math.sin(this.time * 5);
            ctx.strokeStyle = pal.tones.cache;
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.globalAlpha = 1;
        }

        const size = g.compact ? 16 : 20;
        this.logo(ctx, 'redis', cx, r.y + (g.compact ? 16 : 19), size);
        this.text(ctx, 'Redis', cx, r.y + (g.compact ? 33 : 40), f.small, 600, pal.text, 'center');
        this.text(ctx, 'cache', cx, r.y + (g.compact ? 42 : 50), f.small - 1, 500, pal.muted, 'center');

        if (hit > 0) {
            ctx.globalAlpha = hit;
            this.icon(ctx, ICON.bolt, r.x + r.w - (g.compact ? 7 : 9), r.y + (g.compact ? 7 : 9), f.small, pal.tones.cache);
            ctx.globalAlpha = 1;
        }

        // Cache reset after a write : a ring leaves the tile
        const k = clamp01((this.time - this.redisReset) / 0.6);
        if (k < 1) {
            ctx.globalAlpha = (1 - k) * 0.9;
            ctx.strokeStyle = pal.tones.write;
            ctx.lineWidth = 1.4;
            roundRect(ctx, r.x - k * 7, r.y - k * 7, r.w + k * 14, r.h + k * 14, 8 + k * 6);
            ctx.stroke();
        }
        ctx.restore();
    }

    private drawTabs(ctx: CanvasRenderingContext2D, g: Geometry, pal: Palette): void {
        const e = g.engine;
        const f = g.font;
        const h = g.compact ? 16 : 18;
        ctx.save();

        // Name of the engine, on its top edge between the first two client lanes
        const logo = g.compact ? 11 : 13;
        const name = 'API Maker';
        const pad = g.compact ? 6 : 8;
        const w = pad * 2 + logo + 4 + this.measure(ctx, name, f.tab, 700);
        const x = (g.clients[0].cx + g.clients[1].cx) / 2 - w / 2;
        roundRect(ctx, x, e.y - h / 2, w, h, h / 2);
        ctx.fillStyle = pal.tab;
        ctx.fill();
        ctx.strokeStyle = pal.tabEdge;
        ctx.lineWidth = 1;
        ctx.stroke();
        this.logo(ctx, 'logo', x + pad + logo / 2, e.y, logo);
        this.text(ctx, name, x + pad + logo + 4, e.y + 0.5, f.tab, 700, pal.title);

        // Caddy, between the middle client lanes : it receives every request first, over HTTPS and WSS. API Maker has no TLS
        const caddy = g.compact ? 'Caddy · TLS' : 'Caddy · HTTPS · WSS';
        const lock = this.iconFont ? f.chip + 3.6 : 0;
        const cw = pad * 2 + lock + this.measure(ctx, caddy, f.chip + 0.6, 700);
        const cx = (g.clients[1].cx + g.clients[2].cx) / 2 - cw / 2;
        roundRect(ctx, cx, e.y - h / 2, cw, h, h / 2);
        ctx.fillStyle = pal.tab;
        ctx.fill();
        ctx.strokeStyle = pal.tones.ok;
        ctx.globalAlpha = 0.6;
        ctx.stroke();
        ctx.globalAlpha = 1;
        this.icon(ctx, ICON.lock, cx + pad + f.chip / 2, e.y, f.chip, pal.tones.ok);
        this.text(ctx, caddy, cx + pad + lock, e.y + 0.5, f.chip + 0.6, 700, pal.tones.ok);

        // Version on PROD, between the last two client lanes : it changes with a flip on deployment
        const label = (v: number) => (g.compact ? `v2.${v}.0` : `PROD · v2.${v}.0`);
        const vw = this.measure(ctx, label(this.version), f.chip + 0.6, 600, MONO_FONT) + (g.compact ? 12 : 16);
        const vx = (g.clients[2].cx + g.clients[3].cx) / 2 - vw / 2;
        const flip = clamp01((this.time - this.versionAt) / 0.45);
        roundRect(ctx, vx, e.y - h / 2, vw, h, h / 2);
        ctx.fillStyle = pal.tab;
        ctx.fill();
        ctx.strokeStyle = flip < 1 ? pal.tones.ok : pal.tabEdge;
        ctx.lineWidth = flip < 1 ? 1.4 : 1;
        ctx.stroke();
        ctx.clip();
        const ty = e.y + 0.5;
        if (flip < 1) {
            const k = easeOut(flip);
            ctx.globalAlpha = 1 - k;
            this.text(ctx, label(this.version - 1), vx + vw / 2, ty - k * h * 0.7, f.chip + 0.6, 600, pal.muted, 'center', MONO_FONT);
            ctx.globalAlpha = k;
            this.text(ctx, label(this.version), vx + vw / 2, ty + (1 - k) * h * 0.7, f.chip + 0.6, 600, pal.tones.ok, 'center', MONO_FONT);
        } else {
            this.text(ctx, label(this.version), vx + vw / 2, ty, f.chip + 0.6, 600, pal.muted, 'center', MONO_FONT);
        }
        ctx.restore();
    }

    // Where the systemd badge sits : on the bottom edge of the engine, under Redis
    private systemdBox(ctx: CanvasRenderingContext2D, g: Geometry): { x: number; cy: number; w: number; h: number; pad: number; arrows: number } {
        const e = g.engine;
        const pad = g.compact ? 5 : 6;
        const arrows = this.iconFont ? g.font.chip + 2.4 : 0;
        const w = pad * 2 + arrows + this.measure(ctx, 'systemd', g.font.chip, 700);
        const x = Math.min(g.redis.x + g.redis.w / 2 - w / 2, e.x + e.w - (g.compact ? 14 : 16) - w);
        return { x, cy: e.y + e.h - 1, w, h: 12, pad, arrows };
    }

    // systemd runs API Maker, starts it at boot and again if it stops. Small enough to stay clear of the generated API
    // chips of the databases below it. It lights up while the caption talks about it
    private drawSystemd(ctx: CanvasRenderingContext2D, g: Geometry, pal: Palette): void {
        const size = g.font.chip;
        const { x, cy, w, h, pad, arrows } = this.systemdBox(ctx, g);
        const healing = this.scene === 3;
        ctx.save();
        roundRect(ctx, x, cy - h / 2, w, h, h / 2);
        ctx.fillStyle = pal.tab;
        ctx.fill();
        ctx.strokeStyle = pal.tones.ok;
        ctx.lineWidth = healing ? 1.4 : 1;
        ctx.globalAlpha = healing ? 1 : 0.6;
        ctx.stroke();
        ctx.globalAlpha = 1;
        this.icon(ctx, ICON.rotate, x + pad + (size - 0.8) / 2, cy, size - 0.8, pal.tones.ok);
        this.text(ctx, 'systemd', x + pad + arrows, cy + 0.5, size, 700, pal.tones.ok);
        ctx.restore();
    }

    private drawClients(ctx: CanvasRenderingContext2D, g: Geometry, pal: Palette): void {
        const f = g.font.client;
        const pad = g.compact ? 7 : 10;
        g.clients.forEach((n, i) => {
            const client = CLIENTS[i];
            const iconW = this.iconFont ? f + 4 : 0;
            const w = pad * 2 + iconW + this.measure(ctx, client.label, f, 500);
            const x = n.cx - w / 2;
            ctx.save();
            roundRect(ctx, x, n.y, w, n.h, n.h / 2);
            ctx.fillStyle = pal.node;
            ctx.shadowColor = pal.shadow;
            ctx.shadowBlur = 8 * this.px;
            ctx.shadowOffsetY = 2 * this.px;
            ctx.fill();
            ctx.shadowColor = 'rgba(0, 0, 0, 0)';
            ctx.strokeStyle = pal.nodeEdge;
            ctx.lineWidth = 1;
            ctx.stroke();
            const pulse = 1 - clamp01((this.time - this.clientPulse[i]) / 0.3);
            if (pulse > 0) {
                ctx.globalAlpha = pulse * 0.55;
                ctx.strokeStyle = pal.tones.req;
                ctx.lineWidth = 1.3;
                ctx.stroke();
                ctx.globalAlpha = 1;
            }
            if (this.iconFont) this.icon(ctx, client.icon, x + pad + f / 2, n.cy, f - 0.5, pal.tones.info);
            this.text(ctx, client.label, x + pad + iconW, n.cy + 0.5, f, 500, pal.text);
            ctx.fillStyle = pal.junction;
            dot(ctx, n.cx, n.y + n.h, 1.6);
            ctx.restore();
        });
    }

    private drawDbs(ctx: CanvasRenderingContext2D, g: Geometry, pal: Palette): void {
        const f = g.font;
        g.dbs.forEach((n, i) => {
            const db = this.dbs[i];
            const age = this.time - db.since;
            const pop = db.connected && age < 0.5 ? 0.82 + 0.18 * easeOutBack(age / 0.5) : 1;
            const r = g.compact ? 7 : 9;
            ctx.save();
            ctx.globalAlpha = db.connected ? 1 : 0.4;
            ctx.translate(n.cx, n.cy);
            ctx.scale(pop, pop);
            ctx.translate(-n.cx, -n.cy);

            roundRect(ctx, n.x, n.y, n.w, n.h, r);
            ctx.fillStyle = g.compact ? pal.badge : pal.node;
            ctx.fill();
            if (!db.connected) ctx.setLineDash([3, 2.5]);
            ctx.strokeStyle = db.connected ? pal.nodeEdge : pal.chipEdge;
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.setLineDash([]);

            if (g.compact) {
                this.logo(ctx, DATABASES[i].logo, n.cx, n.cy, 22);
            } else {
                const bs = 32;
                roundRect(ctx, n.cx - bs / 2, n.y + 6, bs, bs, 8);
                ctx.fillStyle = pal.badge;
                ctx.fill();
                ctx.strokeStyle = pal.badgeEdge;
                ctx.stroke();
                this.logo(ctx, DATABASES[i].logo, n.cx, n.y + 6 + bs / 2, 24);
                this.text(ctx, DATABASES[i].name, n.cx, n.y + n.h - 9.5, f.db, 500, pal.muted, 'center');
            }

            ctx.fillStyle = db.connected ? pal.tones.ok : pal.faint;
            dot(ctx, n.x + n.w - (g.compact ? 4.5 : 6), n.y + (g.compact ? 4.5 : 6), g.compact ? 1.5 : 1.8);

            // A request arrived : the edge lights up
            const hit = 1 - clamp01((this.time - db.hit) / 0.4);
            if (hit > 0) {
                roundRect(ctx, n.x, n.y, n.w, n.h, r);
                ctx.globalAlpha = hit * 0.85;
                ctx.strokeStyle = pal.tones.res;
                ctx.lineWidth = 1.4;
                ctx.stroke();
            }
            // Connected : a ring leaves the tile while its APIs are generated
            const k = clamp01((this.time - db.flash) / 0.7);
            if (k < 1) {
                ctx.globalAlpha = (1 - k) * 0.9;
                ctx.strokeStyle = pal.tones.ok;
                ctx.lineWidth = 1.5;
                roundRect(ctx, n.x - k * 6, n.y - k * 6, n.w + k * 12, n.h + k * 12, r + k * 5);
                ctx.stroke();
            }
            ctx.restore();
        });
    }

    // Generated APIs : GET, POST, PUT and DELETE pop out of the database, then fly up into API Maker
    private drawApiChips(ctx: CanvasRenderingContext2D, g: Geometry, pal: Palette): void {
        const w = g.compact ? 17 : 21;
        const h = g.compact ? 8 : 9.5;
        const midY = (g.engine.y + g.engine.h + g.dbs[0].y) / 2;
        const badge = this.systemdBox(ctx, g);
        for (const chip of this.chips) {
            const age = this.time - chip.at;
            if (age < 0 || age > CHIP_LIFE) continue;
            const n = g.dbs[chip.db];
            // Under the systemd badge the chips fade where they are : flying up would take them behind it
            const rise = n.cx + w + 1 > badge.x && n.cx - w - 1 < badge.x + badge.w ? 0 : 14;
            // Place in a 2 x 2 grid above the database
            const hx = n.cx + ((chip.method % 2) - 0.5) * (w + 2);
            const hy = midY + (Math.floor(chip.method / 2) - 0.5) * (h + 2);
            let x = hx;
            let y = hy;
            let scale = 1;
            let alpha = 1;
            if (age < 0.3) {
                const k = easeOutBack(age / 0.3);
                x = n.cx + (hx - n.cx) * k;
                y = n.y + (hy - n.y) * k;
                scale = 0.4 + 0.6 * k;
                alpha = clamp01(age / 0.12);
            } else if (age > 0.75) {
                const k = easeOut((age - 0.75) / (CHIP_LIFE - 0.75));
                y = hy - rise * k;
                scale = 1 - 0.2 * k;
                alpha = 1 - k;
            }
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.translate(x, y);
            ctx.scale(scale, scale);
            roundRect(ctx, -w / 2, -h / 2, w, h, 2.5);
            ctx.fillStyle = pal.tones[METHOD_TONES[chip.method]];
            ctx.fill();
            this.text(ctx, METHODS[chip.method], 0, 0.4, g.font.api, 700, '#ffffff', 'center', MONO_FONT);
            ctx.restore();
        }
    }

    private drawParticles(ctx: CanvasRenderingContext2D, g: Geometry, pal: Palette): void {
        const r = g.dot;
        const head = this.scratch;
        const trail: Pt = { x: 0, y: 0 };
        for (const p of this.particles) {
            const color = pal.tones[p.tone];
            const alpha = p.kind === 'blocked' && p.stage === 4 ? 1 - p.d / p.len : 1;
            const moving = p.stage % 2 === 0;
            this.pointAt(p, moving ? p.d : p.len, head);
            if (p.stage === 0 && Math.abs(head.y - g.bandY) < 0.5) {
                this.checkBounds.forEach((c, i) => {
                    if (head.x > c.x0 && head.x < c.x1) this.checkPass[i] = this.time;
                });
            }

            const glow = this.sprite(color);
            if (pal.dark) {
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha = 0.6 * alpha;
                ctx.drawImage(glow, head.x - r * 3.4, head.y - r * 3.4, r * 6.8, r * 6.8);
                ctx.globalCompositeOperation = 'source-over';
            } else {
                ctx.globalAlpha = 0.22 * alpha;
                ctx.drawImage(glow, head.x - r * 2.8, head.y - r * 2.8, r * 5.6, r * 5.6);
            }

            ctx.fillStyle = color;
            if (moving) {
                for (let k = 1; k <= 4; k++) {
                    const d = p.d - k * 4.2;
                    if (d <= 0) break;
                    this.pointAt(p, d, trail);
                    ctx.globalAlpha = alpha * (0.5 - k * 0.1);
                    dot(ctx, trail.x, trail.y, r * (1 - k * 0.14));
                }
            }
            ctx.globalAlpha = alpha;
            dot(ctx, head.x, head.y, r);
        }
        ctx.globalAlpha = 1;
    }

    // A refused request : the shield of the gateway flashes where it knocked
    private drawGate(ctx: CanvasRenderingContext2D, g: Geometry, pal: Palette): void {
        for (const flash of this.gateFlashes) {
            const k = clamp01((this.time - flash.at) / 0.9);
            ctx.globalAlpha = 1 - k;
            ctx.strokeStyle = pal.tones.bad;
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            ctx.arc(flash.x, g.band.y, 3 + k * 12, Math.PI, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = pal.node;
            dot(ctx, flash.x, g.bandY, g.font.band * 0.75);
            this.icon(ctx, ICON.shield, flash.x, g.bandY, g.font.band + 1, pal.tones.bad);
        }
        ctx.globalAlpha = 1;
    }

    private drawToasts(ctx: CanvasRenderingContext2D, g: Geometry, pal: Palette): void {
        const f = g.font.toast;
        for (const toast of this.toasts) {
            const age = this.time - toast.at;
            const k = age / toast.life;
            const y = toast.y - easeOut(k) * 5;
            const w = this.measure(ctx, toast.text, f, 700, MONO_FONT) + 12;
            const h = f + 6;
            ctx.globalAlpha = age < 0.12 ? age / 0.12 : 1 - clamp01((k - 0.65) / 0.35);
            roundRect(ctx, toast.x - w / 2, y - h / 2, w, h, h / 2);
            ctx.fillStyle = pal.node;
            ctx.fill();
            ctx.strokeStyle = pal.tones[toast.tone];
            ctx.lineWidth = 1;
            ctx.stroke();
            this.text(ctx, toast.text, toast.x, y + 0.5, f, 700, pal.tones[toast.tone], 'center', MONO_FONT);
        }
        ctx.globalAlpha = 1;
    }

    // What the tinted box next to the threads is, at the right of the log line. Returns where it starts.
    private drawLegend(ctx: CanvasRenderingContext2D, g: Geometry, pal: Palette): number {
        const f = g.font.small;
        const text = 'sandbox of your code';
        const size = g.compact ? 11 : 13;
        const x = g.W - (g.compact ? 5 : 9) - this.measure(ctx, text, f, 500) - size - 4;
        roundRect(ctx, x, g.logY - size / 2, size, size, 3);
        ctx.fillStyle = pal.boxFill;
        ctx.fill();
        ctx.strokeStyle = pal.boxEdge;
        ctx.lineWidth = 0.8;
        ctx.stroke();
        this.icon(ctx, ICON.cube, x + size / 2, g.logY + 0.5, size - 4.5, pal.sandbox);
        this.text(ctx, text, x + size + 4, g.logY + 0.5, f, 500, pal.muted);
        return x;
    }

    // Last event, like the last line of a log : a new line pushes the previous one up
    private drawLog(ctx: CanvasRenderingContext2D, g: Geometry, pal: Palette, legendX: number): void {
        const f = g.font.log;
        const x = g.engine.x + 3;
        const maxW = legendX - x - 22;
        const row = f + 6;
        const k = easeOut((this.time - this.logAt) / 0.3);
        // Returns the width of the text drawn
        const line = (text: string, tone: Tone, alpha: number, dy: number): number => {
            if (!text || alpha <= 0) return 0;
            ctx.globalAlpha = alpha;
            ctx.fillStyle = pal.tones[tone];
            dot(ctx, x + 2.5, g.logY + dy, 2.3);
            let shown = text;
            while (shown.length > 4 && this.measure(ctx, shown, f, 500, MONO_FONT) > maxW) shown = `${shown.slice(0, -2)}…`;
            this.text(ctx, shown, x + 10, g.logY + dy + 0.5, f, 500, pal.muted, 'left', MONO_FONT);
            return this.measure(ctx, shown, f, 500, MONO_FONT);
        };
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, g.logY - row / 2, g.W, row);
        ctx.clip();
        if (k < 1) line(this.prevLog, this.prevTone, 1 - k, -k * row);
        const width = line(this.logText, this.logTone, k, (1 - k) * row);
        // Blinking cursor after the text
        if (width > 0 && Math.sin(this.time * 6) > 0) {
            ctx.globalAlpha = k * 0.7;
            ctx.fillStyle = pal.muted;
            ctx.fillRect(x + 12 + width, g.logY - f * 0.45, f * 0.5, f * 0.9);
        }
        ctx.restore();
    }
}
