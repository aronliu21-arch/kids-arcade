# Session log: Codex - Spell Battle damage feedback - 2026-12-13

- **User request:** Follow up on the v5.18 hands-on Practice playtest and its opening damage and feedback findings.
- **Game:** `games/lab/move-party/`, v5.18 to v5.19.
- **Root cause:** Non-boss enemies breached an invisible line and immediately damaged the nearest eligible player. Fireball only hits enemy or heart targets.
- **Changes:** Protected the first 12 active seconds of Level 1 Practice, added co-op charge windups, source callouts and copied report entries, and improved attack and Solo lesson feedback.
- **QA:** Muted JavaScript regression simulation passed for opening Fireball, charge targeting and damage, blocking, freeze, kill cancellation, and prior effects at four simulated sizes. Camera and TV not tested.
