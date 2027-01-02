# Request history (what the parent asked for, oldest first)
- 2027-01-01 · Capybara Blossom Forest: Nora wants to build more things like the treehouse; five more for now, different things, not just tree houses (v1.25).
- 2027-01-01 · Capybara Blossom Forest: Milo joins as third player from a phone, moves on his own with an option to follow, more Mandarin audio instructions, game on his page (v1.24).
- 2027-01-01 · Dino Zhuyin Eggs: iPad not recording when teaching the robot or parrot though the mic icon is on; asks for louder; "teach" voice very quiet (v2.1).
- 2027-01-02 · Dino Zhuyin Eggs: add the game to Milo's profile (v2.3).
- 2027-01-01 · Dino Zhuyin Eggs: cannot select the correct answer, with an iPad screen recording (v2.2).
- 2026-12-26 · Spell Battle, TV Party: the camera picture is very low resolution on the TV (v5.35, v4.18).
- 2026-12-26 · Dino Zhuyin Eggs: build out all the zhuyin and tones, more variety in learning and games, short stories using learned zhuyin, cute animations (v2.0).
- 2026-12-26 · Dino Zhuyin Eggs: fix opening audio cutoff/skipping, slow volume replay and unexpected feeding narration, missing audio on screen entry; keep own-voice parrot playback (v1.5).


- 2026-12-11 · Spell Battle: upload round diagnostics automatically and use all uploads to explain future improvement plans. Put big pose art above the names, make life bars clearer, and give each summon its own 3–5 second attack and sound.

- 2026-12-11 · Spell Battle: improve the game based on the two-player MacBook camera report.

- 2026-12-11 · Spell Battle: fix enemies stuck on the right, use side space for clearer poses and names, and double opening-screen pose size. Target MacBook.

Append one line per request: `date | AI | game | request | outcome/version`. Dates before 2026-12-08 were reconstructed from Claude chat summaries (the date is when that chat last changed, so it can be off by a day or two). For exact history use `git log`.

