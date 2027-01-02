# BabalyNotes (Nora: games/babalynotes-nora/, Lucas: games/babalynotes-lucas/)

A manga-style review game with six stages, one game per child. This folder holds the shared code.

- `lessons.json` in each child's folder is **encrypted** (AES-256-GCM, key from a family password by PBKDF2). The readable lessons are private and must never be added here: not in code, docs, logs, tests, screenshots or commit messages. The password must not be written here either.
- The parent types the password once per device. The device keeps the finished key in `localStorage` (`babalynotes.key`); one entry opens both games.
- Lessons, science drawings and zhuyin corrections are built from the private source with Claude. Code here can be changed directly, except anything inside `lessons.json`.
- Money: $1 when a question is right on its very first answer, once per question. Later tries, replays, the boss, speaking and "I said it" earn nothing. `app.js` puts the balance back when `tracker.js` pays for one of those.
- Points: 2 for a first try, 1 for a second try, 0 when missed.
- Speaking: recordings stay on the device (IndexedDB `babalynotes-<kid>`), are deleted once a grown-up gives 1 to 3 points, and must never be uploaded. Only the points go to the Baba page. No dollars.
- Questions read themselves aloud (`spoken()` in app.js). Never let that text contain the answer.
- New lessons are packs inside the locked file, one per class. `over()` decides whether a pack is a Preview or part of the stages, from its class date. One Preview a night: `toPreview()` offers only tomorrow's class, plus today's until the class begins if it was missed. `PREVIEW_PAY` and `DAILY` are at the top of app.js.
- The explanation (`explain()`) is read once a question is finished, never after a first miss.
- Every Chinese character needs zhuyin. `zhuyin.js` marks text the screens did not; characters missing from the font go in the hand-set list in the locked source.
- Never put variation selectors (U+E01E0 and up) on screen: the iPad drops them and the character loses its zhuyin. Pass text through `Zh.plain()`.
- `font/`: Bpmf Huninn and Bangers, unmodified web files, both SIL Open Font License (licence texts beside them).
- No repeats: a stage serves only unseen questions, then says it is finished and repeats only if the child asks. Missed questions come back only in the boss.
- The Baba page gets single words, characters and question numbers, never lesson sentences.
- Stroke order: 中華民國教育部《國字標準字體筆順學習網》 https://stroke-order.learningweb.moe.edu.tw/ (CC BY-NC-ND 3.0 TW). Fetched unmodified from the npm package taiwan-strokes 1.0.0 and kept on the device. It is not encrypted or changed here. Non-commercial use only; keep the credit on the start screen.
- Zhuyin: ofp-zhuyin-fix (MIT) with readings from 教育部《國語辭典簡編本》 (CC BY-ND 3.0 TW), see `ofp-zhuyin-fix-LICENSE.md`. Hanzi Writer is MIT.
