// Made by build-work/datasets.ts (npm run generate-datasets) from the data itself : do not edit.
import type { SiteDataset } from '../dataset-ld';

export const DIRECTUS_BENCHMARK: SiteDataset = {
    "id": "directus_benchmark",
    "group": "benchmarks",
    "icon": "fa-bolt",
    "path": "/compare/directus#benchmark",
    "text": "PostgreSQL, MySQL and MongoDB : every round of every API, and the five sets of Directus settings tried first.",
    "name": "Directus and API Maker benchmark on identical servers",
    "aliases": [
        "API Maker vs Directus benchmark"
    ],
    "description": "Directus 12.7.0 and API Maker 4.6.0 on identical cloud servers of 2 vCPUs and 4 GB of memory, with the same rows in PostgreSQL and MySQL, and MongoDB on API Maker. 57 rows, one for each call on each product and database : requests a second, latency, and the CPU each answer costs. The JSON file also has every round, the memory, the install and restart times, and the sets of Directus settings which were tried first. Published by API Maker, one of the products measured.",
    "keywords": [
        "Directus benchmark",
        "Directus",
        "headless CMS",
        "PostgreSQL",
        "MySQL",
        "MongoDB",
        "REST API",
        "requests per second",
        "self-hosted",
        "API Maker"
    ],
    "technique": "autocannon 8.0.0, 100 connections, 3 rounds of 15 s after 5 s of warm-up, the median of the rounds, over HTTP, from a second server",
    "variables": [
        "Requests per second",
        "p50 latency",
        "p99 latency",
        "CPU per request",
        "Memory at rest",
        "Memory under load",
        "Install time",
        "Restart time"
    ],
    "rows": 57,
    "columns": 14,
    "date": "2026-12-08",
    "covers": "2026-12-08",
    "published": "2026-12-08",
    "modified": "2026-12-31",
    "ld": "/compare/directus#benchmark",
    "files": [
        {
            "format": "JSON",
            "url": "/json/directus_benchmark.json",
            "kb": 36
        },
        {
            "format": "CSV",
            "url": "/json/directus_benchmark.csv",
            "kb": 8
        }
    ]
};
