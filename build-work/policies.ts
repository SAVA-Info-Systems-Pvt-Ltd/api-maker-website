/**
 * What the policies of the site have to say : when money goes back, and who looks at a complaint. Nobody may refuse a refund for
 * something which is defective or not as described, and a website which sells names a grievance officer (Consumer Protection
 * (E-Commerce) Rules 2020, rules 4 and 7). A later change of a text loses such a sentence easily, and nobody would notice, so
 * this check stops the build when
 *
 * - a page says that money never goes back ;
 * - /terms does not say when it does, and how to ask for it ;
 * - /contact, /terms or /privacy-policy does not name the officer of src/app/shared/company.ts, or that one has no name.
 *
 * It reads the prerendered pages. Runs in `npm run build`, or on another build folder : `... build-work/policies.ts <folder>`.
 */
import * as fs from 'fs';
import * as path from 'path';

const ROOT = path.join(__dirname, '..');
const OUT = path.resolve(process.argv[2] ?? path.join(ROOT, 'dist', 'api_maker_website', 'browser'));
const { GRIEVANCE_OFFICER: officer, REFUND_POLICY_URL } = require(path.join(ROOT, 'src', 'app', 'shared', 'company'));

const NEVER = /\bnon-?refundable\b|\bno (?:refunds?|money-?back)\b|\bnot bound to (?:give|pay) (?:a|any) refund/gi;
const WHEN = ['is defective, or is not what we described or agreed on', 'charged twice or by mistake', 'the law gives You a right to a refund', 'We answer within 48 hours'];
const COMPLAINTS = '/contact#grievance';

const html = (page: string): string => {
    const file = path.join(OUT, page, 'index.html');
    return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
};

// What a reader sees, on one line
const wordsOf = (page: string): string => html(page)
    .replace(/<(script|style)\b[\s\S]*?<\/\1>|<!--[\s\S]*?-->/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&#64;/g, '@').replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ');

function pages(dir = OUT): string[] {
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => entry.isDirectory() ? pages(path.join(dir, entry.name))
        : entry.name === 'index.html' ? [`/${path.relative(OUT, dir).split(path.sep).join('/')}`] : []);
}

function main(): void {
    const problems: string[] = [];
    const all = pages();
    for (const page of all) {
        for (const [said] of wordsOf(page).matchAll(NEVER)) problems.push(`${page} says "${said}" : /terms says when money goes back`);
    }

    const terms = wordsOf('/terms');
    for (const words of WHEN) if (!terms.includes(words)) problems.push(`/terms does not say "${words}"`);
    if (!html('/terms').includes(`href="${REFUND_POLICY_URL}"`)) problems.push(`/terms does not link ${REFUND_POLICY_URL}`);

    for (const part of ['name', 'role', 'phone', 'email']) {
        if (!officer[part]) problems.push(`The grievance officer has no ${part} (src/app/shared/company.ts)`);
        else if (!wordsOf('/contact').includes(officer[part])) problems.push(`/contact does not say the ${part} of the grievance officer`);
    }
    if (!html('/contact').includes('id="grievance"')) problems.push(`/contact has no part "grievance", which ${COMPLAINTS} opens`);
    for (const page of ['/terms', '/privacy-policy']) {
        if (!wordsOf(page).includes(officer.name)) problems.push(`${page} does not name the grievance officer`);
        if (!html(page).includes(`href="${COMPLAINTS}"`)) problems.push(`${page} does not link ${COMPLAINTS}`);
    }

    if (problems.length) {
        console.error('❌  The policies do not say what they have to :');
        for (const problem of problems) console.error(`    ${problem}`);
        process.exit(1);
    }
    console.log(`✅  ${all.length} pages : /terms says when money goes back, and ${officer.name} is named where somebody can complain.`);
}

main();
