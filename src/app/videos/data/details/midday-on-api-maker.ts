// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoDetails } from '../../videos.types';

const DETAILS: VideoDetails = {
    learn: [
        "What Midday is, and what it asks of Supabase",
        "Why a small self-hosted server wants less memory",
        "How API Maker answers the same Supabase APIs: Auth, Data API, Storage, Realtime",
        "Step 1: one command, npx api-maker supabase import",
        "Step 2: the one line of Midday that changed",
        "Steps 3 and 4: 1,389 tests, then a real person in the browser",
        "The results: answers a second, memory, restarts, live updates"
    ],
    chapters: [
        {
            t: 0,
            title: "Intro"
        },
        {
            t: 14,
            title: "Meet Midday"
        },
        {
            t: 31,
            title: "The wish"
        },
        {
            t: 51,
            title: "The idea"
        },
        {
            t: 72,
            title: "Step 1 · One command"
        },
        {
            t: 92,
            title: "Step 2 · One line"
        },
        {
            t: 112,
            title: "Step 3 · The tests"
        },
        {
            t: 132,
            title: "Step 4 · A real person"
        },
        {
            t: 151,
            title: "Is it faster?"
        },
        {
            t: 191,
            title: "Memory"
        },
        {
            t: 214,
            title: "Restarts, live updates"
        },
        {
            t: 235,
            title: "Recap"
        },
        {
            t: 249,
            title: "Your turn"
        }
    ],
    tags: [
        "Supabase alternative",
        "self-hosted Supabase",
        "Midday",
        "self-host Midday",
        "open source finance app",
        "supabase-js",
        "Supabase compatible",
        "open source Supabase alternative",
        "PostgreSQL backend",
        "row level security",
        "open source backend",
        "API benchmark"
    ],
    transcript: [
        {
            t: 0,
            title: "Intro",
            text: "Midday is an open source finance app, built on Supabase. We ran it on API Maker instead. One line of code changed. Every test passed. And it got faster. Here is the story, step by step."
        },
        {
            t: 15,
            title: "Meet Midday",
            text: "Meet Midday. It helps freelancers and small companies run their money: invoices, time tracking, receipts, and a vault for their files. Under the hood, it leans on Supabase for sign-in, files, live updates and data."
        },
        {
            t: 31,
            title: "The wish",
            text: "Now picture this. You want to run Midday yourself, on a small server you pay for. Self-hosted Supabase is a set of services, each one in its own container. Every one of them holds memory, even when nobody is using the app. So the question is simple: can the same app run on less?"
        },
        {
            t: 52,
            title: "The idea",
            text: "That is where API Maker comes in. It is one program, written in Rust. It answers the same APIs Midday already calls: Auth for sign-in, the Data API, Storage for files, and Realtime for live updates. Midday keeps its Supabase client. It simply points it at API Maker."
        },
        {
            t: 72,
            title: "Step 1 · One command",
            text: "Step one. In the folder of the Supabase project, run one command. API Maker reads the whole project: the tables, the security rules, the functions, and the files. It makes its own database, copies the files, and starts. A few seconds later, every part of the project was working."
        },
        {
            t: 92,
            title: "Step 2 · One line",
            text: "Step two. Point the settings of Midday at API Maker: one address, and two keys. Then, one line of code. Midday sent its uploads to a fixed supabase.co address. The new line reads the address from the settings, so it still works on Supabase too. That is the only change, in the whole app."
        },
        {
            t: 113,
            title: "Step 3 · The tests",
            text: "Step three: trust, but check. The own tests of Midday, the end to end tests of its API, and every call it makes to Supabase, compared answer by answer. Over a thousand tests ran on Supabase first, then on API Maker. Not a single one failed."
        },
        {
            t: 133,
            title: "Step 4 · A real person",
            text: "Step four: use it like a real person would. Sign in with a code sent by email. Finish the onboarding. Drop a PDF into the vault. Change the title of a document, and the vault updates live. The same app, the same screens, a different engine underneath."
        },
        {
            t: 152,
            title: "Is it faster?",
            text: "Then came the big question: is it faster? We took one small virtual machine, with two CPUs and four gigabytes of memory. Supabase first, then API Maker, each one alone on it, with the same rows, and the same calls Midday makes. Here are calls Midday makes all day long. A person and their team: about twice as many answers every second. The newest transactions: more than twice. The bank sync: over six times."
        },
        {
            t: 184,
            text: "A file from the vault: close to four times. API Maker answered more, on every single call we measured."
        },
        {
            t: 192,
            title: "Memory",
            text: "Speed is half the story. The other half is memory. At rest, the whole machine used about half the memory with API Maker. Supabase ran seven containers. API Maker ran as one program, with PostgreSQL and Redis beside it. Less memory means a smaller server, and a smaller bill, every month."
        },
        {
            t: 214,
            title: "Restarts, live updates",
            text: "Two more things. After a restart, API Maker was answering again in under a second. Supabase took about ten. And live updates: fifty open pages, five thousand changes to deliver. API Maker delivered every one of them. Self-hosted Supabase, with its default limits, dropped some."
        },
        {
            t: 235,
            title: "Recap",
            text: "So, here is the story in short. One command for the project. One line of code. Every test passed. Faster on every call, with about half the memory. And all of it, open source."
        },
        {
            t: 249,
            title: "Your turn",
            text: "Have an app on Supabase? Try the same command on your own project. Every number, and every step of this story, is on apimaker.dev. API Maker. Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
