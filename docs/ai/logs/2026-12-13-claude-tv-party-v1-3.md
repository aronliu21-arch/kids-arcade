# Session log: Claude - TV Party v1.3 combo, near-miss, result split - 2026-12-13

- **AI / model / tool:** Claude (Sonnet 5.5) in the Claude app, cloud shell
- **User request (their words, short):** thin v1.2 update with four changes: rising combo SFX and streak bar, stronger hit juice and "almost" near-miss, result screen P1/P2 split and bigger Again, looser Sports thresholds for Milo and Lucas
- **Games touched (folder + version before -> after):** games/lab/tv-party v1.2 -> v1.3 (v1.2 was already taken by Dot's hand-cursor update)
- **What I changed:** engine.js (TV.hit, TV.miss, TV.breakCombo, combo meter, sound banner compact on result screen), main.js (result split, record version), kitchen.js, shadow.js, dragon.js, bubbles.js, sports.js (hooks, near-miss, thresholds), index.html, css/style.css
- **What I tested and how:** headless Chromium: all 5 games, 1P and 2P, tiers 3/6/9, no page errors; combo counts and result split checked; Sports near-miss and full-motion detection checked per tier with hand-set poses (jump, shoot, kick, throw); result screen overflow check at 1280x720, 393x660 and 750x340
- **What I could NOT test:** real camera, real TV cast audio, real motion, the swim and bike detectors for near-miss (bike and swim have no near-miss), Dragon combos at tiers 3 and 6 (the simulated player collected nothing)
- **Commit(s) / link:** see git log
- **Decisions the user made (also copied to DECISIONS.md):** the four-item scope above
- **Open items / next steps:** see OPEN_ITEMS.md
- **Traps found for the next AI:** version numbers can collide when another AI updates the same game, so read GAMES.md and the changelog first; combo slot 0 doubles as the team combo (TV.hit(-1, ...)); game files must expose g.split and g.splitU for point or bubble splits on the result screen
