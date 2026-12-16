# Contributing

Thank you for helping to improve the website of API Maker®. This page tells you how a change gets from your computer to
[apimaker.dev](https://apimaker.dev).

By taking part you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md). A security problem is not reported here:
read [SECURITY.md](SECURITY.md).

## What we welcome

- A fix for a wrong, old or unclear sentence, a typo, or a broken link.
- A bug: a page that looks wrong, a control that does nothing, a layout that breaks on a phone, a problem with the light or
  the dark theme, or with the keyboard or a screen reader.
- A faster page, with the numbers (Lighthouse, size) from before and after.

For a new page, a new section or a change of design, **open an issue first** and wait for an answer. It saves you the work of a
pull request we can not take.

## Rules for the content

- **Every sentence must be true and must be possible to check.** A number comes from the data file it is read from (for
  example the benchmark data in `src/app/shared/`), not from memory. If you do not know that a thing is true, do not write it.
- A feature or an edition is named as `src/app/shared/editions.ts` names it. Do not move a page from one place to another
  without asking.
- Do not add photographs of people, logos of companies, or other marks without the written permission of their owner. See
  [NOTICE](NOTICE): they are not covered by the license of the code, and we remove them when we do not have that permission.

## Set up

Follow [Quick start](README.md#quick-start) in the README. You need Node.js 22.13 or newer, pnpm 11.8.0 (the version of
`package.json`) and a git clone of this repository.

```sh
pnpm install --frozen-lockfile
pnpm start                       # http://localhost:5612
```

`pnpm-lock.yaml` is part of the repository. If you add or change a dependency, commit the new lock file with it. Do not add a
dependency for something a few lines of code can do: every one adds to the size of the site and to what we must keep up to date.

## Before you open a pull request

1. **Run the production build.** The development server accepts things that the production build rejects.
   ```sh
   pnpm exec ng build --configuration production --output-path /tmp/api-maker-website-dist
   ```
   For a change that touches pages, links, styles or the sitemap, run the whole `pnpm run build`: it also checks the unused
   CSS and the links of the pages.
2. **Look at the page** in the light theme, the dark theme, and a phone width (375 px). Check the console for errors.
3. **Do not edit generated files by hand**: `public/llms.txt`, `public/llms-full.txt`, the sitemaps, `src/vendor/purged/` and
   `src/app/videos/data/`. Change their source and run the script again (see the [README](README.md#scripts)).
4. If you changed `public/v4/install.sh`, run `bash tests/install/run.sh`.
5. Follow `.editorconfig` (4 spaces, single quotes in TypeScript, a final newline).

## Things that break a build or a page

- `@for (x of xs; track $index; let i = $index)` works in `ng serve` and fails the production build. Track by the item or by
  the alias: `track i`.
- A `<table>` inside `.inner-mid-section` is moved into a scroll wrapper by `app.component.ts` before a lazy page hydrates, and
  that breaks the page (NG0500: no click works). Give the table `data-scrollwrap="1"` and its own `overflow-x: auto` box.
- `[selected]` on an `<option>` fails on the server (NG0303). Use `[attr.selected]="condition ? '' : null"` and `[value]` on the
  `<select>`.
- Whitespace between two tags is dropped: `</b> <span>` shows glued. Give the second one a margin.
- A Bootstrap or Font Awesome class built from pieces (`'col-' + n`) is not a word of the code, so the CSS purge drops its rule
  and `pnpm run build` stops at the check. Write the whole class name somewhere in the code.

## Pull requests

- One subject for one pull request. Keep it small.
- Write the title in the imperative mood and in under 70 characters: `Fix the table overflow on /benchmarks`.
- Say what you changed and why, and add a screenshot for a visible change.
- A maintainer reviews every pull request. You may be asked to change it. We may also close one that does not fit the site,
  and we will say why.

## License of your contribution

The code of this repository is under the [Apache License 2.0](LICENSE). As section 5 of that license says, a contribution
that you send on purpose is under the same license, unless you state otherwise in writing. Send only what you wrote yourself
or have the right to send.
