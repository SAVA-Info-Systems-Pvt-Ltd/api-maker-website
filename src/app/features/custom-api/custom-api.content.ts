import { CUSTOM_API } from '../feature-diagram/scenes/custom-api.scene';
import { FeatureInfo } from '../feature-page/feature-page.types';
import { V_CUSTOM_API_GEMS } from '../../videos/data/videos/custom-api-gems';
import { V_CUSTOM_API_STANDARDS } from '../../videos/data/videos/custom-api-standards';
import { V_FIRST_CUSTOM_API } from '../../videos/data/videos/first-custom-api';

export const CUSTOM_API_PAGE: FeatureInfo = {
    slug: 'custom-api',
    name: 'Custom APIs',
    tagline: 'Write a function in TypeScript or JavaScript, save it, and the API is live.',
    summary: 'Custom API development in API Maker is writing one function. For logic beyond the generated APIs, write main in the '
        + 'editor. It gets the request in g.req and every database, cache and system API in g.sys. Save it and it '
        + 'answers at /api/custom-api/<your path>, with tokens, validation, hooks and logs like every other API.',
    metaTitle: 'Custom API Development in TypeScript, Live on Save – API Maker',
    metaDescription: 'Custom API development in one TypeScript function: live on save, run in a sandbox on Node.js, Bun or Deno, with your databases one call away. Open source.',
    facts: [
        { icon: 'fa-code', label: 'Language', value: 'TypeScript or JavaScript, on Node.js, Bun or Deno' },
        { icon: 'fa-route', label: 'Path', value: '/api/custom-api/<api path>/<your path>' },
        { icon: 'fa-arrows-left-right', label: 'Methods', value: 'GET, POST, PUT, PATCH, DELETE' },
        { icon: 'fa-box', label: 'Runs in', value: 'The sandbox, or the native process' },
        { icon: 'fa-stopwatch', label: 'Time limit', value: '13 s by default, per API' },
    ],
    scene: CUSTOM_API,
    points: [
        {
            icon: 'fa-database',
            title: 'All your data through g.sys',
            text: 'g.sys.db calls every generated and schema API of every instance, g.sys.cache works with Redis, and g.sys.system '
                + 'encrypts, hashes, emits events and calls external APIs.',
        },
        {
            icon: 'fa-file-arrow-up',
            title: 'Uploads and downloads',
            text: 'Accept files with size and extension rules per field, and return a file or a zip of folders for the client to '
                + 'download.',
        },
        {
            icon: 'fa-cubes',
            title: 'Your packages',
            text: 'Add npm packages in the sandbox settings and import them. A heavy API can get a sandbox group of its own, with '
                + 'its own packages and Dockerfile.',
        },
    ],
    exampleTitle: { title: 'Custom API', accent: 'examples' },
    snippets: [
        {
            title: 'POST /api/custom-api/admin/order-total',
            file: 'order-total.ts',
            code: [
                'import * as T from \'types\';',
                '',
                'async function main(g: T.IAMGlobal) {',
                '    const orders = await g.sys.db.query<{ total: number }>({',
                '        instance: \'mongodb\', database: \'shop\', collection: \'orders\',',
                '        find: { customer_id: g.req.body.customerId, status: \'paid\' },',
                '        select: { total: 1 },',
                '    });',
                '',
                '    if (!orders.length) {',
                '        g.res.errors = [{ code: 404, message: \'No paid orders for this customer.\' }];',
                '        return;',
                '    }',
                '    return { orders: orders.length, total: orders.reduce((sum, o) => sum + o.total, 0) };',
                '}',
                'module.exports = main;',
            ].join('\n'),
            note: 'The returned object becomes { success, statusCode, data }. g.sys.db calls throw on an error, or return the full '
                + 'response when you pass true as second argument.',
        },
        {
            title: 'Path, method, access and validation of an API',
            file: 'create-order.ts',
            code: [
                'import * as T from \'types\';',
                '',
                'let customApi: T.ICustomApiSettingsTypes = {',
                '    name: \'Create Order\',',
                '    path: \'/orders\',',
                '    requestMethod: T.ERequestMethod.POST,',
                '    apiAccessType: T.EAPIAccessType.TOKEN_ACCESS,',
                '    errorList: [],',
                '    reqBodySchema: {',
                '        customer_id: { __type: T.EType.number, validations: { required: true } },',
                '        items: [{',
                '            product_id: { __type: T.EType.string, validations: { required: true } },',
                '            qty: { __type: T.EType.number, validations: { min: 1 } },',
                '        }],',
                '    },',
                '};',
                'module.exports = customApi;',
            ].join('\n'),
            note: 'A wrong request is answered with every error at once, with 400, before your code runs.',
        },
        {
            title: 'Call it',
            file: 'request',
            code: [
                'POST /api/custom-api/admin/orders',
                'x-am-authorization: <API user token>',
                'Content-Type: application/json',
                '',
                '{ "customer_id": 7, "items": [{ "product_id": "p-1", "qty": 2 }] }',
            ].join('\n'),
            note: 'The URL is the base path, your user path and the path of the API.',
        },
    ],
    useCase: {
        title: 'Checkout',
        text: 'A checkout API reads the cart, checks stock in one database, saves the order in another, calls the payment provider '
            + 'with a key from your secret and emits an event for the receipt email, all in one function.',
    },
    videos: [V_FIRST_CUSTOM_API, V_CUSTOM_API_STANDARDS, V_CUSTOM_API_GEMS],
    limits: [
        'runOnNativeProcess skips the sandbox: the code runs on the server itself, in one runner per runtime shared by every '
            + 'account. It is faster and not isolated, and the runtime must be installed on the server. Use it only for code you '
            + 'trust.',
        'The code of an API and all its hooks run on one runtime, Node.js, Bun or Deno.',
        'A call that passes its time limit is answered with a timeout error. Raise customApiTimeoutInSeconds for long work, or '
            + 'move it to a scheduler.',
    ],
    supabase: {
        text: 'An Edge Function moves as it is and answers at /functions/v1. A custom API is the next step when a function grows: your '
            + 'databases, cache and secrets are in g.sys, and you choose its time limit.',
        path: '/supabase-alternative/edge-functions',
        label: 'Supabase Edge Functions on API Maker',
    },
    faqs: [
        {
            // Searched as "what is a custom api" (Search Console, 10 Dec 2026) : the facts are those of this page
            q: 'What is a custom API?',
            a: 'An API whose logic you write yourself, for what the generated APIs do not do. In API Maker it is one function, main, '
                + 'in TypeScript or JavaScript. It answers at /api/custom-api/<your path> as soon as you save it, with tokens, '
                + 'validation, hooks and logs like every other API.',
        },
        {
            q: 'Can a custom API call other custom APIs?',
            a: 'Yes, over HTTP with g.sys.system.callExternalApi. To share code without a call, import your utility classes.',
        },
        {
            q: 'Can I write a custom API in another language?',
            a: 'API Maker runs TypeScript and JavaScript, on Node.js, Bun or Deno. API Maker Enterprise adds Python, PHP, C#, Go, Rust, '
                + 'Java and Kotlin, with the same g in each one.',
        },
        {
            q: 'How do I test it?',
            a: 'Run it from the API testing page of API Maker with any body and headers, write test cases with mocks for its logic, '
                + 'and read its console output in the logs.',
        },
    ],
    docs: [
        { label: 'Custom API', url: 'https://docs.apimaker.dev/v4/docs/apis-all/custom-apis/user-created-custom-api.html' },
        { label: 'Languages and runtimes', url: 'https://docs.apimaker.dev/v4/docs/languages/index.html' },
        { label: 'Custom API settings', url: 'https://docs.apimaker.dev/v4/docs/settings/customApiSettings.html' },
        { label: 'Custom API examples', url: 'https://docs.apimaker.dev/v4/examples/custom-apis/custom-api.html' },
        { label: 'The global object g', url: 'https://docs.apimaker.dev/v4/docs/pre-defined-terms/global-object-g.html' },
    ],
    related: ['typescript', 'hooks', 'secure-sandbox'],
};
