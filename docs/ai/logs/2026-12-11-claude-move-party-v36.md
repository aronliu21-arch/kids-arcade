# Session log: Claude - Move Party v3.6 - 2026-12-11

- **AI / model / tool:** Claude (Sonnet 5.5), chat with repo access
- **User request (their words, short):** fix Lightning, camera zoom question, centre line instead of stand box, ask players to move back, P1/P2 swap after crossing
- **Games touched (folder + version before -> after):** games/lab/move-party v3.5 -> v3.6
- **What I changed:** index.html only (single file): Lightning rule, idCost() identity, centre-line stand screen, frameIssue/chkFrame/drawFrameMsg, test hooks (track, fi, cam)
- **What I tested and how:** headless Chromium with fake landmarks (Lightning on/off frame, crossing, framing), 4 sizes no scroll, playtest page errors
- **What I could NOT test:** real camera, real people, TV cast, voice fallback on a real device
- **Commit(s) / link:** see git log
- **Decisions the user made (also copied to DECISIONS.md):** centre line instead of box; step-back prompt; Gemini art/sound wanted
- **Open items / next steps:** see OPEN_ITEMS.md
- **Traps found for the next AI:** in headless tests set __test.cam(true) before tracking tests, and run multi-step tests inside one page.evaluate, otherwise the live frame loop overwrites slot data.
