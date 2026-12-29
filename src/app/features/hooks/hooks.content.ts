import { HOOKS_SCENE } from '../feature-diagram/scenes/hooks.scene';
import { FeatureInfo } from '../feature-page/feature-page.types';
import { V_API_HOOKS } from '../../videos/data/videos/api-hooks';
import { screen } from '../../shared/walk/screens';

export const HOOKS_PAGE: FeatureInfo = {
    slug: 'hooks',
    name: 'Pre & Post Hooks',
    tagline: 'Run your own code before and after any API, without touching the API itself.',
    summary: 'An API hook is a function of yours which runs inside a call. A pre hook runs before the API: it can check the request, '
        + 'change it, or refuse it. A post hook runs after it and can change the answer. In API Maker you write them in TypeScript or '
        + 'JavaScript for generated, custom and system APIs, and they work from the next request on.',
    metaTitle: 'API Hooks: Pre Hooks and Post Hooks, with Tested Examples',
    metaDescription: 'What an API hook is, pre hook and post hook, step by step with real screens. Four tested examples: a price nobody can fake, hidden emails, a page limit.',
    facts: [
        { icon: 'fa-link', label: 'Kinds', value: 'Pre hooks and post hooks' },
        { icon: 'fa-layer-group', label: 'Database APIs', value: 'Instance, database, table and API levels' },
        { icon: 'fa-plug', label: 'Other APIs', value: 'Custom and system APIs' },
        { icon: 'fa-code', label: 'Language', value: 'TypeScript or JavaScript, with g' },
        { icon: 'fa-toggle-on', label: 'Changes', value: 'Live on the next request' },
    ],
    scene: HOOKS_SCENE,
    walk: {
        title: 'Your first API hook,',
        accent: 'step by step',
        intro: 'A shop sells a phone for $499. The generated API saves whatever price the caller sends, so someone can order it for one cent. A pre hook of a few lines ends that. Tried on API Maker 4.8.1, and filmed.',
        film: screen('hook-film', 'Moving picture: a request saves the price of one cent, a pre hook is added, and the same request then saves the real price', {},
            'The same request twice. Before the hook it saves a price of 1 cent. After it, the real price: 49900 cents.'),
        steps: [
            {
                title: 'See the problem',
                where: ['Testing', 'API Testing'],
                text: 'Send an order line with a price of one cent. The database takes it: it is a whole number, as the column asks. No type and no rule of the column knows that it is wrong.',
                code: [{
                    title: 'What the caller sends, and what is saved',
                    file: 'http',
                    code: [
                        'POST /api/schema/admin/shop/app_db/public.order_items/save-single-or-multiple',
                        '{ "order_id": 1, "product_id": 1, "quantity": 1, "unit_price_cents": 1 }',
                        '',
                        '201  { "id": 75, "order_id": 1, "product_id": 1, "quantity": 1, "unit_price_cents": 1 }',
                    ].join('\n'),
                }],
            },
            {
                title: 'Add a pre hook to this one API',
                where: ['Testing', 'API Testing', 'Pre Hooks', '+'],
                text: 'The tab lists every hook which runs before this API, from the widest level to the narrowest: instance, database, table, then the API itself. A grey dot means: turned off.',
                screen: screen('hook-list', 'The Pre Hooks tab of an API in API Testing, with the hooks of the instance, the database and the API', {
                    tab: 'The hooks which run before this API.',
                    add: 'Add one.',
                }),
            },
            {
                title: 'Write what must be true',
                text: 'The hook looks up the products and puts their real price into each line. g.req.body is the request, and you may change it. To refuse the call, throw: the caller gets your message.',
                screen: screen('hook-code', 'The code of a pre hook in API Maker which takes the price from the products table', {
                    lang: 'TypeScript or JavaScript, on Node.js, Bun or Deno.',
                    change: 'The line which matters.',
                }),
                code: [{
                    title: 'The same, to copy',
                    file: 'price-from-the-shop.ts',
                    code: [
                        "import * as T from 'types';",
                        '',
                        'async function main(g: T.IAMGlobal) {',
                        '    if (!g.req.isApiRequestFromUser) return; // calls from your own code pass through',
                        '',
                        '    const lines = Array.isArray(g.req.body) ? g.req.body : [g.req.body];',
                        '    const products = await g.sys.db.query<any>({',
                        "        instance: 'shop', database: 'app_db', collection: 'public.products',",
                        '        find: { id: { $in: lines.map((line) => line.product_id) } },',
                        '    });',
                        '    for (const line of lines) {',
                        '        const product = products.find((p) => p.id === line.product_id);',
                        '        if (!product) throw [{ code: 400, message: `There is no product ${line.product_id}.` }];',
                        '        line.unit_price_cents = product.price_cents; // whatever the caller sent',
                        '    }',
                        '}',
                        'module.exports = main;',
                    ].join('\n'),
                }],
            },
            {
                title: 'Send the same request again',
                text: 'Nothing was built or restarted. The next call already goes through the hook, whoever sends it: the app, the web page, or someone with curl.',
                code: [{
                    title: 'The price is the one of the shop',
                    file: 'http',
                    code: [
                        'POST …/public.order_items/save-single-or-multiple',
                        '{ "order_id": 1, "product_id": 1, "quantity": 1, "unit_price_cents": 1 }',
                        '201  { "id": 76, "order_id": 1, "product_id": 1, "quantity": 1, "unit_price_cents": 49900 }',
                        '',
                        '{ "order_id": 1, "product_id": 999, "quantity": 1, "unit_price_cents": 1 }',
                        '400  There is no product 999.',
                    ].join('\n'),
                }],
                tip: 'Put a hook where its rule belongs. This one is for saves, so it sits on the save API. A rule for every read and write of a table goes on the table.',
            },
        ],
    },
    tables: [
        {
            title: 'API hook, webhook, trigger, middleware:',
            accent: 'what is what?',
            intro: 'Four words for "run something when something happens". They differ in where the code runs, and whether it can still change the call.',
            rowTitle: 'Name',
            columns: ['When it runs', 'Can it change the call?', 'Take it for'],
            rows: [
                { label: 'Pre hook', values: ['Before the API, inside the call', 'Yes: change the request, answer in its place, or refuse it', 'Checks, prices, filters, who may do what'] },
                { label: 'Post hook', values: ['After the API, before the answer goes out', 'Yes: change the answer', 'Hiding fields, adding values, another shape'] },
                { label: 'Webhook', values: ['After something happened, as an HTTP call to another system', 'No: the call is over', 'Telling another service: an order came, a payment arrived'] },
                { label: 'Database trigger', values: ['When a row changes, inside the database', 'It can change or refuse the row, but does not know the HTTP call', 'Rules which hold for every program that writes'] },
                { label: 'Middleware', values: ['Around each request, in the code of your own server', 'Yes', 'The same as hooks, when you write the whole server yourself'] },
            ],
            note: 'In API Maker, work which may happen after the answer belongs into an event: the caller does not wait for it.',
        },
    ],
    points: [
        {
            icon: 'fa-toolbox',
            title: 'Full access to g',
            text: 'Hooks query other tables, read secrets, call external APIs, emit events and import your utility classes.',
        },
        {
            icon: 'fa-user-check',
            title: 'Know who is calling',
            text: 'g.req.isApiRequestFromUser tells a real client call from an internal one, so a hook can skip calls made by your '
                + 'own code.',
        },
        {
            icon: 'fa-toggle-on',
            title: 'Switch on and off',
            text: 'Every hook has its own active flag. Turn one off to test without it: no restart, no deployment.',
        },
    ],
    snippets: [
        {
            title: 'Post hook on customers: hide the email and the phone',
            file: 'hide-email.ts',
            code: [
                'import * as T from \'types\';',
                '',
                'async function main(g: T.IAMGlobal) {',
                '    if (!g.req.isApiRequestFromUser) return;',
                '',
                '    const rows = Array.isArray(g.res.output) ? g.res.output : [g.res.output];',
                '    for (const row of rows) {',
                '        if (row?.email) row.email = row.email.replace(/^(..)[^@]*/, \'$1***\');',
                '        delete row?.phone;',
                '    }',
                '}',
                'module.exports = main;',
            ].join('\n'),
            note: 'Before: aarav.mehta@example.com and a phone number. After: aa***@example.com, and no phone. Give the hook a group, and only that group sees it this way.',
        },
        {
            title: 'Pre hook on a table: at most 50 rows for one call',
            file: 'page-size.ts',
            code: [
                'import * as T from \'types\';',
                '',
                'const MAX_ROWS = 50;',
                '',
                'async function main(g: T.IAMGlobal) {',
                '    if (!g.req.isApiRequestFromUser) return; // your own code may read more',
                '',
                '    // GET sends the limit in the URL, POST /query in the body',
                '    const asked = g.req.body?.find ? g.req.body : g.req.query;',
                '    asked.limit = Math.min(asked.limit ?? MAX_ROWS, MAX_ROWS);',
                '}',
                'module.exports = main;',
            ].join('\n'),
            note: 'Tried with limit=1000 and with no limit, on the four APIs of a table which read lists: 50 rows each time.',
        },
        {
            title: 'Pre hook on the orders table: stamp the user, refuse empty orders',
            file: 'pre-hook.ts',
            code: [
                'import * as T from \'types\';',
                '',
                'async function main(g: T.IAMGlobal) {',
                '    if (!g.req.isApiRequestFromUser) return; // calls from your own code pass through',
                '',
                '    const order = g.req.body;',
                '    if (!order.lines?.length) throw \'An order needs at least one line.\';',
                '    order.created_by = g.req.auth.authAMDB?.username;',
                '}',
                'module.exports = main;',
            ].join('\n'),
        },
    ],
    exampleTitle: { title: 'More hooks', accent: 'to copy' },
    useCase: {
        title: 'Rules the database cannot hold',
        text: 'Orders must have lines, prices must come from the product table and not from the client, and every change must '
            + 'record who made it. Three pre hooks on the orders table enforce it for the generated APIs, the schema APIs and '
            + 'every app that calls them.',
    },
    videos: [V_API_HOOKS],
    limits: [
        'Stream APIs run pre hooks only: their response is sent while it is read, so post hooks cannot change it.',
        'A response served from the cache does not run the hooks.',
        'Calls made from your code with g.sys.db skip hooks by default. Pass skipHookRunning: false to run them.',
    ],
    supabase: {
        text: 'On Supabase, this kind of rule lives in triggers and policies. They keep working in your PostgreSQL. Hooks add '
            + 'TypeScript before and after API Maker\'s own APIs, which triggers can not do.',
        path: '/supabase-alternative/row-level-security',
        label: 'Policies and triggers on API Maker',
    },
    faqs: [
        {
            q: 'What is an API hook?',
            a: 'Your own code which runs at a fixed point of an API call: before the API does its work (pre hook) or after it (post hook). It sees the request or the '
                + 'answer and may change it, so you add a rule without changing the API.',
        },
        {
            q: 'What is the difference between a pre hook and a post hook?',
            a: 'A pre hook runs before the API and works on the request: it checks, fills in, filters or refuses. A post hook runs after the API and works on the '
                + 'answer: it hides, adds or reshapes. A rule which protects data that is saved belongs into a pre hook.',
        },
        {
            q: 'What is the difference between an API hook and a webhook?',
            a: 'An API hook runs inside the call and can still change it. A webhook is an HTTP call to another system once something has happened. In API Maker a webhook is a '
                + 'few lines in an event listener, so the caller does not wait for it.',
        },
        {
            q: 'Which APIs can have hooks?',
            a: 'Every generated and schema API, at the instance, database, table or API level, and every system API. Custom APIs get '
                + 'hooks per version.',
        },
        {
            q: 'In which order do several hooks run?',
            a: 'Pre hooks: instance, database, table, API, and from top to bottom inside a level. Post hooks: the other way round, '
                + 'API first and instance last.',
        },
        {
            q: 'How do I stop a request with an error?',
            a: 'Throw in the pre hook. The call stops and the client gets your message in errors.',
        },
    ],
    docs: [
        { label: 'Pre hooks', url: 'https://docs.apimaker.dev/v4/docs/apis-all/hooks/preHook-api.html' },
        { label: 'Post hooks', url: 'https://docs.apimaker.dev/v4/docs/apis-all/hooks/postHook-api.html' },
        { label: 'The global object g', url: 'https://docs.apimaker.dev/v4/docs/pre-defined-terms/global-object-g.html' },
        { label: 'Languages and runtimes', url: 'https://docs.apimaker.dev/v4/docs/languages/index.html' },
    ],
    related: ['custom-api', 'auto-generated-apis-from-database', 'utility-classes'],
};
