# 2026-12-08 | Claude | 水豚探長 v5.1

## Request
Layout C visual novel with new art: speech bubbles, chunked dialogue, bottom announcement box, art per room and character (no emojis), a different room per scene, walking detective, sidekicks follow or roam, Lucas removed.

## Done
- Game rebuilt around a world/view system (isometric rooms, sticker actors, tap to walk, exits between rooms).
- 9 character webps and 4 room webps in assets/art/ (about 450 KB).
- Dialogue chunking (chunkify/player), bubble and narration styles.
- Lucas removed; Captain Capybara is the kid.
- No-scroll check passes at all four sizes, EN on and off; full playthrough and mini-game pass.

## Open
- Pond room art is a placeholder; item stickers are ring markers (Gemini limit resets 7:12 PM local).
- ChatGPT test pass, real iPad/iPhone touch and sound, case 2, typed proof.

## Traps
- index.html is assembled from pieces (style.css, art.js, engine.js, hooks.js via assemble.py); edit the pieces, not index.html.
- Zhuyin: run tools/gen-detective-zy.py after text changes.
- Gemini downloads: only the first per tab works; open a fresh tab each time.
- git checkout updated.json before committing.
