import { ENTERPRISE, MARKETPLACE_WORDS, OPEN_SOURCE, listWords } from '../shared/editions';
import type { CompareGroup } from './enterprise.types';

/*
 * The whole comparison of /enterprise/compare : API Maker (free and open source) beside API Maker Enterprise, a row for each
 * thing. Only /enterprise links this page (owner's rule, 16 Dec 2026).
 *
 * Every row must be true for both editions. Where each fact comes from :
 * - api_maker_be_rust/scripts/ce/be.manifest and fe.manifest : what the open source edition does not have ;
 * - src/app/modules/dashboard/am-welcome/page-registry.ts of each admin panel : the pages of each edition ;
 * - the docs, which mark what is part of Enterprise (docs/v4/docs/enterprise/index.md has the short table).
 * `item` is a card of /enterprise (enterprise.ts), `path` a page of this website which says more.
 */

const BOTH = true;

export const COMPARE_GROUPS: CompareGroup[] = [
    {
        id: 'license', name: 'License and price', short: 'License', icon: 'fa-receipt',
        rows: [
            { label: 'License', open: `Open source, ${OPEN_SOURCE.licenseName}`, enterprise: 'Open source API Maker + More Features + Support', path: '/open-source' },
            { label: 'Price', open: 'Free', enterprise: 'Billed by your cloud, with the rest of your account' },
            { label: 'Where you get it', open: 'API Maker Launchpad, npm or Docker', enterprise: MARKETPLACE_WORDS },
            { label: 'Support', open: 'The docs, the videos and the source code', enterprise: 'From the team which makes API Maker' },
            { label: 'License key', open: 'None', enterprise: 'None to paste: the cloud confirms it' },
            { label: 'Runs on', open: 'Your computer, and any server of yours', enterprise: 'A server of your own cloud account' },
            { label: 'The source code, to read and change', open: true, enterprise: 'For the open source part' },
            { label: 'Your data stays on your own servers', open: BOTH, enterprise: BOTH },
            { label: 'No limit on users, requests or APIs', open: BOTH, enterprise: BOTH },
        ],
    },
    {
        id: 'databases', name: 'Databases and their APIs', short: 'Databases', icon: 'fa-database',
        rows: [
            {
                label: 'Databases', hint: `${listWords(OPEN_SOURCE.asMysql)} connect as MySQL`,
                open: listWords(OPEN_SOURCE.databases), enterprise: `The same, and ${listWords(ENTERPRISE.databases)}`, item: 'sql-server',
                logos: { open: ['postgresql', 'mysql', 'mariadb', 'mongodb'], enterprise: ['postgresql', 'mysql', 'mariadb', 'mongodb', 'sqlserver', 'oracle'] },
            },
            { label: 'REST APIs for every table', hint: 'Read, write, query, count, aggregate, stream', open: BOTH, enterprise: BOTH, path: '/auto-generated-apis-from-database' },
            { label: 'Answers in JSON, XML or YAML', open: BOTH, enterprise: BOTH, path: '/auto-generated-apis-from-database' },
            { label: 'Databases and tables made in the panel', open: BOTH, enterprise: BOTH },
            { label: 'Schemas, conversions and validation', open: BOTH, enterprise: BOTH, path: '/schema-validation' },
            { label: 'Encrypted and hashed fields, generated ids', open: BOTH, enterprise: BOTH, path: '/schema-validation' },
            {
                label: 'Related rows in one call', hint: 'Deep populate, find and join, virtual fields',
                open: 'In every database of one instance', enterprise: 'From one instance to another too', item: 'across-databases',
            },
            { label: 'Master Save', hint: 'A tree of rows in several tables, all or nothing', open: BOTH, enterprise: BOTH, path: '/master-save' },
            { label: 'Caching in Redis', hint: 'One switch for a table or an API', open: BOTH, enterprise: BOTH, path: '/automatic-caching' },
            { label: 'Databases installed in one click', hint: 'PostgreSQL, MySQL, MariaDB, MongoDB', open: BOTH, enterprise: BOTH, path: '/database-installer' },
            { label: 'Multi-tenant: a database for each customer', open: false, enterprise: true, item: 'multi-tenant' },
            { label: 'Import & Export', hint: 'Compared before a table changes', open: false, enterprise: true, item: 'import-export' },
            { label: 'Clone a database', open: false, enterprise: true, item: 'clone-database' },
            { label: 'Database name masking', hint: 'Another database for each developer', open: false, enterprise: true, item: 'database-masking' },
        ],
    },
    {
        id: 'supabase', name: 'Supabase\'s APIs', icon: 'fa-right-left',
        rows: [
            { label: 'REST, Auth, Storage, Realtime', open: BOTH, enterprise: BOTH, path: '/supabase-alternative' },
            { label: 'Edge Functions, GraphQL, Cron, Queues', open: BOTH, enterprise: BOTH, path: '/supabase-alternative/edge-functions' },
            { label: 'Import of a project, and the way back', hint: 'A restore point first', open: BOTH, enterprise: BOTH, path: '/supabase-alternative/migrate' },
            {
                label: 'Mails and SMS of Auth', open: 'Through your own provider', enterprise: 'The same, and mails by SMTP',
                path: '/supabase-alternative/emails-and-sms',
            },
        ],
    },
    {
        id: 'code', name: 'Your code', icon: 'fa-code',
        rows: [
            {
                label: 'Languages', open: OPEN_SOURCE.languages, enterprise: `The same, and ${listWords(ENTERPRISE.languages)}`, item: 'languages',
                logos: { open: ['typescript', 'javascript'], enterprise: ['typescript', 'javascript', 'python', 'php', 'csharp', 'go', 'rust', 'java', 'kotlin'] },
            },
            { label: 'Runtimes', open: OPEN_SOURCE.runtimes, enterprise: `${OPEN_SOURCE.runtimes}, and the one of each language`, path: '/typescript' },
            { label: 'Custom APIs, live on save', open: BOTH, enterprise: BOTH, path: '/custom-api' },
            { label: 'Pre and post hooks', open: BOTH, enterprise: BOTH, path: '/hooks' },
            { label: 'Events and listeners', open: BOTH, enterprise: BOTH, path: '/events-management' },
            { label: 'Schedulers', hint: 'Once for all your servers, with failover', open: BOTH, enterprise: BOTH, path: '/schedule' },
            { label: 'WebSockets', open: BOTH, enterprise: BOTH, path: '/websockets' },
            { label: 'Utility classes and process initializers', open: BOTH, enterprise: BOTH, path: '/utility-classes' },
            { label: 'System APIs', hint: 'Encryption, hashing, tokens, Redis, locks', open: BOTH, enterprise: BOTH, path: '/inbuilt-system' },
            { label: 'SSR websites in TSX', open: BOTH, enterprise: BOTH, path: '/ssr-websites' },
            { label: 'Sandboxes, with your packages and your Dockerfile', open: BOTH, enterprise: BOTH, path: '/secure-sandbox' },
            { label: 'Your own editor, kept in step', hint: 'VS Code, WebStorm and others', open: BOTH, enterprise: BOTH, path: '/developer-tools' },
            { label: 'IDE in the browser', open: false, enterprise: true, item: 'ide' },
            { label: 'Debugger, with breakpoints', open: false, enterprise: true, item: 'debugger' },
            { label: 'Errors in the language of each caller', open: false, enterprise: true, item: 'internationalization' },
        ],
    },
    {
        id: 'ai', name: 'AI', icon: 'fa-wand-magic-sparkles',
        rows: [
            { label: 'AGENTS.md in your repository', hint: 'The guide your coding assistant reads first', open: BOTH, enterprise: BOTH },
            { label: 'Skills in your repository', open: 'The one for a move from Supabase', enterprise: 'All of them' },
            { label: 'AI Assistant', hint: 'A chat which builds and tests', open: false, enterprise: true, item: 'ai-assistant' },
            { label: 'AI Engineer', hint: 'Fixes the tickets of your tracker', open: false, enterprise: true, item: 'ai-engineer' },
            { label: 'AI MCP Server', hint: 'Claude, ChatGPT, Cursor in your account', open: false, enterprise: true, item: 'ai-mcp-server' },
            { label: 'Health Check AI Reporting', open: false, enterprise: true, item: 'ai-reporting' },
            { label: 'AI Integration', hint: 'Your keys, with the cost of every call', open: false, enterprise: true, item: 'ai-integration' },
        ],
    },
    {
        id: 'team', name: 'Testing and teamwork', short: 'Teamwork', icon: 'fa-people-group',
        rows: [
            { label: 'API Testing in the panel', open: BOTH, enterprise: BOTH, path: '/inbuilt-testing' },
            { label: 'Test cases with mocks and coverage', open: BOTH, enterprise: BOTH, path: '/inbuilt-testing' },
            { label: 'A workspace for each developer', open: BOTH, enterprise: BOTH, path: '/developer-tools' },
            { label: 'TypeScript interfaces of your tables', open: BOTH, enterprise: BOTH, path: '/developer-tools' },
            { label: 'Git, from the panel', open: 'The repository of the project', enterprise: 'The same, and other repositories beside it', item: 'repositories' },
            { label: 'Deployment hooks', hint: 'A push on your Git host pulls the project', open: BOTH, enterprise: BOTH, path: '/git-deployment' },
            { label: 'Database migrations', hint: 'Once in each environment', open: BOTH, enterprise: BOTH, path: '/database-migrations' },
            { label: 'Admin accounts made from your own code', open: BOTH, enterprise: BOTH },
            { label: 'CI/CD pipelines', hint: 'Build, copy, approve, deploy', open: false, enterprise: true, item: 'cicd' },
            { label: 'Swagger docs for each API user', open: false, enterprise: true, item: 'swagger' },
        ],
    },
    {
        id: 'security', name: 'Security', icon: 'fa-shield-halved',
        rows: [
            { label: 'Tokens, API users and groups', hint: 'Down to the field', open: BOTH, enterprise: BOTH, path: '/access-management' },
            { label: 'Single sign-on for your users', hint: 'Google, Azure AD, AWS Cognito, Supabase, your own', open: BOTH, enterprise: BOTH, path: '/single-sign' },
            { label: 'Encrypted secrets, out of Git', open: BOTH, enterprise: BOTH, path: '/secrets-management' },
            {
                label: 'APIs Security Report & Actions', hint: 'Finds code which lets a person read rows of others',
                open: 'Reads TypeScript and JavaScript', enterprise: 'Reads all eight languages', path: '/api-security-report',
            },
            { label: 'Encrypted requests and answers, allowed origins', open: BOTH, enterprise: BOTH, path: '/security' },
            { label: 'Two-step sign-in to the panel', open: 'By an authenticator app', enterprise: 'By an app, by email, or both', item: 'outgoing-email' },
            { label: 'Active sessions, ended from the panel', open: BOTH, enterprise: BOTH },
            { label: 'A mail at a sign-in from a new device', open: false, enterprise: true, item: 'outgoing-email' },
            { label: 'Rate limits, plans and blocks', open: false, enterprise: true, item: 'rate-limiting' },
            { label: 'Vulnerability audits of your packages', open: false, enterprise: true, item: 'vulnerabilities' },
            { label: 'Encrypt Strings', hint: 'For the values of the .env file', open: false, enterprise: true },
        ],
    },
    {
        id: 'operations', name: 'Running it', icon: 'fa-server',
        rows: [
            { label: 'Servers', open: 'One, or as many as you need', enterprise: 'One, or as many as you need', path: '/architectures' },
            { label: 'Its own data', open: 'In SQLite, or in MongoDB for several servers', enterprise: 'In SQLite, or in MongoDB for several servers', path: '/sqlite-store' },
            { label: 'Log profiles, Log Explorer, process logs', open: BOTH, enterprise: BOTH, path: '/monitoring' },
            { label: 'The state of every server', open: BOTH, enterprise: BOTH, path: '/monitoring' },
            { label: 'Redis Dashboard and ER diagram', open: BOTH, enterprise: BOTH },
            { label: 'Upgrades of every server from one page', hint: 'Or with one call of your pipeline', open: BOTH, enterprise: BOTH },
            {
                label: 'HTTPS', open: 'Caddy, Nginx or another web server in front', enterprise: 'Built in, with Let\'s Encrypt. Or a web server in front',
                item: 'web-server',
            },
            { label: 'Reverse proxy', hint: 'Other programs and sites behind it', open: false, enterprise: true, item: 'reverse-proxy' },
            { label: 'Analytics', hint: 'Every call counted: errors, latency, live', open: false, enterprise: true, item: 'analytics' },
            { label: 'Automatic backups to S3', open: false, enterprise: true, item: 'automatic-backups' },
            { label: 'Index Maker', hint: 'Finds the missing indexes, and creates them', open: false, enterprise: true, item: 'index-maker' },
            { label: 'Outgoing Email (SMTP)', open: false, enterprise: true, item: 'outgoing-email' },
        ],
    },
];

