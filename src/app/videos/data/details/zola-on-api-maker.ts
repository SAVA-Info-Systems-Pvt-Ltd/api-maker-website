// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoDetails } from '../../videos.types';

const DETAILS: VideoDetails = {
    learn: [
        "One conversation: the first question on Supabase, the second one on API Maker",
        "What Zola asks of its backend: guests, pictures, projects, shared chats",
        "One command: npx api-maker supabase import --start",
        "The change in the code: 9 import lines, or none with supabase-js",
        "Why one page of Zola asks 53 questions, and how they stay inside your app",
        "What you get on top: MySQL, MariaDB and MongoDB, cached answers, your own APIs in TypeScript",
        "Pages a second, memory and restart, side by side"
    ],
    chapters: [
        {
            t: 0,
            title: "One chat, another engine"
        },
        {
            t: 24,
            title: "One command"
        },
        {
            t: 54,
            title: "More than a replacement"
        },
        {
            t: 64,
            title: "Fifty-three questions"
        },
        {
            t: 78,
            title: "Faster and lighter"
        },
        {
            t: 94,
            title: "Try it with your app"
        }
    ],
    tags: [
        "Zola",
        "Zola AI chat",
        "Zola self hosted",
        "open source AI chat",
        "self-hosted AI chat",
        "open source ChatGPT alternative",
        "Ollama chat UI",
        "Supabase alternative",
        "Supabase replacement",
        "drop-in replacement for Supabase",
        "open source Supabase alternative",
        "self-hosted Supabase",
        "migrate from Supabase",
        "supabase-js",
        "Supabase Next.js",
        "Supabase compatible"
    ],
    transcript: [
        {
            t: 0,
            title: "One chat, another engine",
            text: "This is Zola, an open source AI chat. You ask, and the answer comes word by word. Supabase keeps every chat. Now watch: API Maker takes its place. And the chat simply goes on. That is a drop-in replacement. Guests, pictures, projects, chats you share: API Maker answers the same calls as Supabase."
        },
        {
            t: 25,
            title: "One command",
            text: "The move is one command. Tables, security rules, buckets: all of it. In less than twenty seconds, API Maker was running. And the code? Nine import lines change, only the name of the library. Or keep the Supabase library, and change no code at all. Does it still work? We ran Zola's own functions, on both. We opened its pages, and did what people do with it. Nothing failed."
        },
        {
            t: 54,
            title: "More than a replacement",
            text: "And you get more. APIs for MySQL, MariaDB and MongoDB. Cached answers. Your own APIs, in TypeScript. And one program to run."
        },
        {
            t: 65,
            title: "Fifty-three questions",
            text: "Here is a surprise. For one page, Zola asks its backend fifty-three questions. Most are the same: who is signed in? API Maker can run inside Zola, so they never leave it."
        },
        {
            t: 78,
            title: "Faster and lighter",
            text: "And it is fast. Two equal small servers, the same chats. Zola's pages: over four times as many each second. Questions and answers: over four times, too. And at rest, over forty percent less memory."
        },
        {
            t: 94,
            title: "Try it with your app",
            text: "Try it with your own Supabase app. One command to move, and one to go back. Every step is on apimaker.dev. API Maker. Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
