## What this changes

<!-- What and why, in a few sentences. Link the issue: "Fixes #123". Add a screenshot for a visible change. -->

## Checklist

- [ ] A maintainer agreed to this change in an issue (not needed for a typo or a small fix).
- [ ] The production build passes: `pnpm exec ng build --configuration production --output-path /tmp/api-maker-website-dist`
      (the whole `pnpm run build` for a change of pages, links or styles).
- [ ] I looked at the page in the light theme, the dark theme and a phone width, and the browser console shows no error.
- [ ] Every sentence and number I added is true, and I can show where it comes from.
- [ ] I did not edit a generated file by hand (`public/llms*.txt`, the sitemaps, `src/vendor/purged/`, `src/app/videos/data/`).
- [ ] I added no photograph, customer logo or other mark without the written permission of its owner.
- [ ] If I changed a dependency, `pnpm-lock.yaml` has the change too.
