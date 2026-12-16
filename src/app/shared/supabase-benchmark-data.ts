/*
 * API Maker vs Supabase on two identical servers : WRITTEN by
 * api_maker_be_rust/tools/bench_linode_helper_files/supabase_compare/cmp_website.mjs from the summary.json, install-times.txt
 * and facts.txt of its run, never by hand. The report : api_maker_website_rust/internal/SEO/comparisions/api_maker_vs_supabase.md
 * Requests a second are the average of the rounds, p50 / p99 in ms, memory in MB, CPU in vCPU (of 2).
 */
export interface VsResult {
    key: string;            // the scenario : get-all-public, code-no-db…
    rps: number;
    p50: number;
    p99: number;
    errors: number;
    requests: number;       // both rounds
    firstCallMs: number;    // the first request after a restart of the stack
    bytes: number;          // the size of the answer
}

export interface VsPart {
    key: string;            // the process or the container
    restMB: number | null;  // at rest ; null : not running then
    peakMB: number;         // the most under load
    cpu: number;            // during get all, public
    idleCpu: number;        // at rest
}

export interface VsSide {
    version: string;
    postgres: string;
    installSeconds: number;     // from the start of the install to the first answer of the APIs
    imagesGB: number;           // Docker images on disk
    diskGB: number;             // the disk used on the server, Ubuntu and swap included
    restartMs: number;          // from the restart of the whole stack to its first answer over HTTPS
    memoryRestMB: number;       // the whole server : total minus available
    memoryPeakMB: number;
    swapMaxMB: number;
    idleBusyPercent: number;    // the server with no request
    loadBusyPercent: number;    // the server during get all, public
    busyMinPercent: number;     // the least busy run
    busyMaxPercent: number;     // the busiest run
    roundSpreadPercent: number; // the most two rounds of a scenario differed
    loadgenBusyMaxPercent: number;
    requests: number;
    errors: number;
    parts: VsPart[];
    results: VsResult[];
    sweep: { connections: number; rps: number; p99: number; errors: number }[];
}

export interface VsSupabaseRun {
    date: string;
    cpu: string;
    vcpus: number;
    ramMB: number;
    os: string;
    docker: string;
    swapGB: number;
    node: string;
    autocannon: string;
    workers: number;
    connections: number;
    duration: number;           // seconds a round
    rounds: number;
    warmup: number;             // seconds
    apiMaker: VsSide & { redis: string; databaseSeconds: number; programMB: number };
    supabase: VsSide & {
        versions: Record<string, string>;   // the tag of each container's image
        lean: { memoryRestMB: number; parts: { key: string; restMB: number }[]; results: { key: string; rps: number; p99: number; errors: number }[] };
    };
}

