// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoDetails } from '../../videos.types';

const DETAILS: VideoDetails = {
    learn: [
        "Three roles",
        "The home of root, and a new admin account",
        "What an account gets, and sample code to copy",
        "Deployment Settings, every server asked first",
        "Where each value comes from",
        "Export with its secrets sealed, Security Settings, and a new installation step by step"
    ],
    chapters: [
        {
            t: 0,
            title: "Intro"
        },
        {
            t: 12,
            title: "Running servers, the usual way"
        },
        {
            t: 59,
            title: "Three roles"
        },
        {
            t: 75,
            title: "The home of root"
        },
        {
            t: 97,
            title: "A new admin account"
        },
        {
            t: 204,
            title: "Deployment Settings"
        },
        {
            t: 237,
            title: "Every server asked first"
        },
        {
            t: 257,
            title: "More cards"
        },
        {
            t: 279,
            title: "Where each value comes from"
        },
        {
            t: 295,
            title: "A sealed export"
        },
        {
            t: 316,
            title: "Security Settings"
        },
        {
            t: 339,
            title: "First steps"
        },
        {
            t: 359,
            title: "Recap"
        }
    ],
    tags: [
        "admin accounts",
        "multi project backend",
        "deployment settings",
        "server configuration",
        "self hosted backend",
        "installation settings"
    ],
    transcript: [
        {
            t: 0,
            title: "Intro",
            text: "One API Maker installation can serve many projects. The root user opens an account for each one. And from one page, it sets what every server of the installation runs with."
        },
        {
            t: 12,
            title: "Running servers, the usual way",
            text: "Running servers is usually messy. Each server has its own environment file, edited over SSH. Nobody knows which server runs which value. A typo shows up only when a server does not start. And a new project waits for a database script. With API Maker, root opens an account in one dialog. The settings of every server live on one page. Every server is asked before a value is saved."
        },
        {
            t: 41,
            text: "And the export seals its secrets with a password. In this video: three roles, the home of root, a new admin account, Deployment Settings, a change checked by every server, where each value comes from, an export with sealed secrets, and Security Settings."
        },
        {
            t: 60,
            title: "Three roles",
            text: "The root user runs the installation. It opens admin accounts, one for each project or each customer, each with its own API path. An admin builds the APIs of the project, and adds developers, each in their own workspace."
        },
        {
            t: 79,
            title: "The home of root",
            text: "Root signs in to a home with three sections: the analytics of every account, the admin accounts, and the settings of the installation. Root builds no API, so the menus of a project are not there. Its user menu has My Security, for its own second factor, and Logout."
        },
        {
            t: 102,
            title: "A new admin account",
            text: "Admin Users lists the accounts of the installation. Add one. The name is Tom Becker, with the email he signs in with, a password, and an API path. Calm dash Q A is refused. The path is part of every address, so it must be lower case. calmhome_qa is right. With Insert Default Data off, only the default secret, group, and API user are made. With it on, which is the default here, sample custom APIs and a utility class are made too."
        },
        {
            t: 135,
            text: "Save it. The account is made with a secret, a group, an API user, and its samples, ready to use. Every new account gets a default secret, a default group, and the API user default. With Insert Default Data, it also gets auth providers, and custom APIs to learn from. Its API path is unique in the installation. Turn Active off, and it cannot sign in. Delete it, and everything it owns goes with it."
        },
        {
            t: 170,
            text: "Tom signs in for the first time. He sees his own dashboard, and code to learn from. Open his custom APIs, and the samples. Most of them are No-Access, so only code of the account reaches them. The sign in samples are public. Its settings say why, and its code explains each line. People copy them, and so do AI assistants. Close it. From the menu, open Utility Classes. DefaultUtils has helpers that any code can use."
        },
        {
            t: 209,
            title: "Deployment Settings",
            text: "Deployment Settings is one page for every server. The bar says how many servers answered. The cards go from logging, databases, and Redis, to security, where secrets show as not set or as dots, never as plain text. API Access lets the code of your sign up system make accounts. Then come the sandboxes. Each setting says what it is, its default, its range, and its name in a dot env file."
        },
        {
            t: 238,
            title: "Every server asked first",
            text: "Change the time a run of code can take, to fourteen seconds. The row says unsaved. Click Save. Every server is asked if it could start with the new value. It applies after a restart. Click Cancel, and discard. Nothing was saved."
        },
        {
            t: 258,
            title: "More cards",
            text: "SSR websites has its own card: the threads that render, the memory and time of a page, and the size of the page cache. Servers lists every server that answered, with its version and its folders, and a button to restart it. And History keeps every change, with who made it. Secrets show as dots."
        },
        {
            t: 279,
            title: "Where each value comes from",
            text: "A value can come from six places. The built in default, a settings file, this page, the dot env file of a server, the environment of its process, and the command line, which wins. Each row says where its value comes from, on each server."
        },
        {
            t: 300,
            title: "A sealed export",
            text: "Export writes the saved values to a file. You can keep it, or import it into another installation. Values go as they are, but secrets are sealed with a password, typed twice. Nobody can read them without it, not even API Maker."
        },
        {
            t: 320,
            title: "Security Settings",
            text: "Security Settings decides how everybody signs in: one time codes by email, an authenticator app, and recovery codes. You can tune the codes: their length, how long they last, and how many tries. And a card opens Outgoing Email, the page of the mail server that sends them."
        },
        {
            t: 340,
            title: "First steps",
            text: "On a new installation, root does it in this order. New passwords for the two default people. The log database and Redis. The mail server, then two step sign in. Its own second factor. An admin account for each project. And a sealed export of the settings."
        },
        {
            t: 360,
            title: "Recap",
            text: "To sum up. Root opens an admin account for each project. Every server reads one page of settings. Every server checks each change first. Each value says where it comes from. And exports seal their secrets. API Maker. Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
