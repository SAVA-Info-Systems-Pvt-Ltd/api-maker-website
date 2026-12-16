import { DiagramEngine } from '../diagram/diagram.engine';
import { capacity, rpsText } from '../../shared/benchmark';
import { SceneDef } from '../diagram/diagram.types';
import { caddy, formatRps } from './scene-kit';

/*
 * Geo-routing : users reach the region nearest to them, for HTTP calls and WebSockets alike.
 * - One address first : every user travels to the servers in Frankfurt.
 * - GeoDNS : the same domain answers with the nearest region, each running its own Caddy and servers. Caddy
 *   takes the HTTPS calls and secure WebSockets of the users near it, so their TLS handshakes stay short.
 * - Your MongoDB has a member in each region : reads stay local, writes go to the primary in the home region, where
 *   API Maker DB and Redis live too. Events go through Redis to the servers of every region.
 * The tall layout keeps Frankfurt and Singapore.
 *
 *                               DNS
 *        US users              EU users              Asia users          HTTPS · WSS
 *     US · New York       EU · Frankfurt (home)    Asia · Singapore
 *     Caddy → server       Caddy → server  Redis     Caddy → server
 *       mongo ◄──────────── mongo PRIMARY ──────────► mongo
 */

type Region = 'US' | 'EU' | 'Asia';

const REGIONS: Region[] = ['US', 'EU', 'Asia'];
const SERVERS = REGIONS.map(region => `am${region}`);
const USERS: Record<Region, string> = { US: 'usersUS', EU: 'usersEU', Asia: 'usersAsia' };
const ROUND_TRIP: Record<Region, string> = { US: '~90 ms', EU: '~12 ms', Asia: '~170 ms' };

// The region serving these users : their own, unless there is one address only or their region is not up. DNS keeps
// answering with a region that went down until its health check fails
function servedBy(e: DiagramEngine, region: Region): Region {
    if (e.vars['single']) return 'EU';
    const lb = `lb${region}`;
    if (e.up(lb)) return region;
    return e.status(lb) === 'down' && !e.vars['rerouted'] ? region : 'EU';
}

function spawn(e: DiagramEngine): void {
    const regions = REGIONS.filter(region => e.has(USERS[region]));
    const users = regions[Math.floor(e.rnd() * regions.length)];
    const client = USERS[users];
    // Now and then an app asks DNS again
    if (e.chance(0.08)) e.send([client, 'dns'], { tone: 'info', back: 'info', size: 0.6 });
    const region = servedBy(e, users);
    const hops = [client, `lb${region}`, `am${region}`];
    const r = e.rnd();
    if (r < (e.mode === 'rw' ? 0.3 : 0.14)) {
        // Writes go to the primary in the home region, which copies them to every region
        e.send([...hops, 'mEU'], {
            tone: 'write',
            onHop: (_, at) => {
                if (at === 'mEU') replicate(e);
            },
        });
    } else if (r < 0.7) {
        const near = `m${region}`;
        e.send([...hops, e.up(near) ? near : 'mEU']);
    } else {
        e.send([...hops, 'redis'], { back: 'cache' });
    }
}

function replicate(e: DiagramEngine): void {
    ['mUS', 'mAsia'].filter(id => e.has(id) && e.up(id)).forEach(id => e.send(['mEU', id], { tone: 'sync', back: null, size: 0.6 }));
}

function asiaRoundTrip(e: DiagramEngine): string {
    if (servedBy(e, 'Asia') === 'EU') return ROUND_TRIP.Asia;
    return e.up('lbAsia') ? '~10 ms' : 'no answer';
}

// Round trips of each group of users, shown over their pill
function roundTrips(e: DiagramEngine): void {
    REGIONS.filter(region => e.has(USERS[region])).forEach(region => {
        const served = servedBy(e, region);
        const far = served !== region;
        e.toast(USERS[region], far ? ROUND_TRIP[region] : '~10 ms', far ? (region === 'Asia' ? 'bad' : 'warn') : 'ok', 1.8);
    });
}

