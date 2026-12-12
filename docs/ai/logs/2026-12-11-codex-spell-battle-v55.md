# Spell Battle v5.5 · Codex · 2026-12-11

- MacBook battle HUD uses stacked pose cards and three-segment P1/P2 life meters.
- Ten existing summon sprites now have distinct attack motion and sound in a 3.3–4.5 second presentation. Contact damage and the cast lock retain their original timing.
- Added anonymous, versioned round telemetry, with durable browser retries and an explicit collector response before records are removed. Verified a tagged synthetic probe in the existing Progress sheet.
- Documented the report retrieval and update-planning workflow in SPELL_BATTLE_REPORTS.md.
- Headless Chromium verified 1280×690, 1280×800 and 1600×851, visible health updates after damage, all ten summon attacks applying damage once, and report retries retaining stable IDs until acknowledged. Real camera and sound output still need a live session.
