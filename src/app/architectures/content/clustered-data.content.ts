import { ArchInfo } from '../architecture.types';
import { capacityText } from '../../shared/benchmark';
import { V_LAUNCHPAD_CLUSTERS } from '../../videos/data/videos/launchpad-clusters';
import { V_LAUNCHPAD_DAY_TWO } from '../../videos/data/videos/launchpad-day-two';

export const CLUSTERED_DATA_INFO: ArchInfo = {
    slug: 'clustered-data',
    level: 4,
    name: 'Clustered Redis and databases',
    tagline: 'Redis Cluster, a MongoDB replica set and sharded data: a data tier with no single node to lose.',
    summary: 'The data tier becomes clusters. Redis runs as masters with replicas, API Maker DB and its logs live on a replica '
        + 'set of three, and your own data can be sharded. When a node fails, a copy takes over and API Maker follows by itself.',
    icon: 'fa-circle-nodes',
    servers: '13+ VPS',
    capacity: capacityText(3, 4),
    bestFor: ['Large caches', 'Many WebSocket clients', 'Growing data sets', 'Data that must survive a node'],
    metaTitle: 'API Maker with Redis Cluster and MongoDB Replica Sets',
    metaDescription: 'Run the API Maker data tier as clusters: Redis Cluster with replicas, a MongoDB replica set for the API '
        + 'Maker DB and logs, sharded data, automatic failover.',
    traits: { scaleOut: true, noSpof: false, dataTier: true, nearUsers: false, multiCloud: false, isolation: false },
    benefits: [
        {
            icon: 'fa-circle-nodes',
            title: 'No single data node',
            text: 'Every Redis slot has a replica and API Maker DB lives on three machines: one failed node stops no API.',
        },
        {
            icon: 'fa-shuffle',
            title: 'Automatic failover',
            text: 'Redis promotes a replica, MongoDB elects a new primary, and API Maker follows both without a restart.',
        },
        {
            icon: 'fa-memory',
            title: 'Memory that adds up',
            text: 'Cached responses, locks and WebSocket subscriptions are spread over the masters. Add one when memory runs short.',
        },
        {
            icon: 'fa-leaf',
            title: 'A replica set that pays twice',
            text: 'The replica set API Maker needs for its transactions also keeps live copies of every definition and log.',
        },
        {
            icon: 'fa-layer-group',
            title: 'Your data scales too',
            text: 'Point an instance at the mongos routers of a sharded MongoDB, or at any cluster your database offers.',
        },
        {
            icon: 'fa-sliders',
            title: 'Only settings change',
            text: 'A list of nodes for Redis, a list of hosts for MongoDB. No code, no plugin, the same APIs.',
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
            runs: ['Caddy: HTTPS and WSS, certificates from Let\'s Encrypt', 'Health checks of the API servers on GET /ping'],
            ports: ['443 and 80: from the internet'],
        },
        {
            role: 'API servers',
            count: '×3 or more',
            icon: 'fa-server',
            cpu: '4 – 8 vCPU',
            ram: '8 – 16 GB',
            disk: '40 GB SSD',
            runs: ['API Maker, run by systemd, the same .env on every server', 'Connected to every node of the clusters'],
            ports: ['38246 (APIs and WebSockets) and 4626 (admin panel): from Caddy only'],
        },
        {
            role: 'Redis nodes',
            count: '×6: 3 masters, 3 replicas',
            icon: 'fa-bolt',
            cpu: '2 vCPU',
            ram: '4 – 16 GB',
            disk: '20 GB SSD',
            runs: ['Redis 7, cluster-enabled yes', 'Cache, locks, events, auto increments, WebSocket subscriptions'],
            ports: ['6379: from the API servers and the other nodes', '16379: cluster bus, between the nodes only'],
            note: 'Never put a master and its own replica on the same VPS.',
        },
        {
            role: 'MongoDB members',
            count: '×3',
            icon: 'fa-leaf',
            cpu: '4 vCPU',
            ram: '8 – 16 GB',
            disk: '100 GB+ NVMe',
            runs: ['MongoDB, replica set rs0', 'api_maker_db and api_maker_logs'],
            ports: ['27017: from the API servers and the other members'],
            note: 'Keep an odd number of members, three or five, so a majority remains after a failure.',
        },
        {
            role: 'Your data',
            count: 'as needed',
            icon: 'fa-database',
            cpu: '8+ vCPU',
            ram: '32 GB+',
            disk: '500 GB+ NVMe',
            runs: ['Sharded MongoDB: mongos, config servers and shards', 'Or a TiDB, Percona XtraDB or MariaDB Galera cluster'],
            ports: ['From the API servers only'],
        },
    ],
    snippets: [
        {
            title: 'Every API server: the nodes of the clusters',
            file: '.env',
            code: [
                '# API Maker DB and logs: the three members of the replica set',
                'am__mongo_db_connection="mongodb://api_maker:***@10.0.3.11:27017,10.0.3.12:27017,10.0.3.13:27017/api_maker_db?authSource=admin&replicaSet=rs0"',
                'am__logs__mongo_db_connection_logs="mongodb://api_maker:***@10.0.3.11:27017,10.0.3.12:27017,10.0.3.13:27017/api_maker_logs?authSource=admin&replicaSet=rs0"',
                '',
                '# More than one node: API Maker connects in cluster mode and finds the replicas by itself',
                'am__redisInternal=\'{"nodes": [{host: "10.0.2.11", port: 6379, pass: "***"}, {host: "10.0.2.12", port: 6379, pass: "***"}, {host: "10.0.2.13", port: 6379, pass: "***"}]}\'',
                'am__redisExternal=\'{"nodes": [{host: "10.0.2.11", port: 6379, pass: "***"}, {host: "10.0.2.12", port: 6379, pass: "***"}, {host: "10.0.2.13", port: 6379, pass: "***"}], redisValueExpireInSeconds: 7200}\'',
            ].join('\n'),
            note: 'redisInternal and redisExternal can list the same cluster, or a cluster each.',
        },
        {
            title: 'Create the Redis Cluster',
            file: 'redis.conf · redis-cli',
            lang: 'text',
            code: [
                '# redis.conf on each of the 6 nodes',
                'cluster-enabled yes',
                'cluster-config-file nodes.conf',
                'cluster-node-timeout 5000     # ms before a silent master is replaced',
                'requirepass ***',
                'masterauth ***',
                '',
                '# Once, from any node: 3 masters with 1 replica each',
                'redis-cli -a *** --cluster create \\',
                '    10.0.2.11:6379 10.0.2.12:6379 10.0.2.13:6379 \\',
                '    10.0.2.14:6379 10.0.2.15:6379 10.0.2.16:6379 \\',
                '    --cluster-replicas 1',
            ].join('\n'),
        },
        {
            title: 'Start the replica set, once',
            file: 'mongosh',
            lang: 'json',
            code: [
                'rs.initiate({',
                '    "_id": "rs0",',
                '    "members": [',
                '        { "_id": 0, "host": "10.0.3.11:27017" },',
                '        { "_id": 1, "host": "10.0.3.12:27017" },',
                '        { "_id": 2, "host": "10.0.3.13:27017" }',
                '    ]',
                '})',
            ].join('\n'),
            note: 'Start each mongod with replSetName rs0 and a shared keyFile, then run this on one of them.',
        },
    ],
    tradeoffs: [
        'More machines to run and watch: six Redis nodes and three MongoDB members instead of one of each.',
        'Redis copies to its replicas asynchronously: a failover can lose the last writes of the failed master.',
        'Spread the copies well: a master and its replica, or two members of the replica set, on one VPS fail together.',
        'Caddy, the load balancer, is still a single machine here. The High availability architecture doubles it.',
    ],
    next: { slug: 'high-availability', why: 'The load balancer and the servers must survive the loss of a machine, or of a data center.' },
    videos: [V_LAUNCHPAD_CLUSTERS, V_LAUNCHPAD_DAY_TWO],
    faqs: [
        {
            q: 'How do I make Redis fail over automatically?',
            a: 'Run a Redis Cluster and list its nodes in redisInternal and redisExternal. API Maker connects to a single node '
                + 'when one is listed, and to the cluster when there are several. Even three masters with one replica each give '
                + 'every key a copy ready to take over.',
        },
        {
            q: 'Should redisInternal and redisExternal share a cluster?',
            a: 'They can. On busy setups, give each its own cluster: cached responses in redisExternal may be evicted when memory '
                + 'runs short, while redisInternal holds locks, events, auto increments and WebSocket subscriptions that must stay.',
        },
        {
            q: 'Which clusters can hold my own data?',
            a: 'Whatever your database offers behind a connection string: MongoDB replica sets and sharded clusters through mongos, '
                + 'MariaDB Galera clusters, or a primary with standbys behind a virtual IP for PostgreSQL and MySQL. API Maker '
                + 'generates the same APIs on each of them.',
        },
        {
            q: 'What do the apps notice during a failover?',
            a: 'Requests that need the keys of the failed Redis master, and writes during a MongoDB election, wait or fail for the '
                + 'seconds the switch takes. Everything else is served as usual, and API Maker needs no restart before or after.',
        },
    ],
};
