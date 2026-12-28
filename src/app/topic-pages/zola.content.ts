import { ZOLA as RUN } from '../shared/zola-data';
import ZOLA_VIDEO from '../videos/data/details/zola-on-api-maker';
import { V_ZOLA_ON_API_MAKER } from '../videos/data/videos/zola-on-api-maker';
import { BENCH_LICENSE, blockSide, day, duel, mb, n, one, secs } from './compatible-parts';
import type { TopicPage, TopicRaceRow, TopicSection } from './topic-page.types';

/*
 * /supabase-compatible-projects/zola : Zola (github.com/ibelick/zola), an open source AI chat for many models, on API Maker with
 * its own code : its functions against the answers Supabase gave, every page in a browser, a day of use, and its screens measured
 * on the same small machine, the backend alone and then Zola itself.
 *
 * Every number comes from src/app/shared/zola-data.ts, which the work writes
 * (api_maker_internal_work/OS_project_migration/supabase_to_api_maker/zola/scripts/website-data.mjs) : never type one here.
 * Owner's rules : the page speaks of API Maker, the open source one, and of nothing else of it ; every word true.
 */

const PATH = '/supabase-compatible-projects/zola';
const URL_OF_PAGE = `https://apimaker.dev${PATH}`;
const fail = (text: string): never => { throw new Error(`zola.content.ts : ${text}`); };

const BENCH = RUN.benchmark ?? fail('zola-data.ts has no benchmark : run scripts/website-data.mjs after the run');
const AM = BENCH.apiMaker;
const SB = BENCH.supabase;
const T = RUN.tests;
const P = RUN.project;
const DATE = day(AM.at);
const COMMIT = RUN.app.commit.slice(0, 8);
const MACHINE_WORDS = `${BENCH.machine.given.cpus} vCPUs and ${BENCH.machine.given.memoryMb / 1024} GB`;

// ── The tests ──

const CALLS = T.conformance.apiMaker.passed;
if ([T.conformance, T.acts].some(({ apiMaker, supabase }) => apiMaker.failed + supabase.failed > 0 || apiMaker.passed !== supabase.passed)
    || T.pages.apiMaker.failed + T.pages.supabase.failed + T.client.pages.failed + T.client.acts.failed > 0) fail('a test failed, or one side ran others : the page says none did');
if (T.pages.apiMaker.pages !== T.pages.supabase.pages || T.pages.apiMaker.refused !== T.pages.supabase.refused || T.pages.apiMaker.broken > 0) fail('a page of Zola was refused something on API Maker which Supabase answers');
if (RUN.change.typeErrors.after > RUN.change.typeErrors.before || RUN.change.lint.after.errors > RUN.change.lint.before.errors) fail("the checks of Zola's code find more with API Maker's client");
const ALL_PASSED = CALLS + T.pages.apiMaker.pages + T.acts.apiMaker.passed + T.client.pages.pages + T.client.acts.passed;

// ── The benchmark ──

type Key = keyof typeof AM.scenarios;
const am = (key: Key) => AM.scenarios[key];
const sb = (key: Key) => SB.scenarios[key];

const SCREENS: { key: Key; label: string }[] = [
    { key: 'screen-home', label: 'The home, 40 chats in the sidebar' },
    { key: 'screen-chat', label: 'A chat is opened' },
    { key: 'screen-project', label: 'A project and its chats' },
    { key: 'question', label: 'A question and its answer are kept' },
    { key: 'guest', label: 'A guest asks their first question' },
];
const SINGLE: { key: Key; label: string }[] = [
    { key: 'auth-user', label: 'Who is signed in (getUser)' },
    { key: 'chats', label: 'The list of 40 chats' },
    { key: 'messages', label: 'The 10 messages of a chat' },
    { key: 'message-save', label: 'A message is saved' },
    { key: 'auth-guest', label: 'A guest is signed in, without an account' },
    { key: 'file-upload', label: 'A picture of 200 KB is attached' },
    { key: 'file-public', label: 'A profile picture of 12 KB is shown' },
];
const EVERY = [...SCREENS, ...SINGLE];
const rate = (side: typeof am | typeof sb, key: Key) => side(key).screens ?? side(key).rps;
const factor = (key: Key) => am(key).rps / sb(key).rps;
// Within three hundredths the two are the same : rounds of one side differ by as much
const SAME = 0.03;
const range = (list: number[]) => `${Math.min(...list).toFixed(1)}× to ${Math.max(...list).toFixed(1)}×`;
const factors = (list: typeof EVERY) => list.map(({ key }) => factor(key));
const LOSSES = EVERY.filter(({ key }) => factor(key) <= 1 - SAME);
if (LOSSES.length) fail(`API Maker is behind on ${LOSSES.map(({ label }) => label).join(', ')} : read the words of the page again`);
if (SCREENS.some(({ key }) => factor(key) < 1 + SAME)) fail('a screen is no faster : the page says every one is');
const SCREEN_RANGE = range(factors(SCREENS));

