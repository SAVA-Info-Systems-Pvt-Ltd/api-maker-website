import { AUTOMATIC_CACHING } from '../feature-diagram/scenes/automatic-caching.scene';
import { FeatureInfo } from '../feature-page/feature-page.types';
import { V_AUTOMATIC_CACHING } from '../../videos/data/videos/automatic-caching';

export const AUTOMATIC_CACHING_PAGE: FeatureInfo = {
    slug: 'automatic-caching',
    name: 'Automatic Caching',
    tagline: 'One setting, and repeat reads come from Redis instead of your database.',
    summary: 'Turn on enableCaching for a database, a table or an API. API Maker keeps each response in Redis, answers the same '
        + 'request from there, and removes the cached reads of a table as soon as it is written through API Maker. '
        + 'You write no caching code.',
    metaTitle: 'Automatic API Caching with Redis – API Maker',
    metaDescription: 'Cache API responses in Redis with one setting: reset on every write to a table, one entry per API user, and '
        + 'a reset from a header or from code.',
    facts: [
        { icon: 'fa-toggle-on', label: 'Switch on', value: 'enableCaching: true' },
        { icon: 'fa-layer-group', label: 'Database APIs', value: 'Per database or per table' },
        { icon: 'fa-code', label: 'Other APIs', value: 'Per custom or system API' },
        { icon: 'fa-hourglass-half', label: 'Keys expire', value: 'After 7200 s by default' },
        { icon: 'fa-server', label: 'Stored in', value: 'Redis' },
    ],
    scene: AUTOMATIC_CACHING,
    points: [
        {
            icon: 'fa-rotate',
            title: 'Writes reset the cache',
            text: 'Save, update or delete rows through API Maker and every cached read of that table is removed. '
                + 'An update or delete also clears cached tables whose schema points to it.',
        },
        {
            icon: 'fa-link',
            title: 'Dependencies you declare',
            text: 'A cached custom API can list the tables and APIs it depends on in resetCacheOnModificationOf. '
                + 'When one of them changes, its cache is cleared.',
        },
        {
            icon: 'fa-user-lock',
            title: 'One entry per API user',
            text: 'The API user is part of the key, so an app never receives an answer made for another one, with other groups.',
        },
    ],
    snippets: [
        {
            title: 'Table settings: cache every read API of this table',
            file: 'collection-settings.ts',
            code: [
                'import * as T from \'types\';',
                '',
                'let instanceColSetting: T.IInstanceApiSettingsTypes = {',
                '    enableCaching: true,',
                '};',
                'module.exports = instanceColSetting;',
            ].join('\n'),
        },
        {
            title: 'Custom API settings: cache it, and clear it when products change',
            file: 'custom-api-settings.ts',
            code: [
                'import * as T from \'types\';',
                '',
                'let customApi: T.ICustomApiSettingsTypes = {',
                '    name: \'Top Products\',',
                '    requestMethod: T.ERequestMethod.GET,',
                '    path: \'/top-products\',',
                '    enableCaching: true,',
                '    resetCacheOnModificationOf: [',
                '        \'DB:shop:main:products\', // a write to this table clears the cache of this API',
                '    ],',
                '    errorList: [],',
                '};',
                'module.exports = customApi;',
            ].join('\n'),
        },
    ],
    useCase: {
        title: 'A product catalog',
        text: 'Thousands of visitors open the same category pages, while prices change a few times a day. With caching on the '
            + 'products table, the pages are served from Redis, and the moment someone updates a price through the API the cached '
            + 'pages of that table are dropped. The next visitor sees the new price.',
    },
    videos: [V_AUTOMATIC_CACHING],
    limits: [
        'Caching needs the external Redis of API Maker (redisExternal), set in ~/config/.env by API Maker Launchpad or in the settings of '
            + 'the root user.',
        'Only writes made through API Maker reset the cache. A change made directly in the database is seen after the key expires '
            + '(7200 s by default, redisValueExpireInSeconds) or after you reset the cache.',
        'Responses longer than 1,000,000 characters are not cached (maxCharsResToCache), so large exports do not fill Redis.',
    ],
    supabase: {
        text: 'Caching is for API Maker\'s own APIs. An app from Supabase keeps its /rest/v1 calls as they are, and moves a busy read to '
            + 'a generated API of the same table when it wants the answer from Redis.',
        path: '/supabase-alternative/rest-api',
        label: 'The REST API of Supabase on API Maker',
    },
    faqs: [
        {
            q: 'Which requests are cached?',
            a: 'The read APIs of a table with caching on: get all, get by id, query, aggregate, count and distinct. '
                + 'Custom and system APIs are cached when their own settings have enableCaching: true.',
        },
        {
            q: 'Can I keep keys longer or shorter?',
            a: 'Yes. redisValueExpireInSeconds in the redisExternal settings sets how long keys live. The default is 7200 seconds.',
        },
    ],
    docs: [
        { label: 'Automatic caching', url: 'https://docs.apimaker.dev/v4/docs/features/automatic-caching.html' },
        { label: 'Database settings', url: 'https://docs.apimaker.dev/v4/docs/settings/databaseSettings.html' },
        { label: 'Table settings', url: 'https://docs.apimaker.dev/v4/docs/settings/collectionSettings.html' },
        { label: 'Custom API settings', url: 'https://docs.apimaker.dev/v4/docs/settings/customApiSettings.html' },
        { label: 'Reset database cache API', url: 'https://docs.apimaker.dev/v4/docs/apis-all/system-apis/system-generated-reset-redis-cache-db-api.html' },
    ],
    related: ['auto-generated-apis-from-database', 'custom-api'],
};
