// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoDetails } from '../../videos.types';

const DETAILS: VideoDetails = {
    learn: [
        "The Database Migration page",
        "A script in TypeScript, and one in Python",
        "Test it first",
        "The dialog of the scripts to run, and what changed",
        "Changes made in the panel, recorded into a migration script for every server",
        "Every environment, each server remembering what ran",
        "Run by every deploy, with deploy hooks"
    ],
    chapters: [
        {
            t: 0,
            title: "Intro"
        },
        {
            t: 13,
            title: "Migrations, the usual way"
        },
        {
            t: 57,
            title: "The Database Migration page"
        },
        {
            t: 71,
            title: "A script in TypeScript"
        },
        {
            t: 112,
            title: "A script in Python"
        },
        {
            t: 141,
            title: "Test, then run"
        },
        {
            t: 211,
            title: "Recorded from the panel"
        },
        {
            t: 320,
            title: "Deploys"
        },
        {
            t: 342,
            title: "Good to know"
        },
        {
            t: 372,
            title: "Built on standards"
        },
        {
            t: 390,
            title: "Recap"
        }
    ],
    tags: [
        "database migrations",
        "schema migration",
        "data migration script",
        "migrations TypeScript",
        "migrations Python",
        "CI CD database",
        "record database changes"
    ],
    transcript: [
        {
            t: 0,
            title: "Intro",
            text: "A migration is a change to your databases. It runs once in every environment, in order, in the language your team uses. In this video, we look at the database migrations of API Maker."
        },
        {
            t: 13,
            title: "Migrations, the usual way",
            text: "Database changes usually cause trouble. SQL scripts are run by hand, from someone's laptop. They are forgotten on staging, or run twice on production. And nobody knows for sure which ones ran where. With API Maker, ordered scripts live in Git with the project. Each one runs once in each environment, and every server remembers what it ran. They come in eight languages, with the same g as your APIs."
        },
        {
            t: 43,
            text: "In this video: the Database Migration page, a script in TypeScript, a script in Python, a test before the real run, the dialog of the scripts to run, changes recorded from the panel, and deploys."
        },
        {
            t: 58,
            title: "The Database Migration page",
            text: "Open Database Migration. One script is already here: am_index_maker. The green dot says it ran on this server. Index Maker owns it, so it cannot be removed."
        },
        {
            t: 72,
            title: "A script in TypeScript",
            text: "Customers will earn loyalty points, so their table needs a new column. Click Add New. The name is add_loyalty_points. It cannot change later. Add a label for the list. Set order two. Scripts run from the lowest order. Set a time limit of five minutes. Now the code, in TypeScript. g.sys.system.executeQuery adds the column on PostgreSQL, if it is not there yet. So a second run changes nothing. It returns how many customers there are."
        },
        {
            t: 107,
            text: "Save it. It is listed, but it has not run here yet."
        },
        {
            t: 116,
            title: "A script in Python",
            text: "Here is a second script, by someone who writes Python. Open the language picker, and pick Python. Name it recompute_ratings, give it a label, order three, and five minutes. We get the Python template, and we write the change. The rating of each product becomes the average of its reviews. It runs one aggregate on MongoDB, then one update for each product. Save it."
        },
        {
            t: 141,
            title: "Test, then run",
            text: "Before the real run, we test it. Each script has Test API. It opens API Testing, in the category Database Migration Scripts. Send. Thirty six products, and thirty three ratings changed. Send again, and zero changed. So it is safe to run twice. And a test run does not count as executed. Now load any page. The panel lists the scripts that have not run on this server yet, from the lowest order."
        },
        {
            t: 173,
            text: "The same dialog opens on every environment where a pull brings new scripts. Tick both, and click Execute. They run in their order, and the page reloads. On Database Migration, both are now executed here. In API Testing, pick postgres, then crm, then customers, and Get all. Every customer has loyalty points, set to zero. The test already changed the ratings, so the real run found nothing to change."
        },
        {
            t: 211,
            title: "Recorded from the panel",
            text: "A script can also write itself, while you change your tables in the panel. Calm Home starts referrals. Pick postgres, then crm. The tables card says that changes are not recorded yet. Design a new table. Name it referrals, add an email, and the times it was made and changed. The pill at the bottom says where this change goes: a new script, named add_referrals, with a label. Click Done."
        },
        {
            t: 241,
            text: "Click Create table. The table is made here, and the change is recorded into add_referrals. Its schema can wait. The tables card says the next changes go there too. Now open Database Migration. add_referrals shows its count: one change, made here, where it was designed. It holds the statement that ran, exactly as it ran. add_referrals is code, like any script. Between two markers is the list of changes. Each statement sits between backticks, colored as SQL."
        },
        {
            t: 278,
            text: "When you type, it suggests the tables of crm and their columns. Next to each change, you see what happened to it on this server: made here, and when. The script is a list of changes, and one call: g.sys.system.applyRecordedChanges. On every server that deploys the project, each change runs once, in its order. What a server already made is skipped, so the list can grow. The changes name each database the way your account names it."
        },
        {
            t: 310,
            text: "On every server, database name masking finds the real one. If a change fails, the ones after it stop, and the next run starts again from it."
        },
        {
            t: 321,
            title: "Deploys",
            text: "The scripts live in Git with the project, with their order. What ran is kept by each server, never in Git. A deployment hook pulls the branch, then runs what has not run there yet, in order. It answers with any migration errors. A script that fails is not marked as executed, so the next deploy runs it again."
        },
        {
            t: 342,
            title: "Good to know",
            text: "Good to know. There are eight languages, with the same g as your custom APIs. This is new in the Rust edition. Mark as executed records a script without running it, for a server that already has the change. A column added by a script comes back in full answers. Add it to the schema of the table, so a select can name it. And a name is for good."
        },
        {
            t: 367,
            text: "A new script with the name of a deleted one counts as already executed."
        },
        {
            t: 373,
            title: "Built on standards",
            text: "Every change to a database is a reviewed script in Git, with an order. Each environment runs it once, and knows it did. So a change written by an AI assistant goes through the same review and the same order. It is never run by hand on production."
        },
        {
            t: 390,
            title: "Recap",
            text: "To sum up. Ordered scripts live in Git. Each runs once per environment, and each server remembers it. You can write them in TypeScript, Python, and six more languages. Test them first, and make them safe to run twice. Changes made in the panel are recorded for every server. And they run from the dialog, or with every deploy. API Maker. Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
