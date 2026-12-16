import { RATE_LIMITING } from '../feature-diagram/scenes/rate-limiting.scene';
import { FeatureInfo } from '../feature-page/feature-page.types';
import { V_RATE_LIMITING } from '../../videos/data/videos/rate-limiting';

export const RATE_LIMITING_PAGE: FeatureInfo = {
    slug: 'rate-limiting',
    name: 'Rate Limiting',
    tagline: 'Plans, quotas and blocks as rows of your own database, counted in memory, shared by every server.',
    summary: 'Say how often each caller may call your APIs: a free plan of 100 calls a day, a pro plan of 10 000, five exports an '
        + 'hour, a network blocked until tonight. The plans and the rules are rows of tables in your own database, so your billing '
        + 'system changes them at any moment. Each server counts in its memory, so no call waits, and the servers add their counts '
        + 'together in the Redis of the installation.',
    metaTitle: 'API Rate Limiting with Plans in Your Own Database – API Maker',
    metaDescription: 'Rate limit APIs per user, API user, tenant, header or IP, with plans in your own database: sliding window, 429 '
        + 'with Retry-After, one count across servers.',
    facts: [
        { icon: 'fa-table', label: 'Plans and rules', value: 'Rows of your own MongoDB, MySQL, MariaDB, PostgreSQL, SQL Server or Oracle' },
        { icon: 'fa-user-tag', label: 'Counted for', value: 'End user, API user, tenant, IP, header, field of the body' },
        { icon: 'fa-server', label: 'Across servers', value: 'Counts added together in Redis, several times a second' },
        { icon: 'fa-gauge-high', label: 'Cost', value: 'A lookup in memory per call : no round trip to Redis' },
    ],
    scene: RATE_LIMITING,
    points: [
        {
            icon: 'fa-database',
            title: 'Controlled by your database',
            text: 'rate_limit_plans says what each plan allows, rate_limit_rules who is on which plan, blocked or allowed, until when. '
                + 'The Rate Limits page makes the tables in one click, and a row your billing app writes applies on the next call. '
                + 'One limit for everyone needs no table at all.',
        },
        {
            icon: 'fa-user-tag',
            title: 'The right caller',
            text: 'Count each end user, API user, tenant, address, header, query parameter or field of the body, or a mix of them. '
                + 'The plan comes from a rule, a column of your users, their groups or the default plan.',
        },
        {
            icon: 'fa-server',
            title: 'No wait, every server',
            text: 'Every limit of a call is checked and counted in the memory of the server: all or none, and no call waits for '
                + 'Redis. The servers add their counts together several times a second, so a caller who spreads its calls gets its '
                + 'limit on every server.',
        },
        {
            icon: 'fa-sliders',
            title: 'Three ways to count',
            text: 'A sliding window with no burst at the edge, a fixed window, or a token bucket (GCRA) for short bursts and a steady '
                + 'rate. A heavy API can count for more than one call.',
        },
        {
            icon: 'fa-reply',
            title: 'Answers your apps understand',
            text: 'RateLimit-Limit, -Remaining, -Reset and -Policy on every answer; 429 with Retry-After and the rule in words for one '
                + 'call too many; 403 for a blocked caller. A cache never keeps them.',
        },
        {
            icon: 'fa-code',
            title: 'Limits from your code',
            text: 'g.sys.system.rateLimit counts what your code names, an AI call or an export per customer, in all eight languages. '
                + 'The runner asks Redis itself, exact to the call, and Try it on the page shows why any call would pass or not.',
        },
    ],
    snippets: [
        {
            title: 'Two plans and a block, from your own SQL',
            file: 'plans.sql',
            lang: 'text',
            code: [
                "INSERT INTO rate_limit_plans (plan_name, apis, count_by, max_calls, window_seconds) VALUES",
                "    ('free', '*', 'authUser', 100, 86400),",
                "    ('free', 'custom/export*', 'authUser', 2, 3600),",
                "    ('pro', '*', 'tenant', 10000, 86400);",
                '',
                "INSERT INTO rate_limit_rules (match_type, match_value, action, plan_name, ends_at) VALUES",
                "    ('tenant', 'acme', 'plan', 'pro', '2026-12-01 00:00:00'),",
                "    ('ip', '198.51.100.0/24', 'block', NULL, '2026-11-01 18:00:00');",
            ].join('\n'),
            note: 'The same columns on every database. MongoDB needs no script: its collections are made by the first row.',
        },
        {
            title: 'One call too many',
            file: '429.http',
            lang: 'http',
            code: [
                'HTTP/1.1 429 Too Many Requests',
                'Retry-After: 2280',
                'RateLimit-Policy: 2;w=3600',
                'Cache-Control: no-store',
                '',
                '{ "success": false, "statusCode": 429, "errors": [{ "code": 429,',
                '  "message": "Too many calls : plan free allows 2 calls per hour for each end user. Try again in 2280 seconds.",',
                '  "rule": "plan free", "retryAfterSeconds": 2280 }] }',
            ].join('\n'),
        },
        {
            title: 'A limit of your own code',
            file: 'ask-ai.ts',
            lang: 'ts',
            code: [
                "import * as T from 'types';",
                '',
                'async function main(g: T.IAMGlobal) {',
                '    // Every run on every server counts in one place : the eleventh export of the day is answered 429.',
                '    const quota = await g.sys.system.rateLimit({',
                '        key: `export:${g.req.body.customer}`, maxCalls: 10, windowSeconds: 86400, throwIfLimited: true,',
                '    });',
                '    return { exportsLeftToday: quota.remaining };',
                '}',
                'module.exports = main;',
            ].join('\n'),
        },
    ],
    useCase: {
        title: 'A SaaS with plans',
        text: 'A shop platform sells a free plan and a pro plan. When a tenant pays, its billing webhook writes one row: tenant acme, '
            + 'plan pro, until the end of the month. Every server applies it on the next call, the exports stay at five an hour for '
            + 'everyone, and the usage table feeds the invoice of the month.',
    },
    limits: [
        'Limits by address count a whole office or mobile network as one caller: keep them loose, and count signed in callers by their user or tenant.',
        'Behind Cloudflare, turn on Behind Cloudflare in the deployment settings, and close the origin with a secret header or a tunnel.',
        'Calls fired at the very same moment at several servers can pass a few over the limit before the servers hear of each other: for a quota exact to the call, count it in code.',
        'Without Redis each server counts for itself: the limit then holds per server, and no caller is refused wrongly.',
    ],
    supabase: {
        text: 'A project moved from Supabase runs on your own server, with no plan to outgrow and no bill per request. Rate limits are '
            + 'for the callers of your own APIs: you set their plans.',
        path: '/supabase-alternative/pricing',
        label: 'What Supabase costs, line by line',
    },
    faqs: [
        {
            q: 'Do I need Cloudflare or another gateway?',
            a: 'No. API Maker counts every call itself. Behind Cloudflare it reads the real address of each caller, and a rate rule of '
                + 'Cloudflare can stop floods at the edge before they reach the server.',
        },
        {
            q: 'Does it slow my APIs down?',
            a: 'No. An account without rate limits pays nothing measurable: the check stops at its first two questions. With limits, '
                + 'a call is checked in the memory of the server, with no round trip to Redis: the plans, the rules and the counts are '
                + 'kept there, and the servers share their counts in the background.',
        },
        {
            q: 'Can my billing system change a plan?',
            a: 'Yes. The plans and the rules are rows of tables in your own database: an INSERT from your billing webhook, your back '
                + 'office or the Rate Limits page applies on the next call, on every server.',
        },
        {
            q: 'Can one API count for more than one call?',
            a: 'Yes. The settings of an API can give it a cost, limits of its own, or no limit at all, as a health check or the webhook '
                + 'of a partner need.',
        },
    ],
    docs: [
        { label: 'Rate limiting', url: 'https://docs.apimaker.dev/v4/docs/features/rate-limiting.html' },
        { label: 'Behind Cloudflare', url: 'https://docs.apimaker.dev/v4/docs/features/rate-limiting.html#behind-cloudflare' },
        { label: 'Limits from code', url: 'https://docs.apimaker.dev/v4/docs/features/rate-limiting.html#limits-from-code' },
    ],
    videos: [V_RATE_LIMITING],
    related: ['access-management', 'api-security-report', 'automatic-caching'],
};
