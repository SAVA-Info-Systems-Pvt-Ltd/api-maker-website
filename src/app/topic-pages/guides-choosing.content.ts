import type { TopicLink, TopicPage, TopicRow } from './topic-page.types';
import { BENCH_RUN, BENCH_SERVERS } from '../shared/benchmark-data';
import type { BenchDatabase, BenchServer } from '../shared/benchmark-data';
import { ENTERPRISE, OPEN_SOURCE, listWords } from '../shared/editions';
import { V_GENERATED_APIS_TOUR } from '../videos/data/videos/generated-apis-tour';
import { V_HOW_API_MAKER_WORKS } from '../videos/data/videos/how-api-maker-works';
import { V_ROLES_AND_ROW_OWNERSHIP } from '../videos/data/videos/roles-and-row-ownership';

/*
 * The guides which help to choose (/guides) : the tools which make an API from a database, an API or a direct connection, what to
 * lock before an API is public, and the size of a server. Each one answers a question people type in Google word for word.
 *
 * - A fact about another product, or about a database, comes from its own pages, listed in `sources`. Read them again before
 *   changing one, and change the day in CHECKED.
 * - A number about API Maker comes from the benchmarks (shared/benchmark-data.ts), never typed here.
 */

const CHECKED = '24 December 2026';
const DOCS = 'https://docs.apimaker.dev/v4/docs';
const PARENT = { name: 'Guides', path: '/guides' };
const CHIP = { icon: 'fa-compass', label: 'Guide' };

export const TOOLS_GUIDE: TopicLink = {
    label: 'The best tools to generate a REST API from a database',
    path: '/guides/best-tools-to-generate-rest-apis-from-a-database',
    text: 'Seven tools side by side : databases, APIs, license',
    icon: 'fa-screwdriver-wrench',
};
export const API_OR_CONNECTION_GUIDE: TopicLink = {
    label: 'REST API or a direct database connection',
    path: '/guides/rest-api-vs-database-connection',
    text: 'MariaDB, MySQL or PostgreSQL : when to put an API in front',
    icon: 'fa-code-compare',
};
export const SECURE_GUIDE: TopicLink = {
    label: 'How to secure a PostgreSQL API',
    path: '/guides/how-to-secure-a-postgresql-api',
    text: 'Nine things to lock before the API is public',
    icon: 'fa-lock',
};
export const SERVER_SIZE_GUIDE: TopicLink = {
    label: 'What size server for a database and an API',
    path: '/guides/server-size-for-a-database-and-api',
    text: 'Measured on seven servers, from $5 a month',
    icon: 'fa-server',
};

const GENERATED_APIS: TopicLink = {
    label: 'Generated REST APIs',
    path: '/auto-generated-apis-from-database',
    text: 'Every operation, with a request for each one',
    icon: 'fa-plug',
};
const ACCESS: TopicLink = {
    label: 'Access management',
    path: '/access-management',
    text: 'Tokens, API users and groups, down to the field',
    icon: 'fa-shield-halved',
};
const AUTO: TopicLink = {
    label: 'How to auto-generate a REST API',
    path: '/guides/how-to-auto-generate-a-rest-api',
    text: 'What an API generator makes, and what you still write',
    icon: 'fa-wand-magic-sparkles',
};

// ── The size of a server : every number is a run of the benchmarks ─────────────────────────────────────────────

const n = (value: number) => value.toLocaleString('en-US');

function server(kind: BenchServer['kind'], vcpus: number): BenchServer {
    const found = BENCH_SERVERS.find(s => s.kind === kind && s.vcpus === vcpus);
    if (!found) throw new Error(`guides-choosing.content.ts : no ${kind} server of ${vcpus} vCPU in the benchmarks`);
    return found;
}

function database(s: BenchServer, key: string): BenchDatabase {
    const found = s.databases.find(db => db.key === key);
    if (!found) throw new Error(`guides-choosing.content.ts : no ${key} on ${s.slug}`);
    return found;
}

// The lowest and the highest of the databases of a server
function range(s: BenchServer, of: (db: BenchDatabase) => number): string {
    const values = s.databases.map(of);
    return `${n(Math.min(...values))} to ${n(Math.max(...values))}`;
}

