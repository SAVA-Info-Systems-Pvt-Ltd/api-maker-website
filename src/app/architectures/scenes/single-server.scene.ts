import { DiagramEngine } from '../diagram/diagram.engine';
import { capacity, rpsText } from '../../shared/benchmark';
import { SceneDef } from '../diagram/diagram.types';
import { caddy, formatRps, percent } from './scene-kit';

/*
 * All-in-one : Caddy, API Maker, its MongoDB, Redis and your database on one VPS.
 *
 *   Web app · Mobile app · Dashboard     HTTPS and WSS
 *              │
 *   ┌─ VPS ─────────────────────────────┐
 *   │   Caddy: certificates, :443       │
 *   │     │ HTTP and WS :38246          │
 *   │   API Maker, run by systemd       │
 *   │  API Maker DB    Redis    Your DB │
 *   └───────────────────────────────────┘
 */

// Reads, writes and custom code from the apps, through Caddy, served by the only server
function spawn(e: DiagramEngine): void {
    if (!e.up('caddy') || !e.up('am') || !e.up('pg')) return;
    const client = e.weighted(['web', 'mobile'], [0.55, 0.45]);
    if (!client) return;
    const r = e.rnd();
    const codeShare = e.mode === 'code' ? 0.5 : 0.1;
    if (r < codeShare) {
        // Custom API : runs in a sandbox, may read the database too
        e.send(e.chance(0.5) ? [client, 'caddy', 'am'] : [client, 'caddy', 'am', 'pg'], { code: true, work: 0.3 });
        return;
    }
    if (r < codeShare + 0.18) {
        e.send([client, 'caddy', 'am', 'pg'], {
            tone: 'write',
            onHop: (_, node) => {
                if (node !== 'pg') return;
                if (e.mode === 'cache') e.send(['am', 'redis'], { tone: 'write', back: null, size: 0.7 }); // cache of the table reset
                if (e.mode === 'ws' || e.mode === 'cache') pushEvent(e);
            },
        });
        return;
    }
    // Read : from the cache when caching is on and the response is there
    const cached = e.mode === 'cache' && e.chance(0.75);
    e.track('cache', cached ? 1 : 0);
    if (cached) e.send([client, 'caddy', 'am', 'redis'], { back: 'cache' });
    else e.send([client, 'caddy', 'am', 'pg']);
}

// A change of the table : published in Redis, pushed to the dashboard over its WebSocket, through Caddy
function pushEvent(e: DiagramEngine): void {
    if (e.mode !== 'ws') return;
    e.send(['am', 'redis', 'am', 'caddy', 'dash'], { tone: 'event', back: null });
}

// The dashboard registers its subscription : over wss to Caddy, over plain WebSocket to API Maker, kept in Redis
function subscribe(e: DiagramEngine): void {
    e.send(['dash', 'caddy', 'am', 'redis'], { tone: 'event', back: null, size: 0.8 });
}

