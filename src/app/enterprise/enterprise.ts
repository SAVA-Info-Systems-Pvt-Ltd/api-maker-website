import { findFeature } from '../features/features';
import type { EnterpriseItem } from './enterprise.types';

// Its groups are in the small file which every page of a feature has
export { ENTERPRISE_CATEGORIES } from '../features/features';

/*
 * Everything API Maker Enterprise adds to the open source API Maker : the cards of /enterprise, in their order.
 *
 * What is here comes from the code of each edition : api_maker_be_rust/scripts/ce/be.manifest and fe.manifest name every part
 * the open source one does not have, and the two lists of pages of the admin panel
 * (src/app/modules/dashboard/am-welcome/page-registry.ts in each panel) say the same. Check there before adding a card, and take
 * its facts from the docs. A feature with a page of its own (ENTERPRISE_ONLY in src/app/shared/editions.ts) has its one line
 * from src/app/features/features.ts.
 */

const DOCS = 'https://docs.apimaker.dev/v4/docs';
const line = (slug: string): string => findFeature(slug)?.short ?? '';

export const ENTERPRISE_ITEMS: EnterpriseItem[] = [
    // AI
    {
        id: 'ai-assistant', name: 'AI Assistant', icon: 'fa-comments', category: 'ai',
        short: line('ai-assistant'),
        more: ['Plan, Ask or Build: you choose how far it goes by itself', 'Every change can be undone', 'A budget for each chat, day and month'],
        path: '/ai-assistant', videos: ['ai-assistant'], words: 'chat copilot agent generate code',
    },
    {
        id: 'ai-engineer', name: 'AI Engineer', icon: 'fa-user-gear', category: 'ai',
        short: 'Takes the tickets of your bug tracker or your sheet one at a time, fixes the code, tests the fix and writes the result on the ticket.',
        more: [
            'Jira, GitHub, GitLab, Azure DevOps, YouTrack, Google Sheets, Excel in SharePoint',
            'A person approves the fix, or it commits by itself once the tests pass',
            'On your branch, or on a branch for each ticket',
        ],
        words: 'tickets bugs issues jira youtrack fix',
    },
    {
        id: 'ai-mcp-server', name: 'AI MCP Server', icon: 'fa-plug', category: 'ai',
        short: line('ai-mcp-server'),
        more: ['One address for each account, with sign-in by OAuth', 'Look only, Builder, Operator or Everything', 'Every call is written down'],
        path: '/ai-mcp-server', videos: ['ai-mcp-server'], words: 'model context protocol claude chatgpt cursor codex connector',
    },
    {
        id: 'ai-reporting', name: 'Health Check AI Reporting', icon: 'fa-heart-pulse', category: 'ai',
        short: line('ai-reporting'),
        more: ['Your own limits are checked first, and cost no token', 'A mail every time, on problems, or only on critical ones', 'A second report watches the packages of your code'],
        path: '/ai-reporting', videos: ['health-check-ai-reporting'], words: 'alerts email monitoring latency errors',
    },
    {
        id: 'ai-integration', name: 'AI Integration', icon: 'fa-key', category: 'ai',
        short: 'The keys of your AI providers, sealed on the server, with the tokens and the cost of every call.',
        more: ['OpenAI, Anthropic, Google Gemini, xAI, Mistral AI, DeepSeek', 'Shared with your team, with a number of tokens a month for each'],
        docs: `${DOCS}/features/ai-integration.html`, words: 'openai anthropic claude gemini grok mistral deepseek llm api keys',
    },

    // Databases
    {
        id: 'sql-server', name: 'SQL Server', icon: 'fa-database', logo: 'sqlserver', category: 'data',
        short: 'REST APIs for every table of SQL Server and Azure SQL, over an encrypted connection.',
        more: ['The same APIs and the same queries as on the other databases', 'Schemas, hooks, groups and caching on it too'],
        path: '/rest-api/sql-server', words: 'mssql microsoft azure sql database',
    },
    {
        id: 'oracle', name: 'Oracle', icon: 'fa-database', logo: 'oracle', category: 'data',
        short: 'REST APIs for every table of Oracle, through its Instant Client.',
        more: ['The same APIs and the same queries as on the other databases', 'Schemas, hooks, groups and caching on it too'],
        path: '/rest-api/oracle', words: 'oracle database instant client',
    },
    {
        id: 'across-databases', name: 'Joins across servers', icon: 'fa-diagram-project', category: 'data',
        short: 'One call follows a relation from one instance to another, whatever their kinds: a state in Oracle and its country in MySQL.',
        more: ['Deep populate, at any depth', 'Find and join: filter on a table of another server', 'Virtual fields: the orders of a customer, from another server'],
        docs: `${DOCS}/apis-all/query-params/deep.html`, words: 'join cross database instance deep populate federation',
    },
    {
        id: 'multi-tenant', name: 'Multi-Tenant', icon: 'fa-building', category: 'data',
        short: line('multi-tenant'),
        more: ['The tenants are rows of a table of yours', 'A pool and a cache for each one', 'A new customer needs no restart and no deployment'],
        path: '/multi-tenant', videos: ['multi-tenant'], words: 'saas tenant customer isolation',
    },
    {
        id: 'import-export', name: 'Import & Export', icon: 'fa-file-export', category: 'data',
        short: line('import-export'),
        more: ['pg_dump, mysqldump, mongodump, SqlPackage, Data Pump, in the right version', 'Replace, merge, keep or remove: you choose for each table'],
        path: '/import-export', videos: ['import-export'], words: 'dump restore copy migrate database',
    },
    {
        id: 'clone-database', name: 'Clone a Database', icon: 'fa-clone', category: 'data',
        short: 'A new database from one you have, on the same server: to try a migration on real data, or to give a tester a copy.',
        more: ['With its keys, indexes, views, routines and triggers', 'Compared with its source at the end, table by table'],
        docs: `${DOCS}/features/clone-database.html`, words: 'copy duplicate database staging',
    },
    {
        id: 'database-masking', name: 'Database Name Masking', icon: 'fa-user-secret', category: 'data',
        short: 'One database name in the code, and another database behind it for each developer.',
        more: ['Every API, hook and migration follows the mask', 'Git keeps the name of the project'],
        docs: `${DOCS}/features/team-work.html#mask-database-names`, videos: ['database-name-masking'], words: 'mask developer staging name',
    },

    // Languages & code
    {
        id: 'languages', name: '8 Languages', icon: 'fa-laptop-code', category: 'code',
        short: line('languages'),
        more: ['The same g in each one: the request, your databases, the cache', 'One API in Python, the next in TypeScript, a scheduler in Go'],
        path: '/languages', videos: ['eight-languages', 'native-languages-panel', 'native-languages'], words: 'python php csharp .net go golang rust java kotlin',
    },
    {
        id: 'debugger', name: 'Debugger', icon: 'fa-bug', category: 'code',
        short: 'Stop your code on a line, in every language, and look inside. The admin panel is the debugger, with nothing to install.',
        more: ['Conditions, logpoints, watch, call stack', 'In the sandboxes and on the native process', 'No debug port open on the network'],
        docs: `${DOCS}/features/debugging.html`, videos: ['debugging', 'debugging-every-language'], words: 'breakpoint step debug',
    },
    {
        id: 'ide', name: 'IDE', icon: 'fa-file-code', category: 'code',
        short: 'Every file of your account in one editor: tabs, search in all of them, go to definition, and the debugger.',
        more: ['Who wrote each line, and the history of each file', 'Opens from the dashboard, or from any code editor'],
        docs: `${DOCS}/features/ide.html`, videos: ['ide'], words: 'editor code search git blame vs code',
    },
    {
        id: 'internationalization', name: 'Internationalization', icon: 'fa-language', category: 'code',
        short: line('internationalization'),
        more: ['Validation messages, system errors and your own errors', 'One header picks the language'],
        path: '/internationalization', videos: ['translated-error-messages'], words: 'i18n translation language errors',
    },

    // Team & delivery
    {
        id: 'cicd', name: 'CI/CD Deployment', icon: 'fa-gears', category: 'team',
        short: 'Pipelines which build your Git repositories and deploy what they make. Most stages need no script.',
        more: [
            'Build, copy files, call a URL, email, restart a container, pull the project',
            'Started by you, a push, a new commit, a schedule or AI',
            'A stage can wait for the yes of a person',
        ],
        docs: `${DOCS}/features/cicd-deployment.html`, words: 'pipeline continuous deployment github actions jenkins build webhook',
    },
    {
        id: 'repositories', name: 'More Git repositories', icon: 'fa-code-branch', category: 'team',
        short: 'Your other code beside the project: attach its repositories, work on them in the IDE, commit and push from the Git page.',
        more: ['Each one stays apart from the project of the account', 'A pipeline can build and deploy it'],
        words: 'git repository monorepo frontend attach',
    },
    {
        id: 'swagger', name: 'Swagger docs', icon: 'fa-book-open', category: 'team',
        short: 'An OpenAPI document for each API user, with only the APIs it may call, and a page to read and try them.',
        more: ['Give its address to the team or the partner who calls you', 'A new token stops the old address'],
        docs: `${DOCS}/features/developer-tools.html#swagger-docs-per-api-user`, words: 'openapi swagger documentation',
    },

    // Limits & security
    {
        id: 'rate-limiting', name: 'Rate Limiting', icon: 'fa-gauge-high', category: 'security',
        short: line('rate-limiting'),
        more: ['Per end user, API user, tenant, address, header or field', '429 with Retry-After, and the rule in words', 'Limits from your own code too'],
        path: '/rate-limiting', videos: ['rate-limiting'], words: 'quota throttle plan 429 block ip',
    },
    {
        id: 'vulnerabilities', name: 'Vulnerability audits', icon: 'fa-shield-halved', category: 'security',
        short: 'The known vulnerabilities of every package your code uses, with the version that clears each one.',
        more: ['npm, PyPI, Packagist, NuGet, Go, crates.io, Maven', 'Move a package to a safe version from the page', 'Check any version before you use it'],
        docs: `${DOCS}/features/security-features.html#vulnerabilities`, videos: ['vulnerability-tools'], words: 'cve audit packages advisory security npm audit',
    },
    {
        id: 'outgoing-email', name: 'Outgoing Email (SMTP)', icon: 'fa-envelope', category: 'security',
        short: 'Your mail server, for the codes people sign in to the panel with, the alerts, the reports and the pipelines.',
        more: ['One server for the installation, or one for each admin', 'A test mail shows what the server answered'],
        docs: `${DOCS}/features/outgoing-email.html`, words: 'smtp mail two factor otp sign-in code',
    },

    // Operations
    {
        id: 'web-server', name: 'Built-in web server', icon: 'fa-certificate', category: 'operations',
        short: 'HTTPS by API Maker itself, with certificates from Let\'s Encrypt which renew by themselves. Nothing in front.',
        more: ['On Linux, the kernel does the encryption', 'Every server of the installation shares the certificates'],
        docs: `${DOCS}/features/built-in-web-server.html`, videos: ['built-in-web-server'], words: 'https tls ssl certificate lets encrypt caddy nginx domain',
    },
    {
        id: 'reverse-proxy', name: 'Reverse Proxy', icon: 'fa-shuffle', category: 'operations',
        short: 'Other programs, folders of files and redirects behind the same web server, with the rules of a Caddyfile.',
        more: ['Paste a Caddyfile: it becomes sites', 'Redirects, rewrites, headers, error pages, compression'],
        docs: `${DOCS}/features/reverse-proxy.html`, words: 'caddyfile caddy nginx proxy static site redirect',
    },
    {
        id: 'analytics', name: 'Analytics', icon: 'fa-chart-line', category: 'operations',
        short: 'Every call of every API counted: errors, latency, the busiest and the slowest, live.',
        more: ['Percentiles and Apdex, with nothing to install', 'What each server holds in memory and on disk', 'An AI report on the numbers on screen'],
        docs: `${DOCS}/logs/logs-and-dashboards.html#analytics`, videos: ['analytics-and-monitoring'], words: 'metrics monitoring observability p95 apdex dashboard grafana',
    },
    {
        id: 'automatic-backups', name: 'Automatic Backup', icon: 'fa-clock-rotate-left', category: 'operations',
        short: line('automatic-backups'),
        more: ['Amazon S3, Cloudflare R2, Backblaze B2, MinIO and more', 'Compared with the database of now before a table goes back'],
        path: '/automatic-backups', videos: ['automatic-backup'], words: 'backup restore s3 disaster recovery schedule',
    },
    {
        id: 'index-maker', name: 'Index Maker', icon: 'fa-magnifying-glass-chart', category: 'operations',
        short: line('index-maker'),
        more: ['Your database says it itself, with explain', 'By hand, or by itself within your limits', 'Every environment gets the index on its next deploy'],
        path: '/index-maker', videos: ['index-maker', 'automatic-indexes'], words: 'slow query index performance explain',
    },
];

export function findEnterpriseItem(id: string): EnterpriseItem | undefined {
    return ENTERPRISE_ITEMS.find(item => item.id === id);
}