// Zola itself, in the machine of its backend : as it is on both sides, and with API Maker's client (the engine in Zola's own process)
type ZolaKey = keyof typeof AM.zola.original;
const ZOLA: { key: ZolaKey; label: string }[] = [
    { key: 'zola-home', label: 'Its home is opened' },
    { key: 'zola-chat', label: 'A chat is opened' },
    { key: 'zola-project', label: 'A project is opened' },
    { key: 'zola-question', label: 'A question is asked, answered and kept' },
];
const zola = (key: ZolaKey) => ({ client: AM.zola.client[key], original: AM.zola.original[key], supabase: SB.zola.original[key] });
const often = (one: { screens: number | null; rps: number }) => one.screens ?? one.rps;
const ZOLA_FACTORS = ZOLA.map(({ key }) => zola(key).client.rps / zola(key).supabase.rps);
if (ZOLA_FACTORS.some(value => value < 1 + SAME)) fail("a page of Zola itself is no faster with API Maker's client : the page says every one is");
const ZOLA_RANGE = range(ZOLA_FACTORS);

const failedOf = (side: typeof AM | typeof SB) => [...Object.values(side.scenarios), ...Object.values(side.zola).flatMap(list => Object.values(list))].reduce((sum, item) => sum + item.failed, 0);
const FAILED = { us: failedOf(AM), them: failedOf(SB) };
const LESS_MEMORY = SB.rest.usedMb - AM.rest.usedMb;
if (LESS_MEMORY <= 0) fail('API Maker used no less memory at rest : the page says it did');
const ENGINE_MB = AM.rest.processes.reduce((sum: number, process: { rssMb: number }) => sum + process.rssMb, 0);
const finely = (value: number) => (value < 10 ? `${one(value)} ms` : `${n(value)} ms`);     // under a few milliseconds, a tenth of one matters

// What a page asks : recorded from Zola's production build
const ASKED = RUN.asked.home;
if ((ASKED.requests as number) !== am('screen-home').requestCount) fail('the benchmark asked for another home than the one recorded');
const OVER_HTTP = { before: T.pages.supabase.requests, after: T.client.pages.requests };

const screenDuel = (key: Key, icon: string, label: string, what: string) => duel(icon, label, what, 'more', rate(am, key), rate(sb, key), one, 'more');
const HEADLINE: TopicSection = {
    kind: 'duels',
    id: 'results',
    nav: { label: 'Results', icon: 'fa-flag-checkered' },
    title: 'The same Zola,',
    accent: 'two equal machines',
    intro: `Two copies of one virtual machine of ${MACHINE_WORDS} : Supabase on one, API Maker on the other, with the same ${n(AM.seeded['public.users'])} people and their ${n(AM.seeded['public.messages'])} messages. `
        + 'A screen is counted when every request Zola sends for it is answered.',
    vs: 'Supabase',
    duels: [
        screenDuel('screen-home', 'fa-house', 'The home of Zola', `screens a second, ${am('screen-home').requestCount} requests each`),
        screenDuel('question', 'fa-comments', 'A question and its answer, kept', `a second, ${am('question').requestCount} requests each`),
        screenDuel('guest', 'fa-user-clock', "A guest's first question", `guests a second, ${am('guest').requestCount} requests each`),
        duel('fa-id-card', 'Who is signed in', 'answers a second (getUser)', 'more', am('auth-user').rps, sb('auth-user').rps, n, 'more'),
        duel('fa-server', 'Zola and its backend on one server', 'homes a second, with API Maker\'s client', 'more', often(zola('zola-home').client), often(zola('zola-home').supabase), one, 'more'),
        ...(AM.live.p50 < SB.live.p50 ? [duel('fa-tower-broadcast', 'A change reaches an open window', 'half of the changes, within', 'less', AM.live.p50, SB.live.p50, finely, 'sooner')] : []),
        duel('fa-memory', 'Memory used at rest', 'the whole machine, Ubuntu included', 'less', AM.rest.usedMb, SB.rest.usedMb, mb, 'less'),
        ...(AM.startedSeconds < SB.startedSeconds ? [duel('fa-power-off', 'A restart', 'until sign-in, data and files answer', 'less', AM.startedSeconds, SB.startedSeconds, secs, 'quicker')] : []),
    ],
    note: (FAILED.us + FAILED.them === 0 ? 'Every request of every round was answered well, on both sides. ' : `Requests which were not answered well, in all rounds : ${n(FAILED.us)} on API Maker, ${n(FAILED.them)} on Supabase. `)
        + `API Maker ran as one program with PostgreSQL and Redis ; Supabase ran ${SB.rest.containers.length} containers.`,
};

const TESTS: TopicSection = {
    kind: 'table',
    id: 'tests',
    nav: { label: 'Tests', icon: 'fa-vial' },
    title: 'What was tested,',
    accent: 'on both',
    intro: `Zola's repository has no tests, so ${CALLS} were written : they call Zola's own functions, first on Supabase, then on API Maker. Each answer of API Maker is compared with the one Supabase gave.`,
    rowTitle: 'Check',
    columns: ['On Supabase', 'On API Maker'],
    rows: [
        ...T.conformance.apiMaker.areas.map(area => ({
            label: area.name,
            values: [`${T.conformance.supabase.areas.find(other => other.name === area.name)?.passed} passed (recorded)`, `${area.passed} passed`],
        })),
        { label: 'Every page and dialog which uses the backend, opened in a browser, on a phone too', values: [`${T.pages.supabase.pages} pages`, `${T.pages.apiMaker.pages} pages`] },
        { label: 'A day in the browser : ask as a guest, sign in, attach a picture, share a chat, make a project, sign out', values: [`${T.acts.supabase.passed} passed`, `${T.acts.apiMaker.passed} passed`] },
        { label: "The same pages and the same day, with API Maker's client in the place of supabase-js", values: ['Not run', `${T.client.pages.pages} pages, ${T.client.acts.passed} passed`] },
    ],
    note: `None failed. ${n(T.goldens)} recorded answers, and not one of them differs. The type check of Zola finds ${RUN.change.typeErrors.after === 0 ? 'no error' : `${RUN.change.typeErrors.after} errors`} before and after the change of the library. `
        + "The language models were a stand-in which says the same words on both sides, so nothing but the backend differs.",
};

