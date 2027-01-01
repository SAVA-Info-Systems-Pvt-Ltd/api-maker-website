import { ChangeDetectionStrategy, ChangeDetectorRef, Component, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FooterComponent } from '../footer/footer.component';
import { FeatureToken, codeLangOf, highlightCode } from '../features/feature-page/feature-code';
import { ENTERPRISE, ENTERPRISE_LINE, OPEN_SOURCE } from '../shared/editions';
import { DatasetListComponent } from '../shared/dataset-list/dataset-list.component';
import { datasetLd } from '../shared/dataset-ld';
import type { DocsDataset, SiteDataset } from '../shared/dataset-ld';
import { SITE_URL, SUPABASE_IMAGE, SeoCrumb, SeoService, pageUrl } from '../shared/seo.service';
import { clock, shareImage, videoPath } from '../videos/video-format';
import { V_WHAT_IS_API_MAKER } from '../videos/data/videos/what-is-api-maker';
import { VideoPlayerComponent } from '../videos/video-player/video-player.component';
import { ScreenComponent } from '../shared/walk/screen.component';
import { WalkComponent } from '../shared/walk/walk.component';
import type { Screen, WalkStep } from '../shared/walk/walk.types';
import { ServerSizeComponent } from './server-size/server-size.component';
import { SupabaseBillComponent } from './supabase-bill/supabase-bill.component';
import { TOPIC_LOGOS } from './topic-logos';
import type {
    TopicBarPanel, TopicBlockPart, TopicCard, TopicDocument, TopicDuel, TopicFigure, TopicHop, TopicLane, TopicLogo, TopicMetric, TopicPage, TopicPath, TopicPost, TopicPostCard, TopicRaceGroup,
    TopicRaceRow, TopicRaceSet, TopicSection, TopicShot, TopicSide, TopicSnippet, TopicSpec, TopicStep, TopicTile,
} from './topic-page.types';

type Snippet = TopicSnippet & { lines: FeatureToken[][]; id: number };

interface LogoView { name: string; src: string }

interface RowView {
    label: string;
    url?: string;
    cells: { value: string; logos: LogoView[] }[];
}

// The dial of a speed : SVG paths of half a circle, 0 on the left, `max` on the right
interface DialView {
    track: string;
    band: string;
    ticks: { x1: number; y1: number; x2: number; y2: number }[];
    needle: { x: number; y: number };
    sweep: string;          // the turn of the needle from 0, for its animation
    value: string;          // '2,435 – 2,624', or one number
    max: string;
    unit: string;
}

// A lane of the board, its figure made ready for the template
interface LaneView {
    name: string;
    text: string;
    us: boolean;            // the lane of API Maker
    mark: string;           // the first letter of the other product
    groups?: { label: string; logos: LogoView[]; more?: string }[];
    icons?: { icon: string; label: string; path?: string }[];
    more?: { label: string; path: string };
    sticks?: number[];      // how full each stick of memory is, 0 to 1
    caption?: string;
    price?: { value: string; unit: string };
    dial?: DialView;
}

type TileView = Omit<TopicTile, 'lanes'> & { lanes: LaneView[]; even: boolean };  // even : two dials, the lanes as wide

// ── Benchmarks, made ready for the template ──

// A product of a duel : its number and how long its bar is, 0 to 100 ; none : no number, the text says why
interface DuelSideView {
    name: string;
    us: boolean;
    text: string;
    pct: number;
    none: boolean;
}

// A duel : API Maker first, then the other product and the products of `also`
type DuelView = Omit<TopicDuel, 'us' | 'them' | 'also'> & { sides: DuelSideView[] };

interface RaceBar { pct: number; text: string }

// A product of a row : a bar a metric, or why it has none
interface RaceSideView {
    name: string;
    us: boolean;
    bars?: RaceBar[];
    missing?: string;
}

// A row of a race : a bar a metric for each product, and how many times more API Maker gives
interface RaceRowView {
    label: string;
    sides: RaceSideView[];
    factor?: string[];
}

