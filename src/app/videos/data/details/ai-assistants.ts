// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoDetails } from '../../videos.types';

const DETAILS: VideoDetails = {
    learn: [
        "Docs for AI assistants, as Markdown, in ChatGPT or Claude",
        "llms.txt: one line per page",
        "Prompts that work",
        "The security report, as a file",
        "The types of your tables: caught before it runs",
        "The loop: write, check, sync, test"
    ],
    chapters: [
        {
            t: 0,
            title: "Intro"
        },
        {
            t: 17,
            title: "AI on a backend, the usual way"
        },
        {
            t: 61,
            title: "The docs for assistants"
        },
        {
            t: 85,
            title: "llms.txt"
        },
        {
            t: 110,
            title: "Prompts that work"
        },
        {
            t: 126,
            title: "The security report as a file"
        },
        {
            t: 148,
            title: "The types of your tables"
        },
        {
            t: 163,
            title: "A mistake caught before it runs"
        },
        {
            t: 204,
            title: "Built on standards"
        },
        {
            t: 220,
            title: "Recap"
        }
    ],
    tags: [
        "AI coding assistant",
        "AI generated code",
        "llms.txt",
        "AI backend development",
        "ChatGPT",
        "Claude",
        "docs for AI"
    ],
    transcript: [
        {
            t: 0,
            title: "Intro",
            text: "An AI assistant writes good code when it knows the platform, sees the project, and gets checked. In this video, you see the docs written for assistants, your backend as files with types, and the checks that hold for all code, no matter who wrote it."
        },
        {
            t: 17,
            title: "AI on a backend, the usual way",
            text: "On a backend, an assistant usually invents methods that the framework never had. It guesses the names of columns. It never sees the rules that keep data private. And it leaves the review to you. With API Maker, the docs come in plain text for assistants. Every table and every call has types in the project. The security report sits in the repository. And the same checks run on every line, written by a person or a model."
        },
        {
            t: 48,
            text: "In this video: the docs for assistants, llms dot txt, prompts that work, the security report as a file, the types of your tables, and a mistake caught before it runs."
        },
        {
            t: 61,
            title: "The docs for assistants",
            text: "The docs have a page for AI assistants. Every page has this bar. You can copy it as Markdown, view the Markdown, or open it in ChatGPT or Claude with the page loaded. And here are the files an assistant can read: an index of every page, the whole documentation in one file, and the Markdown of any page."
        },
        {
            t: 85,
            title: "llms.txt",
            text: "Any page is there as plain Markdown, without the menus. And llms dot txt has one line for each page: its title, what it covers, and the address of its Markdown. It is grouped like the menus, so an agent fetches only the pages it needs."
        },
        {
            t: 111,
            title: "Prompts that work",
            text: "Point the assistant at the pages it needs, then ask. For example: write a custom API that returns the ten latest orders of the signed in person. It reads how custom APIs and g work, and writes code that the platform can run."
        },
        {
            t: 126,
            title: "The security report as a file",
            text: "In the project, open the repository of the account. In src, there is the API security report. It has the score, and the findings by severity. Each finding has its evidence, and what to do. An assistant reads it, and fixes the hooks, groups, and settings it names. Then the next scan says if it worked."
        },
        {
            t: 148,
            title: "The types of your tables",
            text: "Next to it, open types. The db interfaces are generated from the schemas of every database. Here are the coupons of MariaDB: code, campaign, discount pct, and valid until."
        },
        {
            t: 163,
            title: "A mistake caught before it runs",
            text: "Back in Cart Quote, the discount reads the column discount pct. Now say the code reads discount percent instead, a name that sounds right. The editor flags it at once. It says this property does not exist on the coupons, and asks: did you mean discount pct? Whoever wrote the line, a person or a model, it never reaches a customer. So the loop is short. The assistant writes in the folder."
        },
        {
            t: 192,
            text: "The types check every table and every call. The local client syncs what it saves. npm run test runs the tests. And the security report says what is still open."
        },
        {
            t: 205,
            title: "Built on standards",
            text: "Every account has the same layout. So an assistant finds the custom APIs, schemas, and settings in the same places. Every rule is a file it can read. And nothing it writes skips the types, the tests, or the scan."
        },
        {
            t: 221,
            title: "Recap",
            text: "To sum up. The docs come in plain text for assistants. Your backend is a set of files, with the types of every table. The security report is in the repository. And the same checks run on every line, whoever wrote it. API Maker. Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
