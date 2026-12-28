# Session log: Claude - capybara find-friend - 2026-12-27

- **AI / model / tool:** Claude Code
- **User request (their words, short):** When playing together they sometimes have difficulty finding each other
- **Games touched (folder + version before -> after):** games/lab/capy-forest 1.22 -> 1.23
- **What I changed:** New 0995-find.js; the map's old go-to-friend button opens the together panel instead; hider's dot removed from the map during hide and seek.
- **What I tested and how:** New tools/capy-world-test/find-friend.py (direct and relay), layout at four sizes, buttons, two-players old/find/hs, join-panels, market, together, cave.js, hunt.js. Two simulated players, muted.
- **What I could NOT test:** two real iPads, real touch, sound
- **Decisions the user made (also copied to DECISIONS.md):** see DECISIONS
- **Open items / next steps:** Ask the kids whether they find each other now.
- **Traps found for the next AI:** Both tapping at once swaps places unless one waits (fCame, fFix). Use #bCoop to go to the friend in tests, #mfind now opens the together panel.