| Date | AI | Game | Request | Outcome |
|---|---|---|---|---|
| 2026-11-20 | Claude | Zhuyin Spell-It | Ideas to keep kids practicing: sticker book, star shop, grow-a-pet | Options offered; reward ideas listed |
| 2026-11-21 | Claude | Whole arcade | Stop toggling artifacts public/private for each update; host on GitHub Pages | Arcade moved to this repo; first names only, ages and surname removed |
| 2026-11-21 | Claude | Whole arcade | Show Chinese (with zhuyin) on top, English below, for all game names; custom icons per game | Done, tone-mark placement fixed site-wide |
| 2026-11-21 | Claude | Critter Grove | Fix character-select overlap; rebuild card duel into real card battles with puzzles | Done (later moved to Tester only) |
| 2026-11-24 | Claude | Whole arcade | Make games work offline on the iPad for flights | Service worker, offline list, Home Screen app, per-device progress |
| 2026-11-25 | Claude | Song Blocks | Creative game with autosave | Built (Tester) |
| 2026-11-26 | Claude | Runway Sketchbook | Make career mode teach real skills; picture hints; same game for Lucas with a male model; add boys' items to Nora's | Done (Nora and Lucas versions) |
| 2026-11-27 | Claude | Whole arcade | Send every game to ChatGPT for testing before the parent tests | Standing rule; ChatGPT run through the parent's Chrome |
| 2026-11-27 | Claude | Mini 4WD | No-scroll pager, zhuyin tone fix, voice language toggle, new race camera, ChatGPT-made car art | v1.1 to v1.7 |
| 2026-11-28 | Claude | Mini 4WD | Chapter 2: build cars, store/home/school/jobs, cups, many parts, Gemini food art, 17-item polish list | v1.8 to v2.5 and beyond (now v3.8) |
| 2026-11-28 | Claude | Progress tracking | Track every kid's answers and play time; weekly goals; parent dashboard | Apps Script v3 deployed; Progress tab; Sunday 7 PM email |
| 2026-11-28 | Claude | Wand Academy | Year 3 painted art (robe, Celeste, Pip, Silver Pen, Mirror twins, backgrounds) | Nora v2.5, Lucas v1.7 |
| 2026-11-29 | Claude | Story Maker | Rebuild as page-by-page book maker with export and Google Photos upload; move to the free-play shelf | v2.0 to v2.2, later v3.x |
| 2026-12-01 | Claude | Whole arcade | Test through ChatGPT in the parent's Chrome (not an API); no break screens anywhere | Standing rules recorded |
| 2026-12-03 | Claude | Wand Academy | Fix Year 1 skin tone; the kids must grow from Year 1 to Year 4 in game and finale video | Nora v2.12 to v2.14, Lucas v1.14 to v1.16; new finale pipeline in `tools/wand-finale/` |
| 2026-12-03 | Claude | Family Zoo | Land expansion costs 1,000 coins; remove in-game player picker; remove from Lucas's profile | v1.3, v1.4; arcade menu v1.27 |
| 2026-12-04 | ChatGPT | Wand Academy | Classmates age across the years (commit a96ee99) | Nora v2.16, Lucas v1.24 |
| 2026-12-04 | Claude | Wand Academy | Verify ChatGPT's update; make finale videos match; put Finn and Theo in memory windows | Nora v2.17-2.18, Lucas v1.25-1.26 |
| 2026-12-08 | Claude | All games | Build one shared place for game info and logs so every AI sees the latest state; give a prompt for other AIs | This documentation folder |
| 2026-12-08 | Claude | Detective Lucas | RPG story where the kid must read the story to answer questions and proceed; Lucas clicks answers at random, so add anti-guessing (speed gate, re-read on wrong answer, shuffled answers); Lucas first, detective theme | New game `games/lab/detective-reader/` v1.0, Tester |
| 2026-12-08 | Claude | Detective Lucas | Story must be in Chinese (not English); also likes 豬探長; wants a fun plotted mystery: introduce each suspect, show scene before/after with animation, ask people and check objects for clues, then guess the culprit | v1.1 Chinese; v2 investigation design in progress |
| 2026-12-08 | Claude | Detective Lucas | When he picks the culprit he must also pick the object or statement that proves it | v2.0 evidence step (pick one of the collected clues; typing not built) |
| 2026-12-08 | Claude | Detective Lucas | Make it a true detective game (free investigation, no quiz per clue); story read aloud automatically with zhuyin and highlight on the word being read | v3.0 |
| 2026-12-08 | Claude | Detective Lucas | Longer intro with background; highlight whole sentence; voice button on long options; 水豚探長 with sidekicks 小豬 and 小鴨 introduced in story, giving fun/bad/helpful support; more character background and dialog; explain when 抓犯人 unlocks; harder clues | v4.0 |
| 2026-12-08 | Claude | 水豚探長 (Detective Lucas) | Add a back button to re-read 上一頁; more personalities for the detective and sidekicks; rename the game 水豚探長 with a caped capybara as the main character; add a relevant mini-game to each story (this is story 001) | v5.0: all four done; 001 mini-game is 小青守門 |
| 2026-12-08 | Claude | 水豚探長 | Layout C, new art style; dialog as bubbles, long talk in short tap-to-continue chunks, small bottom box for announcements; art for each room, character and item with no emojis; a different room per scene; detective walks and changes rooms; sidekicks follow or roam; remove Lucas (kid is the Captain) | v5.1 (pond room and item art pending Gemini) |
| 2026-12-08 | Claude | 水豚探長 | Smaller characters on the court, frog guards the goal (swap with fox); page 2: trophy close-up then switch to the clubhouse with the marking from the story; characters' emotions should match the dialog | v5.4: done with motion and marks (different faces need new art) |
| 2026-12-08 | Claude | 水豚探長 | Object text should be in a dialog bubble; tapping an object should enlarge or show a more detailed picture to help solve the case; map too small for the characters (bigger map or smaller characters) | v5.5: bubble + zoom on the room art + cast at 68% |
| 2026-12-08 | Claude | 水豚探長 | Add a celebration animation when the case is solved; generate it with Google Flow | v5.6: overlay built; Flow clip generated, still to be added as assets/celebrate.mp4 |
| 2026-12-08 | Claude | 水豚探長 | Celebration clip: capybara looked like a beaver and many characters were missing | v5.7: regenerated in Flow from a start frame of the real character art |
| 2026-12-08 | Claude | 水豚探長 | 我是水豚探長 should be in the bubble; explain why the detective was called (coach phoned him); elephant should look worried and faces should match the dialog; page 3 just shows the trophy image; frog should look sad when caught; are there more than one correct answers?; ending has no sound; shelf should show an empty slot where the trophy was | v5.8: all done; worried coach + sad frog faces made, other characters still need face art; one correct answer per question; fanfare added |
| 2026-12-08 | Claude | 水豚探長 | Check all dialog: anything a character says should be a bubble | v5.9: audited every line; cheers converted to bubbles; one wrong speaker fixed |
| 2026-12-09 | Claude | 水豚探長 | Epic intro with sound, voice and opening animation; must not be tied to one story because there will be many | v6.0: generic series intro (no trophy or case text) |
| 2026-12-10 | ChatGPT | Whole arcade | Read shared repo instructions first; backfill missing historical work; use Google Drive as master game asset library and preserve originals | Historical session log added; no new game change specified |

| 2026-12-10 | ChatGPT | Shrimp Life | Build Taiwanese shrimp-fishing, grilling and eating game; chose pixel art F | v1.0 Tester |
| 2026-12-10 | ChatGPT | Shrimp Life | Add to AI Tester and provide AI review prompt | v1.1 |
| 2026-12-10 | ChatGPT | Shrimp Life | Implement first AI review: float, peeling, grill, audio polish | v1.2 |
| 2026-12-24 | Claude | Nora's Magic Town | Handwritten list: bigger still bushes; walk to places; snack shop; one big pet room; cuter house with bed upstairs | v1.3 (round 1) |
| 2026-12-24 | Claude | Nora's Magic Town | Two handwritten lists: town look, walk anywhere, skin color, shelves, farm, more cute snacks, pet babies, anime animals, house themes, decorations, arcade | v1.4 (all but anime animals and killing animals for meat) |
| 2026-12-10 | ChatGPT | Shrimp Life | Full Traditional Chinese only | v1.3 |
| 2026-12-10 | ChatGPT | Shrimp Life | Second AI QA roadmap, ordered thin releases | v2.0 fail states, dining, guided beginner, safe exit; remaining phases queued |
| 2026-12-10 | ChatGPT | Shrimp Life | Full RPG story, leveling, equipment/bait, fishing skills, prep and eating minigame | v3.0 |
| 2026-12-10 | ChatGPT | Shrimp Life | Character-driven story, gesture controls, individual cooked shrimp drag, research popular games | v3.1 |
| 2026-12-10 | ChatGPT | Shrimp Life | Implement selected features 3,4,5,6,8,9,10 | v4.0 |
| 2026-12-11 | ChatGPT | Shrimp Life | Simplify home to Taiwan RPG; JRPG dialogue; improve shrimp, fishing and cooking art | v4.1 |

