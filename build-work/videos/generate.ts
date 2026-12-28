/**
 * npm run generate-videos : the videos of the API Maker YouTube channel, brought into this website and into the docs.
 *
 * Reads the video project (api_maker_video_work_rust, next to this one) :
 *   - tools/youtube_publish/youtube_published_urls.json : the YouTube id and upload time of every video ;
 *   - video_config.json : the playlists, their text and their order ;
 *   - media/<video>/out/youtube : the YouTube package of each video (metadata.json with its length, description,
 *     chapters and tags, captions.en.srt, thumbnail.png) ;
 *   - videos/<video>/src/youtube.ts : its title, its docs page and the related videos.
 *
 * The course : the website shows every video of the open source API Maker once, in one order, in parts (a part is a
 * playlist : "Start here", then one per topic). The number of a video is its place in that order, the same on every page :
 * the YouTube playlists overlap (a video is in two or three of them) and the numbers of the episodes are the order the videos
 * were made in.
 *
 * The videos about what API Maker Enterprise alone has are a series of their own, /enterprise/videos, numbered on its own
 * (owner's rule, 16 Dec 2026). src/app/videos/enterprise-series.ts names them and their order : no playlist of the website
 * lists them, and no other video names them as related. The playlists of YouTube stay as video_config.json has them.
 *
 * Writes, in this website :
 *   - src/app/videos/data/videos/<slug>.ts : each video (what a card, a player and its structured data need) ; data/catalog.ts :
 *     every video, every playlist, the course (its parts), the Enterprise series (its parts) and the Short ; data/totals.ts :
 *     how many videos and how long, for the course and for the series ; data/enterprise-seconds.ts : how long each video of
 *     the series is ;
 *   - src/app/videos/data/details/<slug>.ts and data/details.ts : what only the page of a video shows (what you will learn,
 *     the chapters, the tags and the transcript), loaded with that page ;
 *   - src/app/videos/data/routes.ts : the slugs of the pages (app.routes.ts), data/pages.ts : the files of each page
 *     (build-work/sitemap.ts reads it for the last modified dates) ;
 *   - public/assets/videos/<slug>.webp (1280 × 720) and <slug>-640.webp : the thumbnails, made from the website's own
 *     (media/<video>/out/site/thumbnail.png, npm run site-thumbnails there : no number of the episode on them), or the
 *     YouTube ones for a video which has none ;
 *   - public/sitemap_videos.xml : the video sitemap of the pages of the videos (build-work/sitemap_index.xml lists it).
 * And in the docs (api-maker-docs) :
 *   - build/videos.json : what build/mkdocs_hooks.py needs to draw a video (and build/MarkdownText.ts a link to it) ;
 *   - docs/assets/videos/ : the same thumbnails.
 *
 * Run it after a publish run of the video project changed a video (npm run youtube:publish there) ; nothing else changes.
 * AM_VIDEO_REPO and AM_DOCS_REPO tell where the two projects are when they are not next to this one.
 * Thumbnails are made with sharp, installed in build-work/videos only (npm run generate-videos installs it) : the website
 * build itself never needs it.
 */
import * as fs from 'fs';
import * as path from 'path';
import { execFileSync } from 'child_process';
import { writeTourLists } from './tour-list';

const ROOT = path.join(__dirname, '..', '..');
const VIDEO_REPO = path.resolve(ROOT, process.env.AM_VIDEO_REPO || '../api_maker_video_work_rust');
const DOCS_REPO = path.resolve(ROOT, process.env.AM_DOCS_REPO || '../api-maker-docs');
const SITE = 'https://apimaker.dev';
const DOCS = 'https://docs.apimaker.dev';

const DATA_DIR = path.join(ROOT, 'src', 'app', 'videos', 'data');
const THUMB_DIR = path.join(ROOT, 'public', 'assets', 'videos');
const DOCS_THUMB_DIR = path.join(DOCS_REPO, 'docs', 'assets', 'videos');
const DOCS_JSON = path.join(DOCS_REPO, 'build', 'videos.json');

const GENERATED = '// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.';

