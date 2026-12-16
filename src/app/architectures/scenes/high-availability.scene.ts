import { DiagramEngine } from '../diagram/diagram.engine';
import { capacity, rpsText } from '../../shared/benchmark';
import { SceneDef } from '../diagram/diagram.types';
import { caddy, formatRps } from './scene-kit';

/*
 * High availability : a spare for every tier, so any one VPS can stop.
 * - A floating IP on two load balancers running Caddy, active and standby, watching each other with keepalived.
 *   Caddy holds the certificates on both, so HTTPS keeps working when the IP moves.
 * - Three API servers, run by systemd, taken out of the pool by the health checks of Caddy when they fail.
 * - Redis Cluster, API Maker DB on a replica set of three, your database with a standby.
 *
 *              Web app · Mobile app · Partner API → Floating IP        HTTPS
 *                   lb-1 Caddy (ACTIVE) ── lb-2 Caddy (STANDBY)
 *                   Server 1 · Server 2 · Server 3
 *   Redis Cluster    mongo-1 → mongo-2 → mongo-3    db-1 (PRIMARY) → db-2 (STANDBY)
 */

const SERVERS = ['am1', 'am2', 'am3'];
const NAMES: Record<string, string> = { lb1: 'lb-1', lb2: 'lb-2', pg1: 'db-1', pg2: 'db-2' };

function active(e: DiagramEngine): string {
    return (e.vars['active'] as string | undefined) ?? 'lb1';
}

function dbPrimary(e: DiagramEngine): string {
    return (e.vars['dbPrimary'] as string | undefined) ?? 'pg1';
}

// Servers in the pool of the load balancers : a failed one stays in it until its health checks fail
function pool(e: DiagramEngine): string[] {
    return SERVERS.filter(id => e.has(id) && !e.vars[`out_${id}`]);
}

function server(e: DiagramEngine): () => string | null {
    return () => {
        const ids = pool(e);
        const failed = ids.filter(id => !e.up(id));
        if (failed.length && e.chance(failed.length / ids.length)) return failed[0];
        return e.pick(ids);
    };
}

function spawn(e: DiagramEngine): void {
    const client = e.weighted(['web', 'mobile', 'partner'], [0.4, 0.35, 0.25]);
    if (!client) return;
    const onServer = (at: string, path: string[]) => {
        // Every call is logged in API Maker DB, copied along the replica set
        if (path.length === 4 && at === path[3] && e.chance(0.25)) {
            e.send([at, 'mp'], {
                tone: 'write', back: null, size: 0.7,
                onEnd: () => e.send(['mp', 'ms1', 'ms2'], { tone: 'sync', back: null, size: 0.6 }),
            });
        }
    };
    if (e.chance(0.4)) {
        e.send([client, 'vip', () => active(e), server(e), 'redis'], { back: 'cache', onHop: (_, at, path) => onServer(at, path) });
        return;
    }
    const write = e.chance(0.25);
    e.send([client, 'vip', () => active(e), server(e), () => dbPrimary(e)], {
        tone: write ? 'write' : 'req',
        onHop: (_, at, path) => {
            onServer(at, path);
            // Writes stream to the standby
            const standby = dbPrimary(e) === 'pg1' ? 'pg2' : 'pg1';
            if (write && path.length === 5 && at === path[4] && e.up(standby)) e.send([at, standby], { tone: 'sync', back: null, size: 0.6 });
        },
    });
}

// VRRP : the active load balancer tells the standby it is alive
function heartbeat(e: DiagramEngine): void {
    const from = active(e);
    const to = from === 'lb1' ? 'lb2' : 'lb1';
    if (e.up(from) && e.up(to)) e.send([from, to], { tone: 'sync', back: null, size: 0.55, speed: 0.8 });
}

// Out of the pool, upgraded, back in the pool
function upgrade(e: DiagramEngine, id: string, name: string): void {
    if (!e.has(id)) return;
    e.vars[`out_${id}`] = true;
    e.log(`${name} · out of the upstreams of Caddy on lb-1 and lb-2 · API Maker Launchpad installs 4.0.1`, 'warn');
    e.after(0.5, () => {
        e.boot(id);
        e.setRole(id, 'v4.0.1');
    });
    e.after(1.6, () => {
        e.vars[`out_${id}`] = false;
        e.pulse(id, 'ok');
        e.log(`${name} · v4.0.1 started by systemd · GET /ping 200 · back in the upstreams`, 'ok');
    });
}

