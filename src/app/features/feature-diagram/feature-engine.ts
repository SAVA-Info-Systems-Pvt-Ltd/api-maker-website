import { LOGOS } from '../../architectures/diagram/diagram.theme';
import type { LogoKey } from '../../architectures/diagram/diagram.types';
import { FEATURE_DARK, FEATURE_LIGHT, Kit } from './feature-kit';
import { FeatureLog, FeatureScene, Frame, Tone, clamp01 } from './feature-scene';

/*
 * Plays a feature scene on a canvas. The scene is one timeline cut in steps : the engine moves the time on,
 * joins the steps, holds the end of a step while the keyboard focus is on the diagram, and shows a still moment of a
 * step with reduced motion or when paused. The story plays once and holds its last frame, or starts again with the
 * loop setting. When the steps do not follow each other, only the current step plays.
 * A jump on the timeline (a step chosen, a loop) cross-fades from the frame that was shown.
 *
 * Everything is drawn in design units, in the wide or the narrow layout of the scene, scaled to the canvas.
 */

export interface FeatureHooks {
    step(index: number): void;
    progress(value: number): void;  // 0 to 1, time spent in the current step
    log(text: string, tone: Tone): void;
    metrics(values: string[]): void;
    redraw(): void;                 // a logo or a font loaded : paint again, needed while nothing moves
    ended(): void;                  // played to its end : the time holds on its last frame
}

const COMPACT_BELOW = 600; // canvas width (CSS px) under which the narrow layout is used, as in the styles
const FADE = 0.45;         // seconds of the cross-fade of a jump
const STILL_A = 2.2;       // ambient time of a still frame

export class FeatureEngine {
    private readonly kit: Kit;
    private readonly starts: number[] = [];
    private readonly logs: FeatureLog[];

    private T = 0;          // time on the timeline
    private A = 0;          // ambient time
    private stepIndex = 0;
    private lastT = -1;
    private hold = false;   // the keyboard focus is on the diagram : the step waits at its end
    private frozen = false; // paused with the player bar
    private still: boolean; // reduced motion : still frames until the visitor presses play
    private speed = 1;
    private autoAdvance = true;
    private loop = false;
    private done = false;   // at the end : the time holds, reported once

    private compact = false;
    private W = 0;
    private H = 0;
    private s = 1;
    private ox = 0;
    private oy = 0;
    private px = 1;

    private logIndex = -2;
    private metricsAt = -1;
    private fadeWanted = false;
    private fadeAt = -9;
    private fadeCanvas: HTMLCanvasElement | null = null;

    private readonly images = new Map<LogoKey, HTMLImageElement>();
    private readonly loading = new Set<LogoKey>();
    private readonly rasters = new Map<string, HTMLCanvasElement>();
    private readonly urls: string[] = [];
    private destroyed = false;

    constructor(private readonly scene: FeatureScene, private readonly hooks: FeatureHooks, still: boolean) {
        this.still = still;
        let t = 0;
        for (const step of scene.steps) {
            this.starts.push(t);
            t += step.duration;
        }
        this.logs = (scene.logs?.(this.starts) ?? []).slice().sort((a, b) => a.at - b.at);
        this.kit = new Kit((key, size) => this.logoImage(key, size));
        if (still) {
            this.T = this.stillTime(0);
            this.A = STILL_A;
        }
        this.fontsChanged();
        document.fonts?.load(`900 12px "Font Awesome 6 Free"`).then(() => this.fontsLoaded(), () => undefined);
        document.fonts?.load(`400 12px "Font Awesome 6 Brands"`).then(() => this.fontsLoaded(), () => undefined);
    }

    // ── Player ────────────────────────────────────────────────
    paint(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
        this.layout(ctx, w, h);
        if (!this.still && !this.frozen) {
            // Clamped : after a hidden tab or a slow frame the diagram continues instead of jumping
            const dt = this.lastT < 0 ? 0 : Math.min(Math.max(t - this.lastT, 0), 0.1);
            this.lastT = t;
            this.advance(dt * this.speed);
        }
        this.draw(ctx, w, h);
        this.report();
    }

    // A step chosen while nothing moves shows its key moment
    goTo(index: number): void {
        const count = this.scene.steps.length;
        const i = ((index % count) + count) % count;
        this.done = false;
        this.setStep(i);
        if (this.still || this.frozen) this.T = this.stillTime(i);
        else this.jump(this.starts[i]);
    }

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
        if (still) {
            this.T = this.stillTime(this.stepIndex);
            this.A = STILL_A;
        }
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

