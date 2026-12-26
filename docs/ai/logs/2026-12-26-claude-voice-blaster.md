# Session log: Claude - Voice Blaster - 2026-12-26

- **AI / model / tool:** Claude Code
- **User request (their words, short):** Level 1 just simple ㄅㄆㄇㄈ, 10 levels with different subjects, maze and monsters, treasure boxes, body parts moving, timers, harder bosses with fast and multiple questions.
- **Games touched (folder + version before -> after):** games/lab/voice-blaster/ v1.0 -> v2.0; arcade menu v1.89 -> v1.90
- **What I changed:** data.js (10 levels, 30 treasures), ear.js (several words at once), rig.js (new, monster movement), game.js (rewritten tour, forks, chests, timers, bosses), index.html, art/, CREDITS.md; offline list.
- **What I tested and how:** headless Chrome with a fake recognizer: all ten levels to the end with mistakes, microphone failures, four sizes. Every item matches itself in the hearing check.
- **What I could NOT test:** real speech recognition, microphone prompts, real touch, sound, iPad speed.
- **Decisions the user made (also copied to DECISIONS.md):** see DECISIONS.md.
- **Open items / next steps:** see OPEN_ITEMS.md.
- **Traps found for the next AI:** recognizers rarely return a lone zhuyin symbol, so never make one voice-only. New words need every syllable in HEAR (data.js). Tap look-alikes must not differ only by 3rd-tone sandhi. Bump `?v=` on the script tags.

## Later the same day: v2.0 -> v2.1
- **User request (their words, short):** Add more surprise and fun elements, celebrations, shocks and special effects, sounds and epic voices.
- **What I changed:** show.js (new), art/v-*.mp3 (31 voice lines), game.js, rig.js (gold tint, spin), index.html, CREDITS.md; arcade menu v1.90 -> v1.91.
- **Traps:** never call Show.call() while a question is open, or the microphone hears the game. Avoid words read differently in Taiwan and mainland China in generated lines (for example 擊, 危險), because the voice model uses mainland readings.

## v2.1 -> v2.2
- **User request (their words, short):** It doesn't recognize ㄅㄆㄇㄈ, drop it.
- **What I changed:** game.js `modeOf(L)`: symbol levels always tap, no microphone; arcade menu v1.97 -> v1.98.

## v2.2 -> v2.3
- **User request (their words, short):** All third tones and ㄒ sound wrong, delays on iPhone, second try too slow, let them decide to open the box in Chinese, don't always give rewards.
- **What I changed:** art/w-*.mp3 (new), art/s-j, s-q, s-x, new announcer lines, chest2.webp, game.js `choose()` and `chest()`, ear.js timers, data.js (羊, 東南西北, HEAR ㄋㄢ and ㄎㄞ).
- **Traps:** text-to-speech voices say an isolated third tone as a low fall, so use human clips and measure the pitch. A new word needs an art/w-<code points>.mp3 clip. Announcer lines must not end in a third tone. 帆船 and 星期日 are joined from syllables because the whole-word recordings use mainland readings.

## v2.3 -> v2.4
- **User request (their words, short):** Find a way to recognize ㄅㄆㄇㄈ.
- **What I changed:** sym.js and sym/ (new), game.js (`isSym`, `symDoor`, `teach`, `toTap`), index.html, CREDITS.md, tools/build-offline-list.py.
- **How the model was made:** encoder = sherpa-onnx keyword spotting zipformer (wenetspeech 3.3M, int8, not changed), frames and 80 log-mel bands go into a 2-net pooled classifier. Trained on synthetic voices plus Audio-CMN and davinfifield syllables with pitch, room, noise and microphone changes. Other speakers were used only for testing.
- **Traps:** a taught voice only fits one version of head.bin: raise `VER` in sym.js when head.bin changes. mic() must not call stop(), or listening cancels itself. Traditional recitation order is ㄗㄘㄙ ㄧㄨㄩ ㄚㄛㄜㄝ.

## v2.5 -> v2.6
- **User request (their words, short):** Some treasure should be new 大砲 or other things that shoot out, fun ones too; change as they want; same power, only appearance.
- **What I changed:** data.js GUNS, game.js (`SHOTS`, `fire`, `ammo`, `rack`, `useGun`, box content "gun"), show.js sounds g1 to g11, art/g*.webp and art/a*.webp, index.html (#gb, .rack).
- **Traps:** a new cannon needs an entry in GUNS and SHOTS, art/g<n>.webp, art/a<n>.webp, a sound g<n> and a name clip. Cannon sounds are skipped while the microphone still listens. Effects may add to `fx` while it is being drawn, so effects() works on a copy.
