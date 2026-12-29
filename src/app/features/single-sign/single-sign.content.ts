import { SINGLE_SIGN } from '../feature-diagram/scenes/single-sign.scene';
import { FeatureInfo } from '../feature-page/feature-page.types';
import { V_AUTHORIZATION_BASICS } from '../../videos/data/videos/authorization-basics';
import { V_SIGN_IN_AND_SSO } from '../../videos/data/videos/sign-in-and-sso';

export const SINGLE_SIGN_PAGE: FeatureInfo = {
    slug: 'single-sign',
    name: 'Single Sign-On',
    tagline: 'Let people sign in with Google, Microsoft or AWS, and use your API Maker permissions for them.',
    summary: 'Your app signs users in with Google, Azure AD or AWS Cognito and sends the token it gets. API Maker checks it with '
        + 'the keys of the provider, finds the user in your own table, and runs the call with the groups of that user. '
        + 'You store no passwords. For anything else, write your own token provider.',
    metaTitle: 'API Single Sign-On: Google, Azure AD, Cognito, or Your Own JWT',
    metaDescription: 'API single sign-on: accept the tokens of Google, Azure AD, Cognito, Supabase, or of a login you already have. With a tested JWT check, step by step.',
    facts: [
        { icon: 'fa-id-badge', label: 'Providers', value: 'Google, Azure AD, AWS Cognito, Supabase Auth, custom' },
        { icon: 'fa-heading', label: 'Headers', value: 'x-google-, x-azure-, x-aws-, x-supabase-, x-custom-authorization' },
        { icon: 'fa-users', label: 'Permissions', value: 'Groups from a table of yours' },
        { icon: 'fa-code', label: 'In code', value: 'g.req.auth.authGoogle and others' },
    ],
    scene: SINGLE_SIGN,
    walk: {
        title: 'Accept the login',
        accent: 'you already have',
        intro: 'Google, Azure AD and Cognito need no code, only their settings. This is the other case: your company has a login of its own, which hands out signed tokens (JWT). Tried on API Maker 4.8.1.',
        steps: [
            {
                title: 'Put the key of that login into the secret',
                where: ['Security', 'Secret Management', 'Default'],
                text: 'The login signs its tokens with a key. API Maker needs the same key to check them, and the secret is the place for it.',
                code: [{ title: 'A part of your own', file: 'secret.ts', code: "partner: { jwtKey: '…' }," }],
            },
            {
                title: 'Write the check once',
                where: ['Security', 'Auth Providers', '+'],
                text: 'Make a custom auth provider, for example partner_login. Its validator gets each token and answers with the person, or with false.',
                code: [{
                    title: 'The validator of the provider',
                    file: 'partner-login.ts',
                    code: [
                        "import * as T from 'types';",
                        "import { createHmac, timingSafeEqual } from 'crypto';",
                        '',
                        '// Says who a token belongs to, or false',
                        'async function main(g: T.IAMGlobal) {',
                        "    const [head, body, sign] = String(g.req.body?.token ?? '').split('.');",
                        '    if (!sign) return false;',
                        '',
                        "    const key = await g.sys.system.getSecret<string>('partner.jwtKey');",
                        "    const right = createHmac('sha256', key).update(`${head}.${body}`).digest();",
                        "    const given = Buffer.from(sign, 'base64url');",
                        '    if (given.length !== right.length || !timingSafeEqual(given, right)) return false;',
                        '',
                        "    const person = JSON.parse(Buffer.from(body, 'base64url').toString());",
                        '    return person.exp * 1000 > Date.now() ? person : false;',
                        '}',
                        'module.exports = main;',
                    ].join('\n'),
                    note: 'For tokens signed with HS256. It takes this one kind only, whatever the token says about itself.',
                }],
            },
            {
                title: 'Ask for it on an API',
                text: 'One line in the settings of an API, a table or a database. Your code then finds the person in g.req.auth.authCustom.',
                code: [
                    { title: 'In the Basic Info of the API', file: 'who.basic.ts', code: "authProviders: ['partner_login']," },
                    {
                        title: 'Four callers',
                        file: 'http',
                        code: [
                            'GET /api/custom-api/admin/partner/who',
                            'x-am-authorization: <token of the app>',
                            '',
                            'x-custom-authorization: <a good token>',
                            '200  { "you": { "sub": "mira", "team": "sales", "exp": 1798486585 } }',
                            '',
                            'x-custom-authorization: <signed with another key>',
                            "401  Invalid token provided in 'x-custom-authorization' header.",
                            '',
                            'x-custom-authorization: <a good one, but too old>',
                            "401  Invalid token provided in 'x-custom-authorization' header.",
                            '',
                            'no token of a person',
                            "401  Please provide 'x-custom-authorization' token in request headers.",
                        ].join('\n'),
                    },
                ],
            },
        ],
    },
    tables: [
        {
            title: 'Which login,',
            accent: 'which header',
            intro: 'Your app sends the token it got from the login in the header of that login. Beside it goes x-am-authorization, the token of the app itself.',
            rowTitle: 'Login',
            columns: ['Header', 'What you give API Maker', 'In your code'],
            code: [0, 2],
            rows: [
                { label: 'Google', values: ['x-google-authorization', 'The OAuth client id', 'g.req.auth.authGoogle'] },
                { label: 'Azure AD', values: ['x-azure-authorization', 'Application, tenant, audience and issuer', 'g.req.auth.authAzure'] },
                { label: 'AWS Cognito', values: ['x-aws-authorization', 'User pool and region', 'g.req.auth.authAWS'] },
                { label: 'Supabase Auth', values: ['x-supabase-authorization', 'Nothing more, in a project which comes from Supabase', 'g.req.auth.authSupabase'] },
                { label: 'A table of yours', values: ['x-am-user-authorization', 'The table, and its columns for the name and the password', 'g.req.auth.authAMDB'] },
                { label: 'Any other', values: ['x-custom-authorization', 'Two small functions: one makes a token, one checks it', 'g.req.auth.authCustom'] },
            ],
        },
    ],
    points: [
        {
            icon: 'fa-brands fa-google',
            title: 'Google, Azure AD, AWS Cognito',
            text: 'Give Google its OAuth client id, Azure AD its application, tenant, audience and issuer, Cognito its user pool and '
                + 'region. The signature, the expiry and the audience of every token are checked.',
        },
        {
            icon: 'fa-screwdriver-wrench',
            title: 'Custom providers',
            text: 'Write a token generator and a token validator in TypeScript, with the packages you add, for tokens of any other '
                + 'system. The validator\'s result lands in g.req.auth.authCustom.',
        },
        {
            icon: 'fa-sliders',
            title: 'Per API or for all',
            text: 'The auth providers of your secret apply to every API, and the settings of an API, a table or a database can name '
                + 'others.',
        },
    ],
    snippets: [
        {
            title: 'A Google auth provider',
            file: 'google-provider.ts',
            code: [
                'import * as T from \'types\';',
                '',
                'let googleTokenGenerator: T.IAuthTokenGoogle & { name: string } = {',
                '    name: \'google_users\',',
                '    clientId: \'1234567890-abc.apps.googleusercontent.com\',',
                '    sourceFieldOfUniqueId: \'email\',',
                '    groupsDataSource: {',
                '        instance: \'mysql\', database: \'crm\', table: \'users\',',
                '        targetFieldForUniqueId: \'email\', groupsColumn: \'groups\',',
                '    },',
                '};',
                'module.exports = googleTokenGenerator;',
            ].join('\n'),
        },
        {
            title: 'The app calls with the Google token',
            file: 'request',
            code: [
                'GET /api/schema/admin/mysql/crm/orders',
                'x-am-authorization: <API user token of the app>',
                'x-google-authorization: <ID token from Google>',
            ].join('\n'),
        },
    ],
    useCase: {
        title: 'Company sign-in for an internal tool',
        text: 'Employees open an internal dashboard and sign in with their Microsoft account. The dashboard sends the Azure AD token, '
            + 'API Maker finds each employee in the staff table, and their department decides which APIs and fields they can use.',
    },
    videos: [V_SIGN_IN_AND_SSO, V_AUTHORIZATION_BASICS],
    limits: [
        'A signed-in user needs a row in your groups table, with groups, to reach APIs that require their token.',
    ],
    supabase: {
        text: 'An app from Supabase keeps its sign-in as it is: API Maker answers Supabase Auth at /auth/v1, with the same users. The '
            + 'tokens it gives open API Maker\'s own APIs too, in the header x-supabase-authorization.',
        path: '/supabase-alternative/auth',
        label: 'Supabase Auth on API Maker',
    },
    faqs: [
        {
            q: 'Do I still need an API user token?',
            a: 'Yes for token protected APIs: x-am-authorization identifies your app, the provider token identifies the person.',
        },
        {
            q: 'Where does my code find who is calling?',
            a: 'In g.req.auth: authGoogle, authAzure, authAWS, authSupabase, authCustom, and authAMDB for users of your own table.',
        },
        {
            q: 'What happens with an invalid token?',
            a: 'The call stops with 401 before any data is read: no token, a wrong or expired token, or a user without a row or groups.',
        },
    ],
    docs: [
        { label: 'Google', url: 'https://docs.apimaker.dev/v4/docs/authorization/sign-in-providers.html#google' },
        { label: 'Azure AD', url: 'https://docs.apimaker.dev/v4/docs/authorization/sign-in-providers.html#azure' },
        { label: 'AWS Cognito', url: 'https://docs.apimaker.dev/v4/docs/authorization/sign-in-providers.html#aws' },
        { label: 'Custom auth provider', url: 'https://docs.apimaker.dev/v4/examples/req/auth/authCustom.html' },
        { label: 'Single sign-on', url: 'https://docs.apimaker.dev/v4/docs/authorization/sign-in-providers.html' },
    ],
    related: ['access-management', 'secrets-management', 'security'],
};
