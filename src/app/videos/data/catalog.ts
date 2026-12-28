// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
// The whole catalog, for the pages of the videos (src/app/videos). A page which shows a few videos imports them from
// ./videos/<slug> instead, and the totals from ./totals : this file would bring every video with it.
import type { CoursePart, EnterprisePart, VideoEntry, VideoPlaylist, VideoShort } from '../videos.types';
import { V_TRAILER } from './videos/trailer';
import { V_WHAT_IS_API_MAKER } from './videos/what-is-api-maker';
import { V_FULL_DEMO } from './videos/full-demo';
import { V_HOW_API_MAKER_WORKS } from './videos/how-api-maker-works';
import { V_LAUNCHPAD_LOCAL_MODE } from './videos/launchpad-local-mode';
import { V_INSTALL_ON_UBUNTU } from './videos/install-on-ubuntu';
import { V_FIRST_API_QUICK_START } from './videos/first-api-quick-start';
import { V_CALL_APIS_FROM_YOUR_APP } from './videos/call-apis-from-your-app';
import { V_ADMIN_PANEL_TOUR } from './videos/admin-panel-tour';
import { V_CONNECT_DATABASES } from './videos/connect-databases';
import { V_TABLE_DESIGNER } from './videos/table-designer';
import { V_DATA_TYPES } from './videos/data-types';
import { V_TABLE_SCHEMAS } from './videos/table-schemas';
import { V_ENCRYPTION_IDS_AND_LOCKING } from './videos/encryption-ids-and-locking';
import { V_RELATIONS_AND_ER_DIAGRAM } from './videos/relations-and-er-diagram';
import { V_GENERATED_APIS_TOUR } from './videos/generated-apis-tour';
import { V_READ_APIS } from './videos/read-apis';
import { V_WRITE_APIS } from './videos/write-apis';
import { V_MASTER_SAVE } from './videos/master-save';
import { V_DEEP_POPULATE } from './videos/deep-populate';
import { V_VIRTUAL_FIELDS } from './videos/virtual-fields';
import { V_FIND_AND_JOIN } from './videos/find-and-join';
import { V_REQUEST_HEADERS } from './videos/request-headers';
import { V_FIRST_CUSTOM_API } from './videos/first-custom-api';
import { V_CUSTOM_API_STANDARDS } from './videos/custom-api-standards';
import { V_CUSTOM_API_GEMS } from './videos/custom-api-gems';
import { V_EIGHT_LANGUAGES } from './videos/eight-languages';
import { V_API_HOOKS } from './videos/api-hooks';
import { V_SYSTEM_APIS } from './videos/system-apis';
import { V_UTILITY_CLASSES_AND_INITIALIZERS } from './videos/utility-classes-and-initializers';
import { V_EVENTS } from './videos/events';
import { V_WEBSOCKETS } from './videos/websockets';
import { V_SCHEDULERS } from './videos/schedulers';
import { V_SCHEDULERS_EVERY_SERVER_AND_LOCKS } from './videos/schedulers-every-server-and-locks';
import { V_AUTHORIZATION_BASICS } from './videos/authorization-basics';
import { V_SIGN_IN_AND_SSO } from './videos/sign-in-and-sso';
import { V_ROLES_AND_ROW_OWNERSHIP } from './videos/roles-and-row-ownership';
import { V_SECURITY_REPORT } from './videos/security-report';
import { V_SECURITY_CODE_SCAN } from './videos/security-code-scan';
import { V_SECURITY_FEATURES } from './videos/security-features';
import { V_RATE_LIMITING } from './videos/rate-limiting';
import { V_AUTOMATIC_CACHING } from './videos/automatic-caching';
import { V_INDEX_MAKER } from './videos/index-maker';
import { V_AUTOMATIC_INDEXES } from './videos/automatic-indexes';
import { V_DATABASE_MIGRATIONS } from './videos/database-migrations';
import { V_MULTI_TENANT } from './videos/multi-tenant';
import { V_TRANSLATED_ERROR_MESSAGES } from './videos/translated-error-messages';
import { V_DATABASE_NAME_MASKING } from './videos/database-name-masking';
import { V_IMPORT_EXPORT } from './videos/import-export';
import { V_AUTOMATIC_BACKUP } from './videos/automatic-backup';
import { V_API_TESTING } from './videos/api-testing';
import { V_TEST_CASES } from './videos/test-cases';
import { V_TEST_CASES_IN_DEPTH } from './videos/test-cases-in-depth';
import { V_CODE_COVERAGE } from './videos/code-coverage';
import { V_DEBUGGING } from './videos/debugging';
import { V_DEBUGGING_EVERY_LANGUAGE } from './videos/debugging-every-language';
import { V_IDE } from './videos/ide';
import { V_VS_CODE_LOCAL_CLIENT } from './videos/vs-code-local-client';
import { V_AI_ASSISTANTS } from './videos/ai-assistants';
import { V_AI_MCP_SERVER } from './videos/ai-mcp-server';
import { V_AI_ASSISTANT } from './videos/ai-assistant';
import { V_GIT_INTEGRATION } from './videos/git-integration';
import { V_DEVELOPER_ACCOUNTS } from './videos/developer-accounts';
import { V_ROOT_AND_ADMIN_ACCOUNTS } from './videos/root-and-admin-accounts';
import { V_MANAGEMENT_API } from './videos/management-api';
import { V_ANALYTICS_AND_MONITORING } from './videos/analytics-and-monitoring';
import { V_LOGGING } from './videos/logging';
import { V_HEALTH_CHECK_AI_REPORTING } from './videos/health-check-ai-reporting';
import { V_VULNERABILITY_TOOLS } from './videos/vulnerability-tools';
import { V_SANDBOXES_AND_RUNTIMES } from './videos/sandboxes-and-runtimes';
import { V_SEPARATE_SANDBOXES } from './videos/separate-sandboxes';
import { V_NATIVE_LANGUAGES_PANEL } from './videos/native-languages-panel';
import { V_UPGRADE_EVERY_SERVER } from './videos/upgrade-every-server';
import { V_ENGINE_WEBHOOKS } from './videos/engine-webhooks';
import { V_BUILT_IN_WEB_SERVER } from './videos/built-in-web-server';
import { V_SSR_FIRST_STEPS } from './videos/ssr-first-steps';
import { V_SSR_DATA_FORMS_AND_SIGN_IN } from './videos/ssr-data-forms-and-sign-in';
import { V_SSR_CACHE_AND_SEO } from './videos/ssr-cache-and-seo';
import { V_SSR_STOREFRONT } from './videos/ssr-storefront';
import { V_DEVELOPER_TOOLS } from './videos/developer-tools';
import { V_WHY_RUST } from './videos/why-rust';
import { V_API_MAKER_VS_SUPABASE } from './videos/api-maker-vs-supabase';
import { V_API_MAKER_VS_HASURA } from './videos/api-maker-vs-hasura';
import { V_API_MAKER_VS_DIRECTUS } from './videos/api-maker-vs-directus';
import { V_SCALE_OUT } from './videos/scale-out';
import { V_LAUNCHPAD_DATABASES } from './videos/launchpad-databases';
import { V_LAUNCHPAD_PROJECTS } from './videos/launchpad-projects';
import { V_LAUNCHPAD_CLOUD_MODE } from './videos/launchpad-cloud-mode';
import { V_LAUNCHPAD_CLUSTERS } from './videos/launchpad-clusters';
import { V_LAUNCHPAD_DAY_TWO } from './videos/launchpad-day-two';
import { V_NATIVE_LANGUAGES } from './videos/native-languages';
import { V_UPGRADE_FROM_V3 } from './videos/upgrade-from-v3';
import { V_MOVE_A_V3_SERVER_WITH_LAUNCHPAD } from './videos/move-a-v3-server-with-launchpad';
import { V_ATOMIC_CRM_ON_API_MAKER } from './videos/atomic-crm-on-api-maker';
import { V_GRIDA_ON_API_MAKER } from './videos/grida-on-api-maker';
import { V_MIDDAY_ON_API_MAKER } from './videos/midday-on-api-maker';
import { V_ZOLA_ON_API_MAKER } from './videos/zola-on-api-maker';

