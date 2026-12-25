import * as fs from 'fs';
import * as path from 'path';
import * as SProcessUtils from './SProcessUtils';

const baseURL = 'https://apimaker.dev';
const sitemapPath = './dist/api_maker_website/browser/sitemap.xml';
const sitemapAngularPath = './dist/api_maker_website/browser/sitemap_angular.xml'; // this file will always have original content of angular generated file.
const sitemapPathWWW = './dist/api_maker_website/browser/sitemap_www.xml';
const sitemapIndexPath = './build-work/sitemap_index.xml';
// Files whose lines `'https://apimaker.dev/...': 'file | file'` give the files of each page : the routes, and the pages of
// the videos (written by build-work/videos/generate.ts)
const routingFilePaths = ['src/app/app.routes.ts', 'src/app/videos/data/pages.ts'];
const rootDir = path.join(__dirname, '..');
const { parseStringPromise, Builder } = require('xml2js');

class Main {
    async start() {
        await this.createBackupFile();
        await this.dropNoindexPages();
        const angularPages: ISitemapItem[] = await this.readAngularGeneratedSitemap(); // it will read sitemap_angular.xml file because it will be there always with original content
        await this.addVideoFiles(angularPages);
        await this.readRoutingFile(angularPages);
        await this.writeSitemapWWWFile(angularPages);

        const sitemapIndexContent = fs.readFileSync(sitemapIndexPath, { encoding: 'utf8' });
        fs.writeFileSync(sitemapPath, sitemapIndexContent, { encoding: 'utf8' });
    }

    /**
     * This function will make sure we have sitemapAngularPath file exists
     */
    async createBackupFile() {
        if (fs.existsSync(sitemapAngularPath)) return;
        else await fs.promises.copyFile(sitemapPath, sitemapAngularPath);
    }

    /**
     * sitemap_angular.xml goes online with the site : a page kept out of search engines must not be named there either.
     */
    async dropNoindexPages() {
        const xml = await fs.promises.readFile(sitemapAngularPath, 'utf8');
        const kept = xml.replace(/\s*<url>[\s\S]*?<\/url>/g, item =>
            this.isNoindexPage((/<loc>\s*([^<\s]+)\s*<\/loc>/.exec(item)?.[1] ?? '').replace(/&amp;/g, '&')) ? '' : item);
        if (kept !== xml) await fs.promises.writeFile(sitemapAngularPath, kept, 'utf8');
    }

    async readAngularGeneratedSitemap(): Promise<ISitemapItem[]> {
        const xml = await fs.promises.readFile(sitemapAngularPath, 'utf8');
        const obj = await parseStringPromise(xml, {
            explicitArray: false, // arrays only when needed
            mergeAttrs: true,     // put attributes alongside elements
            // preserveChildrenOrder: true, // enable if you need exact order
        });
        // explicitArray false : one <url> comes as an object, none as nothing (an empty <urlset> is a string)
        const url = obj?.urlset?.url;
        const urlArr: ISitemapItem[] = Array.isArray(url) ? url : (url ? [url] : []);
        if (urlArr.length < 2) console.warn(`Only ${urlArr.length} page(s) in ${sitemapAngularPath} : did the prerender run ?`);
        const filtered: ISitemapItem[] = [];
        for (const item of urlArr) {
            if (item.loc === 'https://apimaker.dev/v1/node_modules/colors-cli/dist') continue;
            else if (this.isRedirectPage(item.loc)) continue; // a page that moved, like /third-party-api : not a page to index
            else if (this.isNoindexPage(item.loc)) continue; // a page kept out of search engines (SeoService noindex)
            else filtered.push(item);
        }
        return filtered;
    }

