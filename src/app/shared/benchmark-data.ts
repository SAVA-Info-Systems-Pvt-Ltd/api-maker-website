/*
 * The API Maker benchmarks the website shows : WRITTEN by api_maker_be_rust/tools/bench_linode_helper_files/bench_website.mjs
 * from the reports of the docs (benchmarks/*.html), never by hand. Linode servers in Mumbai, API Maker installed by its
 * installer with MongoDB and Redis in Docker on the same server, PostgreSQL 18 and MySQL 8.4 there too (one at a time),
 * autocannon 8 from a second server : 100 connections, 15 s, 2 rounds, the average, on the schema APIs of a table of
 * 10 rows x 10 columns (benchmark_dataset.json). Requests per second, public APIs unless named.
 */
export interface BenchDatabase {
    key: string;
    name: string;
    getAll: number;
    getAllTokens: number;   // x-am-authorization + x-am-user-authorization
    getAllCached: number;
    getById: number;
    getByIdCached: number;
    stream: number;
    custom: number;         // a custom API in TypeScript with a get all inside (lean code : run in the server, QuickJS)
    customSandbox: number;  // the same custom API, made to run in the sandbox of the account
    preHook: number;        // get all with a pre hook, both tokens
    streamTokens: number;   // get all by stream, both tokens
    customTokens: number;   // the custom API, both tokens
    getByIdTokens: number;  // get by id, both tokens
    insert: number;
    getAllRequests: number; // requests in the 15 s of the round of get all the docs show
    getAllP99: number;      // ms
}

export interface BenchServer {
    slug: string;           // the page of the docs : https://docs.apimaker.dev/v4/docs/benchmarks/<slug>.html
    kind: 'shared' | 'dedicated';
    vcpus: number;
    ramGB: number;
    price: number;          // USD a month
    plan: string;
    cpu: string;
    date: string;
    apiMakerMB: number;     // the process at rest, its two sandboxes started
    apiMakerPeakMB: number; // the most under load
    requests: number;       // every request of the runs of the server
    errors: number;
    noDbCustom: number;     // a custom API which reads no database (lean code)
    noDbSandbox: number;    // the same, in the sandbox
    getAllOutput: string;   // what autocannon printed for get all on MongoDB, public (the round the docs show)
    databases: BenchDatabase[];
}

// How every API was loaded.
export const BENCH_RUN = {
    connections: 100,
    duration: 15,
    rounds: 2,
    warmup: 5,
    kept: 'average',
    dataset: 'https://apimaker.dev/json/benchmark_dataset.json'
};

