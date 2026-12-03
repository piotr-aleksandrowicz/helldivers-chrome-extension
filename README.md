# Helldivers Training Manual

A Chrome side panel extension to practice **Helldivers 2** stratagem codes during a boring meeting. Pick a stratagem or let the game throw random ones at you, and get points for speed.

> Fan project. Not affiliated with or endorsed by Arrowhead Game Studios or Sony Interactive Entertainment. Helldivers is a trademark of its owners.

## Features

- All **81** stratagems from the [wiki code table](https://helldivers.fandom.com/wiki/Stratagem_Codes), grouped by ship module
- **Practice Selected Stratagems**: pick one and drill it, no time limit
- **Practice Random Stratagems**: endless random stratagems against a time bank that grows with every success
- **Speed scoring**: the faster you are for the length of the stratagem, the more points you get
- Combo counter, best score, best time, best combo (kept until you close the panel)
- Nothing leaves your browser: no network requests, no tracking, only the `sidePanel` permission

## Controls

| Input | Key |
|-------|-----|
| Up | `W` or `↑` |
| Down | `S` or `↓` |
| Left | `A` or `←` |
| Right | `D` or `→` |

The timer starts on your first arrow. A wrong arrow fails the stratagem. Click the side panel first so it has keyboard focus.

## Scoring

Every completed stratagem is worth base points plus a speed bonus:

```
base  = 10 × arrows
par   = (arrows − 1) × 350 ms          the timer starts on the 1st arrow, so only the gaps count
bonus = base × 2 × clamp(1 − time / par, 0, 1)
```

- Slower than par: base points only, no bonus.
- Par scales with length, so a short and a long stratagem are judged by the same per-arrow speed, and the long one pays more.
- The best possible score is 3× base.
- **Score is a streak.** A failed stratagem (wrong arrow, or running out of time in random mode) resets it to 0. **Best Score** is kept.

| Arrows | Per-arrow speed | Time | Base | Bonus | Total |
|--------|-----------------|------|------|-------|-------|
| 3 | 350 ms (par) | 0.70 s | 30 | 0 | 30 |
| 3 | 175 ms | 0.35 s | 30 | 30 | 60 |
| 5 | 250 ms | 1.00 s | 50 | 29 | 79 |
| 9 | 350 ms (par) | 2.80 s | 90 | 0 | 90 |
| 9 | 175 ms | 1.40 s | 90 | 90 | 180 |

All tunables are in `src/stragem/config.js` (`scoring`), the formula is in `src/stragem/scoring.js`.

### Random mode time bank

The progress bar is your time bank. It starts at 3 seconds and every success adds time (0.5 s + 0.1 s per arrow + a small combo bonus). When it runs out, the stratagem fails and the combo resets.

## Development

Requires Node.js and npm.

```bash
npm install
npm start          # dev server on http://localhost:3000 (runs as a normal web page)
npm test           # unit tests (scoring and stratagem data)
npm run build      # production build into build/
npm run package    # build, then zip build/ into build.zip for the Chrome Web Store
```

### Load it in Chrome

1. `npm run build`
2. Open `chrome://extensions`, enable **Developer mode**, click **Load unpacked**, select the `build/` folder.
3. Open the side panel menu in the Chrome toolbar and choose **Helldivers Training Manual**. Needs Chrome 114 or newer.

`npm run build` sets `INLINE_RUNTIME_CHUNK=false`. Manifest V3 forbids inline scripts, so do not build with plain `react-scripts build`.

### Project layout

```
public/manifest.json              the Chrome extension manifest (also the version shown in the Store)
src/App.js                        header and game mode switch
src/stragem/stratagemData.js      every stratagem: label, code, group, icon name
src/stragem/avaliableStratgems.js turns the data into arrows and icons, groups for the dropdown
src/stragem/scoring.js            calculateScore()
src/stragem/config.js             scoring tunables, time bank, texts
src/stragem/helpers.js            keyboard hook, stopwatch hook, small helpers
src/stragem/stratagemsGame.js     the game component
src/assets/supportWeapons/        stratagem icons (SVG), named by the `icon` field of the data
store/                            Chrome Web Store description and changelog
```

### Adding or fixing a stratagem

1. Add or edit an entry in `src/stragem/stratagemData.js`. `code` uses `U`, `D`, `L`, `R`.
2. Put the icon in `src/assets/supportWeapons/<icon>.svg` and add an `import` plus an `icons` entry in `avaliableStratgems.js`.
3. `npm test`. It checks the codes, unique labels, and that every stratagem has an icon.
4. Check the code against the wiki table. This is how the 4 wrong codes before v0.3.0 were found.

### Releasing

1. Bump `version` in `package.json` **and** `public/manifest.json` (the Store reads the manifest one).
2. Add the release notes to `store/chrome-web-store-description.txt`.
3. `npm test && npm run package`, upload `build.zip` in the Developer Dashboard.

## Known gaps

- Newer warbond stratagems that are missing from the wiki code table are not included yet (for example Epoch, Maxigun, Speargun, Solo Silo, Orbital Illumination Flare).
- The `Jockey One` font is referenced in the CSS but not bundled, so a monospace font is shown.
- Scores are not saved between sessions.
- Idea: war info.

## Credits

- Stratagem codes: [Helldivers Wiki](https://helldivers.fandom.com/wiki/Stratagem_Codes)
- Stratagem icons: [Helldivers-2-Stratagems-icons-svg](https://github.com/nvigneux/Helldivers-2-Stratagems-icons-svg) (fan made, artwork belongs to Arrowhead Game Studios)
- SSSD Delivery icon: traced by Dogo314, from [Helldivers Wiki (wiki.gg)](https://helldivers.wiki.gg/)