// ── What the video project does not say ─────────────────────────────────────────────────────────────────────────────
// The address of each video's page : /videos/<slug>. Never change one : search engines and other sites link to it.
const SLUGS: Record<string, string> = {
    '00_trailer': 'trailer',
    '1_product_intro': 'what-is-api-maker',
    '00_api_maker_demo_2': 'full-demo',
    '70_how_api_maker_works': 'how-api-maker-works',
    '55_local_run': 'launchpad-local-mode',
    '61_install_on_server': 'install-on-ubuntu',
    '69_first_api_quick_start': 'first-api-quick-start',
    '68_apis_from_your_app': 'call-apis-from-your-app',
    '01_panel_tour': 'admin-panel-tour',
    '02_connect_databases': 'connect-databases',
    '54_table_designer': 'table-designer',
    '71_data_types': 'data-types',
    '03_schemas': 'table-schemas',
    '04_data_safety': 'encryption-ids-and-locking',
    '05_relations_er_diagram': 'relations-and-er-diagram',
    '06_generated_apis_tour': 'generated-apis-tour',
    '07_read_apis': 'read-apis',
    '08_write_apis': 'write-apis',
    '09_master_save': 'master-save',
    '10_deep_populate': 'deep-populate',
    '11_virtual_fields': 'virtual-fields',
    '12_find_join': 'find-and-join',
    '13_request_headers': 'request-headers',
    '14_custom_apis_first_steps': 'first-custom-api',
    '15_custom_apis_standards': 'custom-api-standards',
    '16_custom_apis_gems': 'custom-api-gems',
    '17_eight_languages': 'eight-languages',
    '18_hooks': 'api-hooks',
    '19_system_apis': 'system-apis',
    '20_utility_classes_initializers': 'utility-classes-and-initializers',
    '21_events': 'events',
    '22_websockets': 'websockets',
    '23_schedulers': 'schedulers',
    '77_parallel_schedulers_locks': 'schedulers-every-server-and-locks',
    '24_authorization_basics': 'authorization-basics',
    '25_auth_providers': 'sign-in-and-sso',
    '26_rbac_best_practices': 'roles-and-row-ownership',
    '27_security_report': 'security-report',
    '64_security_code_scan': 'security-code-scan',
    '28_security_features': 'security-features',
    '85_vulnerability_tools': 'vulnerability-tools',
    '29_automatic_caching': 'automatic-caching',
    '30_index_maker': 'index-maker',
    '31_automatic_indexes': 'automatic-indexes',
    '32_database_migration': 'database-migrations',
    '33_multi_tenant': 'multi-tenant',
    '34_i18n': 'translated-error-messages',
    '35_database_name_masking': 'database-name-masking',
    '79_import_export': 'import-export',
    '80_automatic_backup': 'automatic-backup',
    '81_rate_limiting': 'rate-limiting',
    '36_api_testing_page': 'api-testing',
    '37_test_cases': 'test-cases',
    '63_test_cases_in_depth': 'test-cases-in-depth',
    '62_code_coverage': 'code-coverage',
    '38_debugging': 'debugging',
    '76_debugging_every_language': 'debugging-every-language',
    '78_ide': 'ide',
    '39_local_client_vscode': 'vs-code-local-client',
    '40_ai_with_api_maker': 'ai-assistants',
    '41_git_integration': 'git-integration',
    '42_developer_accounts': 'developer-accounts',
    '43_root_admin_accounts': 'root-and-admin-accounts',
    '72_management_api': 'management-api',
    '44_analytics_observability': 'analytics-and-monitoring',
    '45_logging': 'logging',
    '46_sandboxes_runtimes': 'sandboxes-and-runtimes',
    '74_separate_sandboxes': 'separate-sandboxes',
    '75_native_languages_panel': 'native-languages-panel',
    '47_deploy_api_maker': 'upgrade-every-server',
    '82_engine_webhooks': 'engine-webhooks',
    '83_built_in_web_server': 'built-in-web-server',
    '84_ai_reporting': 'health-check-ai-reporting',
    '86_ai_assistant': 'ai-assistant',
    '87_ai_mcp_server': 'ai-mcp-server',
    '88_vs_supabase': 'api-maker-vs-supabase',
    '89_vs_hasura': 'api-maker-vs-hasura',
    '90_vs_directus': 'api-maker-vs-directus',
    '1_midday_on_api_maker': 'midday-on-api-maker',
    '1_atomic_crm_on_api_maker': 'atomic-crm-on-api-maker',
    '1_grida_on_api_maker': 'grida-on-api-maker',
    '1_zola_on_api_maker': 'zola-on-api-maker',
    '48_ssr_first_steps': 'ssr-first-steps',
    '49_ssr_data_forms_auth': 'ssr-data-forms-and-sign-in',
    '50_ssr_cache_seo_live': 'ssr-cache-and-seo',
    '51_ssr_storefront': 'ssr-storefront',
    '52_developer_tools': 'developer-tools',
    '53_why_rust': 'why-rust',
    '73_scale_out': 'scale-out',
    '56_local_run_databases': 'launchpad-databases',
    '57_local_run_projects': 'launchpad-projects',
    '58_cloud_run': 'launchpad-cloud-mode',
    '59_cloud_run_clusters': 'launchpad-clusters',
    '60_cloud_run_day_two': 'launchpad-day-two',
    '65_native_languages': 'native-languages',
    '66_upgrade_from_v3': 'upgrade-from-v3',
    '67_launchpad_v3_migration': 'move-a-v3-server-with-launchpad',
};

// The playlists of video_config.json : the address of their page, a short name, an icon (Font Awesome) and a colour
const PLAYLIST_META: Record<string, { slug: string; name: string; icon: string; tone: string }> = {
    start: { slug: 'start-here', name: 'Start here', icon: 'fa-flag-checkered', tone: 'brand' },
    course: { slug: 'complete-course', name: 'The complete course', icon: 'fa-graduation-cap', tone: 'brand' },
    databases: { slug: 'databases', name: 'Databases & schemas', icon: 'fa-database', tone: 'blue' },
    apis: { slug: 'generated-apis', name: 'Generated APIs', icon: 'fa-bolt', tone: 'green' },
    code: { slug: 'custom-apis', name: 'Custom APIs & code', icon: 'fa-code', tone: 'violet' },
    realtime: { slug: 'realtime', name: 'Events & realtime', icon: 'fa-tower-broadcast', tone: 'cyan' },
    security: { slug: 'security', name: 'Security & access', icon: 'fa-shield-halved', tone: 'rose' },
    performance: { slug: 'performance', name: 'Performance', icon: 'fa-gauge-high', tone: 'amber' },
    data: { slug: 'migrations-and-tenants', name: 'Migrations & tenants', icon: 'fa-right-left', tone: 'teal' },
    testing: { slug: 'testing', name: 'Testing', icon: 'fa-vial-circle-check', tone: 'green' },
    developers: { slug: 'developer-workflow', name: 'Developer workflow', icon: 'fa-code-branch', tone: 'violet' },
    operations: { slug: 'production', name: 'Run in production', icon: 'fa-server', tone: 'blue' },
    ssr: { slug: 'ssr-websites', name: 'SSR websites', icon: 'fa-window-maximize', tone: 'cyan' },
    localrun: { slug: 'launchpad', name: 'Launchpad', icon: 'fa-rocket', tone: 'green' },
    upgrade: { slug: 'upgrade-from-v3', name: 'Upgrade from v3', icon: 'fa-arrow-up-right-dots', tone: 'amber' },
};

// A playlist of YouTube which is nearly all about API Maker Enterprise : without those videos one is left, which the website
// shows in another part. Its page is gone, its address sends to the page of that part (public/videos/playlists/<slug>).
const MERGED_PLAYLISTS: Record<string, string> = { data: 'databases' };

// What the website says of a playlist, where the words of YouTube speak of videos which are not in it here, or of what API
// Maker Enterprise alone has : the title, the description, or both.
const SITE_PLAYLISTS: Record<string, { title?: string; description?: string }> = {
    start: {
        description: 'New to API Maker? Start here: what it is and how it works, the whole product in one demo, and how to install it, on '
            + 'your computer with Launchpad or on your own server. Then your first API, called from a web or mobile app, and a tour of '
            + 'the admin panel.',
    },
    course: {
        description: 'API Maker v4, one video for each feature, on the real admin panel with the data of Calm Home, an online shop. '
            + 'Follow it in order, or jump to the topic you need.',
    },
    databases: {
        title: 'Databases, schemas and migrations',
        description: 'Connect your databases; create databases and tables in the panel; vectors, JSON, bytes, shapes and intervals as '
            + 'plain JSON; schemas checked on every write; encryption, ids and concurrency; relations and the ER diagram; migrations '
            + 'that run once in every environment.',
    },
    apis: {
        description: 'The APIs every table gets without code: one query language for every database, writes, master save, deep '
            + 'populate, virtual fields, find and join, and request headers that shape every answer.',
    },
    code: {
        description: 'Your logic as live APIs: your first custom API, one standard for errors and validation, hidden gems from uploads '
            + 'to caching, hooks before and after every API, system APIs, utility classes and process initializers, and sandboxes of '
            + 'its own for a heavy API.',
    },
    performance: {
        title: 'Performance: caching, Rust and benchmarks',
        description: 'Fast by default: automatic caching in Redis, API Maker measured live on a five dollar server and beside Supabase, '
            + 'Hasura and Directus, and more servers behind one address when one is not enough.',
    },
    testing: {
        title: 'Testing APIs: the panel, test cases and coverage',
        description: 'The API Testing page, test cases with mocks, mocks that fail and count, and the coverage of every line your '
            + 'tests ran.',
    },
    operations: {
        description: 'Installations, accounts and settings; logs and the Log Explorer; sandboxes and runtimes; upgrades of every server '
            + 'from one page or with one call; many servers behind one address; and what changes when you move from API Maker 3.',
    },
    ssr: {
        description: 'Websites rendered by the server next to your data: pages in TSX, loaders, forms and sign-in, page cache, SEO and '
            + 'images, and a whole online store.',
    },
};

