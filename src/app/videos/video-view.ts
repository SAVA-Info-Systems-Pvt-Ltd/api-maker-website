import { ChangeDetectionStrategy, Component, Injectable, NgZone, PLATFORM_ID, afterNextRender, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

/*
 * How the lists of videos are shown : as cards (a grid, the pictures large) or as a list (a line per video, many on one
 * screen). The visitor picks it on any video page ; it is kept in localStorage of this browser, for every page.
 */

export type VideoView = 'grid' | 'list';

export const VIEW_STORAGE_KEY = 'am-video-view';

function readView(): VideoView {
    try {
        return localStorage.getItem(VIEW_STORAGE_KEY) === 'list' ? 'list' : 'grid';
    } catch {
        return 'grid';
    }
}

/**
 * The view, as a signal. Cards on the server and until the page is hydrated (the page of the server and the first page of
 * the browser are the same), then the one kept in this browser, and again when another tab changes it.
 */
@Injectable({ providedIn: 'root' })
export class VideoViewService {
    private readonly current = signal<VideoView>('grid');
    readonly view = this.current.asReadonly();

    private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
    private readonly zone = inject(NgZone);

    constructor() {
        if (!this.browser) return;
        afterNextRender(() => {
            setTimeout(() => this.zone.run(() => this.current.set(readView())));
            this.zone.runOutsideAngular(() => {
                window.addEventListener('storage', event => {
                    if (event.key === VIEW_STORAGE_KEY || event.key === null) this.zone.run(() => this.current.set(readView()));
                });
            });
        });
    }

    set(view: VideoView): void {
        this.current.set(view);
        if (!this.browser) return;
        try {
            localStorage.setItem(VIEW_STORAGE_KEY, view);
        } catch {
            // No storage (private window, blocked) : the view lasts until the page is closed
        }
    }
}

/** The two buttons that pick the view : cards or list */
@Component({
    selector: 'app-video-view-toggle',
    standalone: true,
    template: `
        <div class="vv" role="group" aria-label="Show the videos as">
            <button type="button" class="vv__btn" [class.is-on]="views.view() === 'grid'" [attr.aria-pressed]="views.view() === 'grid'"
                    (click)="views.set('grid')" title="Cards">
                <i class="fa-solid fa-table-cells-large" aria-hidden="true"></i><span class="vv__text">Cards</span>
            </button>
            <button type="button" class="vv__btn" [class.is-on]="views.view() === 'list'" [attr.aria-pressed]="views.view() === 'list'"
                    (click)="views.set('list')" title="List">
                <i class="fa-solid fa-list" aria-hidden="true"></i><span class="vv__text">List</span>
            </button>
        </div>
    `,
    styles: [`
        :host { display: inline-block; }

        .vv {
            display: inline-flex;
            gap: 2px;
            padding: 3px;
            border-radius: 12px;
            background: var(--vx-surface-2);
            border: 1px solid var(--vx-border);
        }

        .vv__btn {
            display: inline-flex;
            align-items: center;
            gap: 0.45rem;
            min-height: 36px;
            padding: 0.35rem 0.8rem;
            border: 0;
            border-radius: 9px;
            background: transparent;
            color: var(--vx-text-3);
            font-size: 0.85rem;
            font-weight: var(--fw-semibold);
            cursor: pointer;
            transition: background 0.2s ease, color 0.2s ease;

            &:hover { color: var(--vx-text); }

            &:focus-visible {
                outline: 3px solid var(--vx-ring);
                outline-offset: 2px;
            }

            &.is-on {
                background: var(--vx-surface);
                color: var(--vx-text);
                box-shadow: 0 1px 3px rgba(15, 23, 42, 0.12);
            }

            i { font-size: 0.85em; }
        }

        @media (max-width: 420px) {
            .vv__text {
                position: absolute;
                width: 1px;
                height: 1px;
                overflow: hidden;
                clip: rect(0 0 0 0);
                white-space: nowrap;
            }
        }
    `],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VideoViewToggleComponent {
    readonly views = inject(VideoViewService);
}
