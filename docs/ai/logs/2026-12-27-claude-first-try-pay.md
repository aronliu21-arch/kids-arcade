# Session log: Claude - first-try pay - 2026-12-27

- **AI / model / tool:** Claude Code
- **User request (their words, short):** each right question gets a dollar for card packs; wrong the first time, no dollar; same for all games that can earn
- **Games touched:** shared tracker.js (speed-gate-3 -> first-try-pay-4), arcade menu v2.17 -> v2.18, Doodle Dash v1.2 -> v1.3 (separate repo)
- **What I changed:** pay rule in KA.answer, memory of missed questions for the visit, Doodle Dash sends tryNo
- **What I tested and how:** Node harness on old and new tracker; headless Chrome play of seven arcade games and a two-player Doodle Dash game
- **What I could NOT test:** real iPads, the card shop on the parent's Mac
- **Decisions the user made:** see DECISIONS.md (General, 2026-12-27)
- **Open items / next steps:** none
- **Traps found for the next AI:** always send the true tryNo to KA.answer. If one q/qid label covers many different questions, add the game to OWN_TRIES in tracker.js or give each question its own qid. An old cp.half.<kid> value can remain on a device and is ignored.
