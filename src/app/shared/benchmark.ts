import { BENCH_SERVERS } from './benchmark-data';

/*
 * Req/s of one API Maker server by its number of CPU cores, for the hero of the home page and the capacities of the
 * architectures : get all, public, on MongoDB, on the Linode servers with shared CPU of the benchmarks of the docs
 * (benchmark-data.ts, written by bench_website.mjs : 1, 2, 4 and 8 vCPUs, MongoDB and Redis on the same server).
 */
export const BENCHMARK: [number, number][] = BENCH_SERVERS
    .filter(server => server.kind === 'shared')
    .map(server => [server.vcpus, server.databases.find(db => db.key === 'mongodb')?.getAll ?? 0] as [number, number])
    .sort((a, b) => a[0] - b[0]);

// Req/s for a number of workers (one per CPU core), between the measured points and past the last one
export function capacity(workers: number): number {
    if (workers <= 0) return 0;
    for (let i = 1; i < BENCHMARK.length; i++) {
        const [n0, r0] = BENCHMARK[i - 1];
        const [n1, r1] = BENCHMARK[i];
        if (workers <= n1) return Math.round(r0 + ((r1 - r0) * Math.max(0, workers - n0)) / (n1 - n0));
    }
    const [n0, r0] = BENCHMARK[BENCHMARK.length - 2];
    const [n1, r1] = BENCHMARK[BENCHMARK.length - 1];
    return Math.round(r1 + ((r1 - r0) * (workers - n1)) / (n1 - n0));
}

// 10,889 → "~10,889"
export function rpsText(value: number): string {
    return `~${Math.round(value).toLocaleString('en-US')}`;
}

// The capacity of an architecture : `servers` servers of `cores` cores each, "~36,996 req/s on 3 × 8 cores".
export function capacityText(servers: number, cores: number, suffix = ''): string {
    const shape = servers > 1 ? `${servers} × ${cores} cores` : `${cores} cores`;
    return `${rpsText(servers * capacity(cores))} req/s on ${shape}${suffix}`;
}

// A number said in a sentence : 32,667 → "32,500", 4,556 → "4,500"
export function about(value: number): string {
    return (Math.floor(value / 500) * 500).toLocaleString('en-US');
}
