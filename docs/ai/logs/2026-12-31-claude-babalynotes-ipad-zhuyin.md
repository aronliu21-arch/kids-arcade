# Session log: Claude - BabalyNotes zhuyin on the iPad - 2026-12-31

- **User request (their words, short):** still missing zhuyin
- **Games touched (folder + version before -> after):** babalynotes-nora, babalynotes-lucas 1.6 -> 1.7; arcade menu
- **What I changed:** `zhuyin.js`, `font/readings.woff2`, `font/font.css`, `style.css`, `unlock.js`, `app.js`
- **What I tested and how:** headless Chromium (all questions, all readings compared), WebKitGTK screenshots
- **What I could NOT test:** a real iPad; the fault did not show in WebKitGTK
- **Traps found for the next AI:** Chromium follows variation selectors, so a Chromium test cannot see this fault
