import { DiagramEngine } from '../diagram/diagram.engine';
import { capacity, rpsText } from '../../shared/benchmark';
import { SceneDef, Tone } from '../diagram/diagram.types';
import { caddy, formatRps } from './scene-kit';

/*
 * Many projects, one platform : every project is an admin account of the same API Maker fleet, with its own API
 * path, databases, users, secrets, sandboxes and Git repository. The root user runs the fleet for all of them.
 * Caddy takes the HTTPS calls of every project and balances them over the servers.
 *
 *   Shop app · CRM app · IoT app · (Delivery app)              Root admin
 *                     └──── Caddy : TLS · load balancer ────┘
 *                   Server 1                Server 2
 *     Shop DB     CRM DB     IoT DB     (Delivery DB)     Platform: API Maker DB, Redis
 */

interface Project { app: string; db: string; space: string; tone: Tone; path: string; }

const PROJECTS: Project[] = [
    { app: 'shopApp', db: 'shopDb', space: 'shop', tone: 'a', path: 'shop' },
    { app: 'crmApp', db: 'crmDb', space: 'crm', tone: 'b', path: 'crm' },
    { app: 'iotApp', db: 'iotDb', space: 'iot', tone: 'c', path: 'iot' },
    { app: 'newApp', db: 'newDb', space: 'delivery', tone: 'd', path: 'delivery' },
];
const SERVERS = ['am1', 'am2'];

function spawn(e: DiagramEngine): void {
    if (!e.up('lb')) return;
    const live = PROJECTS.filter(p => e.up(p.app) && e.up(p.db));
    if (!live.length) return;
    const project = live[Math.floor(e.rnd() * live.length)];
    // Custom code runs in the sandboxes of the project it belongs to
    const code = e.mode === 'code' ? e.chance(0.7) : e.chance(0.1);
    e.send([project.app, 'lb', () => e.pick(SERVERS), project.db], { tone: project.tone, back: project.tone, code, work: code ? 0.3 : undefined });
}

