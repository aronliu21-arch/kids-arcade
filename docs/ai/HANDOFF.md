# Handoff (latest chat state; a new chat told "continue <game>" reads this first)

## Milo's Animal Workshop — games/lab/animal-workshop/ — v1.8 (2026-12-20)
- Single-file JS game (no build.py), Tester profile. All 3 stories (9 animals) + medal ceremony done.
- v1.8 just finished: Gemini felt art for Stories 2-3 (9 backdrops in story-art/, 6 snacks in home-items/, 25 icons in story-items/), all with fallbacks (CSS stand-in / SVG / emoji) if a file is missing.
- Running request list: empty.
- Possible next steps (not asked for yet): felt art for the story.js counting/size mini-games (still emoji); real iPad/iPhone check of petting and calls.
- Traps: showAnimal() rewrites #animal's class; shelf CSS needs #parts in selectors; shelf pager hides cards with [hidden] + !important. Gemini art needs the chat linked to the Mac (desktop app, + → Add folder → Downloads) so files can be staged; Gemini caps images (~10 per few hours). Magenta sheets are cut with a 3x3 grid + small-component cleanup.
