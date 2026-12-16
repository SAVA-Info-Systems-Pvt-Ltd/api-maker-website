import { SCHEMA_VALIDATION } from '../feature-diagram/scenes/schema-validation.scene';
import { FeatureInfo } from '../feature-page/feature-page.types';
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
    metaTitle: 'Schema, Validation and Data Conversion for APIs – API Maker',
    metaDescription: 'Table schemas in TypeScript: types, defaults, validations, relations, auto increments, generated ids, encryption, hashing and concurrency control.',
    facts: [
        { icon: 'fa-code', label: 'Written in', value: 'TypeScript, in the admin panel' },
        { icon: 'fa-wand-magic-sparkles', label: 'First version', value: 'Detected from your table' },
        { icon: 'fa-shapes', label: 'Types', value: 'string, number, boolean, date, objectId, arrays, objects' },
        { icon: 'fa-shield-halved', label: 'Applied by', value: 'The schema APIs (/api/schema/…)' },
    ],
    scene: SCHEMA_VALIDATION,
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
