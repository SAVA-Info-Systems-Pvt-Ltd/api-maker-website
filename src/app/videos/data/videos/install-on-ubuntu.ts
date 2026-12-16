// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoEntry } from '../../videos.types';

export const V_INSTALL_ON_UBUNTU: VideoEntry = {
    slug: "install-on-ubuntu",
    key: "61_install_on_server",
    youtubeId: "C8NO8yrG8fw",
    title: "Install API Maker v4 on Ubuntu with One Command",
    label: "Install",
    number: 6,
    seconds: 282,
    uploaded: "2026-12-11T10:49:16.756Z",
    hook: "One command on a fresh Ubuntu server installs API Maker version four, without a single question: Docker for the sandboxes of your code, Redis, the Oracle client, API Maker run by systemd, and its own web server in front, with HTTPS. Its settings are variables of the environment; upgrades come from the admin panel; more servers come from API Maker Launchpad.",
    chapters: 8,
    playlist: "start-here",
    playlists: [
        "start-here",
        "complete-course",
        "production",
        "upgrade-from-v3"
    ],
    docs: {
        label: "Install on a server",
        url: "https://docs.apimaker.dev/v4/docs/getting-started/install-on-server.html"
    },
    site: {
        label: "Single server architecture",
        url: "/architectures/single-server"
    },
    related: [
        "upgrade-every-server",
        "scale-out",
        "upgrade-from-v3"
    ]
};
