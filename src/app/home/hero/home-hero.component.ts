// Hidden for now, with the board of the 31 tools in home-hero.component.html : the commented imports
// import { ChangeDetectionStrategy, Component, ElementRef, ViewChild, ViewEncapsulation, inject, signal } from '@angular/core';
import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { RouterLink } from '@angular/router';
// import { AnalyticsService } from '../../shared/analytics.service';
// import { ENTERPRISE, ENTERPRISE_LINE, OPEN_SOURCE, PACKAGES, listWords } from '../../shared/editions';
import { GITHUB, OPEN_SOURCE, PACKAGES } from '../../shared/editions';
import { prefersReducedMotion } from '../../shared/canvas-loop';
// import { VideoNavService, videoLinkState, warmVideo } from '../../videos/video-nav';
// import type { VideoEntry } from '../../videos/videos.types';
// import { V_AI_ASSISTANT } from '../../videos/data/videos/ai-assistant';
// import { V_AI_MCP_SERVER } from '../../videos/data/videos/ai-mcp-server';
// import { V_ANALYTICS_AND_MONITORING } from '../../videos/data/videos/analytics-and-monitoring';
// import { V_API_TESTING } from '../../videos/data/videos/api-testing';
// import { V_AUTHORIZATION_BASICS } from '../../videos/data/videos/authorization-basics';
// import { V_AUTOMATIC_BACKUP } from '../../videos/data/videos/automatic-backup';
// import { V_AUTOMATIC_CACHING } from '../../videos/data/videos/automatic-caching';
// import { V_AUTOMATIC_INDEXES } from '../../videos/data/videos/automatic-indexes';
// import { V_BUILT_IN_WEB_SERVER } from '../../videos/data/videos/built-in-web-server';
// import { V_CUSTOM_API_STANDARDS } from '../../videos/data/videos/custom-api-standards';
// import { V_DATABASE_MIGRATIONS } from '../../videos/data/videos/database-migrations';
// import { V_DEBUGGING_EVERY_LANGUAGE } from '../../videos/data/videos/debugging-every-language';
// import { V_DEVELOPER_TOOLS } from '../../videos/data/videos/developer-tools';
// import { V_EIGHT_LANGUAGES } from '../../videos/data/videos/eight-languages';
// import { V_GENERATED_APIS_TOUR } from '../../videos/data/videos/generated-apis-tour';
// import { V_GIT_INTEGRATION } from '../../videos/data/videos/git-integration';
// import { V_HEALTH_CHECK_AI_REPORTING } from '../../videos/data/videos/health-check-ai-reporting';
// import { V_IDE } from '../../videos/data/videos/ide';
// import { V_IMPORT_EXPORT } from '../../videos/data/videos/import-export';
// import { V_LAUNCHPAD_LOCAL_MODE } from '../../videos/data/videos/launchpad-local-mode';
// import { V_MULTI_TENANT } from '../../videos/data/videos/multi-tenant';
// import { V_SANDBOXES_AND_RUNTIMES } from '../../videos/data/videos/sandboxes-and-runtimes';
// import { V_SECURITY_CODE_SCAN } from '../../videos/data/videos/security-code-scan';
// import { V_RATE_LIMITING } from '../../videos/data/videos/rate-limiting';
// import { V_SECURITY_FEATURES } from '../../videos/data/videos/security-features';
// import { V_SSR_FIRST_STEPS } from '../../videos/data/videos/ssr-first-steps';
// import { V_TEST_CASES } from '../../videos/data/videos/test-cases';
// import { V_VULNERABILITY_TOOLS } from '../../videos/data/videos/vulnerability-tools';
// import { V_WEBSOCKETS } from '../../videos/data/videos/websockets';
// import { HomeTourComponent } from './home-tour.component';
// import { TOUR } from './home-tour.data';

