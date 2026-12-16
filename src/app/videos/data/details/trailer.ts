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
        "Rust backend"
    ],
    transcript: [
        {
            t: 0,
            text: "Months of backend work. What if it took minutes? Connect any of six databases, and every table answers APIs. Tables designed for six engines, the SQL written for you. One call, six databases, one answer. Your logic, in eight languages, typed from your schemas. A security report finds the holes, and fixes them. Realtime, built in. Over a hundred milliseconds, from the database. Then a few, from the cache. Websites too, rendered on the server."
        },
        {
            t: 66,
            text: "All of it on a Rust core : over two thousand requests per second, on a five dollar server. API Maker. Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
