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
    metaTitle: 'API Encryption: Encrypt Requests and Answers, Step by Step',
    metaDescription: 'API encryption step by step: encrypt API requests and responses on top of HTTPS, refuse plain bodies and replays, with tested code. Open source.',
    facts: [
        { icon: 'fa-lock', label: 'Payloads', value: 'Encrypted in and out, on request' },
        { icon: 'fa-globe', label: 'Browsers', value: 'Allowed origins list' },
        { icon: 'fa-mobile-screen', label: 'Admin sign-in', value: 'Authenticator app, recovery codes' },
        { icon: 'fa-fingerprint', label: 'Fields', value: 'Encrypted or hashed on every write' },
    ],
    scene: SECURITY,
    walk: {
        title: 'Encrypt an API request,',
        accent: 'step by step',
        intro: 'HTTPS already encrypts the way to your server. This adds a second envelope for the times when a proxy or a CDN opens the first one before it reaches you. Each answer below was given by API Maker 4.8.1.',
        steps: [
            {
                title: 'Take the transfer key',
                where: ['Security', 'Secret Management', 'Default'],
                text: 'A new account already has one, made for it alone. Your app gets the same key, and nothing else of the secret.',
                code: [{
                    title: 'In the default secret',
                    file: 'secret.ts',
                    code: [
                        "encryptionAlgorithmFETransfer: 'AES',",
                        "secretFETransfer: '…',                    // the key your app gets",
                        'feTransferDataValidityInSeconds: 300,      // an older envelope is refused',
                    ].join('\n'),
                }],
            },
            {
                title: 'Tell the API to take nothing else',
                text: 'One line in the settings of an API, a table or a database. From then on a plain request is refused, so a forgotten place in the app shows up at once.',
                code: [
                    { title: 'In the Basic Info of the API', file: 'checkout.basic.ts', code: 'acceptOnlyEncryptedData: true,' },
                    {
                        title: 'A plain request, afterwards',
                        file: 'http',
                        code: [
                            'POST /api/custom-api/admin/shop/checkout',
                            '{ "product_id": 1, "quantity": 1, "payment": "tok_visa" }',
                            '',
                            "400  Please provide 'x-am-encrypted-payload' header value as 'true' and encrypted values of body …",
                        ].join('\n'),
                    },
                ],
            },
            {
                title: 'Seal the request in your app',
                text: 'The envelope holds your data and the time. The time is what makes a copy of it worthless after five minutes.',
                code: [{
                    title: 'With crypto-js, in a browser or in Node.js',
                    file: 'checkout.js',
                    code: [
                        "import CryptoJS from 'crypto-js';",
                        '',
                        'const seal = (data) => CryptoJS.AES.encrypt(',
                        '    JSON.stringify({ data, createdAt: new Date().toISOString() }), TRANSFER_KEY).toString();',
                        '',
                        'const res = await fetch(`${AM}/api/custom-api/admin/shop/checkout`, {',
                        "    method: 'POST',",
                        '    headers: {',
                        "        'Content-Type': 'application/json',",
                        "        'x-am-authorization': token,",
                        "        'x-am-encrypted-payload': 'true',",
                        "        'x-am-get-encrypted-data': 'get_only_encryption', // the answer too",
                        '    },',
                        "    body: JSON.stringify({ dataEncFE: seal({ product_id: 1, quantity: 1, payment: 'tok_visa' }) }),",
                        '});',
                        'const { encryptedData } = await res.json();',
                        'const order = JSON.parse(CryptoJS.AES.decrypt(encryptedData, TRANSFER_KEY).toString(CryptoJS.enc.Utf8));',
                        "// { product: 'Aurora 6 Phone', total: 499 }",
                    ].join('\n'),
                }],
            },
            {
                title: 'What someone in the middle sees',
                text: 'Neither what was bought nor what it cost, in either direction. And a request they copied is refused when they send it later.',
                code: [{
                    title: 'On the wire',
                    file: 'http',
                    code: [
                        'POST /api/custom-api/admin/shop/checkout',
                        '{ "dataEncFE": "U2FsdGVkX1+g9dbU+4Nh7B37MLwjTzFiHir3K9duywkK5OcDFgBQ4kj5HHFWNa8C…" }',
                        '',
                        '200  { "success": true, "data": null, "encryptedData": "U2FsdGVkX1+3fn4HDcV+/C2iGzfXQG3bYfqO1Ny…" }',
                        '',
                        '# the same envelope, more than five minutes later',
                        '400  Payload expired.',
                        '',
                        '# an envelope sealed with another key',
                        "400  Unable to decrypt data of 'dataEncFE' field.",
                    ].join('\n'),
                }],
                tip: 'The key lives in your app, so whoever takes the app apart can find it. It hides bodies from the network in between, not from your own users. Tokens and groups still decide who may do what.',
            },
        ],
    },
    tables: [
        {
            title: 'Which encryption',
            accent: 'protects what?',
            rowTitle: 'Encryption',
            columns: ['Protects', 'Does not protect', 'In API Maker'],
            rows: [
                { label: 'HTTPS', values: ['The whole way between the app and the first server', 'What a proxy sees which ends HTTPS before your server', 'By the web server in front: Caddy, nginx. Launchpad sets it up'] },
                { label: 'Encrypted payloads', values: ['The body, behind such a proxy too, and against a replay', 'The URL and the headers, and the data from who has the app', 'The steps above'] },
                { label: 'Encrypted fields', values: ['The value in the database, in its backups and in the answers of the API', 'Your own code, which can open it with the key', 'encryption: true in the schema. Your code reads it with g.sys.system.decrypt'] },
                { label: 'Hashed fields', values: ['Passwords: nobody can read them back, not even you', 'Weak passwords', 'hashing: true in the schema of the field'] },
            ],
        },
    ],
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
            q: 'How do I encrypt API requests?',
            a: 'Use HTTPS first: it encrypts every request with nothing to write. Add encrypted payloads when something between the app and your server may read the traffic: '
                + 'the app seals the body with a shared key and a time, and the server opens it. In API Maker that is one setting and one header.',
        },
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