type RaceGroupView = Omit<TopicRaceGroup, 'rows'> & { rows: RaceRowView[] };

interface RaceView {
    names: string[];        // API Maker, the other product, then the products of `also`
    metrics: TopicMetric[];
    groups: RaceGroupView[];
    sets?: (TopicRaceSet & { src?: string })[];   // the databases the reader switches between, a logo each
}

// The settings another product tried, a bar a measure on one scale ; what API Maker gave beside them
interface TriesView {
    measures: TopicMetric[];
    rows: { label: string; chips: string[]; text?: string; kept: boolean; bars: RaceBar[] }[];
    us: { label: string; text: string; values: string[] };
}

// A panel of bars, the longest one full
type BarPanelView = Omit<TopicBarPanel, 'bars'> & { bars: { name: string; text: string; mark: boolean; pct: number }[] };

type HopView = TopicHop & { src?: string };

interface BlockSideView {
    name: string;
    us: boolean;
    total: string;
    label: string;          // what the squares say, for a screen reader
    squares: number[];      // the tone of each square
    parts: (TopicBlockPart & { mbText: string })[];
}

const API_MAKER_LOGO = 'assets/images/logo-icon.svg';
const one = (value: number) => value.toLocaleString('en-US', { maximumFractionDigits: 1 });
const times = (ratio: number) => (ratio >= 100 ? `${Math.round(ratio)}×` : `${ratio.toFixed(1)}×`);
// A bar is never thinner than this, so that a small number still shows one
const pctOf = (value: number, max: number) => Math.max(1.5, Math.min(100, (value / max) * 100));

function duelView(duel: TopicDuel, names: string[]): DuelView {
    const { us, them, also, ...rest } = duel;
    const measures = [us, them, ...(also ?? [])];
    const max = Math.max(...measures.filter(measure => !measure.none).map(measure => measure.value));
    return {
        ...rest,
        sides: measures.map((measure, i) => ({
            name: names[i],
            us: i === 0,
            text: measure.text,
            pct: measure.none ? 0 : pctOf(measure.value, max),
            none: !!measure.none,
        })),
    };
}

// How many times API Maker leads : one number, or the lowest and the highest when there are several products
function lead(ratios: number[]): string {
    const low = Math.min(...ratios);
    const high = Math.max(...ratios);
    return times(low) === times(high) ? times(low) : `${times(low).slice(0, -1)}–${times(high)}`;
}

// A value of a metric as the reader sees it : '5,116/s', '0.40 ms'
function metricText(value: number, metric: TopicMetric): string {
    const said = value.toLocaleString('en-US', { minimumFractionDigits: metric.digits ?? 0, maximumFractionDigits: metric.digits ?? 1 });
    return metric.unit.startsWith('/') ? `${said}${metric.unit}` : `${said} ${metric.unit}`;
}

function raceView(names: string[], metrics: TopicMetric[], groups: TopicRaceGroup[], sets?: TopicRaceSet[]): RaceView {
    // The values of each product of a row, API Maker first : a string says why a product has none
    const valuesOf = (row: TopicRaceRow): (number[] | string)[] =>
        [row.us ?? row.missing ?? '', row.them ?? row.missing ?? '', ...(row.also ?? [])];
    const rows = groups.flatMap(group => group.rows);
    // One scale a metric for the whole race, every set included : a database's bars read against the others'
    const max = metrics.map((_, m) => Math.max(...rows.flatMap(row => valuesOf(row).map(values => (Array.isArray(values) ? values[m] : 0)))));
    const bars = (values: number[]) => values.map((value, m) => ({ pct: pctOf(value, max[m]), text: metricText(value, metrics[m]) }));
    return {
        names,
        metrics,
        groups: raceGroups(groups, valuesOf, bars, names, metrics),
        sets: sets?.map(set => ({ ...set, src: set.logo ? TOPIC_LOGOS[set.logo].src : undefined })),
    };
}

