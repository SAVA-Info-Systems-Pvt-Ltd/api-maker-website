<div align="center">
  <a href="https://apimaker.dev">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="public/assets/images/logo-dark.svg"/>
      <img width="220" src="public/assets/images/logo.svg" alt="API Maker logo"/>
    </picture>
  </a>

  <h1>apimaker.dev</h1>

  <p><strong>The website of API Maker®, the open source Supabase alternative.</strong></p>

  <a href="https://apimaker.dev/supabase-alternative">
    <img src="public/assets/images/og-supabase.png" width="720"
         alt="API Maker, the open source drop-in replacement for Supabase: keep supabase-js, change one import. REST, Auth, Storage, Realtime, Edge Functions.">
  </a>

  <p><b>Keep supabase-js. Change one import. Run your Supabase app on your own server.</b></p>

  <p>
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-0C53A4?style=flat-square" alt="License: Apache-2.0"></a>
    <a href="https://docs.apimaker.dev/v4/docs/supabase/compatibility.html#checked"><img src="https://img.shields.io/badge/Supabase%20drop--in-191%20tests%2C%20same%20answers-3ECF8E?style=flat-square&logo=supabase&logoColor=white" alt="Supabase drop-in: 191 tests, same answers"></a>
    <img src="https://img.shields.io/badge/Angular-17%20SSR-DD0031?style=flat-square&logo=angular&logoColor=white" alt="Angular 17 with server-side pre-rendering">
    <img src="https://img.shields.io/badge/pnpm-11.8.0-F69220?style=flat-square&logo=pnpm&logoColor=white" alt="pnpm 11.8.0">
  </p>

  <p>
    <a href="https://apimaker.dev"><strong>Website</strong></a> ·
    <a href="https://apimaker.dev/supabase-alternative">Supabase alternative</a> ·
    <a href="https://docs.apimaker.dev">Documentation</a> ·
    <a href="https://apimaker.dev/videos">Videos</a> ·
    <a href="https://github.com/SAVA-Info-Systems-Pvt-Ltd/api-maker">Source code, in Rust</a> ·
    <a href="CONTRIBUTING.md">Contributing</a>
  </p>
</div>

---

