// Made by build-work/datasets.ts (npm run generate-datasets) from the data itself : do not edit.
import type { SiteDataset } from '../dataset-ld';

export const SUPABASE_ANSWERS_COMPARED: SiteDataset = {
    "id": "supabase_answers_compared",
    "group": "supabase",
    "icon": "fa-check-double",
    "path": "/supabase-alternative/compatibility#answers",
    "text": "How many answers of Supabase each version of API Maker must give too, by area, and how many a listed difference covers.",
    "name": "Supabase API answers compared with API Maker, area by area",
    "description": "API Maker answers the APIs of Supabase. This table says how that is checked : 8,659 answers recorded on Supabase itself, in 28 areas from Auth and the Data API to Storage, Realtime, Edge Functions and the command line. Each row has what is asked, how many answers are compared, and how many a listed difference on purpose covers. Every other answer is the same. Published by API Maker.",
    "keywords": [
        "Supabase",
        "Supabase compatible",
        "API compatibility",
        "PostgREST",
        "GoTrue",
        "conformance tests",
        "supabase-js",
        "API Maker"
    ],
    "technique": "Both are asked the same things, and their answers compared : status, headers and body. Supabase CLI 3.8.0",
    "variables": [
        "Answers compared",
        "Listed differences",
        "Answers covered by a listed difference"
    ],
    "rows": 28,
    "columns": 6,
    "date": "2026-12-29",
    "covers": "2026-12-29",
    "published": "2026-12-31",
    "modified": "2026-12-31",
    "ld": "/supabase-alternative/compatibility#answers",
    "files": [
        {
            "format": "JSON",
            "url": "/json/supabase_answers_compared.json",
            "kb": 8
        },
        {
            "format": "CSV",
            "url": "/json/supabase_answers_compared.csv",
            "kb": 3
        }
    ]
};
