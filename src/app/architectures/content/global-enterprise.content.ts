import { ArchInfo } from '../architecture.types';
import { capacityText } from '../../shared/benchmark';
import { V_LAUNCHPAD_DAY_TWO } from '../../videos/data/videos/launchpad-day-two';
import { V_UPGRADE_EVERY_SERVER } from '../../videos/data/videos/upgrade-every-server';

export const GLOBAL_ENTERPRISE_INFO: ArchInfo = {
    slug: 'global-enterprise',
    enterprise: 'Its database per customer uses multi-tenant instances, part of API Maker Enterprise.',
    level: 5,
    name: 'Global enterprise platform',
    tagline: 'Every piece together: regions on several providers, customer data kept at home, shared state and one release flow.',
    summary: 'The architecture large SaaS products grow into. Three regions on three providers serve users nearby, tenant '
        + 'databases stay in the region of their customers, and one API Maker DB and one Redis keep every region in step. '
        + 'Releases and events reach the whole world within seconds.',
    icon: 'fa-city',
    servers: '25+ VPS',
    capacity: capacityText(6, 4),
    bestFor: ['Global SaaS', 'Regulated industries', 'Data residency', 'Enterprise customers'],
    metaTitle: 'Global Enterprise API Maker – Multi-Region and Multi-Cloud',
    metaDescription: 'API Maker in three regions on three VPS providers: GeoDNS, highly available Caddy, tenant databases in their '
        + 'customers\' region and one release flow.',
    traits: { scaleOut: true, noSpof: true, dataTier: true, nearUsers: true, multiCloud: true, isolation: true },
    benefits: [
        {
            icon: 'fa-earth-americas',
            title: 'Near every user',
            text: 'Users reach the closest region for their HTTP calls and WebSockets, wherever they are.',
        },
        {
            icon: 'fa-building',
            title: 'Data residency',
            text: 'Each tenant database runs in the region of its customer, with the same APIs for every customer.',
        },
        {
            icon: 'fa-cloud',
            title: 'No provider can stop you',
            text: 'One provider per region: an outage, a price change or a new country is never a crisis.',
        },
        {
            icon: 'fa-code-branch',
            title: 'One release flow',
            text: 'DEV, QA and UAT first, then one git pull reaches every server of every region.',
        },
        {
            icon: 'fa-tower-broadcast',
            title: 'Real time across continents',
            text: 'Events raised in any region reach WebSocket clients in every region through Redis.',
        },
        {
            icon: 'fa-layer-group',
            title: 'Many products, one fleet',
            text: 'Several projects share the servers, each with its own APIs, users, secrets and databases.',
        },
    ],
    serverRoles: [
        {
            role: 'GeoDNS',
            count: '×2',
            icon: 'fa-globe',
            cpu: '1 vCPU',
            ram: '1 GB',
            disk: '10 GB SSD',
            runs: ['PowerDNS with the GeoIP backend', 'Or your DNS provider with geo routing'],
            ports: ['53: from the internet'],
        },
        {
            role: 'Caddy load balancers',
            count: '×2 per region',
            icon: 'fa-lock',
            cpu: '2 vCPU',
            ram: '2 GB',
            disk: '20 GB SSD',
            runs: ['Caddy and keepalived: an active and a standby', 'HTTPS and WSS, certificates shared or from the DNS challenge'],
            ports: ['443 and 80: on the floating IP of the region'],
        },
        {
            role: 'API servers',
            count: '×2+ per region',
            icon: 'fa-server',
            cpu: '8 vCPU',
            ram: '16 GB',
            disk: '40 GB SSD',
            runs: ['API Maker, run by systemd, on every CPU core', 'The same .env in every region'],
            ports: ['38246 (APIs and WebSockets) and 4626 (admin panel): from the load balancers of the region'],
        },
        {
            role: 'MongoDB members',
            count: '×1 per region, ×2 at home',
            icon: 'fa-leaf',
            cpu: '8 vCPU',
            ram: '32 GB',
            disk: '500 GB NVMe',
            runs: ['One replica set: API Maker DB and shared data', 'The primary in the home region'],
            ports: ['27017: private backbone only'],
        },
        {
            role: 'Redis Cluster',
            count: '×6, home region',
            icon: 'fa-bolt',
            cpu: '4 vCPU',
            ram: '16 GB',
            disk: '20 GB SSD',
            runs: ['Events, locks and cache of every region'],
            ports: ['6379 and 16379: private backbone only'],
        },
        {
            role: 'Tenant database servers',
            count: 'as needed, per region',
            icon: 'fa-database',
            cpu: '8 – 16 vCPU',
            ram: '32 – 64 GB',
            disk: '1 TB NVMe',
            runs: ['The databases of the customers of the region', 'A standby for the largest ones'],
            ports: ['From the API servers of the region only'],
        },
    ],
    snippets: [
        {
            title: 'Tenants table: each customer\'s database in its region',
            file: 'tenants',
            lang: 'text',
            code: [
                'username   connection_string',
                'acme       postgres://app:***@10.30.1.40:5432/acme       # Frankfurt',
                'globex     postgres://app:***@10.30.2.40:5432/globex     # New York',
                'initech    postgres://app:***@10.30.3.40:5432/initech    # Singapore',
            ].join('\n'),
            note: 'API Maker keeps these connection strings encrypted in the table and decrypts them only to open a pool.',
        },
        {
            title: 'Every API server, in every region',
            file: '.env',
            code: [
                'am__serverName="nyc-api-2"   # region and server, to find it in the dashboards',
                '',
                '# The replica set over the three regions, the primary in Frankfurt',
                'am__mongo_db_connection="mongodb://api_maker:***@10.30.1.20:27017,10.30.1.21:27017,10.30.2.20:27017,10.30.3.20:27017/api_maker_db?authSource=admin&replicaSet=rs0"',
                '',
                '# Redis Cluster of the home region, for every region',
                'am__redisInternal=\'{"nodes": [{host: "10.30.1.31", port: 6379, pass: "***"}, {host: "10.30.1.32", port: 6379, pass: "***"}, {host: "10.30.1.33", port: 6379, pass: "***"}]}\'',
                'am__redisExternal=\'{"nodes": [{host: "10.30.1.31", port: 6379, pass: "***"}, {host: "10.30.1.32", port: 6379, pass: "***"}, {host: "10.30.1.33", port: 6379, pass: "***"}]}\'',
            ].join('\n'),
        },
    ],
    tradeoffs: [
        'The most servers and moving parts: automate provisioning, patching and monitoring from the first day.',
        'Writes and shared state live in the home region: the other regions pay a round trip for them.',
        'A tenant database is as available as its region: give the largest customers a standby next to it.',
        'Costs add up over providers and regions. Grow into this one region, and one customer, at a time.',
    ],
    videos: [V_LAUNCHPAD_DAY_TWO, V_UPGRADE_EVERY_SERVER],
    faqs: [
        {
            q: 'Do I need all of this?',
            a: 'Rarely at the start. Each piece comes from an architecture before it and can be added on its own: a second '
                + 'region, a tenant database in a new country, a third provider.',
        },
        {
            q: 'Can a customer move to another region?',
            a: 'Yes. Copy its database to the new region, update its row in the tenants table and call the '
                + 'multi-tenant-instance-updated system API: every server resets its pool for that tenant.',
        },
        {
            q: 'How are several products kept apart on the same servers?',
            a: 'As projects: each one has its own APIs, databases, secrets, users and roles on the same fleet, as the Multi-project '
                + 'architecture shows.',
        },
    ],
};
