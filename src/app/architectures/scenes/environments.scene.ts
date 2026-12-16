import { DiagramEngine } from '../diagram/diagram.engine';
import { capacity, rpsText } from '../../shared/benchmark';
import { SceneDef } from '../diagram/diagram.types';
import { caddy, formatRps } from './scene-kit';

/*
 * Environments with Git : developers push from API Maker Launchpad, and every environment pulls its branch.
 * DEV, QA and UAT have a server and data of their own. PROD runs two servers behind Caddy, which balances
 * the load and holds the certificates : one pull, and a cluster event through Redis updates the other one.
 *
 *   Developers ── Git repository                          Users
 *                    │                                      │ HTTPS
 *      DEV        QA        UAT           PROD : Caddy, prod 1, prod 2, database, Redis
 */

const OLD = 'v2.4';
const NEW = 'v2.5';
const ENVS: [string, string][] = [['amDev', 'dbDev'], ['amQa', 'dbQa'], ['amUat', 'dbUat']];

function spawn(e: DiagramEngine): void {
    if (!e.up('lb')) return;
    const cached = e.chance(0.3);
    e.send(['users', 'lb', () => e.pick(['amP1', 'amP2']), cached ? 'redisProd' : 'dbProd'], { back: cached ? 'cache' : 'res' });
}

// Automated tests of QA and UAT, and developers trying their work on DEV
function spawnTests(e: DiagramEngine): void {
    const [server, db] = ENVS[Math.floor(e.rnd() * ENVS.length)];
    if (e.mode === 'test' || e.chance(0.3)) e.send([server, db], { size: 0.8 });
}

// A git pull on a server : the new version is applied at once, then `then` runs
function pull(e: DiagramEngine, server: string, env: string, version: string, then?: () => void): void {
    e.send(['git', server], {
        tone: 'sync',
        back: null,
        onEnd: () => {
            e.setRole(server, version);
            e.pulse(server, 'ok');
            e.log(`${env} · git pull · ${version} live, one transaction`, 'ok');
            then?.();
        },
    });
}

// PROD : the pull lands on prod 1, a cluster event through Redis makes prod 2 reload
function pullProd(e: DiagramEngine, version: string): void {
    pull(e, 'amP1', 'PROD · prod 1', version, () => {
        e.send(['amP1', 'redisProd', 'amP2'], {
            tone: 'sync',
            back: null,
            onEnd: () => {
                e.setRole('amP2', version);
                e.pulse('amP2', 'ok');
                e.log(`PROD · cluster event · prod 2 reloaded · ${version} on every server`, 'ok');
            },
        });
    });
}

function push(e: DiagramEngine, text: string): void {
    e.send(['devs', 'git'], { tone: 'write', back: null });
    e.log(text, 'write');
}

function setAllVersions(e: DiagramEngine, version: string, ids: string[]): void {
    ids.forEach(id => e.setRole(id, version));
}