export const VS_SUPABASE: VsSupabaseRun = {
    date: '2026-12-08',
    cpu: 'AMD EPYC 7713',
    vcpus: 2,
    ramMB: 3915,
    os: 'Ubuntu 24.04.5 LTS',
    docker: '29.10.1',
    swapGB: 3.4,
    node: '24.21.0',
    autocannon: '8.0.0',
    workers: 2,
    connections: 100,
    duration: 15,
    rounds: 2,
    warmup: 5,
    apiMaker: {
        version: '4.6.0',
        postgres: '18.7',
        redis: '7.4.12',
        installSeconds: 30,
        databaseSeconds: 11,
        imagesGB: 1.1,
        diskGB: 8.1,
        programMB: 154,
        restartMs: 684,
        memoryRestMB: 542,
        memoryPeakMB: 938,
        swapMaxMB: 0,
        idleBusyPercent: 1.7,
        loadBusyPercent: 98.5,
        busyMinPercent: 90.9,
        busyMaxPercent: 100,
        roundSpreadPercent: 4.2,
        loadgenBusyMaxPercent: 88,
        requests: 3027297,
        errors: 0,
        parts: [
            {
                key: 'API Maker',
                restMB: 53.6,
                peakMB: 92.2,
                cpu: 1.19,
                idleCpu: 0.001
            },
            {
                key: 'postgres',
                restMB: 25.4,
                peakMB: 96.1,
                cpu: 0.77,
                idleCpu: 0
            },
            {
                key: 'redis_api_maker',
                restMB: 3.6,
                peakMB: 4,
                cpu: 0.01,
                idleCpu: 0.005
            },
            {
                key: 'API Maker sandbox',
                restMB: null,
                peakMB: 329.7,
                cpu: 0,
                idleCpu: 0
            }
        ],
        results: [
            {
                key: 'get-all-public',
                rps: 4960,
                p50: 19.5,
                p99: 23.5,
                errors: 0,
                requests: 148772,
                firstCallMs: 60.1,
                bytes: 2107
            },
            {
                key: 'get-all-auth',
                rps: 4532,
                p50: 21.5,
                p99: 25.5,
                errors: 0,
                requests: 135947,
                firstCallMs: 7.8,
                bytes: 2107
            },
            {
                key: 'get-all-rule',
                rps: 3177,
                p50: 31,
                p99: 35.5,
                errors: 0,
                requests: 95288,
                firstCallMs: 19.2,
                bytes: 2107
            },
            {
                key: 'get-by-id-public',
                rps: 5656,
                p50: 17,
                p99: 20.5,
                errors: 0,
                requests: 169674,
                firstCallMs: 3.9,
                bytes: 247
            },
            {
                key: 'get-by-id-auth',
                rps: 4897,
                p50: 19.5,
                p99: 34,
                errors: 0,
                requests: 146902,
                firstCallMs: 2.7,
                bytes: 247
            },
            {
                key: 'insert-public',
                rps: 2393,
                p50: 41,
                p99: 48.5,
                errors: 0,
                requests: 71784,
                firstCallMs: 7.8,
                bytes: 248
            },
            {
                key: 'update-public',
                rps: 1591,
                p50: 61,
                p99: 83.5,
                errors: 0,
                requests: 47733,
                firstCallMs: 9.5,
                bytes: 247
            },
            {
                key: 'code-no-db',
                rps: 9679,
                p50: 10,
                p99: 20,
                errors: 0,
                requests: 290350,
                firstCallMs: 4.2,
                bytes: 84
            },
            {
                key: 'code-get-all-public',
                rps: 3021,
                p50: 32.5,
                p99: 38,
                errors: 0,
                requests: 90618,
                firstCallMs: 7.7,
                bytes: 2107
            },
            {
                key: 'code-get-all-auth',
                rps: 2828,
                p50: 34.5,
                p99: 40,
                errors: 0,
                requests: 84818,
                firstCallMs: 3.8,
                bytes: 2107
            },
            {
                key: 'sandbox-no-db',
                rps: 8579,
                p50: 11,
                p99: 19,
                errors: 0,
                requests: 257350,
                firstCallMs: 3.9,
                bytes: 98
            },
            {
                key: 'sandbox-get-all',
                rps: 2522,
                p50: 37.5,
                p99: 85.5,
                errors: 0,
                requests: 75656,
                firstCallMs: 31.2,
                bytes: 2107
            },
            {
                key: 'cached-get-all-public',
                rps: 11960,
                p50: 8,
                p99: 16.5,
                errors: 0,
                requests: 358766,
                firstCallMs: 5.4,
                bytes: 2107
            },
            {
                key: 'cached-get-all-auth',
                rps: 9547,
                p50: 10,
                p99: 20,
                errors: 0,
                requests: 286400,
                firstCallMs: 4,
                bytes: 2107
            },
            {
                key: 'cached-get-by-id-public',
                rps: 13750,
                p50: 6.5,
                p99: 14.5,
                errors: 0,
                requests: 412494,
                firstCallMs: 3,
                bytes: 247
            }
        ],
        sweep: [
            {
                connections: 10,
                rps: 4778,
                p99: 4,
                errors: 0
            },
            {
                connections: 50,
                rps: 5014,
                p99: 12,
                errors: 0
            },
            {
                connections: 100,
                rps: 4899,
                p99: 23,
                errors: 0
            },
            {
                connections: 250,
                rps: 4699,
                p99: 58,
                errors: 0
            },
            {
                connections: 500,
                rps: 4263,
                p99: 261,
                errors: 0
            }
        ]
    },
    supabase: {
        version: '0.8.6',
        postgres: '17.6',
        versions: {
            'supabase-pooler': '2.10.2',
            'supabase-imgproxy': '4.0.25',
            'supabase-storage': '1.98.7',
            'supabase-db': '17.6.1.136',
            'supabase-envoy': '1.39.6',
            'supabase-edge-functions': '1.79.2',
            'supabase-meta': '0.100.1',
            'realtime-dev.supabase-realtime': '2.177.1',
            'supabase-caddy': '2',
            'supabase-rest': '14.18',
            'supabase-auth': '2.199.0',
            'supabase-studio': '2026.11.30'
        },
        installSeconds: 280,
        imagesGB: 9.6,
        diskGB: 16.2,
        restartMs: 12536,
        memoryRestMB: 1785,
        memoryPeakMB: 2302,
        swapMaxMB: 0,
        idleBusyPercent: 16.5,
        loadBusyPercent: 98.8,
        busyMinPercent: 93,
        busyMaxPercent: 98.8,
        roundSpreadPercent: 5.5,
        loadgenBusyMaxPercent: 23,
        requests: 208732,
        errors: 0,
        parts: [
            {
                key: 'supabase-studio',
                restMB: 269.3,
                peakMB: 280.2,
                cpu: 0.05,
                idleCpu: 0.071
            },
            {
                key: 'realtime-dev.supabase-realtime',
                restMB: 200.8,
                peakMB: 206.5,
                cpu: 0.01,
                idleCpu: 0.006
            },
            {
                key: 'supabase-pooler',
                restMB: 166.9,
                peakMB: 173.2,
                cpu: 0.02,
                idleCpu: 0.013
            },
            {
                key: 'supabase-storage',
                restMB: 147.4,
                peakMB: 84,
                cpu: 0.02,
                idleCpu: 0.013
            },
            {
                key: 'supabase-meta',
                restMB: 116.9,
                peakMB: 119.5,
                cpu: 0.06,
                idleCpu: 0.045
            },
            {
                key: 'supabase-db',
                restMB: 93.5,
                peakMB: 184.7,
                cpu: 0.35,
                idleCpu: 0.02
            },
            {
                key: 'supabase-edge-functions',
                restMB: 34.9,
                peakMB: 496.1,
                cpu: 0.02,
                idleCpu: 0.014
            },
            {
                key: 'supabase-envoy',
                restMB: 25.1,
                peakMB: 71.3,
                cpu: 0.41,
                idleCpu: 0.009
            },
            {
                key: 'supabase-imgproxy',
                restMB: 17.1,
                peakMB: 34.5,
                cpu: 0.03,
                idleCpu: 0.028
            },
            {
                key: 'supabase-rest',
                restMB: 12.3,
                peakMB: 85.8,
                cpu: 0.54,
                idleCpu: 0.015
            },
            {
                key: 'supabase-caddy',
                restMB: 10.9,
                peakMB: 97.6,
                cpu: 0.36,
                idleCpu: 0
            },
            {
                key: 'supabase-auth',
                restMB: 9.7,
                peakMB: 13.7,
                cpu: 0.02,
                idleCpu: 0.014
            }
        ],
        results: [
            {
                key: 'get-all-public',
                rps: 631,
                p50: 135,
                p99: 626,
                errors: 0,
                requests: 18916,
                firstCallMs: 73.9,
                bytes: 2023
            },
            {
                key: 'get-all-auth',
                rps: 616,
                p50: 132.5,
                p99: 631,
                errors: 0,
                requests: 18472,
                firstCallMs: 45.4,
                bytes: 2023
            },
            {
                key: 'get-all-rule',
                rps: 592,
                p50: 146.5,
                p99: 659.5,
                errors: 0,
                requests: 17763,
                firstCallMs: 26.5,
                bytes: 2023
            },
            {
                key: 'get-by-id-public',
                rps: 628,
                p50: 140,
                p99: 586,
                errors: 0,
                requests: 18838,
                firstCallMs: 14.3,
                bytes: 199
            },
            {
                key: 'get-by-id-auth',
                rps: 623,
                p50: 140,
                p99: 522,
                errors: 0,
                requests: 18688,
                firstCallMs: 26.3,
                bytes: 199
            },
            {
                key: 'insert-public',
                rps: 545,
                p50: 146.5,
                p99: 891.5,
                errors: 0,
                requests: 16351,
                firstCallMs: 16.6,
                bytes: 200
            },
            {
                key: 'update-public',
                rps: 393,
                p50: 163.5,
                p99: 1245,
                errors: 0,
                requests: 11799,
                firstCallMs: 20.2,
                bytes: 199
            },
            {
                key: 'code-no-db',
                rps: 363,
                p50: 234,
                p99: 907.5,
                errors: 0,
                requests: 10893,
                firstCallMs: 446.7,
                bytes: 42
            },
            {
                key: 'code-get-all-public',
                rps: 196,
                p50: 447.5,
                p99: 1184,
                errors: 0,
                requests: 5876,
                firstCallMs: 366.2,
                bytes: 1996
            },
            {
                key: 'code-get-all-auth',
                rps: 167,
                p50: 558,
                p99: 1303.5,
                errors: 0,
                requests: 5011,
                firstCallMs: 390.2,
                bytes: 1996
            },
            {
                key: 'rpc-get-all',
                rps: 594,
                p50: 136.5,
                p99: 700.5,
                errors: 0,
                requests: 17820,
                firstCallMs: 17.6,
                bytes: 2023
            }
        ],
        sweep: [
            {
                connections: 10,
                rps: 665,
                p99: 36,
                errors: 0
            },
            {
                connections: 50,
                rps: 672,
                p99: 266,
                errors: 0
            },
            {
                connections: 100,
                rps: 658,
                p99: 582,
                errors: 0
            },
            {
                connections: 250,
                rps: 598,
                p99: 1001,
                errors: 0
            },
            {
                connections: 500,
                rps: 628,
                p99: 1952,
                errors: 0
            }
        ],
        lean: {
            memoryRestMB: 960,
            parts: [
                {
                    key: 'supabase-db',
                    restMB: 103.2
                },
                {
                    key: 'supabase-rest',
                    restMB: 84.1
                },
                {
                    key: 'supabase-envoy',
                    restMB: 65.2
                },
                {
                    key: 'supabase-caddy',
                    restMB: 39.1
                },
                {
                    key: 'supabase-auth',
                    restMB: 9.6
                }
            ],
            results: [
                {
                    key: 'get-all-public',
                    rps: 730,
                    p99: 496.5,
                    errors: 0
                },
                {
                    key: 'get-all-auth',
                    rps: 720,
                    p99: 489.5,
                    errors: 0
                },
                {
                    key: 'get-by-id-public',
                    rps: 733,
                    p99: 423.5,
                    errors: 0
                }
            ]
        }
    }
};
