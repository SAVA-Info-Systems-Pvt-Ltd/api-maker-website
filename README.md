# API Maker® website

Source code of [apimaker.dev](https://apimaker.dev), the website of [API Maker®](https://apimaker.dev): product and feature
pages, guides, architectures, benchmarks, comparisons, the video course and the installer script.

[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)

- Angular 17 with server-side pre-rendering: every page is built as static HTML (232 routes at the time of writing) and
  then made interactive in the browser.
- Plain SCSS and a trimmed Bootstrap 5.2.3 and Font Awesome Free 6.5.0. The font (Rubik) is served from the site itself,
  so the fonts come from the site itself and not from a font service.
- The build also writes what search engines and AI assistants read: `sitemap.xml`, `llms.txt`, `llms-full.txt` and a
  Markdown copy of every page.

## Contents

- [Requirements](#requirements)
- [Quick start](#quick-start)
- [Scripts](#scripts)
- [How the production build works](#how-the-production-build-works)
- [Repository layout](#repository-layout)
- [Tests](#tests)
- [Contributing and security](#contributing-and-security)
- [License](#license)

## Requirements

| Tool | Version |
|---|---|
| Node.js | 22.13 or newer, as pnpm 11 needs (`nvm use` reads `.nvmrc`) |
| pnpm | 11.8.0, the version named in `packageManager` of `package.json` |
| git | A clone of this repository, not a ZIP download (the sitemap takes the last change date of a page from `git log`) |

`pnpm-lock.yaml` is in the repository. Install with `--frozen-lockfile` so that you get the versions the site is built with.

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
| `pnpm run generate-llms` | Writes `public/llms.txt`, `public/llms-full.txt` and the list the site search reads, from the pages themselves. |
| `pnpm run purge-css` | Writes the trimmed Bootstrap and Font Awesome stylesheets to `src/vendor/purged/` (not in git). |
| `pnpm run enterprise-door` | Checks the links of the built pages against the rules of `src/app/shared/editions.ts`. |
| `pnpm run markdown-twins` | Writes the Markdown copy of each built page. |
| `pnpm run precompress` | Writes `.br` and `.gz` copies of the built text files. It is not part of `build`: use it only with a web server that serves precompressed files correctly. |
| `pnpm run indexnow` | Lists the pages that changed (add `-- --send` to send them to the IndexNow search engines). Run it after a deploy. |

Maintainer scripts. They read the private video project and the other repositories of API Maker, which are not part of
this repository, so they do not work on a plain clone: `generate-videos` and `tour-list`.

A production build to a folder of your own, without touching `public/`:

```sh
pnpm exec ng build --configuration production --output-path /tmp/api-maker-website-dist
```

## How the production build works

`pnpm run build` runs these steps in this order and stops at the first one that fails:

1. `generate-llms`: writes `llms.txt`, `llms-full.txt` and the search list.
2. `purge-css`: keeps only the Bootstrap and Font Awesome rules that the code of the site uses.
3. `ng build --configuration production`: compiles the app and prerenders every route (`server.ts` is the server entry
   of the Angular SSR builder).
4. `purge-css --check`: stops the build if a class was added after step 2 and its rule was purged.
5. `enterprise-door`: checks which page links to which page.
6. `prerendered-html` (`build-work/html.ts`): last changes to the prerendered pages.
7. `generate-sitemap` and `sitemap-add-assets`: write `sitemap.xml` with the dates of the last change of each page.
8. `markdown-twins`: writes the Markdown copy of each page.

The result is a folder of static files. Put it behind any web server.

## Repository layout

```
src/app/            The pages: one folder per section (home, features, architectures, benchmarks,
                    microservices, videos, …), the shared components, and app.routes.ts
src/app/shared/     Code and data shared by many pages; editions.ts says which pages exist for which edition
src/markdowns/      Long texts written in Markdown
src/vendor/         Bootstrap and Font Awesome (the notice of each stays at the head of its file)
public/             Copied as they are to the root of the site: robots.txt, llms.txt, sitemaps, assets/, v4/install.sh
public/assets/      Images, fonts (Rubik with its licence, Font Awesome) and the thumbnails of the videos
build-work/         The build steps (TypeScript, run by ts-node) and the video generator
tests/install/      Tests of the installer script public/v4/install.sh
marketplace/linode/ The Linode StackScript of API Maker, its description and the script that publishes it
server.ts           Entry of the Angular SSR builder
```

Some files are written by a script and are in git: `public/llms.txt`, `public/llms-full.txt`, the sitemaps and
`src/app/videos/data/`. Do not edit them by hand: change their source and run the script again.

## Tests

The Angular app has no unit tests. A change is checked by the production build (it fails on a template error, on a
broken link rule and on a purged class) and by looking at the page in the development server, in the light and the dark
theme and on a phone width.

The installer script has its own tests:

```sh
bash tests/install/run.sh          # needs Linux, bash 4.4 or newer and jq; on macOS they run in a virtual machine
```

They change nothing on the machine: every file is in a folder of the test, and every program that would change a server
is a fake. `tests/install/e2e/run.sh` runs real installations on fresh Ubuntu virtual machines (QEMU).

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

Copyright 2026 SAVA Info Systems Private Limited.
