import { SECURE_SANDBOX } from '../feature-diagram/scenes/secure-sandbox.scene';
import { FeatureInfo } from '../feature-page/feature-page.types';
import { V_SANDBOXES_AND_RUNTIMES } from '../../videos/data/videos/sandboxes-and-runtimes';
import { V_SEPARATE_SANDBOXES } from '../../videos/data/videos/separate-sandboxes';

export const SECURE_SANDBOX_PAGE: FeatureInfo = {
    slug: 'secure-sandbox',
    name: 'Sandboxes',
    tagline: 'Your code runs in Docker containers, apart from the API Maker process, with time limits and automatic replacement.',
    summary: 'Custom APIs, hooks, event listeners, schedulers, migrations and test cases run in sandbox containers, not in the API '
        + 'Maker process. Every run has a time limit, a stuck sandbox is replaced, and each account chooses the runtime (Node.js, '
        + 'Bun or Deno), its version and the packages of its image. Sandboxes keep faulty code away from the engine. They are not a wall '
        + 'against hostile code: give code access only to people you trust.',
    metaTitle: 'Sandboxed Execution of Custom Code in Docker – API Maker',
    metaDescription: 'API Maker runs your TypeScript in Docker sandboxes, on Node.js, Bun or Deno, with time limits, automatic replacement, '
        + 'your own npm packages and your own Dockerfile.',
    facts: [
        { icon: 'fa-box', label: 'Runs in', value: 'Docker containers, per account' },
        { icon: 'fa-code', label: 'Runtime', value: 'Node.js, Bun or Deno' },
        { icon: 'fa-stopwatch', label: 'Time limit', value: '13 s by default' },
        { icon: 'fa-cubes', label: 'Packages', value: 'Yours, from npm' },
        { icon: 'fa-user-shield', label: 'Protects from', value: 'Faulty code, not hostile code' },
    ],
    scene: SECURE_SANDBOX,
    points: [
        {
            icon: 'fa-shield-halved',
            title: 'Apart from API Maker',
            text: 'An endless loop or a crash in your code stays in its container, and API Maker keeps serving the other requests. '
                + 'A container has no memory limit of its own: code on Node.js has a heap limit.',
        },
        {
            icon: 'fa-cloud-arrow-down',
            title: 'Built when it is needed',
            text: 'The image of your sandboxes is built from your runtime, its version, your packages and your Dockerfile, the first '
                + 'time your code needs it.',
        },
        {
            icon: 'fa-screwdriver-wrench',
            title: 'Your own Dockerfile',
            text: 'Your code needs ffmpeg, or a library of the system? Write the Dockerfile of a runtime yourself, and every sandbox of it '
                + 'has them.',
        },
        {
            icon: 'fa-user-shield',
            title: 'Permissions, on Deno',
            text: 'Allow only some hosts, files, environment variables or programs, for all the code of the account or for one sandbox '
                + 'group. Deno holds your code and its packages to that.',
        },
        {
            icon: 'fa-bolt',
            title: 'Edge Functions apart',
            text: 'The Edge Functions of a Supabase project run in a Deno sandbox of their own, with their own permissions and limits.',
        },
        {
            icon: 'fa-object-ungroup',
            title: 'Separate sandbox groups',
            text: 'Give a heavy custom API a sandbox group of its own, with its own runtime, version, packages and Dockerfile.',
        },
    ],
    snippets: [
        {
            title: 'A custom API with a sandbox group of its own',
            file: 'custom-api-settings.ts',
            code: [
                'import * as T from \'types\';',
                '',
                'let customApi: T.ICustomApiSettingsTypes = {',
                '    name: \'Invoice PDF\',',
                '    requestMethod: T.ERequestMethod.POST,',
                '    path: \'/invoice-pdf\',',
                '    customApiTimeoutInSeconds: 60,',
                '    separateSandboxSettings: {',
                '        enableSeparateSandboxForThis: \'pdf_group\',',
                '        sandboxCount: 1,',
                '        packages: { allowAllPackagesOfAdmin: false, sandboxPackages: [{ name: \'pdfkit\', version: \'0.15.0\' }] },',
                '    },',
                '    errorList: [],',
                '};',
                'module.exports = customApi;',
            ].join('\n'),
        },
    ],
    useCase: {
        title: 'A heavy report next to fast APIs',
        text: 'Generating PDFs needs a big package and a lot of memory. In its own sandbox group, it gets its package and its own '
            + 'sandboxes, while every other API keeps its small, fast ones.',
    },
    videos: [V_SANDBOXES_AND_RUNTIMES, V_SEPARATE_SANDBOXES],
    limits: [
        'The containers have no memory limit of their own, so treat the sandbox as a guard against faulty code, not against '
            + 'hostile code: only give code access to people you trust, and give separate clients separate servers.',
        'runOnNativeProcess skips the sandbox: the code then runs on the server itself, in a runner shared by every account, and '
            + 'can slow the whole server.',
        'Sandbox containers need Docker on the server. API Maker Launchpad sets it up.',
    ],
    supabase: {
        text: 'Supabase gives an Edge Function 2 seconds of CPU and 256 MB. Here your Edge Functions run in Deno, as they are, in a '
            + 'sandbox of their own and with no CPU limit. Heavier work fits a custom API with a time limit you choose.',
        path: '/supabase-alternative/edge-functions',
        label: 'Supabase Edge Functions on API Maker',
    },
    faqs: [
        {
            q: 'How many sandboxes run?',
            a: 'One by default (Auto): on each server, the first request of an account starts one sandbox, and every thread of the API '
                + 'Maker process uses it. It opens more runners while all of its runners are busy, up to as many as the server has CPU '
                + 'cores. Set a higher sandbox count in Sandbox settings, for every server or for one, and more sandboxes start while '
                + 'there is work. Idle sandboxes stay by default; set minutes to remove them. A sandbox group has a pool of its own, and '
                + 'a request waits when everything is busy.',
        },
        {
            q: 'When is the image of the sandboxes built?',
            a: 'In the background when you save the Sandbox Settings, or the first time your code runs. An account without code '
                + 'downloads nothing.',
        },
        {
            q: 'How does code in the sandbox reach my databases?',
            a: 'Through g.sys.db. The sandbox holds API Maker itself, as a library of the runner of your code: the call is a '
                + 'function call inside the sandbox, which runs the real API with its checks and reads the database from there.',
        },
        {
            q: 'Can I change the time limit of one call?',
            a: 'Yes. Send x-am-sandbox-timeout in milliseconds, or set the limit in the settings of the custom API, scheduler or listener.',
        },
    ],
    docs: [
        { label: 'Sandbox settings', url: 'https://docs.apimaker.dev/v4/docs/settings/sandboxSettings.html' },
        { label: 'Languages and runtimes', url: 'https://docs.apimaker.dev/v4/docs/languages/index.html' },
        { label: 'Custom API settings', url: 'https://docs.apimaker.dev/v4/docs/settings/customApiSettings.html' },
        { label: 'Playwright in the sandbox', url: 'https://docs.apimaker.dev/v4/docs/guides/browser-automation.html#playwright-in-the-sandbox' },
    ],
    related: ['custom-api', 'typescript', 'developer-tools'],
};
