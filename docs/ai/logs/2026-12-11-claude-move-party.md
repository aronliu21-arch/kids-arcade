# Session log: Claude - Ninja Move Party - 2026-12-11

- **AI / model / tool:** Claude, in chat
- **User request (their words, short):** brain-break party game that captures kids' movement in real time; MacBook + Chromecast; all 3 kids; ninja
- **Games touched (folder + version before -> after):** games/lab/move-party new -> v1.0
- **What I changed:** new single-file game; Tester menu entry; menu kaVer 1.49 -> 1.50
- **What I tested and how:** headless Chromium at 1280x800, 1180x820, 393x660, 750x340: no page errors, no scroll, mouse mode plays, __test hook
- **What I could NOT test:** real camera, MediaPipe model load (CDN blocked in sandbox), 3 real people, Chromecast lag
- **Decisions the user made (also copied to DECISIONS.md):** see DECISIONS.md
- **Open items / next steps:** real-camera test on the MacBook; tune hit radius; add more ninja moves
- **Traps found for the next AI:** needs internet first load (MediaPipe from jsdelivr + model from storage.googleapis.com); Chromecast tab cast adds about 0.5-1 s delay

## Update v1.1-v1.2
- Phone mode (2 players on touch devices, bigger targets, fps readout) and in-game test report with Copy button; paste the report into chat so the AI can read it.
- Still untested: real camera, model load, real phone.

## Update v1.3
- Added knee-hold STOP circle and ninja costume overlay. Tested with a fake skeleton injected into S.players.

## Update v2.0
- Body mask silhouette, 3 scenes, action recognition + Ninja Says. Thresholds (jump .30 torso, duck .40 torso, slash 5 shoulder-widths/s) are guesses to tune from real test reports.
- Trap: MediaPipe masks must be read inside the detectForVideo callback (they are closed afterwards).

## Update v3.0
- Spell Battle mode: 2 players, held-pose spells (Fireball low at hip, Shield crossed at face), 2 minion waves + boss. Hold times: Fireball .4 s then 1.1 s cooldown, Shield .25 s with .25 s grace. Thresholds in spells() are guesses to tune from real test reports.
- Not built yet: Lightning, Wind, Duel mode. Players are mapped to slots P1/P2 by left-to-right position (mapSlots).
- Tested with fake landmarks via __test.feed; real camera and real poses not tested.

## v3.1
Built tutorial, Lightning and Wind, side bar, camera background, Play Again fix, one-at-a-time enemies, life bars, 30 s critical spell, locked P1/P2. Tested with Playwright only; real camera and ChatGPT review still to do.
