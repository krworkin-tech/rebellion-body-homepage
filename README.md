# Rebellion Body homepage (design preview)

Homepage versions for Rebellion Body, served with GitHub Pages at https://rebellion.codeart.mk/ (the `CNAME` file; HTTPS is handled by Cloudflare). Search engines are asked not to index any of it (`robots.txt` and a `noindex` tag on every page).

- `/` : picks a version
- `/version-1/` : built by `tools/build_publish.py` in the design project from its lab page
- `/version-2/` : "v2 Final Direction" (package `rebellion-body-v2-final-direction`). As delivered; only the page title and a `noindex` tag differ.
- `/version-3/` : "v1 CRO Redesign" (package `rebellion-body-v1-cro-redesign`). Same two changes.
- `/version-4/` : Andrej's direction B (was `/version-2/` until 16 December 2026), round 20 (package `rebellion-body-b-only-48d5080`), built with its own `npm run build` and otherwise unchanged. Only the hosting setup differs: relative paths, store links point to `#`, forms do nothing, `noindex`, no preview bar. The round 9 version with our changes is in git history (commit `5061181`).

Don't edit here: change the design project, run the scripts, then commit and push this folder.
