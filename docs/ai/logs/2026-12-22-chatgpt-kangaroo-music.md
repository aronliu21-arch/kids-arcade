# Session log: ChatGPT - Kangaroo Quest music and visible pad - 2026-12-22
- **Request:** Add chill background music; five songs play randomly. Keep Pad as part of the question screen, not a separate tab.
- **Games:** games/lab/kangaroo-nora/ + games/lab/kangaroo-lucas/, 1.0 → 1.1; menu 1.58 → 1.59. Tester remains.
- **Changes:** Five original offline Web Audio arrangements, shuffle-bag avoids immediate repeats, music default enabled after interaction, independently muted with persisted per-profile preference, quiet gain/duck while reading, stop on hidden/pagehide and restart on return. Tracks cached after first synth. Scratchpad always visible alongside or beneath question, compact phone layout with five choices and Tip in question header. No storage key or question bank changes.
- **QA:** Independent native JS waveform/lifecycle oracle checked 11 starts, full shuffle bags, no immediate repeats, RMS/peak capped, mute, visibility and duck; headless Chromium observed natural transition after a full track. All four required viewport sizes checked with question, tip, drawing/reload, two tries and mock completion; no physical iPad speaker/Pencil verification.
- **Next:** Actual sound/touch playtest; only after parent approval promote Tester tiles; deliberately wire new Nora tracker ID into existing goal if promoted.
- **Commit:** main (see git log).
