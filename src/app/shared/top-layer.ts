/*
 * Full canvas of the animations : the window of the diagram is put in the top layer of the browser, as a
 * manual popover. There it is drawn over the whole page, navbar included, whatever the section around it does
 * (a stacking context like the isolation of the hero, a transform). Browsers without popovers keep the window
 * in the page : its fixed position and z-index still cover the page, the navbar can stay on top.
 */

export function showOnTop(el: HTMLElement): void {
    if (typeof el.showPopover !== 'function') return;
    el.setAttribute('popover', 'manual');
    el.showPopover();
}

export function hideFromTop(el: HTMLElement): void {
    if (!el.hasAttribute('popover')) return;
    if (el.matches(':popover-open')) el.hidePopover();
    el.removeAttribute('popover');
}
