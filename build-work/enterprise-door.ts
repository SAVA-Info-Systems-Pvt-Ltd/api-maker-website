/**
 * One door to API Maker Enterprise (owner's rule, 16 Dec 2026 : src/app/shared/editions.ts). Everything about Enterprise starts
 * from /enterprise, and this check stops the build when a page breaks that :
 *
 * - a page outside Enterprise links a page behind the door : a feature, a database, an architecture or a video which
 *   Enterprise alone has, its comparison or its videos. Link /enterprise, or a card of it (/enterprise#oracle) ;
 * - a page other than /enterprise links /enterprise/compare ;
 * - the search of the site lists a page behind the door : it lists the cards of /enterprise ;
 * - /open-source names Enterprise.
 *
 * It reads the links (<a href>) of the prerendered pages of the build. A new page about Enterprise is put behind the door in
 * src/app/shared/editions.ts, or in src/app/videos/enterprise-series.ts for a video : nothing to change here. Runs in
 * `npm run build`, or on another build folder : `... build-work/enterprise-door.ts <folder>`.
 */
import * as fs from 'fs';
import * as path from 'path';

const ROOT = path.join(__dirname, '..');
const APP = path.join(ROOT, 'src', 'app');
const OUT = path.resolve(process.argv[2] ?? path.join(ROOT, 'dist', 'api_maker_website', 'browser'));
const SITE = 'https://apimaker.dev';

const editions = require(path.join(APP, 'shared', 'editions'));
const { ENTERPRISE_VIDEOS } = require(path.join(APP, 'videos', 'enterprise-series'));
const { SITE_PAGES } = require(path.join(APP, 'site-search', 'site-pages'));

const DOOR: string = editions.ENTERPRISE.path;
const COMPARE: string = editions.ENTERPRISE_COMPARE_PATH;
const BEHIND = new Set<string>([
    COMPARE,
    editions.ENTERPRISE_VIDEOS_PATH,
    ...[...editions.ENTERPRISE_ONLY].map((slug: string) => `/${slug}`),
    ...editions.ENTERPRISE_DATABASE_PAGES,
    ...[...editions.ENTERPRISE_ARCHITECTURES].map((slug: string) => `/architectures/${slug}`),
    ...[...ENTERPRISE_VIDEOS].map((slug: string) => `/videos/${slug}`),
]);

// The page a link opens, without its place and its query : "/enterprise" for https://apimaker.dev/enterprise/#oracle
function pageOf(href: string): string {
    const own = href.startsWith(SITE) ? href.slice(SITE.length) || '/' : href;
    if (!own.startsWith('/')) return '';
    const page = own.split(/[?#]/)[0];
    return page.length > 1 ? page.replace(/\/$/, '') : page;
}

// Every page of the app in the build : its address, and its HTML without scripts and styles (the state of the app and the
// structured data are in scripts)
function pages(): Map<string, string> {
    const found = new Map<string, string>();
    const walk = (dir: string) => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
            const full = path.join(dir, entry.name);
            if (entry.isDirectory()) walk(full);
            if (entry.name !== 'index.html') continue;
            const html = fs.readFileSync(full, 'utf8');
            if (!html.includes('<router-outlet')) continue;
            const at = path.relative(OUT, dir).split(path.sep).join('/');
            found.set(`/${at}`, html.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, ''));
        }
    };
    walk(OUT);
    return found;
}

function main(): void {
    const all = pages();
    const problems: string[] = [];
    const said = new Set<string>();
    for (const [page, html] of all) {
        for (const [, href] of html.matchAll(/<a\b[^>]*?\shref="([^"]*)"/g)) {
            const to = pageOf(href);
            if (!to || to === page || said.has(`${page} ${to}`)) continue;
            if (to === COMPARE ? page !== DOOR : BEHIND.has(to) && page !== DOOR && !BEHIND.has(page)) {
                said.add(`${page} ${to}`);
                problems.push(to === COMPARE ? `${page} links ${to} : only ${DOOR} does` : `${page} links ${to} : link ${DOOR} instead`);
            }
        }
    }
    for (const page of SITE_PAGES) {
        if (BEHIND.has(pageOf(page.path))) problems.push(`The search of the site lists ${page.path} : list a card of ${DOOR} (build-work/llms.ts, sitePages)`);
    }
    if (/enterprise/i.test((all.get('/open-source') ?? '').replace(/\s(?:class|id|href)="[^"]*"/g, ''))) problems.push('/open-source names Enterprise');
    // A page behind the door which nobody opens from the door is lost : the check knows its family only from what exists
    const missing = [DOOR, ...BEHIND].filter(page => !all.has(page));
    for (const page of missing) problems.push(`${page} is behind the door of Enterprise, and is not in the build`);

    if (problems.length) {
        console.error(`❌  API Maker Enterprise starts from ${DOOR} only :`);
        for (const problem of problems) console.error(`    ${problem}`);
        process.exit(1);
    }
    console.log(`✅  ${all.size} pages, and the ${BEHIND.size} behind ${DOOR} are linked from it and from each other only.`);
}

main();
