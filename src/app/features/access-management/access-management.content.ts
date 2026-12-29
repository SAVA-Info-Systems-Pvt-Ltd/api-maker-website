import { ACCESS_MANAGEMENT } from '../feature-diagram/scenes/access-management.scene';
import { FeatureInfo } from '../feature-page/feature-page.types';
import { screen } from '../../shared/walk/screens';
import { V_AUTHORIZATION_BASICS } from '../../videos/data/videos/authorization-basics';
import { V_CALL_APIS_FROM_YOUR_APP } from '../../videos/data/videos/call-apis-from-your-app';
import { V_ROLES_AND_ROW_OWNERSHIP } from '../../videos/data/videos/roles-and-row-ownership';

export const ACCESS_MANAGEMENT_PAGE: FeatureInfo = {
    slug: 'access-management',
    name: 'Access Management',
    tagline: 'Role-based access down to the field: who can call which API, and which fields they read or write.',
    summary: 'Every call carries an API user token, and often a user token for the person behind it. Groups say what they may '
        + 'do: which instances, databases, tables and APIs, and which fields they can read or write. API Maker checks it on every '
        + 'request, and a change to a group applies to the next one.',
    metaTitle: 'API Access Control: Who May Call What, Down to Field and Row',
    metaDescription: 'API access control step by step, with real screens and refusals: a group and a token for each app, fields it may read, and each person only their own rows.',
    facts: [
        { icon: 'fa-id-card', label: 'Application', value: 'API user token in x-am-authorization' },
        { icon: 'fa-user', label: 'Person', value: 'User token in x-am-user-authorization' },
        { icon: 'fa-users', label: 'Permissions', value: 'Groups, combined' },
        { icon: 'fa-table-cells', label: 'Down to', value: 'Read and write per field' },
    ],
    scene: ACCESS_MANAGEMENT,
    walk: {
        title: 'One app, one person,',
        accent: 'one row',
        intro: 'Three questions stand before each call: may this app use this API, may it see this field, and is this row of the person who asks? Here is how you answer them, with what API Maker 4.8.1 said to each caller.',
        steps: [
            {
                title: 'Make a group for the app',
                where: ['Security', 'API Group Permissions'],
                text: 'A group is a list of ticks. This one opens two APIs of one table, and four of its fields. Everything you do not tick stays closed, also the tables you add next year.',
                screen: screen('postgres-group', 'A group of API Maker which may read four fields of the products and nothing else', {
                    apis: 'Get all and Get by id. No save, no delete.',
                    fields: 'R lets it read a field, W lets it write. The stock is not for this app.',
                }),
            },
            {
                title: 'Give the app a user',
                where: ['Security', 'API User Permissions'],
                text: 'An API user is an application, not a person. It has a username, its groups, and a password you keep in the encrypted secret. One for each app: then you can take one away without the others noticing.',
                screen: screen('api-user', 'The form of an API user in API Maker, with its username and the place of its password in the secret', {
                    user: 'The name the app signs in with.',
                    path: 'Where its password is, in the secret. It never travels with Git.',
                }),
            },
            {
                title: 'Try what it may, and what it may not',
                text: 'The app asks for a token once, then sends it with each call. Look at the third answer: it may not even filter by a field it can not read, because that would tell it the value.',
                code: [
                    {
                        title: 'Four calls of the same app',
                        file: 'http',
                        code: [
                            'POST /api/system-api/admin/token',
                            '{ "u": "shop_app", "p": "…" }',
                            '200  { "token": "eyJhbGciOi…" }',
                            '',
                            'GET /api/schema/admin/postgres/inventory/public.products?limit=1',
                            '200  { "id": 1, "name": "Desk Lamp", "category_id": 1, "price": "39.90" }',
                            '',
                            'GET …/public.products?find={"stock":0}',
                            '403  This request filters, sorts or groups by a column your groups do not let you read.',
                            '',
                            'DELETE …/public.products/1',
                            "403  User 'Shop app' with username 'shop_app' is not having access to this API …",
                        ].join('\n'),
                    },
                ],
            },
            {
                title: 'Then the person behind the call',
                where: ['Development', 'Instance API (DB API)', 'Collection Settings'],
                text: 'The people of your app sign in with their own email and password, from your own table. Tell the orders table whose its rows are, and every read finds only the rows of the person who asks.',
                screen: screen('row-owner', 'The settings of an orders table in API Maker, with rowAccess owner and the column which holds the customer', {
                    auth: 'Where people sign in: the customers table.',
                    row: 'The rows belong to the person in customer_id.',
                }),
                code: [
                    {
                        title: 'The same call, three callers',
                        file: 'http',
                        code: [
                            'GET /api/schema/admin/shop/app_db/public.orders?select=id,customer_id',
                            '',
                            'x-am-user-authorization: <token of Aarav>',
                            '200  4 orders, all with "customer_id": 1',
                            '',
                            'x-am-user-authorization: <token of Maya>',
                            '200  3 orders, all with "customer_id": 2',
                            '',
                            'nobody signed in',
                            "401  Please provide 'x-am-user-authorization' token in request headers.",
                        ].join('\n'),
                    },
                ],
                tip: 'Then let the security report look at the whole account: it names the tables where nobody said whose the rows are.',
                link: { label: 'The security report', path: '/api-security-report' },
            },
        ],
    },
    points: [
        {
            icon: 'fa-layer-group',
            title: 'Grants that cascade',
            text: 'A group grants an instance, a database, a table, one generated API of a table, or single fields. Custom and system '
                + 'APIs, events, schedulers and WebSocket events are granted by name.',
        },
        {
            icon: 'fa-users',
            title: 'Your users, your table',
            text: 'Sign in the users of your own users table and get a user token. Its groups column says which groups apply; * gives '
                + 'all the groups of the API user.',
        },
        {
            icon: 'fa-filter',
            title: 'Row level rules',
            text: 'A table says whose its rows are, by a column. For rules with more to them, such as a whole company or a group of managers, a pre hook '
                + 'restricts the rows. The APIs Security Report finds the tables without either.',
        },
    ],
    snippets: [
        {
            title: 'A call made for a signed-in person',
            file: 'request',
            code: [
                'GET /api/schema/admin/hr/main/employees?select=name,email,salary',
                'x-am-authorization: <API user token of the app>',
                'x-am-user-authorization: <token of the person>',
            ].join('\n'),
            note: 'If the groups of the person can not read salary, the answer comes without it.',
        },
        {
            title: 'Sign in a user of your own table',
            file: 'request',
            code: [
                'POST /api/system-api/admin/token',
                '',
                '{ "name": "app_users", "u": "priya@example.com", "p": "••••••••" }',
            ].join('\n'),
            note: 'app_users is the name of the auth provider that points to your users table. The answer holds the token, a refresh '
                + 'token and its expiry.',
        },
    ],
    useCase: {
        title: 'An HR app',
        text: 'Everybody reads names and emails of employees, managers also read salaries, and only HR can change them. Three groups '
            + 'express it, the same APIs serve every screen, and nobody writes permission checks in code.',
    },
    videos: [V_AUTHORIZATION_BASICS, V_ROLES_AND_ROW_OWNERSHIP, V_CALL_APIS_FROM_YOUR_APP],
    limits: [
        'Broad flags like all tables also grant the tables you add later. Prefer naming what a group needs.',
        'Groups decide which APIs and fields, not which rows: rows are limited by the settings of the table (rowAccess) or by a pre hook. The APIs Security '
            + 'Report shows the tables where neither does it.',
    ],
    supabase: {
        text: 'A moved project keeps its anon, authenticated and service_role keys, and PostgreSQL applies its policies, row by row. '
            + 'Groups are for API Maker\'s own APIs: they decide tables, APIs and fields, without SQL.',
        path: '/supabase-alternative/row-level-security',
        label: 'How your policies work here',
    },
    faqs: [
        {
            q: 'What is the difference between the two tokens?',
            a: 'x-am-authorization identifies the application with an API user created in API Maker. x-am-user-authorization identifies '
                + 'the person, a row of your users table, whose groups column decides which groups apply to the call.',
        },
        {
            q: 'Can an API be public?',
            a: 'Yes. Set its access type to IS_PUBLIC. NO_ACCESS keeps an API for your own code only, TOKEN_ACCESS (the default) needs a '
                + 'token.',
        },
        {
            q: 'Where do API user passwords live?',
            a: 'In API Maker, or in your secret: an API user can read its password from a path of the secret.',
        },
    ],
    docs: [
        { label: 'Handle role based permissions', url: 'https://docs.apimaker.dev/v4/docs/authorization/handle-role-based-permissions.html' },
        { label: 'API group permission', url: 'https://docs.apimaker.dev/v4/docs/apis-security/api-group-permission.html' },
        { label: 'API user permission', url: 'https://docs.apimaker.dev/v4/docs/apis-security/api-user-permission.html' },
        { label: 'Users of your database', url: 'https://docs.apimaker.dev/v4/docs/authorization/AMDB.html' },
        { label: 'Get token API', url: 'https://docs.apimaker.dev/v4/docs/apis-all/system-apis/system-generated-token-api.html' },
    ],
    related: ['api-security-report', 'single-sign', 'hooks'],
};
