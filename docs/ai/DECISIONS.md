# Decisions by game (only what the parent decided or asked for)

Add a dated line under the right game when the user decides something. Do not file your own guesses. Newest first inside each section is fine.

## Whole arcade
- 2026-12-27: MANDARIN ONLY, every game, no exceptions: never play, choose or list a Cantonese voice; Taiwan first, then any other Mandarin voice. Speak through voice.js, use Mandarin recordings only, and run `node tools/mandarin-check.mjs <base url>` after changing any voice code.
- 2026-12-26: Playwright QA also covers Safari's engine (WebKit) and iPad portrait, and runs automatically on whichever game was just updated.
- 2026-12-26: When the parent says “test play,” run Playwright automatically and retrieve the report without requiring Terminal copy/paste or manual report uploads.
- 2026-12-10: Google Drive is the master game asset library; check reusable assets before generating new artwork, organize by game/category/style/version, preserve originals, save game-ready copies separately and maintain the asset catalog.
- Games and arcade live on GitHub Pages in this repo; every game update goes here, never to old claude.ai artifact copies.
- Menu: newest games on top; kids can favorite games; each kid's games are grouped by category.
- Tester profile (small, hard-to-see button, no categories, most recently changed first) is for the parent's own test play. Moved to Tester only: Life Skills Club, Critter Grove, Game Room.
- Shelves: "Student to Master" (goals, accuracy) and "Baba's games" (free play: only position, play time, progress to completion).
- Progress tracking: every answer (right/wrong) and play time go to a Google Sheet through an Apps Script; weekly report emailed Sundays 7 PM; Tester excluded. Parent dashboard is behind a small Baba icon with a PIN (PIN never in code or docs).
- Weekly goals (Week 1 started 2026-11-28) are played on each kid's iPad and count correct answers: Nora = Time Expert, Times Tables, Spelling Bees, Kanga Hop; Lucas = Time Expert, Spelling Bees, Zhuyin Spell-It. Difficulty by age.
- Kids earn money (Baba Bank wallet) for right answers in most games. Lucas clicked random answers hoping to get lucky, so anti-guessing was added: a speed gate (no coin for an answer faster than reading time), **Lumi game only for now**. (The old Lumi-only half pay for a 2nd try ended 2026-12-27, see next line.)
- 2026-12-27: Each question answered right on the first try earns $1 for card packs. If the first answer was wrong, it earns nothing. Same rule in every game that already earns card-pack dollars; games that do not earn stay that way.
- Default read-aloud voice for all games: the Dino World voices.
- Creative games (Doodle Studio, Song Blocks, Idea Studio) save the kids' creations (autosave about every minute and on leaving; kid names each piece; date added) to the iPad's Photos.

