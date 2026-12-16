import { DiagramEngine } from '../diagram/diagram.engine';
import { capacity, rpsText } from '../../shared/benchmark';
import { SceneDef } from '../diagram/diagram.types';
import { caddy, count, formatRps } from './scene-kit';

/*
 * Real-time events across servers : WebSocket clients stay connected to one server each, through Caddy, which
 * takes their secure WebSockets (wss) and passes plain WebSockets to the servers. A change made through any
 * server is published in Redis, which delivers it to the servers holding matching subscriptions, and they push
 * it to their clients.
 *
 *   Web app · Mobile app (HTTPS)    Dashboards · Driver apps · Kitchen screens (WSS)
 *                  └──── Caddy : TLS · load balancer ────┘
 *          Server 1        Server 2        Server 3
 *                Redis : pub/sub       Your database
 */

const SERVERS = ['am1', 'am2', 'am3'];
const SOCKETS = ['ws1', 'ws2', 'ws3'];

// The server each group of WebSocket clients is connected to, until it moves
function serverOf(e: DiagramEngine, client: string): string {
    return (e.vars[client] as string | undefined) ?? `am${client.slice(2)}`;
}

function spawn(e: DiagramEngine): void {
    if (!e.up('lb')) return;
    const client = e.weighted(['web', 'mobile'], [0.55, 0.45]);
    if (!client) return;
    const pick = () => e.pick(SERVERS);
    if (e.mode && e.chance(0.3)) {
        // A change : once written, it is published to the subscribers
        e.send([client, 'lb', pick, 'pg'], {
            tone: 'write',
            onHop: (_, node, path) => {
                if (node === 'pg') publish(e, path[2], e.mode === 'filter' ? ['ws1', 'ws3'] : SOCKETS);
            },
        });
        return;
    }
    e.send([client, 'lb', pick, 'pg']);
}

// From the server that made the change, through Redis, to the servers holding the subscriptions, to the clients
function publish(e: DiagramEngine, from: string, clients: string[]): void {
    e.send([from, 'redis'], {
        tone: 'event',
        back: null,
        onEnd: () => clients.filter(ws => e.has(ws) && e.up(ws)).forEach(ws => {
            const server = serverOf(e, ws);
            if (!e.up(server) || !e.has(server)) return;
            e.send(['redis', server, 'lb', ws], { tone: 'event', back: null, onEnd: () => e.bump('events') });
        }),
    });
}

// A group of clients registers its subscriptions, kept in Redis where every server finds them
function subscribe(e: DiagramEngine, ws: string): void {
    const server = serverOf(e, ws);
    if (!e.has(ws) || !e.up(server)) return;
    e.send([ws, 'lb', server, 'redis'], { tone: 'event', back: null, size: 0.8 });
}

