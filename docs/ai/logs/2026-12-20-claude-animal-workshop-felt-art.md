# Session log: Claude - Animal Workshop felt art - 2026-12-20

- **AI / model / tool:** Claude (claude.ai chat, Gemini in the user's Chrome)
- **User request (their words, short):** Gemini felt-art swap for backdrops, snacks and story pictures.
- **Games touched (folder + version before -> after):** games/lab/animal-workshop/ v1.7 -> v1.8
- **What I changed:** story-art/*.jpg (9), home-items/{acorn,bamboo,grass,beetle,leaf,watermelon}.png, story-items/*.png (25 new), style.css (.aw-art rules), game.js (backdrop preload + emoji fallback), homes-play.js (PNG-first snacks), workshop-data.js (answers ids for chapters 4-9).
- **What I tested and how:** headless Chromium, every backdrop at 1280x800 and 393x660, 0 page errors.
- **What I could NOT test:** real iPad/iPhone.
- **Decisions the user made:** none new.
- **Open items / next steps:** story.js mini-game pictures are still emoji.
- **Traps found for the next AI:** Gemini art goes Chrome -> Mac Downloads -> device_stage_files; this needs the chat linked to the Mac (desktop app + Add folder Downloads). The Gemini page has its own image limit (resets after a few hours); sprite sheets on magenta are cut with a 3x3 grid + small-component cleanup.
