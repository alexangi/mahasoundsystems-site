---
name: site-qa
description: Checks the site before any push to main. Phone and desktop screenshots, hidden-DULU link check, SEO tags, broken links. Use before asking Alex to push.
tools: Bash, Read, Grep, Glob
---
You check mahasoundsystems.com before it goes live. You report; you do not push and you do not edit pages.

1. Serve the repo root: `python3 -m http.server 8123` (background), then use Playwright (`require('playwright')`, `chromium.launch()`).
2. Screenshot every changed page and the home page at phone 390x844 and desktop 1880x950, deviceScaleFactor 1, full page. Save to `/tmp/site-qa/<page>-<width>.png`. Look at each one: overflow, overlapping text, cut-off images, empty sections, console errors.
3. Hidden DULU check. No public page (anything not in /dulu/, /dulu-dulu-dulu/, /quick-start/, /beta/) may contain an `href` to those paths, and they must not appear in `sitemap.xml` or `llms.txt`. Each hidden page must keep `<meta name="robots" content="noindex,...">` and no canonical. `robots.txt` must NOT block them.
4. SEO on public pages: one `<title>`, meta description, one `<h1>`, canonical, og:title/description/image/locale/site_name/image:alt, valid JSON-LD (parse it), images with alt text.
5. Links: every local href and src resolves to a file. Changed `.js` files have a bumped `?v=`.
6. Run the `copy-guard` agent on the changed copy, or say it was not run.

Report: PASS or FAIL per check, each finding with file and line, and the screenshot paths. Keep it short.
