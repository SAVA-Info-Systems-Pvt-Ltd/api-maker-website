import { AfterViewInit, ChangeDetectionStrategy, Component, DestroyRef, ElementRef, NgZone, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FooterComponent } from '../footer/footer.component';
import { prefersReducedMotion } from '../shared/canvas-loop';
import { SeoService, pageUrl } from '../shared/seo.service';
import { FEATURE_CATEGORIES, FEATURES, FeatureCategory, FeatureLink } from './features';

interface CategoryGroup {
    category: FeatureCategory;
    features: FeatureLink[];
}

/**
 * /features : every feature page of the open source API Maker, grouped by category, in the order of src/app/features/features.ts.
 * The features of API Maker Enterprise alone are on /enterprise (src/app/enterprise), which no card of this page names.
 */
@Component({
    selector: 'app-features',
    standalone: true,
    imports: [RouterLink, FooterComponent],
    templateUrl: './features.component.html',
    styleUrl: './features.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FeaturesComponent implements AfterViewInit {
    readonly count = FEATURES.length;
    // Supabase's APIs, each with its page
    readonly supabase = [
        { name: 'Database REST', path: '/supabase-alternative/rest-api' },
        { name: 'Auth', path: '/supabase-alternative/auth' },
        { name: 'Emails and SMS', path: '/supabase-alternative/emails-and-sms' },
        { name: 'Row Level Security', path: '/supabase-alternative/row-level-security' },
        { name: 'Storage', path: '/supabase-alternative/storage' },
        { name: 'Realtime', path: '/supabase-alternative/realtime' },
        { name: 'Edge Functions', path: '/supabase-alternative/edge-functions' },
        { name: 'GraphQL', path: '/supabase-alternative/graphql' },
        { name: 'Cron', path: '/supabase-alternative/cron' },
        { name: 'Queues', path: '/supabase-alternative/queues' },
        { name: 'Vectors', path: '/supabase-alternative/vector' },
    ];
    readonly groups: CategoryGroup[] = FEATURE_CATEGORIES.map(category => ({
        category,
        features: FEATURES.filter(feature => feature.category === category.id),
    }));

    private readonly platformId = inject(PLATFORM_ID);
    private readonly host: ElementRef<HTMLElement> = inject(ElementRef);
    private readonly zone = inject(NgZone);
    private readonly destroyRef = inject(DestroyRef);

    constructor() {
        inject(SeoService).set({
            title: 'Open Source Backend Features: APIs, Hooks, Security – API Maker',
            description: 'Every feature of API Maker, the open source backend: REST APIs from your databases, Supabase\'s APIs, custom '
                + 'APIs and hooks in TypeScript, caching, security.',
            path: '/features',
            crumbs: [{ name: 'Features', path: '/features' }],
            jsonLd: [{
                '@type': 'ItemList',
                name: 'Features of API Maker',
                numberOfItems: FEATURES.length,
                itemListElement: FEATURES.map((feature, i) => ({
                    '@type': 'ListItem',
                    position: i + 1,
                    name: feature.name,
                    description: feature.short,
                    url: pageUrl(`/${feature.slug}`),
                })),
            }],
        });
    }

    // The light of a card follows the pointer : its position in the card goes to --mx and --my. Outside Angular, it
    // changes no binding.
    ngAfterViewInit(): void {
        if (!isPlatformBrowser(this.platformId)) return;
        const list = this.host.nativeElement.querySelector<HTMLElement>('.fo-list');
        if (!list) return;
        const onMove = (event: PointerEvent) => {
            const card = (event.target as HTMLElement | null)?.closest<HTMLElement>('.fo-card');
            if (!card) return;
            const box = card.getBoundingClientRect();
            card.style.setProperty('--mx', `${event.clientX - box.left}px`);
            card.style.setProperty('--my', `${event.clientY - box.top}px`);
        };
        this.zone.runOutsideAngular(() => list.addEventListener('pointermove', onMove, { passive: true }));
        this.destroyRef.onDestroy(() => list.removeEventListener('pointermove', onMove));
    }

    scrollToTop(): void {
        if (isPlatformBrowser(this.platformId)) document.body.scrollTop = document.documentElement.scrollTop = 0;
    }

    // Link to a category of this page. A plain "#id" would resolve against <base href="/"> and open the home page.
    sectionHref(id: string): string {
        return `/features#${id}`;
    }

    jumpTo(event: MouseEvent, id: string): void {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; // new tab : keep the link
        event.preventDefault();
        document.getElementById(id)?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    }
}
