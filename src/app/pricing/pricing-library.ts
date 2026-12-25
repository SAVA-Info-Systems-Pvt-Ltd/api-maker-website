import { highlightCode } from '../features/feature-page/feature-code';
import type { FeatureToken } from '../features/feature-page/feature-code';
import { PACKAGES } from '../shared/editions';
import { TOPIC_LOGOS } from '../topic-pages/topic-logos';
import type { TopicLogo } from '../topic-pages/topic-page.types';

/*
 * API Maker as a library : the engine inside the process of an app, by the client of its language, in both editions.
 * Everything here is written in the docs : supabase/in-process.md (the engine in the app), supabase/g.md (its calls) and
 * supabase/client.md (the packages). Change them together.
 */

const IN_PROCESS = 'https://docs.apimaker.dev/v4/docs/supabase/in-process.html';
const G = 'https://docs.apimaker.dev/v4/docs/supabase/g.html';

// The engine, for the languages whose client does not bring it
const ENGINE_PACKAGE = 'npm install @sava-info-systems/api-maker';

export interface LibraryLanguage {
    id: string;
    name: string;
    src: string;
    start: string;              // the docs, open at the whole program in this language
    calls: string;              // the docs, at the calls of g in this language
    file: string;
    install: string;            // what the copy button copies
    lines: FeatureToken[][];
}

// Words the small tokenizer of the feature pages does not know
const MORE_KEYWORDS = new Set(['using', 'use', 'val', 'require']);

/**
 * tab : the place of the language in the tabs of in-process.md. A link to "#__tabbed_2_3" opens the third tab of the second
 * group (the whole program), and scrolls to it.
 */
const language = (logo: TopicLogo, tab: number, anchor: string, file: string, client: string, code: string): LibraryLanguage => ({
    id: logo,
    name: TOPIC_LOGOS[logo].name,
    src: TOPIC_LOGOS[logo].src,
    start: `${IN_PROCESS}#__tabbed_2_${tab}`,
    calls: `${G}#${anchor}`,
    file,
    install: logo === 'javascript' ? client : `${client}\n${ENGINE_PACKAGE}`,
    lines: highlightCode(code, logo === 'python' ? 'python' : 'ts')
        .map(line => line.map(token => MORE_KEYWORDS.has(token.text) ? { ...token, kind: 'keyword' } : token)),
});

const MAVEN = 'implementation("dev.apimaker:api-maker-client:4.8.0")';

export const LIBRARY_LANGUAGES: LibraryLanguage[] = [
    language('javascript', 1, 'first-call', 'app.js', `npm install ${PACKAGES.client}`,
        `import { createG } from '${PACKAGES.client}/g'

const g = createG()

const notes = await g.sys.db.gen.getAllGen({
    instance: 'supabase', database: 'postgres',
    collection: 'public.notes', limit: 10,
})`),
    language('python', 2, 'python', 'app.py', 'pip install api-maker-client',
        `from api_maker_client.g import create_g

g = create_g()

notes = g.sys.db.gen.get_all_gen(
    "supabase", "postgres", "public.notes",
    limit=10,
)`),
    language('go', 5, 'go', 'main.go', 'go get github.com/sava-info-systems/api-maker-client/v4',
        `g := apimaker.NewG(apimaker.GOptions{})

notes, err := g.Sys.Db.Gen.GetAllGen(am.GetAll{
    Instance:   "supabase",
    Database:   "postgres",
    Collection: "public.notes",
    Limit:      10,
})`),
    language('rust', 6, 'rust', 'main.rs', 'cargo add api-maker-client',
        `use api_maker_client::am::GetAll;
use api_maker_client::{G, GOptions};

let g = G::new(GOptions::default());

let notes = g.sys.db.get_all_gen(
    GetAll::new("supabase", "postgres", "public.notes")
        .limit(10))?;`),
    language('csharp', 4, 'c-and-net', 'Program.cs', 'dotnet add package api-maker-client',
        `using ApiMaker;
using ApiMaker.Am;

var g = ApiMakerG.Create();

var notes = await g.Sys.Db.Gen.GetAllGen(
    new GetAll("supabase", "postgres", "public.notes")
        { Limit = 10 });`),
    language('java', 7, 'kotlin-and-java', 'App.java', MAVEN,
        `import dev.apimaker.ApiMakerG;
import dev.apimaker.am.GetAll;

ApiMakerG g = ApiMakerG.create();

var notes = g.sys.db.gen.getAllGen(
    new GetAll("supabase", "postgres", "public.notes")
        .limit(10));`),
    language('kotlin', 8, 'kotlin-and-java', 'Main.kt', MAVEN,
        `import dev.apimaker.ApiMakerG
import dev.apimaker.am.GetAll

val g = ApiMakerG.create()

val notes = g.sys.db.gen.getAllGen(
    GetAll("supabase", "postgres", "public.notes")
        .limit(10))`),
    language('php', 3, 'php', 'app.php', 'composer require sava-info-systems/api-maker-client',
        `require __DIR__ . '/vendor/autoload.php';

$g = \\ApiMaker\\G::create();

$notes = $g->sys->db->gen->getAllGen(
    'supabase', 'postgres', 'public.notes',
    limit: 10,
);`),
];

// The line of the card of API Maker, and the title of the box under the two editions
export const LIBRARY_TITLE = { start: 'A library for your app too, in', end: `${LIBRARY_LANGUAGES.length} languages` };

// What the engine in the app answers, by calls of its library
export const LIBRARY_PARTS = [
    { name: 'REST', icon: 'fa-table' },
    { name: 'Auth', icon: 'fa-user-shield' },
    { name: 'Storage', icon: 'fa-folder-open' },
    { name: 'Realtime', icon: 'fa-bolt' },
];
