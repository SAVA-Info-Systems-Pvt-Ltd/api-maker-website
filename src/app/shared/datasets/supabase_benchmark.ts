// Made by build-work/datasets.ts (npm run generate-datasets) from the data itself : do not edit.
import type { SiteDataset } from '../dataset-ld';

export const SUPABASE_BENCHMARK: SiteDataset = {
    "id": "supabase_benchmark",
    "group": "benchmarks",
    "icon": "fa-bolt",
    "path": "/compare/supabase#benchmark",
    "text": "The same rows on two identical servers, over HTTPS : answers a second, p50, p99 and the first call after a restart.",
    "name": "Self-hosted Supabase and API Maker benchmark on identical servers",
    "aliases": [
        "API Maker vs Supabase benchmark"
    ],
    "description": "Self-hosted Supabase 0.8.6 and API Maker 4.6.0 on two identical cloud servers of 2 vCPUs and 4 GB of memory, with the same rows in PostgreSQL and HTTPS on both. 26 rows, one for each call on each product : reads, reads with a row rule, inserts, updates and custom code, with the requests a second, the latency and the first call after a restart. The JSON file also has the memory, the install and restart times, and the speed with 10 to 500 connections. Published by API Maker, one of the products measured.",
    "keywords": [
        "Supabase benchmark",
        "self-hosted Supabase",
        "PostgREST",
        "Edge Functions",
        "PostgreSQL",
        "REST API",
        "requests per second",
        "API Maker"
    ],
    "technique": "autocannon 8.0.0, 100 connections, 2 rounds of 15 s after 5 s of warm-up, the average of the rounds, over HTTPS, from a second server",
    "variables": [
        "Requests per second",
        "p50 latency",
        "p99 latency",
        "First call after a restart",
        "Memory at rest",
        "Install time",
        "Restart time"
    ],
    "rows": 26,
    "columns": 13,
    "date": "2026-12-08",
    "covers": "2026-12-08",
    "published": "2026-12-08",
    "modified": "2026-12-31",
    "ld": "/compare/supabase#benchmark",
    "files": [
        {
            "format": "JSON",
            "url": "/json/supabase_benchmark.json",
            "kb": 14
        },
        {
            "format": "CSV",
            "url": "/json/supabase_benchmark.csv",
            "kb": 4
        }
    ]
};
