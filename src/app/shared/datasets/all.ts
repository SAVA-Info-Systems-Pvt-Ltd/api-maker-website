// Made by build-work/datasets.ts (npm run generate-datasets) from the data itself : do not edit.
// Every dataset, in the order of /datasets : the ones of this site, and the ones of the docs (docs/data of api-maker-docs)
import type { DocsDataset, SiteDataset } from '../dataset-ld';
import { SUPABASE_ALTERNATIVES } from './supabase_alternatives';
import { SUPABASE_PRICING } from './supabase_pricing';
import { SUPABASE_SELF_HOSTED_CONTAINERS } from './supabase_self_hosted_containers';
import { SUPABASE_ANSWERS_COMPARED } from './supabase_answers_compared';
import { OPEN_SOURCE_SUPABASE_PROJECTS } from './open_source_supabase_projects';
import { BACKEND_BENCHMARKS } from './backend_benchmarks';
import { BACKEND_SPEED_BY_CONNECTIONS } from './backend_speed_by_connections';
import { REST_BENCHMARK } from './rest_benchmark';
import { WEBSOCKET_BENCHMARK } from './websocket_benchmark';
import { SUPABASE_BENCHMARK } from './supabase_benchmark';
import { HASURA_BENCHMARK } from './hasura_benchmark';
import { DIRECTUS_BENCHMARK } from './directus_benchmark';
import { HTML_TO_PDF_BENCHMARK } from './html_to_pdf_benchmark';
import { MIDDAY_BENCHMARK } from './midday_benchmark';
import { MIDDAY_TESTS } from './midday_tests';
import { ATOMIC_CRM_BENCHMARK } from './atomic_crm_benchmark';
import { ATOMIC_CRM_TESTS } from './atomic_crm_tests';
import { GRIDA_BENCHMARK } from './grida_benchmark';
import { GRIDA_TESTS } from './grida_tests';
import { ZOLA_BENCHMARK } from './zola_benchmark';
import { ZOLA_TESTS } from './zola_tests';

export const SITE_DATASETS: SiteDataset[] = [
    SUPABASE_ALTERNATIVES,
    SUPABASE_PRICING,
    SUPABASE_SELF_HOSTED_CONTAINERS,
    SUPABASE_ANSWERS_COMPARED,
    OPEN_SOURCE_SUPABASE_PROJECTS,
    BACKEND_BENCHMARKS,
    BACKEND_SPEED_BY_CONNECTIONS,
    REST_BENCHMARK,
    WEBSOCKET_BENCHMARK,
    SUPABASE_BENCHMARK,
    HASURA_BENCHMARK,
    DIRECTUS_BENCHMARK,
    HTML_TO_PDF_BENCHMARK,
    MIDDAY_BENCHMARK,
    MIDDAY_TESTS,
    ATOMIC_CRM_BENCHMARK,
    ATOMIC_CRM_TESTS,
    GRIDA_BENCHMARK,
    GRIDA_TESTS,
    ZOLA_BENCHMARK,
    ZOLA_TESTS,
];

