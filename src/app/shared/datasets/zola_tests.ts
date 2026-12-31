// Made by build-work/datasets.ts (npm run generate-datasets) from the data itself : do not edit.
import type { SiteDataset } from '../dataset-ld';

export const ZOLA_TESTS: SiteDataset = {
    "id": "zola_tests",
    "group": "apps",
    "icon": "fa-vial",
    "path": "/supabase-compatible-projects/zola#tests",
    "text": "Its functions, its pages and a day of use in the browser, passed on both.",
    "name": "Zola test results, self-hosted Supabase and API Maker",
    "aliases": [
        "Zola on API Maker and on Supabase : tests passed"
    ],
    "description": "Does Zola, an open source AI chat built on Supabase, work the same on another backend ? The same tests ran on self-hosted Supabase and on API Maker : the functions of the app against recorded answers of Supabase, its pages in a browser, and a day of use. 20 rows, one for each suite and backend, with the tests which passed, failed and were skipped. The JSON file also says how many lines of the app were changed. Published by API Maker, one of the products measured.",
    "keywords": [
        "Zola",
        "Supabase",
        "compatibility",
        "test results",
        "supabase-js",
        "API Maker",
        "Playwright",
        "Next.js"
    ],
    "variables": [
        "Tests passed",
        "Tests failed",
        "Tests skipped"
    ],
    "rows": 20,
    "columns": 5,
    "date": "2026-12-28",
    "covers": "2026-12-28",
    "published": "2026-12-27",
    "modified": "2026-12-31",
    "ld": "/supabase-compatible-projects/zola#tests",
    "files": [
        {
            "format": "JSON",
            "url": "/json/zola_tests.json",
            "kb": 5
        },
        {
            "format": "CSV",
            "url": "/json/zola_tests.csv",
            "kb": 2
        }
    ]
};
