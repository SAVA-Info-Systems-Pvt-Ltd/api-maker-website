import { SCHEMA_VALIDATION } from '../feature-diagram/scenes/schema-validation.scene';
import { FeatureInfo } from '../feature-page/feature-page.types';
import { screen } from '../../shared/walk/screens';
import { V_DATA_TYPES } from '../../videos/data/videos/data-types';
import { V_ENCRYPTION_IDS_AND_LOCKING } from '../../videos/data/videos/encryption-ids-and-locking';
import { V_TABLE_DESIGNER } from '../../videos/data/videos/table-designer';
import { V_TABLE_SCHEMAS } from '../../videos/data/videos/table-schemas';

export const SCHEMA_VALIDATION_PAGE: FeatureInfo = {
    slug: 'schema-validation',
    name: 'Schema & Validation',
    tagline: 'Describe a table once. Every write through the schema APIs is converted and checked for you.',
    summary: 'The schema of a table is a TypeScript object: the type of each field, how to clean it, its default, its rules and '
        + 'its relations. API Maker detects a first version from your data. From then on, the schema APIs trim, convert, '
        + 'validate, encrypt and number your data before it reaches the database.',
    metaTitle: 'API Schema Validation: Clean and Check Data Before It Is Saved',
    metaDescription: 'API schema validation step by step: messy input made clean, passwords hashed, four errors named in one answer. Real requests, answers and rows in PostgreSQL.',
    facts: [
        { icon: 'fa-code', label: 'Written in', value: 'TypeScript, in the admin panel' },
        { icon: 'fa-wand-magic-sparkles', label: 'First version', value: 'Detected from your table' },
        { icon: 'fa-shapes', label: 'Types', value: 'string, number, boolean, date, objectId, arrays, objects' },
        { icon: 'fa-shield-halved', label: 'Applied by', value: 'The schema APIs (/api/schema/…)' },
    ],
    scene: SCHEMA_VALIDATION,
    walk: {
        title: 'One schema,',
        accent: 'three requests',
        intro: 'The customers table of a small shop on PostgreSQL. First a messy sign-up, then a broken one, then a copy. Every answer is what API Maker 4.8.1 gave.',
        steps: [
            {
                title: 'Say what a customer is',
                where: ['Development', 'Instance API (DB API)', 'Add/Edit Schema'],
                text: 'You do not start from nothing: API Maker writes the first version from the columns of the table. You add what the database can not know, in a few words for each field.',
                screen: screen('schema-rules', 'The schema of a customers table in API Maker, with its rules for the email, the phone and the password', {
                    email: 'Trimmed, in small letters, a real address, and unique.',
                    phone: 'Kept encrypted.',
                    pass: 'Kept as a hash.',
                    vip: 'false, when nobody says anything.',
                }),
            },
            {
                title: 'Messy input is made clean',
                text: 'People type spaces and capitals, and a form sends a password as it is. The schema APIs put it right on the way in, so no app has to remember it.',
                code: [
                    {
                        title: 'What the form sends',
                        file: 'request.http',
                        code: [
                            'POST /api/schema/admin/shop/app_db/public.customers/save-single-or-multiple',
                            '',
                            '{',
                            '    "name": "  Nia Okafor ", "email": " NIA@Example.com",',
                            '    "phone": "+44 20 7946 0958", "password": "kettle-42",',
                            '    "city": "Leeds", "country": "gb"',
                            '}',
                        ].join('\n'),
                    },
                    {
                        title: 'What is in PostgreSQL afterwards',
                        file: 'customers',
                        lang: 'text',
                        code: [
                            'name      | Nia Okafor',
                            'email     | nia@example.com',
                            'phone     | U2FsdGVkX1+a6LxfHLVJEByDA2roAEmXIfL28ID8GAuL…',
                            'password  | 9f4303a3a455b3a8aace1e5e2aa509e88de1c35c8d26671581b748b9ca3b22bf',
                            'city      | Leeds',
                            'country   | GB',
                            'is_vip    | f',
                        ].join('\n'),
                    },
                ],
            },
            {
                title: 'Broken input is refused, all of it at once',
                where: ['Testing', 'API Testing'],
                text: 'Four things are wrong here, and the answer names all four, each with its field and its rule. A form can show every message beside its box after one try.',
                screen: screen('schema-refused', 'A customer with four mistakes in API Testing, and the answer 400 which names each of them', {
                    body: 'A name of one letter, no real email, a country of three letters, and "yesterday".',
                    errors: 'One entry for each problem. Nothing was saved.',
                }),
            },
            {
                title: 'The same email twice',
                text: 'unique asks the database before the save, so your user reads a sentence about their email and not an error of a constraint.',
                code: [{
                    title: 'A second Nia',
                    file: 'answer.json',
                    code: [
                        '{',
                        '    "success": false,',
                        '    "statusCode": 400,',
                        '    "errors": [',
                        '        { "type": "unique", "field": "email", "dataIndex": 0,',
                        '          "message": "Please provide unique value \'nia@example.com\' for key \'email\' in data index \'0\'." }',
                        '    ]',
                        '}',
                    ].join('\n'),
                    note: 'Keep the unique index in the database as well: two requests in the same moment are stopped there.',
                }],
                tip: 'The rules hold for the schema APIs (/api/schema/…). The plain ones (/api/gen/…) save what they get: we sent { "name": "N", "email": "x" } there, and it was saved. Open only the schema APIs to your apps.',
            },
        ],
    },
    tables: [
        {
            title: 'Where to check',
            accent: 'your data',
            intro: 'Four places can check a value. They catch different mistakes, and good apps use more than one.',
            rowTitle: 'Where',
            columns: ['What it is good at', 'What it misses'],
            rows: [
                { label: 'The form in the app', values: ['A quick hint while someone types', 'Everyone who calls the API without your app'] },
                { label: 'The schema of the API', values: ['Every caller, clear messages, clean and encrypted values', 'Programs which write into the database directly'] },
                { label: 'The database', values: ['The last word: types, unique, foreign keys, for every program', 'Messages a person understands, and values made clean'] },
                { label: 'Your own code in a hook', values: ['Rules which need other tables, such as a price or a stock', 'Nothing, but you write and test it'] },
            ],
        },
    ],
    points: [
        {
            icon: 'fa-broom',
            title: 'Conversions',
            text: 'trim, trimStart, trimEnd, toLowerCase and toUpperCase, default values or default functions, and conversionFun '
                + 'to compute a value, like a slug from a name.',
        },
        {
            icon: 'fa-list-check',
            title: 'Validations',
            text: 'required, min, max, minLength, maxLength, email and enum, plus validatorFun for rules that need the whole object.',
        },
        {
            icon: 'fa-diagram-project',
            title: 'Relations',
            text: 'instance, database, collection or table, and column on a field point to another table, even in another '
                + 'database. Deep populate, find and join and master save follow them.',
        },
    ],
    snippets: [
        {
            title: 'Schema of a products table',
            file: 'products.schema.ts',
            code: [
                'import { EType, ISchemaType, ISchemaProperty } from \'types\';',
                '',
                'const schema: ISchemaType = {',
                '    _id: <ISchemaProperty>{ __type: EType.objectId, isPrimaryKey: true,',
                '        isAutoGenerateByAM: { valueGeneratorType: \'ObjectID\' } },',
                '    product_no: <ISchemaProperty>{ __type: EType.number, isAutoIncrementByAM: { start: 1000, step: 1 } },',
                '    name: <ISchemaProperty>{ __type: EType.string,',
                '        validations: { required: true, minLength: 2, maxLength: 120 }, conversions: { trim: true } },',
                '    status: <ISchemaProperty>{ __type: EType.string,',
                '        validations: { enum: [\'DRAFT\', \'ACTIVE\', \'ARCHIVED\'] },',
                '        conversions: { toUpperCase: true, defaults: { defaultValue: \'DRAFT\' } } },',
                '    category: <ISchemaProperty>{ __type: EType.objectId, validations: { required: true },',
                '        database: \'shop\', collection: \'categories\', column: \'_id\' },',
                '    slug: <ISchemaProperty>{ __type: EType.string },',
                '    supplier_tax_id: <ISchemaProperty>{ __type: EType.string, conversions: { encryption: true } },',
                '    version: <ISchemaProperty>{ __type: EType.number, isConcurrencyControlField: true,',
                '        conversions: { conversionFun: () => new Date().getTime() } },',
                '};',
                '',
                'module.exports = { schema };',
            ].join('\n'),
        },
        {
            title: 'What a bad save gets back',
            file: 'response.json',
            code: [
                '{',
                '    "success": false,',
                '    "statusCode": 400,',
                '    "errors": [',
                '        { "type": "required", "field": "category", "code": 400,',
                '          "message": "Please provide valid \'category\' field with type \'objectId\'." },',
                '        { "type": "enumValidation", "field": "status", "code": 400,',
                '          "message": "Property \'status\' should have any value from [DRAFT, ACTIVE, ARCHIVED]." }',
                '    ]',
                '}',
            ].join('\n'),
            note: 'Every field in error is listed, with the rule it breaks.',
        },
    ],
    useCase: {
        title: 'One set of rules for every client',
        text: 'A web app, a mobile app and a partner integration all save products. The rules live in the schema, so each of them '
            + 'gets the same checks, the same defaults and the same error messages, and none of them can store a product without '
            + 'a category.',
    },
    videos: [V_TABLE_SCHEMAS, V_ENCRYPTION_IDS_AND_LOCKING, V_DATA_TYPES, V_TABLE_DESIGNER],
    limits: [
        'The rules are applied by the schema APIs. Generated APIs (/api/gen) write what they get.',
        'An encrypted field can not be searched by its value. Store a hashed copy next to it when you need to find rows by it.',
        'Optimistic concurrency control does not apply to update many, which updates rows directly in the database.',
    ],
    supabase: {
        text: 'On Supabase, checks live in the database: constraints, triggers, policies. They stay in your PostgreSQL and work as '
            + 'before. A schema here adds conversions, defaults and clear messages to API Maker\'s own APIs.',
        path: '/supabase-alternative/rest-api',
        label: 'The REST API of Supabase on API Maker',
    },
    faqs: [
        {
            q: 'What is API schema validation?',
            a: 'The API holds a description of the data it takes (the schema) and checks each request against it before anything is saved: the types, what is required, '
                + 'lengths, allowed values. A request which breaks a rule gets 400 and the list of its mistakes.',
        },
        {
            q: 'Can I check data without saving it?',
            a: 'Yes. The system API is-valid-data-for-table (g.sys.system.isValidDataForTable) runs the same conversions and '
                + 'validations and returns the errors.',
        },
        {
            q: 'Is optimistic concurrency control on for my own code?',
            a: 'Not by default: calls from custom code skip it. Pass skipConcurrencyControl: false to use it there too.',
        },
    ],
    docs: [
        { label: 'Table schema', url: 'https://docs.apimaker.dev/v4/docs/schema/schema.html' },
        { label: 'Auto increment', url: 'https://docs.apimaker.dev/v4/docs/features/auto-increment.html' },
        { label: 'Optimistic concurrency control', url: 'https://docs.apimaker.dev/v4/docs/features/optimistic-concurrency-control.html' },
        { label: 'Is valid data for table API', url: 'https://docs.apimaker.dev/v4/docs/apis-all/system-apis/system-generated-is-valid-data-for-table-api.html' },
    ],
    related: ['auto-generated-apis-from-database', 'master-save', 'deep-populate'],
};
