import { FIND_AND_JOIN } from '../feature-diagram/scenes/find-and-join.scene';
import { FeatureInfo } from '../feature-page/feature-page.types';
import { V_FIND_AND_JOIN } from '../../videos/data/videos/find-and-join';
import { V_READ_APIS } from '../../videos/data/videos/read-apis';

export const FIND_AND_JOIN_PAGE: FeatureInfo = {
    slug: 'find-and-join',
    name: 'Find and Join',
    tagline: 'Filter a table on the fields of its related tables, in one request.',
    summary: 'With schema APIs, a find can follow relations: orders whose customer lives in Surat is one condition, '
        + 'customer_id.city_id.name = "Surat". API Maker reads the last table of the path first and walks the ids back, '
        + 'one $in query per table, in any database of the instance.',
    metaTitle: 'Find and Join: Filter an API on Related Tables – API Maker',
    metaDescription: 'Filter API results on the fields of related tables: dotted paths in find follow the relations of your schemas, '
        + 'with one query per table. Free and open source.',
    facts: [
        { icon: 'fa-code-merge', label: 'How', value: 'Dotted paths in find' },
        { icon: 'fa-shield-halved', label: 'APIs', value: 'Schema APIs' },
        { icon: 'fa-database', label: 'Queries', value: 'One per table of the path' },
        { icon: 'fa-shuffle', label: 'Across', value: 'Every database of the instance' },
    ],
    scene: FIND_AND_JOIN,
    points: [
        {
            icon: 'fa-shuffle',
            title: 'No joins in the database',
            text: 'Each step is its own query, so the tables can be in different databases of the instance, and MongoDB collections '
                + 'are filtered like SQL tables.',
        },
        {
            icon: 'fa-list',
            title: 'On every reading API',
            text: 'Get all, query, both streams, count, distinct and distinct with query, and the writes that take a find: '
                + 'update many and remove by query.',
        },
        {
            icon: 'fa-user-shield',
            title: 'Access checked on each table',
            text: 'The groups of the API user must allow every table of the path. A user without access to customers cannot '
                + 'filter orders by customers.',
        },
    ],
    snippets: [
        {
            title: 'Orders of customers who live in Surat',
            file: 'request',
            code: [
                'POST /api/schema/admin/mysql/shop/orders/query',
                'x-am-authorization: <API user token>',
                '',
                '{',
                '    "find": {',
                '        "status": "paid",',
                '        "customer_id.city_id.name": "Surat"',
                '    },',
                '    "sort": { "createdAt": -1 },',
                '    "getTotalCount": true',
                '}',
            ].join('\n'),
            note: 'orders.customer_id points to customers in the database crm, customers.city_id to cities in the database geo, as '
                + 'written in the schemas.',
        },
        {
            title: 'What API Maker runs for it',
            file: 'queries',
            code: [
                '1. geo.cities         name = "Surat"                             → ids [7]',
                '2. crm.customers      city_id $in [7]                            → ids [12, 15]',
                '3. shop.orders        status = "paid", customer_id $in [12, 15]  → the answer',
            ].join('\n'),
        },
    ],
    useCase: {
        title: 'A sales report by region',
        text: 'Sales wants the paid orders of the customers of one state, while orders and customers are in two databases. One query '
            + 'with customer_id.state_id.name in find answers it, with no reporting database to build.',
    },
    videos: [V_FIND_AND_JOIN, V_READ_APIS],
    limits: [
        'Dotted paths that cross tables need schema APIs: the relations come from the schemas of the tables.',
        'Each table of the path is one query. A condition that matches many rows sends that many keys in the next $in.',
        'The tables of a path are in the databases of one instance.',
    ],
    supabase: {
        text: 'supabase-js filters on a related table with an inner embed, as in customers!inner(city). API Maker answers it at '
            + '/rest/v1. Dotted paths in find do the same on its own APIs, on MySQL, MariaDB and MongoDB too.',
        path: '/supabase-alternative/rest-api',
        label: 'The filters of supabase-js on API Maker',
    },
    faqs: [
        {
            q: 'Is this a SQL JOIN?',
            a: 'No. API Maker runs one query per table and passes the keys from one to the next. That is why it also works between '
                + 'different databases, and on MongoDB.',
        },
        {
            q: 'Can I write the join myself?',
            a: 'Yes. The query body of schema APIs also accepts find_join items with the target table, its find, and where to put '
                + 'the keys it returns.',
        },
        {
            q: 'Can I combine it with deep?',
            a: 'Yes. find decides which rows come back, deep fills in their related rows.',
        },
    ],
    docs: [
        { label: 'Find and join', url: 'https://docs.apimaker.dev/v4/docs/apis-all/query-params/find.html#find-and-join-fields-of-related-tables' },
        { label: 'find parameter', url: 'https://docs.apimaker.dev/v4/docs/apis-all/query-params/find.html' },
        { label: 'Table schema and relations', url: 'https://docs.apimaker.dev/v4/docs/schema/schema.html' },
    ],
    related: ['deep-populate', 'schema-validation', 'auto-generated-apis-from-database'],
};
