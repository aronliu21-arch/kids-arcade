# Session log: Claude - Mandarin only - 2026-12-27

- **AI / model / tool:** Claude Code
- **User request (their words, short):** never ever has I asked for cantonese, always use mandarin; fix all
- **What I changed:** voice.js (Cantonese voices hidden and blocked for every game), bilingual.js (endless loop), sw.js, Story Maker Classic v1.15, Christmas Family Party v2.2, BabalyNotes v1.3, menu v2.21, tools/mandarin-check.mjs
- **What I tested and how:** all 50 pages that speak, headless, with three fake voice lists each; recorded Chinese clips through a speech recognizer
- **What I could NOT test:** a real iPad; Math Quest is in its own repo, read only (its code asks for Taiwan voices only); Doodle Dash speaks English only
- **Traps found for the next AI:** text added to a page that uses bilingual.js is rewritten by it; mark overlays with data-no-zy
