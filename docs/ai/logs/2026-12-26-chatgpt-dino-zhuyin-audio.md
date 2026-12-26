# Session log: ChatGPT - Dino Zhuyin audio sequencing - 2026-12-26

- **AI / model / tool:** ChatGPT; GitHub connector and Node VM tests.
- **User request:** opening audio cuts off and other symbol taps skip; replay is very slow, 我還要吃 randomly plays, new screens sometimes have no audio. Preserve the parrot repeating the child's voice.
- **Game:** games/lab/dino-zhuyin/ v1.4 → v1.5.
- **Changes:** cancellable audio owner and deduplicated identical requests, no audio carry across rounds, remove repeating idle speech, replay current target, lock unlearned symbols by default including tester; explicit free=1 tester mode; intro requires deliberate skip; no early mic routing; preserve two own-voice playback rates and immediately cancel listening on replay.
- **Tested:** Node syntax and VM tests with mock TTS and buffer playback: canceled stalled narration settles; rapid same replay coalesces; canceled sequence cannot play later; next same-symbol prompt plays; scene navigation suppresses stale reward; progression lock and QA override. Registry generated from current menu on sparse source snapshot; retained other rows. Offline generator run on sparse snapshot and current full manifest verified to contain changed paths; do not replace full manifest with sparse output.
- **Not tested:** v1.5 browser/layout regression (local Chromium executable unavailable), real audio, actual iPhone Home Screen, microphone and real child speech. Prior v1.2 live tests not evidence of v1.5 behavior.
- **Commit:** same commit as this log on main.
- **Open items:** parent hardware test, four-size browser regression and separate test pass.
- **Traps:** game already v1.4 at start; do not regress own voice playback or older saves; default tester is now guided, use free=1 for QA.
