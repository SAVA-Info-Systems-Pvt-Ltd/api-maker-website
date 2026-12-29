import type { TopicPage } from './topic-page.types';
import { ENTERPRISE, MARKETPLACE_WORDS, OPEN_SOURCE, PACKAGES, PUBLISHED, listWords } from '../shared/editions';
import { screen } from '../shared/walk/screens';
import { installerSteps } from './rest-api.walk';

/*
 * Install API Maker (/api-maker-one-click-install-options) : the desktop app, npm, Docker, and a script for the first start of
 * a new server. Until 16 Dec 2026 the page sold the one-line installer of Enterprise and its 7-day trial (the component
 * src/app/one-click-install, off the routes since) : API Maker is open source, and Enterprise is on the marketplaces only.
 *
 * Every command is the one of its own documentation : check it there before changing it.
 * - npm : the help of `api-maker` (api_maker_community/api_maker_be/scripts/release/npm/bin/api-maker.js), ports 48246 and 4626.
 * - Docker : the Compose file this site serves (public/v4/docker-compose.yml, the one of
 *   api_maker_community/api_maker_be/scripts/release/docker), ports 38246 and 4626.
 */

const DOCS = 'https://docs.apimaker.dev/v4/docs/getting-started';

export const INSTALL_PAGE: TopicPage = {
    path: '/api-maker-one-click-install-options',
    name: 'Install API Maker',
    metaTitle: 'Install API Maker: Desktop App, npm or Docker',
    metaDescription: 'Install the open source API Maker on your computer or your server: a desktop app, a few npm commands, or Docker Compose. Free, with no account to make.',
    chip: { icon: 'fa-download', label: 'Install' },
    edition: 'open',
    title: 'Install API Maker, your way',
    answer: 'API Maker is open source and installs in minutes. Launchpad, a desktop app for macOS, Windows and Linux, does it for you, on '
        + 'your computer or on your own Ubuntu server. Or use npm, or Docker Compose. API Maker keeps its own data in SQLite, inside '
        + 'itself, so there is no database to set up for it.',
    factsTitle: 'At a glance',
    facts: [
        { icon: 'fa-laptop-code', label: 'Your computer', value: 'macOS, Windows or Linux' },
        { icon: 'fa-server', label: 'Your server', value: 'Any Linux server' },
        { icon: 'fa-brands fa-docker', label: 'Needs', value: 'Docker, for Redis and for your code' },
        { icon: 'fa-memory', label: 'To start', value: '1 CPU core, 1 GB of memory' },
        { icon: 'fa-code-fork', label: 'Price', value: `Free, ${OPEN_SOURCE.licenseName}` },
    ],
    actions: [
        { label: 'Download Launchpad', icon: 'fa-download', path: '/download' },
        { label: 'Read the docs', icon: 'fa-book', url: `${DOCS}/local-run.html` },
    ],
    sections: [
        {
            kind: 'cards',
            id: 'ways',
            nav: { label: 'Three ways', icon: 'fa-layer-group' },
            title: 'Three ways to',
            accent: 'install it',
            cards: [
                { icon: 'fa-rocket', title: 'Launchpad, no command', text: 'A desktop app which installs API Maker, its Redis and your databases, on your computer or on your Ubuntu server over SSH, with HTTPS.', path: '/download' },
                { icon: 'fa-brands fa-npm', title: 'npm', text: 'On Linux, macOS or Windows, with Node.js and Docker. Good for a developer\'s computer.', ...(PUBLISHED.npmEngine ? { url: PUBLISHED.npmEngine } : {}) },
                { icon: 'fa-brands fa-docker', title: 'Docker Compose', text: 'One file for any Linux server : API Maker and its Redis, for amd64 and arm64.', url: `${DOCS}/install-with-docker.html` },
            ],
        },
        {
            kind: 'code',
            id: 'npm',
            nav: { label: 'npm', icon: 'fa-terminal' },
            title: 'With',
            accent: 'npm',
            intro: 'It needs Node.js 18 or newer, and Docker. Node.js only starts API Maker : the server is one Rust program.',
            snippets: [
                {
                    title: 'On Linux, macOS or Windows',
                    file: 'terminal',
                    lang: 'bash',
                    code: [
                        `npm install -g ${PACKAGES.engine}`,
                        'mkdir my-backend && cd my-backend',
                        'api-maker init --docker     # its settings, and a Redis in Docker',
                        'api-maker                   # the APIs on port 48246, the admin panel on port 4626',
                    ].join('\n'),
                    note: 'Everything stays in that folder : the settings in .env, the data in data/.',
                },
                {
                    title: 'What it prints when it is ready',
                    file: 'terminal',
                    lang: 'text',
                    code: [
                        "INFO ✅ Embedded store (SQLite) opened for API Maker's data.",
                        'INFO ✅ Admin panel served on port : http://0.0.0.0:4626',
                        'INFO ✅ Server started on port : http://0.0.0.0:48246 (10 worker threads)',
                    ].join('\n'),
                    note: 'One worker thread for each core of the machine. It was ready in the same second we started it.',
                },
            ],
        },
        {
            kind: 'code',
            id: 'docker',
            nav: { label: 'Docker', icon: 'fa-box' },
            title: 'With',
            accent: 'Docker Compose',
            intro: 'On a Linux server with Docker. The same commands upgrade it later : your data stays in /var/lib/api-maker.',
            snippets: [
                {
                    title: 'On any Linux server',
                    file: 'terminal',
                    lang: 'bash',
                    code: [
                        'mkdir -p /opt/api-maker && cd /opt/api-maker',
                        'curl -fsSLO https://apimaker.dev/v4/docker-compose.yml',
                        'docker compose up -d        # the APIs on port 38246, the admin panel on port 4626',
                    ].join('\n'),
                    note: 'Upgrade : docker compose pull && docker compose up -d.',
                },
                {
                    title: 'At the first start of a new Ubuntu server',
                    file: 'user-data.sh',
                    lang: 'bash',
                    code: [
                        '#!/bin/bash',
                        '# Docker, then API Maker and its Redis',
                        'curl -fsSL https://get.docker.com | sh',
                        'mkdir -p /opt/api-maker && cd /opt/api-maker',
                        'curl -fsSLO https://apimaker.dev/v4/docker-compose.yml',
                        'docker compose up -d',
                    ].join('\n'),
                    note: 'Paste it as the user data of the server, where your cloud asks for it. It installs API Maker while the server starts.',
                },
            ],
        },
        {
            kind: 'walk',
            id: 'after',
            nav: { label: 'After the install', icon: 'fa-flag-checkered' },
            title: 'Then,',
            accent: 'your first API',
            intro: 'The panel can take you by the hand. Or follow these steps : they need no database of yours.',
            steps: [
                {
                    title: 'Sign in',
                    text: 'Open port 4626 in your browser. The docs give the first sign-in : change its passwords at once. Then the panel offers a tour of six steps, on the real pages.',
                    screen: screen('panel-tour', 'The admin panel of API Maker after the first sign-in, with the offer to build a first API step by step'),
                },
                ...installerSteps(),
                {
                    title: 'Before others use it : HTTPS',
                    text: 'On a server, Caddy or Nginx ends TLS in front of API Maker. Launchpad sets Caddy up for you, with the certificate.',
                    link: { label: 'Nine things to lock before an API is public', path: '/guides/how-to-secure-a-postgresql-api' },
                },
            ],
        },
        {
            kind: 'cards',
            title: 'What',
            accent: 'next',
            cards: [
                { icon: 'fa-right-left', title: 'Bring a Supabase project', text: 'Your app keeps supabase-js and changes one import. One command moves a project.', path: '/supabase-alternative/migrate' },
                { icon: 'fa-server', title: 'Add servers', text: 'Several servers share one MongoDB and one Redis, and work as one.', path: '/architectures' },
                { icon: 'fa-building', title: ENTERPRISE.name, text: `Extras for large companies, on ${MARKETPLACE_WORDS}.`, path: ENTERPRISE.path },
            ],
        },
    ],
    faqs: [
        { q: 'How do I install an API server?', a: 'Take a program which serves the APIs, and give it a place to run. With API Maker : let Launchpad install it, or type a few npm commands, or start one Docker Compose file. Then connect a database, and its tables answer.' },
        { q: 'Do I need a license key?', a: `No. API Maker is free and open source, under the ${OPEN_SOURCE.licenseName}, on as many servers as you want.` },
        { q: 'What does API Maker need to run?', a: 'Docker, for its Redis and for the sandboxes which run your code. A server with 1 CPU core and 1 GB of memory is enough to start.' },
        { q: 'Which databases can I connect?', a: `${listWords(OPEN_SOURCE.databases)}, on any server API Maker can reach. Nothing in them is changed.` },
        { q: 'Where is the data of API Maker?', a: 'In SQLite files : in the folder you started it in with npm, in /var/lib/api-maker with Docker. Your own databases stay where they are.' },
        { q: 'How do I upgrade?', a: 'Run npm install -g again, or docker compose pull && docker compose up -d. Launchpad upgrades the servers it installed.' },
    ],
    related: [
        { label: 'Download Launchpad', path: '/download', text: 'The desktop app for macOS, Windows and Linux', icon: 'fa-download' },
        { label: 'Open source', path: '/open-source', text: 'What API Maker does, and its license', icon: 'fa-code-fork' },
        { label: 'Supabase alternative', path: '/supabase-alternative', text: 'The open source, drop-in replacement for Supabase', icon: 'fa-right-left' },
        { label: 'Deployment architectures', path: '/architectures', text: 'From one server to a global fleet', icon: 'fa-diagram-project' },
    ],
};