const IMPORTS = `${RUN.change.lines} import lines`;
const [SERVER, LIBRARY] = RUN.change.shown;
const NEEDS = 'API Maker 4.8.2 or newer';
const CODE: TopicSection = {
    kind: 'code',
    id: 'change',
    nav: { label: 'The change', icon: 'fa-code-compare' },
    title: 'How many lines',
    accent: 'change',
    intro: `${IMPORTS}, one in each of ${RUN.change.files} files : they name API Maker's client in the place of supabase-js and @supabase/ssr. ${RUN.change.dependencyLines} lines of package.json name it too. `
        + 'Zola can also keep supabase-js. Then none of its code changes : API Maker answers the same calls, with the same keys.',
    snippets: [
        {
            title: `Swap the library : ${IMPORTS}, all like these two`,
            file: `${SERVER.file.split('/').pop() ?? 'server.ts'}, ${LIBRARY.file.split('/').pop() ?? 'api.ts'}`,
            lang: 'ts',
            code: ['// Before', ...SERVER.before, ...LIBRARY.before, '', '// After', ...SERVER.after, ...LIBRARY.after].join('\n'),
            note: "API Maker's client is supabase-js with API Maker behind it : same functions, same types. On Zola's server it runs the engine in the process of Zola, so most requests never leave it. Behind a public name, API_MAKER=local in its environment does the same.",
        },
        {
            title: 'Or keep supabase-js : 0 lines',
            file: 'terminal',
            lang: 'bash',
            code: [
                'git clone https://github.com/ibelick/zola.git',
                'cd zola && npm install',
                '',
                "# The tables, the policies and the buckets of Zola's guide, as files in supabase/",
                '# (all of them : docs.apimaker.dev, « Zola, a real app moved »)',
                '',
                '# API Maker in the place of `supabase start`',
                'npx --package=@sava-info-systems/api-maker-client \\',
                '    api-maker supabase import --start',
                '',
                "# The address and the keys, for Zola's .env.local",
                'npx --package=@sava-info-systems/api-maker-client \\',
                '    api-maker supabase status -o env',
                '',
                'npm run dev',
            ].join('\n'),
            note: `The import took ${secs(RUN.move.seconds)} on a Mac : ${n(RUN.move.working)} of ${n(RUN.move.of)} parts of the project work as on Supabase. Use ${NEEDS}. `
                + 'One thing is the same for every backend which is not on supabase.co, a Supabase server of your own too : next.config.ts names the host whose pictures Zola may show.',
        },
    ],
};

const SCREEN_RACE: TopicSection = {
    kind: 'race',
    id: 'speed',
    nav: { label: 'Speed', icon: 'fa-gauge-high' },
    title: 'What Zola asks its backend,',
    accent: 'side by side',
    intro: `The requests were recorded from Zola's production build, in a browser and on its server. Opening its home sends ${ASKED.requests} of them : ${ASKED.whoIsSignedIn} ask who is signed in, for Zola checks it again for each link of the sidebar. `
        + `Each screen ran in rounds of ${BENCH.settings.duration} seconds, on one side, then on the other, until ${BENCH.settings.rounds === 3 ? 'three' : n(BENCH.settings.rounds)} of each side agreed within a tenth. The middle one is shown.`,
    vs: 'Supabase',
    metrics: [
        { label: 'How often a second', unit: '/s', better: 'more', digits: 1 },
        { label: '99 % of requests within', unit: 'ms', better: 'less', digits: 0 },
    ],
    groups: [{
        title: 'The screens and the questions of Zola',
        rows: SCREENS.map(({ key, label }): TopicRaceRow => ({ label: `${label} (${am(key).requestCount} requests)`, us: [am(key).screens ?? 0, am(key).p99], them: [sb(key).screens ?? 0, sb(key).p99] })),
    }],
    note: `API Maker did each of them ${SCREEN_RANGE} as often. Everything reads and writes through row level security, as the person who asks.`,
};

