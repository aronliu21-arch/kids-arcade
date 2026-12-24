# Session log: Claude - Capybara Blossom Forest - 2026-12-24

- **AI / model / tool:** Claude
- **User request (their words, short):** like hamster.manacell.com but a capybara, for Nora
- **Games touched (folder + version before -> after):** games/lab/capy-forest new v1.0; arcade menu 1.77 -> 1.78
- **What I changed:** single-file game (three.js from ../character-forest), menu entry, docs
- **What I tested and how:** headless Chromium at four sizes, all activities via __test
- **What I could NOT test:** real touch, sound, voice, iPad; reference game never finished loading
- **Commit(s) / link:** this commit
- **Decisions the user made (also copied to DECISIONS.md):** see DECISIONS.md
- **Open items / next steps:** user and Nora playtest
- **Traps found for the next AI:** software WebGL is slow; use __test.pause() and __test.run(seconds)
