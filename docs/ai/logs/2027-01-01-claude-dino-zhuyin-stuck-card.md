# Session log: Claude - Dino Zhuyin Eggs stuck card - 2027-01-01

- **AI / model / tool:** Claude Code
- **User request (their words, short):** Cannot select the correct answer (screen recording from the iPad)
- **Games touched (folder + version before -> after):** games/lab/dino-zhuyin v2.1 -> v2.2
- **What I changed:** drag() and hit() in game.js, toneHat and the pot in more.js, glow CSS in index.html (see CHANGELOG)
- **What I tested and how:** Chromium touch events on the recorded screen, before and after; wrong-answer runs; full plays
- **What I could NOT test:** real iPad; which of the two likely causes it was
- **Decisions the user made (also copied to DECISIONS.md):** none
- **Open items / next steps:** real iPad check
- **Traps found for the next AI:** a drag must recover without pointerup/pointercancel, and never animate transform/scale on an element whose `translate` follows the finger
