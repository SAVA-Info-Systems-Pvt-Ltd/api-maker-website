// Made by build-work/datasets.ts (npm run generate-datasets) from the data itself : do not edit.
import type { SiteDataset } from '../dataset-ld';

export const OPEN_SOURCE_SUPABASE_PROJECTS: SiteDataset = {
    "id": "open_source_supabase_projects",
    "group": "supabase",
    "icon": "fa-code-branch",
    "path": "/datasets/open-source-supabase-projects#projects",
    "text": "Real apps, templates and tools on GitHub : their stars and license, and how many migrations, tables, policies and functions each one has.",
    "name": "Open source projects built with Supabase, and how they use it",
    "description": "68 open source projects on GitHub which keep a Supabase project in their repository, one row each : language, license, stars, and how many migrations, tables, Row Level Security policies, database functions, triggers and Edge Functions they have, and whether their SQL uses Storage, Realtime, cron jobs or vectors. Chosen by one rule : the GitHub topic \"supabase\", 100 stars or more, and at least one migration or Edge Function in a supabase folder. The repositories of Supabase itself are left out. The numbers are statements counted in migration files, so a table made twice counts twice. They say how much SQL a project keeps, not whether it is safe.",
    "keywords": [
        "Supabase",
        "open source",
        "Supabase examples",
        "example projects",
        "Row Level Security",
        "migrations",
        "Edge Functions",
        "PostgreSQL",
        "GitHub"
    ],
    "technique": "GitHub search, then the files of each repository read with git, and the statements of its SQL migrations counted",
    "variables": [
        "GitHub stars",
        "Migrations",
        "Tables",
        "Row Level Security policies",
        "Database functions",
        "Triggers",
        "Edge Functions"
    ],
    "rows": 68,
    "columns": 18,
    "date": "2026-12-31",
    "covers": "2026-12-31",
    "published": "2026-12-31",
    "modified": "2026-12-31",
    "ld": "/datasets/open-source-supabase-projects#dataset",
    "files": [
        {
            "format": "JSON",
            "url": "/json/open_source_supabase_projects.json",
            "kb": 46
        },
        {
            "format": "CSV",
            "url": "/json/open_source_supabase_projects.csv",
            "kb": 22
        }
    ]
};
