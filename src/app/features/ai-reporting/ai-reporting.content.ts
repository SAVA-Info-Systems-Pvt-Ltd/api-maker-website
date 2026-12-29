import { AI_REPORTING } from '../feature-diagram/scenes/ai-reporting.scene';
import { FeatureInfo } from '../feature-page/feature-page.types';
import { V_ANALYTICS_AND_MONITORING } from '../../videos/data/videos/analytics-and-monitoring';
import { V_HEALTH_CHECK_AI_REPORTING } from '../../videos/data/videos/health-check-ai-reporting';
import { screen } from '../../shared/walk/screens';

export const AI_REPORTING_PAGE: FeatureInfo = {
    slug: 'ai-reporting',
    name: 'Health Check AI Reporting',
    tagline: 'The numbers of every API, and the security of every package, checked on your schedule, explained by the AI model you choose, and mailed when you want to be told.',
    summary: 'Analytics already counts every call, error and millisecond of your APIs and servers. A System Health Report reads '
        + 'them on its schedule, runs checks with your thresholds, and asks OpenAI, Claude, Gemini, Grok, Mistral or DeepSeek, '
        + 'with your own key, to say what needs attention and how to fix it. A Vulnerability Report checks the packages of your '
        + 'sandboxes and of the server, and mails you only when something changed. Every mail says the tokens and the cost of its run.',
    metaTitle: 'AI Health Reports for Your APIs, by Email – API Maker',
    metaDescription: 'Scheduled AI health checks of your APIs and packages: error rates, p95 latency and new advisories with their fixes, mailed on problems or changes.',
    facts: [
        { icon: 'fa-wand-magic-sparkles', label: 'AI providers', value: 'OpenAI, Anthropic Claude, Google Gemini, xAI Grok, Mistral AI, DeepSeek' },
        { icon: 'fa-bell', label: 'Mails', value: 'Every time, on problems, only critical ones, or when vulnerabilities change' },
        { icon: 'fa-shield-halved', label: 'Report types', value: 'System Health Report, Vulnerability Report' },
        { icon: 'fa-lock', label: 'Keys', value: 'Sealed on the server with AES-256-GCM, never in git' },
        { icon: 'fa-coins', label: 'Cost', value: 'Tokens and cost estimated before a run, logged after it' },
    ],
    scene: AI_REPORTING,
    walk: {
        title: 'Your first report,',
        accent: 'step by step',
        intro: 'We made the payment API of our test shop fail on purpose, now and then, and asked for a report. Every number on these screens is from that run.',
        steps: [
            {
                title: 'Say when you want to hear from it',
                where: ['Maintenance', 'Health Check AI Reporting'],
                text: 'Four cards start the four usual reports: every morning, only when something is wrong, only when it is critical, or when a package gets vulnerable. Pick one. Each setting can be changed.',
                screen: screen('ai-report-start', 'The start page of Health Check AI Reporting with four cards: a daily summary, when something is wrong, critical problems, vulnerable packages', {}),
            },
            {
                title: 'Say what a problem is',
                text: 'The tab Checks has the limits. More than 2 % failed calls is a warning, more than 10 % is critical. An API which fails more than one call in ten is named. Change a number, or turn a check off.',
                screen: screen('ai-report-checks', 'The checks of a report with their limits: failed calls, slow calls, server errors, traffic which fell, memory and disk', {}),
                tip: 'Start with the limits as they are. If a report comes too often, raise the limit it names. Do not turn the report off.',
            },
            {
                title: 'Look at it before it runs',
                text: 'Preview runs the report now and sends nothing. In our shop it said "Pay fails 12.18 % of its calls": 19 of 156. It took 134 milliseconds, and no AI model was asked.',
                screen: screen('ai-report-preview', 'The preview of a report: Needs a look, 4 problems, 935 calls, an error rate of 2.03 % and the API Pay which fails 12.18 % of its calls', {
                    verdict: 'The answer first: fine, needs a look, or critical.',
                    numbers: 'The calls of the time you chose, beside the time before.',
                    problems: 'The API which fails, by name, with its numbers.',
                }),
            },
            {
                title: 'Let AI explain it',
                where: ['Maintenance', 'AI Integration'],
                text: 'With the key of a provider, the model reads the same numbers and checks, and writes what they mean and what to do first. Tell it what it can not know, such as which team owns an API. The dialog says what a run costs before you save.',
                tip: 'No key? The report works without AI: you get the verdict, the numbers and the problems.',
            },
        ],
    },
    points: [
        {
            icon: 'fa-key',
            title: 'Your keys, your providers',
            text: 'Set up OpenAI, Claude, Gemini, Grok, Mistral or DeepSeek in AI Integration, test a key in one click, and pick the '
                + 'model. Keys are sealed on the server, never sent back to a browser, and stay out of git and exports.',
        },
        {
            icon: 'fa-stethoscope',
            title: 'Checks before AI',
            text: 'Error rates, p95, failing and slow APIs, server errors, traffic that fell or jumped, servers short of memory or '
                + 'disk. Each check has your threshold. They decide the verdict and cost no token.',
        },
        {
            icon: 'fa-envelope-open-text',
            title: 'Told when you want',
            text: 'A daily summary, a mail only when something is wrong, or only for critical problems. The same problems are not '
                + 'told twice within the minutes you choose, and one mail can say when they are gone.',
        },
        {
            icon: 'fa-shield-halved',
            title: 'Vulnerability Reports',
            text: 'A second type of report checks the packages of your sandboxes, in every language, and the crates of the server. '
                + 'It mails you only when something changed: a package becomes vulnerable, an advisory is added, a fix is out. AI says '
                + 'what to update first, and to which version. You choose what each severity means.',
        },
        {
            icon: 'fa-sliders',
            title: 'The report you need',
            text: 'Choose the window, the parts of the numbers it holds, how many APIs each list has, the tone, the language, and '
                + 'the prompt: the one of API Maker, your instructions after it, or your own with placeholders.',
        },
        {
            icon: 'fa-coins',
            title: 'Cost known before it runs',
            text: 'The editor estimates the tokens of a run and its cost at the prices of the model, and the cost of a month of the '
                + 'schedule. Every mail ends with what its run cost.',
        },
        {
            icon: 'fa-list',
            title: 'Every call logged',
            text: 'Every run in the History, every call to a provider in the AI calls, filtered by period, provider, purpose, status '
                + 'and key. Token usage by day, model, purpose and report.',
        },
        {
            icon: 'fa-users',
            title: 'Root user and admins',
            text: 'The root user reports on every admin; each admin on its own account. The root user may share its keys with '
                + 'admins, with a number of tokens a month for each.',
        },
        {
            icon: 'fa-chart-line',
            title: 'An AI Report on Analytics',
            text: 'The Analytics page has an AI Report button: the time range on screen, explained in a window, sent by mail or '
                + 'turned into a scheduled report in one click.',
        },
    ],
    snippets: [
        {
            title: 'Instructions added to the prompt of API Maker',
            file: 'instructions.txt',
            lang: 'text',
            code: [
                'Mention the payment APIs first.',
                'Compare with the targets of our SLA: 99.9 % success, p95 under 800 ms.',
                'Say which team owns each API: /orders is the shop team, /pay the payments team.',
            ].join('\n'),
            note: 'Added after the prompt of API Maker; the numbers of the report always come after them.',
        },
        {
            title: 'What a report estimates before it runs',
            file: 'estimate',
            lang: 'text',
            code: '≈ 3.4k tokens in · up to 8k out · $0.0013 to $0.02 a run · 720 runs a month at most · $0.94 to $12.19',
            note: 'The month is the most it could cost: a report which mails on problems asks the model only when a check finds one.',
        },
    ],
    useCase: {
        title: 'The payment gateway at 3 a.m., and a new advisory at 8',
        text: 'At 03:10 POST /pay starts failing 12 % of its calls. The hourly report sees the error rate pass its threshold, asks '
            + 'the model, and mails the team: payments fail more than usual, here are the calls, check the key of the gateway. '
            + 'Nobody had to watch a dashboard, and the run cost a fraction of a cent. At 08:00 the Vulnerability Report finds a new '
            + 'high advisory of lodash, the only change since yesterday, and mails it with the version to move to.',
    },
    limits: [
        'The analysis is as good as the model: a larger model writes a deeper one and costs more tokens.',
        'Mails go out through Outgoing Email (SMTP): the server of the root user, or a server of the admin\'s own. Until one is set up, reports still run: read them in the History.',
        'The numbers come from Analytics: what it does not collect, a report can not see.',
    ],
    supabase: {
        text: 'An app from Supabase keeps its calls, and the APIs you add to its backend are watched like any other: their errors and '
            + 'their latency go into the same report.',
        path: '/supabase-alternative',
        label: 'API Maker for Supabase apps',
    },
    faqs: [
        {
            q: 'What is an AI report?',
            a: 'A report which a program writes from your data, with the help of a language model. The numbers come from your '
                + 'own systems, and the model turns them into sentences: what is wrong, since when, and what to do first. In API Maker '
                + 'the checks are plain rules, so whether there is a problem is never decided by the model.',
        },
        {
            q: 'Can I trust the numbers of an AI report?',
            a: 'Here the numbers are not written by AI. Analytics counts every call, rules compare the counts with your limits, '
                + 'and the mail shows both. The words of the model stand beside them, so you can check each sentence.',
        },
        {
            q: 'Which AI providers work?',
            a: 'OpenAI, Anthropic Claude, Google Gemini, xAI Grok, Mistral AI and DeepSeek, with your own keys. A gateway or a proxy '
                + 'of your company which speaks the same API works too, and any model id your key reaches.',
        },
        {
            q: 'Does a report send our data to the AI provider?',
            a: 'Only the numbers of Analytics a report holds: calls, errors, latencies, paths of APIs, servers. You choose its parts. '
                + 'Rows of your databases are never sent, and a report with AI turned off sends nothing to any provider.',
        },
        {
            q: 'How much does it cost?',
            a: 'A report reads a few thousand tokens and writes a few hundred words. The editor shows the estimate at the prices of '
                + 'the model before you save, every mail says what its run cost, and a run with nothing to send asks no model.',
        },
        {
            q: 'Can admins use the keys of the root user?',
            a: 'When the root user shares them: with every admin or the ones it chooses, the providers it chooses, and a number of '
                + 'tokens a month for each. An admin\'s own key always comes first.',
        },
        {
            q: 'Will a Vulnerability Report mail me every day?',
            a: 'Not by default. It mails when something changed since its last mail: a new vulnerable package, a new advisory, '
                + 'another severity or a new fix. Choose Every time it runs to get the full list on every run, even when nothing changed.',
        },
        {
            q: 'Can I write my own prompt?',
            a: 'Yes. Keep the prompt of API Maker, add your instructions after it, or write your own with placeholders like {data}, '
                + '{checks} and {verdict} in double braces. A prompt without the data gets the data after it.',
        },
    ],
    docs: [
        { label: 'Health Check AI Reporting', url: 'https://docs.apimaker.dev/v4/docs/features/ai-reporting.html' },
        { label: 'Vulnerability Report', url: 'https://docs.apimaker.dev/v4/docs/features/ai-reporting.html#vulnerability-report' },
        { label: 'AI Integration', url: 'https://docs.apimaker.dev/v4/docs/features/ai-integration.html' },
        { label: 'Logs and dashboards', url: 'https://docs.apimaker.dev/v4/docs/logs/logs-and-dashboards.html' },
    ],
    videos: [V_HEALTH_CHECK_AI_REPORTING, V_ANALYTICS_AND_MONITORING],
    related: ['monitoring', 'automatic-backups', 'secrets-management'],
};
