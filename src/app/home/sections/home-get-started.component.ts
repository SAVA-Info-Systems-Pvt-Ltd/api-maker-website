import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/*
 * Get started : three steps from nothing to a running backend, and the ways to begin. API Maker Launchpad is the way to
 * install it, on this computer (Local mode) or on your own Ubuntu server over SSH (Cloud mode), with single or clustered
 * databases. npm and Docker are on the page /open-source. Every word is true for the open source edition.
 */
@Component({
    selector: 'app-home-get-started',
    standalone: true,
    imports: [RouterLink],
    templateUrl: './home-get-started.component.html',
    styleUrl: './home-get-started.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeGetStartedComponent {
    scrollToTop(): void {
        if (typeof document !== 'undefined') document.body.scrollTop = document.documentElement.scrollTop = 0;
    }
}
