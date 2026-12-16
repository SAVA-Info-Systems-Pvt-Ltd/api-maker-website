import { FeatureInfo } from '../feature-page/feature-page.types';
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
    metaTitle: 'SSR Website Examples in TSX, Rendered by the Server – API Maker',
    metaDescription: 'SSR website examples: server-side rendered pages in TSX with loaders, forms, sign-in, page cache and Git, written inside API Maker.',
    facts: [
        { icon: 'fa-file-code', label: 'Pages', value: 'TSX, compiled when saved' },
        { icon: 'fa-globe', label: 'Address', value: '/ssr/<apiPath>/<name>, or your own domain' },
        { icon: 'fa-user-lock', label: 'Data', value: 'Only the tables and rows you list' },
        { icon: 'fa-shapes', label: 'Templates', value: 'Starter, blog, shop, dashboard, docs…' },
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
            title: 'A page with its data',
            file: 'pages/products/index.tsx',
            lang: 'ts',
            code: [
                'import { formatCurrency } from \'am-ssr\';',
                'import type { PageConfig, PageContext, PageProps } from \'am-ssr\';',
                '',
                'export const config: PageConfig = { title: \'Products\', cache: { maxAge: 60, scope: \'public\' } };',
                '',
                'export async function loader(ctx: PageContext) {',
                '    return { products: await ctx.db.query({ instance: \'mongodb\', database: \'shop\', table: \'products\', limit: 20 }) };',
                '}',
                '',
                'export default function Products({ data }: PageProps<typeof loader>) {',
                '    return (',
                '        <ul>',
                '            {data.products.map((product) => (',
                '                <li><a href={`/products/${product.slug}`}>{product.name}</a> {formatCurrency(product.price, \'USD\')}</li>',
                '            ))}',
                '        </ul>',
                '    );',
                '}',
            ].join('\n'),
            note: 'Every value is escaped, and /products gets the address of the website in front of it by itself.',
        },
        {
            title: 'The page of one record, with its own title',
            file: 'pages/products/[id].tsx',
            lang: 'ts',
            code: [
                'import { HttpError, notFound } from \'am-ssr\';',
                'import type { PageConfig, PageContext, PageProps } from \'am-ssr\';',
                '',
                'export async function loader(ctx: PageContext) {',
                '    try {',
                '        const product = await ctx.db.getById({ instance: \'mongodb\', database: \'shop\', table: \'products\', id: String(ctx.params.id) });',
                '        if (!product) notFound();',
                '        return { product };',
                '    } catch (error) {',
                '        // An id which is no id, or no such record : the page of 404',
                '        if (error instanceof HttpError && error.status < 500) notFound();',
                '        throw error;',
                '    }',
                '}',
                '',
                'export const config: PageConfig = { title: (data) => data.product.name, description: (data) => data.product.description };',
                '',
                'export default function Product({ data }: PageProps<typeof loader>) {',
                '    return <h1>{data.product.name}</h1>;',
                '}',
            ].join('\n'),
            note: 'The file name makes the route: /products/42 reads product 42, and its title and description go to search engines.',
        },
        {
            title: 'What the website may reach',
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
            note: 'A customer reads and creates its own orders, nobody else\'s, whatever a page asks.',
        },
    ],
    exampleTitle: { title: 'SSR website', accent: 'example' },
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
