/*
 * API Maker vs Hasura on the same server : WRITTEN by bench_api_maker_vs_hasura/scripts/website_data.py from the summaries
 * of its run, never by hand. The report : api_maker_website_rust/internal/SEO/comparisions/api_maker_vs_hasura.md
 * Requests a second are the average of the rounds, latencies in ms, memory in MB, CPU in vCPU (of 2).
 * Scenario keys : '<database>:<API>', the database 'none' for code that reads none.
 */
export interface VsHasuraResult {
    key: string;            // 'postgres:get-all-public', 'mongodb:insert-public', 'none:custom-no-db'
    rps: number;
    p50: number;
    p99: number;
    failures: number;
    requests: number;       // both rounds
    busyPercent: number;    // the whole server during the runs
    cpuMs: number;          // CPU of the whole server for one request
    bytes: number;          // the size of the answer
}

export interface VsHasuraPart {
    key: string;            // the process or the container
    restMB: number;         // at rest, the minute after a fresh start ; 0 : not running then
    peakMB: number;         // the most under load, in any run
    cpu: number;            // vCPU during get all, public, PostgreSQL
}

export interface VsHasuraSweep {
    db: string;
    rows: { connections: number; rps: number; p99: number; failures: number }[];
}

export interface VsHasuraSide {
    version: string;
    requests: number;           // every API, both rounds
    failures: number;
    sweepRequests: number;      // 10 to 400 connections
    sweepFailures: number;
    idleBusyPercent: number;    // the server with no request
    loadgenBusyMaxPercent: number;
    parts: VsHasuraPart[];
    results: VsHasuraResult[];
    sweeps: VsHasuraSweep[];
}

export interface VsHasuraRun {
    date: string;
    plan: { code: string; name: string; region: string; price: number };
    cpu: string;
    vcpus: number;
    ramMB: number;
    os: string;
    kernel: string;
    docker: string;
    node: string;
    autocannon: string;
    workers: number;
    connections: number;
    duration: number;           // seconds a round
    rounds: number;
    warmup: number;             // seconds
    versions: Record<string, string>;
    install: {
        apiMakerSeconds: number;
        hasuraSeconds: number;
        hasuraDockerSeconds: number;
        hasuraCaddySeconds: number;
        hasuraComposeSeconds: number;
        apiMakerGB: number;
        apiMakerSwapGB: number;
        hasuraGB: number;
        hasuraImagesMB: Record<string, number>;
        hasuraQuickStart: { key: string; restMB: number }[];   // Hasura's Docker Compose file as installed, at rest
    };
    restartSeconds: { hasuraV2: number; hasuraV3: number };
    probes: { direct: number; idleConnections: number; connections: number };
    apiMaker: VsHasuraSide;
    hasuraV2: VsHasuraSide;
    hasuraV3: VsHasuraSide;
    hasuraV2NoLog: { key: string; rps: number; p99: number; failures: number; requests: number }[];   // its log of every request off
}

