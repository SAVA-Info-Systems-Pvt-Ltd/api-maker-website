import { DiagramEngine } from '../diagram/diagram.engine';
import { capacity, rpsText } from '../../shared/benchmark';
import { SceneDef } from '../diagram/diagram.types';
import { caddy, formatRps } from './scene-kit';

/*
 * Multi-cloud : the same API Maker on plain VPS of three providers.
 * - Sites 1 and 2 each run Caddy as load balancer and API servers, DNS answers with both load balancers. Every
 *   Caddy holds the certificates of api.example.com and takes the HTTPS calls of the apps.
 * - Every site runs a MongoDB member and a Redis master : a third, small site keeps the majority.
 * - WireGuard gateways join the private networks : whatever crosses providers goes through the tunnels.
 *
 *                     Web app · DNS · Mobile app                HTTPS
 *        Site 1 (Provider A)       Site 2 (Provider B)       Site 3 (Provider C)
 *     lb-1 Caddy · 2 API servers   lb-2 Caddy · 2 API servers
 *      mongo-1  redis-1          mongo-2  redis-2           mongo-3  redis-3
 *          wg-1 ═══════════════════ wg-2 ═══════════════════ wg-3
 */

const SERVERS = ['amA1', 'amA2', 'amB1', 'amB2'];
const MEMBERS = ['mA', 'mB', 'mC'];
const SITE: Record<string, 'A' | 'B' | 'C'> = {
    lbA: 'A', amA1: 'A', amA2: 'A', mA: 'A', rA: 'A', wgA: 'A',
    lbB: 'B', amB1: 'B', amB2: 'B', mB: 'B', rB: 'B', wgB: 'B',
    mC: 'C', rC: 'C', wgC: 'C',
};
const NAMES: Record<string, string> = { mA: 'mongo-1', mB: 'mongo-2', mC: 'mongo-3' };

// From a site to a node : direct on the same site, else through the gateways, along wg-1 ═ wg-2 ═ wg-3
function path(from: 'A' | 'B' | 'C', to: string): string[] {
    const site = SITE[to];
    if (site === from) return [to];
    const order = ['A', 'B', 'C'];
    const i = order.indexOf(from);
    const j = order.indexOf(site);
    const step = j > i ? 1 : -1;
    const hops: string[] = [];
    for (let k = i; k !== j + step; k += step) hops.push(`wg${order[k]}`);
    return [...hops, to];
}

function primary(e: DiagramEngine): string {
    return (e.vars['primary'] as string | undefined) ?? 'mA';
}

// Masters of the three slot ranges : site 2 takes over those of site 1 once its replica is promoted
function master(e: DiagramEngine, i: number): string {
    if (i === 0) return e.vars['promoted'] ? 'rB' : 'rA';
    return i === 1 ? 'rB' : 'rC';
}

function replicate(e: DiagramEngine, from: string): void {
    MEMBERS.filter(id => id !== from && e.up(id))
        .forEach(id => e.send([from, ...path(SITE[from], id)], { tone: 'sync', back: null, size: 0.6 }));
}

function spawn(e: DiagramEngine): void {
    const client = e.has('mobile') && e.chance(0.45) ? 'mobile' : 'web';
    // Now and then an app asks DNS again
    if (e.chance(0.12)) e.send([client, 'dns'], { tone: 'info', back: 'info', size: 0.6 });
    const lb = e.vars['onlyB'] || e.chance(0.5) ? 'lbB' : 'lbA';
    const site = SITE[lb];
    const servers = SERVERS.filter(id => SITE[id] === site && e.has(id));
    const server = () => e.pick(servers);
    const r = e.rnd();
    if (r < 0.42) {
        const to = master(e, Math.floor(e.rnd() * 3));
        e.send([client, lb, server, ...path(site, to)], { back: 'cache' });
    } else if (r < 0.8) {
        // Reads from the nearest member
        const near = `m${site}`;
        e.send([client, lb, server, ...path(site, e.up(near) ? near : primary(e))]);
    } else {
        const to = primary(e);
        e.send([client, lb, server, ...path(site, to)], {
            tone: 'write',
            onHop: (_, at) => {
                if (at === to) replicate(e, to);
            },
        });
    }
}

function loseSite1(e: DiagramEngine): void {
    e.setAll('siteA', 'down');
    e.vars['onlyB'] = true;
    e.vars['primary'] = 'mB';
    e.vars['promoted'] = true;
    e.setSub('dns', 'lb-2 only');
    e.setRole('mA', '');
    e.setRole('mB', 'PRIMARY');
    e.setSub('rB', '0–10922');
}

