# mahasoundsystems.com

Static site, GitHub Pages from `main` (CNAME mahasoundsystems.com). No build step.

## Push rule
- Work on a branch, never straight on `main`.
- Before any push to `main`: run the `site-qa` and `copy-guard` agents, sum up the changes, and ask Alex with a decision card. Push only after his yes.
- Batch changes. Bump `?v=` on any changed `.js` file.

## Public wording (copy-guard checks these)
- FEW WORDS (Alex, 23 Dec 2026): everything shown must be understood without many words. Marketing, functions and features. If a picture needs a sentence, fix the picture. Keep some mystery; never add explanations back unless he asks.
- The DULU box is a "project", never "prototype" or "not built yet". No box dates, no "made by hand" for it. Name line: Malay for "back then".
- MAHA is an artistic, non-commercial project for music development in Singapore. No prices, buy, order, pre-order, deposit, waitlist-to-buy, sales or "better value" wording.
- Nothing may look AI-made: no glow, haze, bloom, blur or pulse effects; no copy tics (triplets, "X, not Y", "Free, no catch", "Built to...", "Designed to..."); no icon-tile templates; real photos and real hardware cues.
- "VALVE INSIDE" or "the warmth of a valve". Never "real valve". Never show the distance between the valves.
- Product name in text is "DULU" (once). The logo stays the original three-line DULU DULU DULU artwork. Logos come from the plugin panel PNG, never redrawn.
- "More vinyl than vinyl" is internal only. Never "gooey" (use "warm"). Never "restore", "revive", "back to life".
- No driver or amp model numbers on the DERU pages. Page name "DERU Soundsystem".
- Never name the building type of the example room (Alex, 24 Dec): say "intimate" or "compact venue".
- Say "intimate rooms", not "small rooms", in new copy. "For the rooms we play in" (never "actually").
- DERU headline is "One room, three set-ups." (Alex, 25 Dec; replaces "Four boxes, one system, three configurations.").
- Set-up lines, same everywhere (Alex, 26 Dec): Listening "Sit down, hear every detail." Party "Friends over, everyone dances." Club "Full dance floor, the most bass."
- Say "VST plugin" and "standalone app", never just "plugin" or "app" (Alex, 15 Dec). Lamp: "Plain digital" for DECK off; "Faulty valve" for the blinking rim.

## DULU is hidden (Alex, 15 Dec 2026)
- Only the teaser shows, on home. /dulu-plugin-app/ (VST plugin + standalone app page), /dulu-booth/ (box tour) stay reachable by address but carry robots noindex and are not linked from any public page, sitemap or llms.txt.
- Do not re-add links until Alex says DULU is public again.
- Old pages deleted 16 Dec (Alex: "fine with 404"): /quick-start/, /beta/, /dulu-dulu-dulu/, /dulu/ (page only), /deru/3d/ (test page only). DULU assets (audio, 3D, images, player.js) stay in /dulu/. The 12 Jan release changes are a patch: /mnt/project-files/site/tools-dec16/plugin-page/release-12jan.patch.
