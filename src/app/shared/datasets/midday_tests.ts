// Made by build-work/datasets.ts (npm run generate-datasets) from the data itself : do not edit.
import type { SiteDataset } from '../dataset-ld';

export const MIDDAY_TESTS: SiteDataset = {
    "id": "midday_tests",
    "group": "apps",
    "icon": "fa-vial",
    "path": "/supabase-compatible-projects/midday#tests",
    "text": "Its own tests, passed on both, by suite. The JSON has each package.",
    "name": "Midday test results, self-hosted Supabase and API Maker",
    "aliases": [
        "Midday on API Maker and on Supabase : tests passed"
    ],
    "description": "Does Midday, an open source finance app built on Supabase, work the same on another backend ? The same tests ran on self-hosted Supabase and on API Maker : its own tests, the end-to-end tests of its API and its files, and recorded answers of Supabase. 8 rows, one for each suite and backend, with the tests which passed, failed and were skipped. The JSON file also says how many lines of the app were changed. Published by API Maker, one of the products measured.",
    "keywords": [
        "Midday",
        "Supabase",
        "compatibility",
        "test results",
        "supabase-js",
        "API Maker",
        "end-to-end tests"
    ],
    "variables": [
        "Tests passed",
        "Tests failed",
        "Tests skipped"
    ],
    "rows": 8,
    "columns": 5,
    "date": "2026-12-17",
    "covers": "2026-12-17",
    "published": "2026-12-17",
    "modified": "2026-12-31",
    "ld": "/supabase-compatible-projects/midday#tests",
    "files": [
        {
            "format": "JSON",
            "url": "/json/midday_tests.json",
            "kb": 6
        },
        {
            "format": "CSV",
            "url": "/json/midday_tests.csv",
            "kb": 1
        }
    ]
};
