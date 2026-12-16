// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoDetails } from '../../videos.types';

const DETAILS: VideoDetails = {
    learn: [
        "Sign in, and what a new account holds",
        "A database in one dialog: the Database Installer and its default data",
        "The first write, and what the schema does on a save",
        "Read back with deep populate, and a refusal with four errors",
        "A password for the API user, and a token for your app",
        "The rest of the sample: custom APIs and utility classes to learn from"
    ],
    chapters: [
        {
            t: 0,
            title: "Intro"
        },
        {
            t: 16,
            title: "A first API, the usual way"
        },
        {
            t: 57,
            title: "Before you start"
        },
        {
            t: 78,
            title: "Sign in"
        },
        {
            t: 99,
            title: "What a new account holds"
        },
        {
            t: 116,
            title: "Step one: a database"
        },
        {
            t: 173,
            title: "Step two: the first write"
        },
        {
            t: 215,
            title: "A product"
        },
        {
            t: 251,
            title: "Read it back"
        },
        {
            t: 273,
            title: "A refusal"
        },
        {
            t: 293,
            title: "Step three: a token for your app"
        },
        {
            t: 328,
            title: "The rest of the sample"
        },
        {
            t: 358,
            title: "Where next"
        },
        {
            t: 371,
            title: "Recap"
        }
    ],
    tags: [
        "API Maker quick start",
        "first REST API",
        "PostgreSQL REST API",
        "Database Installer",
        "backend tutorial",
        "no code API",
        "API token",
        "schema validation"
    ],
    transcript: [
        {
            t: 0,
            title: "Intro",
            text: "Here is your first API, in ten minutes. A new account starts without a database. The Database Installer gives it one, with a small shop inside. Then you save, read, and break your first rows, with every check of a real backend."
        },
        {
            t: 17,
            title: "A first API, the usual way",
            text: "A first API usually means a lot of setup. You pick a framework, and scaffold a project. You add an ORM and a database driver. You write checks for every field. You add a token library. And you deploy a server, before the first row is saved. With API Maker, a database comes with its APIs. One dialog installs it. And every check comes from the schema. In this video: the sign in, what a new account holds, a database in one dialog, a category and a product, a read back, a refusal, a token for your app, and the rest of the sample."
        },
        {
            t: 57,
            title: "Before you start",
            text: "First, API Maker has to run. It can run on your computer, with API Maker Launchpad, or on a server, with one command. Both print the address of the admin panel, and how to sign in. At Calm Home, Sara Lindqvist, a backend engineer, gets her own account. The root user made it for her."
        },
        {
            t: 78,
            title: "Sign in",
            text: "The admin panel opens on its login card. Sara types her email, her password, and the letters of the captcha. She signs in, and sees her dashboard, with the same four panels as every account."
        },
        {
            t: 100,
            title: "What a new account holds",
            text: "A new account is not empty. Custom API has samples to learn from: uploads to S3, a WebSocket notification, a captcha, and more. But Instance API is empty. There is no database yet."
        },
        {
            t: 116,
            title: "Step one: a database",
            text: "Step one: a database. Open the Database Installer. It runs databases in containers, on the server of API Maker. Pick PostgreSQL. The dialog has everything filled in. Name it shop. Insert default data is on: a small shop comes with it, and APIs to learn from. Install. It downloads the image, makes the container, starts the database, and makes the first database. Then the instance of API Maker, and the default data."
        },
        {
            t: 149,
            text: "The instance shop is ready, and its APIs work now. Close the dialog. Open Instance API. Here is the instance shop, with its database, and the tables of the shop: categories, customers, products, orders, their items, and reviews. Each table has a schema, with the rules of its columns."
        },
        {
            t: 174,
            title: "Step two: the first write",
            text: "Step two: the first write. API Testing signs every call for you. Pick shop, then its database, then categories, and Save single or multiple. Type a category: a name with spaces around it, and a slug in capitals. Send. We get two hundred and one: it is saved. The name is trimmed, and the slug is in small letters. The schema did it."
        },
        {
            t: 218,
            title: "A product",
            text: "Now the table products, and the same API, Save single or multiple. In Body, we type a product: a code in small letters, a name, the id of the category, and a price in cents. Send. Two hundred and one. The code is trimmed, and in capitals. The status is active, and the stock is zero: their defaults. All of it comes from the schema, without code."
        },
        {
            t: 253,
            title: "Read it back",
            text: "Now read it back, with Get all. In the query params, find it by its code, select four columns, and add deep, with the column category_id. The schema knows where it points. Send. We get the product, with its category inside it, read in the same call."
        },
        {
            t: 274,
            title: "A refusal",
            text: "And now a refusal. Type a product with no category, a name of one letter, a price below zero, and a status that the schema does not list. Send. We get four hundred, with every problem in one answer, each with its column. Nothing was saved."
        },
        {
            t: 293,
            title: "Step three: a token for your app",
            text: "Your app calls the same APIs, with a token. First, the API user default needs a password. Open Secret Management, and the secret named Default. Give the API user default a password, and save. The secret stays on this server. It never goes to Git. Now the token API takes the API user and its password, and answers with a token, and a refresh token. The app sends the token in the header x-am-authorization, and reads the products, at the same address that API Testing used."
        },
        {
            t: 332,
            title: "The rest of the sample",
            text: "The sample has more to read. Open Custom API. The installer added examples for the shop, with comments: deep populate of the orders, find and join, caching, and a sign in for your customers. Most are No Access, so only code of the account calls them. And under APIs and Logic, Utility Classes has DefaultUtils, with helpers that every piece of code can use."
        },
        {
            t: 358,
            title: "Where next",
            text: "Where next? Connect your own databases. Write your own custom API. Replace the default API user and group with small ones. And let the security report check the account."
        },
        {
            t: 372,
            title: "Recap",
            text: "To sum up. A new account gets its first database from the Database Installer, with a small shop. Rows are saved, and checked by their schema. They are read back with their relations. Every error comes in one answer. And your app calls the same APIs, with a token. API Maker. Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
