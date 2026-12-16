/*
 * Playback settings shared by every animation of the site : the hero diagram, the feature and the architecture diagrams.
 * A visitor who slows one animation down finds the others slowed down too. Kept in localStorage : a
 * convenience only, every animation works without it (private window, blocked storage, server rendering).
 */

export interface AnimSettings {
    speed: number;        // 1 = normal, 0.25 = four times slower
    autoAdvance: boolean; // the steps follow each other; off : only the current step plays
    loop: boolean;        // plays again at its end; off : it plays once and stops
    traffic: number;      // amount of requests drawn : 1 = normal
    follow: boolean;      // full canvas : the camera frames what the current step is about
}

export const ANIM_SPEEDS = [0.25, 0.5, 1, 1.5, 2];

export const ANIM_TRAFFIC = [
    { label: 'Low', value: 0.5 },
    { label: 'Normal', value: 1 },
    { label: 'High', value: 1.8 },
];

/*
 * What the "1×" speed and the "Normal" traffic draw, against the pace and the amount of requests written in the scenes.
 * The scenes are slowed down and thinned out, so a visitor can follow every step and every request without changing
 * a setting. The other speeds and traffic levels stay relative to normal : 2× is twice as fast as 1×.
 */
export const NORMAL_PACE = 0.5;
export const NORMAL_TRAFFIC = 0.35;

// Time scale given to an engine for a speed of the player bar
export function playbackRate(speed: number): number {
    return speed * NORMAL_PACE;
}

// Amount of requests given to an engine for a traffic level of the player bar
export function trafficRate(traffic: number): number {
    return traffic * NORMAL_TRAFFIC;
}

export const DEFAULT_ANIM_SETTINGS: Readonly<AnimSettings> = { speed: 1, autoAdvance: true, loop: false, traffic: 1, follow: true };

const STORAGE_KEY = 'am-animation-settings';

export function loadAnimSettings(): AnimSettings {
    const settings: AnimSettings = { ...DEFAULT_ANIM_SETTINGS };
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
        if (ANIM_SPEEDS.includes(saved.speed)) settings.speed = saved.speed;
        if (typeof saved.autoAdvance === 'boolean') settings.autoAdvance = saved.autoAdvance;
        if (typeof saved.loop === 'boolean') settings.loop = saved.loop;
        if (ANIM_TRAFFIC.some(level => level.value === saved.traffic)) settings.traffic = saved.traffic;
        if (typeof saved.follow === 'boolean') settings.follow = saved.follow;
    } catch {
        // No storage : the defaults
    }
    return settings;
}

export function saveAnimSettings(settings: AnimSettings): void {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
        // No storage : the settings last for this page only
    }
}

export function speedLabel(speed: number): string {
    return `${speed}×`;
}
