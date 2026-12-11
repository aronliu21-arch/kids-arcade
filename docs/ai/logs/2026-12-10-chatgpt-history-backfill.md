# Session log: ChatGPT - historical work backfill - 2026-12-10

- **AI / model / tool:** ChatGPT, Git and GitHub commit history.
- **User request (their words, short):** Record earlier work missing from the shared changelog; use the repository as shared memory.
- **Games touched (folder + version before -> after):** None today; historical versions below are not new releases.
- **What I changed:** This documentation and corresponding request/changelog entries. Historical dates below use the existing release dates or Pacific dates of commits. Related commits are grouped; exact individual versions are listed only where supported by the commit titles or badges.

| Date | Game / version | User request and recorded changes | Evidence |
|---|---|---|---|
| 2026-12-01 | Piano Pals v1.2–1.8 | Improve guided lessons, voice and accessibility, player-specific coaching, replayable advice, non-overlapping demos, default Mandarin, song library and recording studio. | 17fa32b, a16d221, aaef615, d24c5ab, c68d4b8, 4f123d1 |
| 2026-12-02 | Piano Pals v2.0–2.6 | Illustrated opening, fitting bilingual lessons, faster listen-copy pacing and note positioning, selectable companions including capybara, six celebration dances. | 3d3ee00, 90f4a35, f350f9e, 99116e8, 36f12dd |
| 2026-12-03 | Piano Pals v3.21–3.36 | Fix lesson and key audio on iPad, allow Milo on both tablets without exposing sibling profiles, move piano to free-play shelf, use immediate page narration cancellation, preload and record offline prompts, correct Mandarin pronunciation of 彈, use piano icon. | e061343, d6a66b5, 5abb7d2, e27e6ff, 3045fa7, 8106a21, c48c1d9, ac4009e, 035c3b1, a4aa393, c75c8b8, 2e4748e, 348c0eb, 8ab6e7b, f5f3e86, fd8d9fc, 494850a, 3e7bc20 |
| 2026-12-02 | Christmas Family Party v2.0–2.1 release link | Family game on the TV, with no separate device needed for Milo; bilingual shared-screen game show in Tester. Registry currently has no recognized version badge. | b9ae8a3, f0c8f69, ac2b5b9, c0f9f15 |
| 2026-12-04 | Card Pack Opener v1.7 in repo | Connect tester earnings to local opener and show on all profiles; local versions are separate and not verified here. | b2c5a1f, 85da9a2, dbcdd38 |
| 2026-12-04–05 | Baba Bank / arcade (not a standalone game version) | Prepare central wallet and migration safety tests, parent balance adjustment, authenticated rewards and devices, unlimited Tester balance, wallet navigation, reported earnings display, no persistent parent credential, link arcade wallet and parent controls. | a0433d0, 2028c76, ef9cfdc, 788b76d, bb14ab6, 47179f2, 352dbd3, 3c85bc5, 8942590, 5fdfe97, fe14ff9, fb47c34, e848f8d, 9f6ccb9, fb803eb, 6b8c9ff |
| 2026-12-04–05 | Lumi Journey v0.7–0.12 | Expand five beacon worlds and personalized finale, painted Chapter 2 environments, balanced pairs, support creatures, village wild encounters, camp questions, connect answers to tracker and wallet. | f30a135, 66c7045, b5ebde6, 2733986, bb9456d, 256c017, b6ec5c1, 7d42125, 35d31a8, 9d4ad70 |
| 2026-12-05 | Baba Bank / arcade | Include all arcade games in eligible correct-answer reward reports and future-game tests; later speed-gate policy remains as recorded in DECISIONS.md. | 248c472, 38074f8, c6f61c7 |
| 2026-12-05–06 | Animal Workshop (historical versions not individually established; registry now v1.4) | Tester sample, lantern mystery, building and story clues, habitats and landmarks, inventory layout, animal sounds and shape stepping stones. Exact historical user instructions unavailable in this session; descriptions are commit summaries. | 402cadd, fa901ec, 6239316, fe7c4f1, 5ba8111, b4991ee, 36af2a3 |

- **What I tested and how:** Read main-branch standing rules, registry, changelog, decisions and open items. Checked the cited commit titles against GitHub history. No game code changed.
- **What I could NOT test:** Prior real-device audio/touch, local Card Pack Opener files and Baba Bank deployment, historical test results or any work not represented in available history. No new game QA claimed.
- **Commit(s) / link:** Historical short commit IDs above; this documentation commit contains this log.
- **Decisions the user made:** Use the repository as shared memory, preserve privacy and record previous work; Google Drive is the master game asset library, check reusable assets first, preserve original artwork and version game-ready copies.
- **Open items / next steps:** Await a specific new game request. Wand Academy classmate-aging commit a96ee99 was already logged and is not repeated.
- **Traps found for the next AI:** The public registry's Card Pack Opener version is v1.7, not the local Mac version. Christmas Family Party has no recognized badge even though release commits refer to v2.1. Do not infer local deployment from a repository commit.