This repository is the source of [apimaker.dev](https://apimaker.dev), the website of **API Maker®**: a free, open source,
**drop-in replacement for the backend of a Supabase app**, [written in Rust](https://github.com/SAVA-Info-Systems-Pvt-Ltd/api-maker#written-in-rust).
The engine itself is in [github.com/SAVA-Info-Systems-Pvt-Ltd/api-maker](https://github.com/SAVA-Info-Systems-Pvt-Ltd/api-maker). This repository holds the product and feature pages, the pages of the move
from Supabase, guides, the blog, architectures, benchmarks, comparisons, the video course and the installer script.

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>New to API Maker?</h3>
      Read <a href="#what-is-api-maker">what it is</a>, then see <a href="#the-move-in-three-commands">the move in three commands</a>.
    </td>
    <td width="50%" valign="top">
      <h3>Working on the website?</h3>
      Jump to <a href="#requirements">Requirements</a> and <a href="#quick-start">Quick start</a>.
    </td>
  </tr>
</table>

## Contents

- [What is API Maker?](#what-is-api-maker)
- [The move, in three commands](#the-move-in-three-commands)
- [Supabase and API Maker, side by side](#supabase-and-api-maker-side-by-side)
- [How it fits together](#how-it-fits-together)
- [How close is it? 191 tests say](#how-close-is-it-191-tests-say)
- [What is not there yet](#what-is-not-there-yet)
- [Every page about Supabase on apimaker.dev](#every-page-about-supabase-on-apimakerdev)
- [Questions](#questions)
- [About this repository](#about-this-repository)
- [Requirements](#requirements)
- [Quick start](#quick-start)
- [Scripts](#scripts)
- [How the production build works](#how-the-production-build-works)
- [Repository layout](#repository-layout)
- [Tests](#tests)
- [Help the project grow](#help-the-project-grow)
- [Contributing and security](#contributing-and-security)
- [License](#license)

## What is API Maker?

**API Maker answers the APIs of Supabase on your computer, or on your own server:** `/rest/v1`, `/auth/v1`, `/storage/v1`,
`/realtime/v1`, `/functions/v1` and `/graphql/v1`. Your app keeps supabase-js. Your data stays in PostgreSQL, and your Row
Level Security policies still decide who reads what.

- **One import changes, or none.** The engine answers on the URL and the ports Supabase used, so supabase-js itself works
  against it.
- **One command moves a project, one brings it back.** `npx api-maker supabase import` makes a restore point first and works
  on its own copy of the database. `npx api-maker supabase restore` puts the project back as it was.
- **Your Edge Functions run in real Deno.** The same files, at `/functions/v1`, in a sandbox of their own.
- **Free and open source,** under the Apache License 2.0. You host it, so there is no plan and no meter: you pay for your
  server only.
- **More than Supabase's APIs.** API Maker also gives ready APIs for every table of PostgreSQL, MySQL, MariaDB and MongoDB,
  and runs your own logic in TypeScript, on Node.js, Bun or Deno.

The whole picture: [apimaker.dev/supabase-alternative](https://apimaker.dev/supabase-alternative).

## The move, in three commands

In the folder of your Supabase app:

```sh
npm install @sava-info-systems/api-maker-client   # the client, and the engine of this machine
npx api-maker supabase import --plan              # what the move does; nothing changes yet
npx api-maker supabase import                     # a restore point, api_maker/, a copy of the database
npx api-maker dev                                 # the engine, on the ports Supabase used
```

In a file which imports supabase-js, one line changes:

```ts
// before: import { createClient } from '@supabase/supabase-js'
import { createClient } from '@sava-info-systems/api-maker-client'

const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!)
const { data, error } = await supabase.from('tasks').select('id, title, project:projects(name)').eq('status', 'todo')
```

`createClient` takes the arguments of supabase-js and gives the same client. `API_MAKER=off` in the environment makes it plain
supabase-js again, against `SUPABASE_URL`.

Prefer buttons? The page **Supabase To API Maker** of API Maker Launchpad does the same:
[download Launchpad](https://apimaker.dev/download). Step by step:
[Move your project, and go back](https://apimaker.dev/supabase-alternative/migrate).

## Supabase and API Maker, side by side

| | On Supabase | On API Maker |
|---|---|---|
| Your code | supabase-js | The same calls: the client package, or supabase-js itself |
| URL and keys | `SUPABASE_URL`, anon, service role, publishable and secret keys | The same on your computer: the engine keeps the keys of the project |
| Database | PostgreSQL with Supabase's schemas | The same database, as it is |
| Row Level Security | Enforced by PostgreSQL | Enforced by PostgreSQL, for every request, as PostgREST does |
| Migrations | `supabase/migrations` | Kept as they are, in `api_maker/migrations/` |
| Edge Functions | Deno, Supabase's edge runtime | The same files in `api_maker/edge_functions/`, run in a Deno sandbox |
| Realtime, database webhooks | Supabase Realtime, pg_net | The same channels; each change is a WebSocket event too |
| Mails and SMS of Auth | Your own provider (the built-in mail server is for tests) | Your own provider, set up with one command. On your computer, nothing to set up |
| Studio | Supabase Studio | The admin panel of API Maker, with a Supabase section |
| Price | By plan, and by use above its quotas | No plan, no meter: you pay for your server |

## How it fits together

```mermaid
flowchart LR
    app["Your app<br/>supabase-js or any Supabase SDK"]
    subgraph engine["API Maker: one program, on your computer or your server"]
        rest["REST + RPC<br/>/rest/v1"]
        auth["Auth<br/>/auth/v1"]
        storage["Storage<br/>/storage/v1"]
        realtime["Realtime<br/>/realtime/v1"]
        functions["Edge Functions in Deno<br/>/functions/v1"]
        graphql["GraphQL<br/>/graphql/v1"]
    end
    pg[("PostgreSQL<br/>tables, policies, users")]
    redis[("Redis")]
    files[("Files<br/>a folder or your S3 bucket")]
    app --> engine
    engine --> pg
    engine --> redis
    engine --> files
```

PostgreSQL keeps doing its own work: Row Level Security, triggers, SQL functions, pg_cron, Vault, pgvector and pgmq run there,
as before.

## How close is it? 191 tests say

TeamBoard is a Supabase app made to test the move. It uses most of Supabase: 14 tables, 26 SQL functions, 44 policies,
4 triggers, 2 views, 6 Edge Functions, 2 cron jobs, a database webhook, secrets of Vault and three buckets.

1. Its 191 tests ran against Supabase itself (CLI 3.6.0, supabase-js 2.120.0). The answers were kept.
2. Supabase was stopped. The same tests ran on API Maker, with the same code.
3. The answers are the same on a Mac, on a Linux server and on Windows 11. Last run: 16 December 2026.

Every part, and how it was checked: [Compatibility](https://docs.apimaker.dev/v4/docs/supabase/compatibility.html).

## What is not there yet

> [!NOTE]
> Said plainly, so you can decide before you move.

- **Auth:** a phone as the second factor, codes by WhatsApp, Web3 wallets, sign-in with X, CAPTCHA, and the rate limits of
  its settings.
- **Edge Functions:** `Deno.openKv` and `Deno.cron`.
- **supabase-js:** `explain()`, `geojson()` and `listV2()`.
- **Platform:** branching, and Supabase's Management API.

The whole list: [What is not done yet](https://docs.apimaker.dev/v4/docs/supabase/compatibility.html#not-yet).

## Every page about Supabase on apimaker.dev

**Start here**

- [Supabase alternative: the whole picture](https://apimaker.dev/supabase-alternative)
- [Move from Supabase, and go back](https://apimaker.dev/supabase-alternative/migrate)
- [Self-hosted Supabase: one program, with PostgreSQL and Redis](https://apimaker.dev/supabase-alternative/self-hosted)
- [Supabase pricing, and a backend with no plan and no meter](https://apimaker.dev/supabase-alternative/pricing)
- [Compatibility: what is done, what is not yet, and the proof](https://apimaker.dev/supabase-alternative/compatibility)
- [A Lovable app on a backend of your own](https://apimaker.dev/supabase-alternative/lovable)

**Each part of Supabase**

| Part | Page |
|---|---|
| Database REST API (PostgREST) | [Selects, embeds, filters, upserts, RPC](https://apimaker.dev/supabase-alternative/rest-api) |
| Auth (GoTrue) | [Passwords, magic links, SMS codes, OAuth, SAML, passkeys, MFA](https://apimaker.dev/supabase-alternative/auth) |
| Emails and SMS | [The mails and codes of Auth, with your own provider](https://apimaker.dev/supabase-alternative/emails-and-sms) |
| Row Level Security | [Your policies, applied by PostgreSQL to every request](https://apimaker.dev/supabase-alternative/row-level-security) |
| Storage | [Buckets, signed URLs, image transformations, TUS, the S3 protocol](https://apimaker.dev/supabase-alternative/storage) |
| Realtime | [Database changes, broadcast and presence](https://apimaker.dev/supabase-alternative/realtime) |
| Edge Functions | [Your functions as they are, in Deno](https://apimaker.dev/supabase-alternative/edge-functions) |
| GraphQL | [pg_graphql, as the role of the caller](https://apimaker.dev/supabase-alternative/graphql) |
| Cron | [pg_cron stays in PostgreSQL](https://apimaker.dev/supabase-alternative/cron) |
| Queues | [pgmq through rpc()](https://apimaker.dev/supabase-alternative/queues) |
| Vectors | [pgvector columns and similarity search](https://apimaker.dev/supabase-alternative/vector) |
| Studio | [The admin panel, with a Supabase section](https://apimaker.dev/supabase-alternative/studio) |
| CLI and local development | [Put `npx api-maker` in front of the Supabase command](https://apimaker.dev/supabase-alternative/local-development) |
| Client libraries | [supabase-js, Python, Go, Rust, C#, Kotlin, Java, PHP](https://apimaker.dev/supabase-alternative/client-libraries) |

**Compare**

- [API Maker vs Supabase: every feature side by side, and a benchmark](https://apimaker.dev/compare/supabase)
- [Supabase alternatives, compared side by side](https://apimaker.dev/compare/supabase-alternatives)
- [Supabase vs Firebase, and an open source third option](https://apimaker.dev/compare/supabase-vs-firebase)
- [Supabase vs Appwrite, and an open source third option](https://apimaker.dev/compare/supabase-vs-appwrite)
- [Supabase vs PocketBase, and an open source third option](https://apimaker.dev/compare/supabase-vs-pocketbase)
- [Supabase vs Neon, and an open source third option](https://apimaker.dev/compare/supabase-vs-neon)
- [Supabase vs Convex, and an open source third option](https://apimaker.dev/compare/supabase-vs-convex)
- [Supabase vs Nhost, and an open source third option](https://apimaker.dev/compare/supabase-vs-nhost)
- [Supabase vs Hasura, and an open source third option](https://apimaker.dev/compare/supabase-vs-hasura)
- [Supabase vs PlanetScale, and an open source third option](https://apimaker.dev/compare/supabase-vs-planetscale)
- [Supabase vs MongoDB, and an open source third option](https://apimaker.dev/compare/supabase-vs-mongodb)
- [Supabase vs AWS Amplify, and an open source third option](https://apimaker.dev/compare/supabase-vs-amplify)
- The comparison as data, CC BY 4.0: [JSON](https://apimaker.dev/json/supabase_alternatives.json), [CSV](https://apimaker.dev/json/supabase_alternatives.csv)

## Questions

<details>
<summary><strong>Is API Maker a drop-in replacement for Supabase?</strong></summary>

For an app which calls Supabase's APIs, yes. The app keeps supabase-js and its `.env`, and changes one import, or none. API
Maker answers the REST, Auth, Storage, Realtime, Edge Functions and GraphQL APIs on the same paths.

</details>

<details>
<summary><strong>Is it free?</strong></summary>

Yes. API Maker is free and open source, under the Apache License 2.0, for private and for commercial use. You host it, so you
pay for your server only: there is no price per user, per row or per gigabyte of traffic.

</details>

<details>
<summary><strong>Do my users keep their passwords?</strong></summary>

Yes. Users stay in `auth.users`, with their password hashes. After a move from supabase.com, people sign in once more, because
the new server signs its own tokens.

</details>

<details>
<summary><strong>Can I move a project of supabase.com?</strong></summary>

Yes: its schema, its rows with the users, its functions and its files.
[Move a project of supabase.com](https://docs.apimaker.dev/v4/docs/supabase/hosted.html) gives each command.

</details>

<details>
<summary><strong>Who sends the mails and the SMS?</strong></summary>

Your own provider: Resend, SendGrid, Postmark, any SMTP server, Twilio, MessageBird, Vonage, Textlocal, or an API of yours.
One command writes the function which does it. On your computer you need no provider: you read every mail and every SMS in
the admin panel.

</details>

<details>
<summary><strong>Can I try it while Supabase still answers my app?</strong></summary>

Yes, on your computer: [shadow mode](https://docs.apimaker.dev/v4/docs/supabase/client.html#shadow-mode) lets Supabase answer,
sends each read to API Maker too, and lists every answer which differs.

</details>

<details>
<summary><strong>Is API Maker made by Supabase?</strong></summary>

No. API Maker is made by SAVA Info Systems. It is an independent product, and Supabase does not endorse it.

</details>

More answers: [Questions about Supabase on your own server](https://docs.apimaker.dev/v4/docs/supabase/questions.html).

## About this repository

The website is built for people and for machines alike:

- Angular 17 with server-side pre-rendering: every page is built as static HTML (232 routes at the time of writing) and
  then made interactive in the browser.
- Plain SCSS and a trimmed Bootstrap 5.2.3 and Font Awesome Free 6.5.0. The font (Rubik) is served from the site itself,
  so the fonts come from the site itself and not from a font service.
- The build also writes what search engines and AI assistants read: `sitemap.xml`, `llms.txt`, `llms-full.txt` and a
  Markdown copy of every page.

The pages about Supabase live in `src/app/topic-pages/`: `supabase-alternative.content.ts` (the whole picture, and a page for
each part of Supabase) and `compare-supabase.content.ts` (the comparisons). Facts about Supabase come from Supabase's own
pages: each page lists them as its sources, with the date they were read.

## Requirements

| Tool | Version |
|---|---|
| Node.js | 22.13 or newer, as pnpm 11 needs (`nvm use` reads `.nvmrc`) |
| pnpm | 11.8.0, the version named in `packageManager` of `package.json` |
| git | A clone of this repository, not a ZIP download (the sitemap takes the last change date of a page from `git log`) |

> [!TIP]
> `pnpm-lock.yaml` is in the repository. Install with `--frozen-lockfile` so that you get the versions the site is built
> with.

## Quick start

```sh
git clone https://github.com/SAVA-Info-Systems-Pvt-Ltd/api-maker-website.git
cd api-maker-website

nvm use                          # the Node version of .nvmrc
corepack enable                  # pnpm takes its version from package.json (or install pnpm 11.8.0 yourself)
pnpm install --frozen-lockfile

pnpm start                       # http://localhost:5612
```

`pnpm start` runs `ng serve` with the development configuration: it reloads when a file changes, and it uses the whole
of Bootstrap and Font Awesome, so a new class works at once.

## Scripts

| Command | What it does |
|---|---|
| `pnpm start` | Development server on port **5612**. |
| `pnpm run build` | The full production build (see below). The site is in `dist/api_maker_website/browser/`. |
| `pnpm run generate-datasets` | Writes the datasets of `/datasets` from `src/app/shared/*-data.ts` and `build-work/datasets/`: `public/json/*.json` and `.csv`, and `src/app/shared/datasets/`. Their names and descriptions are in `build-work/datasets-meta.ts`. |
| `pnpm run generate-llms` | Writes `public/llms.txt`, `public/llms-full.txt` and the list the site search reads, from the pages themselves. |
| `pnpm run purge-css` | Writes the trimmed Bootstrap and Font Awesome stylesheets to `src/vendor/purged/` (not in git). |
| `pnpm run enterprise-door` | Checks the links of the built pages against the rules of `src/app/shared/editions.ts`. |
| `pnpm run policies` | Checks that the built pages say when money goes back, and name the grievance officer of `src/app/shared/company.ts`. |
| `pnpm run markdown-twins` | Writes the Markdown copy of each built page. |
| `pnpm run precompress` | Writes `.br` and `.gz` copies of the built text files. It is not part of `build`: use it only with a web server that serves precompressed files correctly. |
| `pnpm run indexnow` | Lists the pages that changed (add `-- --send` to send them to the IndexNow search engines). Run it after a deploy. |

> [!NOTE]
> **Maintainer scripts.** `generate-videos`, `tour-list` and `import-datasets` read the private video project and the other repositories of
> API Maker, which are not part of this repository, so they do not work on a plain clone.

A production build to a folder of your own, without touching `public/`:

```sh
pnpm exec ng build --configuration production --output-path /tmp/api-maker-website-dist
```

## How the production build works

`pnpm run build` runs these steps in this order and stops at the first one that fails:

1. `generate-datasets`: writes the datasets of `/datasets` (`public/json/`, JSON and CSV), and what the pages say of them.
   Then `generate-llms`: writes `llms.txt`, `llms-full.txt` and the search list.
2. `purge-css`: keeps only the Bootstrap and Font Awesome rules that the code of the site uses.
3. `ng build --configuration production`: compiles the app and prerenders every route (`server.ts` is the server entry
   of the Angular SSR builder).
4. `purge-css --check`: stops the build if a class was added after step 2 and its rule was purged.
5. `enterprise-door`: checks which page links to which page.
6. `policies`: checks what `/terms`, `/contact` and `/privacy-policy` have to say about refunds and complaints.
7. `prerendered-html` (`build-work/html.ts`): last changes to the prerendered pages.
8. `generate-sitemap` and `sitemap-add-assets`: write `sitemap.xml` with the dates of the last change of each page.
9. `markdown-twins`: writes the Markdown copy of each page.

The result is a folder of static files. Put it behind any web server.

## Repository layout

```
src/app/            The pages: one folder per section (home, features, architectures, benchmarks,
                    microservices, videos, …), the shared components, and app.routes.ts
src/app/topic-pages/
                    The pages of the move from Supabase, the comparisons, the REST API of each database,
                    the guides, the open source page and the install options
src/app/shared/     Code and data shared by many pages; editions.ts says which pages exist for which edition,
                    company.ts who the grievance officer is
src/markdowns/      Long texts written in Markdown
src/vendor/         Bootstrap and Font Awesome (the notice of each stays at the head of its file)
public/             Copied as they are to the root of the site: robots.txt, llms.txt, sitemaps, assets/, v4/install.sh
public/assets/      Images, fonts (Rubik with its licence, Font Awesome) and the thumbnails of the videos
build-work/         The build steps (TypeScript, run by ts-node) and the video generator
tests/install/      Tests of the installer script public/v4/install.sh
marketplace/linode/ The Linode StackScript of API Maker, its description and the script that publishes it
server.ts           Entry of the Angular SSR builder
```

> [!CAUTION]
> Some files are written by a script and are in git: `public/llms.txt`, `public/llms-full.txt`, the sitemaps and
> `src/app/videos/data/`. Do not edit them by hand: change their source and run the script again.

## Tests

The Angular app has no unit tests. A change is checked by the production build (it fails on a template error, on a
broken link rule, on a purged class and on a policy which lost a sentence) and by looking at the page in the
development server, in the light and the dark theme and on a phone width.

The installer script has its own tests:

```sh
bash tests/install/run.sh          # needs Linux, bash 4.4 or newer and jq; on macOS they run in a virtual machine
```

They change nothing on the machine: every file is in a folder of the test, and every program that would change a server
is a fake. `tests/install/e2e/run.sh` runs real installations on fresh Ubuntu virtual machines (QEMU).

## Help the project grow

- **Star this repository** so more people find an open source way to run their Supabase app.
- **Moved an app?** Tell us what went well and what did not: [contact@apimaker.dev](mailto:contact@apimaker.dev).
- **A page is wrong or unclear?** Open an issue with the form "Wrong or old information": every word on the site must be true.
- **Know someone with a growing Supabase bill?** Send them [apimaker.dev/supabase-alternative](https://apimaker.dev/supabase-alternative).

## Contributing and security

- Read [CONTRIBUTING.md](CONTRIBUTING.md) before you open a pull request.
- Report a vulnerability as [SECURITY.md](SECURITY.md) says. Do not open a public issue for it.
- Everyone who takes part follows the [Code of Conduct](CODE_OF_CONDUCT.md).

## License

The source code is licensed under the [Apache License, Version 2.0](LICENSE).

**The images, the logos and the name are not.** The photographs of people, the logos of customers and of other
companies, the certification marks, the screenshots and the API Maker® name and logo are excluded from the license and
stay with their owners. [NOTICE](NOTICE) lists them. API Maker® is a trademark of SAVA Info Systems Private Limited.

The font Rubik is under the SIL Open Font License 1.1 (`public/assets/fonts/rubik/OFL.txt`). Font Awesome Free and
Bootstrap are under their own licenses, named at the head of their files in `src/vendor/` and in [NOTICE](NOTICE).

API Maker is made by SAVA Info Systems. It is not part of Supabase, and Supabase does not endorse it. Supabase is a
trademark of its owner.

Copyright 2026-2027 SAVA Info Systems Private Limited.

<p align="right"><a href="#readme">Back to top</a></p>
