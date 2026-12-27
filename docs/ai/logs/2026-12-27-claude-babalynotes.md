# Session log: Claude - BabalyNotes - 2026-12-27

- **AI / model / tool:** Claude Code
- **User request (their words, short):** separate the games to Nora and Lucas's and send each one to their own profile
- **Games touched (folder + version before -> after):** games/babalynotes-nora/ and games/babalynotes-lucas/ (new, v1.0), games/babalynotes/ (shared code), arcade menu v2.17
- **What I changed:** new games, menu tiles, offline list script
- **What I tested and how:** headless Chromium: unlock, all six stages, money, no repeats, reload without the stroke server, lock screen at four sizes
- **What I could NOT test:** real iPad touch, voice, Home Screen app
- **Decisions the user made (also copied to DECISIONS.md):** yes
- **Open items / next steps:** recording in the speaking stage, scored by an adult
- **Traps found for the next AI:** lessons.json is encrypted on purpose; never add readable lessons or the password. The game is laid out for an iPad held sideways; on a phone it only scales down.
