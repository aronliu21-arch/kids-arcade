# Change log (newest first; one entry per change, written by whichever AI made it)

Format: `YYYY-MM-DD | AI | game (folder) | version | what changed | tested how`
Entries before 2026-12-08 are a rough reconstruction from Claude chat summaries; the current versions are in GAMES.md and the exact history is in `git log`.

2026-12-08 | Claude | Detective Lucas (games/lab/detective-reader) | v1.0 | New thin sample in Tester: single-file reading RPG, 1 case (6 pages, 6 questions); speed gate, re-read on a wrong answer, shuffled answers; arcade menu v1.46 | Playwright playtest via __test at 4 sizes, no page errors, no scrolling; real touch/sound not tested
2026-12-08 | Claude | docs | - | Added AI_START_HERE.md, docs/ai/*, tools/gen-game-registry.py | registry script ran; no game code changed
2026-12-04 | Claude | Wand Academy (games/lab/wand-art, games/lucas-wand) | Nora v2.18, Lucas v1.26 | Finn added to a Year 3 memory window, Theo to a Year 4 one; finale videos rebuilt | finale re-rendered
2026-12-04 | Claude | Wand Academy | Nora v2.17, Lucas v1.25 | Finale memory windows show the aged classmate portraits | finale re-rendered
2026-12-04 | ChatGPT | Wand Academy | Nora v2.16, Lucas v1.24 | Classmates (Mei, Iris, Wren, Sunny, Juni, Opal, Celeste, Finn, Theo) age in Years 2-4; commit a96ee99. Finale videos were NOT updated by this change | verified later by Claude
2026-12-03 | Claude | Wand Academy | Nora v2.12-2.14, Lucas v1.14-1.16 | Skin-tone fix on Year 1 stills; kids grow Year 1 to Year 4; new portraits and Year 4 scenes; finale pipeline in tools/wand-finale/ | Playwright, finale render
2026-12-03 | Claude | Family Zoo (games/family-zoo) | v1.3, v1.4 | Land expansion 1,000 coins; removed in-game player picker; arcade menu v1.27 removed it from Lucas's profile | Playwright, 3D library did not load from CDN in the sandbox so the v1.4 in-browser check was incomplete
2026-12-02 | Claude | Story Maker (games/lab/story-maker) | v2.x-3.x | Page-by-page book maker, save-loss bug fix, 20 backgrounds, linked steps | playtest
2026-11-28 | Claude | Wand Academy | Nora v2.5, Lucas v1.7 | Year 3 painted art | Playwright caught a late-loaded art bug, fixed
2026-11-28 | Claude | Mini 4WD (games/lab/mini4wd) | v1.8-v2.5 (now v3.8 on 2026-11-29) | Chapter 2 build-a-car, store, jobs, cups, 20 car bodies | layout checks on 4 sizes
2026-11-27 | Claude | Mini 4WD | v1.1-v1.7 | No-scroll pager, zhuyin tone, camera modes, ChatGPT-made rear-view cars | layout checks on 4 sizes
2026-11-26 | Claude | Runway Sketchbook (Nora, Lucas) | v1.x | Learning jobs, picture hints, boys' items | regression playthroughs
2026-11-21 | Claude | Whole arcade | menu v1.x | Moved to GitHub Pages; bilingual names; icons; zhuyin tone fix | manual
