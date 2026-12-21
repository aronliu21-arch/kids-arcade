# 2026-12-20 · Claude · Animal Workshop finish (v1.9, v2.0)

- Request: ChatGPT makes the remaining art and tests the game; implement its feedback.
- v1.9: 8 ChatGPT felt icons (one magenta sheet, cut by connected components, no hole fill so medal ribbons stay open); icons wired into the 8 counting/size/pattern rounds with emoji fallback.
- Tests: headless Chromium, 4 sizes, 0 errors, all fit.

- ChatGPT playtest (its own cloud browser + repo; I declined its request to use the user's Chrome): 10 items. Built in v2.0: shuffle, two-tries reveal, pattern strip, equal-size counting, tracker.js, 48 px targets. Deferred (design changes, need the user): see OPEN_ITEMS.
- Trap: index.html loads every file with ?v=wsNN; bump it whenever a .js/.css changes.

- v2.1 (user's picks): opening, #stage station mini-games, math to 20/30 with subtraction, build ghost + hand, home 4+more. Traps: scene() clears #stage and the pattern strip; the ghost copies the animal's on-screen box (id CSS rules don't apply to copies); homes toolbar pages via toolPage + pulseTool page switch.