export const DOCS_DATASETS: DocsDataset[] = [
    {
        "id": "supabase_api_surface",
        "group": "supabase",
        "icon": "fa-list-check",
        "text": "Each setting with its default, each endpoint, REST operator, supabase-js method and CLI command, read out of the sources of Supabase. Each row says what API Maker does with it.",
        "url": "https://docs.apimaker.dev/v4/docs/supabase/compatibility.html#data",
        "ld": "https://docs.apimaker.dev/v4/docs/supabase/compatibility.html#dataset-supabase-api-surface",
        "name": "Supabase API surface : every setting, endpoint, operator, method and command",
        "description": "Everything Supabase exposes to an app, one row each : the settings of config.toml with their defaults, the endpoints of Auth, Storage, Realtime and Edge Functions, the operators, headers and error codes of the REST API (PostgREST), the methods of supabase-js and the commands of the Supabase CLI. Each row says whether API Maker does the same, does it in another way, or has no such thing. The names were read out of the sources and the documentation of Supabase, with their versions.",
        "rows": 1191,
        "columns": 7,
        "date": "2026-12-31",
        "files": [
            {
                "format": "JSON",
                "url": "https://docs.apimaker.dev/data/supabase_api_surface.json",
                "kb": 219
            },
            {
                "format": "CSV",
                "url": "https://docs.apimaker.dev/data/supabase_api_surface.csv",
                "kb": 101
            }
        ]
    },
    {
        "id": "supabase_compatibility",
        "group": "supabase",
        "icon": "fa-plug-circle-check",
        "text": "Part by part : what works, what is different on purpose, what is not there, and what to use in its place.",
        "url": "https://docs.apimaker.dev/v4/docs/supabase/compatibility.html#works",
        "ld": "https://docs.apimaker.dev/v4/docs/supabase/compatibility.html#dataset-supabase-compatibility",
        "name": "Supabase features on API Maker : what works, what is different, what is not there",
        "description": "The parts of Supabase, from the database REST API to Auth, Storage, Realtime, Edge Functions, Queues and the command line, and what each one is on API Maker : done, not needed, not there, or different on purpose, with what to use in its place.",
        "rows": 56,
        "columns": 4,
        "date": "2026-12-31",
        "files": [
            {
                "format": "JSON",
                "url": "https://docs.apimaker.dev/data/supabase_compatibility.json",
                "kb": 10
            },
            {
                "format": "CSV",
                "url": "https://docs.apimaker.dev/data/supabase_compatibility.csv",
                "kb": 6
            }
        ]
    },
    {
        "id": "supabase_error_codes",
        "group": "supabase",
        "icon": "fa-triangle-exclamation",
        "text": "PGRST codes, PostgreSQL codes, and the errors of Auth, Storage and Edge Functions : the status, the message, and what to do about it.",
        "url": "https://docs.apimaker.dev/v4/docs/supabase/error-codes.html#data",
        "ld": "https://docs.apimaker.dev/v4/docs/supabase/error-codes.html#dataset-supabase-error-codes",
        "name": "Supabase error codes : status, message and fix",
        "description": "The errors of Supabase an app meets : the PGRST codes of the REST API, the codes of PostgreSQL behind them, the codes of Auth, Storage and Edge Functions. Each row has the HTTP status, the message as the server says it, and how to fix it.",
        "rows": 111,
        "columns": 6,
        "date": "2026-12-31",
        "files": [
            {
                "format": "JSON",
                "url": "https://docs.apimaker.dev/data/supabase_error_codes.json",
                "kb": 37
            },
            {
                "format": "CSV",
                "url": "https://docs.apimaker.dev/data/supabase_error_codes.csv",
                "kb": 28
            }
        ]
    },
    {
        "id": "database_type_conversions",
        "group": "reference",
        "icon": "fa-right-left",
        "text": "What each column type becomes on five other databases. The edge values of every type were moved and read back : which ones changed, and which were refused.",
        "url": "https://docs.apimaker.dev/v4/docs/databases/data-types.html#data",
        "ld": "https://docs.apimaker.dev/v4/docs/databases/data-types.html#dataset-database-type-conversions",
        "name": "Column types from one database to another : 1,165 conversions, each one tried",
        "description": "What each column type of MySQL, MariaDB, PostgreSQL, SQL Server, Oracle and MongoDB becomes on the five others. The edge values of every type were stored, moved and read back on real servers : each row says whether they came back the same, which values the new database refuses, and which ones it changes.",
        "rows": 1165,
        "columns": 7,
        "date": "2026-12-31",
        "files": [
            {
                "format": "JSON",
                "url": "https://docs.apimaker.dev/data/database_type_conversions.json",
                "kb": 241
            },
            {
                "format": "CSV",
                "url": "https://docs.apimaker.dev/data/database_type_conversions.csv",
                "kb": 107
            }
        ]
    },
    {
        "id": "database_column_types",
        "group": "reference",
        "icon": "fa-table",
        "text": "All types of MySQL, MariaDB, PostgreSQL, SQL Server, Oracle and MongoDB : what each one holds, its other names, and its equivalent on the others.",
        "url": "https://docs.apimaker.dev/v4/docs/databases/data-types.html#all",
        "ld": "https://docs.apimaker.dev/v4/docs/databases/data-types.html#dataset-database-column-types",
        "name": "Column types of six databases, side by side",
        "description": "Every column type of MySQL, MariaDB, PostgreSQL, SQL Server and Oracle, and every type of a MongoDB field : what it holds, its other names, since which version it is there, what the catalog of the database calls it, and its equivalent on each of the other databases.",
        "rows": 233,
        "columns": 15,
        "date": "2026-12-31",
        "files": [
            {
                "format": "JSON",
                "url": "https://docs.apimaker.dev/data/database_column_types.json",
                "kb": 88
            },
            {
                "format": "CSV",
                "url": "https://docs.apimaker.dev/data/database_column_types.csv",
                "kb": 32
            }
        ]
    },
    {
        "id": "database_error_codes",
        "group": "reference",
        "icon": "fa-triangle-exclamation",
        "text": "The same mistake on six databases, made on purpose : its code and message on each, whether trying again helps, and the HTTP status to answer.",
        "url": "https://docs.apimaker.dev/v4/docs/databases/error-codes.html#data",
        "ld": "https://docs.apimaker.dev/v4/docs/databases/error-codes.html#dataset-database-error-codes",
        "name": "Database error codes compared : MySQL, MariaDB, PostgreSQL, SQL Server, Oracle and MongoDB",
        "description": "The same mistake on six databases : a duplicate key, a deadlock, a missing table, a wrong password and 38 more. Each row has the code, the SQLSTATE and the message as the server said it when the mistake was made on purpose, whether trying again helps, the HTTP status an API should answer, and what to do.",
        "rows": 207,
        "columns": 14,
        "date": "2026-12-31",
        "files": [
            {
                "format": "JSON",
                "url": "https://docs.apimaker.dev/data/database_error_codes.json",
                "kb": 124
            },
            {
                "format": "CSV",
                "url": "https://docs.apimaker.dev/data/database_error_codes.csv",
                "kb": 79
            }
        ]
    },
    {
        "id": "postgresql_error_codes",
        "group": "reference",
        "icon": "fa-circle-exclamation",
        "text": "Every SQLSTATE of PostgreSQL 18, what to do about it, and the HTTP status Supabase and PostgREST answer.",
        "url": "https://docs.apimaker.dev/v4/docs/databases/postgresql-error-codes.html#data",
        "ld": "https://docs.apimaker.dev/v4/docs/databases/postgresql-error-codes.html#dataset-postgresql-error-codes",
        "name": "PostgreSQL error codes with their HTTP status and what to do",
        "description": "Every error code (SQLSTATE) of PostgreSQL 18 : its name, its class, what it means and what to do, whether trying again helps, and the HTTP status PostgREST, the REST API of Supabase, answers it with, for a visitor and for someone who is signed in. The statuses were measured, one call for each code.",
        "rows": 252,
        "columns": 8,
        "date": "2026-12-31",
        "files": [
            {
                "format": "JSON",
                "url": "https://docs.apimaker.dev/data/postgresql_error_codes.json",
                "kb": 74
            },
            {
                "format": "CSV",
                "url": "https://docs.apimaker.dev/data/postgresql_error_codes.csv",
                "kb": 38
            }
        ]
    },
    {
        "id": "database_connection_strings",
        "group": "reference",
        "icon": "fa-plug",
        "text": "For Node.js, Python, Go, Java, .NET, PHP, Ruby, Rust and the command line, each one opened on a real server : how to write the password, and whether it encrypts.",
        "url": "https://docs.apimaker.dev/v4/docs/Database-connection-string/index.html#data",
        "ld": "https://docs.apimaker.dev/v4/docs/Database-connection-string/index.html#dataset-database-connection-strings",
        "name": "Connection strings of six databases for 73 drivers and tools",
        "description": "The connection string of PostgreSQL, MySQL, MariaDB, SQL Server, Oracle and MongoDB for Node.js, Python, Go, Java, .NET, PHP, Ruby, Rust and the command line. Every one was opened against a real server with a password full of special characters. Each row says how to write the password, whether the connection is encrypted, and where the driver puts the code of an error.",
        "rows": 73,
        "columns": 13,
        "date": "2026-12-31",
        "files": [
            {
                "format": "JSON",
                "url": "https://docs.apimaker.dev/data/database_connection_strings.json",
                "kb": 36
            },
            {
                "format": "CSV",
                "url": "https://docs.apimaker.dev/data/database_connection_strings.csv",
                "kb": 17
            }
        ]
    },
    {
        "id": "mongodb_operators_to_sql",
        "group": "reference",
        "icon": "fa-right-left",
        "text": "Each operator of a filter, an example, the rows it returns and the SQL which says the same. It names the ones no SQL table can answer.",
        "url": "https://docs.apimaker.dev/v4/docs/apis-all/query-params/find.html#data",
        "ld": "https://docs.apimaker.dev/v4/docs/apis-all/query-params/find.html#dataset-mongodb-operators-to-sql",
        "name": "MongoDB query operators and their SQL",
        "description": "The query operators of a MongoDB filter ($in, $gt, $regex, $not, $exists, $bitsAllSet and the others), each with an example, the rows it returns, and the SQL API Maker writes for it on MySQL, MariaDB, PostgreSQL, SQL Server and Oracle. It also says which operators no SQL table can answer.",
        "rows": 40,
        "columns": 6,
        "date": "2026-12-31",
        "files": [
            {
                "format": "JSON",
                "url": "https://docs.apimaker.dev/data/mongodb_operators_to_sql.json",
                "kb": 10
            },
            {
                "format": "CSV",
                "url": "https://docs.apimaker.dev/data/mongodb_operators_to_sql.csv",
                "kb": 5
            }
        ]
    },
    {
        "id": "database_types_as_json",
        "group": "reference",
        "icon": "fa-database",
        "text": "Vectors, bytes, shapes, intervals, arrays and big numbers of six databases, and the JSON value each one becomes in a REST API.",
        "url": "https://docs.apimaker.dev/v4/docs/schema/data-types.html#data",
        "ld": "https://docs.apimaker.dev/v4/docs/schema/data-types.html#dataset-database-types-as-json",
        "name": "Database column types as JSON : MongoDB, MySQL, MariaDB, PostgreSQL, SQL Server and Oracle",
        "description": "How the column types with no obvious JSON form come out of a REST API : vectors, JSON, bytes, shapes, intervals, arrays, decimals and large numbers of six databases, one row for each type, with the JSON value API Maker reads it as.",
        "rows": 62,
        "columns": 5,
        "date": "2026-12-31",
        "files": [
            {
                "format": "JSON",
                "url": "https://docs.apimaker.dev/data/database_types_as_json.json",
                "kb": 9
            },
            {
                "format": "CSV",
                "url": "https://docs.apimaker.dev/data/database_types_as_json.csv",
                "kb": 4
            }
        ]
    },
    {
        "id": "api_security_checks",
        "group": "reference",
        "icon": "fa-shield-halved",
        "text": "A checklist for any backend : open rows, public APIs, broad rights, secrets in code, SQL injection, SSRF, with the severity of each.",
        "url": "https://docs.apimaker.dev/v4/docs/apis-security/api-security-report-reference.html#data",
        "ld": "https://docs.apimaker.dev/v4/docs/apis-security/api-security-report-reference.html#dataset-api-security-checks",
        "name": "API security checks : findings, severity and what they mean",
        "description": "The checks the APIs Security Report of API Maker makes on the settings and the code of a backend : rows open to everybody, public APIs, broad rights, weak tokens, secrets in code, SQL injection, SSRF, mass assignment and the others. Each row has its rule, severity and meaning.",
        "rows": 67,
        "columns": 6,
        "date": "2026-12-31",
        "files": [
            {
                "format": "JSON",
                "url": "https://docs.apimaker.dev/data/api_security_checks.json",
                "kb": 20
            },
            {
                "format": "CSV",
                "url": "https://docs.apimaker.dev/data/api_security_checks.csv",
                "kb": 13
            }
        ]
    },
    {
        "id": "api_maker_error_messages",
        "group": "reference",
        "icon": "fa-circle-exclamation",
        "text": "Each AM_ code, its message and when it is answered. For error handling, translations and AI assistants.",
        "url": "https://docs.apimaker.dev/v4/docs/apis-all/error-codes.html#data",
        "ld": "https://docs.apimaker.dev/v4/docs/apis-all/error-codes.html#dataset-api-maker-error-messages",
        "name": "API Maker error messages, AM_00001 to AM_00125",
        "description": "The error messages of the API Maker engine : the code, the text of the message with its variables, the part of the engine it belongs to, and when it is answered. Made for error handling in apps, translations and AI assistants.",
        "rows": 100,
        "columns": 4,
        "date": "2026-12-31",
        "files": [
            {
                "format": "JSON",
                "url": "https://docs.apimaker.dev/data/api_maker_error_messages.json",
                "kb": 20
            },
            {
                "format": "CSV",
                "url": "https://docs.apimaker.dev/data/api_maker_error_messages.csv",
                "kb": 15
            }
        ]
    }
];
