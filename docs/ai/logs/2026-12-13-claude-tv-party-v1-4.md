# Session log: Claude - TV Party v1.4 Santa's Workshop - 2026-12-13

- **AI / model / tool:** Claude (Sonnet 5.5) in the Claude app, cloud shell
- **User request (their words, short):** add a 6th TV Party game, Santa's Workshop, thin v1.0 with drawn stand-ins; toys, six moves, 1P/2P belt handoff, tiers, fun backgrounds and animations; reuse TV.hit/TV.miss, g.split and sports detectors; estimate first, then no-scroll checks at 4 sizes
- **Games touched (folder + version before -> after):** games/lab/tv-party v1.3 -> v1.4
- **What I changed:** new js/games/workshop.js; main.js (ORDER, record version 1.4), assets.js (workshop-elf emoji stand-in), css/style.css (hub grid 6 columns), index.html (script tag, version badge, cache-busters), offline-files.json via tools/build-offline-list.py
- **What I tested and how:** headless Chromium, no page errors: all three tiers in 1P and 2P with simulated reps; six move detectors with synthetic landmark sequences at every tier; Nora timed-order expiry; hub and result screens no-scroll and tap-size check at 1280x800, 1180x820, 393x660 (dpr 2) and 750x340 (dpr 2); play, pop and fly screenshots read at all four sizes
- **What I could NOT test:** real camera and real motion (thresholds are guesses), real TV cast audio, real touch; canvas play screens have no DOM so their fit was checked by screenshot, not by the scroll checker; portrait phone ticket chips are small
- **Commit(s) / link:** see git log
- **Decisions the user made (also copied to DECISIONS.md):** the spec above
- **Open items / next steps:** see OPEN_ITEMS.md (real-camera test, Gemini art, voice clips)
- **Traps found for the next AI:** the game is pure canvas, so rect() in workshop.js leaves its path set after filling (a later c.stroke() reuses it); toy x positions are in pixels and lerp to station x each frame, so resizing mid-game is fine; test detectors by setting TV.simOn=false and TV.forceSim=false, then TV.setLandmarks(p, TV.skel(o), dt, true) every frame, otherwise simPlayers overwrites the landmarks; JS closures in test loops need let, not var
