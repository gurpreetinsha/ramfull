# RAM FULL

**One brain. 24 slots. 180 seconds.**

You're a student running BrainOS. Pack assignments, laundry and messages into memory, finish ten work units before 8 PM, and keep missed deadlines under three. Everything is rendered with pure inline **SVG vector art** — sharp at every DPI, instant to load, and responsive across phones, tablets, desktops, and ultrawide screens.

## Play

With Node.js 20 or later, run `npm start` and open [localhost:8080](http://localhost:8080). No dependency install, account, API keys or build step needed.

For a portable offline copy, run `npm run bundle`. Open **dist/RAM-FULL.html** in any modern browser. All assets (vector art, tiny 3 KB display font, and synthesized sound effects) are bundled locally with zero raster images.

## Easy Start & Guided Tutorial

- **Calm opening**: starts with just 2 cards in RAM (6/24 slots used) and 2 cards in Incoming, generous 85–105s starter deadlines, and no prep delay. The clock stays paused until your first move.
- **Interactive guide**: first-time players see a quiet 4-step coach bar walking through **Load → Run → Sync → Goal**, highlighting one target at a time. You can skip anytime or replay it from **Guided run** on the menu or **Replay live guide** when paused.
- **Visual walkthrough**: **How to play** offers a 4-slide illustrated tutorial with vector diagrams plus an expandable tools & shortcuts reference.
- **Calm UX**: low-contrast surfaces, muted task cards, subtle deadline rails, and clear `+1w / +2w` badges keep the screen restful so only the active card, gold Sync window, and primary action button draw your eye.

### After 30 seconds of play

Each advanced tool and its shortcut appear only when useful. Deadlines keep moving during Rest and in Storage.

| Tool | When it appears | Effect |
| --- | --- | --- |
| Rest | 30 energy or less | Pause work for 5 seconds to regain up to 25 energy. |
| Storage | RAM is full, an incoming card cannot fit in one row, or a card is stored | Park up to four cards. Swipe a RAM card left or drag it down to offload even when the shelf is closed. Tap to restore with 2 seconds of extra prep. |
| Fragment | An eligible project is selected | Divide the work and energy cost between two pieces with a shared deadline. Keep work already completed. |
| Focus | A selected or running job has at least 6 seconds of work or at most 6 seconds to spare | Work 50% faster for 18 seconds. The button tracks the 45-second cooldown from activation. |

| Key | Action |
| --- | --- |
| Tab, Enter | Navigate and activate buttons |
| 1–7 | Load an inbox card in deadline order |
| Space | Execute, queue or unqueue the selected job |
| S | Sync during the gold window |
| O, X | Offload, fragment |
| F, R | Focus, rest |
| P, Escape | Pause |

## Challenge a friend

**Daily** uses the UTC date as a seed. **Retry** replays the same sequence. **New day** shuffles it. Share copies the result with a challenge URL on a hosted site or a numeric code for local play. Enter a code from the Daily window. Scores stay on the device.

Work is worth 100 points per unit. Each finished job adds 50, a point per remaining second rounded up, and 10 per additional combo step up to 100. Split jobs pay completion and Sync bonuses once. Clearing a day earns 500 plus 100 per unused miss and the remaining energy.

## Development

- `src/game.js` owns the seeded schedule, gentle opening ramp, RAM placement, timers, queue and scoring. Each tick is 100 ms.
- `src/board-state.js` derives deadline bars, tool visibility, the primary action, and the progressive onboarding coach step from game state.
- `src/board.js` reconciles live task buttons, handles pointer/touch/keyboard input, renders the quiet coach strip, and tracks elapsed foreground time.
- `src/app.js` handles screens, dialogs, the 4-slide visual tutorial, accessibility preferences, challenge links and local records.
- `src/art.js` provides all inline SVG vector icons, mascot moods, wordmark, tutorial diagrams, and full-bleed responsive backdrops (zero raster images).
- `npm test` covers simulation rules, onboarding coach steps, and a 500-seed balance sweep.
- To run Playwright browser checks locally: `npm install --no-save playwright@1.56.1`, `npx playwright install chromium --only-shell`, `npm run bundle`, then `node test/browser.js`.
