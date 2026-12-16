import { SECRETS_MANAGEMENT } from '../feature-diagram/scenes/secrets-management.scene';
import { FeatureInfo } from '../feature-page/feature-page.types';
import { V_CONNECT_DATABASES } from '../../videos/data/videos/connect-databases';
import { V_GIT_INTEGRATION } from '../../videos/data/videos/git-integration';

export const SECRETS_MANAGEMENT_PAGE: FeatureInfo = {
    slug: 'secrets-management',
    name: 'Secrets Management',
    tagline: 'Keys, passwords and connection strings in one encrypted place, never in your code or in Git.',
    summary: 'A secret is a TypeScript object of keys: database connection strings, encryption keys, sign-in settings and the API '
        + 'keys of the services you use. API Maker stores it encrypted, instances point to paths in it, and your code reads it '
        + 'with getSecret. Each environment and each developer has its own.',
    metaTitle: 'Secrets Management for APIs – API Maker',
    metaDescription: 'Keep connection strings and API keys in encrypted secrets, one per environment and developer, read them from '
        + 'code with getSecret, and keep them out of Git.',
    facts: [
        { icon: 'fa-code', label: 'Written as', value: 'A TypeScript object' },
        { icon: 'fa-lock', label: 'Stored', value: 'Encrypted in the database' },
        { icon: 'fa-code-branch', label: 'Git', value: 'Never pushed' },
        { icon: 'fa-star', label: 'Used by requests', value: 'The default secret' },
    ],
    scene: SECRETS_MANAGEMENT,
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
