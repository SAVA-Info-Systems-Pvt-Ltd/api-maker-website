import { DiagramEngine } from '../diagram/diagram.engine';
import { about, capacity, rpsText } from '../../shared/benchmark';
import { SceneDef } from '../diagram/diagram.types';
import { caddy, count, formatRps, percent } from './scene-kit';

/*
 * Load-balanced API servers : Caddy takes the HTTPS calls and spreads them over identical API Maker servers,
 * as plain HTTP on the private network. They share API Maker DB, Redis and your databases, so any server
 * answers any request. A fourth server waits as a dashed place until the step that adds it.
 *
 *   Web app · Mobile app · IoT devices · Partner API
 *                     │ HTTPS
 *          Caddy : TLS · load balancer
 *     ┌──────────┬────┴─────┬──────────┐
 *   Server 1  Server 2   Server 3   (Server 4)
 *     └──────────┴────┬─────┴──────────┘
 *        API Maker DB      Redis      Your database
 */

const SERVERS = ['am1', 'am2', 'am3', 'am4'];

const server = (e: DiagramEngine) => () => e.pick(SERVERS);

function spawn(e: DiagramEngine): void {
    if (!e.up('lb')) return;
    const client = e.weighted(['web', 'mobile', 'iot', 'partner'], [0.35, 0.3, 0.15, 0.2]);
    if (!client) return;
    if (e.chance(0.16)) {
        // A write : the server that made it resets the cache of the table, for every server
        e.send([client, 'lb', server(e), 'pg'], {
            tone: 'write',
            onHop: (_, node, path) => {
                if (node === 'pg') e.send([path[2], 'redis'], { tone: 'write', back: null, size: 0.7 });
            },
        });
        return;
    }
    const cached = e.chance(e.mode === 'cache' ? 0.7 : 0.3);
    e.track('cache', cached ? 1 : 0);
    e.send([client, 'lb', server(e), cached ? 'redis' : 'pg'], { back: cached ? 'cache' : 'res' });
}

// A scheduler runs on the one server which holds its key in Redis
function runScheduler(e: DiagramEngine): void {
    const holder = e.holder('sched');
    if (!e.up(holder)) return;
    e.send([holder, 'pg'], { tone: 'write', size: 0.85 });
    e.log(`scheduler "nightly-invoices" · ran on ${label(holder)} only · its key in Redis`, 'warn');
}

function label(id: string): string {
    return `server ${id.slice(2)}`;
}

// A change reaches every server : one of them publishes, the others reload
function clusterEvent(e: DiagramEngine, from: string): void {
    e.send([from, 'redis'], {
        tone: 'sync',
        back: null,
        onEnd: () => SERVERS.filter(id => id !== from && e.up(id)).forEach(id => e.send(['redis', id], {
            tone: 'sync',
            back: null,
            onEnd: () => e.pulse(id, 'ok'),
        })),
    });
}

function restart(e: DiagramEngine, id: string): void {
    e.boot(id);
    e.log(`systemd · restart ${label(id)} · Caddy routes around it`, 'warn');
}

