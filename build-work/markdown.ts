/**
 * Writes the Markdown twin of every page of the site into the build (dist/api_maker_website/browser) : <path>.md next to
 * the folder of the page, and index.html.md for the home page (https://llmstxt.org). AI assistants read it in place of
 * the HTML : the text of the page, without its menus, animations and scripts. llms.txt says where the twins are, and
 * Caddy answers a page with its twin when the request asks for text/markdown (the Accept header).
 * No page links its twin : Google crawled the .md files it found linked and counted each one as a page it does not index
 * (Search Console, 10 Dec 2026). The owner chose to keep them out of its sight : Caddy sends them, and llms.txt which lists
 * them, with "noindex, nofollow".
 *
 * - The pages made from content files (features, guides, database pages, comparisons, architectures, microservices
 *   patterns, videos and playlists, API Maker Enterprise) are written from that content, with the builders of llms-full.txt
 *   (build-work/llms.ts) : the code of each example, the chapters and the transcript of each video.
 * - Every other page (home, about, download, the lists…) is written from its prerendered HTML : the text of the page
 *   between the navigation bar and the footer.
 * - A twin already in the build is kept : public/compare/supabase.md, written by llms.ts.
 * - A page with noindex (the preview of the prices) gets one too, for an assistant which is given its address : nothing lists it.
 *
 * Runs after the build (npm run markdown-twins), or on another build folder : `... build-work/markdown.ts <folder>`.
 * At the end every page which search engines may list must have a twin : a missing one is reported. Like llms.ts, a
 * failure never stops the build : the site goes online, its pages without a twin.
 */
import * as fs from 'fs';
import * as path from 'path';
import {
    MICROSERVICES_TEXT, MIGRATION_TEXT, SITE, about, architectureText, compareText, enterpriseText, featureText, hoursAndMinutes, load,
    microserviceText, migrationText, pageMarkdown, url, videoNotes,
} from './llms';

const ROOT = path.join(__dirname, '..');
const APP = path.join(ROOT, 'src', 'app');
const OUT = path.resolve(process.argv[2] ?? path.join(ROOT, 'dist', 'api_maker_website', 'browser'));

// The address of the twin of a page : /features → /features.md, / → /index.html.md
const twinPath = (pagePath: string) => (pagePath === '/' ? '/index.html.md' : `${pagePath.replace(/\/$/, '')}.md`);
const pageUrl = (pagePath: string) => (pagePath === '/' ? `${SITE}/` : SITE + pagePath);

const written = new Map<string, string>();   // twin path → how it was made

function write(pagePath: string, text: string, how: string): void {
    const twin = twinPath(pagePath);
    const file = path.join(OUT, twin);
    // A twin which came with public/ (llms.ts) stays as it is
    if (fs.existsSync(file) && !written.has(twin)) {
        written.set(twin, 'public');
        return;
    }
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, text.replace(/[ \t]+$/gm, '').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n', { encoding: 'utf8' });
    written.set(twin, how);
}

// The head and the end of a twin : what the page is, where it is, and what API Maker is
function twinDocument(pagePath: string, title: string, description: string, body: string[]): string {
    return [
        `# ${title}`, '', `> ${description}`, '',
        `- Page: ${pageUrl(pagePath)}`, `- This file: ${SITE}${twinPath(pagePath)}`, '',
        ...body, '',
        '## About API Maker', '', ...about(pagePath), '', `Every page of this site, in one file: ${SITE}/llms-full.txt`,
    ].join('\n');
}

// The text of llms-full.txt for one page, as a document of its own : its title line and its URL line go, and each
// heading goes up one level (### → ##). Lines of code blocks stay as they are.
function promote(lines: string[], skip: number): string[] {
    let code = false;
    return lines.slice(skip).map(line => {
        if (line.startsWith('```')) code = !code;
        return !code && /^#{3,6} /.test(line) ? line.slice(1) : line;
    });
}

// 0:07, 12:30, 1:02:03
function clock(seconds: number): string {
    const s = Math.max(0, Math.round(seconds));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const rest = String(s % 60).padStart(2, '0');
    return h ? `${h}:${String(m).padStart(2, '0')}:${rest}` : `${m}:${rest}`;
}

