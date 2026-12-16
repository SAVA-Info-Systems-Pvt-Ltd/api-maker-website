// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoDetails } from '../../videos.types';

const DETAILS: VideoDetails = {
    learn: [
        "The rules and the four servers of the test",
        "Both installs, side by side, on the clock of the real run",
        "Five Directus settings tried, the fastest kept",
        "The same ten rows in API Maker and in the Directus Data Studio",
        "PostgreSQL and MySQL: 4.4 to 10.7 times as many requests",
        "MongoDB, 500 connections, CPU, memory and restarts",
        "Cached reads, features, and how we did it"
    ],
    chapters: [
        {
            t: 0,
            title: "Intro"
        },
        {
            t: 16,
            title: "Why it matters"
        },
        {
            t: 34,
            title: "Meet the two"
        },
        {
            t: 66,
            title: "The setup"
        },
        {
            t: 148,
            title: "The install"
        },
        {
            t: 176,
            title: "Directus at its best"
        },
        {
            t: 212,
            title: "The data"
        },
        {
            t: 288,
            title: "Measuring"
        },
        {
            t: 309,
            title: "Results"
        },
        {
            t: 361,
            title: "MongoDB"
        },
        {
            t: 394,
            title: "Many clients"
        },
        {
            t: 408,
            title: "CPU"
        },
        {
            t: 436,
            title: "Memory and restart"
        },
        {
            t: 462,
            title: "Caching"
        },
        {
            t: 494,
            title: "Features"
        },
        {
            t: 548,
            title: "The process"
        },
        {
            t: 584,
            title: "Recap"
        }
    ],
    tags: [
        "API Maker vs Directus",
        "Directus benchmark",
        "Directus alternative",
        "headless CMS benchmark",
        "REST API benchmark",
        "PostgreSQL REST API",
        "MySQL REST API",
        "API benchmark",
        "autocannon",
        "Linode",
        "requests per second"
    ],
    transcript: [
        {
            t: 0,
            title: "Intro",
            text: "API Maker and Directus both put a REST API on top of your database. We installed both on identical servers, gave them the same data and the same load, on PostgreSQL, MySQL and MongoDB, and measured everything."
        },
        {
            t: 16,
            title: "Why it matters",
            text: "Why does it matter? Every request of your app passes through this layer, all day. The less CPU it spends on each one, and the less memory it keeps, the smaller the server you rent, and the lower the bill. So, on the same machine, how much can each one do?"
        },
        {
            t: 34,
            title: "Meet the two",
            text: "First, the two. API Maker is one program, written in Rust: REST APIs for your tables, your own code in eight languages, and an admin panel. This is version 4.6.0. Directus is an application in Node.js: REST and GraphQL APIs for a SQL database, and a Data Studio where people edit content without code. We used Directus 12.7.0, the latest on the day, from its official Docker image."
        },
        {
            t: 66,
            title: "The setup",
            text: "The rules came first. Four identical servers. Each product installed the fastest way its docs give. API Maker behind its built-in web server, Directus behind Caddy. The same tables, from the same SQL, with the same ten rows. Only the database under test running. And for Directus, we searched for its fastest settings first. The servers: four Akamai Cloud, or Linode, machines in Mumbai, on the same plan: two dedicated virtual CPUs and four gigabytes of memory."
        },
        {
            t: 101,
            text: "One server for each product, and one load generator for each, on the private network. When our first Directus servers landed on a processor about thirteen percent faster per core, we moved Directus to new ones, so all four ran on the same AMD EPYC 7713. What ran. API Maker 4.6.0, with Redis, and its own data in SQLite, inside itself. Directus 12.7.0, from the Docker Compose file of its docs, with Caddy in front."
        },
        {
            t: 136,
            text: "And the same databases on both: PostgreSQL eighteen, MySQL eight point four, and MongoDB eight, for API Maker only, because Directus does not support MongoDB."
        },
        {
            t: 148,
            title: "The install",
            text: "The install. Both started at the same second. API Maker: one line, and no setting. Forty eight seconds to its first answer. The Directus install took Docker, then Caddy, then its Compose file, with PostgreSQL first. Two minutes and fifty one seconds. Its own tables live inside your database, while API Maker keeps its own data in SQLite, so your database holds only your tables."
        },
        {
            t: 177,
            title: "Directus at its best",
            text: "Before measuring, we gave Directus its best chance. With the settings of its official Docker Compose example, it answered about two hundred and twenty requests a second for a whole table. Its docs describe a setting, off by default, that freezes the schema: turned on, it more than doubled that. Two processes did not help. The fastest was one process, fewer logs, the cache in memory, and the schema frozen: about five hundred and sixty."
        },
        {
            t: 207,
            text: "Every measured Directus run used it; API Maker kept its defaults."
        },
        {
            t: 213,
            title: "The data",
            text: "The data: the ten customers of the public benchmark dataset, in tables made by the same SQL. A public table. A signed-in table: two tokens on API Maker, an access token on Directus. A country rule: a pre hook on API Maker, a filter hook extension on Directus. And inserts. Directus records an activity row and a revision for each insert by default; we turned that off, so both wrote one row."
        },
        {
            t: 244,
            text: "Here is the public table in API Maker. We open API Testing, the page where any API can be tried. We pick the PostgreSQL instance, the benchmark database, the public customers, and get all, an API that API Maker made from the table. Send, and the ten customers come back. And here is Directus. We type the e-mail and the password of its admin, and sign in. It asks for a license key: without one, it runs its free Core plan."
        },
        {
            t: 277,
            text: "We skip its questions, and its Data Studio shows the same ten customers. In its settings, the access policies hold the Public policy, which lets anyone read the public table."
        },
        {
            t: 288,
            title: "Measuring",
            text: "How we measured. autocannon kept one hundred connections busy, each sending its next request the moment an answer came back. Fifteen seconds measured, after a warm up. Three rounds of each test, and the middle one counts. And the p99 time: ninety nine answers out of a hundred came back within it."
        },
        {
            t: 309,
            title: "Results",
            text: "PostgreSQL first: a whole table, no sign in. API Maker answered over five thousand one hundred requests a second. Directus, about five hundred and fifty. Over nine times as many. On MySQL: over six thousand, against about six hundred: more than ten times. And ninety nine answers in a hundred within twenty three milliseconds on API Maker, three hundred and eighteen on Directus. Then every other API: signed in, one row by its id, filter and sort, inserts, custom code, hooks, and cached reads."
        },
        {
            t: 348,
            text: "On every one, API Maker answered between about four and eleven times as many requests a second. Even custom code with no database at all, where Directus does its best, was over four times as many."
        },
        {
            t: 361,
            title: "MongoDB",
            text: "And MongoDB? Directus does not support it. On the API Maker server, the same APIs ran on MongoDB too: about four thousand two hundred reads of the whole collection a second, with inserts, hooks, custom code and cached reads as well. Here it is in API Testing. We pick the MongoDB instance, the same benchmark database, the same public customers table, and its get all API. Send, and the same ten customers come back, from MongoDB."
        },
        {
            t: 394,
            title: "Many clients",
            text: "What happens when more people arrive at once? With five hundred connections, ninety nine percent of API Maker's answers still came within about a hundred and fifteen milliseconds. Directus needed up to about seven seconds."
        },
        {
            t: 409,
            title: "CPU",
            text: "Where did the time go? A Directus process runs its JavaScript on one thread, so it used about one of the two CPUs, while PostgreSQL used only a small part of one. On the API Maker server, PostgreSQL itself worked hard, because API Maker kept both CPUs busy. Per request, the whole server spent two point seven milliseconds of CPU for Directus, and zero point four for API Maker."
        },
        {
            t: 436,
            title: "Memory and restart",
            text: "Memory, and a restart. At rest, the API Maker process held fifty one megabytes; Directus one hundred and ninety three, plus fifty seven for Caddy. Under load: eighty four, against close to four hundred. After a restart, API Maker answered again in under a tenth of a second; Directus took about fifteen. And at rest, both servers were close to idle."
        },
        {
            t: 463,
            title: "Caching",
            text: "Both can cache. In API Maker, caching is set per table: here, in the benchmark database, a table with caching on, one line of settings. Answers are cleared when a row changes through API Maker. Directus has one switch for every read. Cached, API Maker answered close to fourteen thousand reads of the table a second, and sixteen thousand of one row; Directus about fourteen hundred, and sixteen hundred. About ten times as many, again."
        },
        {
            t: 494,
            title: "Features",
            text: "What each one has. API Maker: eight kinds of databases at once, MongoDB included; Directus: one SQL database per project. Your code: eight languages in API Maker, live on save; JavaScript extensions in Directus, loaded at start. HTTPS is built into API Maker; Directus needs a proxy. Directus shines at content: a Data Studio for editing without code, a file library, and GraphQL. In API Maker, your team's screens are an S S R website the AI Assistant can write, and files go through custom APIs."
        },
        {
            t: 535,
            text: "Free, Directus Core allows three Studio users, twenty five collections and five flows. API Maker is free on your own computer, with a seven day trial on a server."
        },
        {
            t: 548,
            title: "The process",
            text: "The whole process. The plan came first. Four servers on the same processor, Ubuntu's background jobs stopped, both installs at the same second. The same databases and data, every API and hook proven. Directus given its best settings. Then each block: a restart, a minute at rest, every test three times. Two extra checks: API Maker's cache from two load generators, and Directus with API Maker's kernel settings, which changed nothing."
        },
        {
            t: 580,
            text: "Then everything collected, and the servers deleted."
        },
        {
            t: 584,
            title: "Recap",
            text: "To sum up. On the same server, API Maker answered over nine times as many requests as Directus did on PostgreSQL, and over ten times on MySQL. It runs on MongoDB too. About a quarter of the memory, installed in under a minute, restarted in under a tenth of a second. The full report is on apimaker.dev. API Maker. Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
