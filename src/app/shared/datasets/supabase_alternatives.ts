// Made by build-work/datasets.ts (npm run generate-datasets) from the data itself : do not edit.
import type { SiteDataset } from '../dataset-ld';

export const SUPABASE_ALTERNATIVES: SiteDataset = {
    "id": "supabase_alternatives",
    "group": "supabase",
    "icon": "fa-scale-balanced",
    "path": "/compare/supabase-alternatives",
    "text": "The backends people compare with Supabase : database, hosting, license, whether supabase-js keeps working, and the pages each fact was read on.",
    "name": "Supabase alternatives, their database, hosting, license and supabase-js compatibility",
    "aliases": [
        "Supabase alternatives : database, hosting, license and supabase-js compatibility"
    ],
    "description": "16 backends people compare with Supabase, one row each : whether an app keeps its supabase-js code, the database, where it runs, whether you can host it yourself, the license, the day each fact was read and the pages it was read on. The facts come from the own pages of each product. Published by API Maker, one of the products in the list.",
    "keywords": [
        "Supabase alternatives",
        "Supabase",
        "backend as a service",
        "open source",
        "self-hosted",
        "Firebase",
        "Appwrite",
        "PocketBase",
        "API Maker"
    ],
    "technique": "Read on the own pages of each product, which every row names",
    "variables": [
        "Keeps supabase-js code",
        "Database",
        "Hosting",
        "Self-hosting",
        "License"
    ],
    "rows": 16,
    "columns": 11,
    "date": "2026-12-21",
    "covers": "2026-12-08/2026-12-21",
    "published": "2026-12-21",
    "modified": "2026-12-31",
    "ld": "/compare/supabase-alternatives#dataset",
    "files": [
        {
            "format": "JSON",
            "url": "/json/supabase_alternatives.json",
            "kb": 10
        },
        {
            "format": "CSV",
            "url": "/json/supabase_alternatives.csv",
            "kb": 5
        }
    ]
};
