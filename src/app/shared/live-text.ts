/**
 * Text of a live number or log line of an animation, changed in place. Setting textContent replaces the text node :
 * a change of the page structure, after which the observers of the page (the copy buttons of AppComponent) look
 * through the whole document and Angular runs change detection, several times a second.
 */
export function setLiveText(el: HTMLElement, text: string): void {
    const node = el.firstChild;
    if (node instanceof Text && !node.nextSibling) {
        if (node.data !== text) node.data = text;
    } else if (el.textContent !== text) {
        el.textContent = text;
    }
}
