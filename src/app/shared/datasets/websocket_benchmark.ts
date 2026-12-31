// Made by build-work/datasets.ts (npm run generate-datasets) from the data itself : do not edit.
import type { SiteDataset } from '../dataset-ld';

export const WEBSOCKET_BENCHMARK: SiteDataset = {
    "id": "websocket_benchmark",
    "group": "benchmarks",
    "icon": "fa-tower-broadcast",
    "path": "/benchmarks#websockets",
    "text": "How many clients one server holds, the memory of each, notifications a second and how long they take. The JSON has the clusters too.",
    "name": "WebSocket benchmark on seven cloud servers, clients, memory and notifications",
    "aliases": [
        "API Maker WebSocket benchmark : clients and notifications on Linode servers"
    ],
    "description": "How many WebSocket clients a server holds. 7 Linode servers were filled with clients of API Maker 4.0.0, each with its own sign-in and subscription, until they were full. One row a server : clients connected, memory for each client, new clients a second, notifications a second, broadcasts, delivery latency, and the time until every client was back after a restart. The JSON file also has clusters of servers which share one Redis. Measured on API Maker Enterprise, which runs on the same engine as the open source API Maker. Published by API Maker, one of the products measured.",
    "keywords": [
        "WebSocket benchmark",
        "concurrent connections",
        "memory per connection",
        "notifications",
        "realtime",
        "Redis",
        "Linode",
        "API Maker"
    ],
    "technique": "WebSocket clients opened from a second server, and autocannon for the calls which notify them, 60 s a run",
    "variables": [
        "Clients connected",
        "Memory per client",
        "Notifications per second",
        "Delivery latency",
        "Connections per second"
    ],
    "rows": 7,
    "columns": 35,
    "date": "2026-10-14",
    "covers": "2026-10-14",
    "published": "2026-10-14",
    "modified": "2026-12-31",
    "ld": "/benchmarks#websockets",
    "files": [
        {
            "format": "JSON",
            "url": "/json/websocket_benchmark.json",
            "kb": 13
        },
        {
            "format": "CSV",
            "url": "/json/websocket_benchmark.csv",
            "kb": 3
        }
    ]
};
