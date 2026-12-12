# Session log: Claude - TV Party - 2026-12-12

- **AI / model / tool:** Claude (claude.ai chat, cloud workspace clone)
- **User request (their words, short):** Build a unified webcam TV arcade, TV Party, based on move-party, with 5 mini-games, 1P/2P and ?kid= profiles; wire in the Gemini art.
- **Games touched (folder + version before -> after):** games/lab/tv-party/ new v1.0; root menu 1.50 -> 1.51
- **What I changed:** new folder (index.html, css, js/engine.js, js/main.js, js/games/*.js, js/assets.js, generated js/atlas.js, assets/*.webp); tools/tv-party-slice.py and tv-party-atlas.py (key white backgrounds, write the atlas); tools/build-offline-list.py now lists tv-party js/css/webp; menu card added for Tester.
- **What I tested and how:** headless Chromium: all 5 games in 1P and 2P with simulated pointer/keys at 1280x800, 1180x820, 393x660, 750x340; no page errors; no scroll or off-screen elements on calibration, hub and result screens.
- **What I could NOT test:** real webcam and MediaPipe (CDN blocked in the sandbox), real touch, sound and zh-TW voices on devices, Chromecast.
- **Commit(s) / link:** see git log
- **Decisions the user made (also copied to DECISIONS.md):** see DECISIONS.md
- **Open items / next steps:** playtest with the real camera; extra art (hub background, more reveal scenes); verify which arm the mossy Shadow wall raises.
- **Traps found for the next AI:** sprite sheets are irregular, so frame rects come from tools/tv-party-atlas.py, not a grid. Re-run it if the art changes.
