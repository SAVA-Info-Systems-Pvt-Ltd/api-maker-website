// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoDetails } from '../../videos.types';

const DETAILS: VideoDetails = {
    learn: [
        "Sign in, and read the welcome dashboard",
        "Search pages by what they do",
        "The menus of the top bar, always in the same order",
        "Open any page from anywhere with Command K",
        "The user menu and the tools of the top bar",
        "Light or dark, and the three kinds of users"
    ],
    chapters: [
        {
            t: 0,
            title: "Intro"
        },
        {
            t: 12,
            title: "One panel instead of many tools"
        },
        {
            t: 40,
            title: "Sign in"
        },
        {
            t: 62,
            title: "Welcome dashboard"
        },
        {
            t: 86,
            title: "Search"
        },
        {
            t: 104,
            title: "Menus"
        },
        {
            t: 120,
            title: "Command palette"
        },
        {
            t: 139,
            title: "User menu"
        },
        {
            t: 163,
            title: "Tools"
        },
        {
            t: 189,
            title: "Theme"
        },
        {
            t: 201,
            title: "Roles"
        },
        {
            t: 225,
            title: "Recap"
        }
    ],
    tags: [
        "API Maker admin panel",
        "API Maker tutorial",
        "backend admin panel",
        "API management dashboard",
        "command palette",
        "getting started with API Maker"
    ],
    transcript: [
        {
            t: 0,
            title: "Intro",
            text: "API Maker puts your whole backend in one place: one admin panel. In this video, you will see where everything is. You will also learn how to open any page with two keys."
        },
        {
            t: 12,
            title: "One panel instead of many tools",
            text: "Most backend teams use many tools. A database tool for each database. A tool to test APIs. A server for timed jobs. A tool to read logs. And a safe place for secrets. Each tool has its own login, and its own way of working. API Maker puts all of it into one panel, with one search, and one set of rules for who can see what."
        },
        {
            t: 40,
            title: "Sign in",
            text: "Everything starts at the login page. The server draws the captcha, and each captcha picture works for one try only. Every request of the panel, even this sign in, goes through its own encrypted channel. And when your root user turns on two step login, the second code is asked right here, for every account."
        },
        {
            t: 62,
            title: "Welcome dashboard",
            text: "After you sign in, you see the welcome dashboard. Every page of API Maker is in one of four panels. APIs and Logic has your APIs, events, jobs, and tests. Security has access rules, secrets, and checks. Database has schemas, indexes, and migrations. And Operations has monitoring, logs, and deployment."
        },
        {
            t: 87,
            title: "Search",
            text: "You do not need to remember where a page is. Just start typing on the dashboard. Pages match by what they do, not only by their names. So the word cron finds Schedulers. Press Escape to clear the search, or Enter to open the page."
        },
        {
            t: 104,
            title: "Menus",
            text: "Now open any page, for example Instance API. The four panels are now the four menus at the top. Each menu shows the same tiles, in the same order. So what you learned on the dashboard works everywhere. Press Escape to close it."
        },
        {
            t: 121,
            title: "Command palette",
            text: "From any page, press Command K. On Windows and Linux, press Control K. Type index, and press Enter. Now you are on Index Maker. The dashboard, the menus, and this search all use one list. So a page is always in the same place."
        },
        {
            t: 140,
            title: "User menu",
            text: "Your account is in the user menu, at the top right. Here you edit your profile, and set up two step login under My Security. You can also turn on breakpoint debugging for your code. And you can make the token for the local client, which syncs your code with your own editor. User Info shows your API path, your Git repository, and the database names you use on this server."
        },
        {
            t: 167,
            title: "Tools",
            text: "The top bar also has your tools. Docs and Learning opens the docs and the video lessons. Console Logs View shows what your code prints. It updates every few seconds while you test. And when a Git pull brings database migrations that did not run yet, a red icon shows up right here. Click it to run them."
        },
        {
            t: 189,
            title: "Theme",
            text: "Do you like a light screen? One click changes the whole panel, code editors too. One more click brings the dark theme back. This browser remembers your choice."
        },
        {
            t: 202,
            title: "Roles",
            text: "API Maker has three kinds of users. The root user runs the whole installation. It makes the admin accounts, and sets the rules for every server. An admin owns an account, with its databases, APIs, and secrets. And each developer gets their own workspace, made by the admin. Each user sees only the menus they need."
        },
        {
            t: 225,
            title: "Recap",
            text: "So that is the map. Four panels, and one search. Menus that keep the same order. Command K, from any page. Your account and your tools, at the top right. API Maker. Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
