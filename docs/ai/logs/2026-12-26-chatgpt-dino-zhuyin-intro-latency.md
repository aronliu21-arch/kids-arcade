# Session log: ChatGPT - Dino Zhuyin opening button latency - 2026-12-26

- **Request:** 去孵蛋 took about ten seconds to react.
- **Game:** `games/lab/dino-zhuyin/` v1.9 -> v1.10.
- **Cause:** Intro click awaited `audioJob.promise`; stalled local speech can take up to 14 seconds.
- **Change:** Synchronously navigate on explicit click, guard repeat/stale clicks, cancel previous audio by existing home/wipe lifecycle; concise prompt. Hosted Dino-specific Playwright regression simulates a never-completing narration and checks map within 1 second. Shared runner other games unaffected.
- **Tests:** Node syntax, mocked pending promise and duplicate click navigation at four viewport sizes passed. Registry/offline generators run in sparse checkout; only Dino row merged, full manifest unchanged. Hosted Playwright triggered separately; real iPhone and listening not verified.
