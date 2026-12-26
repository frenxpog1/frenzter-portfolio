[![Frenzter Padal — software and machine learning](public/assets/social.jpg)](https://github.com/frenxpog1/frenzter-portfolio/archive/refs/heads/main.zip)

# Frenzter Padal

**[Download the 3D portfolio](https://github.com/frenxpog1/frenzter-portfolio/archive/refs/heads/main.zip)** · Unzip the folder and open **Open-Portfolio.html** in a browser. Keep the extracted folder together. The animation and résumé work offline. External projects need an internet connection.

[Website](https://frenzter-portfolio.vercel.app/) · [Résumé](Frenzter-Padal-Resume.pdf) · [GitHub](https://github.com/frenxpog1)

I study computer science at the University of San Carlos in Cebu. My portfolio pairs a moving 3D chess knight with the things I build, from Cebuano language research to professional Mobile Legends forecasts.

## Selected work

- **Binisaya-Calibrated Similarity** is my ongoing undergraduate thesis. The [Likoliko prototype](https://likoliko-v3.vercel.app/) compares possible pronunciations. The separate [JavaScript review portal](https://confusable-drugs.vercel.app/demo.html) lets visitors try the reviewer and administrator views with fictional pairs. The [research repository](https://github.com/frenxpog1/Binisaya-Calibrated-Similarity) documents our methods and preliminary results.
- **[MPL Predictor](https://mlbb-mpl-predictor.vercel.app/)** compares forecasts against an Elo baseline across four leagues. The [historical evaluation](https://github.com/frenxpog1/mlbb-mpl-predictor/blob/main/v2/notes/SCOREBOARD.md) covers 3,492 series.
- **[PILOTERS](https://piloters.vercel.app/)** demonstrates coaching quotes, scheduling and booking progress.
- **[AquarUse](https://github.com/frenxpog1/aquaruse)** tracks laundry orders, partial payments and supply usage with JavaScript, PHP and MySQL.
- **[Frenz Society](https://frenzsociety.vercel.app/)** simulates a town where residents work, spend and make their own decisions.

## Local development

Use Node.js 22 or later. Run `npm ci` and `npm run dev`. The portfolio requires no API keys.

| Command | Purpose |
| --- | --- |
| `npm test` | Check the project data, navigation, particle transitions, chess replay and fallback renderer. |
| `npm run build` | Build the production site in `dist/`. |
| `npm run preview` | Serve the production build locally. |
| `npm run build:archive` | Regenerate the browser-ready entry point before committing site changes. |
| `npm run check:archive` | Check that the downloadable page matches the source. |
| `npm run preview:file` | Create a standalone HTML copy with fonts, artwork and the résumé embedded. |

The [portfolio data](src/shared/portfolioData.js) supplies the links, interactive examples and research notes. The [renderer](src/folio/stage.js) uses Three.js and switches to Canvas when WebGL is unavailable. Drag the sculpture or use the arrow keys, press Home to reset it, or pause animation from the header. The site respects reduced motion and starts with sound off.

The site includes [Three.js](public/assets/THREE-LICENSE.txt), [Geist and Geist Mono](public/assets/OFL.txt).