export const SINGLE_SERVER: SceneDef = {
    id: 'single-server',
    aria: 'Diagram of API Maker on a single VPS. Web and mobile apps call https://api.example.com and a dashboard keeps a '
        + 'secure WebSocket open to wss://ws.example.com. Caddy, on the same VPS, holds the TLS certificates and passes plain HTTP '
        + 'and WebSocket to API Maker on port 38246. systemd runs API Maker and starts it again when it stops. API Maker is one '
        + 'process with a thread on every CPU core, runs your code in sandboxes, and uses its MongoDB, Redis and your database, '
        + 'all on the same server.',
    nodes: [
        { id: 'web', kind: 'client', label: 'Web app', icon: 'web' },
        { id: 'mobile', kind: 'client', label: 'Mobile app', icon: 'mobile' },
        { id: 'dash', kind: 'client', label: 'Dashboard', icon: 'dashboard', tone: 'event' },
        caddy('caddy', 'HTTPS · WSS · :443', { detail: 'Let\'s Encrypt · APIs, WebSockets, panel' }),
        { id: 'am', kind: 'am', label: 'API Maker', threads: 4, role: 'v4.0', sub: ':38246 · APIs + ws', detail: 'systemd: api_maker_be · one process' },
        { id: 'sysdb', kind: 'store', label: 'API Maker DB', sub: 'MongoDB 8', logo: 'mongodb', detail: 'api_maker_db · api_maker_logs' },
        { id: 'redis', kind: 'store', label: 'Redis', sub: 'cache · events', logo: 'redis', detail: 'redisInternal + redisExternal' },
        { id: 'pg', kind: 'store', label: 'Your database', sub: 'PostgreSQL', logo: 'postgresql', detail: 'or MySQL, MariaDB, MongoDB' },
    ],
    groups: [
        {
            id: 'vps', kind: 'vps', label: 'VPS', sub: '4 vCPU · 8 GB', tag: 'Any cloud',
            members: ['caddy', 'am', 'sysdb', 'redis', 'pg'], detail: 'Ubuntu 24.04 · Docker · 80 GB SSD',
        },
    ],
    links: [
        ['web', 'caddy', 'https'],
        ['mobile', 'caddy', 'https'],
        ['dash', 'caddy', 'wss'],
        ['caddy', 'am'],
        ['am', 'sysdb'],
        ['am', 'redis'],
        ['am', 'pg'],
    ],
    layouts: {
        wide: {
            w: 720,
            h: 506,
            at: {
                web: [180, 36], mobile: [360, 36], dash: [540, 36],
                caddy: [360, 156, 196],
                am: [360, 286],
                sysdb: [180, 446], redis: [360, 446], pg: [540, 446],
            },
            ports: { 'web>caddy': [0, -46], 'dash>caddy': [0, 46] },
            lanes: { 'web>caddy': 86, 'dash>caddy': 86 },
        },
        tall: {
            w: 440,
            h: 546,
            at: {
                web: [75, 28], mobile: [215, 28], dash: [362, 28],
                caddy: [215, 150, 190],
                am: [215, 270],
                sysdb: [100, 395], redis: [330, 395], pg: [215, 487],
            },
            ports: { 'web>caddy': [0, -34], 'dash>caddy': [0, 34] },
            lanes: { 'web>caddy': 78, 'dash>caddy': 78 },
        },
    },
    traffic: [{ rate: 2.6, spawn }],
    steps: [
        {
            label: 'Install',
            icon: 'fa-rocket',
            title: 'Launchpad sets it up.',
            text: 'API Maker Launchpad puts MongoDB, Redis, API Maker under systemd and Caddy on a fresh Ubuntu VPS, over SSH. Your database can live on the same server.',
            detail: 'Add a fresh Ubuntu VPS to API Maker Launchpad and deploy. Over SSH it installs Docker, starts MongoDB as a replica set and Redis in '
                + 'containers, then API Maker, one program which systemd runs as the service api_maker_be and starts again after every '
                + 'reboot. Caddy comes last: it gets the TLS certificates of your domains and stands in front of the APIs, the '
                + 'WebSockets and the admin panel. MongoDB runs as a replica set even on one server, '
                + 'because API Maker uses its transactions, e.g. to apply a Git pull all at once.',
            duration: 7,
            stillAt: 5.4,
            focus: ['vps'],
            enter: e => e.setAll('vps', 'ghost'),
            cues: [
                { at: 0.1, run: e => e.log('API Maker Launchpad · deploy to vps-1 over SSH · Ubuntu 24.04', 'info') },
                { at: 0.5, run: e => e.show('vps') },
                { at: 0.9, run: e => bootWith(e, 'sysdb', 'MongoDB replica set started · port 38248', 'ok') },
                { at: 1.6, run: e => bootWith(e, 'redis', 'Redis 7 started', 'ok') },
                { at: 2.3, run: e => bootWith(e, 'am', 'systemctl enable --now api_maker_be · one process, 4 threads · back after every reboot', 'ok') },
                { at: 3.1, run: e => bootWith(e, 'caddy', 'Caddy started · Let\'s Encrypt certificates for api., ws. and admin.example.com', 'ok') },
                { at: 3.9, run: e => bootWith(e, 'pg', 'PostgreSQL connected · ~30 APIs per table generated', 'ok') },
            ],
        },
        {
            label: 'HTTPS & WSS',
            icon: 'fa-lock',
            title: 'Caddy answers HTTPS and WSS.',
            text: 'Apps call https://api.example.com and wss://ws.example.com. Caddy holds the certificates and passes plain HTTP and WebSocket to API Maker.',
            detail: 'API Maker has no TLS of its own: it answers plain HTTP and WebSocket on one port, 38246. Caddy, set up by '
                + 'API Maker Launchpad, listens on ports 443 and 80, gets free certificates for your domains from Let\'s Encrypt and '
                + 'renews them by itself. It passes api.example.com and ws.example.com to 127.0.0.1:38246, and admin.example.com to '
                + 'the admin panel, which API Maker serves on port 4626. The apps need nothing but ports 80 and 443.',
            duration: 7,
            stillAt: 3.4,
            mode: 'ws',
            focus: ['caddy', 'web', 'mobile', 'dash'],
            cues: [
                { at: 0.2, run: e => e.log('https://api.example.com → Caddy · TLS ends here → http://127.0.0.1:38246', 'ok') },
                { at: 1.4, run: e => {
                    e.pulse('caddy', 'ok');
                    e.log('certificates of api., ws. and admin.example.com · Let\'s Encrypt · renewed by Caddy', 'ok');
                } },
                { at: 2.9, run: e => {
                    subscribe(e);
                    e.log('wss://ws.example.com → Caddy → ws://127.0.0.1:38246', 'event');
                } },
            ],
        },
        {
            label: 'APIs',
            icon: 'fa-plug',
            title: 'Every core serves requests.',
            text: 'Caddy passes the calls of the apps to port 38246. API Maker is one process, and its threads use every CPU core.',
            detail: 'Web and mobile apps send their requests to https://api.example.com, and Caddy passes them to port 38246. API Maker '
                + 'is one process with as many threads as the server has cores, and the requests are shared between them. There are '
                + 'no worker processes to start, to size or to balance.',
            duration: 6,
            stillAt: 4,
            focus: ['am', 'caddy', 'web', 'mobile'],
            cues: [{ at: 0.2, run: e => e.log('GET /api/gen/shop/pg/public/orders · 200 · 4 threads busy', 'info') }],
        },
        {
            label: 'Cache',
            icon: 'fa-bolt',
            title: 'Repeat reads skip the database.',
            text: 'Switch caching on and responses come from Redis. A write through API Maker resets the cache of its table.',
            detail: 'Turn on caching for a table, an API or a custom API and API Maker keeps the responses in Redis. The next same '
                + 'request is answered from memory, with the header x-am-data-source: cache. Every insert, update or delete through '
                + 'API Maker resets the cache of its table; a change made in the database directly shows once the key expires '
                + '(redisValueExpireInSeconds).',
            duration: 6.5,
            stillAt: 4.2,
            mode: 'cache',
            focus: ['redis', 'am'],
            cues: [{ at: 0.2, run: e => e.log('caching on · GET …/products · x-am-data-source: cache', 'cache') }],
        },
        {
            label: 'Real-time',
            icon: 'fa-tower-broadcast',
            title: 'Changes are pushed live.',
            text: 'The dashboard keeps a secure WebSocket open, which Caddy passes to port 38246. Every API call that matches its subscription is pushed to it at once.',
            detail: 'Frontends and devices open a WebSocket to wss://ws.example.com: Caddy keeps it open and passes it to port 38246, '
                + 'the port of the APIs. They subscribe to events: calls of an API, like the insert of an order, with conditions on '
                + 'the response, or events of your own custom code. API Maker publishes the event in Redis when it answers the '
                + 'call, and the server holding the WebSocket pushes it to the client. No polling, no extra server.',
            duration: 6.5,
            stillAt: 4.4,
            mode: 'ws',
            focus: ['dash', 'caddy', 'am', 'redis'],
            cues: [
                {
                    at: 0.2,
                    run: e => {
                        // The subscription is kept in Redis, where every server finds it
                        subscribe(e);
                        e.log('ws · REGISTER GEN_POST_BULK_INSERT · orders · status = "paid"', 'event');
                    },
                },
            ],
        },
        {
            label: 'Custom code',
            icon: 'fa-code',
            title: 'Custom code runs sandboxed.',
            text: 'Custom APIs, hooks and schedulers run in Docker sandbox containers, isolated from the server.',
            detail: 'Business logic written in the admin panel (custom APIs, pre and post hooks, schedulers, utility classes), in '
                + 'TypeScript or JavaScript, runs in sandbox containers managed by API Maker, apart '
                + 'from its process: custom code never blocks the generated APIs and cannot reach the files of the server. A '
                + 'server has one sandbox by default, which every thread of the process uses.',
            duration: 6,
            stillAt: 4,
            mode: 'code',
            focus: ['am'],
            cues: [{ at: 0.2, run: e => e.log('POST /api/custom-api/shop/checkout · ran in a sandbox', 'info') }],
        },
        {
            label: 'Always on',
            icon: 'fa-rotate',
            title: 'systemd keeps API Maker running.',
            text: 'The API Maker process stops: systemd starts it again a second later. It also starts it after every reboot of the server.',
            detail: 'API Maker is set up as the systemd service api_maker_be and enabled, so it comes back after '
                + 'every reboot. If the process exits, systemd starts it again a second later. Its output goes to '
                + '~/logs/api_maker_be.txt, rotated past 50 MB. systemctl status and systemctl restart api_maker_be are the commands '
                + 'to know.',
            duration: 6.5,
            stillAt: 1.6,
            focus: ['am'],
            cues: [
                { at: 0.4, run: e => {
                    e.fail('am');
                    e.log('api_maker_be exited · requests in progress are lost', 'bad');
                } },
                { at: 1.2, run: e => {
                    e.boot('am');
                    e.toast('am', 'systemd · restarted', 'ok', 1.8);
                    e.log('systemd started api_maker_be again after 1 s · serving again', 'ok');
                } },
                { at: 3.6, run: e => e.log('systemctl show api_maker_be -p NRestarts · NRestarts=1', 'info') },
            ],
        },
        {
            label: 'Grow',
            icon: 'fa-up-right-and-down-left-from-center',
            title: 'Grow the server when you need to.',
            text: 'Resize the VPS for more cores and API Maker uses them all. When one server is not enough, move to the next architecture.',
            detail: 'More traffic? Resize the VPS: after a short restart, systemd starts API Maker again and its threads use every '
                + 'new core. This is the limit of the architecture: everything shares one machine, and while it restarts '
                + 'nothing answers. The next architectures move the databases out and add servers, without changing a single API.',
            duration: 7.5,
            stillAt: 5.6,
            traffic: 2.2,
            focus: ['vps'],
            cues: [
                { at: 0.3, run: e => e.log('traffic ×2 · 4 cores at 90% CPU', 'warn') },
                { at: 2.6, run: e => {
                    e.setAll('vps', 'boot');
                    e.log('VPS resized to 8 vCPU · 16 GB · restarting', 'warn');
                } },
                { at: 3.6, run: e => {
                    e.setSub('vps', '8 vCPU · 16 GB');
                    e.setThreads('am', 8);
                    e.log('systemd started API Maker at boot · 8 cores · 8 threads', 'ok');
                } },
            ],
        },
    ],
    metrics: [
        { label: 'Servers', unit: 'VPS', initial: '1', value: () => '1' },
        { label: 'Threads', unit: 'CPU cores', initial: '4', value: e => String(e.threads(['am'])) },
        { label: 'Capacity', unit: 'req/s', initial: rpsText(capacity(4)), value: e => formatRps(e.capacity(['am'])) },
        { label: 'Cache hits', unit: 'of reads', initial: '0%', value: e => percent(e.average('cache')) },
    ],
    legend: ['req', 'res', 'cache', 'write', 'event'],
};

function bootWith(e: DiagramEngine, id: string, text: string, tone: 'ok' | 'info'): void {
    e.boot(id);
    e.log(text, tone);
}
