import type { TopicBarPanel, TopicPage } from './topic-page.types';
import { PACKAGES } from '../shared/editions';
import { PDF_BENCHMARK } from '../shared/pdf-benchmark-data';
import { HTML_TO_PDF_BENCHMARK } from '../shared/datasets/html_to_pdf_benchmark';
import { INVOICE_API, INVOICE_API_SETTINGS } from './blog-html-to-pdf.code';

/*
 * /blog/html-to-pdf-nodejs-without-puppeteer : an invoice API with bloodpdf on API Maker, and nine PDF tools measured in one small box.
 * Every number comes from the run (shared/pdf-benchmark-data.ts), and the code is the code which ran (blog-html-to-pdf.code.ts) :
 * never type one of them here. Facts about the tools come from their own pages, in `sources`.
 */
const B = PDF_BENCHMARK;
const FILES = '/assets/blog/html-to-pdf';
const PATH = '/blog/html-to-pdf-nodejs-without-puppeteer';
const DOCS = 'https://docs.apimaker.dev/v4/docs';

const n = (value: number, digits = 0) => value.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: digits });
const ms = (value: number) => (value >= 1000 ? `${n(value / 1000, 1)} s` : `${n(value, value < 10 ? 1 : 0)} ms`);
const rate = (value: number) => n(value, value < 20 ? 1 : 0);
const fail = (what: string): never => { throw new Error(`blog-html-to-pdf.content.ts : no ${what}`); };
const tool = (id: string) => B.tools.find(item => item.id === id) ?? fail(id);
const load = (lines: number, connections: number) => B.api.loads.find(item => item.lines === lines && item.connections === connections) ?? fail(`load of ${lines} lines`);

const BLOOD = tool('bloodpdf');
const CHROME = tool('chromium');
const OTHERS = B.tools.filter(item => item !== BLOOD);
const NEXT = OTHERS[0];                         // the tools come sorted by speed
const API = load(8, 10);
const API_LONG = load(500, 10);
const CAP = Math.round(B.box.cap * 100);
const ANSWERS = B.api.loads.reduce((sum, item) => sum + item.answers, 0);
const PAGES = B.tools.map(item => item.longPages);
const FAILED = B.api.loads.reduce((sum, item) => sum + item.failed, 0);
// How much more processor time a PDF took with the limit than without, in percent : the most of the eight other than Chromium
const COST_MORE = Math.round(Math.max(...B.tools.filter(item => item !== CHROME).map(item => Math.abs(item.cpuWithLimit - 1))) * 100);
const label = (item: typeof BLOOD) => (item === CHROME ? 'Puppeteer' : item.name);

const SITES: Record<string, string> = {
    bloodpdf: 'https://github.com/ilyasakin/bloodpdf', jspdf: 'https://github.com/parallax/jsPDF', 'react-pdf': 'https://react-pdf.org/', pdfkit: 'https://pdfkit.org/',
    chromium: 'https://pptr.dev/', pdfmake: 'https://pdfmake.github.io/docs/', 'pdf-lib': 'https://pdf-lib.js.org/', weasyprint: 'https://weasyprint.org/', wkhtmltopdf: 'https://wkhtmltopdf.org/',
};

const panel = (title: string, better: 'more' | 'less', value: (item: typeof BLOOD) => number, text: (value: number) => string): TopicBarPanel => ({
    label: title, better,
    bars: [...B.tools].sort((a, b) => (better === 'more' ? value(b) - value(a) : value(a) - value(b))).map(item => ({ name: label(item), value: value(item), text: text(value(item)), mark: item === BLOOD })),
});

