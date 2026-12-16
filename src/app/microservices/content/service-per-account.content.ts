import { MsInfo } from '../microservices.types';
import { V_GIT_INTEGRATION } from '../../videos/data/videos/git-integration';
import { V_MANAGEMENT_API } from '../../videos/data/videos/management-api';
import { V_SIGN_IN_AND_SSO } from '../../videos/data/videos/sign-in-and-sso';

export const SERVICE_PER_ACCOUNT_INFO: MsInfo = {
    slug: 'service-per-account',
    kind: 'foundation',
    name: 'One installation, many services',
    tagline: 'Each service is an admin account: its own APIs, data, code and Git, on one shared installation, with one sign-in for all.',
    summary: 'Split the backend by business area. Identity, Catalog, Orders and Payments each get an admin account of the same API Maker. '
        + 'Each one has its own API path, database, code, secrets and repository. They share the servers, so there is one '
        + 'installation to run, not one stack per service. People sign in once at Identity, and every service checks that '
        + 'same token by itself.',
    icon: 'fa-cubes',
    services: [
        {
            name: 'Identity',
            path: 'identity',
            icon: 'fa-users',
            tone: 'write',
            language: 'TypeScript',
            database: 'PostgreSQL',
            role: 'People, passwords and sign-in. The only service that makes tokens.',
            offers: ['Token API of the provider "people"', 'Token generator, with the private key in its secret', 'Custom APIs to sign up and reset a password'],
        },
        {
            name: 'Catalog',
            path: 'catalog',
            icon: 'fa-tag',
            tone: 'a',
            language: 'TypeScript',
            database: 'MongoDB',
            role: 'Products, prices and pictures, read by every screen of the shop.',
            offers: ['Schema APIs of products and prices', 'Custom API "search"', 'Token validator "people", with the public key'],
        },
        {
            name: 'Orders',
            path: 'orders',
            icon: 'fa-cart-shopping',
            tone: 'b',
            language: 'TypeScript',
            database: 'PostgreSQL',
            role: 'Carts and orders, from the first click to the last status.',
            offers: ['Custom API "checkout"', 'Schema APIs of orders', 'Pre hook: a person sees only their orders'],
        },
        {
            name: 'Payments',
            path: 'payments',
            icon: 'fa-building-columns',
            tone: 'c',
            language: 'TypeScript',
            database: 'MariaDB',
            role: 'Charges and refunds with the payment provider.',
            offers: ['Custom APIs "charge" and "refund"', 'The secret of the provider, in its own secret', 'Pre hook: refunds need the role "support"'],
        },
        {
            name: 'Shipping',
            path: 'shipping',
            icon: 'fa-truck',
            tone: 'd',
            language: 'TypeScript',
            database: 'MySQL',
            role: 'Parcels and tracking. Added later with one call of the management API.',
            offers: ['Custom API "book-parcel"', 'Scheduler "tracking-sync"'],
        },
    ],
    talks: [
        { from: 'Apps', to: 'Every service', kind: 'route', what: 'https://api.example.com/api/…/<account>/…', text: 'One address for every service. The API path of the account picks the service.' },
        { from: 'Apps', to: 'Identity', kind: 'token', what: 'POST /api/system-api/identity/token', text: 'The person signs in once. The answer is a token signed by Identity, valid 15 minutes.' },
        { from: 'Apps', to: 'Every service', kind: 'token', what: 'x-custom-authorization', text: 'The same token goes to every service. Each one checks it with the public key of Identity.' },
        { from: 'CI of Orders', to: 'Orders', kind: 'deploy', what: 'GET /api/sites/deploy/orders/ci', text: 'The deployment hook of one account pulls its branch. The other services are not touched.' },
        { from: 'Root user', to: 'Installation', kind: 'call', what: 'CREATE_ADMIN_USER', text: 'The management API adds a service: account, secret, Git pull and deployment hook.' },
    ],
    glance: [
        { icon: 'fa-cubes', label: 'Services', value: '4 accounts, more in one call' },
        { icon: 'fa-server', label: 'Servers', value: '1 or more, shared' },
        { icon: 'fa-right-to-bracket', label: 'Sign-ins', value: 'Once, at Identity' },
        { icon: 'fa-database', label: 'Data', value: 'A database per service' },
        { icon: 'fa-code-branch', label: 'Deploys', value: 'Per service, from its Git' },
    ],
    bestFor: ['Teams that split by business area', 'A first step to microservices', 'Products with several teams', 'Single sign-on across services'],
    metaTitle: 'Microservices on One Installation: a Service per Account',
    metaDescription: 'One API Maker installation, many microservices: each is an admin account with its own API path, database, code, secrets and Git repository.',
    traits: { calls: false, events: false, live: false, signIn: true, ownServers: false, legacy: false },
    benefits: [
        {
            icon: 'fa-border-all',
            title: 'Clear borders',
            text: 'Each service has its own APIs, schemas, users, roles and secrets. Nothing of one account shows in another.',
        },
        {
            icon: 'fa-database',
            title: 'A database per service',
            text: 'Each service keeps its data in the database that suits it. Only its own secret holds the connection.',
        },
        {
            icon: 'fa-cubes',
            title: 'Packages of its own',
            text: 'Each account runs its code in sandboxes of its own, with the npm packages it added. A crash stays there.',
        },
        {
            icon: 'fa-code-branch',
            title: 'Deploy one, not all',
            text: 'Each service has its own repository and deployment hook. A release of Orders never redeploys Catalog.',
        },
        {
            icon: 'fa-user-group',
            title: 'A team per service',
            text: 'Each team owns the account of its service: its code, its data and its releases, on its own schedule.',
        },
        {
            icon: 'fa-right-to-bracket',
            title: 'Sign in once',
            text: 'People type their password at Identity only. Every service checks the token with a public key: no call to Identity.',
        },
        {
            icon: 'fa-heart-pulse',
            title: 'Identity is no single point',
            text: 'If Identity is down, people who signed in keep working. Only new sign-ins wait.',
        },
        {
            icon: 'fa-coins',
            title: 'One platform to pay for',
            text: 'The services share the servers. Quiet ones leave room for busy ones, instead of a half idle server each.',
        },
    ],
    videos: [V_MANAGEMENT_API, V_SIGN_IN_AND_SSO, V_GIT_INTEGRATION],
    faqs: [
        {
            q: 'What is shared between the services, and what is not?',
            a: 'Shared: the servers, Caddy and its certificates, API Maker DB and Redis. Separate: the API path, databases, schemas, '
                + 'custom APIs, hooks, events, schedulers, secrets, auth providers, API users, groups, sandboxes and Git repository of each account.',
        },
        {
            q: 'How is this different from the multi-project architecture?',
            a: 'It uses the same accounts. There, each account is a separate product. Here, the accounts are the services of one '
                + 'product: they call each other, share a sign-in and react to each other\'s events.',
        },
        {
            q: 'Can I use Google, Azure AD or AWS Cognito instead of my own Identity?',
            a: 'Yes. Add the same provider to every account, with the same client id. The app sends the token of that provider, '
                + 'and each service finds the person in its own table to get their groups.',
        },
        {
            q: 'How does a service know the roles of a person?',
            a: 'From the claims of the token: the validator returns them, and the code of the service reads them in '
                + 'g.req.auth.authCustom. A pre hook can narrow every query to the rows of that person.',
        },
        {
            q: 'Can each service have its own domain?',
            a: 'Yes. Add a site per domain to the Caddyfile, like catalog.example.com and orders.example.com, all passed to the same '
                + 'servers. The API path of the account stays in the URL.',
        },
        {
            q: 'Can a team work on its service without seeing the others?',
            a: 'Yes. Each admin account signs in to the panel on its own and sees only its own items. The root user manages the '
                + 'accounts and sees the whole installation.',
        },
    ],
};
