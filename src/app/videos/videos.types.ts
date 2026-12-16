/*
 * The videos of the API Maker channel, as the website shows them. The data itself is made by build-work/videos/generate.ts
 * (npm run generate-videos) from the video project, into src/app/videos/data : never edit those files by hand.
 */

// A chapter of a video : where it starts, in seconds, and its title
export interface VideoChapter {
    t: number;
    title: string;
}

// A page about the topic of a video : in the docs, or on this website
export interface VideoLink {
    label: string;
    url: string;    // a full URL for the docs, a path for this website
}

// What every page needs to show a video : a card, a player, its structured data
export interface VideoEntry {
    slug: string;           // the page of the video : /videos/<slug>. Never change it.
    key: string;            // its folder in the video project
    youtubeId: string;
    title: string;
    label: string;          // its topic in a word or two
    number: number;         // its place in the course (COURSE), from 1 : the same on every page. A video of API Maker
                            // Enterprise has its place in its own series (ENTERPRISE_COURSE)
    seconds: number;
    uploaded: string;       // when it reached YouTube (ISO 8601)
    hook: string;           // what it shows, in two or three sentences
    chapters: number;       // how many chapters it has (VideoDetails has them)
    playlist: string;       // slug of its part of the course (a playlist) : its breadcrumb when the visitor came from no list.
                            // For a video of API Maker Enterprise, the id of its part of the series
    playlists: string[];    // slugs of every playlist of this website it is in : none for a video of API Maker Enterprise
    docs?: VideoLink;       // its page in the docs
    site?: VideoLink;       // its page on this website
    related: string[];      // slugs of other videos worth a look
}

export type VideoTone = 'blue' | 'green' | 'cyan' | 'violet' | 'rose' | 'amber' | 'teal' | 'brand';

export interface VideoPlaylist {
    slug: string;           // the page of the playlist : /videos/playlists/<slug>. Never change it.
    name: string;           // short name : chips, cards, breadcrumbs
    title: string;          // full title, as on YouTube
    description: string;
    icon: string;           // Font Awesome class
    tone: VideoTone;
    videos: string[];       // slugs, in the order to watch them
    seconds: number;        // the length of all its videos
}

// A part of the course : a playlist, and the videos whose home it is. The course shows every video once, part after part,
// and numbers them in that order : a playlist may also list videos of other parts (the YouTube playlists overlap).
export interface CoursePart {
    playlist: string;       // slug of its playlist : its name, its icon, its page
    videos: string[];       // slugs, in order : their numbers follow each other
    seconds: number;
}

// A part of the series of API Maker Enterprise (src/app/videos/enterprise-series.ts) : its videos are in no playlist and not
// in the course. Its page is /enterprise/videos.
export interface EnterprisePart {
    id: string;             // its anchor on that page
    name: string;
    text: string;
    icon: string;           // Font Awesome class
    tone: VideoTone;
    videos: string[];       // slugs, in order : their numbers follow each other
    seconds: number;
}

// The 9:16 cut of the intro, published as a YouTube Short
export interface VideoShort {
    youtubeId: string;
    title: string;
    hook: string;
    seconds: number;
    uploaded: string;
    poster: string;         // path of its poster on this website
}

// A paragraph of the transcript of a video, from its captions. `title` : the first paragraph of a chapter.
export interface TranscriptPart {
    t: number;
    title?: string;
    text: string;
}

// What only the page of a video shows : loaded with that page (data/details/<slug>.ts)
export interface VideoDetails {
    learn: string[];        // what the viewer learns, one line each
    chapters: VideoChapter[];
    tags: string[];
    transcript: TranscriptPart[];
}
