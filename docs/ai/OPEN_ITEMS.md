# Open items and who is working on what

## Active work (claim a game before you start; remove your line when you push)
Format: `YYYY-MM-DD | AI | game folder | what | expected done`
(none right now)

If a game is claimed by another AI today, do something else or ask the user. Two AIs editing the same game at the same time is the main cause of lost work.

## Open questions for the parent
- Wand Academy: Theo's design (round glasses, dark hair) resembles a well-known fictional wizard. Keep, or change glasses/hair? Undecided as of 2026-12-04.
- Anti-guessing speed gate: only in Lumi for now; the parent has not asked for it in other games.
- Card Pack Opener: Kids Arcade button that says "card store closed" when the parent's Mac is off. Not confirmed built.

## Known gaps
- Lumi Quest has no production art pack yet; Mini 4WD's 20 new car bodies lack rear-view sprites.
- Wand Academy Year 4 finale videos had Flow clips made on free credits (about 50 credits per day); regenerating them takes days.
- No-scroll was fixed in Mini 4WD only; other older games may still scroll. Check a game before editing it, and fix what you touch.
- 3D games (Family Zoo) load a library from a CDN, so they cannot be fully tested in an offline sandbox; say so in your log.

## Shrimp Life follow-up roadmap
- v3.0 implements campaign, equipment/collection, depth, bait/false signals, tension, prep, grill heat zones/flare-ups, timed dining, and portrait float closeup.
- Remaining: independent real-browser four viewport and iOS/audio testing; production pixel sprite sheet and distinct venue background art; richer audio recordings; multiplayer if requested. Portrait layout and gesture mapping still need hardware verification.

- v3.1: recurring characters, guest quests/friendship, direct rod and dining gestures, individual drag-to-plate implemented. Next design options: customer orders with varied recipes, character friendship unlocks, skill medals and venue progression; avoid streak pressure or paid random rewards.

- v4.0: all seven selected expansion features implemented. Remaining polish: dedicated raster pixel art for distinct venues and NPCs, real hardware/browser QA, richer recorded audio. Tournaments are local simulated NPC competitions, not network multiplayer.

- v4.1: dedicated prawn atlas and painted cooking/underwater backgrounds implemented; remaining distinct venue raster art, expressive NPC portraits, real-browser and iOS audio/touch checks.

- v4.2: animated existing prawn atlas and articulated appendages, active bait response and tension-based landing. Remaining: actual browser/device and audio tests, dedicated animation frames and venue/NPC art.
- Move Party: still open = real two-person camera + TV cast test, duel mode, spell art/sound via Gemini (style and sound source undecided), record voice clips voice/back.mp3 and voice/closer.mp3, camera still looks zoomed (try Center Stage off in macOS).
- Move Party Spell Battle v3.8: spells now travel to enemies (done). Still open: real 2-person camera + TV cast test (parent), duel mode, voice clips back.mp3/closer.mp3 not recorded.

- Spell Battle: need 4 more animal sprites (dragon, bear, owl, dolphin, same style as games/lab/move-party/assets/animal-*.webp, magenta background then chroma-keyed) to reach 10; then add the names to ANN in index.html. Gemini image limit resets 2026-12-12. Boss music A is built but not heard on a real device. Rescue-pose and team-pose detection need a real two-person camera test (parent); v4.2 loosened team Summon, please re-test and send the report (Summon frames should be above 0).
- Spell Battle v4.4: new enemies (bat, slime, ghost, knight, bomber, healer) and Santa are drawn shapes/emoji; real sprites wanted (same style as games/lab/move-party/assets/enemy-minion.webp). Santa pose, Ice/Meteor/Quake/Heal poses need a real two-person camera test (parent).
