# Session log: Claude - Dino Zhuyin Eggs iPad microphone - 2027-01-01

- **AI / model / tool:** Claude Code
- **User request (their words, short):** iPad not recording sound when teaching robot or parrot even when mic icon is on; asked him to say it louder; "teach" voice very quiet
- **Games touched (folder + version before -> after):** games/lab/dino-zhuyin v2.0 -> v2.1
- **What I changed:** say.js, game.js (see CHANGELOG)
- **What I tested and how:** Chromium with a simulated iPadOS 27 mute, before and after
- **What I could NOT test:** real iPad
- **Decisions the user made (also copied to DECISIONS.md):** none
- **Open items / next steps:** real iPad check
- **Traps found for the next AI:** never call KAVoice/speechSynthesis while a microphone is open on iOS 27; see https://bugs.webkit.org/show_bug.cgi?id=218815
