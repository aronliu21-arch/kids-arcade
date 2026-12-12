# 2026-12-11 · Grok · Spell Battle juice + combo pass

## What
v4.5 → v4.6 single-file juice and addiction batch for Spell Battle (`games/lab/move-party/index.html`).

## Changes
- Floating damage numbers, bigger CRIT / kill text (`big` flag), hierarchical shake/flash, kill screen flash.
- Combo system (switch spells → COMBO xN, score mult, HUD + floating text, idle decay).
- Team synergy when both players hit close together.
- Per-wave goals (kills / armor / different spells) with HUD progress and +40 reward.
- Stronger charged-cast particles; lanterns react to shake; richer victory screen (“one more round”, combo max, goal badge, particles).

## Tested
- Mouse practice mode, force-spawn, multi-spell casts, combo and goal text appear.
- Node syntax check of main script.
- Not tested: real two-person camera, real device audio/touch, full 4-viewport visual pass this session.

## Notes
Parent asked for “all” improvement ideas; implemented as one thin v4.6 batch.
