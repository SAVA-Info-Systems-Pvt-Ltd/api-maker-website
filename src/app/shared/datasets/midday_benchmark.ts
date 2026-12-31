// Made by build-work/datasets.ts (npm run generate-datasets) from the data itself : do not edit.
import type { SiteDataset } from '../dataset-ld';

export const MIDDAY_BENCHMARK: SiteDataset = {
    "id": "midday_benchmark",
    "group": "apps",
    "icon": "fa-file-invoice-dollar",
    "path": "/supabase-compatible-projects/midday#speed",
    "text": "The calls of an open source finance app, on API Maker and on Supabase.",
    "name": "Midday benchmark, self-hosted Supabase and API Maker",
    "aliases": [
        "Midday on API Maker and on Supabase : benchmark"
    ],
    "description": "How fast the backend of Midday, an open source finance app built on Supabase, answers on self-hosted Supabase and on API Maker. The same app data and the same calls, each backend alone on a virtual machine of 2 vCPUs and 4 GB of memory. 18 rows, one for each call on each backend : requests a second, p50 and p99 latency, and CPU. The JSON file also has every round, the memory at rest and the start time. Published by API Maker, one of the products measured.",
    "keywords": [
        "Midday",
        "Supabase",
        "self-hosted",
        "benchmark",
        "supabase-js",
        "API Maker",
        "finance app",
        "invoicing"
    ],
    "technique": "autocannon, 3 rounds of 30 s, each backend alone on the same virtual machine (QEMU)",
    "variables": [
        "Requests per second",
        "p50 latency",
        "p99 latency",
        "Realtime delivery",
        "CPU use",
        "Memory at rest",
        "Start time"
    ],
    "rows": 18,
    "columns": 10,
    "date": "2026-12-17",
    "covers": "2026-12-17",
    "published": "2026-12-17",
    "modified": "2026-12-31",
    "ld": "/supabase-compatible-projects/midday#speed",
    "files": [
        {
            "format": "JSON",
            "url": "/json/midday_benchmark.json",
            "kb": 10
        },
        {
            "format": "CSV",
            "url": "/json/midday_benchmark.csv",
            "kb": 2
        }
    ]
};
