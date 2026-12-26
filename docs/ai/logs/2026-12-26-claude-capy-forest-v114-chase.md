# Session log: Claude - capybara chase game - 2026-12-26

- **AI / model / tool:** Claude Code
- **User request (their words, short):** Add a chasing game where they need to catch something together
- **Games touched (folder + version before -> after):** games/lab/capy-forest 1.13 -> 1.14
- **What I changed:** duo.js (new game "chase"), tools/capy-duo-test, version badge in src/shell.html, build.py run
- **What I tested and how:** play.py chase at four sizes and at relay speed, two simulated players, muted
- **What I could NOT test:** two real iPads, real touch, sound
- **Decisions the user made (also copied to DECISIONS.md):** the players catch it together
- **Open items / next steps:** tune the ball's speed after the kids try it (flee() in PLAY.chase)
- **Traps found for the next AI:** when both players simply run at the ball they circle the edge behind it; the ball has to tire or it is never caught