const minutes = (seconds: number) => `${Math.max(1, Math.round(seconds / 60))} min`;

// Where a video is in the course : its number and its part
function placeInCourse(video: any, playlists: any[], course: { playlist: string }[]): string {
    const index = course.findIndex(part => part.playlist === video.playlist);
    const part = playlists.find(list => list.slug === video.playlist);
    return `- Video ${video.number} of the course${part ? `, in part ${index + 1}: [${part.name}](${url(`videos/playlists/${part.slug}`)})` : ''}`;
}

// The same for a video of API Maker Enterprise : its series has its own parts and numbers
function placeInSeries(video: any, enterprise: { name: string; videosPath: string; course: any[] }): string {
    const part = enterprise.course.find(one => one.videos.includes(video.slug));
    return `- Video ${video.number} of the [videos of ${enterprise.name}](${SITE}${enterprise.videosPath}), in the part ${part?.name ?? ''}`;
}

function videoText(video: any, details: any, playlists: any[], place: string): string {
    const lists = playlists.filter(list => list.videos.includes(video.slug));
    const body = [
        place,
        `- Video on YouTube: https://www.youtube.com/watch?v=${video.youtubeId}`,
        `- Length: ${clock(video.seconds)}. Published: ${video.uploaded.slice(0, 10)}.`,
    ];
    if (lists.length) body.push(`- Playlists: ${lists.map(list => `[${list.title}](${url(`videos/playlists/${list.slug}`)})`).join(', ')}`);
    body.push(...videoNotes(video.slug), '');
    if (details?.learn?.length) {
        body.push('## What you learn', '');
        for (const line of details.learn) body.push(`- ${line}`);
        body.push('');
    }
    // The chapters as plain times : an address with ?t= is a page of its own for a search engine
    if (details?.chapters?.length) {
        body.push('## Chapters', '');
        for (const chapter of details.chapters) body.push(`- ${clock(chapter.t)} ${chapter.title}`);
        body.push('');
    }
    if (details?.transcript?.length) {
        body.push('## Transcript', '');
        for (const part of details.transcript) {
            if (part.title) body.push(`### ${part.title} (${clock(part.t)})`, '');
            body.push(part.text, '');
        }
    }
    const more = [video.docs, video.site].filter(Boolean);
    if (more.length) {
        body.push('## Read more', '');
        for (const link of more) body.push(`- [${link.label}](${link.url.startsWith('/') ? SITE + link.url : link.url})`);
        body.push('');
    }
    return twinDocument(`/videos/${video.slug}`, `${video.title} – API Maker video`, video.hook, body);
}

// A line of a video in a list : its number first (in the course, or in the series of Enterprise), the same on every page
const videoLine = (video: any) => `- ${video.number}. [${video.title}](${url(`videos/${video.slug}`)}) (${clock(video.seconds)})`;

// A part of the course lists its own videos, then the videos of its topic in other parts ; the complete course every part
function playlistText(list: any, videos: Map<string, any>, course: { playlist: string; videos: string[]; seconds: number }[], playlists: any[]): string {
    const index = course.findIndex(part => part.playlist === list.slug);
    const body: string[] = [];
    if (list.slug === 'complete-course') {
        body.push(`- ${list.videos.length} videos in ${course.length} parts, ${minutes(list.seconds)}`, '');
        course.forEach((part, i) => {
            const name = playlists.find(other => other.slug === part.playlist)?.name ?? part.playlist;
            body.push(`## Part ${i + 1}: [${name}](${url(`videos/playlists/${part.playlist}`)})`, '');
            for (const slug of part.videos) if (videos.has(slug)) body.push(videoLine(videos.get(slug)));
            body.push('');
        });
    } else if (index >= 0) {
        const part = course[index];
        const own = part.videos.map(slug => videos.get(slug)).filter(Boolean);
        body.push(`- Part ${index + 1} of ${course.length} of the course: videos ${own[0].number} to ${own[own.length - 1].number}, ${minutes(part.seconds)}`,
            '', '## Videos, in order', '');
        for (const video of own) body.push(`${videoLine(video)}: ${video.hook}`);
        const extras = list.videos.filter((slug: string) => !part.videos.includes(slug)).map((slug: string) => videos.get(slug)).filter(Boolean);
        if (extras.length) {
            body.push('', '## Also on this topic, in other parts', '');
            for (const video of extras) body.push(videoLine(video));
        }
    } else {
        body.push(`- ${list.videos.length} videos, ${minutes(list.seconds)}`, '', '## Videos, in order', '');
        for (const slug of list.videos) if (videos.has(slug)) body.push(`${videoLine(videos.get(slug))}: ${videos.get(slug).hook}`);
    }
    return twinDocument(`/videos/playlists/${list.slug}`, list.title, list.description, body);
}

