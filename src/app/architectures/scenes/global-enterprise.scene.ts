import { DiagramEngine } from '../diagram/diagram.engine';
import { about, capacity, rpsText } from '../../shared/benchmark';
import { SceneDef, Tone } from '../diagram/diagram.types';
import { caddy, formatRps } from './scene-kit';

/*
 * Global enterprise : everything together. Three regions on three providers, each with a pair of load balancers
 * running Caddy, which take the HTTPS calls and secure WebSockets of the users, and two API servers run by systemd.
 * Tenant databases stay in the region of their customers, the MongoDB member of each region
 * serves local reads, and the home region runs API Maker DB, the primary and Redis for all of them, reached through
 * private tunnels. Made for the full canvas.
 * The tall layout keeps Frankfurt and Singapore, one server each, their tenant databases and Redis.
 *
 *                                   GeoDNS
 *       Users · Americas            Users · Europe             Users · Asia          HTTPS · WSS
 *   US · New York              EU · Frankfurt (home)          Asia · Singapore
 *    Caddy HA pair              Caddy HA pair                  Caddy HA pair
 *    2 API servers              2 API servers                  2 API servers
 *   mongo-us  tenant DBs    mongo-eu  Redis  tenant DBs      mongo-asia  tenant DBs
 *       ╚══════════════ private backbone ═══════════════════════════╝
 */

type Region = 'US' | 'EU' | 'AS';

const REGIONS: Region[] = ['US', 'EU', 'AS'];
const SERVERS = REGIONS.flatMap(region => [`am${region}1`, `am${region}2`]);
const TENANT: Record<Region, { name: string; tone: Tone }> = {
    US: { name: 'globex', tone: 'b' },
    EU: { name: 'acme', tone: 'a' },
    AS: { name: 'initech', tone: 'c' },
};
const CITY: Record<Region, string> = { US: 'New York', EU: 'Frankfurt', AS: 'Singapore' };

function servers(e: DiagramEngine, region: Region): string[] {
    return [`am${region}1`, `am${region}2`].filter(id => e.has(id));
}

function replicate(e: DiagramEngine): void {
    ['mUS', 'mAS'].filter(id => e.has(id) && e.up(id)).forEach(id => e.send(['mEU', id], { tone: 'sync', back: null, size: 0.6 }));
}

function spawn(e: DiagramEngine): void {
    const regions = REGIONS.filter(region => e.has(`users${region}`));
    const region = regions[Math.floor(e.rnd() * regions.length)];
    const client = `users${region}`;
    if (e.chance(0.06)) e.send([client, 'dns'], { tone: 'info', back: 'info', size: 0.6 });
    const hops = [client, `lb${region}`, () => e.pick(servers(e, region))];
    const r = e.rnd();
    const tenants = e.mode === 'tenants' ? 0.75 : 0.4;
    if (r < tenants) {
        // A call of the tenant of this region, on its own database
        e.send([...hops, `t${region}`], { tone: TENANT[region].tone });
    } else if (r < tenants + 0.22 || !e.has('mEU')) {
        e.send([...hops, 'redis'], { back: 'cache' });
    } else if (r < tenants + 0.45) {
        // Shared data from the MongoDB member of the region
        e.send([...hops, `m${region}`]);
    } else {
        e.send([...hops, 'mEU'], {
            tone: 'write',
            onHop: (_, at) => {
                if (at === 'mEU') replicate(e);
            },
        });
    }
}

// Round trips of each group of users, shown over their pill
function roundTrips(e: DiagramEngine): void {
    REGIONS.filter(region => e.has(`users${region}`)).forEach(region => e.toast(`users${region}`, `~10 ms · ${CITY[region]}`, 'ok', 1.8));
}

// An order placed in Singapore : the event goes through Redis to a server of every region, and on to its WebSockets
function orderEvent(e: DiagramEngine): void {
    const server = servers(e, 'AS')[0];
    const publish = () => e.send([server, 'redis'], {
        tone: 'event',
        back: null,
        speed: 1.5,
        onEnd: () => REGIONS.filter(region => e.has(`users${region}`)).forEach(region => {
            e.send(['redis', servers(e, region)[0], `lb${region}`, `users${region}`], {
                tone: 'event',
                back: null,
                speed: 1.5,
                onEnd: () => e.bump('events'),
            });
        }),
    });
    const target = e.has('mEU') ? 'mEU' : 'tAS';
    e.send(['usersAS', 'lbAS', server, target], {
        tone: 'write',
        speed: 1.5,
        onHop: (_, at) => {
            if (at !== target) return;
            if (target === 'mEU') replicate(e);
            publish();
        },
    });
}

