import { OPEN_SOURCE, listWords } from './editions';

/*
 * Supabase and the backends people weigh it against : one list, read by the table of /compare/supabase-alternatives
 * (topic-pages/compare-supabase.content.ts) and by the data files public/json/supabase_alternatives.{json,csv}
 * (build-work/datasets.ts), so a page and the dataset never say different things.
 *
 * - A fact about another product comes from its own pages, listed in `sources`, read on the day of `checked`.
 * - A fact about API Maker is about its open source edition.
 */

export interface SupabaseAlternative {
    name: string;
    website: string;
    runsSupabaseJsUnchanged: boolean;   // supabase-js keeps working with no code change, or one import
    supabaseCode: string;               // the same, in words
    database: string;
    hosting: string;
    selfHosted: boolean;                // can run on a server of yours
    license: string;
    page?: string;                      // the comparison on apimaker.dev
    checked: string;                    // ISO day the sources were read
    sources: string[];
}

export const SUPABASE_ALTERNATIVES: SupabaseAlternative[] = [
    {
        name: 'API Maker', website: 'https://apimaker.dev', runsSupabaseJsUnchanged: true, supabaseCode: 'Yes : one import, or none',
        database: `PostgreSQL for Supabase's APIs ; ${listWords(OPEN_SOURCE.databases)} for API Maker's own APIs`,
        hosting: 'Your computer or your own server', selfHosted: true, license: `Open source, ${OPEN_SOURCE.licenseName}`,
        page: '/compare/supabase', checked: '2026-12-21', sources: ['https://github.com/SAVA-Info-Systems-Pvt-Ltd/api-maker'],
    },
    {
        name: 'Self-hosted Supabase', website: 'https://supabase.com', runsSupabaseJsUnchanged: true, supabaseCode: 'Yes',
        database: 'Postgres', hosting: 'Your server, with Docker Compose', selfHosted: true, license: 'Open source, Apache-2.0',
        page: '/supabase-alternative/self-hosted', checked: '2026-12-16', sources: ['https://supabase.com/docs/guides/self-hosting/docker'],
    },
    {
        name: 'Firebase', website: 'https://firebase.google.com', runsSupabaseJsUnchanged: false, supabaseCode: 'No : its own SDKs',
        database: 'Cloud Firestore, Realtime Database, Cloud SQL for PostgreSQL', hosting: 'Google Cloud', selfHosted: false,
        license: 'Services of Google', page: '/compare/supabase-vs-firebase', checked: '2026-12-16',
        sources: ['https://firebase.google.com/products-build'],
    },
    {
        name: 'Appwrite', website: 'https://appwrite.io', runsSupabaseJsUnchanged: false, supabaseCode: 'No : its own SDKs',
        database: 'Appwrite\'s databases (TablesDB by default)', hosting: 'Appwrite Cloud, or your server with Docker', selfHosted: true,
        license: 'Open source, BSD-3-Clause', page: '/compare/supabase-vs-appwrite', checked: '2026-12-16',
        sources: ['https://appwrite.io/docs/advanced/self-hosting', 'https://github.com/appwrite/appwrite/blob/main/LICENSE'],
    },
    {
        name: 'PocketBase', website: 'https://pocketbase.io', runsSupabaseJsUnchanged: false, supabaseCode: 'No : its own SDKs',
        database: 'SQLite, inside it', hosting: 'Your server only', selfHosted: true, license: 'Open source, MIT',
        page: '/compare/supabase-vs-pocketbase', checked: '2026-12-16', sources: ['https://pocketbase.io/docs/', 'https://pocketbase.io/faq/'],
    },
    {
        name: 'Neon', website: 'https://neon.com', runsSupabaseJsUnchanged: false, supabaseCode: 'No : its own SDK, with a Supabase style sign-in adapter',
        database: 'Serverless Postgres with branches', hosting: 'Neon\'s cloud', selfHosted: false,
        license: 'A hosted service ; its storage engine is Apache-2.0', page: '/compare/supabase-vs-neon', checked: '2026-12-21',
        sources: ['https://neon.com/docs/auth/migrate/from-supabase', 'https://neon.com/pricing', 'https://github.com/neondatabase/neon'],
    },
    {
        name: 'Convex', website: 'https://www.convex.dev', runsSupabaseJsUnchanged: false, supabaseCode: 'No : its own SDKs',
        database: 'Convex\'s reactive database', hosting: 'Convex Cloud, or your servers', selfHosted: true,
        license: 'FSL-1.1-Apache-2.0 (fair source, Apache-2.0 after two years)', page: '/compare/supabase-vs-convex', checked: '2026-12-21',
        sources: ['https://docs.convex.dev/self-hosting', 'https://github.com/get-convex/convex-backend'],
    },
    {
        name: 'Nhost', website: 'https://nhost.io', runsSupabaseJsUnchanged: false, supabaseCode: 'No : GraphQL and its own SDK',
        database: 'PostgreSQL', hosting: 'Nhost Cloud, or your server with Docker Compose', selfHosted: true, license: 'Open source, MIT',
        page: '/compare/supabase-vs-nhost', checked: '2026-12-21', sources: ['https://github.com/nhost/nhost', 'https://nhost.io/pricing'],
    },
    {
        name: 'AWS Amplify', website: 'https://aws.amazon.com/amplify/', runsSupabaseJsUnchanged: false, supabaseCode: 'No : a backend of AWS, with a PostgREST compatible data API',
        database: 'PostgreSQL', hosting: 'AWS', selfHosted: false, license: 'A service of AWS',
        page: '/compare/supabase-vs-amplify', checked: '2026-12-21', sources: ['https://aws.amazon.com/amplify/', 'https://aws.amazon.com/amplify/pricing/'],
    },
    {
        name: 'PlanetScale', website: 'https://planetscale.com', runsSupabaseJsUnchanged: false, supabaseCode: 'No : a database platform',
        database: 'Postgres, and MySQL by Vitess', hosting: 'PlanetScale\'s cloud, or managed in yours', selfHosted: false,
        license: 'A commercial service', page: '/compare/supabase-vs-planetscale', checked: '2026-12-21',
        sources: ['https://planetscale.com/docs', 'https://planetscale.com/pricing'],
    },
    {
        name: 'MongoDB Atlas', website: 'https://www.mongodb.com/atlas', runsSupabaseJsUnchanged: false, supabaseCode: 'No : a database, with drivers',
        database: 'MongoDB', hosting: 'Atlas in the cloud ; MongoDB itself on your server', selfHosted: false,
        license: 'Atlas is a service ; the MongoDB server is under SSPL', page: '/compare/supabase-vs-mongodb', checked: '2026-12-21',
        sources: ['https://www.mongodb.com/docs/get-started/', 'https://www.mongodb.com/legal/licensing/community-edition'],
    },
    {
        name: 'TrailBase', website: 'https://trailbase.io', runsSupabaseJsUnchanged: false, supabaseCode: 'No : its own APIs',
        database: 'SQLite (Postgres experimental)', hosting: 'Your server', selfHosted: true, license: 'Open source, OSL-3.0',
        checked: '2026-12-21', sources: ['https://github.com/trailbaseio/trailbase'],
    },
    {
        name: 'Hasura', website: 'https://hasura.io', runsSupabaseJsUnchanged: false, supabaseCode: 'No : GraphQL',
        database: 'PostgreSQL and more, by connectors', hosting: 'Hasura DDN, or your servers', selfHosted: true,
        license: 'Open source engine, Apache-2.0', page: '/compare/supabase-vs-hasura', checked: '2026-12-08',
        sources: ['https://hasura.io/pricing', 'https://github.com/hasura/graphql-engine'],
    },
    {
        name: 'PostgREST', website: 'https://postgrest.org', runsSupabaseJsUnchanged: false, supabaseCode: 'No : the REST API of Postgres alone',
        database: 'PostgreSQL', hosting: 'Your servers', selfHosted: true, license: 'Open source, MIT',
        page: '/compare/postgrest', checked: '2026-12-16', sources: ['https://github.com/PostgREST/postgrest'],
    },
    {
        name: 'Directus', website: 'https://directus.com', runsSupabaseJsUnchanged: false, supabaseCode: 'No : its own APIs',
        database: 'SQL databases', hosting: 'Your servers, on every plan', selfHosted: true, license: 'MSCL, free under $5M of revenue',
        page: '/compare/directus', checked: '2026-12-16', sources: ['https://directus.com/pricing'],
    },
    {
        name: 'Xano', website: 'https://www.xano.com', runsSupabaseJsUnchanged: false, supabaseCode: 'No : its own APIs',
        database: 'Postgres, managed by Xano', hosting: 'Hosted by Xano', selfHosted: false, license: 'Commercial',
        page: '/compare/xano', checked: '2026-12-16', sources: ['https://www.xano.com/pricing/'],
    },
];
