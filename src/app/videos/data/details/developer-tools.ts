// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoDetails } from '../../videos.types';

const DETAILS: VideoDetails = {
    learn: [
        "Swagger documents, tried for real",
        "The Redis Dashboard",
        "Generated Interfaces",
        "The keys of the panel",
        "The docs in your language, and the cheat sheet"
    ],
    chapters: [
        {
            t: 0,
            title: "Intro"
        },
        {
            t: 13,
            title: "The usual way"
        },
        {
            t: 39,
            title: "Swagger documents"
        },
        {
            t: 69,
            title: "The Redis Dashboard"
        },
        {
            t: 102,
            title: "Generated Interfaces"
        },
        {
            t: 126,
            title: "The keys of the panel"
        },
        {
            t: 181,
            title: "The docs, in your language"
        },
        {
            t: 242,
            title: "Built on standards"
        },
        {
            t: 255,
            title: "Recap"
        }
    ],
    tags: [
        "developer tools",
        "Swagger UI",
        "Redis GUI",
        "TypeScript interfaces",
        "keyboard shortcuts",
        "developer productivity"
    ],
    transcript: [
        {
            t: 0,
            title: "Intro",
            text: "Some small tools save hours. Documents of your APIs, the cache in plain view, rows with types, and the keys of the panel. In this video, we look at the developer tools of API Maker."
        },
        {
            t: 14,
            title: "The usual way",
            text: "Hours usually go to writing API documents by hand for each partner, and signing in to a server to read a cache. With API Maker, Swagger documents come from the APIs themselves, and the panel shows the cache, the types, and the keys. In this video: Swagger documents, the Redis Dashboard, Generated Interfaces, the keys of the panel, and the docs, in your language."
        },
        {
            t: 40,
            title: "Swagger documents",
            text: "Open Swagger Docs, the page of the menu. Use the address of the documents of one API user, here Support Desk. You see its APIs: only the three its group opens. Click Authorize, with a token of Support Desk. Then, open the support tickets. Pick Get all, Try it out, and Execute. It is a real call to the server, with its real answer."
        },
        {
            t: 70,
            title: "The Redis Dashboard",
            text: "Open the Redis Dashboard. It shows the keys of the Redis cache as a tree. Click Expand All. Here is the kept answer of Sales By Status: its value, and the seconds it has left. Click Add New Key. Name it calmhome colon banner, for three hundred seconds, with a value in JSON. Save it. In the tree, it is counting down. Click Delete, and yes. It is gone."
        },
        {
            t: 103,
            title: "Generated Interfaces",
            text: "Open Generated Interfaces. db-interfaces gives types to the rows of every table of the account, from its schemas. Here is mysql, sales, orders. Here is mongodb, catalog, products, with its arrays and objects inside. And types holds every call of g. Download them for an app, a test, or an AI assistant."
        },
        {
            t: 131,
            title: "The keys of the panel",
            text: "Command K opens any page of the panel. Type redis, and press Enter. Back in API Testing, pick Custom APIs, Cart Quote, and its code. Put the cursor in place. Command I opens Insert Code. It shows the docs, and any block of code in them goes in at the cursor. Close it. The editor can fill the page, and Escape brings it back. Here are the keys in one place."
        },
        {
            t: 165,
            text: "Command K opens pages. Command S saves the code on the screen. Command E runs it. Command I inserts code. Command B renames the browser tab. And in the Log Explorer, slash searches, and R refreshes."
        },
        {
            t: 181,
            title: "The docs, in your language",
            text: "The docs give every example in the eight languages of API Maker. Here is Get all, with g.sys.db calls. Pick Python once, and every example of the page follows. The next one too, and the one after. Open Master save. Python is already picked. The choice follows you on every page, and into every open tab of the docs. Under Getting started, open the cheat sheet. It is one page to keep next to your editor."
        },
        {
            t: 213,
            text: "It has the address of every kind of API, and every operation. It has every header and its values, the query params, the schema, and the global object g, in the language you picked. Copy as Markdown gives the whole page to an AI assistant. Good to know. Encrypt Strings. Auto Increments. Native Process Logs."
        },
        {
            t: 242,
            title: "Built on standards",
            text: "Documents are made from the APIs themselves, for each API user. And rows get types from the schemas, so an AI assistant writes against the real names of the columns."
        },
        {
            t: 255,
            title: "Recap",
            text: "To sum up. Swagger documents, tried for real. The Redis Dashboard. Generated Interfaces. The keys of the panel. And the docs, in your language. API Maker. Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
