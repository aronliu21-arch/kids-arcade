# Atlas Quest offline native import — 2026-12-23
- Request: no login and local offline play, like the rest of Kids Arcade.
- Changed Atlas Quest v0.10 → v0.11, menu v1.63 → v1.64; Tester only.
- Reused existing generated game-ready assets; no new artwork. All 279 files in offline manifest; exact packaged MP3s preferred, remaining narration needs installed local voices. Removed age labels; old hosted progress is origin-scoped.
- Tested: JS syntax, ten chapter definitions, all local asset paths, offline URL fallback including query, offline MP3 full-file range (206) and suffix range with simulated cache. Registry regenerated.
- Chromium missing in current runtime: full browser playthrough, four viewport/device and real iPad voice remain unverified after import. Previous v0.10 playthrough completed all ten chapters.