// The features of the open source API Maker which Enterprise makes larger : the slugs of their pages, and what it adds to them
export const ENTERPRISE_ADDS: { slugs: string[]; adds: string }[] = [
    {
        slugs: ['custom-api', 'hooks', 'events-management', 'schedule', 'utility-classes', 'database-migrations'],
        adds: 'Written in Python, PHP, C#, Go, Rust, Java or Kotlin too, with the packages of each language.',
    },
    { slugs: ['auto-generated-apis-from-database', 'master-save'], adds: 'Tables of SQL Server and Oracle, beside the others.' },
    { slugs: ['deep-populate', 'find-and-join'], adds: 'From one instance to another, whatever their kinds: orders in MongoDB, customers in MySQL, cities in PostgreSQL.' },
    { slugs: ['schema-validation'], adds: 'Errors in the language of each caller, from your own language packs.' },
    { slugs: ['automatic-caching'], adds: 'A cache for each tenant of a multi-tenant instance.' },
    { slugs: ['api-security-report'], adds: 'It reads your code in all eight languages.' },
    { slugs: ['security'], adds: 'Sign-in codes by email, and the known vulnerabilities of your packages, fixed in a click.' },
    { slugs: ['secure-sandbox'], adds: 'A sandbox for each language, with an image of its own, and breakpoints inside it.' },
    { slugs: ['ssr-websites'], adds: 'A domain with HTTPS for each website, by the web server built into API Maker.' },
    { slugs: ['inbuilt-testing'], adds: 'Test cases in every language, and a debugger which stops at your breakpoints.' },
    { slugs: ['git-deployment'], adds: 'Pipelines from DEV to PROD, and other repositories beside the project.' },
    { slugs: ['developer-tools'], adds: 'An IDE, Swagger docs for each API user, and database name masking.' },
    { slugs: ['monitoring'], adds: 'Analytics: every call, error and percentile of every API and server, and reports by mail.' },
];