const ZOLA_RACE: TopicSection = {
    kind: 'race',
    id: 'zola-itself',
    nav: { label: 'Zola itself', icon: 'fa-server' },
    title: 'Zola and its backend',
    accent: 'on one small server',
    intro: `Many people host both on one machine. So Zola's own server ran beside its backend, on the same ${BENCH.machine.given.cpus} vCPUs, and was asked what a browser asks it for a page. `
        + `With API Maker's client the engine runs inside the process of Zola : of the ${n(OVER_HTTP.before)} requests its ${T.pages.supabase.pages} pages send to Supabase, ${n(OVER_HTTP.after)} still travel over HTTP.`,
    vs: 'Supabase',
    also: ['API Maker, Zola unchanged'],
    metrics: [
        { label: 'How often a second', unit: '/s', better: 'more', digits: 1 },
        { label: '99 % of requests within', unit: 'ms', better: 'less', digits: 0 },
        { label: 'Memory of the machine under load', unit: 'MB', better: 'less', digits: 0 },
    ],
    groups: [{
        title: 'Pages of Zola, from its own server',
        rows: ZOLA.map(({ key, label }): TopicRaceRow => {
            const { client, original, supabase } = zola(key);
            return {
                label: client.requestCount > 1 ? `${label} (${client.requestCount} requests)` : label,
                us: [often(client), client.p99, client.memoryMb ?? 0],
                them: [often(supabase), supabase.p99, supabase.memoryMb ?? 0],
                also: [[often(original), original.p99, original.memoryMb ?? 0]],
            };
        }),
    }],
    note: `Here most of the work is Zola's own : Next.js renders the pages. With API Maker's client the machine still showed ${ZOLA_RANGE} as much as with Supabase.`,
};

const CALL_RACE: TopicSection = {
    kind: 'race',
    id: 'calls',
    nav: { label: 'Single calls', icon: 'fa-bolt' },
    title: 'The calls',
    accent: 'behind a click',
    vs: 'Supabase',
    metrics: [
        { label: 'How often a second', unit: '/s', better: 'more', digits: 0 },
        { label: '99 % answered within', unit: 'ms', better: 'less', digits: 0 },
    ],
    groups: [{ title: 'What Zola lives on', rows: SINGLE.map(({ key, label }): TopicRaceRow => ({ label, us: [rate(am, key), am(key).p99], them: [rate(sb, key), sb(key).p99] })) }],
    note: `${AM.live.windows} windows of Zola were open, each listening for changes of its own profile, and 20 profiles changed each second. Half of the changes arrived within ${finely(AM.live.p50)} on API Maker and ${finely(SB.live.p50)} on Supabase, 99 % within ${finely(AM.live.p99)} and ${finely(SB.live.p99)}. `
        + (AM.live.delivered === AM.live.expected && SB.live.delivered === SB.live.expected ? 'None was lost.' : `Delivered : ${n(AM.live.delivered)} of ${n(AM.live.expected)} on API Maker, ${n(SB.live.delivered)} of ${n(SB.live.expected)} on Supabase.`),
};

const MEMORY: TopicSection = {
    kind: 'blocks',
    id: 'memory',
    nav: { label: 'Memory', icon: 'fa-memory' },
    title: 'Memory,',
    accent: 'part by part',
    intro: 'What each part held at rest, a minute after its start, before anyone used Zola. Each square is 10 MB.',
    unit: 10,
    sides: [blockSide('API Maker', AM, ENGINE_MB, 'Auth, REST, Storage, Realtime'), blockSide('Supabase', SB)],
    note: `The whole machine, Ubuntu and Docker included : ${mb(AM.rest.usedMb)} with API Maker, ${mb(SB.rest.usedMb)} with Supabase, of ${mb(BENCH.machine.memoryMb)}. What is left is room for Zola itself, on the same small server.`,
};

const USES: TopicSection = {
    kind: 'cards',
    id: 'what-it-uses',
    nav: { label: 'What it uses', icon: 'fa-cubes' },
    title: 'What Zola',
    accent: 'asks of its backend',
    intro: 'Zola speaks to the language models itself. What has to be remembered is the work of Supabase, so each of these has to work :',
    cards: [
        { icon: 'fa-comments', title: 'Chats and messages', text: `${P.tables} tables over REST : chats, messages, projects, settings, feedback. Each answer is kept with its parts and its files.` },
        { icon: 'fa-user-clock', title: 'Guests', text: 'Nobody has to sign up first : an anonymous sign-in, then five questions a day.' },
        { icon: 'fa-right-to-bracket', title: 'Google sign-in', text: 'With PKCE, and the session in cookies which the server of Zola reads for each page.' },
        { icon: 'fa-user-shield', title: 'Who may read what', text: `Row level security on all ${P.tablesWithRls} tables, ${P.policies} policies : a person reads their own chats, and everybody reads one which was shared.` },
        { icon: 'fa-image', title: 'Pictures and files', text: `${P.buckets} buckets : what people attach to a question, and their profile pictures.` },
        { icon: 'fa-key', title: 'Keys of your own', text: 'People may bring the key of their model provider. Zola encrypts it before the backend keeps it.' },
        { icon: 'fa-gauge-simple', title: 'Daily limits', text: 'Questions a day are counted for each person, and the count begins again the next day.' },
        { icon: 'fa-tower-broadcast', title: 'Live profile', text: 'A change of the profile shows in every open window at once, over Realtime.' },
    ],
};

