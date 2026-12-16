/*
 * The API Maker WebSocket benchmarks the website shows : WRITTEN by
 * api_maker_be_rust/tools/bench_linode_helper_files/ws_website.mjs from the reports of the docs
 * (benchmarks/websockets/*.html), never by hand. Linode servers in Mumbai, API Maker installed by its installer with
 * MongoDB and Redis in Docker on the same server ; a second server opens WebSocket clients, each with both tokens
 * (x-am-authorization + x-am-user-authorization) and a subscription of its own, until the server is full (what
 * ended first is `limit` : its memory on every server since the installer sizes the open files from it), and
 * autocannon makes the HTTP calls which notify them, 60 seconds a run.
 */
export interface WsBenchNumbers {
    slug: string;               // the page of the docs : https://docs.apimaker.dev/v4/docs/benchmarks/websockets/<slug>.html
    clients: number;            // connected at the same time, each with both tokens and one subscription
    perClientKB: number;        // what one more client costs the server, in all
    apiMakerKB: number;         // … in the API Maker process
    kernelKB: number;           // … in the Linux kernel (its socket)
    redisKB: number;            // … in Redis (its subscription)
    connect: number;            // new clients a second : connect with both tokens, leave
    subscribe: number;          // … connect with both tokens, subscribe, leave
    checked: number;            // … on an event with a can user connect code (run in the server)
    checkedDb: number;          // … whose code reads the database
    checkedSandbox: number;     // … whose code runs in the sandbox
    deliveryP50: number;        // ms, a notification for one person, from the HTTP call to the client (paced)
    deliveryP99: number;
    onePerSecond: number;       // notifications a second, each for one person, as many as the server takes
    broadcastPerSecond: number; // notifications a second of broadcasts to 1,000 clients
    broadcastP50: number;       // ms, a broadcast to 1,000 clients (paced)
    insertPerSecond: number;    // notifications a second of rows inserted, told to 100 clients
    clientsLetIn: number;       // every client the run let in
    notifications: number;      // every notification the clients received
    failures: number;
}

export interface WsBenchServer extends WsBenchNumbers {
    kind: 'shared' | 'dedicated';
    vcpus: number;
    ramGB: number;
    price: number;              // USD a month
    plan: string;
    cpu: string;
    date: string;
    limit: 'memory' | 'connections' | 'run';   // what ended first
    ramUsableMB: number;
    apiMakerRestMB: number;     // the process with no client
    apiMakerFullMB: number;     // … with every client connected
    redisFullMB: number;
    kernelFullMB: number;
    usedFullMB: number;         // the whole server, with every client connected
    availableFullMB: number;
    getAll: number;             // get all with both tokens, req/s, no WebSocket client
    getAllFull: number;         // … with every client connected
    restartClients: number;     // clients connected when API Maker was restarted ; 0 when no restart was measured
    restartSeconds: number;     // … all back after, in seconds ; -1 when they were not all back after 25 minutes
    subscribeOutput: string;    // what the load tool printed for connect, subscribe, leave
    emitOutput: string;         // what autocannon printed for the emit event WS API
}

// API servers which share one Redis : the same vCPUs and memory in all, as one server or several.
export interface WsBenchCluster extends WsBenchNumbers {
    servers: number;
    vcpus: number;              // of each server
    ramGB: number;
    price: number;              // USD a month, the API servers together
    dropped: number;            // clients dropped when one server stopped
    droppedOf: number;
    backSeconds: number;        // … all back after
    redisMB: number;            // the data of Redis with every client connected
}

// How the runs were made.
export const WS_BENCH_RUN = {
    version: '4.0.0',
    date: '2026-10-14',
    duration: 60,
    lanes: 100,
    pace: 1000,
    broadcastClients: 1000,
    tableClients: 100,
    dataset: 'https://apimaker.dev/json/benchmark_dataset.json'
};

