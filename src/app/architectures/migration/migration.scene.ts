import { DiagramEngine } from '../diagram/diagram.engine';
import { NodeDef, SceneDef } from '../diagram/diagram.types';
import { caddy } from '../scenes/scene-kit';

/*
 * From the backend you run today to API Maker, one API at a time. Your project and its database stay on their server.
 * API Maker is installed on a second server and points to that same database : its generated APIs answer at once.
 * Auth is set first, then the frontend uses the generated APIs, then each custom API of the old backend is written
 * again in API Maker and the frontend points to it, one by one, until the old backend answers nothing.
 *
 *                       Web app · Mobile app
 *        ┌───────── Current server ─────────┐          ┌──── New server ────┐
 *   Your backend ─┬─ /login     ─┐                   ┌─ Auth           ─┐    Caddy
 *                 ├─ /products  ─┤                   ├─ Generated APIs ─┤      │
 *                 ├─ …          ─┴── Your database ──┴─ …              ─┴─ API Maker
 */

export type MoveApi = 'login' | 'products' | 'customers' | 'checkout' | 'invoices' | 'reports';

const APIS: MoveApi[] = ['login', 'products', 'customers', 'checkout', 'invoices', 'reports'];

// The box of each API in the old backend, and the box that answers it in API Maker
const OLD: Record<MoveApi, string> = {
    login: 'oLogin', products: 'oProducts', customers: 'oCustomers', checkout: 'oCheckout', invoices: 'oInvoices', reports: 'oReports',
};
const NEW: Record<MoveApi, string> = {
    login: 'nAuth', products: 'nGen', customers: 'nGen', checkout: 'nCheckout', invoices: 'nInvoices', reports: 'nReports',
};
const NEW_BOXES = ['nAuth', 'nGen', 'nCheckout', 'nInvoices', 'nReports'];

// Rows of the boxes of the APIs in the wide layout
const ROW_Y: Record<string, number> = {
    oLogin: 230, oProducts: 290, oCustomers: 350, oCheckout: 410, oInvoices: 470, oReports: 530,
    nAuth: 230, nGen: 320, nCheckout: 410, nInvoices: 470, nReports: 530,
};

// How often the frontend calls each API
const WEIGHTS = [0.1, 0.3, 0.15, 0.2, 0.15, 0.1];

const APPS = ['web', 'mobile'];

// Small box of an API : its path and what it does
function api(id: string, label: string, sub: string, icon: NodeDef['icon'], tone: NodeDef['tone'], more: Partial<NodeDef> = {}): NodeDef {
    return { id, kind: 'tile', label, sub, icon, tone, ...more };
}

function moved(e: DiagramEngine): Partial<Record<MoveApi, boolean>> {
    return (e.vars['moved'] as Partial<Record<MoveApi, boolean>> | undefined) ?? {};
}

function markMoved(e: DiagramEngine, key: MoveApi): void {
    e.vars['moved'] = { ...moved(e), [key]: true };
}

// The new server is there, its account empty : dashed places wait for the APIs
function installed(e: DiagramEngine): void {
    e.setAll('newServer', 'up');
    NEW_BOXES.forEach(id => e.ghost(id));
}

// State at the start of a step : what API Maker already answers
function done(e: DiagramEngine, keys: MoveApi[], ready: string[] = []): void {
    installed(e);
    ready.forEach(id => e.show(id));
    keys.forEach(key => {
        markMoved(e, key);
        e.hide(OLD[key]);
        e.show(NEW[key]);
    });
}

// One API moves : it flies from the old backend into API Maker, where the frontend calls it from then on, and leaves the old backend
function move(e: DiagramEngine, key: MoveApi, text: string): void {
    const step = e.step;
    const from = OLD[key];
    const to = NEW[key];
    if (e.status(to) !== 'up') e.boot(to);
    e.send([from, to], { tone: 'sync', back: null, size: 1.6, speed: 0.75, onEnd: () => {
        if (e.step !== step) return;
        markMoved(e, key);
        e.hide(from);
        e.pulse(to, 'sync');
        e.toast(to, text, 'sync');
    } });
}

