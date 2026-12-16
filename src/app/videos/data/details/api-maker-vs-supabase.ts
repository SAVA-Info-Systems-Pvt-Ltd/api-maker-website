// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoDetails } from '../../videos.types';

const DETAILS: VideoDetails = {
    learn: [
        "The rules and the four servers of the test",
        "Both installs, side by side, on the clock of the real run",
        "The same ten rows in API Maker and in Supabase Studio",
        "How autocannon measures requests per second and p99",
        "Every API: 4 to 27 times as many requests a second",
        "Why the gap: the path of one request, CPU per request",
        "Memory at rest, idle CPU, restarts, Supabase lean, caching",
        "What each one gives you, and how we did it"
    ],
    chapters: [
        {
            t: 0,
            title: "Intro"
        },
        {
            t: 15,
            title: "Why it matters"
        },
        {
            t: 33,
            title: "Meet the two"
        },
        {
            t: 63,
            title: "The setup"
        },
        {
            t: 138,
            title: "The install"
        },
        {
            t: 166,
            title: "The data"
        },
        {
            t: 241,
            title: "Measuring"
        },
        {
            t: 266,
            title: "Results"
        },
        {
            t: 317,
            title: "Why the gap"
        },
        {
            t: 349,
            title: "Memory and CPU"
        },
        {
            t: 380,
            title: "Restart"
        },
        {
            t: 399,
            title: "Supabase, lean"
        },
        {
            t: 424,
            title: "Caching"
        },
        {
            t: 454,
            title: "Features"
        },
        {
            t: 496,
            title: "The process"
        },
        {
            t: 526,
            title: "Recap"
        }
    ],
    tags: [
        "API Maker vs Supabase",
        "Supabase benchmark",
        "Supabase alternative",
        "self-hosted Supabase",
        "PostgREST",
        "PostgreSQL REST API",
        "API benchmark",
        "autocannon",
        "Linode",
        "requests per second",
        "backend performance"
    ],
    transcript: [
        {
            t: 0,
            title: "Intro",
            text: "API Maker and Supabase both give you APIs on top of PostgreSQL. So we put them to a fair test: the same server, the same data, and the same load. Here is everything we measured, and exactly how we measured it."
        },
        {
            t: 16,
            title: "Why it matters",
            text: "Why does it matter? A backend runs all day, every day, on a server you pay for. More requests from the same CPU, and less memory kept for itself, mean a smaller server, and a smaller bill. So: on the same machine, how much can each one do?"
        },
        {
            t: 34,
            title: "Meet the two",
            text: "First, the two. API Maker is one program, written in Rust: REST APIs for your tables, your own code, and an admin panel. This is version 4.6.0. Supabase is an open source set of services around PostgreSQL: PostgREST for REST, with Auth, Storage, Realtime, Edge Functions and the Studio, each in its own container. We used its self-hosted release, version 0.8.6."
        },
        {
            t: 63,
            title: "The setup",
            text: "The rules came before any server. The same kind of server for both. Each one installed the fastest way its docs give. The same ten rows in PostgreSQL. HTTPS on both. The operating system tuned the same way, product settings left at their defaults. And every API checked, before anything was measured. The servers: four machines on Akamai Cloud, also known as Linode, in Mumbai. The same plan for all: two dedicated virtual CPUs and four gigabytes of memory, on the same AMD EPYC 7713."
        },
        {
            t: 99,
            text: "Two run the products, each with its own load generator, on the private network. And the two servers under test ran on different physical hosts. What ran on each? API Maker 4.6.0, with Redis for its cache, and PostgreSQL eighteen. API Maker keeps its own settings in SQLite, inside itself. On the other server, Supabase with all of its default services: from Caddy and the Envoy gateway, to PostgREST, Auth, Realtime, Storage, Edge Functions, the Studio, and its own PostgreSQL seventeen."
        },
        {
            t: 136,
            text: "Twelve containers in all."
        },
        {
            t: 138,
            title: "The install",
            text: "Both installs started at the same second, on fresh servers. Here they are, on the clock of the real run. API Maker is one command: swap, kernel, Docker and Redis, all at once. About thirty seconds later, it was answering. Supabase used its quick start: the setup script, the Caddy add-on, then start. It pulled close to ten gigabytes of images, and answered after four minutes and forty seconds."
        },
        {
            t: 167,
            title: "The data",
            text: "Next, the data. The same ten customers on both, from the public API Maker benchmark dataset. Some tables are public. Some need a signed-in customer, Jennifer Davis on both. One has a row rule: you see only your own country. A pre hook in API Maker; a Row Level Security policy in Supabase. And two tables are cached, in API Maker only: Supabase has no cache of answers. Here is the public table in API Maker."
        },
        {
            t: 201,
            text: "We open API Testing, the page where any API can be tried. We pick the PostgreSQL instance, the benchmark database, the public customers, and get all, an API that API Maker made from the table. Send, and the ten customers come back. And here is Supabase Studio. Its Table Editor shows the same ten customers. Under Database, the policies guard them: anyone reads the public table, signed-in users read theirs, and users read only their own country."
        },
        {
            t: 237,
            text: "And the Edge Functions hold the custom code of the test."
        },
        {
            t: 242,
            title: "Measuring",
            text: "How do you measure an API? With autocannon, a load tool. It keeps one hundred connections busy: each sends a request, and the next one the moment an answer arrives. For fifteen seconds, it counts the answers every second, and times each one. The p99 time: ninety nine answers out of a hundred came within it. Two rounds per test, and we show the average."
        },
        {
            t: 267,
            title: "Results",
            text: "First test: read a whole table, all ten rows, with no sign in. API Maker answered close to five thousand requests every second. Supabase, a little over six hundred. Almost eight times as many. And ninety nine answers out of a hundred came back within about twenty four milliseconds from API Maker, against over six hundred from Supabase. One test can be lucky, so we measured every call both serve: signed-in reads, the country rule, one row by id, inserts and updates, and custom code."
        },
        {
            t: 302,
            text: "On every one, API Maker answered four to twenty seven times as many requests. The widest gap is custom code: API Maker runs it inside the server, while an Edge Function runs in a separate runtime, behind the gateway."
        },
        {
            t: 318,
            title: "Why the gap",
            text: "Why so wide? Follow one request. On the Supabase server, it passes Caddy, then the Envoy gateway, which checks the API key, then PostgREST, and only then PostgreSQL, each a container of its own. On the API Maker server, one process ends HTTPS, checks access, and asks PostgreSQL. So each read cost the Supabase server about three milliseconds of CPU, and the API Maker server under half a millisecond."
        },
        {
            t: 349,
            title: "Memory and CPU",
            text: "Now memory, with no request at all. The whole API Maker server used about five hundred and forty megabytes; the Supabase server, close to one point eight gigabytes. API Maker, PostgreSQL and Redis held about eighty megabytes together; the twelve containers of Supabase, over a gigabyte. And idle, the Supabase server kept about sixteen percent of its CPU busy, with health checks every few seconds. API Maker's stayed under two percent."
        },
        {
            t: 380,
            title: "Restart",
            text: "And a restart, after an upgrade or a crash? API Maker answered again in under one second; Supabase, in about twelve and a half. Right after a restart, the first call of custom code took a few milliseconds on API Maker, and around four hundred for an Edge Function."
        },
        {
            t: 399,
            title: "Supabase, lean",
            text: "Is it fair to run every Supabase service? It is what its quick start installs. Still, we tried it lean too. We stopped seven services a REST API does not need, and kept Caddy, Envoy, PostgREST, Auth and PostgreSQL. Supabase answered about sixteen percent more. API Maker still answered close to seven times as many reads."
        },
        {
            t: 425,
            title: "Caching",
            text: "API Maker can go further. In its Instance API pages, under PostgreSQL and the benchmark database, this table has caching on: one line of settings. Answers are kept in Redis, and cleared when a row changes. The same server then answered about twelve thousand requests a second for the whole table, and close to fourteen thousand for one row. Supabase has no cache of answers: every read goes to PostgreSQL."
        },
        {
            t: 454,
            title: "Features",
            text: "Speed is not everything, so what does each one give you? API Maker connects eight kinds of databases at once, MongoDB to Oracle; Supabase is one PostgreSQL per project. Your code: eight languages in API Maker; Edge Functions in TypeScript, or SQL, in Supabase. HTTPS is built into API Maker; Supabase puts Caddy in front. Supabase builds in file storage, magic links and GraphQL. In API Maker, those are custom APIs, sign-in through Google, Azure AD or AWS Cognito, and REST calls that filter, pick fields and bring related rows."
        },
        {
            t: 496,
            title: "The process",
            text: "The whole process, in order. The plan first. Four servers made, Ubuntu's background jobs stopped, both installs at the same second, the same kernel settings and swap, the same data, every API checked. Then each test: a restart, a minute at rest, a warm up, fifteen seconds of load, two rounds, CPU and memory sampled every second. Finally, every file copied, and the servers deleted, about forty minutes after they were made."
        },
        {
            t: 527,
            title: "Recap",
            text: "To sum up. On the same server, API Maker answered close to eight times as many reads, and four to twenty seven times as many requests on every API. About a third of the memory. Installed in thirty seconds instead of almost five minutes, and restarted in under a second. Every command and number is in the report, on apimaker.dev. API Maker. Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
