import { ArchInfo } from '../architecture.types';
import { about, capacity, capacityText } from '../../shared/benchmark';
import { V_LAUNCHPAD_CLUSTERS } from '../../videos/data/videos/launchpad-clusters';
import { V_SCALE_OUT } from '../../videos/data/videos/scale-out';

export const LOAD_BALANCED_INFO: ArchInfo = {
    slug: 'load-balanced',
    level: 3,
    name: 'Load-balanced API servers',
    tagline: 'Several identical API Maker servers behind Caddy, which balances the load, sharing one data tier.',
    summary: 'Add capacity by adding servers. Every server runs API Maker with the same .env, so any of them answers any '
        + 'request. Schedulers run once, cache and events are shared through Redis, and one git pull updates them all.',
    icon: 'fa-scale-balanced',
    servers: '7+ VPS',
    capacity: capacityText(3, 8),
    bestFor: ['High traffic', 'Growing SaaS products', 'Restarts without downtime', 'Seasonal peaks'],
    metaTitle: 'Load-Balanced API Maker Servers – Horizontal Scaling',
    metaDescription: 'Scale API Maker horizontally: identical servers behind Caddy, sharing MongoDB and Redis. No sticky sessions, '
        + 'schedulers run once, one git pull deploys all.',
    traits: { scaleOut: true, noSpof: false, dataTier: true, nearUsers: false, multiCloud: false, isolation: false },
    benefits: [
        {
            icon: 'fa-arrows-left-right',
            title: 'Capacity that adds up',
            text: `Each 8-core server adds about ${about(capacity(8))} requests per second in our benchmark. Add or remove one in minutes.`,
        },
        {
            icon: 'fa-shuffle',
            title: 'No sticky sessions',
            text: 'Tokens, the shared Redis and the shared API Maker DB let any server answer any user and any request.',
        },
        {
            icon: 'fa-clock',
            title: 'Schedulers run once',
            text: 'A key in Redis gives each scheduler to one server of the fleet, and another one takes over if it stops.',
        },
        {
            icon: 'fa-bolt',
            title: 'One cache for all',
            text: 'Responses cached through one server are served by all of them, and a write resets them everywhere.',
        },
        {
            icon: 'fa-code-branch',
            title: 'Deploy once',
            text: 'A git pull on any server reaches every server of the fleet through a cluster event.',
        },
        {
            icon: 'fa-chart-line',
            title: 'One view of the fleet',
            text: 'The Servers page lists every server with its version, its settings and its connections, and the Log Explorer has the calls of all of them.',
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
            runs: ['Caddy: HTTPS and WSS, certificates from Let\'s Encrypt', 'Load balancing by least connections', 'Health checks of the API servers on GET /ping'],
            ports: ['443 and 80: from the internet', 'to 38246 of the servers, over the private network'],
        },
        {
            role: 'API servers',
            count: '×3 or more',
            icon: 'fa-server',
            cpu: '8 vCPU',
            ram: '16 GB',
            disk: '40 GB SSD',
            runs: ['API Maker, run by systemd: one process, 8 threads on 8 cores', 'Docker: the sandboxes of custom code', 'The admin panel, served by API Maker on the primary server'],
            ports: ['38246 (APIs and WebSockets) and 4626 (admin panel): from Caddy only'],
        },
        {
            role: 'MongoDB server',
            count: '×1',
            icon: 'fa-leaf',
            cpu: '4 vCPU',
            ram: '8 GB',
            disk: '100 GB NVMe',
            runs: ['API Maker DB and logs, replica set rs0'],
            ports: ['27017: from the API servers only'],
        },
        {
            role: 'Redis server',
            count: '×1',
            icon: 'fa-bolt',
            cpu: '2 vCPU',
            ram: '8 GB',
            disk: '20 GB SSD',
            runs: ['Redis internal: events, locks, WebSocket subscriptions', 'Redis cache: responses of your APIs'],
            ports: ['6379 and 6390: from the API servers only'],
        },
        {
            role: 'Database servers',
            count: '1 per database',
            icon: 'fa-database',
            cpu: '8 vCPU',
            ram: '32 GB',
            disk: '200 GB+ NVMe',
            runs: ['Your databases: PostgreSQL, MySQL, MariaDB or MongoDB'],
            ports: ['From the API servers only'],
        },
    ],
    snippets: [
        {
            title: 'Every API server: the same .env, one name each',
            file: '.env',
            code: [
                'am__serverName="api-2"          # a name per server, shown in the dashboards',
                '',
                '# The same on every server',
                'am__passJWT="***"',
                'am__passDBEncryptDecrypt="***"',
                'am__passCommunication="***"',
                'am__mongo_db_connection="mongodb://api_maker:***@10.0.0.20:27017/api_maker_db?authSource=admin&replicaSet=rs0"',
                'am__redisInternal=\'{"nodes": [{host: "10.0.0.30", port: 6379, pass: "***"}]}\'',
                'am__redisExternal=\'{"nodes": [{host: "10.0.0.30", port: 6390, pass: "***"}]}\'',
            ].join('\n'),
            note: 'The primary server, the first one installed, has two more lines, am__adminPanel__folder and am__adminPanel__port: '
                + 'API Maker serves the admin panel there.',
        },
        {
            title: 'Caddy: HTTPS, WSS and the load balancing',
            file: '/etc/caddy/Caddyfile',
            lang: 'text',
            code: [
                'api.example.com {',
                '    reverse_proxy 10.0.0.11:38246 10.0.0.12:38246 10.0.0.13:38246 {',
                '        lb_policy least_conn',
                '        health_uri /ping',
                '        health_interval 5s',
                '    }',
                '}',
                '',
                'ws.example.com {                   # the WebSockets: the same port of API Maker',
                '    reverse_proxy 10.0.0.11:38246 10.0.0.12:38246 10.0.0.13:38246 {',
                '        lb_policy least_conn',
                '        health_uri /ping',
                '        health_interval 5s',
                '    }',
                '}',
            ].join('\n'),
            note: 'Caddy gets and renews the certificates of both domains, and passes WebSockets through as they are. On a small '
                + 'fleet, the Caddy of the first API server can do this job: list the other servers on its reverse_proxy lines.',
        },
    ],
    tradeoffs: [
        'Caddy and the data servers are still single: the High availability architecture doubles them.',
        'Every server needs the same .env. Give each one its own serverName so it is easy to spot in the dashboards.',
        'A server that restarts lets the requests it was answering finish, for up to 30 seconds, and closes its WebSockets: restart one server at a time.',
    ],
    next: { slug: 'high-availability', why: 'No single server, load balancer or database may take you down.' },
    videos: [V_SCALE_OUT, V_LAUNCHPAD_CLUSTERS],
    faqs: [
        {
            q: 'Do I need sticky sessions?',
            a: 'No. Authentication uses tokens, the cache and the WebSocket subscriptions live in the shared Redis, and the '
                + 'definitions in the shared API Maker DB, so any server can answer any request.',
        },
        {
            q: 'Why Caddy as the load balancer?',
            a: 'It is the same Caddy API Maker Launchpad puts in front of API Maker, which has no TLS of its own. It gets and renews '
                + 'the certificates by itself, passes WebSockets through without extra settings, balances by least connections and '
                + 'takes a failed server out of the pool with health checks on GET /ping.',
        },
        {
            q: 'How many servers can I add?',
            a: 'As many as your data tier can serve. Each server opens its own connections to MongoDB, Redis and your databases, '
                + 'so size those for the whole fleet, or make them clusters as the Resilient architectures show.',
        },
    ],
};
