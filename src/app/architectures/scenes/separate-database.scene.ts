import { DiagramEngine } from '../diagram/diagram.engine';
import { capacity, rpsText } from '../../shared/benchmark';
import { SceneDef } from '../diagram/diagram.types';
import { caddy, formatRps, percent } from './scene-kit';

/*
 * Separate database server : Caddy, API Maker, its MongoDB and Redis on one VPS, your databases on servers
 * of their own, reached over the private network. An existing database of your data center joins through a
 * private tunnel.
 *
 *   Web app · Mobile app · Partner API       HTTPS
 *                  │
 *   ┌─ VPS 1 ───────────────────────────────┐
 *   │                Caddy                  │
 *   │ API Maker DB ── API Maker ── Redis    │
 *   └───────────────────┬───────────────────┘
 *     VPS 2 PostgreSQL  VPS 3 MongoDB  Your data center : MySQL
 */

const DATABASES = ['pg', 'mongo', 'mssql'];

function spawn(e: DiagramEngine): void {
    if (!e.up('caddy') || !e.up('am')) return;
    const client = e.weighted(['web', 'mobile', 'partner'], [0.45, 0.35, 0.2]);
    const db = e.weighted(DATABASES, e.mode === 'erp' ? [0.3, 0.2, 0.6] : [0.5, 0.35, 0.2]);
    if (!client || !db) return;
    // Deep populate : one call reads the orders in PostgreSQL and their products in MongoDB
    if (e.mode === 'join' && e.chance(0.5) && e.up('pg') && e.up('mongo')) {
        e.send([client, 'caddy', 'am', 'pg'], {
            onHop: (_, node) => {
                if (node === 'am') e.send(['am', 'mongo'], { size: 0.85 });
            },
        });
        return;
    }
    const write = e.chance(0.2);
    e.send([client, 'caddy', 'am', db], { tone: write ? 'write' : 'req' });
}

