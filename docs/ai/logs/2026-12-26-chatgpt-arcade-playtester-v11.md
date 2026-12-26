# Session log: ChatGPT - Arcade Playtester v1.1 - 2026-12-26

- **Request:** Review user-provided local Mac playtest report.
- **Game:** Voice Blaster v2.5; no game changes.
- **Measured:** 25 pass, 1 blocked, 5 not-tested. Four initial viewports pass version/scroll/DOM target checks. Initial page load 984–1238 ms (includes fixed 850 ms settle). First ready question 1037 ms, both Say entry doors reached. No browser events recorded.
- **Issue:** First scoring assertion timed out. Source shows that `ready` becomes observable before the 200 ms input guard expires; likely runner timing, not evidence of broken scoring.
- **Change:** Runner v1.1 waits 260 ms after ready, validates the question is still current, includes last state for timeouts. README updated.
- **Tested:** Python compile and pure self-test. Rerun on Mac required to verify scoring, penalty and rapid guessing. No actual speech, pronunciation, speed or iPhone claims.
