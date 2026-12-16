import { GIT_DEPLOYMENT } from '../feature-diagram/scenes/git-deployment.scene';
import { FeatureInfo } from '../feature-page/feature-page.types';
import { V_DEVELOPER_ACCOUNTS } from '../../videos/data/videos/developer-accounts';
import { V_ENGINE_WEBHOOKS } from '../../videos/data/videos/engine-webhooks';
import { V_GIT_INTEGRATION } from '../../videos/data/videos/git-integration';
import { V_VS_CODE_LOCAL_CLIENT } from '../../videos/data/videos/vs-code-local-client';

export const GIT_DEPLOYMENT_PAGE: FeatureInfo = {
    slug: 'git-deployment',
    name: 'Git Deployment',
    tagline: 'Branches, commits and pull requests for everything you build in API Maker. A Git pull is the deployment.',
    summary: 'Connect a Git repository and API Maker writes your project into it: APIs, schemas, settings, hooks, events, tests '
        + 'and migrations, as files. Work on a branch, review a pull request, then pull the branch on the server of an environment. '
        + 'The pull is applied all at once, or not at all.',
    metaTitle: 'Git Integration and Deployment by Git Pull – API Maker',
    metaDescription: 'Version your API Maker project in Git with branches, commits and pull requests. Deploy with a git pull in '
        + 'one transaction; secrets never go to Git.',
    facts: [
        { icon: 'fa-code-branch', label: 'Repository', value: 'Any Git host: GitHub, GitLab, Bitbucket…' },
        { icon: 'fa-download', label: 'Deploy with', value: 'Git pull, from the panel or a hook' },
        { icon: 'fa-rotate-left', label: 'Failed pull', value: 'Changes nothing' },
        { icon: 'fa-user-secret', label: 'Secrets', value: 'Never in Git' },
    ],
    scene: GIT_DEPLOYMENT,
    points: [
        {
            icon: 'fa-folder-tree',
            title: 'Your project as files',
            text: 'Custom APIs, schemas, settings, hooks, groups, events, schedulers, test cases, utility classes and more are files '
                + 'in the repository, easy to review.',
        },
        {
            icon: 'fa-clock-rotate-left',
            title: 'History of every item',
            text: 'See the versions of one custom API or schema in Git and bring an older one back.',
        },
        {
            icon: 'fa-rocket',
            title: 'Upgrade API Maker too',
            text: 'Deploy a new API Maker version from the panel: every server of the cluster installs it, with live progress, and '
                + 'keeps its .env.',
        },
        {
            icon: 'fa-plug',
            title: 'Upgrade from your pipeline',
            text: 'A webhook installs a version of the engine with one call, and goes back when it can not start. It stays on your '
                + 'server : it is not part of git commits, pulls or pushes.',
        },
    ],
    useCase: {
        title: 'DEV, QA, UAT, PROD',
        text: 'Each environment has its server and its branch. A developer builds on feature_1, opens a pull request into QA, and '
            + 'the QA server pulls it. The same review and pull promote it to UAT and then to production, where the pending migration '
            + 'scripts run on the way.',
    },
    videos: [V_GIT_INTEGRATION, V_VS_CODE_LOCAL_CLIENT, V_ENGINE_WEBHOOKS, V_DEVELOPER_ACCOUNTS],
    limits: [
        'Secrets stay on each server. Set the secret of every environment on its own server.',
        'Data is not in Git. Use migration scripts to change the structure or seed data of each environment.',
    ],
    supabase: {
        text: 'A moved project keeps its repository: the api_maker folder sits beside supabase/, and your migrations stay the SQL files '
            + 'they are.',
        path: '/supabase-alternative/local-development',
        label: 'The Supabase CLI on API Maker',
    },
    faqs: [
        {
            q: 'What happens after a pull commits?',
            a: 'Pending migration scripts run, every cache is reset and the sandboxes of the account are renewed, so the next request '
                + 'runs the new code.',
        },
        {
            q: 'Can two pulls run at the same time?',
            a: 'No. A cluster wide lock keeps the pulls of an account one after another.',
        },
        {
            q: 'Can I see the progress of a pull?',
            a: 'Yes. The panel shows each stage as it happens: cloning, writing, committing, migrations and cache reset.',
        },
    ],
    docs: [
        { label: 'Git feature', url: 'https://docs.apimaker.dev/v4/docs/Git/git.html' },
        { label: 'Deploy API Maker', url: 'https://docs.apimaker.dev/v4/docs/features/deploy-api-maker.html' },
    ],
    related: ['developer-tools', 'database-migrations', 'inbuilt-testing'],
};
