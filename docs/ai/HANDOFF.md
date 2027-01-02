# Handoff (latest chat state; a new chat told "continue <game>" reads this first)

## Card Duel — games/card-duel/ — v0.25 (2027-01-01)
- v0.25: the stars that win are `stars` in `MODES` (`rules.js`, read by `Rules.goal`); the clues are `clues()` in `panel.js`.
- v0.24: `DuelMenu` in `duel.js` draws the list of what can be said; `sayable()` gives the words (`or` is the number), `tellChoices()` reads them out.
- v0.23: player names are `NAMES` in `duel.js`; the ids `nora` and `lucas` stay.
- v0.22: turn signs live in `score()` in `duel.js`; `PlateTop` keeps the arena's name plates under the name boxes.
- v0.21: `talk.js` has five ways of listening (`WAYS`), the working one is kept in `card-duel:way`. `Talk.diag()` is the code on the chip and in the sound panel. Only simulated so far; the real iPad's answer is still needed.
- v0.20: `Store.receive` asks its opener for one `cd-all` message holding a packed Blob, `Store.unpack` reads it (also from a chosen file, `?file=1`). The store page's side is `battle-send.js` on the Mac. Not yet proven on a real iPad.
- v0.19: `finale.js` draws the end from `window.Teams()` (both teams as they started, not part of the shared state). `picked` in the start message says the host chose the background. Narrator event `good_battle` has no recording yet.
- 2026-12-31: on Nora's and Lucas's pages (menu v2.45).
- v0.18: a field may set `at:[x,y]` (where the Pokémon stand, as fractions of the picture); the default is [.18,.8].
- v0.17: ask `Rules.house(s)` for the family mode; `s.family` is true in both modes. `Effects.spend` pays energy, `c.owed` is the damage held back, `c.grit` shows the sign until that player's next turn.
- v0.16: `Rules.V` is sent with each team. Raise it with every change to rules, effects, abilities or the kinds of actions, or two tablets on different versions drift apart. `player.cheer`: 'on' this turn, then 'used'. Narrator events `say_cheer` and `cheer` have no recording yet: a sound plays instead.
- v0.15: sound levels are in `window.Levels` and `Clips.volume` (duel.js); the music's own switch `#stageMusic` is hidden but still drives music.js.
- v0.13: `zhuyin.js` draws zhuyin from CSS attributes, so the text of a button stays exactly its words (voice matching reads it). Spoken instructions go through `coachSay()` in duel.js.
- v0.12: voice test passed on a real iPad (iPadOS 27.2.1), in Safari and from the Home Screen icon (`F1 S11 Q11 C11`). A failed microphone start is temporary (`failed` in talk.js).
- v0.11: `entrance.js` draws how a Pokémon comes out and the energy icons; `narrator-line` events from clips.js time the opening.
- v0.10: voice for iPadOS 27 follows WebKit bug 321436 (talk.js, `careful`). Waiting for the voice test's code from a real iPad, in Safari and from the icon.
- v0.9 adds the spoken lesson (`lesson()` in duel.js, checked by tests/lesson.py on the Mac). Its seven coach lines are read by the device voice until recordings with the events lesson_* arrive.
- Both fixes for the red Playwright runs are in: the page height (Mac source, rebuilt) and the full Chromium in tools/playwright/run.cjs. The chromium and webkit jobs were green on c2ddd11.
- The folder is generated on the parent's Mac: change the Mac source and rebuild; a hand edit here is lost.
- Next: the parent tries it on two real iPads.

Saved 2026-12-30 15:10 PST

## Nora's Dance Studio — games/lab/dance-studio/ — v1.2 (2026-12-26)
- New, on Tester. No build step: js/data.js (poses, moves, songs), eye.js (camera check, delay finder), coach.js (3D coach), music.js (studio beat, family song files, beat finder), game.js (screens and lessons). vendor/coach3d.js is three.js + three-vrm bundled.
- To add a song: one line in SONGS with bpm (within 3.5%) and a file name pattern, plus moves in M. Song files are never put in this public repo.
- Next: parent plays it on the MacBook and TV, then fix what feels wrong. Move to Nora's page only when asked.
- v1.1: SONGS[].parts groups the moves taught together; songDance() in game.js plays the song file at any speed and falls back to the studio beat.
- Trap: strict left-right swaps cannot teach the delay finder (see swaps() in game.js).

