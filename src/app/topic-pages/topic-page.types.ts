import type { FeatureCodeLang } from '../features/feature-page/feature-code';
import type { DocsDataset, SiteDataset } from '../shared/dataset-ld';
import type { SeoImage } from '../shared/seo.service';
import type { Screen, WalkStep } from '../shared/walk/walk.types';
import type { VideoChapter, VideoEntry } from '../videos/videos.types';

/*
 * Content of a topic page : a comparison (/compare), the REST API of one database (/rest-api), a guide (/guides) or a post of the blog (/blog).
 * Every claim must be true today. A fact about API Maker comes from the docs or the code ; a fact about another product
 * comes from its own pages, listed in `sources`, with the day they were read in `checked`.
 */

// A key fact of the "At a glance" card
export interface TopicFact {
    icon: string;   // Font Awesome class
    label: string;
    value: string;
}

// A button of the hero : a page of this site (path) or another site (url)
export interface TopicAction {
    label: string;
    icon: string;
    path?: string;
    url?: string;
}

export interface TopicSnippet {
    title: string;
    file: string;           // shown in the header of the code block
    code: string;
    lang?: FeatureCodeLang; // guessed from the file when missing
    note?: string;
}

export interface TopicStep {
    title: string;
    text: string;
}

// A logo the site keeps, drawn for light backgrounds : a database (assets/images/local-run/databases) or a language
// (assets/images/languages). topic-logos.ts gives the file and the name of each one.
export type TopicLogo =
    | 'mongodb' | 'postgresql' | 'mysql' | 'mariadb' | 'sqlserver' | 'oracle' | 'tidb' | 'percona'
    | 'typescript' | 'javascript' | 'nodejs' | 'python' | 'php' | 'csharp' | 'go' | 'rust' | 'java' | 'kotlin';

export interface TopicRow {
    label: string;
    values: string[];       // one per column
    logos?: TopicLogo[][];  // shown above the value of the same column ; [] for none
    url?: string;           // the label opens this page of another site
}

// ── The board : one tile per question a reader who is not a developer asks, the answer of each product beside ──

// What a lane draws above its sentence
export type TopicFigure =
    | { kind: 'logos'; groups: { label: string; logos: TopicLogo[]; more?: string }[] }  // more : a chip after the logos
    | { kind: 'icons'; items: { icon: string; label: string; path?: string }[]; more?: { label: string; path: string } }
    | { kind: 'sticks'; gb: number; of?: number; caption: string }  // memory : a stick a GB, gb filled, `of` in all
    | { kind: 'price'; value: string; unit: string }
    | { kind: 'speed'; low: number; high: number; max: number; unit: string };  // a dial : the band low to high

export interface TopicLane {
    name: string;           // 'API Maker' for the first lane, else the other product
    text: string;           // one or two short sentences
    figure?: TopicFigure;
}

export interface TopicTile {
    icon: string;           // Font Awesome class of the question
    theme: string;          // 'Freedom'
    ask: string;            // the question, in the words of the reader
    lead?: string;          // what API Maker gives more of, on a badge : only when the lanes show it
    lanes: TopicLane[];     // API Maker first
    link?: { label: string; path: string };
    wide?: boolean;         // the whole width of the board, its lanes side by side : many icons, or a lane alone
}

// One side of "Choose … if"
export interface TopicSide {
    name: string;
    icon: string;
    items: string[];
}

export interface TopicCard {
    icon: string;           // Font Awesome class, solid unless it names its style ('fa-brands fa-aws')
    title: string;
    text: string;
    path?: string;          // the card opens this page of the site
    url?: string;           // or this page of another site, in a new tab
    logo?: TopicLogo;       // in place of the icon : a database or a language
    mark?: string;          // a letter in a circle in place of the icon : the first letter of another product
    leads?: string[];       // what API Maker gives more of, on small badges
}

export interface TopicLink {
    label: string;
    path: string;
    text: string;
    icon: string;
}

// ── A benchmark : API Maker and another product measured on the same server ──────────────────────────────────
// Every number comes from the data file of the run (src/app/shared/*-benchmark-data.ts), never typed on a page.

// A number : the bars are drawn from `value`, the reader sees `text`
export interface TopicMeasure {
    value: number;
    text: string;           // '4,960', '4 min 40 s'
    none?: boolean;         // the product has no such number : `text` says why, and no bar is drawn
}

