import { ArchInfo } from '../architecture.types';
import { capacityText } from '../../shared/benchmark';
import { V_LAUNCHPAD_CLOUD_MODE } from '../../videos/data/videos/launchpad-cloud-mode';
import { V_LAUNCHPAD_CLUSTERS } from '../../videos/data/videos/launchpad-clusters';

export const SEPARATE_DATABASE_INFO: ArchInfo = {
    slug: 'separate-database',
    level: 1,
    name: 'Separate database server',
    tagline: 'API Maker on one VPS, your databases on servers of their own.',
    summary: 'The first split most teams make: each database gets its own CPU, memory and disk, stays off the internet and '
        + 'grows on its own. API Maker reaches it over the private network, along with any database you already run.',
    icon: 'fa-database',
    servers: '2+ VPS',
    capacity: capacityText(1, 4),
    bestFor: ['Growing production apps', 'Data-heavy apps', 'APIs over existing databases', 'Private databases'],
    metaTitle: 'API Maker with a Separate Database Server – Architecture & Setup',
    metaDescription: 'Run API Maker on one VPS and PostgreSQL, MySQL, MariaDB or MongoDB on their own servers over the private '
        + 'network. Sizes, firewall and connection strings.',
    traits: { scaleOut: false, noSpof: false, dataTier: true, nearUsers: false, multiCloud: false, isolation: false },
    benefits: [
        {
            icon: 'fa-microchip',
            title: 'Resources of its own',
            text: 'The database gets its own CPU, memory and NVMe disk. Heavy queries never take CPU or memory from API Maker.',
        },
        {
            icon: 'fa-lock',
            title: 'Off the internet',
            text: 'Database ports open to the API server only. Every request passes the auth, roles and field level access of API Maker first.',
        },
        {
            icon: 'fa-up-right-and-down-left-from-center',
            title: 'Grow each tier on its own',
            text: 'Resize the database server without touching the API server, and the other way around.',
        },
        {
            icon: 'fa-diagram-project',
            title: 'Many databases, one API',
            text: 'PostgreSQL, MySQL, MariaDB and MongoDB, on any servers, each with its REST APIs, behind one address.',
        },
        {
            icon: 'fa-building',
            title: 'Keep what you have',
            text: 'Generate APIs for databases you already run, even in your own data center, without migrating them.',
        },
        {
            icon: 'fa-box-archive',
            title: 'Simpler operations',
            text: 'Back up, restore and patch each database on its own schedule, with the tools made for it.',
        },
    ],
    serverRoles: [
        {
            role: 'API server',
            count: '×1',
            icon: 'fa-server',
            cpu: '2 – 4 vCPU',
            ram: '4 – 8 GB',
            disk: '40 GB SSD',
            runs: [
                'Caddy: HTTPS, WSS and the admin panel',
                'API Maker, run by systemd, on every CPU core',
                'Docker: sandbox containers of custom code',
                'MongoDB replica set: data and logs of API Maker',
                'Redis 7: internal and cache',
            ],
            ports: ['443 and 80: Caddy, for the apps', '38246 (APIs and WebSockets) and 4626 (admin panel): API Maker, reached by Caddy on 127.0.0.1'],
        },
        {
            role: 'Database server',
            count: '1 per database',
            icon: 'fa-database',
            cpu: '4 – 8 vCPU',
            ram: '16 – 32 GB',
            disk: '200 GB+ NVMe',
            runs: [
                'One of your databases: PostgreSQL, MySQL, MariaDB or MongoDB',
                'Its own backups and monitoring',
            ],
            ports: ['5432, 3306, 27017…: from the API server only'],
            note: 'Give it enough memory to keep the indexes you query most in RAM.',
        },
    ],
    snippets: [
        {
            title: 'Connection strings of the instances',
            file: 'Admin panel → Instances',
            lang: 'text',
            code: [
                '# Instance "orders": PostgreSQL on VPS 2, over the private network',
                'postgres://api_maker:***@10.0.0.21:5432/shop',
                '',
                '# Instance "catalog": MongoDB on VPS 3',
                'mongodb://api_maker:***@10.0.0.22:27017/catalog?authSource=admin',
                '',
                '# Instance "erp": the MySQL you already have, through a VPN',
                'mysql://api_maker:***@10.8.0.2:3306/erp',
            ].join('\n'),
            note: 'Only the connection string changes when a database moves: every API stays the same.',
        },
        {
            title: 'Firewalls: the apps reach Caddy only',
            file: 'terminal',
            code: [
                '# On VPS 1: Caddy takes HTTPS and WSS, API Maker stays behind it',
                'ufw default deny incoming',
                'ufw allow ssh',
                'ufw allow 80,443/tcp',
                'ufw enable',
                '',
                '# On VPS 2: only the API server may reach PostgreSQL',
                'ufw default deny incoming',
                'ufw allow ssh',
                'ufw allow from 10.0.0.10 to any port 5432 proto tcp',
                'ufw enable',
            ].join('\n'),
        },
    ],
    tradeoffs: [
        'Still one API server: when it stops, the apps stop. The next architectures add more of them.',
        'A network hop between API Maker and each database: keep them in the same data center, on the private network.',
        'More servers to patch, monitor and back up.',
    ],
    next: { slug: 'dedicated-data-tier', why: 'You want the API server itself to hold nothing, ready to be replaced or joined by others.' },
    videos: [V_LAUNCHPAD_CLOUD_MODE, V_LAUNCHPAD_CLUSTERS],
    faqs: [
        {
            q: 'Do my APIs change when the database moves?',
            a: 'No. Only the connection string of the instance changes. Generated APIs, custom APIs, schemas and permissions stay '
                + 'exactly the same.',
        },
        {
            q: 'Can API Maker connect to a database I already have?',
            a: 'Yes. Point an instance at a PostgreSQL, MySQL, MariaDB or MongoDB, on any server API Maker can reach, and it '
                + 'generates the APIs of its tables without changing the database.',
        },
        {
            q: 'How does custom code reach a database on another server?',
            a: 'Custom code runs in Docker sandbox containers and reads the database from there, with the connection string of '
                + 'the instance. A private address like 10.0.0.21 is the same from inside a container. For a database on the API '
                + 'server itself, API Maker replaces 127.0.0.1 and localhost by the address the server has from the container.',
        },
    ],
};
