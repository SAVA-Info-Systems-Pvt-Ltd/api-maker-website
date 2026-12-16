import { ChangeDetectionStrategy, ChangeDetectorRef, Component, PLATFORM_ID, ViewChild, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FooterComponent } from '../../footer/footer.component';
import { prefersReducedMotion } from '../../shared/canvas-loop';
import { ARCH_LEVELS, ArchInfo, ArchSnippet } from '../architecture.types';
import { ARCHITECTURES, ARCHITECTURES_OF_ENTERPRISE, Architecture, findArchitecture } from '../architectures';
import { DiagramComponent } from '../diagram/diagram.component';
import { CodeToken, highlight, langOf } from './code-highlight';
import { ENTERPRISE, ENTERPRISE_VIDEOS_PATH } from '../../shared/editions';
import { SeoService } from '../../shared/seo.service';
import { VideoSpotlightComponent } from '../../videos/video-spotlight/video-spotlight.component';
import type { VideoEntry } from '../../videos/videos.types';

/**
 * Page of one architecture : what it is, its live diagram, how it works step by step, its benefits, the
 * servers it needs with their settings, what to keep in mind, and the way to the next architecture.
 * One component for every architecture : its route gives the slug. One built on API Maker Enterprise starts from /enterprise :
 * its breadcrumb, and the architectures before and after it, stay there.
 */
@Component({
    selector: 'app-architecture-page',
    standalone: true,
    imports: [RouterLink, FooterComponent, DiagramComponent, VideoSpotlightComponent],
    templateUrl: './architecture-page.component.html',
    styleUrl: './architecture-page.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArchitecturePageComponent {
    @ViewChild(DiagramComponent) private diagram?: DiagramComponent;

    readonly arch: Architecture;
    readonly info: ArchInfo;
    readonly index: number;
    readonly total: number;
    // Built on API Maker Enterprise (src/app/shared/editions.ts)
    readonly enterprise: boolean;
    readonly enterprisePath = ENTERPRISE.path;
    readonly prev: Architecture | null;
    readonly next: Architecture | null;
    readonly nextStep: Architecture | null; // the architecture to move to when this one is outgrown
    readonly level: { name: string; text: string; icon: string };
    readonly snippets: (ArchSnippet & { lines: CodeToken[][] })[];
    // The first video plays on the page, the others open their own page
    readonly video?: VideoEntry;
    readonly moreVideos: VideoEntry[];
    readonly videosLink: { label: string; path: string };
    copied = -1;

    private readonly platformId = inject(PLATFORM_ID);
    private readonly cdr = inject(ChangeDetectorRef);
    private copiedTimer: ReturnType<typeof setTimeout> | undefined;

    constructor() {
        const slug = inject(ActivatedRoute).snapshot.data['slug'] as string;
        this.arch = findArchitecture(slug) ?? ARCHITECTURES[0];
        this.info = this.arch.info;
        this.enterprise = ARCHITECTURES_OF_ENTERPRISE.includes(this.arch);
        const family = this.enterprise ? ARCHITECTURES_OF_ENTERPRISE : ARCHITECTURES;
        this.total = family.length;
        this.index = family.indexOf(this.arch);
        this.prev = family[this.index - 1] ?? null;
        this.next = family[this.index + 1] ?? null;
        this.videosLink = this.enterprise ? { label: 'Every video of Enterprise', path: ENTERPRISE_VIDEOS_PATH } : { label: 'Every video of API Maker', path: '/videos' };
        this.nextStep = this.arch.info.next ? findArchitecture(this.arch.info.next.slug) ?? null : null;
        this.level = ARCH_LEVELS[this.arch.info.level];
        this.snippets = this.info.snippets.map(snippet => ({ ...snippet, lines: highlight(snippet.code, snippet.lang ?? langOf(snippet.file)) }));
        [this.video, ...this.moreVideos] = this.info.videos ?? [];

        inject(SeoService).set({
            title: this.info.metaTitle,
            description: this.info.metaDescription,
            path: `/architectures/${this.info.slug}`,
            crumbs: [
                this.enterprise ? { name: 'Enterprise', path: ENTERPRISE.path } : { name: 'Deployment architectures', path: '/architectures' },
                { name: this.info.name, path: `/architectures/${this.info.slug}` },
            ],
            faqs: this.info.faqs,
        });
    }

    // Link to a section of this page. A plain "#id" would resolve against <base href="/"> and open the home page.
    sectionHref(id: string): string {
        return `/architectures/${this.info.slug}#${id}`;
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

    copy(code: string, index: number): void {
        const done = () => {
            this.copied = index;
            this.cdr.markForCheck();
            clearTimeout(this.copiedTimer);
            this.copiedTimer = setTimeout(() => {
                this.copied = -1;
                this.cdr.markForCheck();
            }, 1600);
        };
        navigator.clipboard?.writeText(code).then(done, () => this.copyFallback(code, done)) ?? this.copyFallback(code, done);
    }

    // Older browsers, or a page not served over https
    private copyFallback(code: string, done: () => void): void {
        const area = document.createElement('textarea');
        area.value = code;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        document.body.removeChild(area);
        done();
    }
}
