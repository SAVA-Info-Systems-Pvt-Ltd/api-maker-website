import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Input, OnChanges, PLATFORM_ID, ViewChild, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FooterComponent } from '../../footer/footer.component';
import { prefersReducedMotion } from '../../shared/canvas-loop';
import { ENTERPRISE, ENTERPRISE_LINE, ENTERPRISE_VIDEOS_PATH, OPEN_SOURCE, isEnterpriseOnly } from '../../shared/editions';
import { SeoService } from '../../shared/seo.service';
import { FeatureDiagramComponent } from '../feature-diagram/feature-diagram.component';
import { VideoCardComponent } from '../../videos/video-card/video-card.component';
import { FactTableComponent } from '../../shared/walk/fact-table.component';
import { ScreenComponent } from '../../shared/walk/screen.component';
import { WalkComponent } from '../../shared/walk/walk.component';
import { clock, videoPath } from '../../videos/video-format';
import { VideoPlayerComponent } from '../../videos/video-player/video-player.component';
import type { VideoEntry } from '../../videos/videos.types';
import { ENTERPRISE_CATEGORIES, ENTERPRISE_FEATURES, FEATURE_CATEGORIES, FEATURES, FeatureCategory, FeatureLink, findFeature } from '../features';
import { FeatureToken, codeLangOf, highlightCode } from './feature-code';
import { FeatureApi, FeatureInfo, FeatureSnippet, FeatureStepInfo } from './feature-page.types';

interface CategoryGroup {
    category: FeatureCategory;
    features: FeatureLink[];
}

// Where the family of a page starts : the step of the breadcrumb before it, the title of the list at its end, its videos
const FEATURES_HOME = { name: 'Features', path: '/features', all: 'All features', videos: '/videos', videosLabel: 'Every video of API Maker' };
const ENTERPRISE_HOME = {
    name: 'Enterprise', path: ENTERPRISE.path, all: 'More of Enterprise', videos: ENTERPRISE_VIDEOS_PATH, videosLabel: 'Every video of Enterprise',
};

/**
 * Page of one feature : what it is and its key facts, the live diagram, how it works step by step, what you get,
 * an example, its videos, what to keep in mind, questions, the docs, the related features and every other feature.
 * Each feature page is a small component that gives its content to this one.
 *
 * Two families : the features of the open source API Maker, whose list is /features, and those of API Maker Enterprise alone,
 * whose door is /enterprise (src/app/shared/editions.ts). The breadcrumb, the list at the end and the pages before and after
 * stay in the family of the page.
 */
@Component({
    selector: 'app-feature-page',
    standalone: true,
    imports: [RouterLink, FooterComponent, FeatureDiagramComponent, VideoPlayerComponent, VideoCardComponent, FactTableComponent, ScreenComponent, WalkComponent],
    templateUrl: './feature-page.component.html',
    styleUrl: './feature-page.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FeaturePageComponent implements OnChanges {
    @Input({ required: true }) feature!: FeatureInfo;

    @ViewChild(FeatureDiagramComponent) private diagram?: FeatureDiagramComponent;

    link?: FeatureLink;
    category!: FeatureCategory;
    steps: FeatureStepInfo[] = [];
    snippets: (FeatureSnippet & { lines: FeatureToken[][] })[] = [];
    apis: (FeatureApi & { lines: FeatureToken[][] })[] = [];
    apiExamples = false;
    related: FeatureLink[] = [];
    // The first video plays on the page, the others open their own page
    video?: VideoEntry;
    moreVideos: VideoEntry[] = [];
    groups: CategoryGroup[] = [];
    prev: FeatureLink | null = null;
    next: FeatureLink | null = null;
    copied = -1;
    // The edition which has it : open source, or API Maker Enterprise alone (src/app/shared/editions.ts)
    enterpriseOnly = false;
    // The page its family starts from, and the one of its videos
    home = FEATURES_HOME;
    readonly enterpriseLine = ENTERPRISE_LINE;
    readonly enterprisePath = ENTERPRISE.path;
    readonly openLicense = OPEN_SOURCE.license;

    private readonly platformId = inject(PLATFORM_ID);
    private readonly cdr = inject(ChangeDetectorRef);
    private readonly seo = inject(SeoService);
    private copiedTimer: ReturnType<typeof setTimeout> | undefined;

    ngOnChanges(): void {
        const feature = this.feature;
        this.link = findFeature(feature.slug);
        this.enterpriseOnly = isEnterpriseOnly(feature.slug);
        this.home = this.enterpriseOnly ? ENTERPRISE_HOME : FEATURES_HOME;
        const categories: FeatureCategory[] = this.enterpriseOnly ? ENTERPRISE_CATEGORIES : FEATURE_CATEGORIES;
        this.category = categories.find(category => category.id === this.link?.category) ?? categories[0];

        // With a diagram, "How it works" goes through its steps, unless the page says them in its own words
        this.steps = feature.steps
            ?? feature.scene?.steps.map(step => ({ icon: step.icon, title: step.title, text: step.text }))
            ?? [];
        this.snippets = (feature.snippets ?? []).map(snippet => ({
            ...snippet,
            lines: highlightCode(snippet.code, snippet.lang ?? codeLangOf(snippet.file)),
        }));
        this.apis = (feature.apiTable?.apis ?? []).map(api => ({ ...api, lines: api.example ? highlightCode(api.example, 'http') : [] }));
        this.apiExamples = this.apis.some(api => !!api.example);
        this.related = feature.related.map(slug => findFeature(slug)).filter((link): link is FeatureLink => !!link);
        [this.video, ...this.moreVideos] = feature.videos ?? [];
        const family = this.enterpriseOnly ? ENTERPRISE_FEATURES : FEATURES;
        this.groups = categories
            .map(category => ({ category, features: family.filter(link => link.category === category.id) }))
            .filter(group => group.features.length > 0);
        const index = family.findIndex(link => link.slug === feature.slug);
        this.prev = index > 0 ? family[index - 1] : null;
        this.next = index >= 0 && index < family.length - 1 ? family[index + 1] : null;

        this.seo.set({
            title: feature.metaTitle,
            description: feature.metaDescription,
            path: `/${feature.slug}`,
            crumbs: [{ name: this.home.name, path: this.home.path }, { name: feature.name, path: `/${feature.slug}` }],
            faqs: feature.faqs,
        });
    }

    clock(seconds: number): string {
        return clock(seconds);
    }

    videoPath(slug: string): string {
        return videoPath(slug);
    }

    // Font Awesome class of an icon : solid unless the content gives its style, like 'fa-brands fa-google'
    ic(icon: string): string {
        return icon.includes(' ') ? icon : `fa-solid ${icon}`;
    }

    scrollToTop(): void {
        if (isPlatformBrowser(this.platformId)) document.body.scrollTop = document.documentElement.scrollTop = 0;
    }

    // Link to a section of this page. A plain "#id" would resolve against <base href="/"> and open the home page.
    sectionHref(id: string): string {
        return `/${this.feature.slug}#${id}`;
    }

    jumpTo(event: MouseEvent, id: string): void {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; // new tab : keep the link
        event.preventDefault();
        this.scrollToSection(id);
    }

    // "How it works" : plays the step in the diagram and brings the diagram into view
    showStep(index: number): void {
        this.diagram?.play(index);
        this.scrollToSection('live');
    }

    private scrollToSection(id: string): void {
        document.getElementById(id)?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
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
