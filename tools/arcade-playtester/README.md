# Kids Arcade local playtester v1.1

A reusable Mac command-line QA runner using Python 3.9+ and Playwright. Opens a fresh Chrome window on the live tester URL; never reuses your personal browser profile, resets saved records, or edits game files.

## Run on the Mac

With the existing Python Playwright environment:

```bash
curl -fL https://raw.githubusercontent.com/aronliu21-arch/kids-arcade/main/tools/arcade-playtester/playtest.py -o ~/Downloads/arcade-playtest.py && ~/.playwright-env/bin/python ~/Downloads/arcade-playtest.py
```

For another game:

```bash
~/.playwright-env/bin/python ~/Downloads/arcade-playtest.py --game dino-zhuyin
```

A nested game folder or full live game URL is also supported. Add `--headless` to hide browser windows, `--browser chromium` if installed, or `--smoke-only` to skip the game-specific adapter. Use `--help` for options. A run can take several minutes.

Reports and screenshots stay in `~/Downloads/KidsArcade-Playtests/<timestamp>-<game>/`. Drag **report.md** or **report.json** into the chat to share it deliberately. Nothing is uploaded by the tester. A failing assertion or blocked run returns exit status 1, but the report is still saved.

## What it covers

- Opening screen at the four repository viewport sizes (393×660, 750×340, 1180×820, 1280×800).
- Version badge, scroll/clipped DOM buttons, review flags for small DOM buttons; canvas hitboxes are outside this automated check.
- Page errors, console errors, request failures and HTTP errors (including audio assets that are actually requested). No inference that audio was audible.
- Voice Blaster v2.5 adapter: navigate to map in Tap mode using touch, answer first question correctly with the game's real keyboard input, deliberately miss the next one, wait for retry, rapidly attempt keys and correct the answer. Verify score changes and time to reach the first playable question/retry. Check that symbol enrollment and blending Say mode show a voice/tap choice without starting capture.
- All other games: opening-screen smoke checks only until an adapter has been added. An adapter should use real UI actions or explicitly label direct test hooks, wait for a meaningful state change and distinguish failed assertions from blocked tests.

## Privacy and limitations

Each test is a new browser context with `kid=tester`. The runner blocks actual camera/microphone capture and speech-recognition starts via an init script, and blocks HTTP methods other than GET, HEAD and OPTIONS; this can intentionally prevent features needing a server write. Service workers are disabled to avoid stale caches; offline operation is not tested. This is a desktop Chrome simulation, not iPhone Safari. It cannot verify actual speech accuracy, audio pronunciation, real touch hitboxes, actual enemy movement speed, or enrollment recordings.

The tool does not create fabricated microphone input, award real profile progress, or upload any results. Network requests for normal game assets still occur. Screenshots and logs are local; inspect before sharing.

## Development

```bash
python3 -m py_compile tools/arcade-playtester/playtest.py
python3 tools/arcade-playtester/playtest.py --self-test
```

The self-test verifies URL handling, state and choice mapping, not live browser behavior. The first release also verified report creation when the browser is unavailable. A Mac Chrome v1.0 report verified opening screens and both Say-mode doors; the scoring sequence stopped because the tester likely pressed before the post-prompt input guard. v1.1 waits 260 ms after the ready transition and records the last state on timeouts. Rerun for scoring verification.
