// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoEntry } from '../../videos.types';

export const V_AUTOMATIC_CACHING: VideoEntry = {
    slug: "automatic-caching",
    key: "29_automatic_caching",
    youtubeId: "jqHdEEzpuVQ",
    title: "Automatic API Caching with Redis: One Setting, Under a Millisecond",
    label: "Caching",
    number: 42,
    seconds: 333,
    uploaded: "2026-12-10T07:50:03.368Z",
    hook: "Some reads make the database do the same work again and again. One setting keeps their answers in Redis, a write drops them on its own, and a read of a table of a million rows answers in under a millisecond. See the cache key, resets from code and headers, and caching for custom APIs.",
    chapters: 11,
    playlist: "performance",
    playlists: [
        "complete-course",
        "performance"
    ],
    docs: {
        label: "Automatic caching",
        url: "https://docs.apimaker.dev/v4/docs/features/automatic-caching.html"
    },
    site: {
        label: "Automatic Caching",
        url: "/automatic-caching"
    },
    related: []
};
