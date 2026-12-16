import { DEEP_POPULATE } from '../feature-diagram/scenes/deep-populate.scene';
import { FeatureInfo } from '../feature-page/feature-page.types';
import { V_DEEP_POPULATE } from '../../videos/data/videos/deep-populate';
import { V_RELATIONS_AND_ER_DIAGRAM } from '../../videos/data/videos/relations-and-er-diagram';
import { V_VIRTUAL_FIELDS } from '../../videos/data/videos/virtual-fields';

export const DEEP_POPULATE_PAGE: FeatureInfo = {
    slug: 'deep-populate',
    name: 'Deep Populate',
    tagline: 'Get a row with its related rows in one request, at any depth.',
    summary: 'Add deep to a request and API Maker replaces the ids in the answer with the rows they point to, level after level. '
        + 'The ids of all rows are read together, with one query per level, whether the related table is in the same database '
        + 'or in another database of the instance.',
    metaTitle: 'Deep Populate: Nested Related Data in One API Call – API Maker',
    metaDescription: 'Populate related rows in one API call, one query per level, on PostgreSQL, MySQL, MariaDB and MongoDB, with '
        + 'filters at every level. Free and open source.',
    facts: [
        { icon: 'fa-sitemap', label: 'Parameter', value: 'deep' },
        { icon: 'fa-layer-group', label: 'Levels', value: 'As many as you nest' },
        { icon: 'fa-database', label: 'Queries', value: 'One per level, not per row' },
        { icon: 'fa-shuffle', label: 'Across databases', value: 'Every database of the instance' },
    ],
    scene: DEEP_POPULATE,
    points: [
        {
            icon: 'fa-diagram-project',
            title: 'Short with a schema',
            text: 'When the schema holds the relation, deep=state_id is enough. Without a schema, name the target with t_instance, '
                + 't_db, t_col and t_key.',
        },
        {
            icon: 'fa-arrows-rotate',
            title: 'Parent to children too',
            text: 'Virtual fields in the schema bring the rows pointing to a row, like the states of a country, in chunks of '
                + '1000 by default.',
        },
        {
            icon: 'fa-user-shield',
            title: 'Rules still apply',
            text: 'The field access of the API user is applied to populated rows as well, so hidden fields stay hidden.',
        },
    ],
    snippets: [
        {
            title: 'Cities with their state, and the country of each state',
            file: 'request',
            code: [
                'POST /api/gen/admin/postgresql/geo/cities/query',
                'x-am-authorization: <API user token>',
                '',
                '{',
                '    "find": {},',
                '    "deep": [{',
                '        "s_key": "state_id",',
                '        "t_instance": "postgresql", "t_db": "geo", "t_col": "states", "t_key": "id",',
                '        "deep": [{',
                '            "s_key": "country_id",',
                '            "t_instance": "postgresql", "t_db": "catalog", "t_col": "countries", "t_key": "id",',
                '            "select": "country_name"',
                '        }]',
                '    }]',
                '}',
            ].join('\n'),
        },
        {
            title: 'Answer',
            file: 'response.json',
            code: [
                '{',
                '    "success": true,',
                '    "statusCode": 200,',
                '    "data": [{',
                '        "id": 101, "city_name": "AHMEDABAD",',
                '        "state_id": {',
                '            "id": 201, "state_name": "GUJARAT",',
                '            "country_id": { "id": 301, "country_name": "INDIA" }',
                '        }',
                '    }]',
                '}',
            ].join('\n'),
        },
    ],
    useCase: {
        title: 'An order screen',
        text: 'An order page needs the customer, the city of the customer and the product of every order line. One query API call '
            + 'with deep on customer_id and on the lines returns all of it, instead of one request per customer and per product.',
    },
    videos: [V_DEEP_POPULATE, V_VIRTUAL_FIELDS, V_RELATIONS_AND_ER_DIAGRAM],
    limits: [
        'deep works on get all, get by id, query and their streams, and on the answers of save, master save, update, replace and '
            + 'remove by id.',
        'skip and limit inside a deep item are applied after the rows of the level are read, because all ids are read at once.',
        'deep reads the tables of the instance of the request, in any of its databases.',
    ],
    supabase: {
        text: 'supabase-js nests related rows in select, as in project:projects(name). API Maker answers that grammar at /rest/v1. '
            + 'deep does the same on its own APIs, on MySQL, MariaDB and MongoDB too.',
        path: '/supabase-alternative/rest-api',
        label: 'The embeds of supabase-js on API Maker',
    },
    faqs: [
        {
            q: 'Can I populate two fields at once?',
            a: 'Yes. deep is an array: add one item per field, each with its own target and its own nested deep.',
        },
    ],
    docs: [
        { label: 'deep parameter', url: 'https://docs.apimaker.dev/v4/docs/apis-all/query-params/deep.html' },
        { label: 'Table schema and relations', url: 'https://docs.apimaker.dev/v4/docs/schema/schema.html' },
    ],
    related: ['find-and-join', 'master-save', 'schema-validation'],
};
