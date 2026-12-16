// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoEntry } from '../../videos.types';

export const V_SCHEDULERS_EVERY_SERVER_AND_LOCKS: VideoEntry = {
    slug: "schedulers-every-server-and-locks",
    key: "77_parallel_schedulers_locks",
    youtubeId: "MWbCE9P1nno",
    title: "Schedulers on Every Server and Distributed Locks with Redis",
    label: "Schedulers",
    number: 35,
    seconds: 403,
    uploaded: "2026-12-11T02:16:39.114Z",
    hook: "Run a scheduler on every server, or in every runner of every server, and share the work between the runs with g.req.scheduler. Then keep each piece of work to one run with g.sys.system.getLock and releaseLock: an invoice sent once across two servers, three payments at a time, holds that end by themselves, in all eight languages.",
    chapters: 10,
    playlist: "realtime",
    playlists: [
        "complete-course",
        "realtime"
    ],
    docs: {
        label: "Locks",
        url: "https://docs.apimaker.dev/v4/docs/features/locks.html"
    },
    site: {
        label: "Schedulers",
        url: "/schedule"
    },
    related: [
        "schedulers",
        "scale-out",
        "sandboxes-and-runtimes"
    ]
};
