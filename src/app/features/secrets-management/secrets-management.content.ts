import { SECRETS_MANAGEMENT } from '../feature-diagram/scenes/secrets-management.scene';
import { FeatureInfo } from '../feature-page/feature-page.types';
import { screen } from '../../shared/walk/screens';
import { V_CONNECT_DATABASES } from '../../videos/data/videos/connect-databases';
import { V_GIT_INTEGRATION } from '../../videos/data/videos/git-integration';

export const SECRETS_MANAGEMENT_PAGE: FeatureInfo = {
    slug: 'secrets-management',
    name: 'Secrets Management',
    tagline: 'Keys, passwords and connection strings in one encrypted place, never in your code or in Git.',
    summary: 'A secret is a TypeScript object of keys: database connection strings, encryption keys, sign-in settings and the API '
        + 'keys of the services you use. API Maker stores it encrypted, instances point to paths in it, and your code reads it '
        + 'with getSecret. Each environment and each developer has its own.',
    metaTitle: 'API Secrets Management: Keys Out of Your Code and Out of Git',
    metaDescription: 'API secrets management step by step: keep keys and passwords encrypted, read them from code, change a key without touching the code. With real answers.',
    facts: [
        { icon: 'fa-code', label: 'Written as', value: 'A TypeScript object' },
        { icon: 'fa-lock', label: 'Stored', value: 'Encrypted in the database' },
        { icon: 'fa-code-branch', label: 'Git', value: 'Never pushed' },
        { icon: 'fa-star', label: 'Used by requests', value: 'The default secret' },
    ],
    scene: SECRETS_MANAGEMENT,
    walk: {
        title: 'One API key,',
        accent: 'kept the right way',
        intro: 'Your code calls a mail service which wants a key. Here is where the key goes, how the code gets it, and what happens when you change it. Tried on API Maker 4.8.1, with a small mail service of our own.',
        steps: [
            {
                title: 'Write the key into the secret',
                where: ['Security', 'Secret Management', 'Default'],
                text: 'A secret is an object. API Maker reads the part named common: connection strings, passwords of your apps, keys for encryption. Add a part of your own beside it for each service you use.',
                screen: screen('postgres-secret', 'The default secret of an account in API Maker, with a password and a connection string', {
                    pass: 'The password of an app which calls your APIs.',
                    line: 'The connection string of a database. Instances point to it by its name.',
                }),
                code: [{ title: 'A part of your own', file: 'secret.ts', code: "mail: { apiKey: 'mail_live_51Hq' }," }],
            },
            {
                title: 'Ask for it by its name',
                text: 'The code holds the name of the key, never the key. So it can go to Git, to a colleague and to an AI assistant, and gives nothing away.',
                code: [{
                    title: 'A custom API which sends a mail',
                    file: 'order-mail.ts',
                    code: [
                        "import * as T from 'types';",
                        '',
                        'async function main(g: T.IAMGlobal) {',
                        "    const key = await g.sys.system.getSecret<string>('mail.apiKey');",
                        '',
                        '    const answer = await g.sys.system.callExternalApi({',
                        "        url: 'https://api.mail.example/v1/send',",
                        "        method: 'POST',",
                        "        auth: { type: 'bearer', token: key },",
                        "        body: { to: g.req.body.email, subject: 'Your order is on its way' },",
                        '        timeout: 5000,',
                        '    });',
                        '    return { status: answer.statusCode, mail: answer.body };',
                        '}',
                        'module.exports = main;',
                    ].join('\n'),
                }],
            },
            {
                title: 'Change the key, not the code',
                text: 'Your test server holds a test key, your real server the real one, under the same name. A new key works from the next call on: nothing is deployed and nothing restarts.',
                code: [{
                    title: 'The same API, before and after we changed the key',
                    file: 'http',
                    code: [
                        'POST /api/custom-api/admin/shop/order-mail   { "email": "nia@example.com" }',
                        '',
                        '# with the right key',
                        '200  { "status": 202, "mail": { "id": "msg_7f3a", "to": "nia@example.com" } }',
                        '',
                        '# with another one',
                        '200  { "status": 401, "mail": { "error": "Unknown key" } }',
                    ].join('\n'),
                }],
            },
            {
                title: 'Nobody outside can ask for it',
                text: 'There is an API which reads a secret, for your own code. From outside it is closed, also for an app with a good token.',
                code: [{
                    title: 'An app asks for a connection string',
                    file: 'http',
                    code: [
                        'POST /api/system-api/admin/get-secret-by-name   { "key": "common.connectionString.postgresql" }',
                        'x-am-authorization: <a good token>',
                        '',
                        '401  You are not authorized to access this API.',
                    ].join('\n'),
                }],
                tip: 'A key which was in Git once is known. Do not only move it: make a new one at the service, and put that into the secret.',
            },
        ],
    },
    tables: [
        {
            title: 'Where people keep keys,',
            accent: 'and what goes wrong',
            rowTitle: 'Place',
            columns: ['What goes wrong', 'Fine for'],
            rows: [
                { label: 'In the code', values: ['It is in Git, in every clone and in every backup, for good', 'Nothing'] },
                { label: 'In a .env file', values: ['It is copied by hand, committed by mistake, and readable by whoever reads the disk', 'Your own computer'] },
                { label: 'In variables of the server', values: ['Each process and each error report can print them, and a change needs a restart', 'A few keys on one server'] },
                { label: 'In an encrypted secret', values: ['Whoever manages the server can still open it, so choose those people well', 'Production, and teams'] },
            ],
        },
    ],
    points: [
        {
            icon: 'fa-key',
            title: 'Everything sensitive in one place',
            text: 'Connection strings, the keys used for encryption and hashing, auth providers, API user passwords and the keys of '
                + 'third party services.',
        },
        {
            icon: 'fa-code',
            title: 'Read from code',
            text: 'g.sys.system.getSecret(\'stripe.secretKey\') returns a value, anywhere you write code in API Maker.',
        },
        {
            icon: 'fa-code-branch',
            title: 'Kept out of Git',
            text: 'Git deployment moves APIs, schemas and settings between environments, never the secrets.',
        },
    ],
    snippets: [
        {
            title: 'A secret',
            file: 'secret.ts',
            code: [
                'import * as T from \'types\';',
                '',
                'let Secret: T.ISecretType | any = {',
                '    common: <T.ISecretTypeCommon>{',
                '        encryptionAlgorithm: \'AES\',',
                '        secret: \'…\', // used by encryption conversions and encrypt-data',
                '        hashingAlgorithm: \'SHA256\',',
                '        connectionString: {',
                '            mongodb: \'mongodb://user:password@10.0.0.5:27017/?authSource=admin\',',
                '        },',
                '    },',
                '    stripe: { secretKey: \'sk_live_…\' },',
                '};',
                'module.exports = Secret;',
            ].join('\n'),
            note: 'An instance then uses common.connectionString.mongodb as its connection string.',
        },
    ],
    useCase: {
        title: 'Same code, different environments',
        text: 'The payment key of production and the one of the test account live in two secrets. The code calls getSecret and each '
            + 'server gets its own key, so nothing has to change when a release moves from QA to production.',
    },
    videos: [V_CONNECT_DATABASES, V_GIT_INTEGRATION],
    limits: [
        'The encryption keys of common are used for data already stored: changing them does not re-encrypt existing values.',
    ],
    supabase: {
        text: 'Supabase Vault stays in PostgreSQL and works as before, and the secrets of your Edge Functions keep their names: '
            + 'Deno.env.get reads them.',
        path: '/supabase-alternative/edge-functions',
        label: 'Edge Functions and their secrets',
    },
    faqs: [
        {
            q: 'What are API secrets?',
            a: 'The values which open something: API keys of services, passwords of databases, keys for encryption and signing. Secrets management means that they are kept '
                + 'encrypted in one place, given to the code by name, different on each server, and never in Git.',
        },
        {
            q: 'Can I have more than one secret?',
            a: 'Yes. One is the default, and every request uses it. Your code can read another one by its name: getSecret(key, secretName).',
        },
        {
            q: 'Who can read a secret?',
            a: 'Code running in API Maker, and users of the admin panel with access to it. The get-secret-by-name system API is closed '
                + 'to outside callers unless you open it in its settings.',
        },
    ],
    docs: [
        { label: 'Secrets', url: 'https://docs.apimaker.dev/v4/docs/secrets/secrets.html' },
        { label: 'Get secret API', url: 'https://docs.apimaker.dev/v4/docs/apis-all/system-apis/system-generated-get-secret-by-name-api.html' },
    ],
    related: ['developer-tools', 'git-deployment', 'security'],
};
