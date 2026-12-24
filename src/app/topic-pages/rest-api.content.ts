import type { TopicAction, TopicCard, TopicFact, TopicLink, TopicPage, TopicRow, TopicSection } from './topic-page.types';
import { ENTERPRISE, listWords } from '../shared/editions';
import { API_OR_CONNECTION_GUIDE, SECURE_GUIDE } from './guides-choosing.content';
import { V_CONNECT_DATABASES } from '../videos/data/videos/connect-databases';

/*
 * The REST API of one database (/rest-api) : its connection string, the URL of a table and what is special about it.
 * The facts come from the docs (Database-connection-string, apis-all/overview) : check them there before changing one.
 *
 * SQL Server and Oracle are databases of API Maker Enterprise (src/app/shared/editions.ts) : their pages start from /enterprise, and
 * the others name them in one card, whose link goes there.
 */

const DOCS = 'https://docs.apimaker.dev/v4/docs';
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

const connect = (type: string): TopicSection => ({
    kind: 'steps',
    title: 'Connect it in',
    accent: 'three steps',
    steps: [
        { title: 'Put the connection string in the secret', text: 'Security → Secret Management → Default. It stays encrypted on your server, out of Git.' },
        { title: 'Create the instance', text: `APIs & Logic → Instance API (DB API) : pick ${type}, give it a name and pick the key. Test Instance connects with it.` },
        { title: 'Call the APIs', text: 'Get a token for an API user and send it in the x-am-authorization header.' },
    ],
});

const code = (title: string, secret: string, url: string, note?: string, sort = 'price'): TopicSection => ({
    kind: 'code',
    title: 'From connection string',
    accent: 'to first call',
    snippets: [
        { title, file: 'default secret', lang: 'ts', code: secret, note },
        {
            title: 'Read the table',
            file: 'request.http',
            code: [`GET ${url}?sort=${sort}&limit=10`, 'x-am-authorization: <API user token>'].join('\n'),
            note: 'The answer is { "success": true, "statusCode": 200, "data": [ … ] }.',
        },
    ],
});

const goodToKnow = (items: string[]): TopicSection => ({ kind: 'list', title: 'Good to', accent: 'know', items });

