import { INBUILT_SYSTEM } from '../feature-diagram/scenes/inbuilt-system.scene';
import { FeatureInfo } from '../feature-page/feature-page.types';
import { V_SYSTEM_APIS } from '../../videos/data/videos/system-apis';

export const INBUILT_SYSTEM_PAGE: FeatureInfo = {
    slug: 'inbuilt-system',
    name: 'System APIs',
    tagline: 'Ready APIs for the jobs every backend has: encryption, secrets, Redis, cache, validation, tokens and events.',
    summary: 'API Maker comes with 22 system APIs. Your code calls them with g.sys, and you can open any of them to clients as a '
        + 'REST API under /api/system-api. They have settings and hooks like every other API.',
    metaTitle: 'System APIs: Encryption, Redis, Tokens and Events – API Maker',
    metaDescription: 'Built-in system APIs to encrypt and hash data, read secrets, use Redis, reset caches, validate data, issue '
        + 'tokens, emit events and call external APIs.',
    facts: [
        { icon: 'fa-gears', label: 'System APIs', value: '22' },
        { icon: 'fa-code', label: 'In code', value: 'g.sys.system and g.sys.cache' },
        { icon: 'fa-route', label: 'Over REST', value: 'POST /api/system-api/<api path>/<name>' },
        { icon: 'fa-lock', label: 'From outside', value: 'Closed by default, except get token' },
    ],
    scene: INBUILT_SYSTEM,
    points: [
        {
            icon: 'fa-globe',
            title: 'External APIs, events and more',
            text: 'Call external APIs with JSON, forms, file uploads or XML, with API key, bearer, basic or OAuth 2 authentication, '
                + 'retries and file downloads, in parallel or in sequence, and pass values from one answer to the next request. Emit '
                + 'events and WebSocket events. Read table metadata, check a connection string, create an index.',
        },
        {
            icon: 'fa-id-card',
            title: 'Tokens',
            text: 'get token signs in API users and the users of your own tables, and returns a token, a refresh token and its expiry.',
        },
        {
            icon: 'fa-shield-halved',
            title: 'Validation without saving',
            text: 'Run the validation of a table or a custom API on some data and get every error back.',
        },
    ],
    snippets: [
        {
            title: 'A one-time password: kept in Redis, sent with a key from the secret',
            file: 'custom-api.ts',
            code: [
                'import * as T from \'types\';',
                'import { randomInt } from \'crypto\';',
                '',
                'async function main(g: T.IAMGlobal) {',
                '    const otp = String(randomInt(100000, 1000000)); // a code no one can guess',
                '    await g.sys.cache.setKey(`otp:${g.req.body.phone}`, otp, 300); // expires in 5 minutes',
                '',
                '    const smsKey = await g.sys.system.getSecret(\'sms.apiKey\');',
                '    const sent = await g.sys.system.callExternalApi({',
                '        url: \'https://sms.example.com/v1/messages\',',
                '        method: \'POST\',',
                '        headers: { Authorization: `Bearer ${smsKey}` },',
                '        body: { to: g.req.body.phone, text: `Your code is ${otp}` },',
                '    });',
                '    return { sent: sent.statusCode === 200 };',
                '}',
                'module.exports = main;',
            ].join('\n'),
        },
        {
            title: 'A system API over REST, once opened in its settings',
            file: 'request',
            code: [
                'POST /api/system-api/admin/hash-data',
                'x-am-authorization: <API user token>',
                '',
                '{ "name": "Joseph" }',
            ].join('\n'),
            note: 'The answer is the HMAC SHA-256 of the body, in hex, in data.',
        },
    ],
    videos: [V_SYSTEM_APIS],
    limits: [
        'System APIs other than get token can not be called from outside until their settings give them an access type. From your '
            + 'code they can be called.',
        'Encryption and hashing use the keys of your secret: changing them later does not re-encrypt data already stored.',
    ],
    supabase: {
        text: 'Your database functions still answer through rpc(), at /rest/v1/rpc. System APIs are the other jobs of a backend, from '
            + 'your code or over REST: encryption, Redis, tokens, external calls.',
        path: '/supabase-alternative/rest-api',
        label: 'rpc() and the REST API of Supabase',
    },
    faqs: [
        {
            q: 'Which system APIs are there?',
            a: 'encrypt-data, decrypt-data, hash-data, token, call-external-api, get-secret-by-name, get-redis-key, set-redis-key, '
                + 'remove-redis-key, the three reset caches (database, custom APIs, system APIs), get-table-meta, get-indexes, '
                + 'create-indexes, drop-indexes, execute-plain-query, emit-event, emit-event-ws, the two is-valid-data checks (table, '
                + 'custom API) and is-valid-connection-string.',
        },
        {
            q: 'Can my code run a raw query?',
            a: 'Yes. g.sys.system.executeQuery runs SQL on a SQL instance, or a command on MongoDB.',
        },
        {
            q: 'Can I cache or hook a system API?',
            a: 'Yes. Each system API has settings with enableCaching, its access type and auth providers, and pre and post hooks.',
        },
    ],
    docs: [
        { label: 'All system APIs', url: 'https://docs.apimaker.dev/v4/docs/apis-all/overview.html#system-apis' },
        { label: 'System API settings', url: 'https://docs.apimaker.dev/v4/docs/settings/systemApiSettings.html' },
        { label: 'System API examples', url: 'https://docs.apimaker.dev/v4/examples/sys/system/system.html' },
        { label: 'Call external API', url: 'https://docs.apimaker.dev/v4/docs/apis-all/system-apis/system-generated-call-external-api.html' },
    ],
    related: ['custom-api', 'secrets-management', 'automatic-caching'],
};
