/*
 * Written by api_maker_video_work_rust/videos/1_product_animation/web.ts : do not edit by hand.
 *
 * The tour of the home page : a 3-minute video of the 16 tools of the hero, in its 4 sections, on the
 * real admin panel (the cut of the product animation that starts on the board of the tools and ends on it), where each
 * band and each tool starts in it (seconds), for the chapters of the player and the jump of each tool of the list.
 */

export interface TourBand {
    key: 'development' | 'testing' | 'deployment' | 'security';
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
    seconds: 192.47,
    bytes: 13652561,
    bands: [
        {
            "key": "development",
            "name": "Development",
            "start": 1.07,
            "end": 81.07
        },
        {
            "key": "testing",
            "name": "Testing",
            "start": 81.07,
            "end": 105.73
        },
        {
            "key": "deployment",
            "name": "Deployment",
            "start": 105.73,
            "end": 130.57
        },
        {
            "key": "security",
            "name": "Security",
            "start": 130.57,
            "end": 188.73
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
            "start": 13.43
        },
        {
            "name": "Code Standards & ORM",
            "band": "development",
            "start": 24.27
        },
        {
            "name": "Realtime & Jobs Engine",
            "band": "development",
            "start": 35.77
        },
        {
            "name": "SSR Website Builder",
            "band": "development",
            "start": 46.77
        },
        {
            "name": "Cache Manager",
            "band": "development",
            "start": 57.93
        },
        {
            "name": "Migration Manager",
            "band": "development",
            "start": 69.27
        },
        {
            "name": "Test Runner",
            "band": "testing",
            "start": 82.6
        },
        {
            "name": "API Testing UI",
            "band": "testing",
            "start": 93.6
        },
        {
            "name": "Launchpad",
            "band": "deployment",
            "start": 107.27
        },
        {
            "name": "Deploy Pipeline",
            "band": "deployment",
            "start": 118.6
        },
        {
            "name": "Vulnerability Analyzer",
            "band": "security",
            "start": 132.1
        },
        {
            "name": "Authorization",
            "band": "security",
            "start": 143.6
        },
        {
            "name": "Security Shield",
            "band": "security",
            "start": 154.77
        },
        {
            "name": "Secrets Vault",
            "band": "security",
            "start": 165.93
        },
        {
            "name": "Code Sandboxes",
            "band": "security",
            "start": 177.77
        }
    ] as TourTool[],
};
