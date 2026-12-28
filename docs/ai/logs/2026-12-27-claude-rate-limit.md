# Session log: Claude - GitHub Pages rate limit - 2026-12-27

- **AI / model / tool:** Claude Code
- **User request (their words, short):** (screenshot of "Rate limit exceeded", then "IPAD AND MAC card pack opener", then "go")
- **Games touched (folder + version before -> after):** arcade menu v2.22 -> v2.23 (sw.js, index.html progress check)
- **What I changed:** sw.js (throttled, retrying, hash-based precache; same cache name ka-offline-v4), index.html (progress check reads the real cache, polls every 5 s up to 60 times), tools/build-offline-list.py + .github/workflows/stamp-updated.yml (new offline-hashes.json)
- **What I tested and how:** node script with a mock service worker: concurrency cap, 429 retry, skip unchanged, one changed file, old cache with no hash memory
- **What I could NOT test:** a real iPad or Mac Safari, the real GitHub Pages limit
- **Commit(s) / link:** see git log
- **Decisions the user made (also copied to DECISIONS.md):** none beyond "go"
- **Open items / next steps:** watch the first real update on iPad and Mac one at a time
- **Traps found for the next AI:** never rename CACHE in sw.js for a small edit (every device re-downloads everything); the menu's old progress check used cache ka-offline-v1 and polled forever
