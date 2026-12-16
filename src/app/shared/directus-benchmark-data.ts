/*
 * API Maker vs Directus on identical servers : WRITTEN by
 * api_maker_be_rust/tools/bench_linode_helper_files/vs_directus/vs_website.mjs from the run 2026-12-08, never by hand.
 * The report : api_maker_website_rust/internal/SEO/comparisions/api_maker_vs_directus.md
 * Requests a second are the median of the rounds, p50 / p99 in ms (of the median round), memory in MB, CPU in vCPU (of 2).
 */
export type DxDb = 'postgres' | 'mysql' | 'mongodb' | 'none';

export interface DxResult {
    key: string;                // the scenario : get-all-public, hook-token…
    db: DxDb;
    rps: number;
    rounds: number[];           // requests a second of each round
    p50: number;
    p99: number;
    errors: number;             // every round
    requests: number;           // every round
    cpuMs: number;              // CPU of the whole server for one request, in ms
    busyPercent: number;        // the server during the median round
    loadgenBusyPercent: number; // the most the load generator was busy
    bytes: number;              // an answer on the network, headers included
    parts: { product: number; proxy: number; redis: number; database: number };  // vCPU during the median round
}

// At rest → the most under load, in MB ; null : not on that server
export interface DxMemory {
    db: DxDb;
    product: [number, number];
    proxy: [number, number] | null;
    redis: [number, number] | null;
    database: [number, number];
    server: [number, number];   // the whole server : total minus available
    swapMaxMB: number;
    idleBusyPercent: number;    // the CPU of the server with no request
}

export interface DxSweep { connections: number; rps: number; p50: number; p99: number; errors: number }

export interface DxSide {
    version: string;
    installSeconds: number;     // from the first download to the first answer
    diskMB: number;             // the disk the install used, its swap file left out
    swapFileMB: number;
    images: { name: string; mb: number }[];     // the Docker images the install pulled
    databases: { key: string; image: string }[];
    restartMs: number[];        // from the start of the process (or container) to its first answer of ten rows
    requests: number;
    errors: number;
    results: DxResult[];
    memory: DxMemory[];
    sweep: DxSweep[];
    output: string;             // autocannon, get all, public, PostgreSQL : the median round as it printed it
}

// A set of Directus settings tried before the measured runs, get all on PostgreSQL with the data cache off
export interface DxTry {
    key: string;
    processes: number;          // PM2_INSTANCES
    logLevel: string;           // LOG_LEVEL
    store: string;              // CACHE_STORE
    frozen: boolean;            // CACHE_SCHEMA_FREEZE_ENABLED
    public: { rps: number; rounds: number[] };
    token: { rps: number; rounds: number[] };
    busyPercent: number;
    directusCpu: number;
    directusPeakMB: number;
}

export interface DxRun {
    date: string;
    plan: string;               // the Linode plan of all four servers
    region: string;
    cpu: string;
    vcpus: number;
    ramMB: number;
    os: string;
    kernel: string;
    docker: string;
    node: string;               // of the load generators
    autocannon: string;
    workers: number;
    connections: number;
    duration: number;           // seconds a round
    rounds: number;
    warmup: number;             // seconds
    apiMaker: DxSide & {
        cachedCheck: { key: string; one: number; two: number[]; connections: number[] }[];
    };
    directus: DxSide & {
        node: string;
        caddy: string;
        tries: DxTry[];
        kept: string;
        kernel: { getAllPublic: number[]; getAllToken: number[]; sweep: { connections: number; rps: number }[] };
    };
}

