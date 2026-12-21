// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoDetails } from '../../videos.types';

const DETAILS: VideoDetails = {
    learn: [],
    chapters: [],
    tags: [
        "API Maker trailer",
        "backend engine",
        "backend framework",
        "REST API generator",
        "API from database",
        "instant REST API",
        "MongoDB API",
        "PostgreSQL API",
        "Rust backend",
        "open source backend"
    ],
    transcript: [
        {
            t: 0,
            text: "Months of backend work. What if it took minutes? Connect PostgreSQL, MySQL, MariaDB, or MongoDB, and every table answers APIs. Design your tables, and the SQL is written for you. Your logic, in TypeScript or JavaScript, typed from your schemas. A security report finds the holes, and fixes them. Realtime, built in. Over a hundred milliseconds, from the database. Then a few, from the cache. Websites too, rendered on the server."
        },
        {
            t: 66,
            text: "All of it on a Rust core, free and open source, on your own server. API Maker. Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
