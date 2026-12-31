// Made by build-work/datasets.ts (npm run generate-datasets) from the data itself : do not edit.
import type { SiteDataset } from '../dataset-ld';

export const ATOMIC_CRM_BENCHMARK: SiteDataset = {
    "id": "atomic_crm_benchmark",
    "group": "apps",
    "icon": "fa-address-book",
    "path": "/supabase-compatible-projects/atomic-crm#speed",
    "text": "Whole screens a second and single calls of an open source CRM, on both.",
    "name": "Atomic CRM benchmark, self-hosted Supabase and API Maker",
    "aliases": [
        "Atomic CRM on API Maker and on Supabase : benchmark"
    ],
    "description": "How fast the backend of Atomic CRM, an open source CRM built on Supabase, answers on self-hosted Supabase and on API Maker. The same app data and the same calls, each backend alone on a virtual machine of 2 vCPUs and 4 GB of memory. 28 rows, one for each call on each backend : whole screens a second, requests a second, p50 and p99 latency, and CPU. The JSON file also has every round, the memory at rest and the start time. Published by API Maker, one of the products measured.",
    "keywords": [
        "Atomic CRM",
        "Supabase",
        "self-hosted",
        "benchmark",
        "supabase-js",
        "API Maker",
        "open source CRM",
        "react-admin"
    ],
    "technique": "autocannon, 3 rounds of 20 s, each backend alone on the same virtual machine (QEMU)",
    "variables": [
        "Screens per second",
        "Requests per second",
        "p50 latency",
        "p99 latency",
        "CPU use",
        "Memory at rest",
        "Start time"
    ],
    "rows": 28,
    "columns": 11,
    "date": "2026-12-22",
    "covers": "2026-12-22",
    "published": "2026-12-22",
    "modified": "2026-12-31",
    "ld": "/supabase-compatible-projects/atomic-crm#speed",
    "files": [
        {
            "format": "JSON",
            "url": "/json/atomic_crm_benchmark.json",
            "kb": 15
        },
        {
            "format": "CSV",
            "url": "/json/atomic_crm_benchmark.csv",
            "kb": 3
        }
    ]
};