// Pictures of the app itself, taken by zola/scripts/screens.mjs : made-up people, on API Maker
const shot = (name: string, title: string, text: string, alt: string) => ({ src: `assets/images/zola/${name}`, title, text, alt });
const SCREENSHOTS: TopicSection = {
    kind: 'shots',
    id: 'screens',
    nav: { label: 'Real screens', icon: 'fa-display' },
    title: 'Zola,',
    accent: 'running on API Maker',
    intro: 'Real pictures of the app, with the chats of a made-up person who plans a garden and a trip.',
    shots: [
        shot('lisbon', 'A chat', 'Three days in Lisbon : the question, the answer, and every other chat in the sidebar.', 'A chat of Zola running on API Maker : a question about three days in Lisbon, its answer, and the list of chats in the sidebar'),
        shot('garden', 'A question about a picture', 'The plan of a garden is attached. Storage keeps it.', 'A chat of Zola on API Maker with an attached picture of a garden plan and the answer about it'),
        shot('project', 'A project', 'Chats which belong together.', 'A project of Zola on API Maker, called Kitchen garden, with its recent chats'),
        shot('shared', 'A shared chat', 'What a visitor sees, without an account. Every other chat stays private.', 'A public chat of Zola as a visitor sees it, served by API Maker'),
        shot('keys', 'Keys of your own', 'OpenRouter, OpenAI, Mistral, Google, Perplexity, xAI, Claude.', 'The settings of Zola on API Maker, where people add API keys of model providers'),
        shot('home', 'The home', 'Where every chat begins.', 'The home of Zola on API Maker, with the field for a question and suggestions'),
    ],
};

// ── Why API Maker, besides speed : what was measured above, and what scripts/benefits.mjs did live on this very project ──

const GAINS: TopicSection = {
    kind: 'table',
    id: 'why-api-maker',
    nav: { label: 'Why API Maker', icon: 'fa-circle-plus' },
    title: 'What you gain',
    accent: 'besides speed',
    intro: `The first three lines were measured on the machines above. What API Maker adds in the next four was tried on this very project : ${RUN.benefits.passed} checks, all passed.`,
    rowTitle: 'What',
    columns: ['Zola on Supabase, self-hosted', 'Zola on API Maker'],
    rows: [
        { label: 'What runs on your server', values: [`${SB.rest.containers.length} containers, for the services Zola uses`, 'One program, with PostgreSQL and Redis'] },
        { label: 'Memory at rest, the whole machine', values: [mb(SB.rest.usedMb), mb(AM.rest.usedMb)] },
        { label: 'A restart, until everything answers', values: [secs(SB.startedSeconds), secs(AM.startedSeconds)] },
        { label: 'Databases', values: ['PostgreSQL', "PostgreSQL for Zola. Beside it, tables of MySQL and MariaDB and collections of MongoDB, over API Maker's own REST APIs"], logos: [['postgresql'], ['postgresql', 'mysql', 'mariadb', 'mongodb']] },
        { label: 'A second API for your tables', values: ['REST (PostgREST), and GraphQL where its extension is on', "The same, and API Maker's own REST API, with the same policies of PostgreSQL"] },
        { label: 'Cached answers', values: ['Not built in : every read goes to PostgreSQL', "One setting for a table : its answers on API Maker's own API come from Redis. A write drops them, Zola's own writes too"] },
        { label: 'Your own server code', values: ['Edge Functions in Deno, SQL functions', 'The same, and APIs and hooks in TypeScript, as files in the project. One API can read PostgreSQL and MySQL together'] },
        { label: 'License', values: ['Open source, no price per person', 'Open source under the Apache License 2.0, no price per person'] },
    ],
    note: 'Both are open source and cost nothing to host yourself. If you change your mind, api-maker supabase restore puts the project back as it was before the move.',
};

const PATHS: TopicSection = {
    kind: 'paths',
    id: 'the-way',
    nav: { label: 'The way of a request', icon: 'fa-route' },
    title: 'The way',
    accent: 'of a request',
    intro: "Zola's server asks its backend many times for each page. This is how far each question travels.",
    paths: [
        {
            name: "API Maker, with its client",
            hops: [
                { icon: 'fa-window-maximize', logo: 'api-maker', name: 'Zola with API Maker inside', text: 'One process : Next.js calls the engine as a function' },
                { icon: 'fa-database', logo: 'postgresql', name: 'PostgreSQL', text: 'Checks the policies, reads the rows', box: true },
            ],
            cost: n(OVER_HTTP.after),
            costLabel: `requests over HTTP for ${T.pages.supabase.pages} pages`,
        },
        {
            name: 'Supabase, self-hosted',
            hops: [
                { icon: 'fa-window-maximize', name: 'Zola', text: 'Next.js sends an HTTP request' },
                { icon: 'fa-door-open', name: 'Envoy', text: 'The gateway checks the key', box: true },
                { icon: 'fa-gears', name: 'Auth or PostgREST', text: 'Checks the token, writes the SQL', box: true },
                { icon: 'fa-database', logo: 'postgresql', name: 'PostgreSQL', text: 'Checks the policies, reads the rows', box: true },
            ],
            cost: n(OVER_HTTP.before),
            costLabel: `requests over HTTP for ${T.pages.supabase.pages} pages`,
        },
    ],
    note: `Counted at the door of the backend while ${T.pages.supabase.pages} pages and dialogs of Zola were opened in a browser. The ${n(OVER_HTTP.after)} are the ones the browser itself sends.`,
};

