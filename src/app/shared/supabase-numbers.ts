// Made by build-work/llms.ts (npm run generate-llms) from src/app/shared/supabase-benchmark-data.ts : do not edit.
// What the home page quotes of the benchmark API Maker vs Supabase (src/app/topic-pages/supabase-benchmark.content.ts),
// so the home page loads none of the data of the run.

export const SUPABASE_NUMBERS = {
    "date": "8 December 2026",
    "vcpus": 2,
    "ramGB": 4,
    "apiMakerVersion": "4.6.0",
    "supabaseVersion": "0.8.6",
    "readsTimes": "7.9",
    "readsUs": "4,960",
    "readsThem": "631",
    "pairedLow": 4,
    "pairedHigh": 27,
    "memoryUs": "542 MB",
    "memoryThem": "1,785 MB",
    "idleCpuUs": "1.7 %",
    "idleCpuThem": "16.5 %",
    "restartUs": "0.7 s",
    "restartThem": "12.5 s",
    "imagesUs": "1.1 GB",
    "imagesThem": "9.6 GB",
    "containers": 12,
    "postgresUs": "18.7",
    "postgresThem": "17.6"
} as const;