export const LOAD_BALANCED: SceneDef = {
    id: 'load-balanced',
    aria: 'Diagram of load-balanced API Maker servers. Web, mobile, IoT and partner apps reach Caddy over HTTPS. Caddy holds the '
        + 'certificates and spreads the requests over three API Maker servers, each run by systemd, with room for a fourth. The servers '
        + 'share API Maker DB, Redis and your database, so any server answers any request, schedulers run on one server at a time '
        + 'and a change reaches every server.',
    nodes: [
        { id: 'web', kind: 'client', label: 'Web app', icon: 'web' },
        { id: 'mobile', kind: 'client', label: 'Mobile app', icon: 'mobile' },
        { id: 'iot', kind: 'client', label: 'IoT devices', icon: 'iot' },
        { id: 'partner', kind: 'client', label: 'Partner API', icon: 'partners' },
        caddy('lb', 'TLS · load balancer', { detail: 'least_conn · health checks on /ping' }),
        { id: 'am1', kind: 'am', label: 'API Maker', threads: 8, role: 'v4.0', sub: ':38246 · APIs + ws' },
        { id: 'am2', kind: 'am', label: 'API Maker', threads: 8, role: 'v4.0', sub: ':38246 · APIs + ws' },
        { id: 'am3', kind: 'am', label: 'API Maker', threads: 8, role: 'v4.0', sub: ':38246 · APIs + ws' },
        { id: 'am4', kind: 'am', label: 'API Maker', threads: 8, role: 'v4.0', sub: ':38246 · APIs + ws', ghost: true },
        { id: 'sysdb', kind: 'store', label: 'API Maker DB', sub: 'MongoDB · rs0', logo: 'mongodb', detail: 'shared definitions' },
        { id: 'redis', kind: 'store', label: 'Redis', sub: 'cache · events · locks', logo: 'redis', detail: 'shared by every server' },
        { id: 'pg', kind: 'store', label: 'Your database', sub: 'PostgreSQL', logo: 'postgresql' },
    ],
    groups: [
        { id: 'vps1', kind: 'vps', label: 'Server 1', sub: '8 vCPU · 16 GB', members: ['am1'] },
        { id: 'vps2', kind: 'vps', label: 'Server 2', sub: '8 vCPU · 16 GB', members: ['am2'] },
        { id: 'vps3', kind: 'vps', label: 'Server 3', sub: '8 vCPU · 16 GB', members: ['am3'] },
        { id: 'vps4', kind: 'vps', label: 'Server 4', sub: '8 vCPU · 16 GB', members: ['am4'], ghost: true },
        { id: 'mongo', kind: 'vps', label: 'MongoDB', sub: '4 vCPU · 8 GB', members: ['sysdb'] },
        { id: 'cache', kind: 'vps', label: 'Redis', sub: '2 vCPU · 8 GB', members: ['redis'] },
        { id: 'data', kind: 'vps', label: 'Database', sub: '8 vCPU · 32 GB', members: ['pg'] },
    ],
    tokens: [{ key: 'sched', icon: 'clock', label: 'Schedulers', tone: 'warn', holder: 'am2' }],
    links: [
        ['web', 'lb', 'https'],
        ['mobile', 'lb', 'https'],
        ['iot', 'lb', 'https'],
        ['partner', 'lb', 'https'],
        ...SERVERS.map(id => ['lb', id] as [string, string]),
        ...SERVERS.flatMap(id => [[id, 'sysdb'], [id, 'redis'], [id, 'pg']] as [string, string][]),
    ],
    layouts: {
        wide: {
            w: 1240,
            h: 540,
            at: {
                web: [380, 36], mobile: [540, 36], iot: [700, 36], partner: [860, 36],
                lb: [620, 140, 176],
                am1: [175, 290], am2: [470, 290], am3: [765, 290], am4: [1060, 290],
                sysdb: [330, 470], redis: [620, 470, 184], pg: [910, 470],
            },
            ports: Object.fromEntries(SERVERS.map(id => [`lb>${id}`, [0, 60] as [number, number]])),
            lanes: Object.fromEntries(SERVERS.flatMap(id => ['sysdb', 'redis', 'pg'].map(db => [`${id}>${db}`, 386]))),
        },
        tall: {
            w: 480,
            h: 760,
            at: {
                web: [80, 28], mobile: [240, 28], iot: [400, 28],
                lb: [240, 120, 176],
                am1: [120, 262, 190], am2: [360, 262, 190],
                am3: [120, 420, 190], am4: [360, 420, 190],
                sysdb: [120, 580], redis: [360, 580, 184], pg: [244, 690],
            },
            ports: {
                'lb>am1': [0, 50], 'lb>am2': [0, 50], 'lb>am3': [-4, 50], 'lb>am4': [-4, 50],
            },
            lanes: { 'web>lb': 77, 'iot>lb': 77, 'lb>am3': 337, 'lb>am4': 337 },
            // A bus between the two columns of servers, down to the data tier
            vias: Object.fromEntries(SERVERS.flatMap(id => {
                const y = id === 'am1' || id === 'am2' ? 262 : 420;
                return ['sysdb', 'redis', 'pg'].map(db => [`${id}>${db}`, [[244, y], [244, 505]] as [number, number][]]);
            })),
        },
    },
    traffic: [{ rate: 3.4, spawn }],
    steps: [
        {
            label: 'Spread',
            icon: 'fa-scale-balanced',
            title: 'Any server answers any request.',
            text: 'Caddy sends each request to the least busy server. They share the same data, so no sticky sessions are needed.',
            detail: 'Caddy runs on a small VPS of its own: it holds the certificates of api.example.com and ws.example.com and passes '
                + 'plain HTTP and WebSocket traffic, over the private network, to the least busy server. Every API Maker server has '
                + 'the same .env: the same API Maker DB, the same Redis, the same secrets. They all serve every API, and tokens signed '
                + 'by one are valid on the others, so no sticky sessions are needed. Three 8-core servers answer about '
                + `${about(3 * capacity(8))} requests per second in our benchmark.`,
            duration: 6.5,
            stillAt: 4.4,
            focus: ['lb', 'vps1', 'vps2', 'vps3'],
            cues: [{ at: 0.2, run: e => e.log('Caddy · https://api.example.com · lb_policy least_conn · 3 healthy servers', 'ok') }],
        },
        {
            label: 'Shared cache',
            icon: 'fa-bolt',
            title: 'Cached once, served by every server.',
            text: 'A response cached by server 1 is served from Redis by server 3. A write on any server resets it for all.',
            detail: 'Cached responses live in the shared Redis, not in one server: a response cached while server 1 answered is '
                + 'served to the next caller by whichever server gets the request. A write through any server resets the cache of '
                + 'the table for everyone, so no server returns stale data.',
            duration: 6.5,
            stillAt: 4.6,
            mode: 'cache',
            focus: ['redis', 'vps1', 'vps3'],
            cues: [
                { at: 0.3, run: e => {
                    e.send(['web', 'lb', 'am1', 'pg'], {
                        onHop: (_, node) => {
                            if (node === 'pg') e.send(['am1', 'redis'], { tone: 'cache', back: null, size: 0.8 });
                        },
                    });
                    e.log('server 1 · GET …/products · cached in Redis', 'cache');
                } },
                { at: 2.2, run: e => {
                    e.send(['mobile', 'lb', 'am3', 'redis'], { back: 'cache' });
                    e.log('server 3 · GET …/products · x-am-data-source: cache', 'cache');
                } },
            ],
        },
        {
            label: 'Schedulers',
            icon: 'fa-clock',
            title: 'Schedulers run once, not once per server.',
            text: 'A key in Redis gives each scheduler to one server. When that server stops, another one picks its schedulers up.',
            detail: 'Each scheduler runs on one server of the fleet only: that server holds its key in Redis and renews it every '
                + 'few seconds. If the server stops, its schedulers move to the others, within a second when it stops cleanly '
                + 'and in about twenty seconds when it dies, without any configuration. A run happens once, never on two servers.',
            duration: 8,
            stillAt: 6.4,
            focus: ['vps2', 'vps3', 'redis'],
            cues: [
                { at: 0.4, run: runScheduler },
                { at: 1.8, run: runScheduler },
                { at: 3, run: e => {
                    e.fail('vps2');
                    e.log('server 2 stopped · the keys of its schedulers expire', 'bad');
                } },
                { at: 4.4, run: e => {
                    e.token('sched', 'am3');
                    e.log('server 3 took them over · schedulers carry on', 'ok');
                } },
                { at: 5.6, run: runScheduler },
            ],
        },
        {
            label: 'Deploy',
            icon: 'fa-code-branch',
            title: 'One git pull, every server updated.',
            text: 'Pull on server 1: the changes land in API Maker DB and a cluster event makes every server reload them.',
            detail: 'A git pull on any server writes the new definitions into the shared API Maker DB. It then publishes a cluster '
                + 'event through Redis: every server reloads the changes and renews its sandboxes. There is '
                + 'nothing to deploy server by server.',
            duration: 6,
            stillAt: 2.2,
            focus: ['vps1', 'redis', 'vps2', 'vps3'],
            cues: [
                { at: 0.3, run: e => {
                    e.send(['am1', 'sysdb'], { tone: 'sync', back: null, onEnd: () => clusterEvent(e, 'am1') });
                    e.log('server 1 · git pull · 9 changes written to API Maker DB', 'sync');
                } },
                { at: 2.2, run: e => e.log('cluster event · servers 2 and 3 reloaded · live on every server', 'ok') },
            ],
        },
        {
            label: 'Add a server',
            icon: 'fa-plus',
            title: 'Add a server, get more capacity.',
            text: 'A new VPS with the same .env joins in minutes: one more upstream in Caddy, and it serves every API at once.',
            detail: 'To grow, install API Maker on one more VPS with the same .env: systemd runs it and starts it at every boot. Add its '
                + 'private address to the upstreams of Caddy and reload Caddy, without downtime. The new server reads the same '
                + 'definitions and connects to the same Redis, so it serves every API from its first request. Remove a server the '
                + 'same way: the others take its share.',
            duration: 7,
            stillAt: 5.2,
            traffic: 1.4,
            focus: ['vps4', 'lb'],
            cues: [
                { at: 0.4, run: e => e.log('new VPS · installed by Launchpad · same .env as the other servers · systemd starts API Maker', 'info') },
                { at: 1.2, run: e => {
                    e.setAll('vps4', 'boot');
                    e.log('10.0.0.14 added to the upstreams · caddy reload · 4 servers × 8 cores', 'ok');
                } },
            ],
        },
        {
            label: 'Restart',
            icon: 'fa-arrows-rotate',
            title: 'Restart servers one by one, without downtime.',
            text: 'Restart one server at a time: systemd starts API Maker again, and Caddy routes around it meanwhile.',
            detail: 'Restart servers one at a time: the health checks of Caddy on GET /ping take each one out of its pool until it is '
                + 'back, and the other servers keep serving the apps. The Servers page of the admin panel lists the ones that run, with '
                + 'their version and their settings.',
            duration: 7.5,
            stillAt: 1.1,
            focus: ['lb', 'vps1', 'vps2', 'vps3'],
            cues: [
                { at: 0.6, run: e => restart(e, 'am1') },
                { at: 2.4, run: e => restart(e, 'am2') },
                { at: 4.2, run: e => restart(e, 'am3') },
                { at: 5.8, run: e => e.log('every server restarted · the apps were served all along', 'ok') },
            ],
        },
    ],
    metrics: [
        { label: 'Servers', unit: 'up', initial: '3/3', value: e => count(e.count(SERVERS), e.total(SERVERS)) },
        { label: 'Threads', unit: 'CPU cores', initial: '24', value: e => String(e.threads(SERVERS)) },
        { label: 'Capacity', unit: 'req/s', initial: rpsText(3 * capacity(8)), value: e => formatRps(e.capacity(SERVERS)) },
        { label: 'Cache hits', unit: 'of reads', initial: '30%', value: e => percent(e.average('cache', 0.3)) },
    ],
    legend: ['req', 'res', 'cache', 'write', ['sync', 'Cluster events'], ['warn', 'Schedulers']],
};
