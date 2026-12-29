import { MASTER_SAVE } from '../feature-diagram/scenes/master-save.scene';
import { FeatureInfo } from '../feature-page/feature-page.types';
import { V_MASTER_SAVE } from '../../videos/data/videos/master-save';
import { V_WRITE_APIS } from '../../videos/data/videos/write-apis';

export const MASTER_SAVE_PAGE: FeatureInfo = {
    slug: 'master-save',
    name: 'Master Save',
    tagline: 'Save a whole tree of related objects in one call, across tables and databases.',
    summary: 'Send a city with its state and the country of that state as nested objects. API Maker saves the deepest object first, '
        + 'puts its new id in the parent, and goes up to the top. Objects that carry their key are updated instead. '
        + 'If a step fails, what was saved is removed and what was updated is restored.',
    metaTitle: 'Master Save: Save Nested Objects in One API Call, or Nothing',
    metaDescription: 'Save an order, its new customer and its lines with one API call. If one line fails, nothing stays. Shown with real requests, and across two databases.',
    facts: [
        { icon: 'fa-route', label: 'Path', value: '/api/schema/…/master-save' },
        { icon: 'fa-sitemap', label: 'Payload', value: 'One object or an array, nested' },
        { icon: 'fa-shuffle', label: 'Across', value: 'Tables, databases and database types' },
        { icon: 'fa-rotate-left', label: 'On failure', value: 'Saved rows removed, updates restored' },
        { icon: 'fa-circle-check', label: 'Success', value: '201 Created' },
    ],
    scene: MASTER_SAVE,
    walk: {
        title: 'One order,',
        accent: 'three tables, one call',
        intro: 'A checkout form holds a new customer, an order and its lines. That is usually three or four requests, each with an id from the one before. Here it is one. Every answer comes from API Maker 4.8.1 and a shop on PostgreSQL.',
        steps: [
            {
                title: 'Send the form as it is',
                text: 'Nest the objects the way they belong together. customer_id holds the new customer instead of an id, and items holds the lines. The schemas know which table each one goes to.',
                code: [{
                    title: 'The whole checkout',
                    file: 'request.http',
                    code: [
                        'POST /api/schema/admin/shop/app_db/public.orders/master-save',
                        'x-am-authorization: <token>',
                        '',
                        '{',
                        '    "status": "PENDING", "total_cents": 57800,',
                        '    "customer_id": { "name": "Nia Okafor", "email": "nia@example.com", "city": "Leeds", "country": "GB" },',
                        '    "items": [',
                        '        { "product_id": 1, "quantity": 1, "unit_price_cents": 49900 },',
                        '        { "product_id": 10, "quantity": 1, "unit_price_cents": 7900 }',
                        '    ]',
                        '}',
                    ].join('\n'),
                }],
            },
            {
                title: 'Every row is where it belongs',
                text: 'The customer was saved first, and its new id 17 went into the order. The order got the id 31, and that went into both lines. You wrote no id anywhere.',
                code: [
                    { title: 'The answer', file: 'answer.json', code: '201  { "id": 31, "order_no": 1184, "customer_id": 17, "status": "PENDING", "total_cents": 57800 }' },
                    {
                        title: 'In PostgreSQL',
                        file: 'psql',
                        lang: 'text',
                        code: [
                            'customers    id 17 | Nia Okafor | nia@example.com',
                            'orders       id 31 | customer_id 17 | PENDING | 57800',
                            'order_items  id 77 | order_id 31 | product_id 1  | 1',
                            'order_items  id 78 | order_id 31 | product_id 10 | 1',
                        ].join('\n'),
                    },
                ],
            },
            {
                title: 'One line is wrong, and nothing stays',
                text: 'The same form again, for Tom, with a product which does not exist. By then the customer and the order were already saved. API Maker takes them back.',
                code: [{
                    title: 'Before, the call, and after',
                    file: 'psql',
                    lang: 'text',
                    code: [
                        '13 customers, 31 orders, 74 lines',
                        '',
                        'POST …/public.orders/master-save      … { "product_id": 999, "quantity": 2 } …',
                        '400  There is no product 999.',
                        '',
                        '13 customers, 31 orders, 74 lines      and no customer named Tom',
                    ].join('\n'),
                }],
            },
            {
                title: 'It also works across two databases',
                text: 'Point the link in the schema to a table of another instance. We saved an order into MongoDB, and its new customer went into PostgreSQL in the same call. When the save of the order failed, the customer was removed from PostgreSQL again.',
                code: [
                    {
                        title: 'In the schema of the orders, in MongoDB',
                        file: 'orders.schema.ts',
                        code: [
                            'customer_id: <ISchemaProperty>{',
                            '    __type: EType.number,',
                            '    instance: "postgres", database: "inventory", table: "public.customers", column: "id"',
                            '},',
                        ].join('\n'),
                    },
                    {
                        title: 'One call, two databases',
                        file: 'http',
                        code: [
                            'POST /api/schema/admin/mongodb/shop/orders/master-save',
                            '{ "status": "NEW", "total": 10, "customer_id": { "name": "Cross Test", "email": "cross@example.com", "city": "Oslo" } }',
                            '',
                            '201  { "_id": "6b32b50aeb391eade4072765", "status": "NEW", "total": 10, "customer_id": 7 }',
                        ].join('\n'),
                    },
                ],
                tip: 'Reading back over such a link, with deep, needs API Maker Enterprise. Within one instance it works everywhere.',
            },
        ],
    },
    points: [
        {
            icon: 'fa-shuffle',
            title: 'Any mix of databases',
            text: 'The schema says where each nested object goes, so one payload can write to MySQL, PostgreSQL and MongoDB.',
        },
        {
            icon: 'fa-list-check',
            title: 'Validated on the way',
            text: 'Every object is converted and validated with the schema of its own table before it is written.',
        },
        {
            icon: 'fa-arrows-rotate',
            title: 'Children lists too',
            text: 'With virtual fields, a parent can carry the array of its children, like an invoice with its lines, in the same '
                + 'payload.',
        },
    ],
    snippets: [
        {
            title: 'A city, its new state and an existing country, in one call',
            file: 'request',
            code: [
                'POST /api/schema/admin/mysql/geo/cities/master-save',
                'x-am-authorization: <API user token>',
                '',
                '{',
                '    "city_name": "Wembley",',
                '    "state_id": {',
                '        "state_name": "London",',
                '        "country_id": { "id": 302, "country_name": "UK" }',
                '    }',
                '}',
            ].join('\n'),
            note: 'The country has its id, so it is updated. The state has none, so it is inserted and its new id goes into the city.',
        },
    ],
    useCase: {
        title: 'An invoice form',
        text: 'A form creates an invoice with its lines and a new customer at once. One master save writes the customer, the invoice '
            + 'and every line in the right order. If one line is invalid, nothing of it stays in the database.',
    },
    videos: [V_MASTER_SAVE, V_WRITE_APIS],
    limits: [
        'Master save follows the relations of the schema: use it on schema APIs. Without a schema, the call only saves the top '
            + 'objects, like save single or multiple.',
        'The revert is done by API Maker, not by a database transaction: other requests can read the new rows until they are '
            + 'reverted, and a revert that fails is reported in the errors.',
    ],
    supabase: {
        text: 'With supabase-js, a parent and its children take several calls, or a database function called with rpc(). Both work on '
            + 'API Maker. Master save does it in one call, with no SQL to write.',
        path: '/supabase-alternative/rest-api',
        label: 'The calls of supabase-js on API Maker',
    },
    faqs: [
        {
            q: 'How is it different from save single or multiple?',
            a: 'Save inserts the objects you send into one table. Master save walks the nested objects into their own tables, '
                + 'inserts or updates each one, and links them with the new ids.',
        },
        {
            q: 'Can I send many trees at once?',
            a: 'Yes. Send an array: every item is saved with its own nested objects.',
        },
        {
            q: 'What does the answer contain?',
            a: 'The saved top object with 201 Created. Add select or deep to the call to shape what comes back.',
        },
    ],
    docs: [
        { label: 'Master save API', url: 'https://docs.apimaker.dev/v4/docs/apis-all/schema-apis/auto-generated-schema-based-master-save-api.html' },
        { label: 'Table schema and relations', url: 'https://docs.apimaker.dev/v4/docs/schema/schema.html' },
    ],
    related: ['deep-populate', 'schema-validation', 'auto-generated-apis-from-database'],
};
