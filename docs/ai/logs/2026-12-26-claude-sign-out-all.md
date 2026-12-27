# Session log: Claude - sign out all devices - 2026-12-26

- **AI / model / tool:** Claude, in chat
- **User request (their words, short):** Change the parent dashboard code; kick everyone out; go (add the sign-out button)
- **Games touched (folder + version before -> after):** arcade menu v2.13 -> v2.14, baba dashboard
- **What I changed:** session.js, index.html, baba/index.html, tools/weekly-report/Code.gs, tools/build-offline-list.py
- **What I tested and how:** headless Chromium with a mocked server at four sizes; Code.gs logic in Node
- **What I could NOT test:** real iPads
- **Open items / next steps:** confirm the Apps Script is deployed as a new version on the same link
- **Traps found for the next AI:** the code in Code.gs is a placeholder; keep the live value when pasting. Devices that are offline keep the old code until they reconnect.