// The pages made from content files
function fromContent(): void {
    const data = load();
    const { enterprise } = data;
    for (const feature of [...data.features, ...enterprise.features]) {
        const info = data.pages.get(feature.slug);
        if (!info) continue;
        write(`/${feature.slug}`, twinDocument(`/${feature.slug}`, info.name, info.metaDescription ?? feature.short,
            promote(featureText(feature, info, data.codeLangOf), 4)), 'content');
    }
    for (const page of [...data.topics.flatMap(family => family.pages), ...enterprise.databases]) write(page.path, pageMarkdown(page, data.codeLangOf), 'content');
    for (const arch of [...data.architectures, ...enterprise.architectures]) {
        write(`/architectures/${arch.slug}`, twinDocument(`/architectures/${arch.slug}`, arch.name, arch.tagline, promote(architectureText(arch), 4)), 'content');
    }
    write('/architectures/migration', twinDocument('/architectures/migration', 'Move from your current backend to API Maker', MIGRATION_TEXT,
        promote(migrationText(data.migration), 6)), 'content');
    for (const ms of data.microservices) {
        const info = ms.info;
        write(`/architectures/microservices/${info.slug}`, twinDocument(`/architectures/microservices/${info.slug}`, info.name, info.tagline,
            promote(microserviceText(ms), 4)), 'content');
    }
    // The lists of features, architectures and microservices patterns
    const features: string[] = [];
    for (const category of data.categories) {
        const items = data.features.filter(feature => feature.category === category.id);
        if (!items.length) continue;
        features.push(`## ${category.name}`, '', category.text, '');
        for (const feature of items) features.push(`- [${feature.name}](${url(feature.slug)}): ${feature.short}`);
        features.push('');
    }
    write('/features', twinDocument('/features', 'Everything API Maker does', 'Every feature of API Maker, by category.', features), 'content');
    const archs = data.architectures.map(arch => `- [${arch.name}](${url(`architectures/${arch.slug}`)}): ${arch.tagline}`);
    archs.push(`- [Move from your current backend](${SITE}/architectures/migration): ${MIGRATION_TEXT}`,
        `- [Microservices](${SITE}/architectures/microservices): ${MICROSERVICES_TEXT}`);
    write('/architectures', twinDocument('/architectures', 'API Maker deployment architectures',
        'Ways to deploy API Maker on plain VPS, from one server to a global fleet.', archs), 'content');
    write('/architectures/microservices', twinDocument('/architectures/microservices', 'Microservices with API Maker', MICROSERVICES_TEXT,
        data.microservices.map(ms => `- [${ms.info.name}](${url(`architectures/microservices/${ms.info.slug}`)}): ${ms.info.tagline}`)), 'content');
    // Videos : each video with its chapters and transcript, each playlist, and the list of all
    const videos = new Map<string, any>([...data.videos, ...enterprise.videos].map(video => [video.slug, video]));
    const ofEnterprise = new Set(enterprise.videos);
    for (const video of videos.values()) {
        const file = path.join(APP, 'videos', 'data', 'details', `${video.slug}.ts`);
        const details = fs.existsSync(file) ? require(file).default : undefined;
        const place = ofEnterprise.has(video) ? placeInSeries(video, enterprise) : placeInCourse(video, data.playlists, data.course);
        write(`/videos/${video.slug}`, videoText(video, details, data.playlists, place), 'content');
    }
    for (const list of data.playlists) write(`/videos/playlists/${list.slug}`, playlistText(list, videos, data.course, data.playlists), 'content');
    // The page of all the videos : the course, part after part, each video once with its number
    const hub = ['One course: every video shows the real admin panel with real data, with chapters and a transcript. '
        + 'Each video has one number, its place in the course.', ''];
    data.course.forEach((part, i) => {
        const list = data.playlists.find(other => other.slug === part.playlist);
        if (!list) return;
        hub.push(`## Part ${i + 1}: ${list.name}`, '', `${list.description} [The part](${url(`videos/playlists/${list.slug}`)}): ${part.videos.length} videos, ${minutes(part.seconds)}.`, '');
        for (const slug of part.videos) if (videos.has(slug)) hub.push(videoLine(videos.get(slug)));
        hub.push('');
    });
    const others = data.playlists.filter(list => !data.course.some(part => part.playlist === list.slug));
    if (others.length) {
        hub.push('## More playlists', '');
        for (const list of others) hub.push(`- [${list.title}](${url(`videos/playlists/${list.slug}`)}): ${list.videos.length} videos, ${minutes(list.seconds)}`);
        hub.push('');
    }
    write('/videos', twinDocument('/videos', 'API Maker videos', 'Every feature of API Maker on video.', hub), 'content');
    // API Maker Enterprise : what it adds, the two editions side by side, and its videos, part after part
    write(enterprise.path, twinDocument(enterprise.path, enterprise.name, `Everything ${enterprise.name} adds, and how to get it.`, [
        `- [API Maker vs ${enterprise.name}](${SITE}${enterprise.comparePath}): the two editions, row by row`,
        `- [Videos of ${enterprise.name}](${SITE}${enterprise.videosPath}): ${enterprise.videos.length} videos`, '',
        ...enterpriseText(data, '##'),
    ]), 'content');
    write(enterprise.comparePath, twinDocument(enterprise.comparePath, `API Maker vs ${enterprise.name}`, 'The two editions of API Maker, row by row.',
        compareText(data, '##')), 'content');
    const series: string[] = [`${enterprise.videos.length} videos on the real admin panel, ${hoursAndMinutes(enterprise.videos.reduce((sum, video) => sum + video.seconds, 0))}, each with chapters and a transcript.`, ''];
    for (const part of enterprise.course) {
        series.push(`## ${part.name}`, '', part.text, '');
        for (const slug of part.videos) if (videos.has(slug)) series.push(`${videoLine(videos.get(slug))}: ${videos.get(slug).hook}`);
        series.push('');
    }
    write(enterprise.videosPath, twinDocument(enterprise.videosPath, `Videos of ${enterprise.name}`, `The features of ${enterprise.name} on video.`, series), 'content');
}

