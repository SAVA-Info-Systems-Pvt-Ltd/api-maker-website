// Made by build-work/datasets.ts (npm run generate-datasets) from the data itself : do not edit.
import type { SiteDataset } from '../dataset-ld';

export const ATOMIC_CRM_TESTS: SiteDataset = {
    "id": "atomic_crm_tests",
    "group": "apps",
    "icon": "fa-vial",
    "path": "/supabase-compatible-projects/atomic-crm#tests",
    "text": "Browser tests and recorded answers of Supabase, passed on both.",
    "name": "Atomic CRM test results, self-hosted Supabase and API Maker",
    "aliases": [
        "Atomic CRM on API Maker and on Supabase : tests passed"
    ],
    "description": "Does Atomic CRM, an open source CRM built on Supabase, work the same on another backend ? The same tests ran on self-hosted Supabase and on API Maker : its own browser tests, and recorded answers of Supabase to the calls it makes. 13 rows, one for each suite and backend, with the tests which passed, failed and were skipped. The JSON file also says how many lines of the app were changed. Published by API Maker, one of the products measured.",
    "keywords": [
        "Atomic CRM",
        "Supabase",
        "compatibility",
        "test results",
        "supabase-js",
        "API Maker",
        "Playwright"
    ],
    "variables": [
        "Tests passed",
        "Tests failed",
        "Tests skipped"
    ],
    "rows": 13,
    "columns": 5,
    "date": "2026-12-22",
    "covers": "2026-12-22",
    "published": "2026-12-22",
    "modified": "2026-12-31",
    "ld": "/supabase-compatible-projects/atomic-crm#tests",
    "files": [
        {
            "format": "JSON",
            "url": "/json/atomic_crm_tests.json",
            "kb": 4
        },
        {
            "format": "CSV",
            "url": "/json/atomic_crm_tests.csv",
            "kb": 1
        }
    ]
};
