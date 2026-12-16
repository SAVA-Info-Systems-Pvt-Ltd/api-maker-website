import { FeatureInfo } from '../feature-page/feature-page.types';

export const SQLITE_STORE_PAGE: FeatureInfo = {
    slug: 'sqlite-store',
    name: 'SQLite Store',
    tagline: 'API Maker keeps its own data in SQLite, inside itself. No MongoDB to install, and less memory on a small server.',
    summary: 'API Maker keeps its own data in a store: accounts, schemas, code, settings, secrets and logs. The SQLite store runs '
        + 'inside API Maker, so there is no database to install and no memory to give to one. Every API, every page and every '
        + 'transaction works the same. MongoDB stays for several API Maker servers, and the data moves from one store to the other '
        + 'in one operation.',
    metaTitle: 'SQLite Store: API Maker Without MongoDB, for Small Servers',
    metaDescription: 'API Maker can keep its own data in SQLite inside the engine: no MongoDB to install, about 266 MB less memory, and a move to MongoDB later.',
    facts: [
        { icon: 'fa-database', label: 'Two stores', value: 'SQLite inside API Maker, or MongoDB for several servers' },
        { icon: 'fa-memory', label: 'Memory', value: 'Nothing beside API Maker; an almost empty MongoDB takes about 266 MB' },
        { icon: 'fa-server', label: 'Servers', value: 'SQLite: one API Maker server. MongoDB: one or more' },
        { icon: 'fa-equals', label: 'Same answers', value: 'Filters, updates, sorts and pipelines as MongoDB 8.0, tested case by case' },
        { icon: 'fa-arrows-rotate', label: 'Transactions', value: 'A git pull, a new account and other big saves are all or nothing' },
        { icon: 'fa-right-left', label: 'Move later', value: 'One operation of Launchpad, with a progress bar and a way back' },
    ],
    steps: [
        {
            icon: 'fa-list-check',
            title: 'Choose at install',
            text: 'Launchpad asks where API Maker keeps its data, and an install with npm or Docker uses SQLite by itself. Keep it: it is '
                + 'the choice we recommend.',
        },
        {
            icon: 'fa-file',
            title: 'A file, inside API Maker',
            text: 'The data is a file next to API Maker, and the logs have a file of their own, so a busy log never slows a save.',
        },
        {
            icon: 'fa-code',
            title: 'Work as before',
            text: 'Every page, every API and every feature works the same as on MongoDB. Your own databases are not touched.',
        },
        {
            icon: 'fa-right-left',
            title: 'Grow when you need',
            text: 'Before you add a second API Maker server, move the data to MongoDB: one operation, and the copy is checked.',
        },
    ],
    points: [
        {
            icon: 'fa-box-open',
            title: 'Nothing to install',
            text: 'No MongoDB container, no replica set, and no password to keep for it. The data is a file next to API Maker.',
        },
        {
            icon: 'fa-memory',
            title: 'More room on small servers',
            text: 'The memory MongoDB took is free for your APIs and sandboxes: about 266 MB, even when it is almost empty.',
        },
        {
            icon: 'fa-equals',
            title: 'The same answers',
            text: 'The store answers filters, updates, sorts and pipelines as MongoDB 8.0 does. It is tested against a real MongoDB, '
                + 'case by case.',
        },
        {
            icon: 'fa-shapes',
            title: 'The free shape of the data',
            text: 'Every document is kept whole. There is no table per field, and no migration of your data.',
        },
        {
            icon: 'fa-arrows-rotate',
            title: 'Transactions and indexes',
            text: 'Unique, TTL and partial indexes are kept and checked, and saves of many documents are all or nothing.',
        },
        {
            icon: 'fa-terminal',
            title: 'Commands of the store',
            text: 'api_maker_be store shows, copies, compares, backs up, checks and compacts the data, and reads and writes the '
                + 'layout of mongodump.',
        },
        {
            icon: 'fa-right-left',
            title: 'Move with a way back',
            text: 'Launchpad stops API Maker, copies the data, checks the copy and starts it again on the new store. If a step fails, '
                + 'API Maker starts again on the old one.',
        },
        {
            icon: 'fa-clock-rotate-left',
            title: 'Upgrades keep a copy',
            text: 'A newer API Maker upgrades the format of the file at its start, after a copy of it. Going back restores the copy.',
        },
    ],
    snippets: [
        {
            title: 'The store of a server, in its .env file',
            file: '.env',
            lang: 'bash',
            code: '# SQLite : a file. A relative path is relative to the folder of API Maker.\n'
                + 'am__dataStore=sqlite:data/api_maker.db\n\n'
                + '# Or MongoDB : a replica set, the database in the path.\n'
                + 'am__dataStore=mongodb://user:password@db-host:27017/api_maker?replicaSet=rs0',
            note: 'An installation made before keeps MongoDB, and works as it did.',
        },
    ],
    useCase: {
        title: 'One small server for a client',
        text: 'An agency runs each client on a server of 1 GB of memory. With the SQLite store, the server runs API Maker and '
            + 'Redis only, and the memory MongoDB took goes to the sandboxes. When one client grows and needs a second API Maker '
            + 'server behind a load balancer, its data moves to MongoDB in one operation.',
    },
    limits: [
        'SQLite is for one API Maker server. Several API Maker servers, a load balancer or automatic failover need MongoDB.',
        'A few pipeline stages and index kinds run only on MongoDB, such as $graphLookup, $vectorSearch and text indexes. API '
            + 'Maker\'s own pages never use them.',
        'This is API Maker\'s own data. Your databases, the instances, stay where they are.',
    ],
    supabase: {
        text: 'A project moved from Supabase needs no second database: the engine keeps its own data in a SQLite file of the '
            + 'api_maker folder, and your tables, policies and users stay in PostgreSQL.',
        path: '/supabase-alternative/self-hosted',
        label: 'What a moved project runs on',
    },
    faqs: [
        {
            q: 'Do I still need MongoDB?',
            a: 'Not for one API Maker server. You need it for several API Maker servers, for API Maker\'s data on a server of its own '
                + 'or on Atlas, or for automatic failover.',
        },
        {
            q: 'Does my installation of today change?',
            a: 'No. It keeps MongoDB and works as it did. Launchpad moves its data to SQLite when you choose.',
        },
        {
            q: 'Are my own tables in it?',
            a: 'No. The store holds API Maker\'s own data: accounts, schemas, code, settings, secrets and logs. Your databases stay '
                + 'where they are.',
        },
        {
            q: 'How do I back it up?',
            a: 'api_maker_be store backup copies the file while API Maker runs and gives its SHA-256. Launchpad keeps a copy before each '
                + 'upgrade too.',
        },
    ],
    docs: [
        { label: 'Where API Maker keeps its data', url: 'https://docs.apimaker.dev/v4/docs/features/where-api-maker-keeps-its-data.html' },
        { label: 'API Maker configuration', url: 'https://docs.apimaker.dev/v4/docs/am-resources/api-maker-configurations.html' },
        { label: 'Put API Maker on a server', url: 'https://docs.apimaker.dev/v4/docs/getting-started/install-on-server.html' },
    ],
    related: ['automatic-caching', 'database-installer', 'monitoring'],
};
