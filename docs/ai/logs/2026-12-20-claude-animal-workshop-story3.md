# Session log: Claude - Animal Workshop Story 3 - 2026-12-20

- **AI / model / tool:** Claude (Opus), Claude app with repo access
- **User request (their words, short):** Session 3 = Story 3 Sports Day: owl, giraffe, elephant + medals for all 9.
- **Games touched (folder + version before -> after):** games/lab/animal-workshop/ v1.6 -> v1.7
- **What I changed:** story.js (3 chapters, book 3, medalFinish), workshop-data.js (encounters, hints, facts, palettes, recipes, discoveries, extra questions), game.js (animal clips, last-chapter button, medalCeremony), workshop.js (Story 3 finish -> ceremony, medal class on residents, clearBoard removes the stand, phone shelf pager), homes-play.js (3 tricks), style.css (3 looks, 5 backdrops, medal stand, pager), index.html (ws17, v1.7), animal-sounds (owl/giraffe/elephant), home-items (beetle/leaf/watermelon SVG).
- **What I tested and how:** headless Chromium Story 3 play-through + ceremony at 4 sizes with no-scroll/off-screen button checks; workshop shelf at 4 sizes; homes tricks + medal badges; 0 page errors.
- **What I could NOT test:** real touch and sound on iPad/iPhone.
- **Decisions the user made (also copied to DECISIONS.md):** none new (Session 3 plan from earlier).
- **Open items / next steps:** Gemini felt art for Story 2 and 3 backdrops and snacks.
- **Traps found for the next AI:** the elephant's tusks use the `teeth` (門牙) slot; giraffe neck is `.giraffe-look .body::after` with `background: inherit`. The shelf pager hides cards with `[hidden]`, which needs `#parts .animal-option[hidden] { display:none !important }` because the cards are flex. homes-play.js reassigns `window.__test`, so test hooks added in game.js are overwritten (medalCeremony is a global anyway).
