import { DiagramEngine } from '../diagram/diagram.engine';
import { capacity, rpsText } from '../../shared/benchmark';
import { SceneDef } from '../diagram/diagram.types';
import { caddy, formatRps, percent } from './scene-kit';

/*
 * Dedicated data tier : the API server keeps nothing. API Maker's MongoDB (definitions and logs), its two
 * Redis (internal : events, locks, WebSocket subscriptions / external : cache of the responses) and your
 * database run on servers of their own, so the API server can be rebuilt at any time. On it, Caddy takes
 * the HTTPS calls, also the ones of the admin panel, which API Maker serves itself ; systemd runs API Maker.
 *
 *   Web app · Mobile app · IoT devices          HTTPS
 *                 │
 *        ┌─ API server ───────────────┐
 *        │ Admin panel ── Caddy       │
 *        │             API Maker      │
 *        └─────────────┬──────────────┘
 *   MongoDB: API Maker DB, Logs   Redis: internal, cache   Your database
 */

const SERVERS = ['vps1', 'vps2', 'vps3', 'vps4'];

function spawn(e: DiagramEngine): void {
    if (!e.up('caddy') || !e.up('am')) return;
    const client = e.weighted(['web', 'mobile', 'iot'], [0.45, 0.35, 0.2]);
    if (!client) return;
    if (e.chance(0.2)) {
        // A write : the table's cache is reset, the change is announced to every server
        e.send([client, 'caddy', 'am', 'pg'], {
            tone: 'write',
            onHop: (_, node) => {
                if (node !== 'pg') return;
                e.send(['am', 'cache'], { tone: 'write', back: null, size: 0.7 });
                e.send(['am', 'events'], { tone: 'sync', back: null, size: 0.7 });
            },
        });
    } else {
        const cached = e.chance(e.mode === 'cache' ? 0.72 : 0.35);
        e.track('cache', cached ? 1 : 0);
        if (cached) e.send([client, 'caddy', 'am', 'cache'], { back: 'cache' });
        else e.send([client, 'caddy', 'am', 'pg']);
    }
    // Every call is logged, in its own database
    if (e.chance(e.mode === 'logs' ? 0.85 : 0.3)) e.send(['am', 'logs'], { tone: 'sync', back: null, size: 0.65 });
}

// A definition saved in the admin panel, through Caddy : stored in API Maker DB, then every server reloads it
function saveDefinition(e: DiagramEngine, name: string): void {
    const start = e.has('panel') && e.up('panel') ? ['panel', 'caddy', 'am', 'sysdb'] : ['am', 'sysdb'];
    e.send(start, {
        tone: 'write',
        back: start.length > 2 ? 'res' : null,
        onHop: (_, node) => {
            if (node !== 'sysdb') return;
            e.send(['am', 'events', 'am'], { tone: 'sync', back: null });
            e.log(`custom API "${name}" saved · every server reloads it`, 'ok');
        },
    });
}