const SMALLEST = server('shared', 1);
const START = server('shared', 2);

const serverRow = (s: BenchServer): TopicRow => {
    const db = database(s, 'postgres');
    return {
        label: `${s.vcpus} vCPU, ${s.ramGB} GB, ${s.kind}`,
        values: [`$${s.price}`, n(db.getAllTokens), n(db.getAllCached), n(db.insert)],
    };
};

const MEMORY_AT_REST = BENCH_SERVERS.map(s => s.apiMakerMB);
const MEMORY_PEAK = Math.max(...BENCH_SERVERS.map(s => s.apiMakerPeakMB));

// A day of requests as requests a second at its busiest : ten times the average of the day
const PEAK_FACTOR = 10;
const MILLION_A_DAY = 1_000_000 / 86_400;

// ── The pages ──────────────────────────────────────────────────────────────────────────────────────────────────

export const CHOOSING_PAGES: Record<string, TopicPage> = {
    'best-tools-to-generate-rest-apis-from-a-database': {
        path: TOOLS_GUIDE.path,
        name: 'Tools that generate REST APIs',
        parent: PARENT,
        metaTitle: 'Best Tools to Auto-Generate REST APIs from a Database',
        metaDescription: 'Seven tools that generate REST APIs from a database, compared : API Maker, PostgREST, Supabase, Hasura, Directus, NocoDB, DreamFactory.',
        chip: CHIP,
        title: 'The best tools to auto-generate REST APIs from a database',
        answer: `Choose by your database, and by how much backend you still need around the API. API Maker is open source : it serves REST for ${listWords(OPEN_SOURCE.databases)}, `
            + 'and runs your own code beside it. PostgREST is the smallest choice for one PostgreSQL database, and Supabase builds a platform on it. '
            + 'Hasura answers GraphQL first. Directus and NocoDB add a screen to edit the data. DreamFactory reaches the most data sources, mostly with paid plans.',
        checked: `Facts about the other products come from their own pages, read on ${CHECKED}. Products change : check their pages before you decide.`,
        actions: [
            { label: 'Download Launchpad', icon: 'fa-download', path: '/download' },
            { label: 'Your first API', icon: 'fa-book', url: `${DOCS}/getting-started/first-api.html` },
            { label: 'All comparisons', icon: 'fa-scale-balanced', path: '/compare' },
        ],
        sections: [
            {
                kind: 'table',
                id: 'side-by-side',
                title: 'Seven tools',
                accent: 'side by side',
                rowTitle: 'Tool',
                columns: ['Databases', 'What it makes', 'License'],
                rows: [
                    {
                        label: 'API Maker',
                        values: [
                            `${listWords(OPEN_SOURCE.databases)}, several at once. ${ENTERPRISE.name} adds ${listWords(ENTERPRISE.databases)}`,
                            '14 REST endpoints for an SQL table, 17 for a MongoDB collection, and your own APIs in TypeScript or JavaScript',
                            `Open source (${OPEN_SOURCE.license})`,
                        ],
                        logos: [['postgresql', 'mysql', 'mariadb', 'mongodb'], [], []],
                    },
                    { label: 'PostgREST', values: ['PostgreSQL', 'A REST API. Your logic lives in the database, as its functions', 'Open source (MIT)'], logos: [['postgresql'], [], []] },
                    { label: 'Supabase', values: ['PostgreSQL', 'A REST API made by PostgREST, with sign-in, storage and realtime', 'Open source (Apache-2.0), or hosted'], logos: [['postgresql'], [], []] },
                    { label: 'Hasura v2', values: ['PostgreSQL, SQL Server and more', 'GraphQL. A saved query can also be a REST endpoint', 'Open source (Apache-2.0) and paid editions'], logos: [['postgresql', 'sqlserver'], [], []] },
                    { label: 'Directus', values: ['One SQL database a project', 'REST and GraphQL, with a data studio', 'Its own license (MSCL), with a free tier'], logos: [['postgresql', 'mysql', 'mariadb'], [], []] },
                    { label: 'NocoDB', values: ['PostgreSQL, MySQL, SQL Server or Oracle', 'A spreadsheet view of the tables, with REST APIs and Swagger', 'Sustainable Use License'], logos: [['postgresql', 'mysql', 'sqlserver', 'oracle'], [], []] },
                    { label: 'DreamFactory', values: ['SQL and NoSQL databases, by connectors', 'REST APIs with OpenAPI documentation, stored procedures too', 'Free with the PostgreSQL connector. Paid from $1,500 a month'], logos: [['postgresql', 'mysql', 'sqlserver', 'mongodb'], [], []] },
                ],
            },
            {
                kind: 'cards',
                title: 'Which one',
                accent: 'fits you',
                cards: [
                    { icon: 'fa-layer-group', title: 'Several databases, one API', text: 'API Maker : the same filters and the same tokens for SQL and MongoDB tables.', path: '/rest-api' },
                    { icon: 'fa-code', title: 'An API and business logic', text: 'API Maker : hooks before and after each call, custom APIs and schedulers.', path: '/custom-api' },
                    { icon: 'fa-feather', title: 'One PostgreSQL, nothing else', text: 'PostgREST is a small server for that one job. See it beside API Maker.', path: '/compare/postgrest' },
                    { icon: 'fa-plug', title: 'An app written with supabase-js', text: 'Supabase, or API Maker on your own server : the app keeps its code.', path: '/supabase-alternative' },
                    { icon: 'fa-diagram-project', title: 'GraphQL first', text: 'Hasura. See what its editions include, and a benchmark.', path: '/compare/hasura' },
                    { icon: 'fa-pen-to-square', title: 'A screen for editors', text: 'Directus. See it beside API Maker, benchmark included.', path: '/compare/directus' },
                ],
            },
            {
                kind: 'list',
                title: 'Seven questions',
                accent: 'to ask any of them',
                intro: 'Try them on a copy of your own database : an afternoon answers more than any table.',
                items: [
                    'Does it work on the tables I have, without moving or renaming them?',
                    'Is a table closed until I open it? A generator which opens every table to everyone is a data leak.',
                    'Can one person see only their own rows, and only the fields they need?',
                    'Can one call bring related rows, or will my app send ten requests?',
                    'Where does my own logic go, and in which language?',
                    'What happens at the next release of my database, or of the tool?',
                    'What does the license allow, and what does the price grow with : users, tables, requests?',
                ],
            },
            {
                kind: 'code',
                title: 'What a generated API',
                accent: 'looks like',
                intro: 'The same question to API Maker and to PostgREST : products over 100, the cheapest first.',
                snippets: [
                    {
                        title: 'API Maker',
                        file: 'api-maker.http',
                        code: [
                            'GET /api/gen/admin/postgres/inventory/public.products?find={"price":{"$gt":100}}&sort=price&limit=10',
                            'x-am-authorization: <token>',
                        ].join('\n'),
                    },
                    {
                        title: 'PostgREST',
                        file: 'postgrest.http',
                        code: ['GET /products?price=gt.100&order=price.asc&limit=10', 'Authorization: Bearer <JWT>'].join('\n'),
                        note: 'API Maker answers this grammar too, at /rest/v1, for a project which comes from Supabase.',
                    },
                ],
            },
        ],
        video: V_GENERATED_APIS_TOUR,
        faqs: [
            {
                q: 'What is the easiest way to get an API from a database?',
                a: 'An API generator : you give it the connection string and it serves REST endpoints for your tables. With API Maker Launchpad, a desktop app, you install the engine, add the connection string, press Test Instance and call a table.',
            },
            {
                q: 'Which tools generate a REST API from MongoDB?',
                a: 'API Maker gives each collection 17 REST endpoints, aggregation included. DreamFactory has a MongoDB connector in its paid plans. PostgREST and Supabase work with PostgreSQL, and Directus with SQL databases.',
            },
            {
                q: 'Which open source tools generate REST APIs?',
                a: `API Maker (${OPEN_SOURCE.license}), PostgREST (MIT), Supabase (Apache-2.0) and the v2 engine of Hasura (Apache-2.0). Directus and NocoDB publish their source under licenses of their own, with limits on use.`,
            },
            {
                q: 'Is a generated API enough for production?',
                a: 'For reading and writing tables, yes, once it has tokens, rules for rows and fields, validation and logs. Rules which touch several tables, or call another service, still need code of yours.',
            },
        ],
        sources: [
            { label: 'PostgREST on GitHub', url: 'https://github.com/PostgREST/postgrest' },
            { label: 'The REST API of Supabase', url: 'https://supabase.com/docs/guides/api' },
            { label: 'Hasura on GitHub', url: 'https://github.com/hasura/graphql-engine' },
            { label: 'RESTified endpoints of Hasura v2', url: 'https://hasura.io/docs/2.0/restified/overview/' },
            { label: 'Directus license', url: 'https://github.com/directus/directus/blob/main/license' },
            { label: 'NocoDB on GitHub', url: 'https://github.com/nocodb/nocodb' },
            { label: 'DreamFactory on GitHub', url: 'https://github.com/dreamfactorysoftware/dreamfactory' },
            { label: 'DreamFactory pricing', url: 'https://www.dreamfactory.com/pricing' },
        ],
        related: [AUTO, API_OR_CONNECTION_GUIDE, { label: 'Compare', path: '/compare', text: 'API Maker beside each of them, in detail', icon: 'fa-scale-balanced' }, GENERATED_APIS],
    },

    'rest-api-vs-database-connection': {
        path: API_OR_CONNECTION_GUIDE.path,
        name: 'REST API or direct connection',
        parent: PARENT,
        metaTitle: 'REST API vs MariaDB or PostgreSQL Connection: Which One?',
        metaDescription: 'REST API vs a direct connection to MariaDB, MySQL or PostgreSQL : who may connect, passwords, speed, connection limits, and when to use each one.',
        chip: CHIP,
        title: 'REST API vs a direct database connection',
        answer: 'They do two different jobs. MariaDB, MySQL and PostgreSQL store the data. A REST API is a door in front of them. Connect directly '
            + 'from code you trust which runs next to the database. Use a REST API as soon as the caller is a browser, a phone, another team or '
            + 'another company : it checks who calls, keeps the database password on your server, and shares a few connections between many callers.',
        checked: `The limits of MariaDB and PostgreSQL come from their own manuals, read on ${CHECKED}.`,
        actions: [
            { label: 'REST API for your database', icon: 'fa-database', path: '/rest-api' },
            { label: 'Connection strings', icon: 'fa-book', url: `${DOCS}/Database-connection-string/mariadb-connection-strings.html` },
        ],
        sections: [
            {
                kind: 'table',
                id: 'side-by-side',
                title: 'Direct connection',
                accent: 'or REST API',
                rowTitle: 'Question',
                columns: ['Direct connection', 'REST API'],
                rows: [
                    { label: 'Who can use it', values: ['A program with a database driver', 'Anything which speaks HTTP : browsers, phones, scripts, other companies'] },
                    { label: 'The database password', values: ['In every program which connects', 'On the API server only. Callers hold a token, which ends'] },
                    { label: 'Who may see what', values: ['The users and grants of the database', 'Rules for each API, table, field and row'] },
                    { label: 'Many callers', values: ['One connection for each', 'A small pool, shared by all of them'] },
                    { label: 'Speed of one query', values: ['The shortest way', 'One HTTP call more. A cached answer does not reach the database at all'] },
                    { label: 'A column changes', values: ['Every program which reads it changes the same day', 'The API can keep its old answer'] },
                    { label: 'Checks, logs, limits', values: ['Each program brings its own', 'In one place'] },
                    { label: 'Best for', values: ['Your own backend, reports, migrations, backups', 'Apps, partners, automation tools, AI agents'] },
                ],
            },
            {
                kind: 'choose',
                title: 'Which one',
                accent: 'to use',
                sides: [
                    {
                        name: 'A direct connection',
                        icon: 'fa-plug',
                        items: [
                            'The code runs on your server, next to the database',
                            'It is a report, a migration or a backup',
                            'It needs one long transaction over many statements',
                            'You control every program which connects',
                        ],
                    },
                    {
                        name: 'A REST API',
                        icon: 'fa-globe',
                        items: [
                            'The caller is a web page or a mobile app',
                            'Other teams or companies read your data',
                            'Each person may see only their own rows',
                            'Serverless functions open many short connections',
                        ],
                    },
                ],
            },
            {
                kind: 'list',
                id: 'mariadb',
                title: 'REST API vs',
                accent: 'MariaDB or MySQL',
                items: [
                    'MariaDB takes 151 client connections at once by default (max_connections). 151 phones connected directly would use them all.',
                    'A browser has no way to speak the protocol of MariaDB : a web page needs an API in between.',
                    'Keep port 3306 private, and let only the API server connect.',
                    'With an API in front, an app written in any language reads MariaDB with one HTTP call.',
                ],
            },
            {
                kind: 'list',
                id: 'postgresql',
                title: 'REST API vs',
                accent: 'PostgreSQL',
                items: [
                    'PostgreSQL starts a process of its own for each connection, and takes 100 of them by default. Many clients need a pool in front, and an API has one.',
                    'Row Level Security can protect the rows of a direct connection. It works per database role, so each person needs a role, or a setting the server fills in.',
                    'Keep port 5432 private. When a program must connect from outside, use sslmode=verify-full.',
                ],
            },
            {
                kind: 'code',
                title: 'The same rows,',
                accent: 'both ways',
                snippets: [
                    {
                        title: 'Direct : SQL over a connection',
                        file: 'query.sql',
                        lang: 'text',
                        code: ['-- mariadb://app:password@10.0.0.5:3306/inventory', 'SELECT name, price FROM products', 'WHERE stock > 0 ORDER BY price LIMIT 10;'].join('\n'),
                    },
                    {
                        title: 'REST : one HTTP request',
                        file: 'request.http',
                        code: [
                            'GET /api/gen/admin/mariadb/inventory/products?find={"stock":{"$gt":0}}&sort=price&limit=10&select=name,price',
                            'x-am-authorization: <token>',
                        ].join('\n'),
                        note: 'API Maker serves this URL for every table, with no code. Nobody outside learns the password of the database.',
                    },
                ],
            },
        ],
        video: V_HOW_API_MAKER_WORKS,
        faqs: [
            {
                q: 'Is a REST API slower than a direct connection?',
                a: `For one query, a little : there is one HTTP call more. Under load the pool helps, and a cached answer skips the database. On a $${START.price} server, API Maker answered ${n(database(START, 'mysql').getAllTokens)} reads a second from MySQL, and ${n(database(START, 'mysql').getAllCached)} from its cache.`,
            },
            {
                q: 'Can a web page connect straight to MariaDB or PostgreSQL?',
                a: 'No. A browser speaks HTTP and WebSocket, not the protocol of a database. And a password inside a web page is readable by everyone. Put a REST API in between.',
            },
            {
                q: 'Do I have to write the REST API myself?',
                a: 'No. A generator such as API Maker serves REST endpoints for every table of MariaDB, MySQL, PostgreSQL or MongoDB from the connection string. You write only your own rules.',
            },
            {
                q: 'Can I use both?',
                a: 'Yes, and most teams do : reports and backups connect directly, on the private network, and every app goes through the API.',
            },
        ],
        sources: [
            { label: 'MariaDB : max_connections', url: 'https://mariadb.com/docs/server/server-management/variables-and-modes/server-system-variables#max_connections' },
            { label: 'PostgreSQL : connection settings', url: 'https://www.postgresql.org/docs/current/runtime-config-connection.html' },
            { label: 'PostgreSQL : architecture', url: 'https://www.postgresql.org/docs/current/tutorial-arch.html' },
            { label: 'PostgreSQL : SSL support', url: 'https://www.postgresql.org/docs/current/libpq-ssl.html' },
        ],
        related: [
            { label: 'REST API for MariaDB', path: '/rest-api/mariadb', text: '14 endpoints for every table', icon: 'fa-database' },
            { label: 'REST API for PostgreSQL', path: '/rest-api/postgresql', text: 'Schemas in the URL, TLS, pgvector columns', icon: 'fa-database' },
            SECURE_GUIDE,
            TOOLS_GUIDE,
        ],
    },

    'how-to-secure-a-postgresql-api': {
        path: SECURE_GUIDE.path,
        name: 'Secure a PostgreSQL API',
        parent: PARENT,
        metaTitle: 'How to Secure a PostgreSQL API Before Making It Public',
        metaDescription: 'A checklist to secure a PostgreSQL-backed API before it is public : private port, own role, TLS, tokens, row rules, validation, limits, logs, backups.',
        chip: CHIP,
        title: 'How to secure a PostgreSQL API before you make it public',
        answer: 'Close the database first : port 5432 answers only to the API server, which connects with a role of its own and few rights. Then make the '
            + 'API ask three questions of every call : who are you, may you use this API, and is this row yours? Add HTTPS, checks on what comes in, '
            + 'a limit on how often it comes, logs, and a backup you have restored once.',
        checked: `The facts about PostgreSQL, Nginx and the OWASP list come from their own pages, read on ${CHECKED}.`,
        actions: [
            { label: 'Go-live checklist', icon: 'fa-list-check', url: `${DOCS}/security/go-live.html` },
            { label: 'Access management', icon: 'fa-shield-halved', path: '/access-management' },
        ],
        sections: [
            {
                kind: 'steps',
                id: 'checklist',
                title: 'Nine things',
                accent: 'to lock',
                steps: [
                    { title: 'Keep PostgreSQL private', text: 'Port 5432 is open to the API server only, by a firewall and by pg_hba.conf. Nobody else needs it.' },
                    { title: 'Give the API a role of its own', text: 'Never the postgres superuser. The role gets the tables and the operations the API uses, nothing more.' },
                    { title: 'Encrypt both roads', text: 'HTTPS in front of the API. Between the API and a database on another machine, TLS with sslmode=verify-full.' },
                    { title: 'Ask for a token on every call', text: 'A call without a token gets 401 and nothing else. Give tokens an end date.' },
                    { title: 'Check the row, not only the API', text: 'Order 1042 may belong to another customer. Add the owner to every filter on the server, or use Row Level Security.' },
                    { title: 'Return only the fields needed', text: 'Password hashes, notes and internal prices never leave the server. Choose the fields, instead of hiding them in the app.' },
                    { title: 'Check what comes in', text: 'Types, lengths and allowed values, before the database. Send values as parameters : never build SQL by joining text.' },
                    { title: 'Limit how much, and how often', text: 'A largest page size, a time limit for queries, and a limit on calls for each address or user.' },
                    { title: 'Log, back up, and test', text: 'Keep who called what. Restore a backup once. Then try to break in yourself, as below.' },
                ],
            },
            {
                kind: 'code',
                title: 'The role',
                accent: 'of the API',
                snippets: [
                    {
                        title: 'A role which can do its job, and no more',
                        file: 'api-role.sql',
                        lang: 'text',
                        code: [
                            "create role api_app login password '<long password>' connection limit 50;",
                            '',
                            'grant connect on database inventory to api_app;',
                            'grant usage on schema public to api_app;',
                            'grant select on public.products to api_app;',
                            'grant select, insert, update on public.orders to api_app;',
                            '',
                            '-- one slow query can not hold the database',
                            "alter role api_app set statement_timeout = '10s';",
                        ].join('\n'),
                        note: 'A table the role has no grant on does not exist for the API, whatever a bug or a stolen token asks.',
                    },
                    {
                        title: 'Try it as a stranger',
                        file: 'terminal',
                        lang: 'bash',
                        code: [
                            'API=https://api.example.com/api/gen/admin/postgres/inventory',
                            '',
                            '# no token : must print 401',
                            'curl -s -o /dev/null -w "%{http_code}\\n" "$API/public.orders"',
                            '',
                            '# the token of Ada, the order of Ben : must give no row',
                            'curl -sG "$API/public.orders" --data-urlencode \'find={"id":1042}\' \\',
                            '  -H "x-am-authorization: <token of the app>" \\',
                            '  -H "x-am-user-authorization: <token of Ada>"',
                            '',
                            '# from another machine, the database : must not answer',
                            'nc -vz -w 3 db.example.com 5432',
                        ].join('\n'),
                    },
                ],
            },
            {
                kind: 'table',
                id: 'with-api-maker',
                title: 'The same nine,',
                accent: 'with API Maker',
                rowTitle: 'What to lock',
                columns: ['How'],
                rows: [
                    { label: 'The database', values: ['API Maker runs on your server, so PostgreSQL needs no public port'] },
                    { label: 'The role', values: ['Its connection string is in the secret, encrypted and out of Git'] },
                    { label: 'TLS', values: ['sslmode=require, verify-ca or verify-full in the connection string. HTTPS by Caddy or Nginx in front'] },
                    { label: 'Tokens', values: ['Every API is locked until you open it. API users and groups decide who calls what'] },
                    { label: 'Rows', values: ['A pre hook adds the owner to each filter. The security report finds the tables without one, and writes the hook'] },
                    { label: 'Fields', values: ['A group grants read and write for each field'] },
                    { label: 'Values', values: ['A schema converts and validates them before the database, and refuses the rest'] },
                    { label: 'Limits', values: [`The web server in front, for example limit_req of Nginx. ${ENTERPRISE.name} has limits per user, API and address`] },
                    { label: 'Logs', values: ['A log profile keeps the calls you choose, and the log explorer finds them'] },
                ],
            },
        ],
        video: V_ROLES_AND_ROW_OWNERSHIP,
        faqs: [
            {
                q: 'What is the most common hole in an API?',
                a: 'An API which checks who calls, and not whose row it is. Broken Object Level Authorization is the first risk of the OWASP API Security Top 10 : a user changes the id in the URL and reads the order of someone else.',
            },
            {
                q: 'Is Row Level Security enough?',
                a: 'It protects rows inside PostgreSQL, and a table with it enabled and no policy shows nothing. The owner of the table is usually not subject to it, so connect with another role. You still need tokens, HTTPS, validation and limits.',
            },
            {
                q: 'Should PostgreSQL be open to the internet?',
                a: 'No, when the API is the only one which uses it. Let the API server connect over a private network, or on the same machine. People who need the database use a VPN or an SSH tunnel.',
            },
            {
                q: 'How do I know nothing is left open?',
                a: 'Call every endpoint without a token, then with the token of the wrong person. In API Maker, the security report reads your settings and your code, gives a grade, and names each table people can read too much of.',
            },
        ],
        sources: [
            { label: 'OWASP API Security Top 10 (2023)', url: 'https://owasp.org/API-Security/editions/2023/en/0x11-t10/' },
            { label: 'PostgreSQL : row security policies', url: 'https://www.postgresql.org/docs/current/ddl-rowsecurity.html' },
            { label: 'PostgreSQL : pg_hba.conf', url: 'https://www.postgresql.org/docs/current/auth-pg-hba-conf.html' },
            { label: 'PostgreSQL : SSL support', url: 'https://www.postgresql.org/docs/current/libpq-ssl.html' },
            { label: 'Nginx : limit_req', url: 'https://nginx.org/en/docs/http/ngx_http_limit_req_module.html' },
        ],
        related: [
            ACCESS,
            { label: 'API Security Report', path: '/api-security-report', text: 'Finds the tables and code which show too much', icon: 'fa-clipboard-check' },
            { label: 'REST API for PostgreSQL', path: '/rest-api/postgresql', text: '14 endpoints for every table, locked by default', icon: 'fa-database' },
            API_OR_CONNECTION_GUIDE,
        ],
    },

    'server-size-for-a-database-and-api': {
        path: SERVER_SIZE_GUIDE.path,
        name: 'Server size',
        parent: PARENT,
        metaTitle: 'What Size Server for a Production Database and API?',
        metaDescription: 'What size VPS a production database and API need : requests a second measured on seven servers from $5 to $192 a month, and how to size yours.',
        chip: CHIP,
        title: 'What size server do you need for a production database and API?',
        answer: `Start with ${START.vcpus} vCPU and ${START.ramGB} GB of memory. On such a server, $${START.price} a month, with the database on the same machine, API Maker answered `
            + `${range(START, db => db.getAllTokens)} reads a second in our benchmark. A server of ${SMALLEST.vcpus} vCPU and ${SMALLEST.ramGB} GB, $${SMALLEST.price} a month, answered `
            + `${range(SMALLEST, db => db.getAllTokens)}. Few apps get that many calls : the size of your data and your slowest queries decide more than the number of users.`,
        actions: [
            { label: 'Every benchmark', icon: 'fa-gauge-high', path: '/benchmarks' },
            { label: 'How it was measured', icon: 'fa-book', url: `${DOCS}/benchmarks/methodology.html` },
        ],
        sections: [
            {
                kind: 'table',
                id: 'measured',
                title: 'Seven servers,',
                accent: 'measured',
                intro: 'Requests a second on PostgreSQL 18. API Maker, its databases and Redis are on the same server.',
                rowTitle: 'Server',
                columns: ['A month', 'Reads, with tokens', 'Reads from the cache', 'Inserts'],
                rows: BENCH_SERVERS.map(serverRow),
                note: `Linode, Mumbai. ${BENCH_RUN.connections} connections for ${BENCH_RUN.duration} seconds, ${BENCH_RUN.rounds} rounds, the average, with no error. `
                    + 'Each read returns a table of 10 rows and 10 columns : a query over large tables costs more.',
            },
            {
                kind: 'steps',
                title: 'Size',
                accent: 'your own',
                steps: [
                    {
                        title: 'Count your busiest second',
                        text: `Requests of a day, divided by 86,400, times ${PEAK_FACTOR} for the busy hour. One million a day is ${n(Math.round(MILLION_A_DAY))} a second on average, and about ${n(Math.round(MILLION_A_DAY * PEAK_FACTOR))} at the peak.`,
                    },
                    {
                        title: 'Give the database its memory',
                        text: `The tables and indexes you read most should fit in memory. API Maker itself took ${Math.min(...MEMORY_AT_REST)} to ${Math.max(...MEMORY_AT_REST)} MB at rest, and ${MEMORY_PEAK} MB at the most under load.`,
                    },
                    { title: 'Plan the disk', text: 'An SSD with room for the data, its indexes, logs and one local backup : three times the size of the data is a good start.' },
                    { title: 'Leave half of it free', text: 'A server which is at 50 % on a usual day survives a busy one, a backup and a slow query at the same time.' },
                    { title: 'Measure, then change', text: 'Look at the CPU, the memory and the slowest calls after a week. An index often does more than a bigger server.' },
                ],
            },
            {
                kind: 'cards',
                title: 'When one server',
                accent: 'is not enough',
                cards: [
                    { icon: 'fa-server', title: 'All on one server', text: 'The simplest and the cheapest, and enough for most apps.', path: '/architectures/single-server' },
                    { icon: 'fa-bolt', title: 'Cache first', text: 'A cached read does not reach the database. The table above shows how much that gives.', path: '/automatic-caching' },
                    { icon: 'fa-sitemap', title: 'More servers', text: 'The database on its own machine, then two API servers behind a load balancer.', path: '/architectures' },
                ],
            },
        ],
        video: V_HOW_API_MAKER_WORKS,
        faqs: [
            {
                q: 'Can the database and the API run on the same server?',
                a: 'Yes. Every number on this page was measured that way. Move the database to its own machine when both need the same memory, or when you want two API servers.',
            },
            {
                q: 'Is a server with 1 GB of memory enough?',
                a: `For a hobby project or a small tool, yes. Ours answered ${range(SMALLEST, db => db.getAllTokens)} reads a second for $${SMALLEST.price} a month. For production take ${START.ramGB} GB : a backup, an upgrade or a large query needs room.`,
            },
            {
                q: 'Shared or dedicated CPU?',
                a: `In our runs they were close : with 4 vCPU, ${n(database(server('shared', 4), 'postgres').getAllTokens)} reads a second on shared CPU and ${n(database(server('dedicated', 4), 'postgres').getAllTokens)} on dedicated. A shared CPU has neighbours, so its speed can change. Choose dedicated when a steady answer time matters.`,
            },
            {
                q: 'How many users can such a server take?',
                a: `Count requests, not users. A person who opens a screen every 10 seconds, with 3 requests a screen, makes 0.3 requests a second. 1,000 of them at once make 300.`,
            },
        ],
        related: [
            { label: 'Benchmarks', path: '/benchmarks', text: 'All servers, all APIs, and the way to run them again', icon: 'fa-gauge-high' },
            { label: 'Install API Maker', path: '/api-maker-one-click-install-options', text: 'The desktop app installs it on your server', icon: 'fa-cloud-arrow-up' },
            { label: 'Automatic caching', path: '/automatic-caching', text: 'Reads which do not reach the database', icon: 'fa-bolt' },
            TOOLS_GUIDE,
        ],
    },
};
