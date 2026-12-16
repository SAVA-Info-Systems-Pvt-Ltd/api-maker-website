import { ChangeDetectionStrategy, Component, PLATFORM_ID, ViewChild, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FooterComponent } from '../../../footer/footer.component';
import { prefersReducedMotion } from '../../../shared/canvas-loop';
import { SeoService } from '../../../shared/seo.service';
import { DiagramComponent } from '../../diagram/diagram.component';
import { MIGRATION, MIGRATION_KEEPS, MIGRATION_PHASES } from '../migration';

/**
 * Page of the move from the backend you run today to API Maker (/architectures/migration) : what stays the same, the
 * live diagram, and its steps in three phases. Opened by the buttons of the architectures page. It wears the look of
 * the architecture pages, whose styles it shares.
 */
@Component({
    selector: 'app-migration-page',
    standalone: true,
    imports: [RouterLink, FooterComponent, DiagramComponent],
    templateUrl: './migration-page.component.html',
    styleUrls: ['../../architecture-page/architecture-page.component.scss', './migration-page.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MigrationPageComponent {
    @ViewChild(DiagramComponent) private diagram?: DiagramComponent;

    readonly migration = MIGRATION;
    readonly phases = MIGRATION_PHASES;
    readonly keeps = MIGRATION_KEEPS;

    private readonly platformId = inject(PLATFORM_ID);

    constructor() {
        inject(SeoService).set({
            title: 'Move Your Backend to API Maker – One API at a Time',
            description: 'Move to API Maker from your current backend step by step: same database, no data copy, no downtime. Auth first, then generated and custom APIs.',
            path: '/architectures/migration',
            crumbs: [
                { name: 'Architectures', path: '/architectures' },
                { name: 'Migration', path: '/architectures/migration' },
            ],
        });
    }

    // Link to a section of this page. A plain "#id" would resolve against <base href="/"> and open the home page.
    sectionHref(id: string): string {
        return `/architectures/migration#${id}`;
    }

    jumpTo(event: MouseEvent, id: string): void {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; // new tab : keep the link
        event.preventDefault();
        document.getElementById(id)?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    }

    scrollToTop(): void {
        if (isPlatformBrowser(this.platformId)) document.body.scrollTop = document.documentElement.scrollTop = 0;
    }

    // A step of the move : played in the diagram, the diagram brought into view
    showStep(index: number): void {
        this.diagram?.play(index);
        document.getElementById('live-diagram')?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    }
}
