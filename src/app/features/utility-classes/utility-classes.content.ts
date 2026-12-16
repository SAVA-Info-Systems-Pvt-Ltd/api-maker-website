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
    metaTitle: 'Shared Utility Classes and Process Initializers – API Maker',
    metaDescription: 'Share TypeScript between custom APIs, hooks, events and schedulers with versioned utility classes, and run setup code when a sandbox starts.',
    facts: [
        { icon: 'fa-toolbox', label: 'Import by', value: 'Its folder path and name' },
        { icon: 'fa-code-branch', label: 'Versions', value: 'Many per class, one active' },
        { icon: 'fa-play', label: 'Initializers run', value: 'When a sandbox starts' },
        { icon: 'fa-arrow-down-1-9', label: 'Order', value: 'You choose it' },
    ],
    scene: UTILITY_CLASSES,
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
    snippets: [
        {
            title: 'A utility class',
            file: 'utils/Calculator.ts',
            code: [
                'class Calculator {',
                '    add(x: number, y: number) {',
                '        return x + y;',
                '    }',
                '    multiply(x: number, y: number) {',
                '        return x * y;',
                '    }',
                '}',
                'let temp = new Calculator();',
                'export = temp;',
            ].join('\n'),
        },
        {
            title: 'Used in a custom API',
            file: 'custom-api.ts',
            code: [
                'import * as T from \'types\';',
                'import * as calc from \'utils/Calculator\';',
                '',
                'async function main(g: T.IAMGlobal) {',
                '    return { sum: calc.add(3, 6), product: calc.multiply(3, 6) };',
                '}',
                'module.exports = main;',
            ].join('\n'),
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
