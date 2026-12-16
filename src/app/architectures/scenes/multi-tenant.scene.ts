import { DiagramEngine } from '../diagram/diagram.engine';
import { SceneDef, Tone } from '../diagram/diagram.types';
import { caddy } from './scene-kit';

/*
 * Multi-tenant, a database per customer : one product and one set of APIs. A multi-tenant instance points to
 * a table of tenants (username, encrypted connection string). A request names its tenant in the instance of the
 * path, /api/gen/saas/crm::acme/…, and API Maker runs it on that tenant's database, with a pool of its own.
 *
 *   Acme · Globex · Initech · (Umbrella)          apps of the customers, over HTTPS
 *                 Caddy : TLS · load balancer
 *            Server 1        Server 2
 *   Tenant DB 1: Acme, Globex   Tenant DB 2: Initech   Umbrella's data center   Catalog: tenants, Redis
 */

interface Tenant { app: string; db: string; tone: Tone; name: string; }

const TENANTS: Tenant[] = [
    { app: 'acmeApp', db: 'acmeDb', tone: 'a', name: 'acme' },
    { app: 'globexApp', db: 'globexDb', tone: 'b', name: 'globex' },
    { app: 'initechApp', db: 'initechDb', tone: 'c', name: 'initech' },
    { app: 'umbrellaApp', db: 'umbrellaDb', tone: 'd', name: 'umbrella' },
];
const SERVERS = ['am1', 'am2'];

function spawn(e: DiagramEngine): void {
    if (!e.up('lb')) return;
    const live = TENANTS.filter(t => e.up(t.app) && e.up(t.db));
    if (!live.length) return;
    const tenant = live[Math.floor(e.rnd() * live.length)];
    request(e, tenant, e.mode === 'lookup' && e.chance(0.45));
}

// A request of a tenant : its first one on a server reads the tenants table, then its own database
function request(e: DiagramEngine, tenant: Tenant, lookup: boolean): void {
    e.send([tenant.app, 'lb', () => e.pick(SERVERS), tenant.db], {
        tone: tenant.tone,
        back: tenant.tone,
        onHop: (_, node, path) => {
            if (!lookup || node !== path[2] || path.length > 3) return;
            e.send([node, 'tenants'], { tone: 'sync', size: 0.8 });
        },
    });
}