// Every video, in the order of the channel
export const VIDEOS: VideoEntry[] = [
    V_TRAILER,
    V_WHAT_IS_API_MAKER,
    V_FULL_DEMO,
    V_HOW_API_MAKER_WORKS,
    V_LAUNCHPAD_LOCAL_MODE,
    V_INSTALL_ON_UBUNTU,
    V_FIRST_API_QUICK_START,
    V_CALL_APIS_FROM_YOUR_APP,
    V_ADMIN_PANEL_TOUR,
    V_CONNECT_DATABASES,
    V_TABLE_DESIGNER,
    V_DATA_TYPES,
    V_TABLE_SCHEMAS,
    V_ENCRYPTION_IDS_AND_LOCKING,
    V_RELATIONS_AND_ER_DIAGRAM,
    V_GENERATED_APIS_TOUR,
    V_READ_APIS,
    V_WRITE_APIS,
    V_MASTER_SAVE,
    V_DEEP_POPULATE,
    V_VIRTUAL_FIELDS,
    V_FIND_AND_JOIN,
    V_REQUEST_HEADERS,
    V_FIRST_CUSTOM_API,
    V_CUSTOM_API_STANDARDS,
    V_CUSTOM_API_GEMS,
    V_EIGHT_LANGUAGES,
    V_API_HOOKS,
    V_SYSTEM_APIS,
    V_UTILITY_CLASSES_AND_INITIALIZERS,
    V_EVENTS,
    V_WEBSOCKETS,
    V_SCHEDULERS,
    V_SCHEDULERS_EVERY_SERVER_AND_LOCKS,
    V_AUTHORIZATION_BASICS,
    V_SIGN_IN_AND_SSO,
    V_ROLES_AND_ROW_OWNERSHIP,
    V_SECURITY_REPORT,
    V_SECURITY_CODE_SCAN,
    V_SECURITY_FEATURES,
    V_RATE_LIMITING,
    V_AUTOMATIC_CACHING,
    V_INDEX_MAKER,
    V_AUTOMATIC_INDEXES,
    V_DATABASE_MIGRATIONS,
    V_MULTI_TENANT,
    V_TRANSLATED_ERROR_MESSAGES,
    V_DATABASE_NAME_MASKING,
    V_IMPORT_EXPORT,
    V_AUTOMATIC_BACKUP,
    V_API_TESTING,
    V_TEST_CASES,
    V_TEST_CASES_IN_DEPTH,
    V_CODE_COVERAGE,
    V_DEBUGGING,
    V_DEBUGGING_EVERY_LANGUAGE,
    V_IDE,
    V_VS_CODE_LOCAL_CLIENT,
    V_AI_ASSISTANTS,
    V_AI_MCP_SERVER,
    V_AI_ASSISTANT,
    V_GIT_INTEGRATION,
    V_DEVELOPER_ACCOUNTS,
    V_ROOT_AND_ADMIN_ACCOUNTS,
    V_MANAGEMENT_API,
    V_ANALYTICS_AND_MONITORING,
    V_LOGGING,
    V_HEALTH_CHECK_AI_REPORTING,
    V_VULNERABILITY_TOOLS,
    V_SANDBOXES_AND_RUNTIMES,
    V_SEPARATE_SANDBOXES,
    V_NATIVE_LANGUAGES_PANEL,
    V_UPGRADE_EVERY_SERVER,
    V_ENGINE_WEBHOOKS,
    V_BUILT_IN_WEB_SERVER,
    V_SSR_FIRST_STEPS,
    V_SSR_DATA_FORMS_AND_SIGN_IN,
    V_SSR_CACHE_AND_SEO,
    V_SSR_STOREFRONT,
    V_DEVELOPER_TOOLS,
    V_WHY_RUST,
    V_API_MAKER_VS_SUPABASE,
    V_API_MAKER_VS_HASURA,
    V_API_MAKER_VS_DIRECTUS,
    V_SCALE_OUT,
    V_LAUNCHPAD_DATABASES,
    V_LAUNCHPAD_PROJECTS,
    V_LAUNCHPAD_CLOUD_MODE,
    V_LAUNCHPAD_CLUSTERS,
    V_LAUNCHPAD_DAY_TWO,
    V_NATIVE_LANGUAGES,
    V_UPGRADE_FROM_V3,
    V_MOVE_A_V3_SERVER_WITH_LAUNCHPAD,
    V_ATOMIC_CRM_ON_API_MAKER,
    V_GRIDA_ON_API_MAKER,
    V_MIDDAY_ON_API_MAKER,
    V_ZOLA_ON_API_MAKER,
];

