import { ArchInfo } from '../architecture.types';
import { capacityText } from '../../shared/benchmark';
import { V_LAUNCHPAD_CLOUD_MODE } from '../../videos/data/videos/launchpad-cloud-mode';
import { V_LAUNCHPAD_CLUSTERS } from '../../videos/data/videos/launchpad-clusters';

export const DEDICATED_DATA_TIER_INFO: ArchInfo = {
    slug: 'dedicated-data-tier',
    level: 2,
    name: 'Dedicated data tier',
    tagline: 'A stateless API server, with the MongoDB, logs and Redis of API Maker on servers of their own.',
    summary: 'Everything API Maker keeps moves off the API server: definitions to its MongoDB, cache and events to Redis, '
        + 'logs to their own database. The API server becomes disposable, ready to be rebuilt in minutes or joined by others.',
    icon: 'fa-layer-group',
    servers: '4 VPS',
    capacity: capacityText(1, 4),
    bestFor: ['Production apps', 'Heavy logging', 'Servers rebuilt often', 'The step before scaling out'],
    metaTitle: 'API Maker with a Dedicated Data Tier – Stateless API Servers',
    metaDescription: 'Move the MongoDB, logs and Redis of API Maker to servers of their own and make the API server stateless. '
        + 'Server sizes, .env settings and a live diagram.',
    traits: { scaleOut: false, noSpof: false, dataTier: true, nearUsers: false, multiCloud: false, isolation: false },
    benefits: [
        {
            icon: 'fa-feather',
            title: 'A disposable API server',
            text: 'Nothing lives on it but code: rebuild, resize or move it in minutes with the same .env. Caddy gets its certificates again by itself.',
        },
        {
            icon: 'fa-sliders',
            title: 'Each store sized for its job',
            text: 'MongoDB gets fast disks, Redis gets memory, logs get room to grow: every server is sized for what it does.',
        },
        {
            icon: 'fa-file-lines',
            title: 'Logs out of the way',
            text: 'Every call is logged to a database of its own and trimmed daily, without touching your data.',
        },
        {
            icon: 'fa-bolt',
            title: 'Cache apart from events',
            text: 'Responses live in their own Redis, so evicting cache never touches locks, events or WebSocket subscriptions.',
        },
        {
            icon: 'fa-arrows-left-right',
            title: 'Ready to scale out',
            text: 'A second API server with the same .env serves the same APIs at once. The next architectures do exactly that.',
        },
        {
            icon: 'fa-shield-halved',
            title: 'Less exposed',
            text: 'The apps only reach Caddy, on the API server. The data servers accept its private IP and nothing else.',
        },
    ],
    serverRoles: [
        {
            role: 'API server',
            count: '×1',
            icon: 'fa-server',
            cpu: '4 vCPU',
            ram: '8 GB',
            disk: '40 GB SSD',
            runs: ['Caddy: HTTPS and WSS, in front of the APIs and the admin panel', 'API Maker, run by systemd, on every CPU core', 'Docker: sandbox containers of custom code'],
            ports: ['443 and 80: Caddy', '38246 (APIs and WebSockets) and 4626 (admin panel): API Maker, behind Caddy only'],
        },
        {
            role: 'MongoDB server',
            count: '×1',
            icon: 'fa-leaf',
            cpu: '2 – 4 vCPU',
            ram: '8 GB',
            disk: '100 GB NVMe',
            runs: [
                'MongoDB, replica set rs0',
                'api_maker_db: APIs, schemas, settings, users',
                'api_maker_logs: a log of every call',
            ],
            ports: ['27017: from the API server only'],
            note: 'Three members make it highly available: see the High availability architecture.',
        },
        {
            role: 'Redis server',
            count: '×1',
            icon: 'fa-bolt',
            cpu: '2 vCPU',
            ram: '4 – 8 GB',
            disk: '20 GB SSD',
            runs: [
                'Redis 7 internal: events, locks, WebSocket subscriptions, auto increments',
                'Redis 7 cache: responses of your APIs',
            ],
            ports: ['6379 and 6390: from the API server only'],
        },
        {
            role: 'Database server',
            count: '1 per database',
            icon: 'fa-database',
            cpu: '4 – 8 vCPU',
            ram: '16 – 32 GB',
            disk: '200 GB+ NVMe',
            runs: ['Your databases: PostgreSQL, MySQL, MariaDB or MongoDB'],
            ports: ['From the API server only'],
        },
    ],
    snippets: [
        {
            title: 'Settings of the API server',
            file: '.env',
            code: [
                'am__serverName="api-1"',
                '',
                '# Definitions and logs: the MongoDB server',
                'am__mongo_db_connection="mongodb://api_maker:***@10.0.0.20:27017/api_maker_db?authSource=admin&replicaSet=rs0"',
                'am__logs__mongo_db_connection_logs="mongodb://api_maker:***@10.0.0.20:27017/api_maker_logs?authSource=admin&replicaSet=rs0"',
                'am__logs__maxLogsCount="100000"                     # newest logs kept',
                'am__logs__logRemoveSchedulerInterval="0 0 0 * * *"  # trimmed every day',
                '',
                '# Events and locks, and the cache: the Redis server',
                'am__redisInternal=\'{"nodes": [{host: "10.0.0.30", port: 6379, pass: "***"}]}\'',
                'am__redisExternal=\'{"nodes": [{host: "10.0.0.30", port: 6390, pass: "***"}], redisValueExpireInSeconds: 7200, maxCharsResToCache: 1000000}\'',
            ].join('\n'),
            note: 'This file holds passwords: let only the user which runs API Maker read it (chmod 600 .env).',
        },
    ],
    tradeoffs: [
        'Still one API server: when it stops, the apps wait for a new one. The next architecture runs several.',
        'MongoDB and Redis are single servers here: back them up, or make them clusters as the Resilient architectures show.',
        'Four servers to run instead of one or two.',
    ],
    next: { slug: 'load-balanced', why: 'One API server is no longer enough for your traffic, or for your uptime.' },
    videos: [V_LAUNCHPAD_CLUSTERS, V_LAUNCHPAD_CLOUD_MODE],
    faqs: [
        {
            q: 'What exactly is stored in the MongoDB of API Maker?',
            a: 'Everything you build in the admin panel: instances and their encrypted connection strings, schemas, custom APIs, '
                + 'hooks, schedulers, WebSocket events, users, roles and settings. That is why any API Maker server that points to '
                + 'it serves the same APIs.',
        },
        {
            q: 'Why two Redis?',
            a: 'redisInternal carries what API Maker needs to work: events between the servers, the keys of the schedulers, '
                + 'WebSocket subscriptions and auto increment values. redisExternal holds the cached responses of your APIs, which '
                + 'can be evicted at any time. On small setups both can be the same Redis.',
        },
        {
            q: 'Can I turn logs off or keep fewer of them?',
            a: 'Yes. logs.enableLogs turns them off, logs.maxLogsCount sets how many of the newest logs are kept, and '
                + 'logs.logRemoveSchedulerInterval sets when older ones are removed, every day by default.',
        },
    ],
};