// One measure, API Maker against the other product (and the products of the section's `also`)
export interface TopicDuel {
    icon: string;
    label: string;          // what was measured, in plain words
    unit: string;           // under the label : 'requests a second'
    better: 'more' | 'less';
    us: TopicMeasure;
    them: TopicMeasure;
    also?: TopicMeasure[];  // one for each name of the section's `also`
    lead: string;           // the badge : '7.9× more'
}

// What the bars of a race can show : the reader switches between them
export interface TopicMetric {
    label: string;          // 'Answers a second'
    unit: string;           // after each value : 'req/s', 'ms'
    better: 'more' | 'less';
    digits?: number;        // decimals a value shows : 1 when missing
}

// A database of a race : the reader switches between them, and sees the groups of the one picked
export interface TopicRaceSet {
    label: string;          // 'PostgreSQL' : the `set` of its groups
    logo?: TopicLogo;
}

// An API on both products, or on one : `missing` says why the other side has no bar
export interface TopicRaceRow {
    label: string;
    us?: number[];          // one value per metric
    them?: number[];
    also?: (number[] | string)[];   // one for each name of the section's `also` : its values, or why it has none
    missing?: string;
}

export interface TopicRaceGroup {
    title: string;
    text?: string;          // what each side ran
    rows: TopicRaceRow[];
    set?: string;           // shown only when this set of the section's `sets` is picked ; without it, always
}

// A set of settings of the other product, tried before its measured runs : the fastest is kept
export interface TopicTry {
    label: string;          // 'The settings of its official Docker Compose example'
    chips: string[];        // what was set : 'LOG_LEVEL=info'
    values: number[];       // one per measure of the section
    text?: string;          // under the bars : what the server did
    kept?: boolean;         // the settings of the measured runs
}

// A step of a request on its way from the app to the database
export interface TopicHop {
    icon: string;
    name: string;
    text: string;           // what it does there
    cpu?: string;           // its share of the CPU under load : '0.54 vCPU'
    box?: boolean;          // a container of its own
    logo?: TopicLogo | 'api-maker';  // in place of the icon
}

export interface TopicPath {
    name: string;           // 'API Maker' first
    hops: TopicHop[];
    cost: string;           // '0.40 ms'
    costLabel: string;      // 'of CPU for each read'
}

// A part of a server in squares of memory : its color is a tone of the page (0 : API Maker)
export interface TopicBlockPart {
    name: string;
    role: string;           // what it does, in two or three words
    mb: number;
    tone: number;
}

export interface TopicBlockSide {
    name: string;           // 'API Maker' first
    total: string;          // '83 MB'
    parts: TopicBlockPart[];
}

export interface TopicSpec {
    icon: string;
    label: string;
    value: string;
}

// A real screen of a product : <src>.webp, 1440 × 810, and <src>-800.webp for small screens (public/assets/images)
export interface TopicShot {
    src: string;            // 'assets/images/atomic-crm/deals' : without the size and the extension
    alt: string;            // what the picture shows, for who does not see it
    title: string;
    text: string;
}

// One measure of several tools, a bar each on one scale. A tool without a value says why in `none`
export interface TopicBarPanel {
    label: string;          // 'PDFs a second'
    better: 'more' | 'less';
    bars: { name: string; value: number; text: string; mark?: boolean }[];   // mark : the tool the page is about, in the color of the brand
}

// A file the page made, with a picture of its first page : <picture>.webp
export interface TopicDocument {
    title: string;
    text: string;
    picture: string;
    width: number;
    height: number;
    alt: string;
    files: { label: string; url: string; icon: string }[];
}

// A post of the blog in a list
export interface TopicPostCard {
    title: string;
    text: string;
    path: string;
    picture: SeoImage;
    published: string;      // '2027-01-02'
    minutes: number;
    topics: string[];
}

// What makes a page a post : the line under its answer, its markup as an article, and its picture in a shared link
export interface TopicPost {
    author: string;
    published: string;      // '2027-01-02'
    modified: string;
    minutes: number;        // to read it
    topics: string[];
    image: SeoImage;
}

interface SectionHead {
    title: string;
    accent: string;         // end of the title, in the colors of the brand
    intro?: string;
    id?: string;            // the anchor of the section : /compare/supabase#benchmark
    nav?: { label: string; icon: string };  // a link of "On this page", above the sections
    note?: string;          // under the section : how to read it
    more?: { label: string; path: string };     // a link under the section, to the page which says more
}

