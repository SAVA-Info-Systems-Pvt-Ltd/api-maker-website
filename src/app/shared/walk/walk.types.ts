import type { FeatureCodeLang } from '../../features/feature-page/feature-code';

/*
 * A walk through : numbered steps, each with a real screen of API Maker, a moving picture of it, or a request and the answer
 * it gave. Used by the topic pages (a section of the kind 'walk') and by the feature pages (`walk`).
 *
 * The pictures are taken from a running API Maker by api_maker_internal_work/seo_tools/screens, which also writes their sizes
 * and the places of their marks in screens-data.ts : a content file names a picture and says in words what its marks are.
 */

// A place of a picture, in % of it : left, top, width, height
export type ScreenBox = [number, number, number, number];

// A picture as the capture tool wrote it (screens-data.ts)
export interface ScreenData {
    w: number;                              // size of <name>.webp ; <name>-800.webp is for small screens
    h: number;
    boxes?: Record<string, ScreenBox>;      // places a page may point at, by name
    seconds?: number;                       // of a moving picture : <name>.webp moves, <name>-still.webp is its last frame
}

export interface ScreenMark {
    box: ScreenBox;
    text: string;                           // what the reader sees or does there
}

export interface Screen {
    src: string;                            // 'assets/images/screens/mariadb-instance' : without the size and the extension
    w: number;
    h: number;
    alt: string;                            // what the picture shows, for who does not see it
    marks?: ScreenMark[];
    seconds?: number;                       // a moving picture : it plays when it comes on the screen, a button stops it
    caption?: string;
}

export interface WalkCode {
    title: string;
    file: string;                           // shown in the header of the code block
    code: string;
    lang?: FeatureCodeLang;                 // guessed from the file when missing
    note?: string;
}

export interface WalkStep {
    title: string;
    text: string;
    where?: string[];                       // the way in the admin panel : ['Development', 'Instance API (DB API)']
    screen?: Screen;
    code?: WalkCode[];
    tip?: string;                           // a line under the step : what goes wrong here, and what to do then
    link?: { label: string; path?: string; url?: string };
}
