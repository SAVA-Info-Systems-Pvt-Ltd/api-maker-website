import { ArchInfo } from '../architecture.types';
import { capacityText } from '../../shared/benchmark';
import { WS_CLUSTERS_TEXT, WS_DOCS, WS_PER_CLIENT_KB, WS_REDIS_KB, WS_SPLIT, wsCapacityText, wsClients, wsClientsText, wsServerOf } from '../../shared/websocket-benchmark';
import { V_SCALE_OUT } from '../../videos/data/videos/scale-out';
import { V_WEBSOCKETS } from '../../videos/data/videos/websockets';

export const REALTIME_WEBSOCKETS_INFO: ArchInfo = {
    slug: 'realtime-websockets',
    level: 3,
    name: 'Real-time events across servers',
    tagline: 'WebSocket clients on any server, changes made on any server: Redis connects them.',
    summary: 'Dashboards, apps and devices keep a WebSocket open to whichever server they reached. An API call answered by any '
        + 'server is published in Redis and pushed to every matching subscriber, on every server, within milliseconds.',
    icon: 'fa-tower-broadcast',
    servers: '5+ VPS',
    capacity: capacityText(3, 4),
    clients: wsClientsText(3, 8),
    bestFor: ['Live dashboards', 'Delivery and logistics', 'Chat and notifications', 'IoT and screens'],
    metaTitle: 'Real-Time WebSocket Events Across API Maker Servers',
    metaDescription: 'Push database changes and custom events to WebSocket clients on any API Maker server: Redis pub/sub fan-out, '
        + 'conditions, and surviving a server loss.',
    traits: { scaleOut: true, noSpof: false, dataTier: true, nearUsers: false, multiCloud: false, isolation: false },
    benefits: [
        {
            icon: 'fa-tower-broadcast',
            title: 'Every subscriber, every server',
            text: 'An order written through server 1 reaches dashboards connected to servers 2 and 3 within milliseconds.',
        },
        {
            icon: 'fa-filter',
            title: 'Only what each client asked for',
            text: 'Conditions on the response decide who gets an event, and select sends only the fields a client needs.',
        },
        {
            icon: 'fa-shield-halved',
            title: 'Checked like any API',
            text: 'Clients subscribe with a token of the right auth provider, and your code can accept or refuse each one.',
        },
        {
            icon: 'fa-code',
            title: 'Events of your own',
            text: 'Custom code emits custom WebSocket events, delivered with the same conditions and checks.',
        },
        {
            icon: 'fa-arrows-rotate',
            title: 'Survives a server loss',
            text: 'Clients of a stopped server reconnect to another one and subscribe again. Nothing to configure.',
        },
        {
            icon: 'fa-feather',
            title: 'No extra service',
            text: 'The WebSocket server is part of API Maker, on the same port as its APIs, and Redis is the one you already run.',
        },
    ],
    serverRoles: [
        {
            role: 'Caddy load balancer',
            count: '×1',
            icon: 'fa-lock',
            cpu: '2 vCPU',
            ram: '2 GB',
            disk: '20 GB SSD',
            runs: [
                'Caddy: HTTPS in, plain HTTP to port 38246 of the servers',
                'Secure WebSockets (wss) in, plain WebSockets to the same port',
                'Certificates of api. and ws.example.com, renewed by itself',
            ],
            ports: ['443 and 80: from the internet'],
        },
        {
            role: 'API servers',
            count: '×3 or more',
            icon: 'fa-server',
            cpu: '4 – 8 vCPU',
            ram: '8 – 16 GB',
            disk: '40 GB SSD',
            runs: ['API Maker, run by systemd: HTTP APIs and the WebSocket server, on one port', 'Docker: sandboxes of custom code'],
            ports: ['38246 (APIs and WebSockets) and 4626 (admin panel): from Caddy only'],
            note: `A client which waits costs about ${WS_PER_CLIENT_KB} KB of memory and almost no CPU: a server of ${wsServerOf(8).ramGB} GB held `
                + `${wsClients(wsServerOf(8).clients)} clients, one of ${wsServerOf(16).ramGB} GB ${wsClients(wsServerOf(16).clients)}. Count the servers from `
                + 'the memory, plus one spare. The installer gives API Maker and Caddy open files and room in the firewall from the memory of each server: '
                + 'Caddy holds two connections for every client it passes on.',
        },
        {
            role: 'Redis server',
            count: '×1',
            icon: 'fa-bolt',
            cpu: '2 – 4 vCPU',
            ram: '8 GB',
            disk: '20 GB SSD',
            runs: ['Redis internal: a key per subscription, pub/sub of the events', 'Redis cache: responses of your APIs'],
            ports: ['6379 and 6390: from the API servers only'],
            note: `About ${WS_REDIS_KB} KB of Redis per subscription: 100,000 clients with one subscription each are about ${Math.round(100 * Number(WS_REDIS_KB.split(' ')[0]))} MB.`,
        },
        {
            role: 'Data servers',
            count: '2+',
            icon: 'fa-database',
            cpu: '4 – 8 vCPU',
            ram: '16 – 32 GB',
            disk: '200 GB+ NVMe',
            runs: ['API Maker DB, MongoDB replica set', 'Your databases'],
        },
    ],
    snippets: [
        {
            title: 'A client subscribes to new orders of one store',
            file: 'subscribe.json',
            code: [
                '{',
                '    "objType": "REGISTER",',
                '    "onEvents": [{',
                '        "eventType": "INSTANCES",',
                '        "apiName": "GEN_POST_BULK_INSERT",',
                '        "instance": "shop", "database": "public", "collection": "orders",',
                '        "condition": { "conditionType": "RESPONSE", "criteria": { "store": "42" } },',
                '        "select": { "id": 1, "items": 1, "total": 1 },',
                '        "getEventData": true',
                '    }]',
                '}',
            ].join('\n'),
            note: 'Sent over wss://ws.example.com, through Caddy, with the token of the client. Every insert of an order of store 42, through any server, is pushed to it.',
        },
    ],
    tradeoffs: [
        'Every WebSocket is a long-lived connection: size the servers and Caddy for their number, not only for requests.',
        'Keep the servers under three quarters full: the clients of a server which stops need room on the others, and after a restart they all come back in the same seconds.',
        'The internal Redis carries every event: keep it close to the servers, with enough memory for the subscriptions.',
        'Clients must reconnect on their own when a connection closes: every WebSocket client library can.',
    ],
    next: { slug: 'multi-project', why: 'Several apps or clients should share one platform, each in its own space.' },
    videos: [V_WEBSOCKETS, V_SCALE_OUT],
    faqs: [
        {
            q: 'How many WebSocket clients can this architecture hold?',
            a: `About ${WS_PER_CLIENT_KB} KB of memory per client, so the memory of the API servers decides: ${wsCapacityText(3, 8)}, `
                + `${wsCapacityText(3, 16)}.${WS_CLUSTERS_TEXT ? ` Measured with one Redis for all of them, for the same price: ${WS_CLUSTERS_TEXT}.` : ''} `
                + `The WebSocket benchmarks of the docs give every server size: ${WS_DOCS}/index.html`,
        },
        {
            q: 'One big API server or several small ones?',
            a: 'For the same price they hold about the same number of clients. Several servers lose only their share of the clients when one of them stops'
                + `${WS_SPLIT && WS_SPLIT.droppedOf ? ` (${Math.round((100 * WS_SPLIT.dropped) / WS_SPLIT.droppedOf)} % on ${WS_SPLIT.servers} servers, all back on the others after ${WS_SPLIT.backSeconds} seconds)` : ''}, `
                + 'and can be restarted one at a time. Start with one, split as soon as the clients must not all drop together.',
        },
        {
            q: 'Do WebSockets need sticky sessions?',
            a: 'No. A WebSocket is one long connection, so it stays on the server it reached by itself. Events raised on any other '
                + 'server reach it through Redis.',
        },
        {
            q: 'What can a client subscribe to?',
            a: 'Calls of the generated APIs of your tables, like the insert or the update of orders, with conditions on the response '
                + 'and the fields to receive. Also calls of custom APIs and system APIs, and custom WebSocket '
                + 'events emitted by your code.',
        },
        {
            q: 'How are subscriptions secured?',
            a: 'A client connects with the token of an auth provider and each WebSocket event accepts the tokens of the provider '
                + 'chosen for it. Custom code can also decide, for each client, whether it may subscribe.',
        },
    ],
};
