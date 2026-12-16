import type { EnterpriseCategoryId } from '../features/features';
import type { TopicLogo } from '../topic-pages/topic-page.types';

/*
 * What the pages of API Maker Enterprise show : /enterprise (enterprise-page), /enterprise/compare (enterprise-compare) and
 * /enterprise/videos (enterprise-videos). Everything about Enterprise starts from /enterprise (src/app/shared/editions.ts).
 */

// Something API Maker Enterprise has and the open source API Maker has not : a card of /enterprise
export interface EnterpriseItem {
    id: string;                 // its anchor on /enterprise : never change it, videos, docs and the search link it
    name: string;
    icon: string;               // Font Awesome class
    logo?: TopicLogo;           // in place of the icon : a database
    category: EnterpriseCategoryId;
    short: string;              // what it does, in one sentence
    more: string[];             // two or three facts, a few words each
    path?: string;              // its page on this website
    docs?: string;              // its page in the docs, for one without a page here
    videos?: string[];          // slugs of the Enterprise series (src/app/videos/enterprise-series.ts), the first one on the card
    words?: string;             // more words the search finds it by, never shown
}

// ── /enterprise/compare ──

// What an edition has : yes, no, or a few words
export type CompareValue = true | false | string;

export interface CompareRow {
    label: string;
    hint?: string;              // a few words under the label
    open: CompareValue;         // API Maker
    enterprise: CompareValue;   // API Maker Enterprise
    item?: string;              // id of the card of /enterprise which says more
    path?: string;              // or a page of this website
    logos?: { open: TopicLogo[]; enterprise: TopicLogo[] };  // above the words of each edition
}

export interface CompareGroup {
    id: string;                 // its anchor on the page
    name: string;
    short?: string;             // its name in the bar of links, when that one is too long
    icon: string;
    rows: CompareRow[];
}
