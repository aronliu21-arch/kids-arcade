# Session log: Dot - Spell Battle hand controls - 2026-12-12

- **User request:** Let the children use their hands to choose buttons on the score screen and main game menu.
- **Game touched:** `games/lab/move-party/`, v5.13 to v5.14.
- **Change:** Added mirrored hand cursor and 1.05-second selection. Requires lowering the hand before a new selection. Reuses the camera/model when possible; Camera Off, non-camera play, and leaving the game release camera tracks. Copy report still needs a regular click. No changes to spells or combat.
- **Testing:** JavaScript syntax and Chromium synthetic pose/selection, layout, and track-stop checks at 1280x800, 1180x820, 393x660, and 750x340. No live MacBook webcam or TV verification.
- **Build:** Regenerated `docs/ai/GAMES.md`; no new assets or cache-list entries.
