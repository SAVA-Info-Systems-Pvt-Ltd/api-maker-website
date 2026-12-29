import type { TopicAction, TopicCard, TopicFact, TopicLink, TopicLogo, TopicPage, TopicRow, TopicSection } from './topic-page.types';
import { ENTERPRISE, MARKETPLACE_WORDS, listWords } from '../shared/editions';
import { API_OR_CONNECTION_GUIDE, SECURE_GUIDE } from './guides-choosing.content';
import { WALKS, callsSection, connectSection, film, instanceStep, lockSection, schemaSection, secretStep, troubleSection, tryStep } from './rest-api.walk';
import { V_CONNECT_DATABASES } from '../videos/data/videos/connect-databases';

/*
 * The REST API of one database (/rest-api) : its connection string, the URL of a table and what is special about it.
 * The facts come from the docs (Database-connection-string, apis-all/overview) : check them there before changing one. The way from
 * the connection string to the first call, the table of calls, the locks and the error messages are in rest-api.walk.ts.
 *
 * SQL Server and Oracle are databases of API Maker Enterprise (src/app/shared/editions.ts) : their pages start from /enterprise, and
 * the others name them in one card, whose link goes there.
 */

const DOCS = 'https://docs.apimaker.dev/v4/docs';
const CHECKED = '28 December 2026';     // the day the pages of the other products were read
const PARENT = { name: 'REST APIs', path: '/rest-api' };
const ENTERPRISE_PARENT = { name: 'Enterprise', path: ENTERPRISE.path };

// The operations of a table : the 14 of SQL tables, then the 3 more of MongoDB
const SQL_ENDPOINTS: TopicRow[] = [
    { label: 'Get all', values: ['GET', '/'] },
    { label: 'Get all by stream', values: ['GET', '/stream'] },
    { label: 'Get by id', values: ['GET', '/get-by-id/:id'] },
    { label: 'Save one or many', values: ['POST', '/save-single-or-multiple'] },
    { label: 'Master save, with related rows', values: ['POST', '/master-save'] },
    { label: 'Update by id', values: ['PUT', '/update-by-id/:id'] },
    { label: 'Update many', values: ['PUT', '/update-many'] },
    { label: 'Remove by id', values: ['DELETE', '/:id'] },
    { label: 'Remove by query', values: ['POST', '/query/delete'] },
    { label: 'Query', values: ['POST', '/query'] },
    { label: 'Query by stream', values: ['POST', '/query-stream'] },
    { label: 'Count', values: ['POST', '/count'] },
    { label: 'Distinct', values: ['GET', '/distinct/:field'] },
    { label: 'Distinct with a query', values: ['POST', '/distinct/:field'] },
];

const MONGO_ENDPOINTS: TopicRow[] = [
    ...SQL_ENDPOINTS,
    { label: 'Replace by id', values: ['PUT', '/replace-by-id/:id'] },
    { label: 'Array operations', values: ['PUT', '/array-operations'] },
    { label: 'Aggregate', values: ['POST', '/aggregate'] },
];

const endpoints = (rows: TopicRow[], table: string): TopicSection => ({
    kind: 'table',
    title: 'The endpoints of',
    accent: 'a table',
    intro: `Each path comes after /api/gen/<api path>/<instance>/<database>/<table>, for example ${table}. A table with a schema has them under /api/schema too.`,
    rowTitle: 'Operation',
    columns: ['Method', 'Path'],
    rows,
});

const CARDS: TopicCard[] = [
    { icon: 'fa-shield-halved', title: 'Locked by default', text: 'Each call needs a token unless you make the API public. Groups decide the APIs, tables and fields of each user.', path: '/access-management' },
    { icon: 'fa-clipboard-check', title: 'Schemas and validation', text: 'A schema in TypeScript converts, validates and encrypts values before they reach the database.', path: '/schema-validation' },
    { icon: 'fa-code', title: 'Your own logic', text: 'Hooks before and after a call, and custom APIs, in TypeScript or JavaScript.', path: '/custom-api' },
    { icon: 'fa-diagram-project', title: 'Related rows in one call', text: 'Deep populate and find-and-join bring the rows an id points to, at any depth.', path: '/deep-populate' },
    { icon: 'fa-file-lines', title: 'Typed code', text: 'TypeScript interfaces of your tables, to read or to download.', path: '/developer-tools' },
    { icon: 'fa-bolt', title: 'Caching', text: 'Keep answers in Redis. A write through API Maker clears the cached reads of that table.', path: '/automatic-caching' },
];

const what = (name: string): TopicSection => ({ kind: 'cards', title: `What your ${name}`, accent: 'API comes with', cards: CARDS });

const goodToKnow = (items: string[]): TopicSection => ({ kind: 'list', title: 'Good to', accent: 'know', items });

const facts = (apis: string, connection: string, tls: string, tlsLabel = 'TLS', code = 'TypeScript, JavaScript'): TopicFact[] => [
    { icon: 'fa-plug', label: 'APIs per table', value: `${apis}, twice with a schema` },
    { icon: 'fa-link', label: 'Connection', value: connection },
    { icon: 'fa-lock', label: tlsLabel, value: tls },
    { icon: 'fa-key', label: 'Access', value: 'A token on each call' },
    { icon: 'fa-code', label: 'Your code', value: code },
    { icon: 'fa-server', label: 'Runs on', value: 'Your own server' },
];

const ENTERPRISE_CODE = `${2 + ENTERPRISE.languages.length} languages, C# and Java too`;     // TypeScript, JavaScript, and those of Enterprise

const guide = (docs: string): TopicAction =>
    ({ label: 'Connection string guide', icon: 'fa-book', url: `${DOCS}/Database-connection-string/${docs}.html` });
const actions = (docs: string): TopicAction[] => [{ label: 'Download Launchpad', icon: 'fa-download', path: '/download' }, guide(docs)];
const enterpriseActions = (docs: string): TopicAction[] => [{ label: ENTERPRISE.name, icon: 'fa-building', path: ENTERPRISE.path }, guide(docs)];

