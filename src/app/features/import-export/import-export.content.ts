import { IMPORT_EXPORT } from '../feature-diagram/scenes/import-export.scene';
import { FeatureInfo } from '../feature-page/feature-page.types';
import { V_IMPORT_EXPORT } from '../../videos/data/videos/import-export';
import { V_AUTOMATIC_BACKUP } from '../../videos/data/videos/automatic-backup';

export const IMPORT_EXPORT_PAGE: FeatureInfo = {
    slug: 'import-export',
    name: 'Import & Export',
    tagline: 'Copy a table, a database or a whole instance anywhere, and choose what each table becomes before it goes in.',
    summary: 'Export from the admin panel with the database\'s own program, mongodump, pg_dump, mysqldump, SqlPackage or Data Pump, in '
        + 'the version which suits its server. The file describes every table it holds, so an import first sets it beside the database '
        + 'it goes into: you see what is new, what changed and what is there only now, and choose, table by table.',
    metaTitle: 'Database Import & Export with a Comparison First – API Maker',
    metaDescription: 'Export and import MongoDB, PostgreSQL, MySQL, MariaDB, SQL Server and Oracle. Compare with the live database, then replace, merge or keep each table.',
    facts: [
        { icon: 'fa-database', label: 'Databases', value: 'MongoDB, PostgreSQL, MySQL, MariaDB, SQL Server, Oracle' },
        { icon: 'fa-toolbox', label: 'Programs', value: 'Their own, the most compatible version' },
        { icon: 'fa-code-compare', label: 'Before an import', value: 'Compared with the database of now' },
        { icon: 'fa-list-check', label: 'After it', value: 'Every table counted' },
    ],
    scene: IMPORT_EXPORT,
    points: [
        {
            icon: 'fa-toolbox',
            title: 'The right program, by itself',
            text: 'pg_dump of the major version of the server, the 8.4 client for MySQL 8, mariadb-dump of the line of the server: '
                + 'installed from the publisher the first time a server needs it, checked against its checksum. Or choose one version. '
                + 'Sandbox Settings shows the version each tool runs now, found on the server by itself.',
        },
        {
            icon: 'fa-file-zipper',
            title: 'A file which describes itself',
            text: 'One .zip with the files of the program, a manifest with every table, its rows, columns and indexes, the SHA-256 of '
                + 'each entry, and a README which says how to restore it by hand.',
        },
        {
            icon: 'fa-code-compare',
            title: 'See before it changes',
            text: 'Each table of the file beside the table there now: new, changed with the difference of its rows, columns and indexes, '
                + 'the same, or there now only.',
        },
        {
            icon: 'fa-list-check',
            title: 'Choose each table',
            text: 'Replace a table, merge the rows it lacks, keep it, or remove one the file does not have. What removes rows asks for '
                + 'the name of the database first, and every table is counted after.',
        },
        {
            icon: 'fa-cloud-arrow-up',
            title: 'Gigabytes, both ways',
            text: 'A download is a link of 15 minutes the browser follows itself. A file you send goes in pieces of 4 MB, a piece which '
                + 'fails sent again, up to 64 GB. An export can also go to a storage of S3.',
        },
        {
            icon: 'fa-feather',
            title: 'Gently, if you like',
            text: 'A job can run at the least priority of the server: its programs take what the APIs leave. Two jobs run at a time on '
                + 'each server, the others wait in turn.',
        },
    ],
    snippets: [
        {
            title: 'What an export holds',
            file: 'shop_pg-shop-20261031-012233.zip',
            lang: 'text',
            code: [
                'shop_pg-shop-20261031-012233.zip',
                '├── manifest.json   the database, its version, the program, every table : rows, columns, indexes',
                '├── README.txt      how to restore it by hand : pg_restore --dbname=… shop.dump',
                '└── shop.dump       the file of pg_dump, in its own format',
            ].join('\n'),
        },
    ],
    useCase: {
        title: 'Staging with the data of production',
        text: 'A developer exports production, imports it into staging and sees what differs: the orders changed, the items are new, '
            + 'a table of a test is there only now. The orders are merged, the items made, the test table kept: staging has the data '
            + 'of production without losing its own.',
    },
    limits: [
        'A file goes into an instance of the same kind: MongoDB into MongoDB, PostgreSQL into PostgreSQL. MySQL and MariaDB read each other\'s scripts.',
        'A script of SQL of PostgreSQL goes in whole: export a dump of pg_dump to choose its tables.',
        'The download link opens without signing in for 15 minutes: share it only with who may read the data.',
    ],
    supabase: {
        text: 'To bring a whole Supabase project, use its own command: it moves the tables, the policies, the users and the functions '
            + 'together. This page copies tables and databases after that.',
        path: '/supabase-alternative/migrate',
        label: 'Move a Supabase project',
    },
    faqs: [
        {
            q: 'Can I restore a file by hand, without API Maker?',
            a: 'Yes. The file holds what the database\'s own program wrote, and its README says the command which restores it.',
        },
        {
            q: 'Which version of pg_dump or mysqldump runs?',
            a: 'The one most compatible with the server of the database, unless an admin chose a version on Sandbox Settings. A server '
                + 'which lacks it installs it from the publisher, checked against the checksum. The tab Import & Export Tools of Sandbox '
                + 'Settings shows the version each tool runs now on the server, and the export dialog shows it once its job is done.',
        },
        {
            q: 'Does an import change a table I did not choose?',
            a: 'No. Table by table, only the tables you replace, merge or remove change; the others stay as they are.',
        },
    ],
    docs: [
        { label: 'Import & Export', url: 'https://docs.apimaker.dev/v4/docs/features/import-export.html' },
        { label: 'Automatic Backup', url: 'https://docs.apimaker.dev/v4/docs/features/automatic-backups.html' },
    ],
    videos: [V_IMPORT_EXPORT, V_AUTOMATIC_BACKUP],
    related: ['automatic-backups', 'database-migrations', 'multi-tenant'],
};
