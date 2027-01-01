import type { TopicCard, TopicLink, TopicPage, TopicRow } from './topic-page.types';
import { DATA_LICENSE, catalogLd, datasetLd } from '../shared/dataset-ld';
import { DOCS_DATASETS, SITE_DATASETS } from '../shared/datasets/all';
import { BACKEND_BENCHMARKS } from '../shared/datasets/backend_benchmarks';
import { BACKEND_SPEED_BY_CONNECTIONS } from '../shared/datasets/backend_speed_by_connections';
import { OPEN_SOURCE_SUPABASE_PROJECTS } from '../shared/datasets/open_source_supabase_projects';
import { BY_CONNECTIONS, SPEEDS } from '../shared/datasets-tables';
import { PROJECTS_READ, SUPABASE_PROJECTS } from '../shared/open-source-supabase-projects-data';
import type { SupabaseProject } from '../shared/open-source-supabase-projects-data';

/*
 * /datasets : every dataset of API Maker, with its files, and a page for the one which has no other page (the open source projects
 * built with Supabase). Every number comes from the data (build-work/datasets.ts), never typed here. What a dataset is called and
 * says of itself is in build-work/datasets-meta.ts.
 */
const DATASETS = [...SITE_DATASETS, ...DOCS_DATASETS];
const group = (name: string) => DATASETS.filter(item => item.group === name);
const n = (value: number) => Math.round(value).toLocaleString('en-US');
const day = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const fail = (why: string): never => { throw new Error(`datasets.content.ts : ${why}`); };

const ROWS = DATASETS.reduce((sum, item) => sum + item.rows, 0);
const NEWEST = DATASETS.map(item => item.date).sort().at(-1) ?? '';
const CHIP = { icon: 'fa-table', label: 'Open data' };

// ── The same read on every product : each run has API Maker beside the others, so a row names the numbers of its own run ──

const speed = (perSecond: number, p99: number) => `${n(perSecond)} a second, 99 % within ${n(p99)} ms`;
const RUNS = [...new Set(SPEEDS.map(([run]) => run))];
const speedRows: TopicRow[] = RUNS.flatMap(run => {
    const rows = SPEEDS.filter(row => row[0] === run);
    const us = rows.find(row => row[2] === 'API Maker') ?? fail(`${run} has no API Maker`);
    return rows.filter(row => row !== us).map(([, protocol, system, version, perSecond, p99]) => ({
        label: `${system} ${version.replace(/^v/, '')}`, values: [speed(perSecond, p99), speed(us[4], us[5]), protocol],
    }));
});

const STEPS = [[10], [50], [100], [200, 250], [400, 500]];
const connectionRows: TopicRow[] = RUNS.flatMap(run => {
    const systems = [...new Set(BY_CONNECTIONS.filter(row => row[0] === run).map(row => row[1]))];
    const other = run.replace('API Maker vs ', '');
    return systems.reverse().map(system => ({
        label: system === 'API Maker' ? `API Maker, beside ${other}` : system,
        values: STEPS.map(step => {
            const [, , , perSecond, p99] = BY_CONNECTIONS.find(row => row[0] === run && row[1] === system && step.includes(row[2])) ?? fail(`${run} : ${system} has no run with ${step.join(' or ')} connections`);
            return `${n(perSecond)} a second, ${n(p99)} ms`;
        }),
    }));
});

const BENCHMARKS_LINK: TopicLink = { label: 'Benchmarks', path: '/benchmarks', text: 'Every server and every API, to explore on the page', icon: 'fa-gauge-high' };
const PROJECTS_LINK: TopicLink = { label: 'Supabase Compatible Projects', path: '/supabase-compatible-projects', text: 'Four open source apps which run on API Maker, with their tests', icon: 'fa-plug' };
const ALTERNATIVE_LINK: TopicLink = { label: 'Supabase alternative', path: '/supabase-alternative', text: 'The open source, drop-in replacement for Supabase', icon: 'fa-right-left' };
const COMPARE_LINK: TopicLink = { label: 'All comparisons', path: '/compare', text: 'API Maker beside other backends', icon: 'fa-scale-balanced' };

const DESCRIPTION = `${DATASETS.length} open datasets about backends, as JSON and CSV : Supabase prices, errors and features, benchmarks of Supabase, Hasura and Directus, and open source projects.`;

