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