| 2026-12-11 | ChatGPT | Shrimp Life | Work on recommended live shrimp and fishing feel improvements | v4.2 |

| 2026-12-11 | Claude | Ninja Move Party | Camera-movement brain-break party game for all 3 kids at once, ninja theme, MacBook cast to TV by Chromecast | v1.0 |

| 2026-12-11 | Claude | Ninja Move Party | Version to test on phone without Chromecast; a way for Claude to record test data | v1.1-v1.2 |

| 2026-12-11 | Claude | Ninja Move Party | A body-controlled way to stop the game (knee); turn the player into a ninja in the game | v1.3 |

| 2026-12-11 | Claude | Ninja Move Party | Replace the whole person with a ninja (not stick figures), more environment features, call out actions | v2.0 |

| 2026-12-11 | Claude | Ninja Move Party | 2 players only, cast spells with certain moves; both co-op and duel modes; Milo out for now; level 1 with minions then a boss | v3.0 (thin: co-op, Fireball + Shield) |

| 2026-12-11 | Claude | Ninja Move Party | Tutorial, real body instead of ninja, 4-move side bar, fix Play Again, one enemy at a time, life bars and random critical spell, lock P1/P2 | v3.1 |
| 2026-12-11 | Claude | Ninja Move Party | Camera must not zoom in; better spell effects (sound and graphics); instructions too small | v3.2 |
| 2026-12-11 | Claude | Ninja Move Party | Voice should play on the TV with the music (not the MacBook); at the start clearly show where P1 and P2 stand, then lock the players | v3.5 |
| 2026-12-11 | Claude | Ninja Move Party | Camera looks zoomed in; centre line instead of the stand box; ask player to step back if body parts not visible; Lightning pose too strict; P1/P2 swap after crossing; (asked, not built yet: Gemini spell art and sounds) | v3.6 |
| 2026-12-11 | Claude | Ninja Move Party (Spell Battle only) | Make spell art and sounds with Gemini; work only on the spell game, nothing for the ninja party game | v3.7 (art by Gemini, sounds synthesized because Gemini cannot make audio) |
| 2026-12-11 | Claude | Ninja Move Party (Spell Battle only) | Too easy and fireball repeats when standing still; improve spell animations (Lightning A, Wind A chosen); better enemy and boss graphics; new spell to summon random animals | v3.8 |
| 2026-12-11 | Claude | Spell Battle (was Ninja Move Party) | Remove target party; game is Spell Battle for now; rename the game | v3.9 |
| 2026-12-11 | Claude | Spell Battle | No repeat spell in a row; team Summon pose with different animals; boss stays put with attack animations; charge +25%; revive by heart orb and rescue pose; boss music options asked | v4.0 |
| 2026-12-11 | Claude | Spell Battle | Show Summon pose bigger on the side (A); boss music option A; random animals every team Summon, 10 kinds; summon does 2x damage | v4.1 (6 of 10 animals done) |
| 2026-12-11 | Claude | Spell Battle | Combo (team Summon) spell doesn't work (test report: 0 summon frames, tried at the start); Summon pose image doesn't match its description | v4.2 |
| 2026-12-11 | Claude | Spell Battle | Summon = 1 animal at a time that runs to the enemy and makes its sound (2x damage kept); 4 more spells shown on the left; another combo that calls Santa to give heal potions; more enemy types and interactions | v4.3 (summon + 4 spells), v4.4 (Santa + enemies) |
| 2026-12-11 | Claude | Spell Battle | Ask ChatGPT for any new art assets needed (animals, new enemies, Santa, potion) | v4.5 |
| 2026-12-11 | Claude | Spell Battle | Playtest v4.6 and fix reproducible bugs (combo, synergy, wave goals, victory, replay, 4 viewport sizes) without changing art, balance or pose definitions | v4.7 |
| 2026-12-11 | Claude | Spell Battle | Separate the spells on both left and right sides to avoid clutter; STOP button should be on top and not round; (asked why there are 2 rows of spells at the bottom: they are the mouse practice buttons, one row per player) | v4.8 |
| 2026-12-11 | Claude | All games | For all future games make the version ("revision") text on the bottom left bigger | Spell Battle v4.9, kit.js, RULES.md |
| 2026-12-11 | Claude | Spell Battle | Show all spell poses on the opening screen; zhuyin tones must be right of the zhuyin | v5.0 |
| 2026-12-11 | Claude | Spell Battle | Make the start-screen pose pics bigger | v5.1 |
2026-12-12 | Codex | Spell Battle | Improve the boss introduction using the linked reel | v5.6
2026-12-12 | Codex | Spell Battle | Add low-health warnings, a warm-up countdown and begin Level 2 with new enemies and an evolving boss | v5.7 preview
2026-12-12 | Codex | Spell Battle | Create an easier solo mode for Milo | v5.8
2026-12-12 | Codex | Spell Battle | Fix Ice casting Wind and make Milo Solo longer and harder | v5.9
2026-12-12 | Codex | Spell Battle | Give summons stronger boss-like attack animations | v5.10
2026-12-12 | Codex | Spell Battle | Open all individual spells to Milo and make Solo Level 1 a guided pose tutorial | v5.11
2026-12-12 | Codex | Spell Battle | Fix navigation, enlarge Milo’s tutorial pose and route all game voice through the tab for TV casting | v5.12
2026-12-12 | Codex | Spell Battle | Check the latest round and fix Heal’s pose circle failing to finish | v5.13
2026-12-12 | Dot | Spell Battle | Let players select results and main game menu buttons with their hands | v5.14

