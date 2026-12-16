import { Component, ViewEncapsulation } from '@angular/core';
import { RouterLink } from '@angular/router';
import { prefersReducedMotion } from '../../shared/canvas-loop';
import { BENCH_SERVERS } from '../../shared/benchmark-data';
import { HeroLiveComponent } from '../hero-live/hero-live.component';

// The smallest server of the benchmarks : the $5 one
const SMALLEST = BENCH_SERVERS.find(server => server.kind === 'shared' && server.vcpus === 1) ?? BENCH_SERVERS[0];
const SMALLEST_MONGODB = SMALLEST.databases.find(db => db.key === 'mongodb') ?? SMALLEST.databases[0];

/*
 * The first hero of the home page, moved here as it was : the promise (AI writes the logic, API Maker builds, guards and
 * runs the rest), the proof strip, the buttons, the live diagram and the frameworks it replaces.
 * Not on the page now : home.component.html shows the platform hero (../hero). To bring this one back, import this
 * component in home.component.ts and use <app-home-hero-classic> in place of <app-home-hero>.
 */
@Component({
    selector: 'app-home-hero-classic',
    standalone: true,
    imports: [RouterLink, HeroLiveComponent],
    templateUrl: './home-hero-classic.component.html',
    styleUrl: './home-hero-classic.component.scss',
    encapsulation: ViewEncapsulation.None,
})
export class HomeHeroClassicComponent {

    /*
     * The proof strip under the promise : one card per verb of the title (builds, guards, runs), its fact in big, its source
     * in the tooltip, its page one click away. Keep them true : ~30 APIs (17 per MongoDB collection, 14 per SQL table, under
     * /api/schema and /api/gen), 8 databases, every API needs a token unless made public, the benchmark of the smallest
     * server (shared/benchmark-data.ts). The 8 languages are in the subtitle, the licence paid once next to the reviews.
     */
    readonly trio = [
        {
            key: 'builds', verb: 'Builds', icon: 'fa-table-cells', link: '/auto-generated-apis-from-database',
            value: '~30 APIs', text: 'per table, on 8 databases',
            title: '17 operations per MongoDB collection and 14 per SQL table, under /api/schema and /api/gen. MongoDB, PostgreSQL, '
                + 'MySQL, SQL Server, Oracle, MariaDB, TiDB and Percona XtraDB',
        },
        {
            key: 'guards', verb: 'Guards', icon: 'fa-shield-halved', link: '/api-security-report',
            value: 'Every API', text: 'locked, every line checked for leaks',
            title: 'Every API needs a token unless you make it public, and the APIs Security Report checks the code you and your AI '
                + 'write for data leaks',
        },
        {
            key: 'runs', verb: 'Runs', icon: 'fa-gauge-high', link: '/benchmarks',
            value: `${SMALLEST_MONGODB.getAll.toLocaleString('en-US')} req/s`, text: `on a $${SMALLEST.price} server you own`,
            title: `Get all on MongoDB, ${SMALLEST.vcpus} vCPU and ${SMALLEST.ramGB} GB, the database on the same server (Linode `
                + `benchmark). ${SMALLEST.apiMakerMB} MB at rest: one Rust program`,
        },
    ];

    scrollToTop() {
        document.body.scrollTop = document.documentElement.scrollTop = 0;
    }

    // In-page link : smooth scroll below the floating navbar, or plain anchor jump before the app is ready
    scrollToSection(event: Event, id: string) {
        const target = document.getElementById(id);
        if (!target) return;
        event.preventDefault();
        const navbarOffset = 80;
        const top = target.getBoundingClientRect().top + window.scrollY - navbarOffset;
        window.scrollTo({ top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    }
}
