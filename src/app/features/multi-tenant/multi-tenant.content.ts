import { MULTI_TENANT } from '../feature-diagram/scenes/multi-tenant.scene';
import { FeatureInfo } from '../feature-page/feature-page.types';
import { V_DATABASE_NAME_MASKING } from '../../videos/data/videos/database-name-masking';
import { V_MULTI_TENANT } from '../../videos/data/videos/multi-tenant';

export const MULTI_TENANT_PAGE: FeatureInfo = {
    slug: 'multi-tenant',
    name: 'Multi-Tenant',
    tagline: 'One set of APIs for all your customers, each with a database of its own.',
    summary: 'API Maker is a multi-tenant SaaS backend with a database per tenant. Mark an instance as a multi-tenant structure '
        + 'and point it to a tenants table. Each request names its tenant, and API Maker runs the same APIs, schemas, hooks and permissions on that tenant\'s database, whose connection string '
        + 'it reads from the tenants table. Customers share the servers and the APIs, not the databases.',
    metaTitle: 'Multi-Tenant SaaS Backend: a Database per Tenant – API Maker',
    metaDescription: 'Multi-tenant SaaS backend: one set of REST APIs, a separate database per tenant chosen on each request, and a pool and cache per tenant.',
    facts: [
        { icon: 'fa-signs-post', label: 'Pick a tenant', value: 'crm::acme in the path, or a header' },
        { icon: 'fa-table', label: 'Tenants', value: 'Rows of a table of your own' },
        { icon: 'fa-lock', label: 'Connection strings', value: 'Can be stored encrypted' },
        { icon: 'fa-water', label: 'Pools and cache', value: 'One per tenant' },
        { icon: 'fa-database', label: 'Databases', value: 'MongoDB, MySQL, MariaDB, PostgreSQL, SQL Server, Oracle' },
    ],
    scene: MULTI_TENANT,
    points: [
        {
            icon: 'fa-lock',
            title: 'Isolation by design',
            text: 'Each customer has its own database, so there is no tenant_id filter to add to every query, or to forget.',
        },
        {
            icon: 'fa-layer-group',
            title: 'One product to maintain',
            text: 'Schemas, hooks, settings, permissions and custom code are defined once and apply to every tenant.',
        },
        {
            icon: 'fa-server',
            title: 'Move a tenant any time',
            text: 'Copy its database, update its row, and call the multi-tenant-instance-updated system API: every server drops the '
                + 'pool of that tenant and clears the cache of the instance.',
        },
    ],
    snippets: [
        {
            title: 'In the default secret: where the tenants are',
            file: 'secret.ts',
            code: [
                'import * as T from \'types\';',
                '',
                'let Secret: T.ISecretType | any = {',
                '    // … common and your other keys',
                '    multiTenant: {',
                '        crm: <T.IMultiTenantSecretObj>{',
                '            instanceName: \'catalog\',',
                '            databaseName: \'public\',',
                '            collectionName: \'tenants\',',
                '            usernameColumn: \'username\',',
                '            connectionStringColumn: \'connection_string\',',
                '            find: { active: true },',
                '        },',
                '    },',
                '};',
                'module.exports = Secret;',
            ].join('\n'),
            note: 'Then choose multiTenant.crm as "Connection String Multi Tenant" on the instance crm. For Oracle, add the columns of '
                + 'the username and password of each tenant, and of its privilege when it connects with one.',
        },
        {
            title: 'The same API, the database of each customer',
            file: 'request',
            code: [
                'GET /api/gen/admin/crm::acme/crm/customers',
                'x-am-authorization: <API user token>',
                '',
                'GET /api/gen/admin/crm/crm/customers',
                'x-am-authorization: <API user token>',
                'x-am-tenant-username: globex',
            ].join('\n'),
            note: 'The first request runs on the database of Acme, the second on the database of Globex. The instance finds the '
                + 'tenant in its own tenants table, so the request names the tenant only.',
        },
        {
            title: 'The tenants table',
            file: 'tenants.json',
            code: [
                '[',
                '    { "username": "acme",   "connection_string": "postgresql://crm:secret@db-1:5432/crm_acme",   "active": true },',
                '    { "username": "globex", "connection_string": "postgresql://crm:secret@db-2:5432/crm_globex", "active": true }',
                ']',
            ].join('\n'),
            note: 'One row per customer. Keep the connection string encrypted with the schema of the table.',
        },
        {
            title: 'A custom API of the tenant which calls it',
            file: 'customers.ts',
            code: [
                'import * as T from \'types\';',
                '',
                'async function main(g: T.IAMGlobal) {',
                '    const tenant = g.req.params.tenantUsername; // \'acme\', undefined without the header',
                '',
                '    // The database of acme : no need to name the tenant',
                '    const customers = await g.sys.db.getAll({ instance: \'crm\', database: \'crm\', collection: \'customers\' });',
                '',
                '    return { tenant, customers };',
                '}',
                'module.exports = main;',
            ].join('\n'),
            note: 'Call it with the header x-am-tenant-username: acme. Its database calls go to the database of Acme.',
        },
    ],
    exampleTitle: { title: 'Multi-tenant', accent: 'examples' },
    useCase: {
        title: 'A B2B SaaS',
        text: 'A CRM sold to companies keeps each company in its own PostgreSQL database. Small customers share a database server, '
            + 'a large one gets its own, and a regulated one keeps its database in its own data center. The product has one set of '
            + 'APIs, and onboarding a customer is creating its database and adding one row to the tenants table.',
    },
    videos: [V_MULTI_TENANT, V_DATABASE_NAME_MASKING],
    limits: [
        'A user token made for a tenant is refused on every other tenant and on the structure database. Tokens from a users table '
            + 'outside the multi-tenant instance are not tied to a tenant: to keep a caller to its own tenant, compare '
            + 'g.req.params.tenantUsername with the caller in a pre hook.',
        'A schema change has to run on every tenant database: plan your migrations for all of them.',
        'Each API Maker server keeps a pool per active tenant. Size the connection limits of your database servers for it.',
    ],
    supabase: {
        text: 'On Supabase, the customers of an app usually share one database, kept apart by policies on a tenant_id column. Here '
            + 'each customer has a database of its own.',
        path: '/compare/supabase',
        label: 'API Maker next to Supabase',
    },
    faqs: [
        {
            q: 'How do I set it up?',
            a: 'Keep your tenants in a table that has a schema in API Maker, with a username column and a connection string column. '
                + 'Add an entry for that table to the default secret. Then check "Is Multi Tenant Structure Instance" on the instance '
                + 'and choose that entry in "Connection String Multi Tenant".',
        },
        {
            q: 'How does a user get a token for its tenant?',
            a: 'Call the token API with the tenant header and the name of a DB token generator on the users table of the '
                + 'multi-tenant instance. The user is read from the database of that tenant, and the token works for that tenant '
                + 'only, also after a refresh.',
        },
        {
            q: 'How are new tenants picked up?',
            a: 'The first request of a new tenant reads its row and opens its pool. No restart and no deployment.',
        },
    ],
    docs: [
        { label: 'Multi-tenant', url: 'https://docs.apimaker.dev/v4/docs/features/multi-tenant.html' },
        { label: 'Secrets', url: 'https://docs.apimaker.dev/v4/docs/secrets/secrets.html' },
        { label: 'Table schema', url: 'https://docs.apimaker.dev/v4/docs/schema/schema.html' },
    ],
    related: ['auto-generated-apis-from-database', 'secrets-management', 'access-management'],
};