const DATABASES: Record<string, { name: string; text: string; enterprise?: boolean }> = {
    postgresql: { name: 'PostgreSQL', text: '14 APIs per table, TLS with sslmode, pgvector columns' },
    mysql: { name: 'MySQL', text: '14 APIs per table, Percona Server too' },
    mariadb: { name: 'MariaDB', text: '14 APIs per table, Galera clusters through one address' },
    'sql-server': { name: 'SQL Server', text: '14 APIs per table, encrypted by default, Azure SQL', enterprise: true },
    oracle: { name: 'Oracle', text: '14 APIs per table, with the Oracle Instant Client', enterprise: true },
    mongodb: { name: 'MongoDB', text: '17 APIs per collection, aggregation included' },
    tidb: { name: 'TiDB', text: '14 APIs per table, as a MySQL instance' },
};

const database = (slug: string): TopicLink => ({
    label: `REST API for ${DATABASES[slug].name}`,
    path: `/rest-api/${slug}`,
    text: DATABASES[slug].text,
    icon: 'fa-database',
});

const CUSTOM_APIS: TopicLink = {
    label: 'Custom APIs',
    path: '/custom-api',
    text: 'Your own SQL and logic, in TypeScript or JavaScript',
    icon: 'fa-code',
};
const GENERATE_GUIDE: TopicLink = {
    label: 'Generate REST APIs from databases',
    path: '/guides/how-to-generate-rest-apis-from-databases',
    text: 'The connection string and the table URL of each database',
    icon: 'fa-route',
};

