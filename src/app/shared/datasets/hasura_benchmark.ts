// Made by build-work/datasets.ts (npm run generate-datasets) from the data itself : do not edit.
import type { SiteDataset } from '../dataset-ld';

export const HASURA_BENCHMARK: SiteDataset = {
    "id": "hasura_benchmark",
    "group": "benchmarks",
    "icon": "fa-bolt",
    "path": "/compare/hasura#benchmark",
    "text": "The same server, PostgreSQL and MongoDB : answers a second, latency and the CPU each answer costs.",
    "name": "Hasura v2, Hasura v3 and API Maker benchmark on the same server",
    "aliases": [
        "API Maker vs Hasura benchmark"
    ],
    "description": "Hasura v2.51.9, the Hasura v3 engine v2026.10.05 and API Maker 4.6.0 on the same cloud server of 2 vCPUs and 4 GB of memory, with the same rows in PostgreSQL and MongoDB. 47 rows, one for each call on each product : requests a second, latency, and the CPU each answer costs. Hasura answered GraphQL, API Maker REST. The JSON file also has the memory of every process, the install time, and the speed with 10 to 400 connections. Published by API Maker, one of the products measured.",
    "keywords": [
        "Hasura benchmark",
        "Hasura",
        "GraphQL",
        "REST API",
        "PostgreSQL",
        "MongoDB",
        "requests per second",
        "self-hosted",
        "API Maker"
    ],
    "technique": "autocannon 9.0.0, 100 connections, 2 rounds of 15 s after 5 s of warm-up, the average of the rounds, over HTTP, from a second server",
    "variables": [
        "Requests per second",
        "p50 latency",
        "p99 latency",
        "CPU per request",
        "Memory at rest",
        "Install time"
    ],
    "rows": 47,
    "columns": 14,
    "date": "2026-12-08",
    "covers": "2026-12-08",
    "published": "2026-12-08",
    "modified": "2026-12-31",
    "ld": "/compare/hasura#benchmark",
    "files": [
        {
            "format": "JSON",
            "url": "/json/hasura_benchmark.json",
            "kb": 29
        },
        {
            "format": "CSV",
            "url": "/json/hasura_benchmark.csv",
            "kb": 7
        }
    ]
};