/*
 * The hero of the home page : API Maker as the backend tools it brings together, in one engine.
 * Each tool is a real part of the product with its own feature page, and names the thing it replaces : the code you would
 * write, the product you would buy or the script you would keep. The list is the product summary of
 * api_maker_features_for_ai.md (at the root of API_Maker_Full) : keep both true together.
 * The order and the five sections are the ones of tools_arrangement.csv (at the root of API_Maker_Full) : Development 9,
 * Testing 6, Deployment 5, Security 6, Maintenance 5. On a wide page three columns : Development, then Testing above
 * Deployment, then Security above Maintenance.
 * The tools marked On server in that file work right on your servers, from DEV to PROD (the switch of servers of the
 * tour) : each carries an "On server" badge, and the line above the bands can light them up, the others dimmed.
 * The tools which mail you when something changes (Health Observer, Vulnerability Observer) carry a bell after their name.
 * API Maker is open source. The few tools which are part of API Maker Enterprise only carry a quiet badge, with no count and no
 * list of them : a reader must never feel that only some things are open (src/app/shared/editions.ts). The words of a tool
 * are true for the open source API Maker ; what Enterprise adds to it is in its tooltip.
 *
 * On a tablet or a computer the card of the tools first shows the tour (home-tour.component.ts) : a 6-minute video of
 * 30 of these tools on the real admin panel (all but Rate Limiter, added after it), in these five sections and words (api_maker_video_work_rust/videos/
 * 1_product_animation, whose web.ts writes home-tour.data.ts), which plays by itself and gives its place to the list when
 * it ends. The switch of the card goes from one to the other.
 * Each tool of the list has a small rail of videos at the right of its words : its moment in the tour (a tablet or a
 * computer : the CSS hides the tour below 768 px, so nothing of it loads on a phone), and its own video on /videos, which
 * plays on arrival.
 */

// Hidden for now, with the board of the 31 tools in home-hero.component.html : the tools
// interface HeroTool {
//     name: string;
//     text: string;       // what it does, a few words
//     replaces: string;   // what it replaces, shown crossed out
//     title: string;      // the tooltip : the facts behind the words
//     icon: string;       // Font Awesome 6 class
//     link: string;       // its feature page
//     onServer?: boolean; // works right on your servers, DEV to PROD (column On server of tools_arrangement.csv)
//     video?: VideoEntry; // its own video, on /videos
//     notifies?: boolean; // mails you when something changes : a bell after its name
//     enterprise?: boolean; // part of API Maker Enterprise only (src/app/shared/editions.ts) : a quiet badge after its name
// }

// interface HeroBand {
//     key: 'development' | 'testing' | 'deployment' | 'security' | 'maintenance';
//     name: string;
//     text: string;
//     icon: string;
//     tools: HeroTool[];
// }

