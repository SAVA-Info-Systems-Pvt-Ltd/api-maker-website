import { AUTOMATIC_BACKUPS } from '../feature-diagram/scenes/automatic-backups.scene';
import { FeatureInfo } from '../feature-page/feature-page.types';
import { V_AUTOMATIC_BACKUP } from '../../videos/data/videos/automatic-backup';
import { V_IMPORT_EXPORT } from '../../videos/data/videos/import-export';

export const AUTOMATIC_BACKUPS_PAGE: FeatureInfo = {
    slug: 'automatic-backups',
    name: 'Automatic Backup',
    tagline: 'Every database backed up on your schedule into S3, and back in one click, table by table.',
    summary: 'Plans back up a whole instance or a database of MongoDB, PostgreSQL, MySQL, MariaDB, SQL Server or Oracle into Amazon S3 or '
        + 'any store which speaks S3, at the moments you choose. The database\'s own program makes each backup at the least priority '
        + 'of the server, it is encrypted before it leaves, and your rules remove the old ones. A restore compares the backup with the '
        + 'database of now, and you choose what goes back.',
    metaTitle: 'Automatic Database Backup to S3, Restore by Table – API Maker',
    metaDescription: 'Encrypted backups of MongoDB, PostgreSQL, MySQL, MariaDB, SQL Server and Oracle to S3 or compatible storage, on a schedule. Restore one table.',
    facts: [
        { icon: 'fa-database', label: 'Databases', value: 'MongoDB, PostgreSQL, MySQL, MariaDB, SQL Server, Oracle' },
        { icon: 'fa-cloud', label: 'Stores', value: 'Amazon S3, Cloudflare R2, Backblaze B2, Wasabi, MinIO and more' },
        { icon: 'fa-lock', label: 'Encrypted', value: 'AES-256-GCM with the password of the plan' },
        { icon: 'fa-clock-rotate-left', label: 'Restore', value: 'Compared, then table by table' },
    ],
    scene: AUTOMATIC_BACKUPS,
    points: [
        {
            icon: 'fa-calendar-days',
            title: 'As many plans as you need',
            text: 'Every few hours, every day, some days of the week, once a month or any cron expression, each in its own time zone. '
                + 'The dialog says the next five moments as you write the schedule.',
        },
        {
            icon: 'fa-feather',
            title: 'Gentle on the server',
            text: 'The program of the backup runs at nice 19 and the idle class of I/O, and the upload can be capped: your APIs go first. '
                + 'The archive streams from the disk in parts of 8 MB, never whole in memory.',
        },
        {
            icon: 'fa-server',
            title: 'One backup per moment',
            text: 'Every server looks at the plans, and the first one which takes a moment runs it. A moment no server was there for is '
                + 'noted missed, never backed up late at an hour nobody chose.',
        },
        {
            icon: 'fa-broom',
            title: 'Kept by your rules',
            text: 'The newest few, every backup of some days, one a day, a week and a month: a year of backups in about 25 files. The '
                + 'newest backup always stays.',
        },
        {
            icon: 'fa-code-compare',
            title: 'Restore what you need',
            text: 'Back into its database, a new one beside it, or another instance. See what changed in each table, replace, merge, '
                + 'keep or remove it, and every table is counted after.',
        },
        {
            icon: 'fa-list',
            title: 'A log you own',
            text: 'Every backup and restore with its size, its time and its parts, kept where Analytics keeps its numbers, cleared when '
                + 'you like, and never part of git. A webhook can tell Slack, Teams or Discord when a backup fails.',
        },
    ],
    snippets: [
        {
            title: 'The least rights the keys of a storage need (AWS IAM)',
            file: 'backup-policy.json',
            code: [
                '{',
                '  "Version": "2012-10-17",',
                '  "Statement": [',
                '    { "Effect": "Allow", "Action": "s3:ListBucket", "Resource": "arn:aws:s3:::my-backups" },',
                '    {',
                '      "Effect": "Allow",',
                '      "Action": ["s3:PutObject", "s3:GetObject", "s3:DeleteObject", "s3:AbortMultipartUpload"],',
                '      "Resource": "arn:aws:s3:::my-backups/apimaker/production/*"',
                '    }',
                '  ]',
                '}',
            ].join('\n'),
            note: 'List the bucket, and write, read and remove the objects of its folder: what a backup, its rules and a restore do.',
        },
        {
            title: 'What a webhook is told when a backup fails',
            file: 'backup.failed.json',
            code: [
                '{',
                '  "text": "❌ Backup \'Shop nightly\' of shop_db failed on server1 : …",',
                '  "event": "backup.failed",',
                '  "plan": "Shop nightly", "instance": "shop_db", "database": "shop",',
                '  "status": "FAILED", "key": "", "bytes": 0, "error": "…",',
                '  "startedAt": 1793412000000, "finishedAt": 1793412065000, "server": "server1"',
                '}',
            ].join('\n'),
        },
    ],
    useCase: {
        title: 'The table someone emptied',
        text: 'A script of a release clears the orders of production by mistake. The admin opens the backup of 02:00, sees that only '
            + 'orders changed, merges the orders back and keeps every other table as it is: the orders of the morning stay, the ones '
            + 'of the night come back.',
    },
    limits: [
        'A backup is only as good as its last restore: restore one now and then into a new database, it touches nothing.',
        'Keep the password of an encrypted plan somewhere else too: a backup of another installation asks for it.',
        'Glacier and Deep Archive objects come back only after S3 restored them; take Glacier Instant Retrieval for backups you may need fast.',
    ],
    supabase: {
        text: 'On Supabase, point-in-time recovery is a paid extra, and self-hosted Supabase has no managed backups. Here the '
            + 'PostgreSQL of your project goes to your own S3, on your schedule.',
        path: '/supabase-alternative/pricing',
        label: 'What Supabase costs, line by line',
    },
    faqs: [
        {
            q: 'Which stores work?',
            a: 'Amazon S3, Cloudflare R2, Backblaze B2, Wasabi, DigitalOcean Spaces, Akamai (Linode) Object Storage, Scaleway, '
                + 'Google Cloud Storage with HMAC keys, MinIO, and any other store which speaks S3.',
        },
        {
            q: 'Can I restore a single table?',
            a: 'Yes. The restore compares the backup with the database of now and you choose what each table becomes: replace it, '
                + 'merge the rows it lacks, keep it, or remove a table the backup does not have.',
        },
        {
            q: 'Does a backup slow my APIs down?',
            a: 'The program of the backup runs at the least priority of the server and the upload can be capped, so the APIs go first. '
                + 'The backup takes a little longer on a busy server.',
        },
        {
            q: 'Can I open a backup without API Maker?',
            a: 'A backup which is not encrypted is the .zip of an export, with the file of the database\'s own program and a README '
                + 'which says how to restore it by hand. An encrypted one opens with API Maker, on any installation, with its password.',
        },
    ],
    docs: [
        { label: 'Automatic Backup', url: 'https://docs.apimaker.dev/v4/docs/features/automatic-backups.html' },
        { label: 'Import & Export', url: 'https://docs.apimaker.dev/v4/docs/features/import-export.html' },
    ],
    videos: [V_AUTOMATIC_BACKUP, V_IMPORT_EXPORT],
    related: ['import-export', 'monitoring', 'git-deployment'],
};
