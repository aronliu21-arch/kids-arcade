# Session log: Spell Battle v4.2 (Claude, 2026-12-11)
- Done: see CHANGELOG v4.2 (team Summon detection loosened, summon frame counter fixed, Summon pose picture redrawn, wording made consistent).
- Tested: headless with synthetic two-person landmarks: fingertips-touching pose (wrist gap 0.5 to 1.2 shoulder-widths, partners 2.2 to 4 shoulder-widths apart) casts Summon for both players; Wind with both arms wide does not; hands-down does not; old code failed at gap 0.9 and above. No-scroll and Summon card visible at 1280x800, 1180x820, 393x660, 750x340; no page errors.
- Not tested: real two-person camera pose (parent must re-test), sound on a real device.
- Open: 4 animal sprites (dragon, bear, owl, dolphin) still to make after Gemini limit resets 2026-12-12; ChatGPT in Chrome needs the parent's OK.