export const MULTI_CLOUD: SceneDef = {
    id: 'multi-cloud',
    aria: 'Diagram of API Maker on three VPS providers. Sites 1 and 2 each run a load balancer with Caddy, which takes the HTTPS '
        + 'calls of the apps, and API Maker servers run by systemd, and DNS answers with both load balancers. Each site, including a '
        + 'small third one, runs a MongoDB member and a Redis master, and '
        + 'WireGuard gateways join the private networks of the providers. Site 1 is lost, DNS keeps only site 2, MongoDB elects a '
        + 'primary in site 2 and Redis promotes a replica. Then site 1 is rebuilt at another provider.',
    nodes: [
        { id: 'web', kind: 'client', label: 'Web app', icon: 'web' },
        { id: 'mobile', kind: 'client', label: 'Mobile app', icon: 'mobile' },
        { id: 'dns', kind: 'tile', label: 'DNS', sub: 'lb-1 · lb-2', icon: 'globe', tone: 'info', detail: 'api.example.com · TTL 60 s' },
        caddy('lbA', 'Caddy · TLS', { label: 'lb-1', detail: '198.51.100.10' }),
        caddy('lbB', 'Caddy · TLS', { label: 'lb-2', detail: '192.0.2.10' }),
        ...SERVERS.map(id => ({ id, kind: 'am' as const, label: 'API Maker', threads: 4, role: 'v4.0', sub: ':38246 · APIs + ws' })),
        { id: 'mA', kind: 'store', label: 'mongo-1', sub: 'MongoDB', logo: 'mongodb', role: 'PRIMARY', detail: '10.10.1.20' },
        { id: 'mB', kind: 'store', label: 'mongo-2', sub: 'MongoDB', logo: 'mongodb', role: 'SECONDARY', detail: '10.10.2.20' },
        { id: 'mC', kind: 'store', label: 'mongo-3', sub: 'MongoDB', logo: 'mongodb', role: 'SECONDARY', detail: '10.10.3.20' },
        { id: 'rA', kind: 'store', label: 'redis-1', sub: '0–5460', logo: 'redis', role: 'MASTER', detail: '+ replica of redis-3' },
        { id: 'rB', kind: 'store', label: 'redis-2', sub: '5461–10922', logo: 'redis', role: 'MASTER', detail: '+ replica of redis-1' },
        { id: 'rC', kind: 'store', label: 'redis-3', sub: '10923–16383', logo: 'redis', role: 'MASTER', detail: '+ replica of redis-2' },
        { id: 'wgA', kind: 'tile', label: 'WireGuard', sub: '10.10.1.1', icon: 'network', tone: 'ok', detail: 'udp 51820' },
        { id: 'wgB', kind: 'tile', label: 'WireGuard', sub: '10.10.2.1', icon: 'network', tone: 'ok', detail: 'udp 51820' },
        { id: 'wgC', kind: 'tile', label: 'WireGuard', sub: '10.10.3.1', icon: 'network', tone: 'ok', detail: 'udp 51820' },
    ],
    groups: [
        { id: 'siteA', kind: 'region', label: 'Site 1', tag: 'Provider A', icon: 'cloud', members: ['lbA', 'amA1', 'amA2', 'mA', 'rA', 'wgA'] },
        { id: 'siteB', kind: 'region', label: 'Site 2', tag: 'Provider B', icon: 'cloud', members: ['lbB', 'amB1', 'amB2', 'mB', 'rB', 'wgB'] },
        { id: 'siteC', kind: 'region', label: 'Site 3', tag: 'Provider C', icon: 'cloud', members: ['mC', 'rC', 'wgC'] },
    ],
    links: [
        ['web', 'dns'],
        ['mobile', 'dns'],
        ['web', 'lbA', 'https'],
        ['web', 'lbB', 'https'],
        ['mobile', 'lbA', 'https'],
        ['mobile', 'lbB', 'https'],
        ...(['A', 'B'] as const).flatMap(site => SERVERS.filter(id => SITE[id] === site).flatMap(id => [
            [`lb${site}`, id], [id, `m${site}`], [id, `r${site}`], [id, `wg${site}`],
        ] as [string, string][])),
        ...(['A', 'B', 'C'] as const).flatMap(site => [[`m${site}`, `wg${site}`], [`r${site}`, `wg${site}`]] as [string, string][]),
        ['wgA', 'wgB', 'tunnel'],
        ['wgB', 'wgC', 'tunnel'],
    ],
    layouts: {
        wide: {
            w: 1320,
            h: 652,
            at: {
                web: [470, 30], dns: [660, 38], mobile: [850, 30],
                lbA: [250, 190, 140], amA1: [135, 322], amA2: [365, 322],
                mA: [160, 476, 140], rA: [340, 476, 140], wgA: [250, 590, 136],
                lbB: [730, 190, 140], amB1: [615, 322], amB2: [845, 322],
                mB: [640, 476, 140], rB: [820, 476, 140], wgB: [730, 590, 136],
                mC: [1075, 476, 130], rC: [1225, 476, 130], wgC: [1150, 590, 130],
            },
            lanes: {
                'web>lbA': 104, 'web>lbB': 104, 'mobile>lbA': 104, 'mobile>lbB': 104,
                ...Object.fromEntries(SERVERS.flatMap(id => ['m', 'r', 'wg'].map(to => [`${id}>${to}${SITE[id]}`, 404]))),
                ...Object.fromEntries(['A', 'B', 'C'].flatMap(site => [[`m${site}>wg${site}`, 534], [`r${site}>wg${site}`, 534]])),
            },
            ports: Object.fromEntries(['A', 'B', 'C'].flatMap(site => [
                [`m${site}>wg${site}`, [0, -34] as [number, number]], [`r${site}>wg${site}`, [0, 34] as [number, number]],
            ])),
        },
        tall: {
            w: 480,
            h: 780,
            at: {
                web: [120, 24], dns: [345, 32],
                lbA: [120, 172, 130], amA1: [120, 284], mA: [120, 410, 130], rA: [120, 500, 130], wgA: [120, 590, 130],
                lbB: [360, 172, 130], amB1: [360, 284], mB: [360, 410, 130], rB: [360, 500, 130], wgB: [360, 590, 130],
                mC: [95, 716, 130], wgC: [240, 716, 120], rC: [385, 716, 130],
            },
            lanes: { 'web>lbB': 90 },
            // Down the right side of each column to Redis and the gateway, down the left side for replication
            vias: Object.fromEntries((['A', 'B'] as const).flatMap(site => {
                const cx = site === 'A' ? 120 : 360;
                const server = `am${site}1`;
                return [
                    [`${server}>r${site}`, [[cx + 83, 350], [cx + 83, 500]]],
                    [`${server}>wg${site}`, [[cx + 83, 350], [cx + 83, 590]]],
                    [`m${site}>wg${site}`, [[cx - 83, 410], [cx - 83, 590]]],
                ] as [string, [number, number][]][];
            })),
        },
    },
    traffic: [{ rate: 3.4, spawn }],
    steps: [
        {
            label: 'Two providers',
            icon: 'fa-cloud',
            title: 'One API, served by two providers.',
            text: 'The same API Maker runs on VPS of Provider A and Provider B. DNS answers with both load balancers.',
            detail: 'API Maker runs on plain VPS, so nothing ties it to one provider. Here sites 1 and 2 each run a load balancer '
                + 'with Caddy, which holds the certificates of api.example.com, and two API servers with the same .env, run by systemd. '
                + 'DNS answers with the address of both load balancers. Every server serves every API, whichever provider it runs on.',
            duration: 6.5,
            stillAt: 4.4,
            cues: [{ at: 0.2, run: e => e.log('api.example.com → 198.51.100.10 (Provider A) · 192.0.2.10 (Provider B)', 'info') }],
        },
        {
            label: 'Tunnels',
            icon: 'fa-lock',
            title: 'Providers talk through encrypted tunnels.',
            text: 'WireGuard joins the private networks. Replication and calls to another site cross only inside the tunnels.',
            detail: 'Each site has a WireGuard gateway, and the gateways join the private networks of the providers into one. '
                + 'MongoDB replication, Redis traffic and writes to a primary on another site travel only inside these encrypted '
                + 'tunnels: no database port is ever open to the internet.',
            duration: 6.5,
            stillAt: 4.4,
            traffic: 1.3,
            focus: ['wgA', 'wgB', 'wgC'],
            cues: [{ at: 0.2, run: e => e.log('wg-1 ⇄ wg-2 ⇄ wg-3 · 10.10.0.0/16 · MongoDB and Redis on private addresses only', 'sync') }],
        },
        {
            label: 'Data on 3 sites',
            icon: 'fa-database',
            title: 'Every site holds a copy of the data.',
            text: 'A MongoDB member and a Redis master on each site. Reads stay on the nearest member, writes go to the primary.',
            detail: 'The replica set has a member on each of the three sites, and the Redis Cluster a master on each, with the '
                + 'replica of another site\'s master. Site 3 runs no API server: it only holds the vote that keeps a majority '
                + 'when a whole provider is lost. Servers read from the nearest member and write to the primary.',
            duration: 6.5,
            stillAt: 4.6,
            focus: ['mA', 'mB', 'mC', 'rA', 'rB', 'rC'],
            cues: [{ at: 0.2, run: e => e.log('rs0: mongo-1 PRIMARY · mongo-2, mongo-3 SECONDARY · readPreference=nearest', 'write') }],
        },
        {
            label: 'Provider down',
            icon: 'fa-cloud-bolt',
            title: 'A whole provider fails, the others carry on.',
            text: 'Provider A goes dark. DNS drops lb-1, mongo-2 is elected primary, and redis-2 takes over the slots of redis-1.',
            detail: 'When site 1 is lost, its address is removed from DNS by the health checks of your DNS provider, or by a script. '
                + 'mongo-2 and mongo-3 are still a majority and elect mongo-2, and the replica of redis-1 kept on site 2 is promoted. '
                + 'Users on site 2 carry on; the others move over when their DNS answer expires.',
            duration: 8,
            stillAt: 6.2,
            focus: ['siteA', 'siteB', 'dns'],
            cues: [
                { at: 0.6, run: e => {
                    e.setAll('siteA', 'down');
                    e.log('site 1 unreachable · Provider A outage', 'bad');
                } },
                { at: 1.9, run: e => {
                    e.vars['primary'] = 'mB';
                    e.setRole('mA', '');
                    e.setRole('mB', 'PRIMARY');
                    e.pulse('mB', 'ok');
                    e.vars['promoted'] = true;
                    e.setSub('rB', '0–10922');
                    e.pulse('rB', 'ok');
                    e.log('mongo-2 elected primary with mongo-3 · redis-2 serves the slots of redis-1', 'ok');
                } },
                { at: 3.2, run: e => {
                    e.vars['onlyB'] = true;
                    e.setSub('dns', 'lb-2 only');
                    e.pulse('dns', 'ok');
                    e.log('DNS health check failed for 198.51.100.10 · answers with lb-2 only', 'warn');
                } },
            ],
        },
        {
            label: 'New provider',
            icon: 'fa-right-left',
            title: 'Changing provider is a rebuild, not a migration.',
            text: 'Site 1 is rebuilt at Provider D with the same .env. Its nodes copy the data from the others, and DNS adds it back.',
            detail: 'Create VPS at the new provider, install API Maker with the same .env, add the new MongoDB member and Redis node '
                + 'to their clusters, and let them copy the data from the other sites. Then add the new load balancer, with Caddy and '
                + 'its certificates, to DNS. No export, no import, no downtime: leaving a provider works the same way.',
            duration: 8,
            stillAt: 6.4,
            focus: ['siteA', 'dns'],
            enter: loseSite1,
            cues: [
                { at: 0.5, run: e => {
                    e.setTag('siteA', 'Provider D');
                    e.setAll('siteA', 'boot');
                    e.setRole('mA', 'SECONDARY');
                    e.setRole('rA', 'REPLICA');
                    e.setSub('rA', 'of redis-2');
                    e.log('site 1 rebuilt at Provider D · installed by Launchpad with the same .env · rs.add(mongo-1)', 'info');
                } },
                ...[1.6, 1.9, 2.2, 2.5].map(at => ({
                    at,
                    run: (e: DiagramEngine) => {
                        e.send(['mB', 'wgB', 'wgA', 'mA'], { tone: 'sync', back: null, size: 0.8 });
                        e.send(['rB', 'wgB', 'wgA', 'rA'], { tone: 'sync', back: null, size: 0.7 });
                    },
                })),
                { at: 4.2, run: e => {
                    e.vars['onlyB'] = false;
                    e.setSub('dns', 'lb-1 · lb-2');
                    e.pulse('dns', 'ok');
                    e.log('mongo-1 and redis-1 in sync · lb-1 back in DNS · 2 sites serving', 'ok');
                } },
            ],
        },
    ],
    metrics: [
        {
            label: 'Sites',
            unit: 'serving',
            initial: '2/2',
            value: e => `${['lbA', 'lbB'].filter(id => e.up(id) && (id === 'lbB' || !e.vars['onlyB'])).length}/2`,
        },
        { label: 'Providers', unit: 'in use', initial: '3', value: e => String(e.count(['siteA', 'siteB', 'siteC'])) },
        { label: 'Primary', unit: 'of rs0', initial: 'mongo-1', value: e => (e.up(primary(e)) ? NAMES[primary(e)] : 'electing') },
        { label: 'Capacity', unit: 'req/s', initial: rpsText(4 * capacity(4)), value: e => formatRps(e.capacity(SERVERS)) },
    ],
    legend: ['req', 'res', 'cache', 'write', ['sync', 'Replication'], ['info', 'DNS']],
};
