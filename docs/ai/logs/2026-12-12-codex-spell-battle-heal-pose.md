# Spell Battle Heal pose · 2026-12-12

- Codex updated v5.12 to v5.13 after the parent observed a Heal circle fail to complete.
- The latest uploaded camera round was v5.11 co-op. P1/P2 had 117/89 Heal pose frames, 1/0 successful heals, and zero full-heart attempts. The report cannot link slots to players or reconstruct continuous pose holds. A separate v5.12 mouse report was the agent’s menu verification.
- Added a dedicated Heal hold, brief grace for missed frames, more tolerant elbow detection, and a cooldown message. Heal can repeat after cooldown.
- Tested pose geometry, brief tracking loss, no repeated cast from one hold, repeat after cooldown, and JavaScript syntax. Real-camera verification remains open.
