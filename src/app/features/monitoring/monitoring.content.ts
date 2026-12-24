import { MONITORING } from '../feature-diagram/scenes/monitoring.scene';
import { FeatureInfo } from '../feature-page/feature-page.types';
import { V_LOGGING } from '../../videos/data/videos/logging';

/*
 * Monitoring and logs on one page : the calls a log profile keeps, and the state of the servers (the page of API Logging,
 * /logging-api, was merged into this one and redirects here). Analytics, which counts every call, is a card of /enterprise.
 */
export const MONITORING_PAGE: FeatureInfo = {
    slug: 'monitoring',
    name: 'Monitoring and Logs',
    tagline: 'Every call you choose to log, easy to find, and the state of every server.',
    summary: 'A log profile picks the calls to log, with their request, response and console output, and the log explorer finds any '
        + 'of them: by time, by text, by field or by duration. The Servers page shows every server of the installation, its version, '
        + 'threads, sandboxes and connections, and the output of its process is there to read.',
    metaTitle: 'API Logging and Monitoring: Search Every Call – API Maker',
    metaDescription: 'Open source API logging: choose the calls to log, find them by time, text and duration, follow them live, export CSV or JSON, and see every server.',
    facts: [
        { icon: 'fa-list-check', label: 'Logs', value: 'The calls a log profile picks' },
        { icon: 'fa-magnifying-glass', label: 'Find by', value: 'Time, text, fields and duration' },
        { icon: 'fa-server', label: 'Servers', value: 'Version, threads, sandboxes, connections' },
        { icon: 'fa-file-export', label: 'Export', value: 'CSV or JSON' },
    ],
    scene: MONITORING,
    points: [
        {
            icon: 'fa-file-lines',
            title: 'Log what you choose',
            text: 'A log profile picks the APIs, events, schedulers and WebSocket events to log. Each call keeps its body, headers, '
                + 'console output, errors, status and time, and its response when you ask for it.',
        },
        {
            icon: 'fa-magnifying-glass',
            title: 'Find any call',
            text: 'Filter by time, text, fields and duration, sort by the slowest calls, follow new logs live, and export the list '
                + 'as CSV or JSON.',
        },
        {
            icon: 'fa-server',
            title: 'Every server on one page',
            text: 'The version, the threads, the sandboxes, the machine and the connections of each server, its process logs to read or '
                + 'download, and the keys of Redis to browse.',
        },
        {
            icon: 'fa-gauge-high',
            title: 'Never in the way',
            text: 'The response goes out first. Logs are written in batches to a log database of their own, cleaned every day.',
        },
    ],
    useCase: {
        title: 'A slow API after a release',
        text: 'After a deployment, users say one page is slow. The log explorer, sorted by duration, shows the slow calls of the last '
            + 'hour, with their request, their console output and the server which answered.',
    },
    videos: [V_LOGGING],
    limits: [
        'When the log database falls behind and 10,000 logs are waiting, the oldest waiting logs are dropped instead of slowing '
            + 'down the APIs.',
        'Keeping responses in logs uses space: turn it on only for the APIs where you need it.',
    ],
    supabase: {
        text: 'A project moved from Supabase has its own pages in the same panel: its Auth users, its buckets, its functions and their '
            + 'logs. Log profiles are for API Maker\'s own APIs.',
        path: '/supabase-alternative/studio',
        label: 'The admin panel of a moved project',
    },
    faqs: [
        {
            q: 'What is an API log?',
            a: 'The record of one call to an API: when it came, who sent it, what was asked, what was answered, and how long it took. With '
                + 'the logs of your APIs you find out why one call failed, days after it did.',
        },
        {
            q: 'What should an API log keep?',
            a: 'The time, the path and method, the status, the duration, the caller, the error and the output of your code. Keep bodies only '
                + 'where you need them, and never passwords. In API Maker a log profile decides it for each API.',
        },
        {
            q: 'Does logging slow down the APIs?',
            a: 'No. A call is logged after its response, and the logs are written in batches.',
        },
        {
            q: 'Can I switch logging off?',
            a: 'Yes. logs.enableLogs turns it off for the server.',
        },
        {
            q: 'Where are the logs stored?',
            a: 'In the log database of API Maker: a SQLite file of its own, or MongoDB. A daily job keeps the logs under maxLogsCount.',
        },
    ],
    docs: [
        { label: 'Logs and dashboards', url: 'https://docs.apimaker.dev/v4/docs/logs/logs-and-dashboards.html' },
        { label: 'Log profiles', url: 'https://docs.apimaker.dev/v4/docs/logs/logs-and-dashboards.html#log-profiles' },
        { label: 'API Maker configuration', url: 'https://docs.apimaker.dev/v4/docs/am-resources/api-maker-configurations.html' },
    ],
    related: ['inbuilt-testing', 'developer-tools', 'automatic-caching'],
};