const INDEX: TopicPage = {
    path: '/datasets',
    name: 'Datasets',
    metaTitle: 'Open Datasets on Supabase and Backend Speed, JSON and CSV',
    metaDescription: DESCRIPTION,
    chip: CHIP,
    title: 'Open datasets about backends',
    answer: `${DATASETS.length} datasets with ${n(ROWS)} rows, free to download as JSON and CSV. What Supabase costs and what its errors mean, how fast Supabase, Hasura, Directus and API Maker `
        + 'answer, and what open source projects build with Supabase. Each one says when it was made and how.',
    factsTitle: 'At a glance',
    facts: [
        { icon: 'fa-table', label: 'Datasets', value: String(DATASETS.length) },
        { icon: 'fa-bars', label: 'Rows', value: n(ROWS) },
        { icon: 'fa-file-code', label: 'Formats', value: 'JSON and CSV' },
        { icon: 'fa-scale-balanced', label: 'License', value: `${DATA_LICENSE.name}, credit API Maker` },
        { icon: 'fa-user-lock', label: 'Sign-up', value: 'None' },
        { icon: 'fa-calendar-day', label: 'Newest data', value: day(NEWEST) },
    ],
    actions: [
        { label: 'Benchmarks', icon: 'fa-gauge-high', path: '/benchmarks' },
        { label: 'Compare backends', icon: 'fa-scale-balanced', path: '/compare' },
    ],
    sections: [
        {
            kind: 'datasets', id: 'supabase', nav: { label: 'Supabase', icon: 'fa-bolt' }, title: 'Data about', accent: 'Supabase',
            intro: 'Prices, errors, features, memory, alternatives, and the projects people build with it.',
            items: group('supabase'),
            more: { label: 'See the open source projects', path: '/datasets/open-source-supabase-projects' },
        },
        {
            kind: 'datasets', id: 'benchmarks', nav: { label: 'Benchmarks', icon: 'fa-gauge-high' }, title: 'Backend', accent: 'benchmarks',
            intro: 'Requests a second, latency, CPU and memory of backends you host yourself, and the speed of tools which make PDFs.', items: group('benchmarks'),
        },
        {
            kind: 'datasets', id: 'apps', nav: { label: 'Real apps', icon: 'fa-window-maximize' }, title: 'Real apps on', accent: 'two backends',
            intro: 'Four open source apps built on Supabase, run on Supabase and on API Maker : their speed, and the tests which passed.', items: group('apps'),
        },
        {
            kind: 'datasets', id: 'reference', nav: { label: 'Reference', icon: 'fa-book' }, title: 'Reference', accent: 'tables',
            intro: 'Tables of the docs, to search in your editor or to give to an AI assistant.', items: group('reference'),
        },
        {
            kind: 'table', id: 'backend-benchmarks', title: 'One read,', accent: 'every product', wide: true,
            intro: 'Reading a table of ten rows from PostgreSQL, with 100 connections, on cloud servers of 2 vCPUs and 4 GB. The file has every other call too.',
            rowTitle: 'Product', columns: ['Its speed', 'API Maker in the same run', 'Protocol'], rows: speedRows,
            note: 'Compare a row only with itself : each run had its own servers. Hasura answered GraphQL, the others REST. Hasura and Directus had Caddy in front, as their docs advise.',
        },
        {
            kind: 'table', id: 'speed-by-connections', title: 'More people', accent: 'at the same time', wide: true,
            intro: 'The same read with more and more connections : answers a second, and the time in which 99 % of them came.',
            rowTitle: 'Product', columns: ['10 connections', '50', '100', '200 to 250', '400 to 500'], rows: connectionRows,
            note: 'The run with Hasura had 200 and 400 connections, the two others 250 and 500.',
        },
        {
            kind: 'code', title: 'Use', accent: 'the files',
            intro: 'The address of a file stays the same when its data is updated.',
            snippets: [
                {
                    title: 'Get one file', file: 'terminal', lang: 'bash',
                    code: 'curl -O https://apimaker.dev/json/backend_benchmarks.csv',
                },
                {
                    title: 'The calls of one benchmark, in Python', file: 'calls.py',
                    code: [
                        'import csv, io, urllib.request',
                        '',
                        'request = urllib.request.Request("https://apimaker.dev/json/backend_benchmarks.csv", headers={"User-Agent": "datasets-example"})',
                        'rows = csv.DictReader(io.TextIOWrapper(urllib.request.urlopen(request), "utf8"))',
                        '',
                        '# Rows of one benchmark ran on the same servers, so they can be compared',
                        'for row in rows:',
                        '    if row["benchmark"] == "API Maker vs Supabase" and row["caller"] == "public":',
                        '        print(row["system"], "|", row["call"], "|", row["perSecond"], "a second")',
                    ].join('\n'),
                },
            ],
        },
        {
            kind: 'list', title: 'How we', accent: 'make them',
            items: [
                'Every number was measured by us, or read on a page which the file names. Nothing is estimated.',
                'Each JSON file says when, on which machine and with which versions. The page of a dataset has the method.',
                'API Maker is ours, and one of the products measured. The commands are on the pages, so you can run them yourself.',
                'Facts about other products come from their own pages. Products change : look at the date before you decide.',
            ],
        },
    ],
    faqs: [
        { q: 'May I use these datasets in my article or my product?', a: `Yes, under ${DATA_LICENSE.name} : also for work you sell. Credit API Maker and link to the page of the dataset.` },
        { q: 'Who made the benchmarks?', a: 'We did, the makers of API Maker, and API Maker is one of the products in them. The servers, the settings and the commands are on the page of each benchmark.' },
        { q: 'Which API Maker was measured?', a: 'API Maker Enterprise, which runs on the same engine as the open source API Maker.' },
        { q: 'How do I know when a file changed?', a: 'Each JSON file has two days in it : "date" is the last day the data is of, "modified" is the day the file changed last.' },
        { q: 'What is the difference between the JSON and the CSV?', a: 'The CSV has the rows, for a spreadsheet or a notebook. The JSON has the same rows, what each column means, the machine and the method.' },
    ],
    related: [BENCHMARKS_LINK, COMPARE_LINK, PROJECTS_LINK, ALTERNATIVE_LINK],
    markdown: true,
    // The two datasets this page shows itself, in the lists and the tables above, have their whole markup here
    jsonLd: [catalogLd(DESCRIPTION, DATASETS), datasetLd(BACKEND_BENCHMARKS), datasetLd(BACKEND_SPEED_BY_CONNECTIONS)],
};

