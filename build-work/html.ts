/**
 * Last touches on the prerendered pages of the build (dist/api_maker_website/browser), right after `ng build` :
 *
 * - data-cfasync="false" on every script the Angular build wrote (main, polyfills). Cloudflare, in front of apimaker.dev,
 *   has Rocket Loader : it rewrites every script it may and puts its own loader in their place, a script which held the
 *   first paint of each page (Lighthouse "render-blocking requests", 10 Dec 2026). A script with data-cfasync="false" is
 *   left alone ; src/index.html gives the attribute to its own scripts.
 * - No inline event handler : Rocket Loader takes those too, and put its loader in front of the one the critical CSS
 *   step writes, <link rel="stylesheet" href="styles-….css" media="print" onload="this.media='all'"> (the global
 *   styles, loaded without holding the first paint). A script with data-cfasync="false" right after the link does
 *   the same.
 * - fetchpriority="low" on the scripts of the app (<script type="module"> and <link rel="modulepreload">). A page is
 *   drawn from its prerendered HTML and inline CSS : the scripts only make it interactive. At the same priority as the
 *   largest image of the page, their 230 KB came first and held that image back (Lighthouse : 99 on /about, the video
 *   pages) ; now the image and the fonts go first, the scripts right after.
 * - A preload of the Font Awesome subsets a page shows besides the solid one (src/index.html preloads that one) : asked for
 *   by the CSS, the regular and brands fonts came after the first paint and their icons pushed the text around them
 *   (Lighthouse : layout shifts of 0.04).
 * - A preload of the largest image of the first screen, the <img fetchpriority="high"> of the page (video players,
 *   /about, /download), with its srcset and sizes : it leaves before the fonts (requests of one priority are served
 *   in their order ; the text is drawn in Rubik Fallback meanwhile), before the parser has reached the image and
 *   before the lazy images near the screen (45 video cards on /videos) take the line.
 * - data-theme="light" on <html>. src/index.html says "dark" for the build only : the critical CSS step of the prerender
 *   (Critters) inlines the global rules whose selectors match the page, and only with that attribute does it keep the
 *   [data-theme="dark"] ones. The first script of the page sets the visitor's theme before the first paint ; "light" is
 *   for a browser without scripts.
 *
 * Only the pages of the Angular app are touched (an <app-root> inside) : the HTML files copied from public/ stay as
 * they are. Runs in `npm run build`, or on another build folder : `... build-work/html.ts <folder>`.
 */
import * as fs from 'fs';
import * as path from 'path';

const ROOT = path.join(__dirname, '..');
const OUT = path.resolve(process.argv[2] ?? path.join(ROOT, 'dist', 'api_maker_website', 'browser'));

// <script> tags of JavaScript : no type, a JavaScript type or module. Data (JSON, JSON-LD) is no business of Rocket Loader
const isJavaScript = (attributes: string): boolean => {
    const type = /\stype\s*=\s*["']?([^"'\s>]+)/i.exec(attributes)?.[1]?.toLowerCase();
    return !type || type === 'module' || type === 'text/javascript' || type === 'application/javascript';
};

// The link of the global styles as the critical CSS step writes it, and the same without an inline event handler : the
// stylesheet is applied once loaded (link.sheet is there when it already is)
const ASYNC_STYLES = /<link rel="stylesheet" href="([^"]+\.css)" media="print" onload="this\.media='all'">/g;
const asyncStyles = (href: string): string => `<link rel="stylesheet" href="${href}" media="print">`
    + `<script data-cfasync="false">(function (link) { function apply() { link.media = 'all'; } `
    + `if (link.sheet) apply(); else link.addEventListener('load', apply); })(document.currentScript.previousElementSibling);</script>`;

// The Font Awesome styles besides solid : the class a page shows them with, the subset in its @font-face (src/index.html)
const ICON_STYLES = [
    { uses: /class="[^"]*\b(fa-regular|far)\b/, font: /\/assets\/fonts\/fontawesome\/fa-regular-400-subset\.[0-9a-f]+\.woff2/ },
    { uses: /class="[^"]*\b(fa-brands|fab)\b/, font: /\/assets\/fonts\/fontawesome\/fa-brands-400-subset\.[0-9a-f]+\.woff2/ },
];
const SOLID_PRELOAD = /<link rel="preload" href="\/assets\/fonts\/fontawesome\/fa-solid-900-subset[^"]*" as="font" type="font\/woff2" crossorigin>/;

