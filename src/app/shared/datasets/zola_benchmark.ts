// Made by build-work/datasets.ts (npm run generate-datasets) from the data itself : do not edit.
import type { SiteDataset } from '../dataset-ld';

export const ZOLA_BENCHMARK: SiteDataset = {
    "id": "zola_benchmark",
    "group": "apps",
    "icon": "fa-comments",
    "path": "/supabase-compatible-projects/zola#speed",
    "text": "Screens and calls of an open source AI chat, alone and with the app on the same machine.",
    "name": "Zola benchmark, self-hosted Supabase and API Maker",
    "aliases": [
        "Zola on API Maker and on Supabase : benchmark"
    ],
    "description": "How fast the backend of Zola, an open source AI chat built on Supabase, answers on self-hosted Supabase and on API Maker. The same app data and the same calls, each backend alone on a virtual machine of 2 vCPUs and 4 GB of memory. 36 rows, one for each call on each backend : whole screens a second, requests a second, p50 and p99 latency, CPU and memory, for the backend alone and with the app on the same machine. The JSON file also has every round, the memory at rest and the start time. Published by API Maker, one of the products measured.",
    "keywords": [
        "Zola",
        "Supabase",
        "self-hosted",
        "benchmark",
        "supabase-js",
        "API Maker",
        "AI chat",
        "Next.js"
    ],
    "technique": "autocannon, 3 rounds of 12 s, each backend alone on the same virtual machine (QEMU)",
    "variables": [
        "Screens per second",
        "Requests per second",
        "p50 latency",
        "p99 latency",
        "Latency of live updates",
        "CPU use",
        "Memory at rest",
        "Start time"
    ],
    "rows": 36,
    "columns": 13,
    "date": "2026-12-27",
    "covers": "2026-12-27",
    "published": "2026-12-27",
    "modified": "2026-12-31",
    "ld": "/supabase-compatible-projects/zola#speed",
    "files": [
        {
            "format": "JSON",
            "url": "/json/zola_benchmark.json",
            "kb": 21
        },
        {
            "format": "CSV",
            "url": "/json/zola_benchmark.csv",
            "kb": 5
        }
    ]
};
