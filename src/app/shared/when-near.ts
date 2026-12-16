/**
 * Runs `start` once, when `el` comes within `margin` of the screen ; at once in a browser without IntersectionObserver.
 * Returns what cancels it. Browser only.
 *
 * For the canvas diagrams (features, architectures) : started 150 ms after the page, they painted a first frame even
 * far below the screen of a phone, a long task of 100 to 700 ms while the page became interactive (Lighthouse mobile,
 * 10 Dec 2026). Now a diagram starts as the visitor scrolls near it, early enough to be drawn when it shows.
 */
export function whenNear(el: Element, start: () => void, margin = '400px'): () => void {
    if (typeof IntersectionObserver === 'undefined') {
        start();
        return () => {};
    }
    const observer = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        observer.disconnect();
        start();
    }, { rootMargin: margin });
    observer.observe(el);
    return () => observer.disconnect();
}
