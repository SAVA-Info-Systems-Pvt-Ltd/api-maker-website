// Draws one frame of a canvas animation; `t` is the time in seconds
export type CanvasPainter = (ctx: CanvasRenderingContext2D, w: number, h: number, t: number) => void;

export interface CanvasLoopOptions {
    maxDpr: number;    // highest device pixel ratio painted
    stillTime: number; // time of the single frame painted with reduced motion
    fps?: number;      // most frames painted a second while it plays, 30 when missing
    // Schedules the frames outside Angular : NgZone.runOutsideAngular. Also when a click plays the animation or
    // asks for a redraw, else every frame of the loop would run change detection.
    outside?: (task: () => void) => void;
}

export interface CanvasLoop {
    stop(): void;   // stops the animation and every observer
    redraw(): void; // paints the current frame again on the next animation frame, e.g. after a change while it is still
    // Plays or holds the animation : paused by the visitor, or played although reduced motion is preferred.
    // The time continues from where it was held.
    setAnimated(animated: boolean): void;
}

// A frame is painted once this much of its interval has passed : rAF times vary by a frame of the screen or so
const PACE_SLACK = 0.85;
// Between frames the loop sleeps, and wakes up this many ms before the next frame is due to wait for it
const WAKE_EARLY = 8;
const FPS = 60;

export function prefersReducedMotion(): boolean {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function isDarkTheme(): boolean {
    return document.documentElement.getAttribute('data-theme') === 'dark';
}

/**
 * Paints at the CSS size of the canvas (sharp on high density screens) and animates only while the
 * canvas is on screen, at most `fps` frames a second : every second frame of a 60 Hz screen, every fourth of a
 * 120 Hz one. The animations are time based, so they move at the same speed, just with fewer frames. Between
 * two frames the loop sleeps instead of asking for every frame of the screen : each frame asked for has the
 * browser run a frame of the page, even when the canvas does not change.
 * Redraws asked for between frames (a step chosen, a drag, a logo loaded) are painted once, on the next frame.
 * With reduced motion a single still frame is painted at `stillTime` seconds.
 * Repaints on resize and theme change. Browser only.
 */
export function startCanvasLoop(canvas: HTMLCanvasElement, paint: CanvasPainter, options: CanvasLoopOptions): CanvasLoop {
    const ctx = canvas.getContext('2d');
    if (!ctx) return { stop: () => {}, redraw: () => {}, setAnimated: () => {} };

    const still = prefersReducedMotion();
    const interval = (1000 / (options.fps ?? FPS)) * PACE_SLACK;
    let animated = !still;
    let w = 0;
    let h = 0;
    let t = still ? options.stillTime : 0;
    let start = 0;     // time origin while it plays, set again when it plays after a hold
    let last = 0;      // time of the last frame painted while it plays
    let frame = 0;     // pending animation frame
    let timer: ReturnType<typeof setTimeout> | undefined; // sleep until the next frame
    let dirty = false; // a redraw was asked for
    let onScreen = false;
    let stopped = false;

    const draw = () => {
        if (w > 0 && h > 0) paint(ctx, w, h, t);
    };
    const playing = () => animated && onScreen;
    const tick = (now: number) => {
        frame = 0;
        if (!playing()) {
            start = 0;
            if (dirty) {
                dirty = false;
                draw();
            }
            return;
        }
        if (!start) {
            start = now - t * 1000; // continue where it was held
            last = now - interval;
        }
        if (dirty || now - last >= interval) {
            dirty = false;
            last = now;
            t = (now - start) / 1000;
            draw();
        }
        const wait = last + interval - performance.now() - WAKE_EARLY;
        if (wait > 1) timer = setTimeout(wake, wait);
        else frame = requestAnimationFrame(tick);
    };
    // A redraw is painted on the next frame, also while the loop sleeps
    const outside = options.outside ?? ((task: () => void) => task());
    const schedule = () => {
        if (frame || stopped) return;
        if (dirty) {
            clearTimeout(timer);
            timer = undefined;
            outside(() => (frame = requestAnimationFrame(tick)));
        } else if (playing() && timer === undefined) {
            outside(() => (frame = requestAnimationFrame(tick)));
        }
    };
    const wake = () => {
        timer = undefined;
        schedule();
    };

    // Painted at once : a new size clears the canvas
    const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, options.maxDpr);
        w = canvas.clientWidth;
        h = canvas.clientHeight;
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        draw();
    };
    const redraw = () => {
        dirty = true;
        schedule();
    };

    const resizeObserver = new ResizeObserver(resize);
    // A batch can hold several entries for the canvas (fast scroll in and out) : the last one is current
    const viewObserver = new IntersectionObserver(entries => {
        onScreen = entries[entries.length - 1].isIntersecting;
        if (!onScreen) start = 0; // back on screen, the time continues from the last frame
        schedule();
    });
    const themeObserver = new MutationObserver(redraw);

    resize();
    resizeObserver.observe(canvas);
    viewObserver.observe(canvas);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    return {
        stop: () => {
            stopped = true;
            cancelAnimationFrame(frame);
            clearTimeout(timer);
            frame = 0;
            resizeObserver.disconnect();
            viewObserver.disconnect();
            themeObserver.disconnect();
        },
        redraw,
        setAnimated: (on: boolean) => {
            animated = on;
            // Held : the frame at the time it stopped
            if (!on) dirty = true;
            schedule();
        },
    };
}
