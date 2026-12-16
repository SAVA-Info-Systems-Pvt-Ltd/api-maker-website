/*
 * Content of the architecture pages : the list at /architectures and one page per architecture.
 * The live diagram of each architecture is its scene (scenes/), found by the same slug.
 */

import type { VideoEntry } from '../videos/videos.types';

export type ArchLevel = 1 | 2 | 3 | 4 | 5;

export interface ArchBenefit {
    icon: string; // Font Awesome class
    title: string;
    text: string;
}

// One kind of server of the architecture, and how to size it
export interface ArchServer {
    role: string;
    count: string;  // ×1, ×3, 2+...
    icon: string;
    cpu: string;
    ram: string;
    disk: string;
    runs: string[];
    ports?: string[];
    note?: string;
}

// A command or a configuration file to copy
export interface ArchSnippet {
    title: string;
    file: string;  // shown in the header of the code block
    code: string;
    lang?: 'env' | 'bash' | 'json' | 'text'; // colors of the code, guessed from the file when missing
    note?: string;
}

export interface ArchFaq {
    q: string;
    a: string;
}

// What an architecture gives, for the comparison table of the list
export interface ArchTraits {
    scaleOut: boolean;     // more servers, more capacity
    noSpof: boolean;       // survives the loss of any one server
    dataTier: boolean;     // the databases run on servers of their own
    nearUsers: boolean;    // users are served from a place near them
    multiCloud: boolean;   // several providers or your own data center
    isolation: boolean;    // a space per project (API Maker Enterprise : a database per customer)
}

export interface ArchInfo {
    slug: string;
    level: ArchLevel;
    name: string;
    tagline: string;     // one line, under the name
    summary: string;     // a few lines : cards of the list, start of the page
    icon: string;
    servers: string;     // 1 VPS, 5+ VPS...
    capacity: string;    // from the benchmark of the home page
    clients?: string;    // WebSocket clients connected at the same time, from the WebSocket benchmark of the home page
    bestFor: string[];
    metaTitle: string;
    metaDescription: string;
    traits: ArchTraits;
    benefits: ArchBenefit[];
    serverRoles: ArchServer[];
    snippets: ArchSnippet[];
    tradeoffs: string[];
    next?: { slug: string; why: string };
    // What it uses of API Maker Enterprise, in one sentence : only the architectures of ENTERPRISE_ARCHITECTURES
    // (src/app/shared/editions.ts). The others run on the open source API Maker, on one server or many
    enterprise?: string;
    videos?: VideoEntry[];   // from src/app/videos/data/videos, one import each : the first one plays on the page
    faqs: ArchFaq[];
}

export const ARCH_LEVELS: Record<ArchLevel, { name: string; text: string; icon: string }> = {
    1: { name: 'Start', text: 'One or two servers. Live in minutes, every feature included.', icon: 'fa-seedling' },
    2: { name: 'Grow', text: 'Separate tiers and a proper release flow, ready to add servers.', icon: 'fa-arrow-trend-up' },
    3: { name: 'Scale', text: 'Several API servers, real-time events everywhere, many projects.', icon: 'fa-layer-group' },
    4: { name: 'Resilient', text: 'Clusters and replicas: no single server can take you down.', icon: 'fa-shield-halved' },
    5: { name: 'Global', text: 'Servers on several continents and clouds, near every user.', icon: 'fa-earth-americas' },
};
