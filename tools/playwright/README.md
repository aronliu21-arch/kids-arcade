# Arcade Playwright QA (no parent Terminal)

When the parent says **test play**, run the targeted game's automated browser QA, then report actual findings. Do not merely hand the parent a script or ask for report uploads.

## What runs, and when

- **Automatically:** every push to main that changes files under `games/<game>/` (other than .md files) tests those games. Up to 6 games per push; any over the limit are named in the `pick` job as not tested. Changes to shared root files (kit.js, voice.js, tracker.js, sw.js ...) do not trigger a run: request the affected games yourself.
- **On request:** the QA branch steps below, before you push to main. Prefer this: the automatic run reports after the game is already live and does not block it.
- Every game runs twice, as separate jobs: `chromium` (Chrome's engine) and `webkit` (Safari's engine family). A bug seen only in webkit is probably an iPad/iPhone bug. After pushing a game, read both jobs.
- `pick.cjs` chooses the games, `run.cjs` tests one game in one engine (`QA_BROWSER`).

## Trigger through the connected GitHub tools

1. Resolve the exact game folder from `docs/ai/GAMES.md` and use current main (or the explicitly requested commit/branch). If the game is ambiguous, ask which one.
2. Create a unique branch from that revision, e.g. `qa/request-20261226-123456`. On that branch only create `tools/playwright/request.json` containing `{"game":"games/lab/dino-zhuyin"}` (substitute the requested folder), or `{"games":["games/a","games/lab/b"]}` for up to 6 at once. If the file exists on that branch, update it using its current SHA and include a unique request ID so the commit changes. Never merge test-request branches into main.
3. The push starts **Arcade Playwright QA**. Capture the returned commit SHA. Call GitHub's fetch_commit_workflow_runs with event=push, then fetch_workflow_run_jobs until finished; fetch_workflow_job_logs for the report (regardless of success/failure). Log a link to the run and the exact tested revision. Screenshots and machine-readable results are in the run's `arcade-playwright-report-<game>-<engine>` artifacts. No manual upload.
4. If an initial runner is unavailable or fails before testing, report that as infrastructure failure, not as a game failure; fix and rerun where possible. Report skipped checks and distinguish observed findings from guesses. For a deployed-site parity check, compare the live version separately.
5. Tests should be expanded with game-specific interactions when the request calls for deeper playtest coverage. Generic smoke/hook checks are not a complete game playthrough.

Alternative: GitHub Actions > Arcade Playwright QA > Run workflow. Enter a game folder. The parent does not need to do this if the AI has GitHub access.

## Current coverage
- Exact checkout served with the GitHub Pages subpath, separate fresh tester browser context for each of five sizes: MacBook, iPad landscape, iPad portrait, iPhone portrait, iPhone landscape.
- HTTP load, version badge, document scroll extent, local asset errors, JS exceptions, screenshots, generic explicit start and available test hooks.
- Dino Zhuyin Eggs: actual pointer/touch drag on intro, replay controls and transition, first egg, actual hatch gesture, tap completion, and reload persistence. Hatch is entered by test hook; intervening lessons are not exercised by this scenario.
- The start button is tapped by position (pulsing buttons never count as "stable") and fails if something covers it; a rotate-your-device screen is INFO. A `solve()` hook that throws is SKIP, not a game failure.
- WebKit here is the Linux build, not a physical iPad; its taps are touch but its drags are mouse-driven. The cloud runner blocks service workers and external writes; allowed CDN reads only. Does not verify actual voice pronunciation, microphone, offline caching, real hardware or whether a game is fun. Card Pack's private Mac-hosted assets cannot be tested on a cloud runner. For these, add separate approved tests or report the limitation. No children's real audio or saved data is used.
- Reports include PASS/FAIL/SKIP/INFO and screenshots; a FAIL returns a nonzero job result. Read the actual report even if the job is red.

No changes to live gameplay or player progress are made by QA request branches. The runner is read-only with respect to main and uses a fresh browser profile. The test request branch is a disposable trigger, not a release.
