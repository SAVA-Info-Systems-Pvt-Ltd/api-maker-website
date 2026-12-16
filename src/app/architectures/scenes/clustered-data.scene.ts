import { DiagramEngine } from '../diagram/diagram.engine';
import { SceneDef } from '../diagram/diagram.types';
import { caddy } from './scene-kit';

/*
 * Clustered Redis and databases : the data tier behind the API servers is made of clusters.
 * - Redis Cluster : 3 masters share the hash slots, each copied to a replica below it. API Maker connects in
 *   cluster mode as soon as redisInternal or redisExternal list more than one node.
 * - API Maker DB and its logs : a MongoDB replica set, the primary on top, the secondaries below.
 * - Your data : a sharded MongoDB behind mongos, in the wide layout only.
 *
 *                     Web app · Mobile app → Caddy (HTTPS) → Server 1 · Server 2 · Server 3
 *   redis-1 redis-2 redis-3            mongo-1                        mongos
 *   redis-4 redis-5 redis-6       mongo-2   mongo-3           shard-1 shard-2 shard-3
 */

const SERVERS = ['am1', 'am2', 'am3'];
const MEMBERS = ['mp', 'ms1', 'ms2'];
const SHARDS = ['sh1', 'sh2', 'sh3'];
const DATA = ['rm1', 'rm2', 'rm3', 'mp', 'mongos'];
const SLOTS = ['0–5460', '5461–10922', '10923–16383'];

// Slot range i (1 to 3) is served by its master and copied to its replica, until the replica is promoted
function master(e: DiagramEngine, i: number): string {
    return e.vars[`promoted${i}`] ? `rr${i}` : `rm${i}`;
}

function replica(e: DiagramEngine, i: number): string {
    return e.vars[`promoted${i}`] ? `rm${i}` : `rr${i}`;
}

function primary(e: DiagramEngine): string {
    return (e.vars['primary'] as string | undefined) ?? 'mp';
}

const NAMES: Record<string, string> = { mp: 'mongo-1', ms1: 'mongo-2', ms2: 'mongo-3' };

// The server that answered logs the call on the primary, which copies it to the secondaries
function writeLog(e: DiagramEngine, server: string): void {
    const to = primary(e);
    e.send([server, to], { tone: 'write', back: null, size: 0.7, onEnd: () => replicate(e, to) });
}

function replicate(e: DiagramEngine, from: string): void {
    MEMBERS.filter(id => id !== from && e.up(id)).forEach(id => e.send([from, id], { tone: 'sync', back: null, size: 0.6 }));
}

function spawn(e: DiagramEngine): void {
    if (!e.up('lb')) return;
    const client = e.weighted(['web', 'mobile'], [0.55, 0.45]);
    if (!client) return;
    const server = () => e.pick(SERVERS);
    const logs = e.mode === 'logs' ? 0.85 : 0.3;
    const logged = (at: string, path: string[]) => {
        if (path.length === 3 && at === path[2] && e.chance(logs)) writeLog(e, at);
    };
    // Your data : mongos sends each query to the shard holding it
    if (e.has('mongos') && e.chance(0.35)) {
        const shard = SHARDS[Math.floor(e.rnd() * SHARDS.length)];
        e.send([client, 'lb', server, 'mongos', shard], { onHop: (_, at, path) => logged(at, path) });
        return;
    }
    // The key of a cached response hashes to one slot, served by one master
    const i = 1 + Math.floor(e.rnd() * 3);
    e.send([client, 'lb', server, () => master(e, i)], {
        back: 'cache',
        onHop: (_, at, path) => {
            logged(at, path);
            // Writes on a master stream to its replica
            if (at === path[3] && e.chance(e.mode === 'replicas' ? 0.9 : 0.35) && e.up(replica(e, i))) {
                e.send([at, replica(e, i)], { tone: 'sync', back: null, size: 0.6 });
            }
        },
    });
}

function promote(e: DiagramEngine): void {
    e.vars['promoted2'] = true;
    e.setRole('rm2', '');
    e.setRole('rr2', 'MASTER');
    SERVERS.forEach(id => e.showLink(`${id}>rr2`));
}

function elect(e: DiagramEngine): void {
    e.vars['primary'] = 'ms1';
    e.setRole('mp', '');
    e.setRole('ms1', 'PRIMARY');
    SERVERS.forEach(id => e.showLink(`${id}>ms1`));
}

// A node back from a failure catches up : a burst of copies
function catchUp(e: DiagramEngine, from: string, to: string): void {
    [0, 0.25, 0.5, 0.75].forEach(delay => e.after(delay, () => e.send([from, to], { tone: 'sync', back: null, size: 0.8 })));
}

