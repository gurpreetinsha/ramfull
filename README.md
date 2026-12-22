# RAM FULL

**One brain. 24 slots. 180 seconds.**

You're a student running BrainOS. Fit assignments, laundry and messages into memory, get ten units of work done, and keep your day together from 8 AM to 8 PM. A fifth missed deadline in Classic (third in Daily/Shared) or an overflowing inbox crashes the run.

## Play

With Node.js 20 or later, run `npm start` and open [localhost:8080](http://localhost:8080). No dependency install, account, API keys or build step needed.

For a portable copy, run `npm run bundle`. Open **dist/RAM-FULL.html** in a modern browser, even offline. The source version uses ES modules and needs an HTTP server. To host it, serve the repository root as a static site. The required files are `index.html`, `style.css`, `src/` and `assets/`. All URLs are relative, including under a GitHub Pages project path.

## Your first minute

1. Tap an incoming card to auto-fit it or drag it onto adjacent cells in one row. Your first Classic run begins with a guided tutorial; the clock starts after you finish or skip it. Otherwise, the first move or execution starts the day.
2. Tap a RAM card to see its exact deadline. Its bar shrinks over its lifetime and turns red in the last 10 seconds. Green amounts restore energy. Amber amounts spend it. Red costs exceed your energy.
3. Tap the selected card again or press **Execute**. Loaded tasks prepare in parallel. You can queue one more job while busy. Tap a queued card again to cancel its place in line.
4. Tap the running card when it turns gold to **Sync** for 50 points and up to four energy. Finish jobs within 12 seconds of each other to build a combo.
5. Big jobs count toward the work goal. Chores earn points and still count as misses. Chai and Reels are optional energy boosts. Their expirations are free. In Classic, an Energy drink runs in 2 seconds, restores up to 25 energy, and boosts task execution speed by 50% for 15 seconds. The boost overlaps with Focus without multiplying speed. Daily/Shared challenges keep their original item schedule.

### After 30 seconds of play

Each tool and its shortcut appear when useful. Deadlines keep moving during Rest and in Storage.

| Tool | When it appears | Effect |
| --- | --- | --- |
| Rest | 30 energy or less | Pause work for 5 seconds to regain up to 25 energy. |
| Storage | RAM is full, an incoming card cannot fit in one row, or a card is stored | Park up to four cards. Swipe a RAM card left or drag it down to offload even when the shelf is closed. Tap to restore with 2 seconds of extra prep. |
| Fragment | An eligible project is selected | Divide the work and energy cost between two pieces with a shared deadline. Keep work already completed. |
| Focus | A selected or running job has at least 6 seconds of work or at most 6 seconds to spare | Work 50% faster for 18 seconds. The button tracks the 45-second cooldown from activation. |

Pause to check the rules or turn on study beats. Switching tabs pauses play automatically. Sound, motion and records are local to this browser when storage is available.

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

- `src/game.js` owns the seeded schedule, RAM placement, timers, queue and scoring. Each tick is 100 ms. Jobs finishing exactly on deadline count.
- `src/board-state.js` derives deadline bars, tool visibility and the primary action from game state. The balance simulation uses the same unlock rules.
- `src/board.js` reconciles live task buttons, handles input and tracks elapsed foreground time. Drag previews use animation frames only during pointer movement. CSS interpolates progress between model ticks.
- `src/app.js` handles screens, dialogs, accessibility preferences, challenge links and local records.
- `src/art.js` maps the supplied BrainOS concept sheets to sprite viewports. The room and portrait illustrations, BrainOS font, chip and synthesized sounds are bundled locally.
- `npm test` covers simulation rules and a 500-seed balance sweep. The policy loads by deadline, uses Focus, queues jobs and rests when necessary.
- To reproduce the Chromium checks locally, run `npm install --no-save playwright@1.56.1`, `npx playwright install chromium --only-shell`, `npm run bundle`, then `node test/browser.js`. CI captures layouts as short-lived artifacts, checks the final score against the model and plays the standalone build without a network dependency.
