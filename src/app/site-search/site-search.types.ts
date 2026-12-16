/** A page the search of the site lists (site-pages.ts, written by build-work/llms.ts). */
export interface SitePage {
    title: string;
    /** A page of this site (/features), a place on one (/enterprise#oracle), or a whole address (the docs) : it opens in a
     *  new tab. */
    path: string;
    /** Its group in the dialog : Pages, Features, Compare, REST API by database, Guides, Architectures,
     *  Enterprise, Videos. */
    group: string;
    /** One line under the title. */
    text: string;
    /** A Font Awesome class (fa-rocket). */
    icon: string;
    /** More words it is found by, never shown. */
    words?: string;
}

/** A part of a title : marked when the search found it there. */
export interface TitlePart {
    text: string;
    marked: boolean;
}

/** A page found, with the parts of its title. */
export interface Found {
    page: SitePage;
    parts: TitlePart[];
    score: number;
}

/** A group of pages found, as the dialog shows it. */
export interface FoundGroup {
    name: string;
    items: Found[];
}
