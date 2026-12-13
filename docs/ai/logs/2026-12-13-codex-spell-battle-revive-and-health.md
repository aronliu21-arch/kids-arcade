# Session log: Codex - Spell Battle revive and player health - 2026-12-13

- **User request:** Fix the revive pose and put 3P health bars near their respective players.
- **Game:** `games/lab/move-party/`, v5.21 to v5.22.
- **Changes:** Prioritize an ear-side, two-wrist classifier during a teammate KO, allow a brief grace period for tracking gaps, place the hold ring at the rescuer, and report successful pose revives separately. Anchor each 3P bar to its player and fan out bars when heads overlap.
- **QA:** Muted JavaScript simulation confirmed close wrists, separation from Shield and Lightning, P2 reviving P3, tracking grace, positioning through player swaps, and five viewport sizes. Physical cameras remain unverified.