const STEPS: TopicSection = {
    kind: 'steps',
    id: 'how',
    nav: { label: 'How it was done', icon: 'fa-list-check' },
    title: 'How it was',
    accent: 'set up and checked',
    steps: [
        { title: 'Zola as it is', text: `Its last commit, ${COMMIT} of ${day(RUN.app.date)}, cloned from GitHub. Everything ran first with supabase-js ${RUN.app.supabaseJs}, none of its code changed. Then its ${IMPORTS} were changed to API Maker's client, the app was built again, and every page ran with it.` },
        { title: "Its project, from Zola's own guide", text: `The tables are the SQL of its INSTALL.md, letter for letter. The guide leaves the policies to you, so ${P.policies} were written, with the indexes the lists need. Both backends got the same files.` },
        { title: 'Supabase answers first', text: `The project ran on Supabase's own local stack. ${CALLS} tests called the functions of Zola, and the ${n(T.goldens)} answers Supabase gave were recorded.` },
        { title: 'One command', text: `api-maker supabase import moved the project : settings, migrations, policies, buckets. ${secs(RUN.move.seconds)} on a Mac.` },
        { title: 'The same tests, on API Maker', text: `All ${CALLS} passed, and all ${n(T.goldens)} answers are the ones of Supabase.` },
        { title: 'Every page, then a whole day', text: `${T.pages.apiMaker.pages} pages and dialogs of the production build in a browser, and ${T.acts.apiMaker.passed} things people do with Zola : from the first question of a guest to the sign-out.` },
        { title: 'What the tests found', text: 'Zola asks who is signed in dozens of times for each page. That question was made about five times cheaper for the database, and a few answers of Auth and Storage which differed from the newest Supabase were corrected, with tests of their own.' },
        { title: 'Two equal small machines', text: `${n(AM.seeded['public.users'])} people, ${n(AM.seeded['public.chats'])} chats, ${n(AM.seeded['public.messages'])} messages, the same on both. First the backend alone, then Zola itself beside it.` },
    ],
};

const TRIED = (part: { best: number; tried: readonly { size: number }[] }) => `${part.tried.map(({ size }) => size).join(', ')} (fastest : ${part.best})`;
const MACHINE: TopicSection = {
    kind: 'specs',
    id: 'machine',
    nav: { label: 'The machine', icon: 'fa-microchip' },
    title: 'The machine',
    accent: 'and the method',
    intro: `Measured on ${DATE}. Each side was alone on its machine, started fresh, with the same rows. Only one was under load at a time, and their rounds took turns.`,
    specs: [
        { icon: 'fa-microchip', label: 'Machine', value: `${MACHINE_WORDS} (${mb(BENCH.machine.memoryMb)} for Linux), ${BENCH.machine.os}, Linux ${BENCH.machine.kernel}, no swap` },
        { icon: 'fa-server', label: 'Where', value: `${BENCH.machine.hypervisor}, on an ${BENCH.machine.host}` },
        { icon: 'fa-database', label: 'PostgreSQL, both', value: 'supabase/postgres 17.6.1.136, its own settings' },
        { icon: 'fa-bolt', label: 'API Maker', value: `${AM.version.replace(/^api_maker_be /, 'API Maker ')} with the changes of this work, its release build for Linux (optimised with profiles of real requests), every setting as installed` },
        { icon: 'fa-layer-group', label: 'Supabase', value: `Self-hosted ${SB.version.split(' : ')[0].replace('self-hosted/', '')}, as its docs install it : ${SB.version.split(' : ')[1]}. What Zola does not use was left out (Studio, Edge Functions, the pooler, the logs), so it took nothing of the machine` },
        { icon: 'fa-sliders', label: 'Supabase, tuned', value: `The connections to PostgreSQL were tried in several numbers, and the fastest kept. PostgREST : ${TRIED(BENCH.pool.rest)}. Auth : ${TRIED(BENCH.pool.auth)}` },
        { icon: 'fa-gauge-high', label: 'Load', value: `${BENCH.settings.tool} from the Mac : rounds of ${BENCH.settings.duration} s after ${BENCH.settings.warmup} s of warm-up, the two sides in turns, until ${BENCH.settings.rounds} of each lie within a tenth of its best one ; 20 people signed in ; 40 connections for the screens, 20 to 40 for the calls, 8 for Zola itself` },
        { icon: 'fa-robot', label: 'The language model', value: 'A stand-in in the process of Zola, without a pause between two words : it costs both sides the same' },
        { icon: 'fa-users', label: 'Data', value: `${n(AM.seeded['public.users'])} people, ${n(AM.seeded['public.projects'])} projects, ${n(AM.seeded['public.chats'])} chats, ${n(AM.seeded['public.messages'])} messages : ${mb(AM.seeded.megabytes)} of PostgreSQL` },
    ],
};

