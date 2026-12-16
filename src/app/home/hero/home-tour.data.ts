/*
 * Written by api_maker_video_work_rust/videos/1_product_animation/web.ts : do not edit by hand.
 *
 * The tour of the home page : a 6-minute video of the 30 tools of the hero, in its five sections, on the
 * real admin panel (the cut of the product animation that starts on the board of the tools and ends on it), where each
 * band and each tool starts in it (seconds), for the chapters of the player and the jump of each tool of the list.
 */

export interface TourBand {
    key: 'development' | 'testing' | 'deployment' | 'security' | 'maintenance';
    name: string;
    start: number;
    end: number;
}

export interface TourTool {
    name: string;
    band: TourBand['key'];
    start: number;
}

export const TOUR = {
    src: 'https://images.apimaker.dev/prod/api_maker_website/api-maker-tour.mp4',
    poster: '/assets/tour/poster-1920.webp',
    posterSrcset: '/assets/tour/poster-1280.webp 1280w, /assets/tour/poster-1920.webp 1920w',
    width: 1600,
    height: 900,
    seconds: 351.13,
    bytes: 25145659,
    bands: [
        {
            "key": "development",
            "name": "Development",
            "start": 1.07,
            "end": 102.9
        },
        {
            "key": "testing",
            "name": "Testing",
            "start": 102.9,
            "end": 173.9
        },
        {
            "key": "deployment",
            "name": "Deployment",
            "start": 173.9,
            "end": 231.9
        },
        {
            "key": "security",
            "name": "Security",
            "start": 231.9,
            "end": 289.9
        },
        {
            "key": "maintenance",
            "name": "Maintenance",
            "start": 289.9,
            "end": 347.4
        }
    ] as TourBand[],
    tools: [
        {
            "name": "API Generator",
            "band": "development",
            "start": 2.6
        },
        {
            "name": "Function Runtime",
            "band": "development",
            "start": 13.27
        },
        {
            "name": "Code Standards & ORM",
            "band": "development",
            "start": 24.1
        },
        {
            "name": "Realtime & Jobs Engine",
            "band": "development",
            "start": 35.6
        },
        {
            "name": "SSR Website Builder",
            "band": "development",
            "start": 46.6
        },
        {
            "name": "Multi-Tenant & Microservices",
            "band": "development",
            "start": 57.77
        },
        {
            "name": "API Docs Generator",
            "band": "development",
            "start": 69.1
        },
        {
            "name": "Cache Manager",
            "band": "development",
            "start": 79.77
        },
        {
            "name": "Migration Manager",
            "band": "development",
            "start": 91.1
        },
        {
            "name": "Test Runner",
            "band": "testing",
            "start": 104.43
        },
        {
            "name": "API Testing UI",
            "band": "testing",
            "start": 115.43
        },
        {
            "name": "Debugger",
            "band": "testing",
            "start": 127.6
        },
        {
            "name": "Cloud IDE",
            "band": "testing",
            "start": 140.27
        },
        {
            "name": "AI Assistant",
            "band": "testing",
            "start": 151.1
        },
        {
            "name": "AI MCP Server",
            "band": "testing",
            "start": 162.6
        },
        {
            "name": "Launchpad",
            "band": "deployment",
            "start": 175.43
        },
        {
            "name": "Deploy Pipeline",
            "band": "deployment",
            "start": 186.77
        },
        {
            "name": "Import & Export",
            "band": "deployment",
            "start": 198.6
        },
        {
            "name": "Built-in SSL & Proxy",
            "band": "deployment",
            "start": 209.6
        },
        {
            "name": "Health Analyzer",
            "band": "deployment",
            "start": 220.6
        },
        {
            "name": "Vulnerability Analyzer",
            "band": "security",
            "start": 233.43
        },
        {
            "name": "Authorization",
            "band": "security",
            "start": 244.6
        },
        {
            "name": "Security Shield",
            "band": "security",
            "start": 255.77
        },
        {
            "name": "Secrets Vault",
            "band": "security",
            "start": 266.93
        },
        {
            "name": "Code Sandboxes",
            "band": "security",
            "start": 278.77
        },
        {
            "name": "Health Observer",
            "band": "maintenance",
            "start": 291.43
        },
        {
            "name": "Auto Indexer",
            "band": "maintenance",
            "start": 302.77
        },
        {
            "name": "Backup Manager",
            "band": "maintenance",
            "start": 313.6
        },
        {
            "name": "Database Cloner",
            "band": "maintenance",
            "start": 324.77
        },
        {
            "name": "Vulnerability Observer",
            "band": "maintenance",
            "start": 335.6
        }
    ] as TourTool[],
};
