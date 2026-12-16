// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoEntry } from '../../videos.types';

export const V_AUTOMATIC_BACKUP: VideoEntry = {
    slug: "automatic-backup",
    key: "80_automatic_backup",
    youtubeId: "oIGSj4XEY8A",
    title: "Automatic Database Backups to S3, Encrypted, Restored Table by Table",
    label: "Every night",
    number: 14,
    seconds: 411,
    uploaded: "2026-12-11T02:16:39.449Z",
    hook: "Back up MongoDB, PostgreSQL, MySQL, MariaDB, SQL Server and Oracle on schedules into Amazon S3, Cloudflare R2, Backblaze B2 or any store which speaks S3 from the API Maker admin panel: encrypted, kept by your rules, and restored table by table.",
    chapters: 10,
    playlist: "data",
    playlists: [],
    docs: {
        label: "Automatic Backup",
        url: "https://docs.apimaker.dev/v4/docs/features/automatic-backups.html"
    },
    site: {
        label: "Automatic Backup",
        url: "/automatic-backups"
    },
    related: [
        "import-export",
        "analytics-and-monitoring"
    ]
};
