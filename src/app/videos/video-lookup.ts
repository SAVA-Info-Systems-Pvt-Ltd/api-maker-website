import { COURSE, ENTERPRISE_COURSE, PLAYLISTS, VIDEOS } from './data/catalog';
import type { VideoProgressMap } from './video-progress';
import type { CoursePart, EnterprisePart, VideoEntry, VideoPlaylist } from './videos.types';

/*
 * Finding videos, playlists and the parts of the course in the catalog. It brings the whole catalog : only the video
 * pages, and the pages which list several videos (feature pages), use it.
 *
 * The course is the spine of the video pages : every video of the open source API Maker once, part after part, numbered in that
 * order (VideoEntry.number). A playlist of a topic may also list videos of other parts : the YouTube playlists overlap, the
 * course does not.
 *
 * The videos of API Maker Enterprise are a series apart, with its own parts and numbers : its page is /enterprise/videos, and
 * no page of the course shows or counts one.
 */

const BY_SLUG = new Map(VIDEOS.map(video => [video.slug, video]));
const PLAYLIST_BY_SLUG = new Map(PLAYLISTS.map(list => [list.slug, list]));

export const START_PLAYLIST = 'start-here';
export const COURSE_PLAYLIST = 'complete-course';
export const UPGRADE_PLAYLIST = 'upgrade-from-v3';

export function findVideo(slug: string): VideoEntry | undefined {
    return BY_SLUG.get(slug);
}

export function findVideos(slugs: string[]): VideoEntry[] {
    return slugs.map(slug => BY_SLUG.get(slug)).filter((video): video is VideoEntry => !!video);
}

export function findPlaylist(slug: string): VideoPlaylist | undefined {
    return PLAYLIST_BY_SLUG.get(slug);
}

// ── The course ──

// A part of the course, with what its pages show : its playlist (name, icon, colour), its place, its videos
export interface CoursePartView {
    part: CoursePart;
    list: VideoPlaylist;
    index: number;          // 0 for the first part
    videos: VideoEntry[];
    first: number;          // number of its first video
    last: number;           // number of its last video
}

export const PARTS: CoursePartView[] = COURSE.map((part, index) => {
    const videos = findVideos(part.videos);
    const list = findPlaylist(part.playlist);
    if (!list) throw new Error(`No playlist ${part.playlist} for a part of the course`);
    return { part, list, index, videos, first: videos[0]?.number ?? 0, last: videos[videos.length - 1]?.number ?? 0 };
});

const PART_BY_PLAYLIST = new Map(PARTS.map(part => [part.list.slug, part]));

// Every video, in the order of its number
export const COURSE_VIDEOS: VideoEntry[] = PARTS.flatMap(part => part.videos);

// The part a playlist is, if it is one ("Start here" and the topics are ; the complete course and the upgrade are not)
export function partOfPlaylist(slug: string): CoursePartView | undefined {
    return PART_BY_PLAYLIST.get(slug);
}

// The part of a video
export function partOf(video: VideoEntry): CoursePartView | undefined {
    return PART_BY_PLAYLIST.get(video.playlist);
}

// ── The series of API Maker Enterprise ──

export interface EnterprisePartView {
    part: EnterprisePart;
    index: number;          // 0 for the first part
    videos: VideoEntry[];
}

export const ENTERPRISE_PARTS: EnterprisePartView[] = ENTERPRISE_COURSE.map((part, index) => ({ part, index, videos: findVideos(part.videos) }));

// Every video of the series, in the order of its number
export const ENTERPRISE_VIDEO_LIST: VideoEntry[] = ENTERPRISE_PARTS.flatMap(part => part.videos);

const ENTERPRISE_SLUGS = new Set(ENTERPRISE_VIDEO_LIST.map(video => video.slug));

export function isOfEnterprise(video: VideoEntry): boolean {
    return ENTERPRISE_SLUGS.has(video.slug);
}

// The video before and after this one in a list of videos (the course when none is given)
export function neighbours(slug: string, videos: VideoEntry[] = COURSE_VIDEOS): { prev?: VideoEntry; next?: VideoEntry } {
    const i = videos.findIndex(video => video.slug === slug);
    if (i < 0) return {};
    return { prev: videos[i - 1], next: videos[i + 1] };
}

/**
 * Where the visitor goes on in a list of videos (the course when none is given) : the one left half-way most lately (resume),
 * else the first one not finished after the one finished most lately, else the first one not finished. Nothing when every
 * video is finished. What was watched outside the list does not count.
 */
export function nextUp(all: VideoProgressMap, videos: VideoEntry[] = COURSE_VIDEOS): { video: VideoEntry; resume: boolean } | undefined {
    const latest = (kept: VideoEntry[]) => kept.slice().sort((a, b) => all[b.slug].at - all[a.slug].at)[0];
    const started = latest(videos.filter(({ slug }) => all[slug] && !all[slug].done && all[slug].t >= 5));
    if (started) return { video: started, resume: true };
    const finished = latest(videos.filter(({ slug }) => all[slug]?.done));
    const after = finished ? videos.indexOf(finished) + 1 : 0;
    const video = videos.slice(after).find(item => !all[item.slug]?.done) ?? videos.find(item => !all[item.slug]?.done);
    return video ? { video, resume: false } : undefined;
}

/**
 * Where the visitor came from, as the links of the video pages tell the next page (router state `amFrom`) : "hub" for
 * the page of all the videos, or the slug of a playlist. The page of a video shows its breadcrumb from it. A video of API Maker
 * Enterprise has one way only, from /enterprise : it says nothing.
 */
export const FROM_HUB = 'hub';