export const WS_BENCH_SERVERS: WsBenchServer[] = [
    {
        slug: 'linode-shared-1-vcpu-1gb',
        clients: 26484,
        perClientKB: 8.6,
        apiMakerKB: 3.3,
        kernelKB: 4.3,
        redisKB: 1,
        connect: 5302,
        subscribe: 2602,
        checked: 2097,
        checkedDb: 959,
        checkedSandbox: 1960,
        deliveryP50: 2.51,
        deliveryP99: 3.82,
        onePerSecond: 5216,
        broadcastPerSecond: 72245,
        broadcastP50: 10.3,
        insertPerSecond: 40498,
        clientsLetIn: 1178093,
        notifications: 8974494,
        failures: 0,
        kind: 'shared',
        vcpus: 1,
        ramGB: 1,
        price: 5,
        plan: 'Linode Nanode 1 GB',
        cpu: 'AMD EPYC 7642',
        date: '2026-10-14',
        limit: 'memory',
        ramUsableMB: 961,
        apiMakerRestMB: 103,
        apiMakerFullMB: 126,
        redisFullMB: 30,
        kernelFullMB: 200,
        usedFullMB: 813,
        availableFullMB: 149,
        getAll: 2095,
        getAllFull: 1983,
        restartClients: 19863,
        restartSeconds: 10,
        subscribeOutput: '$ am_ws_load churn -c 100 -d 60 "ws://<server>:38246/?x-am-authorization=<token>&x-am-user-authorization=<token>" --register \'order-updates\'\nRunning 60s test @ ws://<server>:38246\n100 clients at a time : connect, CONNECTED, REGISTER, leave\n\n┌─────────────┬──────────┬──────────┬──────────┬──────────┬──────────┬─────────┬──────────┐\n│ Stat        │ 2.5%     │ 50%      │ 97.5%    │ 99%      │ Avg      │ Stdev   │ Max      │\n├─────────────┼──────────┼──────────┼──────────┼──────────┼──────────┼─────────┼──────────┤\n│ TCP connect │ 0.27 ms  │ 0.34 ms  │ 0.66 ms  │ 0.77 ms  │ 0.37 ms  │ 0.12 ms │ 4.08 ms  │\n├─────────────┼──────────┼──────────┼──────────┼──────────┼──────────┼─────────┼──────────┤\n│ CONNECTED   │ 3.86 ms  │ 8 ms     │ 14.14 ms │ 15.9 ms  │ 8.26 ms  │ 2.58 ms │ 27.74 ms │\n├─────────────┼──────────┼──────────┼──────────┼──────────┼──────────┼─────────┼──────────┤\n│ REGISTER    │ 23.02 ms │ 33.22 ms │ 44.22 ms │ 47.49 ms │ 33.27 ms │ 5.18 ms │ 65.66 ms │\n├─────────────┼──────────┼──────────┼──────────┼──────────┼──────────┼─────────┼──────────┤\n│ Left        │ 27.95 ms │ 38.27 ms │ 49.89 ms │ 53.54 ms │ 38.39 ms │ 5.29 ms │ 71.55 ms │\n└─────────────┴──────────┴──────────┴──────────┴──────────┴──────────┴─────────┴──────────┘\n┌─────────────┬───────┬───────┬───────┬───────┬─────────┬────────┬───────┐\n│ Stat        │ 1%    │ 2.5%  │ 50%   │ 97.5% │ Avg     │ Stdev  │ Min   │\n├─────────────┼───────┼───────┼───────┼───────┼─────────┼────────┼───────┤\n│ Clients/Sec │ 2,086 │ 2,400 │ 2,625 │ 2,763 │ 2,604.9 │ 110.13 │ 2,086 │\n└─────────────┴───────┴───────┴───────┴───────┴─────────┴────────┴───────┘\n\nTime from the start of the connection to each step. Clients counted once per second.\n# of samples: 60\n\n156k clients let in in 60.06s, 0 refused or lost',
        emitOutput: '$ autocannon -c 100 -d 60 -w 4 -l -m POST -b \'{"name":"order-updates","eventData":{"recipientId":"<id of a client>","t":<now>,"type":"order-updated","order_no":1001,"status":"SHIPPED"}}\' -H "x-am-authorization: <token>" -H "x-am-user-authorization: <token>" -H "content-type: application/json" "http://<server>:38246/api/system-api/bench/emit-event-ws"\nRunning 60s test @ http://<server>:38246/api/system-api/bench/emit-event-ws\n100 connections\n4 workers\n\n┌─────────┬───────┬───────┬───────┬───────┬──────────┬─────────┬───────┐\n│ Stat    │ 2.5%  │ 50%   │ 97.5% │ 99%   │ Avg      │ Stdev   │ Max   │\n├─────────┼───────┼───────┼───────┼───────┼──────────┼─────────┼───────┤\n│ Latency │ 12 ms │ 18 ms │ 26 ms │ 30 ms │ 18.38 ms │ 3.72 ms │ 65 ms │\n└─────────┴───────┴───────┴───────┴───────┴──────────┴─────────┴───────┘\n┌───────────┬─────────┬─────────┬────────┬─────────┬──────────┬────────┬─────────┐\n│ Stat      │ 1%      │ 2.5%    │ 50%    │ 97.5%   │ Avg      │ Stdev  │ Min     │\n├───────────┼─────────┼─────────┼────────┼─────────┼──────────┼────────┼─────────┤\n│ Req/Sec   │ 3,957   │ 4,571   │ 5,315  │ 5,679   │ 5,284.52 │ 290.39 │ 3,956   │\n├───────────┼─────────┼─────────┼────────┼─────────┼──────────┼────────┼─────────┤\n│ Bytes/Sec │ 1.41 MB │ 1.63 MB │ 1.9 MB │ 2.03 MB │ 1.89 MB  │ 104 kB │ 1.41 MB │\n└───────────┴─────────┴─────────┴────────┴─────────┴──────────┴────────┴─────────┘\n\nReq/Bytes counts sampled once per second.\n# of samples: 240\n\n317k requests in 60.04s, 113 MB read'
    },
    {
        slug: 'linode-shared-2-vcpu-4gb',
        clients: 338016,
        perClientKB: 8.5,
        apiMakerKB: 3.1,
        kernelKB: 4.3,
        redisKB: 1,
        connect: 9504,
        subscribe: 4041,
        checked: 3438,
        checkedDb: 1605,
        checkedSandbox: 3031,
        deliveryP50: 1.45,
        deliveryP99: 3.15,
        onePerSecond: 7562,
        broadcastPerSecond: 103387,
        broadcastP50: 8.8,
        insertPerSecond: 59275,
        clientsLetIn: 2479554,
        notifications: 12715952,
        failures: 0,
        kind: 'shared',
        vcpus: 2,
        ramGB: 4,
        price: 24,
        plan: 'Linode 4 GB',
        cpu: 'AMD EPYC 7642',
        date: '2026-10-14',
        limit: 'memory',
        ramUsableMB: 3915,
        apiMakerRestMB: 110,
        apiMakerFullMB: 1110,
        redisFullMB: 356,
        kernelFullMB: 1635,
        usedFullMB: 3417,
        availableFullMB: 499,
        getAll: 3379,
        getAllFull: 3006,
        restartClients: 253512,
        restartSeconds: 90,
        subscribeOutput: '$ am_ws_load churn -c 100 -d 60 "ws://<server>:38246/?x-am-authorization=<token>&x-am-user-authorization=<token>" --register \'order-updates\'\nRunning 60s test @ ws://<server>:38246\n100 clients at a time : connect, CONNECTED, REGISTER, leave\n\n┌─────────────┬──────────┬──────────┬──────────┬──────────┬──────────┬─────────┬──────────┐\n│ Stat        │ 2.5%     │ 50%      │ 97.5%    │ 99%      │ Avg      │ Stdev   │ Max      │\n├─────────────┼──────────┼──────────┼──────────┼──────────┼──────────┼─────────┼──────────┤\n│ TCP connect │ 0.15 ms  │ 0.21 ms  │ 0.37 ms  │ 0.53 ms  │ 0.23 ms  │ 0.17 ms │ 9.45 ms  │\n├─────────────┼──────────┼──────────┼──────────┼──────────┼──────────┼─────────┼──────────┤\n│ CONNECTED   │ 1.56 ms  │ 4.8 ms   │ 9.02 ms  │ 10.02 ms │ 4.93 ms  │ 1.95 ms │ 24.85 ms │\n├─────────────┼──────────┼──────────┼──────────┼──────────┼──────────┼─────────┼──────────┤\n│ REGISTER    │ 13.98 ms │ 21.47 ms │ 29.3 ms  │ 31.2 ms  │ 21.51 ms │ 3.86 ms │ 54.14 ms │\n├─────────────┼──────────┼──────────┼──────────┼──────────┼──────────┼─────────┼──────────┤\n│ Left        │ 16.94 ms │ 24.59 ms │ 33.25 ms │ 35.42 ms │ 24.73 ms │ 4.13 ms │ 64.22 ms │\n└─────────────┴──────────┴──────────┴──────────┴──────────┴──────────┴─────────┴──────────┘\n┌─────────────┬───────┬───────┬───────┬───────┬─────────┬────────┬───────┐\n│ Stat        │ 1%    │ 2.5%  │ 50%   │ 97.5% │ Avg     │ Stdev  │ Min   │\n├─────────────┼───────┼───────┼───────┼───────┼─────────┼────────┼───────┤\n│ Clients/Sec │ 3,652 │ 3,657 │ 4,075 │ 4,381 │ 4,044.7 │ 195.87 │ 3,652 │\n└─────────────┴───────┴───────┴───────┴───────┴─────────┴────────┴───────┘\n\nTime from the start of the connection to each step. Clients counted once per second.\n# of samples: 60\n\n243k clients let in in 60.06s, 0 refused or lost',
        emitOutput: '$ autocannon -c 100 -d 60 -w 4 -l -m POST -b \'{"name":"order-updates","eventData":{"recipientId":"<id of a client>","t":<now>,"type":"order-updated","order_no":1001,"status":"SHIPPED"}}\' -H "x-am-authorization: <token>" -H "x-am-user-authorization: <token>" -H "content-type: application/json" "http://<server>:38246/api/system-api/bench/emit-event-ws"\nRunning 60s test @ http://<server>:38246/api/system-api/bench/emit-event-ws\n100 connections\n4 workers\n\n┌─────────┬──────┬───────┬───────┬───────┬──────────┬─────────┬───────┐\n│ Stat    │ 2.5% │ 50%   │ 97.5% │ 99%   │ Avg      │ Stdev   │ Max   │\n├─────────┼──────┼───────┼───────┼───────┼──────────┼─────────┼───────┤\n│ Latency │ 8 ms │ 12 ms │ 18 ms │ 19 ms │ 12.52 ms │ 2.55 ms │ 47 ms │\n└─────────┴──────┴───────┴───────┴───────┴──────────┴─────────┴───────┘\n┌───────────┬─────────┬─────────┬─────────┬────────┬──────────┬────────┬─────────┐\n│ Stat      │ 1%      │ 2.5%    │ 50%     │ 97.5%  │ Avg      │ Stdev  │ Min     │\n├───────────┼─────────┼─────────┼─────────┼────────┼──────────┼────────┼─────────┤\n│ Req/Sec   │ 6,543   │ 7,063   │ 7,639   │ 8,131  │ 7,656.74 │ 303.3  │ 6,540   │\n├───────────┼─────────┼─────────┼─────────┼────────┼──────────┼────────┼─────────┤\n│ Bytes/Sec │ 2.34 MB │ 2.52 MB │ 2.73 MB │ 2.9 MB │ 2.73 MB  │ 108 kB │ 2.33 MB │\n└───────────┴─────────┴─────────┴─────────┴────────┴──────────┴────────┴─────────┘\n\nReq/Bytes counts sampled once per second.\n# of samples: 240\n\n459k requests in 60.04s, 164 MB read'
    },
    {
        slug: 'linode-shared-4-vcpu-8gb',
        clients: 801972,
        perClientKB: 8.7,
        apiMakerKB: 3.3,
        kernelKB: 4.4,
        redisKB: 1.1,
        connect: 12826,
        subscribe: 7009,
        checked: 5916,
        checkedDb: 2735,
        checkedSandbox: 5243,
        deliveryP50: 1.06,
        deliveryP99: 2.03,
        onePerSecond: 13441,
        broadcastPerSecond: 147974,
        broadcastP50: 7.6,
        insertPerSecond: 92279,
        clientsLetIn: 4344936,
        notifications: 18566111,
        failures: 0,
        kind: 'shared',
        vcpus: 4,
        ramGB: 8,
        price: 48,
        plan: 'Linode 8 GB',
        cpu: 'AMD EPYC 7642',
        date: '2026-10-14',
        limit: 'memory',
        ramUsableMB: 7941,
        apiMakerRestMB: 118,
        apiMakerFullMB: 2495,
        redisFullMB: 808,
        kernelFullMB: 3715,
        usedFullMB: 6937,
        availableFullMB: 1005,
        getAll: 6072,
        getAllFull: 4767,
        restartClients: 601479,
        restartSeconds: 189.1,
        subscribeOutput: '$ am_ws_load churn -c 100 -d 60 "ws://<server>:38246/?x-am-authorization=<token>&x-am-user-authorization=<token>" --register \'order-updates\'\nRunning 60s test @ ws://<server>:38246\n100 clients at a time : connect, CONNECTED, REGISTER, leave\n\n┌─────────────┬─────────┬──────────┬──────────┬─────────┬──────────┬─────────┬──────────┐\n│ Stat        │ 2.5%    │ 50%      │ 97.5%    │ 99%     │ Avg      │ Stdev   │ Max      │\n├─────────────┼─────────┼──────────┼──────────┼─────────┼──────────┼─────────┼──────────┤\n│ TCP connect │ 0.16 ms │ 0.22 ms  │ 0.38 ms  │ 0.46 ms │ 0.23 ms  │ 0.11 ms │ 12.13 ms │\n├─────────────┼─────────┼──────────┼──────────┼─────────┼──────────┼─────────┼──────────┤\n│ CONNECTED   │ 0.91 ms │ 2.97 ms  │ 6.11 ms  │ 6.8 ms  │ 3.11 ms  │ 1.37 ms │ 18.26 ms │\n├─────────────┼─────────┼──────────┼──────────┼─────────┼──────────┼─────────┼──────────┤\n│ REGISTER    │ 7.79 ms │ 12.53 ms │ 17.74 ms │ 18.9 ms │ 12.59 ms │ 2.5 ms  │ 30.26 ms │\n├─────────────┼─────────┼──────────┼──────────┼─────────┼──────────┼─────────┼──────────┤\n│ Left        │ 9.38 ms │ 14.1 ms  │ 19.86 ms │ 21.1 ms │ 14.24 ms │ 2.64 ms │ 32.99 ms │\n└─────────────┴─────────┴──────────┴──────────┴─────────┴──────────┴─────────┴──────────┘\n┌─────────────┬───────┬───────┬───────┬───────┬─────────┬────────┬───────┐\n│ Stat        │ 1%    │ 2.5%  │ 50%   │ 97.5% │ Avg     │ Stdev  │ Min   │\n├─────────────┼───────┼───────┼───────┼───────┼─────────┼────────┼───────┤\n│ Clients/Sec │ 6,048 │ 6,353 │ 6,988 │ 7,985 │ 7,016.0 │ 440.19 │ 6,048 │\n└─────────────┴───────┴───────┴───────┴───────┴─────────┴────────┴───────┘\n\nTime from the start of the connection to each step. Clients counted once per second.\n# of samples: 60\n\n421k clients let in in 60.06s, 0 refused or lost',
        emitOutput: '$ autocannon -c 100 -d 60 -w 5 -l -m POST -b \'{"name":"order-updates","eventData":{"recipientId":"<id of a client>","t":<now>,"type":"order-updated","order_no":1001,"status":"SHIPPED"}}\' -H "x-am-authorization: <token>" -H "x-am-user-authorization: <token>" -H "content-type: application/json" "http://<server>:38246/api/system-api/bench/emit-event-ws"\nRunning 60s test @ http://<server>:38246/api/system-api/bench/emit-event-ws\n100 connections\n5 workers\n\n┌─────────┬──────┬──────┬───────┬───────┬─────────┬─────────┬───────┐\n│ Stat    │ 2.5% │ 50%  │ 97.5% │ 99%   │ Avg     │ Stdev   │ Max   │\n├─────────┼──────┼──────┼───────┼───────┼─────────┼─────────┼───────┤\n│ Latency │ 4 ms │ 7 ms │ 10 ms │ 11 ms │ 6.76 ms │ 1.47 ms │ 26 ms │\n└─────────┴──────┴──────┴───────┴───────┴─────────┴─────────┴───────┘\n┌───────────┬─────────┬─────────┬─────────┬─────────┬───────────┬────────┬─────────┐\n│ Stat      │ 1%      │ 2.5%    │ 50%     │ 97.5%   │ Avg       │ Stdev  │ Min     │\n├───────────┼─────────┼─────────┼─────────┼─────────┼───────────┼────────┼─────────┤\n│ Req/Sec   │ 11,431  │ 13,071  │ 13,767  │ 14,607  │ 13,710.67 │ 471.67 │ 11,431  │\n├───────────┼─────────┼─────────┼─────────┼─────────┼───────────┼────────┼─────────┤\n│ Bytes/Sec │ 4.08 MB │ 4.67 MB │ 4.92 MB │ 5.22 MB │ 4.89 MB   │ 168 kB │ 4.08 MB │\n└───────────┴─────────┴─────────┴─────────┴─────────┴───────────┴────────┴─────────┘\n\nReq/Bytes counts sampled once per second.\n# of samples: 300\n\n823k requests in 60.02s, 294 MB read'
    },
    {
        slug: 'linode-shared-8-vcpu-32gb',
        clients: 3662564,
        perClientKB: 8.8,
        apiMakerKB: 3.2,
        kernelKB: 4.5,
        redisKB: 1.1,
        connect: 24719,
        subscribe: 10939,
        checked: 9280,
        checkedDb: 4381,
        checkedSandbox: 7741,
        deliveryP50: 0.94,
        deliveryP99: 6.54,
        onePerSecond: 21208,
        broadcastPerSecond: 196995,
        broadcastP50: 8.7,
        insertPerSecond: 136942,
        clientsLetIn: 8562774,
        notifications: 22866139,
        failures: 0,
        kind: 'shared',
        vcpus: 8,
        ramGB: 32,
        price: 192,
        plan: 'Linode 32 GB',
        cpu: 'AMD EPYC 7642',
        date: '2026-10-14',
        limit: 'memory',
        ramUsableMB: 32095,
        apiMakerRestMB: 121,
        apiMakerFullMB: 10196,
        redisFullMB: 3533,
        kernelFullMB: 16443,
        usedFullMB: 27618,
        availableFullMB: 4478,
        getAll: 9529,
        getAllFull: 3997,
        restartClients: 0,
        restartSeconds: 0,
        subscribeOutput: '$ am_ws_load churn -c 100 -d 60 "ws://<server>:38246/?x-am-authorization=<token>&x-am-user-authorization=<token>" --register \'order-updates\'\nRunning 60s test @ ws://<server>:38246\n100 clients at a time : connect, CONNECTED, REGISTER, leave\n\n┌─────────────┬─────────┬─────────┬──────────┬──────────┬─────────┬─────────┬──────────┐\n│ Stat        │ 2.5%    │ 50%     │ 97.5%    │ 99%      │ Avg     │ Stdev   │ Max      │\n├─────────────┼─────────┼─────────┼──────────┼──────────┼─────────┼─────────┼──────────┤\n│ TCP connect │ 0.18 ms │ 0.23 ms │ 0.47 ms  │ 0.66 ms  │ 0.26 ms │ 0.23 ms │ 16.18 ms │\n├─────────────┼─────────┼─────────┼──────────┼──────────┼─────────┼─────────┼──────────┤\n│ CONNECTED   │ 0.72 ms │ 2.1 ms  │ 4.35 ms  │ 5.12 ms  │ 2.21 ms │ 1.03 ms │ 22.69 ms │\n├─────────────┼─────────┼─────────┼──────────┼──────────┼─────────┼─────────┼──────────┤\n│ REGISTER    │ 5.05 ms │ 7.91 ms │ 11.64 ms │ 13.37 ms │ 8.08 ms │ 2.11 ms │ 54.66 ms │\n├─────────────┼─────────┼─────────┼──────────┼──────────┼─────────┼─────────┼──────────┤\n│ Left        │ 5.96 ms │ 8.9 ms  │ 13.07 ms │ 14.94 ms │ 9.12 ms │ 2.3 ms  │ 56.42 ms │\n└─────────────┴─────────┴─────────┴──────────┴──────────┴─────────┴─────────┴──────────┘\n┌─────────────┬───────┬───────┬────────┬────────┬──────────┬─────────┬───────┐\n│ Stat        │ 1%    │ 2.5%  │ 50%    │ 97.5%  │ Avg      │ Stdev   │ Min   │\n├─────────────┼───────┼───────┼────────┼────────┼──────────┼─────────┼───────┤\n│ Clients/Sec │ 4,045 │ 9,217 │ 11,172 │ 11,916 │ 10,949.8 │ 1037.85 │ 4,045 │\n└─────────────┴───────┴───────┴────────┴────────┴──────────┴─────────┴───────┘\n\nTime from the start of the connection to each step. Clients counted once per second.\n# of samples: 60\n\n657k clients let in in 60.06s, 0 refused or lost',
        emitOutput: '$ autocannon -c 100 -d 60 -w 10 -l -m POST -b \'{"name":"order-updates","eventData":{"recipientId":"<id of a client>","t":<now>,"type":"order-updated","order_no":1001,"status":"SHIPPED"}}\' -H "x-am-authorization: <token>" -H "x-am-user-authorization: <token>" -H "content-type: application/json" "http://<server>:38246/api/system-api/bench/emit-event-ws"\nRunning 60s test @ http://<server>:38246/api/system-api/bench/emit-event-ws\n100 connections\n10 workers\n\n┌─────────┬──────┬──────┬───────┬──────┬────────┬─────────┬───────┐\n│ Stat    │ 2.5% │ 50%  │ 97.5% │ 99%  │ Avg    │ Stdev   │ Max   │\n├─────────┼──────┼──────┼───────┼──────┼────────┼─────────┼───────┤\n│ Latency │ 2 ms │ 4 ms │ 6 ms  │ 8 ms │ 4.1 ms │ 1.36 ms │ 52 ms │\n└─────────┴──────┴──────┴───────┴──────┴────────┴─────────┴───────┘\n┌───────────┬─────────┬─────────┬─────────┬─────────┬───────────┬──────────┬─────────┐\n│ Stat      │ 1%      │ 2.5%    │ 50%     │ 97.5%   │ Avg       │ Stdev    │ Min     │\n├───────────┼─────────┼─────────┼─────────┼─────────┼───────────┼──────────┼─────────┤\n│ Req/Sec   │ 10,303  │ 12,919  │ 21,983  │ 23,727  │ 21,627.47 │ 2,180.19 │ 10,297  │\n├───────────┼─────────┼─────────┼─────────┼─────────┼───────────┼──────────┼─────────┤\n│ Bytes/Sec │ 3.68 MB │ 4.61 MB │ 7.85 MB │ 8.47 MB │ 7.72 MB   │ 778 kB   │ 3.68 MB │\n└───────────┴─────────┴─────────┴─────────┴─────────┴───────────┴──────────┴─────────┘\n\nReq/Bytes counts sampled once per second.\n# of samples: 600\n\n1298k requests in 60.01s, 463 MB read'
    },
    {
        slug: 'linode-dedicated-2-vcpu-4gb',
        clients: 338006,
        perClientKB: 8.5,
        apiMakerKB: 3.1,
        kernelKB: 4.3,
        redisKB: 1,
        connect: 7077,
        subscribe: 3464,
        checked: 2891,
        checkedDb: 1368,
        checkedSandbox: 2550,
        deliveryP50: 1.74,
        deliveryP99: 3.7,
        onePerSecond: 6618,
        broadcastPerSecond: 69874,
        broadcastP50: 10.3,
        insertPerSecond: 49312,
        clientsLetIn: 2080093,
        notifications: 9736661,
        failures: 0,
        kind: 'dedicated',
        vcpus: 2,
        ramGB: 4,
        price: 36,
        plan: 'Linode Dedicated 4 GB',
        cpu: 'AMD EPYC 7642',
        date: '2026-10-14',
        limit: 'memory',
        ramUsableMB: 3915,
        apiMakerRestMB: 109,
        apiMakerFullMB: 1108,
        redisFullMB: 356,
        kernelFullMB: 1627,
        usedFullMB: 3465,
        availableFullMB: 451,
        getAll: 3058,
        getAllFull: 2614,
        restartClients: 253504,
        restartSeconds: 159.1,
        subscribeOutput: '$ am_ws_load churn -c 100 -d 60 "ws://<server>:38246/?x-am-authorization=<token>&x-am-user-authorization=<token>" --register \'order-updates\'\nRunning 60s test @ ws://<server>:38246\n100 clients at a time : connect, CONNECTED, REGISTER, leave\n\n┌─────────────┬──────────┬──────────┬──────────┬──────────┬──────────┬─────────┬──────────┐\n│ Stat        │ 2.5%     │ 50%      │ 97.5%    │ 99%      │ Avg      │ Stdev   │ Max      │\n├─────────────┼──────────┼──────────┼──────────┼──────────┼──────────┼─────────┼──────────┤\n│ TCP connect │ 0.18 ms  │ 0.23 ms  │ 0.41 ms  │ 0.62 ms  │ 0.26 ms  │ 0.17 ms │ 11.2 ms  │\n├─────────────┼──────────┼──────────┼──────────┼──────────┼──────────┼─────────┼──────────┤\n│ CONNECTED   │ 1.78 ms  │ 5.65 ms  │ 10.66 ms │ 11.66 ms │ 5.79 ms  │ 2.32 ms │ 22.85 ms │\n├─────────────┼──────────┼──────────┼──────────┼──────────┼──────────┼─────────┼──────────┤\n│ REGISTER    │ 16.31 ms │ 25.15 ms │ 33.15 ms │ 35.04 ms │ 25.02 ms │ 4.22 ms │ 46.3 ms  │\n├─────────────┼──────────┼──────────┼──────────┼──────────┼──────────┼─────────┼──────────┤\n│ Left        │ 20.05 ms │ 28.83 ms │ 37.7 ms  │ 39.55 ms │ 28.85 ms │ 4.41 ms │ 52.58 ms │\n└─────────────┴──────────┴──────────┴──────────┴──────────┴──────────┴─────────┴──────────┘\n┌─────────────┬───────┬───────┬───────┬───────┬─────────┬───────┬───────┐\n│ Stat        │ 1%    │ 2.5%  │ 50%   │ 97.5% │ Avg     │ Stdev │ Min   │\n├─────────────┼───────┼───────┼───────┼───────┼─────────┼───────┼───────┤\n│ Clients/Sec │ 3,378 │ 3,383 │ 3,463 │ 3,576 │ 3,467.1 │ 50.75 │ 3,378 │\n└─────────────┴───────┴───────┴───────┴───────┴─────────┴───────┴───────┘\n\nTime from the start of the connection to each step. Clients counted once per second.\n# of samples: 60\n\n208k clients let in in 60.06s, 0 refused or lost',
        emitOutput: '$ autocannon -c 100 -d 60 -w 4 -l -m POST -b \'{"name":"order-updates","eventData":{"recipientId":"<id of a client>","t":<now>,"type":"order-updated","order_no":1001,"status":"SHIPPED"}}\' -H "x-am-authorization: <token>" -H "x-am-user-authorization: <token>" -H "content-type: application/json" "http://<server>:38246/api/system-api/bench/emit-event-ws"\nRunning 60s test @ http://<server>:38246/api/system-api/bench/emit-event-ws\n100 connections\n4 workers\n\n┌─────────┬──────┬───────┬───────┬───────┬──────────┬─────────┬───────┐\n│ Stat    │ 2.5% │ 50%   │ 97.5% │ 99%   │ Avg      │ Stdev   │ Max   │\n├─────────┼──────┼───────┼───────┼───────┼──────────┼─────────┼───────┤\n│ Latency │ 9 ms │ 14 ms │ 20 ms │ 21 ms │ 14.26 ms │ 2.76 ms │ 52 ms │\n└─────────┴──────┴───────┴───────┴───────┴──────────┴─────────┴───────┘\n┌───────────┬─────────┬─────────┬─────────┬────────┬─────────┬─────────┬─────────┐\n│ Stat      │ 1%      │ 2.5%    │ 50%     │ 97.5%  │ Avg     │ Stdev   │ Min     │\n├───────────┼─────────┼─────────┼─────────┼────────┼─────────┼─────────┼─────────┤\n│ Req/Sec   │ 6,527   │ 6,555   │ 6,755   │ 6,991  │ 6,756.6 │ 96.88   │ 6,527   │\n├───────────┼─────────┼─────────┼─────────┼────────┼─────────┼─────────┼─────────┤\n│ Bytes/Sec │ 2.33 MB │ 2.34 MB │ 2.41 MB │ 2.5 MB │ 2.41 MB │ 34.4 kB │ 2.33 MB │\n└───────────┴─────────┴─────────┴─────────┴────────┴─────────┴─────────┴─────────┘\n\nReq/Bytes counts sampled once per second.\n# of samples: 240\n\n405k requests in 60.03s, 145 MB read'
    },
    {
        slug: 'linode-dedicated-4-vcpu-8gb',
        clients: 795888,
        perClientKB: 8.7,
        apiMakerKB: 3.3,
        kernelKB: 4.4,
        redisKB: 1.1,
        connect: 12535,
        subscribe: 6627,
        checked: 5533,
        checkedDb: 2046,
        checkedSandbox: 4505,
        deliveryP50: 1.04,
        deliveryP99: 2.03,
        onePerSecond: 12791,
        broadcastPerSecond: 117698,
        broadcastP50: 8,
        insertPerSecond: 76505,
        clientsLetIn: 4102260,
        notifications: 15486511,
        failures: 0,
        kind: 'dedicated',
        vcpus: 4,
        ramGB: 8,
        price: 72,
        plan: 'Linode Dedicated 8 GB',
        cpu: 'AMD EPYC 7642',
        date: '2026-10-14',
        limit: 'memory',
        ramUsableMB: 7941,
        apiMakerRestMB: 118,
        apiMakerFullMB: 2474,
        redisFullMB: 802,
        kernelFullMB: 3691,
        usedFullMB: 6917,
        availableFullMB: 1024,
        getAll: 5268,
        getAllFull: 4185,
        restartClients: 596916,
        restartSeconds: 189.1,
        subscribeOutput: '$ am_ws_load churn -c 100 -d 60 "ws://<server>:38246/?x-am-authorization=<token>&x-am-user-authorization=<token>" --register \'order-updates\'\nRunning 60s test @ ws://<server>:38246\n100 clients at a time : connect, CONNECTED, REGISTER, leave\n\n┌─────────────┬──────────┬──────────┬──────────┬──────────┬──────────┬─────────┬──────────┐\n│ Stat        │ 2.5%     │ 50%      │ 97.5%    │ 99%      │ Avg      │ Stdev   │ Max      │\n├─────────────┼──────────┼──────────┼──────────┼──────────┼──────────┼─────────┼──────────┤\n│ TCP connect │ 0.18 ms  │ 0.25 ms  │ 0.49 ms  │ 0.65 ms  │ 0.27 ms  │ 0.17 ms │ 10.91 ms │\n├─────────────┼──────────┼──────────┼──────────┼──────────┼──────────┼─────────┼──────────┤\n│ CONNECTED   │ 0.93 ms  │ 3.13 ms  │ 6.56 ms  │ 7.28 ms  │ 3.3 ms   │ 1.5 ms  │ 16.78 ms │\n├─────────────┼──────────┼──────────┼──────────┼──────────┼──────────┼─────────┼──────────┤\n│ REGISTER    │ 8.33 ms  │ 13.37 ms │ 18.22 ms │ 19.34 ms │ 13.33 ms │ 2.46 ms │ 27.58 ms │\n├─────────────┼──────────┼──────────┼──────────┼──────────┼──────────┼─────────┼──────────┤\n│ Left        │ 10.11 ms │ 14.97 ms │ 20.46 ms │ 21.66 ms │ 15.06 ms │ 2.59 ms │ 32.61 ms │\n└─────────────┴──────────┴──────────┴──────────┴──────────┴──────────┴─────────┴──────────┘\n┌─────────────┬───────┬───────┬───────┬───────┬─────────┬────────┬───────┐\n│ Stat        │ 1%    │ 2.5%  │ 50%   │ 97.5% │ Avg     │ Stdev  │ Min   │\n├─────────────┼───────┼───────┼───────┼───────┼─────────┼────────┼───────┤\n│ Clients/Sec │ 6,382 │ 6,399 │ 6,618 │ 6,907 │ 6,633.1 │ 126.97 │ 6,382 │\n└─────────────┴───────┴───────┴───────┴───────┴─────────┴────────┴───────┘\n\nTime from the start of the connection to each step. Clients counted once per second.\n# of samples: 60\n\n398k clients let in in 60.06s, 0 refused or lost',
        emitOutput: '$ autocannon -c 100 -d 60 -w 5 -l -m POST -b \'{"name":"order-updates","eventData":{"recipientId":"<id of a client>","t":<now>,"type":"order-updated","order_no":1001,"status":"SHIPPED"}}\' -H "x-am-authorization: <token>" -H "x-am-user-authorization: <token>" -H "content-type: application/json" "http://<server>:38246/api/system-api/bench/emit-event-ws"\nRunning 60s test @ http://<server>:38246/api/system-api/bench/emit-event-ws\n100 connections\n5 workers\n\n┌─────────┬──────┬──────┬───────┬───────┬─────────┬─────────┬───────┐\n│ Stat    │ 2.5% │ 50%  │ 97.5% │ 99%   │ Avg     │ Stdev   │ Max   │\n├─────────┼──────┼──────┼───────┼───────┼─────────┼─────────┼───────┤\n│ Latency │ 4 ms │ 7 ms │ 10 ms │ 11 ms │ 7.13 ms │ 1.56 ms │ 25 ms │\n└─────────┴──────┴──────┴───────┴───────┴─────────┴─────────┴───────┘\n┌───────────┬─────────┬─────────┬─────────┬─────────┬───────────┬────────┬─────────┐\n│ Stat      │ 1%      │ 2.5%    │ 50%     │ 97.5%   │ Avg       │ Stdev  │ Min     │\n├───────────┼─────────┼─────────┼─────────┼─────────┼───────────┼────────┼─────────┤\n│ Req/Sec   │ 10,983  │ 12,495  │ 13,071  │ 13,567  │ 13,048.94 │ 359.71 │ 10,982  │\n├───────────┼─────────┼─────────┼─────────┼─────────┼───────────┼────────┼─────────┤\n│ Bytes/Sec │ 3.92 MB │ 4.46 MB │ 4.67 MB │ 4.85 MB │ 4.66 MB   │ 128 kB │ 3.92 MB │\n└───────────┴─────────┴─────────┴─────────┴─────────┴───────────┴────────┴─────────┘\n\nReq/Bytes counts sampled once per second.\n# of samples: 300\n\n783k requests in 60.02s, 280 MB read'
    },
    {
        slug: 'linode-dedicated-8-vcpu-16gb',
        clients: 1732035,
        perClientKB: 8.8,
        apiMakerKB: 3.2,
        kernelKB: 4.5,
        redisKB: 1.1,
        connect: 19391,
        subscribe: 10093,
        checked: 8963,
        checkedDb: 3919,
        checkedSandbox: 7543,
        deliveryP50: 0.83,
        deliveryP99: 1.27,
        onePerSecond: 21001,
        broadcastPerSecond: 206570,
        broadcastP50: 6.5,
        insertPerSecond: 132499,
        clientsLetIn: 6038773,
        notifications: 23621794,
        failures: 0,
        kind: 'dedicated',
        vcpus: 8,
        ramGB: 16,
        price: 144,
        plan: 'Linode Dedicated 16 GB',
        cpu: 'AMD EPYC 7642',
        date: '2026-10-14',
        limit: 'memory',
        ramUsableMB: 15991,
        apiMakerRestMB: 117,
        apiMakerFullMB: 5179,
        redisFullMB: 1633,
        kernelFullMB: 7839,
        usedFullMB: 13942,
        availableFullMB: 2050,
        getAll: 9672,
        getAllFull: 7305,
        restartClients: 0,
        restartSeconds: 0,
        subscribeOutput: '$ am_ws_load churn -c 100 -d 60 "ws://<server>:38246/?x-am-authorization=<token>&x-am-user-authorization=<token>" --register \'order-updates\'\nRunning 60s test @ ws://<server>:38246\n100 clients at a time : connect, CONNECTED, REGISTER, leave\n\n┌─────────────┬─────────┬─────────┬──────────┬──────────┬─────────┬─────────┬──────────┐\n│ Stat        │ 2.5%    │ 50%     │ 97.5%    │ 99%      │ Avg     │ Stdev   │ Max      │\n├─────────────┼─────────┼─────────┼──────────┼──────────┼─────────┼─────────┼──────────┤\n│ TCP connect │ 0.18 ms │ 0.24 ms │ 0.43 ms  │ 0.55 ms  │ 0.26 ms │ 0.16 ms │ 11.2 ms  │\n├─────────────┼─────────┼─────────┼──────────┼──────────┼─────────┼─────────┼──────────┤\n│ CONNECTED   │ 0.72 ms │ 2.26 ms │ 4.52 ms  │ 5.03 ms  │ 2.34 ms │ 1.03 ms │ 15.46 ms │\n├─────────────┼─────────┼─────────┼──────────┼──────────┼─────────┼─────────┼──────────┤\n│ REGISTER    │ 5.66 ms │ 8.85 ms │ 12.02 ms │ 12.75 ms │ 8.84 ms │ 1.59 ms │ 22.1 ms  │\n├─────────────┼─────────┼─────────┼──────────┼──────────┼─────────┼─────────┼──────────┤\n│ Left        │ 6.69 ms │ 9.8 ms  │ 13.45 ms │ 14.25 ms │ 9.88 ms │ 1.71 ms │ 22.43 ms │\n└─────────────┴─────────┴─────────┴──────────┴──────────┴─────────┴─────────┴──────────┘\n┌─────────────┬───────┬───────┬────────┬────────┬──────────┬────────┬───────┐\n│ Stat        │ 1%    │ 2.5%  │ 50%    │ 97.5%  │ Avg      │ Stdev  │ Min   │\n├─────────────┼───────┼───────┼────────┼────────┼──────────┼────────┼───────┤\n│ Clients/Sec │ 9,831 │ 9,845 │ 10,079 │ 10,385 │ 10,103.0 │ 132.36 │ 9,831 │\n└─────────────┴───────┴───────┴────────┴────────┴──────────┴────────┴───────┘\n\nTime from the start of the connection to each step. Clients counted once per second.\n# of samples: 60\n\n606k clients let in in 60.06s, 0 refused or lost',
        emitOutput: '$ autocannon -c 100 -d 60 -w 10 -l -m POST -b \'{"name":"order-updates","eventData":{"recipientId":"<id of a client>","t":<now>,"type":"order-updated","order_no":1001,"status":"SHIPPED"}}\' -H "x-am-authorization: <token>" -H "x-am-user-authorization: <token>" -H "content-type: application/json" "http://<server>:38246/api/system-api/bench/emit-event-ws"\nRunning 60s test @ http://<server>:38246/api/system-api/bench/emit-event-ws\n100 connections\n10 workers\n\n┌─────────┬──────┬──────┬───────┬──────┬─────────┬─────────┬───────┐\n│ Stat    │ 2.5% │ 50%  │ 97.5% │ 99%  │ Avg     │ Stdev   │ Max   │\n├─────────┼──────┼──────┼───────┼──────┼─────────┼─────────┼───────┤\n│ Latency │ 3 ms │ 4 ms │ 6 ms  │ 6 ms │ 4.18 ms │ 0.91 ms │ 16 ms │\n└─────────┴──────┴──────┴───────┴──────┴─────────┴─────────┴───────┘\n┌───────────┬────────┬─────────┬─────────┬────────┬───────────┬────────┬────────┐\n│ Stat      │ 1%     │ 2.5%    │ 50%     │ 97.5%  │ Avg       │ Stdev  │ Min    │\n├───────────┼────────┼─────────┼─────────┼────────┼───────────┼────────┼────────┤\n│ Req/Sec   │ 19,903 │ 20,511  │ 21,247  │ 21,855 │ 21,252.27 │ 296.68 │ 19,890 │\n├───────────┼────────┼─────────┼─────────┼────────┼───────────┼────────┼────────┤\n│ Bytes/Sec │ 7.1 MB │ 7.32 MB │ 7.59 MB │ 7.8 MB │ 7.59 MB   │ 106 kB │ 7.1 MB │\n└───────────┴────────┴─────────┴─────────┴────────┴───────────┴────────┴────────┘\n\nReq/Bytes counts sampled once per second.\n# of samples: 600\n\n1275k requests in 60.01s, 455 MB read'
    }
];

