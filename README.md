# Rebellion Body homepage (design preview)

Homepage versions for Rebellion Body, served with GitHub Pages at https://rebellion.codeart.mk/ (the `CNAME` file; HTTPS is handled by Cloudflare). Search engines are asked not to index any of it (`robots.txt` and a `noindex` tag on every page).

- `/` : picks a version
- `/version-1/` : built by `tools/build_publish.py` in the design project from its lab page
- `/version-2/` : Andrej's direction B (package `rebellion-body-direction-b-f10c4b1`), rendered by `tools/build_version2.mjs`. Store links point to `#` and forms do nothing. Our changes on top of his theme (`v2-assets/` in the design project) include the client before/after photos from rebellionbody.com, the stacked product cards, the 60-day badge on the Protocol box and the header that shows on scroll up.

Don't edit here: change the design project, run the scripts, then commit and push this folder.
