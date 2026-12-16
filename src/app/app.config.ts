import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { ApplicationConfig, PLATFORM_ID, inject, provideZoneChangeDetection } from '@angular/core';
import { provideClientHydration } from '@angular/platform-browser';
import { NavigationError, provideRouter, withNavigationErrorHandler } from '@angular/router';
import { routes } from './app.routes';

// What browsers say when a lazy page's file is gone (Chrome, Safari, Firefox, webpack)
const STALE_CHUNK = /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|ChunkLoadError|Loading chunk [\w-]+ failed/i;
const RELOADED_KEY = 'am_stale_chunk_reload';

/**
 * A tab opened before a deploy asks for the files of the old build, which the new build no longer has : the click on a
 * link did nothing (GA4 navigation_error, 9 in 28 days to 11 Dec 2026). Load the address from the server instead, once
 * per address, so a file that is really missing cannot reload the page in a loop.
 */
function reloadOnStaleChunk(error: NavigationError): void {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
    const cause = error.error as { message?: string } | undefined;
    if (!STALE_CHUNK.test(String(cause?.message ?? cause ?? ''))) return;
    try {
        if (sessionStorage.getItem(RELOADED_KEY) === error.url) return;
        sessionStorage.setItem(RELOADED_KEY, error.url);
    } catch {
        return;
    }
    location.assign(error.url);
}

export const appConfig: ApplicationConfig = {
    providers: [
        provideZoneChangeDetection({ eventCoalescing: true }),
        provideRouter(routes, withNavigationErrorHandler(reloadOnStaleChunk)),
        provideClientHydration(),
        provideHttpClient(withInterceptors([])),
    ],
};
