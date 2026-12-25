import { isEnterpriseOnly } from '../shared/editions';

/*
 * Every feature page, with its category and a one line description, in the order of its list.
 * - FEATURES : the open source API Maker, the list of /features. Every word is true for it.
 * - ENTERPRISE_FEATURES : what API Maker Enterprise alone has (ENTERPRISE_ONLY in src/app/shared/editions.ts). These pages start
 *   from /enterprise (src/app/enterprise), and no list of the open source features names them.
 * Used by /features, the navigation of the feature pages and their related features : keep it small,
 * the content of each page lives next to its component (<slug>.content.ts) and is loaded with it.
 * The slug is the path of the page : never change it.
 */

// The groups of /enterprise, whose ids are its anchors, and the ones of /features
export type EnterpriseCategoryId = 'ai' | 'data' | 'code' | 'team' | 'security' | 'operations';
export type FeatureCategoryId = EnterpriseCategoryId | 'performance';

export interface FeatureCategory {
    id: FeatureCategoryId;
    name: string;
    icon: string;   // Font Awesome class
    text: string;
}

export interface FeatureLink {
    slug: string;
    name: string;
    short: string;  // one line : cards and navigation
    icon: string;
    category: FeatureCategoryId;
}

export const FEATURE_CATEGORIES: FeatureCategory[] = [
    { id: 'security', name: 'Security', icon: 'fa-shield-halved', text: 'Who can call what, which fields they see, and where secrets live.' },
    { id: 'data', name: 'Database APIs', icon: 'fa-database', text: 'Your tables become secure REST APIs, on PostgreSQL, MySQL, MariaDB and MongoDB.' },
    { id: 'performance', name: 'Performance', icon: 'fa-gauge-high', text: 'Fast answers on small servers.' },
    { id: 'code', name: 'Your code', icon: 'fa-code', text: 'Business logic in TypeScript, where your data is.' },
    { id: 'team', name: 'Team & delivery', icon: 'fa-code-branch', text: 'Work together, test, review and deploy with Git.' },
    { id: 'operations', name: 'Operations', icon: 'fa-chart-line', text: 'Run it day to day: databases in one click, the calls you log, the state of every server.' },
];

// The groups of /enterprise, in its order (src/app/enterprise/enterprise.ts has their cards)
export const ENTERPRISE_CATEGORIES: (FeatureCategory & { id: EnterpriseCategoryId })[] = [
    { id: 'ai', name: 'AI', icon: 'fa-wand-magic-sparkles', text: 'AI that works in your account, with your own keys, and waits for your yes before risky steps.' },
    { id: 'data', name: 'Databases', icon: 'fa-database', text: 'Two more databases, joins between two database servers, and a database for each customer.' },
    { id: 'code', name: 'Languages & code', icon: 'fa-laptop-code', text: 'Seven more languages, and an IDE and a debugger in the browser.' },
    { id: 'team', name: 'Team & delivery', icon: 'fa-code-branch', text: 'Build, document and ship from the admin panel.' },
    { id: 'security', name: 'Limits & security', icon: 'fa-shield-halved', text: 'How often each caller may call, packages kept safe, and codes by email.' },
    { id: 'operations', name: 'Operations', icon: 'fa-server', text: 'HTTPS, numbers, backups and indexes, with no other tool to run.' },
];

