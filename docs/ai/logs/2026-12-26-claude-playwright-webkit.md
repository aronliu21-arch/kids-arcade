# Session log: Claude - Playwright WebKit, iPad portrait, automatic runs - 2026-12-26

- **User request:** Add WebKit, iPad portrait and automatic runs to the Playwright test.
- **Games touched:** None. Test tooling only.
- **What I changed:** `.github/workflows/arcade-playwright.yml` (pick job + game x engine matrix), `tools/playwright/run.cjs`, new `tools/playwright/pick.cjs`, README.
- **Tested:** Hosted runs 52022249598 and 52023226283, all green in both engines. Local Chromium sweep of all 60 games. Changed-game detection checked against real past pushes.
- **Could NOT test:** A physical iPad, sound, microphone, Home Screen app, offline play. Only 7 games have been run in WebKit so far.
- **Open items:** Findings from the sweep are in OPEN_ITEMS.md.
- **Traps:** Claude's own workspace cannot download WebKit, so use the hosted run for it. WebKit cannot inject touch drags, so those are mouse-driven.
