import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FooterComponent } from '../footer/footer.component';
import { SeoService } from '../shared/seo.service';

interface Faq {
    q: string;
    a: string;
    link?: { text: string; url: string };   // an internal path (routerLink) or a full URL
}

/*
 * The questions of the FAQ page. The same list is the page and its structured data (FAQPage), so they never differ.
 * Every answer states what the product does today : check a fact in the docs or the code before changing it.
 */
const FAQS: Faq[] = [
    {
        q: 'What is API Maker?',
        a: 'An open source backend you run on your own servers. Connect your databases and every table gets secure REST APIs. You, or '
            + 'your AI assistant, write only the business logic in custom APIs, hooks, schedulers and events. It also answers '
            + 'Supabase\'s APIs, so a Supabase app can run on it.',
        link: { text: 'Open source', url: '/open-source' },
    },
    {
        q: 'How much does API Maker cost?',
        a: 'Nothing. It is free, under the Apache License 2.0, on your computer and on your servers, for commercial work too. There '
            + 'is no bill per user, per request or per server. API Maker Enterprise, with extras for large companies, is sold on AWS, '
            + 'Google Cloud and Azure Marketplace, and your cloud bills it.',
        link: { text: 'API Maker Enterprise', url: '/enterprise' },
    },
    {
        q: 'How do I try it?',
        a: 'Download API Maker Launchpad, a free desktop app for macOS, Windows and Linux: it runs API Maker and your databases on '
            + 'your computer, with no command to type. Or install API Maker with npm or Docker.',
        link: { text: 'Download Launchpad', url: '/download' },
    },
    {
        q: 'Can API Maker replace Supabase?',
        a: 'Yes, for an app which uses Supabase\'s APIs: REST, Auth, Storage, Realtime, Edge Functions and GraphQL. The app keeps '
            + 'supabase-js and changes one import, its users keep their passwords, and one command brings the project back if you '
            + 'change your mind.',
        link: { text: 'The Supabase alternative', url: '/supabase-alternative' },
    },
    {
        q: 'Does API Maker send my data anywhere?',
        a: 'No. It sends nothing about your databases, APIs, logs, code or users, and no usage numbers. Its admin panel asks npm '
            + 'whether a new version is out, and your server downloads the packages and images your code needs from their public '
            + 'registries. Nothing else leaves it unless you ask for it, such as a push to your Git repository.',
        link: { text: 'Privacy policy', url: '/privacy-policy' },
    },
    {
        q: 'Is API Maker open source?',
        a: 'Yes, under the Apache License 2.0: read it, change it, and use it in commercial work. What you build with it is yours '
            + 'too: your custom APIs, hooks, schemas and settings are files in your own Git repository.',
        link: { text: 'API Maker is open source', url: '/open-source' },
    },
    {
        q: 'Can I run API Maker on several servers?',
        a: 'Yes, on as many as you need. Keep API Maker\'s own data in MongoDB, give every server the same MongoDB and the same Redis, '
            + 'and put a load balancer in front. The servers work as one: shared schedulers with failover, WebSocket messages across '
            + 'servers, and a change saved on one is live on all.',
        link: { text: 'Deployment architectures', url: '/architectures' },
    },
    {
        q: 'How is it different from Supabase?',
        a: 'Both are open source. Supabase is a platform on PostgreSQL, hosted by Supabase or self-hosted in a dozen containers. API '
            + 'Maker is one program on your own server: it answers Supabase\'s APIs, and gives PostgreSQL, MySQL, MariaDB and MongoDB '
            + 'secure REST APIs, with your own logic beside them. There is no bill per request or per user.',
        link: { text: 'API Maker vs Supabase', url: '/compare/supabase' },
    },
    {
        q: 'How is it different from a framework like NestJS, Laravel or Spring Boot?',
        a: 'With a framework, your team writes and maintains every endpoint, access check, cache and deployment step, with or without '
            + 'an AI assistant. API Maker already has the APIs of every table, the access rules, validation, caching, logs, '
            + 'WebSockets and Git deployment: your team writes only the business logic.',
    },
    {
        q: 'Can AI coding assistants work with API Maker?',
        a: 'Yes. Every page of the docs exists as Markdown, with llms.txt for assistants. The local client puts your code in a Git '
            + 'folder with types for every table, npm run test runs your test cases, and the security report is a file in the '
            + 'repository that an assistant can read and fix. Every commit also writes an AGENTS.md, so Codex, Claude Code, '
            + 'Cursor or Copilot know the layout, the way code is written and the security rules before they start.',
        link: { text: 'Docs for AI assistants', url: 'https://docs.apimaker.dev/v4/docs/ai/llms.html' },
    },
    {
        q: 'Can several developers work on the same account at the same time?',
        a: 'Yes. Each developer runs the local client in their own editor with the sync token of the account: a save reaches the '
            + 'others and the admin panel within a second, every line of their terminals says who made the change, and the bar of '
            + 'the admin panel shows who is connected. The connection is encrypted and the sync token never travels. A developer '
            + 'can also get an account of their own, with their own secrets, branch and databases.',
        link: { text: 'Several developers, one sync token', url: 'https://docs.apimaker.dev/v4/docs/features/developer-tools.html#several-developers' },
    },
    {
        q: 'Which databases does API Maker support?',
        a: 'PostgreSQL, MySQL, MariaDB and MongoDB, several at once. TiDB and Percona XtraDB connect as MySQL. API Maker Enterprise '
            + 'adds SQL Server and Oracle.',
        link: { text: 'The REST API of each database', url: '/rest-api' },
    },
    {
        q: 'Can we connect to a database which is not supported out of the box?',
        a: 'Yes. A custom API can connect to any database that has a driver on npm. Add the package of the driver in the sandbox '
            + 'settings and use it in your custom APIs.',
    },
    {
        q: 'Which programming languages can I write my code in?',
        a: 'TypeScript and JavaScript, on Node.js, Bun or Deno. API Maker Enterprise adds Python, PHP, C#, Go, Rust, Java and Kotlin.',
        link: { text: 'TypeScript and runtimes', url: '/typescript' },
    },
    {
        q: 'Is API Maker built in Rust? Do I need Node.js on my server?',
        a: 'API Maker is one program written in Rust, which runs as one process on each server and uses every CPU core. Nothing of '
            + 'Node.js is installed on the server: code you write in TypeScript or JavaScript runs on Node.js, Bun or Deno inside '
            + 'Docker sandbox containers, which API Maker builds by itself.',
    },
    {
        q: 'We use API Maker v3. How do we upgrade?',
        a: 'Use the V3 to V4 Migration page of API Maker Launchpad. It keeps your MongoDB and Redis with their data, and puts '
            + 'everything back if a step fails.',
        link: { text: 'Upgrade from v3', url: 'https://docs.apimaker.dev/v4/docs/getting-started/upgrade-from-v3.html' },
    },
    {
        q: 'Can I go beyond the built-in features?',
        a: 'Yes. Run any SQL or MongoDB command with executeQuery, call stored procedures, add packages and programs to your sandbox '
            + 'image with your own Dockerfile, and call your other services over HTTP. Apps built on other backends can call the '
            + 'APIs of API Maker too, so a legacy system can move over step by step.',
    },
    {
        q: 'What can API Maker not do?',
        a: 'It does not stream video or audio, and long jobs do not belong in a request: every run of your code has a time limit, 13 '
            + 'seconds unless you change it. Run long jobs in a scheduler, or keep such a module as a separate service that calls API '
            + 'Maker.',
    },
    {
        q: 'Do you have another question?',
        a: 'Write to us from the contact page, or book a demo on your own use case.',
        link: { text: 'Contact us', url: '/contact' },
    },
];

@Component({
    selector: 'app-faq',
    standalone: true,
    imports: [FooterComponent, RouterLink],
    templateUrl: './faq.component.html',
    styleUrl: './faq.component.scss'
})
export class FaqComponent {
    readonly faqs = FAQS;

    constructor() {
        inject(SeoService).set({
            title: 'API Maker FAQ – Frequently Asked Questions',
            description: 'Common questions about API Maker: open source and free, replacing Supabase, many servers, what it sends, AI assistants, databases and upgrading from v3.',
            path: '/faq',
            crumbs: [{ name: 'FAQ', path: '/faq' }],
            faqs: FAQS.map(faq => ({ q: faq.q, a: faq.a })),
        });
    }

    isExternal(url: string): boolean {
        return url.startsWith('http');
    }
}
