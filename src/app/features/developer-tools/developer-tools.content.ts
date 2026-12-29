import { DEVELOPER_TOOLS } from '../feature-diagram/scenes/developer-tools.scene';
import { FeatureInfo } from '../feature-page/feature-page.types';
import { screen } from '../../shared/walk/screens';
import { V_AI_ASSISTANTS } from '../../videos/data/videos/ai-assistants';
import { V_DEVELOPER_ACCOUNTS } from '../../videos/data/videos/developer-accounts';
import { V_DEVELOPER_TOOLS } from '../../videos/data/videos/developer-tools';
import { V_VS_CODE_LOCAL_CLIENT } from '../../videos/data/videos/vs-code-local-client';

/*
 * The team and its tools on one page : developer accounts on one server, and what helps around the APIs (the page of
 * Developer Accounts, /developer-accounts, was merged into this one and redirects here).
 */
export const DEVELOPER_TOOLS_PAGE: FeatureInfo = {
    slug: 'developer-tools',
    name: 'Team and Tools',
    tagline: 'A workspace for each developer on one server, and the tools around the APIs: testing, types, client code and your own '
        + 'editor.',
    summary: 'The admin creates an account for each developer: its own login, API path, secrets and Git branch. Around the APIs, the '
        + 'API testing page tries any of them and writes client code in 21 languages, your schemas become TypeScript interfaces, and '
        + 'the local client syncs all your code with your own editor and your AI assistant.',
    metaTitle: 'API Development Tools: Test, Type, Generate and Work as a Team',
    metaDescription: 'API development tools in one free panel: try any API, get the call in 21 languages, TypeScript types of your tables, your own editor, one account each.',
    facts: [
        { icon: 'fa-users', label: 'Accounts', value: 'A workspace per developer' },
        { icon: 'fa-laptop-code', label: 'Your editor', value: 'In sync, with the local client' },
        { icon: 'fa-file-code', label: 'Types', value: 'TypeScript interfaces of every table' },
        { icon: 'fa-language', label: 'Client code', value: '21 languages' },
    ],
    scene: DEVELOPER_TOOLS,
    walk: {
        title: 'From an idea to code in your app,',
        accent: 'with the tools at hand',
        intro: 'What a developer uses in an ordinary hour. All of it comes with the open source API Maker: there is nothing else to install or to pay.',
        steps: [
            {
                title: 'Find your page, from the keyboard',
                text: 'The panel has 31 pages in five groups. Press ⌘K or Ctrl+K and type a few letters: that is faster than any menu.',
                screen: screen('panel-home', 'The home page of the admin panel of API Maker with its five groups: development, testing, deployment, security and maintenance'),
            },
            {
                title: 'Try the API, and take the code with you',
                where: ['Testing', 'API Testing', 'Integrations'],
                text: 'Send a request until the answer is right. Then open Integrations: the same request is there as code, for 21 languages and their libraries.',
                screen: screen('tool-code', 'A request in API Testing as C# code, with its answer beside it', {
                    lang: 'Pick the language and the library.',
                    code: 'The request you just sent, as code to copy.',
                    answer: 'What it answered.',
                }),
            },
            {
                title: 'Let your editor know your tables',
                where: ['Development', 'Generated Interfaces'],
                text: 'Each table with a schema has a TypeScript interface. Your code gets names and types from it, and a renamed column shows up as a red line and not as a bug.',
                screen: screen('tool-types', 'The TypeScript interfaces API Maker wrote from the collections of a shop', {
                    type: 'One interface for each table, with the types of its fields.',
                }),
            },
            {
                title: 'Work in your own editor',
                text: 'The local client keeps a folder on your computer and the server the same. Save in VS Code, WebStorm or Vim, and the API runs the new code a moment later. An AI assistant works in the same folder, and reads the rules in its AGENTS.md.',
                link: { label: 'Watch it at work, with VS Code', path: '/videos/vs-code-local-client' },
            },
        ],
    },
    points: [
        {
            icon: 'fa-user-gear',
            title: 'A workspace each',
            text: 'Developers sign in with their own account and API path, with their own secrets and Git branch, and change APIs, '
                + 'schemas and settings without touching the work of others.',
        },
        {
            icon: 'fa-laptop-code',
            title: 'One account, several editors',
            text: 'Developers can also sync one account together, each from their own editor with the local client and the same sync '
                + 'token: a save reaches the others within a second, each line of their terminals says who made the change, the '
                + 'admin panel shows who is connected, and the connection is encrypted without the token ever traveling.',
        },
        {
            icon: 'fa-wand-magic-sparkles',
            title: 'Ready for your AI assistant',
            text: 'The folder of the local client holds an AGENTS.md: Claude Code, Cursor and the others read there how the project '
                + 'works, what they may do and how to test it.',
        },
        {
            icon: 'fa-language',
            title: 'Client code in 21 languages',
            text: 'Copy any request of the API testing page as code, from cURL and fetch to Swift, Kotlin and Dart.',
        },
    ],
    snippets: [
        {
            title: 'Typed code with the generated interfaces',
            file: 'custom-api.ts',
            code: [
                'import * as T from \'types\';',
                'import * as db from \'db-interfaces\';',
                '',
                'async function main(g: T.IAMGlobal) {',
                '    const products = await g.sys.db.getAll<db.shop.main.IProducts>({',
                '        instance: \'shop\', database: \'main\', collection: \'products\',',
                '    });',
                '    return products.map(p => p.name); // p is typed',
                '}',
                'module.exports = main;',
            ].join('\n'),
            note: 'One namespace per instance and database, and an interface I + the table name in PascalCase: open Generated Interfaces to see yours.',
        },
    ],
    useCase: {
        title: 'Three developers, one sprint',
        text: 'Priya adds an orders API, Omar changes the product schema and Lin writes a migration, at the same time on the same '
            + 'server. Each works on their own branch, then opens a pull request as usual.',
    },
    videos: [V_DEVELOPER_TOOLS, V_DEVELOPER_ACCOUNTS, V_AI_ASSISTANTS, V_VS_CODE_LOCAL_CLIENT],
    limits: [
        'Schedulers of developer accounts never run in the background: developers run them by hand.',
    ],
    supabase: {
        text: 'database.types.ts stays as it is: npx api-maker supabase gen types writes the same file for supabase-js. Generated '
            + 'Interfaces do the same for the tables your own code reads.',
        path: '/supabase-alternative/local-development',
        label: 'The Supabase CLI on API Maker',
    },
    faqs: [
        {
            q: 'What are API development tools?',
            a: 'The programs which help to build an API and to use it: a client to send requests and read answers, a generator for client code, types of the data, tests with '
                + 'mocks, logs, and a way to work on it with others. API Maker brings them in one panel, next to the APIs themselves.',
        },
        {
            q: 'Who can create developer accounts?',
            a: 'The admin user, from Dev Accounts in the Utility menu. The API path and the email of each account must be unique.',
        },
        {
            q: 'Do developers need a server each?',
            a: 'No. Developer accounts share one server, each working in its own space. API Maker Launchpad is there for those who '
                + 'want API Maker on their own computer.',
        },
        {
            q: 'Which languages do snippets support?',
            a: 'C, C#, cURL, Dart, Go, HTTP, Java, JavaScript, Kotlin, Node.js, Objective-C, OCaml, PHP, Postman CLI, PowerShell, '
                + 'Python, R, Ruby, Rust, Shell and Swift, with their variants.',
        },
    ],
    docs: [
        { label: 'Team work', url: 'https://docs.apimaker.dev/v4/docs/features/team-work.html' },
        { label: 'Developer tools', url: 'https://docs.apimaker.dev/v4/docs/features/developer-tools.html' },
        { label: 'Git integration', url: 'https://docs.apimaker.dev/v4/docs/Git/git.html' },
    ],
    related: ['git-deployment', 'inbuilt-testing', 'database-migrations'],
};
