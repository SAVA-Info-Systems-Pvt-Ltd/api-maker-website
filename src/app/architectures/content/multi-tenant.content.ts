import { ArchInfo } from '../architecture.types';
import { capacityText } from '../../shared/benchmark';
import { V_MANAGEMENT_API } from '../../videos/data/videos/management-api';
import { V_MULTI_TENANT } from '../../videos/data/videos/multi-tenant';

export const MULTI_TENANT_INFO: ArchInfo = {
    slug: 'multi-tenant',
    enterprise: 'Multi-tenant instances are part of API Maker Enterprise.',
    level: 3,
    name: 'Multi-tenant: a database per customer',
    tagline: 'One product and one set of APIs, with the data of every customer in a database of its own.',
    summary: 'True multi-tenancy, supported out of the box: each request names its tenant, and API Maker runs it on that '
        + 'customer\'s own database, found in a tenants table. Customers share the servers, never the data.',
    icon: 'fa-building',
    servers: '5+ VPS',
    capacity: capacityText(2, 4, ', shared'),
    bestFor: ['B2B SaaS products', 'Regulated customers', 'Per-customer backups', 'Data residency'],
    metaTitle: 'Multi-Tenant API Maker – A Separate Database per Customer',
    metaDescription: 'A SaaS on API Maker with a database per tenant: one set of APIs, tenants in an encrypted table, a pool and a '
        + 'cache per tenant, on shared or dedicated servers.',
    traits: { scaleOut: true, noSpof: false, dataTier: true, nearUsers: false, multiCloud: false, isolation: true },
    benefits: [
        {
            icon: 'fa-lock',
            title: 'Isolation by design',
            text: 'Each customer has its own database. No tenant_id to forget in a query, no way to read another tenant\'s data.',
        },
        {
            icon: 'fa-layer-group',
            title: 'One product to maintain',
            text: 'The same APIs, schemas, permissions and custom code serve every customer. Fix once, every tenant gets it.',
        },
        {
            icon: 'fa-server',
            title: 'Each tenant where it fits',
            text: 'Small tenants share a server, large ones get their own, regulated ones keep their database at home.',
        },
        {
            icon: 'fa-user-plus',
            title: 'Onboarding is a row',
            text: 'Create the database, insert one row in the tenants table, and the new customer is served at once.',
        },
        {
            icon: 'fa-key',
            title: 'Encrypted connection strings',
            text: 'Connection strings in the tenants table can be encrypted by API Maker and are decrypted only when a pool opens.',
        },
        {
            icon: 'fa-box-archive',
            title: 'Per-customer operations',
            text: 'Back up, restore, export, move or delete one customer without touching the others.',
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
            runs: ['Caddy: HTTPS and WSS for app.example.com', 'Optional: certificates for the domains of your customers'],
            ports: ['443 and 80: from the internet'],
        },
        {
            role: 'API servers',
            count: '×2 or more',
            icon: 'fa-server',
            cpu: '4 – 8 vCPU',
            ram: '8 – 16 GB',
            disk: '40 GB SSD',
            runs: ['API Maker, run by systemd, behind Caddy', 'A connection pool per tenant, opened on demand'],
            ports: ['38246 (APIs and WebSockets) and 4626 (admin panel): from Caddy only'],
            note: 'Each server keeps a pool for every active tenant: plan the connection limits of the database servers for it.',
        },
        {
            role: 'Shared tenant DB servers',
            count: 'as needed',
            icon: 'fa-database',
            cpu: '8 vCPU',
            ram: '32 GB',
            disk: '500 GB NVMe',
            runs: ['One database per small tenant', 'The same engine as the multi-tenant instance'],
            ports: ['From the API servers only'],
        },
        {
            role: 'Dedicated tenant DB servers',
            count: '1 per large tenant',
            icon: 'fa-database',
            cpu: '16 vCPU',
            ram: '64 GB',
            disk: '1 TB+ NVMe',
            runs: ['The database of one large customer'],
            ports: ['From the API servers only'],
        },
        {
            role: 'Platform',
            count: '×1',
            icon: 'fa-leaf',
            cpu: '4 vCPU',
            ram: '8 GB',
            disk: '100 GB NVMe',
            runs: ['The tenants table, in one of your databases', 'API Maker DB and Redis'],
        },
    ],
    snippets: [
        {
            title: 'In the secret of the admin user: where the tenants are',
            file: 'secret',
            lang: 'json',
            code: [
                '{',
                '    "multiTenant": {',
                '        "crm": {',
                '            "instanceName": "catalog",',
                '            "databaseName": "public",',
                '            "collectionName": "tenants",',
                '            "usernameColumn": "username",',
                '            "connectionStringColumn": "connection_string",',
                '            "find": { "active": true }',
                '        }',
                '    }',
                '}',
            ].join('\n'),
            note: 'Then check "Is Multi Tenant Structure Instance" on the instance "crm" and set its "Connection String Multi Tenant" to multiTenant.crm.',
        },
        {
            title: 'The same API, the database of each customer',
            file: 'requests',
            lang: 'text',
            code: [
                'GET /api/gen/saas/crm::acme/crm/customers      # the database of Acme',
                'GET /api/gen/saas/crm::globex/crm/customers    # the database of Globex',
                '',
                '# A tenant moved to another server: its row is updated, then every server resets its pool',
                'POST /api/system-api/saas/multi-tenant-instance-updated   { "instanceName": "crm", "username": "globex" }',
            ].join('\n'),
            note: 'Custom code calls it as sys.system.multiTenantInstanceUpdated.',
        },
    ],
    tradeoffs: [
        'Every schema change must run on every tenant database: automate your migrations for all of them.',
        'Pools add up: API servers × active tenants. Watch the connection limits of the database servers.',
        'All tenant databases of a multi-tenant instance use the same database engine.',
    ],
    next: { slug: 'clustered-data', why: 'The data tier itself must grow beyond single servers.' },
    videos: [V_MULTI_TENANT, V_MANAGEMENT_API],
    faqs: [
        {
            q: 'How does a request choose its tenant?',
            a: 'The tenant is written after the instance name, separated by two colons: /api/gen/saas/crm::acme/…, or sent in the '
                + 'x-am-tenant-username header. Your frontend takes it from the account the user belongs to, and a user token made '
                + 'for a tenant works for that tenant only.',
        },
        {
            q: 'Where are the connection strings stored?',
            a: 'In a table of your own, the tenants table, with a column for the username of the tenant and one for its connection '
                + 'string. Turn on the encryption conversion of that column and API Maker stores it encrypted.',
        },
        {
            q: 'Can each customer use a domain of its own?',
            a: 'Yes, with the on-demand TLS of Caddy: it gets a certificate for a domain the first time the users of a customer reach '
                + 'it. Its ask setting points to an endpoint that answers 200 for the domains you allow, for example a custom API that '
                + 'looks the domain up in the tenants table.',
        },
        {
            q: 'Can tenants use different database types?',
            a: 'Not within one multi-tenant instance: its tenants share its engine, for example PostgreSQL. A product can have '
                + 'several multi-tenant instances, each with its own engine and tenants table.',
        },
    ],
};