function preloadIconFonts(html: string): string {
    const head = html.slice(0, html.indexOf('<body'));
    const body = html.slice(head.length);
    const solid = SOLID_PRELOAD.exec(head);
    if (!solid) return html;
    const links = ICON_STYLES
        .map(style => (style.uses.test(body) ? style.font.exec(head)?.[0] : undefined))
        .filter((url): url is string => !!url && !head.includes(`<link rel="preload" href="${url}"`))
        .map(url => `<link rel="preload" href="${url}" as="font" type="font/woff2" crossorigin>`);
    return links.length ? html.replace(solid[0], solid[0] + links.join('')) : html;
}

function preloadLcpImage(html: string): string {
    const head = html.slice(0, html.indexOf('<body'));
    if (head.includes('<link rel="preload" as="image"')) return html;
    const body = html.slice(head.length);
    const found = /<img\b[^>]*\sfetchpriority="high"[^>]*>/i.exec(body);
    const fonts = /<link rel="preload" href="[^"]*" as="font"[^>]*>/.exec(head);
    if (!found || !fonts) return html;
    const of = (tag: string, name: string) => new RegExp(`\\s${name}="([^"]*)"`, 'i').exec(tag)?.[1];
    // An image in a <picture> whose first <source> names a media query (the poster of the tour of the home page, for a
    // tablet or a computer only) : the preload says the same media, so a phone loads nothing
    const before = body.slice(0, found.index);
    const opened = before.lastIndexOf('<picture');
    const source = opened > before.lastIndexOf('</picture>') ? /<source\b[^>]*>/i.exec(before.slice(opened))?.[0] : undefined;
    let link: string;
    if (source && of(source, 'srcset')) {
        const srcset = of(source, 'srcset')!;
        const media = of(source, 'media');
        const sizes = of(source, 'sizes');
        const type = of(source, 'type');
        const href = srcset.split(',').map(item => item.trim().split(/\s+/)[0]).pop()!;
        link = `<link rel="preload" as="image" href="${href}" imagesrcset="${srcset}"` + (sizes ? ` imagesizes="${sizes}"` : '')
            + (media ? ` media="${media}"` : '') + (type ? ` type="${type}"` : '') + ' fetchpriority="high">';
    } else {
        const src = of(found[0], 'src');
        if (!src || src.startsWith('data:')) return html;
        const srcset = of(found[0], 'srcset');
        const sizes = of(found[0], 'sizes');
        link = `<link rel="preload" as="image" href="${src}"` + (srcset ? ` imagesrcset="${srcset}"` : '')
            + (sizes ? ` imagesizes="${sizes}"` : '') + ' fetchpriority="high">';
    }
    return html.slice(0, fonts.index) + link + html.slice(fonts.index);
}

function touch(html: string): string {
    html = html.replace(/<script\b([^>]*)>/gi, (tag, attributes: string) => {
        if (/\sdata-cfasync\s*=/i.test(attributes) || !isJavaScript(attributes)) return tag;
        return `<script data-cfasync="false"${attributes}>`;
    });
    html = html.replace(ASYNC_STYLES, (_link, href: string) => asyncStyles(href));
    html = html.replace(/<(script|link)\b([^>]*)>/gi, (tag, name: string, attributes: string) => {
        const module = name.toLowerCase() === 'script' ? /\stype="module"/i.test(attributes) : /\srel="modulepreload"/i.test(attributes);
        if (!module || /\sfetchpriority\s*=/i.test(attributes)) return tag;
        return `<${name}${attributes} fetchpriority="low">`;
    });
    html = preloadIconFonts(html);
    html = preloadLcpImage(html);
    return html.replace(/<html\b([^>]*)\sdata-theme="dark"/i, '<html$1 data-theme="light"');
}

function pages(folder: string, found: string[] = []): string[] {
    for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
        const full = path.join(folder, entry.name);
        if (entry.isDirectory()) pages(full, found);
        else if (entry.name.endsWith('.html')) found.push(full);
    }
    return found;
}

// Like llms.ts, a failure never stops the build : the site goes online, its pages as the Angular build wrote them
function main(): void {
    let found = 0;
    let scripts = 0;
    for (const file of pages(OUT)) {
        const html = fs.readFileSync(file, 'utf8');
        if (!/<app-root\b/i.test(html)) continue;
        found++;
        const next = touch(html);
        if (next === html) continue;
        scripts += (next.match(/data-cfasync="false"/g) ?? []).length - (html.match(/data-cfasync="false"/g) ?? []).length;
        fs.writeFileSync(file, next, 'utf8');
    }
    if (found) console.log(`build-work/html.ts : ${found} pages, data-cfasync="false" added to ${scripts} scripts (${OUT})`);
    else console.error(`build-work/html.ts : no prerendered page in ${OUT}`);
}

try {
    main();
} catch (error) {
    console.error('build-work/html.ts failed :', error);
}

