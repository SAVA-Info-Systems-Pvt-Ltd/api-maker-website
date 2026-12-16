import { HOOKS_SCENE } from '../feature-diagram/scenes/hooks.scene';
import { FeatureInfo } from '../feature-page/feature-page.types';
import { V_API_HOOKS } from '../../videos/data/videos/api-hooks';

export const HOOKS_PAGE: FeatureInfo = {
    slug: 'hooks',
    name: 'Pre & Post Hooks',
    tagline: 'Run your own code before and after any API, without touching the API itself.',
    summary: 'A pre hook runs before an API: it can check the request, change the body, or answer on its own. A post hook runs '
        + 'after it and can change the output. Hooks are written in TypeScript or JavaScript, work on generated, custom and '
        + 'system APIs, and apply on the next request after you save them.',
    metaTitle: 'Pre and Post Hooks for Every API – API Maker',
    metaDescription: 'Pre and post hooks in TypeScript for generated, custom and system APIs: change requests, reshape responses, stop a call or run per group. Open source.',
    facts: [
        { icon: 'fa-link', label: 'Kinds', value: 'Pre hooks and post hooks' },
        { icon: 'fa-layer-group', label: 'Database APIs', value: 'Instance, database, table and API levels' },
        { icon: 'fa-plug', label: 'Other APIs', value: 'Custom and system APIs' },
        { icon: 'fa-code', label: 'Language', value: 'TypeScript or JavaScript, with g' },
        { icon: 'fa-toggle-on', label: 'Changes', value: 'Live on the next request' },
    ],
    scene: HOOKS_SCENE,
    points: [
        {
            icon: 'fa-toolbox',
            title: 'Full access to g',
            text: 'Hooks query other tables, read secrets, call external APIs, emit events and import your utility classes.',
        },
        {
            icon: 'fa-user-check',
            title: 'Know who is calling',
            text: 'g.req.isApiRequestFromUser tells a real client call from an internal one, so a hook can skip calls made by your '
                + 'own code.',
        },
        {
            icon: 'fa-toggle-on',
            title: 'Switch on and off',
            text: 'Every hook has its own active flag. Turn one off to test without it: no restart, no deployment.',
        },
    ],
    snippets: [
        {
            title: 'Pre hook on the orders table: stamp the user, refuse empty orders',
            file: 'pre-hook.ts',
            code: [
                'import * as T from \'types\';',
                '',
                'async function main(g: T.IAMGlobal) {',
                '    if (!g.req.isApiRequestFromUser) return; // calls from your own code pass through',
                '',
                '    const order = g.req.body;',
                '    if (!order.lines?.length) throw \'An order needs at least one line.\';',
                '    order.created_by = g.req.auth.authAMDB?.username;',
                '}',
                'module.exports = main;',
            ].join('\n'),
        },
        {
            title: 'Post hook: hide the internal cost from the answer',
            file: 'post-hook.ts',
            code: [
                'import * as T from \'types\';',
                '',
                'async function main(g: T.IAMGlobal) {',
                '    const output = g.res.output;',
                '    const rows = Array.isArray(output) ? output : [output];',
                '    for (const row of rows) delete row.internal_cost;',
                '    g.res.output = output; // the answer the client gets',
                '}',
                'module.exports = main;',
            ].join('\n'),
        },
    ],
    useCase: {
        title: 'Rules the database cannot hold',
        text: 'Orders must have lines, prices must come from the product table and not from the client, and every change must '
            + 'record who made it. Three pre hooks on the orders table enforce it for the generated APIs, the schema APIs and '
            + 'every app that calls them.',
    },
    videos: [V_API_HOOKS],
    limits: [
        'Stream APIs run pre hooks only: their response is sent while it is read, so post hooks cannot change it.',
        'A response served from the cache does not run the hooks.',
        'Calls made from your code with g.sys.db skip hooks by default. Pass skipHookRunning: false to run them.',
    ],
    supabase: {
        text: 'On Supabase, this kind of rule lives in triggers and policies. They keep working in your PostgreSQL. Hooks add '
            + 'TypeScript before and after API Maker\'s own APIs, which triggers can not do.',
        path: '/supabase-alternative/row-level-security',
        label: 'Policies and triggers on API Maker',
    },
    faqs: [
        {
            q: 'Which APIs can have hooks?',
            a: 'Every generated and schema API, at the instance, database, table or API level, and every system API. Custom APIs get '
                + 'hooks per version.',
        },
        {
            q: 'In which order do several hooks run?',
            a: 'Pre hooks: instance, database, table, API, and from top to bottom inside a level. Post hooks: the other way round, '
                + 'API first and instance last.',
        },
        {
            q: 'How do I stop a request with an error?',
            a: 'Throw in the pre hook. The call stops and the client gets your message in errors.',
        },
    ],
    docs: [
        { label: 'Pre hooks', url: 'https://docs.apimaker.dev/v4/docs/apis-all/hooks/preHook-api.html' },
        { label: 'Post hooks', url: 'https://docs.apimaker.dev/v4/docs/apis-all/hooks/postHook-api.html' },
        { label: 'The global object g', url: 'https://docs.apimaker.dev/v4/docs/pre-defined-terms/global-object-g.html' },
        { label: 'Languages and runtimes', url: 'https://docs.apimaker.dev/v4/docs/languages/index.html' },
    ],
    related: ['custom-api', 'auto-generated-apis-from-database', 'utility-classes'],
};
