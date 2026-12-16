import { DiagramEngine } from '../../architectures/diagram/diagram.engine';
import { capacity, rpsText } from '../../shared/benchmark';
import { SceneDef, Tone } from '../../architectures/diagram/diagram.types';
import { caddy, formatRps } from '../../architectures/scenes/scene-kit';
import { INTO_SVC, SVC_W, account, code, data, engine } from './ms-kit';

/*
 * One installation, many services : each service is an admin account of the same API Maker, with its own API path,
 * database, languages, secrets and Git repository. The process, API Maker DB and Redis are shared. People sign in once
 * at Identity, whose token generator signs a token with its private key : every other service checks that token with
 * the public key in its own secret, without calling Identity. A push to the repository of one service deploys that
 * service only, and a new service comes from one call of the management API.
 *
 *   Web shop · Mobile app                            CI pipeline · Root admin
 *            └──────── Caddy : TLS · one address ────────┘
 *                    API Maker                     Platform data : API Maker DB, Redis
 *     Identity     Catalog      Orders       Payments     (Shipping)
 *     people       its data     its data     its data     (its data)
 */

interface Svc { region: string; api: string; db: string; tone: Tone; weight: number; }

const SERVICES: Svc[] = [
    { region: 'identity', api: 'idApi', db: 'idDb', tone: 'write', weight: 0.1 },
    { region: 'catalog', api: 'catalogApi', db: 'catalogDb', tone: 'a', weight: 0.45 },
    { region: 'orders', api: 'ordersApi', db: 'ordersDb', tone: 'b', weight: 0.3 },
    { region: 'payments', api: 'paymentsApi', db: 'paymentsDb', tone: 'c', weight: 0.15 },
    { region: 'shipping', api: 'shippingApi', db: 'shippingDb', tone: 'd', weight: 0.1 },
];

// The services that check the token of Identity, and answer while it is down
const CHECKERS = SERVICES.filter(s => s.region !== 'identity');

function spawn(e: DiagramEngine): void {
    if (!e.up('lb')) return;
    const app = e.weighted(['web', 'mobile'], [0.6, 0.4]);
    if (!app) return;
    // Sign-ins and new tokens : the token generator of Identity, in its sandbox
    if (e.mode === 'signin' && e.chance(0.45)) {
        if (e.up('idApi')) e.send([app, 'lb', 'am', 'idApi', 'idDb'], { tone: 'write', back: 'write', code: true });
        return;
    }
    const pool = e.mode === 'signin' || e.mode === 'token' ? CHECKERS : SERVICES;
    const live = pool.filter(s => e.up(s.api) && e.up(s.db));
    const svc = live.length ? live[Math.floor(e.rnd() * live.length)] : null;
    if (!svc) return;
    // Their custom code runs in the sandboxes of their own account. The token validators too
    const code = e.mode === 'code' || e.mode === 'token' ? e.chance(0.8) : e.chance(0.3);
    e.send([app, 'lb', 'am', svc.api, svc.db], { tone: svc.tone, back: svc.tone, code });
}

