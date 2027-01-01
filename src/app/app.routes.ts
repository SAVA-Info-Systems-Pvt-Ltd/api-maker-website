import { ActivatedRouteSnapshot, RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { NgModule } from '@angular/core';
import { FaqComponent } from './faq/faq.component';
import { TermsComponent } from './terms/terms.component';
import { PrivacyComponent } from './privacy/privacy.component';
import { DownloadComponent } from './download/download.component';
import { PlatfromtreeComponent } from './platfromtree/platfromtree.component';
import { PLAYLIST_SLUGS, VIDEO_SLUGS } from './videos/data/routes';
import { PRICING_PATH } from './pricing/pricing-path';

// Pages of src/app/architectures, in the order of the list, then the two of API Maker Enterprise, which start from /enterprise
const ARCHITECTURE_SLUGS = [
    'single-server',
    'separate-database',
    'dedicated-data-tier',
    'environments',
    'load-balanced',
    'realtime-websockets',
    'multi-project',
    'clustered-data',
    'high-availability',
    'multi-cloud',
    'geo-routing',
    'multi-tenant',
    'global-enterprise',
];

// Pages of src/app/microservices, in the order of the list of the microservices page
const MICROSERVICE_SLUGS = [
    'service-per-account',
];

// Pages of src/app/topic-pages, by family : comparisons, the REST API of each database, guides, the move from Supabase
// (a page for each part of Supabase), the blog, the datasets, API Maker as an open source project, and how to install it. Each family also has a
// list page at its root ; open source, Rust and the install are that page alone.
const TOPIC_SLUGS: Record<string, string[]> = {
    'supabase-alternative': [
        'self-hosted', 'migrate', 'pricing', 'rest-api', 'auth', 'emails-and-sms', 'row-level-security', 'storage', 'realtime',
        'edge-functions', 'graphql', 'cron', 'queues', 'vector', 'studio', 'local-development', 'client-libraries', 'compatibility',
        'lovable',
    ],
    'supabase-compatible-projects': ['zola', 'grida', 'atomic-crm', 'midday'],
    'compare': [
        'supabase', 'supabase-alternatives', 'supabase-vs-firebase', 'supabase-vs-appwrite', 'supabase-vs-pocketbase',
        'supabase-vs-neon', 'supabase-vs-convex', 'supabase-vs-nhost', 'supabase-vs-hasura', 'supabase-vs-planetscale', 'supabase-vs-mongodb', 'supabase-vs-amplify',
        'hasura', 'postgrest', 'dreamfactory', 'directus', 'xano', 'firebase',
    ],
    'rest-api': ['postgresql', 'mysql', 'mariadb', 'sql-server', 'oracle', 'mongodb', 'tidb'],
    'guides': [
        'how-to-auto-generate-a-rest-api', 'how-to-generate-rest-apis-from-databases', 'how-to-create-apis-from-databases-instantly',
        'how-to-draw-an-er-diagram-of-a-database', 'best-tools-to-generate-rest-apis-from-a-database', 'rest-api-vs-database-connection',
        'how-to-secure-a-postgresql-api', 'server-size-for-a-database-and-api',
    ],
    // The blog : its list, then the posts, newest first
    'blog': ['html-to-pdf-nodejs-without-puppeteer'],
    'open-source': [],
    'datasets': ['open-source-supabase-projects'],
    'supabase-alternative-in-rust': [],
    'api-maker-one-click-install-options': [],
};

export const routes: Routes = [
    {
        path: '', component: HomeComponent, data: {
            'https://apimaker.dev': 'src/app/home/home.component.html', // Split multiple files with pipe |
        }
    },
    {
        path: 'about', loadComponent: () => import('./about/about.component').then(m => m.AboutComponent), data: {
            'https://apimaker.dev/about': 'src/app/about/about.component.html',
        }
    },
    // Videos : the library, a page per playlist and a page per video (src/app/videos). The data comes from the video
    // project (npm run generate-videos) ; build-work/sitemap.ts reads the files of each page in src/app/videos/data/pages.ts.
    { path: 'video', redirectTo: 'videos', pathMatch: 'full' },
    { path: 'videos', loadComponent: loadVideosHub },
    // The playlist "Migrations & tenants" was nearly all about API Maker Enterprise (16 Dec 2026) : the video which is not is in the
    // part of the databases. public/videos/playlists/migrations-and-tenants sends a browser which asks for the page itself.
    { path: 'videos/playlists/migrations-and-tenants', redirectTo: 'videos/playlists/databases', pathMatch: 'full' },
    ...PLAYLIST_SLUGS.map(playlist => ({ path: `videos/playlists/${playlist}`, loadComponent: loadPlaylistPage, data: { playlist } })),
    ...VIDEO_SLUGS.map(video => ({ path: `videos/${video}`, loadComponent: loadWatchPage, data: { video }, resolve: { details: resolveVideoDetails } })),
    {
        path: 'faq', component: FaqComponent, data: {
            'https://apimaker.dev/faq': 'src/app/faq/faq.component.html',
        }
    },
    {
        path: 'features', loadComponent: () => import('./features/features.component').then(m => m.FeaturesComponent), data: {
            'https://apimaker.dev/features': 'src/app/features/features.component.html | src/app/features/features.ts',
        }
    },
    {
        path: 'contact', loadComponent: () => import('./contact/contact.component').then(m => m.ContactComponent), data: {
            'https://apimaker.dev/contact': 'src/app/contact/contact.component.html',
        }
    },
    {
        path: 'download', component: DownloadComponent, data: {
            'https://apimaker.dev/download': 'src/app/download/download.component.html | src/app/download/local-run-release.ts',
        }
    },
    // API Maker Enterprise : its page is the one door to everything about it (src/app/shared/editions.ts). The comparison with the
    // open source API Maker and the videos open from there ; its feature pages, databases and architectures keep their addresses.
    { path: 'enterprise', loadComponent: loadEnterprisePage },
    { path: 'enterprise/compare', loadComponent: loadEnterpriseCompare },
    { path: 'enterprise/videos', loadComponent: loadEnterpriseVideos },
    // The prices : a preview, opened by its address only (src/app/pricing/pricing.content.ts says what keeps it out of sight)
    { path: PRICING_PATH.slice(1), loadComponent: () => import('./pricing/pricing.component').then(m => m.PricingComponent) },
    // Buy a license : opened by the "Buy a license" button of the admin panel (page Licenses). API Maker Enterprise is sold on
    // the marketplaces of AWS, Google Cloud and Azure only (owner's rule, 16 Dec 2026) : the address lands on /enterprise,
    // with public/license-buy/index.html for a browser which asks for the page itself.
    { path: 'license-buy', redirectTo: 'enterprise', pathMatch: 'full' },
    // Install API Maker is a topic page (topic-pages/install.content.ts). The page before it, src/app/one-click-install, is kept
    // off the routes : it was about the one-line installer of Enterprise and its trial.
    {
        path: 'benchmarks', loadComponent: () => import('./benchmarks/benchmarks-page.component').then(m => m.BenchmarksPageComponent), data: {
            'https://apimaker.dev/benchmarks': 'src/app/benchmarks/benchmarks-page.component.html | src/app/shared/benchmark-data.ts | src/app/shared/websocket-benchmark-data.ts',
        }
    },
    {
        path: 'terms', component: TermsComponent, data: {
            'https://apimaker.dev/terms': 'src/app/terms/terms.component.html',
        }
    },

    // Feature pages : loaded on demand, each one carries its live diagram (src/app/features/feature-diagram).

    // Auto generated apis pages.
    {
        path: 'auto-generated-apis-from-database', loadComponent: () => import('./features/auto-generated-apis-from-database/auto-generated-apis-from-database.component').then(m => m.AutoGeneratedApisFromDatabaseComponent), data: {
            'https://apimaker.dev/auto-generated-apis-from-database': 'src/app/features/auto-generated-apis-from-database/auto-generated-apis-from-database.content.ts | src/app/features/feature-diagram/scenes/auto-generated-apis-from-database.scene.ts',
        }
    },

    // Deep populate pages
    {
        path: 'deep-populate', loadComponent: () => import('./features/deep-populate/deep-populate.component').then(m => m.DeepPopulateComponent), data: {
            'https://apimaker.dev/deep-populate': 'src/app/features/deep-populate/deep-populate.content.ts | src/app/features/feature-diagram/scenes/deep-populate.scene.ts',
        }
    },

    // Master save feature
    {
        path: 'master-save', loadComponent: () => import('./features/master-save/master-save.component').then(m => m.MasterSaveComponent), data: {
            'https://apimaker.dev/master-save': 'src/app/features/master-save/master-save.content.ts | src/app/features/feature-diagram/scenes/master-save.scene.ts',
        }
    },

    // find and join pages
    {
        path: 'find-and-join', loadComponent: () => import('./features/find-join-feature/find-join-feature.component').then(m => m.FindJoinFeatureComponent), data: {
            'https://apimaker.dev/find-and-join': 'src/app/features/find-join-feature/find-join-feature.content.ts | src/app/features/feature-diagram/scenes/find-and-join.scene.ts',
        }
    },

    {
        path: 'custom-api', loadComponent: () => import('./features/custom-api/custom-api.component').then(m => m.CustomApiComponent), data: {
            'https://apimaker.dev/custom-api': 'src/app/features/custom-api/custom-api.content.ts | src/app/features/feature-diagram/scenes/custom-api.scene.ts',
        }
    },
    {
        path: 'typescript', loadComponent: () => import('./features/typescript/typescript.component').then(m => m.TypescriptComponent), data: {
            'https://apimaker.dev/typescript': 'src/app/features/typescript/typescript.content.ts',
        }
    },
    {
        path: 'languages', loadComponent: () => import('./features/languages/languages.component').then(m => m.LanguagesComponent), data: {
            'https://apimaker.dev/languages': 'src/app/features/languages/languages.content.ts',
        }
    },
    // Third party APIs are deprecated : their page is gone, links to it land on the list of features.
    { path: 'third-party-api', redirectTo: 'features', pathMatch: 'full' },
    // Pages merged into others (review of 2026-10-24) : their old addresses land on the page which tells their story now.
    { path: 'logging-api', redirectTo: 'monitoring', pathMatch: 'full' },
    { path: 'developer-accounts', redirectTo: 'developer-tools', pathMatch: 'full' },
    { path: 'get-output', redirectTo: 'auto-generated-apis-from-database', pathMatch: 'full' },
    { path: 'low-memory-footprint', redirectTo: 'benchmarks', pathMatch: 'full' },
    {
        path: 'inbuilt-system', loadComponent: () => import('./features/inbuilt-system/inbuilt-system.component').then(m => m.InbuiltSystemComponent), data: {
            'https://apimaker.dev/inbuilt-system': 'src/app/features/inbuilt-system/inbuilt-system.content.ts | src/app/features/feature-diagram/scenes/inbuilt-system.scene.ts',
        }
    },
    {
        path: 'schedule', loadComponent: () => import('./features/schedule/schedule.component').then(m => m.ScheduleComponent), data: {
            'https://apimaker.dev/schedule': 'src/app/features/schedule/schedule.content.ts | src/app/features/feature-diagram/scenes/schedule.scene.ts',
        }
    },
    {
        path: 'events-management', loadComponent: () => import('./features/events-management/events-management.component').then(m => m.EventsManagementComponent), data: {
            'https://apimaker.dev/events-management': 'src/app/features/events-management/events-management.content.ts | src/app/features/feature-diagram/scenes/events-management.scene.ts',
        }
    },
    {
        path: 'websockets', loadComponent: () => import('./features/websockets/websockets.component').then(m => m.WebsocketsComponent), data: {
            'https://apimaker.dev/websockets': 'src/app/features/websockets/websockets.content.ts | src/app/features/feature-diagram/scenes/websockets.scene.ts',
        }
    },
    {
        path: 'secrets-management', loadComponent: () => import('./features/secrets-management/secrets-management.component').then(m => m.SecretsManagementComponent), data: {
            'https://apimaker.dev/secrets-management': 'src/app/features/secrets-management/secrets-management.content.ts | src/app/features/feature-diagram/scenes/secrets-management.scene.ts',
        }
    },
    {
        path: 'single-sign', loadComponent: () => import('./features/single-sign/single-sign.component').then(m => m.SingleSignComponent), data: {
            'https://apimaker.dev/single-sign': 'src/app/features/single-sign/single-sign.content.ts | src/app/features/feature-diagram/scenes/single-sign.scene.ts',
        }
    },
    {
        path: 'secure-sandbox', loadComponent: () => import('./features/secure-sandbox/secure-sandbox.component').then(m => m.SecureSandboxComponent), data: {
            'https://apimaker.dev/secure-sandbox': 'src/app/features/secure-sandbox/secure-sandbox.content.ts | src/app/features/feature-diagram/scenes/secure-sandbox.scene.ts',
        }
    },
    {
        path: 'inbuilt-testing', loadComponent: () => import('./features/inbuilt-testing/inbuilt-testing.component').then(m => m.InbuiltTestingComponent), data: {
            'https://apimaker.dev/inbuilt-testing': 'src/app/features/inbuilt-testing/inbuilt-testing.content.ts | src/app/features/feature-diagram/scenes/inbuilt-testing.scene.ts',
        }
    },
    {
        path: 'automatic-caching', loadComponent: () => import('./features/automatic-caching/automatic-caching.component').then(m => m.AutomaticCachingComponent), data: {
            'https://apimaker.dev/automatic-caching': 'src/app/features/automatic-caching/automatic-caching.content.ts | src/app/features/feature-diagram/scenes/automatic-caching.scene.ts',
        }
    },
    {
        path: 'privacy-policy', component: PrivacyComponent, data: {
            'https://apimaker.dev/privacy-policy': 'src/app/privacy/privacy.component.html',
        }
    },
    {
        path: 'platform-tree', component: PlatfromtreeComponent, data: {
            'https://apimaker.dev/platform-tree': 'src/app/platfromtree/platfromtree.component.html',
        }
    },
    {
        path: 'automatic-backups', loadComponent: () => import('./features/automatic-backups/automatic-backups.component').then(m => m.AutomaticBackupsComponent), data: {
            'https://apimaker.dev/automatic-backups': 'src/app/features/automatic-backups/automatic-backups.content.ts | src/app/features/feature-diagram/scenes/automatic-backups.scene.ts',
        }
    },
    {
        path: 'ai-reporting', loadComponent: () => import('./features/ai-reporting/ai-reporting.component').then(m => m.AiReportingComponent), data: {
            'https://apimaker.dev/ai-reporting': 'src/app/features/ai-reporting/ai-reporting.content.ts | src/app/features/feature-diagram/scenes/ai-reporting.scene.ts',
        }
    },
    {
        path: 'import-export', loadComponent: () => import('./features/import-export/import-export.component').then(m => m.ImportExportComponent), data: {
            'https://apimaker.dev/import-export': 'src/app/features/import-export/import-export.content.ts | src/app/features/feature-diagram/scenes/import-export.scene.ts',
        }
    },
    {
        path: 'database-migrations', loadComponent: () => import('./features/database-migrations/database-migrations.component').then(m => m.DatabaseMigrationsComponent), data: {
            'https://apimaker.dev/database-migrations': 'src/app/features/database-migrations/database-migrations.content.ts | src/app/features/feature-diagram/scenes/database-migrations.scene.ts',
        }
    },
    {
        path: 'ssr-websites', loadComponent: () => import('./features/ssr-websites/ssr-websites.component').then(m => m.SsrWebsitesComponent), data: {
            'https://apimaker.dev/ssr-websites': 'src/app/features/ssr-websites/ssr-websites.content.ts',
        }
    },
    {
        path: 'ai-assistant', loadComponent: () => import('./features/ai-assistant/ai-assistant.component').then(m => m.AiAssistantComponent), data: {
            'https://apimaker.dev/ai-assistant': 'src/app/features/ai-assistant/ai-assistant.content.ts',
        }
    },
    {
        path: 'ai-mcp-server', loadComponent: () => import('./features/ai-mcp-server/ai-mcp-server.component').then(m => m.AiMcpServerComponent), data: {
            'https://apimaker.dev/ai-mcp-server': 'src/app/features/ai-mcp-server/ai-mcp-server.content.ts',
        }
    },
    {
        path: 'database-installer', loadComponent: () => import('./features/database-installer/database-installer.component').then(m => m.DatabaseInstallerComponent), data: {
            'https://apimaker.dev/database-installer': 'src/app/features/database-installer/database-installer.content.ts',
        }
    },
    {
        path: 'sqlite-store', loadComponent: () => import('./features/sqlite-store/sqlite-store.component').then(m => m.SqliteStoreComponent), data: {
            'https://apimaker.dev/sqlite-store': 'src/app/features/sqlite-store/sqlite-store.content.ts',
        }
    },
    {
        path: 'git-deployment', loadComponent: () => import('./features/git-deployment/git-deployment.component').then(m => m.GitDeploymentComponent), data: {
            'https://apimaker.dev/git-deployment': 'src/app/features/git-deployment/git-deployment.content.ts | src/app/features/feature-diagram/scenes/git-deployment.scene.ts',
        }
    },
    {
        path: 'access-management', loadComponent: () => import('./features/access-management/access-management.component').then(m => m.AccessManagementComponent), data: {
            'https://apimaker.dev/access-management': 'src/app/features/access-management/access-management.content.ts | src/app/features/feature-diagram/scenes/access-management.scene.ts',
        }
    },
    {
        path: 'rate-limiting', loadComponent: () => import('./features/rate-limiting/rate-limiting.component').then(m => m.RateLimitingComponent), data: {
            'https://apimaker.dev/rate-limiting': 'src/app/features/rate-limiting/rate-limiting.content.ts | src/app/features/feature-diagram/scenes/rate-limiting.scene.ts',
        }
    },
    {
        path: 'api-security-report', loadComponent: () => import('./features/api-security-report/api-security-report.component').then(m => m.ApiSecurityReportComponent), data: {
            'https://apimaker.dev/api-security-report': 'src/app/features/api-security-report/api-security-report.content.ts | src/app/features/feature-diagram/scenes/api-security-report.scene.ts',
        }
    },
    {
        path: 'internationalization', loadComponent: () => import('./features/internationalization/internationalization.component').then(m => m.InternationalizationComponent), data: {
            'https://apimaker.dev/internationalization': 'src/app/features/internationalization/internationalization.content.ts | src/app/features/feature-diagram/scenes/internationalization.scene.ts',
        }
    },
    {
        path: 'monitoring', loadComponent: () => import('./features/monitoring/monitoring.component').then(m => m.MonitoringComponent), data: {
            'https://apimaker.dev/monitoring': 'src/app/features/monitoring/monitoring.content.ts | src/app/features/feature-diagram/scenes/monitoring.scene.ts',
        }
    },

    // Feature pages added with the features registry (src/app/features/features.ts).
    {
        path: 'schema-validation', loadComponent: () => import('./features/schema-validation/schema-validation.component').then(m => m.SchemaValidationComponent), data: {
            'https://apimaker.dev/schema-validation': 'src/app/features/schema-validation/schema-validation.content.ts | src/app/features/feature-diagram/scenes/schema-validation.scene.ts',
        }
    },
    {
        path: 'multi-tenant', loadComponent: () => import('./features/multi-tenant/multi-tenant.component').then(m => m.MultiTenantComponent), data: {
            'https://apimaker.dev/multi-tenant': 'src/app/features/multi-tenant/multi-tenant.content.ts | src/app/features/feature-diagram/scenes/multi-tenant.scene.ts',
        }
    },
    {
        path: 'hooks', loadComponent: () => import('./features/hooks/hooks.component').then(m => m.HooksComponent), data: {
            'https://apimaker.dev/hooks': 'src/app/features/hooks/hooks.content.ts | src/app/features/feature-diagram/scenes/hooks.scene.ts',
        }
    },
    {
        path: 'utility-classes', loadComponent: () => import('./features/utility-classes/utility-classes.component').then(m => m.UtilityClassesComponent), data: {
            'https://apimaker.dev/utility-classes': 'src/app/features/utility-classes/utility-classes.content.ts | src/app/features/feature-diagram/scenes/utility-classes.scene.ts',
        }
    },
    {
        path: 'security', loadComponent: () => import('./features/security/security.component').then(m => m.SecurityComponent), data: {
            'https://apimaker.dev/security': 'src/app/features/security/security.content.ts | src/app/features/feature-diagram/scenes/security.scene.ts',
        }
    },
    {
        path: 'developer-tools', loadComponent: () => import('./features/developer-tools/developer-tools.component').then(m => m.DeveloperToolsComponent), data: {
            'https://apimaker.dev/developer-tools': 'src/app/features/developer-tools/developer-tools.content.ts | src/app/features/feature-diagram/scenes/developer-tools.scene.ts',
        }
    },
    {
        path: 'index-maker', loadComponent: () => import('./features/index-maker/index-maker.component').then(m => m.IndexMakerComponent), data: {
            'https://apimaker.dev/index-maker': 'src/app/features/index-maker/index-maker.content.ts | src/app/features/feature-diagram/scenes/index-maker.scene.ts',
        }
    },

    // Deployment architectures : the list, and a page per architecture (src/app/architectures/architectures.ts).
    // Loaded on demand : the pages carry the diagram engine and every scene.
    { path: 'architectures', loadComponent: loadArchitecturesIndex },
    ...ARCHITECTURE_SLUGS.map(slug => ({ path: `architectures/${slug}`, loadComponent: loadArchitecturePage, data: { slug } })),

    // The move from the backend you run today, opened by the buttons of the architectures page. Loaded on demand, with
    // the diagram engine of the architectures.
    { path: 'architectures/migration', loadComponent: loadMigrationPage },

    // Microservices : their page, opened by the button under the levels of the architectures page, and a page per pattern
    // (src/app/microservices/microservices.ts). Each service is an admin account of one installation. Loaded on demand,
    // with the diagram engine of the architectures.
    { path: 'architectures/microservices', loadComponent: loadMicroservicesIndex },
    ...MICROSERVICE_SLUGS.map(slug => ({ path: `architectures/microservices/${slug}`, loadComponent: loadMicroservicePage, data: { slug } })),

    // Comparisons, a page per database and guides (src/app/topic-pages) : one page component, and the content of the
    // family resolved with the page, so it is in the prerendered HTML.
    ...Object.entries(TOPIC_SLUGS).flatMap(([family, slugs]) => ['index', ...slugs].map(slug => ({
        path: slug === 'index' ? family : `${family}/${slug}`,
        loadComponent: loadTopicPage,
        data: { family, slug },
        resolve: { page: resolveTopicPage },
    }))),
];

// Files each architecture page is made of : build-work/sitemap.ts reads these lines for the last modified dates.
// Nothing in the app uses them, so they stay out of the bundle.
export const ARCHITECTURE_PAGE_FILES = {
    'https://apimaker.dev/architectures': 'src/app/architectures/architectures-index/architectures-index.component.html | src/app/architectures/architectures.ts',
    'https://apimaker.dev/architectures/single-server': 'src/app/architectures/content/single-server.content.ts | src/app/architectures/scenes/single-server.scene.ts',
    'https://apimaker.dev/architectures/separate-database': 'src/app/architectures/content/separate-database.content.ts | src/app/architectures/scenes/separate-database.scene.ts',
    'https://apimaker.dev/architectures/dedicated-data-tier': 'src/app/architectures/content/dedicated-data-tier.content.ts | src/app/architectures/scenes/dedicated-data-tier.scene.ts',
    'https://apimaker.dev/architectures/environments': 'src/app/architectures/content/environments.content.ts | src/app/architectures/scenes/environments.scene.ts',
    'https://apimaker.dev/architectures/load-balanced': 'src/app/architectures/content/load-balanced.content.ts | src/app/architectures/scenes/load-balanced.scene.ts',
    'https://apimaker.dev/architectures/realtime-websockets': 'src/app/architectures/content/realtime-websockets.content.ts | src/app/architectures/scenes/realtime-websockets.scene.ts',
    'https://apimaker.dev/architectures/multi-project': 'src/app/architectures/content/multi-project.content.ts | src/app/architectures/scenes/multi-project.scene.ts',
    'https://apimaker.dev/architectures/multi-tenant': 'src/app/architectures/content/multi-tenant.content.ts | src/app/architectures/scenes/multi-tenant.scene.ts',
    'https://apimaker.dev/architectures/clustered-data': 'src/app/architectures/content/clustered-data.content.ts | src/app/architectures/scenes/clustered-data.scene.ts',
    'https://apimaker.dev/architectures/high-availability': 'src/app/architectures/content/high-availability.content.ts | src/app/architectures/scenes/high-availability.scene.ts',
    'https://apimaker.dev/architectures/multi-cloud': 'src/app/architectures/content/multi-cloud.content.ts | src/app/architectures/scenes/multi-cloud.scene.ts',
    'https://apimaker.dev/architectures/geo-routing': 'src/app/architectures/content/geo-routing.content.ts | src/app/architectures/scenes/geo-routing.scene.ts',
    'https://apimaker.dev/architectures/global-enterprise': 'src/app/architectures/content/global-enterprise.content.ts | src/app/architectures/scenes/global-enterprise.scene.ts',
};

// Files of the migration page, for build-work/sitemap.ts like the lines above. Out of the bundle too.
export const MIGRATION_PAGE_FILES = {
    'https://apimaker.dev/architectures/migration': 'src/app/architectures/migration/migration-page/migration-page.component.html | src/app/architectures/migration/migration.ts | src/app/architectures/migration/migration.scene.ts',
};

// Files each microservices page is made of, for build-work/sitemap.ts like the lines above. Out of the bundle too.
export const MICROSERVICE_PAGE_FILES = {
    'https://apimaker.dev/architectures/microservices': 'src/app/microservices/microservices-index/microservices-index.component.html | src/app/microservices/microservices-index/microservices-index.component.ts | src/app/microservices/microservices.ts',
    'https://apimaker.dev/architectures/microservices/service-per-account': 'src/app/microservices/content/service-per-account.content.ts | src/app/microservices/scenes/service-per-account.scene.ts',
};

// Files the pages of API Maker Enterprise are made of, for build-work/sitemap.ts like the lines above. Out of the bundle too.
export const ENTERPRISE_PAGE_FILES = {
    'https://apimaker.dev/enterprise': 'src/app/enterprise/enterprise-page/enterprise-page.component.html | src/app/enterprise/enterprise.ts | src/app/shared/editions.ts',
    'https://apimaker.dev/enterprise/compare': 'src/app/enterprise/enterprise-compare/enterprise-compare.component.html | src/app/enterprise/enterprise-compare.content.ts',
    'https://apimaker.dev/enterprise/videos': 'src/app/enterprise/enterprise-videos/enterprise-videos.component.html | src/app/videos/data/catalog.ts',
};

// Files each topic page is made of, for build-work/sitemap.ts like the lines above. Out of the bundle too.
export const TOPIC_PAGE_FILES = {
    'https://apimaker.dev/supabase-alternative': 'src/app/topic-pages/supabase-alternative.content.ts | src/app/shared/editions.ts | src/app/topic-pages/supabase-alternative.walk.ts',
    'https://apimaker.dev/supabase-alternative/self-hosted': 'src/app/topic-pages/supabase-alternative.content.ts | src/app/topic-pages/supabase-alternative.walk.ts',
    'https://apimaker.dev/supabase-alternative/migrate': 'src/app/topic-pages/supabase-alternative.content.ts | src/app/topic-pages/supabase-alternative.walk.ts',
    'https://apimaker.dev/supabase-alternative/pricing': 'src/app/topic-pages/supabase-alternative.content.ts | src/app/topic-pages/supabase-alternative.walk.ts | src/app/topic-pages/supabase-bill/supabase-bill.component.ts',
    'https://apimaker.dev/supabase-alternative/rest-api': 'src/app/topic-pages/supabase-alternative.content.ts | src/app/topic-pages/supabase-alternative.walk.ts',
    'https://apimaker.dev/supabase-alternative/auth': 'src/app/topic-pages/supabase-alternative.content.ts | src/app/topic-pages/supabase-alternative.walk.ts',
    'https://apimaker.dev/supabase-alternative/emails-and-sms': 'src/app/topic-pages/supabase-alternative.content.ts | src/app/topic-pages/supabase-alternative.walk.ts',
    'https://apimaker.dev/supabase-alternative/row-level-security': 'src/app/topic-pages/supabase-alternative.content.ts | src/app/topic-pages/supabase-alternative.walk.ts',
    'https://apimaker.dev/supabase-alternative/storage': 'src/app/topic-pages/supabase-alternative.content.ts | src/app/topic-pages/supabase-alternative.walk.ts',
    'https://apimaker.dev/supabase-alternative/realtime': 'src/app/topic-pages/supabase-alternative.content.ts | src/app/topic-pages/supabase-alternative.walk.ts',
    'https://apimaker.dev/supabase-alternative/edge-functions': 'src/app/topic-pages/supabase-alternative.content.ts | src/app/topic-pages/supabase-alternative.walk.ts',
    'https://apimaker.dev/supabase-alternative/graphql': 'src/app/topic-pages/supabase-alternative.content.ts | src/app/topic-pages/supabase-alternative.walk.ts',
    'https://apimaker.dev/supabase-alternative/cron': 'src/app/topic-pages/supabase-alternative.content.ts | src/app/topic-pages/supabase-alternative.walk.ts',
    'https://apimaker.dev/supabase-alternative/queues': 'src/app/topic-pages/supabase-alternative.content.ts | src/app/topic-pages/supabase-alternative.walk.ts',
    'https://apimaker.dev/supabase-alternative/vector': 'src/app/topic-pages/supabase-alternative.content.ts | src/app/topic-pages/supabase-alternative.walk.ts',
    'https://apimaker.dev/supabase-alternative/studio': 'src/app/topic-pages/supabase-alternative.content.ts | src/app/topic-pages/supabase-alternative.walk.ts',
    'https://apimaker.dev/supabase-alternative/local-development': 'src/app/topic-pages/supabase-alternative.content.ts | src/app/topic-pages/supabase-alternative.walk.ts',
    'https://apimaker.dev/supabase-alternative/client-libraries': 'src/app/topic-pages/supabase-alternative.content.ts | src/app/topic-pages/supabase-alternative.walk.ts',
    'https://apimaker.dev/supabase-alternative/compatibility': 'src/app/topic-pages/supabase-alternative.content.ts | src/app/topic-pages/supabase-alternative.walk.ts',
    'https://apimaker.dev/supabase-alternative/lovable': 'src/app/topic-pages/supabase-alternative.content.ts | src/app/topic-pages/supabase-alternative.walk.ts',
    'https://apimaker.dev/supabase-compatible-projects': 'src/app/topic-pages/supabase-compatible-projects.content.ts | src/app/shared/midday-data.ts | src/app/shared/atomic-crm-data.ts | src/app/shared/grida-data.ts | src/app/shared/zola-data.ts | src/app/topic-pages/supabase-alternative.walk.ts',
    'https://apimaker.dev/supabase-compatible-projects/zola': 'src/app/topic-pages/zola.content.ts | src/app/shared/zola-data.ts',
    'https://apimaker.dev/supabase-compatible-projects/grida': 'src/app/topic-pages/grida.content.ts | src/app/shared/grida-data.ts',
    'https://apimaker.dev/supabase-compatible-projects/atomic-crm': 'src/app/topic-pages/atomic-crm.content.ts | src/app/shared/atomic-crm-data.ts',
    'https://apimaker.dev/supabase-compatible-projects/midday': 'src/app/topic-pages/supabase-compatible-projects.content.ts | src/app/shared/midday-data.ts | src/app/topic-pages/supabase-alternative.walk.ts',
    'https://apimaker.dev/blog': 'src/app/topic-pages/blog.content.ts',
    'https://apimaker.dev/blog/html-to-pdf-nodejs-without-puppeteer': 'src/app/topic-pages/blog-html-to-pdf.content.ts | src/app/shared/pdf-benchmark-data.ts',
    'https://apimaker.dev/datasets': 'src/app/topic-pages/datasets.content.ts | build-work/datasets-meta.ts | build-work/datasets.ts',
    'https://apimaker.dev/datasets/open-source-supabase-projects': 'src/app/topic-pages/datasets.content.ts | build-work/datasets/open-source-supabase-projects.json | build-work/datasets.ts',
    'https://apimaker.dev/open-source': 'src/app/topic-pages/open-source.content.ts | src/app/shared/editions.ts',
    'https://apimaker.dev/supabase-alternative-in-rust': 'src/app/topic-pages/supabase-alternative-in-rust.content.ts | src/app/shared/editions.ts | src/app/topic-pages/supabase-alternative.walk.ts',
    'https://apimaker.dev/api-maker-one-click-install-options': 'src/app/topic-pages/install.content.ts | public/v4/docker-compose.yml | src/app/topic-pages/rest-api.walk.ts',
    'https://apimaker.dev/compare': 'src/app/topic-pages/compare.content.ts | src/app/topic-pages/rest-api.walk.ts',
    'https://apimaker.dev/compare/supabase': 'src/app/topic-pages/compare.content.ts | src/app/topic-pages/supabase-benchmark.content.ts | src/app/shared/supabase-benchmark-data.ts | src/app/topic-pages/rest-api.walk.ts',
    'https://apimaker.dev/compare/supabase-alternatives': 'src/app/topic-pages/compare-supabase.content.ts | src/app/shared/supabase-alternatives-data.ts | src/app/topic-pages/supabase-alternative.walk.ts',
    'https://apimaker.dev/compare/supabase-vs-firebase': 'src/app/topic-pages/compare-supabase.content.ts | src/app/topic-pages/supabase-alternative.walk.ts',
    'https://apimaker.dev/compare/supabase-vs-appwrite': 'src/app/topic-pages/compare-supabase.content.ts | src/app/topic-pages/supabase-alternative.walk.ts',
    'https://apimaker.dev/compare/supabase-vs-pocketbase': 'src/app/topic-pages/compare-supabase.content.ts | src/app/topic-pages/supabase-alternative.walk.ts',
    'https://apimaker.dev/compare/supabase-vs-neon': 'src/app/topic-pages/compare-supabase.content.ts | src/app/topic-pages/supabase-alternative.walk.ts',
    'https://apimaker.dev/compare/supabase-vs-convex': 'src/app/topic-pages/compare-supabase.content.ts | src/app/topic-pages/supabase-alternative.walk.ts',
    'https://apimaker.dev/compare/supabase-vs-nhost': 'src/app/topic-pages/compare-supabase.content.ts | src/app/topic-pages/supabase-alternative.walk.ts',
    'https://apimaker.dev/compare/supabase-vs-hasura': 'src/app/topic-pages/compare-supabase.content.ts | src/app/topic-pages/supabase-alternative.walk.ts',
    'https://apimaker.dev/compare/supabase-vs-planetscale': 'src/app/topic-pages/compare-supabase.content.ts | src/app/topic-pages/supabase-alternative.walk.ts',
    'https://apimaker.dev/compare/supabase-vs-mongodb': 'src/app/topic-pages/compare-supabase.content.ts | src/app/topic-pages/supabase-alternative.walk.ts',
    'https://apimaker.dev/compare/supabase-vs-amplify': 'src/app/topic-pages/compare-supabase.content.ts | src/app/topic-pages/supabase-alternative.walk.ts',
    'https://apimaker.dev/compare/hasura': 'src/app/topic-pages/compare.content.ts | src/app/topic-pages/rest-api.walk.ts',
    'https://apimaker.dev/compare/postgrest': 'src/app/topic-pages/compare.content.ts | src/app/topic-pages/rest-api.walk.ts',
    'https://apimaker.dev/compare/dreamfactory': 'src/app/topic-pages/compare.content.ts | src/app/topic-pages/rest-api.walk.ts',
    'https://apimaker.dev/compare/directus': 'src/app/topic-pages/compare.content.ts | src/app/topic-pages/rest-api.walk.ts',
    'https://apimaker.dev/compare/xano': 'src/app/topic-pages/compare.content.ts | src/app/topic-pages/rest-api.walk.ts',
    'https://apimaker.dev/compare/firebase': 'src/app/topic-pages/compare.content.ts | src/app/topic-pages/rest-api.walk.ts',
    'https://apimaker.dev/rest-api': 'src/app/topic-pages/rest-api.content.ts | src/app/topic-pages/rest-api.walk.ts',
    'https://apimaker.dev/rest-api/postgresql': 'src/app/topic-pages/rest-api.content.ts | src/app/topic-pages/rest-api.walk.ts',
    'https://apimaker.dev/rest-api/mysql': 'src/app/topic-pages/rest-api.content.ts | src/app/topic-pages/rest-api.walk.ts',
    'https://apimaker.dev/rest-api/mariadb': 'src/app/topic-pages/rest-api.content.ts | src/app/topic-pages/rest-api.walk.ts',
    'https://apimaker.dev/rest-api/sql-server': 'src/app/topic-pages/rest-api.content.ts | src/app/topic-pages/rest-api.walk.ts',
    'https://apimaker.dev/rest-api/oracle': 'src/app/topic-pages/rest-api.content.ts | src/app/topic-pages/rest-api.walk.ts',
    'https://apimaker.dev/rest-api/mongodb': 'src/app/topic-pages/rest-api.content.ts | src/app/topic-pages/rest-api.walk.ts',
    'https://apimaker.dev/rest-api/tidb': 'src/app/topic-pages/rest-api.content.ts | src/app/topic-pages/rest-api.walk.ts',
    'https://apimaker.dev/guides': 'src/app/topic-pages/guides.content.ts | src/app/topic-pages/guides-choosing.content.ts | src/app/topic-pages/rest-api.walk.ts',
    'https://apimaker.dev/guides/how-to-auto-generate-a-rest-api': 'src/app/topic-pages/guides.content.ts | src/app/topic-pages/rest-api.walk.ts',
    'https://apimaker.dev/guides/how-to-generate-rest-apis-from-databases': 'src/app/topic-pages/guides.content.ts | src/app/topic-pages/rest-api.walk.ts',
    'https://apimaker.dev/guides/how-to-create-apis-from-databases-instantly': 'src/app/topic-pages/guides.content.ts | src/app/topic-pages/rest-api.walk.ts',
    'https://apimaker.dev/guides/how-to-draw-an-er-diagram-of-a-database': 'src/app/topic-pages/guides.content.ts | src/app/topic-pages/rest-api.walk.ts',
    'https://apimaker.dev/guides/best-tools-to-generate-rest-apis-from-a-database': 'src/app/topic-pages/guides-choosing.content.ts | src/app/topic-pages/rest-api.walk.ts',
    'https://apimaker.dev/guides/rest-api-vs-database-connection': 'src/app/topic-pages/guides-choosing.content.ts | src/app/topic-pages/rest-api.walk.ts',
    'https://apimaker.dev/guides/how-to-secure-a-postgresql-api': 'src/app/topic-pages/guides-choosing.content.ts | src/app/topic-pages/rest-api.walk.ts',
    'https://apimaker.dev/guides/server-size-for-a-database-and-api': 'src/app/topic-pages/guides-choosing.content.ts | src/app/shared/benchmark-data.ts | src/app/topic-pages/rest-api.walk.ts | src/app/topic-pages/server-size/server-size.component.ts',
};

function loadVideosHub() {
    return import('./videos/videos-hub/videos-hub.component').then(m => m.VideosHubComponent);
}

function loadPlaylistPage() {
    return import('./videos/playlist-page/playlist-page.component').then(m => m.PlaylistPageComponent);
}

function loadWatchPage() {
    return import('./videos/watch-page/watch-page.component').then(m => m.WatchPageComponent);
}

// The chapters, the transcript… of the video : with the page, so in its prerendered HTML too
function resolveVideoDetails(route: ActivatedRouteSnapshot) {
    return import('./videos/data/details').then(m => m.VIDEO_DETAILS[route.data['video'] as string]?.());
}

function loadEnterprisePage() {
    return import('./enterprise/enterprise-page/enterprise-page.component').then(m => m.EnterprisePageComponent);
}

function loadEnterpriseCompare() {
    return import('./enterprise/enterprise-compare/enterprise-compare.component').then(m => m.EnterpriseCompareComponent);
}

function loadEnterpriseVideos() {
    return import('./enterprise/enterprise-videos/enterprise-videos.component').then(m => m.EnterpriseVideosComponent);
}

function loadArchitecturesIndex() {
    return import('./architectures/architectures-index/architectures-index.component').then(m => m.ArchitecturesIndexComponent);
}

function loadArchitecturePage() {
    return import('./architectures/architecture-page/architecture-page.component').then(m => m.ArchitecturePageComponent);
}

function loadMigrationPage() {
    return import('./architectures/migration/migration-page/migration-page.component').then(m => m.MigrationPageComponent);
}

function loadMicroservicesIndex() {
    return import('./microservices/microservices-index/microservices-index.component').then(m => m.MicroservicesIndexComponent);
}

function loadMicroservicePage() {
    return import('./microservices/microservice-page/microservice-page.component').then(m => m.MicroservicePageComponent);
}

function loadTopicPage() {
    return import('./topic-pages/topic-page.component').then(m => m.TopicPageComponent);
}

// The content of a topic page : only the file of its family loads
function resolveTopicPage(route: ActivatedRouteSnapshot) {
    const slug = route.data['slug'] as string;
    const family = route.data['family'] as string;
    switch (family) {
        case 'supabase-alternative': return import('./topic-pages/supabase-alternative.content').then(m => m.SUPABASE_PAGES[slug]);
        case 'supabase-compatible-projects': return import('./topic-pages/supabase-compatible-projects.content').then(m => m.COMPATIBLE_PAGES[slug]);
        case 'compare': return import('./topic-pages/compare.content').then(m => m.COMPARE_PAGES[slug]);
        case 'rest-api': return import('./topic-pages/rest-api.content').then(m => m.REST_API_PAGES[slug]);
        case 'blog': return import('./topic-pages/blog.content').then(m => m.BLOG_PAGES[slug]);
        case 'datasets': return import('./topic-pages/datasets.content').then(m => m.DATASET_PAGES[slug]);
        case 'open-source': return import('./topic-pages/open-source.content').then(m => m.OPEN_SOURCE_PAGE);
        case 'supabase-alternative-in-rust': return import('./topic-pages/supabase-alternative-in-rust.content').then(m => m.RUST_PAGE);
        case 'api-maker-one-click-install-options': return import('./topic-pages/install.content').then(m => m.INSTALL_PAGE);
        default: return import('./topic-pages/guides.content').then(m => m.GUIDE_PAGES[slug]);
    }
}

@NgModule({
    imports: [RouterModule.forRoot(routes)],
    exports: [RouterModule]
})
export class AppRoutingModule {
}
