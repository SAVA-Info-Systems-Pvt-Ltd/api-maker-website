import { SITE_URL } from '../shared/seo.service';
import type { VideoDetails, VideoEntry } from './videos.types';

/*
 * Small helpers of the video pages and of every page which shows a video. Nothing here imports the catalog, so a page
 * which shows one video (the home page, a feature page) carries that video only.
 */

// The privacy-enhanced player of YouTube : no cookie until the video plays
const EMBED = 'https://www.youtube-nocookie.com/embed/';
export const EMBED_ORIGIN = 'https://www.youtube-nocookie.com';

export function videoPath(slug: string): string {
    return `/videos/${slug}`;
}

export function playlistPath(slug: string): string {
    return `/videos/playlists/${slug}`;
}

// The thumbnails made by build-work/videos/generate.ts : 1280 × 720, and 640 × 360 for cards
export function thumbUrl(slug: string, small = false): string {
    return `/assets/videos/${slug}${small ? '-640' : ''}.webp`;
}

export function thumbSrcset(slug: string): string {
    return `${thumbUrl(slug, true)} 640w, ${thumbUrl(slug)} 1280w`;
}

// The same thumbnail as a JPEG, for the preview of a shared link : not every network reads WebP. Never shown on a page.
export function shareImage(video: VideoEntry): { url: string; alt: string; width: number; height: number } {
    return { url: `https://i.ytimg.com/vi/${video.youtubeId}/maxresdefault.jpg`, alt: video.title, width: 1280, height: 720 };
}

// 4:06, or 1:02:03
export function clock(seconds: number): string {
    const s = Math.max(0, Math.round(seconds));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const rest = String(s % 60).padStart(2, '0');
    return h ? `${h}:${String(m).padStart(2, '0')}:${rest}` : `${m}:${rest}`;
}

// "4 min", "1 h 5 min" : a length to read
export function minutes(seconds: number): string {
    const total = Math.max(1, Math.round(seconds / 60));
    const h = Math.floor(total / 60);
    const m = total % 60;
    if (!h) return `${m} min`;
    return m ? `${h} h ${m} min` : `${h} h`;
}

// ISO 8601 duration, as schema.org asks : PT4M6S
export function isoDuration(seconds: number): string {
    const s = Math.max(0, Math.round(seconds));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    return `PT${h ? `${h}H` : ''}${m ? `${m}M` : ''}${s % 60 || (!h && !m) ? `${s % 60}S` : ''}`;
}

// October 2026
export function monthYear(iso: string): string {
    const date = new Date(iso);
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

// The address of the player : it starts at once (the person clicked play), at `start` seconds
export function embedUrl(youtubeId: string, start = 0, origin = ''): string {
    const params = new URLSearchParams({ autoplay: '1', rel: '0', playsinline: '1', enablejsapi: '1' });
    if (start > 0) params.set('start', String(Math.floor(start)));
    if (origin) params.set('origin', origin);
    return `${EMBED}${encodeURIComponent(youtubeId)}?${params}`;
}

// Titles for search results, for the videos whose title on YouTube is longer than 70 characters : Bing Webmaster Tools reports
// them as "Title too long" (site scan of 24 Dec 2026). The page itself, and YouTube, keep the whole title.
const SHORT_TITLES: Record<string, string> = {
    'call-apis-from-your-app': 'Call Your API Maker APIs from a Web or Mobile App',
    'data-types': 'Vectors, JSON, Bytes and Shapes Through One REST API',
    'eight-languages': 'One API in 8 Languages, from TypeScript and Python to Rust',
    'git-integration': 'Git Integration: Branches, Commits and Deploy Hooks',
    'ide': 'An IDE in the Browser for Your Backend Code',
    'launchpad-day-two': 'Launchpad Day Two: Upgrades, Health, Logs and Data Moves',
    'management-api': 'Management API: Create API Maker Accounts from Your Code',
    'request-headers': 'Shape Every API Answer with Request Headers',
    'test-cases-in-depth': 'Test Cases in Depth: Mocks That Fail, Count and Compute',
    'upgrade-from-v3': 'Upgrade from API Maker 3 to 4: Code, Branch and Database',
    'vulnerability-tools': 'Fix Vulnerable npm and PyPI Packages in One Click',
};

// The title of the page of a video. Search results show about 60 characters : the name of the site goes when it would
// push the title past that (88 of 91 titles were longer than 65 characters with it, Search Console check of 10 Dec 2026).
export function videoTitle(video: VideoEntry): string {
    const title = SHORT_TITLES[video.slug] ?? video.title;
    for (const suffix of [' – API Maker video', ' – API Maker']) {
        if (title.length + suffix.length <= 60) return title + suffix;
    }
    return title;
}

// The title of the page of a playlist : the name of the site goes when it would push the title past 70 characters
export function playlistTitle(title: string): string {
    const full = `${title} – API Maker videos`;
    return full.length <= 70 ? full : title;
}

// The first sentences of a text, at most `max` characters : a meta description
export function shorten(text: string, max = 200): string {
    if (text.length <= max) return text;
    const cut = text.slice(0, max);
    const sentence = cut.lastIndexOf('. ');
    if (sentence > max * 0.5) return cut.slice(0, sentence + 1);
    return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,:;]$/, '') + '…';
}

/**
 * schema.org VideoObject of a video : what search engines read to list it as a video. Only the page of the video (its watch
 * page) writes it : Google lists a video on its watch page only, and reported every other page that carried the markup as
 * "Video isn't on a watch page" (Search Console, 10 Dec 2026). The other pages show the thumbnail and load the player on a
 * click, so they show no video to a crawler.
 *
 * The chapters are not in it. A Clip for each chapter, then a SeekToAction, named addresses with ?t= : Google crawled each
 * one, the pattern "?t={seek_to_second_number}" too, and counted about 535 of them as pages it does not index (Search Console,
 * 24 Dec 2026). The page shows its chapters as text, and the video on YouTube has them for the key moments of Google. An
 * address that starts the video at a second has it after a # (#t=62, read by the watch page) : never another page.
 */
export function videoObject(video: VideoEntry, details?: VideoDetails): Record<string, unknown> {
    const page = SITE_URL + videoPath(video.slug);
    return {
        '@type': 'VideoObject',
        '@id': `${page}#video`,
        name: video.title,
        description: video.hook,
        thumbnailUrl: [SITE_URL + thumbUrl(video.slug), SITE_URL + thumbUrl(video.slug, true)],
        uploadDate: video.uploaded,
        duration: isoDuration(video.seconds),
        embedUrl: `https://www.youtube.com/embed/${video.youtubeId}`,
        url: page,
        inLanguage: 'en',
        isFamilyFriendly: true,
        publisher: { '@id': `${SITE_URL}/#organization` },
        author: { '@id': `${SITE_URL}/#organization` },
        about: { '@id': `${SITE_URL}/#software` },
        ...(details?.tags.length ? { keywords: details.tags.join(', ') } : {}),
        ...(details?.transcript.length ? { transcript: details.transcript.map(part => part.text).join('\n\n') } : {}),
    };
}
