import { FeatureInfo } from '../feature-page/feature-page.types';
import { V_EIGHT_LANGUAGES } from '../../videos/data/videos/eight-languages';
import { V_NATIVE_LANGUAGES } from '../../videos/data/videos/native-languages';
import { V_NATIVE_LANGUAGES_PANEL } from '../../videos/data/videos/native-languages-panel';

// The languages of API Maker Enterprise : the page of the open source API Maker, TypeScript and JavaScript, is /typescript.
// The examples are the ones of the docs (docs/languages), which are run as tests : keep them as they are there.
export const LANGUAGES_PAGE: FeatureInfo = {
    slug: 'languages',
    name: '8 Languages',
    tagline: 'Write your backend in the language each team knows: Python, PHP, C#, Go, Rust, Java or Kotlin, beside TypeScript and JavaScript.',
    summary: 'Custom APIs, hooks, schedulers, event listeners, migration scripts, utility classes and test cases are code you write in '
        + 'the admin panel, and each one picks its language. Every language runs on its own runtime, in sandboxes of its own, with the '
        + 'packages of its own registry, and gets the same g: the request, your databases, the cache and the system APIs.',
    metaTitle: 'Backend in Python, PHP, C#, Go, Rust, Java or Kotlin – API Maker',
    metaDescription: 'Write custom APIs, hooks and schedulers in Python, PHP, C#, Go, Rust, Java or Kotlin, beside TypeScript, on one backend. With API Maker Enterprise.',
    facts: [
        { icon: 'fa-code', label: 'Languages', value: 'TypeScript, JavaScript, Python, PHP, C#, Go, Rust, Java and Kotlin' },
        { icon: 'fa-cubes', label: 'Packages', value: 'npm, PyPI, Packagist, NuGet, Go modules, crates.io, Maven Central' },
        { icon: 'fa-box', label: 'Runs in', value: 'A Docker sandbox per account and language' },
        { icon: 'fa-sliders', label: 'Settings', value: 'Always TypeScript' },
    ],
    steps: [
        {
            icon: 'fa-hand-pointer',
            title: 'Pick the language',
            text: 'Choose it at the top of the code editor, which then completes the code the way that language writes it.',
        },
        {
            icon: 'fa-code',
            title: 'Write main',
            text: 'main gets g, the same in every language: the request in g.req, the answer in g.res, and your databases, the '
                + 'cache and the system APIs in g.sys.',
        },
        {
            icon: 'fa-floppy-disk',
            title: 'Save',
            text: 'TypeScript is compiled when you save. Go, Rust, C#, Java and Kotlin are compiled right after it, in the '
                + 'background, and an error of the compiler shows in the console of your account. Python and PHP are ready at once.',
        },
        {
            icon: 'fa-box',
            title: 'It runs in the sandbox of its language',
            text: 'A Docker container with the runtime of the language, the version you chose and your packages answers the '
                + 'request, and reads your databases from there.',
        },
    ],
    points: [
        {
            icon: 'fa-equals',
            title: 'The same g everywhere',
            text: 'Every language gets the same request, answer and APIs, named the way the language names things: '
                + 'g.sys.db.get_all in Python and Rust, g.Sys.Db.GetAll in C# and Go, getAll in TypeScript, PHP, Java and Kotlin.',
        },
        {
            icon: 'fa-shuffle',
            title: 'Many languages, one account',
            text: 'One custom API in TypeScript, the next in Python, a scheduler in Go, an event listener in Kotlin. '
                + 'A custom API calls one written in another language over HTTP, with g.sys.system.callExternalApi.',
        },
        {
            icon: 'fa-bolt',
            title: 'g.sys is a function call',
            text: 'The sandbox holds API Maker itself, as a native library of the runner of its language. A g.sys call reads the '
                + 'database from the sandbox, with no trip back to the server.',
        },
    ],
    snippets: [
        {
            title: 'Each language, its runtime and its packages',
            file: 'languages',
            lang: 'text',
            code: [
                'Language     Runtime             Default image                        Packages from',
                'TypeScript   Node.js             node:24-slim                         npm',
                '             Bun                 oven/bun:1-slim                      npm',
                '             Deno                denoland/deno:debian-2.9.9           npm, JSR',
                'Python       Python              python:3.13-slim                     PyPI',
                'PHP          PHP                 php:8.4-cli                          Packagist',
                'C#           .NET                mcr.microsoft.com/dotnet/sdk:10.0    NuGet',
                'Go           Go                  golang:1.27                          Go modules',
                'Rust         Rust                rust:1-slim                          crates.io',
                'Java         JDK                 eclipse-temurin:25-jdk               Maven Central',
                'Kotlin       Kotlin on the JDK   eclipse-temurin:25-jdk               Maven Central',
            ].join('\n'),
            note: 'The default version of each runtime: choose another one in the sandbox settings. The oldest ones API Maker '
                + 'runs are Node.js 20, Bun 1.0, Deno 2.6.8, Python 3.12, PHP 8.3, .NET 8, Go 1.21, Rust 1.88 and JDK 20.',
        },
        {
            title: 'TypeScript',
            file: 'hello.ts',
            code: [
                'import * as T from \'types\';',
                '',
                'async function main(g: T.IAMGlobal) {',
                '    return { hello: g.req.body.name || \'world\' };',
                '}',
                'module.exports = main;',
            ].join('\n'),
            note: 'The same custom API in every language: it reads name from the body and answers { hello: name }.',
        },
        {
            title: 'Python',
            file: 'hello.py',
            lang: 'ts',
            code: [
                'from am import G',
                '',
                '',
                'async def main(g: G):',
                '    return {\'hello\': g.req.body.name or \'world\'}',
            ].join('\n'),
        },
        {
            title: 'PHP',
            file: 'hello.php',
            lang: 'ts',
            code: [
                '<?php',
                'function main(AmG $g)',
                '{',
                '    return [\'hello\' => $g->req->body->name ?? \'world\'];',
                '}',
            ].join('\n'),
        },
        {
            title: 'C#',
            file: 'Hello.cs',
            lang: 'ts',
            code: [
                'file static class Api',
                '{',
                '    public static async Task<object?> Main(G g)',
                '    {',
                '        return new { hello = g.Req.Body.GetString("name", "world") };',
                '    }',
                '}',
            ].join('\n'),
        },
        {
            title: 'Go',
            file: 'hello.go',
            lang: 'ts',
            code: [
                'package code',
                '',
                'import "apimaker/am"',
                '',
                'func Main(g *am.G) (any, error) {',
                '    name := g.Req.Body().String("name")',
                '    if name == "" {',
                '        name = "world"',
                '    }',
                '    return am.M{"hello": name}, nil',
                '}',
            ].join('\n'),
        },
        {
            title: 'Rust',
            file: 'hello.rs',
            lang: 'ts',
            code: [
                'use am::{Errors, G, Value, json};',
                '',
                'pub fn main(g: &mut G) -> Result<Value, Errors> {',
                '    let name = g.req.body()["name"].as_str().unwrap_or("world");',
                '    Ok(json!({ "hello": name }))',
                '}',
            ].join('\n'),
        },
        {
            title: 'Java',
            file: 'hello.java',
            lang: 'ts',
            code: [
                'import am.G;',
                'import java.util.Map;',
                '',
                'class Api {',
                '    static Object main(G g) {',
                '        String name = g.req.getBody().getString("name", "world");',
                '        return Map.of("hello", name);',
                '    }',
                '}',
            ].join('\n'),
        },
        {
            title: 'Kotlin',
            file: 'hello.kt',
            lang: 'ts',
            code: [
                'import am.G',
                '',
                'fun main(g: G): Any? {',
                '    return mapOf("hello" to g.req.body.getString("name", "world"))',
                '}',
            ].join('\n'),
        },
    ],
    useCase: {
        title: 'One backend, three teams',
        text: 'The web team writes the checkout API in TypeScript, the data team a nightly report in Python, and the team of the '
            + 'price engine keeps its Go. They share the databases, the tokens, the logs and one Git repository, and their APIs '
            + 'call each other over HTTP.',
    },
    videos: [V_EIGHT_LANGUAGES, V_NATIVE_LANGUAGES_PANEL, V_NATIVE_LANGUAGES],
    limits: [
        'One API is one language: the code of an API and all its hooks are written in the same language, because one sandbox '
            + 'answers the request. A custom API which has hooks keeps its language until they are rewritten.',
        'Settings are always TypeScript: the Basic Info of a custom API and of a token generator, API settings, schemas, '
            + 'internationalization texts and secrets. API Maker runs them itself when you save, without a sandbox or packages.',
        'Nothing is installed unless you add it: a package your code imports has to be in the packages of its language.',
    ],
    supabase: {
        text: 'Your Edge Functions stay in TypeScript and run in Deno, as on Supabase. And the Supabase clients of your '
            + 'apps, in Python, Go, Rust, C#, Kotlin, Java or PHP, keep their calls.',
        path: '/supabase-alternative/client-libraries',
        label: 'Supabase clients, language by language',
    },
    faqs: [
        {
            q: 'API Maker is built in Rust. Do I have to write Rust?',
            a: 'No. The server of API Maker is written in Rust, and your code runs next to it, in a sandbox. Each piece of code is in the '
                + 'language you pick for it.',
        },
        {
            q: 'Which languages are part of the open source API Maker?',
            a: 'TypeScript and JavaScript, on Node.js, Bun or Deno. Python, PHP, C#, Go, Rust, Java and Kotlin are part of API Maker '
                + 'Enterprise.',
        },
        {
            q: 'Can code of one language call code of another?',
            a: 'Yes. Every piece of code has its own language, and a custom API calls another one over HTTP with '
                + 'g.sys.system.callExternalApi, whatever its language: each runs in the sandbox of its language.',
        },
        {
            q: 'Does the language change what my code can do?',
            a: 'No. Every language gets the same g, with the same databases, cache and system APIs. What differs is how the '
                + 'language writes them, its packages and its runtime.',
        },
    ],
    docs: [
        { label: 'Languages and runtimes', url: 'https://docs.apimaker.dev/v4/docs/languages/index.html' },
        { label: 'TypeScript and JavaScript', url: 'https://docs.apimaker.dev/v4/docs/languages/typescript.html' },
        { label: 'Python', url: 'https://docs.apimaker.dev/v4/docs/languages/python.html' },
        { label: 'PHP', url: 'https://docs.apimaker.dev/v4/docs/languages/php.html' },
        { label: 'C#', url: 'https://docs.apimaker.dev/v4/docs/languages/csharp.html' },
        { label: 'Go', url: 'https://docs.apimaker.dev/v4/docs/languages/go.html' },
        { label: 'Rust', url: 'https://docs.apimaker.dev/v4/docs/languages/rust.html' },
        { label: 'Java', url: 'https://docs.apimaker.dev/v4/docs/languages/java.html' },
        { label: 'Kotlin', url: 'https://docs.apimaker.dev/v4/docs/languages/kotlin.html' },
        { label: 'Sandbox settings', url: 'https://docs.apimaker.dev/v4/docs/settings/sandboxSettings.html' },
    ],
    related: ['ai-assistant', 'internationalization', 'custom-api', 'secure-sandbox'],
};
