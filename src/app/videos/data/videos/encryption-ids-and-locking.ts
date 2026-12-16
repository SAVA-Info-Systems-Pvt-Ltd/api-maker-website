// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoEntry } from '../../videos.types';

export const V_ENCRYPTION_IDS_AND_LOCKING: VideoEntry = {
    slug: "encryption-ids-and-locking",
    key: "04_data_safety",
    youtubeId: "N809DG-NmUs",
    title: "Encrypted and Hashed Fields, Auto Increment and Optimistic Locking",
    label: "Data safety",
    number: 14,
    seconds: 403,
    uploaded: "2026-12-09T09:02:41.358Z",
    hook: "Encryption, hashing, auto increment numbers, generated ids and updates that never erase each other: in API Maker each one is a key in the schema of a table, on MongoDB as on SQL. See what the database really holds, how your code reads it back with the secret, and how a stale update is refused.",
    chapters: 10,
    playlist: "databases",
    playlists: [
        "complete-course",
        "databases"
    ],
    docs: {
        label: "Optimistic concurrency control",
        url: "https://docs.apimaker.dev/v4/docs/features/optimistic-concurrency-control.html"
    },
    site: {
        label: "Schema & Validation",
        url: "/schema-validation"
    },
    related: []
};