// "Which one is for you?"
export const COMPARE_CHOICES = [
    {
        name: 'API Maker', icon: 'fa-code-fork', tag: 'Free and open source',
        items: [
            `Your data is in ${listWords(OPEN_SOURCE.databases).replace(' and ', ' or ')}.`,
            'Your team writes TypeScript or JavaScript.',
            'You move an app from Supabase to your own server.',
            'You want to read the source, change it, and pay no bill.',
            'You start on one server and add more as your users grow.',
        ],
    },
    {
        name: ENTERPRISE.name, icon: 'fa-building', tag: 'On your cloud\'s marketplace',
        items: [
            `You run ${listWords(ENTERPRISE.databases).replace(' and ', ' or ')}, or join tables of two database servers.`,
            `Your teams write ${listWords(ENTERPRISE.languages).replace(' and ', ' or ')}.`,
            'Backups, indexes, analytics and HTTPS should run by themselves.',
            'You sell plans, or give each customer a database of its own.',
            'You buy software on the bill of your cloud.',
        ],
    },
];

// "Start free, move later" : the steps from one edition to the other (docs/v4/docs/Git/git.md : Pull without secret)
export const COMPARE_STEPS = [
    { name: 'Commit your project', text: 'It is a Git repository: its schemas, APIs, code and settings are files in it.' },
    { name: 'Start Enterprise', text: 'From the marketplace of your cloud, as a server in your own account.' },
    { name: 'Connect the repository', text: 'Pull it there, with "Pull without secret". Your databases stay where they are.' },
    { name: 'Write your secrets', text: 'Secrets never go to Git, so each server has its own. Then your apps get the new address.' },
];

export const COMPARE_FAQS = [
    {
        q: 'Is the open source API Maker limited?',
        a: 'No. It sets no limit on users, requests, APIs or servers, and it needs no license key. Enterprise adds tools to it.',
    },
    {
        q: 'Do my apps change when I move to Enterprise?',
        a: 'No. Both answer the same APIs, at the same paths and with the same answers. Your apps get the address of the new server.',
    },
    {
        q: 'What if my cloud does not confirm the license?',
        a: 'Nothing stops at once. The APIs of the server go on for 7 days after the last good answer, then they pause until the cloud says '
            + 'yes again. The admin panel, your data and your settings stay.',
    },
];