const ALL: FeatureLink[] = [
    // Security
    {
        slug: 'api-security-report', name: 'APIs Security Report & Actions', icon: 'fa-shield-halved', category: 'security',
        short: 'Find where a person can read rows that are not theirs, and fix it in one click. The report stays in git.',
    },
    {
        slug: 'access-management', name: 'Access Management', icon: 'fa-user-shield', category: 'security',
        short: 'Groups decide which APIs, tables and fields each user can read or write.',
    },
    {
        slug: 'single-sign', name: 'Single Sign-On', icon: 'fa-id-badge', category: 'security',
        short: 'Accept Google, Azure AD, AWS Cognito and Supabase Auth tokens, mapped to your own groups.',
    },
    {
        slug: 'secrets-management', name: 'Secrets Management', icon: 'fa-key', category: 'security',
        short: 'Keys and connection strings in encrypted secrets, one per environment.',
    },
    {
        slug: 'secure-sandbox', name: 'Sandboxes', icon: 'fa-box', category: 'security',
        short: 'Your code runs in Docker containers, apart from API Maker, with time limits.',
    },
    {
        slug: 'security', name: 'Security Features', icon: 'fa-shield-halved', category: 'security',
        short: 'Encrypted payloads and fields, allowed origins, and two-factor sign-in for the admin panel.',
    },

    // Database APIs
    {
        slug: 'auto-generated-apis-from-database', name: 'Auto Generated APIs', icon: 'fa-bolt', category: 'data',
        short: 'Connect a database and every table gets REST APIs: CRUD, queries, counts, distinct values and streams, in JSON, XML or YAML.',
    },
    {
        slug: 'schema-validation', name: 'Schema & Validation', icon: 'fa-list-check', category: 'data',
        short: 'Types, conversions, defaults, validations, unique keys, generated ids and field encryption on every write.',
    },
    {
        slug: 'deep-populate', name: 'Deep Populate', icon: 'fa-sitemap', category: 'data',
        short: 'Replace ids with their related rows, at any depth, with one query per level.',
    },
    {
        slug: 'find-and-join', name: 'Find and Join', icon: 'fa-code-merge', category: 'data',
        short: 'Filter a table on the fields of its related tables, in one request.',
    },
    {
        slug: 'master-save', name: 'Master Save', icon: 'fa-floppy-disk', category: 'data',
        short: 'Save a tree of related objects to several tables and databases in one call. A failure reverts it.',
    },

    // Performance
    {
        slug: 'automatic-caching', name: 'Automatic Caching', icon: 'fa-gauge-high', category: 'performance',
        short: 'Redis caching you switch on per table or API, reset by writes through API Maker. No caching code.',
    },
    {
        slug: 'sqlite-store', name: 'SQLite Store', icon: 'fa-feather', category: 'performance',
        short: 'API Maker keeps its own data in SQLite, inside itself: no MongoDB to install, less memory on small servers.',
    },

    // Your code
    {
        slug: 'custom-api', name: 'Custom APIs', icon: 'fa-code', category: 'code',
        short: 'Write a function in TypeScript, save it, and the API is live.',
    },
    {
        slug: 'typescript', name: 'TypeScript & Runtimes', icon: 'fa-laptop-code', category: 'code',
        short: 'Your code in TypeScript or JavaScript, on Node.js, Bun or Deno, with your npm packages and typed tables.',
    },
    {
        slug: 'hooks', name: 'Pre & Post Hooks', icon: 'fa-link', category: 'code',
        short: 'Run your code before and after any API, to check, change or stop a request.',
    },
    {
        slug: 'ssr-websites', name: 'SSR Websites', icon: 'fa-window-maximize', category: 'code',
        short: 'Websites in TSX rendered next to your data: routing, forms, sign-in, row rules, cache, UI libraries and templates.',
    },
    {
        slug: 'utility-classes', name: 'Utility Classes & Initializers', icon: 'fa-toolbox', category: 'code',
        short: 'Share code between all your APIs, and run setup code when a sandbox starts.',
    },
    {
        slug: 'inbuilt-system', name: 'System APIs', icon: 'fa-gears', category: 'code',
        short: 'Ready APIs for encryption, hashing, secrets, Redis, cache resets, validation, tokens and events.',
    },
    {
        slug: 'schedule', name: 'Schedulers', icon: 'fa-clock', category: 'code',
        short: 'Run code on intervals or cron expressions, once per cluster, with failover.',
    },
    {
        slug: 'events-management', name: 'Events & Listeners', icon: 'fa-bolt', category: 'code',
        short: 'Run your listeners after API calls, or emit events from any code, with loops stopped for you.',
    },
    {
        slug: 'websockets', name: 'WebSockets', icon: 'fa-tower-broadcast', category: 'code',
        short: 'Push live updates to web and mobile apps: subscribe to APIs, tables and your own events, with a condition.',
    },

    // Team & delivery
    {
        slug: 'git-deployment', name: 'Git Deployment', icon: 'fa-code-branch', category: 'team',
        short: 'Work on branches from API Maker, review pull requests, deploy with a Git pull.',
    },
    {
        slug: 'database-migrations', name: 'Database Migrations', icon: 'fa-right-left', category: 'team',
        short: 'Scripts in TypeScript that run once, in order, when a deployment brings them.',
    },
    {
        slug: 'inbuilt-testing', name: 'Testing Framework', icon: 'fa-vial', category: 'team',
        short: 'Test cases with mocks for your business logic, run in the sandbox.',
    },
    {
        slug: 'developer-tools', name: 'Team and Tools', icon: 'fa-screwdriver-wrench', category: 'team',
        short: 'A workspace per developer on one server, API testing, TypeScript interfaces, client code and your own editor.',
    },

    // Operations
    {
        slug: 'database-installer', name: 'Database Installer', icon: 'fa-database', category: 'operations',
        short: 'Install MongoDB, PostgreSQL, MySQL or MariaDB on your server in one click, with its instance.',
    },
    {
        slug: 'monitoring', name: 'Monitoring and Logs', icon: 'fa-chart-line', category: 'operations',
        short: 'The calls you choose to log, easy to find and to export, and the state of every server.',
    },

    // API Maker Enterprise (ENTERPRISE_ONLY in src/app/shared/editions.ts), in the groups of /enterprise
    {
        slug: 'ai-assistant', name: 'AI Assistant', icon: 'fa-comments', category: 'ai',
        short: 'A chat in the admin panel that reads your account, builds and tests what you ask, and asks before risky steps.',
    },
    {
        slug: 'ai-mcp-server', name: 'AI MCP Server', icon: 'fa-plug', category: 'ai',
        short: 'Claude, ChatGPT, Cursor, Lovable and Bolt work in your account, with the rights you choose and your yes before risky steps.',
    },
    {
        slug: 'ai-reporting', name: 'Health Check AI Reporting', icon: 'fa-heart-pulse', category: 'ai',
        short: 'Checks on the numbers of every API on your schedule, explained by OpenAI, Claude or Gemini, mailed when it matters.',
    },
    {
        slug: 'multi-tenant', name: 'Multi-Tenant', icon: 'fa-building', category: 'data',
        short: 'One set of APIs, a separate database for every customer, picked on each request.',
    },
    {
        slug: 'import-export', name: 'Import & Export', icon: 'fa-file-export', category: 'data',
        short: 'Any database out and in with its own program, compared with the database of now before a table changes.',
    },
    {
        slug: 'languages', name: '8 Languages', icon: 'fa-laptop-code', category: 'code',
        short: 'Python, PHP, C#, Go, Rust, Java and Kotlin beside TypeScript, each with the packages of its own registry.',
    },
    {
        slug: 'internationalization', name: 'Internationalization', icon: 'fa-language', category: 'code',
        short: 'Error messages in the language of each caller, from your own language packs.',
    },
    {
        slug: 'rate-limiting', name: 'Rate Limiting', icon: 'fa-gauge-high', category: 'security',
        short: 'Plans, quotas and blocks as rows of your own database, counted once for every server.',
    },
    {
        slug: 'automatic-backups', name: 'Automatic Backup', icon: 'fa-clock-rotate-left', category: 'operations',
        short: 'Encrypted backups on your schedule into S3, kept by your rules, restored table by table in one click.',
    },
    {
        slug: 'index-maker', name: 'Index Maker', icon: 'fa-magnifying-glass-chart', category: 'operations',
        short: 'Record the queries of your APIs, see which ones miss an index and create it.',
    },
];

export const FEATURES: FeatureLink[] = ALL.filter(feature => !isEnterpriseOnly(feature.slug));
export const ENTERPRISE_FEATURES: FeatureLink[] = ALL.filter(feature => isEnterpriseOnly(feature.slug));

export function findFeature(slug: string): FeatureLink | undefined {
    return ALL.find(feature => feature.slug === slug);
}
