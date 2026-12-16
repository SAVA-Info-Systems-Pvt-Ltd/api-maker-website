import { SCHEDULE } from '../feature-diagram/scenes/schedule.scene';
import { FeatureInfo } from '../feature-page/feature-page.types';
import { V_SCHEDULERS } from '../../videos/data/videos/schedulers';
import { V_SCHEDULERS_EVERY_SERVER_AND_LOCKS } from '../../videos/data/videos/schedulers-every-server-and-locks';

export const SCHEDULE_PAGE: FeatureInfo = {
    slug: 'schedule',
    name: 'Schedulers',
    tagline: 'Run your code on a timetable, once per cluster or on every server at once, without a cron server.',
    summary: 'API Maker has an API scheduler built in. A scheduler is a TypeScript function plus one or more intervals: every few '
        + 'seconds, every day at midnight, or your own cron. With several servers, each scheduler belongs to one of them, held with a '
        + 'key in Redis, so every run happens once. If that server goes down, another one takes over. Or it runs on every server at '
        + 'the same moment, once on each or once in every runner, and the runs share the work with locks.',
    metaTitle: 'API Scheduler: Cron Jobs in TypeScript – API Maker',
    metaDescription: 'Open source API scheduler: run TypeScript on intervals or cron in any time zone, once per cluster or on every server, with locks and run logs.',
    facts: [
        { icon: 'fa-clock', label: 'Intervals', value: 'Presets or cron with seconds' },
        { icon: 'fa-earth-asia', label: 'Time zone', value: 'Per interval' },
        { icon: 'fa-lock', label: 'Runs', value: 'Once per cluster, or on every server' },
        { icon: 'fa-stopwatch', label: 'Time limit', value: 'Per scheduler, in minutes' },
    ],
    scene: SCHEDULE,
    points: [
        {
            icon: 'fa-list',
            title: 'Presets for the usual',
            text: 'Every 1, 5, 10, 15 or 30 seconds, every few minutes or hours, every day, working days, every month or every year.',
        },
        {
            icon: 'fa-heart-pulse',
            title: 'Failover built in',
            text: 'A server which stops hands its schedulers to the others within a second. When it dies, they move within about '
                + 'twenty seconds, when its hold runs out.',
        },
        {
            icon: 'fa-network-wired',
            title: 'Every server, every runner',
            text: 'Run a scheduler on every server at once, once on each or once in each of its runners: as many runs as the '
                + 'servers have processor cores. g.req.scheduler tells each run its share of the work.',
        },
        {
            icon: 'fa-key',
            title: 'Locks for parallel work',
            text: 'g.sys.system.getLock gives an item to one run of all the servers. The agent of each runner talks to Redis '
                + 'itself, and a waiting run gets the lock the moment it is given back.',
        },
        {
            icon: 'fa-database',
            title: 'Everything g offers',
            text: 'Query and update any database, call external APIs, emit events and use your utility classes, like in a custom API.',
        },
    ],
    snippets: [
        {
            title: 'Every night: close carts left open for a day',
            file: 'scheduler.ts',
            code: [
                'import * as T from \'types\';',
                '',
                'async function main(g: T.IAMGlobal) {',
                '    const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);',
                '    const result = await g.sys.db.updateMany({',
                '        instance: \'mongodb\', database: \'shop\', collection: \'carts\',',
                '        find: { status: \'open\', updatedAt: { $lt: dayAgo } },',
                '        updateData: { status: \'expired\' },',
                '    });',
                '    g.logger.log(`${result.updatedRowsCount} carts expired`);',
                '}',
                'module.exports = main;',
            ].join('\n'),
            note: 'Interval: every day, at midnight, Asia/Kolkata. Press Ctrl + S and it is scheduled.',
        },
        {
            title: 'Every 15 minutes: copy the prices of a supplier',
            file: 'scheduler.ts',
            code: [
                'import * as T from \'types\';',
                '',
                'async function main(g: T.IAMGlobal) {',
                '    const answer = await g.sys.system.callExternalApi({',
                '        url: \'https://api.example.com/prices\',',
                '        retry: 3,',
                '        timeout: 10000,',
                '    });',
                '    if (!answer.ok) {',
                '        g.logger.log(`The supplier answered ${answer.statusCode}`);',
                '        return;',
                '    }',
                '    for (const item of answer.body) {',
                '        await g.sys.db.updateById({',
                '            instance: \'mongodb\', database: \'shop\', collection: \'products\',',
                '            id: item.productId, updateData: { price: item.price },',
                '        });',
                '    }',
                '}',
                'module.exports = main;',
            ].join('\n'),
            note: 'Interval: every 15 minutes. The call is tried three more times before the run gives up.',
        },
        {
            title: 'Every runner of every server: pack the paid orders together',
            file: 'scheduler.ts',
            code: [
                'import * as T from \'types\';',
                '',
                'async function main(g: T.IAMGlobal) {',
                '    const { worker, workers } = g.req.scheduler;',
                '    const orders = await g.sys.db.query({ instance: \'mysql_8\', database: \'shop\', collection: \'orders\', find: { status: \'paid\' } });',
                '    for (const order of orders.filter(order => order.id % workers === worker)) {',
                '        const lock = await g.sys.system.getLock({ name: `order-${order.id}`, ttlSeconds: 120 });',
                '        if (!lock.acquired) continue;',
                '        try {',
                '            await g.sys.db.updateById({ instance: \'mysql_8\', database: \'shop\', collection: \'orders\', id: order.id, updateData: { status: \'packed\' } });',
                '        } finally {',
                '            await g.sys.system.releaseLock(lock);',
                '        }',
                '    }',
                '}',
                'module.exports = main;',
            ].join('\n'),
            note: 'Runs on: Every server, once per runner. Each run takes its share, and the lock of each order.',
        },
    ],
    useCase: {
        title: 'Nightly jobs without extra infrastructure',
        text: 'Expire old carts, send a daily sales report by email, sync prices from a supplier API every 15 minutes. Each one is a '
            + 'scheduler in API Maker, versioned with the rest of your project and deployed with it. Emails go out through the API of '
            + 'your mail service.',
    },
    exampleTitle: { title: 'Scheduler', accent: 'examples' },
    videos: [V_SCHEDULERS, V_SCHEDULERS_EVERY_SERVER_AND_LOCKS],
    limits: [
        'Schedulers of developer accounts never run in the background. Developers run them by hand from API Maker.',
        'A run that passes schedulerTimeoutInMinutes (10 minutes when you set none) is stopped. Raise it for long jobs.',
    ],
    supabase: {
        text: 'The pg_cron jobs of your project stay in PostgreSQL and run as before. A scheduler runs code instead of SQL: TypeScript '
            + 'with your packages, a time zone per interval, and a log of each run.',
        path: '/supabase-alternative/cron',
        label: 'Supabase Cron on API Maker',
    },
    faqs: [
        {
            q: 'Can I pause a scheduler?',
            a: 'Yes. Switch the scheduler off, or switch off one of its intervals.',
        },
        {
            q: 'Where does it run?',
            a: 'In a sandbox of its account, on the server which holds it, or on the native process when you allow it.',
        },
        {
            q: 'Can every server run the same scheduler?',
            a: 'Yes. Set Runs on to Every server: each server runs it at every moment, once, or once in each of its runners. '
                + 'Locks (g.sys.system.getLock) make sure each item is done by one run only.',
        },
    ],
    docs: [
        { label: 'Schedulers', url: 'https://docs.apimaker.dev/v4/docs/apis-all/schedulers/user-created-schedulers-api.html' },
        { label: 'Run on every server', url: 'https://docs.apimaker.dev/v4/docs/apis-all/schedulers/user-created-schedulers-api.html#run-on-every-server' },
        { label: 'Locks', url: 'https://docs.apimaker.dev/v4/docs/features/locks.html' },
        { label: 'Call external APIs from code', url: 'https://docs.apimaker.dev/v4/examples/sys/system/callExternalApi.html' },
    ],
    related: ['events-management', 'custom-api', 'monitoring'],
};