export const HIGH_AVAILABILITY: SceneDef = {
    id: 'high-availability',
    aria: 'Diagram of a highly available API Maker deployment. Apps reach a floating IP over HTTPS, held by one of two load '
        + 'balancers running Caddy, which holds the certificates and spreads the requests over three API Maker servers, each run '
        + 'by systemd. The servers use a Redis Cluster, API Maker DB on a replica set of '
        + 'three and your database with a standby. The active load balancer fails and the standby takes the IP, a server fails and '
        + 'leaves the pool, the database fails over to its standby, and the servers are upgraded one at a time.',
    nodes: [
        { id: 'web', kind: 'client', label: 'Web app', icon: 'web' },
        { id: 'mobile', kind: 'client', label: 'Mobile app', icon: 'mobile' },
        { id: 'partner', kind: 'client', label: 'Partner API', icon: 'partners' },
        { id: 'vip', kind: 'tile', label: 'Floating IP', sub: '203.0.113.10', icon: 'network', tone: 'ok', detail: 'api.example.com' },
        caddy('lb1', 'Caddy · TLS', { label: 'lb-1', role: 'ACTIVE', detail: 'keepalived · checks GET /ping' }),
        caddy('lb2', 'Caddy · TLS', { label: 'lb-2', role: 'STANDBY', detail: 'keepalived · checks GET /ping' }),
        ...SERVERS.map(id => ({ id, kind: 'am' as const, label: 'API Maker', threads: 4, role: 'v4.0.0', sub: ':38246 · APIs + ws' })),
        { id: 'redis', kind: 'store', label: 'Redis Cluster', sub: '6 nodes', logo: 'redis', detail: '3 masters · 3 replicas' },
        { id: 'mp', kind: 'store', label: 'mongo-1', sub: 'MongoDB', logo: 'mongodb', role: 'PRIMARY' },
        { id: 'ms1', kind: 'store', label: 'mongo-2', sub: 'MongoDB', logo: 'mongodb', role: 'SECONDARY' },
        { id: 'ms2', kind: 'store', label: 'mongo-3', sub: 'MongoDB', logo: 'mongodb', role: 'SECONDARY' },
        { id: 'pg1', kind: 'store', label: 'db-1', sub: 'PostgreSQL', logo: 'postgresql', role: 'PRIMARY', detail: 'virtual IP 10.0.5.10' },
        { id: 'pg2', kind: 'store', label: 'db-2', sub: 'PostgreSQL', logo: 'postgresql', role: 'STANDBY', detail: 'streaming replication' },
    ],
    groups: [
        { id: 'vps1', kind: 'vps', label: 'Server 1', sub: '4 vCPU · 8 GB', members: ['am1'] },
        { id: 'vps2', kind: 'vps', label: 'Server 2', sub: '4 vCPU · 8 GB', members: ['am2'] },
        { id: 'vps3', kind: 'vps', label: 'Server 3', sub: '4 vCPU · 8 GB', members: ['am3'] },
        { id: 'replicaSet', kind: 'cluster', label: 'API Maker DB', sub: 'replica set rs0', icon: 'database', tone: 'ok', members: ['mp', 'ms1', 'ms2'] },
        { id: 'yourDb', kind: 'cluster', label: 'Your database', sub: 'primary + standby', icon: 'database', tone: 'a', members: ['pg1', 'pg2'] },
    ],
    tokens: [{ key: 'sched', icon: 'clock', label: 'Schedulers', tone: 'warn', holder: 'am2' }],
    links: [
        ['web', 'vip', 'https'],
        ['mobile', 'vip', 'https'],
        ['partner', 'vip', 'https'],
        ['vip', 'lb1'],
        ['vip', 'lb2'],
        ['lb1', 'lb2', 'sync'],
        ...SERVERS.flatMap(id => [['lb1', id], ['lb2', id]] as [string, string][]),
        ...SERVERS.flatMap(id => [[id, 'redis'], [id, 'mp'], [id, 'pg1']] as [string, string][]),
        // Shown once the standby is promoted
        ...SERVERS.map(id => [id, 'pg2', 'line', true] as [string, string, 'line', boolean]),
        ['mp', 'ms1', 'sync'],
        ['ms1', 'ms2', 'sync'],
        ['pg1', 'pg2', 'sync'],
    ],
    layouts: {
        wide: {
            w: 1320,
            h: 612,
            at: {
                web: [500, 30], mobile: [660, 30], partner: [820, 30],
                vip: [660, 116],
                lb1: [540, 208], lb2: [780, 208],
                am1: [330, 356], am2: [660, 356], am3: [990, 356],
                redis: [190, 540, 164],
                mp: [450, 540, 124], ms1: [600, 540, 124], ms2: [750, 540, 124],
                pg1: [990, 540, 140], pg2: [1150, 540, 140],
            },
            // Both load balancers on one bus to the servers, the servers on one bus to the data
            lanes: {
                'web>vip': 79, 'partner>vip': 79,
                ...Object.fromEntries(SERVERS.flatMap(id => [[`lb1>${id}`, 272], [`lb2>${id}`, 272]])),
                ...Object.fromEntries(SERVERS.flatMap(id => ['redis', 'mp', 'pg1', 'pg2'].map(to => [`${id}>${to}`, 452]))),
            },
        },
        tall: {
            w: 480,
            h: 708,
            at: {
                web: [130, 24], mobile: [350, 24],
                vip: [240, 108],
                lb1: [130, 196], lb2: [350, 196],
                am1: [125, 344], am2: [355, 344],
                redis: [86, 520, 140],
                pg1: [255, 520, 118], pg2: [389, 520, 118],
                mp: [92, 644, 124], ms1: [240, 644, 124], ms2: [388, 644, 124],
            },
            lanes: {
                'web>vip': 73, 'mobile>vip': 73,
                ...Object.fromEntries(['am1', 'am2'].flatMap(id => [[`lb1>${id}`, 254], [`lb2>${id}`, 254]])),
                ...Object.fromEntries(['am1', 'am2'].flatMap(id => ['redis', 'pg1', 'pg2'].map(to => [`${id}>${to}`, 436]))),
            },
            // Down between Redis and your database, into the side of mongo-1
            vias: { 'am1>mp': [[171, 436], [171, 644]], 'am2>mp': [[171, 436], [171, 644]] },
        },
    },
    traffic: [{ rate: 3.4, spawn }, { rate: 1.1, spawn: heartbeat }],
    steps: [
        {
            label: 'No single point',
            icon: 'fa-shield-halved',
            title: 'Two of everything, three where a vote is needed.',
            text: 'A floating IP on two Caddy load balancers, three API servers, a replica set of three and a database with a standby.',
            detail: 'Every tier has a spare. The public IP floats between two load balancers running Caddy with the same '
                + 'certificates, three API servers share the traffic, Redis runs as a cluster, API Maker DB runs on a replica set of '
                + 'three and your database has a standby. Any single VPS can stop, and the apps are still served.',
            duration: 6,
            stillAt: 4,
            cues: [{ at: 0.2, run: e => e.log('api.example.com → 203.0.113.10 · lb-1 active · 3 servers healthy', 'ok') }],
        },
        {
            label: 'Load balancer',
            icon: 'fa-scale-balanced',
            title: 'The active load balancer fails, the standby takes the IP.',
            text: 'lb-1 stops sending heartbeats. keepalived on lb-2 claims the floating IP within seconds, and its Caddy serves HTTPS at once.',
            detail: 'Both load balancers run Caddy and keepalived. The active one holds the floating IP and sends heartbeats to the '
                + 'standby over VRRP. When they stop, the standby claims the IP, through the API of your VPS provider where needed, '
                + 'and the apps reconnect to the same address. Its Caddy already holds the certificates, kept in a storage both '
                + 'share, so HTTPS works from the first request. DNS never changes.',
            duration: 7,
            stillAt: 5,
            focus: ['vip', 'lb1', 'lb2'],
            cues: [
                { at: 0.6, run: e => {
                    e.fail('lb1');
                    e.log('lb-1 down · no heartbeat on VRRP', 'bad');
                } },
                { at: 2.1, run: e => {
                    e.vars['active'] = 'lb2';
                    e.setRole('lb1', '');
                    e.setRole('lb2', 'ACTIVE');
                    e.pulse('lb2', 'ok');
                    e.log('lb-2 claimed 203.0.113.10 · its Caddy serves HTTPS · traffic flows again', 'ok');
                } },
            ],
        },
        {
            label: 'API server',
            icon: 'fa-server',
            title: 'A server fails, the others take its share.',
            text: 'Server 2 stops. Health checks take it out of the pool, its schedulers move to server 1, its WebSocket clients reconnect.',
            detail: 'Caddy, on both load balancers, calls GET /ping on every server every few seconds. When server 2 stops answering, '
                + 'Caddy takes it out of the pool: the requests it was answering fail, new ones go to the other servers. The keys '
                + 'of its schedulers expire in Redis and server 1 takes them over, and its WebSocket clients reconnect through Caddy.',
            duration: 7.5,
            stillAt: 5.6,
            focus: ['vps1', 'vps2', 'vps3'],
            cues: [
                { at: 0.6, run: e => {
                    e.setAll('vps2', 'down');
                    e.log('server 2 stopped', 'bad');
                } },
                { at: 1.9, run: e => {
                    e.vars['out_am2'] = true;
                    e.log('GET /ping failed · Caddy takes server 2 out of the pool', 'warn');
                } },
                { at: 3.3, run: e => {
                    e.token('sched', 'am1');
                    e.log('server 1 took them over · schedulers carry on', 'ok');
                } },
            ],
        },
        {
            label: 'Database',
            icon: 'fa-database',
            title: 'The database fails, its standby is promoted.',
            text: 'db-1 stops. The standby db-2 is promoted, the virtual IP follows it, and API Maker reconnects to the same address.',
            detail: 'Your database streams every change to a standby, and a failover manager such as Patroni or repmgr watches the '
                + 'primary. When it stops, the standby is promoted and the virtual IP moves to it. API Maker opens new connections '
                + 'to the same address: only the queries running at the moment of the failure return an error.',
            duration: 7,
            stillAt: 5.2,
            focus: ['yourDb'],
            cues: [
                { at: 0.6, run: e => {
                    e.fail('pg1');
                    e.log('db-1 down · PostgreSQL primary lost', 'bad');
                } },
                { at: 2.3, run: e => {
                    e.vars['dbPrimary'] = 'pg2';
                    e.setRole('pg1', '');
                    e.setRole('pg2', 'PRIMARY');
                    e.pulse('pg2', 'ok');
                    SERVERS.forEach(id => e.showLink(`${id}>pg2`));
                    e.log('db-2 promoted · virtual IP 10.0.5.10 moved · API Maker reconnects', 'ok');
                } },
            ],
        },
        {
            label: 'Upgrade',
            icon: 'fa-circle-up',
            title: 'Upgrade API Maker without downtime.',
            text: 'Take one server out of the pool, upgrade it, put it back, then the next. The apps are served all along.',
            detail: 'Upgrade one server at a time: API Maker Launchpad updates the API Maker servers one after the other. Each one '
                + 'leaves the upstreams of Caddy on both load balancers, keeps its .env, is started by systemd with the new version, and '
                + 'comes back once GET /ping answers. '
                + 'The other servers carry the traffic meanwhile, and the definitions stay in API Maker DB: nothing to redeploy.',
            duration: 7.5,
            stillAt: 3.1,
            focus: ['vps1', 'vps2', 'vps3'],
            cues: [
                { at: 0.4, run: e => upgrade(e, 'am1', 'server 1') },
                { at: 2.5, run: e => upgrade(e, 'am2', 'server 2') },
                { at: 4.6, run: e => upgrade(e, 'am3', 'server 3') },
            ],
        },
    ],
    metrics: [
        { label: 'Floating IP', unit: 'on', initial: 'lb-1', value: e => (e.up(active(e)) ? NAMES[active(e)] : 'moving') },
        { label: 'Servers', unit: 'in the pool', initial: '3/3', value: e => `${pool(e).filter(id => e.up(id)).length}/${e.total(SERVERS)}` },
        { label: 'Database', unit: 'primary', initial: 'db-1', value: e => (e.up(dbPrimary(e)) ? NAMES[dbPrimary(e)] : 'failing over') },
        { label: 'Capacity', unit: 'req/s', initial: rpsText(3 * capacity(4)), value: e => formatRps(e.capacity(pool(e))) },
    ],
    legend: ['req', 'res', 'cache', 'write', ['sync', 'Replication · heartbeats'], ['warn', 'Schedulers']],
};