- 2026-12-12 TV Party: build games/lab/tv-party/ from the Gemini art (5 sheets + 5 backgrounds), wired with the 5 mini-games, 1P/2P and ?kid= profiles.
2026-12-12 | Codex | Spell Battle | Support hand buttons at opening and results, fix Milo repeat casting and mirror Ice | v5.15
2026-12-12 | Codex | Spell Battle | Replace tutorial and game voice with natural Mandarin | v5.16 tutorial; remaining game cues pending

| 2026-12-12 | Claude | TV Party | Fix after real-camera test: 2P pots, clearer Shadow walls, slower dragon, all sound through TV, auto play record, replace Jungle with a sports game | v1.1 |

| 2026-12-12 | Dot | Spell Battle and TV Party | Make hand controls the default and allow mouse selection alongside them | v5.17 and v1.2 |

- 2026-12-12 Guess Together: Add to tester profile.

- 2026-12-13 · Spell Battle: carry forward all spell animation upgrades discussed, make ten summons possible, and let each damaging spell be drawn for the critical bonus.

| 2026-12-13 | Claude | TV Party | Thin update: combo SFX and meter, stronger hit juice and "almost" near-miss, result screen P1/P2 split with bigger Again, looser sports thresholds for Milo and Lucas | v1.3 (v1.2 was already used by Dot) |

- 2026-12-13 · Spell Battle: follow up on QA reporting unexplained early Practice heart loss, hard-to-read hit feedback, and a short Milo lesson success beat.
| 2026-12-13 | Claude | TV Party | Add 6th game Santa's Workshop (toy assembly line, 6 moves, 1P/2P belt handoff, 3 tiers, pop/ribbon/sleigh), thin v1.0 with drawn stand-ins | v1.4 |

- 2026-12-13 · TV Party: don't show the stick person on the TV; show the kids with costumes or decorations on them. Also: get beautiful, fun art assets from Gemini (for Santa's Workshop).

- 2026-12-13 · Spell Battle: replace the Level 2 roster with unique foes and animate moving body parts, attacks, and reactions across both levels.
- 2026-12-13 · TV Party Workshop: toys must assemble part by part / pump small to big while being processed, not just show up.

- 2026-12-13 · TV Party v1.6 playtest feedback (from another AI): avatars must be full cartoon kids with Santa hat, scarf, bells, sparkles, P1 cyan and P2 pink, in hub and every game; no stick or pants silhouettes.

- 2026-12-13 · Spell Battle: show only 1 Player, 2 Players, Milo, and a new 3 Players option on the mode picker.
- 2026-12-13 · TV Party: hand clicking on the hub menu does not work; the person and hand stay behind the game cards.

- 2026-12-13 · TV Party Shadow Sculptor: it says the pose is right when the player did nothing (hat looked huge).

- 2026-12-13 · TV Party: add a 'step back' message when the player is too close to the camera.

- 2026-12-13 · TV Party: hide the stick/face in front of the kids, just show the kid. Hand selection on the hub menu still does not work (v1.8); asked to record 15 s of the start for debugging.

- 2026-12-13 · Spell Battle: hands beside the face did not revive reliably in the 3P camera playtest, and P2 was in the center while their hearts were on the right.

- 2026-12-13 · TV Party: add the real person live image to the game; show the person in front of the menu to select a game.

- 2026-12-13 · TV Party: images overlap, separate them; gold cursor is the one to select with; real person not visible during games.

- 2026-12-13 · TV Party Sports: cuter graphics, visible balls to kick/pick up, shark chase for swim, obstacles for jump, improve bike.

- 2026-12-13 · TV Party: Workshop confusing (where am I, what to do, grab step); after a game show other games, auto-pick random after 15 s.

- 2026-12-13 · TV Party Workshop: more variety in what players do; 2 steps per person per toy in 2P; 做形狀 confusing.

- 2026-12-13 · TV Party: add pose images instead of emoji so kids understand what to do.

- 2026-12-13 · TV Party Sports Party: replace stick-figure coach and emoji; build the whole game with Gemini art, fully frame-animated, not pictures floating around.

- 2026-12-13 · TV Party: players not visible in Dragon game, cannot see where hands are, home button does not work with a mouse click.

- 2026-12-13 · Arcade menu: show each game's version on its game tab (card).
- 2026-12-13 · TV Party: cannot see players from the menu to any games.

- 2026-12-13 · TV Party: still cannot see the players in the menu, Shadow Sculptor or Sports Party.

- 2026-12-13 · TV Party Sports Party: jump obstacles too tall to jump over.

- 2026-12-13 · TV Party: players must see themselves in game; the menu cursor should trace the palm.

- 2026-12-13 · TV Party: show players like the Spell Battle game (live camera picture visible).

- 2026-12-13 · Spell Battle: fix Revive registering as Heal in a 3P camera round.

- 2026-12-13 · Spell Battle: corrected report says Revive registers as Shield.

- 2026-12-13 · Spell Battle: give every player five health.

- 2026-12-13 · TV Party: make the game background clearer, it is too transparent/washed out.

- 2026-12-13 TV Party v3.8: "Allow 3 players"; "remove the middle instruction block that covers the view" (Workshop).

- 2026-12-13 TV Party v3.9: "Make it clear where to grab the balls and kick" (Sports).

- 2026-12-13 TV Party v4.0: "Obstacles don't make sense, hard to say where/when to jump"; "Make bicycle a speed race between the players".