const FAQS = [
    { q: 'Can I self-host Zola without Supabase?', a: 'Yes. Clone Zola, put the SQL of its guide into supabase/migrations, run api-maker supabase import --start in its folder and copy the address and the keys into .env.local. API Maker is one program which answers what Supabase answers : accounts, chats, files and live updates. It needs PostgreSQL and Redis, and starts both in Docker for you.' },
    { q: 'How many lines of Zola change?', a: `${IMPORTS} in ${RUN.change.files} files, and ${RUN.change.dependencyLines} lines of package.json : API Maker's client takes the place of supabase-js. If Zola keeps supabase-js, none of its code changes, and only its settings name another server.` },
    { q: 'Is Zola free?', a: 'Yes. Zola is open source under the Apache License 2.0, and so is API Maker. You pay for the server you run them on, and for the language models you use, unless you run those yourself too.' },
    { q: 'Which language models can I use?', a: "The same as before : OpenAI, Claude, Gemini, Mistral, everything on OpenRouter, and models on your own computer with Ollama. Zola speaks to them itself. API Maker keeps the accounts, the chats and the files." },
    { q: 'Can I run a private AI chat on my own server?', a: 'Yes. Zola finds the models of Ollama by itself. With Ollama for the answers and API Maker for the data, the questions, the answers and the files stay on your server.' },
    { q: 'Do guests still work, without an account?', a: `Yes. Zola signs them in without a name and lets them ask five questions a day. It was tested in a browser, and measured : API Maker took in ${one(am('guest').screens ?? 0)} new guests a second, with the first question of each kept.` },
    { q: 'Does the sign-in with Google work?', a: "Yes. The import takes over the Google settings of your Supabase project. Zola sends people to Google with PKCE and gets them back with a session in its cookies. It was tested up to Google's own page, and from the way back on." },
    { q: 'Does Zola need row level security?', a: `Yes, if other people use it. Its guide makes the tables and leaves the policies to you. The docs of API Maker have ${P.policies} policies for its ${P.tables} tables as one file of SQL, which works on Supabase too.` },
    { q: 'How fast is it?', a: `On a machine of ${MACHINE_WORDS}, API Maker answered what Zola asks for its screens ${SCREEN_RANGE} as often as Supabase. With Zola on the same machine and API Maker's client in it, its pages came ${ZOLA_RANGE} as often. At rest the machine used ${mb(AM.rest.usedMb)} instead of ${mb(SB.rest.usedMb)}.` },
    { q: 'Why API Maker and not Supabase for Zola?', a: `Both are open source, and Zola works on both. API Maker is one program instead of ${SB.rest.containers.length} containers, uses ${mb(LESS_MEMORY)} less memory at rest and answers ${secs(AM.startedSeconds)} after a restart instead of ${secs(SB.startedSeconds)}. It also gives REST APIs to MySQL, MariaDB and MongoDB, keeps answers in a cache, and runs APIs of your own in TypeScript.` },
    { q: 'Can I go back to Supabase?', a: 'Yes. The import keeps a restore point : api-maker supabase restore puts the project back as it was. The supabase folder is never changed.' },
];

