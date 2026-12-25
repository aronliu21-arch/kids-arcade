# Session log: Claude - Voice Blaster - 2026-12-25

- **AI / model / tool:** Claude Code
- **User request (their words, short):** Build a game like this (DOOMCHINESER reel) for Nora and Lucas but for Mandarin, level 1 zhuyin and level 2 easy Chinese characters.
- **Games touched (folder + version before -> after):** games/lab/voice-blaster/ new v1.0; arcade menu v1.88 -> v1.89
- **What I changed:** index.html (page, styles), data.js (words, hearing table), ear.js (speech recognition and matching), game.js (maze, missions, screens), art/ (reused from Lumi and Spell Battle), CREDITS.md; menu entry; offline list.
- **What I tested and how:** headless Chrome with a fake recognizer: full voice mission, full tap mission, misses, five microphone failures, time-out, resize, four sizes. All 160 words match themselves in the hearing check.
- **What I could NOT test:** real speech recognition, microphone prompts, real touch, sound, iPad speed.
- **Decisions the user made (also copied to DECISIONS.md):** see DECISIONS.md.
- **Open items / next steps:** see OPEN_ITEMS.md.
- **Traps found for the next AI:** a new word needs every syllable in HEAR (data.js). Tap-mode look-alikes must not differ only by 3rd-tone sandhi (3+3 sounds like 2+3). Bump `?v=` on the script tags when data.js, ear.js or game.js change.