// ── Open source projects built with Supabase ──

const P = SUPABASE_PROJECTS;
const withSql = P.filter(project => project.migrations);
const share = (test: (project: SupabaseProject) => boolean) => {
    const count = withSql.filter(test).length;
    return { count, text: `${count} of ${withSql.length}`, pct: `${Math.round((count / withSql.length) * 100)} %` };
};
const median = (values: number[]) => {
    const sorted = [...values].sort((a, b) => a - b);
    const half = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[half] : (sorted[half - 1] + sorted[half]) / 2;
};
const POLICIES = share(project => project.policies > 0);
const EDGE = P.filter(project => project.edgeFunctions).length;
const TABLES = median(withSql.map(project => project.tables));
const USES: [keyof SupabaseProject, string][] = [['storage', 'Storage'], ['realtime', 'Realtime'], ['vector', 'pgvector'], ['cron', 'pg_cron']];
const uses = (project: SupabaseProject) => [...USES.filter(([key]) => project[key]).map(([, name]) => name)].join(', ') || '–';

const projectRows: TopicRow[] = P.map(project => ({
    label: project.repository,
    url: `https://github.com/${project.repository}`,
    values: [n(project.stars), project.license ?? 'None found', n(project.migrations), n(project.tables), n(project.policies), n(project.functions), n(project.edgeFunctions), uses(project)],
}));

const COUNTED: TopicCard[] = [
    { icon: 'fa-user-lock', title: `${POLICIES.pct} write policies`, text: `${POLICIES.text} projects with migrations have Row Level Security policies in them. The others may guard their rows on a server of their own.` },
    { icon: 'fa-table', title: `${n(TABLES)} tables in the middle`, text: `Half of the projects make ${n(TABLES)} tables or fewer. The largest one makes ${n(Math.max(...P.map(project => project.tables)))}.` },
    { icon: 'fa-code', title: `${share(project => project.functions > 0).pct} write SQL functions`, text: `${share(project => project.functions > 0).text} keep logic in the database, and ${share(project => project.triggers > 0).text} have triggers.` },
    { icon: 'fa-bolt', title: `${EDGE} have Edge Functions`, text: `${EDGE} of ${P.length} projects keep Edge Functions in their repository. Most run their own code elsewhere.` },
    { icon: 'fa-folder-open', title: `${share(project => project.storage).pct} use Storage in SQL`, text: `${share(project => project.storage).text} make buckets, or write policies for files, in their migrations.` },
    { icon: 'fa-tower-broadcast', title: `${share(project => project.realtime).pct} use Realtime`, text: `${share(project => project.realtime).text} name Realtime in their migrations, ${share(project => project.vector).text} use pgvector, ${share(project => project.cron).text} plan jobs with pg_cron.` },
];

