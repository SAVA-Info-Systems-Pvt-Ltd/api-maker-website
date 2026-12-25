import { TOPIC_LOGOS } from '../topic-pages/topic-logos';

/*
 * API Maker Launchpad, in the Self Hosted tab of the pricing page. Every fact here is on /download (download.component.html) : change both.
 */
export type LaunchPlace = 'computer' | 'server';

// The two places it installs API Maker on, each drawn in the window of the app
export const LAUNCH_PLACES: { id: LaunchPlace; name: string; icon: string; title: string; path: string; steps: string[] }[] = [
    {
        id: 'computer', name: 'Your computer', icon: 'fa-laptop', title: 'Shop', path: '~/projects/shop',
        steps: ['Download API Maker, and check its hash', 'Start its Redis in Docker', 'Start your databases', 'Open the admin panel'],
    },
    {
        id: 'server', name: 'Your server', icon: 'fa-server', title: 'shop.example.com', path: 'Ubuntu, over SSH',
        steps: ['Connect to your Ubuntu server over SSH', 'Install API Maker and its Redis', 'Set up HTTPS for your domain', 'Add your databases, single or clustered'],
    },
];

export const LAUNCH_DATABASES = [TOPIC_LOGOS.postgresql, TOPIC_LOGOS.mysql, TOPIC_LOGOS.mariadb, TOPIC_LOGOS.mongodb];

export const LAUNCH_POINTS = [
    { icon: 'fa-database', name: 'Databases in one click', text: 'PostgreSQL, MySQL, MariaDB and MongoDB, several of each, ready in API Maker.' },
    { icon: 'fa-layer-group', name: 'Projects side by side', text: 'Each project has its own ports, and all of them run at the same time.' },
    { icon: 'fa-folder-open', name: 'All in one folder', text: 'The install, its settings, its logs and every database file stay in the folder you pick.' },
    { icon: 'fa-lock', name: 'Your server, with HTTPS', text: 'It installs API Maker on your Ubuntu server over SSH. You type no command.' },
    { icon: 'fa-arrows-rotate', name: 'Upgrades too', text: 'It upgrades the servers it installed, and moves a server of version 3 to version 4.' },
    { icon: 'fa-right-left', name: 'Moves you from Supabase', text: 'It moves your project, checks it, and can bring it back. Your app keeps supabase\u2011js.' },
];
