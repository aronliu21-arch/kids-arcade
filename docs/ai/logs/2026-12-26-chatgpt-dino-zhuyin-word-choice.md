# Session log: ChatGPT - Dino Zhuyin spoken word choices - 2026-12-26

- **AI:** ChatGPT.
- **User request:** Pronounce the word options and highlight each as it is said.
- **Game:** `games/lab/dino-zhuyin/` v1.5 -> v1.6.
- **Changes:** game.js synchronized per-recording highlight callbacks, sequential prompts, tap individual card replay, cancellation cleanup; index.html bright card treatment and cache/version bump. Existing drag mechanics, recordings and parrot untouched.
- **Tests:** Node syntax checks, mocked Web Audio start/end sequence, coalesced repeated replay, cancellation and replacement highlight cleanup. Ran registry generator against sparse checkout; merged only matching game row. Ran offline-list generator against sparse checkout, did not publish incomplete manifest (no file paths added).
- **Not tested:** Chromium binary absent; actual browser layouts, independent AI review, physical iPhone touch, sound and Home Screen offline behavior pending.
- **Decision:** Say and highlight each option during playback.
