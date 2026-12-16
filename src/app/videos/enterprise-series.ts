import type { EnterprisePart } from './videos.types';

/*
 * The videos about what API Maker Enterprise alone has : a series of their own, apart from the course of /videos (owner's rule,
 * 16 Dec 2026). It starts from /enterprise, and its page is /enterprise/videos. build-work/videos/generate.ts reads this
 * list : it numbers these videos in this order, from 1, and leaves them out of the course, of its parts and of the videos the
 * others name. A new video about an Enterprise feature is added here, then `npm run generate-videos`.
 */
export const ENTERPRISE_SERIES: Omit<EnterprisePart, 'seconds'>[] = [
    {
        id: 'ai', name: 'AI in the admin panel', icon: 'fa-wand-magic-sparkles', tone: 'violet',
        text: 'A chat which builds and tests, the AI apps you already use, and reports by mail.',
        videos: ['ai-assistant', 'ai-mcp-server', 'health-check-ai-reporting'],
    },
    {
        id: 'code', name: 'Languages, IDE and debugger', icon: 'fa-laptop-code', tone: 'blue',
        text: 'Eight languages for your code, an editor for all of it, and breakpoints in each one.',
        videos: [
            'eight-languages', 'native-languages-panel', 'native-languages', 'ide', 'debugging', 'debugging-every-language',
            'translated-error-messages',
        ],
    },
    {
        id: 'data', name: 'Databases and customers', icon: 'fa-database', tone: 'teal',
        text: 'A database for each customer or developer, copies from one place to another, and backups.',
        videos: ['multi-tenant', 'database-name-masking', 'import-export', 'automatic-backup'],
    },
    {
        id: 'speed', name: 'Speed and limits', icon: 'fa-gauge-high', tone: 'amber',
        text: 'Indexes that find themselves, and how often each caller may call.',
        videos: ['index-maker', 'automatic-indexes', 'rate-limiting'],
    },
    {
        id: 'operations', name: 'Run it in production', icon: 'fa-server', tone: 'green',
        text: 'HTTPS with nothing in front, the numbers of every API, and packages kept safe.',
        videos: ['built-in-web-server', 'analytics-and-monitoring', 'vulnerability-tools'],
    },
];

export const ENTERPRISE_VIDEOS = new Set(ENTERPRISE_SERIES.flatMap(part => part.videos));

export const isEnterpriseVideo = (slug: string): boolean => ENTERPRISE_VIDEOS.has(slug);
