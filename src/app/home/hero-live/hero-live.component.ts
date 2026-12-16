import {
    AfterViewInit, ChangeDetectionStrategy, ChangeDetectorRef, Component, ComponentRef, ElementRef, NgZone, OnDestroy, PLATFORM_ID,
    QueryList, ViewChild, ViewChildren, ViewContainerRef, inject,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import type { AnimControlsComponent } from '../../shared/anim-controls/anim-controls.component';
import type { AnimEndComponent } from '../../shared/anim-controls/anim-end.component';
import { AnimSettings, DEFAULT_ANIM_SETTINGS, loadAnimSettings, playbackRate, saveAnimSettings, trafficRate } from '../../shared/anim-settings';
import { CanvasLoop, prefersReducedMotion, startCanvasLoop } from '../../shared/canvas-loop';
import { setLiveText } from '../../shared/live-text';
import { focusedByPointer, watchPointerFocus } from '../../shared/pointer-focus';
import { hideFromTop, showOnTop } from '../../shared/top-layer';
import { HeroLiveEngine, HeroLiveMetrics } from './hero-live.engine';
import { HERO_LIVE_SCENES } from './hero-live.scenes';
import { capacity } from '../../shared/benchmark';

/**
 * Hero visual of the home page : a live diagram of an API Maker deployment, its numbers, and a guided
 * tour of what it shows, with a player bar (pause, steps, speed, settings, full canvas). A double-click on the
 * diagram opens the full canvas too. The tour plays once : at its end the last frame stays under a glass that
 * replays it. The prerendered page holds the whole text, the diagram starts in the browser. The player bar and the
 * glass are loaded once the browser is idle, which keeps them out of the first download of the page.
 */
@Component({
    selector: 'app-hero-live',
    standalone: true,
    templateUrl: './hero-live.component.html',
    styleUrl: './hero-live.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeroLiveComponent implements AfterViewInit, OnDestroy {
    @ViewChild('frame') private frame?: ElementRef<HTMLElement>;
    @ViewChild('canvas') private canvas?: ElementRef<HTMLCanvasElement>;
    @ViewChild('closeButton') private closeButton?: ElementRef<HTMLElement>;
    @ViewChild('rps') private rpsValue?: ElementRef<HTMLElement>;
    @ViewChild('threads') private threadsValue?: ElementRef<HTMLElement>;
    @ViewChild('cache') private cacheValue?: ElementRef<HTMLElement>;
    @ViewChild('dbs') private dbsValue?: ElementRef<HTMLElement>;
    @ViewChildren('step') private steps?: QueryList<ElementRef<HTMLElement>>;
    @ViewChild('controlsHost', { read: ViewContainerRef }) private controlsHost?: ViewContainerRef;
    @ViewChild('endHost', { read: ViewContainerRef }) private endHost?: ViewContainerRef;

    readonly scenes = HERO_LIVE_SCENES;
    // What the throughput shows before the diagram plays : 8 cores, as the diagram ends.
    readonly rpsAt8 = capacity(8).toLocaleString('en-US');
    scene = 0;
    settings: AnimSettings = { ...DEFAULT_ANIM_SETTINGS };
    playing = true;
    ended = false; // the tour played to its end : play starts it again
    full = false;
    controlsReady = false;

    private readonly platformId = inject(PLATFORM_ID);
    private readonly ngZone = inject(NgZone);
    private readonly cdr = inject(ChangeDetectorRef);
    private engine: HeroLiveEngine | null = null;
    private loop: CanvasLoop | null = null;
    private controls: ComponentRef<AnimControlsComponent> | null = null;
    private glass: ComponentRef<AnimEndComponent> | null = null;
    private glassWanted = false;
    private destroyed = false;
    private initTimer: ReturnType<typeof setTimeout> | undefined;
    private keyboardFocus = false;
    private focusMoving = false; // the focus moved by the page holds nothing
    private still = false; // reduced motion : still frames until the visitor presses play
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

    ngAfterViewInit(): void {
        if (!isPlatformBrowser(this.platformId)) return;
        // Outside Angular : inside the zone every animation frame would run change detection.
        // Started after hydration, like the other canvases of the page.
        this.ngZone.runOutsideAngular(() => {
            this.initTimer = setTimeout(() => this.start(), 150);
        });
    }

    ngOnDestroy(): void {
        this.destroyed = true;
        clearTimeout(this.initTimer);
        if (this.full) this.setFull(false);
        this.loop?.stop();
        this.engine?.destroy();
        if (isPlatformBrowser(this.platformId)) document.fonts?.removeEventListener('loadingdone', this.onFontsLoaded);
    }

    // After the end, a scene chosen plays from its start : the visitor asks to see it again
    goTo(index: number): void {
        if (this.ended) {
            this.ended = false;
            this.showGlass(false);
            if (!this.playing) this.setPlaying(true);
        }
        this.scene = index;
        this.engine?.goTo(index);
        this.loop?.redraw();
    }

    // ── Player bar ────────────────────────────────────────────
    move(delta: number): void {
        this.goTo((this.scene + delta + this.scenes.length) % this.scenes.length);
    }

    // The tour from the start, as the page opened it. Plays first : a scene chosen while paused would show its key moment.
    restart(): void {
        const focusInGlass = this.hasFocus('.ae');
        this.ended = false;
        this.showGlass(false);
        if (!this.playing) this.setPlaying(true);
        this.releaseHold();
        this.scene = 0;
        this.engine?.restart();
        this.loop?.redraw();
        this.cdr.markForCheck();
        if (focusInGlass) this.focusPlay();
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
        this.syncControls();
    }

    updateSettings(change: Partial<AnimSettings>): void {
        this.settings = { ...this.settings, ...change };
        saveAnimSettings(this.settings);
        this.applySettings();
        this.syncControls();
        this.syncGlass();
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
        this.engine?.setPaused(!full && this.keyboardFocus);
        this.syncControls();
        this.cdr.markForCheck();
        // Once drawn : the focus goes to the button that closes, and back to where it was
        const opener = this.opener;
        setTimeout(() => this.moveFocus(full ? this.closeButton?.nativeElement : opener), 0);
    }

    // The tour waits while the visitor goes through the diagram with the keyboard. The pointer holds nothing :
    // with the mouse on the diagram, or after a click on it, the tour plays on. On the full canvas : no waiting.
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
        this.engine?.setPaused(!this.full && this.keyboardFocus);
    }

    onFocusOut(): void {
        this.keyboardFocus = false;
        this.engine?.setPaused(false);
    }

    private start(): void {
        const canvas = this.canvas?.nativeElement;
        if (!canvas) return;
        const engine = new HeroLiveEngine({
            scene: index => this.showScene(index),
            progress: value => this.showProgress(value),
            metrics: metrics => this.showMetrics(metrics),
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
        if ('requestIdleCallback' in window) window.requestIdleCallback(() => this.loadControls(), { timeout: 2000 });
        else setTimeout(() => this.loadControls(), 400);
    }

    private loadControls(): void {
        import('../../shared/anim-controls/anim-end.component').catch(() => undefined); // ready for the end of the tour
        import('../../shared/anim-controls/anim-controls.component').then(({ AnimControlsComponent }) => this.ngZone.run(() => {
            if (this.destroyed || !this.controlsHost) return;
            const ref = this.controlsHost.createComponent(AnimControlsComponent);
            const bar = ref.instance;
            ref.setInput('label', 'Live diagram');
            ref.setInput('canExpand', true);
            bar.playChange.subscribe(playing => this.setPlaying(playing));
            bar.prev.subscribe(() => this.move(-1));
            bar.next.subscribe(() => this.move(1));
            bar.restart.subscribe(() => this.restart());
            bar.speedChange.subscribe(speed => this.updateSettings({ speed }));
            bar.autoAdvanceChange.subscribe(autoAdvance => this.updateSettings({ autoAdvance }));
            bar.loopChange.subscribe(loop => this.updateSettings({ loop }));
            bar.trafficChange.subscribe(traffic => this.updateSettings({ traffic }));
            bar.expand.subscribe(full => this.setFull(full));
            bar.reset.subscribe(() => this.resetSettings());
            this.controls = ref;
            this.syncControls();
            this.controlsReady = true;
            this.cdr.markForCheck();
        }), () => undefined); // offline : the diagram plays on, without its bar
    }

    private syncControls(): void {
        const ref = this.controls;
        if (!ref) return;
        ref.setInput('playing', this.playing);
        ref.setInput('ended', this.ended);
        ref.setInput('speed', this.settings.speed);
        ref.setInput('autoAdvance', this.settings.autoAdvance);
        ref.setInput('loop', this.settings.loop);
        ref.setInput('traffic', this.settings.traffic);
        ref.setInput('expanded', this.full);
    }

    // A replay asked for with the keyboard plays it : the keyboard holds it again once the focus moves
    private releaseHold(): void {
        this.keyboardFocus = false;
        this.engine?.setPaused(false);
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

    // Played once : the last frame stays, the canvas stops painting, the glass offers a replay
    private showEnd(): void {
        this.ngZone.run(() => {
            this.setPlaying(false);
            this.ended = true;
            this.syncControls();
            this.showGlass(true);
            this.cdr.markForCheck();
        });
    }

    // The glass over the stage : made when shown, gone when closed. Offline, the player bar still replays.
    private showGlass(show: boolean): void {
        this.glassWanted = show;
        if (!show) {
            this.glass?.destroy();
            this.glass = null;
            return;
        }
        if (this.glass) return;
        import('../../shared/anim-controls/anim-end.component').then(({ AnimEndComponent }) => this.ngZone.run(() => {
            if (this.destroyed || !this.glassWanted || this.glass || !this.endHost) return;
            const ref = this.endHost.createComponent(AnimEndComponent);
            const end = ref.instance;
            ref.setInput('label', 'Live diagram');
            end.replay.subscribe(() => this.restart());
            end.closed.subscribe(() => this.showGlass(false));
            end.speedChange.subscribe(speed => this.updateSettings({ speed }));
            end.autoAdvanceChange.subscribe(autoAdvance => this.updateSettings({ autoAdvance }));
            end.loopChange.subscribe(loop => this.updateSettings({ loop }));
            end.trafficChange.subscribe(traffic => this.updateSettings({ traffic }));
            this.glass = ref;
            this.syncGlass();
        }), () => undefined);
    }

    private syncGlass(): void {
        const ref = this.glass;
        if (!ref) return;
        ref.setInput('speed', this.settings.speed);
        ref.setInput('autoAdvance', this.settings.autoAdvance);
        ref.setInput('loop', this.settings.loop);
        ref.setInput('traffic', this.settings.traffic);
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

    private applySettings(): void {
        this.engine?.setSpeed(playbackRate(this.settings.speed));
        this.engine?.setAutoAdvance(this.settings.autoAdvance);
        this.engine?.setLoop(this.settings.loop);
        this.engine?.setTraffic(trafficRate(this.settings.traffic));
    }

    // A new scene every few seconds : the only update that runs change detection
    private showScene(index: number): void {
        if (index === this.scene) return;
        this.ngZone.run(() => {
            this.scene = index;
            this.cdr.markForCheck();
        });
    }

    // Bar of the current step, in 1% steps : a change restyles the step, not needed on every frame
    private showProgress(value: number): void {
        const el = this.steps?.get(this.scene)?.nativeElement;
        const text = value.toFixed(2);
        if (!el || (el === this.progressEl && text === this.progressText)) return;
        this.progressEl = el;
        this.progressText = text;
        el.style.setProperty('--progress', text);
    }

    private showMetrics(metrics: HeroLiveMetrics): void {
        this.setText(this.rpsValue, metrics.rps.toLocaleString('en-US'));
        this.setText(this.threadsValue, String(metrics.threads));
        this.setText(this.cacheValue, `${metrics.cacheHits}%`);
        this.setText(this.dbsValue, String(metrics.databases));
    }

    private setText(ref: ElementRef<HTMLElement> | undefined, text: string): void {
        if (ref) setLiveText(ref.nativeElement, text);
    }
}
