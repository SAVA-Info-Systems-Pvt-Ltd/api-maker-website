import type { Tone } from '../../architectures/diagram/diagram.types';
import type { Kit } from './feature-kit';

export type { Tone };

/*
 * A scene tells how one feature works, as a live diagram on a canvas.
 *
 * The whole story is one timeline : the steps follow each other on it, and the drawing is a function of the
 * time on it. Going to a step is going to its start time, a still frame (reduced motion, paused) is the moment
 * `stillAt` of the step, and the steps join without jumps. A second clock (`A`) keeps running while a step
 * waits for the visitor, for what only lives : the flow of wires, pulses, blinking cursors.
 */

export interface FeatureStep {
    label: string;    // step button
    icon: string;     // Font Awesome class of the step button
    title: string;    // caption under the diagram
    text: string;     // caption under the diagram
    duration: number; // seconds
    stillAt?: number; // seconds into the step shown as a still frame, near the end when missing
}

// The last event, shown under the diagram. `at` is a time of the timeline.
export interface FeatureLog {
    at: number;
    text: string;
    tone: Tone;
}

export interface FeatureMetric {
    label: string;
    unit: string;
    initial: string; // in the prerendered page, before the diagram starts
    value: (f: Frame) => string;
}

// A color of the legend under the diagram, with its name
export type FeatureLegend = [Tone, string];

export interface FeatureScene {
    id: string;                 // slug of the page, shown in the title bar
    aria: string;               // what the diagram shows, for screen readers
    wide: [number, number];     // design size of the wide layout
    compact: [number, number];  // design size of the narrow layout (phones)
    steps: FeatureStep[];
    legend?: FeatureLegend[];
    metrics?: FeatureMetric[];
    logs?: (s: number[]) => FeatureLog[]; // s : start time of every step
    draw(k: Kit, f: Frame): void;
}

// What a scene draws from
export interface Frame {
    T: number;         // time on the timeline
    A: number;         // ambient time, always running
    step: number;      // current step
    st: number;        // time into the current step
    s: number[];       // start time of every step
    compact: boolean;  // narrow layout
    W: number;         // design size of the layout
    H: number;
}

// ── Timing helpers ────────────────────────────────────────────
export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const easeOut = (v: number) => 1 - Math.pow(1 - clamp01(v), 3);
export const easeIn = (v: number) => Math.pow(clamp01(v), 3);
export const easeInOut = (v: number) => {
    const x = clamp01(v);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const easeOutBack = (v: number) => {
    const x = clamp01(v) - 1;
    return 1 + 2.70158 * x * x * x + 1.70158 * x * x;
};

// 0 before t0, 1 after t0 + dur, eased in between
export function ramp(T: number, t0: number, dur = 0.4, ease: (v: number) => number = easeInOut): number {
    if (dur <= 0) return T >= t0 ? 1 : 0;
    return ease((T - t0) / dur);
}

// Visible from t0 to t1 : fades in and out
export function span(T: number, t0: number, t1: number, fadeIn = 0.3, fadeOut = 0.3): number {
    if (T < t0 || T > t1) return 0;
    const a = fadeIn > 0 ? clamp01((T - t0) / fadeIn) : 1;
    const b = fadeOut > 0 ? clamp01((t1 - T) / fadeOut) : 1;
    return Math.min(a, b);
}

// A flash at t0 that fades out
export function pulse(T: number, t0: number, dur = 0.6): number {
    if (T < t0) return 0;
    return 1 - clamp01((T - t0) / dur);
}

// Characters of a text typed from t0 at `cps` characters per second
export function typed(T: number, t0: number, cps: number, length: number): number {
    if (T <= t0) return 0;
    return Math.min(length, Math.floor((T - t0) * cps));
}

// Progress of a trip from t0 that lasts dur : null before and after
export function trip(T: number, t0: number, dur: number): number | null {
    if (T < t0 || T > t0 + dur) return null;
    return (T - t0) / dur;
}

// A count that goes up as the events at the given times happen
export function counted(T: number, times: number[]): number {
    let n = 0;
    for (const at of times) if (at <= T) n++;
    return n;
}

// A value that moves from a to b between t0 and t0 + dur
export function tween(T: number, t0: number, dur: number, a: number, b: number, ease: (v: number) => number = easeInOut): number {
    return lerp(a, b, ramp(T, t0, dur, ease));
}

// Evenly spaced times : from t0, every gap seconds, n times
export function every(t0: number, gap: number, n: number): number[] {
    return Array.from({ length: n }, (_, i) => t0 + i * gap);
}

export function formatInt(n: number): string {
    return Math.round(n).toLocaleString('en-US');
}
