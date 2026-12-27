# Session log: Claude - TV camera sharpness - 2026-12-26

- **User request:** Spell Battle's camera picture is very low resolution on the TV.
- **Games touched:** games/lab/move-party v5.34 -> v5.35, games/lab/tv-party v4.17 -> v4.18
- **What I changed:** new camera.js, both games use it; Spell Battle split into src/; offline list
- **What I tested and how:** tools/camera-test/test.py (simulated cameras, stand-in tracker, four sizes)
- **What I could NOT test:** real MacBook camera, Chromecast, TV, real body tracking
- **Traps found for the next AI:** Chrome crops a wide camera mode when asked for 4:3; MediaPipe masks are as big as the picture you give it, so feed tracking a small copy