Saved 2026-12-26 19:20 PST

## Spell Battle — games/lab/move-party/ — v5.35 (2026-12-26), with TV Party v4.18
- Just done: sharper camera through the shared camera.js (see CHANGELOG). Split: edit src/, run build.py. Test: python3 tools/camera-test/test.py.
- Next: parent checks on the TV which camera size shows beside the fps, and that knees are visible. No other requests on the list.
- Trap: 640x360 and other wide modes crop the MacBook view; never pick a mode without the view check.

Saved 2026-12-26 16:05 PST

## Nora's Capybara Blossom Forest — games/lab/capy-forest/ — v1.26 (2027-01-01)
- On Nora's Game Development shelf and in Tester. A capybara version of the hamster sandbox at hamster.manacell.com; cute, blue and light pink, cherry blossom forest, Chinese + English, iPad and phone.
- v1.1: closer camera, 6 buttons (5 actions + Change), spot hints, tunnel, bridge/treehouse/slide, carry and stash, 26 daily tasks, gems, soft fur.
- v1.2: realistic pass done (soft shadows, textures, layered fur, blur, blossom trees and bushes, rippling spring).
- v1.3: visitors (capybara, pig, 2 ducks, turtle; no names) with five interactions; 31 daily tasks; bunny removed.
- v1.4: capybara sculpted in Blender (capy-model.js; source in the Mac Downloads/capy-models folder).
- v1.6: stairs climb by walking onto the foot or tapping them.
- v1.7: two-tablet play (net.js + the "two players" block in index.html), jump, Mandarin-only voice, on Lucas's page too. Test two players in one browser with window.__duoBC=1 (add window.__duoRelay=1 for relay mode).
- v1.8: two-player mini-games in duo.js (own scene, drawn with the forest renderer; tests in tools/capy-duo-test).
- v1.9: bigger world (ZONES, FUN and FINDS tables hold the places, activities and treasures; friends are sculpted by tools/sculpt-capy-friends.py). Split: edit src/, run build.py. Tests in tools/capy-world-test.
- v1.10: animal friends are shared between two tablets (palNet, palSend, palGet).
- v1.15: treehouse, shared save and plug-in points, all in src/js/095-home.js. A new game goes in its own file and uses window.CapyForest. Test: tools/capy-world-test/together.py.
- v1.16: baby capybara in src/js/096-baby.js. TOY[id] in 095-home.js adds a one-button activity from another file. Test: tools/capy-world-test/baby.py.
- v1.17: surprise gifts and hats in src/js/097-gifts.js. Test: tools/capy-world-test/gifts.py.
- v1.19: night market and photo booth, PLAY.market and PLAY.photo in duo.js, the forest corner in src/js/098-market.js. duo.js messages reserve the keys s, n, t, g and the types inv, yes, no, bye: a game must not reuse them.
- v1.20: fixes from testing all the v1.15 to v1.19 pieces together. Run tools/capy-world-test/mixed.py after touching hints() or rooms.
- v1.25: five builds in src/js/0985-builds.js (train, balloon, Ferris wheel, fountain, radish). Places are SITES in 01-part.js; keep trees, treasures and materials off them. Shared counters bt.* ba.* fw.* jf.* gp/gw/gu.* xc.*. Test: tools/capy-world-test/builds.py alone|three|map.
- v1.24: three players. mates[] = the others, mate = the one I am with; toMate() sends to that one only, NET.send() to everybody. Milo = EASY (src/js/0995-find.js Follow, 0996-coach.js spoken instructions). Tests: tools/capy-world-test/three-players.py and milo.py, tools/capy-duo-test/join-three.py.
- v1.26: mini-games and quests for three. duo.js: pl = the slots playing, i=0 is always me on screen, slot(i)/loc(u) convert, every message carries the sender in u. quest.js: H.ps / C.ps = who takes part, lowest(ps) decides. Tests: tools/capy-duo-test/three.py, tools/capy-quest-test/three.js hunt|cave.
- v1.21: order of the pink buttons is decided in hints() in 06-face.js. Test: tools/capy-world-test/buttons.py.
- v1.22: a more real look exists behind ?look=real (src/js/099-real.js), waiting for the user's choice after trying it on an iPad.
- v1.23: while two play, bCoop is the go-to-friend button (src/js/0995-find.js); leaving moved to the map's 一起玩 button.
- Running request list (NOT started; wait for "go"): Blender models for pig, ducks, turtle; later cherry trees and rocks.
- v1.11: joining retries and names the failed step; map tap hops there; picture buttons and a first-visit hand (`mem.tut`).
- v1.12: joining goes through public MQTT brokers (encrypted), PeerJS last. PeerJS hangs up on non-standard messages. Works on two real iPads.
- v1.13: zoom guard and 縮小 button (end of src/js/09-mood.js); nine action slots (`mem.slots`).
- Next: parent tries it on the iPad (speed matters). Possible later: sculpted 3D capybara (Blender on the Mac or Meshy).
- Not tested: real touch, sound, voice, iPad speed. The hamster game never loads in the cloud browser; use the parent's screen recording.
- Traps: stop the draw loop in headless tests (__test.pause, __test.run).