export const HTML_TO_PDF: TopicPage = {
    path: PATH,
    name: 'HTML to PDF without Puppeteer',
    parent: { name: 'Blog', path: '/blog' },
    metaTitle: 'HTML to PDF in Node.js Without Puppeteer: 9 Tools Tested',
    metaDescription: 'Build an invoice PDF API in Node.js without Puppeteer, on 1 CPU core and 1 GB. 9 tools measured: speed, memory, first PDF, file size. Code and data.',
    chip: { icon: 'fa-pen-nib', label: 'Blog' },
    title: 'HTML to PDF in Node.js without Puppeteer: an invoice API, and 9 tools measured',
    answer: `We built an API which takes an invoice as JSON and answers a PDF, with API Maker and bloodpdf. In a box as small as a $5 server it makes ${rate(API.perSecond)} PDFs a second, `
        + `and the whole server stays under ${n(Math.ceil(Math.max(...B.api.loads.map(item => item.memoryMb)) / 10) * 10)} MB of memory. Then we gave the same invoice to eight other tools. Puppeteer made ${rate(CHROME.perSecond)} a second.`,
    post: {
        author: 'API Maker', published: '2027-01-02', modified: '2027-01-02', minutes: 9,
        topics: ['HTML to PDF', 'Node.js', 'Invoice API', 'Benchmark'],
        image: { url: 'https://apimaker.dev/assets/blog/html-to-pdf/cover.png', width: 1200, height: 630, alt: 'HTML to PDF in Node.js without Puppeteer: PDFs a second of nine tools on one small server' },
    },
    factsTitle: 'The result',
    facts: [
        { icon: 'fa-gauge-high', label: 'The API', value: `${rate(API.perSecond)} PDFs a second` },
        { icon: 'fa-stopwatch', label: 'bloodpdf alone', value: `${ms(BLOOD.msEach)} a PDF` },
        { icon: 'fa-memory', label: 'API Maker and Redis, at rest', value: `${n(B.api.restMb)} MB` },
        { icon: 'fa-file-lines', label: 'The PDF', value: `1 page, ${n(BLOOD.fileKb)} KB` },
        { icon: 'fa-microchip', label: 'The box', value: `1 core at ${CAP} %, ${B.box.memoryGb} GB` },
        { icon: 'fa-box', label: 'Versions', value: `API Maker ${B.apiMaker}, bloodpdf ${BLOOD.version}` },
    ],
    actions: [
        { label: 'Open the invoice (PDF)', icon: 'fa-file-lines', url: `${FILES}/invoice.pdf` },
        { label: 'Install API Maker', icon: 'fa-download', path: '/api-maker-one-click-install-options' },
    ],
    sections: [
        {
            kind: 'documents', id: 'pdf', nav: { label: 'The PDFs', icon: 'fa-file-lines' }, title: 'The PDFs', accent: 'it made',
            intro: 'Both files came out of the API on this page. Nothing was changed after.',
            documents: [
                {
                    title: 'An invoice, one page', text: `Eight lines, totals and tax. ${n(BLOOD.fileKb)} KB, with its two fonts inside. The text can be searched and copied.`,
                    picture: `${FILES}/invoice`, width: 794, height: 1123, alt: 'The first page of the sample invoice: two addresses, a table of eight items, subtotal, tax and a total of $4,914.00',
                    files: [{ label: 'Open the PDF', url: `${FILES}/invoice.pdf`, icon: 'fa-file-lines' }, { label: 'Its JSON', url: `${FILES}/invoice.json`, icon: 'fa-code' }],
                },
                {
                    title: `An invoice of 500 lines, ${BLOOD.longPages} pages`, text: `The head of the table comes again on each page. ${n(BLOOD.longFileKb)} KB.`,
                    picture: `${FILES}/invoice-500-lines`, width: 794, height: 1123, alt: 'The second page of the long invoice: the blue table head comes again above the next lines',
                    files: [{ label: 'Open the PDF', url: `${FILES}/invoice-500-lines.pdf`, icon: 'fa-file-lines' }],
                },
            ],
        },
        {
            kind: 'code', id: 'build', nav: { label: 'Build it', icon: 'fa-code' }, title: 'Build the', accent: 'invoice API',
            intro: 'Five steps. You need Node.js 18 or newer, and Docker for Redis.',
            snippets: [
                {
                    title: '1. Install API Maker and bloodpdf', file: 'terminal', lang: 'bash',
                    code: [
                        `npm install -g ${PACKAGES.engine}`,
                        'mkdir my-backend && cd my-backend',
                        'api-maker init --docker      # its settings, and a Redis in Docker',
                        'npm install bloodpdf         # the PDF engine, one package of 2 MB',
                        'mkdir fonts                  # put IBMPlexSans-Regular.ttf and IBMPlexSans-Bold.ttf here',
                        'api-maker                    # the APIs on port 48246, the admin panel on port 4626',
                    ].join('\n'),
                    note: 'Any .ttf font works. IBM Plex Sans is free : github.com/IBM/plex. Do not skip the font : without one, ₹ and Cyrillic letters became "?" in our test, with no warning.',
                },
                {
                    title: '2. The settings of the API', file: 'invoice-pdf.config.ts', code: INVOICE_API_SETTINGS,
                    note: 'In the admin panel, open Development → Custom API, press +, and paste this into Basic Info. A wrong body gets a 400 with every error, and your code never runs.',
                },
                {
                    title: '3. The code', file: 'invoice-pdf.ts', code: INVOICE_API,
                    note: 'Paste it into the Code tab and press Save. The API is live. There is no build and no deploy.',
                },
                {
                    title: '4. Ask for a PDF', file: 'terminal', lang: 'bash',
                    code: [
                        `curl -O https://apimaker.dev${FILES}/invoice.json`,
                        'curl -X POST http://localhost:48246/api/custom-api/admin/invoice-pdf \\',
                        "  -H 'content-type: application/json' -d @invoice.json -o invoice.pdf",
                    ].join('\n'),
                    note: 'The same JSON always gives the same bytes. We checked with cmp.',
                },
                {
                    title: '5. What a wrong body gets', file: 'answer.json', lang: 'json',
                    code: [
                        '{',
                        '  "success": false,',
                        '  "statusCode": 400,',
                        '  "errors": [',
                        '    { "type": "required", "field": "number", "message": "Please provide valid \'number\' field with type \'string\'.", "code": 400 },',
                        '    { "type": "min", "field": "items.qty", "message": "Please provide minimum \'1\' for \'items.qty\' field.", "code": 400 }',
                        '  ]',
                        '}',
                    ].join('\n'),
                    note: 'Two of the errors of a body with no number and a quantity of 0.',
                },
            ],
        },
        {
            kind: 'steps', id: 'inside', nav: { label: 'How it works', icon: 'fa-gears' }, title: 'What happens in', accent: 'one request',
            steps: [
                { title: 'API Maker checks the body', text: 'The schema in the settings says which fields there are, and their types. This runs in the Rust server, before your code.' },
                { title: 'Your code makes HTML', text: 'One function turns the JSON into a small HTML page with CSS. Each text of the customer is escaped first. We sent a <script> tag as a name : it came out as plain text on the paper.' },
                { title: 'bloodpdf makes the PDF', text: 'It is a WebAssembly module. It reads HTML and CSS, lays out the pages, and packs only the letters you used from each font. It can not open a URL or a file, so an address hidden in the HTML is never called.' },
                { title: 'The bytes go out', text: 'The code returns a Buffer and sets the content type. API Maker sends the bytes as they are.' },
                { title: 'The engine stays', text: 'The engine and its fonts are made once, at the first request, and kept in a variable. The next requests only draw.' },
            ],
            note: 'The code runs with runOnNativeProcess, in a Node.js process beside API Maker. That is light, and it has no wall around it : use it for your own code only. Without it, code runs in a Docker sandbox, with the packages you add in Sandbox Settings.',
            more: { label: 'More about custom APIs', path: '/custom-api' },
        },
        {
            kind: 'table', id: 'api', nav: { label: 'API speed', icon: 'fa-gauge-high' }, title: 'The API', accent: 'under load', wide: true,
            intro: 'The whole way : HTTP, the check of the body, the HTML, the PDF. API Maker, Redis and the code share one small core.',
            rowTitle: 'Load', columns: ['PDFs a second', 'Average wait', '99 % within', 'Most memory used'],
            rows: B.api.loads.map(item => ({
                label: `${item.lines === 8 ? 'One page' : `500 lines, ${BLOOD.longPages} pages`}, ${item.connections} ${item.connections === 1 ? 'caller' : 'callers at once'}`,
                values: [rate(item.perSecond), ms(item.meanMs), ms(item.p99Ms), `${n(item.memoryMb)} MB`],
            })),
            note: `${n(ANSWERS)} PDFs in all, ${FAILED === 0 ? 'none failed' : `${n(FAILED)} failed`}. Memory is everything in the box : API Maker, Redis and Node.js. At rest it was ${n(B.api.restMb)} MB. `
                + `At ${rate(API.perSecond)} a second, a million invoices take about ${n(1_000_000 / API.perSecond / 60)} minutes.`,
        },
        {
            kind: 'bars', id: 'tools', nav: { label: '9 tools', icon: 'fa-scale-balanced' }, title: 'Nine tools,', accent: 'one invoice',
            intro: 'The same one-page invoice, each tool alone in the same small box. No API here : only the tool.',
            panels: [
                panel('PDFs a second', 'more', item => item.perSecond, rate),
                panel('Most memory used', 'less', item => item.memoryMb, value => `${n(value)} MB`),
                panel('From start to the first PDF', 'less', item => item.coldMs, ms),
                panel('Space on disk', 'less', item => item.diskMb, value => `${n(value)} MB`),
            ],
            note: `bloodpdf made ${n(BLOOD.perSecond / NEXT.perSecond, 0)} times as many PDFs as the next one, ${label(NEXT)}, and ${n(BLOOD.perSecond / CHROME.perSecond, 0)} times as many as Puppeteer. It does not win everywhere : look at the memory and at the first PDF.`,
        },
        {
            kind: 'table', id: 'table', nav: { label: 'All numbers', icon: 'fa-table' }, title: 'HTML to PDF tools', accent: 'compared', tight: true,
            intro: 'One page with eight lines. Sorted by speed.',
            rowTitle: 'Tool', columns: ['You write', 'PDFs a second', 'Time each', 'CPU each', 'Memory', 'First PDF', 'File', 'On disk', 'License'],
            rows: B.tools.map(item => ({
                label: `${label(item)} ${item.version}`, url: SITES[item.id],
                values: [item.input, rate(item.perSecond), ms(item.msEach), ms(item.cpuMsEach), `${n(item.memoryMb)} MB`, ms(item.coldMs), `${n(item.fileKb)} KB`, `${n(item.diskMb)} MB`, item.license],
            })),
            note: 'Time each is one second divided by PDFs a second. CPU each is the processor time one PDF took on the core of our Mac. On disk : the packages without Node.js ; for Puppeteer, WeasyPrint and wkhtmltopdf, all they add to a Debian image.',
        },
        {
            kind: 'table', id: 'long', title: 'A long invoice,', accent: '500 lines', wide: true,
            intro: `${Math.min(...PAGES)} to ${Math.max(...PAGES)} pages, as each tool breaks them. This shows how a tool grows with the document.`,
            rowTitle: 'Tool', columns: ['Time each', 'PDFs a second', 'Memory', 'Pages', 'File'],
            rows: [...B.tools].sort((a, b) => b.longPerSecond - a.longPerSecond).map(item => ({
                label: label(item), values: [ms(item.longMsEach), rate(item.longPerSecond), `${n(item.longMemoryMb)} MB`, String(item.longPages), `${n(item.longFileKb)} KB`],
            })),
        },
        {
            kind: 'choose', id: 'choose', nav: { label: 'Which one', icon: 'fa-list-check' }, title: 'Which one', accent: 'to pick',
            sides: [
                { name: 'bloodpdf', icon: 'fa-bolt', items: ['You have HTML and CSS, and no JavaScript in the page', 'Invoices, receipts, reports, many of them', 'A small server, or HTML written by your users'] },
                { name: 'Puppeteer', icon: 'fa-window-maximize', items: ['The page needs its JavaScript, such as a chart', 'It must look as it does in Chrome', `You can give it ${n(CHROME.memoryMb)} MB and ${n(CHROME.diskMb)} MB of disk`] },
                { name: 'PDFKit, pdfmake, react-pdf, jsPDF', icon: 'fa-code', items: ['You would rather write code than HTML', 'You want a library with years of use', 'A few PDFs a second are enough'] },
                { name: 'WeasyPrint, pdf-lib', icon: 'fa-file-lines', items: ['WeasyPrint : your backend is in Python', 'pdf-lib : you change a PDF which is there already', 'For a new project, leave wkhtmltopdf : its repository is archived'] },
            ],
        },
        {
            kind: 'steps', id: 'box', nav: { label: 'The small server', icon: 'fa-server' }, title: 'How we made', accent: 'a $5 server at home',
            intro: 'We rented nothing. A Docker box on a Mac got the limits of a Nanode 1 GB, the $5 server of Linode.',
            steps: [
                { title: 'Know the target', text: 'A Nanode has 1 shared vCPU, 1 GB of memory and 25 GB of disk.' },
                { title: 'Know its speed', text: `A published Geekbench 6 run on a Nanode gave ${n(B.box.nanodeScore)} for one core. A Mac with our chip, the Apple M4, has ${n(B.box.machineScore)}. So the small server has about ${Math.round(B.box.nanodeScore / B.box.machineScore * 100)} % of the speed of our core. We took ${CAP} %.` },
                { title: 'Set the limits', text: `One core, ${CAP} % of its time, 1 GB of memory and 512 MB of swap. Docker holds them.` },
                { title: 'Keep the core awake', text: 'With a limit, the core sleeps most of the time, and macOS then moves it to a slow core. One PDF cost up to 8 times more. An empty loop with the lowest priority keeps it on a fast core, and steps aside at once.' },
                { title: 'Check it', text: `A PDF must cost the same processor time with the limit and without. It did, within ${COST_MORE} %, for eight tools. Chromium, which is many processes, took ${Math.round((CHROME.cpuWithLimit - 1) * 100)} % more.` },
                { title: 'Measure', text: `Each tool ran alone in a new box : ${B.warmupSeconds} seconds of warm-up without the limit, then ${B.secondsPerRound} seconds with it. ${B.rounds} rounds, in a changing order. Every number here is the median.` },
                { title: 'Read the memory', text: 'The number docker stats shows, for the whole box, read four times a second. We kept the highest one.' },
            ],
            note: 'It is a model of the server, not the server. The Mac has an ARM processor, the Nanode an AMD one, and a shared server has neighbours. Trust the order of the tools more than the last digit.',
        },
        {
            kind: 'code', id: 'commands', title: 'The commands', accent: 'of the box',
            snippets: [
                {
                    title: 'One core at 28 %, 1 GB', file: 'terminal', lang: 'bash',
                    code: [
                        '# The box : one core, 1 GB, 512 MB of swap. First with the whole core, for the warm-up',
                        'docker run -d --name box --cpuset-cpus=9 --memory=1g --memory-swap=1536m my-image',
                        '',
                        '# The loop which keeps the core awake. It runs only when nobody else wants the core',
                        "docker run -d --cpuset-cpus=9 --cpu-shares=2 debian:12 chrt -i 0 sh -c 'while :; do :; done'",
                        '',
                        '# The limit : 28 ms of every 100 ms',
                        `docker update --cpu-period=100000 --cpu-quota=${CAP * 1000} box`,
                    ].join('\n'),
                },
                {
                    title: 'The load on the API', file: 'terminal', lang: 'bash',
                    code: [
                        "npx autocannon@8 -c 10 -d 6 -m POST -H 'content-type=application/json' -i invoice.json \\",
                        '  http://localhost:48246/api/custom-api/admin/invoice-pdf',
                    ].join('\n'),
                    note: 'autocannon ran in a box of its own, on two other cores.',
                },
            ],
        },
        {
            kind: 'cards', id: 'files', title: 'Run it', accent: 'yourself',
            cards: [
                { icon: 'fa-flask', title: 'The benchmark', text: 'The Dockerfile, the nine templates and the scripts, as one zip file.', url: `${FILES}/benchmark.zip` },
                { icon: 'fa-table', title: 'The data', text: 'Every number on this page, as JSON and CSV.', url: '/json/html_to_pdf_benchmark.json' },
            ],
        },
        {
            kind: 'list', id: 'limits', title: 'Before you', accent: 'use it',
            items: [
                'bloodpdf is very young. Its first public release is of 28 December 2026, and new versions come every day. Pin the version, and look at your PDFs.',
                'It is written in Blood, a new language which calls itself pre-alpha.',
                'It does not run the JavaScript of a page, and it loads nothing from the web. Give it fonts and pictures as data.',
                'The first seconds after a start are slower : Node.js is still compiling the WebAssembly.',
                'Our invoice is simple, with tables and colors. A page with a heavy design can change the order.',
                'Before you go online, set apiAccessType to TOKEN_ACCESS, so only your apps can ask for a PDF.',
                'We make API Maker. We do not make any of the nine PDF tools, and nobody paid for this post.',
            ],
        },
    ],
    faqs: [
        { q: 'How do I convert HTML to PDF in Node.js without Puppeteer?', a: 'Use a library which reads HTML itself. With bloodpdf : npm install bloodpdf, then createEngine(), registerFont() and engine.render(html, { pageSize: \'A4\' }). It returns the bytes of the PDF. No browser is installed.' },
        { q: 'Is bloodpdf faster than Puppeteer?', a: `In our test, yes : ${rate(BLOOD.perSecond)} one-page invoices a second against ${rate(CHROME.perSecond)}, on the same small core. Chromium was already open and kept its page. For 500 lines it took ${ms(BLOOD.longMsEach)} against ${ms(CHROME.longMsEach)}.` },
        { q: 'How much memory does a PDF API need?', a: `Ours used ${n(B.api.restMb)} MB at rest and ${n(Math.max(...B.api.loads.map(item => item.memoryMb)))} MB at most under load, with API Maker, Redis and Node.js together. Puppeteer with Chromium used ${n(CHROME.memoryMb)} MB alone.` },
        { q: 'Can a $5 server make PDFs?', a: `Yes. In a box with its limits, 1 core and 1 GB, the API made ${rate(API.perSecond)} one-page invoices a second, and ${rate(API_LONG.perSecond)} long ones of ${BLOOD.longPages} pages.` },
        { q: 'Can I take the invoice from my database?', a: 'Yes. A custom API reads your tables with g.sys.db, from PostgreSQL, MySQL, MariaDB or MongoDB. Read the row, and give it to the same function in place of g.req.body.' },
        { q: 'Is API Maker free?', a: 'Yes. It is open source, under the Apache License 2.0, and you host it yourself.' },
    ],
    sources: [
        { label: 'bloodpdf : README, security policy and license', url: 'https://github.com/ilyasakin/bloodpdf' },
        { label: 'bloodpdf on npm', url: 'https://www.npmjs.com/package/bloodpdf' },
        { label: 'Akamai : price and size of the Nanode 1 GB', url: 'https://www.akamai.com/cloud/pricing/north-america' },
        { label: 'NodeSeek : a Geekbench 6 run on a Nanode 1 GB', url: 'https://www.nodeseek.com/post-500467-1' },
        { label: 'Geekbench : a Mac with the Apple M4', url: 'https://browser.geekbench.com/v6/cpu/18812919' },
        { label: 'wkhtmltopdf : the archived repository', url: 'https://github.com/wkhtmltopdf/wkhtmltopdf' },
        { label: 'API Maker docs : custom APIs', url: `${DOCS}/apis-all/custom-apis/user-created-custom-api.html` },
    ],
    related: [
        { label: 'Custom APIs', path: '/custom-api', text: 'Your own function behind a URL, live when you save it', icon: 'fa-code' },
        { label: 'Install API Maker', path: '/api-maker-one-click-install-options', text: 'The desktop app, npm or Docker', icon: 'fa-download' },
        { label: 'Which server is enough?', path: '/guides/server-size-for-a-database-and-api', text: 'The smallest server for your requests and your data', icon: 'fa-server' },
        { label: 'Benchmarks', path: '/benchmarks', text: 'API Maker on real servers, from $5 a month', icon: 'fa-gauge-high' },
        { label: 'All posts', path: '/blog', text: 'The API Maker blog', icon: 'fa-pen-nib' },
    ],
    markdown: true,
    datasets: [HTML_TO_PDF_BENCHMARK],
};
