# Session log: Dot - Default hand menus and mouse clicks - 2026-12-12

- **User request:** Make hand controls the default while retaining mouse controls in Spell Battle and TV Party.
- **Games touched:** Spell Battle v5.16 → v5.17; TV Party v1.1 → v1.2.
- **Changes:** Automatic menu-camera startup in Spell Battle; camera use and mouse clicks coexist. TV Party’s existing automatic camera now provides a single raised-hand cursor and hold-to-select on calibration, lobby, mode and results screens. Real mouse clicks reset pending dwell. Explicit mouse-only controls still work, and cancelling startup or leaving releases camera tracks. Regenerated the game registry.
- **Verification:** Headless Chromium with simulated camera input and browser mouse clicks: startup, alternating inputs, replay, return to menu, permission denial, cancelled camera startup, and four viewport sizes. No page errors.
- **Not verified:** Physical pose tracking, TV casting, and first-time permission prompts on the family’s actual MacBook.
- **Decisions:** Default hand selection, with normal mouse selection available in both games.
- **Open items:** Real camera playtest from the couch; see the existing hardware notes in OPEN_ITEMS.md.
