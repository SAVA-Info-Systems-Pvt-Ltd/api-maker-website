import { FeatureInfo } from '../feature-page/feature-page.types';
import { screen } from '../../shared/walk/screens';
import { V_SSR_CACHE_AND_SEO } from '../../videos/data/videos/ssr-cache-and-seo';
import { V_SSR_DATA_FORMS_AND_SIGN_IN } from '../../videos/data/videos/ssr-data-forms-and-sign-in';
import { V_SSR_FIRST_STEPS } from '../../videos/data/videos/ssr-first-steps';
import { V_SSR_STOREFRONT } from '../../videos/data/videos/ssr-storefront';

export const SSR_WEBSITES_PAGE: FeatureInfo = {
    slug: 'ssr-websites',
    name: 'SSR Websites',
    tagline: 'Websites written in TSX, rendered by the server next to your data. Secure by default, fast without trying.',
    summary: 'An SSR (server-side rendered) website builds each page on the server and sends finished HTML to the browser. In '
        + 'API Maker you start from a template, write pages in TSX in the admin panel and see them in a live preview. Sign-in '
        + 'with your auth providers, forms with CSRF tokens, the rows each visitor may reach, a page cache and Git are built in.',
    metaTitle: 'SSR Website Examples: Six Free Templates and a Full Tutorial',
    metaDescription: 'Six SSR website examples to copy for free: blog, shop, dashboard, landing page, docs. And one server-side rendered site built step by step, with its HTML.',
    facts: [
        { icon: 'fa-file-code', label: 'Pages', value: 'TSX, compiled when saved' },
        { icon: 'fa-globe', label: 'Address', value: '/ssr/<apiPath>/<name>, or your own domain' },
        { icon: 'fa-user-lock', label: 'Data', value: 'Only the tables and rows you list' },
        { icon: 'fa-shapes', label: 'Templates', value: 'Shop, dashboard, blog, landing page, docs, starter' },
    ],
    steps: [
        {
            icon: 'fa-wand-magic-sparkles',
            title: 'Start from a template',
            text: 'Starter, Blog, Shop, Dashboard, Landing page or Documentation: a whole website full of commented examples.',
        },
        {
            icon: 'fa-code',
            title: 'Write pages in TSX',
            text: 'A file of pages/ is a route. Its loader reads your tables on the server, its component returns HTML.',
        },
        {
            icon: 'fa-eye',
            title: 'Save and see it',
            text: 'Each file is compiled when you save it, in the panel or in your own editor; the preview reloads by itself in every '
                + 'tab and shows where an error comes from.',
        },
        {
            icon: 'fa-globe',
            title: 'Put it online',
            text: 'It answers at /ssr/<apiPath>/<name> at once. A reverse proxy shows it at the root of its own domain.',
        },
    ],
    walk: {
        title: 'An SSR website example,',
        accent: 'step by step',
        intro: 'A small store on a PostgreSQL table: three files, a page for every product, and HTML a search engine can read. Everything below was built and called on API Maker 4.8.1.',
        film: screen('ssr-film', 'Moving picture: the Shop template becomes a website, a word of its first page is changed, and the preview shows it after the save', {},
            'Another example, in 15 seconds: the Shop template becomes a website, then one word of it changes. Waiting times are shortened.'),
        steps: [
            {
                title: 'Make the website',
                where: ['Development', 'SSR Websites', '+'],
                text: 'Pick a template, give it a name, and it is online at its own address. For this example take Blank: a layout, a home page and a page for 404.',
                screen: screen('ssr-new', 'The dialog of API Maker for a new SSR website, with its seven templates', {
                    templates: 'Seven templates. Each file in them has comments which say why it is written so.',
                    name: 'The name becomes the address: /ssr/<account>/my-shop/.',
                    make: 'One click.',
                }),
            },
            {
                title: 'Say what it may read',
                text: 'A website reaches no table until its settings name it. This one shows active products only, and four of their columns. Whatever a page asks later, it gets nothing else.',
                code: [{
                    title: 'The settings of the website',
                    file: 'site.config.ts',
                    code: [
                        "import { defineSite } from 'am-ssr';",
                        '',
                        'export default defineSite({',
                        "    title: 'Aurora',",
                        "    titleTemplate: '%s · Aurora',",
                        '    data: {',
                        '        read: [{',
                        "            table: 'shop/app_db/public.products',",
                        "            where: { status: 'ACTIVE' },",
                        "            fields: ['id', 'name', 'price_cents', 'stock'],",
                        '        }],',
                        '    },',
                        '});',
                    ].join('\n'),
                    note: 'A table is written instance/database/table. These are the sample products a click installs with a new database.',
                }],
                link: { label: 'Get the same database in one click', path: '/guides/how-to-create-apis-from-databases-instantly' },
            },
            {
                title: 'Write the page',
                text: 'The loader runs on the server and reads the rows. The function below it turns them into HTML. You write both in the panel, beside the page they make.',
                screen: screen('ssr-editor', 'The editor of SSR websites in API Maker: the files, the code of the page, and the finished page beside it', {
                    files: 'A file of pages/ is an address.',
                    code: 'The loader: the only place which talks to the database.',
                    save: 'Save, and the preview reloads by itself.',
                    preview: 'The real page, with real rows.',
                }),
                code: [{
                    title: 'The home page, all of it',
                    file: 'pages/index.tsx',
                    lang: 'ts',
                    code: [
                        "import { formatCurrency } from 'am-ssr';",
                        "import type { PageConfig, PageContext, PageProps } from 'am-ssr';",
                        '',
                        "export const config: PageConfig = { title: 'In stock', cache: { maxAge: 60, scope: 'public' } };",
                        '',
                        '// Runs on the server, before the page is made',
                        'export async function loader(ctx: PageContext) {',
                        '    const products = await ctx.db.query({',
                        "        instance: 'shop', database: 'app_db', table: 'public.products',",
                        '        find: { stock: { $gt: 0 } }, sort: { price_cents: -1 }, limit: 12,',
                        '    });',
                        '    return { products };',
                        '}',
                        '',
                        'export default function Products({ data }: PageProps<typeof loader>) {',
                        '    return (',
                        '        <section>',
                        '            <h1>In stock</h1>',
                        '            <ul class="grid">',
                        '                {data.products.map((product) => (',
                        '                    <li>',
                        '                        <a href={`/products/${product.id}`}>{product.name}</a>',
                        "                        <b>{formatCurrency(product.price_cents / 100, 'USD')}</b>",
                        '                        <small>{product.stock} left</small>',
                        '                    </li>',
                        '                ))}',
                        '            </ul>',
                        '        </section>',
                        '    );',
                        '}',
                    ].join('\n'),
                }],
            },
            {
                title: 'Look at what the browser gets',
                text: 'This is the difference SSR makes. The products are in the HTML itself, before any script runs, so a phone shows them at once and Google reads them without rendering the page.',
                code: [{
                    title: 'The answer of the server',
                    file: 'terminal',
                    code: [
                        'curl -s http://127.0.0.1:38246/ssr/admin/aurora/',
                        '',
                        '<title>In stock · Aurora</title>',
                        '…',
                        '<h1>In stock</h1>',
                        '<ul class="grid">',
                        '  <li><a href="/ssr/admin/aurora/products/6">Nimbus 16 Laptop</a><b>$1,299.00</b><small>4 left</small></li>',
                        '  <li><a href="/ssr/admin/aurora/products/5">Nimbus 14 Laptop</a><b>$899.00</b><small>9 left</small></li>',
                        '  …',
                    ].join('\n'),
                    note: 'Shortened, with line breaks added. The page is kept for a minute (maxAge: 60), so most visitors do not even reach the database.',
                }],
            },
            {
                title: 'Give every product a page',
                text: 'The brackets in the file name take a part of the address. The page writes its own title and description, which is what search engines and shared links show.',
                code: [
                    {
                        title: 'One file for all products',
                        file: 'pages/products/[id].tsx',
                        lang: 'ts',
                        code: [
                            "import { formatCurrency, notFound } from 'am-ssr';",
                            "import type { PageConfig, PageContext, PageProps } from 'am-ssr';",
                            '',
                            'export async function loader(ctx: PageContext) {',
                            '    const [product] = await ctx.db.query({',
                            "        instance: 'shop', database: 'app_db', table: 'public.products',",
                            '        find: { id: Number(ctx.params.id) }, limit: 1,',
                            '    });',
                            '    if (!product) notFound();',
                            '    return { product };',
                            '}',
                            '',
                            'export const config: PageConfig = {',
                            '    title: (data) => data.product.name,',
                            "    description: (data) => `${data.product.name}, ${formatCurrency(data.product.price_cents / 100, 'USD')}, in stock.`,",
                            '};',
                            '',
                            'export default function Product({ data }: PageProps<typeof loader>) {',
                            '    return (',
                            '        <article>',
                            '            <h1>{data.product.name}</h1>',
                            "            <p><b>{formatCurrency(data.product.price_cents / 100, 'USD')}</b>, {data.product.stock} left</p>",
                            '            <a href="/">All products</a>',
                            '        </article>',
                            '    );',
                            '}',
                        ].join('\n'),
                    },
                    {
                        title: 'Three addresses, three answers',
                        file: 'http',
                        code: [
                            'GET /ssr/admin/aurora/products/1',
                            '200  <title>Aurora 6 Phone · Aurora</title>',
                            '     <meta name="description" content="Aurora 6 Phone, $499.00, in stock.">',
                            '',
                            'GET /ssr/admin/aurora/products/12     a product which is still a draft',
                            '404  the settings only let active ones through',
                            '',
                            'GET /ssr/admin/aurora/products/999    no such product',
                            '404',
                        ].join('\n'),
                    },
                ],
            },
            {
                title: 'Put it on your own domain',
                text: 'The website is already online under /ssr/. A reverse proxy shows it at the root of a domain, and HTTPS comes with it.',
                code: [
                    { title: 'One line in the settings', file: 'site.config.ts', code: "domains: ['shop.example.com']," },
                    {
                        title: 'And Caddy in front, which gets the certificate itself',
                        file: 'Caddyfile',
                        lang: 'text',
                        code: ['shop.example.com {', '    rewrite * /ssr/admin/aurora{uri}', '    reverse_proxy 127.0.0.1:38246 {', '        header_up Host {host}', '    }', '}'].join('\n'),
                        note: 'The docs have the same for nginx and Traefik. API Maker Launchpad does it from a form.',
                    },
                ],
                tip: 'The links of the pages follow the address by themselves: you write /products/1, never the /ssr/ part.',
            },
        ],
    },
    gallery: {
        title: 'Six SSR website examples,',
        accent: 'free to copy',
        intro: 'These are the templates of API Maker, photographed as they are, with nothing changed. Each one is a whole website, with its code open and commented. API Maker is free and open source.',
        shots: [
            { screen: screen('ssr-shop', 'The Shop template: a store with featured products, categories, a search and a cart'), title: 'Shop', text: 'Products with filters and pages, a cart in a cookie, sign-up and sign-in, a checkout which saves orders.' },
            { screen: screen('ssr-dashboard', 'The Dashboard template: numbers, a chart of the last 14 days and the latest tickets of a support team'), title: 'Dashboard', text: 'A support desk: numbers, a chart, tickets with a search as you type, a page for admins only. It asks for a sign-in: give it an auth provider named staff.' },
            { screen: screen('ssr-blog', 'The Blog template: posts with their dates, authors and tags'), title: 'Blog', text: 'Posts with tags and authors, a search, pages, an RSS feed, and what social networks show of a link.' },
            { screen: screen('ssr-landing', 'The Landing page template: a hero with two buttons, features, prices and questions'), title: 'Landing page', text: 'Made with Tailwind CSS: a hero, features, prices, questions, and a newsletter form which saves addresses.' },
            { screen: screen('ssr-docs', 'The Documentation template: a page with its navigation, code and the pages before and after'), title: 'Documentation', text: 'Pages from JSON, a navigation in sections, a search, the page before and after, and code with colours.' },
            { screen: screen('ssr-starter', 'The Starter template: a list of example pages, one for each feature'), title: 'Starter', text: 'One small page for each feature: loaders, routes, forms, components, a grid of a table, sign-in, the cache.' },
        ],
    },
    tables: [
        {
            title: 'SSR, client-side or static:',
            accent: 'which one?',
            intro: 'Three ways to turn data into a page. They differ in where the HTML is made, and when.',
            rowTitle: 'Question',
            columns: ['SSR: made on each request', 'CSR: made in the browser', 'Static: made once, before'],
            rows: [
                { label: 'What the browser gets first', values: ['The finished page', 'An empty page and a script', 'The finished page'] },
                { label: 'What a search engine reads', values: ['Everything, at once', 'Everything, once it ran the script', 'Everything, at once'] },
                { label: 'Data which changes often', values: ['Always today\'s', 'Always today\'s', 'As old as the last build'] },
                { label: 'A page for each visitor', values: ['Yes', 'Yes', 'No, without a script'] },
                { label: 'Where the database is reached', values: ['On the server only', 'Through an API, from the browser', 'During the build'] },
                { label: 'Take it for', values: ['Shops, blogs on a database, portals, dashboards', 'Apps with much going on in one screen', 'Pages which seldom change'] },
            ],
            note: 'With its page cache, an SSR website is served like a static one. The home page of the example above answered in about 1 ms from the cache, on a laptop.',
        },
    ],
    points: [
        {
            icon: 'fa-database',
            title: 'Data where it lives',
            text: 'Loaders read your tables next to the database. A website reaches only the tables it lists, and each visitor only '
                + 'the rows its rule gives: { customer_id: \'$user._id\' }.',
        },
        {
            icon: 'fa-shield-halved',
            title: 'Secure, with sign-in built in',
            text: 'Visitors sign in with the auth providers of your account, and pages say who may open them. Every value is escaped, '
                + 'with a CSP with nonces, CSRF tokens on every form and sealed session cookies.',
        },
        {
            icon: 'fa-gauge-high',
            title: 'Fast and easy to find',
            text: 'The server keeps whole pages, dropped by tags. Titles, Open Graph, JSON-LD and sitemap.xml are built in, and '
                + 'Bootstrap, Tailwind, Chart.js, htmx, Alpine and 35 more libraries are one click away.',
        },
    ],
    snippets: [
        {
            title: 'A customer sees their own orders, nobody else\'s',
            file: 'site.config.ts',
            code: [
                'import { defineSite } from \'am-ssr\';',
                '',
                'export default defineSite({',
                '    title: \'My shop\',',
                '    auth: { providers: [\'customers\'], loginPath: \'/login\' },',
                '    data: {',
                '        read: [\'mongodb/shop/products\', { table: \'mongodb/shop/orders\', where: { customer_id: \'$user._id\' } }],',
                '        write: [{ table: \'mongodb/shop/orders\', where: { customer_id: \'$user._id\' }, allow: [\'create\'] }],',
                '    },',
                '});',
            ].join('\n'),
            note: '$user is the visitor who signed in. The rule is added to every query of every page, so a page can not forget it.',
        },
    ],
    exampleTitle: { title: 'Pages for', accent: 'signed-in visitors' },
    useCase: {
        title: 'A store on your own data',
        text: 'The Shop template lists products with filters, keeps the cart in a cookie, signs customers in with the auth provider '
            + 'of your customers table, and saves orders which each customer alone can read. Put shop.example.com in front of it with '
            + 'nginx, and it is live.',
    },
    videos: [V_SSR_FIRST_STEPS, V_SSR_DATA_FORMS_AND_SIGN_IN, V_SSR_CACHE_AND_SEO, V_SSR_STOREFRONT],
    limits: [
        'Pages run in QuickJS on the server: packages of npm run in the browser as UI libraries, not in the code of a page.',
        'Serve the admin panel and the websites on different origins, as API Maker does by default.',
    ],
    supabase: {
        text: 'Supabase serves HTML from an Edge Function only on a custom domain, a paid extra. Here a website lives next to your '
            + 'tables, with its address, its sign-in and its page cache, on the PostgreSQL of your moved project too.',
        path: '/supabase-alternative/edge-functions',
        label: 'Supabase Edge Functions on API Maker',
    },
    faqs: [
        {
            q: 'What is an SSR website?',
            a: 'A website whose pages are rendered on the server: the browser gets finished HTML with the data already in it, so a '
                + 'page shows fast and a search engine can read it without running scripts.',
        },
        {
            q: 'Where do I find a free SSR website example?',
            a: 'On this page: six whole websites (shop, dashboard, blog, landing page, documentation and a starter) come with API Maker, which is free and open '
                + 'source. Make one with a click, read its code and change it. The tutorial above builds a seventh from an empty one.',
        },
        {
            q: 'Is SSR better for SEO?',
            a: 'It takes one risk away: the text is in the HTML, so a search engine reads it without running a script. Titles, descriptions, Open Graph, '
                + 'JSON-LD and sitemap.xml are written by the server too. The content still decides the rest.',
        },
        {
            q: 'Do I need React?',
            a: 'No. Pages are TSX, which reads like HTML with values in braces, rendered on the server. Nothing runs in the browser '
                + 'unless you add a script or a UI library.',
        },
        {
            q: 'Can visitors see data they should not?',
            a: 'A website reaches only the tables its settings list, and a rule keeps each visitor to its own rows. Pages which ask '
                + 'for a signed-in visitor or a group are refused before any of their code runs.',
        },
        {
            q: 'Can an AI assistant write the pages?',
            a: 'Yes. The templates are commented for it, and the docs have a guide written for assistants, with the rules and '
                + 'complete examples.',
        },
    ],
    docs: [
        { label: 'SSR websites', url: 'https://docs.apimaker.dev/v4/docs/ssr/index.html' },
        { label: 'Examples', url: 'https://docs.apimaker.dev/v4/docs/ssr/examples.html' },
        { label: 'Pages and routing', url: 'https://docs.apimaker.dev/v4/docs/ssr/pages-and-routing.html' },
        { label: 'Templates', url: 'https://docs.apimaker.dev/v4/docs/ssr/templates.html' },
        { label: 'Guide for AI assistants', url: 'https://docs.apimaker.dev/v4/docs/ssr/ai-guide.html' },
    ],
    related: ['custom-api', 'access-management', 'git-deployment'],
};
