# Session log: Claude - Dino Zhuyin Eggs v2.0 - 2026-12-26

- **AI / model / tool:** Claude Code
- **User request (their words, short):** build out all the zhuyin and tones, add variety so it is not repetitive, add short stories using learned zhuyin, with cute animations
- **Games touched (folder + version before -> after):** games/lab/dino-zhuyin v1.10 -> v2.0
- **What I changed:** data.js (37 symbols, 8 lands, tone stops, stories), new more.js (new games, tones, soup) and story.js, game.js (lesson plan, map per land, trains of up to 3 sounds, scenery, loading by land), say.js (rotating friends in the parrot step), art, credits, offline list
- **What I tested and how:** three full plays of every egg, tone stop, blend and story (295 activities each, sizes rotated over 393x660, 750x340, 1180x820, 1280x800) with an automatic solver and the real next buttons, no page errors, no scrolling, no stalls; the new games also played with a real mouse following the ghost hand, choice games with wrong answers, the friend voices with a simulated microphone, all 45 story pages checked for text fit.
- **What I could NOT test:** real iPhone touch and sound; nobody has listened to the new recordings
- **Decisions the user made (also copied to DECISIONS.md):** all zhuyin plus tones, variety, stories, cute animations; Milo plays alone
- **Open items / next steps:** real iPhone check
- **Traps found for the next AI:** story text may only use symbols from its own and earlier lands; animations must use transform/rotate/scale because `translate` holds the position; `ALIKE` in more.js keeps similar sounds from being offered against each other
