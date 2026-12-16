// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoEntry } from '../../videos.types';

export const V_SCALE_OUT: VideoEntry = {
    slug: "scale-out",
    key: "73_scale_out",
    youtubeId: "Y7a77DVLyF4",
    title: "Scale Out a Backend: Many API Maker Servers Behind One Load Balancer",
    label: "Scale out",
    number: 47,
    seconds: 416,
    uploaded: "2026-12-11T00:40:52.531Z",
    hook: "Two API Maker servers on the same MongoDB and Redis, behind Caddy: any server answers any call, a save is live on every server at once, WebSocket clients are told whichever server holds them, each scheduler runs once, and a server which stops hands over its clients and schedulers. Shown live, with two servers.",
    chapters: 12,
    playlist: "performance",
    playlists: [
        "complete-course",
        "performance",
        "production"
    ],
    docs: {
        label: "Scale to N users: one server or many",
        url: "https://docs.apimaker.dev/v4/docs/benchmarks/websockets/scaling.html"
    },
    site: {
        label: "Load balanced architecture",
        url: "/architectures/load-balanced"
    },
    related: [
        "install-on-ubuntu",
        "websockets",
        "schedulers",
        "upgrade-every-server"
    ]
};
