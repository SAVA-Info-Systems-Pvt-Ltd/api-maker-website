import { prefersReducedMotion } from '../shared/canvas-loop';

/*
 * Google reviews of the home page : they move by themselves, and follow a drag (mouse, finger, pen) or a
 * sideways swipe on a touchpad. The track holds the cards twice, so moving it by one set loops without a seam.
 * The browser moves it (Web Animations) : no script runs on every frame, the page is not painted again. It moves
 * only while in view, at the same speed on every screen, and not by itself when reduced motion is preferred.
 * A finger moving up or down scrolls the page (touch-action: pan-y of the marquee).
 */

const SPEED = 60; // px a second

// Returns what stops it. Browser only.
export function startReviewMarquee(marquee: HTMLElement, track: HTMLElement): () => void {
    const width = (track.firstElementChild as HTMLElement | null)?.offsetWidth ?? 0; // one set of cards
    if (!width || typeof track.animate !== 'function') return () => {};
    const duration = (width / SPEED) * 1000;
    const anim = track.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-50%)' }], { duration, iterations: Infinity });
    const auto = !prefersReducedMotion();
    let inView = false;
    let dragging = false;
    let startX = 0;
    let startTime = 0;

    const time = () => Number(anim.currentTime ?? 0);
    const seek = (ms: number) => {
        anim.currentTime = ((ms % duration) + duration) % duration;
    };
    const sync = () => {
        if (auto && inView && !dragging) anim.play();
        else anim.pause();
    };
    sync();

    const view = new IntersectionObserver(entries => {
        inView = entries[entries.length - 1].isIntersecting;
        sync();
    });
    view.observe(marquee);

    const down = (event: PointerEvent) => {
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        dragging = true;
        startX = event.clientX;
        startTime = time();
        marquee.setPointerCapture(event.pointerId);
        marquee.classList.add('is-dragging');
        sync();
    };
    const move = (event: PointerEvent) => {
        if (dragging) seek(startTime - ((event.clientX - startX) / SPEED) * 1000);
    };
    // Also when the browser takes the gesture to scroll the page
    const up = () => {
        if (!dragging) return;
        dragging = false;
        marquee.classList.remove('is-dragging');
        sync();
    };
    // Sideways only : up and down scroll the page. Taken, else the browser would go back or forward a page
    const wheel = (event: WheelEvent) => {
        if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
        event.preventDefault();
        const px = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? event.deltaX * 16 : event.deltaX;
        seek(time() + (px / SPEED) * 1000);
    };
    // The avatars are images : dragging them would start a drag and drop
    const noDrop = (event: DragEvent) => event.preventDefault();

    marquee.addEventListener('pointerdown', down);
    marquee.addEventListener('pointermove', move);
    marquee.addEventListener('pointerup', up);
    marquee.addEventListener('pointercancel', up);
    marquee.addEventListener('wheel', wheel, { passive: false });
    marquee.addEventListener('dragstart', noDrop);

    return () => {
        view.disconnect();
        anim.cancel();
        marquee.removeEventListener('pointerdown', down);
        marquee.removeEventListener('pointermove', move);
        marquee.removeEventListener('pointerup', up);
        marquee.removeEventListener('pointercancel', up);
        marquee.removeEventListener('wheel', wheel);
        marquee.removeEventListener('dragstart', noDrop);
    };
}
