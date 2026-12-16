import { NodeDef } from '../diagram/diagram.types';

/*
 * Small helpers shared by the scenes of the architectures.
 */

// ~36,996 : req/s estimated from the benchmark of the home page (shared/benchmark.ts)
export function formatRps(value: number): string {
    return `~${Math.round(value).toLocaleString('en-US')}`;
}

export function percent(share: number): string {
    return `${Math.round(Math.max(0, Math.min(1, share)) * 100)}%`;
}

export function count(value: number, total: number): string {
    return `${value}/${total}`;
}

/*
 * Caddy receives every request first. It holds the TLS certificates, from Let's Encrypt and renewed by itself, answers
 * the apps over HTTPS and WSS, and passes plain HTTP and WebSocket to API Maker, which has no TLS of its own. In front of
 * several servers it is the load balancer too.
 */
export function caddy(id: string, sub: string, more: Partial<NodeDef> = {}): NodeDef {
    return { id, kind: 'tile', label: 'Caddy', sub, icon: 'lock', tone: 'ok', ...more };
}
