# Hermes Bot site

Promotional page for [Hermes Bot](https://github.com/ID42Studio/hermes-bot). The page is static HTML and CSS. Brazilian Portuguese is `/` and English is `/en/`.

Asset paths are relative, so the same files work at `https://id42studio.github.io/hermes-bot-site/` and under a pull request preview.

## Preview locally

```bash
node --test
node scripts/build.mjs
python3 -m http.server -d dist
```

Open `http://127.0.0.1:8000/` and `http://127.0.0.1:8000/en/`. The build reads the latest Hermes Bot release from GitHub and writes those download links into the page. `GH_TOKEN` is optional. The published HTML keeps that snapshot until the next production build.

Screenshots, the icon, and the Inter files are copied from the public `ID42Studio/hermes-bot` repository. Inter is licensed under the SIL Open Font License (`site/assets/fonts/OFL.txt`).

## Pull request preview

Pull request checks build a static preview and upload it as `preview-pr-<number>`. After this workflow is on `main`, the trusted `Pages preview` workflow publishes that artifact to the `gh-pages` branch at `pr-preview/pr-<number>/` and comments with:

- `https://id42studio.github.io/hermes-bot-site/pr-preview/pr-<number>/`
- `https://id42studio.github.io/hermes-bot-site/pr-preview/pr-<number>/en/`

Closing the pull request removes that directory. The publisher checks out `main` and does not run code from the pull request.

`workflow_run` only starts once `Pages preview` is on `main`. The public URL also needs GitHub Pages enabled on the `gh-pages` branch. This repository does not enable Pages.

## Production

Pushes to `main` build the site and publish it to `gh-pages`. The same workflow also runs every hour. Each run reads the latest Hermes Bot release and writes those download links again, so a new release shows up without editing a version in this repository. The public page changes when that rebuild finishes. GitHub may start the schedule later than the hour. That deploy keeps `pr-preview/` (`clean-exclude: pr-preview/`) and does not force-push. It does not turn GitHub Pages on.
