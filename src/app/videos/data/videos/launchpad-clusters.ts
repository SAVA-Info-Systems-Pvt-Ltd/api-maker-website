// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoEntry } from '../../videos.types';

export const V_LAUNCHPAD_CLUSTERS: VideoEntry = {
    slug: "launchpad-clusters",
    key: "59_cloud_run_clusters",
    youtubeId: "zrWS5xbemBo",
    title: "Design Clusters on a Canvas: Replica Sets, Galera, Gateways and HTTPS",
    label: "Clusters",
    number: 73,
    seconds: 488,
    uploaded: "2026-12-21T04:00:47.133Z",
    hook: "Design a cluster on a canvas: API Maker on several servers behind a gateway, databases clustered over the servers you pick, a MongoDB replica set, MariaDB as a Galera cluster, Caddy, Ferron or Pingap as reverse proxies with their own domains and Let's Encrypt certificates, and every rule checked before anything is deployed.",
    chapters: 13,
    playlist: "launchpad",
    playlists: [
        "complete-course",
        "launchpad"
    ],
    docs: {
        label: "Run on your computer",
        url: "https://docs.apimaker.dev/v4/docs/getting-started/local-run.html"
    },
    site: {
        label: "Clustered data architecture",
        url: "/architectures/clustered-data"
    },
    related: [
        "scale-out"
    ]
};
