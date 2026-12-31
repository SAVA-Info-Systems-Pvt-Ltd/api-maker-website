// Made by build-work/datasets.ts (npm run generate-datasets) from the data itself : do not edit.
import type { SiteDataset } from '../dataset-ld';

export const GRIDA_BENCHMARK: SiteDataset = {
    "id": "grida_benchmark",
    "group": "apps",
    "icon": "fa-pen-ruler",
    "path": "/supabase-compatible-projects/grida#speed",
    "text": "Screens and calls of an open source design tool. The JSON has its live cursors.",
    "name": "Grida benchmark, self-hosted Supabase and API Maker",
    "aliases": [
        "Grida on API Maker and on Supabase : benchmark"
    ],
    "description": "How fast the backend of Grida, an open source design tool built on Supabase, answers on self-hosted Supabase and on API Maker. The same app data and the same calls, each backend alone on a virtual machine of 2 vCPUs and 4 GB of memory. 32 rows, one for each call on each backend : whole screens a second, requests a second, p50 and p99 latency, and CPU. The JSON file also has every round, the memory at rest and the start time. Published by API Maker, one of the products measured.",
    "keywords": [
        "Grida",
        "Supabase",
        "self-hosted",
        "benchmark",
        "supabase-js",
        "API Maker",
        "design tool",
        "pgvector"
    ],
    "technique": "autocannon, 3 rounds of 15 s, each backend alone on the same virtual machine (QEMU)",
    "variables": [
        "Screens per second",
        "Requests per second",
        "p50 latency",
        "p99 latency",
        "Latency of live cursors",
        "CPU use",
        "Memory at rest",
        "Start time"
    ],
    "rows": 32,
    "columns": 11,
    "date": "2026-12-27",
    "covers": "2026-12-27",
    "published": "2026-12-27",
    "modified": "2026-12-31",
    "ld": "/supabase-compatible-projects/grida#speed",
    "files": [
        {
            "format": "JSON",
            "url": "/json/grida_benchmark.json",
            "kb": 18
        },
        {
            "format": "CSV",
            "url": "/json/grida_benchmark.csv",
            "kb": 4
        }
    ]
};
