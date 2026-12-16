/*
 * Tells a focus moved with the keyboard from one that follows a press of the pointer. :focus-visible alone can
 * not : a select matches it also when it is clicked or tapped, like a text field. The live diagrams hold their steps
 * for the keyboard only, never under the pointer. Browser only.
 */

let pressed = false; // the last input was a press of the pointer, not a key
let watching = false;

// Listens on the document, once : a press or a key anywhere says how the focus moves next
export function watchPointerFocus(): void {
    if (watching) return;
    watching = true;
    const options = { capture: true, passive: true };
    document.addEventListener('pointerdown', () => (pressed = true), options);
    document.addEventListener('keydown', () => (pressed = false), options);
}

// The focus that moves now follows a click or a tap
export function focusedByPointer(): boolean {
    return pressed;
}
