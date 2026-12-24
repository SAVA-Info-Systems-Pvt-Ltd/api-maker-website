/**
 * npm run indexnow : tells the search engines of IndexNow (Bing, Yandex, Seznam, Naver) which pages changed, right after a
 * deploy, instead of waiting for them to come back. Google does not take part : its way is Search Console.
 *
 *   npm run indexnow                          the pages changed in the last 3 days : lists them, sends nothing
 *   npm run indexnow -- --send                the same, and sends them
 *   npm run indexnow -- --since=2026-12-16    the pages changed since a day
 *   npm run indexnow -- --host=docs.apimaker.dev    the docs (default : apimaker.dev)
 *
 * The pages and their days come from the sitemap of the live site, so run it once the deploy is online. The key of IndexNow
 * is a file at the root of each site, which says that whoever sends its pages owns it : public/<key>.txt here,
 * docs/<key>.txt in api_maker_docs_rust. It is no secret.
 */
const KEY = 'y6mvkbw8ef1rjqdpv1u33dr3eypzzups';
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const SITEMAPS: Record<string, string> = {
    'apimaker.dev': 'https://apimaker.dev/sitemap_www.xml',
    'docs.apimaker.dev': 'https://docs.apimaker.dev/sitemap.xml',
};
const MOST = 10_000; // URLs in one request

const option = (name: string): string | undefined => process.argv.find(arg => arg.startsWith(`--${name}=`))?.split('=').slice(1).join('=');

async function text(url: string): Promise<string> {
    const answer = await fetch(url, { headers: { 'user-agent': 'apimaker-indexnow' } });
    if (!answer.ok) throw new Error(`${url} answered ${answer.status}`);
    return answer.text();
}

async function main(): Promise<void> {
    const host = option('host') ?? 'apimaker.dev';
    const sitemap = SITEMAPS[host];
    if (!sitemap) throw new Error(`--host is one of ${Object.keys(SITEMAPS).join(', ')}`);
    const since = option('since') ?? new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(since)) throw new Error('--since=YYYY-MM-DD');

    const pages = [...(await text(sitemap)).matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, item]) => ({
        loc: /<loc>\s*([^<\s]+)\s*<\/loc>/.exec(item)?.[1] ?? '',
        day: (/<lastmod>\s*([^<\s]+)\s*<\/lastmod>/.exec(item)?.[1] ?? '').slice(0, 10),
    }));
    const urls = pages.filter(page => page.loc && page.day >= since).map(page => page.loc.replace(/&amp;/g, '&'));
    console.log(`${host} : ${urls.length} of ${pages.length} pages changed since ${since}`);
    for (const url of urls) console.log(`  ${url}`);
    const undated = pages.filter(page => page.loc && !page.day);
    if (undated.length) console.warn(`⚠️  Never sent, no lastmod in the sitemap (add the page to the file maps of app.routes.ts) :\n${undated.map(page => `  ${page.loc}`).join('\n')}`);
    if (!urls.length) return;
    if (urls.length > MOST) throw new Error(`More than ${MOST} pages : choose a later --since`);

    if (!process.argv.includes('--send')) {
        console.log('\nNothing was sent. Send them with : npm run indexnow -- --send' + (option('since') ? ` --since=${since}` : '') + (option('host') ? ` --host=${host}` : ''));
        return;
    }
    const keyLocation = `https://${host}/${KEY}.txt`;
    if ((await text(keyLocation)).trim() !== KEY) throw new Error(`${keyLocation} does not hold the key : deploy it first`);
    const answer = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'content-type': 'application/json; charset=utf-8' },
        body: JSON.stringify({ host, key: KEY, keyLocation, urlList: urls }),
    });
    // 200 : taken. 202 : taken, the key is checked later. 403 : the key is not there. 422 : a URL of another host. 429 : too many
    if (answer.status !== 200 && answer.status !== 202) throw new Error(`IndexNow answered ${answer.status} ${await answer.text()}`);
    console.log(`\n✅  ${urls.length} pages sent : IndexNow answered ${answer.status}`);
}

main().catch(error => {
    console.error(`❌  ${error instanceof Error ? error.message : error}`);
    process.exitCode = 1;
});