export const REALTIME_WEBSOCKETS: SceneDef = {
    id: 'realtime-websockets',
    aria: 'Diagram of real-time events with API Maker on several servers. Web and mobile apps send HTTPS requests to Caddy, and '
        + 'dashboards, driver apps and kitchen screens keep secure WebSockets open to it. Caddy holds the certificates and passes '
        + 'plain HTTP and WebSocket to three API Maker servers, each run by systemd, where each WebSocket stays. A change made through '
        + 'any server is published in Redis and pushed to the subscribed clients of every server.',
    nodes: [
        { id: 'web', kind: 'client', label: 'Web app', icon: 'web' },
        { id: 'mobile', kind: 'client', label: 'Mobile app', icon: 'mobile' },
        { id: 'ws1', kind: 'client', label: 'Dashboards', icon: 'dashboard', tone: 'event' },
        { id: 'ws2', kind: 'client', label: 'Driver apps', icon: 'truck', tone: 'event' },
        { id: 'ws3', kind: 'client', label: 'Kitchen screens', icon: 'desktop', tone: 'event' },
        caddy('lb', 'TLS · load balancer', { detail: 'api. and ws.example.com' }),
        { id: 'am1', kind: 'am', label: 'API Maker', threads: 4, role: 'v4.0', sub: ':38246 · APIs + ws' },
        { id: 'am2', kind: 'am', label: 'API Maker', threads: 4, role: 'v4.0', sub: ':38246 · APIs + ws' },
        { id: 'am3', kind: 'am', label: 'API Maker', threads: 4, role: 'v4.0', sub: ':38246 · APIs + ws' },
        { id: 'redis', kind: 'store', label: 'Redis internal', sub: 'pub/sub · subscriptions', logo: 'redis', detail: 'a key per subscription' },
        { id: 'pg', kind: 'store', label: 'Your database', sub: 'PostgreSQL', logo: 'postgresql' },
    ],
    groups: [
        { id: 'vps1', kind: 'vps', label: 'Server 1', sub: '4 vCPU · 8 GB', members: ['am1'] },
        { id: 'vps2', kind: 'vps', label: 'Server 2', sub: '4 vCPU · 8 GB', members: ['am2'] },
        { id: 'vps3', kind: 'vps', label: 'Server 3', sub: '4 vCPU · 8 GB', members: ['am3'] },
        { id: 'cache', kind: 'vps', label: 'Redis', sub: '2 vCPU · 8 GB', members: ['redis'] },
        { id: 'data', kind: 'vps', label: 'Database', sub: '8 vCPU · 32 GB', members: ['pg'] },
    ],
    links: [
        ['web', 'lb', 'https'],
        ['mobile', 'lb', 'https'],
        ['ws1', 'lb', 'wss'],
        ['ws2', 'lb', 'wss'],
        ['ws3', 'lb', 'wss'],
        ...SERVERS.map(id => ['lb', id] as [string, string]),
        ...SERVERS.flatMap(id => [[id, 'redis'], [id, 'pg']] as [string, string][]),
    ],
    layouts: {
        wide: {
            w: 1160,
            h: 530,
            at: {
                web: [250, 36], mobile: [400, 36],
                ws1: [720, 36], ws2: [870, 36], ws3: [1030, 36],
                lb: [580, 140, 176],
                am1: [250, 300], am2: [580, 300], am3: [910, 300],
                redis: [430, 462, 196], pg: [730, 462],
            },
            // Requests come in on the left of the load balancer, WebSockets on the right
            ports: { 'web>lb': [0, -30], 'mobile>lb': [0, -30], 'ws1>lb': [0, 30], 'ws2>lb': [0, 30], 'ws3>lb': [0, 30] },
            lanes: Object.fromEntries(SERVERS.flatMap(id => [[`${id}>redis`, 392], [`${id}>pg`, 392]])),
        },
        tall: {
            w: 490,
            h: 510,
            at: {
                web: [52, 28], mobile: [165, 28], ws1: [295, 28], ws2: [428, 28],
                lb: [245, 130, 176],
                am1: [130, 280], am2: [360, 280],
                redis: [130, 452, 190], pg: [360, 452],
            },
            ports: { 'web>lb': [0, -30], 'mobile>lb': [0, -30], 'ws1>lb': [0, 30], 'ws2>lb': [0, 30] },
            lanes: { 'am1>pg': 382, 'am2>redis': 382 },
        },
    },
    traffic: [{ rate: 2.4, spawn }],
    steps: [
        {
            label: 'Subscribe',
            icon: 'fa-plug',
            title: 'Clients subscribe once, on any server.',
            text: 'Dashboards, driver apps and screens open a secure WebSocket to Caddy, which passes it to a server. Their subscriptions are kept in Redis.',
            detail: 'A frontend or a device opens a WebSocket to wss://ws.example.com. Caddy holds the certificate and passes the '
                + 'connection, as a plain WebSocket, to port 38246 of one server, where it stays. The client registers the events it '
                + 'wants: calls of an API, like the insert of orders, with conditions on the response, or custom events. Every '
                + 'subscription becomes a key in the internal Redis, which is how the other servers find it.',
            duration: 6,
            stillAt: 1.3,
            focus: ['ws1', 'ws2', 'ws3', 'redis'],
            cues: [
                { at: 0.3, run: e => {
                    subscribe(e, 'ws1');
                    e.log('ws · Dashboards · REGISTER GEN_POST_BULK_INSERT · orders', 'event');
                } },
                { at: 1.3, run: e => {
                    subscribe(e, 'ws2');
                    e.log('ws · Driver apps · REGISTER GEN_PUT_UPDATE_BY_ID · orders · status = "ready"', 'event');
                } },
                { at: 2.3, run: e => {
                    subscribe(e, 'ws3');
                    e.log('ws · Kitchen screens · REGISTER GEN_POST_BULK_INSERT · orders · store = "42"', 'event');
                } },
            ],
        },
        {
            label: 'Write',
            icon: 'fa-pen',
            title: 'A change arrives on any server.',
            text: 'A new order comes through Caddy and lands on server 1. Its clients are on other servers too.',
            detail: 'Requests keep flowing through Caddy to the least busy server. A new order may be written by server 1 while '
                + 'the dashboards that want to see it are connected to server 2 or 3. No server needs to know where the '
                + 'subscribers are.',
            duration: 5,
            stillAt: 1.2,
            focus: ['web', 'mobile', 'vps1', 'pg'],
            cues: [{ at: 0.3, run: e => {
                e.send(['mobile', 'lb', 'am1', 'pg'], { tone: 'write' });
                e.log('POST /api/gen/shop/pg/public/orders · written by server 1', 'write');
            } }],
        },
        {
            label: 'Fan-out',
            icon: 'fa-tower-broadcast',
            title: 'Redis delivers it to every server.',
            text: 'The server that wrote the order publishes the event. Redis delivers it to the servers holding subscriptions, which push it.',
            detail: 'The call is published as an event in the internal Redis. Redis delivers it to every server that registered a matching '
                + 'subscription, and each one pushes it down the WebSockets it holds, through Caddy. A dashboard '
                + 'connected to server 3 sees an order written by server 1 within milliseconds.',
            duration: 6.5,
            stillAt: 1.6,
            mode: 'all',
            focus: ['redis', 'vps1', 'vps2', 'vps3', 'ws1', 'ws2', 'ws3'],
            cues: [
                { at: 0.3, run: e => {
                    e.send(['mobile', 'lb', 'am1', 'pg'], { tone: 'write', onHop: (_, node) => {
                        if (node === 'pg') publish(e, 'am1', SOCKETS);
                    } });
                    e.log('orders.insert · published by server 1 · delivered by servers 1, 2 and 3', 'event');
                } },
            ],
        },
        {
            label: 'Filters',
            icon: 'fa-filter',
            title: 'Only the subscribers who asked for it.',
            text: 'A change for store 17 reaches the dashboards and the kitchen screens that subscribed to it, not the driver apps.',
            detail: 'Subscriptions carry conditions on the response and a list of fields to send. An event only goes where a condition '
                + 'matches, so servers without matching subscribers receive nothing, and clients only get the fields they asked '
                + 'for. Access is checked when the client subscribes, with the token of the right auth provider.',
            duration: 6.5,
            stillAt: 1.6,
            mode: 'filter',
            focus: ['redis', 'ws1', 'ws3'],
            cues: [
                { at: 0.3, run: e => {
                    e.send(['web', 'lb', 'am2', 'pg'], { tone: 'write', onHop: (_, node) => {
                        if (node === 'pg') publish(e, 'am2', ['ws1', 'ws3']);
                    } });
                    e.log('orders.insert where store = "17" · 2 of 3 groups subscribed · select: id, total', 'event');
                } },
            ],
        },
        {
            label: 'Custom events',
            icon: 'fa-code',
            title: 'Your code emits events too.',
            text: 'A custom API receives the location of a driver and emits a custom event: the dashboards follow the driver live.',
            detail: 'Besides database changes, custom code can emit WebSocket events of your own, like the position of a driver or '
                + 'the progress of a job. They travel the same way: through Redis, to every server holding a subscriber, with the '
                + 'same conditions and access checks.',
            duration: 6.5,
            stillAt: 1.5,
            focus: ['ws1', 'ws2', 'redis'],
            cues: [0.3, 2.6, 4.8].map(at => ({
                at,
                run: (e: DiagramEngine) => {
                    const server = serverOf(e, 'ws2');
                    e.send(['ws2', 'lb', server], {
                        tone: 'write',
                        back: null,
                        code: true,
                        onEnd: () => e.send([server, 'redis'], {
                            tone: 'event',
                            back: null,
                            onEnd: () => {
                                const target = serverOf(e, 'ws1');
                                e.send(['redis', target, 'lb', 'ws1'], { tone: 'event', back: null, onEnd: () => e.bump('events') });
                            },
                        }),
                    });
                    if (at === 0.3) e.log('custom API "driver-location" · emits driver.location · to the dashboards', 'event');
                },
            })),
        },
        {
            label: 'Server lost',
            icon: 'fa-heart-crack',
            title: 'A server stops, its clients move.',
            text: 'Server 2 stops. Its driver apps reconnect through Caddy to server 1, subscribe again, and events flow on.',
            detail: 'When a server stops, the WebSockets it held close. The clients reconnect to wss://ws.example.com, Caddy sends '
                + 'them to a healthy server, and they register their subscriptions again. Events raised anywhere reach them through '
                + 'their new server.',
            duration: 7.5,
            stillAt: 5.4,
            mode: 'all',
            focus: ['vps2', 'ws2', 'vps1'],
            cues: [
                { at: 0.4, run: e => {
                    e.fail('vps2');
                    e.toast('ws2', 'reconnecting', 'warn', 1.6);
                    e.log('server 2 stopped · the WebSockets of the driver apps closed', 'bad');
                } },
                { at: 1.8, run: e => {
                    e.vars['ws2'] = 'am1';
                    subscribe(e, 'ws2');
                    e.log('driver apps reconnected through server 1 · subscriptions registered again', 'ok');
                } },
                { at: 3.4, run: e => publish(e, 'am1', SOCKETS) },
            ],
        },
    ],
    metrics: [
        { label: 'Servers', unit: 'up', initial: '3/3', value: e => count(e.count(SERVERS), e.total(SERVERS)) },
        { label: 'Events', unit: 'pushed', initial: '0', value: e => e.counter('events').toLocaleString('en-US') },
        { label: 'WebSocket port', unit: 'wss through Caddy', initial: '38246', value: () => '38246' },
        { label: 'Capacity', unit: 'req/s', initial: rpsText(3 * capacity(4)), value: e => formatRps(e.capacity(SERVERS)) },
    ],
    legend: ['req', 'res', 'write', 'event'],
};
