import type { TopicAction, TopicLink, TopicPage } from './topic-page.types';
import { API_OR_CONNECTION_GUIDE, CHOOSING_PAGES, SECURE_GUIDE, SERVER_SIZE_GUIDE, TOOLS_GUIDE } from './guides-choosing.content';
import { V_CONNECT_DATABASES } from '../videos/data/videos/connect-databases';
import { V_FIRST_API_QUICK_START } from '../videos/data/videos/first-api-quick-start';
import { V_GENERATED_APIS_TOUR } from '../videos/data/videos/generated-apis-tour';
import { V_RELATIONS_AND_ER_DIAGRAM } from '../videos/data/videos/relations-and-er-diagram';

/*
 * Short answers to the questions people search for (/guides) : the answer first, then the steps, then a video.
 * The facts come from the docs : check them there before changing one. The guides which help to choose a tool, a way to connect, a
 * server or what to lock are in guides-choosing.content.ts.
 */

const DOCS = 'https://docs.apimaker.dev/v4/docs';
const PARENT = { name: 'Guides', path: '/guides' };
const CHIP = { icon: 'fa-compass', label: 'Guide' };

const ACTIONS: TopicAction[] = [
    { label: 'Download Launchpad', icon: 'fa-download', path: '/download' },
    { label: 'Your first API', icon: 'fa-book', url: `${DOCS}/getting-started/first-api.html` },
];

const AUTO: TopicLink = {
    label: 'How to auto-generate a REST API',
    path: '/guides/how-to-auto-generate-a-rest-api',
    text: 'What an API generator makes, and what you still write',
    icon: 'fa-wand-magic-sparkles',
};
const DATABASES_GUIDE: TopicLink = {
    label: 'How to generate REST APIs from databases',
    path: '/guides/how-to-generate-rest-apis-from-databases',
    text: 'The connection string and the table URL of each database',
    icon: 'fa-database',
};
const INSTANT: TopicLink = {
    label: 'How to create APIs from a database instantly',
    path: '/guides/how-to-create-apis-from-databases-instantly',
    text: 'From install to the first call, with curl',
    icon: 'fa-bolt',
};
const ER_GUIDE: TopicLink = {
    label: 'How to draw an ER diagram of a database',
    path: '/guides/how-to-draw-an-er-diagram-of-a-database',
    text: 'Every table, its fields and the relations between them, in one picture',
    icon: 'fa-diagram-project',
};
const GENERATED_APIS: TopicLink = {
    label: 'Generated REST APIs',
    path: '/auto-generated-apis-from-database',
    text: 'Every operation, with a request for each one',
    icon: 'fa-plug',
};

const card = (link: TopicLink) => ({ icon: link.icon, title: link.label, text: link.text, path: link.path });

const TOKEN_REQUEST = [
    'POST /api/system-api/admin/token',
    'Content-Type: application/json',
    '',
    '{ "u": "default", "p": "<password of the API user>" }',
].join('\n');

