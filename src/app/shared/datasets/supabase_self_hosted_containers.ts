// Made by build-work/datasets.ts (npm run generate-datasets) from the data itself : do not edit.
import type { SiteDataset } from '../dataset-ld';

export const SUPABASE_SELF_HOSTED_CONTAINERS: SiteDataset = {
    "id": "supabase_self_hosted_containers",
    "group": "supabase",
    "icon": "fa-cubes",
    "path": "/compare/supabase#memory",
    "text": "What each container of the Docker setup uses at rest and under load, in memory and CPU, with the version of its image.",
    "name": "Self-hosted Supabase memory and CPU, container by container",
    "description": "How much RAM and CPU self-hosted Supabase needs. 16 rows, one for each container of its Docker setup and for each part of API Maker on an identical server : the version, the memory at rest and the highest under load, the CPU at rest and under load, and the memory with only the containers of the REST API running. Measured on cloud servers of 2 vCPUs and 4 GB of memory. Published by API Maker, one of the products measured.",
    "keywords": [
        "Supabase",
        "self-hosted Supabase",
        "Supabase RAM",
        "memory usage",
        "Docker Compose",
        "PostgREST",
        "Supavisor",
        "Realtime",
        "system requirements",
        "API Maker"
    ],
    "technique": "Docker and process statistics of the server, a minute at rest after a fresh start, then during the runs of the benchmark",
    "variables": [
        "Memory at rest",
        "Highest memory under load",
        "CPU at rest",
        "CPU under load"
    ],
    "rows": 16,
    "columns": 10,
    "date": "2026-12-08",
    "covers": "2026-12-08",
    "published": "2026-12-31",
    "modified": "2026-12-31",
    "ld": "/compare/supabase#containers",
    "files": [
        {
            "format": "JSON",
            "url": "/json/supabase_self_hosted_containers.json",
            "kb": 8
        },
        {
            "format": "CSV",
            "url": "/json/supabase_self_hosted_containers.csv",
            "kb": 2
        }
    ]
};