    /** A prerendered page whose robots tag says noindex : a sitemap lists only pages to index. */
    isNoindexPage(loc: string): boolean {
        const file = path.join('.', 'dist', 'api_maker_website', 'browser', loc.replace(baseURL, ''), 'index.html');
        return fs.existsSync(file) && /<meta name="robots" content="[^"]*noindex/.test(fs.readFileSync(file, { encoding: 'utf8' }));
    }

    /** A page of public/ that only sends the browser elsewhere (meta refresh). */
    isRedirectPage(loc: string): boolean {
        const file = path.join('.', 'dist', 'api_maker_website', 'browser', loc.replace(baseURL, ''), 'index.html');
        return fs.existsSync(file) && fs.readFileSync(file, { encoding: 'utf8' }).includes('http-equiv="refresh"');
    }

    async addVideoFiles(pages: ISitemapItem[]) {
        const videoFiles: string[] = fs.readdirSync(path.join('.', 'public', 'videos'));
        for (const videoFile of videoFiles) {
            const videoFilePath = path.join('.', 'public', 'videos', videoFile);
            if (fs.statSync(videoFilePath).isDirectory()) continue; // the address of a playlist which is gone, sent to another page
            // The short videos of API Maker 3 moved to the pages of the new videos : their old files only send the visitor on
            if (fs.readFileSync(videoFilePath, { encoding: 'utf8' }).includes('http-equiv="refresh"')) continue;
            const fileChangedAt: string = await SProcessUtils.runCommand(`git log -1 --format="%cd" --date=short -- ${videoFilePath}`, rootDir, true);
            pages.push({ loc: `${baseURL}/videos/${videoFile}`, lastmod: fileChangedAt.trim() });
        }
    }

    async writeSitemapWWWFile(pages: ISitemapItem[]) {
        // The home page as its canonical says it (SeoService) : https://apimaker.dev/, with the slash. The prerender writes
        // it without one, and every line of a sitemap should be the canonical URL of its page.
        const urls = pages.map(page => page.loc === baseURL ? { ...page, loc: `${baseURL}/` } : page);
        const obj = {
            urlset: {
                $: { xmlns: 'http://www.sitemaps.org/schemas/sitemap/0.9' },
                url: urls,
            }
        };
        const builder = new Builder({
            xmldec: { version: '1.0', encoding: 'UTF-8' },
            renderOpts: { pretty: true, indent: '    ', newline: '\n' },
        });
        const updatedXml = builder.buildObject(obj);
        fs.writeFileSync(sitemapPathWWW, updatedXml, { encoding: 'utf8' });
    }

    async readRoutingFile(pages: ISitemapItem[]) {
        const lines: string[] = [];
        for (const routingFilePath of routingFilePaths) {
            const routingFileContent = await fs.promises.readFile(path.join(rootDir, routingFilePath), { encoding: 'utf8' });
            lines.push(...routingFileContent.split('\n'));
        }
        const urlDependsOnFilesMap = {};
        for (const line of lines) {
            const trimLine = (line || '').trim();
            if (trimLine && trimLine.startsWith(`'${baseURL}`)) {
                const partsArr = trimLine.split(`': '`);
                const key = partsArr[0].replace(`'`, '');
                const value = partsArr[1].substring(0, partsArr[1].lastIndexOf(`'`));
                const dependentOnFiles: string[] = value.split('|');
                for (let i = 0; i < dependentOnFiles.length; i++) dependentOnFiles[i] = dependentOnFiles[i].trim();
                urlDependsOnFilesMap[key] = dependentOnFiles;
            }
        }

        for (const page of pages) {
            if (urlDependsOnFilesMap[page.loc]) {
                const dependentOnFiles: string [] = urlDependsOnFilesMap[page.loc];

                let mostRecentChangedAt: string = '';
                for (const dependentOnFile of dependentOnFiles) {
                    const fullFilePath = path.join(rootDir, dependentOnFile);
                    const fileChangedAt: string = (await SProcessUtils.runCommand(`git log -1 --format="%cd" --date=short -- ${fullFilePath}`, rootDir, true)).toString().trim();
                    if (!mostRecentChangedAt) mostRecentChangedAt = fileChangedAt;
                    else if (mostRecentChangedAt < fileChangedAt) mostRecentChangedAt = fileChangedAt;
                }

                page.lastmod = mostRecentChangedAt;
            }
        }
    }
}

const temp = new Main();
temp.start().then();


interface ISitemapItem {
    loc: string;
    lastmod: string;
}
