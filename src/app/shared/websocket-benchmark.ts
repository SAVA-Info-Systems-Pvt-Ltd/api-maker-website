import { WS_BENCH_CLUSTERS, WS_BENCH_SERVERS, WsBenchServer } from './websocket-benchmark-data';

/*
 * The WebSocket benchmarks said in sentences, for the WebSockets feature and the architectures : the numbers are the
 * ones of the docs (websocket-benchmark-data.ts, written by ws_website.mjs), never typed here.
 */
const DEDICATED = WS_BENCH_SERVERS.filter(server => server.kind === 'dedicated');

export const WS_DOCS = 'https://docs.apimaker.dev/v4/docs/benchmarks/websockets';

// The smallest server, and the one which held the most clients
export const WS_SMALLEST: WsBenchServer = WS_BENCH_SERVERS[0];
export const WS_LARGEST: WsBenchServer = WS_BENCH_SERVERS.reduce((most, server) => (server.clients > most.clients ? server : most), WS_BENCH_SERVERS[0]);

// 312,972 → "312,000" ; 1,044,480 → "1.04 million" : a number of clients said in a sentence
export function wsClients(clients: number): string {
    if (clients >= 1_000_000) return `${(clients / 1_000_000).toFixed(2)} million`;
    return (clients >= 10_000 ? Math.floor(clients / 1000) * 1000 : clients).toLocaleString('en-US');
}

// "20 to 22" : what a client costs, in KB, over every server measured
function range(values: number[], digits = 0): string {
    const list = values.filter(value => value > 0);
    if (!list.length) return '–';
    const [low, high] = [Math.min(...list).toFixed(digits), Math.max(...list).toFixed(digits)];
    return low === high ? low : `${low} to ${high}`;
}
export const WS_PER_CLIENT_KB = range(WS_BENCH_SERVERS.map(server => server.perClientKB));
export const WS_REDIS_KB = range(WS_BENCH_SERVERS.map(server => server.redisKB), 1);

// The dedicated server of `ramGB` GB which was measured, else the one nearest to it
export function wsServerOf(ramGB: number): WsBenchServer {
    const list = DEDICATED.length ? DEDICATED : WS_BENCH_SERVERS;
    return list.reduce((best, server) => (Math.abs(server.ramGB - ramGB) < Math.abs(best.ramGB - ramGB) ? server : best), list[0]);
}

// The clients `servers` API servers of `ramGB` GB hold together : "~939,000 WebSocket clients on 3 × 8 GB"
export function wsCapacityText(servers: number, ramGB: number): string {
    const one = wsServerOf(ramGB);
    return `~${wsClients(servers * one.clients)} WebSocket clients on ${servers > 1 ? `${servers} × ` : ''}${one.ramGB} GB`;
}

// The same for a row of « At a glance » : "~939,000 on 3 × 8 GB"
export function wsClientsText(servers: number, ramGB: number): string {
    const one = wsServerOf(ramGB);
    return `~${wsClients(servers * one.clients)} on ${servers > 1 ? `${servers} × ` : ''}${one.ramGB} GB`;
}

// What ended first on the server which held the most, when it was not its memory : " There, the connections …" ('' else)
export const WS_LIMIT_TEXT = WS_LARGEST.limit === 'connections'
    ? ` On ${WS_LARGEST.ramGB} GB the connections of the service ended first, with ${Math.round(WS_LARGEST.availableFullMB / 1024)} GB of memory left: API Maker keeps a few thousand for the API calls, which are still answered (${WS_LARGEST.getAllFull.toLocaleString('en-US')} get all requests a second with every client connected).`
    : '';

// The restart with the most clients connected : "312,000 clients were all back after 55 seconds." ('' when none was measured)
const RESTARTED = WS_BENCH_SERVERS.filter(server => server.restartClients > 0 && server.restartSeconds > 0);
const MOST_RESTARTED = RESTARTED.length ? RESTARTED.reduce((most, server) => (server.restartClients > most.restartClients ? server : most), RESTARTED[0]) : null;
export const WS_RESTART_TEXT = MOST_RESTARTED
    ? `${wsClients(MOST_RESTARTED.restartClients)} clients of a restarted server were all back after ${Math.round(MOST_RESTARTED.restartSeconds)} seconds.`
    : '';

// The clusters measured, from one server to the most : "815,000 on 1 server, 790,000 on 2, 760,000 on 4"
export const WS_CLUSTERS_TEXT = WS_BENCH_CLUSTERS.map((cluster, index) => `${wsClients(cluster.clients)} on ${cluster.servers}${index === 0 ? ` server${cluster.servers > 1 ? 's' : ''}` : ''}`).join(', ');
export const WS_SPLIT = WS_BENCH_CLUSTERS.length ? WS_BENCH_CLUSTERS[WS_BENCH_CLUSTERS.length - 1] : null;
