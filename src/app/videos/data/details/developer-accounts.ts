// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoDetails } from '../../videos.types';

const DETAILS: VideoDetails = {
    learn: [
        "Who may do what",
        "A developer, added on the Dev Account page",
        "One server, a workspace each",
        "The panel of a developer",
        "How work flows back, through Git"
    ],
    chapters: [
        {
            t: 0,
            title: "Intro"
        },
        {
            t: 11,
            title: "A team, the usual way"
        },
        {
            t: 53,
            title: "Who may do what"
        },
        {
            t: 75,
            title: "A developer, added"
        },
        {
            t: 102,
            title: "A workspace each"
        },
        {
            t: 124,
            title: "The panel of a developer"
        },
        {
            t: 156,
            title: "How work flows back"
        },
        {
            t: 179,
            title: "Recap"
        }
    ],
    tags: [
        "developer accounts",
        "team development",
        "dev environments",
        "developer workspace",
        "team git workflow"
    ],
    transcript: [
        {
            t: 0,
            title: "Intro",
            text: "A team builds one backend together. With developer accounts, every developer gets their own workspace on the same API Maker server. And their work reaches the team through Git."
        },
        {
            t: 12,
            title: "A team, the usual way",
            text: "Usually, a team shares one login, so nobody knows who changed what. People overwrite each other's work on one environment. Or they install the whole stack on every laptop. And a test scheduler can email real customers. With API Maker, each developer signs in to their own workspace, with their own API path, secrets, and database copies. Their schedulers never run in the background. And their work reaches the team through a branch and a pull request."
        },
        {
            t: 43,
            text: "In this video: who can do what, a developer added by the admin, one server, with a workspace each, the panel of a developer, and how work flows back to the team."
        },
        {
            t: 54,
            title: "Who may do what",
            text: "An admin owns the account of the project. A developer is made by that admin, and works in their own workspace. They have their own APIs, secrets, and masks. They share the sandboxes, logs, and analytics of the admin. And their schedulers never fire. Only the admin manages developers and licenses."
        },
        {
            t: 76,
            title: "A developer, added",
            text: "Nisha is the admin of Calm Home. Open Dev Account, in the Security panel. There is no developer yet. Add one: Daniel Okafor, the email he signs in with, a password, and an API path. The API path is part of every URL of his APIs. Save it. His workspace is made, with its defaults and sample data, and his card is on the page."
        },
        {
            t: 103,
            title: "A workspace each",
            text: "There is one API Maker server. The account of Nisha holds the project: its instances, APIs, and the Git repository. Daniel works under his own path, with his own secrets, and his own copy of each database, masked to the names of the code. A second developer gets the same, without touching either of them."
        },
        {
            t: 124,
            title: "The panel of a developer",
            text: "Now Daniel signs in. His dashboard looks like the dashboard of Nisha. But the Security panel has no Dev Account, and there is no Licenses page. His user menu has User Info, for his masked databases, the sync token of the local client, and Restart All Sandbox. But it has no Restart All Process. His instances show only the sample of his new workspace. The project comes to him through Git."
        },
        {
            t: 156,
            title: "How work flows back",
            text: "Daniel pulls the branch of the team into his workspace, and works on his own branch. His schedulers never fire, so a test cannot email a customer. He commits from the Git page, and opens a pull request. It is reviewed like any other code, including code that an AI assistant wrote. When it is merged, Nisha pulls it into the account of the project."
        },
        {
            t: 180,
            title: "Recap",
            text: "To sum up. The admin adds developers on the Dev Account page. Each one gets their own workspace on the same server. Their schedulers never run, and their databases are their own copies. Their work reaches the team through Git and pull requests. API Maker. Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
