/**
 * Bootstrap and Font Awesome without the rules the site never uses, for the production build.
 *
 * The global stylesheet (angular.json "styles") was 386 KB, 64 KB compressed : all of Bootstrap 5.2.3 and every Font
 * Awesome icon, and Lighthouse said 95 % of it was unused on the home page ("Reduce unused CSS", 10 Dec 2026). This
 * step writes src/vendor/purged/bootstrap.css and src/vendor/purged/fontawesome.css (not in git) : the same files with
 * only the rules whose classes appear somewhere in the site's code. The production configuration of angular.json
 * builds with them ; `ng serve` keeps the whole files, so a class added while working shows at once.
 *
 * A rule is kept when every class of one of its selectors is a word of the code : the templates and TypeScript of src/
 * and the build steps of build-work/ (a class in a string, `[class.x]`, `[ngClass]` all count). Classes inside
 * `:not(...)` are not needed. Rules without classes (elements, `:root` and its variables) always stay, and so does
 * every @keyframes still named by a kept rule or by a stylesheet of src/.
 *
 * A class built from pieces (`'col-' + n`) is not a word of the code : write the whole name somewhere, or the rule
 * is dropped. `--check <folder>` (after `ng build`, in `npm run build`) fails the build when a prerendered page of that
 * folder uses a class that the whole files style and the purged ones do not.
 *
 * Runs in `npm run build`, before `ng build`. Alone : `npm run purge-css`.
 */
import * as fs from 'fs';
import * as path from 'path';
import { createRequire } from 'module';

// postcss comes with the Angular build tools (it is not a dependency of the site)
const requireFromAngular = createRequire(require.resolve('@angular-devkit/build-angular/package.json'));
const postcss = requireFromAngular('postcss');

const ROOT = path.resolve(__dirname, '..');
const VENDOR = path.join(ROOT, 'src/vendor');
const OUT = path.join(VENDOR, 'purged');
const FILES = ['bootstrap-5.2.3.min.css', 'fontawesome.css'];
const OUT_NAMES: Record<string, string> = { 'bootstrap-5.2.3.min.css': 'bootstrap.css', 'fontawesome.css': 'fontawesome.css' };

function walk(dir: string, exts: string[], out: string[] = []): string[] {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            if (entry.name === 'node_modules' || full === VENDOR) continue;
            walk(full, exts, out);
        } else if (exts.some(e => entry.name.endsWith(e))) {
            out.push(full);
        }
    }
    return out;
}

// Every word of the site's code that could be a class name
function codeWords(): Set<string> {
    const files = [
        ...walk(path.join(ROOT, 'src'), ['.html', '.ts']),
        ...walk(path.join(ROOT, 'build-work'), ['.ts']).filter(f => !f.includes(`${path.sep}videos${path.sep}`)),
    ];
    const words = new Set<string>();
    for (const file of files) {
        for (const word of fs.readFileSync(file, 'utf8').match(/[A-Za-z0-9_-]+/g) ?? []) words.add(word);
    }
    return words;
}

// The classes a selector needs on the page (those inside :not() excepted)
function neededClasses(selector: string): string[] {
    let plain = selector;
    // :not() may hold parentheses of its own (:not(:nth-child(2)))
    for (let i = 0; i < 3; i++) plain = plain.replace(/:not\((?:[^()]|\([^()]*\))*\)/g, '');
    plain = plain.replace(/\[[^\]]*\]/g, ''); // a dot inside [href$=".pdf"] is no class
    return [...plain.matchAll(/\.((?:\\.|[A-Za-z0-9_-])+)/g)].map(m => m[1].replace(/\\(.)/g, '$1'));
}

function purge(css: string, words: Set<string>, scssText: string): { css: string; kept: Set<string> } {
    const root = postcss.parse(css);
    const kept = new Set<string>();
    root.walkRules((rule: any) => {
        if (rule.parent?.type === 'atrule' && /keyframes$/i.test(rule.parent.name)) return;
        const selectors = rule.selectors.filter((s: string) => neededClasses(s).every(c => words.has(c)));
        if (selectors.length === 0) rule.remove();
        else rule.selectors = selectors;
    });
    // Keyframes nobody names any more
    const used = root.toString() + scssText;
    root.walkAtRules(/keyframes$/i, (at: any) => {
        const name = at.params.trim();
        const named = new RegExp(`(^|[^A-Za-z0-9_-])${name.replace(/[-]/g, '\\-')}([^A-Za-z0-9_-]|$)`);
        const rest = used.replace(at.toString(), '');
        if (!named.test(rest)) at.remove();
    });
    // At-rules left empty (@media, @supports)
    let removed = true;
    while (removed) {
        removed = false;
        root.walkAtRules((at: any) => {
            if (at.nodes && at.nodes.length === 0) {
                at.remove();
                removed = true;
            }
        });
    }
    root.walkRules((rule: any) => {
        for (const s of rule.selectors) for (const c of neededClasses(s)) kept.add(c);
    });
    return { css: root.toString(), kept };
}

// Classes styled by a vendor file (whole), for the check
function styledClasses(css: string): Set<string> {
    const classes = new Set<string>();
    postcss.parse(css).walkRules((rule: any) => {
        for (const s of rule.selectors) for (const c of neededClasses(s)) classes.add(c);
    });
    return classes;
}

function write(): void {
    const words = codeWords();
    const scssText = walk(path.join(ROOT, 'src'), ['.scss', '.css']).map(f => fs.readFileSync(f, 'utf8')).join('\n');
    fs.mkdirSync(OUT, { recursive: true });
    for (const name of FILES) {
        const whole = fs.readFileSync(path.join(VENDOR, name), 'utf8');
        const { css } = purge(whole, words, scssText);
        const header = `/* ${name} without the rules the site does not use : build-work/purge-css.ts. Do not edit. */\n`;
        fs.writeFileSync(path.join(OUT, OUT_NAMES[name]), header + css);
        console.log(`purge-css: ${name} ${(whole.length / 1024).toFixed(0)} KB -> ${((header + css).length / 1024).toFixed(0)} KB`);
    }
}

// Every class of the prerendered pages that the whole vendor files style must still be styled by the purged ones
function check(folder: string): void {
    const missing = new Map<string, string>();
    const htmlFiles = walk(folder, ['.html']);
    for (const name of FILES) {
        const whole = styledClasses(fs.readFileSync(path.join(VENDOR, name), 'utf8'));
        const purged = styledClasses(fs.readFileSync(path.join(OUT, OUT_NAMES[name]), 'utf8'));
        for (const file of htmlFiles) {
            const html = fs.readFileSync(file, 'utf8');
            if (!html.includes('<app-root')) continue;
            for (const m of html.matchAll(/\sclass="([^"]*)"/g)) {
                for (const c of m[1].split(/\s+/)) {
                    if (c && whole.has(c) && !purged.has(c) && !missing.has(c)) missing.set(c, path.relative(folder, file));
                }
            }
        }
    }
    if (missing.size > 0) {
        for (const [c, file] of missing) console.error(`purge-css: class "${c}" of ${file} lost its rules`);
        process.exit(1);
    }
    console.log(`purge-css: ${htmlFiles.length} pages checked, every vendor class they use is kept`);
}

const args = process.argv.slice(2);
if (args[0] === '--check') check(path.resolve(args[1] ?? path.join(ROOT, 'dist/api_maker_website/browser')));
else write();