const PROJECTS: TopicPage = {
    path: '/datasets/open-source-supabase-projects',
    name: 'Open source Supabase projects',
    parent: { name: 'Datasets', path: '/datasets' },
    metaTitle: `${P.length} Open Source Supabase Projects, and How They Use It`,
    metaDescription: `${P.length} open source apps, templates and tools built with Supabase : stars, license, tables, Row Level Security policies, functions. As a table, JSON and CSV.`,
    chip: CHIP,
    title: 'Open source projects built with Supabase',
    answer: `${P.length} projects on GitHub which keep their Supabase database in the repository, so you can read how they do it : the tables, the Row Level Security policies, `
        + `the functions. ${POLICIES.pct} of the ones with migrations write policies, and half of them have ${n(TABLES)} tables or fewer.`,
    checked: `Read on GitHub on ${day(PROJECTS_READ.date)}.`,
    factsTitle: 'What was read',
    facts: [
        { icon: 'fa-magnifying-glass', label: 'Repositories read', value: n(PROJECTS_READ.repositories) },
        { icon: 'fa-code-branch', label: 'With a Supabase project', value: n(P.length) },
        { icon: 'fa-file-lines', label: 'Migrations', value: n(P.reduce((sum, project) => sum + project.migrations, 0)) },
        { icon: 'fa-table', label: 'Tables made', value: n(P.reduce((sum, project) => sum + project.tables, 0)) },
        { icon: 'fa-user-lock', label: 'Policies', value: n(P.reduce((sum, project) => sum + project.policies, 0)) },
        { icon: 'fa-star', label: 'Stars, at least', value: n(PROJECTS_READ.stars) },
    ],
    actions: [
        { label: 'Supabase Compatible Projects', icon: 'fa-plug', path: '/supabase-compatible-projects' },
        { label: 'All datasets', icon: 'fa-table', path: '/datasets' },
    ],
    sections: [
        { kind: 'cards', title: 'How they', accent: 'use Supabase', intro: 'Counted in the SQL files of their migrations.', cards: COUNTED },
        {
            kind: 'table', id: 'projects', nav: { label: 'The projects', icon: 'fa-table' }, title: 'Every project,', accent: 'by its stars',
            tight: true, rowTitle: 'Repository', columns: ['Stars', 'License', 'Migrations', 'Tables', 'Policies', 'SQL functions', 'Edge Functions', 'Its SQL uses'], rows: projectRows,
            note: 'Counted are statements in migration files. A table made twice counts twice, and what somebody clicked in Supabase\'s Studio is not there. The numbers say how much SQL a project keeps, not whether it is safe.',
        },
        {
            kind: 'steps', id: 'how', nav: { label: 'How we counted', icon: 'fa-flask' }, title: 'How we', accent: 'counted',
            steps: [
                { title: 'One search', text: `Every public repository with the GitHub topic "supabase" and ${PROJECTS_READ.stars} stars or more, forks left out. The repositories of Supabase itself are left out too : ${PROJECTS_READ.repositories} stayed.` },
                { title: 'One rule', text: `A project counts when a supabase folder in it has a migration or an Edge Function. Folders of tests do not count. ${P.length} projects passed.` },
                { title: 'The same count for all', text: 'A script read the SQL of the migrations, without the comments, and counted the statements. No code of a project ran. The file names the commit which was read.' },
            ],
        },
    ],
    faqs: [
        { q: 'Why is a project I know not in the list?', a: 'It may have no "supabase" topic on GitHub, fewer stars, or no migrations in its repository. Midday and Zola are such apps : they use Supabase, and keep no migrations in the repository.' },
        { q: 'Does a project without policies leave its data open?', a: 'Not by itself. Many projects ask the database only from their own server, or keep their policies in another place. The table counts statements, it checks no project.' },
        { q: 'Can such a project run on my own server?', a: 'Yes. Supabase can be self-hosted, and API Maker answers Supabase\'s APIs as one open source program. We ran four such apps on it, with their own tests : Midday, Atomic CRM, Grida and Zola.' },
    ],
    related: [PROJECTS_LINK, ALTERNATIVE_LINK, { label: 'Move from Supabase', path: '/supabase-alternative/migrate', text: 'One command each way, a restore point first', icon: 'fa-right-left' },
        { label: 'All datasets', path: '/datasets', text: 'Prices, errors, benchmarks : as JSON and CSV', icon: 'fa-table' }],
    markdown: true,
    datasets: [OPEN_SOURCE_SUPABASE_PROJECTS],
};

export const DATASET_PAGES: Record<string, TopicPage> = { index: INDEX, 'open-source-supabase-projects': PROJECTS };
