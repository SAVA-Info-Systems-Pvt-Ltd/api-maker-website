// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoDetails } from '../../videos.types';

const DETAILS: VideoDetails = {
    learn: [
        "The Custom API page, and settings as code",
        "Eight languages and their runtimes",
        "Code with completion for every table and column",
        "Docs next to the code",
        "Save is deploy: call it at once",
        "Versions, and back in a click"
    ],
    chapters: [
        {
            t: 0,
            title: "Intro"
        },
        {
            t: 16,
            title: "The first endpoint, the usual way"
        },
        {
            t: 56,
            title: "The Custom API page"
        },
        {
            t: 72,
            title: "Settings as code"
        },
        {
            t: 94,
            title: "Languages and runtimes"
        },
        {
            t: 113,
            title: "Code with completion"
        },
        {
            t: 159,
            title: "Save and call"
        },
        {
            t: 205,
            title: "Versions"
        },
        {
            t: 246,
            title: "How fast, how much"
        },
        {
            t: 282,
            title: "Good to know"
        },
        {
            t: 298,
            title: "Built on standards"
        },
        {
            t: 317,
            title: "Recap"
        }
    ],
    tags: [
        "custom API",
        "serverless functions",
        "TypeScript API",
        "create API endpoint",
        "backend business logic",
        "API without deployment",
        "low code API"
    ],
    transcript: [
        {
            t: 0,
            title: "Intro",
            text: "In API Maker, a TypeScript function becomes a live API. There is no project to set up, no routes, no build, and no deploy. In this video, we make the first custom API of Calm Home, from an empty dialog to a real call."
        },
        {
            t: 16,
            title: "The first endpoint, the usual way",
            text: "The first endpoint usually takes a lot of setup. You need a project, with its routes and its controllers. You need a driver for each database, and its connection strings. You need a Dockerfile and a pipeline. And the docs are written somewhere else. With API Maker, one dialog holds the settings, the code, and the docs. The g object reaches every database, with types. Click Save, and the API is live, with its docs next to its code."
        },
        {
            t: 47,
            text: "In this video: the Custom API page, settings as code, languages and runtimes, code with completion, save and call, and versions."
        },
        {
            t: 56,
            title: "The Custom API page",
            text: "On the dashboard, open Custom API. Calm Home already has three. Click Expand All. You see a tree of folders, by path. Each API shows its method, its access, its versions, and its timeout."
        },
        {
            t: 73,
            title: "Settings as code",
            text: "Click Add. The dialog has three tabs: Basic Info, Code, and Docs. The settings are code too. The name is Top Customers, the path, the method GET, who can call it, a timeout of five seconds, and the list of its errors. They have types, so the editor completes every key."
        },
        {
            t: 95,
            title: "Languages and runtimes",
            text: "Open the Code tab. There are eight languages: TypeScript, Python, PHP, C sharp, Go, Rust, Java, and Kotlin. For TypeScript, you also pick a runtime: Node.js or Bun. Here, we use TypeScript on Node.js."
        },
        {
            t: 113,
            title: "Code with completion",
            text: "Top Customers reads the orders in MySQL, with their customer in PostgreSQL. The g object holds everything: the request, the response, and the databases. At instance, the editor lists the six instances of the account. Then their databases, and the tables of sales. In deep, it lists the columns of orders, and on an order, its fields, from the schema. The rest of the code groups the orders by customer, adds up what each one spent, and returns the top five."
        },
        {
            t: 144,
            text: "The editor offered every name. Nothing was guessed. Now the Docs tab. We write one line on what it does, and its query parameter. The docs stay with the API, and API Testing shows them."
        },
        {
            t: 160,
            title: "Save and call",
            text: "Click Save. Top Customers is live. No build, and no restart. The page also has a grid view. It shows the method, the path, the language, the access, and a Docs mark on APIs that have docs. Test API opens it in API Testing, with the headers an application sends. Send. The first call takes longer, because it loads the new code. Send again. Now it is faster. In the table view, Priya Sharma, of Mumbai, is first."
        },
        {
            t: 199,
            text: "And the Logs tab shows the line g.logger wrote: one hundred and thirty eight orders read."
        },
        {
            t: 205,
            title: "Versions",
            text: "You can change the code without breaking callers. Open the Code tab, and its versions. Make a new version, a minor one, named By order count. It is saved, next to Original. It ranks customers by their number of orders. Click Save Code, then Make Active. Callers get it right away. Now Hugo Bernard is first, with five orders. Was it a bad idea? Pick Original, and click Make Active."
        },
        {
            t: 237,
            text: "Callers are back on the first version, with Priya Sharma first. Every version is kept, as a file of the account in Git."
        },
        {
            t: 247,
            title: "How fast, how much",
            text: "Go back to the Custom API page. After the APIs ran for a while, each one shows how it is doing. You see its average time. It is green while it is fast, and amber or red when its average, or its p95, is slow. You see its calls over the day, and the size of its answers. A folder adds up its APIs. One click opens the details of Top Customers."
        },
        {
            t: 274,
            text: "And the grid view sorts by speed, with the slowest first. There is nothing to set up. It starts with the first call."
        },
        {
            t: 282,
            title: "Good to know",
            text: "Good to know. Token access asks for the token of an API user, or of a person. A public API asks for nothing. The timeout stops a call that runs too long. And the error list names the errors an API can answer."
        },
        {
            t: 298,
            title: "Built on standards",
            text: "Every custom API has the same shape: settings, code, and docs. The g object is the same in every language. So the code looks the same, written by a person or by an AI assistant. And save is deploy. The same code runs on every server that pulls it."
        },
        {
            t: 318,
            title: "Recap",
            text: "To sum up. Settings, code, and docs, in one dialog. Eight languages, and the editor completes every table. Click Save, and the API is live. Versions switch in one click. API Maker. Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
