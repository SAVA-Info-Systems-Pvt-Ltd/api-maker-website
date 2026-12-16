import { SECURITY } from '../feature-diagram/scenes/security.scene';
import { FeatureInfo } from '../feature-page/feature-page.types';
import { V_SECURITY_FEATURES } from '../../videos/data/videos/security-features';
import { V_SECURITY_REPORT } from '../../videos/data/videos/security-report';

export const SECURITY_PAGE: FeatureInfo = {
    slug: 'security',
    name: 'Security Features',
    tagline: 'Encrypted payloads, allowed origins and two-factor sign-in, on top of tokens and groups.',
    summary: 'Beyond who may call what, API Maker can require encrypted request bodies and return encrypted responses, store '
        + 'sensitive fields encrypted or hashed, refuse browsers from other origins, and ask a second factor when people sign in to '
        + 'the admin panel.',
    metaTitle: 'API Security: Payload Encryption, 2FA, Origins – API Maker',
    metaDescription: 'Encrypted request and response payloads with a replay window, encrypted fields, allowed origins, and two-factor '
        + 'sign-in for the admin panel. Free and open source.',
    facts: [
        { icon: 'fa-lock', label: 'Payloads', value: 'Encrypted in and out, on request' },
        { icon: 'fa-globe', label: 'Browsers', value: 'Allowed origins list' },
        { icon: 'fa-mobile-screen', label: 'Admin sign-in', value: 'Authenticator app, recovery codes' },
        { icon: 'fa-fingerprint', label: 'Fields', value: 'Encrypted or hashed on every write' },
    ],
    scene: SECURITY,
    points: [
        {
            icon: 'fa-lock',
            title: 'Encrypted request payloads',
            text: 'Turn on acceptOnlyEncryptedData for a database, a table, an API, a custom or system API, and plain '
                + 'bodies and query strings are refused.',
        },
        {
            icon: 'fa-fingerprint',
            title: 'Encrypted and hashed fields',
            text: 'Schema conversions store sensitive fields encrypted or as HMAC SHA-256 hashes, with the keys of your secret.',
        },
        {
            icon: 'fa-globe',
            title: 'Allowed origins',
            text: 'List the web origins of your apps. The browser of any other site is refused, and your servers and mobile apps keep '
                + 'working.',
        },
        {
            icon: 'fa-mobile-screen',
            title: 'Two-factor sign-in',
            text: 'The root user can require a code from an authenticator app when people sign in to the admin panel. Recovery codes are '
                + 'shown once and stored hashed.',
        },
    ],
    snippets: [
        {
            title: 'An encrypted request',
            file: 'request',
            code: [
                'POST /api/schema/admin/shop/main/orders/save-single-or-multiple',
                'x-am-authorization: <API user token>',
                'x-am-encrypted-payload: true',
                'x-am-get-encrypted-data: get_only_encryption',
                '',
                '{ "dataEncFE": "U2FsdGVkX1+q3n…" }',
            ].join('\n'),
            note: 'dataEncFE is { data, createdAt } encrypted with encryptionAlgorithmFETransfer and secretFETransfer of the secret, '
                + 'the key you share with your frontend or mobile app.',
        },
        {
            title: 'The transfer keys in the secret',
            file: 'secret.ts',
            code: [
                'common: <T.ISecretTypeCommon>{',
                '    encryptionAlgorithmFETransfer: \'AES\',',
                '    secretFETransfer: \'…\',',
                '    feTransferDataValidityInSeconds: 300, // older payloads are refused',
                '},',
            ].join('\n'),
        },
    ],
    useCase: {
        title: 'A proxy you do not control',
        text: 'A partner network ends TLS at its own proxy before the traffic reaches your server. The app encrypts each body with the '
            + 'transfer key, so the proxy only sees ciphertext, and a captured request can not be replayed after a few minutes. Admin '
            + 'users sign in with their authenticator app.',
    },
    videos: [V_SECURITY_FEATURES, V_SECURITY_REPORT],
    limits: [
        'The transfer key is shared with your frontend or mobile app, so whoever has the app can find it: payload encryption hides '
            + 'bodies from the network in between, it is no secret from your own users.',
        'API Maker itself speaks plain HTTP. Run it behind Caddy or another proxy that serves HTTPS: API Maker Launchpad sets up Caddy, Ferron or Pingap.',
    ],
    supabase: {
        text: 'A moved project keeps its keys, its policies and its MFA: TOTP and WebAuthn factors work through the same auth.mfa '
            + 'calls of supabase-js.',
        path: '/supabase-alternative/auth',
        label: 'Supabase Auth on API Maker',
    },
    faqs: [
        {
            q: 'Do encrypted payloads replace HTTPS?',
            a: 'No. They add a second layer on top of HTTPS, useful when TLS ends before API Maker or when the body must stay opaque '
                + 'to intermediaries.',
        },
        {
            q: 'Who sets the two-factor policy?',
            a: 'The root user, in the security settings of the admin panel: whether a second factor is asked, the recovery codes and '
                + 'the attempts allowed.',
        },
        {
            q: 'How do I report a vulnerability?',
            a: 'Write to contact@apimaker.dev with the steps to reproduce it. Please give us time to fix it before you publish.',
        },
    ],
    docs: [
        { label: 'Encrypt data API', url: 'https://docs.apimaker.dev/v4/docs/apis-all/system-apis/system-generated-encrypt-data-api.html' },
        { label: 'Decrypt data API', url: 'https://docs.apimaker.dev/v4/docs/apis-all/system-apis/system-generated-decrypt-data-api.html' },
        { label: 'Table settings (acceptOnlyEncryptedData)', url: 'https://docs.apimaker.dev/v4/docs/settings/collectionSettings.html' },
        { label: 'Security features', url: 'https://docs.apimaker.dev/v4/docs/features/security-features.html' },
    ],
    related: ['api-security-report', 'access-management', 'secrets-management'],
};