// The playlists, in the order of the channel : "Start here", the complete course, then one per topic. On the website,
// the complete course lists every video, in the order of COURSE.
export const PLAYLISTS: VideoPlaylist[] = [
    {
        slug: "start-here",
        name: "Start here",
        title: "Start here: what API Maker is, and how to install it",
        description: "New to API Maker? Start here: what it is and how it works, the whole product in one demo, and how to install it, on your computer with Launchpad or on your own server. Then your first API, called from a web or mobile app, and a tour of the admin panel.",
        icon: "fa-flag-checkered",
        tone: "brand",
        videos: [
            "trailer",
            "what-is-api-maker",
            "how-api-maker-works",
            "full-demo",
            "launchpad-local-mode",
            "install-on-ubuntu",
            "first-api-quick-start",
            "call-apis-from-your-app",
            "admin-panel-tour"
        ],
        seconds: 3429
    },
    {
        slug: "complete-course",
        name: "The complete course",
        title: "API Maker v4: the complete course",
        description: "API Maker v4, one video for each feature, on the real admin panel with the data of Calm Home, an online shop. Follow it in order, or jump to the topic you need.",
        icon: "fa-graduation-cap",
        tone: "brand",
        videos: [
            "trailer",
            "what-is-api-maker",
            "how-api-maker-works",
            "full-demo",
            "launchpad-local-mode",
            "install-on-ubuntu",
            "first-api-quick-start",
            "call-apis-from-your-app",
            "admin-panel-tour",
            "connect-databases",
            "table-designer",
            "data-types",
            "table-schemas",
            "encryption-ids-and-locking",
            "relations-and-er-diagram",
            "database-migrations",
            "generated-apis-tour",
            "read-apis",
            "write-apis",
            "master-save",
            "deep-populate",
            "virtual-fields",
            "find-and-join",
            "request-headers",
            "first-custom-api",
            "custom-api-standards",
            "custom-api-gems",
            "api-hooks",
            "system-apis",
            "utility-classes-and-initializers",
            "separate-sandboxes",
            "events",
            "websockets",
            "schedulers",
            "schedulers-every-server-and-locks",
            "authorization-basics",
            "sign-in-and-sso",
            "roles-and-row-ownership",
            "security-report",
            "security-code-scan",
            "security-features",
            "automatic-caching",
            "why-rust",
            "api-maker-vs-supabase",
            "api-maker-vs-hasura",
            "api-maker-vs-directus",
            "midday-on-api-maker",
            "atomic-crm-on-api-maker",
            "grida-on-api-maker",
            "zola-on-api-maker",
            "scale-out",
            "api-testing",
            "test-cases",
            "test-cases-in-depth",
            "code-coverage",
            "vs-code-local-client",
            "ai-assistants",
            "git-integration",
            "developer-accounts",
            "developer-tools",
            "root-and-admin-accounts",
            "management-api",
            "logging",
            "sandboxes-and-runtimes",
            "upgrade-every-server",
            "engine-webhooks",
            "upgrade-from-v3",
            "ssr-first-steps",
            "ssr-data-forms-and-sign-in",
            "ssr-cache-and-seo",
            "ssr-storefront",
            "launchpad-databases",
            "launchpad-projects",
            "launchpad-cloud-mode",
            "launchpad-clusters",
            "launchpad-day-two",
            "move-a-v3-server-with-launchpad"
        ],
        seconds: 30200
    },
    {
        slug: "databases",
        name: "Databases & schemas",
        title: "Databases, schemas and migrations",
        description: "Connect your databases; create databases and tables in the panel; vectors, JSON, bytes, shapes and intervals as plain JSON; schemas checked on every write; encryption, ids and concurrency; relations and the ER diagram; migrations that run once in every environment.",
        icon: "fa-database",
        tone: "blue",
        videos: [
            "connect-databases",
            "table-designer",
            "data-types",
            "table-schemas",
            "encryption-ids-and-locking",
            "relations-and-er-diagram",
            "database-migrations"
        ],
        seconds: 3039
    },
    {
        slug: "generated-apis",
        name: "Generated APIs",
        title: "Generated REST APIs: read, write and relations",
        description: "The APIs every table gets without code: one query language for every database, writes, master save, deep populate, virtual fields, find and join, and request headers that shape every answer.",
        icon: "fa-bolt",
        tone: "green",
        videos: [
            "generated-apis-tour",
            "read-apis",
            "write-apis",
            "master-save",
            "deep-populate",
            "virtual-fields",
            "find-and-join",
            "request-headers",
            "call-apis-from-your-app"
        ],
        seconds: 3165
    },
    {
        slug: "custom-apis",
        name: "Custom APIs & code",
        title: "Custom APIs and your own code",
        description: "Your logic as live APIs: your first custom API, one standard for errors and validation, hidden gems from uploads to caching, hooks before and after every API, system APIs, utility classes and process initializers, and sandboxes of its own for a heavy API.",
        icon: "fa-code",
        tone: "violet",
        videos: [
            "first-custom-api",
            "custom-api-standards",
            "custom-api-gems",
            "api-hooks",
            "system-apis",
            "utility-classes-and-initializers",
            "separate-sandboxes"
        ],
        seconds: 3019
    },
    {
        slug: "realtime",
        name: "Events & realtime",
        title: "Events, WebSockets and schedulers",
        description: "React to anything with events, push live data over WebSockets from the same server as your APIs, and run jobs on a clock without a cron server.",
        icon: "fa-tower-broadcast",
        tone: "cyan",
        videos: [
            "events",
            "websockets",
            "schedulers",
            "schedulers-every-server-and-locks"
        ],
        seconds: 1413
    },
    {
        slug: "security",
        name: "Security & access",
        title: "Security and access control",
        description: "Who may call what: access types, API users and groups, auth providers and single sign-on, roles and row ownership, the APIs Security Report that fixes what it finds, and the security features that ship with the server.",
        icon: "fa-shield-halved",
        tone: "rose",
        videos: [
            "authorization-basics",
            "sign-in-and-sso",
            "roles-and-row-ownership",
            "security-report",
            "security-code-scan",
            "security-features"
        ],
        seconds: 3255
    },
    {
        slug: "performance",
        name: "Performance",
        title: "Performance: caching, Rust and benchmarks",
        description: "Fast by default: automatic caching in Redis, API Maker measured live on a five dollar server and beside Supabase, Hasura and Directus, and more servers behind one address when one is not enough.",
        icon: "fa-gauge-high",
        tone: "amber",
        videos: [
            "automatic-caching",
            "why-rust",
            "api-maker-vs-supabase",
            "api-maker-vs-hasura",
            "api-maker-vs-directus",
            "scale-out"
        ],
        seconds: 2901
    },
    {
        slug: "testing",
        name: "Testing",
        title: "Testing APIs: the panel, test cases and coverage",
        description: "The API Testing page, test cases with mocks, mocks that fail and count, and the coverage of every line your tests ran.",
        icon: "fa-vial-circle-check",
        tone: "green",
        videos: [
            "api-testing",
            "test-cases",
            "test-cases-in-depth",
            "code-coverage"
        ],
        seconds: 1609
    },
    {
        slug: "developer-workflow",
        name: "Developer workflow",
        title: "Developer workflow, Git and AI",
        description: "Your own editor in sync with API Maker, AI assistants held to one standard, Git integration, a workspace for every developer, and the developer tools of the panel.",
        icon: "fa-code-branch",
        tone: "violet",
        videos: [
            "vs-code-local-client",
            "ai-assistants",
            "git-integration",
            "developer-accounts",
            "developer-tools"
        ],
        seconds: 1429
    },
    {
        slug: "production",
        name: "Run in production",
        title: "Run API Maker in production",
        description: "Installations, accounts and settings; logs and the Log Explorer; sandboxes and runtimes; upgrades of every server from one page or with one call; many servers behind one address; and what changes when you move from API Maker 3.",
        icon: "fa-server",
        tone: "blue",
        videos: [
            "root-and-admin-accounts",
            "management-api",
            "logging",
            "sandboxes-and-runtimes",
            "separate-sandboxes",
            "upgrade-every-server",
            "engine-webhooks",
            "install-on-ubuntu",
            "scale-out",
            "upgrade-from-v3"
        ],
        seconds: 3715
    },
    {
        slug: "ssr-websites",
        name: "SSR websites",
        title: "SSR websites with API Maker",
        description: "Websites rendered by the server next to your data: pages in TSX, loaders, forms and sign-in, page cache, SEO and images, and a whole online store.",
        icon: "fa-window-maximize",
        tone: "cyan",
        videos: [
            "ssr-first-steps",
            "ssr-data-forms-and-sign-in",
            "ssr-cache-and-seo",
            "ssr-storefront"
        ],
        seconds: 1602
    },
    {
        slug: "launchpad",
        name: "Launchpad",
        title: "API Maker Launchpad: Local and Cloud mode",
        description: "The desktop app that runs API Maker on your computer and on your own servers: projects, databases, your editor in sync, clusters designed on a canvas, day two in production, and servers of API Maker 3 moved to v4 in place.",
        icon: "fa-rocket",
        tone: "green",
        videos: [
            "launchpad-local-mode",
            "launchpad-databases",
            "launchpad-projects",
            "launchpad-cloud-mode",
            "launchpad-clusters",
            "launchpad-day-two",
            "move-a-v3-server-with-launchpad"
        ],
        seconds: 3255
    },
    {
        slug: "upgrade-from-v3",
        name: "Upgrade from v3",
        title: "Upgrade from API Maker 3",
        description: "For teams that run API Maker 3 today: what version 4 changes and what was removed, your Git branch pulled and committed again, your database opened by version 4 with the same data and the same tokens, and the two ways to move a server in place: with Launchpad, or with the installer.",
        icon: "fa-arrow-up-right-dots",
        tone: "amber",
        videos: [
            "upgrade-from-v3",
            "move-a-v3-server-with-launchpad",
            "install-on-ubuntu"
        ],
        seconds: 1107
    }
];

