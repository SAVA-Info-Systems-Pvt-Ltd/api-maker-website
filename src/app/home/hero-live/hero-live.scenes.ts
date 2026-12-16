/**
 * The story told by the live diagram of the home hero : web, mobile, IoT and partner apps call API Maker,
 * its gateway checks every request, the one process serves it on a thread per CPU core, from Redis, the sandbox
 * of your code or one of 8 database types. Each scene puts one strength in the spotlight while the traffic keeps
 * flowing.
 *
 * Every number and claim comes from the product, keep them in sync :
 * - Databases : MongoDB, PostgreSQL, MySQL, SQL Server, Oracle, MariaDB, TiDB, Percona XtraDB, ~30 generated
 *   APIs per table (get all, get by id, query, aggregate, count, distinct, stream, master save...).
 * - Scale : API Maker is one process with as many threads as the server has cores, no worker
 *   processes. Req/s of the benchmark section of this page : capacity() of shared/benchmark.ts, get all on MongoDB
 *   on the Linode servers with shared CPU (1, 2, 4 and 8 vCPUs) of the docs benchmarks.
 * - Cache : responses cached in Redis, reset when the table is written through API Maker, `x-am-data-source: cache` header.
 * - Sandbox : custom code runs in Docker containers of its account and language, apart from the process.
 *   A server has one sandbox by default, for the whole process : none per thread. More start only under load,
 *   up to the sandbox count of the account.
 * - Self-healing : a sandbox whose code runs past its time limit takes no new code and is replaced, the run is
 *   answered with an error and every other request is served. A sandbox is also renewed when its image changes
 *   (new packages, another version of its runtime), once no request is inside, so no request fails. systemd starts
 *   the process again if it stops.
 * - Deploy : Git pull is deployment, DEV / QA / UAT / PROD branches, each pull applied in one transaction.
 * - Security : JWT, role and field level access, SSO, encrypted secrets, API logs ; the security report finds a leak and
 *   fixes it in one click (/api-security-report).
 * - Caddy receives every request first : it holds the TLS certificates and serves HTTPS and WSS, API Maker has
 *   no TLS of its own. systemd runs API Maker, starts it at boot and again if its process stops.
 */

import { capacity } from '../../shared/benchmark';

export interface HeroLiveScene {
    label: string;    // step button
    icon: string;     // Font Awesome icon of the step button
    title: string;    // caption
    text: string;     // caption
    duration: number; // seconds
    stillAt: number;  // with reduced motion : the moment of the scene shown as a still frame
}

export const HERO_LIVE_SCENES: HeroLiveScene[] = [
    {
        label: 'Databases',
        icon: 'fa-database',
        title: '8 databases, one API layer.',
        text: 'Connect MongoDB, PostgreSQL, MySQL, SQL Server, Oracle, MariaDB, TiDB or Percona and get ~30 ready APIs for every table.',
        duration: 6,
        stillAt: 5,
    },
    {
        label: 'Scale',
        icon: 'fa-microchip',
        title: 'Every CPU core serves traffic.',
        text: `One process, a thread per core: ${capacity(1).toLocaleString('en-US')} req/s on 1 core, ${capacity(8).toLocaleString('en-US')} req/s on 8 cores in our Linode benchmark.`,
        duration: 6,
        stillAt: 5.2,
    },
    {
        label: 'Cache',
        icon: 'fa-bolt',
        title: 'Repeat reads skip the database.',
        text: 'Switch caching on and repeat reads come from Redis. Every write through API Maker resets the cache of its table.',
        duration: 5.5,
        stillAt: 5,
    },
    {
        label: 'Self-healing',
        icon: 'fa-heart-pulse',
        title: 'A stuck part is replaced.',
        text: 'systemd restarts API Maker if it stops, a sandbox whose code hangs is replaced, and sandboxes are renewed without failing requests.',
        duration: 6,
        stillAt: 1,
    },
    {
        label: 'Deploy',
        icon: 'fa-code-branch',
        title: 'Git pull is deployment.',
        text: 'Promote changes from DEV to QA, UAT and PROD with Git. Each pull is applied in one transaction, all or nothing.',
        duration: 5.5,
        stillAt: 3.9,
    },
    {
        label: 'Security',
        icon: 'fa-shield-halved',
        title: 'Every API locked. Every line checked.',
        text: 'A token and a group for every call, before any code runs. The security report reads your code, shows where data could leak and fixes many leaks in one click.',
        duration: 5.5,
        stillAt: 2.9,
    },
];
