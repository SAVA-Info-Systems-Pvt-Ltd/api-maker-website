// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoDetails } from '../../videos.types';

const DETAILS: VideoDetails = {
    learn: [
        "What a drop-in replacement for Supabase means: the app stays, the engine changes",
        "One command: npx api-maker supabase import --start",
        "What stays the same: the screens, the sign-in, the supabase-js library",
        "The tests, on Supabase first, then on API Maker",
        "Screens a second, restart and memory, side by side",
        "What you get on top: MySQL, MariaDB and MongoDB, your own APIs in TypeScript, a way back"
    ],
    chapters: [
        {
            t: 0,
            title: "Replace Supabase, keep the app"
        },
        {
            t: 13,
            title: "Atomic CRM"
        },
        {
            t: 27,
            title: "One command"
        },
        {
            t: 55,
            title: "Faster and lighter"
        },
        {
            t: 76,
            title: "More than a replacement"
        },
        {
            t: 91,
            title: "Try it with your app"
        }
    ],
    tags: [
        "Atomic CRM",
        "Atomic CRM self hosted",
        "Atomic CRM Supabase",
        "marmelab",
        "open source CRM",
        "self-hosted CRM",
        "Supabase alternative",
        "Supabase replacement",
        "drop-in replacement for Supabase",
        "open source Supabase alternative",
        "self-hosted Supabase",
        "migrate from Supabase",
        "supabase-js",
        "open source backend",
        "Supabase compatible"
    ],
    transcript: [
        {
            t: 0,
            title: "Replace Supabase, keep the app",
            text: "What if you could replace Supabase, and not touch your app? That is API Maker: an open source, drop-in replacement for Supabase. The app stays. Only the engine changes."
        },
        {
            t: 13,
            title: "Atomic CRM",
            text: "Take a real app. Atomic CRM, an open source CRM, built on Supabase. It needs sign-in, data, files, and functions. API Maker answers the same calls."
        },
        {
            t: 27,
            title: "One command",
            text: "We ran one command. It reads the whole project: tables, security rules, functions, and emails. In less than twenty seconds, API Maker was running. And the code we changed? Zero lines. The same screens. The same sign-in. Even the same Supabase library. Does it still work? More than six hundred tests: on Supabase first, then on API Maker. Not one failed."
        },
        {
            t: 56,
            title: "Faster and lighter",
            text: "And it is faster. On the same small server, it showed more screens every second. One contact: more than twice as many. The companies: almost twice as many. After a restart, API Maker answered in under a second. Supabase took about ten. And the server used less memory."
        },
        {
            t: 77,
            title: "More than a replacement",
            text: "And you get more. APIs for MySQL, MariaDB and MongoDB too. Your own APIs, in TypeScript. One program to run, next to PostgreSQL and Redis. And one command to go back, if you change your mind."
        },
        {
            t: 92,
            title: "Try it with your app",
            text: "Now try it with your own Supabase app. One command. Every step is on apimaker.dev. API Maker. Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
