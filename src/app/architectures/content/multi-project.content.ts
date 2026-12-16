import { ArchInfo } from '../architecture.types';
import { capacityText } from '../../shared/benchmark';
import { V_DEVELOPER_ACCOUNTS } from '../../videos/data/videos/developer-accounts';
import { V_MANAGEMENT_API } from '../../videos/data/videos/management-api';

export const MULTI_PROJECT_INFO: ArchInfo = {
    slug: 'multi-project',
    level: 3,
    name: 'Many projects, one platform',
    tagline: 'One API Maker fleet hosts many projects, each with its own APIs, databases, sandboxes and Git.',
    summary: 'Every project is an admin account of the same platform: its own API path, databases, users, secrets and sandbox '
        + 'containers. The servers, API Maker DB and Redis are shared and run once. New projects come from a single API call.',
    icon: 'fa-folder-tree',
    servers: '5+ VPS',
    capacity: capacityText(2, 6, ', shared'),
    bestFor: ['Agencies and software houses', 'Internal platforms', 'Products with many apps', 'Hosting clients'],
    metaTitle: 'Many Projects on One API Maker Platform – Multi-Admin',
    metaDescription: 'Host many projects on one API Maker fleet: each admin account has its own API path, databases, sandboxes, '
        + 'secrets and Git, on shared servers.',
    traits: { scaleOut: true, noSpof: false, dataTier: true, nearUsers: false, multiCloud: false, isolation: true },
    benefits: [
        {
            icon: 'fa-folder-tree',
            title: 'Spaces that never mix',
            text: 'Each project has its own API path, instances, schemas, users, roles, secrets and developers.',
        },
        {
            icon: 'fa-cube',
            title: 'Code in its own sandboxes',
            text: 'Custom code of each project runs in sandbox containers of its own, in the languages and with the packages it chose.',
        },
        {
            icon: 'fa-coins',
            title: 'One platform to pay for',
            text: 'Quiet projects leave room for busy ones on shared servers, instead of a half-idle server per project.',
        },
        {
            icon: 'fa-user-plus',
            title: 'Projects on demand',
            text: 'One call to the management API creates an admin, saves its secrets and pulls its APIs from Git.',
        },
        {
            icon: 'fa-pause',
            title: 'Pause without losing anything',
            text: 'An inactive project frees its sandboxes and keeps its APIs, settings and data until it comes back.',
        },
        {
            icon: 'fa-chart-line',
            title: 'The right view for each',
            text: 'The root user sees every server and every account. Each admin and developer sees only their own APIs, databases and logs.',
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
            runs: ['Caddy: HTTPS and WSS for every project', 'HTTP and WebSockets to port 38246 of the servers'],
            ports: ['443 and 80: from the internet'],
        },
        {
            role: 'API servers',
            count: '×2 or more',
            icon: 'fa-server',
            cpu: '6 – 8 vCPU',
            ram: '12 – 16 GB',
            disk: '60 GB SSD',
            runs: ['API Maker, run by systemd, on every CPU core', 'Docker: sandboxes of every project'],
            ports: ['38246 (APIs and WebSockets) and 4626 (admin panel): from Caddy only'],
            note: 'Sandboxes are per project and per language: give the servers memory for the projects that run custom code at the same time.',
        },
        {
            role: 'Platform data',
            count: '×1',
            icon: 'fa-leaf',
            cpu: '4 vCPU',
            ram: '16 GB',
            disk: '150 GB NVMe',
            runs: ['API Maker DB: definitions of every project', 'Redis: cache and events of every project'],
            ports: ['From the API servers only'],
        },
        {
            role: 'Project databases',
            count: '1+ per project',
            icon: 'fa-database',
            cpu: 'as needed',
            ram: 'as needed',
            disk: 'as needed',
            runs: ['PostgreSQL, MySQL, MariaDB or MongoDB, chosen by each project', 'Small projects can share a database server'],
        },
    ],
    snippets: [
        {
            title: 'Create a project with one call',
            file: 'management API',
            lang: 'json',
            code: [
                '// POST https://api.example.com/api/sites/root-user-settings/operate-api-maker-using-api',
                '{',
                '    "token": "<communication token of the root settings>",',
                '    "operation": "CREATE_ADMIN_USER",',
                '    "payload": {',
                '        "user": {',
                '            "name": "Delivery",',
                '            "email": "delivery@example.com",',
                '            "password": "***",',
                '            "apiPath": "delivery",',
                '            "gitUrlWithCredentials": "https://user:token@git.example.com/delivery.git",',
                '            "gitBranch": "main"',
                '        },',
                '        "secret": { "name": "Default", "keysCode": "" }',
                '    }',
                '}',
            ].join('\n'),
            note: 'Enable it in Root Settings → Deployment Settings → API Access. The answer holds the new admin, the result of the Git pull and a deployment hook.',
        },
    ],
    tradeoffs: [
        'Projects share the fleet: one very busy project uses capacity the others would like. Watch the traffic per project.',
        'One platform to update: every project moves to a new version of API Maker together.',
        'Projects that need strict physical separation, like regulated customers, are better on servers of their own.',
        'Sandboxes keep faulty code apart, not hostile code: their containers run privileged. Host projects whose developers you '
            + 'trust together, and give clients who must not trust each other servers of their own.',
    ],
    next: { slug: 'clustered-data', why: 'The data tier itself must grow beyond single servers.' },
    videos: [V_DEVELOPER_ACCOUNTS, V_MANAGEMENT_API],
    faqs: [
        {
            q: 'What is shared between projects, and what is not?',
            a: 'Shared: Caddy, the servers, API Maker DB and Redis. Separate: API paths, database instances, schemas, '
                + 'custom APIs, secrets, auth providers, users, roles, developers, sandbox containers and Git repositories.',
        },
        {
            q: 'Can each project have a domain of its own?',
            a: 'Yes. Add a site to the Caddyfile for each domain, like shop.example.com and crm.example.com, all passed to the same '
                + 'servers. Caddy gets and renews a certificate for each of them, and the path of the project stays in the URL.',
        },
        {
            q: 'Can a user log in to several projects?',
            a: 'By default a token works only in the admin account that issued it. A root setting lets the same token be used in '
                + 'other admin accounts where a user with the same username and password exists, with the permissions of that account.',
        },
        {
            q: 'Is it made for one product with many customers?',
            a: 'Here each project is a different product with its own APIs. One product and one set of APIs for many customers, each with '
                + 'a database of its own, is what the multi-tenant instances of API Maker Enterprise are for.',
        },
    ],
};
