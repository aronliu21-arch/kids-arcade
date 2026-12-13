# Session log: Codex - Spell Battle player modes - 2026-12-13

- **User request:** Simplify the opening choices to 1 Player, 2 Players, Milo, and an experimental 3 Players.
- **Game:** `games/lab/move-party/`, v5.20 to v5.21.
- **Changes:** Set the camera and game slot counts per mode. Add three lanes, P3 HUD and round stats, any-pair Summon/Santa, P3 heal and revive support, and a tap fallback inside each mode when camera is off or unavailable. Scale standard mode boss HP for one or three players. Preserve the Milo lessons and hold behavior.
- **Verification:** Muted simulation verified four slot layouts, three-player slot identity with a missing player, P2+P3 Summon, Heal and Revive for P3, one-player critical eligibility and repeat-cast behavior. Physical three-player camera and TV testing remain open.