function spawn(e: DiagramEngine): void {
    const app = e.weighted(APPS, [0.6, 0.4]);
    if (!app) return;
    const key = APIS[pickIndex(e.rnd())];
    if (moved(e)[key]) {
        if (!e.up('lb') || !e.up(NEW[key])) return;
        e.send([app, 'lb', 'am', NEW[key], 'db'], { tone: 'req', back: 'res', code: key !== 'products' && key !== 'customers' });
        return;
    }
    if (e.up('oGate') && e.up(OLD[key])) e.send([app, 'oGate', OLD[key], 'db'], { tone: 'warn', back: 'warn' });
}

function pickIndex(r: number): number {
    let acc = 0;
    for (let i = 0; i < WEIGHTS.length; i++) {
        acc += WEIGHTS[i];
        if (r < acc) return i;
    }
    return WEIGHTS.length - 1;
}

export const MIGRATION: SceneDef = {
    id: 'migration',
    aria: 'Diagram of a move from a backend you run today to API Maker. A web app and a mobile app call your current backend, '
        + 'whose APIs are small boxes on its server: login, products, customers, checkout, invoices and reports, all on one '
        + 'database of that server. API Maker is installed on a new server and points to the same database, so its generated '
        + 'APIs answer at once. Auth is set first, then the frontend uses the generated APIs for products and customers. Then '
        + 'the custom APIs move into API Maker one by one, and the frontend calls each of them there, until the old backend '
        + 'answers nothing and is switched off. The database never moves.',
    nodes: [
        { id: 'web', kind: 'client', label: 'Web app', icon: 'web' },
        { id: 'mobile', kind: 'client', label: 'Mobile app', icon: 'mobile' },
        { id: 'oGate', kind: 'tile', label: 'Your backend', sub: 'any language', icon: 'server', tone: 'warn', detail: 'routes /api/*' },
        api('oLogin', '/login', 'sign-in', 'key', 'warn'),
        api('oProducts', '/products', 'list · edit', 'table', 'warn'),
        api('oCustomers', '/customers', 'list · edit', 'table', 'warn'),
        api('oCheckout', '/checkout', 'custom logic', 'code', 'warn'),
        api('oInvoices', '/invoices', 'custom logic', 'code', 'warn'),
        api('oReports', '/reports', 'custom logic', 'code', 'warn'),
        { id: 'db', kind: 'store', label: 'Your database', sub: 'PostgreSQL', logo: 'postgresql', detail: 'tables, rows and users stay' },
        caddy('lb', 'TLS · new address', { off: true, detail: 'api.example.com' }),
        { id: 'am', kind: 'am', label: 'API Maker', threads: 4, role: 'v4.1', sub: 'your account', off: true },
        api('nAuth', 'Auth', 'checks tokens', 'lock', 'req', { off: true, detail: 'checks the tokens people have' }),
        api('nGen', 'Generated APIs', 'every table', 'table', 'req', { off: true, detail: 'list, filter, insert, update…' }),
        api('nCheckout', '/checkout', 'TypeScript', 'code', 'req', { off: true }),
        api('nInvoices', '/invoices', 'TypeScript', 'code', 'req', { off: true }),
        api('nReports', '/reports', 'TypeScript', 'code', 'req', { off: true }),
    ],
    groups: [
        { id: 'oldServer', kind: 'vps', label: 'Current server', sub: 'today', members: ['oGate', 'project', 'db'] },
        { id: 'project', kind: 'region', label: 'Your APIs', sub: '/api/*', icon: 'box', tone: 'warn', members: APIS.map(key => OLD[key]) },
        { id: 'newServer', kind: 'vps', label: 'New server', sub: 'by Launchpad', members: ['lb', 'am', 'account'], off: true },
        { id: 'account', kind: 'region', label: 'Your account', sub: '/shop', icon: 'user', tone: 'req', members: NEW_BOXES, off: true },
    ],
    links: [
        ['web', 'oGate', 'https'],
        ['mobile', 'oGate', 'https'],
        ['web', 'lb', 'https'],
        ['mobile', 'lb', 'https'],
        ...APIS.flatMap(key => [['oGate', OLD[key]], [OLD[key], 'db']] as [string, string][]),
        ['lb', 'am'],
        ...NEW_BOXES.flatMap(id => [['am', id], [id, 'db']] as [string, string][]),
    ],
    layouts: {
        wide: {
            w: 1240,
            h: 640,
            at: {
                web: [560, 36], mobile: [700, 36],
                oGate: [120, 380, 150],
                oLogin: [330, 230, 140, 44], oProducts: [330, 290, 140, 44], oCustomers: [330, 350, 140, 44],
                oCheckout: [330, 410, 140, 44], oInvoices: [330, 470, 140, 44], oReports: [330, 530, 140, 44],
                db: [620, 380, 180],
                nAuth: [900, 230, 160, 44], nGen: [900, 320, 160, 104],
                nCheckout: [900, 410, 160, 44], nInvoices: [900, 470, 160, 44], nReports: [900, 530, 160, 44],
                lb: [1130, 150, 170],
                am: [1130, 380],
            },
            ports: { 'web>oGate': [-30, 0], 'mobile>oGate': [-30, 0], 'web>lb': [30, 0], 'mobile>lb': [30, 0] },
            lanes: { 'web>oGate': 78, 'mobile>oGate': 78, 'web>lb': 78, 'mobile>lb': 78 },
            // A bus on each side of the old APIs and of the new ones, into the same database
            vias: {
                ...Object.fromEntries(APIS.flatMap(key => {
                    const y = ROW_Y[OLD[key]];
                    return [[`oGate>${OLD[key]}`, [[230, 380], [230, y]]], [`${OLD[key]}>db`, [[460, y], [460, 380]]]];
                })),
                ...Object.fromEntries(NEW_BOXES.flatMap(id => {
                    const y = ROW_Y[id];
                    return [[`am>${id}`, [[1008, 380], [1008, y]]], [`${id}>db`, [[776, y], [776, 380]]]];
                })),
            },
        },
        tall: {
            w: 480,
            h: 760,
            at: {
                web: [150, 28], mobile: [330, 28],
                oGate: [120, 120, 150],
                lb: [360, 120, 150],
                am: [360, 236],
                oLogin: [120, 230, 130, 40], oProducts: [120, 285, 130, 40], oCustomers: [120, 340, 130, 40],
                oCheckout: [120, 395, 130, 40], oInvoices: [120, 450, 130, 40], oReports: [120, 505, 130, 40],
                nAuth: [360, 345, 150, 40], nGen: [360, 412, 150, 76],
                nCheckout: [360, 485, 150, 40], nInvoices: [360, 540, 150, 40], nReports: [360, 595, 150, 40],
                db: [120, 700, 170],
            },
            lanes: { 'web>oGate': 60, 'mobile>oGate': 60, 'web>lb': 60, 'mobile>lb': 60 },
            // The old APIs : fed down the left edge, into the database by their right. The new ones : fed down the right
            // edge, into the same side of the database
            vias: {
                ...Object.fromEntries(APIS.flatMap(key => {
                    const y = { login: 230, products: 285, customers: 340, checkout: 395, invoices: 450, reports: 505 }[key];
                    return [[`oGate>${OLD[key]}`, [[30, 120], [30, y]]], [`${OLD[key]}>db`, [[211, y], [211, 700]]]];
                })),
                ...Object.fromEntries(NEW_BOXES.flatMap(id => {
                    const y = { nAuth: 345, nGen: 412, nCheckout: 485, nInvoices: 540, nReports: 595 }[id] ?? 0;
                    return [[`am>${id}`, [[462, 236], [462, y]]], [`${id}>db`, [[260, y], [260, 700]]]];
                })),
            },
        },
    },
    traffic: [{ rate: 3, spawn }],
    steps: [
        {
            label: 'Today',
            icon: 'fa-building',
            title: 'Your backend answers every call today.',
            text: 'The frontend calls your backend. Each API is a small box on its server, and they all use one database.',
            detail: 'This is where most teams start: one backend, written in any language, with its APIs and the database on '
                + 'its server. Nothing has to stop for the move. The frontend keeps calling these APIs until each one has a '
                + 'new home, and the database stays where it is from the first step to the last.',
            duration: 6,
            stillAt: 4,
            mode: 'today',
            focus: ['oldServer', 'web', 'mobile'],
            cues: [{ at: 0.2, run: e => e.log('today · 6 APIs on one server · one database · every call goes to your backend', 'warn') }],
        },
        {
            label: 'Install',
            icon: 'fa-rocket',
            title: 'API Maker joins on a new server.',
            text: 'Launchpad installs API Maker on a second server, with Caddy in front. Your backend keeps running as it is.',
            detail: 'API Maker Launchpad installs API Maker on a fresh Ubuntu server over SSH, with Caddy for HTTPS. Your project '
                + 'gets an admin account of its own. Nothing is taken away from the current server, and the users of the '
                + 'frontend see no change: every call still goes to your backend.',
            duration: 6.5,
            stillAt: 4.5,
            focus: ['newServer'],
            cues: [
                { at: 0.4, run: e => {
                    e.setAll('newServer', 'boot');
                    NEW_BOXES.forEach(id => e.ghost(id));
                    e.log('Launchpad · new server · API Maker under systemd · Caddy · HTTPS for api.example.com', 'ok');
                } },
                { at: 2.6, run: e => e.log('admin account "shop" · its API path /shop · empty places for the APIs', 'req') },
            ],
        },
        {
            label: 'Same database',
            icon: 'fa-database',
            title: 'It points to the same database.',
            text: 'The secret of the account gets the connection string of your database. Every table gets its APIs at once.',
            detail: 'API Maker connects to the database of your current server: its connection string goes in the secret of the '
                + 'account. There is no copy and no sync. Both backends read and write the same rows, so the frontend can call '
                + 'either one for any API. Every table gets its generated APIs at once, with filters, sorting, paging and joins.',
            duration: 7,
            stillAt: 5,
            enter: e => installed(e),
            focus: ['newServer', 'db'],
            cues: [
                { at: 0.4, run: e => {
                    e.boot('nGen');
                    e.log('secret of /shop · instance "pg" · the PostgreSQL of your current server · no data copied', 'sync');
                } },
                { at: 1.3, run: e => e.send(['am', 'nGen', 'db'], { tone: 'sync', back: 'sync' }) },
                { at: 2.6, run: e => {
                    e.toast('nGen', '38 tables · APIs ready', 'sync');
                    e.log('/api/gen/shop/pg/shop/products · /customers · /orders … 14 APIs for each table', 'req');
                } },
            ],
        },
        {
            label: 'Auth first',
            icon: 'fa-user-shield',
            title: 'Set auth first.',
            text: 'An API user for the frontend, and a provider that accepts the tokens people already have. Nothing is open.',
            detail: 'Before the frontend calls anything, set who may call what. The frontend gets an API user, and its groups '
                + 'name the APIs it may use. A custom auth provider checks the tokens your backend gives at sign-in, with the '
                + 'same key: a person who signed in at /login calls both backends with the same token. Groups and pre hooks '
                + 'then narrow every call to the rows of that person.',
            duration: 7,
            stillAt: 4.6,
            enter: e => done(e, [], ['nGen']),
            focus: ['nAuth', 'oLogin', 'web'],
            cues: [
                { at: 0.4, run: e => {
                    e.boot('nAuth');
                    e.log('API user "frontend" · groups · auth provider "people" : checks the tokens of /login', 'req');
                } },
                { at: 1.4, run: e => {
                    const step = e.step;
                    e.send(['web', 'oGate', 'oLogin', 'db'], { tone: 'warn', back: 'warn', onEnd: () => {
                        if (e.step !== step) return;
                        e.toast('web', 'signed in · token', 'warn');
                        e.send(['web', 'lb', 'am', 'nAuth'], { tone: 'req', back: 'res', code: true, onEnd: () => {
                            if (e.step === step) e.toast('nAuth', 'same token accepted', 'ok');
                        } });
                    } });
                } },
            ],
        },
        {
            label: 'Generated APIs',
            icon: 'fa-table',
            title: 'The frontend moves to the generated APIs.',
            text: 'Lists and forms of products and customers call API Maker now. Those APIs of your backend go quiet.',
            detail: 'Reading and saving rows is most of what a backend does. The frontend points those calls to the generated '
                + 'APIs of API Maker, one screen at a time: same tables, same rows. /products and /customers of your backend '
                + 'get no calls any more, and there is no code to write for them. If a screen looks wrong, point it back.',
            duration: 7,
            stillAt: 5.4,
            enter: e => done(e, [], ['nGen', 'nAuth']),
            focus: ['nGen', 'oProducts', 'oCustomers', 'web', 'mobile'],
            cues: [
                { at: 0.4, run: e => {
                    move(e, 'products', 'products · live');
                    e.log('frontend · products → https://api.example.com/api/gen/shop/pg/shop/products', 'req');
                } },
                { at: 2.2, run: e => {
                    move(e, 'customers', 'customers · live');
                    e.log('frontend · customers → the generated APIs · /products and /customers of your backend : no calls', 'req');
                } },
            ],
        },
        {
            label: 'First custom API',
            icon: 'fa-code',
            title: 'Then the custom APIs, the first one.',
            text: '/checkout is written again as a custom API of API Maker, one TypeScript function. The frontend points to it.',
            detail: 'Business logic moves one API at a time. /checkout is written again as a custom API, in TypeScript here, '
                + 'reading the same tables. Test it on the API testing page, with real data, before any user sees it. Then '
                + 'the frontend calls /api/custom-api/shop/checkout, and the old /checkout is left without calls. Going back '
                + 'is one URL in the frontend.',
            duration: 7,
            stillAt: 5.4,
            enter: e => done(e, ['products', 'customers'], ['nAuth']),
            focus: ['oCheckout', 'nCheckout'],
            cues: [
                { at: 0.4, run: e => {
                    move(e, 'checkout', '/checkout · live');
                    e.log('custom API "checkout" · TypeScript · tested with real data · then the frontend points to it', 'sync');
                } },
            ],
        },
        {
            label: 'One by one',
            icon: 'fa-list-check',
            title: 'One by one, every API moves.',
            text: '/invoices, then /reports. Last, /login: the token generator moves too, with the same tokens.',
            detail: 'Each API moves when it is ready, and each move is small enough to test '
                + 'and to undo. Last comes /login: a token generator in API Maker signs the same tokens your backend did, so '
                + 'nobody signs in again. Your backend answers fewer calls every week.',
            duration: 8.5,
            stillAt: 7.4,
            enter: e => done(e, ['products', 'customers', 'checkout'], ['nAuth']),
            focus: ['project', 'account'],
            cues: [
                { at: 0.4, run: e => {
                    move(e, 'invoices', '/invoices · live');
                    e.log('custom API "invoices" · TypeScript · the frontend points to it', 'sync');
                } },
                { at: 2.6, run: e => {
                    move(e, 'reports', '/reports · live');
                    e.log('custom API "reports" · TypeScript · the frontend points to it', 'sync');
                } },
                { at: 4.8, run: e => {
                    move(e, 'login', 'token API · live');
                    e.setSub('nAuth', 'token API');
                    e.log('sign-in · token generator of "people" in API Maker · same tokens · nobody signs in again', 'sync');
                } },
            ],
        },
        {
            label: 'Switch off',
            icon: 'fa-power-off',
            title: 'Your backend answers nothing. Switch it off.',
            text: 'Every API is on API Maker, on the same database. The old backend stops, the database stays.',
            detail: 'When the logs of your backend stay empty, stop it. The database is the one it always was: keep it on its '
                + 'server, or give it a server of its own later. What used to be one program is now an account of API Maker, '
                + 'with its APIs, auth, code and Git, on servers you can grow.',
            duration: 7,
            stillAt: 5,
            enter: e => {
                done(e, APIS, []);
                e.setSub('nAuth', 'token API');
            },
            focus: ['newServer', 'db'],
            cues: [
                { at: 1.6, run: e => {
                    e.setAll('project', 'off');
                    e.hide('oGate');
                    e.setSub('oldServer', 'database only');
                    e.log('your backend · no call in 30 days · stopped · the database keeps serving API Maker', 'ok');
                } },
            ],
        },
    ],
    metrics: [
        { label: 'APIs moved', unit: 'of 6', initial: '0', value: e => String(APIS.filter(key => moved(e)[key]).length) },
        { label: 'Old backend', unit: 'status', initial: 'on', value: e => (e.up('oGate') ? 'on' : 'off') },
        { label: 'Databases', unit: 'the same one', initial: '1', value: () => '1' },
        { label: 'Downtime', unit: 'seconds', initial: '0', value: () => '0' },
    ],
    legend: [['warn', 'Your backend'], ['req', 'API Maker · request'], ['res', 'API Maker · answer'], ['sync', 'Connect · move an API']],
};