// The course : every video of the open source API Maker once, in parts (a part is a playlist). The number of a video is
// its place in it.
export const COURSE: CoursePart[] = [
    {
        playlist: "start-here",
        videos: [
            "trailer",
            "what-is-api-maker",
            "how-api-maker-works",
            "full-demo",
            "launchpad-local-mode",
            "install-on-ubuntu",
            "first-api-quick-start",
            "call-apis-from-your-app",
            "admin-panel-tour"
        ],
        seconds: 3429
    },
    {
        playlist: "databases",
        videos: [
            "connect-databases",
            "table-designer",
            "data-types",
            "table-schemas",
            "encryption-ids-and-locking",
            "relations-and-er-diagram",
            "database-migrations"
        ],
        seconds: 3039
    },
    {
        playlist: "generated-apis",
        videos: [
            "generated-apis-tour",
            "read-apis",
            "write-apis",
            "master-save",
            "deep-populate",
            "virtual-fields",
            "find-and-join",
            "request-headers"
        ],
        seconds: 2676
    },
    {
        playlist: "custom-apis",
        videos: [
            "first-custom-api",
            "custom-api-standards",
            "custom-api-gems",
            "api-hooks",
            "system-apis",
            "utility-classes-and-initializers",
            "separate-sandboxes"
        ],
        seconds: 3019
    },
    {
        playlist: "realtime",
        videos: [
            "events",
            "websockets",
            "schedulers",
            "schedulers-every-server-and-locks"
        ],
        seconds: 1413
    },
    {
        playlist: "security",
        videos: [
            "authorization-basics",
            "sign-in-and-sso",
            "roles-and-row-ownership",
            "security-report",
            "security-code-scan",
            "security-features"
        ],
        seconds: 3255
    },
    {
        playlist: "performance",
        videos: [
            "automatic-caching",
            "why-rust",
            "api-maker-vs-supabase",
            "api-maker-vs-hasura",
            "api-maker-vs-directus",
            "midday-on-api-maker",
            "atomic-crm-on-api-maker",
            "grida-on-api-maker",
            "zola-on-api-maker",
            "scale-out"
        ],
        seconds: 3522
    },
    {
        playlist: "testing",
        videos: [
            "api-testing",
            "test-cases",
            "test-cases-in-depth",
            "code-coverage"
        ],
        seconds: 1609
    },
    {
        playlist: "developer-workflow",
        videos: [
            "vs-code-local-client",
            "ai-assistants",
            "git-integration",
            "developer-accounts",
            "developer-tools"
        ],
        seconds: 1429
    },
    {
        playlist: "production",
        videos: [
            "root-and-admin-accounts",
            "management-api",
            "logging",
            "sandboxes-and-runtimes",
            "upgrade-every-server",
            "engine-webhooks",
            "upgrade-from-v3"
        ],
        seconds: 2504
    },
    {
        playlist: "ssr-websites",
        videos: [
            "ssr-first-steps",
            "ssr-data-forms-and-sign-in",
            "ssr-cache-and-seo",
            "ssr-storefront"
        ],
        seconds: 1602
    },
    {
        playlist: "launchpad",
        videos: [
            "launchpad-databases",
            "launchpad-projects",
            "launchpad-cloud-mode",
            "launchpad-clusters",
            "launchpad-day-two",
            "move-a-v3-server-with-launchpad"
        ],
        seconds: 2703
    }
];