export const MULTI_TENANT: SceneDef = {
    id: 'multi-tenant',
    aria: 'Diagram of multi-tenant API Maker with a database per customer. The apps of Acme, Globex and Initech call the same '
        + 'APIs over HTTPS through Caddy and two API Maker servers run by systemd. Each request names its tenant, and API Maker reads the '
        + 'connection string of that tenant from a tenants table, then runs the request on the database of that customer: two '
        + 'small tenants share a database server, a big one has its own, and a new one keeps its data in its own data center.',
    nodes: [
        { id: 'acmeApp', kind: 'client', label: 'Acme', icon: 'building', tone: 'a' },
        { id: 'globexApp', kind: 'client', label: 'Globex', icon: 'building', tone: 'b' },
        { id: 'initechApp', kind: 'client', label: 'Initech', icon: 'building', tone: 'c' },
        { id: 'umbrellaApp', kind: 'client', label: 'Umbrella', icon: 'hospital', tone: 'd', ghost: true },
        caddy('lb', 'TLS · load balancer', { detail: 'app.example.com' }),
        { id: 'am1', kind: 'am', label: 'API Maker', threads: 4, role: 'v4.0', sub: 'crm::<tenant>', detail: 'a pool per tenant' },
        { id: 'am2', kind: 'am', label: 'API Maker', threads: 4, role: 'v4.0', sub: 'crm::<tenant>', detail: 'a pool per tenant' },
        { id: 'acmeDb', kind: 'store', label: 'acme', sub: 'PostgreSQL', logo: 'postgresql', detail: 'database acme_crm' },
        { id: 'globexDb', kind: 'store', label: 'globex', sub: 'PostgreSQL', logo: 'postgresql', detail: 'database globex_crm' },
        { id: 'initechDb', kind: 'store', label: 'initech', sub: 'PostgreSQL', logo: 'postgresql', detail: '2 TB · own server' },
        { id: 'umbrellaDb', kind: 'store', label: 'umbrella', sub: 'PostgreSQL', logo: 'postgresql', ghost: true, detail: 'via a private tunnel' },
        { id: 'tenants', kind: 'store', label: 'Tenants table', sub: 'connection strings', logo: 'postgresql', detail: 'encrypted column' },
        { id: 'redis', kind: 'store', label: 'Redis', sub: 'cache per tenant', logo: 'redis', detail: 'cluster events' },
    ],
    groups: [
        { id: 'vps1', kind: 'vps', label: 'Server 1', sub: '4 vCPU · 8 GB', members: ['am1'] },
        { id: 'vps2', kind: 'vps', label: 'Server 2', sub: '4 vCPU · 8 GB', members: ['am2'] },
        { id: 'shared', kind: 'vps', label: 'Tenant DB 1', sub: 'shared', tag: 'small tenants', tone: 'info', members: ['acmeDb', 'globexDb'] },
        { id: 'dedicated', kind: 'vps', label: 'Tenant DB 2', sub: '64 GB RAM', tag: 'dedicated', tone: 'c', members: ['initechDb'] },
        { id: 'onprem', kind: 'region', label: 'Umbrella', sub: 'on premises', icon: 'hospital', tone: 'd', members: ['umbrellaDb'], ghost: true },
        { id: 'catalog', kind: 'vps', label: 'Platform', sub: '4 vCPU · 8 GB', members: ['tenants', 'redis'] },
    ],
    links: [
        ...TENANTS.map(t => [t.app, 'lb', 'https'] as [string, string, 'https']),
        ...SERVERS.map(id => ['lb', id] as [string, string]),
        ...SERVERS.flatMap(id => [...TENANTS.map(t => [id, t.db]), [id, 'tenants'], [id, 'redis']] as [string, string][]),
    ],
    layouts: {
        wide: {
            w: 1200,
            h: 560,
            at: {
                acmeApp: [360, 36], globexApp: [500, 36], initechApp: [640, 36], umbrellaApp: [790, 36],
                lb: [580, 140, 176],
                am1: [400, 300], am2: [760, 300],
                acmeDb: [122, 480], globexDb: [294, 480], initechDb: [496, 480], umbrellaDb: [702, 480],
                tenants: [908, 480], redis: [1080, 480],
            },
            ports: Object.fromEntries(SERVERS.map(id => [`${id}>umbrellaDb`, [0, 50] as [number, number]])),
            lanes: Object.fromEntries(SERVERS.flatMap(id => [...TENANTS.map(t => t.db), 'tenants', 'redis'].map(db => [`${id}>${db}`, 392]))),
        },
        tall: {
            w: 480,
            h: 680,
            at: {
                acmeApp: [90, 28], globexApp: [240, 28], initechApp: [390, 28],
                lb: [240, 120, 176],
                am1: [125, 262], am2: [355, 262],
                acmeDb: [125, 440], globexDb: [355, 440],
                initechDb: [125, 610], tenants: [355, 610],
            },
            lanes: { 'acmeApp>lb': 77, 'initechApp>lb': 77 },
            // A bus between the two columns
            vias: Object.fromEntries(SERVERS.flatMap(id => ['acmeDb', 'globexDb', 'initechDb', 'tenants'].map(db => [
                `${id}>${db}`,
                [[240, 262], [240, db === 'acmeDb' || db === 'globexDb' ? 355 : 528]] as [number, number][],
            ]))),
        },
    },
    traffic: [{ rate: 3, spawn }],
    steps: [
        {
            label: 'One API',
            icon: 'fa-layer-group',
            title: 'One set of APIs for every customer.',
            text: 'Every customer calls the same APIs. The tenant is part of the path: /api/gen/saas/crm::acme/crm/customers.',
            detail: 'The product has one set of APIs, schemas and custom code. The instance "crm" is marked as a multi-tenant '
                + 'structure, and each request names its tenant after two colons: crm::acme, crm::globex. API Maker runs the '
                + 'same API on the database of that customer, with the same permissions and hooks for all of them.',
            duration: 6.5,
            stillAt: 4.2,
            focus: ['acmeApp', 'globexApp', 'initechApp', 'vps1', 'vps2'],
            cues: [{ at: 0.2, run: e => e.log('GET /api/gen/saas/crm::acme/crm/customers · GET …/crm::globex/… · same API', 'info') }],
        },
        {
            label: 'Tenant lookup',
            icon: 'fa-table',
            title: 'Each tenant is a row of a table.',
            text: 'A tenants table holds the connection string of every customer, encrypted. API Maker reads it once and keeps a pool.',
            detail: 'The instance points to a table of your own, through a secret: which column holds the username of the tenant, '
                + 'which one holds its connection string, and an optional filter such as active tenants only. On the first request '
                + 'of a tenant, API Maker reads its row, decrypts the connection string, opens a pool for that tenant and reuses '
                + 'it for the next requests.',
            duration: 6.5,
            stillAt: 3.6,
            mode: 'lookup',
            focus: ['tenants', 'vps1', 'vps2'],
            cues: [
                { at: 0.3, run: e => {
                    request(e, TENANTS[0], true);
                    e.log('crm::acme · first request · tenants table read · connection string decrypted · pool opened', 'sync');
                } },
                { at: 2.2, run: e => request(e, TENANTS[1], true) },
            ],
        },
        {
            label: 'Isolated data',
            icon: 'fa-lock',
            title: 'Every customer in a database of its own.',
            text: 'The data of Acme is only ever in the database of Acme. A query of one tenant cannot touch another tenant.',
            detail: 'Isolation does not rely on a tenant_id column that every query must remember: each customer has a separate '
                + 'database, so a request of one tenant is physically unable to read the data of another. Backups, restores, '
                + 'exports and deletions happen per customer.',
            duration: 6,
            stillAt: 4,
            focus: ['shared', 'dedicated'],
            cues: [{ at: 0.2, run: e => e.log('crm::globex → database globex_crm only · acme_crm is out of reach', 'ok') }],
        },
        {
            label: 'Placement',
            icon: 'fa-server',
            title: 'Each customer where it fits.',
            text: 'Small tenants share a database server. A large one gets its own server. Moving one only changes its row.',
            detail: 'Where a tenant\'s database lives is only a connection string. Put many small customers on a shared server, '
                + 'give a large one a server of its own, move one when it grows: copy its database, update its row, and call the '
                + 'multiTenantInstanceUpdated system API so every server resets its pool.',
            duration: 6.5,
            stillAt: 3.4,
            focus: ['shared', 'dedicated', 'redis'],
            cues: [
                { at: 0.4, run: e => {
                    e.send(['am1', 'tenants'], { tone: 'write', onEnd: () => {
                        if (!e.has('redis')) return;
                        e.send(['am1', 'redis', 'am2'], { tone: 'sync', back: null, onEnd: () => e.pulse('am2', 'ok') });
                    } });
                    e.log('globex row updated · sys.system.multiTenantInstanceUpdated · pools reset on every server', 'write');
                } },
            ],
        },
        {
            label: 'New customer',
            icon: 'fa-user-plus',
            title: 'A new customer is a new row.',
            text: 'Umbrella keeps its data in its own data center. Insert its row, and its users are served at once.',
            detail: 'Onboarding a customer is creating its database, running your migrations on it, and inserting one row in the '
                + 'tenants table. A regulated customer can even keep its database in its own data center, reached through a '
                + 'private tunnel, while using the same product as everyone else.',
            duration: 7,
            stillAt: 5.4,
            focus: ['onprem', 'umbrellaApp', 'tenants'],
            cues: [
                { at: 0.3, run: e => {
                    e.send(['am2', 'tenants'], { tone: 'write' });
                    e.log('INSERT INTO tenants (username, connection_string) VALUES (\'umbrella\', \'<encrypted>\')', 'write');
                } },
                { at: 1.4, run: e => {
                    e.setAll('onprem', 'boot');
                    e.boot('umbrellaApp');
                    e.log('crm::umbrella · served · data stays in the data center of Umbrella', 'ok');
                } },
            ],
        },
        {
            label: 'Scale out',
            icon: 'fa-arrows-left-right',
            title: 'Servers for everyone, databases per customer.',
            text: 'Add API servers as the product grows: every server serves every tenant, with its own pools and a cache per tenant.',
            detail: 'API servers are shared by all tenants and scale like any fleet of API Maker: add servers behind Caddy and each '
                + 'one serves every tenant, opening pools on demand. Cached responses are kept per tenant, so one customer never '
                + 'receives the cache of another.',
            duration: 6,
            stillAt: 4,
            traffic: 1.5,
            focus: ['lb', 'vps1', 'vps2', 'redis'],
            cues: [{ at: 0.2, run: e => e.log('2 servers × 3 tenants · 6 pools · cache keys per tenant', 'info') }],
        },
    ],
    metrics: [
        { label: 'Tenants', unit: 'customers', initial: '3', value: e => String(e.count(TENANTS.map(t => t.app))) },
        { label: 'Databases', unit: 'one per tenant', initial: '3', value: e => String(e.count(TENANTS.map(t => t.db))) },
        { label: 'API servers', unit: 'shared', initial: '2', value: e => String(e.count(SERVERS)) },
        { label: 'Pools', unit: 'tenant × server', initial: '6', value: e => String(e.count(TENANTS.map(t => t.db)) * e.count(SERVERS)) },
    ],
    legend: [['a', 'Acme'], ['b', 'Globex'], ['c', 'Initech'], ['d', 'Umbrella'], ['sync', 'Tenant lookup'], 'write'],
};