export const MULTI_PROJECT: SceneDef = {
    id: 'multi-project',
    aria: 'Diagram of many projects on one API Maker platform. The apps of a shop, a CRM and an IoT project call the same Caddy '
        + 'over HTTPS, which balances them over two API Maker servers run by systemd. Each project is an admin account with its own '
        + 'API path, databases and sandboxes, while Caddy, the servers, API Maker DB and Redis are shared. The root admin runs the '
        + 'fleet and adds projects through the API.',
    nodes: [
        { id: 'shopApp', kind: 'client', label: 'Shop app', icon: 'cart', tone: 'a' },
        { id: 'crmApp', kind: 'client', label: 'CRM app', icon: 'users', tone: 'b' },
        { id: 'iotApp', kind: 'client', label: 'IoT app', icon: 'iot', tone: 'c' },
        { id: 'newApp', kind: 'client', label: 'Delivery app', icon: 'truck', tone: 'd', ghost: true },
        { id: 'root', kind: 'client', label: 'Root admin', icon: 'userTie', tone: 'ok' },
        caddy('lb', 'TLS · load balancer', { detail: 'api.example.com' }),
        { id: 'am1', kind: 'am', label: 'API Maker', threads: 6, role: 'v4.0', sub: '/api/gen/<project>/…' },
        { id: 'am2', kind: 'am', label: 'API Maker', threads: 6, role: 'v4.0', sub: '/api/gen/<project>/…' },
        { id: 'shopDb', kind: 'store', label: 'Shop data', sub: 'PostgreSQL', logo: 'postgresql', detail: 'instance of the shop admin' },
        { id: 'crmDb', kind: 'store', label: 'CRM data', sub: 'MySQL', logo: 'mysql' },
        { id: 'iotDb', kind: 'store', label: 'IoT data', sub: 'MongoDB', logo: 'mongodb' },
        { id: 'newDb', kind: 'store', label: 'Delivery data', sub: 'MariaDB', logo: 'mariadb', ghost: true },
        { id: 'sysdb', kind: 'store', label: 'API Maker DB', sub: 'every project', logo: 'mongodb', detail: 'definitions, split by admin' },
        { id: 'redis', kind: 'store', label: 'Redis', sub: 'cache · events', logo: 'redis', detail: 'keys prefixed by admin' },
    ],
    groups: [
        { id: 'vps1', kind: 'vps', label: 'Server 1', sub: '6 vCPU · 12 GB', members: ['am1'] },
        { id: 'vps2', kind: 'vps', label: 'Server 2', sub: '6 vCPU · 12 GB', members: ['am2'] },
        { id: 'shop', kind: 'region', label: 'Shop', sub: '/shop', icon: 'cart', tone: 'a', members: ['shopDb'] },
        { id: 'crm', kind: 'region', label: 'CRM', sub: '/crm', icon: 'users', tone: 'b', members: ['crmDb'] },
        { id: 'iot', kind: 'region', label: 'IoT', sub: '/iot', icon: 'iot', tone: 'c', members: ['iotDb'] },
        { id: 'delivery', kind: 'region', label: 'Delivery', sub: '/delivery', icon: 'truck', tone: 'd', members: ['newDb'], ghost: true },
        { id: 'platform', kind: 'vps', label: 'Platform data', sub: 'shared', members: ['sysdb', 'redis'] },
    ],
    links: [
        ...PROJECTS.map(p => [p.app, 'lb', 'https'] as [string, string, 'https']),
        ['root', 'lb', 'https'],
        ...SERVERS.map(id => ['lb', id] as [string, string]),
        ...SERVERS.flatMap(id => [...PROJECTS.map(p => [id, p.db]), [id, 'sysdb'], [id, 'redis']] as [string, string][]),
    ],
    layouts: {
        wide: {
            w: 1240,
            h: 560,
            at: {
                shopApp: [330, 36], crmApp: [480, 36], iotApp: [630, 36], newApp: [790, 36], root: [1030, 36],
                lb: [620, 140, 176],
                am1: [420, 300], am2: [820, 300],
                shopDb: [116, 480], crmDb: [324, 480], iotDb: [532, 480], newDb: [740, 480],
                sysdb: [944, 480], redis: [1116, 480],
            },
            // Into the databases right of their project's title
            ports: {
                'root>lb': [0, 45],
                ...Object.fromEntries(SERVERS.flatMap(id => PROJECTS.map(p => [`${id}>${p.db}`, [0, 50] as [number, number]]))),
            },
            lanes: Object.fromEntries(SERVERS.flatMap(id => [...PROJECTS.map(p => p.db), 'sysdb', 'redis'].map(db => [`${id}>${db}`, 392]))),
        },
        tall: {
            w: 480,
            h: 720,
            at: {
                shopApp: [80, 28], crmApp: [240, 28], iotApp: [400, 28],
                lb: [240, 120, 176],
                am1: [125, 262], am2: [355, 262],
                shopDb: [125, 440], crmDb: [355, 440],
                iotDb: [125, 640], sysdb: [355, 640],
            },
            ports: Object.fromEntries(SERVERS.flatMap(id => PROJECTS.map(p => [`${id}>${p.db}`, [0, 50] as [number, number]]))),
            lanes: { 'shopApp>lb': 77, 'iotApp>lb': 77 },
            // A bus between the two columns, down to the projects and the platform
            vias: Object.fromEntries(SERVERS.flatMap(id => ['shopDb', 'crmDb', 'iotDb', 'sysdb'].map(db => [
                `${id}>${db}`,
                [[240, 262], [240, db === 'shopDb' || db === 'crmDb' ? 350 : 528]] as [number, number][],
            ]))),
        },
    },
    traffic: [{ rate: 3, spawn }],
    steps: [
        {
            label: 'Projects',
            icon: 'fa-folder-tree',
            title: 'Every project, a space of its own.',
            text: 'Shop, CRM and IoT are admin accounts of one platform. Each has its own API path, databases, users and secrets.',
            detail: 'Each project is an admin user of the same API Maker installation, with a path of its own in every URL, like '
                + '/api/gen/shop/… and /api/gen/crm/…. It has its own database instances, schemas, custom APIs, secrets, auth '
                + 'providers, users, roles and developers. Projects never see each other\'s data or code.',
            duration: 6.5,
            stillAt: 4.2,
            focus: ['shop', 'crm', 'iot'],
            cues: [{ at: 0.2, run: e => e.log('/api/gen/shop/… · /api/gen/crm/… · /api/gen/iot/… · 3 projects, 1 platform', 'info') }],
        },
        {
            label: 'Isolated code',
            icon: 'fa-cube',
            title: 'Custom code stays in its project.',
            text: 'The custom code of each project runs in sandbox containers of its own, with its own packages.',
            detail: 'Custom APIs, hooks and schedulers of a project run in sandbox containers created for that admin user only, in '
                + 'the languages and with the packages it chose. A heavy job of one project cannot read the files or the memory of another, and '
                + 'idle sandboxes are removed after the minutes the project sets to free resources, or kept warm.',
            duration: 6,
            stillAt: 4,
            mode: 'code',
            focus: ['vps1', 'vps2'],
            cues: [{ at: 0.2, run: e => e.log('shop · custom API "checkout" · ran in a sandbox of the shop project', 'a') }],
        },
        {
            label: 'Shared fleet',
            icon: 'fa-server',
            title: 'One fleet to run for everyone.',
            text: 'Caddy, the servers, API Maker DB and Redis are shared by all projects: size them for the total, run and update them once.',
            detail: 'The projects share Caddy and its certificates, the servers, API Maker DB and Redis, each item stored under the '
                + 'admin it belongs to. You run, monitor, back up and update one platform instead of one per project, and the spare '
                + 'capacity of quiet projects serves the busy ones.',
            duration: 6,
            stillAt: 4,
            focus: ['vps1', 'vps2', 'platform', 'lb'],
            cues: [{ at: 0.2, run: e => e.log('2 servers · 1 API Maker DB · 1 Redis · 3 projects', 'ok') }],
        },
        {
            label: 'Root view',
            icon: 'fa-chart-line',
            title: 'The root user runs the installation.',
            text: 'The root user sees every server and every account, opens them and pauses them. Each admin sees only their own project.',
            detail: 'The root user manages the installation: its settings, the servers of the fleet with their version and their '
                + 'connections, and the admin accounts. Each admin and developer works in an account of their own, with its APIs, its '
                + 'databases and its logs.',
            duration: 6,
            stillAt: 2.6,
            focus: ['root', 'lb', 'vps1', 'vps2'],
            cues: [
                { at: 0.3, run: e => {
                    e.send(['root', 'lb', 'am1'], { tone: 'sync' });
                    e.log('root user · 2 servers · 12 cores · 3 admin accounts', 'sync');
                } },
                { at: 2.4, run: e => e.send(['root', 'lb', 'am2'], { tone: 'sync' }) },
            ],
        },
        {
            label: 'New project',
            icon: 'fa-user-plus',
            title: 'A new project from one API call.',
            text: 'CREATE_ADMIN_USER adds the delivery project: its admin, its secrets, and its APIs pulled from its Git repository.',
            detail: 'Projects can be created by a script or by your own product: one call to the management API of API Maker '
                + 'creates the admin user, saves its secrets, pulls its APIs from its Git repository and returns a deployment hook. '
                + 'The new project is served by the fleet at once.',
            duration: 7,
            stillAt: 5.2,
            focus: ['delivery', 'newApp', 'root'],
            cues: [
                { at: 0.3, run: e => {
                    e.send(['root', 'lb', 'am2', 'sysdb'], { tone: 'write' });
                    e.log('POST …/operate-api-maker-using-api · CREATE_ADMIN_USER "delivery"', 'write');
                } },
                { at: 1.6, run: e => {
                    e.setAll('delivery', 'boot');
                    e.boot('newApp');
                    e.log('delivery · admin created · secret saved · APIs pulled from Git', 'ok');
                } },
            ],
        },
        {
            label: 'Pause',
            icon: 'fa-pause',
            title: 'Pause a project, keep its data.',
            text: 'The IoT project is made inactive: its sandboxes are removed to free resources, and everything it built stays.',
            detail: 'The root user can make an admin user inactive: its sandboxes are removed and its resources freed, while its '
                + 'APIs, settings and data stay in place. Activate it again and it is back as it was. Useful for seasonal projects, '
                + 'trials, and clients who stop paying.',
            duration: 6.5,
            stillAt: 4.6,
            focus: ['iot', 'iotApp'],
            cues: [{ at: 0.5, run: e => {
                e.ghost('iotApp');
                e.setSub('iot', 'paused · data kept');
                e.log('root · admin "iot" made inactive · sandboxes removed · data kept', 'warn');
            } }],
        },
    ],
    metrics: [
        { label: 'Projects', unit: 'active', initial: '3', value: e => String(e.count(PROJECTS.map(p => p.app))) },
        { label: 'Servers', unit: 'shared', initial: '2', value: e => String(e.count(SERVERS)) },
        { label: 'Threads', unit: 'CPU cores', initial: '12', value: e => String(e.threads(SERVERS)) },
        { label: 'Capacity', unit: 'req/s', initial: rpsText(2 * capacity(6)), value: e => formatRps(e.capacity(SERVERS)) },
    ],
    legend: [['a', 'Shop'], ['b', 'CRM'], ['c', 'IoT'], ['d', 'Delivery'], ['write', 'Management API'], ['sync', 'Root user']],
};