/* ---------- The other pages : from their prerendered HTML ---------- */

interface Elem { tag: string; attrs: Record<string, string>; children: Node[] }
type Node = Elem | string;

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
const RAW = new Set(['script', 'style', 'textarea', 'title']);
// Never text of the page : scripts, pictures, controls, the menus, the footer
const SKIP = new Set(['script', 'style', 'noscript', 'template', 'svg', 'canvas', 'iframe', 'video', 'audio', 'button', 'input',
    'select', 'textarea', 'form', 'nav', 'footer', 'app-footer', 'app-navbar', 'img', 'picture', 'dialog']);
const BLOCK = new Set(['address', 'article', 'aside', 'blockquote', 'dd', 'details', 'div', 'dl', 'dt', 'fieldset', 'figcaption',
    'figure', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'header', 'hr', 'li', 'main', 'ol', 'p', 'pre', 'section', 'summary', 'table',
    'ul']);

const ENTITIES: Record<string, string> = {
    amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', middot: '·', hellip: '…', ndash: '–', mdash: '—', rarr: '→',
    larr: '←', copy: '©', reg: '®', trade: '™', times: '×', laquo: '«', raquo: '»', bull: '•', check: '✓',
};
const decode = (text: string) => text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (all, code: string) => {
    if (code[0] === '#') {
        const n = code[1] === 'x' || code[1] === 'X' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
        return Number.isFinite(n) ? String.fromCodePoint(n) : all;
    }
    return ENTITIES[code.toLowerCase()] ?? all;
});

