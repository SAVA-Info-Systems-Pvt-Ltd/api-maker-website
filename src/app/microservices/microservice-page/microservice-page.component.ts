import { ChangeDetectionStrategy, Component, PLATFORM_ID, ViewChild, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FooterComponent } from '../../footer/footer.component';
import { prefersReducedMotion } from '../../shared/canvas-loop';
import { DiagramComponent } from '../../architectures/diagram/diagram.component';
import { SeoService } from '../../shared/seo.service';
import { VideoSpotlightComponent } from '../../videos/video-spotlight/video-spotlight.component';
import type { VideoEntry } from '../../videos/videos.types';
import { MICROSERVICES, Microservice, findMicroservice } from '../microservices';
import { MS_KINDS, MS_TALK_KINDS, MsInfo } from '../microservices.types';

/**
 * Page of one microservices pattern, below the Microservices section of the architectures page : what it is, its live
 * diagram, how it works step by step, the services with what each one owns and how they talk, its benefits and the
 * questions people ask. One component for every pattern : its route
 * gives the slug. It wears the look of the architecture pages, whose styles it shares.
 */
@Component({
    selector: 'app-microservice-page',
    standalone: true,
    imports: [RouterLink, FooterComponent, DiagramComponent, VideoSpotlightComponent],
    templateUrl: './microservice-page.component.html',
    styleUrls: ['../../architectures/architecture-page/architecture-page.component.scss', './microservice-page.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MicroservicePageComponent {
    @ViewChild(DiagramComponent) private diagram?: DiagramComponent;

    readonly ms: Microservice;
    readonly info: MsInfo;
    readonly index: number;
    readonly total = MICROSERVICES.length;
    readonly prev: Microservice | null;
    readonly next: Microservice | null;
    readonly kind: { name: string; text: string; icon: string };
    readonly talkKinds = MS_TALK_KINDS;
    // The first video plays on the page, the others open their own page
    readonly video?: VideoEntry;
    readonly moreVideos: VideoEntry[];
    readonly videosLink = { label: 'Every video of API Maker', path: '/videos' };

    private readonly platformId = inject(PLATFORM_ID);

    constructor() {
        const slug = inject(ActivatedRoute).snapshot.data['slug'] as string;
        this.ms = findMicroservice(slug) ?? MICROSERVICES[0];
        this.info = this.ms.info;
        this.index = MICROSERVICES.indexOf(this.ms);
        this.prev = MICROSERVICES[this.index - 1] ?? null;
        this.next = MICROSERVICES[this.index + 1] ?? null;
        this.kind = MS_KINDS[this.info.kind];
        [this.video, ...this.moreVideos] = this.info.videos ?? [];

        inject(SeoService).set({
            title: this.info.metaTitle,
            description: this.info.metaDescription,
            path: `/architectures/microservices/${this.info.slug}`,
            crumbs: [
                { name: 'Architectures', path: '/architectures' },
                { name: 'Microservices', path: '/architectures/microservices' },
                { name: this.info.name, path: `/architectures/microservices/${this.info.slug}` },
            ],
            faqs: this.info.faqs,
        });
    }

    // Link to a section of this page. A plain "#id" would resolve against <base href="/"> and open the home page.
    sectionHref(id: string): string {
        return `/architectures/microservices/${this.info.slug}#${id}`;
    }

    jumpTo(event: MouseEvent, id: string): void {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; // new tab : keep the link
        event.preventDefault();
        document.getElementById(id)?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    }

    get number(): string {
        return String(this.index + 1).padStart(2, '0');
    }

    scrollToTop(): void {
        if (isPlatformBrowser(this.platformId)) document.body.scrollTop = document.documentElement.scrollTop = 0;
    }

    // "How it works" : plays the step in the diagram and brings the diagram into view
    showStep(index: number): void {
        this.diagram?.play(index);
        document.getElementById('live-diagram')?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    }
}
