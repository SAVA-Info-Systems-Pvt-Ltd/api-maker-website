// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoEntry } from '../../videos.types';

export const V_ENGINE_WEBHOOKS: VideoEntry = {
    slug: "engine-webhooks",
    key: "82_engine_webhooks",
    youtubeId: "_k2NKBumd4k",
    title: "Upgrade or Downgrade API Maker From Your Pipeline With One Call",
    label: "One call",
    number: 62,
    seconds: 351,
    uploaded: "2026-12-11T02:42:23.473Z",
    hook: "An engine webhook installs a version of API Maker on every server with one call from your CI: answered at once, followed with a second call, and rolled back by itself when the new version can not start. It stays on your server, out of git.",
    chapters: 10,
    playlist: "production",
    playlists: [
        "complete-course",
        "production"
    ],
    docs: {
        label: "Upgrade or downgrade by API",
        url: "https://docs.apimaker.dev/v4/docs/features/deploy-api-maker.html#upgrade-by-api"
    },
    site: {
        label: "Git Deployment",
        url: "/git-deployment"
    },
    related: [
        "upgrade-every-server",
        "git-integration",
        "scale-out",
        "install-on-ubuntu"
    ]
};
