# Frenzter Padal

A static portfolio for my web applications and research at the University of San Carlos. It runs without a build step, external scripts, API keys or tracking.

## Run locally

From this directory, run `python3 -m http.server 4173` and open [localhost:4173](http://localhost:4173). The WebGL scene uses native JavaScript modules and needs an HTTP server.

## Inside the site

- `index.html` contains the project directory, public demo links and contact details. The main content and project links also work with JavaScript disabled.
- `forms.mjs` builds an original chess knight from cross-sections, a trefoil knot and a spherical harmonic. `scene.mjs` renders them in WebGL, with static projections as fallbacks. The arrow keys rotate the object and Home resets the view.
- `site.js` supplies the project examples, illustrations and opening study. The examples are snapshots, so visitors never send recordings, prescriptions or bookings through this site.
- The local Geist and Geist Mono fonts are distributed under the [SIL Open Font License](assets/OFL.txt). The PILOTERS crest is from my coaching demo.

## Evidence

[Binisaya-Calibrated Similarity](https://github.com/frenxpog1/Binisaya-Calibrated-Similarity/blob/main/docs/evaluation.md) reports the preliminary comparison on 696 fully reviewed pairs. The demo uses a different score from the thesis composite.

[The forecasting scoreboard](https://github.com/frenxpog1/mlbb-mpl-predictor/blob/main/v2/notes/SCOREBOARD.md) records the round 482 pre-match benchmark. The evaluation used historical development data. The four league counts sum to 3,492 series. No claim about future performance is implied.

## Before publishing

Run `node --test checks/*.test.mjs`. On desktop and mobile, check the four project dialogs, PDF, keyboard navigation, pause control, static fallback, opening study and external links. Vercel uses the Other preset with the repository root as the output.