export const WS_BENCH_CLUSTERS: WsBenchCluster[] = [
    {
        slug: 'cluster-1x8',
        clients: 2022026,
        perClientKB: 8.8,
        apiMakerKB: 3.2,
        kernelKB: 4.5,
        redisKB: 1.1,
        connect: 19917,
        subscribe: 12412,
        checked: 10600,
        checkedDb: 5341,
        checkedSandbox: 8802,
        deliveryP50: 1.01,
        deliveryP99: 1.72,
        onePerSecond: 24305,
        broadcastPerSecond: 217711,
        broadcastP50: 7.1,
        insertPerSecond: 170611,
        clientsLetIn: 8243960,
        notifications: 29878040,
        failures: 0,
        servers: 1,
        vcpus: 8,
        ramGB: 16,
        price: 144,
        dropped: 1516519,
        droppedOf: 1516519,
        backSeconds: 221.1,
        redisMB: 2010
    },
    {
        slug: 'cluster-2x4',
        clients: 1915960,
        perClientKB: 8.8,
        apiMakerKB: 3.2,
        kernelKB: 4.5,
        redisKB: 1.1,
        connect: 21417,
        subscribe: 12696,
        checked: 10838,
        checkedDb: 5248,
        checkedSandbox: 8865,
        deliveryP50: 1.18,
        deliveryP99: 1.8,
        onePerSecond: 24977,
        broadcastPerSecond: 228910,
        broadcastP50: 11.2,
        insertPerSecond: 246583,
        clientsLetIn: 7211617,
        notifications: 37515299,
        failures: 0,
        servers: 2,
        vcpus: 4,
        ramGB: 8,
        price: 144,
        dropped: 383192,
        droppedOf: 766384,
        backSeconds: 68,
        redisMB: 1910
    },
    {
        slug: 'cluster-4x2',
        clients: 1619372,
        perClientKB: 8.6,
        apiMakerKB: 3.2,
        kernelKB: 4.4,
        redisKB: 1.1,
        connect: 17882,
        subscribe: 10297,
        checked: 8512,
        checkedDb: 4606,
        checkedSandbox: 6670,
        deliveryP50: 1.37,
        deliveryP99: 2.51,
        onePerSecond: 25566,
        broadcastPerSecond: 272609,
        broadcastP50: 17.7,
        insertPerSecond: 195697,
        clientsLetIn: 5925723,
        notifications: 35514629,
        failures: 0,
        servers: 4,
        vcpus: 2,
        ramGB: 4,
        price: 144,
        dropped: 242906,
        droppedOf: 971623,
        backSeconds: 38,
        redisMB: 1638
    }
];