export type TopicSection =
    // rowTitle : head of the first column ; code : the columns (0 : the first after the labels) which hold code ;
    // said : the first column holds the words of a server, so it is wide ; wide : it holds a sentence of ours ; tight : many columns of numbers
    | SectionHead & { kind: 'table'; rowTitle: string; columns: string[]; rows: TopicRow[]; code?: number[]; said?: boolean; wide?: boolean; tight?: boolean }
    | SectionHead & { kind: 'board'; tiles: TopicTile[] }
    | SectionHead & { kind: 'choose'; sides: TopicSide[] }
    | SectionHead & { kind: 'steps'; steps: TopicStep[] }
    // Steps with a real screen, a moving picture or a request and its answer each ; `film` : the whole way in one moving picture, above them
    | SectionHead & { kind: 'walk'; steps: WalkStep[]; film?: Screen }
    | SectionHead & { kind: 'cards'; cards: TopicCard[] }
    | SectionHead & { kind: 'code'; snippets: TopicSnippet[] }
    | SectionHead & { kind: 'list'; items: string[] }
    // vs : the other product ; also : more products beside it, in the same order as each duel's or row's `also`
    | SectionHead & { kind: 'duels'; vs: string; also?: string[]; duels: TopicDuel[] }
    | SectionHead & { kind: 'race'; vs: string; also?: string[]; metrics: TopicMetric[]; groups: TopicRaceGroup[]; sets?: TopicRaceSet[] }
    // tries : the settings of the other product, one scale ; us : what API Maker gave with its defaults, beside them
    | SectionHead & { kind: 'tries'; vs: string; measures: TopicMetric[]; tries: TopicTry[]; us: { label: string; values: number[]; text: string } }
    | SectionHead & { kind: 'paths'; paths: TopicPath[] }
    | SectionHead & { kind: 'blocks'; unit: number; sides: TopicBlockSide[] }  // unit : MB a square
    | SectionHead & { kind: 'shots'; shots: TopicShot[] }
    | SectionHead & { kind: 'bars'; panels: TopicBarPanel[] }
    | SectionHead & { kind: 'documents'; documents: TopicDocument[] }
    | SectionHead & { kind: 'posts'; posts: TopicPostCard[] }
    | SectionHead & { kind: 'size' }        // the calculator of server-size/ : which server carries a load
    | SectionHead & { kind: 'datasets'; items: (SiteDataset | DocsDataset)[] }     // each opens its page, with its download links
    | SectionHead & { kind: 'bill' }        // the calculator of supabase-bill/ : a month on Supabase Pro, item by item
    | SectionHead & { kind: 'specs'; specs: TopicSpec[]; steps?: TopicStep[] };

// The videos right under the hero. One : a large player, its chapters beside it. More : a card each, with a link to its page.
export interface TopicTopVideos {
    title: string;
    accent: string;
    sub: string;
    items: {
        video: VideoEntry;
        chapters?: VideoChapter[];              // of a single video : a click plays from there
        name?: string;                          // of a card
        text?: string;
        path?: string;
    }[];
}

export interface TopicPage {
    path: string;                               // '/compare/supabase'
    name: string;                               // last step of the breadcrumb
    parent?: { name: string; path: string };    // the list page of the family
    metaTitle: string;
    metaDescription: string;                    // at most 160 characters
    chip: { icon: string; label: string };
    // The edition the page is about, beside the chip : 'open' (free and open source) or 'enterprise' (API Maker
    // Enterprise alone, with where it is sold under the answer). None : a page about both, or about another product.
    edition?: 'open' | 'enterprise';
    title: string;                              // the h1
    answer: string;                             // the direct answer : the first thing on the page
    checked?: string;                           // when the facts about other products were read
    factsTitle?: string;                        // "At a glance" when missing
    facts?: TopicFact[];
    actions: TopicAction[];
    sections: TopicSection[];
    topVideos?: TopicTopVideos;                 // right under the hero ; a page has these or `video`, not both
    video?: VideoEntry;                         // near the end of the page, before the questions
    videoSub?: string;                          // the line under « Watch it » ; « On the real admin panel, with real data. » when missing
    faqs?: { q: string; a: string }[];
    sources?: { label: string; url: string }[];
    related: TopicLink[];
    markdown?: boolean;                         // also written as <path>.md for AI assistants (build-work/llms.ts) ; the page opens it on a click
    jsonLd?: Record<string, unknown>[];         // more structured data
    post?: TopicPost;                           // a post of the blog
    datasets?: SiteDataset[];                   // the data of the page (shared/datasets/) : its download links and its license near the end, and the Dataset search engines read
}
