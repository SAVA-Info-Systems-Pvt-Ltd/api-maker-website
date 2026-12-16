// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoEntry } from '../../videos.types';

export const V_BUILT_IN_WEB_SERVER: VideoEntry = {
    slug: "built-in-web-server",
    key: "83_built_in_web_server",
    youtubeId: "4n_pd0Oo0hM",
    title: "HTTPS Without Caddy or Nginx: The Built-in Web Server of API Maker",
    label: "Built in",
    number: 18,
    seconds: 915,
    uploaded: "2026-12-11T04:33:08.568Z",
    hook: "API Maker serves HTTPS itself, with no reverse proxy in front: each connection is decided once and goes straight to the API code, kernel TLS does the encryption on Linux, and certificates from Let's Encrypt renew by themselves and are shared by every server. Set it up on the Web Server page of the admin panel, the installer or API Maker Launchpad.",
    chapters: 12,
    playlist: "operations",
    playlists: [],
    docs: {
        label: "Built-in web server",
        url: "https://docs.apimaker.dev/v4/docs/features/built-in-web-server.html"
    },
    site: {
        label: "Built-in web server",
        url: "/enterprise#web-server"
    },
    related: []
};
