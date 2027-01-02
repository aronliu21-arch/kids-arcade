# Open items and who is working on what

## Active work (claim a game before you start; remove your line when you push)
Format: `YYYY-MM-DD | AI | game folder | what | expected done`


If a game is claimed by another AI today, do something else or ask the user. Two AIs editing the same game at the same time is the main cause of lost work.

## Open questions for the parent
- Wand Academy: Theo's design (round glasses, dark hair) resembles a well-known fictional wizard. Keep, or change glasses/hair? Undecided as of 2026-12-04.
- Anti-guessing speed gate: only in Lumi for now; the parent has not asked for it in other games.
- Card Pack Opener: Kids Arcade button that says "card store closed" when the parent's Mac is off. Not confirmed built.

## Known gaps
- Card Duel v0.24: voice on a real iPad is unproven (run the voice test in Safari and from the icon); the Top 100 is copied there from the Mac with one press, and again after it changes or after Safari clears it. Never played on real iPads (touch, sound, microphone and the kids' voices, Home Screen app, link between two tablets at home). No zhuyin yet, no tracker.js yet, and the battle screen is mostly Chinese. Some battle text is the parent's Mac game's own wording.
- Nora's Dance Studio v1.2: never played with a real child, camera, TV or a bought song file (the beat finder was tested on made-up files only). The moves come from the tutorials' spoken instructions, not from watching the videos. A wrong-side dancer still gets 2 stars on Shivers because many of its moves are the same on both sides.
- Playwright sweep of all 60 games, 2026-12-26 (Chromium). Opening page scrolls on MacBook, iPad landscape and phone: critter-grove, game-room, kanga-hop, christmas-family-party, magic-academy, sports-stars. Scrolls on phone only: dragon-heart, dragon-heart-en, bridge, cross-street, team-door, dino-kitchen, life-skills, detective-reader, doodle-studio, idea-studio, song-blocks, story-maker-classic, times-challenge, times-tables. None scroll in iPad portrait. Also: christmas-family-party has no version badge (#kaVer); animal-workshop requests forest.jpg, which does not exist. The automatic run will be red for these until they are fixed.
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

- Spell Battle v4.7: v4.6 bugs fixed (synergy, wave 2 goal, layout). Still open: Santa pose, Ice/Meteor/Quake/Heal poses need a real two-person camera test (parent); new art is listed in the Master Game Asset Catalog (rows for all 28 files, status "In repo, not yet in Drive") but the ZIP still has to be put in the Drive library folder by the parent (the Drive connector cannot see that folder). Boss music A is built but not heard on a real device yet. Real 2-person + TV cast still open.
- Spell Battle Level 2 v5.7 preview: playtest enemy and two-form boss pacing with two camera players on the MacBook and TV. Crystal effects currently use the existing sprite library.
- Spell Battle Milo Solo: verify one-hand recognition and camera framing with a real solo camera round.

- TV Party v1.1: needs a real-camera, real-cast test by the parent: sound (banner should disappear after one key press or click, clips and effects should come from the TV), the six sports detectors (jump, throw, shoot, bike, kick, swim; thresholds are guesses scaled by tier), 2P pots and stir, Dragon pace. Read the Progress tab rows "tv-party/<game>" for the play records. Sports Party art is procedural; Gemini sprite art not made yet. js/games/jungle.js and jungle assets are unused (kept).
- TV Party v1.3: parent to test with the real camera: do the looser Milo/Lucas Sports windows count reps without false counts, do the "差一點！" near-misses feel right (they fire at 65% of a threshold), is the combo meter readable on the TV, and the combo window (2.6 s, 14 s in Shadow Sculptor, 3.2 s in Sports) feels fair. Not done yet: sprite art for Sports Party, richer effects and music from the other-AI review.
- TV Party v1.4 (Santa's Workshop v1.0): parent to test with the real camera and TV cast: do wave, clap, hammer, reach, pump and jump count fairly at each tier (thresholds are guesses reusing the Sports logic), is the 44 s Nora order timer fair, are the star targets (36 / 40 / 48 points, x1.6 in 2P) right. Not done yet: Gemini sprite art (toys, elves, sleigh, workshop background; check Chrome is connected first) and recorded zh-TW voice clips for the step names (only the existing cheer clips play now; no new voice lines). Workshop reps are credited by the move detectors only, a finished toy gives +5 and a timed quick finish +3.

- Dino Adventure v2.4: physical iPad touch, Mandarin audio and separate AI review pending.

- Animal Workshop v2.2: pending separate live QA, all four viewports and physical iOS voice/touch. Current math retained; mid-activity save approved. Previous notes (v2.1): built the user's picks from the ChatGPT review (opening, in-scene mini-games, harder math, build helper, home tools). Skipped by the user: free starter fox, mid-activity save. All story art is felt now (mini-game icons from ChatGPT). Calls for squirrel/panda/goat/owl/giraffe/elephant are synthesized. Petting by touch-drag and the pitched calls need a real iPad/iPhone check.

- Kangaroo Quest v1.0 (two Tester tiles): verify real iPad touch/Apple Pencil and audio; profile promotion approved and implemented in menu v1.62. Unseen generated question pools are finite and should be expanded when exhausted, not silently replayed.

- Kangaroo Quest v1.2: parent to verify actual iPad/Pencil, voice and soundtrack. 72 authored puzzles per child, stop at exhaustion rather than repeat. Menu v1.62 links Nora’s weekly goal to Kangaroo Quest and counts both old and new tracker IDs; Tester remains excluded. Mirrored report source updated; deployed Apps Script must be verified separately.

- Atlas Quest v0.11: real-browser all-ten-chapter regression, airplane-mode cache and Mandarin voice on actual iPad pending; prior v0.10 playtest passed.
- Atlas Quest v0.12: verify natural voice and expressive rig motion on real iPad/iPhone; remaining story/mission text without exact recordings uses approved device voices; further professional recording coverage pending.
- Atlas Quest v0.13: real iPad offline playback and pronunciation checks; full English story/facts now recorded; remaining lock/ferry/dynamic mission prompts and Mandarin recordings still need coverage.

- Atlas Quest v0.14: verify live map cue timing and home/route screens at four viewport sizes; physical iPad offline/audio and full campaign regression still pending.

- Atlas Quest v0.15: verify iOS in-app browser portrait and landscape without horizontal overflow and full route interactions; source-data map and mission view bounds validated.

- Dino Zhuyin Eggs v1.5: check the smoothness, microphone, parrot volume (the microphone now stays open for the whole parrot step) and permission prompts on a real iPhone (Safari and Home Screen). No automatic grading: iPhone speech recognition is unavailable in Home Screen apps (WebKit bug 225298) and published tests show high error rates at this age. Add the other 27 symbols after the parent has seen Milo play; real iPhone touch, silent switch and voice check pending.

- Voice Blaster v2.3: parent to check the third tones, ㄐㄑㄒ and the iPhone delay by ear and hand, and to test real speech from Level 4 up on iPad/iPhone Safari and the Mac: does it hear each kid, are the timers fair, does the iPad stay smooth, is the jump-out ghost fun or too much for either kid. Then move it to the kids' shelves. Voice cannot run in Home Screen apps (WebKit bug 225298). Second-AI test pass not done.

- Voice Blaster recognition research (separate `tools/zhuyin-voice-lab/`, v0.1): collect supervised, newly recorded positives and hard negatives; evaluate same-person different-session and truly unseen speakers separately. Measure per-symbol false accepts/rejects, confusion pairs and physical iPhone Safari/Home Screen end-of-speech latency; verify offline cold launch and listen by ear to ㄐㄑㄒ and connected third-tone sandhi. Do not merge into live game before independent validation; no child voice upload.
- Voice Blaster v2.4: try Levels 1 to 3 with the kids' voices on the iPhone: is it fast enough, which symbols get mixed up (likely ㄛㄡ, ㄣㄢ, ㄅㄆ, ㄒㄑ), and is the volume still fine while the microphone is on.

- Voice Blaster v2.5: real iPhone test pending for enrollment confirmation/back/review, Say-mode Safari word recognition, Home Screen explicit fallback, wrong-tap penalty, enemy pacing, and new 鱷魚 pronunciation by ear. No offline whole-word recognition model exists; current word SR still requires supported browser service. Strict full-37 enrollment margin is provisional and may require tuning for children. Headless browser unavailable on the execution host; independent second-AI playtest pending.

- Dino Zhuyin Eggs v1.5: parent to verify opening, rapid replay, screen-entry audio and parrot own-voice playback on Home Screen iPhone. Browser regression at four sizes and actual microphone allowed/denied still pending for this version.

- Dino Zhuyin Eggs v1.6: verify real iPhone word recording audibility and exact highlight synchronization, repeat speaker and individual card tap. Existing v1.5 iOS/parrot and independent browser checks still pending.

- Dino Zhuyin Eggs v1.7: verify actual iPhone tracing at low/high speed, tight turns, finger lift/resume and all four viewport sizes. Prior audio/microphone and independent test items remain.

- Dino Zhuyin Eggs v1.9: physical iPhone Home Screen hatch, result roaming, prompt audibility and exact timing still require human QA; automated modeled gestures passed. v1.8 opening retained.

- Dino Zhuyin Eggs v1.10: recheck iPhone Home Screen immediate 去孵蛋 and map prompt audibility; old speech now intentionally cancels upon explicit navigation. Hosted QA includes stalled narration regression.
- Voice Blaster v2.6: parent to check on the iPhone that the cannon sounds are fun, that the round cannon button is easy to reach, and that the poop and sock cannons are welcome.
- Dino Zhuyin Eggs v2.0: check on a real iPhone (touch in the new games, story voice timing); nobody has listened to the new recordings (Audio-CMN words, joined words) for accent or mistakes.
- Spell Battle v5.35 / TV Party v4.18: check on the real MacBook + TV which camera size shows in the corner and that knees are still visible. If it says 640x480, read the reason in the Spell Battle test report ("Mode:" line).

- BabalyNotes v1.2: real iPad touch, voice, microphone and Home Screen use not tested yet.

- Card Pack Opener v1.8: verify actual same-browser saved Top 100 decks and cross-origin handoff on Mac; full local store binder requires a separate Mac-server integration. No writes to binder or wallet.
- Dino Zhuyin Eggs v2.2: parent to check on the iPad that the glowing tone card can be dragged or tapped into place.
- Dino Zhuyin Eggs v2.1: parent to check on the iPad (Home Screen) that the parrot and robot repeat the child, and that the sound is loud enough while the microphone is open.