// const BANDS: HeroBand[] = [
//     {
//         key: 'development', name: 'Development', text: 'APIs without the plumbing', icon: 'fa-cubes',
//         tools: [
//             {
//                 name: 'API Generator', text: '~30 REST APIs per table, and Supabase\'s APIs', replaces: 'hand-written CRUD',
//                 title: '17 operations per MongoDB collection and 14 per SQL table, with filters, joins, deep populate, master save '
//                     + 'and streams, on PostgreSQL, MySQL, MariaDB and MongoDB. On PostgreSQL, Supabase\'s REST, Auth, Storage and '
//                     + 'Realtime too. TiDB and Percona connect as MySQL. Enterprise adds SQL Server and Oracle',
//                 icon: 'fa-bolt', link: '/auto-generated-apis-from-database', video: V_GENERATED_APIS_TOUR,
//             },
//             {
//                 name: 'Function Runtime', text: 'Your logic in TypeScript, live on save', replaces: 'extra microservices',
//                 title: 'Custom APIs and pre and post hooks in TypeScript or JavaScript, with the packages you add. Enterprise adds '
//                     + 'Python, PHP, C#, Go, Rust, Java and Kotlin',
//                 icon: 'fa-code', link: '/custom-api', video: V_EIGHT_LANGUAGES,
//             },
//             {
//                 name: 'Code Standards & ORM', text: 'Typed g.sys.db calls, validated input, one shape for every API',
//                 replaces: 'Prisma or TypeORM, and each developer\'s own style',
//                 title: 'g.sys.db calls every generated and schema API of your databases from your code, with joins, deep populate '
//                     + 'and master save, and no models to keep in sync. One answer envelope for every API, request schemas that '
//                     + 'validate and clean input without code, standard errors and typed tables, so any '
//                     + 'developer, or your AI, can pick up any API',
//                 icon: 'fa-diagram-project', link: '/custom-api', video: V_CUSTOM_API_STANDARDS,
//             },
//             {
//                 name: 'Realtime & Jobs Engine', text: 'WebSockets, events and cron schedulers, once per cluster with failover',
//                 replaces: 'socket servers and cron boxes',
//                 title: 'Push live updates to web and mobile apps, run listeners after API calls, and run schedulers on intervals or '
//                     + 'cron, once per cluster, with failover',
//                 icon: 'fa-tower-broadcast', link: '/websockets', onServer: true, video: V_WEBSOCKETS,
//             },
//             {
//                 name: 'SSR Website Builder', text: 'TSX pages rendered next to your data', replaces: 'a separate Next.js app',
//                 title: 'Websites from templates, pages in TSX whose loaders read your tables on the server. Sign-in, page cache, '
//                     + 'SEO tags and sitemap built in, live on save',
//                 icon: 'fa-globe', link: '/ssr-websites', video: V_SSR_FIRST_STEPS,
//             },
//             {
//                 name: 'Multi-Tenant & Microservices', text: 'A database per tenant and an account per service, all in one installation',
//                 replaces: 'tenant_id filters and a stack per service',
//                 title: 'Each customer gets its own database. Schemas, hooks, permissions and code are defined once and apply to '
//                     + 'every tenant. Move a tenant any time. For microservices, each service is an admin account of the same '
//                     + 'installation, with its own APIs, database, code, secrets and Git repository, and one sign-in for all',
//                 icon: 'fa-building-user', link: '/multi-tenant', video: V_MULTI_TENANT, enterprise: true,
//             },
//             {
//                 name: 'API Docs Generator', text: 'Swagger per API user, typed clients', replaces: 'hand-kept API docs',
//                 title: 'An OpenAPI 3.0 document for each API user, with only the APIs it may call. TypeScript interfaces from your '
//                     + 'schemas, and client code in 21 languages',
//                 icon: 'fa-book-open', link: '/developer-tools', video: V_DEVELOPER_TOOLS, enterprise: true,
//             },
//             {
//                 name: 'Cache Manager', text: 'Caches table data in Redis, fresh after every write', replaces: 'a hand-made cache layer',
//                 title: 'Switch caching on per table or per API. API Maker keeps the rows your APIs read in Redis and answers repeat reads '
//                     + 'from there. Every insert, update or delete through API Maker clears that table\'s cache, so no stale data',
//                 icon: 'fa-bolt-lightning', link: '/automatic-caching', video: V_AUTOMATIC_CACHING,
//             },
//             {
//                 name: 'Migration Manager', text: 'Recorded changes, run in order everywhere', replaces: 'Flyway or Liquibase',
//                 title: 'Schema and data changes are recorded as migration scripts and run once, in order, on every environment '
//                     + 'and server',
//                 icon: 'fa-layer-group', link: '/database-migrations', video: V_DATABASE_MIGRATIONS,
//             },
//         ],
//     },
//     {
//         key: 'testing', name: 'Testing', text: 'Try every change before it ships', icon: 'fa-flask',
//         tools: [
//             {
//                 name: 'Test Runner', text: 'Test cases with mocks and coverage', replaces: 'a separate test harness',
//                 title: 'Test cases for your business logic, with mocks of the database and system APIs, and code coverage',
//                 icon: 'fa-vial-circle-check', link: '/inbuilt-testing', video: V_TEST_CASES,
//             },
//             {
//                 name: 'API Testing UI', text: 'Tries every API, with the logs of your code', replaces: 'Postman or Insomnia',
//                 title: 'Every API of your account in one place : pick an API, get a sample payload, set the headers and tokens, send '
//                     + 'it and read the answer, with the logs of your code. Save a request as a state, and copy it as client code in '
//                     + '21 languages. Enterprise adds every database call of the run',
//                 icon: 'fa-paper-plane', link: '/developer-tools', onServer: true, video: V_API_TESTING,
//             },
//             {
//                 name: 'Debugger', text: 'Breakpoints in the panel, all 8 languages', replaces: 'print-line debugging', enterprise: true,
//                 title: 'Click the margin of the code editor to set a breakpoint, send a request, and step through TypeScript, Python, '
//                     + 'PHP, C#, Go, Rust, Java or Kotlin in the admin panel, with variables, call stack and console',
//                 icon: 'fa-bug', link: '/developer-tools', onServer: true, video: V_DEBUGGING_EVERY_LANGUAGE,
//             },
//             {
//                 name: 'Cloud IDE', text: 'Code, Git and a workspace per developer, in the browser', replaces: 'local dev setups',
//                 title: 'An IDE in the admin panel with a file tree, tabs and go to definition, Git blame and file history. Each '
//                     + 'developer gets a workspace with their own secrets and branch, or syncs their own editor with the local client',
//                 icon: 'fa-laptop-code', link: '/developer-tools', onServer: true, video: V_IDE, enterprise: true,
//             },
//             {
//                 name: 'AI Assistant', text: 'A chat in the panel that builds and tests', replaces: 'copy-paste from a chatbot',
//                 title: 'A chat inside the admin panel. It reads your tables, APIs and logs, writes custom APIs, hooks, schemas and '
//                     + 'SSR websites, tries new code in the sandbox and tests it. Risky steps wait for your yes, every change can be '
//                     + 'undone, and it never touches your secrets. It uses the key of your own AI provider, with a budget',
//                 icon: 'fa-comments', link: '/ai-assistant', onServer: true, video: V_AI_ASSISTANT, enterprise: true,
//             },
//             {
//                 name: 'AI MCP Server', text: 'Claude, ChatGPT and Cursor work in your account', replaces: 'a hand-built MCP server',
//                 title: 'Claude, ChatGPT, Cursor, Lovable, Bolt and any app which speaks MCP sign in with your account and work in it. '
//                     + 'You choose what they may do, risky steps wait for your yes, every change to items can be undone, every call '
//                     + 'is written down, and secrets are never sent',
//                 icon: 'fa-plug', link: '/ai-mcp-server', onServer: true, video: V_AI_MCP_SERVER, enterprise: true,
//             },
//         ],
//     },
//     {
//         key: 'deployment', name: 'Deployment', text: 'From one computer to a cluster', icon: 'fa-cloud-arrow-up',
//         tools: [
//             {
//                 name: 'Launchpad', text: 'Installs, updates and runs API Maker, on your computer or your server',
//                 replaces: 'servers set up by hand',
//                 title: 'A free desktop app for macOS, Windows and Linux. It runs API Maker with Redis and your databases on your '
//                     + 'computer, and in cloud mode installs it on your Ubuntu server over SSH. It moves a Supabase project to API Maker, '
//                     + 'and back',
//                 icon: 'fa-rocket', link: '/download', video: V_LAUNCHPAD_LOCAL_MODE,
//             },
//             {
//                 name: 'Deploy Pipeline', text: 'Git branches, pulls, migrations, hooks for your CI', replaces: 'CI/CD scripts',
//                 title: 'Work on branches from the admin panel, commit, push, and deploy with a pull. Your Git host or your CI calls a '
//                     + 'deployment hook, which pulls the project into the server. Migrations run once, in order. Enterprise adds '
//                     + 'pipelines from DEV to PROD',
//                 icon: 'fa-code-branch', link: '/git-deployment', video: V_GIT_INTEGRATION,
//             },
//             {
//                 name: 'Import & Export', text: 'Tables in one file, see the changes first', replaces: 'dump scripts',
//                 title: 'Export tables into one .zip with a manifest, import it elsewhere, see each table beside the one there now, '
//                     + 'then replace, merge or keep each table. Gigabytes both ways',
//                 icon: 'fa-right-left', link: '/import-export', onServer: true, video: V_IMPORT_EXPORT, enterprise: true,
//             },
//             {
//                 name: 'Built-in SSL & Proxy', text: 'Let\'s Encrypt HTTPS, kernel TLS, reverse proxy', replaces: 'Nginx or Caddy in front',
//                 title: 'API Maker terminates TLS itself : Let\'s Encrypt certificates issued and renewed over ACME, shared by every '
//                     + 'server, and kernel TLS (kTLS) on Linux. Its reverse proxy serves static sites, SSR websites and upstream apps '
//                     + 'with health checks and WebSockets, and load-balances connections across servers with PROXY protocol v2. '
//                     + 'Nothing is added to the path of an API call',
//                 icon: 'fa-certificate', link: '/videos/built-in-web-server', onServer: true, video: V_BUILT_IN_WEB_SERVER, enterprise: true,
//             },
//             {
//                 // The analytics dashboard of the admin panel
//                 name: 'Health Analyzer', text: 'Calls, errors and p95 per API and per server, live', replaces: 'Grafana and Prometheus',
//                 title: 'The analytics dashboard counts every call of every API after its response, with nothing to install : RED '
//                     + 'numbers, percentiles and Apdex per API and per server, an error followed down to the request that caused it, '
//                     + 'and your servers live, with memory, disk, Docker and process logs',
//                 icon: 'fa-chart-line', link: '/monitoring', onServer: true, video: V_ANALYTICS_AND_MONITORING, enterprise: true,
//             },
//         ],
//     },
//     {
//         key: 'security', name: 'Security', text: 'Every API and every line', icon: 'fa-shield-halved',
//         tools: [
//             {
//                 name: 'Vulnerability Analyzer', text: 'Finds data leaks in your code, fixes in one click', replaces: 'manual security reviews',
//                 title: 'The APIs Security Report checks the code you and your AI write for places where a person can read rows '
//                     + 'that are not theirs. Many findings are fixed in one click',
//                 icon: 'fa-bug-slash', link: '/api-security-report', onServer: true, video: V_SECURITY_CODE_SCAN,
//             },
//             {
//                 name: 'Authorization', text: 'Tokens, groups and field rules, plus SSO', replaces: 'a custom auth layer',
//                 title: 'Every API needs a token unless you make it public. Groups decide which APIs, tables and fields each user can '
//                     + 'read or write. Google, Azure AD, AWS Cognito and Supabase Auth sign-in',
//                 icon: 'fa-user-shield', link: '/access-management', video: V_AUTHORIZATION_BASICS,
//             },
//             {
//                 name: 'Rate Limiter', text: 'Plans, quotas and blocks, from your own database', replaces: 'an API gateway',
//                 title: 'Limit how often each user, API user, tenant, header or IP calls your APIs. Plans and blocks are rows of your '
//                     + 'own database and change live on every server. Each server counts in its memory, so no call waits',
//                 icon: 'fa-gauge-high', link: '/rate-limiting', onServer: true, video: V_RATE_LIMITING, enterprise: true,
//             },
//             {
//                 name: 'Security Shield', text: 'Encrypted payloads, allowed origins, 2FA', replaces: 'a hardening checklist',
//                 title: 'Encrypted request and response payloads, allowed origins and two-factor sign-in for the admin panel. '
//                     + 'Enterprise adds audits of your packages',
//                 icon: 'fa-lock', link: '/security', video: V_SECURITY_FEATURES,
//             },
//             {
//                 name: 'Secrets Vault', text: 'Encrypted keys, one set per environment', replaces: 'a secrets manager',
//                 title: 'API keys and connection strings in encrypted secrets, one per environment. Secrets never go to Git',
//                 icon: 'fa-key', link: '/secrets-management', onServer: true,
//             },
//             {
//                 name: 'Code Sandboxes', text: 'Your code isolated, with time limits', replaces: 'container plumbing',
//                 title: 'Your code runs in Docker containers, apart from API Maker, with time limits. More sandboxes start while '
//                     + 'there is work',
//                 icon: 'fa-box', link: '/secure-sandbox', onServer: true, video: V_SANDBOXES_AND_RUNTIMES,
//             },
//         ],
//     },
//     {
//         key: 'maintenance', name: 'Maintenance', text: 'Watched, tuned and backed up', icon: 'fa-screwdriver-wrench',
//         tools: [
//             {
//                 name: 'Health Observer', text: 'Errors and p95 per API, AI reports by mail', replaces: 'APM dashboards',
//                 title: 'Calls, errors and p95 per API and per server, health alerts and searchable logs. OpenAI, Claude or Gemini '
//                     + 'explain the numbers, and a mail comes when it matters',
//                 icon: 'fa-heart-pulse', link: '/ai-reporting', onServer: true, notifies: true, video: V_HEALTH_CHECK_AI_REPORTING, enterprise: true,
//             },
//             {
//                 name: 'Auto Indexer', text: 'Finds slow queries, creates the index', replaces: 'DBA query tuning',
//                 title: 'Index Maker records the queries of your APIs, asks the database which ones use no index, creates the index '
//                     + 'and writes it into a migration, so every environment gets it',
//                 icon: 'fa-wand-magic-sparkles', link: '/index-maker', onServer: true, video: V_AUTOMATIC_INDEXES, enterprise: true,
//             },
//             {
//                 name: 'Backup Manager', text: 'Encrypted backups to S3, restore in one click', replaces: 'backup scripts',
//                 title: 'Encrypted backups on your schedule into S3, kept by your rules, restored table by table in one click',
//                 icon: 'fa-clock-rotate-left', link: '/automatic-backups', onServer: true, video: V_AUTOMATIC_BACKUP, enterprise: true,
//             },
//             {
//                 name: 'Database Cloner', text: 'Copies a database under a new name', replaces: 'dump and restore by hand',
//                 title: 'Clone a whole database under a new name on every engine, with keys and counters, the built-in way of the '
//                     + 'database when it has one, and progress in the panel',
//                 icon: 'fa-clone', link: '/import-export', onServer: true, enterprise: true,
//             },
//             {
//                 name: 'Vulnerability Observer', text: 'Watches your packages, mails you when one turns vulnerable', replaces: 'a dependency scanner',
//                 title: 'Checks the packages of your sandboxes, in every language, for known vulnerabilities. A Vulnerability Report '
//                     + 'mails you only when something changed : a package becomes vulnerable, an advisory is added, a fix is out. '
//                     + 'Move a package to a safe version in one click',
//                 icon: 'fa-satellite-dish', link: '/security', onServer: true, notifies: true, video: V_VULNERABILITY_TOOLS, enterprise: true,
//             },
//         ],
//     },
// ];

