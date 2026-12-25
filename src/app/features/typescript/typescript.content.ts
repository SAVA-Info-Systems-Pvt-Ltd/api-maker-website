import { FeatureInfo } from '../feature-page/feature-page.types';
import { V_CUSTOM_API_GEMS } from '../../videos/data/videos/custom-api-gems';
import { V_FIRST_CUSTOM_API } from '../../videos/data/videos/first-custom-api';
import { V_SANDBOXES_AND_RUNTIMES } from '../../videos/data/videos/sandboxes-and-runtimes';

// The code of the open source API Maker : TypeScript and JavaScript, on Node.js, Bun or Deno. The languages of API Maker Enterprise
// have their page, /languages, which starts from /enterprise. The examples are the ones of the docs (docs/v4/docs/languages/typescript.md),
// which are run as tests : keep them as they are there.
export const TYPESCRIPT_PAGE: FeatureInfo = {
    slug: 'typescript',
    name: 'TypeScript & Runtimes',
    tagline: 'Write your backend in TypeScript or JavaScript, on Node.js, Bun or Deno, with the npm packages you add.',
    summary: 'Custom APIs, hooks, schedulers, event listeners, migration scripts, utility classes and test cases are one function each: '
        + 'main. TypeScript is compiled when you save it, and runs on the runtime you choose, Node.js, Bun or Deno, in the version you '
        + 'pick. '
        + 'The editor completes your instances, your tables and their columns as you type.',
    metaTitle: 'TypeScript Backend on Node.js, Bun or Deno – API Maker',
    metaDescription: 'Write your backend in TypeScript on Node.js, Bun or Deno: one function for each API, compiled on save, with your npm packages and typed tables. Open source.',
    facts: [
        { icon: 'fa-code', label: 'Languages', value: 'TypeScript and JavaScript' },
        { icon: 'fa-gears', label: 'Runtimes', value: 'Node.js 24 by default, from 20. Bun 1, from 1.0. Deno 2.9.9, from 2.6.8' },
        { icon: 'fa-cubes', label: 'Packages', value: 'npm, only the ones you add. JSR too, on Deno' },
        { icon: 'fa-box', label: 'Runs in', value: 'A Docker sandbox for each account, or the native process' },
        { icon: 'fa-bolt', label: 'Live', value: 'On save: no build, no deploy' },
    ],
    steps: [
        {
            icon: 'fa-hand-pointer',
            title: 'Pick the runtime',
            text: 'Node.js, Bun or Deno, and its version, in the Sandbox Settings. Your code is the same on all three.',
        },
        {
            icon: 'fa-code',
            title: 'Write main',
            text: 'It gets g: the request in g.req, the answer in g.res, and your databases, the cache and the system APIs in g.sys.',
        },
        {
            icon: 'fa-floppy-disk',
            title: 'Save',
            text: 'TypeScript becomes JavaScript at the save, and the next request runs it. Nothing is built or deployed.',
        },
        {
            icon: 'fa-bug',
            title: 'Read the line that broke',
            text: 'An error names the line of your TypeScript, not the one of the JavaScript it became.',
        },
    ],
    points: [
        {
            icon: 'fa-table',
            title: 'Your tables, typed',
            text: 'Generated Interfaces writes a TypeScript interface for each of your tables, by instance and database, so the rows of '
                + 'your code have their columns.',
        },
        {
            icon: 'fa-cubes',
            title: 'The packages you add, no others',
            text: 'Name an npm package and its version in the Sandbox Settings, then import it. A new sandbox holds only the packages of '
                + 'its runtime.',
        },
        {
            icon: 'fa-layer-group',
            title: 'Runtimes side by side',
            text: 'One API on Node.js, another on Bun, a third on Deno: each piece of code can name its runtime, and runs in the sandbox '
                + 'of that one.',
        },
        {
            icon: 'fa-user-shield',
            title: 'Deno asks first',
            text: 'On Deno you say what your code may reach: which hosts, files, environment variables and programs. Its packages are '
                + 'held to that too.',
        },
        {
            icon: 'fa-box-open',
            title: 'JSR beside npm',
            text: 'On Deno, add packages of JSR too, such as jsr:@std/encoding, and import them by the names your Edge Functions use.',
        },
        {
            icon: 'fa-bolt',
            title: 'g.sys is a function call',
            text: 'The sandbox holds API Maker itself, as a library of the runner of your code. A call of g.sys reads the database from '
                + 'the sandbox, with no trip back to the server.',
        },
        {
            icon: 'fa-arrows-left-right',
            title: 'Many requests at once',
            text: 'One runner serves many requests on its event loop, and the sandbox opens more runners while all of them are busy.',
        },
        {
            icon: 'fa-file-export',
            title: 'Any answer',
            text: 'Return an object, rows as they arrive, or the bytes of a file with its content type.',
        },
        {
            icon: 'fa-desktop',
            title: 'In your own editor too',
            text: 'The local client keeps a folder on your computer in step with the panel, with the types of your tables in it.',
        },
    ],
    exampleTitle: { title: 'TypeScript', accent: 'examples' },
    snippets: [
        {
            title: 'A custom API',
            file: 'hello.ts',
            code: [
                'import * as T from \'types\';',
                '',
                'async function main(g: T.IAMGlobal) {',
                '    return { hello: g.req.body.name || \'world\' };',
                '}',
                'module.exports = main;',
            ].join('\n'),
        },
        {
            title: 'Three calls to a database',
            file: 'customers.ts',
            code: [
                'import * as T from \'types\';',
                '',
                'async function main(g: T.IAMGlobal) {',
                '    const table = { instance: \'mysql_8\', database: \'inventory\', collection: \'customers\' };',
                '    const rows = await g.sys.db.getAll({ ...table, queryParams: { limit: 10, sort: \'-customer_id\' } });',
                '    const two = await g.sys.db.getById({ ...table, id: 2 });',
                '    const count = await g.sys.db.count({ ...table, find: { country: \'IN\' } });',
                '    return { first: rows[0], two, inIndia: count };',
                '}',
                'module.exports = main;',
            ].join('\n'),
        },
        {
            title: 'An npm package',
            file: 'tomorrow.ts',
            code: [
                'import * as T from \'types\';',
                'import * as dayjs from \'dayjs\';',
                '',
                'async function main(g: T.IAMGlobal) {',
                '    return { tomorrow: dayjs().add(1, \'day\').format(\'YYYY-MM-DD\') };',
                '}',
                'module.exports = main;',
            ].join('\n'),
            note: 'Add the package in the Sandbox Settings first: dayjs, 1.11.13.',
        },
        {
            title: 'A pre hook: each person reads their own rows',
            file: 'pre-hook.ts',
            code: [
                'import * as T from \'types\';',
                '',
                'async function main(g: T.IAMGlobal) {',
                '    const person = g.req.auth?.authAMDB || {};',
                '    g.req.query.find = { ...(g.req.query.find || {}), owner_id: person.id };',
                '}',
                'module.exports = main;',
            ].join('\n'),
        },
    ],
    useCase: {
        title: 'One team, one language',
        text: 'The people who build the web app write its backend too. They share their types and their helpers in utility classes, add the '
            + 'npm packages they already know, and test each API in the panel before the app calls it.',
    },
    videos: [V_FIRST_CUSTOM_API, V_SANDBOXES_AND_RUNTIMES, V_CUSTOM_API_GEMS],
    limits: [
        'The code of an API and all its hooks run on one runtime, because one sandbox answers the request.',
        'The coverage of test cases needs Node.js or Deno: Bun has no V8 profiler.',
        'Code which uses something of one runtime alone, like Bun.file or Deno.env, stays on that runtime.',
    ],
    supabase: {
        text: 'Your Edge Functions stay in TypeScript and run in Deno, as on Supabase. Custom APIs, hooks and schedulers come beside them, on Deno too if you like.',
        path: '/supabase-alternative/edge-functions',
        label: 'Supabase Edge Functions on API Maker',
    },
    faqs: [
        {
            q: 'API Maker is built in Rust. Do I have to write Rust?',
            a: 'No. The server of API Maker is written in Rust, and your code runs next to it, in a sandbox. You write TypeScript or '
                + 'JavaScript.',
        },
        {
            q: 'Can I write plain JavaScript?',
            a: 'Yes. Every JavaScript function is a TypeScript one: write main, and leave the types out.',
        },
        {
            q: 'Do I change my code to move from Node.js to Bun or Deno?',
            a: 'No. The code, g, your utility classes and the types are the same on all three, unless the code uses something only one of them '
                + 'has.',
        },
        {
            q: 'Can I choose the version of Node.js?',
            a: 'Yes, in the Sandbox Settings: Node.js 20 or newer, Bun 1.0 or newer, Deno 2.6.8 or newer. The default is Node.js 24.',
        },
        {
            q: 'What may my code do on Deno?',
            a: 'Everything inside its sandbox, as on Node.js and Bun, until you say otherwise. In the Sandbox Settings each permission of '
                + 'Deno is all, a list or nothing: one host, one folder, one program such as ffmpeg.',
        },
    ],
    docs: [
        { label: 'TypeScript and JavaScript', url: 'https://docs.apimaker.dev/v4/docs/languages/typescript.html' },
        { label: 'The global object g', url: 'https://docs.apimaker.dev/v4/docs/pre-defined-terms/global-object-g.html' },
        { label: 'Sandbox settings', url: 'https://docs.apimaker.dev/v4/docs/settings/sandboxSettings.html' },
        { label: 'Code examples', url: 'https://docs.apimaker.dev/v4/examples/index.html' },
    ],
    related: ['custom-api', 'secure-sandbox', 'utility-classes', 'developer-tools'],
};
