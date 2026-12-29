import { UTILITY_CLASSES } from '../feature-diagram/scenes/utility-classes.scene';
import { FeatureInfo } from '../feature-page/feature-page.types';
import { V_UTILITY_CLASSES_AND_INITIALIZERS } from '../../videos/data/videos/utility-classes-and-initializers';

export const UTILITY_CLASSES_PAGE: FeatureInfo = {
    slug: 'utility-classes',
    name: 'Utility Classes & Process Initializers',
    tagline: 'Write shared code once and import it everywhere. Run setup code as soon as a sandbox starts.',
    summary: 'A utility class is code your custom APIs, hooks, events, schedulers and tests import by its path. A process '
        + 'initializer is code that runs when a sandbox starts, before any request, to prepare what your code needs, like a '
        + 'subscription to Redis or MQTT.',
    metaTitle: 'Share Code Between APIs: Utility Classes and Initializers',
    metaDescription: 'Write a rule once and use it in every API, hook and scheduler. A tax rule shared and changed in one place, with real answers. Plus code which runs at start.',
    facts: [
        { icon: 'fa-toolbox', label: 'Import by', value: 'Its folder path and name' },
        { icon: 'fa-code-branch', label: 'Versions', value: 'Many per class, one active' },
        { icon: 'fa-play', label: 'Initializers run', value: 'When a sandbox starts' },
        { icon: 'fa-arrow-down-1-9', label: 'Order', value: 'You choose it' },
    ],
    scene: UTILITY_CLASSES,
    walk: {
        title: 'One price rule,',
        accent: 'used everywhere',
        intro: 'A checkout, an invoice and a quote all add the same tax. Written three times, one of them is forgotten when a rate changes. Written once, it is one save. Tried on API Maker 4.8.1.',
        steps: [
            {
                title: 'Write the rule in one place',
                where: ['Development', 'Utility Classes'],
                text: 'A utility class is a file with a folder and a name. Export what others may use.',
                code: [{
                    title: 'The one place which knows how a price is made',
                    file: 'utils/Price.ts',
                    code: [
                        'const RATES: Record<string, number> = { GB: 0.2, DE: 0.19, IN: 0.18 };',
                        '',
                        'export function withTax(cents: number, country: string): number {',
                        '    return Math.round(cents * (1 + (RATES[country] ?? 0)));',
                        '}',
                    ].join('\n'),
                }],
            },
            {
                title: 'Import it where you need it',
                text: 'By its path, in a custom API, a hook, an event, a scheduler or a test. The editor knows its functions and their types.',
                code: [{
                    title: 'A quote for a customer',
                    file: 'quote.ts',
                    code: [
                        "import * as T from 'types';",
                        "import * as Price from 'utils/Price';",
                        '',
                        'async function main(g: T.IAMGlobal) {',
                        '    const product = await g.sys.db.getById<any>({',
                        "        instance: 'shop', database: 'app_db', collection: 'public.products', id: g.req.body.product_id,",
                        '    });',
                        '    return { product: product.name, cents: Price.withTax(product.price_cents, g.req.body.country) };',
                        '}',
                        'module.exports = main;',
                    ].join('\n'),
                }],
            },
            {
                title: 'Change the rule once',
                text: 'We changed the rate of DE from 19 % to 21 % in the class, and nothing else. The next call already had it.',
                code: [{
                    title: 'A phone for 49900 cents',
                    file: 'http',
                    code: [
                        'POST /api/custom-api/admin/shop/quote',
                        '',
                        '{ "product_id": 1, "country": "GB" }   200  { "product": "Aurora 6 Phone", "cents": 59880 }',
                        '{ "product_id": 1, "country": "DE" }   200  { "product": "Aurora 6 Phone", "cents": 59381 }',
                        '',
                        '# DE: 0.21, saved in the class',
                        '{ "product_id": 1, "country": "DE" }   200  { "product": "Aurora 6 Phone", "cents": 60379 }',
                    ].join('\n'),
                }],
                tip: 'Not sure about a change? Save it as a new version of the class. The old one stays active until you switch.',
            },
        ],
    },
    points: [
        {
            icon: 'fa-recycle',
            title: 'Write it once',
            text: 'Price rules, formatting, API clients and validation helpers live in one place instead of being copied into every API.',
        },
        {
            icon: 'fa-plug',
            title: 'Listen to other systems',
            text: 'An initializer can connect to a message broker or a Redis channel and react to its messages, for as long as the '
                + 'sandbox lives.',
        },
        {
            icon: 'fa-code-branch',
            title: 'Versions',
            text: 'Keep several versions of a class, with one active. Save a new one next to it, try it in a test case, then make it '
                + 'the active one.',
        },
    ],
    useCase: {
        title: 'One tax rule for the whole shop',
        text: 'The checkout API, the invoice scheduler and the order hooks all need the same tax calculation. It lives in a utility '
            + 'class, and when the rate changes you save one new version.',
    },
    videos: [V_UTILITY_CLASSES_AND_INITIALIZERS],
    limits: [
        'An initializer runs again every time a sandbox is created or replaced: make it safe to run more than once.',
    ],
    supabase: {
        text: 'The shared code of your Edge Functions moves with them and keeps working. Utility classes share code between the custom '
            + 'APIs, hooks and schedulers you add.',
        path: '/supabase-alternative/edge-functions',
        label: 'Supabase Edge Functions on API Maker',
    },
    faqs: [
        {
            q: 'What is the difference between an initializer and a scheduler?',
            a: 'A scheduler runs on its intervals, once in the cluster. An initializer runs once in every new sandbox, without any '
                + 'trigger, to set that sandbox up.',
        },
        {
            q: 'Can utility classes use g?',
            a: 'Yes, when the importer passes it: call your functions with g from the custom API, hook or scheduler that uses them.',
        },
    ],
    docs: [
        { label: 'Utility classes', url: 'https://docs.apimaker.dev/v4/docs/utility-class/utility-class.html' },
        { label: 'Process initializers', url: 'https://docs.apimaker.dev/v4/docs/features/process-initializers.html' },
        { label: 'Utility classes in every language', url: 'https://docs.apimaker.dev/v4/docs/languages/index.html#utility-classes' },
    ],
    related: ['custom-api', 'hooks', 'secure-sandbox'],
};