// // The bands of each column of a wide page, in reading order
// const COLUMNS: HeroBand['key'][][] = [['development'], ['testing', 'deployment'], ['security', 'maintenance']];

// // Where each tool starts in the tour, by its name (the tour uses the names of this list) ; the jump of the tool shows it
// // as m:ss
// const TOUR_AT = new Map(TOUR.tools.map(tool => [tool.name, tool.start]));
// const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

// // Its moment in the tour : none for a tool the tour does not show
// const momentsOf = (tool: HeroTool) => {
//     const at = TOUR_AT.get(tool.name);
//     return at === undefined ? [] : [{ name: tool.name, at, clock: clock(at) }];
// };

// // The tools named under the title, by their name in the list : each one links to its page, with the colour of its section
// const CHIPS = ['API Generator', 'Function Runtime', 'Realtime & Jobs Engine', 'Vulnerability Analyzer', 'SSR Website Builder', 'Test Runner'];

@Component({
    selector: 'app-home-hero',
    standalone: true,
    imports: [RouterLink], // HomeTourComponent too, with the board of the tools
    templateUrl: './home-hero.component.html',
    styleUrl: './home-hero.component.scss',
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeHeroComponent {

    // Hidden for now, with the board of the 31 tools in home-hero.component.html : their data

    // // Each tool gets its place in the whole list (the delay of its animation), its moments in the tour and its own video
    // readonly bands = BANDS.map((band, b) => ({
        // ...band,
        // tools: band.tools.map((tool, t) => ({
            // ...tool,
            // index: BANDS.slice(0, b).reduce((sum, x) => sum + x.tools.length, 0) + t,
            // moments: momentsOf(tool),
            // film: tool.video && { slug: tool.video.slug, path: `/videos/${tool.video.slug}`, title: tool.video.title, length: clock(tool.video.seconds) },
        // })),
    // }));

    // // A video of a tool plays as soon as its page is there
    // readonly videoState = videoLinkState();
    // // The video page being opened : its link turns its icon while it loads
    // readonly nav = inject(VideoNavService);

    // // The columns of a wide page, ten tools each. Below 992 px the bands simply follow one another in their order
    // readonly columns = COLUMNS.map(keys => keys.map(key => this.bands.find(band => band.key === key)!));

    // readonly tourLength = clock(TOUR.seconds);

    // // What the card of the tools shows on a tablet or a computer : the tour first, the list once it ended
    // readonly mode = signal<'tour' | 'tools'>('tour');

    // @ViewChild(HomeTourComponent) private tour?: HomeTourComponent;
    // @ViewChild('board') private board?: ElementRef<HTMLElement>;

    // private readonly analytics = inject(AnalyticsService);

    // readonly toolCount = BANDS.reduce((sum, band) => sum + band.tools.length, 0);
    // readonly enterpriseLine = ENTERPRISE_LINE;
    readonly githubUrl: string = GITHUB.engine;
    readonly license = OPEN_SOURCE.license;
    readonly licenseName = OPEN_SOURCE.licenseName;
    // The line that changes in an app which came from Supabase
    readonly clientPackage = PACKAGES.client;

    // // The tools which work right on your servers, and whether the list lights them up (the others dimmed)
    // readonly serverCount = BANDS.reduce((sum, band) => sum + band.tools.filter(tool => tool.onServer).length, 0);
    // readonly serverOnly = signal(false);

    // readonly databases = OPEN_SOURCE.databases;
    // readonly moreDatabases = ENTERPRISE.databases.length;
    // readonly enterpriseDatabases = `${ENTERPRISE.name} adds ${listWords(ENTERPRISE.databases)}`;

    // // Under the title : a few tools, then the count of the others
    // readonly chips = CHIPS.map(name => {
        // const band = BANDS.find(item => item.tools.some(tool => tool.name === name))!;
        // const tool = band.tools.find(item => item.name === name)!;
        // return { name, band: band.key, link: tool.link, text: tool.text };
    // });
    // readonly moreTools = this.toolCount - CHIPS.length;

    scrollToTop() {
        document.body.scrollTop = document.documentElement.scrollTop = 0;
    }

    // showTour(): void {
        // if (this.mode() === 'tour') return;
        // this.mode.set('tour');
        // this.bringCardIntoView();
    // }

    // showTools(): void {
        // if (this.mode() === 'tools') return;
        // this.mode.set('tools');
        // this.analytics.event('tour_show_list', { cta_location: 'hero' });
    // }

    // toggleServerOnly(): void {
        // this.serverOnly.update(on => !on);
    // }

    // // The tour ended : the list takes its place
    // onTourEnded(): void {
        // this.mode.set('tools');
    // }

    // // A finger or the mouse is down on the video of a tool : its page and its details load before the click
    // warm(slug: string): void {
        // warmVideo(slug);
    // }

    // // The jump of a tool of the list : the tour, from where that tool starts, with its sound
    // watch(seconds: number): void {
        // this.mode.set('tour');
        // this.bringCardIntoView();
        // // The player is shown again first
        // setTimeout(() => this.tour?.playAt(seconds));
    // }

    // // The list is long on a tablet : back to the top of the card for the tour
    // private bringCardIntoView(): void {
        // const card = this.board?.nativeElement;
        // if (!card) return;
        // const top = card.getBoundingClientRect().top;
        // if (top < 70 || top > window.innerHeight * 0.6) {
            // window.scrollTo({ top: top + window.scrollY - 90, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
        // }
    // }

    // // The button after the tools under the title : the list of all the tools, at the top of its card
    // seeAllTools(): void {
        // this.showTools();
        // const card = this.board?.nativeElement;
        // if (!card) return;
        // window.scrollTo({ top: card.getBoundingClientRect().top + window.scrollY - 90, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    // }

    // In-page link : smooth scroll below the floating navbar, or plain anchor jump before the app is ready
    scrollToSection(event: Event, id: string) {
        const target = document.getElementById(id);
        if (!target) return;
        event.preventDefault();
        const navbarOffset = 80;
        const top = target.getBoundingClientRect().top + window.scrollY - navbarOffset;
        window.scrollTo({ top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    }
}