export const ENVIRONMENTS: SceneDef = {
    id: 'environments',
    aria: 'Diagram of API Maker environments with Git. Developers push their work from API Maker Launchpad to a Git repository. '
        + 'DEV, QA and UAT servers each pull their branch and have their own data. PROD runs two API Maker servers, run by systemd, '
        + 'behind Caddy, which takes the HTTPS calls of the users and balances them, with a shared database and Redis: a pull on '
        + 'one PROD server reaches the other through a cluster event.',
    nodes: [
        { id: 'devs', kind: 'client', label: 'Developers', icon: 'laptop', tone: 'write' },
        { id: 'git', kind: 'tile', label: 'Git repository', sub: 'DEV · QA · UAT · PROD', icon: 'git', tone: 'c', detail: 'any Git host' },
        { id: 'users', kind: 'client', label: 'Users', icon: 'users' },
        { id: 'amDev', kind: 'am', label: 'API Maker', threads: 2, role: OLD, sub: 'DEV branch', detail: 'Launchpad or a small VPS' },
        { id: 'dbDev', kind: 'store', label: 'DEV data', sub: 'PostgreSQL', logo: 'postgresql', detail: 'test data' },
        { id: 'amQa', kind: 'am', label: 'API Maker', threads: 2, role: OLD, sub: 'QA branch' },
        { id: 'dbQa', kind: 'store', label: 'QA data', sub: 'PostgreSQL', logo: 'postgresql' },
        { id: 'amUat', kind: 'am', label: 'API Maker', threads: 2, role: OLD, sub: 'UAT branch' },
        { id: 'dbUat', kind: 'store', label: 'UAT data', sub: 'PostgreSQL', logo: 'postgresql', detail: 'copy of production' },
        caddy('lb', 'TLS · load balancer', { detail: 'api.example.com' }),
        { id: 'amP1', kind: 'am', label: 'API Maker', threads: 4, role: OLD, sub: 'PROD branch' },
        { id: 'amP2', kind: 'am', label: 'API Maker', threads: 4, role: OLD, sub: 'PROD branch' },
        { id: 'dbProd', kind: 'store', label: 'PROD data', sub: 'PostgreSQL', logo: 'postgresql' },
        { id: 'redisProd', kind: 'store', label: 'Redis', sub: 'cache · events', logo: 'redis' },
    ],
    groups: [
        { id: 'dev', kind: 'vps', label: 'DEV', sub: '2 vCPU · 4 GB', tag: 'DEV', tone: 'a', members: ['amDev', 'dbDev'] },
        { id: 'qa', kind: 'vps', label: 'QA', sub: '2 vCPU · 4 GB', tag: 'QA', tone: 'b', members: ['amQa', 'dbQa'] },
        { id: 'uat', kind: 'vps', label: 'UAT', sub: '2 vCPU · 8 GB', tag: 'UAT', tone: 'c', members: ['amUat', 'dbUat'] },
        { id: 'prod1', kind: 'vps', label: 'prod 1', sub: '4 vCPU · 8 GB', members: ['amP1'] },
        { id: 'prod2', kind: 'vps', label: 'prod 2', sub: '4 vCPU · 8 GB', members: ['amP2'] },
        { id: 'proddata', kind: 'vps', label: 'PROD data', sub: '8 vCPU · 32 GB', members: ['dbProd', 'redisProd'] },
        { id: 'prod', kind: 'region', label: 'PROD', icon: 'rocket', tone: 'ok', members: ['lb', 'prod1', 'prod2', 'proddata'] },
    ],
    links: [
        ['devs', 'git'],
        ['git', 'amDev'],
        ['git', 'amQa'],
        ['git', 'amUat'],
        ['git', 'amP1', 'dashed'],
        ['amDev', 'dbDev'],
        ['amQa', 'dbQa'],
        ['amUat', 'dbUat'],
        ['users', 'lb', 'https'],
        ['lb', 'amP1'],
        ['lb', 'amP2'],
        ['amP1', 'dbProd'],
        ['amP1', 'redisProd'],
        ['amP2', 'dbProd'],
        ['amP2', 'redisProd'],
    ],
    layouts: {
        wide: {
            w: 1220,
            h: 500,
            at: {
                devs: [110, 40], git: [360, 40, 186], users: [960, 40],
                amDev: [140, 270], dbDev: [140, 420],
                amQa: [360, 270], dbQa: [360, 420],
                amUat: [580, 270], dbUat: [580, 420],
                lb: [960, 150, 176],
                amP1: [850, 270], amP2: [1070, 270],
                dbProd: [870, 420], redisProd: [1060, 420],
            },
            ports: { 'amP1>dbProd': [20, 0], 'amP2>redisProd': [-10, 0] },
        },
        tall: {
            w: 460,
            h: 1050,
            at: {
                devs: [62, 30], git: [230, 30, 186],
                amDev: [120, 170], dbDev: [120, 282],
                amQa: [340, 170], dbQa: [340, 282],
                amUat: [120, 440], dbUat: [120, 552],
                users: [335, 480],
                lb: [335, 690, 176],
                amP1: [125, 830], amP2: [335, 830],
                dbProd: [125, 970], redisProd: [335, 970],
            },
            lanes: { 'git>amUat': 350, 'git>amP1': 742, 'lb>amP1': 742 },
        },
    },
    traffic: [
        { rate: 2.4, spawn },
        { rate: 0.9, spawn: spawnTests },
    ],
    steps: [
        {
            label: 'Build',
            icon: 'fa-laptop-code',
            title: 'Build on your computer, push to Git.',
            text: 'Developers build APIs in API Maker Launchpad or on the DEV server, and push their work to Git for review.',
            detail: 'Each developer has an account of their own, with their own secrets, and builds APIs in API Maker Launchpad '
                + 'on their computer or on the DEV server. The definitions of the APIs are committed and pushed to your Git '
                + 'repository from the admin panel, and reviewed in a pull request like any other code.',
            duration: 6,
            stillAt: 3,
            focus: ['devs', 'git'],
            cues: [
                { at: 0.4, run: e => push(e, 'git push origin feature/checkout · 7 changes') },
                { at: 2.6, run: e => push(e, 'pull request feature/checkout → DEV · approved and merged') },
            ],
        },
        {
            label: 'DEV',
            icon: 'fa-code-branch',
            title: 'Git pull is the deployment.',
            text: 'The DEV server pulls the DEV branch. The changes go live as soon as the pull commits, applied all at once.',
            detail: 'On the DEV server, a git pull of the DEV branch applies the changes. API Maker writes them in a MongoDB '
                + 'transaction, so a pull is applied completely or not at all, and the new version is live as soon as it commits. '
                + 'No build, no pipeline, no restart.',
            duration: 5.5,
            stillAt: 2.2,
            mode: 'test',
            focus: ['git', 'dev'],
            cues: [{ at: 0.4, run: e => pull(e, 'amDev', 'DEV', NEW) }],
        },
        {
            label: 'QA & UAT',
            icon: 'fa-list-check',
            title: 'Promote through QA and UAT.',
            text: 'Merge DEV into QA, then QA into UAT: each server pulls its branch and runs the new version on its own data.',
            detail: 'Promoting a change is a merge from one branch to the next, reviewed in a pull request, then a pull on the '
                + 'server of that environment. QA runs the inbuilt tests of API Maker, UAT lets the business try the change, each '
                + 'on a server and data of its own.',
            duration: 7,
            stillAt: 5.2,
            mode: 'test',
            focus: ['git', 'qa', 'uat'],
            enter: e => e.setRole('amDev', NEW),
            cues: [
                { at: 0.4, run: e => pull(e, 'amQa', 'QA', NEW) },
                { at: 3, run: e => pull(e, 'amUat', 'UAT', NEW) },
            ],
        },
        {
            label: 'PROD',
            icon: 'fa-rocket',
            title: 'One pull updates every PROD server.',
            text: 'PROD pulls on one server. A cluster event through Redis makes the other server reload: v2.5 is live everywhere.',
            detail: 'Production runs on several servers. The pull happens once, on any of them: the new definitions land in the '
                + 'shared MongoDB, and a cluster event through Redis makes every server reload them and renew '
                + 'its sandboxes. Users do not see two versions for long.',
            duration: 7,
            stillAt: 4.6,
            focus: ['prod', 'git'],
            enter: e => setAllVersions(e, NEW, ['amDev', 'amQa', 'amUat']),
            cues: [{ at: 0.5, run: e => pullProd(e, NEW) }],
        },
        {
            label: 'Secrets',
            icon: 'fa-key',
            title: 'The same APIs, each environment its own data.',
            text: 'Connection strings live in the secrets of each environment. The same instance reads DEV data on DEV and production data on PROD.',
            detail: 'Connection strings, keys and settings that differ between environments live in secrets, one set per '
                + 'environment and one per developer. The same instance "shop" reads the DEV database on DEV and the production '
                + 'database on PROD. Values that travel in Git are encrypted with passDBEncryptDecrypt, the same on every '
                + 'environment of the project.',
            duration: 6.5,
            stillAt: 3.4,
            mode: 'test',
            focus: ['dbDev', 'dbQa', 'dbUat', 'dbProd'],
            enter: e => setAllVersions(e, NEW, ['amDev', 'amQa', 'amUat', 'amP1', 'amP2']),
            cues: [
                { at: 0.3, run: e => e.log('instance "shop" · secret of DEV → dev-db · of QA → qa-db · of PROD → prod-db', 'info') },
                ...[0.6, 2.4].map(at => ({
                    at,
                    run: (e: DiagramEngine) => ENVS.forEach(([server, db]) => e.send([server, db], { tone: 'sync', size: 0.9 })),
                })),
            ],
        },
        {
            label: 'Roll back',
            icon: 'fa-clock-rotate-left',
            title: 'Roll back in seconds.',
            text: 'v2.5 misbehaves on PROD: revert it in Git, pull again, and v2.4 is back on every server.',
            detail: 'Every item in API Maker has its Git history: compare two versions side by side and revert in one click, then '
                + 'commit and pull. Rolling back is the same 5-second pull as a deployment, on every server of the environment at '
                + 'once.',
            duration: 7.5,
            stillAt: 5.6,
            focus: ['prod', 'git', 'devs'],
            enter: e => setAllVersions(e, NEW, ['amDev', 'amQa', 'amUat', 'amP1', 'amP2']),
            cues: [
                { at: 0.3, run: e => {
                    e.toast('amP1', '500', 'bad');
                    e.log('PROD · POST /api/custom-api/shop/checkout · 500 since v2.5', 'bad');
                } },
                { at: 1.4, run: e => push(e, 'git revert 3f2a1c · checkout back to v2.4') },
                { at: 2.4, run: e => pullProd(e, OLD) },
            ],
        },
    ],
    metrics: [
        { label: 'Environments', unit: 'DEV · QA · UAT · PROD', initial: '4', value: () => '4' },
        { label: 'PROD version', unit: '', initial: OLD, value: e => e.role('amP1') },
        { label: 'PROD servers', unit: 'up', initial: '2/2', value: e => `${e.count(['amP1', 'amP2'])}/2` },
        { label: 'PROD capacity', unit: 'req/s', initial: rpsText(2 * capacity(4)), value: e => formatRps(e.capacity(['amP1', 'amP2'])) },
    ],
    legend: ['req', 'res', 'cache', ['write', 'Git push'], ['sync', 'Git pull and events']],
};
