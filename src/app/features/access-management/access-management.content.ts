import { ACCESS_MANAGEMENT } from '../feature-diagram/scenes/access-management.scene';
import { FeatureInfo } from '../feature-page/feature-page.types';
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
    metaTitle: 'Role-Based Access Control for APIs, Down to Fields – API Maker',
    metaDescription: 'Control API access in API Maker with groups: tables, generated, custom and system APIs, and read or write '
        + 'access per field, for API users and your own users.',
    facts: [
        { icon: 'fa-id-card', label: 'Application', value: 'API user token in x-am-authorization' },
        { icon: 'fa-user', label: 'Person', value: 'User token in x-am-user-authorization' },
        { icon: 'fa-users', label: 'Permissions', value: 'Groups, combined' },
        { icon: 'fa-table-cells', label: 'Down to', value: 'Read and write per field' },
    ],
    scene: ACCESS_MANAGEMENT,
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
            text: 'Pre hooks restrict the rows a user reaches, for example to their own company, and can be skipped for a group of '
                + 'managers. The APIs Security Report finds tables without one and adds it in one click.',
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
        'Groups decide which APIs and fields, not which rows: rows are limited by pre hooks. The APIs Security Report shows the '
            + 'tables where no pre hook does it.',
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