const dataset = (id: string, name: string, description: string, file: string, measured: string[], keywords: string[]): Record<string, unknown> => ({
    '@type': 'Dataset',
    '@id': `${URL_OF_PAGE}#${id}`,
    name,
    description,
    url: `${URL_OF_PAGE}#${id}`,
    datePublished: AM.at.slice(0, 10),
    creator: { '@id': 'https://apimaker.dev/#organization' },
    isAccessibleForFree: true,
    keywords: ['Zola', 'open source AI chat', 'API Maker', 'Supabase', ...keywords],
    measurementTechnique: id === 'speed' ? `autocannon, ${BENCH.settings.rounds} rounds of ${BENCH.settings.duration} s within a tenth of the best one, QEMU virtual machine (HVF)` : 'Vitest against the recorded answers of Supabase, and Playwright in a browser',
    variableMeasured: measured,
    license: BENCH_LICENSE.url,
    distribution: [
        { '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: `https://apimaker.dev/json/${file}.json` },
        { '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: `https://apimaker.dev/json/${file}.csv` },
    ],
});

const META = `Zola, the open source AI chat, runs on API Maker in place of Supabase with ${IMPORTS} changed. ${n(ALL_PASSED)} checks pass, ${mb(LESS_MEMORY)} less memory.`;
if (META.length > 160) fail(`the meta description has ${META.length} characters`);

export const ZOLA_PAGE: TopicPage = {
    path: PATH,
    name: 'Zola',
    parent: { name: 'Supabase Compatible Projects', path: '/supabase-compatible-projects' },
    metaTitle: `Self-Host Zola AI Chat on API Maker : ${RUN.change.lines} Import Lines Changed`,
    metaDescription: META,
    chip: { icon: 'fa-plug', label: 'Supabase compatible' },
    edition: 'open',
    title: 'Zola, a Supabase compatible project with API Maker',
    answer: 'Zola is an open source AI chat for many language models : OpenAI, Claude, Gemini, Mistral, or models on your own computer. Its accounts, chats and files are the work of Supabase. '
        + `API Maker does that work too, with ${IMPORTS} of Zola changed. ${CALLS} tests of its own functions pass, and all ${n(T.goldens)} answers are the ones Supabase gave. `
        + `On two equal small machines API Maker answered what Zola asks for its screens ${SCREEN_RANGE} as often as Supabase. At rest it used ${mb(LESS_MEMORY)} less memory.`,
    checked: day(RUN.checked),
    topVideos: {
        title: 'See it',
        accent: 'running',
        sub: 'Zola with API Maker in the place of Supabase, on its real screens, in under two minutes.',
        items: [{ video: V_ZOLA_ON_API_MAKER, chapters: ZOLA_VIDEO.chapters }],
    },
    facts: [
        { icon: 'fa-code-compare', label: 'Zola code changed', value: `${IMPORTS}, ${RUN.change.files} files` },
        { icon: 'fa-right-left', label: 'If it keeps supabase-js', value: '0 lines of code' },
        { icon: 'fa-vial', label: 'Checks passed', value: `${n(ALL_PASSED)}, none failed` },
        { icon: 'fa-stopwatch', label: 'The import', value: `One command, ${secs(RUN.move.seconds)}` },
        { icon: 'fa-gauge-high', label: 'Screens a second', value: `${SCREEN_RANGE} Supabase's` },
        { icon: 'fa-memory', label: 'Memory at rest', value: `${mb(AM.rest.usedMb)} vs ${mb(SB.rest.usedMb)}` },
    ],
    actions: [
        { label: 'Move your Supabase app', icon: 'fa-right-left', path: '/supabase-alternative/migrate' },
        { label: 'Zola on GitHub', icon: 'fa-brands fa-github', url: RUN.app.repository },
    ],
    sections: [HEADLINE, SCREENSHOTS, CODE, TESTS, SCREEN_RACE, PATHS, ZOLA_RACE, CALL_RACE, MEMORY, GAINS, USES, STEPS, MACHINE],
    faqs: FAQS,
    sources: [
        { label: `Zola's repository (commit ${COMMIT})`, url: `${RUN.app.repository}/tree/${RUN.app.commit}` },
        { label: "Zola's installation guide", url: `${RUN.app.repository}/blob/${RUN.app.commit}/INSTALL.md` },
        { label: 'Supabase : self-hosting with Docker', url: 'https://supabase.com/docs/guides/self-hosting/docker' },
        { label: `Supabase ${SB.version.split(' : ')[0]}`, url: `https://github.com/supabase/supabase/tree/${SB.version.split(' : ')[0]}/docker` },
        { label: 'autocannon', url: 'https://github.com/mcollina/autocannon' },
    ],
    related: [
        { label: 'Grida', path: '/supabase-compatible-projects/grida', text: 'An open source design canvas on API Maker, 24 import lines changed.', icon: 'fa-pen-nib' },
        { label: 'Atomic CRM', path: '/supabase-compatible-projects/atomic-crm', text: 'An open source CRM on API Maker, 2 import lines changed.', icon: 'fa-address-book' },
        { label: 'The move, step by step', path: '/supabase-alternative/migrate', text: 'One command moves a Supabase project, and one brings it back.', icon: 'fa-route' },
        { label: 'API Maker vs Supabase', path: '/compare/supabase', text: 'The two on identical servers of the cloud, every API measured.', icon: 'fa-scale-balanced' },
    ],
    markdown: true,
    jsonLd: [
        dataset('speed', `Zola on API Maker and on Supabase : benchmark, ${DATE}`,
            `The screens and calls of Zola (an open source AI chat, built on Supabase), measured on API Maker and on self-hosted Supabase, each alone on a virtual machine of ${MACHINE_WORDS} : screens a second, requests a second, latency, live updates, memory at rest, start time, and Zola itself on the same machine.`,
            'zola_benchmark', ['Screens per second', 'Requests per second', 'p99 latency', 'Latency of live updates', 'Memory at rest', 'Start time'], ['self-hosted', 'benchmark', 'Next.js', 'chat history', 'realtime']),
        dataset('tests', `Zola on API Maker and on Supabase : tests passed, ${DATE}`,
            `${CALLS} tests of the functions of Zola, its pages in a browser and a day of use, on API Maker and on Supabase : passed, failed and skipped, for each part.`,
            'zola_tests', ['Tests passed', 'Tests failed', 'Tests skipped'], ['compatibility', 'supabase-js', 'Next.js', 'end-to-end tests']),
        {
            '@type': 'TechArticle',
            headline: `Zola on API Maker : an open source AI chat without Supabase, ${IMPORTS} changed`,
            about: [{ '@type': 'SoftwareApplication', name: 'Zola', url: RUN.app.repository, applicationCategory: 'CommunicationApplication', license: 'https://www.apache.org/licenses/LICENSE-2.0' }],
            url: URL_OF_PAGE,
            datePublished: AM.at.slice(0, 10),
            author: { '@id': 'https://apimaker.dev/#organization' },
            publisher: { '@id': 'https://apimaker.dev/#organization' },
        },
    ],
    dataLicense: BENCH_LICENSE,
};

// What the list page of the family says of it
export const ZOLA_CARD = {
    lines: IMPORTS,
    tests: ALL_PASSED,
    text: `An AI chat for many language models, with guests, projects and shared chats. ${IMPORTS} changed, ${n(ALL_PASSED)} checks passed. On ${BENCH.machine.given.cpus} vCPUs API Maker answered what its screens ask ${SCREEN_RANGE} as often as Supabase.`,
    leads: [`${IMPORTS} changed`, `${n(ALL_PASSED)} checks passed`, `${mb(LESS_MEMORY)} less memory`],
};
