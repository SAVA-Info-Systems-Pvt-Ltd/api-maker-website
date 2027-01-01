import type { Found, FoundGroup, SitePage, TitlePart } from './site-search.types';

/*
 * The search of the pages of the site : what is typed, word by word, against the title of each page first, then its
 * group, its line and its other words. Every word must be found somewhere ; a word found at the start of the title, or
 * of one of its words, counts most. Pure functions : the dialog (site-search.component.ts) only shows what they give.
 */

// The groups, the ones people look for most first. A page of a group further up wins over a page further down found
// a little better (a title which starts with the word, against a word of the title) : the page of Launchpad comes
// before its eight videos.
const GROUP_WEIGHT: Record<string, number> = {
    'Pages': 30, 'Features': 26, 'Compare': 20, 'REST API by database': 16, 'Guides': 14, 'Blog': 14, 'Enterprise': 12, 'Architectures': 10,
    'Videos': 0,
};
const MOST_IN_A_GROUP = 8;

type Range = [number, number];

/** A text as the search compares it : lower case, without accents, one character for one character. */
export function fold(text: string): string {
    let out = '';
    for (const character of text) {
        const plain = character.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
        // One character in, one out : the marks of the title fall on the characters they mean.
        out += plain.length === character.length ? plain : character.toLowerCase().length === character.length ? character.toLowerCase() : character;
    }
    return out;
}

/** The words of what is typed. */
export function wordsOf(query: string): string[] {
    return fold(query).split(/[\s\-_/:,;|]+/).filter(Boolean);
}

const isWordCharacter = (character: string | undefined) => !!character && /[\p{L}\p{N}#+.]/u.test(character);

/** Where `word` starts a word of `text` (folded), or -1. */
function wordStart(text: string, word: string): number {
    for (let at = text.indexOf(word); at >= 0; at = text.indexOf(word, at + 1)) {
        if (!isWordCharacter(text[at - 1])) return at;
    }
    return -1;
}

/** The letters of `word` in `text`, in their order, the starts of words first : what a word typed with gaps finds. */
function lettersIn(text: string, word: string): Range[] | null {
    const ranges: Range[] = [];
    let from = 0;
    for (const letter of word) {
        let at = -1;
        // A letter which starts a word is taken before the same letter inside one.
        for (let i = text.indexOf(letter, from); i >= 0; i = text.indexOf(letter, i + 1)) {
            if (at < 0) at = i;
            if (!isWordCharacter(text[i - 1]) || i === from) { at = i; break; }
        }
        if (at < 0) return null;
        const last = ranges[ranges.length - 1];
        if (last && last[1] === at) last[1] = at + 1;
        else ranges.push([at, at + 1]);
        from = at + 1;
    }
    return ranges;
}

/** How well one word is found in a title (folded) : its score and where, or null. */
function inTitle(title: string, word: string): { score: number; ranges: Range[] } | null {
    if (title.startsWith(word)) return { score: 100, ranges: [[0, word.length]] };
    const start = wordStart(title, word);
    if (start >= 0) return { score: 75, ranges: [[start, start + word.length]] };
    const inside = title.indexOf(word);
    if (inside >= 0) return { score: 45, ranges: [[inside, inside + word.length]] };
    if (word.length < 2) return null;
    const letters = lettersIn(title, word);
    if (!letters) return null;
    const startsWord = ([start]: Range) => !isWordCharacter(title[start - 1]);
    // The first letters of the words of the title (« sso » : Single Sign-On) : as good as the start of a word.
    if (letters.length === word.length && letters.every(startsWord)) return { score: 70, ranges: letters };
    // Else a word typed in pieces (« ratelim ») : two at most, the second at the start of a word. Letters spread inside
    // words say little.
    if (letters.length > 2 || !letters.slice(1).every(startsWord)) return null;
    return { score: letters.length === 1 ? 30 : 24, ranges: letters };
}

/** How well one word is found in the rest of a page (folded) : its group, its line, its other words. */
function inRest(rest: string, word: string): number {
    if (wordStart(rest, word) >= 0) return 18;
    return rest.includes(word) ? 8 : 0;
}

/** The parts of a title, the ranges marked. */
export function partsOf(title: string, ranges: Range[]): TitlePart[] {
    const sorted = [...ranges].sort((a, b) => a[0] - b[0]);
    const merged: Range[] = [];
    for (const range of sorted) {
        const last = merged[merged.length - 1];
        if (last && range[0] <= last[1]) last[1] = Math.max(last[1], range[1]);
        else merged.push([range[0], range[1]]);
    }
    const parts: TitlePart[] = [];
    let at = 0;
    for (const [start, end] of merged) {
        if (start > at) parts.push({ text: title.slice(at, start), marked: false });
        parts.push({ text: title.slice(start, end), marked: true });
        at = end;
    }
    if (at < title.length) parts.push({ text: title.slice(at), marked: false });
    return parts;
}

/** One page against the words typed : found (its score, its title marked), or null. With `some`, a page which has only
 *  some of the words is found too, for the ones it has. */
export function scorePage(page: SitePage, words: string[], some = false): Found | null {
    const title = fold(page.title);
    const rest = fold(`${page.group} ${page.text} ${page.words ?? ''}`);
    let score = 0;
    let allInTitle = true;
    let missing = 0;
    const ranges: Range[] = [];
    for (const word of words) {
        const found = inTitle(title, word);
        const other = inRest(rest, word);
        if (!found && !other) {
            if (!some) return null;
            missing++;
            allInTitle = false;
            continue;
        }
        if (found) {
            score += found.score;
            ranges.push(...found.ranges);
        } else {
            allInTitle = false;
            score += other;
        }
    }
    if (missing === words.length) return null;
    if (allInTitle) score += 15;
    score += GROUP_WEIGHT[page.group] ?? 0;
    // Of two pages as good, the shorter title is the closer one.
    score -= page.title.length / 40;
    return { page, parts: partsOf(page.title, ranges), score };
}

/** Every page found for `query`, in groups : the group of the best page first, the best pages first in each. A page
 *  has every word typed ; when none has them all, the pages which have some of them. */
export function search(pages: SitePage[], query: string): FoundGroup[] {
    const words = wordsOf(query);
    if (!words.length) return [];
    const ranked = (some: boolean) => pages
        .map((page, index) => ({ found: scorePage(page, words, some), index }))
        .filter((item): item is { found: Found; index: number } => !!item.found)
        .sort((a, b) => b.found.score - a.found.score || a.index - b.index)
        .map(item => item.found);
    let found = ranked(false);
    if (!found.length && words.length > 1) found = ranked(true);
    const groups: FoundGroup[] = [];
    for (const item of found) {
        let group = groups.find(candidate => candidate.name === item.page.group);
        if (!group) {
            group = { name: item.page.group, items: [] };
            groups.push(group);
        }
        if (group.items.length < MOST_IN_A_GROUP) group.items.push(item);
    }
    return groups;
}

/** A page shown with its title as it is (nothing typed yet). */
export function plain(page: SitePage): Found {
    return { page, parts: [{ text: page.title, marked: false }], score: 0 };
}

/** Whether a page is out of this site : it opens in a new tab. */
export function isOutside(page: SitePage): boolean {
    return /^https?:\/\//.test(page.path);
}
