# Session log: Claude - Story Maker batch upload stall - 2026-12-08

- **AI / model / tool:** Claude in chat
- **User request (their words, short):** Story Maker batch upload stops after the 1st one, status bar completed (screenshot: Book 1 of 8, Making the movie, The End card, full bar)
- **Games touched (folder + version before -> after):** games/lab/story-maker v3.18 -> v3.19
- **What I changed:** 07-share.js (recorder stop fallback), gphotos.js (shared: qAdd rejects on abort, XHR stall timeout, fetch timeouts), shell.html (version, gphotos ?v=3.10); ran build.py
- **What I tested and how:** headless Chromium, 3 books, stubbed KAPhotos.upload: all 3 finish. Could not reproduce the hang headless.
- **What I could NOT test:** real iPad Safari, real Google upload
- **Commit(s) / link:** see git log
- **Decisions the user made:** none new
- **Open items / next steps:** if it still stalls, the message on the failed book should say which step
- **Traps found for the next AI:** other games load gphotos.js with their own ?v= and keep the old copy until bumped