- 2026-12-13 TV Party v4.1: "When selecting menu the player on the left will be the controller".

- 2026-12-13 TV Party v4.2: "Remove Lucas Milo Nora. Let the tv detect how many players in the beginning of each game".

- 2026-12-13 · Spell Battle: apply option B from the in-game health bar preview.

- 2026-12-13 · Spell Battle: make the second half of the Level 1 boss easier.
- 2026-12-13 TV Party v4.3: "Can the game adjust in game depending on how many players" -> live switch.

- 2026-12-13 TV Party v4.4: "bubbles should come out of everywhere".

- 2026-12-13 TV Party v4.5: "entire sports game is very confusing ... clear instructions and how to score"; "The game exits randomly".

- 2026-12-13 TV Party v4.6: bubbles must appear and flow randomly from all directions.

- 2026-12-13 TV Party v4.7: Workshop (and all games) change layout live with player count; 3P for Workshop and Shadow.

- 2026-12-13 TV Party v4.8: revamp Sports Party art in a chunky 3D cartoon style (style A) using Gemini art.

- 2026-12-13 TV Party v4.9: redo the Sports Party coach, shark and ball art in the new 3D cartoon style (user said yes).
- 2026-12-13 · TV Party: review Grok's Sports Party playtest and implement the applicable fixes. Prioritize motion clarity for kids and align the art with the movement and locations in play.
- 2026-12-13 · TV Party: review all six games, ask Grok to playtest, and adapt the in-game layout when the detected player count changes.
- 2026-12-14 · TV Party v4.12 (phase 1 of 3): per game, say what to do first and how to score; Kitchen each player cooks their own dish; Shadow Sculptor becomes a goofy dancing character (Gemini options, all four chosen); Dragon hatch with set moves then fly and gather; Bubbles 3 backgrounds and hidden bonus characters; Sports each player their own ball, ball auto in hands for basketball and baseball, isometric 3D bikes, top-down swim (heading up the screen) and jump; Workshop grab spots and animated move demos. Phases 2 (Sports bike/swim/jump, Workshop) and 3 (Kitchen, Dragon, Bubbles) are still open.

- 2026-12-14 · Spell Battle: use all five proposed improvements and randomly pick the player for the hero moment.

- 2026-12-14 · TV Party: bike isometric view, swim/jump top-down lanes (no overlap); Workshop: show where to grab and animated move demos (v4.13). User said "Do all" after the phased plan.

- 2026-12-14 · Spell Battle: implement ideas 1, 3, and 5 from the follow-up list, plus unlock Level 2 from the opening menu after a Level 1 win.
- 2026-12-14 · TV Party v4.15: Kitchen per-player recipes and varied cooking moves; Dragon specific hatch moves and gather legend; Bubbles 3 backgrounds and hidden animals (user feedback list items 1, 3, 4).
- 2026-12-14 · TV Party v4.15: Kitchen per-player recipes and varied cooking moves; Dragon specific hatch moves and gather legend; Bubbles 3 backgrounds and hidden animals (user feedback list items 1, 3, 4).

- 2026-12-14 · Spell Battle: make combo poses easier with a height difference.

- 2026-12-14 · TV Party v4.16: bike direction, confusing balls, Dance variety, Workshop clutter, egg jump too hard, smoother player-count changes (user feedback).

- 2026-12-14 · Spell Battle: set Milo mode so the same spell cannot be cast twice in a row.

- 2026-12-14 · Spell Battle: improve hand tracking and selection on the menu.

- 2026-12-14 · Spell Battle: add two Level 2 enemies and make Level 2 boss attacks stronger, clearer, and gated by specific spells or combos.

- 2026-12-14 · Spell Battle: improve attack anticipation, suspension, impact and shake, and give each level and boss different music.

- 2026-12-14 · TV Party v4.17: act on the other-AI playtest report (clarity fixes + golden star/bubble, team challenge, Santa special order).

- 2026-12-16 · Little Character Forest: create a premium, playful visual Traditional Chinese learning game for Milo without Q&A; add it to Tester profile only (v1.2).

- 2026-12-16 · Little Character Forest · Make the animals move in 3D with emotions and different angles, improve interaction and visuals, add lessons, comprehension checks and rewards.

- 2026-12-16 · Little Character Forest · Expand the world and roaming, add a monster-learning adventure feel, remove 繼續, raise difficulty progressively and refine creature realism.

- 2026-12-17 · Dino Adventure (character-forest) · Proceed with the dinosaur adventure plan and add writing training.
- 2026-12-17 · Dino Adventure · Make the voice lively, realistic and emotionally expressive.

- 2026-12-17 · Dino Adventure · Keep expressive voices and make the game fully Mandarin. Clarify progress.

- 2026-12-20 · Milo's Animal Workshop · More chapters (Story 2 First Snow: squirrel, owl, panda, goat; Story 3 Animal Sports Day: giraffe, elephant + medals for all 9), a special move for every animal, petting/tickling and friends visiting, more feedback/reactions/impact in every home activity, moving ears/legs/head, real facial emotions and animal sounds instead of emojis. Built in 3 sessions; Session 1 (home upgrade) done as v1.5.
- 2026-12-20 · Milo's Animal Workshop · Session 2: Story 2 First Snow with panda in a bamboo grove and 3 animals per story (owl → Story 3). Done as v1.6.
- 2026-12-20 · Milo's Animal Workshop · Session 3: Story 3 Sports Day (owl, giraffe, elephant) + medals for all 9. Done as v1.7.

- 2026-12-20 · Dino Adventure · Parent requested a preschool teaching sequence covering appearance, pronunciation and writing before testing, without doubled prompts.

