// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoDetails } from '../../videos.types';

const DETAILS: VideoDetails = {
    learn: [
        "One canvas, two people, live: first on Supabase, then on API Maker",
        "What Grida asks of its backend: live cursors, forms, files, a search with pgvector",
        "One command: npx api-maker supabase import --start",
        "The change in the code: 24 import lines, or none with supabase-js",
        "Grida's own tests, on Supabase first, then on API Maker",
        "What you get on top: MySQL, MariaDB and MongoDB, cached answers, your own APIs in TypeScript",
        "Screens a second, restart and memory, side by side"
    ],
    chapters: [
        {
            t: 0,
            title: "One canvas, another engine"
        },
        {
            t: 14,
            title: "What Grida asks for"
        },
        {
            t: 26,
            title: "One command"
        },
        {
            t: 54,
            title: "More than a replacement"
        },
        {
            t: 66,
            title: "Faster and lighter"
        },
        {
            t: 86,
            title: "Try it with your app"
        }
    ],
    tags: [
        "Grida",
        "Grida self hosted",
        "Grida Supabase",
        "open source design tool",
        "open source canvas",
        "open source form builder",
        "Supabase alternative",
        "Supabase replacement",
        "drop-in replacement for Supabase",
        "open source Supabase alternative",
        "self-hosted Supabase",
        "migrate from Supabase",
        "supabase-js",
        "Supabase Realtime",
        "pgvector",
        "Supabase compatible"
    ],
    transcript: [
        {
            t: 0,
            title: "One canvas, another engine",
            text: "This is Grida, an open source design canvas. Two people on one poster, live. Under it runs Supabase. Now watch: API Maker takes its place. And Grida does not even notice."
        },
        {
            t: 14,
            title: "What Grida asks for",
            text: "That is a drop-in replacement. Live cursors, forms, files, even a search for pictures which look alike: API Maker answers the same calls as Supabase."
        },
        {
            t: 26,
            title: "One command",
            text: "The move is one command. Tables, security rules, buckets: all of it. In less than thirty seconds, API Maker was running. And the code? Twenty-four import lines change, only the name of the library. Or keep the Supabase library, and change nothing. Does it still work? We ran Grida's own tests, on both. We opened its pages, on both. Nothing failed."
        },
        {
            t: 54,
            title: "More than a replacement",
            text: "And you get more. APIs for MySQL, MariaDB and MongoDB. Cached answers. Your own APIs, in TypeScript. And one program to run."
        },
        {
            t: 66,
            title: "Faster and lighter",
            text: "And it is faster. Two equal small servers, the same studio. No screen was slower, most were faster. The library of pictures: over ten times as often. After a restart, it answered in under a second. And at rest, the server used over forty percent less memory."
        },
        {
            t: 87,
            title: "Try it with your app",
            text: "Try it with your own Supabase app. One command to move, and one to go back. Every step is on apimaker.dev. API Maker. Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
