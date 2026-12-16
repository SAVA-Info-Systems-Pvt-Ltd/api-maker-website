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
    metaTitle: 'Master Save: Nested Save and Update Across Databases – API Maker',
    metaDescription: 'Save or update nested related objects in one API call: children first, parents get their ids, keyed objects '
        + 'are updated, and a failure reverts the changes.',
    facts: [
        { icon: 'fa-route', label: 'Path', value: '/api/schema/…/master-save' },
        { icon: 'fa-sitemap', label: 'Payload', value: 'One object or an array, nested' },
        { icon: 'fa-shuffle', label: 'Across', value: 'Tables, databases and database types' },
        { icon: 'fa-rotate-left', label: 'On failure', value: 'Saved rows removed, updates restored' },
        { icon: 'fa-circle-check', label: 'Success', value: '201 Created' },
    ],
    scene: MASTER_SAVE,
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