// Words of a description of YouTube which are no longer true : API Maker became open source after these videos were published
const OLD_WORDS: [string, string][] = [
    ['API Maker is free on your own computer, with a free 7-day trial on a server.', 'API Maker is free and open source.'],
];
const today = (text: string) => OLD_WORDS.reduce((said, [old, now]) => said.split(old).join(now), text);

// The topic of a video in a word or two : the kicker of its thumbnail, except where it reads badly alone
const LABELS: Record<string, string> = {
    '00_trailer': 'Trailer',
    '1_product_intro': 'Introduction',
    '00_api_maker_demo_2': 'Full demo',
    '64_security_code_scan': 'Code scan',
    '40_ai_with_api_maker': 'AI assistants',
    '66_upgrade_from_v3': 'Upgrade from v3',
    '67_launchpad_v3_migration': 'Upgrade from v3',
    '58_cloud_run': 'Cloud mode',
    '59_cloud_run_clusters': 'Clusters',
    '60_cloud_run_day_two': 'Day two',
    '1_midday_on_api_maker': 'Supabase compatible',
    '1_atomic_crm_on_api_maker': 'Supabase compatible',
    '1_grida_on_api_maker': 'Supabase compatible',
    '1_zola_on_api_maker': 'Supabase compatible',
};

// The page of this website about the topic of a video : a feature (its name comes from features.ts) or another page. A feature of
// API Maker Enterprise without a page of its own is a card of /enterprise, at the id of src/app/enterprise/enterprise.ts.
const SITE_PAGES: Record<string, string | { path: string; label: string }> = {
    '55_local_run': { path: '/download', label: 'Download Launchpad' },
    '56_local_run_databases': { path: '/download', label: 'Download Launchpad' },
    '57_local_run_projects': { path: '/download', label: 'Download Launchpad' },
    '58_cloud_run': { path: '/architectures', label: 'Deployment architectures' },
    '59_cloud_run_clusters': { path: '/architectures/clustered-data', label: 'Clustered data architecture' },
    '60_cloud_run_day_two': { path: '/architectures', label: 'Deployment architectures' },
    '61_install_on_server': { path: '/architectures/single-server', label: 'Single server architecture' },
    '73_scale_out': { path: '/architectures/load-balanced', label: 'Load balanced architecture' },
    '53_why_rust': { path: '/benchmarks', label: 'Benchmarks' },
    '02_connect_databases': 'auto-generated-apis-from-database',
    '54_table_designer': 'auto-generated-apis-from-database',
    '06_generated_apis_tour': 'auto-generated-apis-from-database',
    '07_read_apis': 'auto-generated-apis-from-database',
    '08_write_apis': 'auto-generated-apis-from-database',
    '13_request_headers': 'auto-generated-apis-from-database',
    '03_schemas': 'schema-validation',
    '04_data_safety': 'schema-validation',
    '71_data_types': 'schema-validation',
    '05_relations_er_diagram': 'deep-populate',
    '09_master_save': 'master-save',
    '10_deep_populate': 'deep-populate',
    '11_virtual_fields': 'deep-populate',
    '12_find_join': 'find-and-join',
    '14_custom_apis_first_steps': 'custom-api',
    '15_custom_apis_standards': 'custom-api',
    '16_custom_apis_gems': 'custom-api',
    '17_eight_languages': 'languages',
    '65_native_languages': 'languages',
    '18_hooks': 'hooks',
    '19_system_apis': 'inbuilt-system',
    '20_utility_classes_initializers': 'utility-classes',
    '21_events': 'events-management',
    '22_websockets': 'websockets',
    '23_schedulers': 'schedule',
    '77_parallel_schedulers_locks': 'schedule',
    '24_authorization_basics': 'access-management',
    '25_auth_providers': 'single-sign',
    '26_rbac_best_practices': 'access-management',
    '27_security_report': 'api-security-report',
    '64_security_code_scan': 'api-security-report',
    '28_security_features': 'security',
    '85_vulnerability_tools': { path: '/enterprise#vulnerabilities', label: 'Vulnerability audits' },
    '29_automatic_caching': 'automatic-caching',
    '30_index_maker': 'index-maker',
    '31_automatic_indexes': 'index-maker',
    '32_database_migration': 'database-migrations',
    '33_multi_tenant': 'multi-tenant',
    '34_i18n': 'internationalization',
    '35_database_name_masking': { path: '/enterprise#database-masking', label: 'Database name masking' },
    '79_import_export': 'import-export',
    '80_automatic_backup': 'automatic-backups',
    '81_rate_limiting': 'rate-limiting',
    '36_api_testing_page': 'inbuilt-testing',
    '37_test_cases': 'inbuilt-testing',
    '63_test_cases_in_depth': 'inbuilt-testing',
    '62_code_coverage': 'inbuilt-testing',
    '38_debugging': { path: '/enterprise#debugger', label: 'Debugger' },
    '76_debugging_every_language': { path: '/enterprise#debugger', label: 'Debugger' },
    '78_ide': { path: '/enterprise#ide', label: 'IDE' },
    '39_local_client_vscode': 'developer-tools',
    '41_git_integration': 'git-deployment',
    '42_developer_accounts': 'developer-tools',
    '52_developer_tools': 'developer-tools',
    '44_analytics_observability': { path: '/enterprise#analytics', label: 'Analytics' },
    '45_logging': 'monitoring',
    '46_sandboxes_runtimes': 'secure-sandbox',
    '74_separate_sandboxes': 'secure-sandbox',
    '75_native_languages_panel': 'languages',
    '83_built_in_web_server': { path: '/enterprise#web-server', label: 'Built-in web server' },
    '48_ssr_first_steps': 'ssr-websites',
    '49_ssr_data_forms_auth': 'ssr-websites',
    '50_ssr_cache_seo_live': 'ssr-websites',
    '51_ssr_storefront': 'ssr-websites',
    '82_engine_webhooks': 'git-deployment',
    '84_ai_reporting': 'ai-reporting',
    '86_ai_assistant': 'ai-assistant',
    '87_ai_mcp_server': 'ai-mcp-server',
    '88_vs_supabase': { path: '/compare/supabase', label: 'API Maker vs Supabase' },
    '89_vs_hasura': { path: '/compare/hasura', label: 'API Maker vs Hasura' },
    '90_vs_directus': { path: '/compare/directus', label: 'API Maker vs Directus' },
    '1_midday_on_api_maker': { path: '/supabase-compatible-projects/midday', label: 'Midday on API Maker' },
    '1_atomic_crm_on_api_maker': { path: '/supabase-compatible-projects/atomic-crm', label: 'Atomic CRM on API Maker' },
    '1_grida_on_api_maker': { path: '/supabase-compatible-projects/grida', label: 'Grida on API Maker' },
    '1_zola_on_api_maker': { path: '/supabase-compatible-projects/zola', label: 'Zola on API Maker' },
};