const facts = (apis: string, connection: string, tls: string, tlsLabel = 'TLS'): TopicFact[] => [
    { icon: 'fa-plug', label: 'APIs per table', value: `${apis}, twice with a schema` },
    { icon: 'fa-link', label: 'Connection', value: connection },
    { icon: 'fa-lock', label: tlsLabel, value: tls },
    { icon: 'fa-key', label: 'Access', value: 'A token on each call' },
    { icon: 'fa-code', label: 'Your code', value: 'TypeScript, JavaScript' },
    { icon: 'fa-server', label: 'Runs on', value: 'Your own server' },
];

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
        metaTitle: 'REST API for Your Database : PostgreSQL, MySQL, MongoDB',
        metaDescription: 'Secure REST APIs for every table of PostgreSQL, MySQL, MariaDB and MongoDB : endpoints, tokens and access groups, open source, on your own server.',
        chip: { icon: 'fa-database', label: 'Databases' },
        title: 'REST API for your database',
        answer: 'API Maker gives every table of your database secure REST APIs : PostgreSQL, MySQL, MariaDB and MongoDB, several at once, '
            + 'free and open source. Connect the database and the APIs are there, with no code. TiDB and Percona XtraDB connect as MySQL.',
        facts: facts('14 on SQL, 17 on MongoDB', 'One string per instance', 'PostgreSQL, MySQL, MariaDB, MongoDB, TiDB, Percona', 'Databases'),
        actions: [
            { label: 'Download Launchpad', icon: 'fa-download', path: '/download' },
            { label: 'Your first API', icon: 'fa-book', url: `${DOCS}/getting-started/first-api.html` },
        ],
        sections: [
            {
                kind: 'cards',
                title: 'Pick your',
                accent: 'database',
                cards: [
                    ...Object.keys(DATABASES).filter(slug => !DATABASES[slug].enterprise).map(slug => ({
                        icon: 'fa-database',
                        title: `REST API for ${DATABASES[slug].name}`,
                        text: DATABASES[slug].text,
                        path: `/rest-api/${slug}`,
                    })),
                    // The door to the databases of Enterprise
                    { icon: 'fa-building', title: listWords(ENTERPRISE.databases), text: `Two databases of ${ENTERPRISE.name}.`, path: ENTERPRISE.path },
                ],
            },
            endpoints(MONGO_ENDPOINTS, '/api/gen/admin/mongodb/shop/products'),
            what('database'),
        ],
        video: V_CONNECT_DATABASES,
        faqs: [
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
            { label: 'Generated REST APIs', path: '/auto-generated-apis-from-database', text: 'Every operation, with a request for each one', icon: 'fa-wand-magic-sparkles' },
            { label: 'Database Installer', path: '/database-installer', text: 'Set up a database in Docker on your server', icon: 'fa-box-open' },
            { label: 'Compare', path: '/compare', text: 'API Maker beside Supabase, Hasura and others', icon: 'fa-scale-balanced' },
        ],
    },

    postgresql: {
        path: '/rest-api/postgresql',
        name: 'PostgreSQL',
        parent: PARENT,
        metaTitle: 'REST API for PostgreSQL, Generated and Secured – API Maker',
        metaDescription: 'A secure REST API for your PostgreSQL database : endpoints for every table, tokens and access groups, your own logic, on your own server.',
        chip: { icon: 'fa-database', label: 'PostgreSQL' },
        edition: 'open',
        title: 'REST API for PostgreSQL',
        answer: 'To get a REST API for a PostgreSQL database, connect it to API Maker : every table then has 14 REST endpoints, protected by '
            + 'tokens, with no code. API Maker runs on your own server, and the data stays in your PostgreSQL.',
        factsTitle: 'PostgreSQL at a glance',
        facts: facts('14', 'postgresql:// URL', 'sslmode and certificates'),
        actions: actions('postgres-connection-strings'),
        sections: [
            connect('PostgreSQL'),
            code(
                'Your PostgreSQL connection',
                ['connectionString: {', "    postgres: 'postgresql://app:password@10.0.0.5:5432/inventory?sslmode=require',", '},'].join('\n'),
                '/api/gen/admin/postgres/inventory/public.products',
                'sslmode=require encrypts the connection and checks the certificate of the server.',
            ),
            endpoints(SQL_ENDPOINTS, '/api/gen/admin/postgres/inventory/public.products'),
            what('PostgreSQL'),
            goodToKnow([
                'In the URL a table is written with its schema : public.products.',
                'A connection string which says nothing of TLS connects without it. Add sslmode=require, verify-ca or verify-full.',
                'vector and halfvec columns of pgvector are read and written as lists of numbers. A similarity search is your own SQL.',
                'Database Installer can set up PostgreSQL in Docker on your server.',
            ]),
        ],
        video: V_CONNECT_DATABASES,
        faqs: [
            {
                q: 'How do I create a REST API from a PostgreSQL database?',
                a: 'Install API Maker, put the connection string in the secret, create a PostgreSQL instance and test it. Every table then answers at /api/gen/<api path>/<instance>/<database>/<schema.table> with a token.',
            },
            {
                q: 'Is it safe to put a REST API in front of PostgreSQL on the internet?',
                a: 'Yes, when the database itself stays private and the API checks every call. In API Maker every table is locked until you open it, groups decide the tables and fields, and a pre hook keeps each person to their own rows.',
            },
            {
                q: 'How is it different from PostgREST?',
                a: 'PostgREST is an open source server for PostgreSQL only. API Maker, open source too, adds other databases, your own code, access groups and an admin panel. A project from Supabase keeps PostgREST\'s grammar at /rest/v1.',
            },
            {
                q: 'Can I call stored procedures and write my own SQL?',
                a: 'Yes. A custom API runs any SQL with executeQuery, stored procedures included.',
            },
        ],
        related: [
            SECURE_GUIDE,
            API_OR_CONNECTION_GUIDE,
            { label: 'API Maker vs PostgREST', path: '/compare/postgrest', text: 'A REST server for PostgreSQL, compared', icon: 'fa-scale-balanced' },
            { label: 'API Maker vs Supabase', path: '/compare/supabase', text: 'A Postgres platform, compared', icon: 'fa-scale-balanced' },
            database('mysql'),
            database('mongodb'),
        ],
    },

    mysql: {
        path: '/rest-api/mysql',
        name: 'MySQL',
        parent: PARENT,
        metaTitle: 'REST API for MySQL, Generated and Secured – API Maker',
        metaDescription: 'A secure REST API for your MySQL or Percona database : endpoints for every table, tokens and access groups, your own logic, on your server.',
        chip: { icon: 'fa-database', label: 'MySQL' },
        edition: 'open',
        title: 'REST API for MySQL',
        answer: 'To get a REST API for a MySQL database, connect it to API Maker : every table then has 14 REST endpoints, protected by '
            + 'tokens, with no code. Percona Server works the same way.',
        factsTitle: 'MySQL at a glance',
        facts: facts('14', 'mysql:// URL', 'No TLS : use a private network'),
        actions: actions('mysql-connection-strings'),
        sections: [
            connect('MySQL'),
            code(
                'Your MySQL connection',
                ['connectionString: {', "    mysql: 'mysql://app:password@10.0.0.5:3306/inventory',", '},'].join('\n'),
                '/api/gen/admin/mysql/inventory/products',
                'Write the password as it is, even with @ or : in it.',
            ),
            endpoints(SQL_ENDPOINTS, '/api/gen/admin/mysql/inventory/products'),
            what('MySQL'),
            goodToKnow([
                'API Maker connects to MySQL without TLS. Keep the database on the same server or a private network, or use an SSH tunnel or a VPN.',
                'A server which requires TLS refuses the connection. Some managed services require it.',
                'Options after ? in the connection string are not read.',
                'VECTOR columns of MySQL 9 are read and written as lists of numbers.',
                'Database Installer can set up MySQL in Docker on your server.',
            ]),
        ],
        video: V_CONNECT_DATABASES,
        faqs: [
            {
                q: 'How do I create a REST API for MySQL?',
                a: 'Install API Maker, put the connection string in the secret, create a MySQL instance and test it. Every table of every database that user may read then has REST APIs.',
            },
            {
                q: 'Does it work with Percona Server?',
                a: 'Yes. Percona Server speaks the protocol of MySQL : add it as a MySQL instance.',
            },
        ],
        related: [API_OR_CONNECTION_GUIDE, database('mariadb'), database('tidb'), database('postgresql'), GENERATE_GUIDE],
    },

    mariadb: {
        path: '/rest-api/mariadb',
        name: 'MariaDB',
        parent: PARENT,
        metaTitle: 'REST API for MariaDB, Generated and Secured – API Maker',
        metaDescription: 'A secure REST API for your MariaDB database : endpoints for every table, tokens and access groups, your own logic, on your own server.',
        chip: { icon: 'fa-database', label: 'MariaDB' },
        edition: 'open',
        title: 'REST API for MariaDB',
        answer: 'To get a REST API for a MariaDB database, connect it to API Maker : every table then has 14 REST endpoints, protected by '
            + 'tokens, with no code, on your own server.',
        factsTitle: 'MariaDB at a glance',
        facts: facts('14', 'mariadb:// URL', 'No TLS : use a private network'),
        actions: actions('mariadb-connection-strings'),
        sections: [
            connect('MariaDB'),
            code(
                'Your MariaDB connection',
                ['connectionString: {', "    mariadb: 'mariadb://app:password@10.0.0.5:3306/inventory',", '},'].join('\n'),
                '/api/gen/admin/mariadb/inventory/products',
                'mysql:// works too.',
            ),
            endpoints(SQL_ENDPOINTS, '/api/gen/admin/mariadb/inventory/products'),
            what('MariaDB'),
            goodToKnow([
                'API Maker connects to MariaDB without TLS. Keep the database on the same server or a private network, or use an SSH tunnel or a VPN.',
                'A connection string names one server. For a Galera cluster, give the address of one node or of a load balancer.',
                'VECTOR columns of MariaDB 11.7 are read and written as lists of numbers.',
                'Database Installer can set up MariaDB in Docker on your server.',
            ]),
        ],
        video: V_CONNECT_DATABASES,
        faqs: [
            {
                q: 'How do I create a REST API for MariaDB?',
                a: 'Install API Maker, put the connection string in the secret, create a MariaDB instance and test it. Every table then has REST APIs behind a token.',
            },
            {
                q: 'REST API or a direct MariaDB connection : which one do I need?',
                a: 'Connect directly from your own code next to the database. Use a REST API for web pages, phones and other companies : a browser cannot speak the protocol of MariaDB, and the password of the database stays on your server.',
            },
            {
                q: 'Does MariaDB have a REST API of its own?',
                a: 'The server itself answers SQL over its own protocol, not REST. MaxScale, the proxy of MariaDB, can run SQL statements over HTTP, for whoever holds a login of the database. For an endpoint per table, with tokens and rules, use a generator such as API Maker, or write the API yourself.',
            },
        ],
        related: [API_OR_CONNECTION_GUIDE, database('mysql'), database('postgresql'), database('tidb'), GENERATE_GUIDE],
    },

    'sql-server': {
        path: '/rest-api/sql-server',
        name: 'SQL Server',
        parent: ENTERPRISE_PARENT,
        metaTitle: 'REST API for SQL Server, Generated and Secured – API Maker',
        metaDescription: 'A secure REST API for your Microsoft SQL Server database : endpoints for every table, tokens and access groups, on your own server.',
        chip: { icon: 'fa-database', label: 'SQL Server' },
        edition: 'enterprise',
        title: 'REST API for SQL Server',
        answer: 'To get a REST API for a SQL Server database, connect it to API Maker Enterprise : every table then has 14 REST endpoints, '
            + 'protected by tokens, with no code. It runs on a server of your own, and the data stays in your SQL Server.',
        factsTitle: 'SQL Server at a glance',
        facts: facts('14', 'Server=…; key=value', 'Encrypted by default'),
        actions: enterpriseActions('sqlserver-connection-strings'),
        sections: [
            connect('SQL Server'),
            code(
                'Your SQL Server connection',
                ['connectionString: {', "    sqlserver: 'Server=10.0.0.5,1433;Database=inventory;User Id=app;Password=password;TrustServerCertificate=True;',", '},'].join('\n'),
                '/api/gen/admin/sqlserver/inventory/dbo.products',
                'TrustServerCertificate=True is for the self-signed certificate of a new SQL Server.',
            ),
            endpoints(SQL_ENDPOINTS, '/api/gen/admin/sqlserver/inventory/dbo.products'),
            what('SQL Server'),
            goodToKnow([
                'Sign-in is with a SQL Server login and a password. Windows sign-in is not used.',
                'The connection is encrypted by default (Encrypt=True), and the certificate of the server is checked unless you say otherwise.',
                'In the URL a table is written with its schema : dbo.products.',
                'The same form of connection string works for Azure SQL.',
                'VECTOR columns of SQL Server 2025 are read and written as lists of numbers.',
                'Automatic backups, export and import use SqlPackage.',
            ]),
        ],
        video: V_CONNECT_DATABASES,
        faqs: [
            {
                q: 'How do I create a REST API from a SQL Server database?',
                a: 'In API Maker Enterprise : put the connection string in the secret, create a SQL Server instance and test it. Every table then answers REST APIs behind a token.',
            },
            {
                q: 'Can I run stored procedures?',
                a: 'Yes. A custom API runs any SQL with executeQuery, stored procedures included.',
            },
        ],
        related: [database('postgresql'), database('oracle'), database('mysql'), GENERATE_GUIDE],
    },

    oracle: {
        path: '/rest-api/oracle',
        name: 'Oracle',
        parent: ENTERPRISE_PARENT,
        metaTitle: 'REST API for Oracle Database, Generated – API Maker',
        metaDescription: 'A secure REST API for your Oracle database : endpoints for every table, tokens and access groups, your own logic, on your own server.',
        chip: { icon: 'fa-database', label: 'Oracle' },
        edition: 'enterprise',
        title: 'REST API for Oracle database',
        answer: 'To get a REST API for an Oracle database, connect it to API Maker Enterprise : every table then has 14 REST endpoints, '
            + 'protected by tokens, with no code. Its server needs the Oracle Instant Client.',
        factsTitle: 'Oracle at a glance',
        facts: facts('14', 'host:port/service_name', 'Oracle Instant Client', 'Client'),
        actions: enterpriseActions('oracledb-connection-strings'),
        sections: [
            connect('Oracle'),
            code(
                'Your Oracle connection',
                ['connectionString: {', "    oracle: '10.0.0.5:1521/ORCLPDB1',", "    oracle_username: 'app',", "    oracle_password: 'password',", '},'].join('\n'),
                '/api/gen/admin/oracle/APP/PRODUCTS',
                'The connect string, the user and the password are three keys of the secret.',
                'PRICE',
            ),
            endpoints(SQL_ENDPOINTS, '/api/gen/admin/oracle/APP/PRODUCTS'),
            what('Oracle'),
            goodToKnow([
                'API Maker Enterprise needs the Oracle Instant Client on its server.',
                'In the URL the database is the Oracle user which owns the tables, and names are as Oracle keeps them, usually in capitals.',
                'The privilege (SYSDBA, SYSOPER…) is a setting of the instance.',
                'VECTOR columns of Oracle 23ai are read and written as lists of numbers.',
                'Automatic backups, export and import use Data Pump.',
            ]),
        ],
        video: V_CONNECT_DATABASES,
        faqs: [
            {
                q: 'How do I expose Oracle tables as a REST API?',
                a: 'In API Maker Enterprise, with the Oracle Instant Client on its server : add the connect string, user and password to the secret, create an Oracle instance and test it. Every table then has REST APIs.',
            },
        ],
        related: [database('sql-server'), database('postgresql'), database('mysql'), GENERATE_GUIDE],
    },

    mongodb: {
        path: '/rest-api/mongodb',
        name: 'MongoDB',
        parent: PARENT,
        metaTitle: 'REST API for MongoDB, Generated and Secured – API Maker',
        metaDescription: 'A secure REST API for your MongoDB : 17 endpoints per collection with aggregation, tokens and access groups, on your own server.',
        chip: { icon: 'fa-database', label: 'MongoDB' },
        edition: 'open',
        title: 'REST API for MongoDB',
        answer: 'To get a REST API for MongoDB, connect it to API Maker : every collection then has 17 REST endpoints, aggregation included, '
            + 'protected by tokens, with no code. It works with your own server or MongoDB Atlas.',
        factsTitle: 'MongoDB at a glance',
        facts: facts('17', 'mongodb:// or mongodb+srv://', 'As the connection string says'),
        actions: actions('mongodb-connection-strings'),
        sections: [
            connect('MongoDB'),
            code(
                'Your MongoDB connection',
                ['connectionString: {', "    mongodb: 'mongodb://app:password@10.0.0.5:27017/?authSource=admin',", '},'].join('\n'),
                '/api/gen/admin/mongodb/shop/products',
                'For Atlas, copy the mongodb+srv:// string of your cluster.',
            ),
            endpoints(MONGO_ENDPOINTS, '/api/gen/admin/mongodb/shop/products'),
            what('MongoDB'),
            goodToKnow([
                'API Maker uses the official MongoDB driver, so the options of the MongoDB manual work.',
                'Aggregate, replace by id and array operations exist for MongoDB only.',
                'Relations are declared in the schema, so one call can bring related documents.',
                'Database Installer can set up MongoDB in Docker on your server.',
            ]),
        ],
        video: V_CONNECT_DATABASES,
        faqs: [
            {
                q: 'How do I create a REST API for MongoDB?',
                a: 'Install API Maker, put the connection string in the secret, create a MongoDB instance and test it. Every collection then has REST APIs behind a token.',
            },
            {
                q: 'Can I use the same filters as in MongoDB?',
                a: 'Yes. The find parameter takes the query operators of MongoDB, and API Maker translates them for SQL databases too.',
            },
        ],
        related: [database('postgresql'), database('mysql'), { label: 'Automatic Caching', path: '/automatic-caching', text: 'Answers kept in Redis, with one switch', icon: 'fa-gauge-high' }, GENERATE_GUIDE],
    },

    tidb: {
        path: '/rest-api/tidb',
        name: 'TiDB',
        parent: PARENT,
        metaTitle: 'REST API for TiDB, Generated and Secured – API Maker',
        metaDescription: 'A REST API for your TiDB database : endpoints for every table, tokens and access groups, your own logic. TiDB connects as a MySQL instance.',
        chip: { icon: 'fa-database', label: 'TiDB' },
        title: 'REST API for TiDB',
        answer: 'To get a REST API for TiDB, add it to API Maker as a MySQL instance : TiDB speaks the protocol of MySQL. Every table then has '
            + '14 REST endpoints, protected by tokens, with no code.',
        factsTitle: 'TiDB at a glance',
        facts: facts('14', 'mysql:// URL, port 4000', 'No TLS : use a private network'),
        actions: actions('mysql-connection-strings'),
        sections: [
            connect('MySQL'),
            code(
                'Your TiDB connection',
                ['connectionString: {', "    tidb: 'mysql://root:password@10.0.0.7:4000',", '},'].join('\n'),
                '/api/gen/admin/tidb/inventory/products',
                'TiDB listens on port 4000.',
            ),
            endpoints(SQL_ENDPOINTS, '/api/gen/admin/tidb/inventory/products'),
            what('TiDB'),
            goodToKnow([
                'Add TiDB as a MySQL instance.',
                'API Maker connects to TiDB without TLS. A server which requires TLS refuses the connection, as some managed services do.',
            ]),
        ],
        video: V_CONNECT_DATABASES,
        faqs: [
            {
                q: 'Does API Maker support TiDB?',
                a: 'Yes. TiDB is added as a MySQL instance, with a mysql:// connection string on port 4000. Keep it on a private network : the connection has no TLS.',
            },
        ],
        related: [database('mysql'), database('mariadb'), database('postgresql'), GENERATE_GUIDE],
    },
};