export const GUIDE_PAGES: Record<string, TopicPage> = {
    index: {
        path: '/guides',
        name: 'Guides',
        metaTitle: 'Guides : REST APIs from a Database – API Maker',
        metaDescription: 'Short guides : generate a REST API from a database, compare the tools, secure a PostgreSQL API, size a server, and draw an ER diagram of your tables.',
        chip: CHIP,
        title: 'Guides',
        answer: 'Short answers to the questions people ask about turning a database into a REST API : how to do it, which tool to take, what to lock, and the server it needs.',
        actions: ACTIONS,
        sections: [
            {
                kind: 'cards',
                title: 'How to',
                accent: 'do it',
                cards: [AUTO, DATABASES_GUIDE, INSTANT, ER_GUIDE].map(card),
            },
            {
                kind: 'cards',
                title: 'What to',
                accent: 'choose',
                cards: [TOOLS_GUIDE, API_OR_CONNECTION_GUIDE, SECURE_GUIDE, SERVER_SIZE_GUIDE].map(card),
            },
        ],
        related: [
            { label: 'REST API for your database', path: '/rest-api', text: 'One page for each database', icon: 'fa-database' },
            GENERATED_APIS,
            { label: 'Videos', path: '/videos', text: 'Every feature on video, with transcripts', icon: 'fa-circle-play' },
            { label: 'Compare', path: '/compare', text: 'API Maker beside Supabase, Hasura and others', icon: 'fa-scale-balanced' },
        ],
    },

    'how-to-auto-generate-a-rest-api': {
        path: '/guides/how-to-auto-generate-a-rest-api',
        name: 'Auto-generate a REST API',
        parent: PARENT,
        metaTitle: 'How to Auto-Generate a REST API from a Database',
        metaDescription: 'An API generator turns the tables of your database into REST endpoints with no CRUD code. What is generated, what you still write, and how to do it.',
        chip: CHIP,
        title: 'How to auto-generate a REST API',
        answer: 'Use an API generator : give it the connection string of your database, and it serves REST endpoints for every table, so you '
            + 'do not write the create, read, update and delete code. With API Maker an SQL table gets 14 endpoints and a MongoDB '
            + 'collection 17, each protected by a token.',
        actions: ACTIONS,
        sections: [
            {
                kind: 'steps',
                title: 'The',
                accent: 'steps',
                steps: [
                    { title: 'Install the generator', text: 'API Maker Launchpad runs API Maker on your computer, free, or installs it on your own server.' },
                    { title: 'Add your database', text: 'Put its connection string in the secret, create an instance and press Test Instance.' },
                    { title: 'Get a token', text: 'Each call needs the token of an API user, unless you make an API public.' },
                    { title: 'Call a table', text: 'Its URL is /api/gen/<api path>/<instance>/<database>/<table>. Nothing is built or deployed first.' },
                ],
            },
            {
                kind: 'code',
                title: 'The first',
                accent: 'two requests',
                snippets: [
                    { title: 'Get a token', file: 'token.http', code: TOKEN_REQUEST },
                    {
                        title: 'Read a table',
                        file: 'request.http',
                        code: [
                            'GET /api/gen/admin/shop/main/products?find={"stock":{"$gt":0}}&sort=price&limit=10&select=name,price',
                            'x-am-authorization: <token from the first request>',
                        ].join('\n'),
                        note: 'shop is the name of the instance, main the database, products the table.',
                    },
                ],
            },
            {
                kind: 'table',
                title: 'Generated, and',
                accent: 'yours to write',
                rowTitle: 'Task',
                columns: ['Who does it'],
                rows: [
                    { label: 'Create, read, update, delete', values: ['Generated'] },
                    { label: 'Filters, sorting, paging, choice of fields', values: ['Generated : query parameters'] },
                    { label: 'Related rows in one call', values: ['Generated, once the schema says which field points where'] },
                    { label: 'Validation of values', values: ['You declare a schema'] },
                    { label: 'Who may call what', values: ['You set API users and groups'] },
                    { label: 'Business rules', values: ['You write hooks and custom APIs'] },
                    { label: 'Request code and TypeScript types', values: ['Generated, in the admin panel'] },
                ],
            },
            {
                kind: 'list',
                title: 'When generation',
                accent: 'is not enough',
                items: [
                    'A rule which touches several tables or calls another service : write a hook or a custom API.',
                    'A long job : a run of your code has 13 seconds unless you change it. Use a scheduler.',
                    'GraphQL : API Maker serves REST only.',
                ],
            },
        ],
        video: V_GENERATED_APIS_TOUR,
        faqs: [
            {
                q: 'Is an auto-generated API safe to use?',
                a: 'In API Maker each API needs a token unless you make it public, groups decide the APIs, tables and fields of each user, and hooks can keep each person to their own rows. A security report checks your code for data leaks.',
            },
            {
                q: 'Which tool should I use?',
                a: 'It depends on the database and on the code you still need. API Maker, PostgREST, Supabase, Hasura, Directus, NocoDB and DreamFactory are compared in the guide to the best tools, linked below.',
            },
            {
                q: 'Can I change what a generated API does?',
                a: 'Yes. A pre hook runs before the database call and a post hook after it, in TypeScript or JavaScript. Settings of each API turn on things such as caching and logs.',
            },
        ],
        related: [TOOLS_GUIDE, DATABASES_GUIDE, INSTANT, SECURE_GUIDE, GENERATED_APIS, { label: 'Hooks', path: '/hooks', text: 'Your code before and after each call', icon: 'fa-code-branch' }],
    },

    'how-to-generate-rest-apis-from-databases': {
        path: '/guides/how-to-generate-rest-apis-from-databases',
        name: 'REST APIs from databases',
        parent: PARENT,
        metaTitle: 'How to Generate REST APIs from Databases – API Maker',
        metaDescription: 'Generate REST APIs from PostgreSQL, MySQL, MariaDB, MongoDB or TiDB : the connection string of each one, the URL of a table and a first request.',
        chip: CHIP,
        title: 'How to generate REST APIs from databases',
        answer: 'Connect each database to an API generator with its connection string. API Maker takes PostgreSQL, MySQL, MariaDB and MongoDB, '
            + 'several at once, and serves every table under one URL pattern : /api/gen/<api path>/<instance>/<database>/<table>. '
            + 'TiDB and Percona XtraDB connect as MySQL.',
        actions: ACTIONS,
        sections: [
            {
                kind: 'table',
                title: 'Connection and URL of',
                accent: 'each database',
                intro: 'The last column is the end of the URL : database, then table.',
                rowTitle: 'Database',
                columns: ['Connection string', 'Table in the URL'],
                rows: [
                    { label: 'MongoDB', values: ['mongodb://user:password@host:27017/?authSource=admin', 'shop/products'] },
                    { label: 'PostgreSQL', values: ['postgresql://user:password@host:5432/inventory', 'inventory/public.products'] },
                    { label: 'MySQL', values: ['mysql://user:password@host:3306', 'inventory/products'] },
                    { label: 'MariaDB', values: ['mariadb://user:password@host:3306', 'inventory/products'] },
                    { label: 'TiDB', values: ['mysql://user:password@host:4000', 'inventory/products'] },
                ],
            },
            {
                kind: 'steps',
                title: 'Do it for',
                accent: 'each database',
                steps: [
                    { title: 'Store the connection string', text: 'In the default secret, under a name of your choice. It stays encrypted, out of Git.' },
                    { title: 'Create an instance', text: 'Pick the database type, name the instance and pick the key. The name is part of every URL of its APIs.' },
                    { title: 'Test it', text: 'Test Instance connects with the string. An instance which cannot reach its database is not saved.' },
                    { title: 'Call the tables', text: 'Every table the database user may read has its APIs, called with a token of an API user.' },
                ],
            },
            {
                kind: 'code',
                title: 'One filter for',
                accent: 'every database',
                intro: 'The find parameter is written as in MongoDB, and API Maker translates it for SQL databases.',
                snippets: [
                    {
                        title: 'The same filter on two databases',
                        file: 'request.http',
                        code: [
                            'GET /api/gen/admin/postgres/inventory/public.products?find={"price":{"$gt":100}}',
                            'x-am-authorization: <token>',
                            '',
                            'GET /api/gen/admin/mongodb/shop/products?find={"price":{"$gt":100}}',
                            'x-am-authorization: <token>',
                        ].join('\n'),
                    },
                ],
            },
            {
                kind: 'cards',
                title: 'Details of',
                accent: 'your database',
                cards: [
                    { icon: 'fa-database', title: 'PostgreSQL', text: 'TLS, schemas in the URL, pgvector columns', path: '/rest-api/postgresql' },
                    { icon: 'fa-database', title: 'MySQL', text: 'Percona Server too, and how to keep it private', path: '/rest-api/mysql' },
                    { icon: 'fa-database', title: 'MariaDB', text: 'Galera clusters through one address', path: '/rest-api/mariadb' },
                    { icon: 'fa-database', title: 'MongoDB', text: '17 operations, aggregation included', path: '/rest-api/mongodb' },
                    { icon: 'fa-database', title: 'TiDB', text: 'Added as a MySQL instance', path: '/rest-api/tidb' },
                    { icon: 'fa-building', title: 'SQL Server and Oracle', text: 'Two databases of API Maker Enterprise', path: '/enterprise' },
                ],
            },
        ],
        video: V_CONNECT_DATABASES,
        faqs: [
            {
                q: 'Can one request read two databases?',
                a: 'Within one instance, yes : deep populate and find-and-join bring related rows in one call. Across instances, even of different kinds, with API Maker Enterprise.',
            },
            {
                q: 'How do I connect a database to an API for production?',
                a: 'Give the API a database user of its own with few rights, keep the port of the database private, and put its connection string in the secret, encrypted. Put HTTPS in front of the API, and ask for a token on every call.',
            },
            {
                q: 'Do my tables have to change?',
                a: 'No. The generated APIs work on your tables as they are. A schema is optional.',
            },
        ],
        related: [AUTO, INSTANT, API_OR_CONNECTION_GUIDE, TOOLS_GUIDE, { label: 'Find and join', path: '/find-and-join', text: 'Filter on fields of related tables', icon: 'fa-diagram-project' }, GENERATED_APIS],
    },

    'how-to-create-apis-from-databases-instantly': {
        path: '/guides/how-to-create-apis-from-databases-instantly',
        name: 'APIs from a database instantly',
        parent: PARENT,
        metaTitle: 'How to Create APIs from a Database Instantly – API Maker',
        metaDescription: 'Create REST APIs from your database in minutes : install API Maker, add the connection string, get a token and call a table. With curl and a video.',
        chip: CHIP,
        title: 'How to create APIs from a database instantly',
        answer: 'Install API Maker, add the connection string of your database and test the instance : the APIs of every table exist at once, '
            + 'with nothing to generate or build. The first call needs the token of an API user.',
        actions: ACTIONS,
        sections: [
            {
                kind: 'steps',
                title: 'Five',
                accent: 'steps',
                steps: [
                    { title: 'Install', text: 'API Maker Launchpad, a desktop app for macOS, Windows and Linux, runs it on your computer, free.' },
                    { title: 'Set two values in the Default secret', text: 'A password for the API user default, and the connection string of your database.' },
                    { title: 'Test the instance', text: 'APIs & Logic → Instance API (DB API) : create or edit the instance and press Test Instance.' },
                    { title: 'Get a token', text: 'Send the user name and password to the token API.' },
                    { title: 'Call a table', text: 'Send the token in the x-am-authorization header.' },
                ],
            },
            {
                kind: 'code',
                title: 'The two',
                accent: 'calls with curl',
                snippets: [
                    {
                        title: 'On your own computer',
                        file: 'terminal',
                        lang: 'bash',
                        code: [
                            'AM=http://127.0.0.1:38246',
                            '',
                            'curl -s -X POST "$AM/api/system-api/admin/token" \\',
                            '  -H "Content-Type: application/json" \\',
                            '  -d \'{ "u": "default", "p": "<password of the API user>" }\'',
                            '',
                            'curl -s "$AM/api/gen/admin/mongodb/shop/products?limit=5" \\',
                            '  -H "x-am-authorization: <token from the first call>"',
                        ].join('\n'),
                        note: 'The answer is { "success": true, "statusCode": 200, "data": [ … ] }.',
                    },
                ],
            },
            {
                kind: 'list',
                title: 'Before',
                accent: 'real users',
                items: [
                    'The group Default allows everything : fine to learn, wrong for real users. Give each app only what it needs.',
                    'Add schemas to the tables your app writes to, so bad values are refused.',
                    'API Maker is free and open source, on your computer and on your servers.',
                ],
            },
        ],
        video: V_FIRST_API_QUICK_START,
        faqs: [
            {
                q: 'What is the easiest way to get an API from a database?',
                a: 'Let a generator read the database. In API Maker you paste the connection string and press Test Instance : each table answers at its own URL, and there is no code to write or to deploy.',
            },
            {
                q: 'How long does it take?',
                a: 'The quick start video does it in about ten minutes, once API Maker is installed.',
            },
            {
                q: 'Is it free to try?',
                a: 'Yes. API Maker Launchpad runs it on your own computer free.',
            },
        ],
        related: [
            AUTO,
            DATABASES_GUIDE,
            { label: 'Access management', path: '/access-management', text: 'Give each app only what it needs', icon: 'fa-shield-halved' },
            { label: 'Install API Maker', path: '/api-maker-one-click-install-options', text: 'The desktop app, npm or Docker', icon: 'fa-cloud-arrow-up' },
        ],
    },

    'how-to-draw-an-er-diagram-of-a-database': {
        path: '/guides/how-to-draw-an-er-diagram-of-a-database',
        name: 'ER diagram of a database',
        parent: PARENT,
        metaTitle: 'How to Draw an ER Diagram of Your Database – API Maker',
        metaDescription: 'Draw an ER diagram of your PostgreSQL, MySQL, MariaDB or MongoDB tables and the relations between them, even across databases. Steps and a video.',
        chip: CHIP,
        title: 'How to draw an ER diagram of a database',
        answer: 'Open Development → ER Diagram in the API Maker panel : it draws a box for every table, with its fields and their types, '
            + 'grouped by database and instance, and a line for each relation your schemas declare. There is no diagram tool to install, '
            + 'and a line can join tables of different databases.',
        actions: [
            { label: 'Download Launchpad', icon: 'fa-download', path: '/download' },
            { label: 'ER diagram in the docs', icon: 'fa-book', url: `${DOCS}/logs/logs-and-dashboards.html#er-diagram` },
        ],
        sections: [
            {
                kind: 'steps',
                title: 'The',
                accent: 'steps',
                steps: [
                    { title: 'Add your database', text: 'Create an instance with the connection string and press Test Instance. PostgreSQL, MySQL, MariaDB and MongoDB work the same way.' },
                    { title: 'Generate the schema of each table', text: 'In Instance API (DB API) pick the table and press Generate : it writes a first schema from the columns, or from the documents of a collection.' },
                    { title: 'Say which field points where', text: 'Give a field the table and the column it points to. A virtual field draws the reverse, for example the items of an order.' },
                    { title: 'Open the diagram', text: 'Development → ER Diagram. Expand All shows the fields of every table, Collapse All shows the table names only.' },
                ],
            },
            {
                kind: 'code',
                title: 'A relation',
                accent: 'in a schema',
                snippets: [
                    {
                        title: 'A field which points to another table',
                        file: 'orderItems.schema.ts',
                        lang: 'ts',
                        code: [
                            '// orderItems.order_id points to orders._id',
                            "order_id: <ISchemaProperty>{ __type: EType.objectId, validations: { required: true }, database: 'shop', collection: 'orders', column: '_id' },",
                            '',
                            '// a relation to a table of another instance and database',
                            "owner_id: <ISchemaProperty>{ __type: EType.number, instance: 'mysql8', database: 'crm', table: 'owners', column: 'id' },",
                        ].join('\n'),
                        note: 'The line of owner_id goes from this table to the owners table of a MySQL instance.',
                    },
                ],
            },
            {
                kind: 'table',
                title: 'What the diagram',
                accent: 'shows',
                rowTitle: 'Part',
                columns: ['What you see'],
                rows: [
                    { label: 'Boxes', values: ['One per table, with its fields and their types, grouped by database and instance'] },
                    { label: 'Lines', values: ['A relation from a field to the column of another table ; virtual fields draw the reverse'] },
                    { label: 'Marks', values: ['PK primary key · AM+ auto increment by API Maker · DB+ auto increment by the database · R required'] },
                    { label: 'Zoom', values: ['Double click zooms in, Shift and double click zooms out, the mouse wheel does both'] },
                ],
            },
            {
                kind: 'list',
                title: 'Good',
                accent: 'to know',
                items: [
                    'A table without a schema shows without relations : generate its schema to see them.',
                    'The same relations feed deep populate (related rows in one call), find and join across databases, and master save.',
                ],
            },
        ],
        video: V_RELATIONS_AND_ER_DIAGRAM,
        faqs: [
            {
                q: 'Do I need a diagram tool or a JavaScript library?',
                a: 'No. The ER diagram is a page of the API Maker admin panel. It reads the schemas of your tables, so it needs nothing else.',
            },
            {
                q: 'Can the diagram show tables of different databases?',
                a: 'Yes. It draws every active instance with its databases and tables, and a relation can point to a table of another database or instance.',
            },
            {
                q: 'Does it work with MongoDB?',
                a: 'Yes. Generate writes the schema of a collection from its documents, and relations are declared the same way as for an SQL table.',
            },
        ],
        related: [
            { label: 'Relations and the ER diagram', path: '/videos/relations-and-er-diagram', text: 'The video, with chapters and a transcript', icon: 'fa-circle-play' },
            AUTO,
            DATABASES_GUIDE,
            { label: 'Deep populate', path: '/deep-populate', text: 'Related rows in one call', icon: 'fa-sitemap' },
        ],
    },

    ...CHOOSING_PAGES,
};