- 2026-12-20 · Dino Adventure · Parent observed unattended progression and wants the game to wait for writing.

- 2026-12-20 · Dino Adventure · Parent requested slower, richer lessons with tracking so Milo can return to his place.
| 2026-12-20 | Claude | Animal Workshop | Gemini felt-art swap: Story 2-3 backdrops, snacks, story pictures | v1.8 |

- 2026-12-20 · Animal Workshop: "ask ChatGPT for the art and finish the game; ask ChatGPT to test the game and give you feedback to implement" (v1.9 art, v2.0 feedback)

- 2026-12-22 | Animal Workshop | Keep harder math; approved non-reader fixes 2–8, remove assembly target, and require voice to finish before buttons accept taps.

| 2026-12-22 | ChatGPT | Kangaroo Quest | Separate level-appropriate practice for Nora and Lucas; write calculations and see visual tips | v1.0 Tester preview |
| 2026-12-22 | ChatGPT | Kangaroo Quest | Add cute, fun correct/incorrect answer animations | v1.0 |
| 2026-12-22 | ChatGPT | Kangaroo Quest | Add different animals, including a capybara | v1.0 |
| 2026-12-22 | ChatGPT | Kangaroo Quest | Add relaxing background music with five randomly played tracks | v1.1 |
| 2026-12-22 | ChatGPT | Kangaroo Quest | Keep the scratchpad on the question screen, including phones | v1.1 |
| 2026-12-22 | ChatGPT | Kangaroo Quest | Chose retro pixel RPG; bigger feedback, effects, fun discoveries | v1.2 |
| 2026-12-22 | ChatGPT | Kangaroo Quest | Original distinct problems, no number-swapped repetitions; visual teaching after errors; Professor Duck and tap-to-hear words | v1.2 |
| 2026-12-22 | ChatGPT | Kangaroo Quest | Permanent reward system and mini-games after every session | v1.3 |
| 2026-12-22 | ChatGPT | Kangaroo Quest | Push each game to its child profile and remove the existing Kangaroo Math game | Menu v1.62; preserve old records |
| 2026-12-23 | ChatGPT | Atlas Quest | Add to Tester profile | External hosted launch tile, menu v1.63 |
| 2026-12-23 | ChatGPT | Atlas Quest | Repair unpleasant English narration; animate character body parts during narration | v0.12 voice guard, opening MP3, articulated performance |
| 2026-12-23 | Claude | Nora's Magic Town | A roleplay game: go to places, change outfits, clothing shops, coins through a portal, collect animals/pets that give coins, a house | v1.0 thin sample in Tester |
| 2026-12-23 | Claude | Nora's Magic Town | Shorter body; change clothes and hair color; changing room; more realistic clothes, accessories and body; puppy | v1.1 (realism is shading only) |
| 2026-12-24 | Claude | Nora's Magic Town | More animals hiding in grass at random; pet rooms with beds and bowls; shop with taller houses and a mansion; art kit that earns coins; decorating; more people; dress up other people | v1.2 |
| 2026-12-24 | ChatGPT | Atlas Quest | No voice on story page 2 | v0.13 full English recorded story/fact coverage, 40 mission prompts |
| 2026-12-24 | Claude | Nora's Magic Town | Use the two Gemini animal sheets | v1.5: 9 pictures replaced, 7 animals added |
| 2026-12-24 | Claude | Nora's Magic Town | Matching art for the 7 older pets | v1.6 |
| 2026-12-24 | ChatGPT | Atlas Quest | Highlight places in map during narration; animated, fun home page | v0.14 narration map and expedition hub |
| 2026-12-24 | Claude | Nora's Magic Town | A place to get meat and make steak (both options) | v1.7 |
| 2026-12-24 | Claude | Nora's Magic Town | Walk around inside the house and shops | v1.8 |
| 2026-12-24 | Claude | Nora's Magic Town | Real pictures and animation instead of emojis, with background art | Waiting for Gemini sheets |
| 2026-12-24 | Claude | Capybara Blossom Forest | Like the hamster game but a capybara, cherry blossom forest, one button per activity, for Nora | Built v1.0 |
| 2026-12-24 | ChatGPT | Atlas Quest | Map does not look right; phone screenshot clipped | v0.15 actual Census geometry, responsive map and zoom |
| 2026-12-24 | Claude | Nora's Magic Town | Replace all emojis with real pictures, animate where applicable, background art | Built v1.9 |
| 2026-12-24 | Claude | Capybara Blossom Forest | Play like the hamster recording; 6 buttons with one to swap them | Built v1.1 |
| 2026-12-24 | Claude | Nora's Magic Town | Parent agreed to all seven playtest fixes | Built v1.10 |
| 2026-12-24 | Claude | Capybara Blossom Forest | More realistic (shadows, textures, fur, blur, breathing, whiskers) and a more real environment | Built v1.2 |
| 2026-12-24 | Claude | Capybara Blossom Forest | Add visiting animals with interactions (capybara, pig, ducks, turtle; no names) | Built v1.3 |
| 2026-12-24 | Claude | Capybara Blossom Forest | Use Blender to improve the models | Built v1.4 (capybara) |
| 2026-12-24 | Claude | Capybara Blossom Forest | Fix the roll (looked like a pig on a spit) | Built v1.5 |
| 2026-12-25 | Claude | Capybara Blossom Forest | Stairs cannot go up | Built v1.6 |
| 2026-12-25 | Claude | Dino Zhuyin Eggs | App teaching zhuyin to Milo: very detailed and interactive, not just tapping, Duolingo Kids style | Built v1.0 (Tester, first 10 symbols) |
| 2026-12-25 | Claude | Dino Zhuyin Eggs | Find a way to hear Milo's voice to verify he repeats the sounds correctly | Built v1.2 (record, compare, parent marks; no automatic grading) |
| 2026-12-25 | Claude | Voice Blaster | A game like the DOOM Chinese-learning reel for Nora and Lucas: Level 1 zhuyin, Level 2 easy characters | Built v1.0 (Tester) |
| 2026-12-26 | Claude | Voice Blaster | 10 levels starting with simple single symbols, maze, treasure boxes, monsters with moving parts, timers, harder bosses with several questions | Built v2.0 (Tester) |
| 2026-12-26 | Claude | Voice Blaster | More surprise and fun: celebrations, shocks, special effects, sounds and epic voices | Built v2.1 (Tester) |
| 2026-12-26 | Claude | Capybara Blossom Forest | Add to Lucas's profile under Game Development now | Menu v1.93 |
| 2026-12-26 | Claude | Capybara Blossom Forest | Same world from two tablets, with fun interactions; explore together | Built v1.7 |
| 2026-12-26 | Claude | Capybara Blossom Forest | Mandarin-only voice | Built v1.7 |
| 2026-12-26 | Claude | Capybara Blossom Forest | Add jump | Built v1.7 |
| 2026-12-26 | Claude | Capybara Blossom Forest | 猜拳, tic-tac-toe, funny faces, dance battles for two; winner gets 地瓜球 to share | Built v1.8 |
| 2026-12-26 | Claude | Capybara Blossom Forest | Bigger world, more things to find, more friends, each section with its own feeling; both tablets explore it together | Built v1.9 |
| 2026-12-26 | Claude | Voice Blaster | Speaking ㄅㄆㄇㄈ is not recognized, drop it | v2.2: single-symbol levels are tap only |
| 2026-12-26 | Claude | Voice Blaster | Third tones and ㄒ sound wrong, delays on iPhone, slow second try, let the kid decide to open a treasure box, not always a reward | v2.3 |
| 2026-12-26 | Claude | Voice Blaster | Find a way to recognize spoken single symbols ㄅㄆㄇㄈ | v2.4: on-device recognizer, and the kid teaches it their voice before each symbol level |
| 2026-12-26 | Claude | Capybara Blossom Forest | Fix what another AI found in a playtest: joining, map, weak feedback, no guidance for non-readers | Built v1.11 |
| 2026-12-26 | Claude | Capybara Blossom Forest | Two iPads didn't connect | Built v1.12 |
| 2026-12-26 | Claude | Capybara Blossom Forest | It zooms in by accident and is hard to zoom out: add a way back | Built v1.13 |
| 2026-12-26 | Claude | Capybara Blossom Forest | Show 10 buttons instead of 6 | Built v1.13 |
| 2026-12-26 | Claude | Dino Zhuyin Eggs | Not smooth: many weird delays and pauses; test play it | Built v1.3 |
| 2026-12-26 | Claude | Card Quest | Fix joining in the two-player duo battle, same way as the forest game | Built v1.3 |
| 2026-12-25 | ChatGPT | Voice Blaster | Standalone on-device 注音 verifier, child-specific enrollment, independent speaker test and current sound audit; publish the separate tool and log | Lab v0.1, no live gameplay change; real speaker/iPhone tests pending |
| 2026-12-26 | Claude | Dino Zhuyin Eggs | Playtest and delay audit of v1.2 by another AI | Built v1.4 |
| 2026-12-26 | Claude | Capybara Blossom Forest | Add a chasing game where the two players catch something together | Built v1.14 |
| 2026-12-26 | Claude | Capybara Blossom Forest | Build a treehouse together: both collect wood, flowers and lanterns, then decorate one shared house that is still there next time | Built v1.15 |
| 2026-12-26 | Claude | Capybara Blossom Forest | Raise a baby capybara: one feeds it while the other rocks it to sleep, and it grows a little each day they play | Built v1.16 |
| 2026-12-26 | Claude | Capybara Blossom Forest | Surprise gifts: hide a present for the other player to find next time | Built v1.17 |
| 2026-12-26 | Claude | Capybara Blossom Forest | Split treasure map (one iPad shows the map, the other the clues) and two-player doors (both stand on stepping stones to open a secret cave) | Built v1.18 |
| 2026-12-26 | Claude | Capybara Blossom Forest | A night market stall where one cooks and the other serves, and a photo booth with an album | Built v1.19 |
| 2026-12-26 | Claude | Capybara Blossom Forest | Build them all; the kids test tomorrow | Built v1.20 |
| 2026-12-26 | Claude | Capybara Blossom Forest | Build them all; the kids test tomorrow | Built v1.21 |
| 2026-12-26 | ChatGPT | Voice Blaster | Validate and re-record 注音; keep 拼音 in Say mode; penalize random taps; fix 鱷魚; slow sudden enemy movement | v2.5: enrollment review, explicit voice fallback, tap penalty, remade clip, speed cap; real iPhone review pending |