    fontsChanged(): void {
        if (!document.fonts) return;
        document.fonts.forEach(face => {
            if (face.status !== 'loaded') return;
            const family = face.family.replace(/["']/g, '');
            if (family === 'Font Awesome 6 Free' && face.weight === '900') this.kit.iconFont = true;
            if (family === 'Font Awesome 6 Brands') this.kit.brandFont = true;
        });
        this.kit.fontsChanged();
    }

    destroy(): void {
        this.destroyed = true;
        this.urls.forEach(url => URL.revokeObjectURL(url));
    }

    // ── Timeline ──────────────────────────────────────────────
    private advance(dt: number): void {
        if (dt <= 0) return;
        this.A += dt;
        const i = this.stepIndex;
        const end = this.starts[i] + this.scene.steps[i].duration;
        const next = this.T + dt;
        if (next < end) {
            this.T = next;
            return;
        }
        if (this.hold) {
            this.T = end - 1e-4; // waits at the end of the step
        } else if (this.autoAdvance && i < this.scene.steps.length - 1) {
            this.setStep(i + 1);
            this.T = next;
        } else if (this.loop) {
            const first = this.autoAdvance ? 0 : i;
            this.setStep(first);
            this.jump(this.starts[first]); // the story, or the step, starts again
        } else {
            this.T = end - 1e-4; // the end : its last frame stays
            if (!this.done) {
                this.done = true;
                this.hooks.ended();
            }
        }
    }

    private jump(T: number): void {
        this.fadeWanted = true;
        this.T = T;
    }

    private setStep(i: number): void {
        if (i === this.stepIndex) return;
        this.stepIndex = i;
        this.hooks.step(i);
    }

    private stillTime(i: number): number {
        const step = this.scene.steps[i];
        return this.starts[i] + Math.min(step.stillAt ?? step.duration - 0.6, step.duration - 0.05);
    }

    private frame(): Frame {
        return {
            T: this.T,
            A: this.A,
            step: this.stepIndex,
            st: this.T - this.starts[this.stepIndex],
            s: this.starts,
            compact: this.compact,
            W: this.W,
            H: this.H,
        };
    }

    // Progress of the step, the last event and the numbers
    private report(): void {
        const step = this.scene.steps[this.stepIndex];
        this.hooks.progress(clamp01((this.T - this.starts[this.stepIndex]) / step.duration));

        let index = -1;
        for (let i = 0; i < this.logs.length; i++) {
            if (this.logs[i].at <= this.T) index = i;
            else break;
        }
        if (index !== this.logIndex) {
            this.logIndex = index;
            const log = this.logs[index];
            this.hooks.log(log ? log.text : '', log ? log.tone : 'info');
        }

        if (this.scene.metrics && (this.A >= this.metricsAt || this.still || this.frozen || this.A < this.metricsAt - 1)) {
            this.metricsAt = this.A + 0.12;
            const f = this.frame();
            this.hooks.metrics(this.scene.metrics.map(metric => metric.value(f)));
        }
    }

    // ── Layout and drawing ────────────────────────────────────
    private layout(ctx: CanvasRenderingContext2D, w: number, h: number): void {
        this.compact = w < COMPACT_BELOW;
        const [W, H] = this.compact ? this.scene.compact : this.scene.wide;
        this.W = W;
        this.H = H;
        this.s = Math.min(w / W, h / H);
        this.ox = (w - W * this.s) / 2;
        this.oy = (h - H * this.s) / 2;
        const px = this.s * ctx.getTransform().a;
        if (Math.abs(px - this.px) > 0.001) {
            this.px = px;
            this.rasters.clear();
        }
    }

    private draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
        // A jump : keep the frame shown so far, it fades out over the new one
        if (this.fadeWanted) {
            this.fadeWanted = false;
            this.snapshot(ctx.canvas);
        }
        const pal = document.documentElement.getAttribute('data-theme') === 'dark' ? FEATURE_DARK : FEATURE_LIGHT;
        ctx.clearRect(0, 0, w, h);
        ctx.save();
        ctx.translate(this.ox, this.oy);
        ctx.scale(this.s, this.s);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        this.kit.begin(ctx, pal, this.A);
        this.scene.draw(this.kit, this.frame());
        ctx.restore();

        const fade = this.fadeCanvas ? 1 - (this.A - this.fadeAt) / FADE : 0;
        if (fade > 0 && this.fadeCanvas && !this.still && !this.frozen) {
            ctx.save();
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.globalAlpha = fade;
            ctx.drawImage(this.fadeCanvas, 0, 0);
            ctx.restore();
        } else if (this.fadeCanvas && fade <= 0) {
            this.fadeCanvas = null;
        }
    }

    private snapshot(source: HTMLCanvasElement): void {
        if (this.still || this.frozen || !source.width || !source.height) return;
        const canvas = this.fadeCanvas ?? document.createElement('canvas');
        canvas.width = source.width;
        canvas.height = source.height;
        canvas.getContext('2d')?.drawImage(source, 0, 0);
        this.fadeCanvas = canvas;
        this.fadeAt = this.A;
    }

    private fontsLoaded(): void {
        if (this.destroyed) return;
        this.fontsChanged();
        this.hooks.redraw();
    }

    // ── Logos ─────────────────────────────────────────────────
    // The logo drawn once at the device size, so every frame only copies pixels. Loaded on first use.
    private logoImage(key: LogoKey, size: number): CanvasImageSource | null {
        const img = this.images.get(key);
        if (!img) {
            this.loadSvg(key);
            return null;
        }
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

    // Firefox only draws SVG images that have a size : it is taken from the viewBox when missing
    private loadSvg(key: LogoKey): void {
        if (this.loading.has(key)) return;
        this.loading.add(key);
        fetch(LOGOS[key])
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
}
