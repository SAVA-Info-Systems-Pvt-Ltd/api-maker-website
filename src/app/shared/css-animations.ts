/*
 * The decorative CSS animations of the site that loop forever : pings, pulses, floats, spinning rings. Every time
 * one of them changes, the browser draws a new frame of the page, which costs far more than the change itself.
 * Started once in the browser, this follows every CSS animation that loops forever, also on pages opened later :
 * - It changes about 24 times a second instead of on every frame of the screen (60 or 120 times) : its progress
 *   is held between two steps, its easing is kept. A rule sets another rate with --anim-fps, 0 for every frame.
 * - While its element is out of view, the element has the class anim-offscreen, which pauses its animations
 *   (styles.scss).
 */

const FPS = 24;
const OFFSCREEN = 'anim-offscreen';

// Returns what stops it. Browser only.
export function manageCssAnimations(doc: Document): () => void {
    const win = doc.defaultView;
    if (!win || typeof IntersectionObserver === 'undefined' || typeof doc.getAnimations !== 'function') return () => {};

    const done = new WeakSet<Animation>();
    const watched = new Set<Element>();
    // A bit ahead of the view : an animation plays again just before it shows
    const view = new IntersectionObserver(entries => {
        for (const entry of entries) entry.target.classList.toggle(OFFSCREEN, !entry.isIntersecting);
    }, { rootMargin: '120px' });

    const manage = (anim: Animation) => {
        const effect = anim.effect;
        if (done.has(anim) || !(anim as CSSAnimation).animationName || !(effect instanceof KeyframeEffect) || !effect.target) return;
        const timing = effect.getTiming();
        if (timing.iterations !== Infinity) return;
        done.add(anim);
        const el = effect.target;
        const fps = parseFloat(win.getComputedStyle(el, effect.pseudoElement).getPropertyValue('--anim-fps'));
        const rate = Number.isFinite(fps) ? fps : FPS;
        const seconds = typeof timing.duration === 'number' ? timing.duration / 1000 : 0;
        if (rate > 0 && seconds > 0) effect.updateTiming({ easing: `steps(${Math.max(2, Math.round(seconds * rate))})` });
        if (!watched.has(el)) {
            watched.add(el);
            view.observe(el);
        }
    };

    const onStart = (event: AnimationEvent) => {
        // Elements gone with a page left
        for (const el of watched) {
            if (el.isConnected) continue;
            view.unobserve(el);
            watched.delete(el);
        }
        if (event.target instanceof Element) event.target.getAnimations({ subtree: true }).forEach(manage);
    };

    // The ones started before, e.g. by the prerendered page, then every new one
    doc.getAnimations().forEach(manage);
    doc.addEventListener('animationstart', onStart, true);
    return () => {
        doc.removeEventListener('animationstart', onStart, true);
        view.disconnect();
    };
}
