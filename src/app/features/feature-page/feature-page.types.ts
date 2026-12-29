import type { FeatureScene } from '../feature-diagram/feature-scene';
import type { FeatureCodeLang } from './feature-code';
import type { FactTable } from '../../shared/walk/fact-table.component';
import type { Screen, WalkStep } from '../../shared/walk/walk.types';
import type { VideoEntry } from '../../videos/videos.types';

/*
 * Content of a feature page. Every feature page shows the same sections, in the same order :
 * what it is and its key facts, the live diagram, how it works, a walk through with real screens, a gallery and tables when it has them, what you get,
 * its APIs when it has a table of them, an example, the videos, what to keep in mind, questions, the docs, and the related features.
 * The category and the short text of the feature come from its entry in features.ts.
 */

// A key fact of the "At a glance" card
export interface FeatureFact {
    icon: string;   // Font Awesome class
    label: string;
    value: string;
}

// A step of "How it works". With a live diagram its own steps are used, unless the page gives these : as many, in the same
// order, so "Show in the diagram" plays the right one.
export interface FeatureStepInfo {
    icon: string;
    title: string;
    text: string;
}

// A card of "What you get"
export interface FeaturePoint {
    icon: string;
    title: string;
    text: string;
}

// A request, some code or a setting to copy
export interface FeatureSnippet {
    title: string;
    file: string;          // shown in the header of the code block
    code: string;
    lang?: FeatureCodeLang; // guessed from the file when missing
    note?: string;
}

// A real life example of the feature
export interface FeatureUseCase {
    title: string;
    text: string;
}

// A row of an API table : one API, what it does in one line, and a request to copy
export interface FeatureApi {
    name: string;
    method: 'GET' | 'POST' | 'PUT' | 'DELETE';
    path: string;       // after the base path of the table
    text: string;
    example?: string;   // the request line, then the body after an empty line : the column shows when a row has one
    only?: string;      // the one database it works on
}

// A table of APIs, shown after "What you get"
export interface FeatureApiTable {
    title: string;
    accent: string;     // end of the title, in the colors of the brand
    intro: string;
    base: string;       // every path of the table starts with it
    apis: FeatureApi[];
}

export interface FeatureFaq {
    q: string;
    a: string;
}

export interface FeatureDoc {
    label: string;
    url: string;
}

// "Do it yourself" : the steps a reader follows, with real screens and the answers API Maker gave (src/app/shared/walk)
export interface FeatureWalk {
    title: string;
    accent: string;     // end of the title, in the colors of the brand
    intro?: string;
    steps: WalkStep[];
    film?: Screen;      // the whole way in one moving picture, above the steps
}

// Pictures side by side : examples to choose from, each with its name and what is in it
export interface FeatureGallery {
    title: string;
    accent: string;
    intro?: string;
    shots: { screen: Screen; title: string; text: string }[];
}

// A table which answers one question : what differs between two ways, what a log holds
export interface FeatureTable extends FactTable {
    title: string;
    accent: string;
    intro?: string;
    note?: string;      // under the table : where it comes from
}

// "Coming from Supabase?" : what the same need is on Supabase, and the page of the move which tells more
export interface FeatureSupabase {
    text: string;           // one or two short sentences
    path: string;           // a page of /supabase-alternative
    label: string;          // the words of its link
}

export interface FeatureInfo {
    slug: string;            // path of the page : never change it
    name: string;            // title of the page
    tagline: string;         // one line, under the title
    summary: string;         // two or three sentences
    metaTitle: string;
    metaDescription: string;
    facts: FeatureFact[];
    scene?: FeatureScene;    // live diagram
    steps?: FeatureStepInfo[];
    walk?: FeatureWalk;
    gallery?: FeatureGallery;
    tables?: FeatureTable[];
    points: FeaturePoint[];
    apiTable?: FeatureApiTable;
    snippets?: FeatureSnippet[];
    exampleTitle?: { title: string; accent: string };  // heading of the examples : "An example" when missing
    useCase?: FeatureUseCase;
    videos?: VideoEntry[];   // from src/app/videos/data/videos, one import each : the first one plays on the page
    limits?: string[];       // "Good to know"
    supabase?: FeatureSupabase;
    faqs: FeatureFaq[];
    docs: FeatureDoc[];
    related: string[];       // slugs of other features
}
