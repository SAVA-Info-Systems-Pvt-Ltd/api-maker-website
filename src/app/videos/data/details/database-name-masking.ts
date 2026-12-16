// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoDetails } from '../../videos.types';

const DETAILS: VideoDetails = {
    learn: [
        "One database name in the code",
        "A mask, set in User Info",
        "The same address reads another database",
        "The Databases panel, and what follows the mask",
        "Removing a mask",
        "One name for people and AI assistants"
    ],
    chapters: [
        {
            t: 0,
            title: "Intro"
        },
        {
            t: 15,
            title: "Database names, the usual way"
        },
        {
            t: 56,
            title: "One name in the code"
        },
        {
            t: 79,
            title: "The same address"
        },
        {
            t: 92,
            title: "A mask in User Info"
        },
        {
            t: 116,
            title: "The same address (2)"
        },
        {
            t: 145,
            title: "What follows the mask"
        },
        {
            t: 169,
            title: "Removing it"
        },
        {
            t: 181,
            title: "One name for people and AI"
        },
        {
            t: 199,
            title: "Recap"
        }
    ],
    tags: [
        "database name masking",
        "environment configuration",
        "dev staging production",
        "database per developer",
        "configuration management"
    ],
    transcript: [
        {
            t: 0,
            title: "Intro",
            text: "Your code names the production database. But your laptop, your staging server, and your teammates have other copies. Database name masking keeps one name in the code. And it lets each account point that name to another database."
        },
        {
            t: 15,
            title: "Database names, the usual way",
            text: "Usually, database names live in environment files. Someone renames them before every pull request. Two developers on one server write into the same tables. And code written by people or by AI hard codes the name of one environment. With API Maker, the code and Git keep the production name. Each account points it to its own database. And every API follows the mask. In this video: one name in the code, and many on servers, the same address before a mask, a mask in User Info, the same address after it, what follows the mask, and how to remove it."
        },
        {
            t: 56,
            title: "One name in the code",
            text: "The code, its schemas, and Git name the database sales. Production reads sales. Nisha reads her own copy, sales_nisha. And Daniel reads sales_daniel, on the same MySQL server. Nobody renames anything, because the mask lives on the account, not in the code."
        },
        {
            t: 79,
            title: "The same address",
            text: "First, we get a token of the API user of the account. Then we read the orders of sales. There are one hundred and eighty of them, from CH 2026 0001 on."
        },
        {
            t: 93,
            title: "A mask in User Info",
            text: "Open the user menu, then User Info, and its section Masked Database Names. There are none yet. Click Add. Pick the instance, mysql. Give the name in the code, sales, and its name on this server, sales_nisha. Click Add. The row is new, and not saved yet. Click Update User Info."
        },
        {
            t: 117,
            title: "The same address (2)",
            text: "Now we call the same address again, without changing one character. We get two orders: the test orders of Nisha. The API read sales_nisha. The Databases panel of mysql lists sales, with a mask. Its tooltip gives the name on this server. The real sales is hidden from this account. Its tables are the tables of the copy."
        },
        {
            t: 146,
            title: "What follows the mask",
            text: "Every generated API follows the mask. So do the custom APIs and hooks that use g.sys.db calls. Index Maker works on the masked database too. Git never carries a mask, in a commit or a pull. SQL text that you write yourself is not changed, and the security report says when a mask is in use."
        },
        {
            t: 172,
            title: "Removing it",
            text: "To go back, delete the row, confirm, and update. The same address reads the one hundred and eighty orders of sales again."
        },
        {
            t: 181,
            title: "One name for people and AI",
            text: "The production name is the only name in the code, and in Git. Code that an AI assistant writes uses that name too, and it still runs on the copy of each developer. Each copy is a database of its own. So the user of the instance needs rights on it, as on any database."
        },
        {
            t: 199,
            title: "Recap",
            text: "To sum up. There is one database name in the code. Each account sets its mask in User Info. The same address reads another database. Every API follows the mask, and Git never carries it. API Maker. Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
