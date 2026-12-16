import { FeatureInfo } from '../feature-page/feature-page.types';
import { V_AI_MCP_SERVER } from '../../videos/data/videos/ai-mcp-server';

export const AI_MCP_SERVER_PAGE: FeatureInfo = {
    slug: 'ai-mcp-server',
    name: 'AI MCP Server',
    tagline: 'Claude, ChatGPT, Cursor, Lovable, Bolt and any app which speaks MCP work in your API Maker account. You choose what '
        + 'they may do.',
    summary: 'Give an AI app one address. It signs in with your admin panel account, and you choose what it may do. Then it reads '
        + 'your tables and APIs, builds custom APIs, hooks and websites, runs tests and calls APIs, all inside your own account. '
        + 'Risky steps wait for your yes, every change to items can be undone, every call is written down, and secrets are never sent.',
    metaTitle: 'MCP Server: Connect Claude, ChatGPT and Cursor – API Maker',
    metaDescription: 'Let Claude, ChatGPT, Cursor, Lovable, Bolt and other MCP apps work in your API Maker account, with the rights you choose and your yes before risky steps.',
    facts: [
        { icon: 'fa-plug', label: 'Apps', value: 'Claude, ChatGPT, Cursor, Lovable, Bolt, Claude Code, Codex, VS Code, Replit, and any app which speaks MCP' },
        { icon: 'fa-link', label: 'Address', value: 'One for each account: https://<your API address>/api/mcp/<api path>' },
        { icon: 'fa-right-to-bracket', label: 'Sign-in', value: 'Your admin panel account with OAuth, or a personal token for a script' },
        { icon: 'fa-hand', label: 'Risky steps', value: 'Wait for your yes on the tab Waiting for you' },
        { icon: 'fa-rotate-left', label: 'Undo', value: 'Every change to items, for 30 days (90 on a production server)' },
        { icon: 'fa-list', label: 'Activity', value: 'Every call, with its app, tool and result, kept 90 days' },
    ],
    steps: [
        {
            icon: 'fa-power-off',
            title: 'Turn it on',
            text: 'Open AI MCP Server in the admin panel, say whether the server is for development, tests or production, and press '
                + 'Turn on.',
        },
        {
            icon: 'fa-plug',
            title: 'Connect your app',
            text: 'Pick your app on the tab Connect. Its button, steps and files come filled with your address.',
        },
        {
            icon: 'fa-user-check',
            title: 'Allow access',
            text: 'The app opens the page Allow access of your admin panel. Choose what it may do and for how long, then press Allow.',
        },
        {
            icon: 'fa-circle-check',
            title: 'Work, and say yes',
            text: 'Ask in your app. It builds and tests in your account. Risky steps wait for you, and Undo puts any change back.',
        },
    ],
    points: [
        {
            icon: 'fa-comments',
            title: 'The app you already use',
            text: 'The chat lives in Claude, ChatGPT, Cursor or Lovable, and that app pays for its own AI. API Maker gives it the '
                + 'tools to read and build in your account.',
        },
        {
            icon: 'fa-user-shield',
            title: 'You choose what it may do',
            text: 'Look only, Builder, Operator or Everything, or rights one by one, for a time you choose. The root user sets the '
                + 'most any connection may get.',
        },
        {
            icon: 'fa-hand',
            title: 'Risky steps wait for you',
            text: 'Deleting a table, changing many rows, SQL that was not previewed, making an API public: the app waits until you '
                + 'press Allow once, or Refuse. Files show the lines which change, SQL its exact statement.',
        },
        {
            icon: 'fa-rotate-left',
            title: 'Undo and activity',
            text: 'Every change an app makes to items can be undone. Every call is written down: when, which app, which tool, on what, '
                + 'and its result. Export it as CSV or JSON.',
        },
        {
            icon: 'fa-key',
            title: 'Secrets are never sent',
            text: 'An app cannot read, change or delete a secret. A key found in some text is hidden before it leaves the server.',
        },
        {
            icon: 'fa-table',
            title: 'A data door',
            text: 'A second address gives an app only rows and APIs, as one API user: its groups decide which tables and APIs it '
                + 'reaches. For people who ask about data, not build.',
        },
        {
            icon: 'fa-code-branch',
            title: 'Git stays yours',
            text: 'It never commits. It can write the commit message, and you press Commit on the Git page.',
        },
        {
            icon: 'fa-shield-halved',
            title: 'Safe sign-in',
            text: 'OAuth 2.1 with PKCE. A token is bound to one address and one account, an access token lives one hour, and a '
                + 'changed password disconnects every app.',
        },
    ],
    useCase: {
        title: 'A shop front built in Lovable, on your own backend',
        text: 'Ravi connects Lovable to the account of his shop with the address of the tab Connect, and allows it as a Builder. '
            + 'In Lovable he asks for a product page with a search. Lovable reads the tables, asks API Maker for a custom API which '
            + 'searches the products, tests it, and builds the page on it. When it wants to make the API public, Ravi gets the '
            + 'question on Waiting for you, reads it and presses Allow once.',
    },
    limits: [
        'AI apps in the cloud (Claude, ChatGPT, Lovable, Bolt, Replit) need an HTTPS address the internet reaches. Apps on your '
            + 'computer also work with localhost.',
        'What an app reads goes to the company which makes it. Keep a production server on Look only.',
        'It is off until someone turns it on, for each account.',
    ],
    supabase: {
        text: 'Many apps made with Lovable, Bolt or Cursor run on Supabase. They keep their code when the backend moves to API Maker, and '
            + 'this server lets the same tools build in your account.',
        path: '/supabase-alternative/lovable',
        label: 'A Lovable app on a backend of your own',
    },
    faqs: [
        {
            q: 'Which AI apps work?',
            a: 'Claude, ChatGPT, Cursor, Grok Build, Lovable, Bolt, Claude Code, Codex, VS Code and Replit have their own steps on the '
                + 'page. Any app which speaks MCP over Streamable HTTP works too: Windsurf, Zed, Goose, the MCP Inspector or your own code.',
        },
        {
            q: 'How is it different from the AI Assistant?',
            a: 'The AI Assistant is a chat inside the admin panel, with the key of your own AI provider. The AI MCP Server lets the AI '
                + 'app you already use work in your account, and that app pays for its own AI. Both use the same tools and ask before '
                + 'risky steps.',
        },
        {
            q: 'Can an app delete my data?',
            a: 'Only if you give it that right, and even then deleting a table, a database or a column, and deleting rows by a filter, '
                + 'always wait for a person\'s yes. Undo brings back items; rows come back from a backup.',
        },
        {
            q: 'Can an app read my secrets?',
            a: 'No. No tool reads, changes or deletes a secret, and secrets show as dots. A key found in some text is hidden before it '
                + 'leaves the server.',
        },
        {
            q: 'Do I need HTTPS?',
            a: 'For apps in the cloud, yes. The built-in web server of API Maker gets a certificate for your domain by itself, and the '
                + 'page checks your address before you use it.',
        },
        {
            q: 'Which versions of MCP does it speak?',
            a: 'MCP over Streamable HTTP, the version 2026-07-28 and the older ones: 2025-11-25, 2025-06-18, 2025-03-26 and 2024-11-05.',
        },
    ],
    docs: [
        { label: 'AI MCP Server', url: 'https://docs.apimaker.dev/v4/docs/features/ai-mcp-server.html' },
        { label: 'AI Assistant', url: 'https://docs.apimaker.dev/v4/docs/features/ai-assistant.html' },
        { label: 'Skills for AI agents', url: 'https://docs.apimaker.dev/v4/docs/ai/skills.html' },
        { label: 'Built-in web server', url: 'https://docs.apimaker.dev/v4/docs/features/built-in-web-server.html' },
    ],
    videos: [V_AI_MCP_SERVER],
    related: ['ai-assistant', 'custom-api', 'git-deployment', 'secrets-management'],
};
