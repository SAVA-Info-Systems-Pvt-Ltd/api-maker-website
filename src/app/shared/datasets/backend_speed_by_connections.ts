// Made by build-work/datasets.ts (npm run generate-datasets) from the data itself : do not edit.
import type { SiteDataset } from '../dataset-ld';

export const BACKEND_SPEED_BY_CONNECTIONS: SiteDataset = {
    "id": "backend_speed_by_connections",
    "group": "benchmarks",
    "icon": "fa-chart-line",
    "path": "/datasets#speed-by-connections",
    "text": "The same read with 10 to 500 connections at once : answers a second, p99 latency and errors of each product.",
    "name": "Backend speed by number of connections, Supabase, Hasura, Directus and API Maker",
    "description": "What happens to a self-hosted backend when more clients ask at the same time. 45 rows : each product reads the same table of ten rows with 10 to 500 connections at once, and each row has the answers a second, the p99 latency and the errors. Three runs on cloud servers of 2 vCPUs and 4 GB : compare rows of the same run. Published by API Maker, one of the products measured.",
    "keywords": [
        "load test",
        "concurrent connections",
        "latency",
        "requests per second",
        "Supabase",
        "Hasura",
        "Directus",
        "self-hosted",
        "API Maker"
    ],
    "technique": "autocannon from a second server, one run for each number of connections",
    "variables": [
        "Requests per second",
        "p99 latency",
        "Errors"
    ],
    "rows": 45,
    "columns": 10,
    "date": "2026-12-08",
    "covers": "2026-12-08",
    "published": "2026-12-31",
    "modified": "2026-12-31",
    "ld": "/datasets#speed-by-connections",
    "files": [
        {
            "format": "JSON",
            "url": "/json/backend_speed_by_connections.json",
            "kb": 15
        },
        {
            "format": "CSV",
            "url": "/json/backend_speed_by_connections.csv",
            "kb": 5
        }
    ]
};