export const CLUSTERED_DATA: SceneDef = {
    id: 'clustered-data',
    aria: 'Diagram of API Maker with a clustered data tier. Apps reach three API Maker servers over HTTPS through Caddy. The '
        + 'servers use a Redis Cluster of three masters, each copied to a replica, API Maker DB on a MongoDB replica set of '
        + 'three members, and a sharded MongoDB for your data behind mongos. A Redis master fails and its replica takes over, '
        + 'the MongoDB primary fails and a secondary is elected, then both failed nodes come back as copies.',
    nodes: [
        { id: 'web', kind: 'client', label: 'Web app', icon: 'web' },
        { id: 'mobile', kind: 'client', label: 'Mobile app', icon: 'mobile' },
        caddy('lb', 'TLS · load balancer', { detail: 'api.example.com' }),
        ...SERVERS.map(id => ({ id, kind: 'am' as const, label: 'API Maker', threads: 4, role: 'v4.0', sub: ':38246 · APIs + ws' })),
        ...[1, 2, 3].map(i => ({
            id: `rm${i}`, kind: 'store' as const, label: `redis-${i}`, sub: SLOTS[i - 1], logo: 'redis' as const, role: 'MASTER',
            detail: `10.0.2.1${i}:6379`,
        })),
        ...[1, 2, 3].map(i => ({
            id: `rr${i}`, kind: 'store' as const, label: `redis-${i + 3}`, sub: SLOTS[i - 1], logo: 'redis' as const, role: 'REPLICA',
            detail: `10.0.2.1${i + 3}:6379`,
        })),
        { id: 'mp', kind: 'store', label: 'mongo-1', sub: '10.0.3.11', logo: 'mongodb', role: 'PRIMARY', detail: 'api_maker_db · api_maker_logs' },
        { id: 'ms1', kind: 'store', label: 'mongo-2', sub: '10.0.3.12', logo: 'mongodb', role: 'SECONDARY', detail: 'a full copy' },
        { id: 'ms2', kind: 'store', label: 'mongo-3', sub: '10.0.3.13', logo: 'mongodb', role: 'SECONDARY', detail: 'a full copy' },
        { id: 'mongos', kind: 'tile', label: 'mongos', sub: 'query router', icon: 'route', tone: 'a', detail: 'config servers: a replica set' },
        { id: 'sh1', kind: 'store', label: 'shard-1', sub: 'names A–H', logo: 'mongodb', detail: 'a replica set' },
        { id: 'sh2', kind: 'store', label: 'shard-2', sub: 'names I–Q', logo: 'mongodb', detail: 'a replica set' },
        { id: 'sh3', kind: 'store', label: 'shard-3', sub: 'names R–Z', logo: 'mongodb', detail: 'a replica set' },
    ],
    groups: [
        { id: 'vps1', kind: 'vps', label: 'Server 1', sub: '4 vCPU · 8 GB', members: ['am1'] },
        { id: 'vps2', kind: 'vps', label: 'Server 2', sub: '4 vCPU · 8 GB', members: ['am2'] },
        { id: 'vps3', kind: 'vps', label: 'Server 3', sub: '4 vCPU · 8 GB', members: ['am3'] },
        {
            id: 'redisCluster', kind: 'cluster', label: 'Redis Cluster', sub: '3 masters · 3 replicas', icon: 'bolt', tone: 'c',
            members: ['rm1', 'rm2', 'rm3', 'rr1', 'rr2', 'rr3'], detail: '16,384 hash slots',
        },
        { id: 'replicaSet', kind: 'cluster', label: 'API Maker DB', sub: 'replica set rs0', icon: 'database', tone: 'ok', members: MEMBERS },
        { id: 'sharded', kind: 'cluster', label: 'Your data', sub: 'sharded MongoDB', icon: 'layers', tone: 'a', members: ['mongos', ...SHARDS] },
    ],
    links: [
        ['web', 'lb', 'https'],
        ['mobile', 'lb', 'https'],
        ...SERVERS.map(id => ['lb', id] as [string, string]),
        ...SERVERS.flatMap(id => DATA.map(to => [id, to] as [string, string])),
        // Shown once a replica is promoted, or a secondary elected
        ...SERVERS.flatMap(id => [[id, 'rr2', 'line', true], [id, 'ms1', 'line', true]] as [string, string, 'line', boolean][]),
        ['rm1', 'rr1', 'sync'],
        ['rm2', 'rr2', 'sync'],
        ['rm3', 'rr3', 'sync'],
        ['mp', 'ms1', 'sync'],
        ['mp', 'ms2', 'sync'],
        ['ms1', 'ms2', 'sync'],
        ...SHARDS.map(id => ['mongos', id] as [string, string]),
    ],
    layouts: {
        wide: {
            w: 1320,
            h: 630,
            at: {
                web: [580, 36], mobile: [740, 36],
                lb: [660, 128, 176],
                am1: [330, 268], am2: [660, 268], am3: [990, 268],
                rm1: [110, 452, 124], rm2: [262, 452, 124], rm3: [414, 452, 124],
                rr1: [110, 562, 124], rr2: [262, 562, 124], rr3: [414, 562, 124],
                mp: [660, 452, 124], ms1: [586, 562, 124], ms2: [734, 562, 124],
                mongos: [1062, 452], sh1: [918, 562, 124], sh2: [1062, 562, 124], sh3: [1206, 562, 124],
            },
            // One bus under the servers, to every cluster
            lanes: Object.fromEntries(SERVERS.flatMap(id => [...DATA, 'ms1'].map(to => [`${id}>${to}`, 366]))),
            ports: {
                'mp>ms1': [-30, 44], 'mp>ms2': [30, -44],
                'mongos>sh1': [-40, 0], 'mongos>sh3': [40, 0],
                ...Object.fromEntries(SERVERS.map(id => [`${id}>ms1`, [0, -36] as [number, number]])),
            },
            // Down between redis-1 and redis-2, into the side of the promoted replica
            vias: Object.fromEntries(SERVERS.map(id => [`${id}>rr2`, [[186, 366], [186, 562]] as [number, number][]])),
        },
        tall: {
            w: 480,
            h: 764,
            at: {
                web: [130, 24], mobile: [350, 24],
                lb: [240, 110, 176],
                am1: [125, 232], am2: [355, 232],
                rm1: [92, 384, 124], rm2: [240, 384, 124], rm3: [388, 384, 124],
                rr1: [92, 486, 124], rr2: [240, 486, 124], rr3: [388, 486, 124],
                mp: [240, 608, 124], ms1: [166, 704, 124], ms2: [314, 704, 124],
            },
            lanes: Object.fromEntries(['am1', 'am2'].flatMap(id => ['rm1', 'rm2', 'rm3'].map(to => [`${id}>${to}`, 316]))),
            ports: { 'mp>ms1': [-30, 44], 'mp>ms2': [30, -44] },
            // Down the gaps of the Redis Cluster, into the sides of the nodes in the middle column
            vias: {
                'am1>rr2': [[166, 316], [166, 486]],
                'am2>rr2': [[314, 316], [314, 486]],
                'am1>mp': [[166, 316], [166, 608]],
                'am2>mp': [[314, 316], [314, 608]],
                'am1>ms1': [[166, 316]],
                'am2>ms1': [[166, 316]],
            },
        },
    },
    traffic: [{ rate: 3.2, spawn }],
    steps: [
        {
            label: 'Redis Cluster',
            icon: 'fa-bolt',
            title: 'Redis as a cluster: the keys shared by three masters.',
            text: 'List several nodes in redisInternal or redisExternal and API Maker connects in cluster mode. Each key lives on one master.',
            detail: 'When redisInternal or redisExternal list more than one node, API Maker connects to them as a Redis Cluster. The '
                + 'cluster splits its 16,384 hash slots between the masters, so cached responses, locks, auto increments and '
                + 'WebSocket subscriptions are spread over three machines. When memory runs short, add a master and move a '
                + 'share of the slots to it.',
            duration: 6,
            stillAt: 4,
            focus: ['redisCluster'],
            cues: [{ at: 0.2, run: e => e.log('redisExternal · 3 masters · GET …/products → slot 7,365 → redis-2', 'cache') }],
        },
        {
            label: 'Replicas',
            icon: 'fa-clone',
            title: 'Every master has a replica.',
            text: 'Each master streams its writes to a replica on another VPS, which keeps a live copy of the same slots.',
            detail: 'Each master streams its writes to a replica running on another VPS: redis-4 copies redis-1, redis-5 copies '
                + 'redis-2, redis-6 copies redis-3. Reads and writes stay on the masters, while the replicas keep a live copy of '
                + 'the same slots, ready to take over.',
            duration: 6,
            stillAt: 3.8,
            mode: 'replicas',
            focus: ['redisCluster'],
            cues: [{ at: 0.2, run: e => e.log('redis-1 → redis-4 · redis-2 → redis-5 · redis-3 → redis-6 · replication', 'sync') }],
        },
        {
            label: 'Failover',
            icon: 'fa-shuffle',
            title: 'A master fails, its replica takes over.',
            text: 'redis-2 stops. The cluster promotes its replica redis-5, and API Maker sends the keys of those slots there.',
            detail: 'When a master stops answering for longer than the node timeout of the cluster, the other masters promote its '
                + 'replica. The Redis client of API Maker receives the new map of the slots and sends their keys to the new '
                + 'master. Only the keys of the failed master wait during the switch: the other masters serve theirs all along.',
            duration: 7.5,
            stillAt: 5.6,
            focus: ['rm2', 'rr2'],
            cues: [
                { at: 0.5, run: e => {
                    e.fail('rm2');
                    e.log('redis-2 down · slots 5461–10922 wait for a new master', 'bad');
                } },
                { at: 2.4, run: e => {
                    promote(e);
                    e.pulse('rr2', 'ok');
                    e.log('redis-5 promoted to master · API Maker follows the new map of the slots', 'ok');
                } },
            ],
        },
        {
            label: 'Replica set',
            icon: 'fa-leaf',
            title: 'API Maker DB on a replica set of three.',
            text: 'Definitions and logs are written on the primary and copied to two secondaries, each on its own VPS.',
            detail: 'API Maker keeps its definitions and its logs in MongoDB, and needs a replica set anyway for its transactions. '
                + 'With three members on three VPS, every write lands on the primary and is copied to both secondaries. List '
                + 'the three members in the connection string: the driver finds the primary by itself.',
            duration: 6,
            stillAt: 4,
            mode: 'logs',
            focus: ['replicaSet'],
            cues: [{ at: 0.2, run: e => e.log('mongodb://…@10.0.3.11,10.0.3.12,10.0.3.13/api_maker_db?replicaSet=rs0', 'write') }],
        },
        {
            label: 'Election',
            icon: 'fa-crown',
            title: 'The primary fails, a new one is elected.',
            text: 'mongo-1 stops. mongo-2 and mongo-3 still form a majority: they elect mongo-2, and API Maker writes to it.',
            detail: 'When the primary stops, the two remaining members still form a majority and elect a new primary, typically '
                + 'within about twelve seconds with the default settings. The MongoDB driver of API Maker finds the new primary '
                + 'by itself and retries the writes that can be retried. Writes pause only during the election.',
            duration: 7.5,
            stillAt: 5.6,
            mode: 'logs',
            focus: ['replicaSet'],
            cues: [
                { at: 0.5, run: e => {
                    e.fail('mp');
                    e.log('mongo-1 down · no primary · the secondaries hold an election', 'bad');
                } },
                { at: 2.4, run: e => {
                    elect(e);
                    e.pulse('ms1', 'ok');
                    e.log('mongo-2 elected primary · API Maker writes to it', 'ok');
                } },
            ],
        },
        {
            label: 'Back in sync',
            icon: 'fa-rotate',
            title: 'Failed nodes come back as copies.',
            text: 'redis-2 rejoins as a replica of redis-5, mongo-1 as a secondary. Both catch up, and every slot has its copy again.',
            detail: 'Repair or replace the failed machines and start them again. A Redis master that comes back joins as a replica '
                + 'of the node that replaced it, and a MongoDB member catches up on what it missed before it serves again. API '
                + 'Maker needs no restart and no change of settings at any point.',
            duration: 7.5,
            stillAt: 5.8,
            focus: ['rm2', 'rr2', 'mp', 'ms1'],
            enter: e => {
                e.fail('rm2');
                promote(e);
                e.fail('mp');
                elect(e);
            },
            cues: [
                { at: 0.6, run: e => {
                    e.recover('rm2');
                    e.setRole('rm2', 'REPLICA');
                    e.log('redis-2 back · joins as a replica of redis-5 · copying its slots', 'sync');
                    e.after(1, () => catchUp(e, 'rr2', 'rm2'));
                } },
                { at: 2.8, run: e => {
                    e.recover('mp');
                    e.setRole('mp', 'SECONDARY');
                    e.log('mongo-1 back · catching up from mongo-2 · then a secondary', 'sync');
                    e.after(1, () => catchUp(e, 'ms1', 'mp'));
                } },
                { at: 5, run: e => e.log('6 Redis nodes and 3 MongoDB members in service · no API Maker restart', 'ok') },
            ],
        },
    ],
    metrics: [
        { label: 'Redis masters', unit: 'serving', initial: '3/3', value: e => `${[1, 2, 3].filter(i => e.up(master(e, i))).length}/3` },
        { label: 'Redis replicas', unit: 'ready', initial: '3/3', value: e => `${[1, 2, 3].filter(i => e.up(replica(e, i))).length}/3` },
        { label: 'Primary', unit: 'of rs0', initial: 'mongo-1', value: e => (e.up(primary(e)) ? NAMES[primary(e)] : 'electing') },
        { label: 'Members', unit: 'of rs0 up', initial: '3/3', value: e => `${e.count(MEMBERS)}/3` },
    ],
    legend: ['req', 'res', 'cache', ['write', 'Log writes'], ['sync', 'Replication']],
};
