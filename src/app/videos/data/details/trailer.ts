// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoDetails } from '../../videos.types';

const DETAILS: VideoDetails = {
    learn: [],
    chapters: [],
    tags: [
        "open source backend",
        "Supabase alternative",
        "self-hosted backend",
        "Rust backend",
        "REST API generator",
        "API from database",
        "instant REST API",
        "PostgreSQL API",
        "MongoDB API"
    ],
    transcript: [
        {
            t: 0,
            text: "Every app needs a backend. APIs, sign-in, files, live updates, scheduled jobs. What if one program did it all? Connect PostgreSQL, MySQL, MariaDB, or MongoDB, and every table answers secure REST APIs. One call brings back related data, with no code. Design a table in a few clicks, and the SQL is written for you. See how all your data connects. Your own logic, in TypeScript or JavaScript. The editor knows your database."
        },
        {
            t: 35,
            text: "Save, and it is live. A security report finds who can read other people's rows, and fixes it. Live updates. Fast caching. Even websites. All built in. Coming from Supabase? Keep your app, change one import, and run it on your own server. One program, written in Rust. Free and open source, on your own server. API Maker. Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
