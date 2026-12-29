import { FeatureInfo } from '../feature-page/feature-page.types';
import { INSTANT_FILM, installerSteps } from '../../topic-pages/rest-api.walk';
import { screen } from '../../shared/walk/screens';

// The steps are the ones of the topic pages, which write " : ". A feature page writes ": "
const STEPS: ReturnType<typeof installerSteps> = JSON.parse(JSON.stringify(installerSteps()).replaceAll(' : ', ': '));

export const DATABASE_INSTALLER_PAGE: FeatureInfo = {
    slug: 'database-installer',
    name: 'Database Installer',
    tagline: 'Install MongoDB, PostgreSQL, MySQL or MariaDB on your server in one click, with its instance, so its APIs work at once.',
    summary: 'Pick an engine and press one button. API Maker runs the database in Docker on the server you choose, finds a free '
        + 'port, makes a random password and a first database, and makes the instance too. Start, stop, restart, read the logs, '
        + 'copy the connection strings or remove a database from the same page. On servers of API Maker Launchpad, Launchpad '
        + 'manages them too.',
    metaTitle: 'Database Installer: PostgreSQL, MySQL, MongoDB in One Click',
    metaDescription: 'A database installer for PostgreSQL, MySQL, MariaDB and MongoDB in Docker: one click, a random password, sample data if you like, and REST APIs at once.',
    facts: [
        { icon: 'fa-database', label: 'Engines', value: 'MongoDB 7.0 to 8.3, PostgreSQL 14 to 18, MySQL 8.4 to 26.7, MariaDB 10.6 to 13.0' },
        { icon: 'fa-hand-pointer', label: 'Where', value: 'Deployment → Database Installer, and the New database button of Add Instance' },
        { icon: 'fa-wand-magic-sparkles', label: 'Filled in for you', value: 'A free name, a free port, a random password and a first database' },
        { icon: 'fa-key', label: 'Connection string', value: 'Kept in your default secret, never in the instance or your code' },
        { icon: 'fa-box', label: 'Needs', value: 'Docker on the server: the page says when a server has none' },
        { icon: 'fa-rocket', label: 'Launchpad', value: 'Its layout on servers and folders of Launchpad, which manages them too' },
    ],
    steps: [
        {
            icon: 'fa-database',
            title: 'Pick an engine',
            text: 'Open Database Installer, or press New database in Add Instance, and pick MongoDB, PostgreSQL, MySQL or MariaDB.',
        },
        {
            icon: 'fa-sliders',
            title: 'Check the values',
            text: 'The name, the version and the server come filled in. Advanced lets you change the port, the password or the first '
                + 'database.',
        },
        {
            icon: 'fa-download',
            title: 'Install',
            text: 'Press Install and create instance. The dialog follows each step: the image, the container, the start, the first '
                + 'database, the instance.',
        },
        {
            icon: 'fa-bolt',
            title: 'Use its APIs',
            text: 'The instance is ready: every table of the new database gets its APIs, like any other database.',
        },
    ],
    walk: {
        title: 'From one click',
        accent: 'to the first answer',
        intro: 'Installed for this page with API Maker 4.8.1. The APIs answered 8 seconds after the click, with the image of PostgreSQL already on the computer.',
        film: INSTANT_FILM,
        steps: [
            ...STEPS,
            {
                title: 'Look after it from one page',
                where: ['Deployment', 'Database Installer'],
                text: 'Every database you installed is listed with its state. Stop and start it, read its log, get its connection string for another tool, or remove it. Its data goes only when you say so.',
                screen: screen('installer-manage', 'The Database Installer page of API Maker with one running PostgreSQL and its buttons', {
                    engines: 'Install another one.',
                    state: 'Is it running, and since when?',
                    actions: 'Stop, restart, connection strings, log, remove.',
                }),
            },
        ],
    },
    points: [
        {
            icon: 'fa-hand-pointer',
            title: 'One click, with its instance',
            text: 'The database and its API Maker instance are made together. Until your account has an instance, Add Instance '
                + 'offers the four engines at its top.',
        },
        {
            icon: 'fa-wand-magic-sparkles',
            title: 'Nothing to fill',
            text: 'A name no other database has, the first free port, a password of 24 random letters and digits, and a first '
                + 'database: app_db.',
        },
        {
            icon: 'fa-key',
            title: 'The password stays in a secret',
            text: 'The connection string goes into a block of your default secret. The instance names that key, like any other.',
        },
        {
            icon: 'fa-screwdriver-wrench',
            title: 'Manage from one page',
            text: 'Start, stop, restart, read the logs, copy the connection strings, or remove a database, its data too if you choose.',
        },
        {
            icon: 'fa-clone',
            title: 'No duplicates',
            text: 'A database has one instance at most: Create instance again gives the same instance back, and a name that is taken '
                + 'is refused.',
        },
        {
            icon: 'fa-arrows-rotate',
            title: 'MongoDB, alone or as a replica set',
            text: 'MongoDB runs alone unless you say otherwise. One switch makes it a replica set of one member, for transactions and change streams.',
        },
        {
            icon: 'fa-rocket',
            title: 'Launchpad knows them',
            text: 'On a server or a folder of API Maker Launchpad, the databases follow its layout, and Launchpad takes them over with '
                + 'their data, port and password.',
        },
        {
            icon: 'fa-shield-halved',
            title: 'Private by default',
            text: 'A database answers its own server and the sandboxes of your code, nobody else.',
        },
    ],
    useCase: {
        title: 'A new project with no database yet',
        text: 'Meera signs in to a fresh server for a client. Add Instance shows the four engines at its top. She picks PostgreSQL '
            + 'and presses one button: a minute later the database runs in Docker, its password sits in the default secret, and the '
            + 'instance is there. She adds her first table and its APIs work at once.',
    },
    limits: [
        'The server needs Docker.',
        'For a production database with failover, use replicas or a managed database, and connect it as an instance.',
    ],
    supabase: {
        text: 'The move from Supabase makes its own copy of your database, in the PostgreSQL image your project already uses, with its '
            + 'extensions. This page installs other databases beside it.',
        path: '/supabase-alternative/migrate',
        label: 'How the move copies your database',
    },
    faqs: [
        {
            q: 'Which versions can I install?',
            a: 'MongoDB 7.0 to 8.3, PostgreSQL 14 to 18, MySQL 8.4 to 26.7 and MariaDB 10.6 to 13.0.',
        },
        {
            q: 'Where is the data kept?',
            a: 'In a Docker volume, or in a folder of the server on a server of Launchpad. It stays when the container goes, unless '
                + 'you choose to delete it.',
        },
        {
            q: 'Who can install databases?',
            a: 'The root user and admins. An admin sees and manages the databases of its own account; the root user sees every one.',
        },
        {
            q: 'Can I manage them from API Maker Launchpad?',
            a: 'Yes. They follow the layout of Launchpad, and Launchpad takes them over, on your computer and on your servers.',
        },
    ],
    docs: [
        { label: 'Database Installer', url: 'https://docs.apimaker.dev/v4/docs/features/database-installer.html' },
        { label: 'Put API Maker on a server', url: 'https://docs.apimaker.dev/v4/docs/getting-started/install-on-server.html' },
        { label: 'Secrets', url: 'https://docs.apimaker.dev/v4/docs/secrets/secrets.html' },
    ],
    related: ['auto-generated-apis-from-database', 'secrets-management', 'sqlite-store'],
};
