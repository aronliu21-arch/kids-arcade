# Session log: ChatGPT - Kangaroo Quest profile promotion - 2026-12-22

- **User request:** Push to their profiles and remove existing kangaroo math game.
- **Games touched:** Arcade menu v1.61 → v1.62; both Kangaroo Quest titles remain v1.3.
- **Changes:** Nora and Lucas get their respective quests on Student to Master; Tester retains both. Removed Kanga Hop's menu entry, not its game files or history. Existing Kanga Hop favorites map to the appropriate new title. Nora's 10-first-try goal links to her quest and counts both IDs; updated report source and display labels.
- **Build:** Regenerated game registry and offline list; offline paths unchanged.
- **QA:** Chromium at 1280×800, 1180×820, 393×660, 750×340: all four profiles correctly filtered, both children launch the correct v1.3 game with the correct tracker profile, old tile absent, favorites migration and combined goal count passed; no page errors. Synthetic weekly report fixture counts old/new first-try answers and excludes Tester, other child and second attempts.
- **Not verified:** Physical iPad/Pencil/audio, production Apps Script report deployment.
- **Decision:** Promote both new games to the child profiles and hide old Kanga Hop; preserve all saved records.
- **Open:** Apps Script deployed report must be verified separately; real device playtest remains.