function triesView(section: Extract<TopicSection, { kind: 'tries' }>): TriesView {
    // One scale a measure for every try : the fastest fills its bar
    const max = section.measures.map((_, m) => Math.max(...section.tries.map(item => item.values[m])));
    return {
        measures: section.measures,
        rows: section.tries.map(item => ({
            label: item.label,
            chips: item.chips,
            text: item.text,
            kept: !!item.kept,
            bars: item.values.map((value, m) => ({ pct: pctOf(value, max[m]), text: metricText(value, section.measures[m]) })),
        })),
        us: { label: section.us.label, text: section.us.text, values: section.us.values.map((value, m) => metricText(value, section.measures[m])) },
    };
}

// The groups of a race, each row a bar a metric for each product
function raceGroups(
    groups: TopicRaceGroup[],
    valuesOf: (row: TopicRaceRow) => (number[] | string)[],
    bars: (values: number[]) => RaceBar[],
    names: string[],
    metrics: TopicMetric[],
): RaceGroupView[] {
    return groups.map(group => ({
        ...group,
        rows: group.rows.map(row => {
            const values = valuesOf(row);
            const us = values[0];
            const others = values.slice(1).filter((side): side is number[] => Array.isArray(side));
            return {
                label: row.label,
                sides: values.map((side, i) => ({
                    name: names[i],
                    us: i === 0,
                    ...(Array.isArray(side) ? { bars: bars(side) } : { missing: side }),
                })),
                factor: Array.isArray(us) && others.length
                    ? metrics.map((metric, m) => lead(others.map(other => (metric.better === 'more' ? us[m] / other[m] : other[m] / us[m]))))
                    : undefined,
            };
        }),
    }));
}

function barPanelView(panel: TopicBarPanel): BarPanelView {
    const max = Math.max(...panel.bars.map(bar => bar.value));
    return { ...panel, bars: panel.bars.map(bar => ({ name: bar.name, text: bar.text, mark: !!bar.mark, pct: pctOf(bar.value, max) })) };
}

const dayText = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

