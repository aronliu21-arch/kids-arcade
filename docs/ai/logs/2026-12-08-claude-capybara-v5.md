# 2026-12-08 | Claude | 水豚探長 (Detective Lucas) v5.0

## Request
Back button to re-read previous pages; more personalities for detective and sidekicks; rename to 水豚探長 with a caped capybara as main character; a relevant mini-game in each story (this is story 001).

## Done
- Back button (◀ 上一頁) on story, meet and reveal pages; visited pages skip the reading timer.
- Personalities: expanded intro pages, per-character quip and reaction pools (CHEER), Captain yawns in the ending.
- Capybara with cape: inline SVG `CAPY` in index.html (original art, placeholder quality; real art still wanted).
- Mini-game for case 001: 小青守門, MG/miniStart/runMini in index.html. Add a new story's mini-game the same way and point its last reveal page at it (`mini:true`).
- Arcade menu renamed, kaVer 1.47, offline list rebuilt, registry regenerated.

## Open
- Real capybara art (Gemini via Chrome), ChatGPT test pass, real iPad/iPhone touch and sound, case 2, typed proof.

## Traps
- Zhuyin table: run tools/gen-detective-zy.py after text changes; hand overrides in tools/detective-zy-hand.json.
- git checkout updated.json before committing (bot file).
