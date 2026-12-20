# Session log: Claude - Animal Workshop Story 2 - 2026-12-20

- **AI / model / tool:** Claude (Opus), Claude app with repo access
- **User request (their words, short):** Session 2 = Story 2 "初雪大準備 First Snow"; panda in a bamboo grove; 3 animals per story.
- **Games touched (folder + version before -> after):** games/lab/animal-workshop/ v1.5 -> v1.6
- **What I changed:** story.js (3 chapters + story.books + bookOf), workshop-data.js (encounters, hints, facts, palettes, recipes, horns slot, discoveries with emoji pictures, extra questions), game.js (book-aware sound guess/encounter/activity/questions, KAVoice for unrecorded clips, startBook), workshop.js (finish of Story 1 leads into Story 2), homes-play.js (3 tricks, voice key fix for new species), style.css (3 looks, horns, snow/bamboo backdrops, 6-card shelf), index.html (horns element, ws16), animal-sounds (3 synthesized calls), home-items (acorn/bamboo/grass SVG).
- **What I tested and how:** headless Chromium play-through of Story 2 at 4 sizes, no-scroll + cut-off button check on every screen, workshop shelf, homes tricks; 0 page errors.
- **What I could NOT test:** real touch and sound on iPad/iPhone.
- **Decisions the user made (also copied to DECISIONS.md):** panda in bamboo grove; 3 animals per story; owl to Story 3.
- **Open items / next steps:** Session 3 Sports Day; Gemini art swap for Story 2.
- **Traps found for the next AI:** `#parts .animal-option` has a min-width clamp(84px, 26vw, 122px) with an id selector, so shelf overrides need `#parts` too. palettes for new species must not count as "recorded" voice colours (homes-play `recorded` uses palettes.slice(0,3)). Chapter-indexed arrays in workshop-data.js must stay in chapter order.
