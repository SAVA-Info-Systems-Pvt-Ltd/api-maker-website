// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoEntry } from '../../videos.types';

export const V_DATABASE_NAME_MASKING: VideoEntry = {
    slug: "database-name-masking",
    key: "35_database_name_masking",
    youtubeId: "vZTBnSpeN_M",
    title: "Database Name Masking: One Name in Code, Any Database per Developer",
    label: "Masking",
    number: 12,
    seconds: 233,
    uploaded: "2026-12-10T13:29:45.366Z",
    hook: "Your code names the production database, while your laptop, your staging server and your teammates have other copies. Database name masking keeps one name in the code and lets each account map it to another database: the same address, every API following the mask, and nothing committed to Git.",
    chapters: 10,
    playlist: "data",
    playlists: [],
    docs: {
        label: "Mask database names",
        url: "https://docs.apimaker.dev/v4/docs/features/team-work.html#mask-database-names"
    },
    site: {
        label: "Database name masking",
        url: "/enterprise#database-masking"
    },
    related: []
};
