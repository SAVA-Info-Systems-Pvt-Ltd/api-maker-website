import {
    AfterViewInit, ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, Input, NgZone, OnDestroy, PLATFORM_ID,
    QueryList, ViewChild, ViewChildren, inject,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { AnimControlsComponent } from '../../shared/anim-controls/anim-controls.component';
import { AnimEndComponent } from '../../shared/anim-controls/anim-end.component';
import { AnimSettings, DEFAULT_ANIM_SETTINGS, loadAnimSettings, playbackRate, saveAnimSettings, trafficRate } from '../../shared/anim-settings';
import { CanvasLoop, prefersReducedMotion, startCanvasLoop } from '../../shared/canvas-loop';
import { setLiveText } from '../../shared/live-text';
import { whenNear } from '../../shared/when-near';
import { focusedByPointer, watchPointerFocus } from '../../shared/pointer-focus';
import { DiagramEngine } from './diagram.engine';
import { TONE_NAMES } from './diagram.theme';
import { SceneDef, Tone } from './diagram.types';

/**
 * Live diagram of an architecture : the canvas, its legend and last event, its numbers, the guided steps
 * and the player bar. Opens on a full canvas that zooms (wheel, pinch, buttons) and pans (drag, arrows).
 * The story plays once : at its end the last frame stays under a glass that replays it (anim-end).
 * The prerendered page holds the whole text, the diagram starts in the browser.
 */
@Component({
    selector: 'app-arch-diagram',
    standalone: true,
    imports: [AnimControlsComponent, AnimEndComponent],
    templateUrl: './diagram.component.html',
    styleUrl: './diagram.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DiagramComponent implements AfterViewInit, OnDestroy {
    @Input({ required: true }) scene!: SceneDef;
    // The section of the site the diagram belongs to, in the path of its window bar : 'architectures/microservices'
    @Input() section = 'architectures';

    @ViewChild('canvas') private canvas?: ElementRef<HTMLCanvasElement>;
    @ViewChild('stage') private stage?: ElementRef<HTMLElement>;
    @ViewChild('logText') private logText?: ElementRef<HTMLElement>;
    @ViewChild('logDot') private logDot?: ElementRef<HTMLElement>;
    @ViewChild('zoomValue') private zoomValue?: ElementRef<HTMLElement>;
    @ViewChild('closeButton') private closeButton?: ElementRef<HTMLElement>;
    @ViewChild('expandButton') private expandButton?: ElementRef<HTMLElement>;
    @ViewChildren('metricValue') private metricValues?: QueryList<ElementRef<HTMLElement>>;
    @ViewChildren('step') private steps?: QueryList<ElementRef<HTMLElement>>;

    stepIndex = 0;
    full = false;
    playing = true;
    ended = false; // played to its end : play starts it again
    glass = false; // the glass over the last frame, until replay or close
    settings: AnimSettings = { ...DEFAULT_ANIM_SETTINGS };

    private readonly platformId = inject(PLATFORM_ID);
    private readonly ngZone = inject(NgZone);
    private readonly cdr = inject(ChangeDetectorRef);
    private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
    private engine: DiagramEngine | null = null;
    private loop: CanvasLoop | null = null;
    private initTimer: ReturnType<typeof setTimeout> | undefined;
    private stopWaiting?: () => void; // the wait for the canvas to come near the screen
    private still = false;
    private keyboardFocus = false;
    private focusMoving = false; // the focus moved by the page holds nothing
    private rootOverflow = '';
    private readonly pointers = new Map<number, { x: number; y: number }>();
    private readonly unlisten: (() => void)[] = [];
    private progressEl: HTMLElement | null = null;
    private progressText = '';
    private readonly onFontsLoaded = () => {
        this.engine?.fontsChanged();
        this.loop?.redraw();
    };
    private readonly onKey = (event: KeyboardEvent) => this.handleKey(event);

    constructor() {
        if (!isPlatformBrowser(this.platformId)) return;
        this.settings = loadAnimSettings();
        this.still = prefersReducedMotion();
        this.playing = !this.still;
    }

    get sectionParts(): string[] {
        return this.section.split('/');
    }

    get ratioWide(): string {
        return `${this.scene.layouts.wide.w} / ${this.scene.layouts.wide.h}`;
    }

    get ratioTall(): string {
        return `${this.scene.layouts.tall.w} / ${this.scene.layouts.tall.h}`;
    }

    get legend(): { tone: Tone; label: string }[] {
        return this.scene.legend.map(item => (Array.isArray(item) ? { tone: item[0], label: item[1] } : { tone: item, label: TONE_NAMES[item] }));
    }

    // Wires from the apps to Caddy carry a seal : the legend says what it means
    get secure(): boolean {
        return this.scene.links.some(([, , style]) => style === 'https' || style === 'wss' || style === 'tls');
    }

    ngAfterViewInit(): void {
        if (!isPlatformBrowser(this.platformId)) return;
        // Outside Angular : inside the zone every animation frame and pointer move would run change detection. Started
        // once near the screen (shared/when-near.ts) : further down, its first frame cost the page load a long task
        const canvas = this.canvas?.nativeElement;
        if (!canvas) return;
        this.ngZone.runOutsideAngular(() => {
            this.stopWaiting = whenNear(canvas, () => (this.initTimer = setTimeout(() => this.start(), 150)));
        });
    }

    ngOnDestroy(): void {
        this.stopWaiting?.();
        clearTimeout(this.initTimer);
        if (this.full) this.setFull(false);
        this.unlisten.forEach(off => off());
        this.loop?.stop();
        this.engine?.destroy();
        if (isPlatformBrowser(this.platformId)) document.fonts?.removeEventListener('loadingdone', this.onFontsLoaded);
    }

    // ── Steps and player ──────────────────────────────────────
    // After the end, a step chosen plays from its start : the visitor asks to see it again
    goTo(index: number): void {
        if (this.ended) this.leaveEnd();
        this.stepIndex = index;
        this.engine?.goTo(index);
        this.loop?.redraw();
    }

    move(delta: number): void {
        const count = this.scene.steps.length;
        this.goTo((this.stepIndex + delta + count) % count);
    }

    // Plays first : a step chosen while paused would show its key moment instead of its start
    restart(): void {
        const focusInGlass = this.hasFocus('.ae');
        this.ended = false;
        this.glass = false;
        if (!this.playing) this.setPlaying(true);
        this.releaseHold();
        this.goTo(0);
        if (focusInGlass) this.focusPlay();
    }

    // "How it works" of the page : shows one step, playing. After the end, goTo plays it.
    play(index: number): void {
        if (!this.playing && !this.ended) this.setPlaying(true);
        this.goTo(index);
        this.cdr.markForCheck(); // called by the page : the glass goes
    }

    // Play after the end starts it again
    setPlaying(playing: boolean): void {
        if (playing && this.ended) {
            this.restart();
            return;
        }
        this.playing = playing;
        if (playing && this.still) {
            this.still = false; // asked for by the visitor, although reduced motion is preferred
            this.engine?.setStill(false);
        }
        this.engine?.setFrozen(!playing);
        this.loop?.setAnimated(playing);
    }

    // Keeps the last frame without the glass : play replays it
    closeGlass(): void {
        this.glass = false;
    }

    updateSettings(change: Partial<AnimSettings>): void {
        this.settings = { ...this.settings, ...change };
        saveAnimSettings(this.settings);
        this.applySettings();
    }

    resetSettings(): void {
        this.updateSettings(DEFAULT_ANIM_SETTINGS);
    }

    // ── Full canvas ───────────────────────────────────────────
    setFull(full: boolean): void {
        if (this.full === full || !isPlatformBrowser(this.platformId)) return;
        this.full = full;
        const root = document.documentElement;
        if (full) {
            this.rootOverflow = root.style.overflow;
            root.style.overflow = 'hidden';
            document.addEventListener('keydown', this.onKey);
        } else {
            root.style.overflow = this.rootOverflow;
            document.removeEventListener('keydown', this.onKey);
            this.pointers.clear();
        }
        this.engine?.setHold(false);
        this.engine?.setFull(full);
        this.cdr.markForCheck();
        // Once drawn : the focus goes to the button that closes, and back to the one that opened
        setTimeout(() => this.moveFocus((full ? this.closeButton : this.expandButton)?.nativeElement), 0);
    }

    zoom(factor: number): void {
        this.engine?.zoomBy(factor);
    }

    fitView(): void {
        this.engine?.fitView();
        this.loop?.redraw();
    }

    // The steps wait while the visitor goes through the diagram with the keyboard. The pointer holds nothing :
    // with the mouse on the diagram, or after a click on it, the steps play on. On the full canvas : no waiting.
    onFocusIn(event: FocusEvent): void {
        if (this.focusMoving) return;
        let visible = false;
        try {
            visible = (event.target as HTMLElement).matches(':focus-visible');
        } catch {
            // Browser without :focus-visible
        }
        // A select shows its focus after a click or a tap too : that is the pointer, not the keyboard
        this.keyboardFocus = visible && !focusedByPointer();
        this.engine?.setHold(!this.full && this.keyboardFocus);
    }

    onFocusOut(): void {
        this.keyboardFocus = false;
        this.engine?.setHold(false);
    }

    // ── Engine ────────────────────────────────────────────────
    private start(): void {
        const canvas = this.canvas?.nativeElement;
        const stage = this.stage?.nativeElement;
        if (!canvas || !stage) return;
        const engine = new DiagramEngine(this.scene, {
            step: index => this.showStep(index),
            progress: value => this.showProgress(value),
            metrics: values => this.showMetrics(values),
            log: (text, tone) => this.showLog(text, tone),
            zoom: percent => this.showZoom(percent),
            redraw: () => this.loop?.redraw(),
            ended: () => this.showEnd(),
        }, this.still);
        this.engine = engine;
        this.applySettings();
        this.loop = startCanvasLoop(canvas, (ctx, w, h, t) => engine.paint(ctx, w, h, t), {
            maxDpr: 2,
            stillTime: 0,
            outside: task => this.ngZone.runOutsideAngular(task),
        });
        document.fonts?.addEventListener('loadingdone', this.onFontsLoaded);
        watchPointerFocus();
        this.listenStage(stage);
    }

    private applySettings(): void {
        this.engine?.setSpeed(playbackRate(this.settings.speed));
        this.engine?.setAutoAdvance(this.settings.autoAdvance);
        this.engine?.setLoop(this.settings.loop);
        this.engine?.setTraffic(trafficRate(this.settings.traffic));
        this.engine?.setFollow(this.settings.follow);
        this.loop?.redraw();
    }

    // Played once : the last frame stays, the canvas stops painting, the glass offers a replay
    private showEnd(): void {
        this.ngZone.run(() => {
            this.setPlaying(false);
            this.ended = true;
            this.glass = true;
            this.cdr.markForCheck();
        });
    }

    // A replay asked for with the keyboard plays it : the keyboard holds it again once the focus moves
    private releaseHold(): void {
        this.keyboardFocus = false;
        this.engine?.setHold(false);
    }

    private hasFocus(selector: string): boolean {
        const el = this.host.nativeElement.querySelector(selector);
        return !!el && el.contains(document.activeElement);
    }

    // The glass had the focus : it goes to the play button of the bar, not back to the top of the page
    private focusPlay(): void {
        setTimeout(() => this.moveFocus(this.host.nativeElement.querySelector<HTMLElement>('.ac__play')), 0);
    }

    // The focus moved by the page, after a replay or when the full canvas opens and closes, is not the visitor
    // going through the diagram with the keyboard : it holds nothing
    private moveFocus(el: HTMLElement | null | undefined): void {
        if (!el) return;
        this.focusMoving = true;
        el.focus({ preventScroll: true });
        this.focusMoving = false;
    }

    private leaveEnd(): void {
        this.ended = false;
        this.glass = false;
        if (!this.playing) this.setPlaying(true);
    }

    // A new step every few seconds : the only update that runs change detection
    private showStep(index: number): void {
        if (index === this.stepIndex) return;
        this.ngZone.run(() => {
            this.stepIndex = index;
            this.cdr.markForCheck();
        });
    }

    // Bar of the current step, in 1% steps : a change restyles the step, not needed on every frame
    private showProgress(value: number): void {
        const el = this.steps?.get(this.stepIndex)?.nativeElement;
        const text = value.toFixed(2);
        if (!el || (el === this.progressEl && text === this.progressText)) return;
        this.progressEl = el;
        this.progressText = text;
        el.style.setProperty('--progress', text);
    }

    private showMetrics(values: string[]): void {
        this.metricValues?.forEach((ref, i) => setLiveText(ref.nativeElement, values[i] ?? ''));
    }

    private showLog(text: string, tone: Tone): void {
        const el = this.logText?.nativeElement;
        if (!el || el.textContent === text) return;
        setLiveText(el, text);
        this.logDot?.nativeElement.style.setProperty('--tone', `var(--dg-${tone})`);
        // Restarts the animation of a new line
        el.parentElement?.classList.remove('is-new');
        void el.parentElement?.offsetWidth;
        el.parentElement?.classList.add('is-new');
    }

    private showZoom(percent: number): void {
        const el = this.zoomValue?.nativeElement;
        if (el) setLiveText(el, `${percent}%`);
    }

    // ── Zoom and pan of the full canvas ───────────────────────
    private listenStage(stage: HTMLElement): void {
        const on = <K extends keyof HTMLElementEventMap>(type: K, handler: (event: HTMLElementEventMap[K]) => void, options?: AddEventListenerOptions) => {
            stage.addEventListener(type, handler as EventListener, options);
            this.unlisten.push(() => stage.removeEventListener(type, handler as EventListener, options));
        };
        const local = (event: { clientX: number; clientY: number }) => {
            const rect = stage.getBoundingClientRect();
            return { x: event.clientX - rect.left, y: event.clientY - rect.top };
        };

        on('wheel', event => {
            if (!this.full) return;
            event.preventDefault();
            const p = local(event);
            // Pinch on a touchpad comes as a wheel with ctrl, in small steps
            const factor = Math.exp(-event.deltaY * (event.ctrlKey ? 0.012 : 0.0016));
            this.engine?.zoomAt(factor, p.x, p.y);
        }, { passive: false });

        on('pointerdown', event => {
            if (!this.full || (event.target as HTMLElement).closest('button')) return;
            stage.setPointerCapture(event.pointerId);
            this.pointers.set(event.pointerId, local(event));
            stage.classList.add('is-dragging');
        });

        on('pointermove', event => {
            const last = this.pointers.get(event.pointerId);
            if (!this.full || !last) return;
            const p = local(event);
            if (this.pointers.size === 1) {
                this.engine?.panBy(p.x - last.x, p.y - last.y);
            } else if (this.pointers.size === 2) {
                // Pinch : zoom by the change of distance, pan by the move of the middle
                const other = [...this.pointers.entries()].find(([id]) => id !== event.pointerId)?.[1];
                if (other) {
                    const before = Math.hypot(last.x - other.x, last.y - other.y);
                    const after = Math.hypot(p.x - other.x, p.y - other.y);
                    const mid = { x: (p.x + other.x) / 2, y: (p.y + other.y) / 2 };
                    if (before > 10) this.engine?.zoomAt(after / before, mid.x, mid.y);
                    this.engine?.panBy((p.x - last.x) / 2, (p.y - last.y) / 2);
                }
            }
            this.pointers.set(event.pointerId, p);
        });

        const end = (event: PointerEvent) => {
            this.pointers.delete(event.pointerId);
            if (!this.pointers.size) stage.classList.remove('is-dragging');
        };
        on('pointerup', end);
        on('pointercancel', end);

        on('dblclick', event => {
            if ((event.target as HTMLElement).closest('button')) return;
            if (!this.full) {
                this.ngZone.run(() => this.setFull(true));
                return;
            }
            const p = local(event);
            this.engine?.zoomAt(1.6, p.x, p.y);
        });
    }

    // Full canvas : Esc closes, + and - zoom, 0 fits, arrows pan, space plays or pauses
    private handleKey(event: KeyboardEvent): void {
        if (!this.full || event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey) return;
        const target = event.target as HTMLElement;
        const typing = /^(INPUT|SELECT|TEXTAREA)$/.test(target.tagName);
        const step = 60;
        let handled = true;
        switch (event.key) {
            case 'Escape':
                this.ngZone.run(() => this.setFull(false));
                break;
            case '+':
            case '=':
                this.zoom(1.25);
                break;
            case '-':
            case '_':
                this.zoom(1 / 1.25);
                break;
            case '0':
                this.fitView();
                break;
            case 'ArrowLeft':
                this.engine?.panBy(step, 0);
                break;
            case 'ArrowRight':
                this.engine?.panBy(-step, 0);
                break;
            case 'ArrowUp':
                this.engine?.panBy(0, step);
                break;
            case 'ArrowDown':
                this.engine?.panBy(0, -step);
                break;
            case ' ':
                if (target.tagName === 'BUTTON' || typing) return;
                this.ngZone.run(() => {
                    this.setPlaying(!this.playing);
                    this.cdr.markForCheck();
                });
                break;
            default:
                handled = false;
        }
        if (handled && !typing) event.preventDefault();
    }
}
