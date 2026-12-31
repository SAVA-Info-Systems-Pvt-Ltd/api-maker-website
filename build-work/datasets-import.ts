/**
 * Fetches the rows of the dataset supabase_answers_compared, which are counted in the repository of the engine, into
 * build-work/datasets/supabase-answers.json. The file is committed, so the build of the site needs this repository alone : run this by
 * hand when Supabase was recorded again, then `npm run generate-datasets`.
 *
 *   npm run import-datasets                       the repository of the engine beside this one
 *   npm run import-datasets -- <api_maker_be>     or where it is
 *
 * It counts tools/supabase_compat/recorded (the answers of Supabase, a file for each story) and different.json (what differs on purpose).
 * The projects of open_source_supabase_projects come from GitHub : build-work/datasets-projects.py.
 */
import { execFileSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

const BESIDE = path.join(__dirname, '..', '..');
const ENGINE = path.resolve(process.argv[2] ?? path.join(BESIDE, 'api-maker-community', 'api_maker_be'));
const OUT = path.join(__dirname, 'datasets');

const read = (...at: string[]) => fs.readFileSync(path.join(...at), { encoding: 'utf8' });
const fail = (why: string): never => { throw new Error(`datasets-import.ts : ${why}`); };

function write(file: string, data: { recorded: string; supabase: unknown; rows: unknown[] }): void {
    fs.writeFileSync(path.join(OUT, file), JSON.stringify(data, null, 1) + '\n', { encoding: 'utf8' });
    console.log(`datasets: build-work/datasets/${file}, ${data.rows.length} rows`);
}

const COMPAT = path.join(ENGINE, 'tools', 'supabase_compat');
const versions = JSON.parse(read(COMPAT, 'versions.json'));

// ── The answers which are compared ──

const AREAS: Record<string, [area: string, asked: string]> = {
    auth: ['Auth', 'Accounts, sessions, codes and links, and what a server does with its key'],
    auth_factors: ['Auth', 'Passkeys, a security key, a phone, recovery codes'],
    auth_hooks: ['Auth', 'Every hook of Auth : what it is told, and what its answer does'],
    auth_mails: ['Auth', 'The mails of Auth, their templates and links'],
    auth_moved: ['Auth', 'A user moved from Supabase signs in with everything they had'],
    auth_programs: ['Auth', 'Other programs which sign people in through the project (OAuth server)'],
    auth_providers: ['Auth', 'Sign-in with other providers, linked accounts, ID tokens'],
    auth_sso: ['Auth', 'Single sign-on with SAML 2.0'],
    data_api: ['Data API', 'Reads, writes, filters, functions and errors, each request alone'],
    data_api_relations: ['Data API', 'Tables which meet : how a request names a relation'],
    data_api_settings: ['Data API', 'The settings of PostgREST which are kept in the database'],
    grammar: ['Data API', 'Requests written wrong in many ways, and where the error is'],
    types: ['Data API', 'The types written for a database (gen types)'],
    storage: ['Storage', 'Buckets, files, lists, links, copies, and who may do what'],
    storage_forms: ['Storage', 'Uploads by a form, as other programs write one'],
    storage_images: ['Storage', 'Pictures made smaller : sizes, formats, signed links'],
    storage_resumable: ['Storage', 'Uploads which go on where they stopped (TUS)'],
    storage_types: ['Storage', 'The type of a file, on each way it comes in'],
    s3: ['Storage', 'The S3 protocol, with keys and as a user'],
    realtime: ['Realtime', 'Channels : database changes, broadcast, presence'],
    functions: ['Edge Functions', 'What a function is told and finds, and each kind of answer'],
    functions_packages: ['Edge Functions', 'Packages from npm, jsr and other addresses'],
    database: ['Database', 'The roles, and every object of the schemas a project starts with'],
    gateway: ['Gateway', 'Addresses, keys, preflights, and requests which are none'],
    letters: ['Gateway', 'Letters of other languages in headers'],
    outage: ['Gateway', 'The database is away for a while, then back'],
    cli: ['Command line', 'What each command does to a database, to files and to Storage'],
    cli_handed: ['Command line', 'The commands which work on any PostgreSQL'],
};
const different: Record<string, Record<string, string>> = JSON.parse(read(COMPAT, 'different.json'));
const names = (pattern: string, step: string) => (pattern.endsWith('*') ? step.startsWith(pattern.slice(0, -1)) : step === pattern);

// The day Supabase was recorded last
const day = execFileSync('git', ['log', '-1', '--format=%cd', '--date=short', '--', 'recorded'], { cwd: COMPAT, encoding: 'utf8' }).trim() || fail('no commit has the recorded answers');
const recorded = fs.readdirSync(path.join(COMPAT, 'recorded')).filter(file => file !== 'asked.json').map(file => file.replace(/\.json$/, ''));
for (const story of recorded) if (!AREAS[story]) fail(`no words for the story ${story}`);
const checks = Object.entries(AREAS).map(([story, [area, asked]]) => {
    if (!recorded.includes(story)) fail(`the story ${story} is gone`);
    const steps = Object.keys(JSON.parse(read(COMPAT, 'recorded', `${story}.json`)).steps);
    const patterns = Object.keys(different[story] ?? {}).filter(pattern => steps.some(step => names(pattern, step)));
    return {
        area, story, asked, answers: steps.length,
        noted: patterns.length,
        covered: steps.filter(step => patterns.some(pattern => names(pattern, step))).length,
    };
});
write('supabase-answers.json', { recorded: day, supabase: versions, rows: checks });