- 2026-12-26 | ChatGPT | Dino Zhuyin Eggs | Sound out and highlight each word option in the target-sound activity | v1.6.

- 2026-12-26 | ChatGPT | Dino Zhuyin Eggs | Writing does not feel smooth | v1.7 tracing input and rendering improvements.
- 2026-12-26 | ChatGPT | Dino Zhuyin Eggs | Fix stuck final egg; improve opening audio, support moving dinosaur and clear next-step instructions.

- 2026-12-26 | ChatGPT | Dino Zhuyin Eggs | Take over both phone-reported fixes: egg immovable, narration delayed/cut, movable dinosaur with clear next action | v1.8 preserved, v1.9 adds post-hatch polish.

- 2026-12-26 | ChatGPT | Whole arcade | Automatic Playwright when the parent says test play; no Terminal scripts or report uploads | GitHub-hosted QA runner and disposable request branch workflow.

- 2026-12-26 | ChatGPT | Dino Zhuyin Eggs | 去孵蛋 took about 10 seconds to react | v1.10 immediate explicit navigation.
- 2026-12-26 | Claude | Voice Blaster | Some treasures are new cannons or other fun things that shoot; change any time; same power | v2.6
| 2026-12-26 | Claude | Whole arcade | Add WebKit, iPad portrait and automatic runs to the Playwright test | Done, no game changes |
| 2026-12-26 | Claude | Capybara Blossom Forest | Is there any visual improvement you can do, more realistic with texture and shading | Built v1.22 |
| 2026-12-26 | Claude | Nora's Dance Studio | Find kids' pop dance videos and build a camera-checked training game with an instructor for the TV; start with Lush Life, APT., Shivers | Built v1.0 (Tester) |
| 2026-12-26 | Claude | Nora's Dance Studio | Teach a few moves first, then dance with the song for those moves before the next ones | Built v1.1 |
| 2026-12-26 | Claude | Nora's Dance Studio | No YouTube video in the app, the trainer shows the moves as animations; play a music preview when a song is selected | Built v1.2 |
- 2026-12-27 · BabalyNotes: separate games for Nora and Lucas, each in their own profile, password protected; $1 per first-try right answer; no repeated questions (v1.0).
- 2026-12-27 · BabalyNotes: the train goes backwards; auto read the questions; recording 45 seconds (v1.4).
- 2027-01-02 · BabalyNotes: let the finished train stay longer so the whole sentence is read before it drives away (v1.11).
- 2027-01-01 · BabalyNotes: answer options text is too small (v1.9).
- 2027-01-01 · BabalyNotes: write their own name once in every round of writing practice (v1.8).
- 2026-12-31 · BabalyNotes: some characters still have no zhuyin on the iPad (v1.7).
- 2026-12-28 · BabalyNotes: preview each lesson before class next quarter; 30 minutes a day; fixed $25 for finishing a preview, one a day (v1.6).
- 2026-12-28 · BabalyNotes: some Chinese has no zhuyin; read out the explanation to answers automatically (v1.5).
- 2026-12-27 · All games: never Cantonese, always use Mandarin (BabalyNotes v1.3 first, then every game through voice.js, menu v2.21).
- 2026-12-27 · BabalyNotes: speaking is recorded, then an adult listens and gives points (v1.2).
| 2026-12-27 | Claude | Whole arcade | Each right question earns a card-pack dollar; wrong the first time earns none; same in all games that earn | tracker.js first-try-pay-4, menu v2.18, Doodle Dash v1.3 |
- 2026-12-27 · Whole arcade (iPad and Mac, opening Card Pack Opener): GitHub Pages showed "Rate limit exceeded"; asked to fix it (offline download throttling, v2.23).
| 2026-12-27 | Claude | Capybara Blossom Forest | When playing together they sometimes have difficulty finding each other | Built v1.23 |
| 2027-01-01 | Claude | Capybara Blossom Forest | "build the rest of the capybara games" (read as: the two-player games for three) | Built v1.26 |

