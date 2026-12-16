import { INDEX_MAKER } from '../feature-diagram/scenes/index-maker.scene';
import { FeatureInfo } from '../feature-page/feature-page.types';
import { V_AUTOMATIC_INDEXES } from '../../videos/data/videos/automatic-indexes';
import { V_INDEX_MAKER } from '../../videos/data/videos/index-maker';

export const INDEX_MAKER_PAGE: FeatureInfo = {
    slug: 'index-maker',
    name: 'Index Maker',
    tagline: 'Records the queries your APIs run, finds the ones that use no index, and creates the index: on its own, on every environment.',
    summary: 'Index Maker records the database queries of your APIs, grouped by the shape of their '
        + 'condition, and asks your database with explain whether each one uses an index. Switch on the automatic mode and it starts its own '
        + 'scanning periods, gives an index to the slow or frequent queries of big tables, and writes every index into the migration script '
        + 'am_index_maker, which every environment runs on deploy.',
    metaTitle: 'Automatic Database Indexes from Your API Queries – API Maker',
    metaDescription: 'Index Maker records API queries, checks each with explain on six databases, creates the missing indexes and ships them to every environment.',
    scene: INDEX_MAKER,
    facts: [
        { icon: 'fa-file-code', label: 'Ships as', value: 'The migration script am_index_maker' },
        { icon: 'fa-wand-magic-sparkles', label: 'Automatic', value: 'Records, decides, creates, ships' },
        { icon: 'fa-magnifying-glass-chart', label: 'Checks with', value: 'explain, on your database' },
        { icon: 'fa-database', label: 'Databases', value: 'All 8 (TiDB and Percona as MySQL)' },
    ],
    steps: [
        {
            icon: 'fa-play',
            title: 'A period records on its own.',
            text: 'With the automatic mode on, a scanning period starts every six hours and records for thirty minutes (both are settings). '
                + 'Or start one by hand, for the instances, databases and tables you pick.',
        },
        {
            icon: 'fa-magnifying-glass-chart',
            title: 'Your database says which queries use no index.',
            text: 'When the period ends, every recorded query shape is run through explain with a recorded sample: full index, part of one, '
                + 'or none.',
        },
        {
            icon: 'fa-scale-balanced',
            title: 'The picker decides with your thresholds.',
            text: 'A shape gets an index when it is slow or frequent, its table is big enough, no existing index covers it and the table stays '
                + 'under your limit of indexes. Every decision is kept with its reason.',
        },
        {
            icon: 'fa-file-code',
            title: 'The index goes into a migration script.',
            text: 'am_index_maker always exists and can not be deleted. Index Maker writes the definitions as JSON between two markers; the '
                + 'code of the script applies them.',
        },
        {
            icon: 'fa-code-pull-request',
            title: 'Created here, created everywhere.',
            text: 'The index is created on this server at once. Every other environment runs the script on its next deploy, and an index '
                + 'which exists already is left alone, so the script can run again and again.',
        },
        {
            icon: 'fa-repeat',
            title: 'The loop keeps watching.',
            text: 'One server of the cluster ticks once a minute, evaluates the periods that ended and starts the next one. Nothing is '
                + 'added to your requests.',
        },
    ],
    points: [
        {
            icon: 'fa-list-check',
            title: 'Every decision explained',
            text: 'WRITTEN, SMALL_TABLE, NOT_WORTH_IT, COVERED_BY_EXISTING_INDEX, TOO_MANY_INDEXES, NO_INDEXABLE_FIELD... each shape of a '
                + 'period shows what was decided and why.',
        },
        {
            icon: 'fa-code',
            title: 'Index system APIs',
            text: 'g.sys.system.createIndexes, dropIndexes and getIndexes work the same on all six databases, from custom APIs, '
                + 'schedulers and your own migration scripts.',
        },
        {
            icon: 'fa-lightbulb',
            title: 'Suggestions and the index form',
            text: 'Select the shapes without an index and add them to the script in one click. The index form shows every field with '
                + 'whether an index can hold it, the existing indexes and the size of the table.',
        },
    ],
    snippets: [
        {
            title: 'One entry of am_index_maker',
            file: 'am_index_maker.ts',
            code: [
                '// <am-index-maker-indexes>',
                'const INDEXES: T.IIndexMakerScriptEntry[] = [',
                '    {',
                '        "instance": "mysql8",',
                '        "database": "inventory",',
                '        "collection": "orders",',
                '        "name": "am_ix_orders_customer_id_status_3f9a1c",',
                '        "fields": [{ "name": "customer_id" }, { "name": "status" }],',
                '        "source": "AUTOMATIC",',
                '        "reason": "1,240 calls, 310 ms on average, orders has 2,400,000 rows."',
                '    }',
                '];',
                '// </am-index-maker-indexes>',
            ].join('\n'),
            note: 'Index Maker rewrites only the list between the markers. The code of the script calls g.sys.system.createIndexes with '
                + 'ifNotExists, so it runs on every deploy without harm.',
        },
        {
            title: 'The same from your code',
            file: 'custom-api.ts',
            code: [
                'const results = await g.sys.system.createIndexes({',
                '    indexes: [{',
                '        instance: \'mysql8\', database: \'inventory\', table: \'orders\',',
                '        fields: [{ name: \'customer_id\' }, { name: \'status\', order: \'DESC\' }],',
                '    }],',
                '});',
                '// [{ status: \'CREATED\', name: \'am_ix_orders_customer_id_status_3f9a1c\', ... }]',
                '// the second time : [{ status: \'EXISTS\', ... }]',
            ].join('\n'),
            note: 'CREATED, EXISTS, SKIPPED (a field no plain index can hold, with the reason) or FAILED (the message of the database).',
        },
    ],
    useCase: {
        title: 'The orders list got slow, and nobody had to notice',
        text: 'Orders grew to millions of rows. The automatic period of the night records the orders query on customer_id and status: '
            + '1,240 calls, 310 ms on average, no index. It passes the thresholds, so the index is created on the production database and '
            + 'written into am_index_maker. The staging and the development environments get it on their next deploy, and the query takes '
            + '4 ms in the morning.',
    },
    videos: [V_INDEX_MAKER, V_AUTOMATIC_INDEXES],
    limits: [
        'Only successful calls that did not come from the cache are recorded.',
        'The automatic mode creates indexes, it never drops one. A DROP entry can be added to the script by hand.',
        'Shapes no single index serves ($or, $nor, $where, $text, $expr) are reported, not indexed.',
    ],
    supabase: {
        text: 'A project moved from Supabase keeps its PostgreSQL, with its indexes. Index Maker adds the ones API Maker\'s own APIs '
            + 'miss on it.',
        path: '/supabase-alternative',
        label: 'API Maker for Supabase apps',
    },
    faqs: [
        {
            q: 'Which queries get an index automatically?',
            a: 'The shapes that use no index (part of one, if you ask), on a table with at least minTableRows rows, when the shape is '
                + 'slower than minAvgQueryTimeMS on average or was called at least minQueryCount times during the period. The fields are '
                + 'the equalities first, then the ranges, up to maxFieldsPerIndex. The defaults are 10,000 rows, 100 ms and 50 calls.',
        },
        {
            q: 'Can I edit the script?',
            a: 'Yes. Index Maker only rewrites the JSON list between its two markers. Edit the code outside them, or add your own entries '
                + 'to the list, including DROP entries. The script can not be deleted while Index Maker uses it; remove its entries from '
                + 'the Index Maker page instead.',
        },
        {
            q: 'Are multi tenant APIs covered?',
            a: 'Yes. Queries are kept per tenant, and an index goes to the database of that tenant: the entry names it as crm::acme.',
        },
    ],
    docs: [
        { label: 'Index Maker', url: 'https://docs.apimaker.dev/v4/extensions/index_maker/introduction.html' },
        { label: 'Automatic indexes', url: 'https://docs.apimaker.dev/v4/extensions/index_maker/automatic_indexes.html' },
        { label: 'g.sys.system.createIndexes', url: 'https://docs.apimaker.dev/v4/docs/apis-all/system-apis/system-generated-create-indexes-api.html#from-code' },
        { label: 'v3.3.0 release notes', url: 'https://docs.apimaker.dev/v4/docs/blog/release-notes/v3.3.0.html' },
    ],
    related: ['auto-generated-apis-from-database', 'database-migrations', 'monitoring'],
};