// A video in no playlist of YouTube which is not a lesson for the start (a story told for YouTube) : its part of the course on
// the website, after the video named. Without a line here a video in no playlist opens "Start here".
const SITE_PARTS: Record<string, { playlist: string; after: string }> = {
    '1_midday_on_api_maker': { playlist: 'performance', after: '90_vs_directus' },
    '1_atomic_crm_on_api_maker': { playlist: 'performance', after: '1_midday_on_api_maker' },
    '1_grida_on_api_maker': { playlist: 'performance', after: '1_atomic_crm_on_api_maker' },
    '1_zola_on_api_maker': { playlist: 'performance', after: '1_grida_on_api_maker' },
};

// The page of the docs of a video, where its src/youtube.ts names a page which says less about it
const DOCS_PAGES: Record<string, { label: string; path: string }> = {
    '39_local_client_vscode': { label: 'Your own editor', path: 'v4/docs/features/developer-tools.html#your-own-editor' },
};

// The playlist which is the topic of a video that is in none but the first two
const MAIN_PLAYLIST_SKIP = ['start', 'course'];

// The first part of the course : the videos of "Start here" are in it, whatever their topic, and so is a video which is in
// no playlist (the trailer opens the course). The complete course is not a part : on the website it is the whole course.
const START_PLAYLIST = 'start';
const COURSE_PLAYLIST = 'course';

// The Short : the 9:16 cut of the intro. Its poster is a frame of it : the logo, the tagline and the slogan.
const SHORT_KEY = '1_product_intro#short';
const SHORT_POSTER_AT = 15;
const SHORT_SLUG = 'api-maker-in-2-minutes';

// ── Reading the video project ───────────────────────────────────────────────────────────────────────────────────────
interface Published {
    order: number;
    video: string;
    title: string;
    videoId: string;
    uploadedAt: string;
}

interface Chapter {
    t: number;
    title: string;
}

interface Cue {
    start: number;
    text: string;
}

const readJson = (file: string) => JSON.parse(fs.readFileSync(file, 'utf8'));

function mustExist(file: string): string {
    if (!fs.existsSync(file)) throw new Error(`Missing : ${file}`);
    return file;
}

/** A string of a TypeScript object literal : `key: '...'` (the first one) */
function tsString(src: string, key: string): string | undefined {
    const m = new RegExp(`\\b${key}:\\s*'((?:[^'\\\\]|\\\\.)*)'`).exec(src);
    return m ? m[1].replace(/\\(.)/g, '$1') : undefined;
}

/** A list of strings of a TypeScript object literal : `key: ['...', '...']` */
function tsStrings(src: string, key: string): string[] {
    const m = new RegExp(`\\b${key}:\\s*\\[((?:\\s*'(?:[^'\\\\]|\\\\.)*'\\s*,?)*)\\s*\\]`).exec(src);
    if (!m) return [];
    return [...m[1].matchAll(/'((?:[^'\\]|\\.)*)'/g)].map(item => item[1].replace(/\\(.)/g, '$1'));
}

function seconds(stamp: string): number {
    return stamp.split(':').reduce((total, part) => total * 60 + Number(part), 0);
}

/** The parts of a description written by tools/youtube-text.ts : the hook, what you will learn, the chapters */
function readDescription(description: string): { hook: string; learn: string[]; chapters: Chapter[] } {
    const blocks = description.split(/\n\s*\n/);
    const hook = blocks[0].trim();
    const learnBlock = blocks.find(block => block.startsWith('What you will learn:'));
    const chapterBlock = blocks.find(block => block.startsWith('Chapters:'));
    const learn = (learnBlock ?? '').split('\n').filter(line => line.startsWith('• ')).map(line => line.slice(2).trim());
    const chapters = (chapterBlock ?? '').split('\n')
        .map(line => /^(\d+(?::\d\d){1,2})\s+(.+)$/.exec(line.trim()))
        .filter((m): m is RegExpExecArray => !!m)
        .map(m => ({ t: seconds(m[1]), title: m[2].trim() }));
    return { hook, learn, chapters };
}

