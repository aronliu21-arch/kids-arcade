# Session log: Claude - BabalyNotes zhuyin and explanations - 2026-12-28

- **AI / model / tool:** Claude Code
- **User request (their words, short):** some Chinese has no zhuyin; read out the explanation to answers automatically
- **Games touched (folder + version before -> after):** babalynotes-nora, babalynotes-lucas 1.4 -> 1.5; arcade menu 2.23 -> 2.24
- **What I changed:** new `zhuyin.js` and `font/`, `app.js`, pictures, styles, offline list
- **What I tested and how:** headless Chromium at iPad size, both games: every question and pop-up for missing zhuyin and overflow; explanation order; Mandarin only; recording; money rules; offline reopening
- **What I could NOT test:** a real iPad
- **Decisions the user made:** zhuyin everywhere; explanations read aloud automatically
- **Traps found for the next AI:** Google serves this font in 106 pieces, so without the local copy zhuyin vanishes offline. The offline helper must not fetch many files at once.
