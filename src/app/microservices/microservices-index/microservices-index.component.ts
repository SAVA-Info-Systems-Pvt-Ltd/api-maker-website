import { AfterViewInit, ChangeDetectionStrategy, Component, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FooterComponent } from '../../footer/footer.component';
import { prefersReducedMotion } from '../../shared/canvas-loop';
import { ArchLevel } from '../../architectures/architecture.types';
import { BlueprintComponent } from '../../architectures/blueprint/blueprint.component';
import { SeoService } from '../../shared/seo.service';
import { MICROSERVICES, Microservice } from '../microservices';
import { MS_KINDS, MsKind } from '../microservices.types';

// A kind of microservices patterns, in the colors of a level of the architectures
interface KindGroup {
    kind: MsKind;
    level: ArchLevel;
    name: string;
    text: string;
    icon: string;
    items: Microservice[];
}

/**
 * Page of the microservices (/architectures/microservices) : the patterns where each service is an admin account of one
 * installation, with what a service owns, what the installation shares, how services talk, and a card per pattern
 * grouped by kind. Every card opens the page of its pattern. The button under the levels of the architectures page
 * leads here. It wears the look of the architectures list : its styles come first in styleUrls.
 */
@Component({
    selector: 'app-microservices-index',
    standalone: true,
    imports: [RouterLink, FooterComponent, BlueprintComponent],
    templateUrl: './microservices-index.component.html',
    styleUrls: ['../../architectures/architectures-index/architectures-index.component.scss', './microservices-index.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MicroservicesIndexComponent implements AfterViewInit {
    readonly microservices = MICROSERVICES;

    // The microservices patterns by kind, in the colors of levels 1, 3, 4 and 5
    readonly msGroups: KindGroup[] = (['foundation', 'talk', 'reliable', 'migrate'] as MsKind[])
        .map((kind, i) => ({ kind, level: ([1, 3, 4, 5] as ArchLevel[])[i], ...MS_KINDS[kind], items: MICROSERVICES.filter(ms => ms.info.kind === kind) }))
        .filter(group => group.items.length > 0);

    // What each service owns, and what the installation shares
    readonly owns: { icon: string; title: string; text: string }[] = [
        { icon: 'fa-route', title: 'Its API path', text: '/api/…/orders/… in every URL picks the service.' },
        { icon: 'fa-database', title: 'Its databases', text: 'PostgreSQL, MySQL, MariaDB or MongoDB, their connection strings in its own secret.' },
        { icon: 'fa-code', title: 'Its code', text: 'Custom APIs, hooks, events and schedulers in TypeScript.' },
        { icon: 'fa-cube', title: 'Its sandboxes', text: 'Containers and packages of its own.' },
        { icon: 'fa-key', title: 'Its secrets', text: 'Keys and passwords no other account can read.' },
        { icon: 'fa-code-branch', title: 'Its Git repository', text: 'With a deployment hook for its own CI.' },
        { icon: 'fa-user-shield', title: 'Its access rules', text: 'API users, groups and sign-in providers.' },
        { icon: 'fa-chart-line', title: 'Its logs', text: 'A log explorer that shows its own calls only.' },
    ];

    readonly shares: { icon: string; title: string; text: string }[] = [
        { icon: 'fa-server', title: 'The servers', text: 'One API Maker process per server answers every account.' },
        { icon: 'fa-lock', title: 'Caddy', text: 'HTTPS, certificates and one address for all.' },
        { icon: 'fa-leaf', title: 'API Maker DB', text: 'The definitions of every account, kept apart.' },
        { icon: 'fa-bolt', title: 'Redis', text: 'Cache, events between servers and locks.' },
        { icon: 'fa-user-tie', title: 'The root user', text: 'Creates accounts, updates, sees everything.' },
    ];

    // The ways services talk, with the pattern that shows it when there is one
    readonly talks: { icon: string; title: string; text: string; code: string; slug?: string; tone: string }[] = [
        {
            icon: 'fa-right-left',
            title: 'API calls',
            text: 'A service calls the API of another one, with its token. Retries, timeouts and parallel calls are built in.',
            code: 'g.sys.system.callExternalApi(…)',
            tone: 'info',
        },
        {
            icon: 'fa-bolt',
            title: 'Events',
            text: 'An API triggers an event once it answered. Its listeners tell the other services.',
            code: 'POST …/system-api/<service>/emit-event',
            tone: 'event',
        },
        {
            icon: 'fa-tower-broadcast',
            title: 'Live updates',
            text: 'Any service pushes a message to the apps over WebSockets, whatever server they are connected to.',
            code: 'g.sys.system.emitEventWS(…)',
            tone: 'sync',
        },
        {
            icon: 'fa-key',
            title: 'One sign-in',
            text: 'People sign in once. Every service checks the same token by itself, with a public key.',
            code: 'x-custom-authorization',
            slug: 'service-per-account',
            tone: 'write',
        },
    ];

    // What microservices usually ask you to build and run, and what an installation of API Maker gives instead
    readonly stack: { need: string; usual: string; here: string }[] = [
        { need: 'Run each service', usual: 'An image per service, and an orchestrator to run them', here: 'One process per server answers every account. Code runs in sandboxes made for you.' },
        { need: 'Route and secure calls', usual: 'An API gateway to set up and keep running', here: 'One address. Caddy holds HTTPS, each account checks its tokens and groups.' },
        { need: 'Find the services', usual: 'Service discovery, DNS names per service', here: 'The API path of the account is the service.' },
        { need: 'Ship each service', usual: 'A pipeline per service, with its own deploy steps', here: 'A Git repository and a deployment hook per account.' },
        { need: 'Guard each service', usual: 'Auth code in every service', here: 'API users, groups and sign-in providers in every account, no code.' },
        { need: 'Watch each service', usual: 'A log and metrics stack to set up', here: 'Logs per account, easy to find and to export, and one page for every server.' },
    ];

    private readonly platformId = inject(PLATFORM_ID);
    private readonly route = inject(ActivatedRoute);

    constructor() {
        inject(SeoService).set({
            title: 'Microservices Without a Stack per Service – API Maker',
            description: 'Microservices on one API Maker installation, open source: a service per admin account with its own APIs, data, code and Git, and one sign-in for all.',
            path: '/architectures/microservices',
            crumbs: [
                { name: 'Deployment architectures', path: '/architectures' },
                { name: 'Microservices', path: '/architectures/microservices' },
            ],
        });
    }

    // A link to a kind of patterns : the router does not scroll to a fragment by itself
    ngAfterViewInit(): void {
        if (!isPlatformBrowser(this.platformId)) return;
        const fragment = this.route.snapshot.fragment;
        if (fragment) setTimeout(() => this.scrollToId(fragment, 'auto'));
    }

    msNumber(ms: Microservice): string {
        return String(MICROSERVICES.indexOf(ms) + 1).padStart(2, '0');
    }

    findMs(slug?: string): Microservice | undefined {
        return MICROSERVICES.find(ms => ms.info.slug === slug);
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
