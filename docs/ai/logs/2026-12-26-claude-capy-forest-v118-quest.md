# Session log: Claude - capybara treasure hunt and secret cave - 2026-12-26

- **AI / model / tool:** Claude Code
- **User request (their words, short):** all seven two-player ideas; this is the split treasure map and the two-player doors
- **Games touched (folder + version before -> after):** games/lab/capy-forest 1.17 -> 1.18
- **What I changed:** quest.js (new), one script tag in src/shell.html
- **What I tested and how:** tools/capy-quest-test hunt.js, cave.js (direct, relay, phone sizes), look.js at four sizes; together.py, baby.py, gifts.py; muted
- **What I could NOT test:** two real iPads, real touch, sound
- **Decisions the user made (also copied to DECISIONS.md):** all seven ideas approved
- **Open items / next steps:** try both on the real iPads; are the third-level clues (only 'not next to') too hard for Lucas?
- **Traps found for the next AI:** F.hop takes 0.28 s, so set F.room only after arriving, or the room is cleared at once. Leave the cave with F.hop, not F.room(null)
