// Made by build-work/datasets.ts (npm run generate-datasets) from the data itself : do not edit.
import type { SiteDataset } from '../dataset-ld';

export const GRIDA_TESTS: SiteDataset = {
    "id": "grida_tests",
    "group": "apps",
    "icon": "fa-vial",
    "path": "/supabase-compatible-projects/grida#tests",
    "text": "Database tests, browser tests and recorded answers, passed on both.",
    "name": "Grida test results, self-hosted Supabase and API Maker",
    "aliases": [
        "Grida on API Maker and on Supabase : tests passed"
    ],
    "description": "Does Grida, an open source design tool built on Supabase, work the same on another backend ? The same tests ran on self-hosted Supabase and on API Maker : its own database tests and browser tests, recorded answers of Supabase, its pages, and a working day in the browser. 30 rows, one for each suite and backend, with the tests which passed, failed and were skipped. The JSON file also says how many lines of the app were changed. Published by API Maker, one of the products measured.",
    "keywords": [
        "Grida",
        "Supabase",
        "compatibility",
        "test results",
        "supabase-js",
        "API Maker",
        "pgTAP",
        "Playwright"
    ],
    "variables": [
        "Tests passed",
        "Tests failed",
        "Tests skipped"
    ],
    "rows": 30,
    "columns": 5,
    "date": "2026-12-27",
    "covers": "2026-12-27",
    "published": "2026-12-27",
    "modified": "2026-12-31",
    "ld": "/supabase-compatible-projects/grida#tests",
    "files": [
        {
            "format": "JSON",
            "url": "/json/grida_tests.json",
            "kb": 7
        },
        {
            "format": "CSV",
            "url": "/json/grida_tests.csv",
            "kb": 3
        }
    ]
};
