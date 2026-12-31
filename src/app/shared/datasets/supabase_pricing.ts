// Made by build-work/datasets.ts (npm run generate-datasets) from the data itself : do not edit.
import type { SiteDataset } from '../dataset-ld';

export const SUPABASE_PRICING: SiteDataset = {
    "id": "supabase_pricing",
    "group": "supabase",
    "icon": "fa-tag",
    "path": "/supabase-alternative/pricing#compute",
    "text": "The plans, the ten compute sizes with their memory and connections, the quotas of Free, Pro and Team, and what each unit above them costs.",
    "name": "Supabase pricing, plans, compute sizes, quotas and overage costs",
    "description": "The public price list of Supabase as a table of 29 rows : the Free, Pro and Team plans, every compute size with its memory, vCPUs and connections, what each plan includes of users, egress, storage, Realtime and Edge Functions, what each unit above it costs, and the add-ons. Prices in US dollars, read on https://supabase.com/pricing. Prices change : check that page before you decide. Published by API Maker, which is not affiliated with Supabase.",
    "keywords": [
        "Supabase pricing",
        "Supabase",
        "compute sizes",
        "egress",
        "overage",
        "monthly active users",
        "database pricing",
        "cloud costs"
    ],
    "technique": "Read on the public pricing page of Supabase",
    "variables": [
        "Price in US dollars",
        "Included quota",
        "Memory",
        "vCPUs",
        "Database connections"
    ],
    "rows": 29,
    "columns": 12,
    "date": "2026-12-31",
    "covers": "2026-12-31",
    "published": "2026-12-31",
    "modified": "2026-12-31",
    "ld": "/supabase-alternative/pricing#dataset",
    "files": [
        {
            "format": "JSON",
            "url": "/json/supabase_pricing.json",
            "kb": 11
        },
        {
            "format": "CSV",
            "url": "/json/supabase_pricing.csv",
            "kb": 3
        }
    ]
};
