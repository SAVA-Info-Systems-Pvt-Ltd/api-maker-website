// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoDetails } from '../../videos.types';

const DETAILS: VideoDetails = {
    learn: [
        "The rules: one server, rebuilt blank between the products",
        "Both installs, timed to the first answer",
        "The same rows in API Maker and in the Hasura console",
        "PostgreSQL: 7.5 times Hasura v2, 4.8 times Hasura v3",
        "MongoDB: reads and writes, 5.8 times Hasura v3",
        "Custom APIs against Hasura Actions",
        "CPU per request, fairness checks, memory, caching",
        "What each one has, and how we did it"
    ],
    chapters: [
        {
            t: 0,
            title: "Intro"
        },
        {
            t: 18,
            title: "Why it matters"
        },
        {
            t: 35,
            title: "Meet the two"
        },
        {
            t: 66,
            title: "The setup"
        },
        {
            t: 142,
            title: "The install"
        },
        {
            t: 173,
            title: "The data"
        },
        {
            t: 247,
            title: "Measuring"
        },
        {
            t: 273,
            title: "PostgreSQL"
        },
        {
            t: 328,
            title: "MongoDB"
        },
        {
            t: 374,
            title: "Your own logic"
        },
        {
            t: 412,
            title: "CPU"
        },
        {
            t: 439,
            title: "Fairness checks"
        },
        {
            t: 461,
            title: "Memory"
        },
        {
            t: 485,
            title: "Caching"
        },
        {
            t: 514,
            title: "Features"
        },
        {
            t: 557,
            title: "The process"
        },
        {
            t: 588,
            title: "Recap"
        }
    ],
    tags: [
        "API Maker vs Hasura",
        "Hasura benchmark",
        "Hasura alternative",
        "GraphQL vs REST",
        "Hasura v3",
        "Hasura MongoDB",
        "PostgreSQL API",
        "API benchmark",
        "autocannon",
        "Linode",
        "requests per second"
    ],
    transcript: [
        {
            t: 0,
            title: "Intro",
            text: "API Maker and Hasura both turn your database into APIs: REST for API Maker, GraphQL for Hasura. We ran both on the very same server, with the same data and the same load, on PostgreSQL and on MongoDB. Here is what happened."
        },
        {
            t: 18,
            title: "Why it matters",
            text: "Why measure this? The API layer sits in front of every request of your app. The less CPU each request needs, and the less memory it keeps, the smaller the server under it. So: on one machine, how much can each one serve?"
        },
        {
            t: 36,
            title: "Meet the two",
            text: "First, the two. API Maker is one program, written in Rust: REST APIs, your own code, and an admin panel. This is version 4.6.0. Hasura makes a GraphQL API from your database. We tested two of its engines: its latest open source release, version two point fifty one point nine, which without a license key runs as the Community Edition, and the open source engine of Hasura three, with its connectors."
        },
        {
            t: 67,
            title: "The setup",
            text: "The rules. One server for both: API Maker first, then the server rebuilt blank for Hasura. The same PostgreSQL and MongoDB, with the same ten rows. Each product installed its fastest way, and set up for production as its docs advise. The same kernel settings and swap. And every answer checked, before every run, and for Hasura after it too. The server: one Akamai Cloud, or Linode, Dedicated plan in Mumbai, with two dedicated virtual CPUs and four gigabytes of memory, on an AMD EPYC 7713."
        },
        {
            t: 106,
            text: "A second machine of the same plan sent the load over the private network. Both answered plain HTTP there: API Maker through its built-in web server, Hasura through Caddy. What ran. API Maker 4.6.0, with Redis for its cache, and its own data in SQLite. Hasura version two point fifty one point nine, with Caddy in front. The Hasura version three engine, with its two connectors. And for both: PostgreSQL eighteen and MongoDB eight, from their official images."
        },
        {
            t: 142,
            title: "The install",
            text: "The install, from the first command to the first answer. API Maker: one command, no question asked. About thirty four seconds. Hasura: Docker, then Caddy, then its Docker Compose file. About a hundred and two seconds. On disk: one point two gigabytes, against three and a half. Hasura three's documented path builds its metadata with the D D N tool and a Hasura account; we wrote it by hand, and ran the open source engine."
        },
        {
            t: 174,
            title: "The data",
            text: "The data: the ten customers of the public benchmark dataset, in PostgreSQL and in MongoDB. API Maker answers REST: reading the table is one GET request. Hasura answers GraphQL: each request names the same nine columns. A signed-in reader carries a token: two on API Maker, a J W T on Hasura. And a country rule: a pre hook on API Maker, a permission filter on Hasura. Here it is in API Maker."
        },
        {
            t: 207,
            text: "We open API Testing, the page where any API can be tried. We pick the PostgreSQL instance, the benchmark database, the public customers, and get all. Send, and the ten customers come back. And here is the Hasura console. It asks for its admin secret first. In its GraphQL explorer, we pick the public customers, and four of the columns. Run the query, and the same rows come back. Under Data, in the default database, the table with the country rule shows its permissions: the user role reads only the rows of its own country."
        },
        {
            t: 247,
            title: "Measuring",
            text: "How we measured: autocannon, with one hundred connections, each sending its next request the moment an answer arrives. Five seconds of warm up, fifteen measured, two rounds. Hasura answers a refused query with status two hundred and an error inside, which a load tool counts as a success, so we also read its answers after every run. In over six million requests, not a single error."
        },
        {
            t: 273,
            title: "PostgreSQL",
            text: "PostgreSQL first: the whole table, no sign in. API Maker answered over five thousand requests a second. Hasura two, under seven hundred. Hasura three, a little over a thousand. Seven and a half times Hasura two, and almost five times Hasura three. And ninety nine answers in a hundred within thirty six milliseconds, against about three hundred, and about a hundred and eighty. Every other API on PostgreSQL: signed in, the country rule, one row by id, inserts, and custom code."
        },
        {
            t: 310,
            text: "API Maker answered five to ten times as many as Hasura two, and three to five times as many as Hasura three. With four hundred connections at once, ninety nine percent of its answers still came within a hundred milliseconds. Hasura two needed one and a half seconds."
        },
        {
            t: 329,
            title: "MongoDB",
            text: "Now MongoDB. Open source Hasura two has none: its docs list MongoDB on Cloud and Enterprise only. Hasura three reaches it through a connector that only reads. On reads, API Maker answered close to four thousand four hundred requests a second, Hasura three about seven hundred and sixty: almost six times as many. And API Maker writes to MongoDB too: over two thousand inserts a second. The same table on MongoDB, in API Maker."
        },
        {
            t: 362,
            text: "API Testing again, the MongoDB instance, the same database, the same public customers table, and its get all API. The same ten customers."
        },
        {
            t: 375,
            title: "Your own logic",
            text: "Your own logic is where they differ most. In API Maker, a custom API is code you save in the panel; the server runs it at once, in itself or in a sandbox. In Hasura two, it is an Action: a web service that you write, host and keep running. Ours was plain Node.js with a connection pool, on the same server. Reading ten rows: about three thousand requests a second, against under six hundred."
        },
        {
            t: 402,
            text: "With no database: over ten thousand, against under a thousand. Even from its sandbox, API Maker answered over four times as many."
        },
        {
            t: 412,
            title: "CPU",
            text: "Where does the time go? A GraphQL request goes through Caddy, and then through Hasura. Each request cost the server two and a half milliseconds of CPU with Hasura two, and almost two with Hasura three. On API Maker, under half a millisecond: its web server is part of the same process. And it kept both CPUs busy: its numbers are what this server can do."
        },
        {
            t: 439,
            title: "Fairness checks",
            text: "Was Hasura held back? We checked. With its request log off, Hasura two gained five to ten percent. With no Caddy at all, it reached about one thousand and eighty requests a second; API Maker still answered four point seven times that. Forty nine of its fifty database connections sat idle, and its runtime used both CPUs."
        },
        {
            t: 462,
            title: "Memory",
            text: "Memory at rest. API Maker, one process with its web server and its panel, held forty seven megabytes, and its Redis three and a half. Hasura two, with Caddy and the Action service, about two hundred and eight. Hasura three, with its connectors and Caddy, about one hundred and three. Under load, API Maker stayed under eighty."
        },
        {
            t: 486,
            title: "Caching",
            text: "And caching. In API Maker's Instance API pages, in the PostgreSQL instance and the benchmark database, this table has caching on: one line of settings. Cached, the same server answered over fourteen thousand requests a second, and about sixteen thousand for one row: twenty one times Hasura two without a cache. Hasura's caching is on its paid plans, and the open source version three engine has none."
        },
        {
            t: 515,
            title: "Features",
            text: "What each one has. REST for every table in API Maker, with filters, fields and related rows; GraphQL in Hasura. API Maker reads and writes eight kinds of databases; open source Hasura two leaves MongoDB, MySQL, MariaDB and Oracle to its paid plans. API Maker runs hooks before and after every API, in code; Hasura uses permissions, Actions and event triggers. API Maker has its own web server; Hasura needs a proxy."
        },
        {
            t: 549,
            text: "And one REST call of API Maker can filter, pick fields, and bring related rows, even from another database."
        },
        {
            t: 557,
            title: "The process",
            text: "The process, in order. Two servers in Mumbai: the one under test, and the load generator. API Maker installed and timed, then the databases and data, set up through admin routes, closed again before any load. Twenty six scenarios, two rounds each, then ten to four hundred connections. Then the server rebuilt blank, Hasura installed and timed, the same data, Hasura two measured, then Hasura three, and the servers deleted once the data was saved."
        },
        {
            t: 588,
            title: "Recap",
            text: "To sum up. On the same server, API Maker served seven and a half times Hasura two, and almost five times Hasura three, on PostgreSQL. On MongoDB, almost six times, with writes too. A quarter of the memory, half a minute to install, and caching built in. The report is on apimaker.dev. API Maker. Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
