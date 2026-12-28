# Standing rules (from the parent; apply to every game unless the user says otherwise)

A new request from the user beats these rules. If it conflicts, follow the request and say so in one line.

## The kids (difficulty and content)
- **Nora** (oldest): learning Chinese reading with zhuyin; loves math and Kangaroo-style puzzles. Never show her the same question twice when a game changes (exception: Spelling Bees repeats missed words until mastered).
- **Lucas** (middle): advanced in English reading and math; learning zhuyin; loves stories and trading-card themes (use the theme, never real Pokemon characters).
- **Milo** (youngest, preschool): loves dinosaurs; knows the alphabet and simple addition; needs voice, big buttons, almost no reading. Pitch questions at a 4-year-old level (easier ones bored him).
- Characters match the kid: Lucas's games use boys, Nora's use girls (exception: Wand Academy, which mixes boys and girls for both). Use matching pronouns.
- Everything on screen is Chinese and English. Zhuyin goes to the right of each character, tone mark to the right of the zhuyin (Taiwan textbook style).

## Where games run
- MacBook, iPhone and 2 iPads (one per older kid; Milo plays behind the parent code). No AI is installed on the iPads. Kids open the arcade from a Home Screen icon.
- iPads are used offline on flights: games must work offline with little setup. Progress is per device (no sync), but Safari and Home Screen progress on one device should match.
- Live site: GitHub Pages from this repo, `main` branch. Allow a minute or two after pushing.

## Must-have for every game
1. **Version badge on the opening page:** `<div id="kaVer" data-v="X.Y" data-d="YYYY-MM-DD">vX.Y - YYYY-MM-DD</div>`. Bump the minor number on every change; tell the user the latest version. Show it bottom-left and BIG enough to read from across the room: `font:700 clamp(15px,2.2vmin,20px)`, black text on a light pill (`kit.js` already styles `#kaVer` this way; use it, do not shrink it).
2. **No scrolling, ever.** Every screen must fit without vertical scrolling on MacBook (1280x800), iPad landscape (1180x820), iPhone upright (393x660) and iPhone sideways (750x340). Split long content into pages instead; never use `overflow:auto` as a fix. Check all four sizes before calling anything done.
3. **Touch first:** tap targets at least 48 px, no hover-only controls.
4. **No break screens.**
5. **Read-aloud:** use the shared `voice.js` (Dino World voices) through `KAVoice`, never the device default voice.
6. **Progress tracking:** load `tracker.js` with `data-game="<id>"` and call `KA.answer(...)` for each answer. Weekly goals live in `goals.js` and are mirrored in the weekly-report script.
7. **Two tries, then reveal:** first-try success 2 points, second-try 1; after the second miss show the answer with a one-line reason.
8. **Reset records** sits behind a parent math gate.
9. Everything must work offline: rebuild the offline list with `python3 tools/build-offline-list.py` when files change, and bump the arcade menu's `kaVer` when adding a game so Home Screen apps show the update banner.
10. Public repo: first names only, no ages on screen.

## Build rules
- Many games are "split": code lives in `games/<name>/src/` and `build.py` writes `index.html`. **Never hand-edit a split game's `index.html`**; edit `src/`, run `python3 games/<name>/build.py`, commit both.
- Games over about 100 KB should be split (`python3 tools/split.py games/<name>`).
- New games use the shared kit (`kit.js`) and expose `window.__test = {state(), solve()}` for automated playtests.
- New ideas start in the **Tester** profile as a thin sample first, not in a kid's profile.
- Menu: newest games on top, kids can favorite games. Shelves: "Student to Master" = games the kids should work on; "Baba's games" = free play (only position, play time and progress matter).
- Art: look in the shared asset library first (ask the user for the link), then opengameart.org and itch.io (prefer CC0, add a credit line for CC-BY, no fan art of real franchises). AI-generated art is fine; keep originals, save edits as new versions, nothing scary for Milo.
- Characters of the kids keep a fixed look in every game (bold retro sports-anime for the kids; softer style for others). The kid's own character is about 25% bigger with a gold glow and name badge (Nora purple, Lucas orange); their team wears blue.

## Testing before you tell the user it is done
- Run the game in a headless browser, check there are no page errors, and test the four sizes above.
- Playtest via `window.__test` where available.
- Run your own tests; no second-AI test pass is needed, and don't offer or ask about one. Say what you tested and what you could not test (real touch and sound on the actual iPad).

## Working with the parent
- Do small cosmetic tweaks without asking. Ask first only when a wrong guess would be costly.
- Keep replies short. Remind the user in one line when they break token-saving habits: one chat per game, start a new chat after about 10-15 messages (save the state to `docs/ai/HANDOFF.md`, push it, then give a short line such as "continue <game>"; no pasted starter prompt), batch tweaks into one message, thin version first.
- Other AIs push to the same repo: always `git fetch` and rebase before pushing. A bot also pushes "Update game times" commits.
