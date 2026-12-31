// Made by build-work/datasets.ts (npm run generate-datasets) from the data itself : do not edit.
import type { SiteDataset } from '../dataset-ld';

export const BACKEND_BENCHMARKS: SiteDataset = {
    "id": "backend_benchmarks",
    "group": "benchmarks",
    "icon": "fa-table",
    "path": "/datasets#backend-benchmarks",
    "text": "Every measurement of this site in the same columns : product, version, server, database, call, answers a second, p50 and p99. Made to filter and to chart.",
    "name": "Backend benchmarks in one table, Supabase, Hasura, Directus and API Maker",
    "description": "Every speed measurement of apimaker.dev in the same columns, 517 rows : the product and its version, the machine, the protocol, the database, the call, the answers a second, p50 and p99 latency and the errors. Made to filter and to chart. Compare rows of the same benchmark only : another one ran on another machine, with other data. The column \"source\" has the page with the method. Published by API Maker, one of the products measured.",
    "keywords": [
        "backend benchmark",
        "REST API benchmark",
        "Supabase",
        "Hasura",
        "Directus",
        "PostgreSQL",
        "MySQL",
        "MongoDB",
        "requests per second",
        "latency",
        "API Maker"
    ],
    "technique": "autocannon ; the page of each benchmark, in the column \"source\", has its method",
    "variables": [
        "Requests per second",
        "p50 latency",
        "p99 latency",
        "Screens per second",
        "Errors"
    ],
    "rows": 517,
    "columns": 18,
    "date": "2026-12-27",
    "covers": "2026-10-12/2026-12-27",
    "published": "2026-12-31",
    "modified": "2026-12-31",
    "ld": "/datasets#backend-benchmarks",
    "files": [
        {
            "format": "JSON",
            "url": "/json/backend_benchmarks.json",
            "kb": 293
        },
        {
            "format": "CSV",
            "url": "/json/backend_benchmarks.csv",
            "kb": 130
        }
    ]
};
