import {
    AfterViewInit, ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, Input, NgZone, OnDestroy, PLATFORM_ID,
    QueryList, ViewChild, ViewChildren, inject,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { AnimControlsComponent } from '../../shared/anim-controls/anim-controls.component';
import { AnimEndComponent } from '../../shared/anim-controls/anim-end.component';
import { AnimSettings, DEFAULT_ANIM_SETTINGS, loadAnimSettings, playbackRate, saveAnimSettings } from '../../shared/anim-settings';
import { CanvasLoop, prefersReducedMotion, startCanvasLoop } from '../../shared/canvas-loop';
import { setLiveText } from '../../shared/live-text';
import { focusedByPointer, watchPointerFocus } from '../../shared/pointer-focus';
import { hideFromTop, showOnTop } from '../../shared/top-layer';
import { whenNear } from '../../shared/when-near';
import { FeatureEngine } from './feature-engine';
import { FeatureScene, Tone } from './feature-scene';

/**
 * Live diagram of a feature : the canvas, the colors of what travels and the last event, its numbers, the
 * guided steps with their captions, and the player bar. Same window as the live diagram of the home hero.
 * The story plays once : at its end the last frame stays under a glass that replays it (anim-end).
 * Opens on a full canvas, from the player bar or a double-click on the diagram.
 * The prerendered page holds the whole text, the diagram starts in the browser.
 */
@Component({
    selector: 'app-feature-diagram',
    standalone: true,
    imports: [AnimControlsComponent, AnimEndComponent],
    templateUrl: './feature-diagram.component.html',
    styleUrl: './feature-diagram.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FeatureDiagramComponent implements AfterViewInit, OnDestroy {
    @Input({ required: true }) scene!: FeatureScene;

    @ViewChild('frame') private frame?: ElementRef<HTMLElement>;
    @ViewChild('canvas') private canvas?: ElementRef<HTMLCanvasElement>;
    @ViewChild('closeButton') private closeButton?: ElementRef<HTMLElement>;
    @ViewChild('logText') private logText?: ElementRef<HTMLElement>;
    @ViewChild('logDot') private logDot?: ElementRef<HTMLElement>;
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
    private engine: FeatureEngine | null = null;
    private loop: CanvasLoop | null = null;
    private initTimer: ReturnType<typeof setTimeout> | undefined;
    private stopWaiting?: () => void; // the wait for the canvas to come near the screen
    private still = false;
    private keyboardFocus = false;
    private focusMoving = false; // the focus moved by the page holds nothing
    private rootOverflow = '';
    private opener: HTMLElement | null = null; // had the focus before the full canvas, gets it back after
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

    get ratioWide(): string {
        return `${this.scene.wide[0]} / ${this.scene.wide[1]}`;
    }

    get ratioCompact(): string {
        return `${this.scene.compact[0]} / ${this.scene.compact[1]}`;
    }

    ngAfterViewInit(): void {
        if (!isPlatformBrowser(this.platformId)) return;
        // Outside Angular : inside the zone every animation frame would run change detection. Started once near the
        // screen (shared/when-near.ts) : further down, its first frame cost the page load a long task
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

    // "How it works" of the page : plays a step from its start. After the end, goTo plays it.
    play(index: number): void {
        if (!this.playing && !this.ended) this.setPlaying(true);
        this.goTo(index);
        this.cdr.markForCheck();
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
    // The window covers the screen, the drawing takes the room left by the bars
    setFull(full: boolean): void {
        const frame = this.frame?.nativeElement;
        if (this.full === full || !frame || !isPlatformBrowser(this.platformId)) return;
        this.full = full;
        const root = document.documentElement;
        if (full) {
            this.opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
            this.rootOverflow = root.style.overflow;
            root.style.overflow = 'hidden';
            document.addEventListener('keydown', this.onKey);
            showOnTop(frame);
        } else {
            root.style.overflow = this.rootOverflow;
            document.removeEventListener('keydown', this.onKey);
            hideFromTop(frame);
        }
        this.engine?.setHold(!full && this.keyboardFocus);
        this.cdr.markForCheck();
        // Once drawn : the focus goes to the button that closes, and back to where it was
        const opener = this.opener;
        setTimeout(() => this.moveFocus(full ? this.closeButton?.nativeElement : opener), 0);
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
        if (!canvas) return;
        const engine = new FeatureEngine(this.scene, {
            step: index => this.showStep(index),
            progress: value => this.showProgress(value),
            log: (text, tone) => this.showLog(text, tone),
            metrics: values => this.showMetrics(values),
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
    }

    private applySettings(): void {
        this.engine?.setSpeed(playbackRate(this.settings.speed));
        this.engine?.setAutoAdvance(this.settings.autoAdvance);
        this.engine?.setLoop(this.settings.loop);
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
        const el = this.frame?.nativeElement?.querySelector(selector);
        return !!el && el.contains(document.activeElement);
    }

    // The glass had the focus : it goes to the play button of the bar, not back to the top of the page
    private focusPlay(): void {
        setTimeout(() => this.moveFocus(this.frame?.nativeElement?.querySelector<HTMLElement>('.ac__play')), 0);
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
        this.logDot?.nativeElement.style.setProperty('--tone', `var(--fd-${tone})`);
        // Restarts the animation of a new line
        el.parentElement?.classList.remove('is-new');
        void el.parentElement?.offsetWidth;
        el.parentElement?.classList.add('is-new');
    }

    // Full canvas : Esc closes, space plays or pauses
    private handleKey(event: KeyboardEvent): void {
        if (!this.full || event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey) return;
        const target = event.target as HTMLElement;
        if (event.key === 'Escape') {
            this.ngZone.run(() => this.setFull(false));
        } else if (event.key === ' ' && !/^(BUTTON|INPUT|SELECT|TEXTAREA)$/.test(target.tagName)) {
            this.ngZone.run(() => {
                this.setPlaying(!this.playing);
                this.cdr.markForCheck();
            });
        } else {
            return;
        }
        event.preventDefault();
    }
}
