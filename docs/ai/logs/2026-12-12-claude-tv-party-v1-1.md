# Session log: Claude - TV Party playtest fixes and Sports Party - 2026-12-12

- **AI / model / tool:** Claude (Sonnet 5.5) in the Claude app, cloud shell plus the parent's Chrome for TTS
- **User request (their words, short):** fix what I report from playing with the real camera; per-game feedback one game at a time, then "let's do all"
- **Games touched (folder + version before -> after):** games/lab/tv-party v1.0 -> v1.1
- **What I changed:** engine.js (sound banner, clip playback), voice-map.js + assets/voice (40 clips from Google TTS fetched in the parent's Chrome), main.js (play record, version badge, hub order), kitchen.js, shadow.js, dragon.js, new sports.js, style.css, index.html
- **What I tested and how:** headless Chromium with a synthetic skeleton feed: all 5 games, tiers 3/6/9, 1P and 2P, run to the result screen with no page errors; 12 screenshots at 1280x720, 393x660 and 750x340
- **What I could NOT test:** real camera, real Chromecast audio, real sport motions (jump, throw, shoot, bike, kick, swim thresholds are guesses), phone layouts of Kitchen/Shadow/Dragon (TV 16:9 first)
- **Commit(s) / link:** see git log
- **Decisions the user made (also copied to DECISIONS.md):** see DECISIONS.md TV Party playtest decisions
- **Open items / next steps:** see OPEN_ITEMS.md; read the Progress rows tv-party/* before the next update
- **Traps found for the next AI:** window.TV is created in engine.js, so voice-map.js must load after it; the hands-free start never unlocks browser audio, hence the banner; bg-hub.webp is requested but missing (404, falls back to a gradient)