export const DEDICATED_DATA_TIER: SceneDef = {
    id: 'dedicated-data-tier',
    aria: 'Diagram of API Maker with a dedicated data tier. Web, mobile and IoT apps call API Maker over HTTPS through Caddy, '
        + 'on an API server that keeps nothing but code: Caddy in front, and API Maker, which also serves the admin panel, run by systemd. Its '
        + 'MongoDB holds the definitions of the APIs and the logs, a first Redis carries events and locks, a second Redis holds '
        + 'the cache, and your database runs on its own server.',
    nodes: [
        { id: 'web', kind: 'client', label: 'Web app', icon: 'web' },
        { id: 'mobile', kind: 'client', label: 'Mobile app', icon: 'mobile' },
        { id: 'iot', kind: 'client', label: 'IoT devices', icon: 'iot' },
        { id: 'panel', kind: 'tile', label: 'Admin panel', sub: 'admin.example.com', icon: 'dashboard', detail: 'files served by Caddy' },
        caddy('caddy', 'HTTPS · WSS · :443', { detail: 'certificates: Let\'s Encrypt' }),
        { id: 'am', kind: 'am', label: 'API Maker', threads: 4, role: 'v4.0', sub: ':38246 · APIs + ws', detail: 'systemd · 10.0.0.10 · code only' },
        { id: 'sysdb', kind: 'store', label: 'API Maker DB', sub: 'APIs · settings', logo: 'mongodb', detail: 'api_maker_db' },
        { id: 'logs', kind: 'store', label: 'Logs', sub: 'every call', logo: 'mongodb', detail: 'api_maker_logs · maxLogsCount' },
        { id: 'events', kind: 'store', label: 'Redis internal', sub: 'events · locks', logo: 'redis', detail: 'redisInternal · port 6379' },
        { id: 'cache', kind: 'store', label: 'Redis cache', sub: 'responses', logo: 'redis', detail: 'redisExternal · port 6390' },
        { id: 'pg', kind: 'store', label: 'Your database', sub: 'PostgreSQL', logo: 'postgresql', detail: '10.0.0.40:5432' },
    ],
    groups: [
        { id: 'vps1', kind: 'vps', label: 'API server', sub: '4 vCPU · 8 GB', tag: 'Stateless', tone: 'ok', members: ['panel', 'caddy', 'am'], detail: 'rebuild it any time' },
        { id: 'vps2', kind: 'vps', label: 'MongoDB', sub: '4 vCPU · 8 GB', members: ['sysdb', 'logs'], detail: 'replica set rs0 · 10.0.0.20' },
        { id: 'vps3', kind: 'vps', label: 'Redis', sub: '2 vCPU · 8 GB', members: ['events', 'cache'], detail: '10.0.0.30' },
        { id: 'vps4', kind: 'vps', label: 'Database', sub: '8 vCPU · 32 GB', members: ['pg'], detail: 'NVMe' },
    ],
    links: [
        ['web', 'caddy', 'https'],
        ['mobile', 'caddy', 'https'],
        ['iot', 'caddy', 'https'],
        ['panel', 'caddy'],
        ['caddy', 'am'],
        ['am', 'sysdb'],
        ['am', 'logs'],
        ['am', 'events'],
        ['am', 'cache'],
        ['am', 'pg'],
    ],
    layouts: {
        wide: {
            w: 1100,
            h: 550,
            at: {
                web: [400, 36], mobile: [550, 36], iot: [700, 36],
                panel: [330, 156, 160], caddy: [550, 156, 196],
                am: [550, 286],
                sysdb: [160, 490], logs: [332, 490], events: [550, 490], cache: [722, 490], pg: [940, 490],
            },
            ports: { 'web>caddy': [0, -30], 'iot>caddy': [0, 30] },
            lanes: { 'web>caddy': 86, 'iot>caddy': 86 },
        },
        tall: {
            w: 440,
            h: 760,
            at: {
                web: [75, 28], mobile: [215, 28], iot: [362, 28],
                caddy: [220, 146, 190],
                am: [220, 262],
                sysdb: [122, 420], logs: [318, 420],
                events: [122, 554], cache: [318, 554],
                pg: [220, 686],
            },
            ports: { 'web>caddy': [0, -34], 'iot>caddy': [0, 34] },
            lanes: { 'web>caddy': 76, 'iot>caddy': 76, 'am>sysdb': 340, 'am>logs': 340, 'am>events': 488, 'am>cache': 488 },
        },
    },
    traffic: [{ rate: 2.8, spawn }],
    steps: [
        {
            label: 'Stateless',
            icon: 'fa-feather',
            title: 'The API server keeps nothing.',
            text: 'Definitions, cache, events and logs all live on the data tier. The API server only runs Caddy, API Maker under systemd and its sandboxes.',
            detail: 'Everything API Maker remembers moves off the API server. What you build in the admin panel lives in API '
                + 'Maker DB, cached responses in one Redis, events and locks in another, logs in their own database. The API server '
                + 'runs code only: Caddy, API Maker with its admin panel under systemd, and the sandbox containers of custom code.',
            duration: 6.5,
            stillAt: 4.2,
            focus: ['vps1'],
            cues: [{ at: 0.2, run: e => e.log('API server · code only · the state lives on the data tier', 'ok') }],
        },
        {
            label: 'Definitions',
            icon: 'fa-database',
            title: 'APIs are defined once, in API Maker DB.',
            text: 'A change saved in the admin panel reaches API Maker through Caddy, is stored in MongoDB, and every server reloads it through Redis.',
            detail: 'Instances, schemas, custom APIs, hooks, schedulers, users and roles are stored in API Maker DB, a MongoDB '
                + 'replica set. API Maker keeps them in memory, so serving a request needs no round trip to it. When something changes, '
                + 'an event goes through the internal Redis and every server reloads it.',
            duration: 6.5,
            stillAt: 3.2,
            focus: ['sysdb', 'events', 'am', 'panel', 'caddy'],
            cues: [
                { at: 0.5, run: e => saveDefinition(e, 'checkout') },
                { at: 3.4, run: e => saveDefinition(e, 'invoice') },
            ],
        },
        {
            label: 'Two Redis',
            icon: 'fa-bolt',
            title: 'Events and cache in separate Redis.',
            text: 'The internal Redis carries events, locks and WebSocket subscriptions. The cache Redis holds responses and can evict them freely.',
            detail: 'redisInternal is what API Maker needs to work: events between the servers, the keys of the schedulers, '
                + 'WebSocket subscriptions and auto increment values. redisExternal holds cached responses of your APIs, capped by '
                + 'maxCharsResToCache and expired after redisValueExpireInSeconds. Apart, cache pressure never touches the rest.',
            duration: 6.5,
            stillAt: 4.4,
            mode: 'cache',
            focus: ['vps3'],
            cues: [{ at: 0.2, run: e => e.log('redisExternal · GET …/products · x-am-data-source: cache', 'cache') }],
        },
        {
            label: 'Logs',
            icon: 'fa-file-lines',
            title: 'Every call is logged, out of the way.',
            text: 'Logs go to a database of their own and are trimmed every day, so heavy logging never slows your data down.',
            detail: 'API Maker logs every call: request, response, duration, errors and console output of custom code. With a '
                + 'logs database of its own, this write-heavy traffic never competes with your data. A daily scheduler keeps the '
                + 'newest maxLogsCount entries, and the log explorer of the admin panel searches them.',
            duration: 6,
            stillAt: 4,
            mode: 'logs',
            focus: ['logs'],
            cues: [{ at: 0.2, run: e => e.log('log saved · POST /api/gen/shop/pg/public/orders · 201 · 18 ms', 'sync') }],
        },
        {
            label: 'Replace',
            icon: 'fa-rotate',
            title: 'Rebuild the API server in minutes.',
            text: 'The API server is lost: a new VPS, installed by Launchpad with the same .env, and it serves the same APIs again.',
            detail: 'Because nothing lives on it, the API server can be replaced at any time: to recover from a failure, to move to '
                + 'another provider or to a bigger machine. Install API Maker on a fresh VPS with the same .env file and point the '
                + 'domains at it: systemd starts API Maker, Caddy gets its certificates again by itself, and every API is served at once. '
                + 'Nothing to restore, nothing to migrate.',
            duration: 7.5,
            stillAt: 5.8,
            focus: ['vps1'],
            cues: [
                { at: 0.5, run: e => {
                    e.fail('vps1');
                    e.log('VPS 1 lost · apps wait for the API server', 'bad');
                } },
                { at: 1.8, run: e => {
                    e.setAll('vps1', 'ghost');
                    e.log('new VPS · installed by Launchpad · same .env file · systemd starts API Maker, Caddy gets its certificates', 'info');
                } },
                { at: 2.6, run: e => e.setAll('vps1', 'boot') },
                { at: 3.6, run: e => e.log('serving every API again · nothing restored, nothing migrated', 'ok') },
            ],
        },
    ],
    metrics: [
        { label: 'Servers', unit: 'VPS', initial: '4', value: e => String(e.count(SERVERS)) },
        { label: 'Capacity', unit: 'req/s', initial: rpsText(capacity(4)), value: e => formatRps(e.capacity(['am'])) },
        { label: 'Cache hits', unit: 'of reads', initial: '35%', value: e => percent(e.average('cache', 0.35)) },
        { label: 'State', unit: 'on the API server', initial: 'none', value: () => 'none' },
    ],
    legend: ['req', 'res', 'cache', 'write', ['sync', 'Logs and events']],
};
