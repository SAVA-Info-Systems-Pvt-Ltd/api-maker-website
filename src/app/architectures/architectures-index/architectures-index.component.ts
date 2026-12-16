import { AfterViewInit, ChangeDetectionStrategy, Component, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FooterComponent } from '../../footer/footer.component';
import { prefersReducedMotion } from '../../shared/canvas-loop';
import { ARCH_LEVELS, ArchLevel, ArchTraits } from '../architecture.types';
import { ARCHITECTURES, Architecture } from '../architectures';
import { BlueprintComponent } from '../blueprint/blueprint.component';
import { SeoService } from '../../shared/seo.service';
import { capacity } from '../../shared/benchmark';
import { MICROSERVICES } from '../../microservices/microservices';

interface LevelGroup {
    level: ArchLevel;
    name: string;
    text: string;
    icon: string;
    items: Architecture[];
}

/**
 * List of the architectures, from the simplest to the most complex and dynamic, grouped by level, with a
 * blueprint of each one, a comparison table and help to pick one. Every card opens the page of its architecture.
 * The buttons under the levels open the page of the microservices (src/app/microservices/microservices-index), the
 * patterns where each service is an admin account of one installation, and the page of the move from the backend you
 * run today (src/app/architectures/migration/migration-page).
 */
@Component({
    selector: 'app-architectures-index',
    standalone: true,
    imports: [RouterLink, FooterComponent, BlueprintComponent],
    templateUrl: './architectures-index.component.html',
    styleUrl: './architectures-index.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArchitecturesIndexComponent implements AfterViewInit {
    readonly all = ARCHITECTURES;
    readonly microservices = MICROSERVICES;
    // The footnote of the table : the capacity of one server of 1 and 8 cores (shared/benchmark.ts).
    readonly rps1 = capacity(1).toLocaleString('en-US');
    readonly rps8 = capacity(8).toLocaleString('en-US');
    readonly groups: LevelGroup[] = ([1, 2, 3, 4, 5] as ArchLevel[])
        .map(level => ({ level, ...ARCH_LEVELS[level], items: ARCHITECTURES.filter(arch => arch.info.level === level) }))
        .filter(group => group.items.length > 0);

    readonly traits: { key: keyof ArchTraits; label: string }[] = [
        { key: 'dataTier', label: 'Databases on their own servers' },
        { key: 'scaleOut', label: 'Add servers for more capacity' },
        { key: 'noSpof', label: 'Survives the loss of a server' },
        { key: 'multiCloud', label: 'Several clouds or data centers' },
        { key: 'nearUsers', label: 'Serves users from near them' },
        { key: 'isolation', label: 'A space for each project' },
    ];

    // "Where should I start?" : a situation and the architecture that answers it, the last ones in the microservices
    // and in the move from the backend you run today
    readonly choices: { need: string; slug: string; icon: string; ms?: boolean }[] = [
        { need: 'Launching an MVP or an internal tool', slug: 'single-server', icon: 'fa-rocket' },
        { need: 'The database slows everything down', slug: 'separate-database', icon: 'fa-database' },
        { need: 'More traffic than one server can take', slug: 'load-balanced', icon: 'fa-scale-balanced' },
        { need: 'Downtime is not an option', slug: 'high-availability', icon: 'fa-shield-halved' },
        { need: 'Users on several continents', slug: 'geo-routing', icon: 'fa-earth-americas' },
        { need: 'Several products or clients on one platform', slug: 'multi-project', icon: 'fa-layer-group' },
        { need: 'One backend grew too big for one team', slug: 'service-per-account', icon: 'fa-cubes', ms: true },
    ];

    // The links of the situations : the page and the name of their architecture or pattern
    readonly picks = this.choices
        .map(choice => {
            const info = choice.ms ? MICROSERVICES.find(ms => ms.info.slug === choice.slug)?.info : this.find(choice.slug)?.info;
            return info ? { ...choice, name: info.name, link: [choice.ms ? '/architectures/microservices' : '/architectures', info.slug] } : null;
        })
        .filter((pick): pick is NonNullable<typeof pick> => !!pick);

    private readonly platformId = inject(PLATFORM_ID);
    private readonly route = inject(ActivatedRoute);
    private readonly router = inject(Router);

    constructor() {
        inject(SeoService).set({
            title: 'API Maker Deployment Architectures – One VPS to a Global Fleet',
            description: 'Ways to deploy API Maker on plain VPS: one server, separate databases, load balancing, high availability, many projects, multi-cloud and microservices.',
            path: '/architectures',
            crumbs: [{ name: 'Deployment architectures', path: '/architectures' }],
        });
    }

    // A link to a level : the router does not scroll to a fragment by itself. The microservices and the migration were
    // sections of this page (#microservices, #migration) before they got pages of their own : old links go there.
    ngAfterViewInit(): void {
        if (!isPlatformBrowser(this.platformId)) return;
        const fragment = this.route.snapshot.fragment;
        if (fragment === 'microservices') this.router.navigateByUrl('/architectures/microservices', { replaceUrl: true });
        else if (fragment === 'migration') this.router.navigateByUrl('/architectures/migration', { replaceUrl: true });
        else if (fragment) setTimeout(() => this.scrollToId(fragment, 'auto'));
    }

    number(arch: Architecture): string {
        return String(ARCHITECTURES.indexOf(arch) + 1).padStart(2, '0');
    }

    find(slug: string): Architecture | undefined {
        return ARCHITECTURES.find(arch => arch.info.slug === slug);
    }

    scrollToTop(): void {
        if (isPlatformBrowser(this.platformId)) document.body.scrollTop = document.documentElement.scrollTop = 0;
    }

    // In-page link : smooth scroll below the floating navbar
    scrollTo(event: Event, id: string): void {
        if (!document.getElementById(id)) return;
        event.preventDefault();
        this.scrollToId(id, prefersReducedMotion() ? 'auto' : 'smooth');
    }

    private scrollToId(id: string, behavior: ScrollBehavior): void {
        const target = document.getElementById(id);
        if (!target) return;
        const top = target.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top, behavior });
    }

    // Spotlight of a card that follows the mouse
    onCardMouseMove(event: MouseEvent): void {
        const card = event.currentTarget as HTMLElement;
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--x', `${event.clientX - rect.left}px`);
        card.style.setProperty('--y', `${event.clientY - rect.top}px`);
    }
}
