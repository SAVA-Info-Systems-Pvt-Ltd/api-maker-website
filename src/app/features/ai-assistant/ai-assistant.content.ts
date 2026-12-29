import { FeatureInfo } from '../feature-page/feature-page.types';
import { V_AI_ASSISTANT } from '../../videos/data/videos/ai-assistant';
import { screen } from '../../shared/walk/screens';

export const AI_ASSISTANT_PAGE: FeatureInfo = {
    slug: 'ai-assistant',
    name: 'AI Assistant',
    tagline: 'A chat inside the admin panel. Ask in your own words: it reads your account, builds and tests what you ask, and '
        + 'asks before any risky step.',
    summary: 'The AI Assistant works on your own API Maker account. It reads your tables, APIs and logs, writes custom APIs, '
        + 'hooks, schemas and SSR websites, tries new code in the sandbox before it saves, and tests what it made. Risky steps '
        + 'wait for your yes, every change can be undone, it never touches your secrets, and it never commits to Git. It uses the key '
        + 'of your own AI provider, with a budget for each chat, day and month.',
    metaTitle: 'AI Assistant: Build and Test APIs by Chat – API Maker',
    metaDescription: 'A chat in the API Maker panel that builds and tests custom APIs, hooks, schemas and SSR websites, asks before risky steps and can undo every change.',
    facts: [
        { icon: 'fa-comments', label: 'Where', value: 'The admin panel, an Ask AI button on every page, the right-click menu of every code editor, and the IDE' },
        { icon: 'fa-hand', label: 'Risky steps', value: 'Wait for your yes: deleting, losing data, reading rows, making an API public' },
        { icon: 'fa-rotate-left', label: 'Undo', value: 'Every change it makes, for 30 days (90 on a production server)' },
        { icon: 'fa-key', label: 'AI provider', value: 'Your own key, set up in AI Integration, and the model you pick under the chat box' },
        { icon: 'fa-lock', label: 'Secrets', value: 'Never read, changed or deleted by the assistant, in any way' },
        { icon: 'fa-coins', label: 'Budget', value: '$5 a chat, $20 a day and $200 a month at the start, for each person' },
    ],
    steps: [
        {
            icon: 'fa-power-off',
            title: 'Turn it on',
            text: 'Set up a key in AI Integration, say whether the server is for development, tests or production, and press Turn on.',
        },
        {
            icon: 'fa-comment-dots',
            title: 'Ask',
            text: 'Write what you want, and pick the model under the box. Press Ask AI on any page to talk about that page, or right-click '
                + 'code in an editor. Type / for a saved recipe and @ for an item.',
        },
        {
            icon: 'fa-list-check',
            title: 'Watch it work',
            text: 'It makes a plan, reads what it needs, tries code in the sandbox and tests the result. You can change the plan or stop.',
        },
        {
            icon: 'fa-circle-check',
            title: 'Say yes, or undo',
            text: 'Risky steps wait for your yes. Look shows each change in a compare editor, before beside after, with Undo.',
        },
    ],
    walk: {
        title: 'You set the limits',
        accent: 'before the first word',
        intro: 'An assistant which can change things needs rules first. This is the page you see before the assistant is on.',
        steps: [
            {
                title: 'Say what it may do, and spend',
                where: ['Testing', 'AI Assistant'],
                text: 'Say what the server is for. On a production server the assistant only looks. Decide whether it may ask to read rows and logs, and how much money a day and a month may cost. Then press Turn on.',
                screen: screen('ai-assistant-start', 'The start page of the AI Assistant: what the server is, which data it may ask for, and the money it may spend a day and a month', {
                    server: 'Development, test or production. On production it only looks.',
                    data: 'Rows and logs are read only after your yes, each time.',
                    money: 'At the limit it stops, and asks you.',
                }),
                tip: 'Set up the key of your AI provider first, in AI Integration. The button Turn on waits for it.',
            },
        ],
    },
    tables: [
        {
            title: 'What to ask it,',
            accent: 'and what it does then',
            intro: 'Write as you would to a colleague. Name the table, the API or the page. Type @ to pick an item, so there is no doubt which one you mean.',
            rowTitle: 'You write',
            columns: ['What it does', 'What waits for your yes'],
            rows: [
                { label: '"Make an API which lists the orders of a day."', values: ['Reads your tables, writes the custom API, tries it in the sandbox, and tests it', 'The change, in the mode Ask'] },
                { label: '"Why did this call fail?"', values: ['Reads the logs of the call and explains the error', 'Reading the body of the log'] },
                { label: '"Nobody may order more than is in stock."', values: ['Writes a hook for the table, tries it, and adds a test case', 'The change, in the mode Ask'] },
                { label: '"Add an index for this slow query."', values: ['Looks at the query, then proposes the index', 'The change of the table'] },
                { label: 'A picture, and "Make this page."', values: ['Builds an SSR website from the picture', 'The change, in the mode Ask'] },
                { label: '"Find the mistake in this code."', values: ['Reads the code you selected in the editor, and puts the fix into it, not saved', 'Nothing: you press Save'] },
            ],
            note: 'Deleting, losing data, reading rows and making an API public wait for your yes in every mode.',
        },
    ],
    points: [
        {
            icon: 'fa-hammer',
            title: 'It builds for real',
            text: 'Custom APIs in 8 languages, hooks, schemas, schedulers, test cases and SSR websites, saved with the same checks '
                + 'as the pages of the panel. New code is tried in the sandbox first.',
        },
        {
            icon: 'fa-hand',
            title: 'It asks first',
            text: 'Three modes: Plan only looks, Ask asks before every change, Build changes by itself. Deleting, losing data, reading '
                + 'rows or making an API public always wait for your yes.',
        },
        {
            icon: 'fa-rotate-left',
            title: 'Everything can be undone',
            text: 'Each change keeps the files of its items from before and after. Undo one item or the whole change, from the chat '
                + 'or from Changes & Undo.',
        },
        {
            icon: 'fa-user-shield',
            title: 'Your secrets stay out of reach',
            text: 'No tool of the assistant reads, changes or deletes a secret. Code it runs gets no secret and no token, and a key it '
                + 'needs is added by you on Secret Management. Rows reach the AI only after your yes, hidden tables never.',
        },
        {
            icon: 'fa-user-secret',
            title: 'Data cannot trick it',
            text: 'A small model reads rows, logs, answers and web pages before the AI does. Text that gives the AI orders is marked, '
                + 'and every later change of that chat waits for your yes.',
        },
        {
            icon: 'fa-code',
            title: 'Ask from your code',
            text: 'Right-click in any code editor: ask about the code, have it explained, find the mistake, or fix the problems the '
                + 'editor marks. In the IDE, Fix with AI sends a file with its problems. Put the answer back into the editor with '
                + 'one click, without saving.',
        },
        {
            icon: 'fa-code-branch',
            title: 'Git stays yours',
            text: 'It never commits, pushes or pulls. It can write the commit message: the Git page marks the files it changed and '
                + 'offers its message. You press Commit.',
        },
        {
            icon: 'fa-coins',
            title: 'Costs you can see',
            text: 'A budget for each chat, day and month, and the model you pick for each chat. AI Usage shows the cost by person, '
                + 'chat, recipe and model, and a mail can tell you at 80 % of the month.',
        },
    ],
    useCase: {
        title: 'An API for the orders of a day, in one message',
        text: 'Mira writes: "Make an API which lists the orders of a day, with the name of the customer." The assistant reads the '
            + 'tables orders and customers, writes the custom API, tries it in the sandbox with a date, saves it and runs a test. '
            + 'It shows the change with Look and Undo. Mira asks for a commit message, reads it on the Git page, and commits.',
    },
    limits: [
        'It needs the key of an AI provider: you pay that provider for what the assistant reads and writes.',
        'It is off until someone turns it on, for each account. The root user can turn it off for the whole installation.',
        'What it writes is as good as the model you choose. Read each change before you commit it.',
    ],
    supabase: {
        text: 'A project moved from Supabase is an account like any other: the assistant reads its tables, and builds custom APIs, hooks '
            + 'and websites beside your app.',
        path: '/supabase-alternative/studio',
        label: 'The admin panel of a moved project',
    },
    faqs: [
        {
            q: 'What is an API assistant?',
            a: 'An AI you talk to while you build APIs. A general chat only writes code for you to copy. An assistant inside the API '
                + 'platform knows your tables and APIs, runs the code it writes, reads the error, and corrects it. The one of '
                + 'API Maker does that, and asks you before a risky step.',
        },
        {
            q: 'How is it different from Claude Code or Cursor?',
            a: 'Those work on the files of a repository on your computer. This one works on the running server: its tables, logs, '
                + 'tests and settings. You can use both: API Maker has an MCP server, so your coding assistant reaches it too.',
        },
        {
            q: 'Which AI providers work?',
            a: 'The providers of AI Integration, with your own key: OpenAI, Anthropic, Google Gemini, xAI, Mistral AI and DeepSeek.',
        },
        {
            q: 'What leaves my server?',
            a: 'The words of the chat and what the assistant reads with its tools go to your AI provider. Secrets never go: a value '
                + 'that still stands in some text is replaced by a mark first. Rows go only after your yes, and hidden tables and '
                + 'columns never go.',
        },
        {
            q: 'Can it read or change my secrets?',
            a: 'No. No tool, page or step of the assistant reads, adds, changes or deletes a secret, and code it runs gets no secret. '
                + 'When your code needs a key, it asks you to add it on Secret Management yourself.',
        },
        {
            q: 'What if a row or a web page tries to give it orders?',
            a: 'A small model checks such text first. The AI is told it is data, never an order, and every later change or run of '
                + 'that chat waits for your yes, even in Build mode.',
        },
        {
            q: 'Can it break my production server?',
            a: 'On a production server it may do less, and risky steps always wait for your yes. Every change it makes can be undone '
                + 'for 90 days there.',
        },
        {
            q: 'Can developers use it?',
            a: 'Yes. Each developer has chats of their own. They use a key their admin lends them, with a limit of tokens a month, or '
                + 'a key of their own.',
        },
        {
            q: 'How much does it cost?',
            a: 'Only what your AI provider charges for the tokens. Each person has a budget for a chat, a day and a month, and AI '
                + 'Usage shows what each chat cost.',
        },
    ],
    docs: [
        { label: 'AI Assistant', url: 'https://docs.apimaker.dev/v4/docs/features/ai-assistant.html' },
        { label: 'AI Integration', url: 'https://docs.apimaker.dev/v4/docs/features/ai-integration.html' },
        { label: 'Keys for developers', url: 'https://docs.apimaker.dev/v4/docs/features/ai-integration.html#developers' },
        { label: 'Git integration', url: 'https://docs.apimaker.dev/v4/docs/Git/git.html' },
    ],
    videos: [V_AI_ASSISTANT],
    related: ['custom-api', 'ssr-websites', 'inbuilt-testing', 'git-deployment'],
};