// A git pull on one server : definitions into API Maker DB, then a cluster event reloads every server
function release(e: DiagramEngine): void {
    const reload = () => e.send(['amEU1', 'redis'], {
        tone: 'sync',
        back: null,
        onEnd: () => SERVERS.filter(id => e.has(id) && id !== 'amEU1').forEach(id => e.send(['redis', id], {
            tone: 'sync',
            back: null,
            onEnd: () => {
                e.pulse(id, 'ok');
                e.toast(id, 'reloaded', 'ok', 1.4);
            },
        })),
    });
    if (e.has('mEU')) e.send(['amEU1', 'mEU'], { tone: 'sync', back: null, onEnd: reload });
    else reload();
    e.log('git pull on fra-api-1 · 12 changes of main · written to API Maker DB · cluster event', 'sync');
}

function resize(e: DiagramEngine, region: Region): void {
    const ids = servers(e, region);
    if (!ids.length) return;
    ids.forEach((id, i) => e.after(i * 0.5, () => {
        e.boot(id);
        e.setThreads(id, 8);
    }));
    e.log(`${CITY[region]} · servers resized to 8 vCPU, 16 GB · restarted one at a time · 8 threads each`, 'info');
}

export const GLOBAL_ENTERPRISE: SceneDef = {
    id: 'global-enterprise',
    aria: 'Diagram of a global API Maker platform on three providers: New York, Frankfurt and Singapore, each with a pair of '
        + 'load balancers running Caddy, which take the HTTPS calls and secure WebSockets of the users, and two API Maker servers '
        + 'run by systemd. GeoDNS sends users to the nearest region. Tenant databases stay in the region '
        + 'of their customers, each region reads from its own MongoDB member, and Frankfurt runs API Maker DB, the primary and '
        + 'Redis for all regions over a private backbone. Events and releases reach every region, and servers are resized for a peak.',
    nodes: [
        { id: 'dns', kind: 'tile', label: 'GeoDNS', sub: 'nearest region', icon: 'globe', tone: 'info', detail: 'api.example.com' },
        { id: 'usersUS', kind: 'client', label: 'Users · Americas', icon: 'americas' },
        { id: 'usersEU', kind: 'client', label: 'Users · Europe', icon: 'europe' },
        { id: 'usersAS', kind: 'client', label: 'Users · Asia', icon: 'asia' },
        ...REGIONS.map(region => caddy(`lb${region}`, 'HA pair · keepalived', { detail: 'floating IP · TLS · load balancing' })),
        ...SERVERS.map(id => ({ id, kind: 'am' as const, label: 'API Maker', threads: 4, role: 'v4.0', sub: ':38246 · APIs + ws' })),
        { id: 'mUS', kind: 'store', label: 'mongo-us', sub: 'local reads', logo: 'mongodb', role: 'SECONDARY', detail: 'readPreference=nearest' },
        { id: 'mEU', kind: 'store', label: 'mongo-eu', sub: 'API Maker DB', logo: 'mongodb', role: 'PRIMARY', detail: 'and your shared data' },
        { id: 'mAS', kind: 'store', label: 'mongo-asia', sub: 'local reads', logo: 'mongodb', role: 'SECONDARY', detail: 'readPreference=nearest' },
        { id: 'redis', kind: 'store', label: 'Redis Cluster', sub: 'events · cache', logo: 'redis', detail: 'for every region' },
        { id: 'tUS', kind: 'store', label: 'Tenant DBs', sub: 'US customers', logo: 'postgresql', tone: 'b', detail: 'globex · …' },
        { id: 'tEU', kind: 'store', label: 'Tenant DBs', sub: 'EU customers', logo: 'postgresql', tone: 'a', detail: 'acme · …' },
        { id: 'tAS', kind: 'store', label: 'Tenant DBs', sub: 'Asia customers', logo: 'postgresql', tone: 'c', detail: 'initech · …' },
    ],
    groups: [
        { id: 'regionUS', kind: 'region', label: 'US', tag: 'Provider A', icon: 'americas', members: ['lbUS', 'amUS1', 'amUS2', 'mUS', 'tUS'] },
        {
            id: 'regionEU', kind: 'region', label: 'EU', tag: 'Provider B', icon: 'europe',
            members: ['lbEU', 'amEU1', 'amEU2', 'mEU', 'redis', 'tEU'],
        },
        { id: 'regionAS', kind: 'region', label: 'Asia', tag: 'Provider C', icon: 'asia', members: ['lbAS', 'amAS1', 'amAS2', 'mAS', 'tAS'] },
    ],
    links: [
        ...REGIONS.flatMap(region => [
            [`users${region}`, 'dns', 'dashed'],
            [`users${region}`, `lb${region}`, 'tls'],
            [`lb${region}`, `am${region}1`],
            [`lb${region}`, `am${region}2`],
        ] as [string, string, ('dashed' | 'tls')?][]),
        // Each server : the tenant databases and the MongoDB member of its region, Redis and the primary of the home region
        ...SERVERS.flatMap(id => {
            const region = id.slice(2, 4) as Region;
            const links: [string, string][] = [[id, `t${region}`], [id, 'redis'], [id, 'mEU']];
            if (region !== 'EU') links.push([id, `m${region}`]);
            return links;
        }),
        ['mEU', 'mUS', 'tunnel'],
        ['mEU', 'mAS', 'tunnel'],
    ],
    layouts: {
        wide: {
            w: 1680,
            h: 640,
            at: {
                dns: [840, 34, 170],
                usersUS: [300, 118], usersEU: [840, 118], usersAS: [1380, 118],
                lbUS: [300, 230, 180], lbEU: [840, 230, 180], lbAS: [1380, 230, 180],
                amUS1: [185, 360], amUS2: [415, 360],
                amEU1: [725, 360], amEU2: [955, 360],
                amAS1: [1265, 360], amAS2: [1495, 360],
                mUS: [185, 540, 150], tUS: [415, 540, 150],
                mEU: [660, 540, 140], redis: [840, 540, 140], tEU: [1020, 540, 140],
                mAS: [1265, 540, 150], tAS: [1495, 540, 150],
            },
            // One bus under the servers of every region
            lanes: Object.fromEntries(SERVERS.flatMap(id => {
                const region = id.slice(2, 4);
                return [`t${region}`, 'redis', 'mEU', `m${region}`].map(to => [`${id}>${to}`, 452]);
            })),
            ports: { 'mEU>mUS': [-20, 0], 'mEU>mAS': [20, 0] },
            // The private backbone, under the regions
            vias: { 'mEU>mUS': [[640, 606], [185, 606]], 'mEU>mAS': [[680, 606], [1265, 606]] },
        },
        tall: {
            w: 480,
            h: 630,
            at: {
                dns: [240, 26, 150],
                usersEU: [120, 92], usersAS: [360, 92],
                lbEU: [120, 196, 176], lbAS: [360, 196, 176],
                amEU1: [120, 310], amAS1: [360, 310],
                tEU: [100, 450, 130], tAS: [380, 450, 140],
                redis: [120, 560, 150],
            },
            ports: { 'amEU1>tEU': [-20, 0], 'amAS1>tAS': [20, 0], 'amEU1>redis': [60, 60] },
            // From Singapore to Redis, down the gap between the regions
            vias: { 'amAS1>redis': [[240, 310], [240, 560]] },
        },
    },
    traffic: [{ rate: 3.6, spawn }],
    steps: [
        {
            label: 'The platform',
            icon: 'fa-globe',
            title: 'One platform: three regions, three providers.',
            text: 'Users reach the nearest region, customers keep their data at home, and one API Maker serves them all.',
            detail: 'This is where the other architectures lead: API Maker on plain VPS of three providers, one region per continent, '
                + 'each with a pair of Caddy load balancers and API servers run by systemd. Tenant databases stay in the region of their '
                + 'customers, and the regions share one API Maker DB and one Redis through a private backbone.',
            duration: 7,
            stillAt: 4.6,
            cues: [{ at: 0.2, run: e => e.log('3 regions · 3 providers · 6 API servers · 1 set of APIs', 'info') }],
        },
        {
            label: 'Nearest region',
            icon: 'fa-earth-americas',
            title: 'Every user is served nearby.',
            text: 'GeoDNS answers with the closest region, so HTTPS calls and secure WebSockets stay a few milliseconds from every user.',
            detail: 'GeoDNS sends each user to the Caddy load balancers of the nearest region: TLS ends there, close to the user, and '
                + 'the API servers answer the HTTP calls and hold the WebSockets. Every region serves the same APIs from the same '
                + 'API Maker DB, so it does not matter which one a user lands on.',
            duration: 6.5,
            stillAt: 1.3,
            focus: ['usersUS', 'usersEU', 'usersAS', 'dns', 'lbUS', 'lbEU', 'lbAS'],
            cues: [
                { at: 0.4, run: roundTrips },
                { at: 0.5, run: e => e.log('api.example.com → New York, Frankfurt or Singapore, by location', 'info') },
                { at: 3.6, run: roundTrips },
            ],
        },
        {
            label: 'Data residency',
            icon: 'fa-building',
            title: 'Customer data stays in its region.',
            text: 'Each tenant database lives where its customer is: acme in Frankfurt, globex in New York, initech in Singapore.',
            detail: 'The multi-tenant instance finds each tenant\'s connection string in the tenants table, and each tenant database '
                + 'runs in the region of its customer. Data residency rules are met by where the databases run, while one set of '
                + 'APIs, schemas and custom code serves every customer.',
            duration: 7,
            stillAt: 4.8,
            mode: 'tenants',
            focus: ['tUS', 'tEU', 'tAS'],
            cues: [{ at: 0.3, run: e => e.log('GET /api/gen/saas/crm::acme/crm/orders → tenant DBs in Frankfurt', 'info') }],
        },
        {
            label: 'Shared state',
            icon: 'fa-tower-broadcast',
            title: 'One Redis and one API Maker DB for the world.',
            text: 'An order in Singapore raises an event: it goes through Redis in Frankfurt to the WebSockets of every region.',
            detail: 'The home region runs API Maker DB, the MongoDB primary and a Redis Cluster for every region, reached through '
                + 'encrypted tunnels between the providers. An event raised in Singapore reaches WebSocket clients in New York and '
                + 'Frankfurt, and a write anywhere clears the cached responses everywhere.',
            duration: 8,
            stillAt: 4.6,
            traffic: 0.6,
            focus: ['redis', 'mEU', 'amUS1', 'amEU1', 'amAS1', 'usersUS', 'usersEU', 'usersAS'],
            cues: [
                { at: 0.3, run: e => {
                    orderEvent(e);
                    e.log('POST …/orders in Singapore · event "order-created" · through Redis in Frankfurt', 'event');
                } },
                { at: 4, run: orderEvent },
            ],
        },
        {
            label: 'One release',
            icon: 'fa-code-branch',
            title: 'One release reaches every region.',
            text: 'A git pull on one server writes the changes to API Maker DB, and a cluster event reloads every server of every region.',
            detail: 'Releases come from your Git repository, after DEV, QA and UAT. The pull runs on any one production server: the '
                + 'changes land in API Maker DB, and a cluster event through Redis makes every server, in every region, reload '
                + 'them within seconds.',
            duration: 7,
            stillAt: 3.1,
            focus: SERVERS.concat(['redis', 'mEU']),
            cues: [
                { at: 0.4, run: release },
                { at: 4.2, run: e => e.log('every server of every region on the new release', 'ok') },
            ],
        },
        {
            label: 'Peak season',
            icon: 'fa-arrow-trend-up',
            title: 'Peak season: more cores, more capacity.',
            text: 'Traffic doubles. Each region resizes its servers to 8 cores, one at a time: API Maker uses every new core.',
            detail: 'Each region scales on its own: resize its VPS and restart them one at a time, and the one process of API Maker '
                + 'uses every core, or add servers behind its load balancers. In our benchmark, six 8-core servers answer about '
                + `${about(6 * capacity(8))} requests per second.`,
            duration: 8,
            stillAt: 6.4,
            traffic: 2,
            focus: SERVERS,
            cues: [
                { at: 0.6, run: e => resize(e, 'US') },
                { at: 2.2, run: e => resize(e, 'EU') },
                { at: 3.8, run: e => resize(e, 'AS') },
            ],
        },
    ],
    metrics: [
        { label: 'Regions', unit: 'on 3 providers', initial: '3', value: e => String(e.count(REGIONS.map(region => `lb${region}`))) },
        { label: 'Threads', unit: 'CPU cores', initial: '24', value: e => String(e.threads(SERVERS)) },
        { label: 'Events', unit: 'pushed', initial: '0', value: e => e.counter('events').toLocaleString('en-US') },
        { label: 'Capacity', unit: 'req/s', initial: rpsText(6 * capacity(4)), value: e => formatRps(e.capacity(SERVERS)) },
    ],
    legend: ['req', 'res', 'cache', 'write', 'event', ['sync', 'Replication · reloads'], ['a', 'Tenant acme'], ['b', 'Tenant globex'], ['c', 'Tenant initech']],
};
