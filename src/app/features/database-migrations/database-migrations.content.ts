import { DATABASE_MIGRATIONS } from '../feature-diagram/scenes/database-migrations.scene';
import { FeatureInfo } from '../feature-page/feature-page.types';
import { V_DATABASE_MIGRATIONS } from '../../videos/data/videos/database-migrations';

export const DATABASE_MIGRATIONS_PAGE: FeatureInfo = {
    slug: 'database-migrations',
    name: 'Database Migrations',
    tagline: 'Change the structure and data of every environment with scripts that run once, in order.',
    summary: 'Database migrations in API Maker are scripts in TypeScript, with g: they read table metadata, run SQL or MongoDB '
        + 'commands on any of your databases, and move data. Scripts go to Git with the rest of the project. After a deployment, '
        + 'the ones an environment has not run yet run one by one, in your order.',
    metaTitle: 'Database Migrations in TypeScript, Deployed with Git – API Maker',
    metaDescription: 'Database migration scripts in TypeScript for PostgreSQL, MySQL, MariaDB and MongoDB. They deploy with Git and run once, in order. Open source.',
    facts: [
        { icon: 'fa-code', label: 'Written in', value: 'TypeScript or JavaScript, with g' },
        { icon: 'fa-arrow-down-1-9', label: 'Order', value: 'A number per script' },
        { icon: 'fa-play', label: 'Runs', value: 'After a Git pull, or from the panel' },
        { icon: 'fa-check-double', label: 'Once', value: 'Recorded per account' },
    ],
    scene: DATABASE_MIGRATIONS,
    points: [
        {
            icon: 'fa-database',
            title: 'Any of your databases',
            text: 'getTableMeta reads the columns of a table, executeQuery runs SQL or a MongoDB command, and g.sys.db moves data with '
                + 'the usual APIs.',
        },
        {
            icon: 'fa-rotate-right',
            title: 'Failures come back',
            text: 'A script that fails is reported and not marked as done: it runs again the next time.',
        },
        {
            icon: 'fa-hand-pointer',
            title: 'Run on demand',
            text: 'The admin panel shows the scripts still pending, and you can run the ones you pick.',
        },
    ],
    snippets: [
        {
            title: 'Add a column only if it is missing',
            file: 'add-description.ts',
            code: [
                'import * as T from \'types\';',
                '',
                'async function main(g: T.IAMGlobal) {',
                '    const columns = await g.sys.system.getTableMeta({',
                '        instance: \'mysql8\', database: \'inventory\', table: \'order_transactions\',',
                '    });',
                '    if (columns.find(c => c.name === \'description\')) return \'already there\';',
                '',
                '    await g.sys.system.executeQuery({',
                '        instance: \'mysql8\',',
                '        query: \'ALTER TABLE `inventory`.`order_transactions` ADD COLUMN `description` varchar(255) NULL AFTER `qty`\',',
                '    });',
                '    return \'added\';',
                '}',
                'module.exports = main;',
            ].join('\n'),
        },
        {
            title: 'Indexes on MySQL and MongoDB, safe to run again',
            file: 'add-indexes.ts',
            code: [
                'import * as T from \'types\';',
                '',
                'async function main(g: T.IAMGlobal) {',
                '    return g.sys.system.createIndexes({',
                '        indexes: [',
                '            { instance: \'mysql8\', database: \'inventory\', table: \'orders\', fields: [{ name: \'customer_id\' }] },',
                '            { instance: \'mongodb\', database: \'inventory\', collection: \'products\', unique: true, fields: [{ name: \'sku\' }] },',
                '        ],',
                '    });',
                '}',
                'module.exports = main;',
            ].join('\n'),
            note: 'An index which exists already is left alone, so a second run changes nothing.',
        },
        {
            title: 'Run migrations from a CI pipeline',
            file: 'request',
            code: [
                'GET /api/sites/deploy/<user path>/<hook name>?token=<access token>&secret=<secret>&branch=main',
            ].join('\n'),
            note: 'A deployment hook pulls the branch and runs the scripts not yet run there. runMigrationScripts=false skips them.',
        },
    ],
    exampleTitle: { title: 'Database migration', accent: 'examples' },
    useCase: {
        title: 'A new column in every environment',
        text: 'A feature needs a description column. The developer writes the script next to the API that uses it, and when QA, '
            + 'UAT and production pull the branch, each server adds the column before the new code serves its first request.',
    },
    videos: [V_DATABASE_MIGRATIONS],
    limits: [
        'Make scripts safe to run twice: check before you change, as a failed script runs again.',
        'Scripts run on the database servers of the environment that pulls them. They do not undo themselves: write a new script to revert.',
    ],
    supabase: {
        text: 'The SQL files of supabase/migrations stay where they are, and the same commands run them with npx api-maker in front. '
            + 'These scripts are for the other databases and the code of your account.',
        path: '/supabase-alternative/local-development',
        label: 'Migrations with the Supabase CLI',
    },
    faqs: [
        {
            q: 'Which databases can a script change?',
            a: 'Any instance of the account: PostgreSQL, MySQL, MariaDB or MongoDB.',
        },
        {
            q: 'Can a CI pipeline run the migrations?',
            a: 'Yes. Call a deployment hook of your server after you push: it pulls the branch and runs the scripts which this '
                + 'environment has not run yet, in their order.',
        },
        {
            q: 'How long may a script run?',
            a: 'Each script has its own timeout, in minutes, set next to its order.',
        },
    ],
    docs: [
        { label: 'Database migration', url: 'https://docs.apimaker.dev/v4/docs/features/database-migration.html' },
        { label: 'Get table meta API', url: 'https://docs.apimaker.dev/v4/docs/apis-all/system-apis/system-generated-get-table-meta-api.html' },
        { label: 'Execute plain query API', url: 'https://docs.apimaker.dev/v4/docs/apis-all/system-apis/system-generated-execute-plain-query-api.html' },
        { label: 'Create indexes API', url: 'https://docs.apimaker.dev/v4/docs/apis-all/system-apis/system-generated-create-indexes-api.html' },
        { label: 'Deployment hooks', url: 'https://docs.apimaker.dev/v4/docs/Git/git.html#deployment-hooks' },
    ],
    related: ['git-deployment', 'inbuilt-testing', 'schema-validation'],
};
