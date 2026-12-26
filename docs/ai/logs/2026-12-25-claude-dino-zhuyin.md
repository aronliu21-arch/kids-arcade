# Session log: Claude - Dino Zhuyin Eggs - 2026-12-25

- **AI / model / tool:** Claude Code
- **User request (their words, short):** An app teaching zhuyin to Milo, very detailed and interactive, not just clicking, Duolingo Kids style.
- **Games touched (folder + version before -> after):** games/lab/dino-zhuyin/ new v1.0, then v1.1 (Ministry of Education symbol recordings); arcade menu v1.87 -> v1.88
- **What I changed:** index.html (page, styles), data.js (symbols, strokes, words, trains), game.js (activities), art/ (pictures and recordings), CREDITS.md; menu entry; offline list.
- **What I tested and how:** headless Chromium, all lessons and trains played with window.__test, layout at four sizes, wrong answers and resume.
- **What I could NOT test:** real touch, how the recordings sound, the device voice, the iPhone silent switch.
- **Decisions the user made (also copied to DECISIONS.md):** see DECISIONS.md.
- **Open items / next steps:** see OPEN_ITEMS.md. Handbook audio order: F1 to F21 = ㄅ to ㄙ, F22 to F34 = ㄚ to ㄦ, F35 ㄧ, F36 ㄨ, F37 ㄩ.
- **Traps found for the next AI:** `.a` centers elements with transform, so press effects must use `translate`, not `transform` (a transform on :active moved the button from under the finger and swallowed the tap). To add a symbol, edit data.js and add art/s-<id>.mp3. Bump `?v=` on the script tags when data.js or game.js change.

## v1.2 (same day)
- say.js: microphone capture, IndexedDB storage, parrot step, Listen page. iPhone needs audioSession "play-and-record" while recording and "playback" after; the microphone is open only while the parrot listens.

## v1.3 (2026-12-26)
- Rule for this game: never make a turn wait for speech. Use reward(parts, next, ms); the next question queues behind the reward sound.
- Position lives in the CSS `translate` property (at()), so animations must use `transform` or `scale`/`rotate`, never `translate`.

## v1.4 (2026-12-26)
- KAVoice never calls onEnd for a cancelled sentence, so hush() must settle the wait itself (unsay).
- Catch: right eggs are never dropped onto the basket's current position; he has to move.
