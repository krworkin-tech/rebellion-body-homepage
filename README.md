# Rebellion Body homepage (design preview)

Homepage versions for Rebellion Body, served with GitHub Pages at https://rebellion.codeart.mk/ (the `CNAME` file; HTTPS is handled by Cloudflare). Search engines are asked not to index any of it (`robots.txt` and a `noindex` tag on every page).

- `/` : picks a version. Same structure as the studio's other pickers (inflektion.codeart.mk), in Rebellion colours, with the "Crafted by codeart" credit (`assets/codeart/`, letter SVGs from inflektion.codeart.mk) and the Rebellion logo (`assets/rebellion-logo.png`, the versions' own `logo-color.png`).
- `/version-1/` : Andrej's direction B (earlier at `/version-2/` and `/version-4/`), round 20 (package `rebellion-body-b-only-48d5080`), built with its own `npm run build` with one change: the guarantee section is our own (Figma 5123:276; markup in `index.html`, styles in `assets/version-2.css`). Otherwise only the hosting setup differs: relative paths, store links point to `#`, forms do nothing, `noindex`, no preview bar. The round 9 version with our changes is in git history (commit `5061181`).
- `/version-2/` : "v2 Final Direction" (package `rebellion-body-v2-final-direction`). As delivered; only the page title and a `noindex` tag differ.
- `/version-3/` : "v1 CRO Redesign" (package `rebellion-body-v1-cro-redesign`). Same two changes.

Don't edit here: change the design project, run the scripts, then commit and push this folder.