- 2026-12-29 | Card Pack Opener | Connect binder to battle, five cards per trainer; shelve camera/scanning. | v1.8: saved offline Top 100 connection.
- 2026-12-30 | Card Duel | Each kid battles on their own iPad with only the cards in their saved Top 100; 3x3 binder page beside the enlarged card. | Built v0.1 (Tester)
- 2026-12-30 | Card Duel | Five places on top while picking; scoreboard on each side; music and exit in the middle; bigger battle words. | Built v0.2 (Tester)
- 2026-12-30 | Card Duel | Voice only: a press on an attack tells them what to say. | Built v0.3 (Tester), tapping is the backup
- 2026-12-30 | Card Duel | Watch the kids' battle from the MacBook, or cast it to the TV. | Built v0.4 (Tester)
- 2026-12-30 | Card Duel | Copy the Top 100 from the MacBook so voice works in Safari. | Built v0.5 (Tester)
- 2026-12-30 | Card Duel | Do both fixes in HANDOFF.md and get both GitHub tests green. | Built v0.8 (Tester)
- 2026-12-30 | Card Duel | A one-minute lesson; the kids speak every step instead of tapping. | Built v0.9 (Tester)
- 2026-12-30 | Card Duel | Use the recorded narrator folder: match lines to events, vary them, time attack calls to the animation, no overlaps. | Built v0.7 (Tester)
- 2026-12-30 | Card Duel | Refresh the copied Top 100 by itself when a kid changes it. | Built v0.6 (Tester); the Mac side is automatic, the iPad needs one press
- 2026-12-31 | Card Duel | Put the game on Nora's and Lucas's pages. | Menu v2.45
- 2026-12-31 | Card Duel | An ending with all ten cards, and a background the host can choose. | Built v0.19
- 2026-12-31 | Card Duel | From the first real battle: the copy from the Mac hangs, no narrator, voice not understood, unclear whose turn it is. | v0.20 fixes the copy; the rest follows
- 2027-01-02 | BabalyNotes | Load next week's previews for both children; one session a night that prepares them for the next day. | v1.12
