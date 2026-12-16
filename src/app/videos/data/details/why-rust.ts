// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoDetails } from '../../videos.types';

const DETAILS: VideoDetails = {
    learn: [
        "The server: a Linode Nanode, 1 GB and one shared vCPU",
        "A minute of load with autocannon: 1,900 requests a second",
        "Memory flat at about 51 MB, the CPU at 40 percent",
        "Cached reads: 9,100 requests a second",
        "A restart in a tenth of a second",
        "Underneath: one native program, no garbage collector",
        "The published numbers, and WebSockets"
    ],
    chapters: [
        {
            t: 0,
            title: "Intro"
        },
        {
            t: 12,
            title: "The usual way"
        },
        {
            t: 59,
            title: "The server"
        },
        {
            t: 79,
            title: "A minute of load"
        },
        {
            t: 104,
            title: "Memory and CPU"
        },
        {
            t: 132,
            title: "The cache"
        },
        {
            t: 146,
            title: "A restart"
        },
        {
            t: 159,
            title: "Underneath"
        },
        {
            t: 194,
            title: "The published numbers"
        },
        {
            t: 234,
            title: "Good to know"
        },
        {
            t: 260,
            title: "Built on standards"
        },
        {
            t: 282,
            title: "Recap"
        }
    ],
    tags: [
        "Rust backend",
        "API performance",
        "benchmark",
        "load testing",
        "autocannon",
        "low memory server",
        "cheap VPS",
        "Linode"
    ],
    transcript: [
        {
            t: 0,
            title: "Intro",
            text: "API Maker is written in Rust. In this video, we put it on the smallest server that Linode sells, for five dollars a month. Then we load it live, to see what Rust changes."
        },
        {
            t: 12,
            title: "The usual way",
            text: "A backend on a heavy runtime usually means problems. It needs a bigger server than its traffic needs. It pauses when a garbage collector runs. Its memory climbs with the load. And it takes seconds to start again. With API Maker, there is one native program, compiled for the machine. There is no garbage collector, so memory is freed the moment it is not used any more. So memory stays flat under load."
        },
        {
            t: 42,
            text: "And after a restart, it answers in a fraction of a second. In this video: the server, a minute of load, memory and CPU while it runs, the cache, a restart, what Rust does underneath, and the published numbers, with WebSockets too."
        },
        {
            t: 60,
            title: "The server",
            text: "Here is the server. It has one shared virtual CPU, and one gigabyte of memory. That has to hold API Maker, its MongoDB, its Redis, and two sandboxes. API Maker is one program. At rest, it uses a few dozen megabytes, on two threads."
        },
        {
            t: 80,
            title: "A minute of load",
            text: "From a second server on the private network, we run autocannon. It keeps a hundred connections busy for sixty seconds, on get all of a MongoDB table, read from the database every time. It sends over a hundred thousand requests. That is close to two thousand a second. Half of them are answered within about fifty milliseconds, and almost all within a hundred."
        },
        {
            t: 104,
            title: "Memory and CPU",
            text: "Meanwhile, on the server, we look every five seconds. API Maker uses about fifty megabytes of memory, the same from the first look to the last. It uses less than half of the one core. There is no pause, and no growth. And the rest of the core? It goes to MongoDB, on the same machine, and to the Docker proxy in front of it. Here the database is the limit, not API Maker."
        },
        {
            t: 132,
            title: "The cache",
            text: "Now a table with caching on. Get by id is answered from Redis. We get several times more requests a second, and almost every one comes back within twenty milliseconds, on the same five dollar server."
        },
        {
            t: 146,
            title: "A restart",
            text: "Now a restart: stop, then start. The first answer of an API comes after a fraction of a second. So an upgrade or a restart costs only that. There is no warm up."
        },
        {
            t: 160,
            title: "Underneath",
            text: "Why does it hold up? API Maker is compiled to native code for the machine. Its requests run on Tokio, where a few threads serve thousands of connections. Here, it uses two threads. Rust frees memory when its owner is done with it, at a known place in the code. So there is no garbage collector to pause the server. The compiler refuses code that could use freed memory, or race on data."
        },
        {
            t: 186,
            text: "And the database drivers, the TypeScript compiler, and the JavaScript engine for light code all run inside the same program."
        },
        {
            t: 195,
            title: "The published numbers",
            text: "The published benchmarks go further. They load Linode servers of every size, in the same way. Get all grows from over two thousand requests per second on the five dollar server, to over twelve thousand on eight dedicated cores. Today's run is a little lower. This small server landed on another processor, slower per core than the one of the published runs. WebSockets too. This same kind of server held tens of thousands of clients at once, each with its tokens and a subscription, until its memory was full."
        },
        {
            t: 228,
            text: "One server with eight cores and sixteen gigabytes held millions, with a few kilobytes for each client."
        },
        {
            t: 235,
            title: "Good to know",
            text: "Good to know. A shared CPU is shared. Runs differ by a few percent, and a neighbour can take some of it. The database ran on the same machine. On its own server, API Maker would have the core to itself. Every published page has the whole output of autocannon, and the memory of each process. Find them at docs.apimaker.dev, under Benchmarks."
        },
        {
            t: 261,
            title: "Built on standards",
            text: "The core is Rust. The compiler refuses the use of freed memory, and data races, before the server ever runs. It is one program, the same on every server, checked before an upgrade uses it. And your code, written by your team or by an AI assistant, runs on top of it, in sandboxes, with time limits."
        },
        {
            t: 283,
            title: "Recap",
            text: "To sum up. One native program runs on a five dollar server. It serves about two thousand requests a second from MongoDB, and several times more from the cache. Memory stays flat under load. A restart takes a fraction of a second. And the published numbers go over twelve thousand requests per second, and millions of WebSocket clients. API Maker. Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
