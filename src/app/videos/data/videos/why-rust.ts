// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoEntry } from '../../videos.types';

export const V_WHY_RUST: VideoEntry = {
    slug: "why-rust",
    key: "53_why_rust",
    youtubeId: "Ew1vr_rujws",
    title: "Why Rust: API Maker Load-Tested Live on a $5 Server",
    label: "Why Rust",
    number: 43,
    seconds: 325,
    uploaded: "2026-12-21T03:55:06.896Z",
    hook: "API Maker is written in Rust. Put it on the smallest server Linode sells, five dollars a month, and load it live: 1,900 requests a second from MongoDB, 9,100 from the cache, memory flat at about 51 MB, and a restart in about a tenth of a second.",
    chapters: 12,
    playlist: "performance",
    playlists: [
        "complete-course",
        "performance"
    ],
    docs: {
        label: "Benchmarks",
        url: "https://docs.apimaker.dev/v4/docs/benchmarks/index.html"
    },
    site: {
        label: "Benchmarks",
        url: "/benchmarks"
    },
    related: [
        "full-demo"
    ]
};
