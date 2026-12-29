import { BENCH_SERVERS } from '../../shared/benchmark-data';
import type { BenchServer } from '../../shared/benchmark-data';

/*
 * Which server is enough for a number of requests and an amount of data. The speeds are those of our benchmarks
 * (shared/benchmark-data.ts, PostgreSQL) ; the three rules below are rules of thumb, and the page says so.
 */
export const PEAK = 10;             // the busiest second of a day, in average seconds
export const BUSY_LIMIT = 50;       // % of the server in use at that second : the other half is for backups and surprises
export const KEPT_GB = 0.7;         // memory left out of the count : the system, Redis and API Maker

export const PER_DAY = [10_000, 20_000, 50_000, 100_000, 200_000, 500_000, 1_000_000, 2_000_000, 5_000_000, 10_000_000, 20_000_000, 50_000_000, 100_000_000, 200_000_000, 500_000_000];
export const DATA_GB = [0.1, 0.25, 0.5, 1, 2, 3, 5, 7, 10, 15, 20, 30, 50, 100];

export interface Load {
    perDay: number;
    writes: number;     // % of the requests
    cached: number;     // % of the reads
    dataGB: number;     // tables and indexes read every day
}

export interface Fit {
    server: BenchServer;
    name: string;       // '2 vCPU, 4 GB, shared'
    busy: number;       // % of what it can answer, at the busiest second
    fast: boolean;
    room: boolean;      // the data fits in its memory
}

export const peakOf = (load: Load) => (load.perDay / 86_400) * PEAK;
export const nameOf = (s: BenchServer) => `${s.vcpus} vCPU, ${s.ramGB} GB, ${s.kind} CPU`;

export function fitOf(server: BenchServer, load: Load): Fit {
    const db = server.databases.find(d => d.key === 'postgres') ?? server.databases[0];
    const writes = load.writes / 100;
    const cached = (1 - writes) * (load.cached / 100);
    const reads = 1 - writes - cached;
    // What one request costs of a second of the server, on average
    const cost = writes / db.insert + reads / db.getAllTokens + cached / db.getAllCached;
    const busy = peakOf(load) * cost * 100;
    return { server, name: nameOf(server), busy, fast: busy <= BUSY_LIMIT, room: server.ramGB - KEPT_GB >= load.dataGB };
}

// Every server, the cheapest first ; the first one which fits is the answer
export const fits = (load: Load): Fit[] => [...BENCH_SERVERS].sort((a, b) => a.price - b.price).map(s => fitOf(s, load));
export const bestOf = (all: Fit[]): Fit | undefined => all.find(f => f.fast && f.room);

export const count = (n: number) => (n >= 1_000_000 ? `${(n / 1_000_000).toLocaleString('en-US')} million` : n.toLocaleString('en-US'));
export const perSecond = (n: number) => (n < 10 ? n.toLocaleString('en-US', { maximumFractionDigits: 1 }) : Math.round(n).toLocaleString('en-US'));
export const percent = (n: number) => (n < 1 ? 'under 1 %' : n > 999 ? 'far too much' : `${Math.round(n)} %`);
export const gigabytes = (n: number) => (n < 1 ? `${Math.round(n * 1000)} MB` : `${n} GB`);

// What the page shows before anyone moves a slider, and what the text version of the page says
export const START_LOAD: Load = { perDay: 1_000_000, writes: 10, cached: 0, dataGB: 2 };
