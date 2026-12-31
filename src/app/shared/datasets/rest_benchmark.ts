// Made by build-work/datasets.ts (npm run generate-datasets) from the data itself : do not edit.
import type { SiteDataset } from '../dataset-ld';

export const REST_BENCHMARK: SiteDataset = {
    "id": "rest_benchmark",
    "group": "benchmarks",
    "icon": "fa-gauge-high",
    "path": "/benchmarks#requests",
    "text": "API Maker from 1 to 8 vCPUs on MongoDB, PostgreSQL and MySQL : answers a second of each API, memory, and the price of the server.",
    "name": "REST API benchmark on seven cloud servers, PostgreSQL, MySQL and MongoDB",
    "aliases": [
        "API Maker benchmark : requests a second on Linode servers"
    ],
    "description": "Requests a second of the REST APIs of API Maker 4.0.0 on 7 Linode servers, from 1 vCPU at $5 a month to 8 vCPUs. 21 rows, one for each server and database : reading a table or a row, with and without the cache, streams, custom code, a hook and inserts, and the p99 latency. The JSON file also has the memory of each server at rest and under load. Measured on API Maker Enterprise, which runs on the same engine as the open source API Maker. Published by API Maker, one of the products measured.",
    "keywords": [
        "REST API benchmark",
        "requests per second",
        "PostgreSQL",
        "MySQL",
        "MongoDB",
        "Linode",
        "autocannon",
        "cloud server",
        "API Maker"
    ],
    "technique": "autocannon 8 from a second server, 100 connections, 2 rounds of 15 s, the average",
    "variables": [
        "Requests per second",
        "p99 latency",
        "Memory at rest",
        "Memory under load"
    ],
    "rows": 21,
    "columns": 21,
    "date": "2026-10-12",
    "covers": "2026-10-12",
    "published": "2026-10-12",
    "modified": "2026-12-31",
    "ld": "/benchmarks#requests",
    "files": [
        {
            "format": "JSON",
            "url": "/json/rest_benchmark.json",
            "kb": 17
        },
        {
            "format": "CSV",
            "url": "/json/rest_benchmark.csv",
            "kb": 4
        }
    ]
};
