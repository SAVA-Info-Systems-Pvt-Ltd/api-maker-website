import { INBUILT_TESTING } from '../feature-diagram/scenes/inbuilt-testing.scene';
import { FeatureInfo } from '../feature-page/feature-page.types';
import { V_API_TESTING } from '../../videos/data/videos/api-testing';
import { V_CODE_COVERAGE } from '../../videos/data/videos/code-coverage';
import { V_TEST_CASES } from '../../videos/data/videos/test-cases';
import { V_TEST_CASES_IN_DEPTH } from '../../videos/data/videos/test-cases-in-depth';

export const INBUILT_TESTING_PAGE: FeatureInfo = {
    slug: 'inbuilt-testing',
    name: 'Testing Framework',
    tagline: 'Test the business logic of your custom APIs and utility classes, inside API Maker.',
    summary: 'A test case is a file of small tests in TypeScript, with the assertions of Node.js. Mocks stand in for the database '
        + 'and system APIs, so a test checks your logic without touching real data. Run them from the panel or from your terminal, '
        + 'and see each result with the line that failed and the lines that ran.',
    metaTitle: 'Built-in Testing Framework with Mocks – API Maker',
    metaDescription: 'Test custom APIs and utility classes in TypeScript, with mocks of the database and code coverage, from the panel or with npm run test. Open source.',
    facts: [
        { icon: 'fa-code', label: 'Written in', value: 'TypeScript or JavaScript' },
        { icon: 'fa-vial', label: 'Tests', value: 'Custom APIs and utility classes' },
        { icon: 'fa-masks-theater', label: 'Mocks', value: 'For the methods of g.sys' },
        { icon: 'fa-chart-simple', label: 'Coverage', value: 'The lines that ran, every run' },
        { icon: 'fa-code-branch', label: 'Stored', value: 'In Git with your project' },
    ],
    scene: INBUILT_TESTING,
    points: [
        {
            icon: 'fa-play',
            title: 'From the panel or the terminal',
            text: 'The Test Cases page runs a test case and shows every test as the server reports it. npm run test runs them all, or '
                + 'the ones you name, from the folder of the local client: for you, or for your AI assistant.',
        },
        {
            icon: 'fa-code-branch',
            title: 'Reviewed like code',
            text: 'Test cases go to Git with the rest of the project, so a pull request shows the tests next to the change.',
        },
        {
            icon: 'fa-chart-simple',
            title: 'Code coverage',
            text: 'Every run reports which lines of your custom APIs, utility classes and test cases ran, on the page and as an lcov '
                + 'file for VS Code and WebStorm.',
        },
    ],
    snippets: [
        {
            title: 'A test case for a discount rule, in TypeScript',
            file: 'discount.test.ts',
            code: [
                'import * as T from \'types\';',
                'import * as assert from \'node:assert\';',
                'import * as pricing from \'utils/Pricing\';',
                '',
                'module.exports = [',
                '    {',
                '        name: \'No discount under 1000\',',
                '        code: async (g: T.IAMGlobal) => {',
                '            assert.strictEqual(await pricing.discountFor(g, 999), 0);',
                '        },',
                '    },',
                '    {',
                '        name: \'10% from 1000\',',
                '        code: async (g: T.IAMGlobal) => {',
                '            assert.strictEqual(await pricing.discountFor(g, 1000), 100);',
                '        },',
                '    },',
                '];',
            ].join('\n'),
        },
    ],
    useCase: {
        title: 'Catch a broken rule before release',
        text: 'Someone changes the discount threshold in a utility class. The test case fails with its message and line, before the '
            + 'change reaches a pull request.',
    },
    videos: [V_TEST_CASES, V_TEST_CASES_IN_DEPTH, V_CODE_COVERAGE, V_API_TESTING],
    limits: [
        'Calls that no mock matches reach the real API, so keep test data in mind when a test is not fully mocked.',
        'Code coverage is not collected on Bun.',
    ],
    supabase: {
        text: 'The tests your app has against Supabase are the best proof of a move: run them on API Maker before you switch. Test '
            + 'cases here cover the code you add.',
        path: '/supabase-alternative/compatibility',
        label: 'What was checked, and how',
    },
    faqs: [
        {
            q: 'Where do tests run?',
            a: 'On the server, in the sandbox of your account, like your custom APIs.',
        },
        {
            q: 'Can I test an API end to end?',
            a: 'Yes, from the API testing page: send a request with any body and headers, read the response, and keep it as a saved state.',
        },
    ],
    docs: [
        { label: 'Test cases', url: 'https://docs.apimaker.dev/v4/docs/test-cases/test-cases.html' },
        { label: 'Test cases in every language', url: 'https://docs.apimaker.dev/v4/docs/test-cases/test-cases.html#other-languages' },
        { label: 'API testing page', url: 'https://docs.apimaker.dev/v4/docs/features/developer-tools.html#api-testing-page' },
    ],
    related: ['custom-api', 'utility-classes', 'developer-tools'],
};
