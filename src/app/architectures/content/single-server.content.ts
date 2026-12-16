import { ArchInfo } from '../architecture.types';
import { about, capacity, capacityText, rpsText } from '../../shared/benchmark';
import { V_INSTALL_ON_UBUNTU } from '../../videos/data/videos/install-on-ubuntu';
import { V_LAUNCHPAD_CLOUD_MODE } from '../../videos/data/videos/launchpad-cloud-mode';

export const SINGLE_SERVER_INFO: ArchInfo = {
    slug: 'single-server',
    level: 1,
    name: 'All-in-one server',
    tagline: 'API Maker, its MongoDB, Redis and your database on a single VPS.',
    summary: 'The fastest way to production: one Ubuntu VPS from any provider runs everything. API Maker Launchpad sets it all '
        + 'up over SSH, with Caddy for HTTPS and systemd to keep API Maker running: every feature of API Maker, at the lowest possible cost.',
    icon: 'fa-server',
    servers: '1 VPS',
    capacity: capacityText(1, 4),
    bestFor: ['MVPs and prototypes', 'Internal tools', 'DEV and QA environments', 'Small production apps'],
    metaTitle: 'API Maker on a Single Server – All-in-One VPS Architecture',
    metaDescription: 'Run API Maker, MongoDB, Redis and your database on one VPS, installed by Launchpad with Caddy and systemd. Server sizes, ports, .env and Caddyfile.',
    traits: { scaleOut: false, noSpof: false, dataTier: false, nearUsers: false, multiCloud: false, isolation: false },
    benefits: [
        {
            icon: 'fa-coins',
            title: 'Lowest cost',
            text: `One VPS from any provider. In our benchmark a 4 vCPU server answered ${rpsText(capacity(4))} requests per second.`,
        },
        {
            icon: 'fa-rocket',
            title: 'Live in minutes',
            text: 'API Maker Launchpad sets up Docker, MongoDB, Redis, API Maker under systemd and Caddy with free HTTPS certificates.',
        },
        {
            icon: 'fa-layer-group',
            title: 'Every feature included',
            text: 'Generated and custom APIs, schedulers, WebSockets, caching, Git deployment and logs: nothing is left out.',
        },
        {
            icon: 'fa-gauge-high',
            title: 'Fast by default',
            text: 'No network between API Maker and its databases: every query and cache read stays inside the machine.',
        },
        {
            icon: 'fa-code-branch',
            title: 'Ready for Git',
            text: 'Perfect for DEV and QA: the same Git branches later deploy to the bigger architectures with a pull.',
        },
        {
            icon: 'fa-arrow-trend-up',
            title: 'Easy to outgrow',
            text: 'Moving the databases out or adding servers later only changes connection strings in .env. Your APIs stay the same.',
        },
    ],
    serverRoles: [
        {
            role: 'All-in-one VPS',
            count: '×1',
            icon: 'fa-server',
            cpu: '2 – 4 vCPU',
            ram: '4 – 8 GB',
            disk: '40 – 80 GB SSD',
            runs: [
                'Caddy: HTTPS, WSS and the admin panel, certificates from Let\'s Encrypt',
                'API Maker, one Rust program run by systemd, on every CPU core',
                'Docker: sandbox containers of custom code',
                'MongoDB replica set: api_maker_db, api_maker_logs',
                'Redis 7: internal and cache',
                'Your database: PostgreSQL, MySQL, MongoDB…',
            ],
            ports: [
                '443: Caddy, HTTPS and WSS',
                '80: Caddy, certificates and the redirect to HTTPS',
                '38246 (APIs and WebSockets) and 4626 (admin panel): API Maker, closed to the internet, Caddy reaches them on 127.0.0.1',
            ],
            note: 'Minimum: 1 vCPU, 1 GB RAM with 2 GB swap, 20 GB storage, Ubuntu 24.04 LTS or 26.04 LTS.',
        },
    ],
    snippets: [
        {
            title: 'Settings of the server',
            file: '.env',
            code: [
                'am__serverName="primary"',
                'am__port="38246"   # the APIs and the WebSockets, on one port',
                '',
                '# The admin panel, served by API Maker itself',
                'am__adminPanel__folder="/root/projects/api_maker/current/admin-panel"',
                'am__adminPanel__port="4626"',
                '',
                '# API Maker\'s own MongoDB, and its logs: on this server',
                'am__mongo_db_connection="mongodb://mongo_user:***@127.0.0.1:38248/api_maker_db?authSource=admin&replicaSet=rs0&directConnection=true"',
                'am__logs__mongo_db_connection_logs="mongodb://mongo_user:***@127.0.0.1:38248/api_maker_logs?authSource=admin&replicaSet=rs0&directConnection=true"',
                '',
                '# One Redis for internal use and for the cache',
                'am__redisInternal=\'{"nodes": [{port: 7479, host: "127.0.0.1", pass: "***"}]}\'',
                'am__redisExternal=\'{"nodes": [{port: 7479, host: "127.0.0.1", pass: "***"}], redisValueExpireInSeconds: 7200}\'',
            ].join('\n'),
        },
        {
            title: 'Caddy in front: HTTPS and WSS for API Maker',
            file: 'Caddyfile',
            lang: 'text',
            code: [
                '{',
                '    admin off',
                '}',
                '',
                'api.example.com {                  # HTTPS for the APIs',
                '    reverse_proxy 127.0.0.1:38246',
                '}',
                '',
                'ws.example.com {                   # WSS for the WebSockets: the same port',
                '    reverse_proxy 127.0.0.1:38246',
                '}',
                '',
                'admin.example.com {                # the admin panel, served by API Maker',
                '    reverse_proxy 127.0.0.1:4626',
                '}',
            ].join('\n'),
            note: 'API Maker Launchpad sets Caddy up with your domains: this is what it does, as a Caddyfile. API Maker has no TLS of its own: Caddy gets the certificates of these domains from '
                + 'Let\'s Encrypt and renews them by itself. Without SSL, it serves the APIs on port 8080, WebSockets on 8081 and the '
                + 'admin panel on 80, over plain HTTP.',
        },
        {
            title: 'systemd keeps API Maker running',
            file: 'terminal',
            code: [
                'systemctl status api_maker_be       # active (running), since when, its one process',
                'tail -f ~/logs/api_maker_be.txt     # what API Maker prints',
                'systemctl restart api_maker_be',
                'systemctl is-enabled api_maker_be   # enabled at install: back after every reboot',
            ].join('\n'),
            note: 'systemd starts API Maker again, a second later, if its process stops. API Maker is one process: it has no workers to watch.',
        },
    ],
    tradeoffs: [
        'A single point of failure: when the VPS stops, every app stops. Keep snapshots of the VPS and dumps of the databases on another machine.',
        'API Maker, the sandboxes and the databases share the same CPU, memory and disk.',
        'It grows up only: a bigger VPS means a short restart while it is resized.',
    ],
    next: { slug: 'separate-database', why: 'Your database needs its own CPU, memory and disk.' },
    videos: [V_INSTALL_ON_UBUNTU, V_LAUNCHPAD_CLOUD_MODE],
    faqs: [
        {
            q: 'Is a single server enough for production?',
            a: `For many apps, yes. In our benchmark (Linode, shared CPU, get all on MongoDB, 10 rows of 10 columns, the database on the `
                + `same server) a 4-core VPS answered about ${about(capacity(4))} requests per second and an 8-core one about `
                + `${about(capacity(8))}. Keep backups on another machine, since one server is also one point of failure.`,
        },
        {
            q: 'Does API Maker serve HTTPS and WSS itself?',
            a: 'No. API Maker speaks plain HTTP and WebSocket on one port, 38246. Caddy, set up by API Maker Launchpad, '
                + 'receives every request first: it holds the certificates, from Let\'s Encrypt and renewed by itself, answers the apps '
                + 'over HTTPS and WSS, and passes the traffic to API Maker on the same server.',
        },
        {
            q: 'What happens when the API Maker process stops, or the server reboots?',
            a: 'systemd runs API Maker as the service api_maker_be. It starts it again a second after it stops, and the service '
                + 'is enabled at install, so it also comes back after every reboot.',
        },
        {
            q: 'What is the smallest server API Maker runs on?',
            a: '1 CPU core, 1 GB of RAM with 2 GB of swap and 20 GB of storage, on Ubuntu 24.04 LTS or 26.04 LTS. Give it 4 GB or more when '
                + 'your database runs on the same server.',
        },
        {
            q: 'Can I move to more servers later?',
            a: 'Yes. API Maker keeps your APIs, schemas and settings in its own MongoDB. Move the databases out, or add servers '
                + 'that point to the same MongoDB and Redis: only the connection strings in .env change.',
        },
    ],
};
