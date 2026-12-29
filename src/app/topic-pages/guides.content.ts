import type { TopicAction, TopicLink, TopicPage } from './topic-page.types';
import { API_OR_CONNECTION_GUIDE, CHOOSING_PAGES, SECURE_GUIDE, SERVER_SIZE_GUIDE, TOOLS_GUIDE } from './guides-choosing.content';
import { screen } from '../shared/walk/screens';
import { INSTANT_FILM, WALKS, apisStep, film, installerSteps, instanceStep, secretStep, startStep, tryStep } from './rest-api.walk';
import { V_CONNECT_DATABASES } from '../videos/data/videos/connect-databases';
import { V_FIRST_API_QUICK_START } from '../videos/data/videos/first-api-quick-start';
import { V_GENERATED_APIS_TOUR } from '../videos/data/videos/generated-apis-tour';
import { V_RELATIONS_AND_ER_DIAGRAM } from '../videos/data/videos/relations-and-er-diagram';

/*
 * Short answers to the questions people search for (/guides) : the answer first, then the steps, then a video.
 * The facts come from the docs and from a running API Maker 4.8.1 (rest-api.walk.ts) : check them there before changing one. The guides which help to choose a tool, a way to connect, a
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

export const GUIDE_PAGES: Record<string, TopicPage> = {
    index: {
        path: '/guides',
        name: 'Guides',
        metaTitle: 'Guides : REST APIs from a Database – API Maker',
        metaDescription: 'Short guides : generate a REST API from a database, compare the tools, secure a PostgreSQL API, size a server, and draw an ER diagram of your tables.',
        chip: CHIP,
        title: 'Guides',
        answer: 'The questions people ask about turning a database into a REST API, answered one by one : how to do it, which tool to take, what to lock, '
            + 'and the server it needs. Each guide starts with the short answer, then shows the way : real screens, real requests, and what they '
            + 'really answered.',
        actions: ACTIONS,
        sections: [
            {
                kind: 'cards',
                title: 'How to',
                accent: 'do it',
                cards: [INSTANT, AUTO, DATABASES_GUIDE, ER_GUIDE].map(card),
            },
            {
                kind: 'cards',
                title: 'What to',
                accent: 'choose',
                cards: [TOOLS_GUIDE, API_OR_CONNECTION_GUIDE, SECURE_GUIDE, SERVER_SIZE_GUIDE].map(card),
            },
        ],
        faqs: [
            {
                q: 'Where do I start?',
                a: 'With the instant guide : one button installs a database with sample data, and its tables answer REST calls a moment later. Then take the page of your own database.',
            },
            {
                q: 'Which databases do the guides cover?',
                a: 'PostgreSQL, MySQL, MariaDB, MongoDB and TiDB. The steps are the same for all of them. The page of each database has its own connection string, calls and error messages.',
            },
            {
                q: 'Do I need to pay, or to know API Maker?',
                a: 'Neither. API Maker is free and open source, under the Apache License 2.0, and each guide starts from nothing. What you learn about tokens, rows and server sizes is true for other tools too.',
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
        metaDescription: 'Three ways to auto-generate a REST API, and the shortest one step by step: from a database, with real screens. What is generated, and what you still write.',
        chip: CHIP,
        title: 'How to auto-generate a REST API',
        answer: 'Let a server read your database and answer for it. You give it the connection string, and every table has REST calls to read, add, '
            + 'change and remove rows. There is no endpoint to write, and a table you add tomorrow answers tomorrow. With API Maker an SQL table '
            + 'gets 14 calls and a MongoDB collection 17, each behind a token. You write only what no generator can know : your own rules.',
        actions: ACTIONS,
        sections: [
            {
                kind: 'table',
                id: 'ways',
                nav: { label: 'Three ways', icon: 'fa-code-compare' },
                title: 'Three ways to',
                accent: 'auto-generate a REST API',
                intro: 'They sound alike. They differ in what you own the day after.',
                rowTitle: 'Way',
                columns: ['How it works', 'What you look after', 'Take it for'],
                rows: [
                    {
                        label: 'A server which reads the database',
                        values: [
                            'It looks at the tables and answers for them while it runs. API Maker, PostgREST and Supabase work this way',
                            'Settings and access rules. There is no endpoint code',
                            'Reading and writing the tables you have, many tables, a start today',
                        ],
                    },
                    {
                        label: 'A tool which writes code',
                        values: [
                            'A framework or an OpenAPI generator writes controllers and models into your repository',
                            'All of that code, and the tool again after each change of a table',
                            'An API which looks very different from the tables',
                        ],
                    },
                    {
                        label: 'An AI assistant which writes code',
                        values: [
                            'You describe an endpoint, and it writes it',
                            'Each endpoint : its review, its tests and its security',
                            'Your business rules, on top of a generated API rather than in place of one',
                        ],
                    },
                ],
            },
            {
                kind: 'walk',
                id: 'steps',
                nav: { label: 'Step by step', icon: 'fa-list-ol' },
                title: 'The first way,',
                accent: 'step by step',
                intro: 'Shown with PostgreSQL. MySQL, MariaDB and MongoDB go the same way.',
                film: film(WALKS.postgres),
                steps: [startStep(), secretStep(WALKS.postgres), instanceStep(WALKS.postgres), apisStep(WALKS.postgres), tryStep(WALKS.postgres)],
            },
            {
                kind: 'walk',
                id: 'new-table',
                nav: { label: 'A new table', icon: 'fa-table' },
                title: 'A new table',
                accent: 'answers by itself',
                intro: 'This is what "auto" is worth. Nothing is generated again, built or restarted.',
                steps: [
                    {
                        title: 'Make a table, as you always do',
                        text: 'In your migration, in psql or in any tool. The user of the connection string needs its rights on the new table, nothing else.',
                        code: [{
                            title: 'In PostgreSQL',
                            file: 'coupons.sql',
                            lang: 'text',
                            code: [
                                'CREATE TABLE coupons (',
                                '    id INT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,',
                                '    code TEXT NOT NULL,',
                                '    percent INT NOT NULL',
                                ');',
                                "INSERT INTO coupons (code, percent) VALUES ('WELCOME10', 10);",
                                'GRANT SELECT, INSERT, UPDATE, DELETE ON coupons TO app;',
                            ].join('\n'),
                        }],
                    },
                    {
                        title: 'Call it',
                        text: 'A second later its URL answers. A group which allows every table covers the new one too. An app with a narrower group gets 403 until you tick it, so a new table is never open by accident.',
                        code: [
                            {
                                title: 'A second later',
                                file: 'http',
                                code: [
                                    'GET /api/gen/admin/postgres/inventory/public.coupons',
                                    '',
                                    'x-am-authorization: <token of a user whose group allows every table>',
                                    '200  [ { "id": 1, "code": "WELCOME10", "percent": 10 } ]',
                                    '',
                                    'x-am-authorization: <token of an app which may read products only>',
                                    "403  User 'Shop app' with username 'shop_app' is not having access to this API …",
                                ].join('\n'),
                            },
                        ],
                    },
                ],
            },
            {
                kind: 'table',
                id: 'yours',
                nav: { label: 'What you still write', icon: 'fa-pen' },
                title: 'Generated, and',
                accent: 'yours to write',
                rowTitle: 'Task',
                columns: ['Who does it'],
                rows: [
                    { label: 'Read, add, change, remove', values: ['Generated'] },
                    { label: 'Filters, sorting, pages, choice of fields', values: ['Generated : query parameters'] },
                    { label: 'Related rows in one call', values: ['Generated, once the table has a schema. API Maker writes a first one from your foreign keys'] },
                    { label: 'Checks on what is saved', values: ['The schema : you add the rules the database does not know'] },
                    { label: 'Who may call what', values: ['You tick it : groups for apps, the owner of a row for people'] },
                    { label: 'Business rules', values: ['You write them : a hook before or after a call, or an API of your own, in TypeScript or JavaScript'] },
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
                    'GraphQL : the APIs of your tables are REST. A project which comes from Supabase keeps its GraphQL address.',
                ],
            },
        ],
        video: V_GENERATED_APIS_TOUR,
        faqs: [
            {
                q: 'How do I auto-generate a REST API without boilerplate code?',
                a: 'Use a server which reads the database in place of a tool which writes code. In API Maker you put the connection string in the secret, press Test Instance, and call /api/gen/<api path>/<instance>/<database>/<table>. There is no model, no controller and no route to keep.',
            },
            {
                q: 'Is an auto-generated API safe to use?',
                a: 'It is as safe as its rules. In API Maker each call needs a token unless you make an API public, groups decide the APIs, tables and fields of each app, and a table can keep each person to their own rows. A security report then tells you what is still open.',
            },
            {
                q: 'Which tools tie the generated API to row-level security?',
                a: 'PostgREST and Supabase answer with the row policies you write in PostgreSQL. API Maker does the same for a project which comes from Supabase. For its own APIs, on any database, the settings of the table name the column of the owner, and every read finds only the rows of the person who asks.',
            },
            {
                q: 'Does a new table get its API automatically?',
                a: 'Yes. Its URL answers as soon as the table exists and the database user may read it. Who may call it is decided by your groups : one which allows every table covers it at once, a narrower one keeps it closed until you tick it.',
            },
            {
                q: 'Can I change what a generated API does?',
                a: 'Yes. A pre hook runs before the database call and a post hook after it, in TypeScript or JavaScript. Settings of each API turn on things such as caching and logs.',
            },
        ],
        related: [TOOLS_GUIDE, INSTANT, DATABASES_GUIDE, SECURE_GUIDE, GENERATED_APIS, { label: 'Hooks', path: '/hooks', text: 'Your code before and after each call', icon: 'fa-code-branch' }],
    },

    'how-to-generate-rest-apis-from-databases': {
        path: '/guides/how-to-generate-rest-apis-from-databases',
        name: 'REST APIs from databases',
        parent: PARENT,
        metaTitle: 'How to Generate REST APIs from Databases, All at Once',
        metaDescription: 'Generate REST APIs from MySQL, PostgreSQL, MariaDB, MongoDB and TiDB: the connection string of each, one filter for all five, and where their answers differ.',
        chip: CHIP,
        title: 'How to generate REST APIs from databases',
        answer: 'Give an API generator the connection string of each database. API Maker takes PostgreSQL, MySQL, MariaDB and MongoDB, several at '
            + 'once, and TiDB and Percona XtraDB as MySQL. Every table then answers under one pattern, /api/gen/<api path>/<instance>/<database>/<table>, '
            + 'with the same filters and the same tokens. Below : each connection string, the steps on MySQL, and where five databases answer differently.',
        actions: ACTIONS,
        sections: [
            {
                kind: 'table',
                id: 'connection-strings',
                nav: { label: 'Connection strings', icon: 'fa-link' },
                title: 'Connection and URL of',
                accent: 'each database',
                intro: 'The last column is the end of the URL : database, then table.',
                rowTitle: 'Database',
                columns: ['Connection string', 'Table in the URL'],
                code: [0, 1],
                rows: [
                    { label: 'MySQL', values: ['mysql://user:password@host:3306', 'inventory/products'] },
                    { label: 'PostgreSQL', values: ['postgresql://user:password@host:5432/inventory', 'inventory/public.products'] },
                    { label: 'MariaDB', values: ['mariadb://user:password@host:3306', 'inventory/products'] },
                    { label: 'MongoDB', values: ['mongodb://user:password@host:27017/?authSource=admin', 'shop/products'] },
                    { label: 'TiDB', values: ['mysql://user:password@host:4000', 'inventory/products'] },
                ],
            },
            {
                kind: 'walk',
                id: 'mysql',
                nav: { label: 'The steps, on MySQL', icon: 'fa-list-ol' },
                title: 'The steps,',
                accent: 'on MySQL',
                intro: 'Three steps for each database.',
                film: film(WALKS.mysql),
                steps: [secretStep(WALKS.mysql), instanceStep(WALKS.mysql), tryStep(WALKS.mysql)],
            },
            {
                kind: 'code',
                id: 'one-filter',
                nav: { label: 'One filter for all', icon: 'fa-filter' },
                title: 'One filter for',
                accent: 'every database',
                intro: 'The find parameter is written as in MongoDB, and API Maker translates it for SQL. Your app asks every database the same way.',
                snippets: [
                    {
                        title: 'The same question to three databases',
                        file: 'http',
                        code: [
                            'GET /api/gen/admin/mysql/inventory/products?find={"price":{"$lt":50}}&select=name,price&sort=price&limit=1',
                            '200  [ { "name": "Plant Pot", "price": "12.50" } ]',
                            '',
                            'GET /api/gen/admin/postgres/inventory/public.products?find={"price":{"$lt":50}}&select=name,price&sort=price&limit=1',
                            '200  [ { "name": "Plant Pot", "price": "12.50" } ]',
                            '',
                            'GET /api/gen/admin/mongodb/shop/products?find={"price":{"$lt":50}}&select=name,price&sort=price&limit=1',
                            '200  [ { "_id": "…", "name": "Plant Pot", "price": 12.5 } ]',
                        ].join('\n'),
                    },
                ],
            },
            {
                kind: 'table',
                id: 'differences',
                nav: { label: 'Where they differ', icon: 'fa-code-compare' },
                title: 'Where their answers',
                accent: 'differ',
                intro: 'We asked the same shop in five databases. These are the differences an app notices.',
                rowTitle: 'What',
                columns: ['MySQL, MariaDB', 'PostgreSQL', 'TiDB', 'MongoDB'],
                rows: [
                    { label: 'A price in a DECIMAL column', values: ['Text : "12.50"', 'Text : "12.50"', 'Text : "12.50"', 'A number, as it was saved : 12.5'] },
                    { label: 'Yes or no', values: ['1 or 0', 'true or false', '1 or 0', 'true or false'] },
                    { label: '$like "%lamp%" finds "Desk Lamp"', values: ['Yes', 'No : it respects upper and lower case', 'No : it respects upper and lower case', 'Yes'] },
                    { label: 'The answer to a save, without a schema', values: ['affectedRows and insertId', 'The saved row', 'affectedRows and insertId', 'The saved document'] },
                    { label: 'One row by its id, without a schema', values: ['/get-by-id/1/id', '/get-by-id/1/id', '/get-by-id/1/id', '/get-by-id/<_id>'] },
                    { label: 'TLS to the database', values: ['No : a private network', 'Yes, with sslmode', 'No : a private network', 'Yes, as the string says'] },
                ],
                note: 'Asked under /api/gen in December 2026 : MySQL 8.4, MariaDB 11.4, PostgreSQL 17, TiDB 8.5 and MongoDB 8.0, with API Maker 4.8.1. For any case in a text search, use $regex with the option i.',
            },
            {
                kind: 'cards',
                title: 'Every step, on',
                accent: 'your database',
                cards: [
                    { icon: 'fa-database', logo: 'mysql', title: 'MySQL', text: 'With MySQL REST Service beside it', path: '/rest-api/mysql' },
                    { icon: 'fa-database', logo: 'postgresql', title: 'PostgreSQL', text: 'And what to lock before it is public', path: '/rest-api/postgresql' },
                    { icon: 'fa-database', logo: 'mariadb', title: 'MariaDB', text: 'And when a direct connection is better', path: '/rest-api/mariadb' },
                    { icon: 'fa-database', logo: 'mongodb', title: 'MongoDB', text: 'And the calls which replace the Atlas Data API', path: '/rest-api/mongodb' },
                    { icon: 'fa-database', logo: 'tidb', title: 'TiDB', text: 'And which TiDB API key does what', path: '/rest-api/tidb' },
                    { icon: 'fa-building', title: 'SQL Server and Oracle', text: 'Two databases of API Maker Enterprise', path: '/enterprise' },
                ],
            },
        ],
        video: V_CONNECT_DATABASES,
        faqs: [
            {
                q: 'How do I generate APIs from a MySQL database?',
                a: 'Put mysql://user:password@host:3306 in the secret of API Maker, add a MySQL instance and press Test Instance. Every table of every database that user may read then answers REST calls.',
            },
            {
                q: 'How do I generate APIs from several SQL databases?',
                a: 'Add one instance for each server. Its name is a part of the URL, so /api/gen/admin/mysql/… and /api/gen/admin/postgres/… live side by side, with the same filters and the same tokens.',
            },
            {
                q: 'Can one request read two databases?',
                a: 'Within one instance, yes : deep populate and find-and-join bring related rows in one call. Across instances, even of different kinds, with API Maker Enterprise.',
            },
            {
                q: 'How do I connect an API to a database for production?',
                a: 'Give the API a database user of its own with few rights, keep the port of the database private, keep its connection string in the encrypted secret, and set Max Pool Connections under the limit of the database. Put HTTPS in front, and ask for a token on every call.',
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
        metaTitle: 'How to Create APIs from a Database Instantly (No Code)',
        metaDescription: 'The easiest way to get an API from a database: connect yours, or let one click install one. Real screens, the first call, and hobby and production setups.',
        chip: CHIP,
        title: 'How to create APIs from a database instantly',
        answer: 'Connect your database to a program which answers for it. In API Maker that is one form : pick the database, press Test Instance, and '
            + 'every table has its REST API. No database yet? One button installs PostgreSQL, MySQL, MariaDB or MongoDB with a small shop inside. Ours '
            + 'answered 8 seconds after the click, its image already downloaded.',
        actions: ACTIONS,
        sections: [
            {
                kind: 'walk',
                id: 'steps',
                nav: { label: 'Step by step', icon: 'fa-list-ol' },
                title: 'From nothing',
                accent: 'to an API',
                intro: 'Every screen comes from API Maker 4.8.1, installed for this guide.',
                film: INSTANT_FILM,
                steps: [
                    startStep(),
                    ...installerSteps(),
                    {
                        title: 'Call it from outside',
                        text: 'The API user default needs a password first : write one in Security → Secret Management → Default. Then any program can ask.',
                        code: [
                            {
                                title: 'With curl',
                                file: 'terminal',
                                code: [
                                    'AM=http://127.0.0.1:38246    # 48246 when npm started it',
                                    '',
                                    'TOKEN=$(curl -s -X POST "$AM/api/system-api/admin/token" \\',
                                    '  -H "Content-Type: application/json" \\',
                                    '  -d \'{ "u": "default", "p": "Choose_A_Password_1" }\' | jq -r .data.token)',
                                    '',
                                    'curl -s "$AM/api/schema/admin/shop/app_db/public.products?select=name,price_cents&limit=2" \\',
                                    '  -H "x-am-authorization: $TOKEN"',
                                ].join('\n'),
                            },
                            {
                                title: 'What it answers',
                                file: 'answer.json',
                                code: [
                                    '{',
                                    '    "success": true,',
                                    '    "statusCode": 200,',
                                    '    "data": [',
                                    '        { "name": "Aurora 6 Phone", "price_cents": 49900, "id": 1 },',
                                    '        { "name": "Aurora 6 Pro Phone", "price_cents": 79900, "id": 2 }',
                                    '    ]',
                                    '}',
                                ].join('\n'),
                            },
                        ],
                    },
                ],
            },
            {
                kind: 'table',
                id: 'hobby-or-production',
                nav: { label: 'Hobby or production', icon: 'fa-scale-balanced' },
                title: 'A hobby API,',
                accent: 'and one for production',
                intro: 'The steps are the same. What you add before real people come is not.',
                rowTitle: 'What',
                columns: ['For a hobby project', 'For production'],
                rows: [
                    { label: 'Where it runs', values: ['Your computer, or a small server : 1 CPU core and 1 GB of memory is enough to start', 'A server with 2 CPU cores and 4 GB of memory, and HTTPS in front'] },
                    { label: 'The database', values: ['The one a click installed', 'Yours, on a private address, with a user which has few rights'] },
                    { label: 'The connection string', values: ['In the default secret', 'There too, encrypted and out of Git, another one for each environment'] },
                    { label: 'Who may call', values: ['The API user default : its group allows everything', 'One API user for each app, with a group which opens only its tables and fields'] },
                    { label: 'What may be saved', values: ['Anything the table takes', 'What the schema of the table allows'] },
                    { label: 'Many callers at once', values: ['Nothing to set', 'Max Pool Connections under the limit of the database'] },
                    { label: 'A copy of the data', values: ['When you think of it', 'Every night, and restored once to try it'] },
                ],
                more: { label: 'What size server do you need?', path: SERVER_SIZE_GUIDE.path },
            },
            {
                kind: 'cards',
                title: 'Before',
                accent: 'real users',
                cards: [
                    { icon: 'fa-lock', title: 'Lock it', text: 'Nine things to close before an API is public, tested one by one.', path: SECURE_GUIDE.path },
                    { icon: 'fa-clipboard-check', title: 'Check what is saved', text: 'A schema refuses bad values and names every problem at once.', path: '/schema-validation' },
                    { icon: 'fa-code', title: 'Add your own logic', text: 'Hooks around a call, and APIs of your own, in TypeScript or JavaScript.', path: '/custom-api' },
                ],
            },
        ],
        video: V_FIRST_API_QUICK_START,
        faqs: [
            {
                q: 'What is the easiest way to get an API from a database?',
                a: 'Let a program read the database and answer for it. In API Maker you paste the connection string and press Test Instance, or let it install a database for you. Each table then answers at its own URL, and there is no code to write or to deploy.',
            },
            {
                q: 'How do I connect a database to a hobby API?',
                a: 'Run API Maker on your computer or on a small server, and take the database its installer gives you, or put your own connection string in the secret. Everything, the API, the database and Redis, fits on one server with 1 GB of memory to start.',
            },
            {
                q: 'How do I connect a database to a production API?',
                a: 'Keep the database on a private address and give the API a user of its own with few rights. Put the connection string in the encrypted secret, one for each environment. Set Max Pool Connections under the limit of the database, give each app its own API user and group, and put HTTPS in front.',
            },
            {
                q: 'How long does it take?',
                a: 'The quick start video does it in about ten minutes, once API Maker is installed. With a database which is already running, it is one form and one button.',
            },
            {
                q: 'Is it free?',
                a: 'Yes. API Maker is open source, under the Apache License 2.0, on your computer and on your servers.',
            },
        ],
        related: [
            AUTO,
            DATABASES_GUIDE,
            { label: 'Database Installer', path: '/database-installer', text: 'A database in Docker, with one click', icon: 'fa-box-open' },
            { label: 'Install API Maker', path: '/api-maker-one-click-install-options', text: 'The desktop app, npm or Docker', icon: 'fa-cloud-arrow-up' },
        ],
    },

    'how-to-draw-an-er-diagram-of-a-database': {
        path: '/guides/how-to-draw-an-er-diagram-of-a-database',
        name: 'ER diagram of a database',
        parent: PARENT,
        metaTitle: 'How to Draw an ER Diagram of a Database Automatically',
        metaDescription: 'Draw the ER diagram of a PostgreSQL, MySQL, MariaDB or MongoDB database from its tables, with real screens: relations on a click, export as PNG or SVG.',
        chip: CHIP,
        title: 'How to draw an ER diagram of a database',
        answer: 'Do not draw it : let a tool read the database and draw it for you. In API Maker you connect the database, save the schemas it writes '
            + 'from your tables, tick what you want to see and press Apply Selection. Each table is a box with its fields and types, each foreign key '
            + 'a line, and the picture exports as PNG or SVG. It is free and open source.',
        actions: [
            { label: 'Download Launchpad', icon: 'fa-download', path: '/download' },
            { label: 'ER diagram in the docs', icon: 'fa-book', url: `${DOCS}/logs/logs-and-dashboards.html#er-diagram` },
        ],
        sections: [
            {
                kind: 'walk',
                id: 'steps',
                nav: { label: 'Step by step', icon: 'fa-list-ol' },
                title: 'From your database',
                accent: 'to its ER diagram',
                film: screen('er-film', 'Moving picture : a database is ticked, its six tables are drawn with their relations, the orders are zoomed and their relations light up', {},
                    'Six tables of a small shop, drawn in a moment. ⌘ or Ctrl and the wheel zooms, a click lights the relations.'),
                steps: [
                    {
                        ...instanceStep(WALKS.postgres),
                        title: 'Connect your database',
                        text: 'Put its connection string in the default secret (Security → Secret Management), then add an instance and press Test Instance. PostgreSQL, MySQL, MariaDB and MongoDB go the same way.',
                        tip: undefined,
                    },
                    {
                        title: 'Save the schema of each table',
                        where: ['Development', 'Instance API (DB API)', 'Add/Edit Schema'],
                        text: 'Pick a table and press its schema button. API Maker has already written the schema from the columns, and a foreign key became a link. In MongoDB, which has no foreign keys, it guesses the links from the names of the fields. Check it, then save.',
                        screen: screen('postgres-schema', 'The schema API Maker wrote from the orders table, with the link to the customers', {
                            link: 'This link becomes a line of the diagram.',
                            save: 'Save it.',
                        }),
                        tip: 'A table is in the list of the diagram once its schema is saved.',
                    },
                    {
                        title: 'Tick what you want to see',
                        where: ['Development', 'ER Diagram'],
                        text: 'A whole database, or a few tables of it. Then press Apply Selection.',
                        screen: screen('er-diagram', 'The ER diagram of six tables of a shop, drawn by API Maker', {
                            arrange: 'Auto-Arrange puts the tables in order. Drag one to move it.',
                            table: 'A box for each table : its fields, their types and marks.',
                            export: 'Export it as PNG or SVG, for your documentation.',
                        }),
                    },
                    {
                        title: 'Click a table to follow its relations',
                        text: 'Its lines light up and say which field points to which. Escape puts them out again. ⌘ or Ctrl and the wheel zooms, and dragging moves the canvas.',
                        screen: screen('er-relations', 'The relations of the orders table lit up : to the customers and to the items of the order'),
                    },
                ],
            },
            {
                kind: 'table',
                id: 'signs',
                nav: { label: 'Read the signs', icon: 'fa-key' },
                title: 'How to read',
                accent: 'the diagram',
                rowTitle: 'Sign',
                columns: ['What it means'],
                rows: [
                    { label: 'Yellow field', values: ['The primary key. AI beside it : the number is given by itself'] },
                    { label: 'Blue field', values: ['A foreign key : it points to a row of another table'] },
                    { label: 'Red dot', values: ['The field is required'] },
                    { label: 'U', values: ['Its value is unique in the table'] },
                    { label: 'Orange field with a V', values: ['A virtual field, the way back : the orders of a customer. It is no column of the table'] },
                    { label: 'A line', values: ['A relation. The arrow stands at the row which is pointed to'] },
                ],
            },
            {
                kind: 'list',
                title: 'Good',
                accent: 'to know',
                items: [
                    'The diagram follows your schemas : change one, and the next drawing has it.',
                    'The same links also work in your APIs : related rows in one call, filters on related tables, and saving a row with those under it.',
                    'It reads PostgreSQL, MySQL, MariaDB and MongoDB, and SQL Server and Oracle in API Maker Enterprise.',
                ],
            },
        ],
        video: V_RELATIONS_AND_ER_DIAGRAM,
        faqs: [
            {
                q: 'How do I make an ER diagram from an existing database?',
                a: 'Connect the database to a tool which reads its tables. In API Maker : add the database, save the schemas it writes from the tables, open Development → ER Diagram, tick the database and press Apply Selection. Boxes, fields and lines are drawn for you.',
            },
            {
                q: 'Can I export the ER diagram?',
                a: 'Yes, as PNG or as SVG, from the Export menu of the diagram. An SVG stays sharp at any size and can be edited.',
            },
            {
                q: 'Do I need a diagram tool or a JavaScript library?',
                a: 'No. The ER diagram is a page of the admin panel of API Maker, which is free and open source.',
            },
            {
                q: 'Does it work with MongoDB?',
                a: 'Yes. API Maker writes the schema of a collection from its documents, and guesses that customer_id points to customers. You check the links and save them, and they are drawn like those of an SQL table.',
            },
            {
                q: 'How do I generate an ER diagram in Azure Data Studio?',
                a: 'Azure Data Studio is retired since 28 February 2026, and gets no updates any more. Microsoft moves its users to Visual Studio Code with the MSSQL extension. For PostgreSQL, MySQL, MariaDB and MongoDB, the ER diagram of API Maker draws the tables with the steps on this page.',
            },
            {
                q: 'My database has no foreign keys. Can it still draw relations?',
                a: 'Yes. A relation is two words in the schema of a field : the table and the column it points to. The database does not have to know it.',
            },
        ],
        sources: [
            { label: 'What is happening to Azure Data Studio, Microsoft', url: 'https://learn.microsoft.com/en-us/azure-data-studio/whats-happening-azure-data-studio' },
        ],
        related: [
            { label: 'Relations and the ER diagram', path: '/videos/relations-and-er-diagram', text: 'The video, with chapters and a transcript', icon: 'fa-circle-play' },
            { label: 'Deep populate', path: '/deep-populate', text: 'Related rows in one call', icon: 'fa-sitemap' },
            AUTO,
            DATABASES_GUIDE,
        ],
    },

    ...CHOOSING_PAGES,
};
