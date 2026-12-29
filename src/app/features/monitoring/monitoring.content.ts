import { MONITORING } from '../feature-diagram/scenes/monitoring.scene';
import { FeatureInfo } from '../feature-page/feature-page.types';
import { V_LOGGING } from '../../videos/data/videos/logging';
import { screen } from '../../shared/walk/screens';

/*
 * Monitoring and logs on one page : the calls a log profile keeps, and the state of the servers (the page of API Logging,
 * /logging-api, was merged into this one and redirects here). Analytics, which counts every call, is a card of /enterprise.
 */
export const MONITORING_PAGE: FeatureInfo = {
    slug: 'monitoring',
    name: 'API Logging and Monitoring',
    tagline: 'Every call you choose to log, found in a second, and the state of every server.',
    summary: 'API logging keeps a record of each call: who asked, for what, what came back and how long it took. In API Maker you tick '
        + 'the APIs to log, and the Log Explorer finds any call by time, text, status or duration, or shows new ones live. Your code '
        + 'adds lines of its own. The Servers page shows every server, its version, threads, sandboxes and connections.',
    metaTitle: 'API Logging: What to Log, and How to Find Any Call',
    metaDescription: 'API logging step by step, with real screens: what an API log keeps, what never to log, live request logs, and one failed call traced by its request id.',
    facts: [
        { icon: 'fa-list-check', label: 'Logs', value: 'The calls a log profile picks' },
        { icon: 'fa-magnifying-glass', label: 'Find by', value: 'Time, text, fields and duration' },
        { icon: 'fa-server', label: 'Servers', value: 'Version, threads, sandboxes, connections' },
        { icon: 'fa-file-export', label: 'Export', value: 'CSV or JSON' },
    ],
    scene: MONITORING,
    walk: {
        title: 'API logging,',
        accent: 'step by step',
        intro: 'A customer writes: "I could not pay." Here is how you find that one call among thousands. The shop, its calls and every screen are real, on API Maker 4.8.1.',
        film: screen('log-film', 'Moving picture: new calls arrive in the live tail of the Log Explorer, then only the failures are kept, and one of them is opened', {},
            'Calls arrive while you watch (Live tail). Then: only the failures, and one of them opened. Recorded in one go.'),
        steps: [
            {
                title: 'Choose what to log',
                where: ['Maintenance', 'Log Profile'],
                text: 'Nothing is logged until you tick it. Make a log profile and tick the APIs you want to look into: tables, custom APIs, system APIs, events, schedulers. It works from the next call on, on every server.',
                screen: screen('log-profile', 'A log profile of API Maker with two custom APIs ticked, one of them with its response', {
                    apis: 'Each ticked API writes one log for each call.',
                    response: 'Log Response keeps the answer too. It takes space, so tick it only where you need it.',
                    save: 'Save the profile.',
                }),
                tip: 'Leave the API of a sign-in out. A log keeps the request as it came, so the password in its body would be in the log.',
            },
            {
                title: 'Let your code say what it did',
                text: 'The log of a call holds the lines your code wrote during it. Write down what you will want to know later: what was asked, which way it went, and why.',
                code: [{
                    title: 'The checkout of the shop',
                    file: 'checkout.ts',
                    code: [
                        "import * as T from 'types';",
                        '',
                        'async function main(g: T.IAMGlobal) {',
                        '    const { product_id, quantity, payment } = g.req.body;',
                        '    g.logger.info(`Checkout : ${quantity} x product ${product_id}`);',
                        '',
                        '    const [product] = await g.sys.db.query<any>({',
                        "        instance: 'shop', database: 'app_db', collection: 'public.products', find: { id: product_id },",
                        '    });',
                        "    if (!product) throw [{ code: 404, message: 'No such product.' }];",
                        '',
                        '    if (product.stock < quantity) {',
                        '        g.logger.warn(`${product.name} : only ${product.stock} left`);',
                        '        throw [{ code: 400, message: `Only ${product.stock} left.` }];',
                        '    }',
                        "    if (payment === 'tok_declined') {",
                        "        g.logger.error('The bank refused the payment');",
                        "        throw [{ code: 400, message: 'Your card was refused.' }];",
                        '    }',
                        '    const total = (product.price_cents * quantity) / 100;',
                        '    g.logger.info(`Paid : ${total.toFixed(2)} USD`);',
                        '    return { product: product.name, total };',
                        '}',
                        'module.exports = main;',
                    ].join('\n'),
                }],
            },
            {
                title: 'See what happens, as it happens',
                where: ['Maintenance', 'Log Explorer'],
                text: 'The top says how the last minutes went. The filters on the left count themselves, so you see at once which API, status or caller stands out. Live tail shows each new call as it comes.',
                screen: screen('log-explorer', 'The Log Explorer of API Maker with the calls of the last 15 minutes, their failures, a chart and the filters', {
                    numbers: 'How many calls, how many failed, how slow.',
                    live: 'Live tail: new calls appear by themselves, every few seconds.',
                    filters: 'Click a value to keep only those calls.',
                    rows: 'One line for each call. The red ones failed, with their message.',
                }),
            },
            {
                title: 'Open the call',
                text: 'One click shows all of it: the error, the time, the caller, the request, the answer, and the lines of your code. Copy it as a cURL command, and you can send the same request again.',
                screen: screen('log-entry', 'One failed call in the Log Explorer: the error, the URL, the duration, the caller and the request id', {
                    error: 'What the caller was told.',
                    tabs: 'The request, the answer, and what your code wrote.',
                    facts: 'When, how long, which user, which server, from where.',
                    curl: 'The same request, as a command.',
                }),
            },
            {
                title: 'Give each request an id of your own',
                text: 'Your app can name each request. API Maker takes the name, sends it back, and keeps it in the log. Show it in your error message, and "I could not pay" becomes one search.',
                code: [{
                    title: 'The id goes there and back',
                    file: 'terminal',
                    code: [
                        'curl -i -X POST "$AM/api/custom-api/admin/shop/checkout" \\',
                        '  -H "x-am-authorization: $TOKEN" \\',
                        '  -H "x-am-request-id: app-7f3a" \\',
                        '  -H "Content-Type: application/json" \\',
                        '  -d \'{ "product_id": 1, "quantity": 1, "payment": "tok_declined" }\'',
                        '',
                        'HTTP/1.1 400 Bad Request',
                        'x-am-request-id: app-7f3a',
                        '',
                        '{ "success": false, "statusCode": 400, "errors": [ { "code": 400, "message": "Your card was refused." } ] }',
                    ].join('\n'),
                    note: 'Then search for app-7f3a in the Log Explorer: one call, with its console output. Without an id of yours, API Maker makes one.',
                }],
            },
        ],
    },
    tables: [
        {
            title: 'What an API log',
            accent: 'keeps',
            intro: 'One log is one call. This is what API Maker writes down for it.',
            rowTitle: 'Part',
            columns: ['What it holds', 'What it answers'],
            rows: [
                { label: 'When', values: ['The time, and the duration in milliseconds', 'Since when is it slow? What came just before?'] },
                { label: 'What was asked', values: ['Method, URL, query parameters, headers, body', 'Was the request itself wrong?'] },
                { label: 'What came back', values: ['Status, errors, rows and size, and the answer when you ticked it', 'What did the caller see?'] },
                { label: 'Who asked', values: ['API user, address, user agent', 'One caller, or everyone? The app, or the web page?'] },
                { label: 'Where', values: ['Which server answered, and whether from the cache', 'Is it one server alone?'] },
                { label: 'What your code did', values: ['Every line your code wrote with g.logger', 'Which way did it go, and why?'] },
                { label: 'Which request', values: ['The request id', 'Which other logs belong to it?'] },
            ],
        },
        {
            title: 'What to log,',
            accent: 'and what never',
            intro: 'Logs are read by many eyes and kept for long. OWASP, a foundation for the security of software, lists what does not belong in them.',
            rowTitle: 'Data',
            columns: ['In the log?', 'How, in API Maker'],
            rows: [
                { label: 'Errors, refusals, slow calls', values: ['Yes, always', 'Tick the API. The status, the errors and the duration are kept'] },
                { label: 'Who did it', values: ['Yes, as an id', 'The API user is kept. Add the id of the person with g.logger'] },
                { label: 'Passwords', values: ['Never', 'Leave sign-in and sign-up APIs out of every log profile'] },
                { label: 'Tokens', values: ['Never where others read them', 'The headers of a call are kept, its token too. Only people of the admin panel can open them, so give that sign-in to few'] },
                { label: 'Card numbers, health data', values: ['Never', 'Leave the APIs which take them out of every log profile'] },
                { label: 'Answers of the API', values: ['Only while you look for something', 'Log Response, for one API'] },
            ],
            note: 'After the OWASP Logging Cheat Sheet, read on 28 December 2026: access tokens, passwords, keys and card data are to be removed, masked or encrypted.',
        },
    ],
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
        'A log keeps the request as it came, body and headers included. Do not tick the API of a sign-in: its log would hold the password.',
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
            q: 'How do I see API request logs in real time?',
            a: 'Tick the APIs in a log profile, open Maintenance → Log Explorer and press Live tail. New calls appear at the top by themselves, every five seconds, '
                + 'and the filters keep working.',
        },
        {
            q: 'What is the difference between API logging and API monitoring?',
            a: 'A log answers "what happened in this call?", one call at a time. Monitoring answers "how is it going?": how many calls, how many fail, how long they '
                + 'take. The Log Explorer shows both for the calls you log: numbers and a chart at the top, the calls below.',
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