// The Article of a post, for search engines
function postLd(page: TopicPage, post: TopicPost): Record<string, unknown> {
    const url = pageUrl(page.path);
    return {
        '@type': 'BlogPosting',
        '@id': `${url}#article`,
        headline: page.title,
        description: page.metaDescription,
        url,
        mainEntityOfPage: { '@id': `${url}#webpage` },
        image: { '@type': 'ImageObject', url: post.image.url, width: post.image.width, height: post.image.height },
        datePublished: post.published,
        dateModified: post.modified,
        inLanguage: 'en',
        keywords: post.topics,
        timeRequired: `PT${post.minutes}M`,
        author: { '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: post.author, url: SITE_URL },
        publisher: { '@id': `${SITE_URL}/#organization` },
        isPartOf: { '@type': 'Blog', '@id': `${SITE_URL}/blog#blog`, name: 'API Maker blog', url: `${SITE_URL}/blog` },
    };
}

function pathView(path: TopicPath): TopicPath & { hops: HopView[] } {
    return {
        ...path,
        hops: path.hops.map(hop => ({ ...hop, src: hop.logo === 'api-maker' ? API_MAKER_LOGO : hop.logo ? TOPIC_LOGOS[hop.logo].src : undefined })),
    };
}

function blockView(unit: number, side: { name: string; total: string; parts: TopicBlockPart[] }, us: boolean): BlockSideView {
    // A square for each `unit` MB, one at least for a part which holds any
    const counts = side.parts.map(part => Math.max(1, Math.round(part.mb / unit)));
    return {
        name: side.name,
        us,
        total: side.total,
        label: `${side.name} : ${side.total} at rest. `
            + side.parts.map(part => `${part.name} ${one(part.mb)} MB`).join(', '),
        squares: side.parts.flatMap((part, i) => Array<number>(counts[i]).fill(part.tone)),
        parts: side.parts.map(part => ({ ...part, mbText: `${one(part.mb)} MB` })),
    };
}

const DIAL = { cx: 60, cy: 60, r: 46 };

// The point of `value` on a circle of radius `r` around the center of the dial
function dialPoint(value: number, max: number, r: number): { x: number; y: number } {
    const angle = Math.PI * (1 - Math.min(Math.max(value, 0), max) / max);
    return { x: +(DIAL.cx + r * Math.cos(angle)).toFixed(2), y: +(DIAL.cy - r * Math.sin(angle)).toFixed(2) };
}

function dialArc(from: number, to: number, max: number): string {
    const a = dialPoint(from, max, DIAL.r);
    const b = dialPoint(to, max, DIAL.r);
    return `M ${a.x} ${a.y} A ${DIAL.r} ${DIAL.r} 0 0 1 ${b.x} ${b.y}`;
}

function dialView(figure: Extract<TopicFigure, { kind: 'speed' }>): DialView {
    const ticks = [0, 0.25, 0.5, 0.75, 1].map(part => {
        const a = dialPoint(part * figure.max, figure.max, DIAL.r + 7);
        const b = dialPoint(part * figure.max, figure.max, DIAL.r + 11);
        return { x1: a.x, y1: a.y, x2: b.x, y2: b.y };
    });
    const n = (value: number) => value.toLocaleString('en-US');
    // One number : the band fills the dial from 0 up to it
    const one = figure.low === figure.high;
    return {
        track: dialArc(0, figure.max, figure.max),
        band: dialArc(one ? 0 : figure.low, figure.high, figure.max),
        ticks,
        needle: dialPoint(figure.high, figure.max, DIAL.r - 13),
        sweep: `${(Math.min(figure.high / figure.max, 1) * 180).toFixed(1)}deg`,
        value: one ? n(figure.high) : `${n(figure.low)} – ${n(figure.high)}`,
        max: n(figure.max),
        unit: figure.unit,
    };
}

// A stick a GB : the first `gb` of them full, a part of a GB fills a part of its stick
function sticks(gb: number, of = gb): number[] {
    return Array.from({ length: Math.ceil(Math.max(gb, of)) }, (_, i) => Math.min(1, Math.max(0, gb - i)));
}

const logoView = (key: TopicLogo): LogoView => TOPIC_LOGOS[key];

function laneView(lane: TopicLane, us: boolean): LaneView {
    const view: LaneView = { name: lane.name, text: lane.text, us, mark: lane.name.charAt(0) };
    const figure = lane.figure;
    switch (figure?.kind) {
        case 'logos':
            view.groups = figure.groups.map(group => ({ label: group.label, logos: group.logos.map(logoView), more: group.more }));
            break;
        case 'icons':
            view.icons = figure.items;
            view.more = figure.more;
            break;
        case 'sticks':
            view.sticks = sticks(figure.gb, figure.of);
            view.caption = figure.caption;
            break;
        case 'price':
            view.price = { value: figure.value, unit: figure.unit };
            break;
        case 'speed':
            view.dial = dialView(figure);
            break;
    }
    return view;
}

// A section of the page, with one of its kinds filled : the template needs no narrowing of the type
interface SectionView {
    kind: TopicSection['kind'];
    title: string;
    accent: string;
    intro?: string;
    id?: string;
    note?: string;
    more?: { label: string; path: string };
    duels?: { names: string[]; items: DuelView[] };
    race?: RaceView;
    tries?: TriesView;
    paths?: (TopicPath & { hops: HopView[] })[];
    blocks?: { unit: number; sides: BlockSideView[] };
    shots?: TopicShot[];
    bars?: BarPanelView[];
    documents?: TopicDocument[];
    posts?: (TopicPostCard & { day: string })[];
    specs?: { items: TopicSpec[]; steps?: TopicStep[] };
    table?: { rowTitle: string; columns: string[]; rows: RowView[]; code: boolean[]; said: boolean; wide: boolean; tight: boolean };
    tiles?: TileView[];
    sides?: TopicSide[];
    steps?: TopicStep[];
    walk?: { steps: WalkStep[]; film?: Screen };
    cards?: TopicCard[];
    snippets?: Snippet[];
    items?: string[];
    datasets?: (SiteDataset | DocsDataset)[];
}

/**
 * A comparison, the REST API of one database or a guide (src/app/topic-pages/*.content.ts). The route gives the page its
 * content (data.page, resolved in app.routes.ts), so it is in the prerendered HTML. Same look as the feature pages.
 */
@Component({
    selector: 'app-topic-page',
    standalone: true,
    imports: [RouterLink, DatasetListComponent, FooterComponent, VideoPlayerComponent, ScreenComponent, ServerSizeComponent, SupabaseBillComponent, WalkComponent],
    templateUrl: './topic-page.component.html',
    styleUrls: ['../features/feature-page/feature-page.component.scss', './topic-page.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TopicPageComponent {
    page!: TopicPage;
    sections: SectionView[] = [];
    copied = -1;
    // "On this page" : the sections which have a link, then the data and the questions
    nav: { id: string; label: string; icon: string }[] = [];
    // The page as Markdown for AI assistants (build-work/llms.ts writes it), when it has one
    markdownPath: string | null = null;
    // The marks of the edition a page is about
    readonly enterpriseLine = ENTERPRISE_LINE;
    readonly enterprisePath = ENTERPRISE.path;
    readonly openLicense = OPEN_SOURCE.license;
    readonly logos = TOPIC_LOGOS;
    // What the bars of each race show : the index of its metric, by section
    readonly metrics = signal<Record<number, number>>({});
    // The database each race with sets shows : the index of its set, by section
    readonly sets = signal<Record<number, number>>({});

    private readonly platformId = inject(PLATFORM_ID);
    private readonly cdr = inject(ChangeDetectorRef);
    private readonly seo = inject(SeoService);
    private copiedTimer: ReturnType<typeof setTimeout> | undefined;

    constructor() {
        inject(ActivatedRoute).data.pipe(takeUntilDestroyed()).subscribe(data => this.show(data['page'] as TopicPage));
    }

    private show(page: TopicPage): void {
        let snippets = 0;
        this.page = page;
        this.copied = -1;
        this.metrics.set({});
        this.sets.set({});
        this.markdownPath = page.markdown ? `${page.path}.md` : null;
        this.nav = [
            ...(page.topVideos && page.sections.some(section => section.nav) ? [{ id: 'video', label: 'Video', icon: 'fa-circle-play' }] : []),
            ...page.sections.flatMap(section => (section.id && section.nav ? [{ id: section.id, ...section.nav }] : [])),
            ...(page.datasets && page.sections.some(section => section.nav) ? [{ id: 'data', label: 'Data', icon: 'fa-download' }] : []),
            ...(page.faqs?.length && page.sections.some(section => section.nav) ? [{ id: 'questions', label: 'Questions', icon: 'fa-circle-question' }] : []),
        ];
        this.sections = page.sections.map(section => {
            const view: SectionView = { kind: section.kind, title: section.title, accent: section.accent, intro: section.intro, id: section.id, note: section.note, more: section.more };
            switch (section.kind) {
                case 'table':
                    view.table = {
                        rowTitle: section.rowTitle,
                        columns: section.columns,
                        code: section.columns.map((_, i) => !!section.code?.includes(i)),
                        said: !!section.said,
                        wide: !!section.wide,
                        tight: !!section.tight,
                        rows: section.rows.map(row => ({
                            label: row.label,
                            url: row.url,
                            cells: row.values.map((value, i) => ({ value, logos: (row.logos?.[i] ?? []).map(logoView) })),
                        })),
                    };
                    break;
                case 'board':
                    view.tiles = section.tiles.map(tile => {
                        const lanes = tile.lanes.map((lane, i) => laneView(lane, i === 0));
                        return { ...tile, lanes, even: lanes.length > 1 && lanes.every(lane => lane.dial) };
                    });
                    break;
                case 'duels': {
                    const names = ['API Maker', section.vs, ...(section.also ?? [])];
                    view.duels = { names, items: section.duels.map(duel => duelView(duel, names)) };
                    break;
                }
                case 'race': view.race = raceView(['API Maker', section.vs, ...(section.also ?? [])], section.metrics, section.groups, section.sets); break;
                case 'tries': view.tries = triesView(section); break;
                case 'paths': view.paths = section.paths.map(pathView); break;
                case 'blocks': view.blocks = { unit: section.unit, sides: section.sides.map((side, i) => blockView(section.unit, side, i === 0)) }; break;
                case 'shots': view.shots = section.shots; break;
                case 'bars': view.bars = section.panels.map(barPanelView); break;
                case 'documents': view.documents = section.documents; break;
                case 'posts': view.posts = section.posts.map(post => ({ ...post, day: dayText(post.published) })); break;
                case 'specs': view.specs = { items: section.specs, steps: section.steps }; break;
                case 'choose': view.sides = section.sides; break;
                case 'steps': view.steps = section.steps; break;
                case 'walk': view.walk = { steps: section.steps, film: section.film }; break;
                case 'cards': view.cards = section.cards; break;
                case 'list': view.items = section.items; break;
                case 'datasets': view.datasets = section.items; break;
                case 'code':
                    view.snippets = section.snippets.map(snippet => ({
                        ...snippet,
                        lines: highlightCode(snippet.code, snippet.lang ?? codeLangOf(snippet.file)),
                        id: snippets++,
                    }));
                    break;
            }
            return view;
        });

        const crumbs: SeoCrumb[] = [...(page.parent ? [page.parent] : []), { name: page.name, path: page.path }];
        this.seo.set({
            title: page.metaTitle,
            description: page.metaDescription,
            path: page.path,
            // A shared link shows the import which changes on a page about Supabase, the video of the page on the others (API
            // Maker vs Hasura...) ; the general video gets the card of the site
            image: page.post ? page.post.image : /^\/(supabase-alternative|supabase-compatible-projects|compare\/supabase-)/.test(page.path) ? SUPABASE_IMAGE
                : page.video && page.video !== V_WHAT_IS_API_MAKER ? shareImage(page.video) : undefined,
            crumbs,
            faqs: page.faqs,
            article: page.post,
            jsonLd: [...(page.post ? [postLd(page, page.post)] : []), ...(page.datasets ?? []).map(datasetLd), ...(page.jsonLd ?? [])],
        });
        this.cdr.markForCheck();
    }

    day(date: string): string {
        return dayText(date);
    }

    clock(seconds: number): string {
        return clock(seconds);
    }

    videoPath(slug: string): string {
        return videoPath(slug);
    }

    // Font Awesome class of an icon : solid unless the content gives its style, like 'fa-brands fa-aws'
    ic(icon: string): string {
        return icon.includes(' ') ? icon : `fa-solid ${icon}`;
    }

    metricOf(section: number): number {
        return this.metrics()[section] ?? 0;
    }

    setMetric(section: number, metric: number): void {
        this.metrics.update(all => ({ ...all, [section]: metric }));
    }

    setOf(section: number): number {
        return this.sets()[section] ?? 0;
    }

    pickSet(section: number, set: number): void {
        this.sets.update(all => ({ ...all, [section]: set }));
    }

    // A link of "On this page" : a smooth scroll in the page. Its href stays for a new tab and for readers without scripts.
    jump(event: MouseEvent, id: string): void {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const target = isPlatformBrowser(this.platformId) ? document.getElementById(id) : null;
        if (!target) return;
        event.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    // The Markdown of the page, in a new tab. Opened by a click and never linked : Google counted each .md file it found
    // as a page it does not index (Search Console, 10 Dec 2026), so no page of the site links one.
    openMarkdown(): void {
        if (this.markdownPath) window.open(this.markdownPath, '_blank', 'noopener');
    }

    scrollToTop(): void {
        if (isPlatformBrowser(this.platformId)) document.body.scrollTop = document.documentElement.scrollTop = 0;
    }

    copy(code: string, id: number): void {
        const done = () => {
            this.copied = id;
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