// An order placed in Frankfurt : its event goes through Redis to the servers of every region, and on to their WebSockets
function orderEvent(e: DiagramEngine): void {
    e.send(['usersEU', 'lbEU', 'amEU', 'mEU'], {
        tone: 'write',
        onHop: (_, at) => {
            if (at !== 'mEU') return;
            replicate(e);
            e.send(['amEU', 'redis'], {
                tone: 'event',
                back: null,
                onEnd: () => REGIONS.forEach(users => {
                    const region = servedBy(e, users);
                    if (!e.has(USERS[users]) || !e.up(`am${region}`)) return;
                    e.send(['redis', `am${region}`, `lb${region}`, USERS[users]], {
                        tone: 'event',
                        back: null,
                        onEnd: () => e.bump('events'),
                    });
                }),
            });
        },
    });
}

// One address : the other regions are only dashed places, every user goes to Frankfurt
function oneAddress(e: DiagramEngine): void {
    e.vars['single'] = true;
    e.setAll('regionUS', 'ghost');
    e.setAll('regionAsia', 'ghost');
    e.setSub('dns', 'one address');
    e.showLink('usersUS>lbEU');
    e.showLink('usersAsia>lbEU');
}

export const GEO_ROUTING: SceneDef = {
    id: 'geo-routing',
    aria: 'Diagram of API Maker in three regions: New York, Frankfurt and Singapore. First every user reaches the servers in '
        + 'Frankfurt through one address. Then GeoDNS answers with the nearest region, where Caddy takes the HTTPS calls and '
        + 'secure WebSockets and passes them to API Maker servers run by systemd. Each region reads from its own MongoDB member and '
        + 'writes to the primary in '
        + 'Frankfurt, events reach every region through Redis, and when Singapore fails its users are served from Frankfurt.',
    nodes: [
        { id: 'dns', kind: 'tile', label: 'DNS', sub: 'nearest region', icon: 'globe', tone: 'info', detail: 'api.example.com' },
        { id: 'usersUS', kind: 'client', label: 'US users', icon: 'americas' },
        { id: 'usersEU', kind: 'client', label: 'EU users', icon: 'europe' },
        { id: 'usersAsia', kind: 'client', label: 'Asia users', icon: 'asia' },
        ...REGIONS.map(region => caddy(`lb${region}`, 'TLS · load balancer', { detail: 'certificates of api. and ws.example.com' })),
        ...REGIONS.map(region => ({ id: `am${region}`, kind: 'am' as const, label: 'API Maker', threads: 4, role: 'v4.0', sub: ':38246 · APIs + ws' })),
        { id: 'redis', kind: 'store', label: 'Redis', sub: 'events · cache', logo: 'redis', detail: 'a cluster, shared by every region' },
        { id: 'mUS', kind: 'store', label: 'mongo-us', sub: 'MongoDB', logo: 'mongodb', role: 'SECONDARY', detail: 'your data' },
        { id: 'mEU', kind: 'store', label: 'mongo-eu', sub: 'MongoDB', logo: 'mongodb', role: 'PRIMARY', detail: 'API Maker DB and your data' },
        { id: 'mAsia', kind: 'store', label: 'mongo-asia', sub: 'MongoDB', logo: 'mongodb', role: 'SECONDARY', detail: 'your data' },
    ],
    groups: [
        { id: 'regionUS', kind: 'region', label: 'US', tag: 'New York', icon: 'americas', members: ['lbUS', 'amUS', 'mUS'] },
        { id: 'regionEU', kind: 'region', label: 'EU', tag: 'Frankfurt', icon: 'europe', members: ['lbEU', 'amEU', 'redis', 'mEU'] },
        { id: 'regionAsia', kind: 'region', label: 'Asia', tag: 'Singapore', icon: 'asia', members: ['lbAsia', 'amAsia', 'mAsia'] },
    ],
    links: [
        ...REGIONS.flatMap(region => [
            [USERS[region], 'dns', 'dashed'],
            [USERS[region], `lb${region}`, 'tls'],
            [`lb${region}`, `am${region}`],
            [`am${region}`, `m${region}`],
        ] as [string, string, ('dashed' | 'tls')?][]),
        // One address, and a region that is down : its users go to Frankfurt
        ['usersUS', 'lbEU', 'tls', true],
        ['usersAsia', 'lbEU', 'tls', true],
        // The home region : Redis and the primary, for every region
        ...SERVERS.flatMap(id => (id === 'amEU' ? [[id, 'redis']] : [[id, 'redis'], [id, 'mEU']]) as [string, string][]),
        ['mEU', 'mUS', 'sync'],
        ['mEU', 'mAsia', 'sync'],
    ],
    layouts: {
        wide: {
            w: 1320,
            h: 614,
            at: {
                dns: [660, 30, 160],
                usersUS: [220, 112], usersEU: [660, 112], usersAsia: [1100, 112],
                lbUS: [220, 224, 176], lbEU: [660, 224, 176], lbAsia: [1100, 224, 176],
                amUS: [220, 336], amEU: [660, 336], amAsia: [1100, 336],
                redis: [770, 450, 140],
                mUS: [220, 545, 140], mEU: [600, 545, 140], mAsia: [1100, 545, 140],
            },
            // One bus from the servers of every region to the home region
            lanes: {
                'usersUS>lbEU': 142, 'usersAsia>lbEU': 142,
                ...Object.fromEntries(SERVERS.flatMap(id => [[`${id}>redis`, 402], [`${id}>mEU`, 402]])),
            },
        },
        tall: {
            w: 480,
            h: 606,
            at: {
                dns: [240, 26, 150],
                usersEU: [120, 92], usersAsia: [360, 92],
                lbEU: [120, 196, 176], lbAsia: [360, 196, 176],
                amEU: [120, 310], amAsia: [360, 310],
                redis: [140, 440, 130],
                mEU: [115, 540, 140], mAsia: [360, 540, 140],
            },
            lanes: { 'usersAsia>lbEU': 124 },
            ports: {
                'amEU>mEU': [-58, -53], 'amEU>redis': [20, 0],
                'amAsia>mEU': [0, -10], 'mEU>mAsia': [10, 10],
            },
            // From Singapore to the home region, down the gap between the regions
            vias: {
                'amAsia>redis': [[240, 310], [240, 440]],
                'amAsia>mEU': [[240, 310], [240, 530]],
            },
        },
    },
    traffic: [{ rate: 3.2, spawn }],
    steps: [
        {
            label: 'One address',
            icon: 'fa-location-dot',
            title: 'One address: every request travels to Frankfurt.',
            text: 'HTTP calls and WebSockets of every user go straight to Caddy and the servers in Frankfurt. Simple, and fast for users nearby.',
            detail: 'The simplest setup serves everyone from one place: one address, where Caddy takes every HTTPS call and secure '
                + 'WebSocket and the servers behind it answer every request and hold every WebSocket. Users near Frankfurt get '
                + 'answers in a few milliseconds, but a user in Singapore waits about 170 ms for every round trip, and the TLS '
                + 'handshake of a new connection needs several of them.',
            duration: 6.5,
            stillAt: 1.2,
            enter: oneAddress,
            cues: [
                { at: 0.5, run: roundTrips },
                { at: 0.6, run: e => e.log('api.example.com → 198.51.100.10 · Frankfurt, for everyone', 'info') },
                { at: 3.4, run: roundTrips },
            ],
        },
        {
            label: 'GeoDNS',
            icon: 'fa-earth-americas',
            title: 'GeoDNS: every user reaches the nearest region.',
            text: 'The same api.example.com answers with the closest region. HTTP calls and WebSockets land a few milliseconds away.',
            detail: 'A DNS service with geolocation answers api.example.com with the address of the region nearest to the user. Each '
                + 'region runs its own Caddy, with the certificates of the same domains, and API Maker servers with the same .env, so '
                + 'every region serves every API and accepts every WebSocket, and TLS handshakes happen a few milliseconds from the '
                + 'user. The apps keep the same address.',
            duration: 7,
            stillAt: 3.3,
            enter: oneAddress,
            cues: [
                { at: 0.6, run: e => {
                    e.setAll('regionUS', 'boot');
                    e.setAll('regionAsia', 'boot');
                    e.log('new regions · New York and Singapore · Caddy and the same .env as Frankfurt', 'info');
                } },
                { at: 1.6, run: e => {
                    e.vars['single'] = false;
                    e.hideLink('usersUS>lbEU');
                    e.hideLink('usersAsia>lbEU');
                    e.setSub('dns', 'nearest region');
                    e.pulse('dns', 'ok');
                    e.log('GeoDNS · api.example.com → New York, Frankfurt or Singapore, by location', 'ok');
                } },
                { at: 2.6, run: roundTrips },
                { at: 4.9, run: roundTrips },
            ],
        },
        {
            label: 'Local reads',
            icon: 'fa-book-open',
            title: 'Reads stay local, writes go home.',
            text: 'Each region reads from its own MongoDB member. Writes travel to the primary in Frankfurt and come back as copies.',
            detail: 'Your MongoDB replica set has a member in every region. With readPreference=nearest, the servers of a region read '
                + 'from the member next to them, while writes go to the primary in Frankfurt, the home region, and replicate to every '
                + 'region within moments. API Maker DB and Redis live in the home region.',
            duration: 7,
            stillAt: 4.6,
            mode: 'rw',
            focus: ['mUS', 'mEU', 'mAsia'],
            cues: [{ at: 0.2, run: e => e.log('readPreference=nearest · reads from mongo-asia in Singapore · writes to mongo-eu', 'write') }],
        },
        {
            label: 'Live events',
            icon: 'fa-tower-broadcast',
            title: 'Real-time events reach every region.',
            text: 'A user in Frankfurt places an order. The event goes through Redis to the servers of every region, then down their WebSockets.',
            detail: 'Each user keeps a WebSocket to the servers of their own region. When a call raises an event, it is published '
                + 'through Redis, which every API Maker server of every region listens to, and each server pushes it to its own '
                + 'subscribers. A client in Singapore hears about an order placed in Frankfurt within a fraction of a second.',
            duration: 7.5,
            stillAt: 3.9,
            traffic: 0.6,
            focus: ['redis', 'amUS', 'amEU', 'amAsia', 'usersUS', 'usersEU', 'usersAsia'],
            cues: [
                { at: 0.3, run: e => {
                    orderEvent(e);
                    e.log('POST …/orders in Frankfurt · event "order-created" · every region notified', 'event');
                } },
                { at: 3.3, run: orderEvent },
                { at: 5.6, run: orderEvent },
            ],
        },
        {
            label: 'Region down',
            icon: 'fa-plug-circle-xmark',
            title: 'A region fails, its users move to the next one.',
            text: 'Singapore goes down. GeoDNS sends Asian users to Frankfurt: slower, but served. Their WebSockets reconnect there.',
            detail: 'GeoDNS checks every region. When Singapore stops answering, its users get the address of the next region, '
                + 'Frankfurt, and their WebSockets reconnect there. Round trips are longer until Singapore is back, but nothing is '
                + 'lost: the data lives in the replica set and every region serves every API.',
            duration: 7.5,
            stillAt: 5.4,
            focus: ['regionAsia', 'regionEU', 'usersAsia', 'dns'],
            cues: [
                { at: 0.6, run: e => {
                    e.setAll('regionAsia', 'down');
                    e.log('Singapore unreachable · GeoDNS health check failed', 'bad');
                } },
                { at: 1.8, run: e => {
                    e.vars['rerouted'] = true;
                    e.showLink('usersAsia>lbEU');
                    e.setSub('dns', 'Asia → Frankfurt');
                    e.pulse('dns', 'warn');
                    e.log('Asia users → Frankfurt · WebSockets reconnect · ~170 ms round trips until Singapore is back', 'warn');
                } },
                { at: 2.6, run: roundTrips },
                { at: 5, run: roundTrips },
            ],
        },
    ],
    metrics: [
        { label: 'Regions', unit: 'serving', initial: '3/3', value: e => `${e.count(REGIONS.map(r => `lb${r}`))}/${e.total(REGIONS.map(r => `lb${r}`))}` },
        { label: 'Asia users', unit: 'round trip', initial: '~10 ms', value: e => asiaRoundTrip(e) },
        { label: 'Events', unit: 'pushed', initial: '0', value: e => e.counter('events').toLocaleString('en-US') },
        { label: 'Capacity', unit: 'req/s', initial: rpsText(3 * capacity(4)), value: e => formatRps(e.capacity(SERVERS)) },
    ],
    legend: ['req', 'res', 'cache', 'write', 'event', ['sync', 'Replication'], ['info', 'DNS']],
};