export const SERVICE_PER_ACCOUNT: SceneDef = {
    id: 'service-per-account',
    aria: 'Diagram of microservices on one API Maker installation. A web shop and a mobile app call one address, where Caddy '
        + 'passes the calls to API Maker, run by systemd. Identity, Catalog, Orders and Payments are admin accounts of that '
        + 'installation, each with its own API path, code in its own language and database of its own. People sign in once at '
        + 'Identity, and the other services check its token with a public key, even while Identity is down. A CI pipeline '
        + 'deploys one service with its deployment hook, and the root admin adds a Shipping service with one call. API Maker DB '
        + 'and Redis are shared.',
    nodes: [
        { id: 'web', kind: 'client', label: 'Web shop', icon: 'web' },
        { id: 'mobile', kind: 'client', label: 'Mobile app', icon: 'mobile' },
        { id: 'ci', kind: 'client', label: 'CI pipeline', icon: 'git', tone: 'ok' },
        { id: 'root', kind: 'client', label: 'Root admin', icon: 'userTie', tone: 'ok' },
        caddy('lb', 'TLS · one address', { detail: 'api.example.com' }),
        engine('am', 8, 'every account', { detail: ':38246 · one process' }),
        { id: 'sysdb', kind: 'store', label: 'API Maker DB', sub: 'every account', logo: 'mongodb', detail: 'definitions, split by account' },
        { id: 'redis', kind: 'store', label: 'Redis', sub: 'cache · locks', logo: 'redis', detail: 'keys of each account apart' },
        code('idApi', 'Sign-in API', 'TypeScript', 'key', 'write', { detail: 'token generator : private key' }),
        data('idDb', 'People', 'PostgreSQL', 'postgresql'),
        code('catalogApi', 'Products API', 'TypeScript', 'code', 'a', { role: 'v8' }),
        data('catalogDb', 'Catalog data', 'MongoDB', 'mongodb'),
        code('ordersApi', 'Checkout API', 'TypeScript', 'code', 'b', { role: 'v12' }),
        data('ordersDb', 'Orders data', 'PostgreSQL', 'postgresql'),
        code('paymentsApi', 'Charges API', 'TypeScript', 'code', 'c', { role: 'v5' }),
        data('paymentsDb', 'Payments data', 'MariaDB', 'mariadb'),
        code('shippingApi', 'Parcels API', 'TypeScript', 'code', 'd', { role: 'v1', ghost: true }),
        data('shippingDb', 'Shipping data', 'MySQL', 'mysql', { ghost: true }),
    ],
    groups: [
        { id: 'server', kind: 'vps', label: 'Server', sub: '8 vCPU · 16 GB', members: ['am'] },
        { id: 'platform', kind: 'vps', label: 'Platform data', sub: 'shared', members: ['sysdb', 'redis'] },
        account('identity', 'Identity', 'identity', 'users', 'write', ['idApi', 'idDb']),
        account('catalog', 'Catalog', 'catalog', 'tag', 'a', ['catalogApi', 'catalogDb']),
        account('orders', 'Orders', 'orders', 'cart', 'b', ['ordersApi', 'ordersDb']),
        account('payments', 'Payments', 'payments', 'bank', 'c', ['paymentsApi', 'paymentsDb']),
        account('shipping', 'Shipping', 'shipping', 'truck', 'd', ['shippingApi', 'shippingDb'], { ghost: true }),
    ],
    links: [
        ['web', 'lb', 'https'],
        ['mobile', 'lb', 'https'],
        ['ci', 'lb', 'https'],
        ['root', 'lb', 'https'],
        ['lb', 'am'],
        ['am', 'sysdb'],
        ['am', 'redis'],
        ...SERVICES.flatMap(s => [['am', s.api], [s.api, s.db]] as [string, string][]),
    ],
    tokens: [{ key: 'jwt', icon: 'key', label: 'Token', tone: 'write', holder: 'idApi' }],
    layouts: {
        wide: {
            w: 1250,
            h: 600,
            at: {
                web: [330, 36], mobile: [470, 36], ci: [870, 36], root: [1080, 36],
                lb: [600, 140, 176],
                am: [600, 290],
                sysdb: [930, 290], redis: [1130, 290],
                idApi: [150, 450, SVC_W], idDb: [150, 540, SVC_W],
                catalogApi: [388, 450, SVC_W], catalogDb: [388, 540, SVC_W],
                ordersApi: [626, 450, SVC_W], ordersDb: [626, 540, SVC_W],
                paymentsApi: [864, 450, SVC_W], paymentsDb: [864, 540, SVC_W],
                shippingApi: [1102, 450, SVC_W], shippingDb: [1102, 540, SVC_W],
            },
            // The calls of the apps on the left of Caddy, the pipeline and the root admin on its right
            ports: {
                'web>lb': [0, -40], 'mobile>lb': [0, -40], 'ci>lb': [0, 40], 'root>lb': [0, 40],
                'am>redis': [36, 0],
                ...Object.fromEntries(SERVICES.map(s => [`am>${s.api}`, INTO_SVC])),
            },
            // A bus under the server, down to every account. Redis : under API Maker DB
            lanes: { 'am>redis': 1030, ...Object.fromEntries(SERVICES.map(s => [`am>${s.api}`, 366])) },
        },
        tall: {
            w: 480,
            h: 990,
            at: {
                web: [78, 28], mobile: [222, 28], ci: [384, 28],
                lb: [240, 118, 176],
                am: [240, 255],
                idApi: [124, 400, SVC_W], idDb: [124, 485, SVC_W],
                catalogApi: [356, 400, SVC_W], catalogDb: [356, 485, SVC_W],
                ordersApi: [124, 620, SVC_W], ordersDb: [124, 705, SVC_W],
                paymentsApi: [356, 620, SVC_W], paymentsDb: [356, 705, SVC_W],
                shippingApi: [124, 840, SVC_W], shippingDb: [124, 925, SVC_W],
            },
            ports: {
                'web>lb': [0, -40], 'mobile>lb': [0, -40], 'ci>lb': [0, 40],
                ...Object.fromEntries(SERVICES.map(s => [`am>${s.api}`, INTO_SVC])),
            },
            lanes: { 'am>idApi': 323, 'am>catalogApi': 323 },
            // Down between the two columns to the second and third rows
            vias: {
                'am>ordersApi': [[240, 323], [240, 542], [200, 542]],
                'am>paymentsApi': [[240, 323], [240, 542], [432, 542]],
                'am>shippingApi': [[240, 323], [240, 762], [200, 762]],
            },
        },
    },
    traffic: [{ rate: 3, spawn }],
    steps: [
        {
            label: 'Services',
            icon: 'fa-cubes',
            title: 'Every service is an admin account.',
            text: 'Identity, Catalog, Orders and Payments are admin accounts of one installation. Each answers under its own path.',
            detail: 'Each service is an admin account of the same API Maker installation. Its API path is in every URL: '
                + '/api/custom-api/orders/checkout, /api/schema/catalog/…. The account holds the custom APIs, hooks, events, '
                + 'schedulers, schemas and settings of that service, and nothing of the others. The apps call one address for all of them.',
            duration: 6.5,
            stillAt: 4.4,
            focus: ['identity', 'catalog', 'orders', 'payments'],
            cues: [{ at: 0.2, run: e => e.log('/api/…/identity/… · /api/…/catalog/… · /api/…/orders/… · /api/…/payments/… · 4 services, 1 installation', 'info') }],
        },
        {
            label: 'Own data',
            icon: 'fa-database',
            title: 'Each service owns its data.',
            text: 'Catalog keeps MongoDB, Orders PostgreSQL, Payments MariaDB. A service reaches only the databases of its own secret.',
            detail: 'The connection strings of a service live in the secret of its account. The other accounts never see them, so '
                + 'a service never reads the tables of another one: it asks that service through its API. Each service picks the '
                + 'database that suits it, PostgreSQL, MySQL, MariaDB or MongoDB, and changes it without touching the others.',
            duration: 6.5,
            stillAt: 4.4,
            focus: ['idDb', 'catalogDb', 'ordersDb', 'paymentsDb'],
            cues: [
                { at: 0.3, run: e => e.log('secret of /orders · instance "pg" · only Orders can reach it', 'b') },
                { at: 2.6, run: e => e.log('secret of /payments · instance "mariadb" · only Payments can reach it', 'c') },
            ],
        },
        {
            label: 'Own code',
            icon: 'fa-code',
            title: 'Each service runs its own code.',
            text: 'The search of Catalog, the checkout of Orders, the charges of Payments: each account runs its code in sandboxes of its own.',
            detail: 'The code of an account runs in sandbox containers made for that account, with the packages '
                + 'it added. A heavy package of one service never lands in the sandboxes of another one, and a crash of its code '
                + 'stays in its own sandbox. The other services keep answering.',
            duration: 6,
            stillAt: 4,
            mode: 'code',
            focus: ['server', 'catalogApi', 'ordersApi', 'paymentsApi'],
            cues: [{ at: 0.2, run: e => e.log('/orders · custom API "checkout" · ran in a sandbox of the Orders account', 'b') }],
        },
        {
            label: 'Sign in',
            icon: 'fa-right-to-bracket',
            title: 'People sign in once, at Identity.',
            text: 'The app sends the password to the token API of Identity. Its token generator signs a token with a private key.',
            detail: 'Identity is an admin account like the others. Its auth provider "people" is a custom one: its token generator '
                + 'checks the email and the password against the people table, then signs a short token with the private key '
                + 'kept in the secret of Identity. Only Identity holds that key, so only Identity can make tokens.',
            duration: 6.5,
            stillAt: 3.6,
            mode: 'signin',
            traffic: 0.6,
            focus: ['identity', 'mobile'],
            cues: [{ at: 0.3, run: e => {
                const step = e.step;
                e.send(['mobile', 'lb', 'am', 'idApi', 'idDb'], { tone: 'write', back: 'write', code: true, onEnd: () => {
                    if (e.step !== step) return;
                    e.token('jwt', 'mobile');
                    e.toast('mobile', 'token · 15 min', 'write');
                } });
                e.log('POST /api/system-api/identity/token · { "name": "people", "email": "alice@…" } → signed token', 'write');
            } }],
        },
        {
            label: 'One token',
            icon: 'fa-key',
            title: 'The same token opens every service.',
            text: 'Catalog, Orders and Payments check it with the public key in their own secrets. Even while Identity is down.',
            detail: 'Every other service has a custom auth provider with the same name. Its token validator checks the signature '
                + 'and the expiry with the public key of Identity, kept in the secret of that service, and returns the claims: '
                + 'the person and their roles, in g.req.auth.authCustom. The groups and hooks of each service then decide what '
                + 'that person may do there. No call goes to Identity, so if Identity is down, people who signed in keep '
                + 'working: only new sign-ins wait.',
            duration: 8,
            stillAt: 4.4,
            mode: 'token',
            enter: e => e.token('jwt', 'mobile'),
            focus: ['mobile', 'identity', 'catalog', 'orders', 'payments'],
            cues: [
                { at: 0.3, run: e => e.log('x-custom-authorization : the token of Identity · checked by /catalog, /orders and /payments', 'info') },
                { at: 2.6, run: e => {
                    e.fail('idDb');
                    e.fail('idApi');
                    e.log('/identity · database down · sign-ins wait · tokens still checked by every service', 'bad');
                } },
                { at: 6.6, run: e => {
                    e.recover('idDb');
                    e.recover('idApi');
                    e.log('/identity · back · sign-ins go through', 'ok');
                } },
            ],
        },
        {
            label: 'Own deploys',
            icon: 'fa-code-branch',
            title: 'Each service ships on its own.',
            text: 'Orders has its own Git repository. A push calls its deployment hook: Orders moves to v13, the others keep serving.',
            detail: 'Each account has its own Git repository and branch. A push to the repository of Orders runs its CI, which calls '
                + 'the deployment hook of the Orders account. API Maker pulls that branch, runs the new migration scripts of '
                + 'Orders, and every server serves the new version at once. Catalog and Payments are not touched.',
            duration: 7,
            stillAt: 4.6,
            focus: ['ci', 'orders', 'lb'],
            cues: [
                { at: 0.4, run: e => {
                    const step = e.step;
                    e.send(['ci', 'lb', 'am', 'ordersApi'], { tone: 'ok', back: null, onEnd: () => {
                        if (e.step !== step) return;
                        e.setRole('ordersApi', 'v13');
                        e.pulse('ordersApi', 'ok');
                        e.toast('ordersApi', 'v13 live', 'ok');
                    } });
                    e.log('GET /api/sites/deploy/orders/ci?token=…&secret=…&branch=main', 'ok');
                } },
                { at: 2.6, run: e => e.log('/orders · branch main pulled · 1 migration script run · v13 served by every server', 'ok') },
            ],
        },
        {
            label: 'New service',
            icon: 'fa-user-plus',
            title: 'A new service from one call.',
            text: 'The management API creates the Shipping account, saves its secret and pulls its APIs from its own repository.',
            detail: 'A script, or your own platform, calls the management API of the installation: CREATE_ADMIN_USER makes the '
                + 'account with its API path, saves its secret, pulls its Git repository and answers its deployment hook. '
                + 'Shipping is served by the installation at once, next to the others.',
            duration: 7,
            stillAt: 5.2,
            focus: ['root', 'shipping', 'lb'],
            cues: [
                { at: 0.3, run: e => {
                    e.send(['root', 'lb', 'am', 'sysdb'], { tone: 'ok' });
                    e.log('POST …/operate-api-maker-using-api · CREATE_ADMIN_USER · apiPath "shipping"', 'ok');
                } },
                { at: 1.7, run: e => {
                    e.setAll('shipping', 'boot');
                    e.log('/shipping · account created · secret saved · APIs pulled from its repository', 'ok');
                } },
            ],
        },
        {
            label: 'One platform',
            icon: 'fa-chart-line',
            title: 'One installation to run.',
            text: 'The process, API Maker DB and Redis are shared. The root user sees every service, each account its own.',
            detail: 'All the services share the servers, Caddy and its certificates, API Maker DB and Redis, each item stored under '
                + 'the account it belongs to. You run, back up and update one installation instead of one stack per service. The '
                + 'root user sees every account and every server, each account sees only its own items.',
            duration: 6,
            stillAt: 2.6,
            focus: ['root', 'lb', 'server', 'platform'],
            cues: [
                { at: 0.3, run: e => {
                    e.send(['root', 'lb', 'am', 'redis'], { tone: 'sync' });
                    e.log('root user · 5 accounts, every server · each account sees only its own', 'sync');
                } },
                { at: 2.2, run: e => e.send(['root', 'lb', 'am', 'sysdb'], { tone: 'sync' }) },
            ],
        },
    ],
    metrics: [
        { label: 'Services', unit: 'accounts', initial: '4', value: e => String(e.count(SERVICES.map(s => s.api))) },
        { label: 'Installations', unit: 'to run', initial: '1', value: () => '1' },
        { label: 'Sign-ins', unit: 'per person', initial: '1', value: () => '1' },
        { label: 'Capacity', unit: 'req/s, shared', initial: rpsText(capacity(8)), value: e => formatRps(e.capacity(['am'])) },
    ],
    legend: [['write', 'Identity · sign-in'], ['a', 'Catalog'], ['b', 'Orders'], ['c', 'Payments'], ['d', 'Shipping'], ['ok', 'Deploy · management API'], ['sync', 'Root user']],
};