// The HTML of a prerendered page as a tree : Angular writes well formed HTML, so a small parser is enough
function parse(html: string): Elem {
    const root: Elem = { tag: '#root', attrs: {}, children: [] };
    const stack: Elem[] = [root];
    const token = /<!--[\s\S]*?-->|<![^>]*>|<\/([a-zA-Z][\w:-]*)\s*>|<([a-zA-Z][\w:-]*)((?:\s+[^\s"'>\/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+))?)*)\s*(\/?)>/g;
    let at = 0;
    let match: RegExpExecArray | null;
    const text = (end: number) => {
        if (end > at) stack[stack.length - 1].children.push(decode(html.slice(at, end)));
    };
    while ((match = token.exec(html))) {
        text(match.index);
        at = token.lastIndex;
        if (match[1]) {
            const tag = match[1].toLowerCase();
            const open = stack.map(elem => elem.tag).lastIndexOf(tag);
            if (open > 0) stack.length = open;
        } else if (match[2]) {
            const tag = match[2].toLowerCase();
            const attrs: Record<string, string> = {};
            for (const a of (match[3] ?? '').matchAll(/([^\s"'>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g)) {
                attrs[a[1].toLowerCase()] = decode(a[2] ?? a[3] ?? a[4] ?? '');
            }
            const elem: Elem = { tag, attrs, children: [] };
            stack[stack.length - 1].children.push(elem);
            if (RAW.has(tag)) {
                // Its content is text up to its closing tag
                const close = html.toLowerCase().indexOf(`</${tag}`, at);
                const end = close < 0 ? html.length : close;
                elem.children.push(html.slice(at, end));
                at = close < 0 ? html.length : html.indexOf('>', close) + 1;
                token.lastIndex = at;
            } else if (!VOID.has(tag) && !match[4]) {
                stack.push(elem);
            }
        }
    }
    text(html.length);
    return root;
}

const isElem = (node: Node): node is Elem => typeof node !== 'string';

function find(elem: Elem, test: (e: Elem) => boolean): Elem | undefined {
    for (const child of elem.children) {
        if (!isElem(child)) continue;
        if (test(child)) return child;
        const found = find(child, test);
        if (found) return found;
    }
    return undefined;
}

// The routed page : the element which follows <router-outlet>
function pageElement(root: Elem): Elem | undefined {
    let found: Elem | undefined;
    const walk = (elem: Elem) => {
        const children = elem.children.filter(isElem);
        const outlet = children.findIndex(child => child.tag === 'router-outlet');
        if (outlet >= 0 && children[outlet + 1]) found = children[outlet + 1];
        for (const child of children) if (!found) walk(child);
    };
    walk(root);
    return found;
}

const hidden = (elem: Elem) => SKIP.has(elem.tag) || elem.attrs['aria-hidden'] === 'true' || 'hidden' in elem.attrs
    || /(^|\s)(visually-hidden-focusable|skip-link)(\s|$)/.test(elem.attrs['class'] ?? '');

function href(value: string): string | undefined {
    if (!value || value.startsWith('#') || value.startsWith('javascript:')) return undefined;
    if (value.startsWith('/')) return SITE + value;
    return value;
}

// Inline nodes as text. Two elements side by side get a space between them : the page shows <span>Engine</span>
// <span>WebSockets</span> on two lines, which must not read EngineWebSockets.
function joinInline(nodes: Node[]): string {
    let out = '';
    let previousIsElem = false;
    for (const node of nodes) {
        const t = inline(node);
        if (!t) continue;
        if (previousIsElem && isElem(node) && out && !/\s$/.test(out) && !/^\s/.test(t)) out += ' ';
        out += t;
        previousIsElem = isElem(node);
    }
    return out;
}

// The text of an element on one line : links, code and emphasis kept
function inline(node: Node): string {
    if (!isElem(node)) return node.replace(/\s+/g, ' ');
    if (hidden(node)) return '';
    const inner = () => joinInline(node.children);
    switch (node.tag) {
        case 'br': return '\n';
        case 'code': return `\`${textOf(node).trim()}\``;
        case 'strong': case 'b': { const t = inner().trim(); return t ? ` **${t}** ` : ''; }
        case 'em': { const t = inner().trim(); return t ? ` *${t}* ` : ''; }
        case 'a': {
            const t = inner().replace(/\s+/g, ' ').trim();
            const link = href(node.attrs['href'] ?? '');
            return t && link ? ` [${t}](${link}) ` : t;
        }
        default: {
            const t = inner();
            return BLOCK.has(node.tag) ? ` ${t} ` : t;
        }
    }
}

const textOf = (node: Node): string => (isElem(node) ? node.children.map(textOf).join('') : node);
const clean = (text: string) => text.replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').replace(/\s+([,.;:!?)])/g, '$1').trim();

// An element which holds blocks (a paragraph, a heading, a list…) : a block itself, even an <a> around a card
function holdsBlocks(elem: Elem): boolean {
    return elem.children.some(child => isElem(child) && !hidden(child) && (BLOCK.has(child.tag) || holdsBlocks(child)));
}

// The blocks of an element as Markdown. Text and inline elements next to each other are one paragraph.
function blocks(elem: Elem, out: string[], list = ''): void {
    let run: Node[] = [];
    const flush = () => {
        const t = clean(joinInline(run));
        if (t) out.push('', t, '');
        run = [];
    };
    for (const node of elem.children) {
        if (!isElem(node)) {
            run.push(node);
            continue;
        }
        if (hidden(node)) continue;
        const tag = node.tag;
        if (!BLOCK.has(tag) && !holdsBlocks(node)) {
            run.push(node);
            continue;
        }
        flush();
        if (/^h[1-6]$/.test(tag)) {
            const t = clean(inline(node));
            if (t) out.push('', `${'#'.repeat(Number(tag[1]))} ${t}`, '');
        } else if (tag === 'p' || tag === 'summary' || tag === 'figcaption' || tag === 'dt' || tag === 'dd') {
            const t = clean(inline(node));
            if (t) out.push('', tag === 'dt' ? `**${t}**` : t, '');
        } else if (tag === 'pre') {
            const lang = /language-([\w-]+)/.exec(find(node, e => e.tag === 'code')?.attrs['class'] ?? node.attrs['class'] ?? '')?.[1] ?? '';
            out.push('', '```' + lang, textOf(node).replace(/\n+$/, ''), '```', '');
        } else if (tag === 'ul' || tag === 'ol') {
            out.push('');
            let n = 0;
            for (const item of node.children.filter(isElem)) {
                if (item.tag !== 'li' || hidden(item)) continue;
                n += 1;
                const nested = item.children.filter(child => isElem(child) && (child.tag === 'ul' || child.tag === 'ol')) as Elem[];
                const own: Elem = { tag: 'span', attrs: {}, children: item.children.filter(child => !nested.includes(child as Elem)) };
                // A step which shows its own number : "1. 1 We read" reads "1. We read"
                const t = clean(inline(own)).replace(/\n+/g, ' ').replace(tag === 'ol' ? new RegExp(`^${n}\\.?\\s+`) : /^$/, '');
                if (t) out.push(`${list}${tag === 'ol' ? `${n}.` : '-'} ${t}`);
                const sub: string[] = [];
                for (const child of nested) blocks({ tag: 'div', attrs: {}, children: [child] }, sub, `${list}    `);
                out.push(...sub.filter(line => line.trim()));
            }
            out.push('');
        } else if (tag === 'table') {
            const rows = [] as string[][];
            const walkRows = (e: Elem) => {
                for (const child of e.children.filter(isElem)) {
                    if (child.tag === 'tr') {
                        rows.push(child.children.filter(isElem).filter(c => c.tag === 'td' || c.tag === 'th')
                            .map(c => clean(inline(c)).replace(/\n+/g, ' ').replace(/\|/g, '\\|')));
                    } else if (!hidden(child)) walkRows(child);
                }
            };
            walkRows(node);
            if (rows.length) {
                const width = Math.max(...rows.map(row => row.length));
                const row = (cells: string[]) => `| ${[...cells, ...Array(width - cells.length).fill('')].join(' | ')} |`;
                out.push('', row(rows[0]), row(Array(width).fill('---')), ...rows.slice(1).map(row), '');
            }
        } else if (tag === 'blockquote') {
            const sub: string[] = [];
            blocks(node, sub);
            out.push('', ...sub.filter(line => line.trim()).map(line => `> ${line}`), '');
        } else if (tag === 'a') {
            // A card : its blocks, its first heading (or its first line) as the link
            const sub: string[] = [];
            blocks(node, sub, list);
            const link = href(node.attrs['href'] ?? '');
            const first = sub.findIndex(line => line.trim());
            const heading = sub.findIndex(line => /^#{1,6} /.test(line));
            if (link && heading >= 0) sub[heading] = sub[heading].replace(/^(#{1,6}) (.*)$/, `$1 [$2](${link})`);
            else if (link && first >= 0 && !sub[first].startsWith('```')) sub[first] = `[${sub[first]}](${link})`;
            out.push('', ...sub, '');
        } else {
            out.push('');
            blocks(node, out, list);
            out.push('');
        }
    }
    flush();
}

function fromHtml(pagePath: string, html: string): string | undefined {
    const root = parse(html);
    const page = pageElement(root);
    if (!page) return undefined;
    const title = textOf(find(root, e => e.tag === 'title') ?? { tag: 'title', attrs: {}, children: [] }).trim();
    const description = find(root, e => e.tag === 'meta' && e.attrs['name'] === 'description')?.attrs['content'] ?? '';
    const out: string[] = [];
    blocks(page, out);
    // Lines of text next to each other are one paragraph of the page : a blank line between them
    const body: string[] = [];
    for (const line of out) {
        const last = body[body.length - 1] ?? '';
        const prose = (l: string) => l.trim() && !/^(#|- |\d+\. |\||```|>|    )/.test(l);
        if (prose(line) && prose(last)) body.push('');
        body.push(line);
    }
    // The page's own title is its first heading : the document starts with the title of the tab
    return twinDocument(pagePath, title.replace(/ [–-] API Maker$/, '') || 'API Maker', description, body);
}

// Writes the twins of the pages not made from content, and returns every page which search engines may list
function fromBuild(): string[] {
    const listed: string[] = [];
    const pages: string[] = [];
    const walk = (dir: string) => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
            const full = path.join(dir, entry.name);
            if (entry.isDirectory()) walk(full);
            else if (entry.name === 'index.html') pages.push(full);
        }
    };
    walk(OUT);
    for (const file of pages) {
        const html = fs.readFileSync(file, 'utf8');
        if (!html.includes('<router-outlet')) continue;          // not a page of the app
        const rel = path.relative(OUT, path.dirname(file)).split(path.sep).join('/');
        const pagePath = rel ? `/${rel}` : '/';
        if (!/<meta name="robots" content="noindex/.test(html)) listed.push(pagePath);
        if (written.has(twinPath(pagePath)) || fs.existsSync(path.join(OUT, twinPath(pagePath)))) {
            if (!written.has(twinPath(pagePath))) written.set(twinPath(pagePath), 'public');
            continue;
        }
        const text = fromHtml(pagePath, html);
        if (text) write(pagePath, text, 'html');
    }
    return listed;
}

function main(): void {
    if (!fs.existsSync(path.join(OUT, 'index.html'))) throw new Error(`No build in ${OUT} : run the build first.`);
    fromContent();
    const listed = fromBuild();
    const missing = listed.filter(pagePath => !fs.existsSync(path.join(OUT, twinPath(pagePath))));
    const count = (how: string) => [...written.values()].filter(value => value === how).length;
    console.log(`✅  Markdown twins in ${OUT} : ${count('content')} from content files, `
        + `${count('html')} from the HTML of their page, ${count('public')} from public/, for ${listed.length} pages search engines may list.`);
    for (const pagePath of missing) console.error(`❌  ${pagePath} has no twin ${twinPath(pagePath)}`);
}

try {
    main();
} catch (e) {
    console.error('❌  Markdown twins were not all written :', e);
}