function readCaptions(file: string): Cue[] {
    if (!fs.existsSync(file)) return [];
    const cues: Cue[] = [];
    for (const block of fs.readFileSync(file, 'utf8').replace(/\r/g, '').split(/\n\s*\n/)) {
        const lines = block.trim().split('\n');
        const time = lines.findIndex(line => line.includes('-->'));
        if (time < 0) continue;
        const m = /(\d+):(\d+):(\d+)[,.](\d+)/.exec(lines[time]);
        if (!m) continue;
        const start = Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number(m[4]) / 1000;
        const text = lines.slice(time + 1).join(' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
        if (text) cues.push({ start, text });
    }
    return cues;
}

/** The captions as paragraphs : one or more per chapter, cut at the end of a sentence once long enough */
function transcript(cues: Cue[], chapters: Chapter[]): { t: number; title?: string; text: string }[] {
    const parts: { t: number; title?: string; text: string }[] = [];
    const sections = chapters.length ? chapters : [{ t: 0, title: '' }];
    // Chapter times are whole seconds : a cue belongs to the chapter in which it starts, with half a second of slack
    sections.forEach((section, i) => {
        const end = i + 1 < sections.length ? sections[i + 1].t : Infinity;
        const inside = cues.filter(cue => cue.start + 0.5 >= section.t && cue.start + 0.5 < end);
        let words: string[] = [];
        let start = inside[0]?.start ?? section.t;
        let first = true;
        const flush = () => {
            if (!words.length) return;
            parts.push({ t: Math.floor(start), ...(first && section.title ? { title: section.title } : {}), text: words.join(' ') });
            first = false;
            words = [];
        };
        for (const cue of inside) {
            if (!words.length) start = cue.start;
            words.push(cue.text);
            const count = words.join(' ').split(' ').length;
            if (count >= 70 && /[.?!]["')]?$/.test(cue.text)) flush();
        }
        flush();
    });
    return parts;
}

/**
 * The address of a page of the docs, after the moves of mkdocs.yml (extra.am_redirects : old page: new page) : a video
 * may name a page which was merged into another one since.
 */
function docsResolver(): (page: string) => string {
    const moved = new Map<string, string>();
    const config = path.join(DOCS_REPO, 'mkdocs.yml');
    if (fs.existsSync(config)) {
        const text = fs.readFileSync(config, 'utf8');
        const block = /^    am_redirects:\n((?:(?:        .*|\s*#.*|\s*)\n)*)/m.exec(text);
        for (const line of (block?.[1] ?? '').split('\n')) {
            const m = /^        ([^\s:#][^:]*):\s*(\S+)\s*$/.exec(line);
            if (m) moved.set(m[1], m[2]);
        }
    }
    return page => {
        const [file, anchor] = page.split('#');
        const target = moved.get(file);
        const final = target ? (target.includes('#') || !anchor ? target : `${target}#${anchor}`) : page;
        return `${DOCS}/${final}`;
    };
}

// ── Writing ─────────────────────────────────────────────────────────────────────────────────────────────────────────
function loadSharp(): any {
    try {
        return require(path.join(__dirname, 'node_modules', 'sharp'));
    } catch {
        throw new Error('sharp is missing : run `npm install --prefix build-work/videos` (npm run generate-videos does it)');
    }
}

function writeIfChanged(file: string, content: string | Buffer): boolean {
    if (fs.existsSync(file)) {
        const old = fs.readFileSync(file);
        if (Buffer.isBuffer(content) ? old.equals(content) : old.toString('utf8') === content) return false;
    }
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
    return true;
}

const constName = (slug: string) => 'V_' + slug.toUpperCase().replace(/[^A-Z0-9]+/g, '_');
const literal = (value: unknown) => JSON.stringify(value, null, 4).replace(/"([A-Za-z_][A-Za-z0-9_]*)":/g, '$1:');

async function main(): Promise<void> {
    mustExist(VIDEO_REPO);
    const sharp = loadSharp();
    const published = readJson(mustExist(path.join(VIDEO_REPO, 'tools', 'youtube_publish', 'youtube_published_urls.json')));
    const config = readJson(mustExist(path.join(VIDEO_REPO, 'video_config.json')));
    // What the video project renders : `mediaDir` of its config, which may be on another disk
    const MEDIA_DIR = path.resolve(VIDEO_REPO, config.mediaDir);
    const channelTags = new Set<string>((config.youtube.tags as string[]).map(tag => tag.toLowerCase()));
    const { FEATURES, ENTERPRISE_FEATURES } = require(path.join(ROOT, 'src', 'app', 'features', 'features'));
    const featureName = new Map<string, string>(([...FEATURES, ...ENTERPRISE_FEATURES] as { slug: string; name: string }[]).map(f => [f.slug, f.name]));
    const { ENTERPRISE_SERIES } = require(path.join(ROOT, 'src', 'app', 'videos', 'enterprise-series')) as {
        ENTERPRISE_SERIES: { id: string; name: string; text: string; icon: string; tone: string; videos: string[] }[];
    };
    const ofEnterprise = new Set(ENTERPRISE_SERIES.flatMap(part => part.videos));

    const rows: Published[] = (published.videos as Published[]).slice().sort((a, b) => a.order - b.order);
    const docsUrl = docsResolver();
    const slugOf = (key: string) => {
        const slug = SLUGS[key];
        if (!slug) throw new Error(`No slug for the video ${key} : add it to SLUGS of build-work/videos/generate.ts`);
        return slug;
    };
    const playlistOf = (id: string) => {
        const meta = PLAYLIST_META[id];
        if (!meta) throw new Error(`No PLAYLIST_META for the playlist ${id} of video_config.json`);
        return meta;
    };

    // Videos, in the order of the channel
    const videos: any[] = [];
    const details = new Map<string, { learn: string[]; chapters: Chapter[]; tags: string[]; transcript: ReturnType<typeof transcript> }>();
    const warnings: string[] = [];
    for (const row of rows) {
        if (row.video === SHORT_KEY) continue;
        const key = row.video;
        const slug = slugOf(key);
        const pack = path.join(MEDIA_DIR, key, 'out', 'youtube');
        const meta = readJson(mustExist(path.join(pack, 'metadata.json')));
        const source = fs.readFileSync(mustExist(path.join(VIDEO_REPO, 'videos', key, 'src', 'youtube.ts')), 'utf8');
        const text = readDescription(meta.snippet.description as string);
        const learn = text.learn.length ? text.learn : tsStrings(source, 'learn');
        const ids = (meta.playlists ?? []).map((p: { id: string }) => p.id) as string[];
        const own = ids.find(id => !MAIN_PLAYLIST_SKIP.includes(id)) ?? SITE_PARTS[key]?.playlist ?? START_PLAYLIST;
        const main = MERGED_PLAYLISTS[own] ?? own;
        const docsMatch = /docs:\s*\{\s*label:\s*'((?:[^'\\]|\\.)*)',\s*path:\s*'([^']*)'/.exec(source);
        const docs = DOCS_PAGES[key] ?? (docsMatch ? { label: docsMatch[1].replace(/\\(.)/g, '$1'), path: docsMatch[2] } : undefined);
        const site = SITE_PAGES[key];
        let siteLink: { label: string; url: string } | undefined;
        if (typeof site === 'string') {
            if (!featureName.has(site)) throw new Error(`SITE_PAGES of ${key} : no feature ${site} in features.ts`);
            siteLink = { label: featureName.get(site)!, url: `/${site}` };
        } else if (site) siteLink = { label: site.label, url: site.path };
        const cues = readCaptions(path.join(pack, 'captions.en.srt'));
        if (!cues.length) warnings.push(`${key} : no captions, no transcript`);
        if (cues.some(cue => cue.text.includes('[['))) warnings.push(`${key} : a [[mark]] of the narration is in the captions`);

        videos.push({
            slug,
            key,
            youtubeId: row.videoId,
            title: tsString(source, 'title') ?? row.title.replace(/\s*\|\s*API Maker Ep \d+$/, ''),
            label: LABELS[key] ?? (tsString(source, 'kicker') || 'API Maker'),
            number: 0,  // its place in the course, below
            seconds: Math.round(meta.durationSeconds as number),
            uploaded: row.uploadedAt,
            hook: today(text.hook),
            chapters: text.chapters.length,
            playlist: playlistOf(ids.includes(START_PLAYLIST) ? START_PLAYLIST : main).slug,     // its part of the course, below
            playlists: [...new Set(ids.map(id => playlistOf(MERGED_PLAYLISTS[id] ?? id).slug))],
            ...(docs ? { docs: { label: docs.label, url: docsUrl(docs.path) } } : {}),
            ...(siteLink ? { site: siteLink } : {}),
            related: tsStrings(source, 'related').map(slugOf),
        });
        details.set(slug, {
            learn,
            chapters: text.chapters,
            tags: (meta.snippet.tags as string[]).filter(tag => !channelTags.has(tag.toLowerCase())),
            transcript: transcript(cues, text.chapters),
        });
    }
    const bySlug = new Map(videos.map(video => [video.slug, video]));
    if (bySlug.size !== videos.length) throw new Error('Two videos have the same slug');
    for (const video of videos) {
        for (const other of video.related) {
            if (!bySlug.has(other)) throw new Error(`${video.key} links ${other}, which is not published`);
        }
        // The videos of the course never lead to the ones of Enterprise, nor the other way round : two series, two numberings
        video.related = video.related.filter((other: string) => ofEnterprise.has(other) === ofEnterprise.has(video.slug));
    }

    // ── The series of API Maker Enterprise : its parts and its numbers ──
    for (const slug of ofEnterprise) if (!bySlug.has(slug)) throw new Error(`enterprise-series.ts names ${slug}, which is not published`);
    let place = 0;
    const enterprise = ENTERPRISE_SERIES.map(part => {
        for (const slug of part.videos) {
            const video = bySlug.get(slug);
            video.number = ++place;
            video.playlist = part.id;
            video.playlists = [];
        }
        return { ...part, seconds: part.videos.reduce((total, slug) => total + bySlug.get(slug).seconds, 0) };
    });
    if (place !== ofEnterprise.size) throw new Error('A video is twice in enterprise-series.ts');
    const courseVideos = videos.filter(video => !ofEnterprise.has(video.slug));

    // Playlists, in the order of video_config.json, without the videos of API Maker Enterprise. A merged one gives its other
    // videos to the part they are in now, after its own
    type YoutubePlaylist = { id: string; title: string; description: string; videos: string[] };
    const youtube = config.youtube.playlists as YoutubePlaylist[];
    const playlists = youtube.filter(list => !MERGED_PLAYLISTS[list.id]).map(list => {
        const meta = playlistOf(list.id);
        const merged = youtube.filter(other => MERGED_PLAYLISTS[other.id] === list.id).flatMap(other => other.videos);
        // A video held for a later release (`youtube.held`) is on no page yet.
        const slugs = [...new Set([...list.videos, ...merged])].filter(video => !((config.youtube.held ?? []) as string[]).includes(video)).map(slugOf).filter(slug => {
            if (bySlug.has(slug)) return !ofEnterprise.has(slug);
            warnings.push(`playlist ${list.id} : ${slug} is not published`);
            return false;
        });
        if (slugs.length < 2) throw new Error(`The playlist ${list.id} has ${slugs.length} video on the website : merge it into another one (MERGED_PLAYLISTS)`);
        return {
            slug: meta.slug,
            name: meta.name,
            title: SITE_PLAYLISTS[list.id]?.title ?? list.title,
            description: SITE_PLAYLISTS[list.id]?.description ?? list.description,
            icon: meta.icon,
            tone: meta.tone,
            videos: slugs,
            seconds: slugs.reduce((total, slug) => total + bySlug.get(slug).seconds, 0),
        };
    });

    // ── The course : every video of the open source API Maker once, in parts ──
    // The home of a video is its part : "Start here" for the videos it lists and for a video in no playlist, else the
    // first topic of the video (playlist, above). The parts follow video_config.json, each in the order of its playlist ;
    // a video in no playlist comes first in its part. The number of a video is its place in the whole course.
    const startSlug = playlistOf(START_PLAYLIST).slug;
    const courseSlug = playlistOf(COURSE_PLAYLIST).slug;
    const course = playlists
        .filter(list => list.slug !== courseSlug)
        .map(list => {
            const own = courseVideos.filter(video => video.playlist === list.slug);
            const homeless = own.filter(video => !list.videos.includes(video.slug)).map(video => video.slug);
            const slugs = [...homeless.filter(slug => !SITE_PARTS[bySlug.get(slug).key]), ...list.videos.filter(slug => bySlug.get(slug).playlist === list.slug)];
            // A video of SITE_PARTS goes after the video it names, which may be another one of them : in the order written there
            const parts = Object.keys(SITE_PARTS);
            const placed = homeless.filter(slug => SITE_PARTS[bySlug.get(slug).key]).sort((a, b) => parts.indexOf(bySlug.get(a).key) - parts.indexOf(bySlug.get(b).key));
            for (const slug of placed) {
                const after = slugs.indexOf(slugOf(SITE_PARTS[bySlug.get(slug).key].after));
                slugs.splice(after < 0 ? slugs.length : after + 1, 0, slug);
            }
            return { playlist: list.slug, videos: slugs, seconds: slugs.reduce((total, slug) => total + bySlug.get(slug).seconds, 0) };
        })
        .filter(part => part.videos.length > 0);
    if (course[0]?.playlist !== startSlug) throw new Error(`The course must open with the playlist ${startSlug}`);
    const order = course.flatMap(part => part.videos);
    if (order.length !== courseVideos.length || new Set(order).size !== courseVideos.length) {
        const missing = courseVideos.filter(video => !order.includes(video.slug)).map(video => video.slug);
        throw new Error(`Every video must be in one part of the course exactly ; not in one : ${missing.join(', ') || 'none'}`);
    }
    order.forEach((slug, i) => (bySlug.get(slug).number = i + 1));
    // On the website, the complete course is the whole course : every video, in the order of the parts
    const completeCourse = playlists.find(list => list.slug === courseSlug);
    if (completeCourse) {
        completeCourse.videos = order;
        completeCourse.seconds = courseVideos.reduce((total, video) => total + video.seconds, 0);
    }

    // The Short
    const shortRow = rows.find(row => row.video === SHORT_KEY);
    let short: any;
    if (shortRow) {
        const meta = readJson(mustExist(path.join(MEDIA_DIR, '1_product_intro', 'out', 'youtube', 'short', 'metadata.json')));
        const intro = readJson(mustExist(path.join(MEDIA_DIR, '1_product_intro', 'out', 'youtube', 'metadata.json')));
        short = {
            youtubeId: shortRow.videoId,
            title: shortRow.title.replace(/\s*#Shorts\s*$/i, ''),
            hook: (meta.snippet.description as string).split(/\n\s*\n/)[0].trim(),
            seconds: Math.round(intro.durationSeconds as number),
            uploaded: shortRow.uploadedAt,
            poster: `/assets/videos/${SHORT_SLUG}.webp`,
        };
    }

    // ── Thumbnails ──
    let images = 0;
    const docsImages = fs.existsSync(DOCS_REPO);
    for (const video of videos) {
        // The website's own picture (no number of the episode), else the YouTube one (a video without a number)
        const site = path.join(MEDIA_DIR, video.key, 'out', 'site', 'thumbnail.png');
        const png = fs.existsSync(site) ? site : mustExist(path.join(MEDIA_DIR, video.key, 'out', 'youtube', 'thumbnail.png'));
        if (!fs.existsSync(site) && /^\d{2}_/.test(video.key) && !video.key.startsWith('00_')) {
            warnings.push(`${video.key} : no website thumbnail, the YouTube one shows its episode (npm run site-thumbnails in the video project)`);
        }
        const large = await sharp(png).resize({ width: 1280, height: 720, fit: 'cover' }).webp({ quality: 80, effort: 6 }).toBuffer();
        const small = await sharp(png).resize({ width: 640, height: 360, fit: 'cover' }).webp({ quality: 78, effort: 6 }).toBuffer();
        for (const dir of docsImages ? [THUMB_DIR, DOCS_THUMB_DIR] : [THUMB_DIR]) {
            if (writeIfChanged(path.join(dir, `${video.slug}.webp`), large)) images++;
            if (writeIfChanged(path.join(dir, `${video.slug}-640.webp`), small)) images++;
        }
    }
    if (short) {
        const mp4 = mustExist(path.join(MEDIA_DIR, '1_product_intro', 'out', '1_product_into_social.mp4'));
        const frame = execFileSync('ffmpeg', ['-v', 'error', '-ss', String(SHORT_POSTER_AT), '-i', mp4, '-frames:v', '1', '-f', 'image2pipe', '-vcodec', 'png', '-'],
            { maxBuffer: 64 * 1024 * 1024 });
        const poster = await sharp(frame).resize({ width: 540, height: 960, fit: 'cover' }).webp({ quality: 80, effort: 6 }).toBuffer();
        if (writeIfChanged(path.join(THUMB_DIR, `${SHORT_SLUG}.webp`), poster)) images++;
    }

    // ── The website's data ──
    const totals = { videos: courseVideos.length, seconds: courseVideos.reduce((total, video) => total + video.seconds, 0), parts: course.length };
    const enterpriseTotals = { videos: place, seconds: enterprise.reduce((total, part) => total + part.seconds, 0), parts: enterprise.length };
    // One module per video : a page which shows a few videos (the home page, a feature page) imports those only, and
    // the whole catalog stays with the pages of the videos
    let files = 0;
    const videoDir = path.join(DATA_DIR, 'videos');
    for (const video of videos) {
        const content = [
            GENERATED,
            `import type { VideoEntry } from '../../videos.types';`,
            '',
            `export const ${constName(video.slug)}: VideoEntry = ${literal(video)};`,
            '',
        ].join('\n');
        if (writeIfChanged(path.join(videoDir, `${video.slug}.ts`), content)) files++;
    }
    for (const file of fs.existsSync(videoDir) ? fs.readdirSync(videoDir) : []) {
        if (!bySlug.has(file.replace(/\.ts$/, ''))) fs.unlinkSync(path.join(videoDir, file)); // a video that is gone
    }
    const catalog = [
        GENERATED,
        '// The whole catalog, for the pages of the videos (src/app/videos). A page which shows a few videos imports them from',
        '// ./videos/<slug> instead, and the totals from ./totals : this file would bring every video with it.',
        `import type { CoursePart, EnterprisePart, VideoEntry, VideoPlaylist, VideoShort } from '../videos.types';`,
        ...videos.map(video => `import { ${constName(video.slug)} } from './videos/${video.slug}';`),
        '',
        '// Every video, in the order of the channel',
        `export const VIDEOS: VideoEntry[] = [\n${videos.map(video => `    ${constName(video.slug)},`).join('\n')}\n];`,
        '',
        '// The playlists, in the order of the channel : "Start here", the complete course, then one per topic. On the website,',
        '// the complete course lists every video, in the order of COURSE.',
        `export const PLAYLISTS: VideoPlaylist[] = ${literal(playlists)};`,
        '',
        '// The course : every video of the open source API Maker once, in parts (a part is a playlist). The number of a video is',
        '// its place in it.',
        `export const COURSE: CoursePart[] = ${literal(course)};`,
        '',
        '// The series of API Maker Enterprise, in parts : its videos are in no playlist and not in the course. The number of a video',
        '// is its place in this series (src/app/videos/enterprise-series.ts names them).',
        `export const ENTERPRISE_COURSE: EnterprisePart[] = ${literal(enterprise)};`,
        '',
        ...(short ? [`export const SHORT: VideoShort = ${literal(short)};`, ''] : []),
    ].join('\n');
    if (writeIfChanged(path.join(DATA_DIR, 'catalog.ts'), catalog)) files++;
    const totalsFile = [
        GENERATED,
        '',
        '// The course : how many videos, how long they are in all (the Short apart), and how many parts it has',
        `export const VIDEO_TOTALS = ${literal(totals)};`,
        '',
        '// The same for the series of API Maker Enterprise',
        `export const ENTERPRISE_TOTALS = ${literal(enterpriseTotals)};`,
        '',
    ].join('\n');
    if (writeIfChanged(path.join(DATA_DIR, 'totals.ts'), totalsFile)) files++;

    // The length of each video of API Maker Enterprise : the cards of /enterprise say it, without the catalog
    const lengths = [
        GENERATED,
        '',
        '// How long each video of API Maker Enterprise is, in seconds',
        `export const ENTERPRISE_SECONDS: Record<string, number> = {`,
        ...enterprise.flatMap(part => part.videos).map(slug => `    '${slug}': ${bySlug.get(slug).seconds},`),
        '};',
        '',
    ].join('\n');
    if (writeIfChanged(path.join(DATA_DIR, 'enterprise-seconds.ts'), lengths)) files++;

    const detailDir = path.join(DATA_DIR, 'details');
    for (const [slug, detail] of details) {
        const content = [
            GENERATED,
            `import type { VideoDetails } from '../../videos.types';`,
            '',
            `const DETAILS: VideoDetails = ${literal(detail)};`,
            '',
            'export default DETAILS;',
            '',
        ].join('\n');
        if (writeIfChanged(path.join(detailDir, `${slug}.ts`), content)) files++;
    }
    for (const file of fs.existsSync(detailDir) ? fs.readdirSync(detailDir) : []) {
        if (!details.has(file.replace(/\.ts$/, ''))) fs.unlinkSync(path.join(detailDir, file)); // a video that is gone
    }
    const loaders = [
        GENERATED,
        `import type { VideoDetails } from '../videos.types';`,
        '',
        '// What only the page of each video shows, loaded with that page',
        'export const VIDEO_DETAILS: Record<string, () => Promise<VideoDetails>> = {',
        ...videos.map(video => `    '${video.slug}': () => import('./details/${video.slug}').then(m => m.default),`),
        '};',
        '',
    ].join('\n');
    if (writeIfChanged(path.join(DATA_DIR, 'details.ts'), loaders)) files++;

    const routes = [
        GENERATED,
        '',
        '// The pages of src/app/app.routes.ts : /videos/<slug> and /videos/playlists/<slug>',
        `export const VIDEO_SLUGS: string[] = ${literal(videos.map(video => video.slug))};`,
        '',
        `export const PLAYLIST_SLUGS: string[] = ${literal(playlists.map(list => list.slug))};`,
        '',
    ].join('\n');
    if (writeIfChanged(path.join(DATA_DIR, 'routes.ts'), routes)) files++;

    const pages = [
        GENERATED,
        '// Files each video page is made of : build-work/sitemap.ts reads these lines for the last modified dates.',
        '// Nothing in the app imports this file.',
        'export const VIDEO_PAGE_FILES = {',
        `    '${SITE}/videos': 'src/app/videos/videos-hub/videos-hub.component.html | src/app/videos/data/catalog.ts',`,
        ...playlists.map(list => `    '${SITE}/videos/playlists/${list.slug}': 'src/app/videos/playlist-page/playlist-page.component.html | src/app/videos/data/catalog.ts',`),
        ...videos.map(video => `    '${SITE}/videos/${video.slug}': 'src/app/videos/watch-page/watch-page.component.html | src/app/videos/data/videos/${video.slug}.ts | src/app/videos/data/details/${video.slug}.ts',`),
        '};',
        '',
    ].join('\n');
    if (writeIfChanged(path.join(DATA_DIR, 'pages.ts'), pages)) files++;

    // ── The video sitemap : one entry per page of a video, what search engines read to list the videos ──
    const xml = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const sitemap = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        `<!-- ${GENERATED.replace(/^\/\/ /, '')} -->`,
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">',
        ...videos.map(video => [
            '    <url>',
            `        <loc>${SITE}/videos/${video.slug}</loc>`,
            `        <lastmod>${video.uploaded.slice(0, 10)}</lastmod>`,
            '        <video:video>',
            `            <video:thumbnail_loc>${SITE}/assets/videos/${video.slug}.webp</video:thumbnail_loc>`,
            `            <video:title>${xml(video.title)}</video:title>`,
            `            <video:description>${xml(video.hook.slice(0, 2000))}</video:description>`,
            `            <video:player_loc>https://www.youtube.com/embed/${video.youtubeId}</video:player_loc>`,
            `            <video:duration>${video.seconds}</video:duration>`,
            `            <video:publication_date>${video.uploaded.replace(/\.\d+Z$/, '+00:00')}</video:publication_date>`,
            '            <video:family_friendly>yes</video:family_friendly>',
            '            <video:requires_subscription>no</video:requires_subscription>',
            `            <video:uploader info="${SITE}">API Maker</video:uploader>`,
            '            <video:live>no</video:live>',
            ...details.get(video.slug)!.tags.slice(0, 32).map(tag => `            <video:tag>${xml(tag)}</video:tag>`),
            '        </video:video>',
            '    </url>',
        ].join('\n')),
        '</urlset>',
        '',
    ].join('\n');
    if (writeIfChanged(path.join(ROOT, 'public', 'sitemap_videos.xml'), sitemap)) files++;

    // ── The docs' data ──
    if (docsImages) {
        const docs = {
            about: 'Made by api_maker_website_rust/build-work/videos/generate.ts (npm run generate-videos there) : do not edit. '
                + 'build/mkdocs_hooks.py draws <!-- am-video: <slug> --> with it, build/MarkdownText.ts writes a link.',
            site: SITE,
            videos: Object.fromEntries(videos.map(video => [video.slug, {
                youtubeId: video.youtubeId,
                title: video.title,
                label: video.label,
                number: video.number,
                seconds: video.seconds,
                uploaded: video.uploaded,
                hook: video.hook,
                chapters: details.get(video.slug)!.chapters.map(c => [c.t, c.title]),
                page: `${SITE}/videos/${video.slug}`,
            }])),
        };
        if (writeIfChanged(DOCS_JSON, JSON.stringify(docs, null, 2) + '\n')) files++;
    } else warnings.push(`No docs project at ${DOCS_REPO} : its data was not written`);

    // The two product tours : the slug, title and length of each video.
    files += writeTourLists();

    for (const warning of warnings) console.warn(`⚠️  ${warning}`);
    const length = (seconds: number) => `${Math.floor(seconds / 3600)} h ${Math.round((seconds % 3600) / 60)} min`;
    console.log(`✅  The course : ${totals.videos} videos (${length(totals.seconds)}) in ${totals.parts} parts, ${playlists.length} playlists`
        + `${short ? ', the Short' : ''}. API Maker Enterprise : ${enterpriseTotals.videos} videos (${length(enterpriseTotals.seconds)}) `
        + `in ${enterpriseTotals.parts} parts. ${files} data files and ${images} images written or changed.`);
}

main().catch(error => {
    console.error('❌ ', error.message ?? error);
    process.exit(1);
});