export const VS_DIRECTUS: DxRun = {
    date: '2026-12-08',
    plan: 'g6-dedicated-2',
    region: 'ap-west',
    cpu: 'AMD EPYC 7713',
    vcpus: 2,
    ramMB: 3915,
    os: 'Ubuntu 24.04.5 LTS',
    kernel: '6.8.0-149',
    docker: '29.10.1',
    node: '24.21.0',
    autocannon: '8.0.0',
    workers: 2,
    connections: 100,
    duration: 15,
    rounds: 3,
    warmup: 5,
    apiMaker: {
        version: '4.6.0',
        installSeconds: 47.6,
        diskMB: 1153,
        swapFileMB: 3503,
        images: [{ name: 'redis:7.4-alpine', mb: 58.5 }],
        databases: [{ key: 'mongodb', image: 'mongo:8.0' }, { key: 'mysql', image: 'mysql:8.4' }, { key: 'postgres', image: 'postgres:18' }],
        restartMs: [67, 84, 94, 89, 67],
        requests: 10732804,
        errors: 0,
        results: [
            { key: 'get-all-public', db: 'mongodb', rps: 4175.61, rounds: [4124, 4176, 4196], p50: 23, p99: 37, errors: 0, requests: 187412, cpuMs: 0.488, busyPercent: 99.9, loadgenBusyPercent: 36, bytes: 2735, parts: { product: 0.92, proxy: 0, redis: 0.01, database: 1.06 } },
            { key: 'get-all-token', db: 'mongodb', rps: 3836.74, rounds: [3848, 3837, 3721], p50: 25, p99: 42, errors: 0, requests: 171063, cpuMs: 0.532, busyPercent: 100, loadgenBusyPercent: 32, bytes: 2735, parts: { product: 1, proxy: 0, redis: 0.01, database: 0.98 } },
            { key: 'get-by-id-public', db: 'mongodb', rps: 4930, rounds: [4957, 4922, 4930], p50: 20, p99: 26, errors: 0, requests: 222115, cpuMs: 0.414, busyPercent: 100, loadgenBusyPercent: 34, bytes: 594, parts: { product: 0.96, proxy: 0, redis: 0.01, database: 1.03 } },
            { key: 'get-by-id-token', db: 'mongodb', rps: 4266.47, rounds: [4368, 4222, 4266], p50: 23, p99: 36, errors: 0, requests: 192847, cpuMs: 0.478, busyPercent: 100, loadgenBusyPercent: 31, bytes: 594, parts: { product: 1.04, proxy: 0, redis: 0.01, database: 0.94 } },
            { key: 'query-public', db: 'mongodb', rps: 3188.2, rounds: [3059, 3188, 3229], p50: 30, p99: 47, errors: 0, requests: 142125, cpuMs: 0.639, busyPercent: 100, loadgenBusyPercent: 25, bytes: 755, parts: { product: 0.8, proxy: 0, redis: 0.01, database: 1.18 } },
            { key: 'insert-public', db: 'mongodb', rps: 1749.2, rounds: [1806, 1749, 1697], p50: 54, p99: 106, errors: 0, requests: 78784, cpuMs: 1.157, busyPercent: 99.2, loadgenBusyPercent: 17, bytes: 598, parts: { product: 0.7, proxy: 0, redis: 0.01, database: 1.23 } },
            { key: 'custom-db-public', db: 'mongodb', rps: 2554.6, rounds: [2430, 2662, 2555], p50: 39, p99: 61, errors: 0, requests: 114668, cpuMs: 0.799, busyPercent: 100, loadgenBusyPercent: 26, bytes: 2734, parts: { product: 1.27, proxy: 0, redis: 0.01, database: 0.71 } },
            { key: 'hook-token', db: 'mongodb', rps: 2686.2, rounds: [2730, 2686, 2589], p50: 37, p99: 57, errors: 0, requests: 120062, cpuMs: 0.758, busyPercent: 99.9, loadgenBusyPercent: 26, bytes: 2735, parts: { product: 1.19, proxy: 0, redis: 0.01, database: 0.8 } },
            { key: 'get-all-cached-public', db: 'mongodb', rps: 13564.54, rounds: [13601, 13147, 13565], p50: 7, p99: 13, errors: 0, requests: 604630, cpuMs: 0.149, busyPercent: 99.1, loadgenBusyPercent: 87, bytes: 2737, parts: { product: 1.71, proxy: 0, redis: 0.24, database: 0.02 } },
            { key: 'get-all-cached-token', db: 'mongodb', rps: 10743.2, rounds: [10697, 10862, 10743], p50: 9, p99: 17, errors: 0, requests: 484499, cpuMs: 0.189, busyPercent: 99.4, loadgenBusyPercent: 71, bytes: 2737, parts: { product: 1.76, proxy: 0, redis: 0.19, database: 0.02 } },
            { key: 'get-by-id-cached-public', db: 'mongodb', rps: 15268, rounds: [15236, 15268, 15774], p50: 6, p99: 14, errors: 0, requests: 694158, cpuMs: 0.131, busyPercent: 98.5, loadgenBusyPercent: 77, bytes: 596, parts: { product: 1.7, proxy: 0, redis: 0.24, database: 0.02 } },
            { key: 'get-all-public', db: 'mysql', rps: 6114.27, rounds: [6114, 6147, 5815], p50: 16, p99: 20, errors: 0, requests: 271103, cpuMs: 0.334, busyPercent: 99.8, loadgenBusyPercent: 46, bytes: 2424, parts: { product: 1.14, proxy: 0, redis: 0.01, database: 0.85 } },
            { key: 'get-all-token', db: 'mysql', rps: 5299.34, rounds: [5299, 5182, 5308], p50: 18, p99: 26, errors: 0, requests: 236807, cpuMs: 0.386, busyPercent: 99.9, loadgenBusyPercent: 42, bytes: 2424, parts: { product: 1.25, proxy: 0, redis: 0.01, database: 0.74 } },
            { key: 'get-by-id-public', db: 'mysql', rps: 6591.34, rounds: [6591, 6597, 6460], p50: 15, p99: 18, errors: 0, requests: 294681, cpuMs: 0.306, busyPercent: 98.9, loadgenBusyPercent: 41, bytes: 561, parts: { product: 1.13, proxy: 0, redis: 0.01, database: 0.83 } },
            { key: 'get-by-id-token', db: 'mysql', rps: 5666.27, rounds: [5531, 5686, 5666], p50: 17, p99: 21, errors: 0, requests: 253226, cpuMs: 0.359, busyPercent: 99.9, loadgenBusyPercent: 35, bytes: 561, parts: { product: 1.25, proxy: 0, redis: 0.01, database: 0.74 } },
            { key: 'query-public', db: 'mysql', rps: 5812.94, rounds: [5817, 5813, 5597], p50: 17, p99: 21, errors: 0, requests: 258397, cpuMs: 0.351, busyPercent: 99.9, loadgenBusyPercent: 37, bytes: 671, parts: { product: 1.19, proxy: 0, redis: 0.01, database: 0.79 } },
            { key: 'insert-public', db: 'mysql', rps: 1942.6, rounds: [1839, 1943, 1967], p50: 51, p99: 60, errors: 0, requests: 86229, cpuMs: 0.974, busyPercent: 92.7, loadgenBusyPercent: 18, bytes: 569, parts: { product: 0.73, proxy: 0, redis: 0.01, database: 0.9 } },
            { key: 'custom-db-public', db: 'mysql', rps: 3508.47, rounds: [3529, 3383, 3508], p50: 28, p99: 32, errors: 0, requests: 156293, cpuMs: 0.582, busyPercent: 99.9, loadgenBusyPercent: 32, bytes: 2424, parts: { product: 1.51, proxy: 0, redis: 0.01, database: 0.47 } },
            { key: 'hook-token', db: 'mysql', rps: 3596.34, rounds: [3556, 3602, 3596], p50: 27, p99: 32, errors: 0, requests: 161284, cpuMs: 0.567, busyPercent: 100, loadgenBusyPercent: 30, bytes: 2424, parts: { product: 1.44, proxy: 0, redis: 0.01, database: 0.55 } },
            { key: 'get-all-cached-public', db: 'mysql', rps: 14051.47, rounds: [14051, 14105, 13462], p50: 6, p99: 11, errors: 0, requests: 624226, cpuMs: 0.144, busyPercent: 99.4, loadgenBusyPercent: 85, bytes: 2426, parts: { product: 1.73, proxy: 0, redis: 0.24, database: 0.01 } },
            { key: 'get-all-cached-token', db: 'mysql', rps: 10855.2, rounds: [10855, 10879, 10733], p50: 9, p99: 14, errors: 0, requests: 486980, cpuMs: 0.187, busyPercent: 99.6, loadgenBusyPercent: 70, bytes: 2426, parts: { product: 1.79, proxy: 0, redis: 0.18, database: 0.01 } },
            { key: 'get-by-id-cached-public', db: 'mysql', rps: 15744, rounds: [15730, 15804, 15744], p50: 6, p99: 12, errors: 0, requests: 709130, cpuMs: 0.125, busyPercent: 96.8, loadgenBusyPercent: 76, bytes: 563, parts: { product: 1.69, proxy: 0, redis: 0.23, database: 0.01 } },
            { key: 'custom-no-db', db: 'none', rps: 10431.74, rounds: [10432, 10062, 10459], p50: 9, p99: 14, errors: 0, requests: 464263, cpuMs: 0.195, busyPercent: 99.6, loadgenBusyPercent: 57, bytes: 399, parts: { product: 1.98, proxy: 0, redis: 0.01, database: 0 } },
            { key: 'get-all-public', db: 'postgres', rps: 5116.14, rounds: [5119, 5116, 5047], p50: 19, p99: 23, errors: 0, requests: 229197, cpuMs: 0.399, busyPercent: 99.9, loadgenBusyPercent: 40, bytes: 2424, parts: { product: 1.17, proxy: 0, redis: 0.01, database: 0.82 } },
            { key: 'get-all-token', db: 'postgres', rps: 4572.67, rounds: [4573, 4538, 4675], p50: 21, p99: 27, errors: 0, requests: 206766, cpuMs: 0.446, busyPercent: 99.8, loadgenBusyPercent: 37, bytes: 2424, parts: { product: 1.24, proxy: 0, redis: 0.01, database: 0.74 } },
            { key: 'get-by-id-public', db: 'postgres', rps: 5706.8, rounds: [5829, 5707, 5694], p50: 17, p99: 20, errors: 0, requests: 258415, cpuMs: 0.358, busyPercent: 100, loadgenBusyPercent: 36, bytes: 561, parts: { product: 1.02, proxy: 0, redis: 0.01, database: 0.96 } },
            { key: 'get-by-id-token', db: 'postgres', rps: 5008.94, rounds: [5009, 4915, 5047], p50: 19, p99: 24, errors: 0, requests: 224544, cpuMs: 0.402, busyPercent: 98.4, loadgenBusyPercent: 34, bytes: 561, parts: { product: 1.11, proxy: 0, redis: 0.01, database: 0.85 } },
            { key: 'query-public', db: 'postgres', rps: 4870.27, rounds: [4917, 4870, 4843], p50: 20, p99: 24, errors: 0, requests: 219443, cpuMs: 0.418, busyPercent: 99.9, loadgenBusyPercent: 31, bytes: 671, parts: { product: 1.1, proxy: 0, redis: 0.01, database: 0.88 } },
            { key: 'insert-public', db: 'postgres', rps: 2314.47, rounds: [2314, 2443, 2289], p50: 41, p99: 57, errors: 0, requests: 105679, cpuMs: 0.86, busyPercent: 97.6, loadgenBusyPercent: 21, bytes: 569, parts: { product: 0.87, proxy: 0, redis: 0.01, database: 1.02 } },
            { key: 'custom-db-public', db: 'postgres', rps: 3073.94, rounds: [2998, 3074, 3101], p50: 32, p99: 38, errors: 0, requests: 137570, cpuMs: 0.664, busyPercent: 99.9, loadgenBusyPercent: 26, bytes: 2423, parts: { product: 1.5, proxy: 0, redis: 0.01, database: 0.49 } },
            { key: 'hook-token', db: 'postgres', rps: 3169.54, rounds: [3099, 3183, 3170], p50: 31, p99: 35, errors: 0, requests: 141761, cpuMs: 0.643, busyPercent: 99.9, loadgenBusyPercent: 28, bytes: 2424, parts: { product: 1.41, proxy: 0, redis: 0.01, database: 0.57 } },
            { key: 'get-all-cached-public', db: 'postgres', rps: 13768.8, rounds: [13769, 13889, 13488], p50: 7, p99: 12, errors: 0, requests: 617166, cpuMs: 0.147, busyPercent: 99, loadgenBusyPercent: 85, bytes: 2426, parts: { product: 1.73, proxy: 0, redis: 0.24, database: 0 } },
            { key: 'get-all-cached-token', db: 'postgres', rps: 10903.74, rounds: [10904, 10925, 10805], p50: 9, p99: 14, errors: 0, requests: 489469, cpuMs: 0.185, busyPercent: 98.5, loadgenBusyPercent: 70, bytes: 2426, parts: { product: 1.77, proxy: 0, redis: 0.19, database: 0 } },
            { key: 'get-by-id-cached-public', db: 'postgres', rps: 16018.14, rounds: [16039, 15788, 16018], p50: 6, p99: 12, errors: 0, requests: 717632, cpuMs: 0.125, busyPercent: 98.1, loadgenBusyPercent: 76, bytes: 563, parts: { product: 1.7, proxy: 0, redis: 0.25, database: 0 } },
        ],
        memory: [
            { db: 'postgres', product: [51.1, 84.1], proxy: null, redis: [3.6, 4], database: [64.2, 100.6], server: [595, 667], swapMaxMB: 0, idleBusyPercent: 1.5 },
            { db: 'mysql', product: [51, 86], proxy: null, redis: [3.7, 4], database: [430.2, 453], server: [970, 1032], swapMaxMB: 0, idleBusyPercent: 4.9 },
            { db: 'mongodb', product: [51.2, 69.5], proxy: null, redis: [4, 4], database: [102.5, 193.4], server: [673, 755], swapMaxMB: 0, idleBusyPercent: 1 },
        ],
        sweep: [
            { connections: 10, rps: 4806.07, p50: 1, p99: 4, errors: 0 },
            { connections: 50, rps: 5262.8, p50: 9, p99: 13, errors: 0 },
            { connections: 100, rps: 5161.47, p50: 19, p99: 22, errors: 0 },
            { connections: 250, rps: 4735.34, p50: 52, p99: 60, errors: 0 },
            { connections: 500, rps: 4715.87, p50: 105, p99: 114, errors: 0 },
        ],
        output: `$ autocannon -c 100 -d 15 -w 2 -l "http://203.0.113.20:8080/api/schema/bench/postgres/am_bench/public.customers_public"
Running 15s test @ http://203.0.113.20:8080/api/schema/bench/postgres/am_bench/public.customers_public
100 connections
2 workers

┌─────────┬───────┬───────┬───────┬───────┬──────────┬─────────┬───────┐
│ Stat    │ 2.5%  │ 50%   │ 97.5% │ 99%   │ Avg      │ Stdev   │ Max   │
├─────────┼───────┼───────┼───────┼───────┼──────────┼─────────┼───────┤
│ Latency │ 17 ms │ 19 ms │ 22 ms │ 23 ms │ 19.05 ms │ 1.93 ms │ 73 ms │
└─────────┴───────┴───────┴───────┴───────┴──────────┴─────────┴───────┘
┌───────────┬─────────┬─────────┬─────────┬─────────┬──────────┬────────┬─────────┐
│ Stat      │ 1%      │ 2.5%    │ 50%     │ 97.5%   │ Avg      │ Stdev  │ Min     │
├───────────┼─────────┼─────────┼─────────┼─────────┼──────────┼────────┼─────────┤
│ Req/Sec   │ 4,791   │ 4,791   │ 5,175   │ 5,247   │ 5,116.14 │ 138.28 │ 4,791   │
├───────────┼─────────┼─────────┼─────────┼─────────┼──────────┼────────┼─────────┤
│ Bytes/Sec │ 11.6 MB │ 11.6 MB │ 12.5 MB │ 12.7 MB │ 12.4 MB  │ 336 kB │ 11.6 MB │
└───────────┴─────────┴─────────┴─────────┴─────────┴──────────┴────────┴─────────┘

Req/Bytes counts sampled once per second.
# of samples: 30

77k requests in 15.05s, 186 MB read`,
        cachedCheck: [{ key: 'get-by-id-cached-public', one: 15251.74, two: [8775.6, 8348.14], connections: [50, 50] }, { key: 'get-all-cached-public', one: 13875.47, two: [7647.07, 7118.54], connections: [50, 50] }],
    },
    directus: {
        version: '12.7.0',
        node: '26.13.1',
        caddy: '2.11.9',
        installSeconds: 170.5,
        diskMB: 2880,
        swapFileMB: 0,
        images: [{ name: 'redis:7', mb: 170 }, { name: 'postgres:18', mb: 676 }, { name: 'directus/directus:12.7.0', mb: 1110 }],
        databases: [{ key: 'mysql', image: 'mysql:8.4' }, { key: 'postgres', image: 'postgres:18' }],
        restartMs: [15684, 15616, 15843, 15507, 15977, 16001, 15104],
        requests: 1029750,
        errors: 0,
        results: [
            { key: 'get-all-public', db: 'mysql', rps: 595.47, rounds: [564, 595, 626], p50: 164, p99: 216, errors: 0, requests: 26785, cpuMs: 2.533, busyPercent: 74, loadgenBusyPercent: 9, bytes: 2736, parts: { product: 0.99, proxy: 0.33, redis: 0, database: 0.14 } },
            { key: 'get-all-token', db: 'mysql', rps: 523.14, rounds: [447, 523, 528], p50: 186, p99: 331, errors: 0, requests: 22464, cpuMs: 2.828, busyPercent: 72.6, loadgenBusyPercent: 8, bytes: 2736, parts: { product: 1.01, proxy: 0.3, redis: 0, database: 0.13 } },
            { key: 'get-by-id-public', db: 'mysql', rps: 617.47, rounds: [566, 617, 618], p50: 159, p99: 186, errors: 0, requests: 27028, cpuMs: 2.458, busyPercent: 74.2, loadgenBusyPercent: 8, bytes: 962, parts: { product: 0.99, proxy: 0.33, redis: 0, database: 0.14 } },
            { key: 'get-by-id-token', db: 'mysql', rps: 538.4, rounds: [520, 556, 538], p50: 181, p99: 331, errors: 0, requests: 24214, cpuMs: 2.778, busyPercent: 73.4, loadgenBusyPercent: 7, bytes: 962, parts: { product: 1.02, proxy: 0.29, redis: 0, database: 0.14 } },
            { key: 'query-public', db: 'mysql', rps: 629.4, rounds: [612, 629, 641], p50: 155, p99: 191, errors: 0, requests: 28237, cpuMs: 2.456, busyPercent: 75.9, loadgenBusyPercent: 9, bytes: 1083, parts: { product: 1.02, proxy: 0.33, redis: 0, database: 0.15 } },
            { key: 'insert-public', db: 'mysql', rps: 247.6, rounds: [233, 287, 248], p50: 387, p99: 875, errors: 0, requests: 11525, cpuMs: 6.74, busyPercent: 81.8, loadgenBusyPercent: 5, bytes: 965, parts: { product: 0.97, proxy: 0.18, redis: 0, database: 0.32 } },
            { key: 'custom-db-public', db: 'mysql', rps: 606.74, rounds: [668, 601, 607], p50: 160, p99: 348, errors: 0, requests: 28131, cpuMs: 2.568, busyPercent: 76.4, loadgenBusyPercent: 9, bytes: 2682, parts: { product: 1.01, proxy: 0.35, redis: 0, database: 0.15 } },
            { key: 'hook-token', db: 'mysql', rps: 489.47, rounds: [484, 494, 489], p50: 200, p99: 404, errors: 0, requests: 22016, cpuMs: 2.939, busyPercent: 70.5, loadgenBusyPercent: 7, bytes: 2736, parts: { product: 0.98, proxy: 0.28, redis: 0, database: 0.13 } },
            { key: 'get-all-cached-public', db: 'mysql', rps: 1409, rounds: [1374, 1409, 1554], p50: 69, p99: 141, errors: 0, requests: 65059, cpuMs: 1.293, busyPercent: 89.4, loadgenBusyPercent: 18, bytes: 2736, parts: { product: 1.05, proxy: 0.71, redis: 0, database: 0.01 } },
            { key: 'get-all-cached-token', db: 'mysql', rps: 1133.07, rounds: [1062, 1133, 1211], p50: 86, p99: 112, errors: 0, requests: 51093, cpuMs: 1.504, busyPercent: 83.6, loadgenBusyPercent: 12, bytes: 2736, parts: { product: 1.05, proxy: 0.6, redis: 0, database: 0.01 } },
            { key: 'get-by-id-cached-public', db: 'mysql', rps: 1627.07, rounds: [1790, 1576, 1627], p50: 60, p99: 88, errors: 0, requests: 74897, cpuMs: 1.144, busyPercent: 91.3, loadgenBusyPercent: 16, bytes: 962, parts: { product: 1.04, proxy: 0.76, redis: 0, database: 0.01 } },
            { key: 'custom-no-db', db: 'none', rps: 2387.14, rounds: [2387, 2374, 2450], p50: 40, p99: 85, errors: 0, requests: 108142, cpuMs: 0.842, busyPercent: 98.5, loadgenBusyPercent: 19, bytes: 746, parts: { product: 0.97, proxy: 0.99, redis: 0, database: 0 } },
            { key: 'get-all-public', db: 'postgres', rps: 554.6, rounds: [522, 555, 555], p50: 177, p99: 318, errors: 0, requests: 24475, cpuMs: 2.714, busyPercent: 73.8, loadgenBusyPercent: 7, bytes: 2756, parts: { product: 0.98, proxy: 0.32, redis: 0, database: 0.15 } },
            { key: 'get-all-token', db: 'postgres', rps: 495.47, rounds: [456, 495, 526], p50: 196, p99: 420, errors: 0, requests: 22176, cpuMs: 2.953, busyPercent: 71.6, loadgenBusyPercent: 8, bytes: 2756, parts: { product: 0.98, proxy: 0.28, redis: 0, database: 0.15 } },
            { key: 'get-by-id-public', db: 'postgres', rps: 590.87, rounds: [567, 606, 591], p50: 166, p99: 196, errors: 0, requests: 26453, cpuMs: 2.593, busyPercent: 75.2, loadgenBusyPercent: 8, bytes: 964, parts: { product: 0.99, proxy: 0.32, redis: 0, database: 0.17 } },
            { key: 'get-by-id-token', db: 'postgres', rps: 541.74, rounds: [517, 542, 556], p50: 180, p99: 212, errors: 0, requests: 24217, cpuMs: 2.777, busyPercent: 73.8, loadgenBusyPercent: 7, bytes: 964, parts: { product: 1.01, proxy: 0.29, redis: 0, database: 0.16 } },
            { key: 'query-public', db: 'postgres', rps: 616.34, rounds: [611, 672, 616], p50: 158, p99: 188, errors: 0, requests: 28484, cpuMs: 2.554, busyPercent: 77.2, loadgenBusyPercent: 10, bytes: 1083, parts: { product: 1.01, proxy: 0.33, redis: 0, database: 0.18 } },
            { key: 'insert-public', db: 'postgres', rps: 297.94, rounds: [277, 298, 304], p50: 320, p99: 839, errors: 0, requests: 13192, cpuMs: 5.4, busyPercent: 79, loadgenBusyPercent: 5, bytes: 966, parts: { product: 1.05, proxy: 0.19, redis: 0, database: 0.24 } },
            { key: 'custom-db-public', db: 'postgres', rps: 577.6, rounds: [578, 569, 589], p50: 170, p99: 219, errors: 0, requests: 26042, cpuMs: 2.66, busyPercent: 75.2, loadgenBusyPercent: 9, bytes: 2702, parts: { product: 1, proxy: 0.33, redis: 0, database: 0.15 } },
            { key: 'hook-token', db: 'postgres', rps: 465.27, rounds: [473, 453, 465], p50: 211, p99: 565, errors: 0, requests: 20859, cpuMs: 3.138, busyPercent: 71.6, loadgenBusyPercent: 8, bytes: 2756, parts: { product: 0.98, proxy: 0.28, redis: 0, database: 0.16 } },
            { key: 'get-all-cached-public', db: 'postgres', rps: 1432.4, rounds: [1363, 1432, 1448], p50: 68, p99: 95, errors: 0, requests: 63637, cpuMs: 1.266, busyPercent: 88.9, loadgenBusyPercent: 16, bytes: 2756, parts: { product: 1.04, proxy: 0.72, redis: 0, database: 0 } },
            { key: 'get-all-cached-token', db: 'postgres', rps: 1172.14, rounds: [1152, 1190, 1172], p50: 83, p99: 110, errors: 0, requests: 52717, cpuMs: 1.453, busyPercent: 83.4, loadgenBusyPercent: 13, bytes: 2756, parts: { product: 1.05, proxy: 0.6, redis: 0, database: 0 } },
            { key: 'get-by-id-cached-public', db: 'postgres', rps: 1614.07, rounds: [1567, 1614, 1665], p50: 59, p99: 133, errors: 0, requests: 72692, cpuMs: 1.137, busyPercent: 89.6, loadgenBusyPercent: 16, bytes: 964, parts: { product: 1.06, proxy: 0.72, redis: 0, database: 0 } },
        ],
        memory: [
            { db: 'postgres', product: [193.1, 390.7], proxy: [57.3, 68.2], redis: null, database: [56.3, 75.6], server: [784, 1021], swapMaxMB: 0, idleBusyPercent: 0.6 },
            { db: 'mysql', product: [196.1, 399.1], proxy: [52.9, 66.9], redis: null, database: [491, 494], server: [1247, 1449], swapMaxMB: 0, idleBusyPercent: 1 },
        ],
        sweep: [
            { connections: 10, rps: 556.34, p50: 16, p99: 34, errors: 0 },
            { connections: 50, rps: 539.34, p50: 88, p99: 181, errors: 0 },
            { connections: 100, rps: 628.34, p50: 153, p99: 295, errors: 0 },
            { connections: 250, rps: 539.27, p50: 435, p99: 3389, errors: 0 },
            { connections: 500, rps: 543.21, p50: 846, p99: 7155, errors: 0 },
        ],
        output: `$ autocannon -c 100 -d 15 -w 2 -l "http://203.0.113.21/items/customers_public"
Running 15s test @ http://203.0.113.21/items/customers_public
100 connections
2 workers

┌─────────┬───────┬────────┬────────┬────────┬───────────┬───────────┬─────────┐
│ Stat    │ 2.5%  │ 50%    │ 97.5%  │ 99%    │ Avg       │ Stdev     │ Max     │
├─────────┼───────┼────────┼────────┼────────┼───────────┼───────────┼─────────┤
│ Latency │ 61 ms │ 177 ms │ 195 ms │ 318 ms │ 178.77 ms │ 100.57 ms │ 1801 ms │
└─────────┴───────┴────────┴────────┴────────┴───────────┴───────────┴─────────┘
┌───────────┬─────────┬─────────┬─────────┬─────────┬─────────┬───────┬─────────┐
│ Stat      │ 1%      │ 2.5%    │ 50%     │ 97.5%   │ Avg     │ Stdev │ Min     │
├───────────┼─────────┼─────────┼─────────┼─────────┼─────────┼───────┼─────────┤
│ Req/Sec   │ 487     │ 487     │ 556     │ 584     │ 554.6   │ 22.48 │ 487     │
├───────────┼─────────┼─────────┼─────────┼─────────┼─────────┼───────┼─────────┤
│ Bytes/Sec │ 1.34 MB │ 1.34 MB │ 1.53 MB │ 1.61 MB │ 1.53 MB │ 62 kB │ 1.34 MB │
└───────────┴─────────┴─────────┴─────────┴─────────┴─────────┴───────┴─────────┘

Req/Bytes counts sampled once per second.
# of samples: 30

8k requests in 15.04s, 22.9 MB read`,
        tries: [
            { key: '1-info-redis-off', processes: 1, logLevel: 'info', store: 'redis', frozen: false, public: { rps: 224.47, rounds: [196, 224] }, token: { rps: 205.74, rounds: [206, 205] }, busyPercent: 72.8, directusCpu: 1.2, directusPeakMB: 404.6 },
            { key: '1-info-redis-on', processes: 1, logLevel: 'info', store: 'redis', frozen: true, public: { rps: 498.2, rounds: [434, 498] }, token: { rps: 464.6, rounds: [408, 465] }, busyPercent: 82.2, directusCpu: 1.1, directusPeakMB: 371.2 },
            { key: '2-info-redis-on', processes: 2, logLevel: 'info', store: 'redis', frozen: true, public: { rps: 478.6, rounds: [391, 479] }, token: { rps: 406.14, rounds: [387, 406] }, busyPercent: 98.6, directusCpu: 1.39, directusPeakMB: 536.9 },
            { key: '2-warn-redis-on', processes: 2, logLevel: 'warn', store: 'redis', frozen: true, public: { rps: 499, rounds: [475, 499] }, token: { rps: 442.94, rounds: [443, 430] }, busyPercent: 99.8, directusCpu: 1.44, directusPeakMB: 528.7 },
            { key: '1-warn-memory-on', processes: 1, logLevel: 'warn', store: 'memory', frozen: true, public: { rps: 558.07, rounds: [517, 558] }, token: { rps: 510.67, rounds: [475, 511] }, busyPercent: 75, directusCpu: 1.02, directusPeakMB: 344.6 },
        ],
        kept: '1-warn-memory-on',
        kernel: { getAllPublic: [511, 540], getAllToken: [430, 505], sweep: [{ connections: 500, rps: 513 }] },
    },
};
