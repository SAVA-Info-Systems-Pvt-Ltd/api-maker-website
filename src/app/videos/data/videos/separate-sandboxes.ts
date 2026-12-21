// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoEntry } from '../../videos.types';

export const V_SEPARATE_SANDBOXES: VideoEntry = {
    slug: "separate-sandboxes",
    key: "74_separate_sandboxes",
    youtubeId: "TXlbiN9J1jA",
    title: "Separate Sandboxes for Heavy APIs: Bun, Sandbox Count and Restarts",
    label: "Heavy APIs",
    number: 31,
    seconds: 513,
    uploaded: "2026-12-21T03:47:59.855Z",
    hook: "Give a heavy API sandboxes of its own: its runtime (Bun or Node.js), its packages, its sandbox count and a restart timer, shared by every API of the group. See what a save refuses, how calls take turns or meet the oldest sandbox with x-am-run-in-sandbox, restarts which drop no call, and npm packages for code on the native process.",
    chapters: 10,
    playlist: "custom-apis",
    playlists: [
        "complete-course",
        "custom-apis",
        "production"
    ],
    docs: {
        label: "Custom API settings: separate sandbox",
        url: "https://docs.apimaker.dev/v4/docs/settings/customApiSettings.html#separate-sandbox"
    },
    site: {
        label: "Sandboxes",
        url: "/secure-sandbox"
    },
    related: [
        "sandboxes-and-runtimes",
        "custom-api-gems",
        "utility-classes-and-initializers"
    ]
};