// The series of API Maker Enterprise, in parts : its videos are in no playlist and not in the course. The number of a video
// is its place in this series (src/app/videos/enterprise-series.ts names them).
export const ENTERPRISE_COURSE: EnterprisePart[] = [
    {
        id: "ai",
        name: "AI in the admin panel",
        icon: "fa-wand-magic-sparkles",
        tone: "violet",
        text: "A chat which builds and tests, the AI apps you already use, and reports by mail.",
        videos: [
            "ai-assistant",
            "ai-mcp-server",
            "health-check-ai-reporting"
        ],
        seconds: 1839
    },
    {
        id: "code",
        name: "Languages, IDE and debugger",
        icon: "fa-laptop-code",
        tone: "blue",
        text: "Eight languages for your code, an editor for all of it, and breakpoints in each one.",
        videos: [
            "eight-languages",
            "native-languages-panel",
            "native-languages",
            "ide",
            "debugging",
            "debugging-every-language",
            "translated-error-messages"
        ],
        seconds: 2787
    },
    {
        id: "data",
        name: "Databases and customers",
        icon: "fa-database",
        tone: "teal",
        text: "A database for each customer or developer, copies from one place to another, and backups.",
        videos: [
            "multi-tenant",
            "database-name-masking",
            "import-export",
            "automatic-backup"
        ],
        seconds: 1642
    },
    {
        id: "speed",
        name: "Speed and limits",
        icon: "fa-gauge-high",
        tone: "amber",
        text: "Indexes that find themselves, and how often each caller may call.",
        videos: [
            "index-maker",
            "automatic-indexes",
            "rate-limiting"
        ],
        seconds: 1809
    },
    {
        id: "operations",
        name: "Run it in production",
        icon: "fa-server",
        tone: "green",
        text: "HTTPS with nothing in front, the numbers of every API, and packages kept safe.",
        videos: [
            "built-in-web-server",
            "analytics-and-monitoring",
            "vulnerability-tools"
        ],
        seconds: 2081
    }
];

export const SHORT: VideoShort = {
    youtubeId: "JRW_1zXfhwk",
    title: "What is API Maker? Your whole backend in under 2 minutes",
    hook: "Connect PostgreSQL, MySQL, MariaDB or MongoDB and every table gets secure REST APIs at once. Add your logic in TypeScript or JavaScript, with security, realtime, jobs and caching built in, on a Rust core. Free and open source.",
    seconds: 114,
    uploaded: "2026-12-21T03:02:01.728Z",
    poster: "/assets/videos/api-maker-in-2-minutes.webp"
};