export const VS_HASURA: VsHasuraRun = {
    date: "2026-12-08",
    plan: {
        code: "g6-dedicated-2",
        name: "Dedicated 4 GB",
        region: "Mumbai, India",
        price: 36,
    },
    cpu: "AMD EPYC 7713",
    vcpus: 2,
    ramMB: 3915,
    os: "Ubuntu 24.04.5 LTS",
    kernel: "6.8.0-149",
    docker: "29.10.1",
    node: "26.14.0",
    autocannon: "9.0.0",
    workers: 2,
    connections: 100,
    duration: 15,
    rounds: 2,
    warmup: 5,
    versions: {
        apiMaker: "4.6.0",
        postgres: "18.7",
        mongodb: "8.0.38",
        redis: "7.4.12",
        hasuraV2: "v2.51.9",
        hasuraV3: "v2026.10.05",
        ndcPostgres: "v3.1.1",
        ndcMongodb: "v2.1.5",
        caddy: "v2.11.9",
    },
    install: {
        apiMakerSeconds: 33.7,
        hasuraSeconds: 102.2,
        hasuraDockerSeconds: 51.6,
        hasuraCaddySeconds: 17,
        hasuraComposeSeconds: 33.6,
        apiMakerGB: 1.2,
        apiMakerSwapGB: 3.4,
        hasuraGB: 3.5,
        hasuraImagesMB: {
            engine: 646,
            "data-connector": 1360,
            postgres: 659,
        },
        hasuraQuickStart: [
            {
                key: "engine",
                restMB: 144.1,
            },
            {
                key: "data-connector",
                restMB: 182.1,
            },
            {
                key: "postgres",
                restMB: 35.6,
            },
            {
                key: "caddy",
                restMB: 45.2,
            },
        ],
    },
    restartSeconds: {
        hasuraV2: 0.83,
        hasuraV3: 0.26,
    },
    probes: {
        direct: 1078,
        idleConnections: 49,
        connections: 50,
    },
    apiMaker: {
        version: "4.6.0",
        requests: 4990400,
        failures: 0,
        sweepRequests: 705872,
        sweepFailures: 0,
        idleBusyPercent: 1.8,
        loadgenBusyMaxPercent: 72,
        parts: [
            {
                key: "api-maker",
                restMB: 47,
                peakMB: 75.1,
                cpu: 1.12,
            },
            {
                key: "mongodb",
                restMB: 98.6,
                peakMB: 306.7,
                cpu: 0.01,
            },
            {
                key: "postgres",
                restMB: 57.6,
                peakMB: 113,
                cpu: 0.79,
            },
            {
                key: "redis",
                restMB: 3.5,
                peakMB: 3.9,
                cpu: 0.01,
            },
            {
                key: "sandbox",
                restMB: 0,
                peakMB: 336.3,
                cpu: 0,
            },
        ],
        results: [
            {
                key: "mongodb:custom-db-auth",
                rps: 2478,
                p50: 40,
                p99: 61.5,
                failures: 0,
                requests: 74324,
                busyPercent: 99.8,
                cpuMs: 0.81,
                bytes: 2418,
            },
            {
                key: "mongodb:custom-db-public",
                rps: 2724,
                p50: 36,
                p99: 56.5,
                failures: 0,
                requests: 81719,
                busyPercent: 100,
                cpuMs: 0.73,
                bytes: 2418,
            },
            {
                key: "mongodb:custom-db-sandbox",
                rps: 2223,
                p50: 43.5,
                p99: 80.5,
                failures: 0,
                requests: 66682,
                busyPercent: 99.7,
                cpuMs: 0.9,
                bytes: 2418,
            },
            {
                key: "mongodb:get-all-auth",
                rps: 4063,
                p50: 24,
                p99: 39,
                failures: 0,
                requests: 121884,
                busyPercent: 100,
                cpuMs: 0.49,
                bytes: 2418,
            },
            {
                key: "mongodb:get-all-cached-auth",
                rps: 10896,
                p50: 9,
                p99: 14.5,
                failures: 0,
                requests: 326860,
                busyPercent: 99.7,
                cpuMs: 0.18,
                bytes: 2418,
            },
            {
                key: "mongodb:get-all-cached-public",
                rps: 13977,
                p50: 6.5,
                p99: 12,
                failures: 0,
                requests: 419301,
                busyPercent: 98.5,
                cpuMs: 0.14,
                bytes: 2418,
            },
            {
                key: "mongodb:get-all-public",
                rps: 4378,
                p50: 21.5,
                p99: 42.5,
                failures: 0,
                requests: 131332,
                busyPercent: 99.7,
                cpuMs: 0.46,
                bytes: 2418,
            },
            {
                key: "mongodb:get-all-row-rule",
                rps: 2892,
                p50: 34,
                p99: 53,
                failures: 0,
                requests: 86742,
                busyPercent: 99.4,
                cpuMs: 0.69,
                bytes: 2418,
            },
            {
                key: "mongodb:get-by-id-auth",
                rps: 4657,
                p50: 21,
                p99: 33,
                failures: 0,
                requests: 139684,
                busyPercent: 99.9,
                cpuMs: 0.43,
                bytes: 278,
            },
            {
                key: "mongodb:get-by-id-cached-public",
                rps: 15909,
                p50: 6,
                p99: 11.5,
                failures: 0,
                requests: 477249,
                busyPercent: 98.3,
                cpuMs: 0.12,
                bytes: 278,
            },
            {
                key: "mongodb:get-by-id-public",
                rps: 5300,
                p50: 18,
                p99: 29,
                failures: 0,
                requests: 158991,
                busyPercent: 100,
                cpuMs: 0.38,
                bytes: 278,
            },
            {
                key: "mongodb:insert-public",
                rps: 2249,
                p50: 43.5,
                p99: 65.5,
                failures: 0,
                requests: 67461,
                busyPercent: 100,
                cpuMs: 0.89,
                bytes: 277,
            },
            {
                key: "none:custom-no-db",
                rps: 10181,
                p50: 9,
                p99: 15.5,
                failures: 0,
                requests: 305423,
                busyPercent: 100,
                cpuMs: 0.2,
                bytes: 84,
            },
            {
                key: "none:custom-no-db-sandbox",
                rps: 8936,
                p50: 10.5,
                p99: 19,
                failures: 0,
                requests: 268064,
                busyPercent: 99.6,
                cpuMs: 0.22,
                bytes: 98,
            },
            {
                key: "postgres:custom-db-auth",
                rps: 2713,
                p50: 36,
                p99: 45,
                failures: 0,
                requests: 81375,
                busyPercent: 100,
                cpuMs: 0.74,
                bytes: 2107,
            },
            {
                key: "postgres:custom-db-public",
                rps: 2999,
                p50: 33,
                p99: 40.5,
                failures: 0,
                requests: 89956,
                busyPercent: 100,
                cpuMs: 0.67,
                bytes: 2107,
            },
            {
                key: "postgres:custom-db-sandbox",
                rps: 2546,
                p50: 37.5,
                p99: 67.5,
                failures: 0,
                requests: 76362,
                busyPercent: 99.7,
                cpuMs: 0.78,
                bytes: 2107,
            },
            {
                key: "postgres:get-all-auth",
                rps: 4667,
                p50: 21,
                p99: 27,
                failures: 0,
                requests: 140007,
                busyPercent: 99.9,
                cpuMs: 0.43,
                bytes: 2107,
            },
            {
                key: "postgres:get-all-cached-auth",
                rps: 11058,
                p50: 8.5,
                p99: 14,
                failures: 0,
                requests: 331734,
                busyPercent: 98.9,
                cpuMs: 0.18,
                bytes: 2107,
            },
            {
                key: "postgres:get-all-cached-public",
                rps: 14201,
                p50: 6,
                p99: 14,
                failures: 0,
                requests: 426002,
                busyPercent: 98.3,
                cpuMs: 0.14,
                bytes: 2107,
            },
            {
                key: "postgres:get-all-public",
                rps: 5083,
                p50: 18.5,
                p99: 36,
                failures: 0,
                requests: 152470,
                busyPercent: 98.6,
                cpuMs: 0.39,
                bytes: 2107,
            },
            {
                key: "postgres:get-all-row-rule",
                rps: 3117,
                p50: 30.5,
                p99: 58.5,
                failures: 0,
                requests: 93488,
                busyPercent: 99.6,
                cpuMs: 0.64,
                bytes: 2107,
            },
            {
                key: "postgres:get-by-id-auth",
                rps: 5018,
                p50: 19.5,
                p99: 25.5,
                failures: 0,
                requests: 150516,
                busyPercent: 99.3,
                cpuMs: 0.4,
                bytes: 245,
            },
            {
                key: "postgres:get-by-id-cached-public",
                rps: 16083,
                p50: 5.5,
                p99: 11,
                failures: 0,
                requests: 482494,
                busyPercent: 99.2,
                cpuMs: 0.12,
                bytes: 245,
            },
            {
                key: "postgres:get-by-id-public",
                rps: 5679,
                p50: 17,
                p99: 22.5,
                failures: 0,
                requests: 170358,
                busyPercent: 99.8,
                cpuMs: 0.35,
                bytes: 245,
            },
            {
                key: "postgres:insert-public",
                rps: 2331,
                p50: 42.5,
                p99: 51.5,
                failures: 0,
                requests: 69922,
                busyPercent: 96,
                cpuMs: 0.82,
                bytes: 248,
            },
        ],
        sweeps: [
            {
                db: "postgres",
                rows: [
                    {
                        connections: 10,
                        rps: 5107,
                        p99: 3,
                        failures: 0,
                    },
                    {
                        connections: 50,
                        rps: 5167,
                        p99: 15,
                        failures: 0,
                    },
                    {
                        connections: 100,
                        rps: 5222,
                        p99: 23,
                        failures: 0,
                    },
                    {
                        connections: 200,
                        rps: 4909,
                        p99: 50,
                        failures: 0,
                    },
                    {
                        connections: 400,
                        rps: 4798,
                        p99: 100,
                        failures: 0,
                    },
                ],
            },
            {
                db: "mongodb",
                rows: [
                    {
                        connections: 10,
                        rps: 4341,
                        p99: 4,
                        failures: 0,
                    },
                    {
                        connections: 50,
                        rps: 4602,
                        p99: 20,
                        failures: 0,
                    },
                    {
                        connections: 100,
                        rps: 4571,
                        p99: 34,
                        failures: 0,
                    },
                    {
                        connections: 200,
                        rps: 4213,
                        p99: 65,
                        failures: 0,
                    },
                    {
                        connections: 400,
                        rps: 4132,
                        p99: 117,
                        failures: 0,
                    },
                ],
            },
        ],
    },
    hasuraV2: {
        version: "v2.51.9",
        requests: 197199,
        failures: 0,
        sweepRequests: 53160,
        sweepFailures: 0,
        idleBusyPercent: 1.9,
        loadgenBusyMaxPercent: 16,
        parts: [
            {
                key: "mongodb",
                restMB: 184.8,
                peakMB: 185.2,
                cpu: 0.01,
            },
            {
                key: "postgres",
                restMB: 81.2,
                peakMB: 206.1,
                cpu: 0.25,
            },
            {
                key: "caddy",
                restMB: 50.3,
                peakMB: 67.8,
                cpu: 0.42,
            },
            {
                key: "action-handler",
                restMB: 12.2,
                peakMB: 62.3,
                cpu: 0,
            },
            {
                key: "engine",
                restMB: 145,
                peakMB: 267,
                cpu: 0.95,
            },
        ],
        results: [
            {
                key: "none:custom-no-db",
                rps: 987,
                p50: 100.5,
                p99: 307.5,
                failures: 0,
                requests: 29609,
                busyPercent: 86.2,
                cpuMs: 1.75,
                bytes: 69,
            },
            {
                key: "postgres:custom-db-auth",
                rps: 536,
                p50: 187,
                p99: 441.5,
                failures: 0,
                requests: 16075,
                busyPercent: 86.5,
                cpuMs: 3.23,
                bytes: 2089,
            },
            {
                key: "postgres:custom-db-public",
                rps: 579,
                p50: 170,
                p99: 388.5,
                failures: 0,
                requests: 17371,
                busyPercent: 88.2,
                cpuMs: 3.05,
                bytes: 2089,
            },
            {
                key: "postgres:get-all-auth",
                rps: 599,
                p50: 166,
                p99: 194,
                failures: 0,
                requests: 17960,
                busyPercent: 83.8,
                cpuMs: 2.8,
                bytes: 2028,
            },
            {
                key: "postgres:get-all-public",
                rps: 677,
                p50: 147,
                p99: 304.5,
                failures: 0,
                requests: 20310,
                busyPercent: 85,
                cpuMs: 2.51,
                bytes: 2035,
            },
            {
                key: "postgres:get-all-row-rule",
                rps: 584,
                p50: 172.5,
                p99: 413.5,
                failures: 0,
                requests: 17507,
                busyPercent: 84.9,
                cpuMs: 2.91,
                bytes: 2037,
            },
            {
                key: "postgres:get-by-id-auth",
                rps: 659,
                p50: 152,
                p99: 487,
                failures: 0,
                requests: 19766,
                busyPercent: 83.8,
                cpuMs: 2.54,
                bytes: 226,
            },
            {
                key: "postgres:get-by-id-public",
                rps: 702,
                p50: 141.5,
                p99: 171,
                failures: 0,
                requests: 21055,
                busyPercent: 82.5,
                cpuMs: 2.35,
                bytes: 233,
            },
            {
                key: "postgres:insert-public",
                rps: 471,
                p50: 210,
                p99: 365,
                failures: 0,
                requests: 14143,
                busyPercent: 82.5,
                cpuMs: 3.5,
                bytes: 60,
            },
            {
                key: "postgres:rest-get-all-public",
                rps: 780,
                p50: 126.5,
                p99: 155,
                failures: 0,
                requests: 23403,
                busyPercent: 85.5,
                cpuMs: 2.19,
                bytes: 2026,
            },
        ],
        sweeps: [
            {
                db: "postgres",
                rows: [
                    {
                        connections: 10,
                        rps: 828,
                        p99: 24,
                        failures: 0,
                    },
                    {
                        connections: 50,
                        rps: 681,
                        p99: 94,
                        failures: 0,
                    },
                    {
                        connections: 100,
                        rps: 677,
                        p99: 295,
                        failures: 0,
                    },
                    {
                        connections: 200,
                        rps: 672,
                        p99: 994,
                        failures: 0,
                    },
                    {
                        connections: 400,
                        rps: 686,
                        p99: 1514,
                        failures: 0,
                    },
                ],
            },
        ],
    },
    hasuraV3: {
        version: "v2026.10.05",
        requests: 297605,
        failures: 0,
        sweepRequests: 131678,
        sweepFailures: 0,
        idleBusyPercent: 3.4,
        loadgenBusyMaxPercent: 15,
        parts: [
            {
                key: "mongodb",
                restMB: 185.7,
                peakMB: 187.6,
                cpu: 0.01,
            },
            {
                key: "postgres",
                restMB: 75.8,
                peakMB: 202.3,
                cpu: 0.26,
            },
            {
                key: "caddy",
                restMB: 55.1,
                peakMB: 79.2,
                cpu: 0.58,
            },
            {
                key: "ndc-mongodb",
                restMB: 3.5,
                peakMB: 22.6,
                cpu: 0,
            },
            {
                key: "ndc-postgres",
                restMB: 23.3,
                peakMB: 43.7,
                cpu: 0.37,
            },
            {
                key: "engine",
                restMB: 20.6,
                peakMB: 82.8,
                cpu: 0.73,
            },
        ],
        results: [
            {
                key: "mongodb:get-all-auth",
                rps: 737,
                p50: 132.5,
                p99: 227.5,
                failures: 0,
                requests: 22122,
                busyPercent: 100,
                cpuMs: 2.71,
                bytes: 2548,
            },
            {
                key: "mongodb:get-all-public",
                rps: 757,
                p50: 128.5,
                p99: 224.5,
                failures: 0,
                requests: 22724,
                busyPercent: 100,
                cpuMs: 2.64,
                bytes: 2554,
            },
            {
                key: "mongodb:get-all-row-rule",
                rps: 707,
                p50: 138,
                p99: 242.5,
                failures: 0,
                requests: 21209,
                busyPercent: 99.8,
                cpuMs: 2.82,
                bytes: 2555,
            },
            {
                key: "mongodb:get-by-id-auth",
                rps: 811,
                p50: 119.5,
                p99: 214.5,
                failures: 0,
                requests: 24335,
                busyPercent: 99.5,
                cpuMs: 2.45,
                bytes: 280,
            },
            {
                key: "mongodb:get-by-id-public",
                rps: 833,
                p50: 117,
                p99: 206.5,
                failures: 0,
                requests: 24986,
                busyPercent: 99.9,
                cpuMs: 2.4,
                bytes: 286,
            },
            {
                key: "postgres:get-all-auth",
                rps: 984,
                p50: 98.5,
                p99: 185.5,
                failures: 0,
                requests: 29515,
                busyPercent: 99.9,
                cpuMs: 2.03,
                bytes: 2041,
            },
            {
                key: "postgres:get-all-public",
                rps: 1058,
                p50: 91,
                p99: 178,
                failures: 0,
                requests: 31751,
                busyPercent: 99.8,
                cpuMs: 1.89,
                bytes: 2047,
            },
            {
                key: "postgres:get-all-row-rule",
                rps: 970,
                p50: 100,
                p99: 188,
                failures: 0,
                requests: 29091,
                busyPercent: 99.9,
                cpuMs: 2.06,
                bytes: 2048,
            },
            {
                key: "postgres:get-by-id-auth",
                rps: 1076,
                p50: 90,
                p99: 169.5,
                failures: 0,
                requests: 32285,
                busyPercent: 99.8,
                cpuMs: 1.85,
                bytes: 228,
            },
            {
                key: "postgres:get-by-id-public",
                rps: 1126,
                p50: 85.5,
                p99: 162,
                failures: 0,
                requests: 33789,
                busyPercent: 99.8,
                cpuMs: 1.77,
                bytes: 234,
            },
            {
                key: "postgres:insert-public",
                rps: 860,
                p50: 113,
                p99: 209,
                failures: 0,
                requests: 25798,
                busyPercent: 99.2,
                cpuMs: 2.31,
                bytes: 70,
            },
        ],
        sweeps: [
            {
                db: "postgres",
                rows: [
                    {
                        connections: 10,
                        rps: 1058,
                        p99: 18,
                        failures: 0,
                    },
                    {
                        connections: 50,
                        rps: 1018,
                        p99: 88,
                        failures: 0,
                    },
                    {
                        connections: 100,
                        rps: 889,
                        p99: 230,
                        failures: 0,
                    },
                    {
                        connections: 200,
                        rps: 1023,
                        p99: 349,
                        failures: 0,
                    },
                    {
                        connections: 400,
                        rps: 1035,
                        p99: 587,
                        failures: 0,
                    },
                ],
            },
            {
                db: "mongodb",
                rows: [
                    {
                        connections: 10,
                        rps: 716,
                        p99: 27,
                        failures: 0,
                    },
                    {
                        connections: 50,
                        rps: 754,
                        p99: 112,
                        failures: 0,
                    },
                    {
                        connections: 100,
                        rps: 740,
                        p99: 229,
                        failures: 0,
                    },
                    {
                        connections: 200,
                        rps: 754,
                        p99: 461,
                        failures: 0,
                    },
                    {
                        connections: 400,
                        rps: 790,
                        p99: 766,
                        failures: 0,
                    },
                ],
            },
        ],
    },
    hasuraV2NoLog: [
        {
            key: "postgres:get-all-public",
            rps: 714,
            p99: 235,
            failures: 0,
            requests: 21434,
        },
        {
            key: "postgres:get-by-id-public",
            rps: 775,
            p99: 153.5,
            failures: 0,
            requests: 23235,
        },
    ],
};