## BabalyNotes (Nora: `games/babalynotes-nora/`, Lucas: `games/babalynotes-lucas/`)
- 2026-12-27: one game per child, each only in that child's profile, straight to the profiles (not Tester first).
- 2026-12-27: lessons stay encrypted with a password; no readable lesson text in this repo.
- 2026-12-27: $1 for each question right the first time, nothing if the first answer was wrong; second try gives points only.
- 2026-12-27: do not show the same questions over and over.
- 2026-12-27: speaking: the child records, then an adult listens and gives the points (built in v1.2: 1 to 3 points, no dollars, recordings never leave the device).
- 2026-12-27: Mandarin only; never a Cantonese voice.
- 2026-12-27: questions read themselves aloud; recordings up to 45 seconds; the train drives forward.
- 2027-01-02: the finished train leaves only after the sentence has been read aloud, plus a pause.
- 2027-01-01: the empty gap is one fixed width, so it never gives away the answer (Claude's choice, easy to undo).
- 2027-01-01: answer choices fill their buttons; squeeze() in app.js picks the size. Do not put a small fixed size back.
- 2027-01-01: every writing round starts with writing their own name.
- 2027-01-02: one preview session a night, for the next day's class.
- 2026-12-28: preview before class, review after; 30 minutes a day in total; $25 per finished preview, one a day.
- 2026-12-28: zhuyin beside every Chinese character everywhere; the explanation is read aloud when a question is finished.
- Manga look; the same six stages for both children with different content.

## Wand Academy (Nora: `games/lab/wand-art/`, Lucas: `games/lucas-wand/`)
- Nora writes cursive to cast spells; story in English, cursive only, no word practiced twice, defensive magic, at least 5 practices per session, no break screen. Art = storybook watercolor plus cozy pixel; JRPG dialogue with expressive characters; deeper, book-like story. Teach joining letters step by step (she cannot join yet).
- Lucas's copy is print writing and spelling, starring Lucas with a mix of boy and girl friends.
- Years 1-3 built; **Year 4 is the finale**: "Ember's True Friend" (Mirror Nora fools Ember; on reunion Ember grows big and takes the kid flying). Focus: Nora cursive reading/writing, Lucas English writing. Each game has a 1-minute finale video (riding Ember, memories from all 4 years) as last scene and an MP4.
- Lucas wants two new boy friends in Years 3-4 (Finn in Year 3, Theo in Year 4), keeping the existing girls; Finn and Theo also appear in Nora's story (exception to girls-only for her games).
- The kids and the other students must grow gradually from Year 1 to Year 4, matching in game and in the finale video, same watercolor style; new portraits for every year and redone Year 4 scenes.
- The parent wanted ChatGPT to make the classmate-aging changes (done by ChatGPT, then finale videos patched to match).

## Story Maker (`games/lab/story-maker/`)
- Page-by-page book maker (drawings with animations, dialog, recorded voices/sounds, backgrounds); replaced the old branching version (kept as Story Maker Classic, Tester). No profile screen; books saved on each kid's iPad. In Nora's and Lucas's profiles, on the "Baba's games" shelf.
- One-tap upload to the kids' Google Photos albums through a one-time Apps Script helper (no parent gate or sign-in each time).

## Mini 4WD (`games/lab/mini4wd/`, Tester)
- Racing and build-your-own-car game with a Chapter 2 (store, home, school, jobs, cups building to a World Series, Taiwan-dollar prices). Chase-cam plus 2.5D camera with auto/chase/top modes. 20 new car bodies lack rear-view sprites.
- The parent declined extending its pager-style no-scroll fix to the other games at that time; the no-scroll rule for all games still stands for new work.

## Milo's games
- Dino World (`games/lab/dino-world/`): brick dinos, earned bricks, baby dinos, unlockable zoo areas, storybook crayon art; questions at a 4-year-old level.
- Paper Zoo (`games/lab/paper-zoo/`): real animals, paper-cutout collage art, habitat building, rescue, mix-an-animal, photo safari, puzzles built in, spoken Chinese questions with picture answers (not zhuyin), no break screens, built chapter by chapter. Animal Safari Detective bored him, so feeding, night zoo, poop patrol and zookeeper-says were added.
- Dino Chinese (Tester): three Chinese-learning ideas tried: zhuyin egg hatching, tone flyer, character puzzle.
- Family Zoo: removed from Lucas's profile (Nora and Milo only); no in-game player picker, it plays as the arcade profile's kid; land expansion costs 1,000 coins.

## Other games
- Spelling Bees: penalty-kick spelling, grade-level words; Lucas's profile has first-grade words.
- Zhuyin Spell-It: tap-to-hear word, drag zhuyin into boxes.
- Pitch Smarts (shown as 足球高手): soccer decision game for Nora and Lucas.
- Runway Sketchbook (Nora): dress-up (fashion-sketch style) that must teach real skills (learning jobs, logic, area/fractions, reading, zhuyin, science); picture hints; she also wants some boys' items. Lucas's version has a male model and boys' items only, easier questions, read-aloud and automatic hints.
- Lucas's Card Shop / Card Quest: trading-card game with battles, side gigs, tournaments to save for his own shop; original full-art creatures (no Pokemon), starter deck plus 5 free packs, rewarding but not too easy pricing.
- Doodle Dash (separate repo `drawing-game-`): family drawing-guessing game; drawings go to one shared Google Photos album, named "Artist - Title - date", saved only on the artist's device.
- Lumi Quest / Lumi Journey (`games/lab/lumi-chatgpt/`, built with ChatGPT): pixel RPG with dragons, dad as final boss tricked by a witch who cursed mom; themes family, sharing, teamwork, empathy. No production art pack yet.
- Piano Pals (`games/lab/piano/`, Tester): piano-learning game; all three kids are beginner learners.
- Card Pack Opener (`games/card-pack/`): pack-opening and binder game using the parent's real Pokemon card scans, which live only on the parent's Mac, so it works only while the Mac is on; the arcade button should say the card store is closed when the Mac is off. Packs from all sets with each era's real rules and rarities; binder with favorites and a Top 100; home page is a table of real packs; wants real pack art per set.
- "Who's the Baby?" (family baby-photo guessing game) runs only on the parent's Mac, NOT in the arcade; photos come from Google Photos at game start and are never saved locally.

## Detective Lucas (`games/lab/detective-reader/`, Tester)
- v5.0: the game is named 水豚探長 (Captain Capybara); main character is a capybara wearing a cape. Every story page can go back (上一頁). Each story gets its own relevant mini-game; story 001's is 小青守門 (goalkeeper, read 左/中/右). Sidekicks keep distinct personalities: Captain calm and sleepy-clever, Piggy loud/timid/foodie with wrong guesses, Ducky shy list-maker with real hints.
- v5.1: layout C (visual novel) with original cozy isometric art (dusty purple palette, white-bordered sticker characters, Gemini-made). Dialogue is speech bubbles with name tags, split into short chunks (tap to clear and continue); a small bottom box holds narration and announcements. Each scene has its own room; the detective walks and changes rooms; sidekicks follow or roam. No emojis. Lucas removed: the kid is Captain Capybara. Characters chosen: Captain C, Piggy C and Ducky A (both half size), Coach A, Bear A, Rabbit A, Fox B, Frog A, Auntie A.
- v5.8: each question has exactly one correct answer; character faces change by mood using assets/art/<char>_<face>.webp (falls back to the normal picture); the clubhouse uses club_empty.webp while the trophy is missing; story page 3 is the trophy close-up; the ending has a synthesized fanfare (the clip has no audio).
- v6.0: the opening intro is about the series (Captain, Piggy, Ducky), never about a specific case, so every future story can reuse it; it plays once per page load and replays when the start-screen title is tapped.
- v4.0: hero team is 水豚探長 + 小豬 (funny wrong guesses) + 小鴨 (real hints). Suspect is Frog (not Duck). Clues must need thinking: some only appear after asking or checking something else, decoy clues exist, accusation options mix true and false statements and evidence. 抓犯人 unlocks after 6 questions, 4 objects and one provable lie. Read-aloud highlights the sentence, and long options have a 🔊 button.
- v3.0: free investigation (walk between 4 places, inspect objects, interview animals by choosing questions); the catch button unlocks after enough clues; accusation = culprit, then the lie, then the proof. Story pages auto-read aloud, with zhuyin and a highlight that follows the characters (timing is estimated, not exact).
- v5.4: characters show emotion that matches each line (user request). With one picture per character this is motion plus small marks; real expression art is a later option. Page 2 shows a trophy close-up, then the clubhouse shelf. In the opening field scene the frog stands at the goal.
- v5.5: object text is a speech bubble (never the bottom box); tapping an object zooms in on it to show detail; characters in explorable rooms are smaller so the map reads bigger.
- Lucas first (Nora version later); detective-quest theme; story told in English at Lucas's reading level.
- Anti-guessing for this game: speed gate (answers locked until reading time passes), a wrong answer sends him back to re-read with the key sentence highlighted, and answers are reshuffled on every try. Two tries, then reveal.
- Art so far is a placeholder (Lucas portrait reused from Lumi, emoji scenes); detective-outfit art still to be made.
- Detective Lucas story is Traditional Chinese with zhuyin (English only behind the EN button). The user also likes 豬探長; next version is an investigation: meet suspects, scene before/after with animation, ask people and check objects, then accuse the culprit.
- Detective Lucas v2: the culprit word is 犯人 (not 兇手) because the plot is a gentle trophy mix-up; accusing needs 5 clues including the footprint shelf or the pond; after naming the culprit he must pick the clue (object or statement) that proves it; two tries each, then the answer is shown. Art is still emoji sprites with CSS animation (placeholder).

## Shrimp Life (games/lab/shrimp-life/)
- 2026-12-10: Parent chose F, rich retro pixel art, for Taiwanese shrimping, grilling, peeling and eating; approved core gameplay and requested full implementation.

- 2026-12-10: Parent asked to add Shrimp Life to AI Tester for external AI review.

- 2026-12-10: Parent requested first AI review improvements: float readability and timing, tactile peeling, grill visual feedback, ambient audio and Taiwanese hall authenticity while preserving architecture and profiles.

- 2026-12-10: Parent requested Shrimp Life in Traditional Chinese only, overriding the arcade bilingual rule for this game.

- 2026-12-10: Parent provided second AI QA roadmap; implement in ordered thin releases, beginning v2.0 stakes, dining, guided Milo and safe exit; Traditional Chinese only retained.

- 2026-12-10: Parent requested full RPG expansion with story, level ups, equipment and bait, deeper shrimp interaction, washing/cutting/prep and a fun eating mini-game.

- 2026-12-10: Parent requested recurring main character, owner, guests and grandpa; more physical interactions, individual shrimp drag to plate, and researched popular game design improvements.

- 2026-12-10: Parent selected all seven expansion ideas (underwater world, assemble rig, more Taiwanese recipes, dining interactions, Taiwan venues, NPC competitions, friendship stories) and asked to implement all.

- 2026-12-11: Parent asked to simplify home to Taiwan RPG only, use JRPG dialogue style, improve fishing/cooking and especially shrimp artwork.

- 2026-12-11: Parent approved focusing the next Shrimp Life release on live shrimp movement and fishing interaction.

## Ninja Move Party (games/lab/move-party)

- Spell Battle (2026-12-14): Milo cannot cast the same spell twice in a row.
- Spell Battle (2026-12-14): approved lane attacks, breakable boss parts, enemy teamwork, and a direct Level 2 option after beating Level 1.
- Spell Battle (2026-12-14): approved Block and Counter, spell combos, a hero action with a random player, summon roles, and surprise objectives.
- Spell Battle (2026-12-13): use health-bar option B, five segments with a count.
- Spell Battle (2026-12-13): each player gets five maximum hearts.
- Spell Battle (2026-12-13): make the hands-beside-face revive work and put each 3P health bar close to its player.
- Spell Battle (2026-12-13): replace the main mode choices with 1 Player, 2 Players, Milo, and an experimental 3 Players option.
- Spell Battle (2026-12-13): give Level 2 completely unique enemies and give enemies in both levels real fight animations, moves, and interactions.
- Spell Battle (2026-12-13): use Fire Dragon for critical Fire, continue the other spell animations, keep all ten summon animals available, and randomize the critical bonus across all damage spells.
- Spell Battle and TV Party (2026-12-12): hand selection should be the default, with mouse clicks still available at the same time.

- Spell Battle (2026-12-12): parent requested hands-free button selection on the results and game menu.

- Spell Battle (2026-12-12): parent requested large Milo tutorial pose illustrations and all voice cues through the TV when tab casting.

- Spell Battle (2026-12-12): parent asked to give Milo all individual spells and use Solo Level 1 to teach every spell pose.

- Spell Battle (2026-12-12): parent asked to make summons feel more like bosses with stronger attack animations.

- Spell Battle (2026-12-12): parent reported that Ice can cast Wind and asked for a longer, harder Milo Solo round.

- Spell Battle (2026-12-12): parent requested a separate, easier mode Milo can play alone.

- Spell Battle (2026-12-12): parent asked for low-health warnings, a warm-up and 3–2–1 start, and a second level whose boss evolves into a second form after the first defeat.

- Spell Battle (2026-12-12): parent asked to use the [boss entrance reel](https://www.instagram.com/reel/DeozoT-xXrP/) as the reference for the Spell Battle intro.
- Spell Battle (2026-12-11, v5.5): parent wants large stacked pose cards, clearer life bars, distinct 3–5 second animal attacks with sounds, and automatic round reports. When asked for game updates, analyze all available uploaded rounds and present a proposed plan and rationale first. See [round reports](SPELL_BATTLE_REPORTS.md).
- Spell Battle (2026-12-11, v5.2): parent said this game is played on MacBook only and asked for opening-screen pose diagrams twice as big.
- 2026-12-11: Parent wants a YouTube-style "brain break party" game that tracks kids' body movement with a camera; runs on the MacBook, shown on the TV by Chromecast; all three kids play together; ninja theme.
- 2026-12-11: Parent wants the whole tracked person replaced by a ninja (not stick figures), a richer environment, and actions called out on screen.

- Move Party (2026-12-11): new Spell Battle mode is 2 players only (Milo left out for now), both co-op and duel wanted; spells are held poses (Fireball = hands together at hip, Shield = arms crossed at face, Lightning = arms straight up, Wind = arms wide, no spin). v3.0 ships only co-op + Fireball + Shield; Lightning, Wind and Duel come later. Level 1 = minion waves then a boss.

- Move Party (2026-12-11): Spell Battle uses the real camera picture (no ninja); 4 moves shown in a side bar; enemies come one at a time with life bars; a random spell (fire, lightning or wind) is critical x2 and changes every 30 s; P1/P2 are locked when two people are first seen and then follow nearest position.
- Move Party (2026-12-11, v3.8): parent chose Lightning option A (sky strike) and Wind option A (tornado flying to enemies); wants it harder (no auto-repeat of held poses, 3 waves, tougher boss); better enemy/boss art from Gemini; new 5th spell Summon (random animals attack). Real two-person/TV test, duel mode and "step back" voice clips are NOT part of this work.
- Move Party (2026-12-11, v3.9): parent removed the Ninja target party mode; the game is Spell Battle only and is renamed Spell Battle 法術大戰. Folder name games/lab/move-party/ stays.
- Move Party (2026-12-11, v4.2): team Summon pose = stand side by side, inner arms out so fingertips touch in the middle, outer hand up (the picture, card text and tips must all say this).
- Move Party (2026-12-11, v4.3): Summon is one animal at a time, runs to an enemy, 2x damage, animal sound. Spells are shown on the LEFT. Four new spells (suggested by Claude, parent said ok): Ice, Meteor, Quake, Heal. Parent also wants a second team combo where Santa gives heal potions, and more enemy types with interactions (Santa and enemies are in v4.4).
- Move Party (2026-12-11, v4.4): Santa team pose = inner hands joined high above heads, other arms down; Santa heals both players fully. New enemies: bat, slime, ghost, knight, bomber, healer, each with a weakness or interaction. Parent told Claude to ask ChatGPT (in the parent's Chrome) for any new art assets needed.
- Spell Battle (2026-12-11, v4.5): parent OK'd using ChatGPT in their Chrome for any new art; art sheets are made as a flat magenta #FF00FF background, chroma-keyed to webp, and only the sprites in use are copied to games/lab/move-party/assets/.
- Spell Battle (2026-12-11, v4.8): parent decided: the 10 spell cards are split 5 left / 5 right (left: Fireball, Shield, Lightning, Wind, Summon; right: Santa, Ice, Meteor, Quake, Heal) to avoid clutter; STOP is the flat button at the top, not a big round circle.
- All games (2026-12-11): parent decided the version badge (bottom-left) must be bigger in every future game: font clamp(15px,2.2vmin,20px). Set in kit.js and RULES.md.
- Spell Battle (2026-12-11, v4.0): parent decided: no same spell twice in a row (option A); Summon is a team fusion-style pose (fingertips touch, outer hand up) and each cast summons different animals; boss grounded with attack animations; charge-up gives +25% damage; revive by heart orb (shoot it) and by rescue pose (hands on head). Music for before/during the boss: options shown, parent has not chosen yet.
- Spell Battle (2026-12-11, v4.1): parent decided: Summon card on the side panel gets the bigger 2-figure diagram (option A); boss music option A (taiko heartbeat + gong, taiko + pentatonic flute, faster and extra layer when angry); team Summon gives different random animals every time, 10 kinds in total; summon animals do 2x the damage of a normal spell.

- Move Party (2026-12-11): the stand box for players is annoying; use a centre line on screen to separate P1 and P2 instead. Players are asked to move back when body parts are not visible or they are too close. Spell animation and sound art to be made with Gemini (art style and sound source not yet chosen).

- Move Party (2026-12-11): for now work only on Spell Battle, nothing for the ninja party game. Spell art is storybook style made with Gemini.

- TV Party (2026-12-12): parent asked for a unified webcam living-room arcade (MacBook under TV, cast by Chromecast) based on Spell Battle: 5 mini-games, 1P Solo and 2P Co-op (left/right zones), ?kid= tiers (milo 3+, lucas 6+, nora 9+) with an on-screen switcher, Traditional Chinese with zhuyin, zh-TW voice cues, sprite sheets with a fallback when art is missing, hands-free calibration, and a 2-second top-corner gesture back to the hub.
- TV Party playtest decisions (2026-12-12): 2P Monster Kitchen = one pot per player, one shared recipe, both stir (option A). 2P is team-first: team total is the goal, individual scores shown too. Shadow Sculptor must label whether a wall is solo, both players or bridge. Dragon Flight School was too fast at the Lucas tier (slow all tiers). Bubble Paint Wall: fine. Jungle Rhythm Vines replaced by a sports exercise game (coach shows a sport, about 10 s each; jump, throw a ball, shoot a basketball, ride a bicycle, kick, swim; points for reps and goals). All sound and voice must come from the TV (tab cast). Play record must upload automatically after each game for the AI to analyze for the next update.
- TV Party v1.3 (2026-12-13), parent's scope: only four changes (combo meter with rising pitch, stronger hit juice with a "差一點！" near-miss, result screen P1/P2 split with a bigger Again button, looser Sports thresholds for Milo and Lucas, Nora kept tight); thin version, no other features.
- TV Party v1.4 (2026-12-13), parent's spec: add a 6th game Santa's Workshop as a thin v1.0 with drawn stand-ins (Gemini art later, check Chrome is connected first). Elves make toys together on an assembly line; the order card shows checkmarks per step. Toys: teddy (stuff, sew, bow), train (grab, hammer, paint, whistle), robot (grab, hammer, battery, eyes), doll/ball (shape, decorate, wrap), Brick Dino (grab, snap, paint). Moves: pump, wave, clap, hammer, reach, jump. 1P does all stations; 2P: P1 left half, P2 right half, toy handed across the belt. Tiers: Milo 2 steps, Lucas 3, Nora 4 with timed orders. Fun backgrounds and animations while building and when a toy is done (pop, ribbon, fly into sleigh). Reuse engine.js TV.hit/TV.miss combo, g.split result screen and sports.js detectors. Estimate first, then no-scroll checks at 4 sizes.

## Guess Together
- 2026-12-12: Tester only. Use illustrated or real pictures, no emoji. One guesser faces the group with their back to the TV.

- TV Party (2026-12-13): the TV shows the kids themselves (camera cut-out) wearing costumes, never a stick figure; cartoon kid fallback when no camera.

- TV Party Workshop (2026-12-13): a toy visibly builds during play (grows small to big, parts fly in per rep); Gemini sprites replace the drawn stand-ins for finished toys, elves, sleigh and background.

- 2026-12-13 · TV Party: the user wants to see themselves as in Spell Battle: live camera picture behind game objects (about 60%) plus glowing cut-out; overrides the v2.5 'no faint full-room camera' choice.

- 2026-12-13 TV Party: no kid/difficulty buttons in the hub; player count is auto-detected at each game start.

- 2026-12-13 TV Party Sports: scoring is goal-based (N reps per sport, +1 each, +5 for the goal) with a visible power meter.

## TV Party

- 2026-12-13: Sports Party play should be smooth and easy for kids to understand, with scenery and props matching the movements and play locations.
- 2026-12-13: Adapt the layout during play based on the detected player count.

## TV Party (2026-12-14, user decisions)
- Dance Buddies uses all four Gemini characters (banana, monster, robot, llama), changing every few moves.
- Basketball and baseball: the ball is always in the player's hands and reappears after every shot.
- Sports bike: isometric view, no overlap. Swim and jump: top-down, heading up the screen, one lane per player.
- Work is phased: v4.12 intro cards, dance, balls; then Sports bike/swim/jump and Workshop; then Kitchen, Dragon, Bubbles.

## Little Character Forest (games/lab/character-forest/)
- 2026-12-16: Parent requested a visually polished, easy Traditional Chinese character-learning game for Milo with animals and play instead of questions and answers. Start with 一–十 and easy characters. Add to Tester profile only.

- 2026-12-16 · Little Character Forest · Keep play central and include comprehension testing and rewards. Tester profile only.

- 2026-12-16 · Little Character Forest · Use a roaming learning adventure, automatic continuation, increasingly difficult questions and more realistic creatures.

- 2026-12-17 · Dino Adventure (character-forest) · Expand the existing Tester game to a dinosaur adventure with writing practice, companions, character magic, adaptive lessons, island rewards and parent progress.
- 2026-12-17 · Dino Adventure · Use expressive, lively voices with emotion.

- 2026-12-17 · Dino Adventure · Mandarin only for Dino Adventure, with lively, realistic emotional delivery. This overrides the bilingual rule for this game.

## Milo's Animal Workshop (games/lab/animal-workshop/)
- 2026-12-22: keep current math difficulty; use touchable animals and scene objects, advance story dialogue after voice, one tap to attach the correct assembly part (no target), resume activity progress, spoken hints for locked animals, teach after errors, preload icons; require narration to finish before accepting buttons. Supersedes earlier decision not to save mid-activity.
- 2026-12-20: stays in the Tester profile for now.
- 2026-12-20: Story 2 = 初雪大準備 First Snow (builds squirrel, owl, panda, goat); Story 3 = 動物運動會 Animal Sports Day (builds giraffe, elephant; ends with medals for all 9 friends). Option "a" split of the 6 new animals.
- 2026-12-20: every animal gets a special home move; petting/tickle reactions; friends visiting between homes; every home activity should have more feedback, reactions and lasting impact.
- 2026-12-20: animals should be lively (ears, legs, head move) and show real facial emotions with animal sounds rather than emojis.
- 2026-12-20: work in 3 sessions: home upgrade (v1.5, done), Story 2, Story 3.
- 2026-12-20: 3 animals per story. Story 2 First Snow = squirrel (forest), panda (bamboo grove on the lower mountain, real habitat), goat (peak). Owl moves to Story 3 Sports Day with giraffe and elephant (9 animals total).

- 2026-12-20 · Dino Adventure v2.2 · Teach before checking comprehension. Say the target once per introduction and let Milo choose when to hear it again. Keep tracing optional.

- 2026-12-20 · Dino Adventure v2.3 · Supersedes optional lesson tracing. Wait for Milo to trace all strokes, then advance without a Continue button.

- 2026-12-20 · Dino Adventure v2.4 · Give Milo more time and concrete examples for each character. Show where to resume and preserve completed strokes on the same device.

- 2026-12-20 · Animal Workshop (user): from the ChatGPT review, wants the animated opening, mini-games inside the scene, a building helper (outline + demo), home with 4 main tools + more and bigger animals, and harder math (Milo counts to 30 and adds to 20, include subtraction). No free starter fox. Mid-activity save not wanted for now.

## Kangaroo Quest (Nora and Lucas)
- 2026-12-22: Create separate age-appropriate Math Kangaroo practice games for Nora and Lucas. Give them a place to write their thinking and calculations, and a Tip button with help or visuals.
- 2026-12-22: Add cute, fun animations for both right and wrong answers.
- 2026-12-22: Rotate different animals in answer reactions, including a capybara.
- 2026-12-22: Add calm background music, five songs played randomly.
- 2026-12-22: Scratchpad must always be visible on the question screen, not a separate tab.
- 2026-12-22: Chose retro pixel RPG art direction after seeing five visual comparisons. Make correct and incorrect animations more epic and grand, with SFX/VFX, a playful interface and cute Easter eggs rather than a generic quiz.
- 2026-12-22: Do not repeat questions just by changing numbers. Use distinct original puzzles for each level.
- 2026-12-22: Teach with detailed visual explanations after mistakes. Introduce Professor Duck as the teacher, with step-by-step instruction, and let children tap words to hear their pronunciation.
- 2026-12-22: Add a reward system and mini-games for Nora and Lucas to play after each completed session.
- 2026-12-22: Parent approved promotion of both Kangaroo Quest games to their respective child profiles; remove the existing Kanga Hop game from those profiles.

## Atlas Quest
- 2026-12-24: Correct inaccurate map geography and clipped phone map.
- 2026-12-24: Highlight places on the map as narration introduces them; make the game home page more animated and fun.
- 2026-12-23: Add Atlas Quest to Tester only.
- 2026-12-23: Host the full campaign natively in Kids Arcade; no login, offline after initial cache download; keep Tester only. Reuse existing art/recordings; do not expose age labels.
- 2026-12-23: Fix unpleasant English voice; characters should animate individual body parts and react while narration plays, not slide a static picture.

## Capybara Blossom Forest (`games/lab/capy-forest/`, Nora)
- 2026-12-24: Make it play like the reference game (all 8 listed differences). Show 6 buttons during play; one of them opens all options so the shown ones can be swapped.
- 2026-12-24: A capybara version of the hamster sandbox at hamster.manacell.com: cute, blue and light pink, magical cherry blossom forest, Chinese and English, iPad and phone, on Nora's profile under Game Development.
- 2026-12-24: The animal moves freely; each activity is one button (eat, play, shower, hot spring, pee, poop and more).
- (2026-12-24) Make the capybara and the environment more realistic; sculpted 3D capybara left out for now.
- (2026-12-24) Visitors: 1 capybara, 1 pig, ducks, 1 turtle, no names; same build and texture; they chill or roam, come and go, and can be interacted with.
- (2026-12-25) The stairs in the game must be climbable.
- (2026-12-26) The game is on Lucas's profile too, under Game Development.
- (2026-12-26) Make the world bigger, with more things to find and play with and more friends. Each section needs its own feeling: cozy, spooky and silly, each in a different section.
- (2026-12-26) Two tablets, two players, explore and play the same world together, with fun interactions between them. Order: two-tablet play, then two-player mini-games (猜拳, funny faces, dance battle, tic-tac-toe), then the bigger world.
- (2026-12-26) Spoken voice is Mandarin only: no Cantonese, no English. English text on screen stays.
- (2026-12-26) Both tablets explore the new places together, not only the meadow.
- (2026-12-26) The mini-game winner gets a bag of 地瓜球 and can share one with the other player.
- (2026-12-26) The capybara can jump.
- (2026-12-26) A two-player chasing game where the players catch something together.
- (2026-12-26) Aron approved seven things to do together: treehouse, split treasure map, baby capybara, night market stall, two-player doors, surprise gifts, photo booth.
- (2026-12-26) Claude's choice: the treehouse belongs to both children, also when only one plays. Each tablet has a copy, and joining combines them.
- (2026-12-26) Claude's choice: the baby never gets sick or sad when a day is missed; it only waits. It stops growing after ten days of care.
- (2026-12-26) Claude's choice: gifts are hidden from a button on the map card, and the map shows only roughly where one is.
- (2026-12-26) Claude's choice: in the night market only the server sees the orders, so the two have to talk; there is no clock. The photo album stays on each device and is not shared online.
- (2026-12-26) Aron asked for all seven ideas to be live for the kids' test the next morning.
- (2026-12-26) Claude's choice: at most seven pink buttons with a friend, the place's own first.
- (2026-12-26) User asked whether the visuals can be more realistic with texture and shading. Built as a try-out behind ?look=real; the normal game stays as it was until the user chooses.
- (2026-12-27) When playing together the kids sometimes cannot find each other: the friend must be easy to see and reach, also for a child who cannot read. Hide and seek must not give the hider away.
- (2027-01-01) A third player: Milo joins the same room from a phone. This replaces "two players only". The game is on Milo's page too; he sometimes plays alone.
- (2027-01-01) Milo moves around on his own, with an option to follow the others.
- (2027-01-01) More spoken instructions for Milo during play, in Mandarin.
- (2027-01-01) Claude's choice: six big buttons for Milo, Follow stops when he steers, instructions go quiet after four ideas until he plays again.
- (2027-01-01) Nora wants more things to build: five more for now, and different things, not just tree houses.
- (2027-01-01) Claude's choice: the five are a train, a balloon, a Ferris wheel, a music fountain and a giant radish, each built in its own way. Nora did not name them; anything she names comes next.
- (2027-01-01) Build the rest of the capybara games. Claude's reading, not confirmed: the two-player games also work for three, with Milo. The three-player rules are Claude's choices.

## Nora's Magic Town (`games/lab/magic-town/`, Tester)
- 2026-12-24: buying asks a change-making question; free coin loops get limits; places should do something visible; people should look closer to the paper-cutout art.
- 2026-12-24: Replace all emojis with real pictures, animated where it makes sense, with background art as needed (Gemini).
- 2026-12-24: Add both a butcher shop with a steak grill and wild animals that poof into meat (no blood, never pets).
- Nora's own idea (2026-12-23): roleplay game with places to visit, outfit changing with shops, a portal to collect coins, animals that become pets and give coins, and a house.
- 2026-12-24 (Nora): animals hide in grass so it is random; pets get rooms with cozy beds and bowls; bigger houses are bought in a shop; drawing earns coins; she can decorate and dress up other people.
- 2026-12-24: Magic Town goes on Nora's own page under a new Game Development shelf (games she designs).
- 2026-12-24 (Nora, handwritten): pets share one big room (replaces one room each); animals hide in bushes that do not move.
- 2026-12-24: Repair missing English narration; keep voice available without depending on the device.

## Dino Zhuyin Eggs (`games/lab/dino-zhuyin/`, Milo and Tester)
- 2027-01-02: Parent asked to add it to Milo's profile.
- 2026-12-26: Teach all of zhuyin, then the tones. Vary the learning and games so it does not feel repetitive. Add short stories using the zhuyin already learned. Cute animations.
- 2026-12-26: Milo plays alone, so every lesson, game and story must work without reading or an adult.
- 2026-12-26: Parent reported 去孵蛋 takes about ten seconds to react. Explicit navigation must respond immediately, not block on speech completion.
- 2026-12-26: Parent asked to fix immovable egg, cut/delayed audio, make dinosaur movable and give clear instructions what to do next; authorized this session to take over both fixes.
- 2026-12-26: Parent reported final egg could no longer shake/move; opening audio delayed and cut off. Allow moving the dinosaur around the opening scene and clearly instruct the next action.
- 2026-12-26: Parent reported writing does not feel smooth; improve tracing responsiveness.
- 2026-12-26: For the word-containing-target-sound activity, pronounce every option and highlight it while it is spoken.
- 2026-12-26: Parent reported the opening audio cuts off and skips when another symbol is tapped; replay via speaker is very delayed, 「我還要吃」 plays unexpectedly, and audio sometimes does not start on a new screen. Maintain guided lesson order and keep the parrot repeating the child's own voice (he enjoys it).
- 2026-12-25: A detailed, interactive zhuyin game for Milo, not just simple clicking; Duolingo Kids style.
- 2026-12-25: Use a reliable online source for the 37 symbol sounds. Milo understands Mandarin, knows no zhuyin yet, and plays on an iPhone. The parent pointed to classmori.com/tools/zhuyin, which uses the Ministry of Education recordings.
- 2026-12-25: Hear Milo's voice to verify that he repeats the sounds correctly.

## Voice Blaster (`games/lab/voice-blaster/`, Tester)
- 2026-12-26: Parent reported incorrect 注音 takes were accepted without a useful check or go-back/re-record, 拼音 in Say mode unexpectedly asked for taps, random clicking had no punishment, 鱷魚 sounded weird, and enemies sometimes moved too fast. Requested fixes.
- 2026-12-25: Parent requests a separate, fully on-device pronunciation-verification test for all 37 Taiwan classroom isolated 注音 sounds; never upload children's voices; uncertain answers retry or tap without penalty; feedback target within one second of speaking. Keep current live game untouched during parallel editing. Parent confirmed no human recordings yet, and requested publishing the experimental update with a GitHub log.
- 2026-12-25: Parent asked for a game for Nora and Lucas like the DOOMCHINESER reel (say the word, the gun fires) in Mandarin: Level 1 zhuyin, Level 2 easy characters. Both kids already know all of zhuyin and early characters, so Level 1 is whole words to blend, not single symbols.
- 2026-12-26: Parent changed Level 1 to simple single symbols (ㄅㄆㄇㄈ), not vocabulary. 10 levels with different subjects (simple zhuyin, vocabulary, simple Chinese, harder Chinese), a maze and monsters, treasure boxes to open, monsters with moving body parts, some with time limits, harder bosses that need fast answers and several questions at a time.
- 2026-12-26: Parent asked for more surprise and fun: celebrations, shocks, special effects, sounds and epic voices.
- 2026-12-26: Parent tested on a real device: speaking single symbols (ㄅㄆㄇㄈ) is not recognized, drop it. Those levels are tap only.
- 2026-12-26: Parent: every third tone and ㄒ sounded wrong; the game must respond faster (iPhone) and accept the second try sooner; at a treasure box the kid decides in Chinese whether to open it; do not always give rewards.
- 2026-12-26: Parent asked to find a way to recognize spoken single symbols in the game, and agreed that the kids record for a few minutes if it feels like part of the game.
- 2026-12-26: Parent: some treasures are new cannons that shoot other things, fun ones too. Kids can change cannon whenever they want. Same power level, only the appearance differs.

## Nora's Dance Studio (`games/lab/dance-studio/`, Tester)
- 2026-12-26: Find YouTube videos that teach kids to dance to pop music, then build a training program with an instructor who teaches the moves and a camera that verifies them, like TV dance games. MacBook under the TV with its camera on.
- 2026-12-26: HDMI from the MacBook to the TV instead of Chromecast.
- 2026-12-26: Start with three songs: Lush Life, APT., Shivers.
- 2026-12-26: Teach a few moves first, then dance just those moves with the song to practice, before moving on to the next moves.
- 2026-12-26: No YouTube video in the app. The trainer does the moves as animations to show them.
- 2026-12-26: Play music as a preview when a song is selected.

- 2026-12-29: Card Pack Opener connects to the separate card battle game; each trainer chooses five cards from their binder. Camera/scanning is shelved.

## Card Duel (`games/card-duel/`, Nora, Lucas, Tester)
- 2026-12-30: the kids play at home, each on their own tablet, and can only battle with the cards in their own Top 100 binder, already saved on the tablet.
- 2026-12-30: picking a team shows one binder page (3x3) on half the screen; the other half shows the card enlarged, to select or deselect it.
- 2026-12-30: keep the damage printed on the cards; stronger attacks need more energy, and energy is used up (家庭對戰). No limit on ex/V cards for now.
- 2026-12-30: call out each Pokémon's Chinese name with one voice; endings such as ex, V and VSTAR stay English.
- 2026-12-30: published under Tester first.
- 2026-12-31: on Nora's and Lucas's pages too.
- 2026-12-30: five places on top while picking show which cards are picked and how many are empty; the scoreboard sits on each kid's own side; music and exit are in the middle.
- 2026-12-30: every battle action is said out loud, a press shows the words to say, and tapping is the backup.
- 2026-12-30: the MacBook is for watching only, on its own screen or cast to a TV. It never controls a battle.
- 2026-12-30: the parent agreed to a read-only copy of each kid's Top 100 from the Mac, so that voice works in Safari.
