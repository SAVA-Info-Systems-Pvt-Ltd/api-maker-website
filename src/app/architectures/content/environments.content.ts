import { ArchInfo } from '../architecture.types';
import { capacity, rpsText } from '../../shared/benchmark';
import { V_DATABASE_MIGRATIONS } from '../../videos/data/videos/database-migrations';
import { V_GIT_INTEGRATION } from '../../videos/data/videos/git-integration';
import { V_UPGRADE_EVERY_SERVER } from '../../videos/data/videos/upgrade-every-server';

export const ENVIRONMENTS_INFO: ArchInfo = {
    slug: 'environments',
    level: 2,
    name: 'Environments with Git',
    tagline: 'DEV, QA, UAT and PROD, each with its own servers and data. Git pull is the deployment.',
    summary: 'Developers build on API Maker Launchpad or on DEV and push to Git. Each environment pulls its branch and is live '
        + 'as soon as the pull commits, with its own secrets and data. PROD pulls once, and every PROD server follows.',
    icon: 'fa-code-branch',
    servers: '4+ environments',
    capacity: `${rpsText(2 * capacity(4))} req/s on PROD, 2 × 4 cores`,
    bestFor: ['Teams of developers', 'Regulated releases', 'Agencies delivering to clients', 'Any serious production'],
    metaTitle: 'API Maker Environments – DEV, QA, UAT, PROD and Git Deploys',
    metaDescription: 'Run DEV, QA, UAT and PROD of API Maker on their own servers and deploy with a git pull. Branches, secrets per environment and rollback.',
    traits: { scaleOut: true, noSpof: false, dataTier: true, nearUsers: false, multiCloud: false, isolation: false },
    benefits: [
        {
            icon: 'fa-bolt',
            title: 'One pull, all or nothing',
            text: 'A git pull is the whole deployment: no build, no pipeline, no restart. It applies completely or not at all.',
        },
        {
            icon: 'fa-code-pull-request',
            title: 'Reviewed like code',
            text: 'Every change goes through a pull request on GitHub, GitLab, Bitbucket or your own Git server before it moves on.',
        },
        {
            icon: 'fa-key',
            title: 'Each environment its own data',
            text: 'Secrets point the same APIs to the DEV, QA, UAT or production databases. Developers have secrets of their own.',
        },
        {
            icon: 'fa-server',
            title: 'Every PROD server at once',
            text: 'Pull on one PROD server and a cluster event through Redis makes every other server reload.',
        },
        {
            icon: 'fa-clock-rotate-left',
            title: 'Rollback in one click',
            text: 'Every item has its Git history. Revert, commit and pull: the previous version is back in seconds.',
        },
        {
            icon: 'fa-laptop-code',
            title: 'Develop anywhere',
            text: 'API Maker Launchpad brings the whole platform to the computer of each developer, on macOS, Windows or Linux.',
        },
    ],
    serverRoles: [
        {
            role: 'DEV and QA servers',
            count: '×1 each',
            icon: 'fa-flask',
            cpu: '2 vCPU',
            ram: '4 GB',
            disk: '40 GB SSD',
            runs: ['Caddy, API Maker under systemd, its MongoDB and Redis', 'Test data of the environment'],
            ports: ['443 and 80: Caddy, open to your team only'],
            note: 'DEV can also be API Maker Launchpad on each computer.',
        },
        {
            role: 'UAT server',
            count: '×1',
            icon: 'fa-user-check',
            cpu: '2 – 4 vCPU',
            ram: '8 GB',
            disk: '80 GB SSD',
            runs: ['Caddy, API Maker under systemd, its MongoDB and Redis', 'A copy of production data, masked if needed'],
            ports: ['443 and 80: Caddy, open to your testers only'],
        },
        {
            role: 'PROD',
            count: '2+ servers',
            icon: 'fa-rocket',
            cpu: '4 – 8 vCPU each',
            ram: '8 – 16 GB each',
            disk: '40 GB SSD each',
            runs: [
                'Caddy in front: HTTPS, WSS and load balancing',
                'API Maker on every server, same .env, run by systemd',
                'Shared MongoDB, Redis and your databases',
            ],
            ports: ['443 and 80: Caddy', '38246 (APIs and WebSockets) and 4626 (admin panel): from Caddy only'],
            note: 'See the Load-balanced API servers architecture for the details of PROD.',
        },
    ],
    snippets: [
        {
            title: 'A change from a feature branch to production',
            file: 'workflow',
            lang: 'text',
            code: [
                '# 1. In the admin panel of DEV or Launchpad: commit and push',
                'feature/checkout  → pull request → DEV     # then Pull on the DEV server',
                '',
                '# 2. Promote, one merge and one pull per environment',
                'DEV               → pull request → QA      # then Pull on the QA server',
                'QA                → pull request → UAT     # then Pull on the UAT server',
                'UAT               → pull request → PROD    # then Pull on any PROD server',
            ].join('\n'),
        },
        {
            title: 'The same on every server of every environment of the project',
            file: '.env',
            code: [
                'am__passJWT="***"              # tokens valid on every server',
                'am__passDBEncryptDecrypt="***" # decrypts values stored in Git and MongoDB',
                'am__passCommunication="***"    # admin panel ↔ backend',
            ].join('\n'),
            note: 'Keep these three values identical everywhere, or encrypted values in Git cannot be read.',
        },
    ],
    tradeoffs: [
        'More servers to run: at least one per environment. Small DEV and QA servers keep the cost low.',
        'UAT is only as useful as its data: refresh it from production, masked where needed.',
        'PROD pulls should be deliberate: protect the PROD branch and allow pulls to a few people only.',
    ],
    next: { slug: 'load-balanced', why: 'PROD needs more capacity or more servers: see how they share the traffic.' },
    videos: [V_GIT_INTEGRATION, V_DATABASE_MIGRATIONS, V_UPGRADE_EVERY_SERVER],
    faqs: [
        {
            q: 'Do I need a CI/CD pipeline?',
            a: 'No. A git pull on the server of an environment is the deployment. API Maker applies the pulled changes in a MongoDB '
                + 'transaction, so they are applied completely or not at all, and the new version is live as soon as it commits. A '
                + 'deployment hook URL can also trigger the pull, for example from a webhook of your Git host.',
        },
        {
            q: 'How does each environment reach its own database?',
            a: 'Connection strings live in secrets. Each environment has its own secrets, and each developer too, so the same '
                + 'instance and the same APIs read the DEV database on DEV and the production database on PROD.',
        },
        {
            q: 'Which Git hosts are supported?',
            a: 'Any Git repository: GitHub, GitLab, Bitbucket or your own Git server. The admin panel pulls, pushes, compares and '
                + 'reverts through it, and one repository can serve several admin users.',
        },
    ],
};
