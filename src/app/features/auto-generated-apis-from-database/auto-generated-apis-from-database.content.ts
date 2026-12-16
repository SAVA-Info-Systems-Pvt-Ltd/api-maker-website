import { AUTO_GENERATED_APIS } from '../feature-diagram/scenes/auto-generated-apis-from-database.scene';
import { FeatureInfo } from '../feature-page/feature-page.types';
import { V_CONNECT_DATABASES } from '../../videos/data/videos/connect-databases';
import { V_GENERATED_APIS_TOUR } from '../../videos/data/videos/generated-apis-tour';
import { V_READ_APIS } from '../../videos/data/videos/read-apis';
import { V_REQUEST_HEADERS } from '../../videos/data/videos/request-headers';
import { V_WRITE_APIS } from '../../videos/data/videos/write-apis';
import { V_TABLE_DESIGNER } from '../../videos/data/videos/table-designer';

export const AUTO_GENERATED_APIS_PAGE: FeatureInfo = {
    slug: 'auto-generated-apis-from-database',
    name: 'Auto Generated APIs',
    tagline: 'Connect a database. Every table and collection gets its REST APIs at once.',
    // "api generator" and "rest api generator" land on this page at 16-19 and on the home page at 28 (Search Console,
    // 3 months to 10 Dec 2026) : the title and the first words name it a REST API generator
    summary: 'API Maker is a REST API generator for your databases. It reads them and serves APIs for every table: list, read, '
        + 'save, update, delete, query, count, distinct values and streams. Use them straight on the table, or as schema APIs '
        + 'that check every write. No code to write for any of it.',
    metaTitle: 'Open Source REST API Generator from a Database – API Maker',
    metaDescription: 'Free, open source REST API generator: connect PostgreSQL, MySQL, MariaDB or MongoDB, and every table gets secure '
        + 'REST APIs: CRUD, queries and streams.',
    facts: [
        { icon: 'fa-database', label: 'Databases', value: 'PostgreSQL, MySQL, MariaDB, MongoDB' },
        { icon: 'fa-bolt', label: 'APIs per table', value: '17 on MongoDB, 14 on SQL, twice with a schema' },
        { icon: 'fa-route', label: 'Paths', value: '/api/gen/… and /api/schema/…' },
        { icon: 'fa-lock', label: 'Access', value: 'Token required by default' },
    ],
    scene: AUTO_GENERATED_APIS,
    points: [
        {
            icon: 'fa-file-code',
            title: 'JSON, XML or YAML, in your case',
            text: 'A header picks the format of the answer, another the case of every key (camelCase, snake_case…), a third flattens '
                + 'nested objects for grids and spreadsheets. Custom and system APIs read the same headers.',
        },
        {
            icon: 'fa-sitemap',
            title: 'Related data in one call',
            text: 'Populate related rows with deep, or filter on fields of related tables with find, in any database of the '
                + 'instance.',
        },
        {
            icon: 'fa-user-shield',
            title: 'Secure from the start',
            text: 'Every API needs a token unless you make it public, and groups decide which APIs and fields each user can use.',
        },
    ],
    apiTable: {
        title: 'The APIs of',
        accent: 'every table',
        intro: 'Every table gets these APIs under /api/gen. Tables with a schema get them again under /api/schema, where each '
            + 'request goes through the schema first. The examples below use the products table of an instance named shop.',
        base: '/api/gen/<api path>/<instance>/<database>',
        apis: [
            {
                name: 'Get all',
                method: 'GET',
                path: '/:table',
                text: 'Rows of the table, filtered, sorted, paged and trimmed to some fields by the query string.',
            },
            {
                name: 'Get all by stream',
                method: 'GET',
                path: '/:table/stream',
                text: 'The same filters as get all. The rows are sent as a stream, for exports of any size.',
            },
            {
                name: 'Get by id',
                method: 'GET',
                path: '/:table/get-by-id/:id',
                text: 'One row by its id. Add a column name after the id to find the row by that column instead.',
            },
            {
                name: 'Save single or multiple',
                method: 'POST',
                path: '/:table/save-single-or-multiple',
                text: 'Insert one row, or an array of rows in one call. With returnData=false only the count comes back, and nothing is read again.',
            },
            {
                name: 'Master save',
                method: 'POST',
                path: '/:table/master-save',
                text: 'A row with its related rows, following the relations of the schema: rows with an id are updated, the others inserted.',
            },
            {
                name: 'Array operations',
                method: 'PUT',
                path: '/:table/array-operations',
                text: 'Push, add to set, pull, pop or set items of an array field, in the documents that match find.',
                only: 'MongoDB',
            },
            {
                name: 'Update many',
                method: 'PUT',
                path: '/:table/update-many',
                text: 'Set the same fields on every row that matches find. The count comes back, and the changed rows with returnData.',
            },
            {
                name: 'Update by id',
                method: 'PUT',
                path: '/:table/update-by-id/:id',
                text: 'Change some fields of one row. upsert and returnDocument go in the query string.',
            },
            {
                name: 'Replace by id',
                method: 'PUT',
                path: '/:table/replace-by-id/:id',
                text: 'Replace a whole document with the body.',
                only: 'MongoDB',
            },
            {
                name: 'Remove by id',
                method: 'DELETE',
                path: '/:table/:id',
                text: 'Remove one row by its id.',
            },
            {
                name: 'Query',
                method: 'POST',
                path: '/:table/query',
                text: 'find, sort, skip, limit, select and deep in a JSON body, for filters too long for a URL.',
            },
            {
                name: 'Query by stream',
                method: 'POST',
                path: '/:table/query-stream',
                text: 'The query API, with the rows sent as a stream.',
            },
            {
                name: 'Remove by query',
                method: 'POST',
                path: '/:table/query/delete',
                text: 'Remove every row that matches find. A missing or empty find is refused. The count comes back, and the removed rows with returnData.',
            },
            {
                name: 'Aggregate',
                method: 'POST',
                path: '/:table/aggregate',
                text: 'Run a MongoDB aggregation pipeline on the collection.',
                only: 'MongoDB',
            },
            {
                name: 'Count',
                method: 'POST',
                path: '/:table/count',
                text: 'How many rows match find.',
            },
            {
                name: 'Distinct',
                method: 'GET',
                path: '/:table/distinct/:field',
                text: 'Unique values of one or more fields. Add /asc or /desc after the fields to choose the order.',
            },
            {
                name: 'Distinct with query',
                method: 'POST',
                path: '/:table/distinct/:field',
                text: 'Unique values of the fields, among the rows that match find.',
            },
        ],
    },
    snippets: [
        {
            title: 'The 10 cheapest products in stock, with two fields and the total',
            file: 'request',
            code: [
                'GET /api/gen/admin/shop/main/products?find={"stock":{"$gt":0}}&sort=price&limit=10&select=name,price&getTotalCount=true',
                'x-am-authorization: <API user token>',
            ].join('\n'),
            note: 'admin is the API path of your account, shop the instance, main the database and products the table.',
        },
        {
            title: 'The same filter in the body of the query API',
            file: 'request',
            code: [
                'POST /api/schema/admin/shop/main/products/query',
                'x-am-authorization: <API user token>',
                '',
                '{',
                '    "find": { "stock": { "$gt": 0 }, "category": { "$in": ["mouse", "keyboard"] } },',
                '    "sort": { "price": 1 },',
                '    "limit": 10',
                '}',
            ].join('\n'),
        },
    ],
    videos: [V_GENERATED_APIS_TOUR, V_CONNECT_DATABASES, V_READ_APIS, V_WRITE_APIS, V_REQUEST_HEADERS, V_TABLE_DESIGNER],
    limits: [
        'Replace by id, array operations and aggregate are MongoDB only, which is why a SQL table gets 14 APIs instead of 17.',
        'Schema APIs need a schema for the table. Generated APIs work without one, and do not validate what you save.',
    ],
    supabase: {
        text: 'On Supabase, PostgREST serves your tables at /rest/v1 with the calls supabase-js makes. API Maker answers those calls '
            + 'too. The generated APIs of this page come beside them, for PostgreSQL and for MySQL, MariaDB and MongoDB.',
        path: '/supabase-alternative/rest-api',
        label: 'The REST API of Supabase on API Maker',
    },
    faqs: [
        {
            // Searched as "how to generate rest apis from databases?" and "api generator" (Search Console, 10 Dec 2026) : the
            // facts are those of this page
            q: 'How do I generate a REST API from a database?',
            a: 'Connect the database to API Maker with its connection string. Every table and collection then has its REST APIs at '
                + 'once, with no code: list, read, save, update, delete, query, count, distinct values and streams. A MongoDB '
                + 'collection gets 17 APIs and an SQL table 14, and each call needs a token unless you make an API public.',
        },
        {
            q: 'Is the REST API generator free?',
            a: 'Yes. API Maker is free and open source, under the Apache License 2.0. It runs on your own computer or server, with no '
                + 'bill per request.',
        },
        {
            q: 'What is the difference between generated and schema APIs?',
            a: 'Generated APIs (/api/gen) run your request on the table as it is. Schema APIs (/api/schema) first apply the schema '
                + 'of the table: type conversions, default values, validations, encryption and relations. Both exist for every '
                + 'table that has a schema.',
        },
        {
            q: 'Do I have to restart anything when I add a table?',
            a: 'No. The generated APIs are generic routes, so a new table is served by the same handlers.',
        },
        {
            q: 'Can I add my own logic to these APIs?',
            a: 'Yes. Pre and post hooks run your TypeScript before and after any generated API, and custom APIs cover everything '
                + 'else.',
        },
    ],
    docs: [
        { label: 'Generated APIs', url: 'https://docs.apimaker.dev/v4/docs/apis-all/schema-apis/auto-generated-schema-based-get-all-api.html#without-a-schema' },
        { label: 'Schema APIs', url: 'https://docs.apimaker.dev/v4/docs/apis-all/schema-apis/auto-generated-schema-based-get-all-api.html' },
        { label: 'Query parameters', url: 'https://docs.apimaker.dev/v4/docs/apis-all/query-params/query-params.html' },
        { label: 'find', url: 'https://docs.apimaker.dev/v4/docs/apis-all/query-params/find.html' },
        { label: 'Connection strings', url: 'https://docs.apimaker.dev/v4/docs/Database-connection-string/mongodb-connection-strings.html' },
    ],
    related: ['schema-validation', 'deep-populate', 'hooks'],
};