Saved 2026-12-25 16:29 PST

## Nora's Magic Town — games/lab/magic-town/ — v1.10 (2026-12-24)
- Nora designs it; on her page (Game Development shelf) and in Tester. src/ + build.py (never edit index.html by hand).
- v1.6: 23 pets, all with paper-cutout art from the parent's Gemini sheets.
- v1.7: butcher shop + steak grill and wild field (poof into meat, no blood, pets excluded).
- v1.8: tap to walk inside the house and shops.
- v1.9: Gemini pictures replace the emojis, painted room backgrounds. Image 10 (farm yard) never generated (Gemini limit); in-farm.webp is composed from other pieces. Painted house shows only with the first wall color and no theme.
- Emoji become pictures at draw time through the PICS map in src/game.js. Still drawn shapes: furniture (rug, sofa, lamp, plant, table, clock), clothes icons, upstairs bed. Meshy needs api.meshy.ai, www.meshy.ai, assets.meshy.ai allowed in Claude settings.
- v1.10: all seven playtest fixes (change questions via askChange, wild 3-min rest, collectibles, painted pet room, snack floor, solid farm animals, cutout edge). Open ideas: art corner and coin portal still give unlimited coins; redrawing the dress-up people.
- Traps: new save fields go in fresh(); a saved game without `look` is ignored; CSS animations override `translate` on the same element.

Saved 2026-12-24 14:23 PST

## Milo's Animal Workshop — games/lab/animal-workshop/ — v2.1 (2026-12-20)
- Single-file JS game (no build.py), Tester profile. 3 stories (9 animals) + medal ceremony; felt art throughout.
- v2.1 just finished: fox-peek opening + short story pages, mini-games played in the scene with 3 big cards, math to 20/30 incl. subtraction, building outline + hand demo, home 4 main tools + more and bigger animals.
- Running request list: empty. Skipped by the user: free starter fox, mid-activity save.
- Possible next: Milo's real play test on the iPad (voice timing of the count-up, hand demo, card sizes); more math rounds/randomised numbers so replays differ.
- Traps: bump ?v=wsNN in index.html for any js/css change; scene() clears #stage + #pattern-strip; story rounds use math/shapes/choices/icons/sequence keys in story.js; showAnimal() rewrites #animal's class; ChatGPT image sheets: cut by connected components on magenta, no hole fill.

Saved 2026-12-20 19:44 PST