export const BENCH_SERVERS: BenchServer[] = [
    {
        slug: 'linode-shared-1-vcpu-1gb',
        kind: 'shared',
        vcpus: 1,
        ramGB: 1,
        price: 5,
        plan: 'Linode Nanode 1 GB',
        cpu: 'AMD EPYC 7642',
        date: '2026-10-12',
        apiMakerMB: 84,
        apiMakerPeakMB: 111,
        requests: 8390598,
        errors: 0,
        noDbCustom: 8096,
        noDbSandbox: 9258,
        getAllOutput: '$ autocannon -c 100 -d 15 -w 4 -l \'http://<server>:38246/api/schema/bench/mongodb/am_bench/customers_public\'\nRunning 15s test @ http://<server>:38246/api/schema/bench/mongodb/am_bench/customers_public\n100 connections\n4 workers\n\n┌─────────┬───────┬───────┬───────┬───────┬──────────┬─────────┬────────┐\n│ Stat    │ 2.5%  │ 50%   │ 97.5% │ 99%   │ Avg      │ Stdev   │ Max    │\n├─────────┼───────┼───────┼───────┼───────┼──────────┼─────────┼────────┤\n│ Latency │ 36 ms │ 39 ms │ 44 ms │ 46 ms │ 39.31 ms │ 4.08 ms │ 224 ms │\n└─────────┴───────┴───────┴───────┴───────┴──────────┴─────────┴────────┘\n┌───────────┬────────┬────────┬─────────┬─────────┬─────────┬─────────┬────────┐\n│ Stat      │ 1%     │ 2.5%   │ 50%     │ 97.5%   │ Avg     │ Stdev   │ Min    │\n├───────────┼────────┼────────┼─────────┼─────────┼─────────┼─────────┼────────┤\n│ Req/Sec   │ 2,449  │ 2,449  │ 2,509   │ 2,579   │ 2,510.6 │ 34.53   │ 2,449  │\n├───────────┼────────┼────────┼─────────┼─────────┼─────────┼─────────┼────────┤\n│ Bytes/Sec │ 6.7 MB │ 6.7 MB │ 6.86 MB │ 7.06 MB │ 6.87 MB │ 94.4 kB │ 6.7 MB │\n└───────────┴────────┴────────┴─────────┴─────────┴─────────┴─────────┴────────┘\n\nReq/Bytes counts sampled once per second.\n# of samples: 60\n\n38k requests in 15.02s, 103 MB read',
        databases: [
            {
                key: 'mongodb',
                name: 'MongoDB',
                getAll: 2435,
                getAllTokens: 2439,
                getAllCached: 11054,
                getById: 3100,
                getByIdCached: 12140,
                stream: 2545,
                custom: 1909,
                customSandbox: 1389,
                preHook: 1984,
                streamTokens: 2548,
                customTokens: 1699,
                getByIdTokens: 3044,
                insert: 1156,
                getAllRequests: 37654,
                getAllP99: 46
            },
            {
                key: 'postgres',
                name: 'PostgreSQL',
                getAll: 3787,
                getAllTokens: 3560,
                getAllCached: 11064,
                getById: 4105,
                getByIdCached: 12083,
                stream: 3989,
                custom: 2178,
                customSandbox: 1871,
                preHook: 2318,
                streamTokens: 3461,
                customTokens: 2016,
                getByIdTokens: 3887,
                insert: 1818,
                getAllRequests: 56194,
                getAllP99: 51
            },
            {
                key: 'mysql',
                name: 'MySQL',
                getAll: 4623,
                getAllTokens: 4126,
                getAllCached: 11245,
                getById: 5090,
                getByIdCached: 12193,
                stream: 4213,
                custom: 2419,
                customSandbox: 2170,
                preHook: 2688,
                streamTokens: 3662,
                customTokens: 2231,
                getByIdTokens: 4526,
                insert: 1651,
                getAllRequests: 70425,
                getAllP99: 27
            }
        ]
    },
    {
        slug: 'linode-shared-2-vcpu-4gb',
        kind: 'shared',
        vcpus: 2,
        ramGB: 4,
        price: 24,
        plan: 'Linode Linode 4 GB',
        cpu: 'AMD EPYC 7642',
        date: '2026-10-12',
        apiMakerMB: 101,
        apiMakerPeakMB: 125,
        requests: 13338901,
        errors: 0,
        noDbCustom: 14731,
        noDbSandbox: 12669,
        getAllOutput: '$ autocannon -c 100 -d 15 -w 5 -l \'http://<server>:38246/api/schema/bench/mongodb/am_bench/customers_public\'\nRunning 15s test @ http://<server>:38246/api/schema/bench/mongodb/am_bench/customers_public\n100 connections\n5 workers\n\n┌─────────┬──────┬───────┬───────┬───────┬──────────┬──────────┬────────┐\n│ Stat    │ 2.5% │ 50%   │ 97.5% │ 99%   │ Avg      │ Stdev    │ Max    │\n├─────────┼──────┼───────┼───────┼───────┼──────────┼──────────┼────────┤\n│ Latency │ 7 ms │ 20 ms │ 31 ms │ 40 ms │ 20.42 ms │ 25.63 ms │ 973 ms │\n└─────────┴──────┴───────┴───────┴───────┴──────────┴──────────┴────────┘\n┌───────────┬─────────┬─────────┬─────────┬─────────┬──────────┬────────┬─────────┐\n│ Stat      │ 1%      │ 2.5%    │ 50%     │ 97.5%   │ Avg      │ Stdev  │ Min     │\n├───────────┼─────────┼─────────┼─────────┼─────────┼──────────┼────────┼─────────┤\n│ Req/Sec   │ 4,563   │ 4,563   │ 4,691   │ 5,827   │ 4,841.47 │ 350.71 │ 4,563   │\n├───────────┼─────────┼─────────┼─────────┼─────────┼──────────┼────────┼─────────┤\n│ Bytes/Sec │ 12.5 MB │ 12.5 MB │ 12.8 MB │ 15.9 MB │ 13.2 MB  │ 957 kB │ 12.5 MB │\n└───────────┴─────────┴─────────┴─────────┴─────────┴──────────┴────────┴─────────┘\n\nReq/Bytes counts sampled once per second.\n# of samples: 75\n\n73k requests in 15.02s, 199 MB read',
        databases: [
            {
                key: 'mongodb',
                name: 'MongoDB',
                getAll: 4692,
                getAllTokens: 4425,
                getAllCached: 18195,
                getById: 5397,
                getByIdCached: 18970,
                stream: 4548,
                custom: 3178,
                customSandbox: 3015,
                preHook: 3339,
                streamTokens: 4297,
                customTokens: 2957,
                getByIdTokens: 4947,
                insert: 2352,
                getAllRequests: 72620,
                getAllP99: 40
            },
            {
                key: 'postgres',
                name: 'PostgreSQL',
                getAll: 5577,
                getAllTokens: 5290,
                getAllCached: 17836,
                getById: 6325,
                getByIdCached: 19622,
                stream: 5866,
                custom: 3806,
                customSandbox: 3423,
                preHook: 3884,
                streamTokens: 5189,
                customTokens: 3461,
                getByIdTokens: 5739,
                insert: 3021,
                getAllRequests: 81663,
                getAllP99: 22
            },
            {
                key: 'mysql',
                name: 'MySQL',
                getAll: 6660,
                getAllTokens: 5902,
                getAllCached: 18227,
                getById: 7155,
                getByIdCached: 19858,
                stream: 5815,
                custom: 4090,
                customSandbox: 3834,
                preHook: 4389,
                streamTokens: 5317,
                customTokens: 3666,
                getByIdTokens: 6551,
                insert: 2371,
                getAllRequests: 101606,
                getAllP99: 17
            }
        ]
    },
    {
        slug: 'linode-shared-4-vcpu-8gb',
        kind: 'shared',
        vcpus: 4,
        ramGB: 8,
        price: 48,
        plan: 'Linode Linode 8 GB',
        cpu: 'AMD EPYC 7642',
        date: '2026-10-12',
        apiMakerMB: 109,
        apiMakerPeakMB: 142,
        requests: 19370117,
        errors: 0,
        noDbCustom: 26046,
        noDbSandbox: 17702,
        getAllOutput: '$ autocannon -c 100 -d 15 -w 10 -l \'http://<server>:38246/api/schema/bench/mongodb/am_bench/customers_public\'\nRunning 15s test @ http://<server>:38246/api/schema/bench/mongodb/am_bench/customers_public\n100 connections\n10 workers\n\n┌─────────┬──────┬───────┬───────┬───────┬──────────┬─────────┬───────┐\n│ Stat    │ 2.5% │ 50%   │ 97.5% │ 99%   │ Avg      │ Stdev   │ Max   │\n├─────────┼──────┼───────┼───────┼───────┼──────────┼─────────┼───────┤\n│ Latency │ 5 ms │ 11 ms │ 23 ms │ 28 ms │ 12.04 ms │ 4.76 ms │ 68 ms │\n└─────────┴──────┴───────┴───────┴───────┴──────────┴─────────┴───────┘\n┌───────────┬─────────┬─────────┬─────────┬─────────┬──────────┬────────┬─────────┐\n│ Stat      │ 1%      │ 2.5%    │ 50%     │ 97.5%   │ Avg      │ Stdev  │ Min     │\n├───────────┼─────────┼─────────┼─────────┼─────────┼──────────┼────────┼─────────┤\n│ Req/Sec   │ 7,259   │ 7,259   │ 7,907   │ 8,847   │ 7,973.87 │ 547.28 │ 7,258   │\n├───────────┼─────────┼─────────┼─────────┼─────────┼──────────┼────────┼─────────┤\n│ Bytes/Sec │ 19.9 MB │ 19.9 MB │ 21.6 MB │ 24.2 MB │ 21.8 MB  │ 1.5 MB │ 19.9 MB │\n└───────────┴─────────┴─────────┴─────────┴─────────┴──────────┴────────┴─────────┘\n\nReq/Bytes counts sampled once per second.\n# of samples: 150\n\n120k requests in 15.02s, 327 MB read',
        databases: [
            {
                key: 'mongodb',
                name: 'MongoDB',
                getAll: 7423,
                getAllTokens: 7021,
                getAllCached: 26115,
                getById: 8076,
                getByIdCached: 26444,
                stream: 6724,
                custom: 5178,
                customSandbox: 4649,
                preHook: 5327,
                streamTokens: 6737,
                customTokens: 4910,
                getByIdTokens: 7513,
                insert: 3198,
                getAllRequests: 119615,
                getAllP99: 28
            },
            {
                key: 'postgres',
                name: 'PostgreSQL',
                getAll: 8395,
                getAllTokens: 7680,
                getAllCached: 26420,
                getById: 9446,
                getByIdCached: 26617,
                stream: 8226,
                custom: 5658,
                customSandbox: 5126,
                preHook: 6151,
                streamTokens: 7486,
                customTokens: 5158,
                getByIdTokens: 8233,
                insert: 3969,
                getAllRequests: 127345,
                getAllP99: 14
            },
            {
                key: 'mysql',
                name: 'MySQL',
                getAll: 9375,
                getAllTokens: 8338,
                getAllCached: 25630,
                getById: 9893,
                getByIdCached: 27185,
                stream: 8355,
                custom: 6016,
                customSandbox: 5486,
                preHook: 6768,
                streamTokens: 7469,
                customTokens: 5536,
                getByIdTokens: 8892,
                insert: 3181,
                getAllRequests: 140877,
                getAllP99: 12
            }
        ]
    },
    {
        slug: 'linode-shared-8-vcpu-32gb',
        kind: 'shared',
        vcpus: 8,
        ramGB: 32,
        price: 192,
        plan: 'Linode Linode 32 GB',
        cpu: 'AMD EPYC 7642',
        date: '2026-10-12',
        apiMakerMB: 112,
        apiMakerPeakMB: 154,
        requests: 30678581,
        errors: 0,
        noDbCustom: 47967,
        noDbSandbox: 27302,
        getAllOutput: '$ autocannon -c 100 -d 15 -w 20 -l \'http://<server>:38246/api/schema/bench/mongodb/am_bench/customers_public\'\nRunning 15s test @ http://<server>:38246/api/schema/bench/mongodb/am_bench/customers_public\n100 connections\n20 workers\n\n┌─────────┬──────┬──────┬───────┬───────┬─────────┬─────────┬───────┐\n│ Stat    │ 2.5% │ 50%  │ 97.5% │ 99%   │ Avg     │ Stdev   │ Max   │\n├─────────┼──────┼──────┼───────┼───────┼─────────┼─────────┼───────┤\n│ Latency │ 3 ms │ 8 ms │ 16 ms │ 20 ms │ 8.13 ms │ 3.41 ms │ 51 ms │\n└─────────┴──────┴──────┴───────┴───────┴─────────┴─────────┴───────┘\n┌───────────┬─────────┬─────────┬─────────┬─────────┬──────────┬────────┬─────────┐\n│ Stat      │ 1%      │ 2.5%    │ 50%     │ 97.5%   │ Avg      │ Stdev  │ Min     │\n├───────────┼─────────┼─────────┼─────────┼─────────┼──────────┼────────┼─────────┤\n│ Req/Sec   │ 11,103  │ 11,103  │ 11,615  │ 11,999  │ 11,581.6 │ 279.21 │ 11,098  │\n├───────────┼─────────┼─────────┼─────────┼─────────┼──────────┼────────┼─────────┤\n│ Bytes/Sec │ 30.4 MB │ 30.4 MB │ 31.8 MB │ 32.8 MB │ 31.7 MB  │ 768 kB │ 30.4 MB │\n└───────────┴─────────┴─────────┴─────────┴─────────┴──────────┴────────┴─────────┘\n\nReq/Bytes counts sampled once per second.\n# of samples: 300\n\n174k requests in 15.01s, 475 MB read',
        databases: [
            {
                key: 'mongodb',
                name: 'MongoDB',
                getAll: 11002,
                getAllTokens: 11882,
                getAllCached: 41093,
                getById: 12297,
                getByIdCached: 44564,
                stream: 10646,
                custom: 8062,
                customSandbox: 7636,
                preHook: 8512,
                streamTokens: 11025,
                customTokens: 8393,
                getByIdTokens: 12654,
                insert: 4620,
                getAllRequests: 173721,
                getAllP99: 20
            },
            {
                key: 'postgres',
                name: 'PostgreSQL',
                getAll: 13054,
                getAllTokens: 12013,
                getAllCached: 39947,
                getById: 13656,
                getByIdCached: 43050,
                stream: 12914,
                custom: 9350,
                customSandbox: 8682,
                preHook: 9668,
                streamTokens: 12049,
                customTokens: 8433,
                getByIdTokens: 12548,
                insert: 5754,
                getAllRequests: 201063,
                getAllP99: 9
            },
            {
                key: 'mysql',
                name: 'MySQL',
                getAll: 13816,
                getAllTokens: 12645,
                getAllCached: 40335,
                getById: 14402,
                getByIdCached: 43160,
                stream: 12489,
                custom: 9698,
                customSandbox: 9181,
                preHook: 10192,
                streamTokens: 11587,
                customTokens: 8962,
                getByIdTokens: 13222,
                insert: 3532,
                getAllRequests: 215068,
                getAllP99: 8
            }
        ]
    },
    {
        slug: 'linode-dedicated-2-vcpu-4gb',
        kind: 'dedicated',
        vcpus: 2,
        ramGB: 4,
        price: 36,
        plan: 'Linode Dedicated 4 GB',
        cpu: 'AMD EPYC 7642',
        date: '2026-10-12',
        apiMakerMB: 99,
        apiMakerPeakMB: 127,
        requests: 10989400,
        errors: 0,
        noDbCustom: 10790,
        noDbSandbox: 9953,
        getAllOutput: '$ autocannon -c 100 -d 15 -w 5 -l \'http://<server>:38246/api/schema/bench/mongodb/am_bench/customers_public\'\nRunning 15s test @ http://<server>:38246/api/schema/bench/mongodb/am_bench/customers_public\n100 connections\n5 workers\n\n┌─────────┬───────┬───────┬───────┬───────┬──────────┬──────────┬────────┐\n│ Stat    │ 2.5%  │ 50%   │ 97.5% │ 99%   │ Avg      │ Stdev    │ Max    │\n├─────────┼───────┼───────┼───────┼───────┼──────────┼──────────┼────────┤\n│ Latency │ 13 ms │ 26 ms │ 52 ms │ 68 ms │ 27.16 ms │ 10.57 ms │ 218 ms │\n└─────────┴───────┴───────┴───────┴───────┴──────────┴──────────┴────────┘\n┌───────────┬─────────┬─────────┬─────────┬─────────┬──────────┬────────┬─────────┐\n│ Stat      │ 1%      │ 2.5%    │ 50%     │ 97.5%   │ Avg      │ Stdev  │ Min     │\n├───────────┼─────────┼─────────┼─────────┼─────────┼──────────┼────────┼─────────┤\n│ Req/Sec   │ 2,301   │ 2,301   │ 3,713   │ 3,791   │ 3,613.14 │ 357.77 │ 2,300   │\n├───────────┼─────────┼─────────┼─────────┼─────────┼──────────┼────────┼─────────┤\n│ Bytes/Sec │ 6.29 MB │ 6.29 MB │ 10.2 MB │ 10.4 MB │ 9.88 MB  │ 979 kB │ 6.29 MB │\n└───────────┴─────────┴─────────┴─────────┴─────────┴──────────┴────────┴─────────┘\n\nReq/Bytes counts sampled once per second.\n# of samples: 75\n\n54k requests in 15.02s, 148 MB read',
        databases: [
            {
                key: 'mongodb',
                name: 'MongoDB',
                getAll: 3712,
                getAllTokens: 3564,
                getAllCached: 15152,
                getById: 4323,
                getByIdCached: 16455,
                stream: 3661,
                custom: 2591,
                customSandbox: 2269,
                preHook: 2713,
                streamTokens: 3462,
                customTokens: 2420,
                getByIdTokens: 4044,
                insert: 1735,
                getAllRequests: 54188,
                getAllP99: 68
            },
            {
                key: 'postgres',
                name: 'PostgreSQL',
                getAll: 4782,
                getAllTokens: 4384,
                getAllCached: 14883,
                getById: 5090,
                getByIdCached: 16517,
                stream: 4837,
                custom: 3059,
                customSandbox: 2389,
                preHook: 3246,
                streamTokens: 4427,
                customTokens: 2801,
                getByIdTokens: 4626,
                insert: 2335,
                getAllRequests: 71844,
                getAllP99: 24
            },
            {
                key: 'mysql',
                name: 'MySQL',
                getAll: 5418,
                getAllTokens: 4939,
                getAllCached: 15123,
                getById: 5874,
                getByIdCached: 16379,
                stream: 5034,
                custom: 3357,
                customSandbox: 2714,
                preHook: 3524,
                streamTokens: 4518,
                customTokens: 3058,
                getByIdTokens: 5304,
                insert: 2081,
                getAllRequests: 80980,
                getAllP99: 22
            }
        ]
    },
    {
        slug: 'linode-dedicated-4-vcpu-8gb',
        kind: 'dedicated',
        vcpus: 4,
        ramGB: 8,
        price: 72,
        plan: 'Linode Dedicated 8 GB',
        cpu: 'AMD EPYC 7642',
        date: '2026-10-12',
        apiMakerMB: 104,
        apiMakerPeakMB: 140,
        requests: 21624231,
        errors: 0,
        noDbCustom: 21532,
        noDbSandbox: 18562,
        getAllOutput: '$ autocannon -c 100 -d 15 -w 10 -l \'http://<server>:38246/api/schema/bench/mongodb/am_bench/customers_public\'\nRunning 15s test @ http://<server>:38246/api/schema/bench/mongodb/am_bench/customers_public\n100 connections\n10 workers\n\n┌─────────┬──────┬───────┬───────┬───────┬─────────┬─────────┬───────┐\n│ Stat    │ 2.5% │ 50%   │ 97.5% │ 99%   │ Avg     │ Stdev   │ Max   │\n├─────────┼──────┼───────┼───────┼───────┼─────────┼─────────┼───────┤\n│ Latency │ 5 ms │ 12 ms │ 23 ms │ 28 ms │ 12.4 ms │ 4.72 ms │ 69 ms │\n└─────────┴──────┴───────┴───────┴───────┴─────────┴─────────┴───────┘\n┌───────────┬───────┬───────┬─────────┬─────────┬──────────┬────────┬───────┐\n│ Stat      │ 1%    │ 2.5%  │ 50%     │ 97.5%   │ Avg      │ Stdev  │ Min   │\n├───────────┼───────┼───────┼─────────┼─────────┼──────────┼────────┼───────┤\n│ Req/Sec   │ 7,687 │ 7,687 │ 7,743   │ 7,915   │ 7,751.07 │ 62.89  │ 7,684 │\n├───────────┼───────┼───────┼─────────┼─────────┼──────────┼────────┼───────┤\n│ Bytes/Sec │ 21 MB │ 21 MB │ 21.2 MB │ 21.7 MB │ 21.2 MB  │ 174 kB │ 21 MB │\n└───────────┴───────┴───────┴─────────┴─────────┴──────────┴────────┴───────┘\n\nReq/Bytes counts sampled once per second.\n# of samples: 150\n\n116k requests in 15.01s, 318 MB read',
        databases: [
            {
                key: 'mongodb',
                name: 'MongoDB',
                getAll: 7614,
                getAllTokens: 7220,
                getAllCached: 29762,
                getById: 8777,
                getByIdCached: 32588,
                stream: 7342,
                custom: 5228,
                customSandbox: 4491,
                preHook: 5460,
                streamTokens: 6933,
                customTokens: 4933,
                getByIdTokens: 8182,
                insert: 3574,
                getAllRequests: 116261,
                getAllP99: 28
            },
            {
                key: 'postgres',
                name: 'PostgreSQL',
                getAll: 8912,
                getAllTokens: 8245,
                getAllCached: 30205,
                getById: 9655,
                getByIdCached: 33015,
                stream: 9098,
                custom: 5886,
                customSandbox: 4673,
                preHook: 6280,
                streamTokens: 8490,
                customTokens: 5442,
                getByIdTokens: 8790,
                insert: 4236,
                getAllRequests: 134114,
                getAllP99: 13
            },
            {
                key: 'mysql',
                name: 'MySQL',
                getAll: 10000,
                getAllTokens: 9236,
                getAllCached: 30217,
                getById: 10654,
                getByIdCached: 32897,
                stream: 9458,
                custom: 6513,
                customSandbox: 5174,
                preHook: 6820,
                streamTokens: 8733,
                customTokens: 6032,
                getByIdTokens: 9758,
                insert: 3462,
                getAllRequests: 152379,
                getAllP99: 11
            }
        ]
    },
    {
        slug: 'linode-dedicated-8-vcpu-16gb',
        kind: 'dedicated',
        vcpus: 8,
        ramGB: 16,
        price: 144,
        plan: 'Linode Dedicated 16 GB',
        cpu: 'AMD EPYC 7642',
        date: '2026-10-12',
        apiMakerMB: 111,
        apiMakerPeakMB: 176,
        requests: 32429901,
        errors: 0,
        noDbCustom: 39192,
        noDbSandbox: 27920,
        getAllOutput: '$ autocannon -c 100 -d 15 -w 20 -l \'http://<server>:38246/api/schema/bench/mongodb/am_bench/customers_public\'\nRunning 15s test @ http://<server>:38246/api/schema/bench/mongodb/am_bench/customers_public\n100 connections\n20 workers\n\n┌─────────┬──────┬──────┬───────┬───────┬────────┬─────────┬───────┐\n│ Stat    │ 2.5% │ 50%  │ 97.5% │ 99%   │ Avg    │ Stdev   │ Max   │\n├─────────┼──────┼──────┼───────┼───────┼────────┼─────────┼───────┤\n│ Latency │ 3 ms │ 7 ms │ 14 ms │ 17 ms │ 7.3 ms │ 2.97 ms │ 44 ms │\n└─────────┴──────┴──────┴───────┴───────┴────────┴─────────┴───────┘\n┌───────────┬─────────┬─────────┬─────────┬─────────┬──────────┬────────┬─────────┐\n│ Stat      │ 1%      │ 2.5%    │ 50%     │ 97.5%   │ Avg      │ Stdev  │ Min     │\n├───────────┼─────────┼─────────┼─────────┼─────────┼──────────┼────────┼─────────┤\n│ Req/Sec   │ 12,551  │ 12,551  │ 12,863  │ 13,079  │ 12,818.4 │ 153.17 │ 12,550  │\n├───────────┼─────────┼─────────┼─────────┼─────────┼──────────┼────────┼─────────┤\n│ Bytes/Sec │ 34.3 MB │ 34.3 MB │ 35.2 MB │ 35.8 MB │ 35.1 MB  │ 416 kB │ 34.3 MB │\n└───────────┴─────────┴─────────┴─────────┴─────────┴──────────┴────────┴─────────┘\n\nReq/Bytes counts sampled once per second.\n# of samples: 300\n\n192k requests in 15.01s, 526 MB read',
        databases: [
            {
                key: 'mongodb',
                name: 'MongoDB',
                getAll: 12640,
                getAllTokens: 12106,
                getAllCached: 43980,
                getById: 14224,
                getByIdCached: 47980,
                stream: 11898,
                custom: 8893,
                customSandbox: 7569,
                preHook: 9279,
                streamTokens: 11516,
                customTokens: 8426,
                getByIdTokens: 13443,
                insert: 5490,
                getAllRequests: 192274,
                getAllP99: 17
            },
            {
                key: 'postgres',
                name: 'PostgreSQL',
                getAll: 12641,
                getAllTokens: 11913,
                getAllCached: 43173,
                getById: 13571,
                getByIdCached: 47888,
                stream: 13073,
                custom: 9176,
                customSandbox: 7916,
                preHook: 9524,
                streamTokens: 12162,
                customTokens: 8561,
                getByIdTokens: 12656,
                insert: 5874,
                getAllRequests: 188004,
                getAllP99: 10
            },
            {
                key: 'mysql',
                name: 'MySQL',
                getAll: 13748,
                getAllTokens: 12712,
                getAllCached: 44027,
                getById: 14510,
                getByIdCached: 48818,
                stream: 13095,
                custom: 9820,
                customSandbox: 8657,
                preHook: 10204,
                streamTokens: 12340,
                customTokens: 9129,
                getByIdTokens: 13517,
                insert: 3542,
                getAllRequests: 206778,
                getAllP99: 9
            }
        ]
    }
];