export const SEPARATE_DATABASE: SceneDef = {
    id: 'separate-database',
    aria: 'Diagram of API Maker with separate database servers. Web, mobile and partner apps call API Maker over HTTPS through '
        + 'Caddy, on the VPS of API Maker, its MongoDB and Redis. systemd runs API Maker. API Maker reaches PostgreSQL on a second '
        + 'VPS and MongoDB on a third one over the private network, and an existing MySQL in your data center through a '
        + 'private tunnel.',
    nodes: [
        { id: 'web', kind: 'client', label: 'Web app', icon: 'web' },
        { id: 'mobile', kind: 'client', label: 'Mobile app', icon: 'mobile' },
        { id: 'partner', kind: 'client', label: 'Partner API', icon: 'partners' },
        caddy('caddy', 'HTTPS · WSS · :443', { detail: 'api., ws. and admin.example.com' }),
        { id: 'am', kind: 'am', label: 'API Maker', threads: 4, role: 'v4.0', sub: ':38246 · APIs + ws', detail: 'systemd · 10.0.0.10' },
        { id: 'sysdb', kind: 'store', label: 'API Maker DB', sub: 'MongoDB 8', logo: 'mongodb', detail: 'APIs, schemas, settings, logs' },
        { id: 'redis', kind: 'store', label: 'Redis', sub: 'cache · events', logo: 'redis', detail: 'internal + cache' },
        { id: 'pg', kind: 'store', label: 'Orders', sub: 'PostgreSQL 16', logo: 'postgresql', detail: '10.0.0.21:5432' },
        { id: 'mongo', kind: 'store', label: 'Catalog', sub: 'MongoDB 7', logo: 'mongodb', detail: '10.0.0.22:27017' },
        { id: 'mssql', kind: 'store', label: 'ERP', sub: 'MySQL', logo: 'mysql', detail: 'existing, untouched' },
    ],
    groups: [
        { id: 'vps1', kind: 'vps', label: 'VPS 1', sub: '4 vCPU · 8 GB', tag: 'API server', members: ['caddy', 'sysdb', 'am', 'redis'], detail: 'Ubuntu 24.04 · Docker' },
        { id: 'vps2', kind: 'vps', label: 'VPS 2', sub: '4 vCPU · 16 GB', tag: 'Private IP', tone: 'ok', members: ['pg'], detail: 'NVMe · port closed to the internet' },
        { id: 'vps3', kind: 'vps', label: 'VPS 3', sub: '2 vCPU · 8 GB', tag: 'Private IP', tone: 'ok', members: ['mongo'], detail: 'replica set · NVMe' },
        { id: 'dc', kind: 'region', label: 'Your data center', icon: 'building', tone: 'c', members: ['mssql'] },
    ],
    links: [
        ['web', 'caddy', 'https'],
        ['mobile', 'caddy', 'https'],
        ['partner', 'caddy', 'https'],
        ['caddy', 'am'],
        ['am', 'sysdb'],
        ['am', 'redis'],
        ['am', 'pg'],
        ['am', 'mongo'],
        ['am', 'mssql', 'tunnel'],
    ],
    layouts: {
        wide: {
            w: 1000,
            h: 550,
            at: {
                web: [300, 36], mobile: [500, 36], partner: [700, 36],
                caddy: [500, 156, 196],
                sysdb: [252, 286], am: [500, 286], redis: [748, 286],
                pg: [252, 486], mongo: [500, 486], mssql: [748, 486],
            },
            ports: { 'web>caddy': [0, -46], 'partner>caddy': [0, 46], 'am>pg': [-30, 0], 'am>mssql': [30, 0] },
            lanes: { 'web>caddy': 86, 'partner>caddy': 86, 'am>pg': 382, 'am>mssql': 382 },
        },
        tall: {
            w: 440,
            h: 750,
            at: {
                web: [75, 28], mobile: [215, 28], partner: [360, 28],
                caddy: [220, 146, 190],
                am: [220, 262],
                sysdb: [110, 385], redis: [330, 385],
                pg: [110, 540], mongo: [330, 540], mssql: [220, 688],
            },
            ports: { 'web>caddy': [0, -34], 'partner>caddy': [0, 34] },
            lanes: { 'web>caddy': 76, 'partner>caddy': 76, 'am>pg': 453, 'am>mongo': 453 },
        },
    },
    traffic: [{ rate: 2.8, spawn }],
    steps: [
        {
            label: 'Split',
            icon: 'fa-object-ungroup',
            title: 'Your data gets servers of its own.',
            text: 'Each database moves to a VPS sized for it. API Maker finds it again with a new connection string: no API changes.',
            detail: 'Move each of your databases to a VPS of its own, sized for its data: more memory for its indexes, fast NVMe '
                + 'disks for its writes. In API Maker only the connection string of the instance changes, from 127.0.0.1 to the '
                + 'private IP of the new server. Every generated API, custom API and schema keeps working as it was.',
            duration: 6.5,
            stillAt: 4.8,
            focus: ['vps2', 'vps3'],
            enter: e => {
                e.setAll('vps2', 'ghost');
                e.setAll('vps3', 'ghost');
            },
            cues: [
                { at: 0.3, run: e => e.log('pg_dump orders | psql -h 10.0.0.21 · data moved to VPS 2', 'info') },
                { at: 0.8, run: e => e.setAll('vps2', 'boot') },
                { at: 1.6, run: e => e.log('instance "orders" · connection string → postgres://…@10.0.0.21:5432/shop', 'ok') },
                { at: 2.2, run: e => e.setAll('vps3', 'boot') },
                { at: 3.1, run: e => e.log('instance "catalog" · connection string → mongodb://…@10.0.0.22:27017', 'ok') },
            ],
        },
        {
            label: 'Private network',
            icon: 'fa-network-wired',
            title: 'Databases stay off the internet.',
            text: 'Apps reach Caddy over HTTPS. API Maker talks to the databases over the private network, their ports closed to everyone else.',
            detail: 'The apps only ever reach Caddy, on ports 443 and 80 of the API server, and Caddy passes their calls to API Maker '
                + 'on the same server. The database servers accept connections from the private IP of the API server alone, so their '
                + 'ports are closed to the internet. API Maker applies authentication, roles and field level access before any query '
                + 'reaches them, and keeps a pool of connections to each database.',
            duration: 6.5,
            stillAt: 4.2,
            focus: ['caddy', 'am', 'pg', 'mongo'],
            cues: [{ at: 0.2, run: e => e.log('firewall · VPS 1: 80 and 443 for the apps · VPS 2 and 3: 5432 and 27017 open to 10.0.0.10 only', 'ok') }],
        },
        {
            label: 'Many databases',
            icon: 'fa-diagram-project',
            title: 'One call, several databases.',
            text: 'A custom API reads orders from PostgreSQL and their products from MongoDB, and answers the app once.',
            detail: 'API Maker speaks to all your databases at once. A custom API reads the orders from PostgreSQL and their '
                + 'products from MongoDB with two calls of g.sys.db, across servers and database types. The apps get one '
                + 'response and never need to know where each part of the data lives.',
            duration: 6.5,
            stillAt: 4.4,
            mode: 'join',
            focus: ['am', 'pg', 'mongo'],
            cues: [{ at: 0.2, run: e => e.log('custom API "orders-with-products" · PostgreSQL + MongoDB in one call', 'info') }],
        },
        {
            label: 'Grow the DB',
            icon: 'fa-up-right-and-down-left-from-center',
            title: 'Resize the database on its own.',
            text: 'The orders database is busy: its VPS grows to 8 vCPU and 32 GB. The API server keeps running and reconnects.',
            detail: 'Each server grows on its own schedule. When the orders database gets busy, resize its VPS: the database '
                + 'restarts, API Maker reconnects on its own, and the API server is never touched. Later, the database can '
                + 'become a cluster of its own, as the Resilient architectures show.',
            duration: 7.5,
            stillAt: 5.8,
            traffic: 1.6,
            focus: ['vps2'],
            enter: e => e.setMeter('pg', 0.92),
            cues: [
                { at: 0.3, run: e => e.log('orders database at 92% CPU · slow queries', 'warn') },
                { at: 2.5, run: e => {
                    e.setAll('vps2', 'boot');
                    e.log('VPS 2 resized to 8 vCPU · 32 GB · PostgreSQL restarting', 'warn');
                } },
                { at: 3.5, run: e => {
                    e.setSub('vps2', '8 vCPU · 32 GB');
                    e.toast('vps2', '8 vCPU · 32 GB', 'ok', 2.4);
                    e.setMeter('pg', 0.4);
                    e.log('PostgreSQL back · API Maker reconnected · 40% CPU', 'ok');
                } },
            ],
        },
        {
            label: 'Existing data',
            icon: 'fa-building',
            title: 'Bring the databases you already have.',
            text: 'Point API Maker at an existing MySQL in your data center, through a private tunnel: ~30 APIs per table, nothing to migrate.',
            detail: 'A database does not have to move to get APIs. Connect API Maker to the MySQL of your ERP in your own '
                + 'data center, through a VPN or an SSH tunnel, and it generates the APIs of every table without changing the '
                + 'database. Old and new data are served side by side, by the same API layer.',
            duration: 7,
            stillAt: 5,
            mode: 'erp',
            focus: ['dc', 'am'],
            cues: [
                { at: 0.3, run: e => e.log('tunnel up · 10.8.0.2 → mysql.erp.local:3306', 'info') },
                { at: 1.4, run: e => {
                    e.pulse('mssql', 'ok');
                    e.log('instance "erp" · MySQL · 184 tables · ~30 APIs per table generated', 'ok');
                } },
            ],
        },
    ],
    metrics: [
        { label: 'Servers', unit: 'VPS + yours', initial: '4', value: e => String(e.count(['vps1', 'vps2', 'vps3', 'dc'])) },
        { label: 'Databases', unit: 'connected', initial: '3', value: e => String(e.count(DATABASES)) },
        { label: 'Capacity', unit: 'req/s', initial: rpsText(capacity(4)), value: e => formatRps(e.capacity(['am'])) },
        { label: 'Orders DB', unit: 'CPU', initial: '0%', value: e => percent(e.meter('pg')) },
    ],
    legend: ['req', 'res', 'write'],
};