export const REST_API_PAGES: Record<string, TopicPage> = {
    index: {
        path: '/rest-api',
        name: 'REST APIs',
        metaTitle: 'Database API : a REST API for PostgreSQL, MySQL, MongoDB',
        metaDescription: 'What a database API is, and how to get one: REST calls for every table of PostgreSQL, MySQL, MariaDB, MongoDB and TiDB, with real screens. Open source.',
        chip: { icon: 'fa-database', label: 'Databases' },
        title: 'REST API for your database',
        answer: 'A database API lets a program read and save data without connecting to the database itself. A web page or a phone sends an HTTP request, the '
            + 'API checks who asks, runs the query and answers JSON. API Maker makes one for every table you have in PostgreSQL, MySQL, MariaDB, '
            + 'MongoDB and TiDB, several at once, with no code. It is free, open source, and runs on your own server.',
        facts: facts('14 on SQL, 17 on MongoDB', 'One string per instance', 'PostgreSQL, MySQL, MariaDB, MongoDB, TiDB, Percona', 'Databases'),
        actions: [
            { label: 'Download Launchpad', icon: 'fa-download', path: '/download' },
            { label: 'Your first API', icon: 'fa-book', url: `${DOCS}/getting-started/first-api.html` },
        ],
        sections: [
            {
                kind: 'cards',
                id: 'databases',
                nav: { label: 'Pick your database', icon: 'fa-database' },
                title: 'Pick your',
                accent: 'database',
                intro: 'Each page goes from the connection string to the first call, with real screens, the calls next to the SQL you know, and what to do when it fails.',
                cards: [
                    ...Object.keys(DATABASES).filter(slug => !DATABASES[slug].enterprise).map(slug => ({
                        icon: 'fa-database',
                        logo: slug as TopicLogo,
                        title: `REST API for ${DATABASES[slug].name}`,
                        text: DATABASES[slug].text,
                        path: `/rest-api/${slug}`,
                    })),
                    // The door to the databases of Enterprise
                    { icon: 'fa-building', title: listWords(ENTERPRISE.databases), text: `Two databases of ${ENTERPRISE.name}.`, path: ENTERPRISE.path },
                ],
            },
            {
                kind: 'walk',
                id: 'steps',
                nav: { label: 'How it works', icon: 'fa-list-ol' },
                title: 'From a table',
                accent: 'to an API',
                intro: 'The three steps are the same for every database. Here with MySQL.',
                film: film(WALKS.mysql),
                steps: [secretStep(WALKS.mysql), instanceStep(WALKS.mysql), tryStep(WALKS.mysql)],
                more: { label: 'All six steps, for MySQL', path: '/rest-api/mysql' },
            },
            {
                kind: 'table',
                id: 'ways',
                nav: { label: 'Ways to a database API', icon: 'fa-code-compare' },
                title: 'Four ways to give a program',
                accent: 'your data',
                rowTitle: 'Way',
                columns: ['How a program asks', 'What you write', 'Take it for'],
                rows: [
                    { label: 'A database driver', values: ['SQL over a connection : JDBC, ODBC, libpq, mysql2', 'The queries, in each program', 'Your own backend, reports and migrations, next to the database'] },
                    { label: 'A generated API', values: ['HTTP : one URL for each table, with filters', 'Who may call what', 'Web and mobile apps, partners, AI agents, many tables'] },
                    { label: 'An API you write', values: ['HTTP : the URLs you choose', 'Every endpoint, its checks and its tests', 'Rules which touch several tables or other services'] },
                    { label: 'Both APIs together', values: ['HTTP : tables and your own URLs side by side', 'Only your own rules', 'Most apps. API Maker works this way'] },
                ],
                more: { label: 'REST API or a direct connection, measured', path: API_OR_CONNECTION_GUIDE.path },
            },
            {
                ...endpoints(MONGO_ENDPOINTS, '/api/gen/admin/mongodb/shop/products'),
                id: 'calls',
                nav: { label: 'Every call', icon: 'fa-plug' },
                note: 'The last three are for MongoDB. On an SQL table without a schema, name the column after an id : /get-by-id/1/id.',
            },
            what('database'),
        ],
        video: V_CONNECT_DATABASES,
        faqs: [
            {
                q: 'What is a database API?',
                a: 'A program in front of a database which answers requests about its data. Most speak HTTP and JSON. They keep the password of the database on the server, check who asks, and give each caller only what they may see.',
            },
            {
                q: 'Is a REST API a database?',
                a: 'No. The database keeps the data. The REST API is the door in front of it : it takes a request, asks the database and answers.',
            },
            {
                q: 'How do I connect an API to a database?',
                a: 'Give the API the connection string of the database, for example mysql://user:password@host:3306. In API Maker you put it in the encrypted secret, add an instance and press Test Instance. Every table then has its REST calls.',
            },
            {
                q: 'Do I have to change my database?',
                a: 'No. The generated APIs work on your tables as they are, and the data stays in your database. A schema is optional.',
            },
            {
                q: 'Can one backend use several databases?',
                a: 'Yes. Each database server is an instance, with its own APIs, and your code can read several in one function. One request '
                    + 'brings related rows from any database of its instance.',
            },
        ],
        related: [
            GENERATE_GUIDE,
            SECURE_GUIDE,
            { label: 'Generated REST APIs', path: '/auto-generated-apis-from-database', text: 'Every operation, with a request for each one', icon: 'fa-wand-magic-sparkles' },
            { label: 'Database Installer', path: '/database-installer', text: 'Set up a database in Docker on your server', icon: 'fa-box-open' },
            { label: 'Compare', path: '/compare', text: 'API Maker beside Supabase, Hasura and others', icon: 'fa-scale-balanced' },
        ],
    },

    postgresql: {
        path: '/rest-api/postgresql',
        name: 'PostgreSQL',
        parent: PARENT,
        metaTitle: 'PostgreSQL REST API for Every Table, Step by Step',
        metaDescription: 'Turn PostgreSQL into a REST API in six steps, with real screens: the connection string, the first call, SQL next to REST, and what to lock before it is public.',
        chip: { icon: 'fa-database', label: 'PostgreSQL' },
        edition: 'open',
        title: 'REST API for PostgreSQL',
        answer: 'Connect your PostgreSQL to API Maker, and every table answers 14 REST calls, each behind a token. You write no endpoint, and the data stays '
            + 'where it is. This page shows the whole way with real screens : the connection string, the first call, the calls next to the SQL you '
            + 'know, what to lock before the API is public, and what to do when it does not connect.',
        factsTitle: 'PostgreSQL at a glance',
        facts: facts('14', 'postgresql:// URL', 'sslmode and certificates'),
        actions: actions('postgres-connection-strings'),
        sections: [
            connectSection(WALKS.postgres),
            callsSection(WALKS.postgres),
            schemaSection(WALKS.postgres),
            lockSection(WALKS.postgres),
            troubleSection(WALKS.postgres),
            goodToKnow([
                'In the URL a table is written with its schema : public.products, sales.orders.',
                'A connection string which says nothing of TLS connects without it. sslmode=require, verify-ca or verify-full turns it on, and checks the certificate of the server.',
                '$like respects upper and lower case, as LIKE does in PostgreSQL. For any case, use $regex with the option i.',
                'A save answers the new row, with its id. A boolean stays true or false.',
                'vector and halfvec columns of pgvector are read and written as lists of numbers. A similarity search is your own SQL, in a custom API.',
            ]),
        ],
        video: V_CONNECT_DATABASES,
        faqs: [
            {
                q: 'How do I create a REST API from a PostgreSQL database?',
                a: 'Start API Maker, put your connection string in its secret, add a PostgreSQL instance and press Test Instance. Every table then answers at /api/gen/<api path>/<instance>/<database>/<schema.table>, with a token. There is nothing to build or to deploy.',
            },
            {
                q: 'How do I secure a PostgreSQL-backed API before making it public?',
                a: 'Give the API a PostgreSQL role of its own with few rights, open only the tables and fields the app needs, ask for a token on every call, keep each person to their own rows, and put HTTPS in front. The port of PostgreSQL itself stays closed.',
            },
            {
                q: 'Does PostgreSQL have an API key?',
                a: 'No. PostgreSQL knows roles and passwords, and speaks its own protocol, not HTTP. A key or a token belongs to the API in front of it : in API Maker each app is an API user, which trades its password for a token and gets only what its groups open.',
            },
            {
                q: 'How is it different from PostgREST?',
                a: 'PostgREST is an open source server for PostgreSQL only, and your logic lives in the database. API Maker, open source too, adds other databases, hooks and your own APIs in TypeScript or JavaScript, access groups and an admin panel. A project from Supabase keeps PostgREST\'s grammar at /rest/v1.',
            },
            {
                q: 'Can I call stored procedures and write my own SQL?',
                a: 'Yes. A custom API runs any SQL with executeQuery, functions and stored procedures included.',
            },
        ],
        related: [
            SECURE_GUIDE,
            API_OR_CONNECTION_GUIDE,
            { label: 'API Maker vs PostgREST', path: '/compare/postgrest', text: 'A REST server for PostgreSQL, compared', icon: 'fa-scale-balanced' },
            { label: 'API Maker vs Supabase', path: '/compare/supabase', text: 'A Postgres platform, compared', icon: 'fa-scale-balanced' },
            CUSTOM_APIS,
            database('mysql'),
        ],
    },

    mysql: {
        path: '/rest-api/mysql',
        name: 'MySQL',
        parent: PARENT,
        metaTitle: 'MySQL REST API for Every Table, Step by Step – API Maker',
        metaDescription: 'Turn a MySQL database into a REST API in six steps, with real screens: the connection string, the first call, SQL next to REST, and MySQL REST Service compared.',
        chip: { icon: 'fa-database', label: 'MySQL' },
        edition: 'open',
        title: 'REST API for MySQL',
        answer: 'Connect your MySQL to API Maker, and every table answers 14 REST calls, each behind a token, with no endpoint to write. Percona '
            + 'Server works the same way. This page shows the whole way with real screens : the connection string, the first call, the calls next '
            + 'to the SQL you know, and what to do when it does not connect.',
        factsTitle: 'MySQL at a glance',
        facts: facts('14', 'mysql:// URL', 'No TLS : use a private network'),
        actions: actions('mysql-connection-strings'),
        sections: [
            connectSection(WALKS.mysql),
            callsSection(WALKS.mysql),
            schemaSection(WALKS.mysql),
            {
                kind: 'table',
                id: 'mysql-rest-service',
                nav: { label: 'MySQL REST Service', icon: 'fa-code-compare' },
                title: 'MySQL REST Service,',
                accent: 'or API Maker',
                intro: 'MySQL has a REST service of its own. Both give REST calls for tables. They differ in what you set up, and in what comes with it.',
                rowTitle: 'Question',
                columns: ['MySQL REST Service', 'API Maker'],
                rows: [
                    { label: 'Where does it run?', values: ['In MySQL Router 9.3.1 or newer, or inside MySQL Server 26.10', 'A program of its own next to your MySQL, on any server'] },
                    { label: 'Which tables answer?', values: ['Those you add, one after the other, with CREATE REST VIEW or in MySQL Shell', 'Every table its MySQL user may read, at once. Groups then say who may call which'] },
                    { label: 'What does it add to your MySQL?', values: ['A metadata schema and a role for its administrators', 'Nothing. Its own data is in a SQLite file beside it'] },
                    { label: 'Other databases?', values: ['MySQL', 'MariaDB, PostgreSQL and MongoDB too, with the same calls and the same tokens'] },
                    { label: 'Where does your own logic go?', values: ['Stored procedures and functions', 'Hooks and custom APIs in TypeScript or JavaScript, and your stored procedures through them'] },
                ],
                note: 'MySQL REST Service : from its reference manual 26.10, read on 28 December 2026.',
            },
            lockSection(WALKS.mysql),
            troubleSection(WALKS.mysql),
            goodToKnow([
                'API Maker connects to MySQL without TLS. Keep the database on the same server or a private network, or use an SSH tunnel or a VPN.',
                'A server which requires TLS refuses the connection. Some managed services require it.',
                'Options after ? in the connection string are not read.',
                'Under /api/gen a save answers affectedRows and insertId, as MySQL gives them. Under /api/schema it answers the saved row.',
                'TINYINT(1) comes as 1 or 0, and a DATETIME, which has no time zone in MySQL, is read in the time zone of the server of API Maker.',
                'VECTOR columns of MySQL 9 are read and written as lists of numbers.',
            ]),
        ],
        video: V_CONNECT_DATABASES,
        faqs: [
            {
                q: 'How do I create a REST API for MySQL?',
                a: 'Start API Maker, put your connection string in its secret, add a MySQL instance and press Test Instance. Every table of every database that user may read then answers REST calls, with a token.',
            },
            {
                q: 'Does MySQL have a REST API of its own?',
                a: 'Yes, MySQL REST Service. It runs in MySQL Router 9.3.1 or newer, or inside MySQL Server 26.10, and serves the tables you add to it one by one. API Maker serves every table at once, works with other databases too, and brings hooks, access groups and an admin panel.',
            },
            {
                q: 'How do I connect a website to MySQL?',
                a: 'Never directly : a browser can not speak the protocol of MySQL, and the password would be in the page. Put an API between them. The page asks the API over HTTPS with a token, and only the API knows the password of MySQL.',
            },
            {
                q: 'Does it work with Percona Server?',
                a: 'Yes. Percona Server speaks the protocol of MySQL : add it as a MySQL instance.',
            },
        ],
        sources: [
            { label: 'MySQL REST Service, reference manual', url: 'https://dev.mysql.com/doc/dev/mysql-rest-service/latest/' },
        ],
        related: [API_OR_CONNECTION_GUIDE, SECURE_GUIDE, database('mariadb'), database('tidb'), CUSTOM_APIS, GENERATE_GUIDE],
    },

    mariadb: {
        path: '/rest-api/mariadb',
        name: 'MariaDB',
        parent: PARENT,
        metaTitle: 'MariaDB REST API for Every Table, Step by Step – API Maker',
        metaDescription: 'Turn a MariaDB database into a REST API in six steps, with real screens: the connection string, the first call, SQL next to REST, and MariaDB vs REST API.',
        chip: { icon: 'fa-database', label: 'MariaDB' },
        edition: 'open',
        title: 'REST API for MariaDB',
        answer: 'Connect your MariaDB to API Maker, and every table answers 14 REST calls, each behind a token, with no endpoint to write. This page '
            + 'shows the whole way with real screens : the connection string, the first call, the calls next to the SQL you know, when to use the '
            + 'API and when a direct connection, and what to do when it does not connect.',
        factsTitle: 'MariaDB at a glance',
        facts: facts('14', 'mariadb:// URL', 'No TLS : use a private network'),
        actions: actions('mariadb-connection-strings'),
        sections: [
            connectSection(WALKS.mariadb),
            {
                kind: 'table',
                id: 'mariadb-vs-rest-api',
                nav: { label: 'MariaDB vs REST API', icon: 'fa-code-compare' },
                title: 'MariaDB vs REST API :',
                accent: 'two jobs, one behind the other',
                intro: 'It is not one or the other. MariaDB keeps the rows. A REST API is the door in front of it, for everyone who should not hold its password.',
                rowTitle: 'Question',
                columns: ['MariaDB, directly', 'Through a REST API'],
                rows: [
                    { label: 'Who can use it?', values: ['A program with a MariaDB driver : your server code, DBeaver, the mariadb client', 'Anything that speaks HTTP : web pages, phones, scripts, other companies'] },
                    { label: 'What does the caller hold?', values: ['The password of a database user', 'A token, which opens the tables and fields you chose'] },
                    { label: 'What does the caller write?', values: ['SQL, any statement the user may run', 'A filter. The values are sent apart from the SQL, so nobody writes a statement into it'] },
                    { label: 'Who keeps people to their own rows?', values: ['Each program, every time', 'One hook, for every caller'] },
                    { label: 'Take it for', values: ['Code you trust, next to the database', 'Everything else'] },
                ],
                more: { label: 'REST API vs a direct database connection : speed, connections, security', path: API_OR_CONNECTION_GUIDE.path },
            },
            callsSection(WALKS.mariadb),
            schemaSection(WALKS.mariadb),
            lockSection(WALKS.mariadb),
            troubleSection(WALKS.mariadb),
            goodToKnow([
                'API Maker connects to MariaDB without TLS. Keep the database on the same server or a private network, or use an SSH tunnel or a VPN.',
                'A connection string names one server. For a Galera cluster, give the address of one node or of a load balancer.',
                'mysql:// works in the connection string too.',
                'Under /api/gen a save answers affectedRows and insertId, as MariaDB gives them. Under /api/schema it answers the saved row.',
                'TINYINT(1) comes as 1 or 0, and a DATETIME, which has no time zone in MariaDB, is read in the time zone of the server of API Maker.',
                'VECTOR columns of MariaDB 11.7 are read and written as lists of numbers.',
            ]),
        ],
        video: V_CONNECT_DATABASES,
        faqs: [
            {
                q: 'How do I create a REST API for MariaDB?',
                a: 'Start API Maker, put your connection string in its secret, add a MariaDB instance and press Test Instance. Every table then answers REST calls, with a token.',
            },
            {
                q: 'REST API or a direct MariaDB connection : which one do I need?',
                a: 'Connect directly from your own code next to the database. Use a REST API for web pages, phones and other companies : a browser cannot speak the protocol of MariaDB, and the password of the database stays on your server.',
            },
            {
                q: 'Does MariaDB have a REST API of its own?',
                a: 'The server itself answers SQL over its own protocol, not REST. MaxScale, the proxy of MariaDB, can run SQL statements over HTTP, for whoever holds a login of the database. For an endpoint per table, with tokens and rules, use a generator such as API Maker, or write the API yourself.',
            },
            {
                q: 'Is a REST API slower than a query?',
                a: 'It adds a step : HTTPS, the check of the token, JSON. Far from the database it is often the faster way, because one call can bring rows, their related rows and a count, where a direct connection goes back and forth.',
            },
        ],
        related: [API_OR_CONNECTION_GUIDE, SECURE_GUIDE, database('mysql'), database('postgresql'), CUSTOM_APIS, GENERATE_GUIDE],
    },

    'sql-server': {
        path: '/rest-api/sql-server',
        name: 'SQL Server',
        parent: ENTERPRISE_PARENT,
        metaTitle: 'SQL Server REST API for Every Table, Step by Step',
        metaDescription: 'A REST API for SQL Server with real screens: the connection string, T-SQL next to each call, stored procedures, and Data API builder of Microsoft beside it.',
        chip: { icon: 'fa-database', label: 'SQL Server' },
        edition: 'enterprise',
        title: 'REST API for SQL Server',
        answer: 'SQL Server speaks T-SQL, not HTTP, so a REST API is a program in front of it. Connect your SQL Server to API Maker Enterprise, and every '
            + 'table answers 14 REST calls, each behind a token, with no code. This page shows the whole way with real screens, the calls next to '
            + 'the T-SQL you know, a stored procedure as an API, and Data API builder, the tool of Microsoft for the same job.',
        factsTitle: 'SQL Server at a glance',
        facts: facts('14', 'Server=…; key=value', 'Encrypted by default', 'TLS', ENTERPRISE_CODE),
        actions: enterpriseActions('sqlserver-connection-strings'),
        checked: `The facts about Data API builder and SQL Server come from the docs of Microsoft, read on ${CHECKED}.`,
        sections: [
            connectSection(WALKS.sqlserver),
            callsSection(WALKS.sqlserver),
            {
                kind: 'walk',
                id: 'stored-procedures',
                nav: { label: 'Stored procedures', icon: 'fa-gears' },
                title: 'A stored procedure',
                accent: 'as an API',
                intro: 'Your procedures stay in SQL Server. A custom API gives one of them a URL, checks what comes in, and decides what goes out.',
                steps: [
                    {
                        title: 'The procedure, and the right to run it',
                        text: 'The login of API Maker reads and writes tables. To run a procedure it needs one grant more.',
                        code: [{
                            title: 'In SQL Server',
                            file: 'low-stock.sql',
                            lang: 'text',
                            code: [
                                'CREATE PROCEDURE dbo.low_stock @max INT AS',
                                '    SELECT id, name, stock FROM dbo.products',
                                '    WHERE stock <= @max ORDER BY stock;',
                                'GO',
                                'GRANT EXECUTE ON dbo.low_stock TO app;',
                            ].join('\n'),
                        }],
                    },
                    {
                        title: 'A custom API which calls it',
                        where: ['Development', 'Custom API'],
                        text: 'Add an API with the method GET and the path /stock/low, and write a few lines. It works from the moment you save it.',
                        code: [{
                            title: 'The code of the API',
                            file: 'low-stock.ts',
                            code: [
                                "import * as T from 'types';",
                                '',
                                'async function main(g: T.IAMGlobal) {',
                                '    const max = Number(g.req.query.max);',
                                "    if (!Number.isInteger(max)) throw 'max must be a whole number.'; // never text of a request in SQL",
                                '',
                                '    const { recordset } = await g.sys.system.executeQuery({',
                                "        instance: 'sqlserver',",
                                "        database: 'inventory',",
                                '        query: `EXEC dbo.low_stock @max = ${max}`,',
                                '    });',
                                '    return recordset;',
                                '}',
                                'module.exports = main;',
                            ].join('\n'),
                        }],
                        link: { label: 'More on custom APIs', path: '/custom-api' },
                    },
                    {
                        title: 'Call it',
                        text: 'With the token of an API user, like every other call.',
                        code: [{
                            title: 'What it answers, and what it refuses',
                            file: 'http',
                            code: [
                                'GET /api/custom-api/admin/stock/low?max=8',
                                '200  [ { "id": 4, "name": "Bedside Lamp", "stock": 0 },',
                                '       { "id": 18, "name": "Desk Mat", "stock": 0 },',
                                '       { "id": 10, "name": "Bookshelf", "stock": 6 },',
                                '       { "id": 8, "name": "Tea Kettle", "stock": 8 } ]',
                                '',
                                'GET /api/custom-api/admin/stock/low?max=8;DROP',
                                '500  max must be a whole number.',
                            ].join('\n'),
                        }],
                    },
                ],
            },
            {
                kind: 'table',
                id: 'data-api-builder',
                nav: { label: 'Data API builder', icon: 'fa-code-compare' },
                title: 'Beside Data API builder,',
                accent: 'from Microsoft',
                intro: 'Data API builder (DAB) is a free program of Microsoft which also puts APIs in front of SQL Server. Both are good tools, for different teams.',
                rowTitle: 'Question',
                columns: ['API Maker Enterprise', 'Data API builder'],
                rows: [
                    { label: 'What answers', values: ['Every table the login may read, at once', 'The tables, views and procedures you list in its configuration file'] },
                    { label: 'APIs', values: ['REST, and your own APIs', 'REST and GraphQL, and MCP since version 1.7'] },
                    { label: 'Where you work', values: ['An admin panel : try a call, see its answer, set who may do what', 'One JSON file and a command line'] },
                    { label: 'Your own rules', values: ['Code before and after each call, in TypeScript, C#, Python and more', 'Policies in the configuration, and stored procedures'] },
                    { label: 'Who may call', values: ['API users with tokens, and groups for each API, table and field', 'Roles from Microsoft Entra ID, App Service or any JWT server'] },
                    { label: 'Databases', values: ['SQL Server, Oracle, PostgreSQL, MySQL, MariaDB, MongoDB', 'SQL Server, Azure SQL, Cosmos DB, PostgreSQL, MySQL'] },
                    { label: 'License', values: [`Commercial, on ${MARKETPLACE_WORDS}`, 'Open source (MIT), free'] },
                ],
                note: 'Take Data API builder when you want GraphQL, sign in with Entra ID and are happy with a file. Take API Maker Enterprise when you want all tables at once, logic of your own around them, and one place for every database.',
            },
            schemaSection(WALKS.sqlserver),
            lockSection(WALKS.sqlserver),
            troubleSection(WALKS.sqlserver),
            goodToKnow([
                'Sign-in is with a SQL Server login and a password. Windows sign-in is not used.',
                'The connection is encrypted by default (Encrypt=True), and the certificate of the server is checked unless you say otherwise.',
                'In the URL a table is written with its schema : dbo.products.',
                'The same form of connection string works for Azure SQL.',
                'A DECIMAL comes as a number, a BIT as true or false, and a DATETIME2 as an ISO text in UTC.',
                'VECTOR columns of SQL Server 2025 are read and written as lists of numbers.',
                'Automatic backups, export and import use SqlPackage.',
            ]),
        ],
        video: V_CONNECT_DATABASES,
        faqs: [
            {
                q: 'How do I create a REST API from a SQL Server database?',
                a: 'In API Maker Enterprise : put the connection string in the secret, create a SQL Server instance and press Test Instance. Every table then answers REST calls behind a token.',
            },
            {
                q: 'SQL Server or a REST API : which one do I need?',
                a: 'Usually both. SQL Server keeps the data and answers programs which hold its password. A REST API lets a web page, a phone or a partner ask over HTTPS, checks who asks, and never shows that password.',
            },
            {
                q: 'Does SQL Server have a REST API of its own?',
                a: 'No. SQL Server 2025 has a procedure, sp_invoke_external_rest_endpoint, which calls a REST API elsewhere. To be called, it needs a program in front, such as API Maker Enterprise or Data API builder.',
            },
            {
                q: 'Can I run stored procedures?',
                a: 'Yes. A custom API runs any T-SQL with executeQuery, stored procedures included. The steps above show one, with its answer.',
            },
            {
                q: 'Does it work with Azure SQL Database?',
                a: 'Yes, with the same kind of connection string : Server=myserver.database.windows.net,1433;Database=…;User Id=…;Password=…;Encrypt=True;',
            },
        ],
        sources: [
            { label: 'Data API builder : overview', url: 'https://learn.microsoft.com/en-us/azure/data-api-builder/overview' },
            { label: 'Data API builder on GitHub', url: 'https://github.com/Azure/data-api-builder' },
            { label: 'sp_invoke_external_rest_endpoint', url: 'https://learn.microsoft.com/en-us/sql/relational-databases/system-stored-procedures/sp-invoke-external-rest-endpoint-transact-sql' },
        ],
        related: [database('oracle'), database('postgresql'), database('mysql'), API_OR_CONNECTION_GUIDE],
    },

    oracle: {
        path: '/rest-api/oracle',
        name: 'Oracle',
        parent: ENTERPRISE_PARENT,
        metaTitle: 'Oracle Database REST API for Every Table, Step by Step',
        metaDescription: 'A REST API for Oracle Database with real screens: the three lines of the secret, SQL next to each call, ORA errors explained, and ORDS beside it.',
        chip: { icon: 'fa-database', label: 'Oracle' },
        edition: 'enterprise',
        title: 'REST API for Oracle database',
        answer: 'Connect your Oracle database to API Maker Enterprise, and every table answers 14 REST calls, each behind a token, with no code. Its server '
            + 'needs the Oracle Instant Client. This page shows the whole way with real screens, the calls next to the SQL you know, what the '
            + 'usual ORA errors mean, and Oracle REST Data Services, the tool of Oracle for the same job.',
        factsTitle: 'Oracle at a glance',
        facts: facts('14', 'host:port/service_name', 'Oracle Instant Client', 'Client', ENTERPRISE_CODE),
        actions: enterpriseActions('oracledb-connection-strings'),
        checked: `The facts about Oracle REST Data Services come from the docs of Oracle, read on ${CHECKED}.`,
        sections: [
            connectSection(WALKS.oracle),
            callsSection(WALKS.oracle),
            {
                kind: 'table',
                id: 'ords',
                nav: { label: 'Beside ORDS', icon: 'fa-code-compare' },
                title: 'Beside Oracle REST Data',
                accent: 'Services (ORDS)',
                intro: 'ORDS is the REST server of Oracle for its own database. It is the natural choice when Oracle is all you have.',
                rowTitle: 'Question',
                columns: ['API Maker Enterprise', 'ORDS'],
                rows: [
                    { label: 'What answers', values: ['Every table, once the instance is saved', 'The schemas and tables you enable, by AutoREST'] },
                    { label: 'Your own logic', values: ['Code in front of the database, in TypeScript, Java, Python and more', 'SQL and PL/SQL in the database, JavaScript from Oracle 23ai'] },
                    { label: 'Who may call', values: ['API users with tokens, and groups for each API, table and field', 'OAuth clients, JWT, and the roles of ORDS'] },
                    { label: 'Databases', values: ['Oracle, SQL Server, PostgreSQL, MySQL, MariaDB, MongoDB', 'Oracle'] },
                    { label: 'What it needs', values: ['The Oracle Instant Client on its server', 'An installation of ORDS in the database, and its server'] },
                ],
                note: 'Both can stand in front of the same database. A team with several kinds of databases gets one way to call them all with API Maker Enterprise.',
            },
            schemaSection(WALKS.oracle),
            lockSection(WALKS.oracle),
            troubleSection(WALKS.oracle),
            goodToKnow([
                'API Maker Enterprise needs the Oracle Instant Client on its server.',
                'In the URL the database is the Oracle user which owns the tables, and names are as Oracle keeps them, usually in capitals : /APP/PRODUCTS, and "PRICE" in a filter.',
                'The instance connects with a privilege : SYSDBA, SYSOPER and others. A user without it gets ORA-01017.',
                'A NUMBER comes as a number. A DATE has no time zone, and is read in the one of the server of API Maker.',
                'VECTOR columns of Oracle 23ai are read and written as lists of numbers.',
                'Automatic backups, export and import use Data Pump.',
            ]),
        ],
        video: V_CONNECT_DATABASES,
        faqs: [
            {
                q: 'How do I expose Oracle tables as a REST API?',
                a: 'In API Maker Enterprise, with the Oracle Instant Client on its server : add the connect string, user and password to the secret, create an Oracle instance and press Test Instance. Every table then answers REST calls.',
            },
            {
                q: 'Do I need ORDS or APEX?',
                a: 'No. API Maker Enterprise connects to the database directly. ORDS can run beside it on the same database.',
            },
            {
                q: 'Why does my filter find nothing in Oracle?',
                a: 'Because $like respects upper and lower case : "%Lamp%" finds Desk Lamp, "%lamp%" does not. For any case, use $regex with the option i.',
            },
        ],
        sources: [
            { label: 'Oracle REST Data Services : developing REST services', url: 'https://docs.oracle.com/en/database/oracle/oracle-rest-data-services/25.3/orddg/developing-REST-applications.html' },
            { label: 'Oracle REST Data Services : installing', url: 'https://docs.oracle.com/en/database/oracle/oracle-rest-data-services/25.3/ordig/installing-and-configuring-oracle-rest-data-services.html' },
        ],
        related: [database('sql-server'), database('postgresql'), database('mysql'), API_OR_CONNECTION_GUIDE],
    },

    mongodb: {
        path: '/rest-api/mongodb',
        name: 'MongoDB',
        parent: PARENT,
        metaTitle: 'MongoDB REST API, and a Replacement for the Atlas Data API',
        metaDescription: 'A REST API for every MongoDB collection, with real screens: 17 calls, aggregation included. With each action of the ended Atlas Data API and its new call.',
        chip: { icon: 'fa-database', label: 'MongoDB' },
        edition: 'open',
        title: 'REST API for MongoDB',
        answer: 'Connect your MongoDB to API Maker, and every collection answers 17 REST calls, aggregation included, each behind a token. It works with '
            + 'your own server and with MongoDB Atlas, whose own Data API ended on 30 September 2025. This page shows the whole way with real '
            + 'screens, the calls next to mongosh, and the new call for each action of the Data API.',
        factsTitle: 'MongoDB at a glance',
        facts: facts('17', 'mongodb:// or mongodb+srv://', 'As the connection string says'),
        actions: actions('mongodb-connection-strings'),
        sections: [
            connectSection(WALKS.mongodb),
            callsSection(WALKS.mongodb),
            {
                kind: 'table',
                id: 'atlas-data-api',
                nav: { label: 'Atlas Data API', icon: 'fa-cloud' },
                title: 'From the Atlas Data API',
                accent: 'to your own',
                intro: 'MongoDB switched the Atlas Data API off on 30 September 2025. Its nine actions have a call here, with the filters you already wrote.',
                rowTitle: 'Atlas Data API',
                columns: ['Here, after the URL of the collection', 'What changes in the body'],
                code: [0],
                rows: [
                    { label: 'find', values: ['POST /query', 'filter is find, projection is select, sort, skip and limit stay'] },
                    { label: 'findOne', values: ['POST /query, or GET /get-by-id/<_id>', 'The same, with "limit": 1. By id, there is no body'] },
                    { label: 'insertOne, insertMany', values: ['POST /save-single-or-multiple', 'The document itself, or a list of them'] },
                    { label: 'updateOne', values: ['PUT /update-by-id/<_id>', 'The fields to change, without $set'] },
                    { label: 'updateMany', values: ['PUT /update-many', '{ "find": …, "updateData": … }'] },
                    { label: 'deleteOne', values: ['DELETE /<_id>', 'No body'] },
                    { label: 'deleteMany', values: ['POST /query/delete', '{ "find": … }'] },
                    { label: 'aggregate', values: ['POST /aggregate', 'The pipeline itself, a list of stages'] },
                ],
            },
            {
                kind: 'code',
                title: 'One request,',
                accent: 'before and after',
                snippets: [
                    {
                        title: 'The Atlas Data API, until 2025',
                        file: 'request.http',
                        code: [
                            'POST https://data.mongodb-api.com/app/<app id>/endpoint/data/v1/action/find',
                            'apiKey: <key>',
                            '',
                            '{',
                            '    "dataSource": "Cluster0", "database": "shop", "collection": "products",',
                            '    "filter": { "price": { "$lt": 50 } }, "sort": { "price": 1 }, "limit": 2',
                            '}',
                        ].join('\n'),
                    },
                    {
                        title: 'API Maker, on your own server',
                        file: 'request.http',
                        code: [
                            'POST /api/gen/admin/mongodb/shop/products/query',
                            'x-am-authorization: <token>',
                            '',
                            '{ "find": { "price": { "$lt": 50 } }, "sort": { "price": 1 }, "limit": 2 }',
                        ].join('\n'),
                        note: 'The rows are in data, where the Data API had documents. A date comes as an ISO text and an ObjectId as a text.',
                    },
                ],
            },
            schemaSection(WALKS.mongodb),
            lockSection(WALKS.mongodb),
            troubleSection(WALKS.mongodb),
            goodToKnow([
                'API Maker uses the official MongoDB driver, so the options of the MongoDB manual work in the connection string.',
                'For Atlas, copy the mongodb+srv:// string of your cluster, and add the address of your API Maker server to its IP access list.',
                'Aggregate, replace by id and array operations exist for MongoDB only.',
                'Leave Aggregate closed for your apps : its caller sends the whole pipeline. Write the pipeline in a custom API which takes a few values.',
            ]),
        ],
        video: V_CONNECT_DATABASES,
        faqs: [
            {
                q: 'How do I create a REST API for MongoDB?',
                a: 'Start API Maker, put your connection string in its secret, add a MongoDB instance and press Test Instance. Every collection then answers REST calls, with a token.',
            },
            {
                q: 'What replaces the MongoDB Atlas Data API?',
                a: 'MongoDB ended it on 30 September 2025 and names its drivers with a web framework, cloud functions and partner products. API Maker is a way with no code to write : it connects to your Atlas cluster, and every collection answers find, insert, update, delete and aggregate over HTTPS, on a server of your own.',
            },
            {
                q: 'Can I use the same filters as in MongoDB?',
                a: 'Yes. The find parameter takes the query operators of MongoDB, $elemMatch, $regex and $or included. API Maker translates most of them for SQL databases too.',
            },
            {
                q: 'Does MongoDB have a REST API of its own?',
                a: 'The server speaks its own protocol, not HTTP. Atlas has an Administration API, for clusters and users, not for your documents. The Data API, which read and wrote documents, has ended.',
            },
        ],
        sources: [
            { label: 'Data API and HTTPS Endpoints Deprecation, MongoDB', url: 'https://www.mongodb.com/docs/atlas/app-services/data-api/data-api-deprecation/' },
            { label: 'Atlas Data API reference [End of Life], MongoDB', url: 'https://www.mongodb.com/docs/api/doc/atlas-data-api-v1/' },
        ],
        related: [SECURE_GUIDE, database('postgresql'), database('mysql'), CUSTOM_APIS, { label: 'Automatic Caching', path: '/automatic-caching', text: 'Answers kept in Redis, with one switch', icon: 'fa-gauge-high' }, GENERATE_GUIDE],
    },

    tidb: {
        path: '/rest-api/tidb',
        name: 'TiDB',
        parent: PARENT,
        metaTitle: 'TiDB REST API and API Keys, Step by Step – API Maker',
        metaDescription: 'A REST API for the TiDB you run yourself, with real screens: connect it as MySQL, call every table, and which TiDB API key does what in TiDB Cloud.',
        chip: { icon: 'fa-database', label: 'TiDB' },
        edition: 'open',
        title: 'REST API for TiDB',
        answer: 'Add your TiDB to API Maker as a MySQL instance, because TiDB speaks the protocol of MySQL, and every table answers 14 REST calls, each '
            + 'behind a token. It is for a TiDB you run yourself. This page shows the whole way with real screens, what differs from MySQL, and which '
            + 'API key does what in TiDB Cloud.',
        factsTitle: 'TiDB at a glance',
        facts: facts('14', 'mysql:// URL, port 4000', 'No TLS : use a private network'),
        actions: actions('mysql-connection-strings'),
        sections: [
            connectSection(WALKS.tidb),
            {
                kind: 'table',
                id: 'api-keys',
                nav: { label: 'TiDB API keys', icon: 'fa-key' },
                title: 'TiDB API keys :',
                accent: 'which one does what',
                intro: 'TiDB itself has users and passwords. The keys belong to the services around it.',
                rowTitle: 'Key',
                columns: ['Opens', 'Made in'],
                rows: [
                    { label: 'TiDB Cloud API key', values: ['The management of TiDB Cloud : projects, clusters, backups, imports. Not your rows', 'TiDB Cloud'] },
                    { label: 'Data API key', values: ['Your rows, through the endpoints of Data Service. You write the SQL of each endpoint. 100 requests a minute for a key unless you raise it', 'TiDB Cloud, Data Service, a preview for TiDB Cloud Starter on AWS'] },
                    { label: 'A token of API Maker', values: ['The tables and fields its groups open, with no SQL to write', 'Your own API Maker, in front of the TiDB you run'] },
                ],
                note: 'TiDB Cloud : from its documentation, read on 28 December 2026.',
            },
            callsSection(WALKS.tidb),
            schemaSection(WALKS.tidb),
            lockSection(WALKS.tidb),
            troubleSection(WALKS.tidb),
            goodToKnow([
                'API Maker connects to TiDB without TLS. The standard connection of TiDB Cloud takes TLS only, so it refuses API Maker : this page is for a TiDB on your own servers.',
                'TiDB listens on port 4000, not 3306.',
                'A search with $like respects upper and lower case, because the default text comparison of TiDB does. For any case, use $regex with the option i.',
                'DECIMAL columns come as text, and TINYINT(1) as 1 or 0, as from MySQL.',
            ]),
        ],
        video: V_CONNECT_DATABASES,
        faqs: [
            {
                q: 'How do I get a REST API for TiDB?',
                a: 'Start API Maker, put mysql://user:password@host:4000/database in its secret, add a MySQL instance and press Test Instance. Every table of your TiDB then answers REST calls, with a token.',
            },
            {
                q: 'Where do I find a TiDB API key?',
                a: 'TiDB itself has none, only users and passwords. In TiDB Cloud there are two : the TiDB Cloud API key manages clusters, and the Data API key of Data Service reads your rows through endpoints you write. With API Maker in front of your own TiDB, each app gets an API user and a token instead.',
            },
            {
                q: 'Does API Maker work with TiDB Cloud?',
                a: 'Not over its public address : it takes TLS connections only, and API Maker connects to the MySQL family without TLS. A TiDB on your own servers works.',
            },
        ],
        sources: [
            { label: 'API Keys in Data Service, TiDB Cloud', url: 'https://docs.pingcap.com/tidbcloud/data-service-api-key/' },
            { label: 'Data Service overview, TiDB Cloud', url: 'https://docs.pingcap.com/tidbcloud/data-service-overview/' },
            { label: 'TLS connections to TiDB Cloud Starter or Essential', url: 'https://docs.pingcap.com/tidbcloud/secure-connections-to-serverless-clusters/' },
        ],
        related: [database('mysql'), database('mariadb'), API_OR_CONNECTION_GUIDE, SECURE_GUIDE, GENERATE_GUIDE],
    },
};
