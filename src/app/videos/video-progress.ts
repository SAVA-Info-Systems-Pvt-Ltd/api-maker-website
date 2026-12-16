import { Injectable, NgZone, PLATFORM_ID, afterNextRender, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

/*
 * What the visitor has watched : for each video, where they stopped and whether they finished it. Kept in localStorage of
 * this browser only (no account, nothing sent anywhere), so the cards can say "Watched" or "2:31 left", and a video starts
 * again where it was left. The docs keep the same thing, under the same key and in the same shape
 * (api_maker_docs_rust/docs/assets/ts/utils.ts) : each site has its own storage, so each one knows what was watched on it.
 *
 * Nothing here imports the catalog : every page which shows a video can use it.
 */

export interface VideoProgress {
    t: number;          // where the visitor stopped, in seconds
    d: number;          // length of the video, in seconds
    done?: boolean;     // watched to its end (or marked as watched)
    at: number;         // when it was last watched (ms since 1970) : "Continue watching" puts the latest first
}

export type VideoProgressMap = Record<string, VideoProgress>;

export const PROGRESS_STORAGE_KEY = 'am-video-progress';

// Less than this is a click by mistake : not worth a mark
const MIN_SECONDS = 5;
// Kept for this many videos at most, the latest ones
const MAX_VIDEOS = 300;
// The last seconds of a video are its end screen : reaching them is finishing it
export function endsAt(seconds: number): number {
    return seconds - Math.min(15, seconds * 0.1);
}

export function readProgress(): VideoProgressMap {
    try {
        const saved = JSON.parse(localStorage.getItem(PROGRESS_STORAGE_KEY) || '{}');
        const out: VideoProgressMap = {};
        if (!saved || typeof saved !== 'object') return out;
        for (const [slug, item] of Object.entries(saved as Record<string, Partial<VideoProgress>>)) {
            if (!item || typeof item.t !== 'number' || typeof item.d !== 'number' || !(item.d > 0)) continue;
            out[slug] = { t: Math.max(0, item.t), d: item.d, at: typeof item.at === 'number' ? item.at : 0, ...(item.done ? { done: true } : {}) };
        }
        return out;
    } catch {
        return {};
    }
}

// One video into the storage. Read again first : another tab may have saved other videos meanwhile.
function writeProgress(slug: string, item: VideoProgress | undefined): VideoProgressMap {
    const all = readProgress();
    if (item) all[slug] = item;
    else delete all[slug];
    const slugs = Object.keys(all);
    if (slugs.length > MAX_VIDEOS) {
        slugs.sort((a, b) => all[b].at - all[a].at).slice(MAX_VIDEOS).forEach(old => delete all[old]);
    }
    try {
        localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(all));
    } catch {
        // No storage (private window, blocked) : the progress lasts until the page is closed
    }
    return all;
}

/**
 * The progress of the videos, as a signal : the cards and the players show it, the player of YouTube writes it. Empty on
 * the server and until the page is hydrated (so the page of the server and the first page of the browser are the same),
 * then read from localStorage, and again when another tab changes it.
 */
@Injectable({ providedIn: 'root' })
export class VideoProgressService {
    private readonly all = signal<VideoProgressMap>({});
    readonly entries = this.all.asReadonly();

    private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
    private readonly zone = inject(NgZone);
    // What changed since the last write : written every few seconds while a video plays, not at each second
    private pending = new Set<string>();
    private timer: ReturnType<typeof setTimeout> | undefined;

    constructor() {
        if (!this.browser) return;
        afterNextRender(() => {
            // Once the render is over (not inside it), and in the zone : the views change detection then refreshes
            setTimeout(() => this.zone.run(() => this.all.set({ ...readProgress(), ...this.unsaved() })));
            this.zone.runOutsideAngular(() => {
                window.addEventListener('storage', event => {
                    if (event.key !== PROGRESS_STORAGE_KEY && event.key !== null) return;
                    this.zone.run(() => this.all.set({ ...readProgress(), ...this.unsaved() }));
                });
                // The tab is closed or hidden : what is left is written now
                window.addEventListener('pagehide', () => this.flush());
                document.addEventListener('visibilitychange', () => {
                    if (document.visibilityState === 'hidden') this.flush();
                });
            });
        });
    }

    of(slug: string): VideoProgress | undefined {
        return this.all()[slug];
    }

    done(slug: string): boolean {
        return !!this.all()[slug]?.done;
    }

    // 0 to 100 : how much of a video not finished yet was watched. 0 for a finished one (it shows "Watched" instead).
    percent(slug: string): number {
        const item = this.all()[slug];
        if (!item || item.done) return 0;
        return Math.min(100, Math.max(0, (item.t / item.d) * 100));
    }

    // Where the video starts again : where it was left, or 0 (never played, or finished)
    resumeAt(slug: string): number {
        const item = this.all()[slug];
        return item && !item.done && item.t >= MIN_SECONDS ? Math.floor(item.t) : 0;
    }

    // Seconds left to watch of a video started and not finished
    left(slug: string): number {
        const item = this.all()[slug];
        return item && !item.done ? Math.max(0, item.d - item.t) : 0;
    }

    /** The player says where it is : the mark follows it. A finished video stays finished when it is watched again. */
    record(slug: string, seconds: number, length: number): void {
        if (!this.browser || !slug || !(length > 0) || !(seconds >= 0)) return;
        const before = this.all()[slug];
        const t = Math.min(Math.floor(seconds), Math.floor(length));
        if (!before && t < MIN_SECONDS) return;
        const done = !!before?.done || t >= endsAt(length);
        // At most once a second : each change paints the cards on screen
        if (before && before.t === t && !!before.done === done) return;
        this.put(slug, { t, d: length, at: Date.now(), ...(done ? { done: true } : {}) }, done && !before?.done);
    }

    // The video reached its end
    finish(slug: string, length: number): void {
        if (!this.browser || !slug || !(length > 0)) return;
        this.put(slug, { t: Math.floor(length), d: length, at: Date.now(), done: true }, true);
    }

    // "Mark as watched", or "Mark as not watched" : the second one forgets the video
    setWatched(slug: string, watched: boolean, length: number): void {
        if (!this.browser || !slug) return;
        if (watched) {
            this.finish(slug, length);
            return;
        }
        this.pending.delete(slug);
        this.zone.run(() => this.all.set(writeProgress(slug, undefined)));
    }

    // Forget every video
    forget(): void {
        if (!this.browser) return;
        this.pending.clear();
        clearTimeout(this.timer);
        try {
            localStorage.removeItem(PROGRESS_STORAGE_KEY);
        } catch {
            // No storage : nothing was kept anyway
        }
        this.zone.run(() => this.all.set({}));
    }

    // Writes what is left to write
    flush(): void {
        clearTimeout(this.timer);
        this.timer = undefined;
        if (!this.pending.size) return;
        const now = this.all();
        for (const slug of this.pending) writeProgress(slug, now[slug]);
        this.pending.clear();
    }

    private put(slug: string, item: VideoProgress, now: boolean): void {
        this.zone.run(() => this.all.update(all => ({ ...all, [slug]: item })));
        this.pending.add(slug);
        if (now) {
            this.flush();
            return;
        }
        // Outside Angular : a pending timer would hold the app as "not stable"
        this.timer ??= this.zone.runOutsideAngular(() => setTimeout(() => this.flush(), 5000));
    }

    private unsaved(): VideoProgressMap {
        const now = this.all();
        const out: VideoProgressMap = {};
        for (const slug of this.pending) if (now[slug]) out[slug] = now[slug];
        return out;
    }
}
