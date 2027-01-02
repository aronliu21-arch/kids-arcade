# Change log (newest first; one entry per change, written by whichever AI made it)

## 2027-01-02 · BabalyNotes v1.13 (both) · Arcade menu v2.63 · Claude
- A missed preview now closes when that child's own class begins, instead of at 4 PM for both.
- Tested in headless Chromium an hour before and at the start of class. Not tested on a real iPad.

## 2027-01-02 · BabalyNotes v1.12 (both) · Arcade menu v2.62 · Claude
- First lessons of the new quarter are loaded for both children (encrypted), four previews each.
- One preview a night: a lesson opens the day before its class. If it was missed it stays open on the class day until 4 PM. Until then the stage map shows when the next one opens.
- Some zhuyin readings corrected.
- Tested in headless Chromium: the whole week night by night, pay once per lesson, every new card and question fits, older suites. Not tested on a real iPad.

## 2027-01-01 · Capybara Blossom Forest v1.26 · Arcade menu v2.61 · Claude
- All seven mini-games, the treasure hunt and the secret cave work for three. Everybody free is asked; one may say no or leave and the other two go on.
- 猜拳: one beats two, two beat one. 圈叉: 4 by 4, still three in a row. 一起抓: two catch the small ones, the big one needs all three, and it tires if somebody wanders. 夜市: one serves, one fries, one makes tea, and they change jobs. 跳舞: an easy choice where any button counts.
- Treasure hunt: one has the map, the other two share the clues, any two can dig. Cave: any two on the stones open it, everybody near goes in, and a child left outside can come in through one stone.
- duo.js passes player numbers (slots) instead of "me and friend"; window.CapyForest has F.n, F.mates, F.sendAll, F.sendTo, F.onGone.
- Tested with two and three simulated players, muted, at four sizes. Not tested on real iPads or a phone, real touch or sound.

## 2027-01-01 · Capybara Blossom Forest v1.25 · Arcade menu v2.60 · Claude
- Five new things to build together, none of them a house: a railway around the forest (12 pieces of track, 1 wood each, then ride the train), a hot-air balloon (6 flowers and 1 lantern, then everybody presses Pump 24 times, then fly), a Ferris wheel (carry six colored cars to it, 1 flower each), a music fountain (jump on five bubbles until the water comes out, then play in it) and a giant radish (plant, water 4 times, pull 3 times together; a new one can be planted each time).
- Each is on the map, works alone or with two or three players, is saved with the shared treehouse save and has one short spoken tip. Train and balloon colors can be changed.
- The tips stay quiet while a child holds a gift or is near one to find. Hidden gifts cannot go under the parked train.
- Tested in headless Chromium with one and three pages, map at four sizes, and the older tests. Not tested on a real iPad or iPhone, real touch or sound.

## 2027-01-01 · Capybara Blossom Forest v1.24 · Arcade menu v2.59 · Claude
- Three players can share a room (two tablets and a phone). The number stays valid, so a third child can join later and come back; it is shown on the map's Together button. When one of three leaves, the other two play on.
- net.js: the host has two seats, passes messages between the guests, and stamps who sent them. Things for two (boop, riding, seesaw, mini-games, treasure hunt, cave) happen with the nearest free friend; toys and hide and seek work for all three.
- Milo: on his page. Six big buttons, no Change button, no task list, and a Follow button that walks behind a friend and stops as soon as he steers. Spoken Mandarin instructions say what a new button does and give an idea when he stops, with a pointing hand.
- Tested in headless Chromium with three real pages, direct and through local copies of the meeting services (some blocked on purpose), plus the older two-player tests. Not tested on a real iPad or iPhone, real touch or sound.

## 2027-01-02 · BabalyNotes v1.11 (both) · Arcade menu v2.58 · Claude
- Sentence Train: a finished train stays still until the sentence has been read aloud, then about two seconds more, and only then drives off. With no voice it waits for a slow reading time. Next still works right away.
- Tested in headless Chromium with a working voice, no voice, a failing voice and no Mandarin voice. Not tested on a real iPad.

## 2027-01-02 · Dino Zhuyin Eggs v2.3 · Arcade menu v2.56 · Claude
- Dino Zhuyin Eggs is on Milo's page (first in 練習變大師) with its own egg picture, and stays on the Tester page.
- The first time it opens from Milo's page, stars, hatched eggs, lesson position, microphone choice and voice takes earned under Tester on that device move over (stars: the higher number; eggs: both). Once per device.
- The menu's visible version text now matches its version number (it had stayed at v2.54).
- Tested in Chromium at four sizes: tile, link, carry-over, second opening, fresh device; one full egg played as Milo. Not tested on a real iPad.

## 2027-01-01 · Dino Zhuyin Eggs v2.2 · Claude
- iPad: in "Give the word its tone mark" the glowing correct card did not follow the finger after two misses, so the question could not be finished. Two likely causes, both removed: a drag stayed locked when iOS dropped the touch without an up/cancel event, and the glow animated `scale` on the same element that was being moved.
- Every drag game: the window follows the finger while it is down, a new touch takes over a stale one, a lost capture recovers by itself, and the glow pulses on the content inside the card.
- A tap on a glowing answer now carries it to its place. Games with one drop place also count the fingertip, and in the tone game the whole word card accepts the mark. The dashed box stays visible while the word is spoken.
- Tested in Chromium with touch events at three sizes (v2.1 fails on a dropped touch, v2.2 passes), two misses then glow in eight games, and full plays. Not tested on a real iPad.

## 2027-01-01 · Dino Zhuyin Eggs v2.1 · Claude
- Parrot/robot step recorded nothing on the iPad although the microphone icon was on, and asked for a louder voice. Likely cause: WebKit bug 218815 (iOS/iPadOS 27): a speechSynthesis sentence mutes an open microphone for good. All spoken sentences in this step now finish before the microphone opens; "louder" is no longer spoken.
- A microphone that is muted or gives only zeros is opened again (up to twice, the second time with a new audio context) instead of counting as a quiet child. If it stays silent, the friend copies the correct sound.
- The instruction and first model sound play with the microphone closed (an open one lowers the volume); later sounds are lifted with a limiter on touch devices with audioSession. Lower voice threshold for quiet tablet microphones.
- Listen page shows one line about what the microphone did last time.
- Tested in Chromium with a simulated iPadOS 27 mute (v2.0 fails the same way, v2.1 records 3 of 3), mute during the turn, zeros, silence and a normal microphone; four sizes; no page errors. Not tested on a real iPad.

## 2027-01-01 · BabalyNotes v1.10 (both) · Arcade menu v2.54 · Claude
- Order Up: the empty gap is now the same width in every question. It used to match the length of the right answer.
- Checked every question in both games in headless Chromium at iPad size. Not tested on a real iPad.

## 2027-01-01 · BabalyNotes v1.9 (both) · Arcade menu v2.53 · Claude
- Answer choices are much bigger in every stage, and the zhuyin grows with them. Each row uses the largest size that fits. Long choices go on two lines. Speaking cards are bigger too.
- Checked every question in both games in headless Chromium at iPad size. Not tested on a real iPad.

## 2027-01-01 · BabalyNotes v1.8 (both) · Arcade menu v2.52 · Claude
- Writing Studio: every round starts with the child's own Chinese name. The first time it is traced over gray lines, after that written from memory. Show me and hints still work. It earns points, never dollars, and is not kept in the scores.
- The names are inside the locked lessons file. Never write them in this repo.
- Tested in headless Chromium with drawn strokes, both games. Not tested on a real iPad.

## 2026-12-31 · BabalyNotes v1.7 (both) · Arcade menu v2.48 · Claude
- Fixed zhuyin missing on the iPad for characters that need their second or third reading (photos from the parent). The font keeps those readings behind variation selectors, which the iPad dropped. `font/readings.woff2` now holds each of them as a character of its own.
- The lessons file is always checked for a newer copy, so an old saved copy cannot mix with a new version.
- Tested: all 1,289 readings drawn pixel for pixel like the font's own; every question in Chromium; sample screens in WebKitGTK. The fault itself did not show in WebKitGTK, so the fix still needs a look on the real iPad.

## 2027-01-01 · Card Duel v0.25 · Arcade menu v2.57 · Claude
- 家庭對戰: five stars win, and every Pokémon counts as one star, ex and V types too. No team limit. 原始數值對戰 still needs three.
- The choosing screen shows the opponent and, for each Pokémon, whether it hits harder, gets hit harder or resists, and how soon it can attack. The clues ask the same rules that work out the damage.
- `Rules.V` is 4: two tablets on different versions ask to be reopened and do not start a battle.

## 2027-01-01 · Card Duel v0.24 · Arcade menu v2.55 · Claude
- On a child's turn the panel lists only what can be said at that moment, each with its exact words and 注音. The narrator reads the list out before the microphone opens. A button shows the whole card.
- Nothing says a bare 請說 any more: the chip reads 我在聽, and the lesson brings its words back if they were closed.
- Numbers work as well as names: 一號 to 五號 for a Pokémon to choose, 招式一 to 招式四 for an attack. Digits from the speech service count too.
- Watching works when the second player joins late. The watching line closed for good after about 70 seconds without a battle.

## 2026-12-31 · Card Duel v0.23 · Arcade menu v2.51 · Claude
- The two players are shown and called by their Chinese first names in Card Duel only.
- Card Duel lets go of the microphone at once when the page is left for another app or tab, and listens again on return.
- The voice test passed on both real iPads (iPadOS 27.3.1): all five ways of listening work.

## 2026-12-31 · Card Duel v0.22 · Arcade menu v2.50 · Claude
- Whose turn it is: a big 換你了！ with a chime and a glowing panel; on the other tablet a dim screen, a waiting sign with the other child's name and Pokémon, the own team as pictures, and nothing to press.
- A press at the wrong time gets a gentle shake and 還沒換你. A 你 mark sits on the child's own Pokémon and name, and a small label says whose tablet it is.
- Held upright, the name boxes no longer cover a Pokémon's name and HP.

## 2026-12-31 · Card Duel v0.21 · Arcade menu v2.49 · Claude
- Listening on iPadOS 27: on a real iPad words arrive but a session never ends by itself. The game no longer waits for that. One session stays open and only its new words count; if that brings nothing, it moves to the next of five ways by itself.
- The voice test tries all five ways, never waits for an end, and keeps the first that works on that iPad.
- iPads ignore the browser's voice until it first speaks inside a tap; the first tap now does that, so spoken instructions play without a recording too.
- More forgiving: after pressing, the first try takes a rough match and the second takes any words (結束回合 stays stricter). Tapping works after two misses.
- Where listening fails, the chip shows a short code to photograph.

## 2026-12-31 · Card Duel v0.20 · Arcade menu v2.47 · Claude
- Copying cards and recordings from the Mac failed on a real iPad (waiting screen, then nothing). The copy no longer opens the store page in a second tab that has to answer the game many times. The store page opens in the same tab, gets everything ready while it is in front, and one press opens the game and hands over one parcel.
- When it fails the game says so in plain words with a short code (C1 pages not connected, C2 no answer, C3 tab closed, C4 could not save, C5 wrong file) and offers a file instead.

## 2026-12-31 · Card Duel v0.19 · Arcade menu v2.46 · Claude
- New ending, the same on both tablets and the watching screen: all ten Pokémon stand on their own sides, the knocked-out ones get up, and one by one they turn back into their cards. The winner's last fighter is last, bigger and glowing. 冠軍誕生！ and confetti on the winner's side, 打得好！精彩的對戰！ on the other. It can be skipped; the cards stay until the next battle.
- The child who makes the room can choose the battle's background. Every battle starts at 隨機 (random). The opening tells everyone which one it is.
- Two new sounds, made for this game: a card flip and a glow.

## 2026-12-31 · Card Duel for Nora and Lucas · Arcade menu v2.45 · Claude
- Card Duel (still v0.18) is on Nora's and Lucas's pages, beside Card Pack Opener, and stays under Tester. Milo's page is unchanged.
- It does not load tracker.js, so it records no play time or answers, and it never touches tokens, the wallet or a collection.

## 2026-12-30 · Card Duel v0.18 (Tester) · Arcade menu v2.44 · Claude
- An eleventh battlefield, 星光體育場: a night stadium, original art supplied by Aron. The Pokémon stand on its two platforms. It is picked at random like the others.
- The two stadium fields (星光體育場 and 冠軍殿堂) now play the stadium music.
- On short screens the turn sign stands beside the player's name, so it no longer covers the Pokémon's name.

## 2026-12-30 · Card Duel v0.17 (Tester) · Arcade menu v2.43 · Claude
- House rule in the family mode: a Pokémon whose HP depends on its energy is never knocked out by using that energy up (attacking, or paying to switch out). It stays with 10 HP, shown on the field and in the panel. The extra HP is still lost, and the damage left out comes back when the HP does, so nothing is healed.
- Fixed: 加油 (v0.16) also appeared in 原始數值對戰. It is in 家庭對戰 only.

## 2026-12-30 · Card Duel v0.16 (Tester) · Arcade menu v2.42 · Claude
- 加油 (family mode only, marked as a house rule): once a battle a child says 加油 and this turn's attack does +20, on top of a weakness hit. It is spent when accepted, also when the attack does no damage or the turn just ends. It can only be said once an attack that does damage is ready; until then the button says why.
- Weakness mark beside the damage before an attack (弱點 +20 in the family mode, the card's own ×2 or +N in the other), and large when it lands.
- Two tablets with different battle rules no longer start a battle: each says which one to open again.

## 2026-12-30 · Card Duel v0.15 (Tester) · Arcade menu v2.41 · Claude
- One 🔊 聲音 button in the battle replaces 音樂 and 提示. Its panel sets music, narrator and effects in five steps from off to loud, and the spoken instructions on or off. Kept on each tablet; music or instructions already turned off stay off.
- All levels are WebAudio gains, because iPadOS ignores the volume of plain audio elements. The music stays low while the game listens or someone speaks, however loud it is set. A narrator at 0 still takes its time, so the turn order does not change.
- While the panel is open the game does not listen; the question on the screen waits.

## 2026-12-30 · Card Duel v0.14 (Tester) · Arcade menu v2.40 · Claude
- The card page shows an update button (取得注音 / 有注音了) while a tablet's saved cards have no zhuyin yet. Before, a tablet with its own binder and the voices had no button to fetch it.

## 2026-12-30 · Card Duel v0.13 (Tester) · Arcade menu v2.39 · Claude
- New button 提示：開/關 between the music and leaving: turns off only the spoken instructions (請說…, the lesson's lines, "say it again"). They stay on the screen, and the narrator still calls Pokémon and attacks. Each tablet keeps its own setting. 再聽一次 still speaks when pressed. Listening does not depend on it: the short sound before each session on iPadOS 27 is separate.
- Correction to v0.12: on the simulated iPadOS 27, voice did not come back during the same visit after a failed microphone start (the test for it had not played the lesson). Now the page restarts by itself when such a lesson ends, and the next lesson works by voice. During a battle, tapping works; reopening the page keeps the battle.
- Zhuyin to the right of each character, tone mark beside it, on the words the children say: the commands, attacks, Pokémon on the bench, and the large word to say. The readings of names come with the card data from the Mac (`zy`), never in this repository. A name without a known reading shows no zhuyin.

## 2026-12-30 · Card Duel v0.12 (Tester) · Arcade menu v2.38 · Claude
- Voice: when the microphone does not start (seen once on a real iPad, fine 24 minutes later), a tap works at once, and each new turn tries the microphone again by itself. Nothing is remembered against the device. A sound or phrase that never finishes can no longer hold voice up.
- Voice: near sounds are accepted (a real iPad heard 衝難 for 充能): vowels one step apart, or the same sound with more or less breath. A guess must be well ahead of the next best. Checked against every attack name in both Top 100s.
- Fixed: an answer to a question (coins, a choice) played from the timer was fingerprinted before it took effect, so two tablets could disagree and one attack could be lost. Proven by forcing that timing: 2 of 4 battles before, 0 of 4 after.
- Energy icons are twice as big; more than fit side by side overlap like coins. In landscape the narrator's and the lesson's words moved to the bottom left, off the left Pokémon's name, HP and energy.

## 2026-12-30 · Card Duel v0.11 (Tester) · Arcade menu v2.37 · Claude
- A Pokémon now comes out of its card: the card flies in and flips, glows in its type color, the character grows out of the artwork as the narrator calls it, and the card breaks into sparkles (2.2 s the first time, about half a second when it returns). A card without a character lands and glows. The opening title is 2 s shorter to make room.
- Energy is shown as large icons under each HP bar, on both sides: a new one pops in, used ones shrink away, an empty ring means none.
- Checked: whole battles by voice and by tapping, original mode on a small screen, watching, the lesson, narrator overlaps, simulated iPadOS 27.

## 2026-12-30 · Card Duel v0.10 (Tester) · Arcade menu v2.36 · Claude
- Voice on iPadOS 27 (WebKit bug 321436): on iPad/iPhone from version 27, no listening session is cut any more, a short phrase comes before each one, and the device voice waits until the last session has ended. After one silent try the button to tap is shown at once.
- Voice is now tried from the Home Screen icon too; tapping takes over if it fails.
- New voice test (🎤 測試 at the top of the first screen, or `?ear=1`): seven short tries, a result code to send, and the best way is kept on that iPad. Checked only against a simulated iPadOS 27.

## 2026-12-30 · Card Duel v0.9 (Tester) · Arcade menu v2.35 · Claude
- New 教學 button on the card page: a lesson of about a minute for one child on one iPad, against a coach. Every step is spoken (charge, end turn, switch, a name, an attack); tapping stays as the backup after three misses or without a microphone.
- It plays with three of the child's own cards and only reads the binder and the team.

## 2026-12-30 · Card Duel v0.8 (Tester) · Arcade menu v2.34 · Claude
- The page behind the game is never taller than the screen (it was 356 px at 750x340).
- The arcade's Playwright check starts the full Chromium instead of the cut-down headless one, which crashed on the speech check.

## 2026-12-30 · Card Duel v0.7 (Tester) · Arcade menu v2.33 · Claude
- Plays the family's recorded narrator lines once a tablet has copied them from the Mac (they are never in this repo). Lines never overlap, a general line is not said twice running, and the microphone stays closed while a line plays.
- An attack waits just long enough for its hit to land as its call ends. "Your turn" is said by the tablet of the child it is for.
- The copy button says when new voices are waiting; a tablet with real saved binders gets its own button for the voices.

## 2026-12-30 · Card Duel v0.6 (Tester) · Arcade menu v2.32 · Claude
- Copying the Top 100 from the Mac is one press now: Card Duel opens the store page, which hands the list over and closes itself. The Mac refreshes the lists by itself after a kid changes theirs.
- A copied Top 100 shows when it was copied, with an update button, under the binder page. A binder saved on the tablet itself shows neither and still comes first.
- Tested in Chrome with simulated tablets at 1180x820, 820x1180, 393x660 and 750x340: copy, a changed list, a whole battle. Not tested on real iPads.

## 2026-12-30 · Card Duel v0.5 (Tester) · Arcade menu v2.31 · Claude
- A browser without a saved Top 100 (Safari, when the binder was saved from the Home Screen icon) can copy one from the parent's Mac on the home Wi-Fi. The copy lives in Card Duel's own storage (`card-duel-v1`); the saved binder is only read, and always comes first when there is one.
- Ready for recorded narrator lines (`clips.js`): when the Mac has handed them over, they play instead of the device's voice, with a caption. None are in this repo, and none exist yet.
- Tested in Chrome with simulated tablets at 1180x820, 820x1180 and 393x660: copy, then a whole battle. Not tested on real iPads.

## 2026-12-30 · Card Duel v0.4 (Tester) · Arcade menu v2.30 · Claude
- A third screen can watch: open Card Duel, press 👀 觀戰 and type the battle's four digits (or `?watch=1234`). It shows the battle live and large with captions, has a mute and a full-screen button, and nothing on it can change the battle.
- It can join late, leave, or reload; the battle does not notice. It uses a second, separate link (`watch.js`). It never talks or listens.
- A tablet without a saved binder now says to open the game from the usual icon: an iPad keeps Home Screen and Safari data apart.
- A moving character that has not arrived is shown as its card instead of a black square.
- Tested in Chrome with two simulated tablets and one watching screen at 1920x1080: whole battles over a direct and a relayed link, one at normal speed, with reloads, a late return and a second battle. Not tested on real iPads or a real TV.

## 2026-12-30 · Card Duel v0.3 (Tester) · Arcade menu v2.29 · Claude
- Every battle action can be said: 充能, 換人 and a name, the attack's name, 特性, 結束回合. A press shows the words large and says them; saying them does it. After three misses, or where the browser cannot listen, a press does it.
- Only the tablet whose turn it is listens, and only after both tablets have stopped talking. Words are compared by sound (`talk.js`).
- The browser's own speech recognition is used, as in Voice Blaster. On an iPad it needs a Safari tab, not the Home Screen app, and what is said is probably sent to Apple to be recognized.
- Tested with a stand-in microphone in Chrome, whole battles at 1194x834, 1180x820, 1024x768, 820x1180, 750x340 and 393x660, and without a microphone. Not tested with real voices or on real iPads.

## 2026-12-30 · Card Duel v0.2 (Tester) · Arcade menu v2.28 · Claude
- Picking a team: five places in the top bar show the picked cards and the empty places; tap one to see that card large. The first is marked 先鋒.
- Battle: each kid's name and knock-out stars sit on their own side, and the side whose turn it is lights up. Music and leaving are in the top middle. The battle panel's words are bigger.
- Tested with two simulated tablets in Chrome at 1180x820, 820x1180, 1024x768, 750x340 and 393x660: 30 whole battles, with a reload and a rematch in each. Not tested on real iPads.

## 2026-12-30 · Card Duel v0.1 (new, Tester) · Arcade menu v2.27 · Claude
- New game `games/card-duel/`: two tablets battle each other, joined by a four-digit number. Each kid picks five cards from the Top 100 saved on that tablet: a 3x3 binder page on one half, the tapped card large on the other half with a button to pick it or take it out.
- Two rule sets: 家庭對戰 and 原始數值對戰. Both tablets play the same battle; a reload or a dropped link comes back to it.
- Battle numbers, effect rules and moving characters come from the parent's Mac, straight to the tablet. None of them, and no card names, texts, pictures or card lists, are in this repo.
- Tested with two simulated tablets in Chrome at 1280x800, 1180x820, 1024x768, 820x1180, 393x660 and 750x340: whole battles, reload, rematch, direct and relayed link. Not tested on real iPads.

## 2026-12-29 · Card Pack Opener v1.8 · ChatGPT
- Added an online card battle link and five-card selection mode to the saved offline Top 100 binder; read-only handoff to the battle game with explicit selection. No collection or balance changes. Full Mac-local binder integration remains separate.

Format: `YYYY-MM-DD | AI | game (folder) | version | what changed | tested how`
Entries before 2026-12-08 are a rough reconstruction from Claude chat summaries; the current versions are in GAMES.md and the exact history is in `git log`.

## 2026-12-28 · Shared rules (docs only) · Claude
- RULES.md: removed the second-AI test pass and the pasted starter prompt, which the parent had already dropped. AIs run their own tests, and new chats start from HANDOFF.md.
- No game or menu changes.

## 2026-12-28 · BabalyNotes v1.6 (both) · Arcade menu v2.26 · Claude
- New Preview before class: meet up to 10 words, hear 3 sentences, make one guess. Next appears only after a card has been read aloud. No scores.
- A new lesson is a Preview until its class day ends, then its questions join the six stages by themselves, newest class first. A lesson added late goes straight to the stages.
- Finishing a preview pays $25: each lesson once, one paid preview a day. Review pay is unchanged.
- The stage map shows minutes played today out of 30. It never stops the game.
- Tested in headless Chromium with sample lessons and a moving clock. Not tested on a real iPad. No new lessons are loaded yet, so the Preview button does not show.

## 2026-12-27 · Capybara Blossom Forest v1.23 · Arcade menu v2.25 · Claude
- While two play, the 一起玩 button becomes the friend's face (找朋友 Find): one tap brings you next to them, from any place. The friend hears a chime and is told you are coming.
- An arrow in the friend's color circles your capybara and points to them when they are far; a name flag stands over a far friend. If the friend is in the cave, the arrow points to its entrance.
- If both tap at once, one of them waits, so they do not swap places.
- Hide and seek: button, arrow and flag are off, and the map no longer shows where the hider is.
- Leaving a two-player game is now behind the map: 地圖, then 一起玩 Together.

## 2026-12-28 · BabalyNotes v1.5 (both) · Arcade menu v2.24 · Claude
- Zhuyin beside every Chinese character on every screen: stage names, buttons, pictures, pop-ups, password screen, voice chooser. New shared `zhuyin.js` marks any Chinese that a screen forgot to mark.
- The zhuyin font (Bpmf Huninn, SIL OFL) now lives in `games/babalynotes/font/` instead of being fetched from Google, so zhuyin also shows offline. Two characters the font does not have are set by hand.
- The explanation is read aloud when a question is finished, right or wrong, after the sound effect. Nothing is read after a first miss. Next, Back or leaving stops it.
- Tested in headless Chromium: every question of both games checked for characters without zhuyin and for text running over; speech order, Mandarin only, recording and money rules replayed. Not tested on a real iPad.

## 2026-12-27 · Arcade menu v2.23 (offline helper) · Claude
- Fixed the GitHub Pages "Rate limit exceeded" block the parent hit on iPad and Mac. `sw.js` used to download all ~2,700 offline files at once on every device whenever its version line changed (it was changed that day), and the menu's progress check polled `offline-files.json` every 2.5 s forever because it read the old cache name `ka-offline-v1`.
- `sw.js` now saves 4 files at a time with a short pause, waits and retries on 429/503, downloads only files that are missing or changed (`offline-hashes.json`, written by `tools/build-offline-list.py` and the stamp workflow), and never re-downloads everything for a small edit. The menu progress check reads the right cache, polls every 5 s at most 60 times, and nudges the helper to finish.
- Tested with a mock service worker (60 files, forced 429s): max 4 parallel, retries worked, second run 0 downloads, one changed file = 1 download, an old cache with no hash memory = 0 downloads. Not tested on a real iPad.

## 2026-12-27 · BabalyNotes v1.4 (both) · Arcade menu v2.22 · Claude
- Sentence Train: the train now drives the way its engine faces.
- Every question reads itself aloud in Mandarin when it appears, inside the tap that opens it; Listen repeats it. It never says the answer: the gap stays a gap, and the train's words are read in the mixed order. Silent while recording.
- Speaking recordings can run 45 seconds (was 30).
- Tested headless in both games, including every reading, science and train question for spoken answers. Not tested: a real iPad.

## 2026-12-27 · All games: Mandarin only (voice.js) · Arcade menu v2.21 · Claude
- voice.js now hides Cantonese voices (zh-HK, zh-MO, yue) from every game and never speaks one, even if it was saved on the device. Taiwan first, then any other Mandarin voice. With no Mandarin voice, Chinese stays silent, a note says how to add one, and the game carries on.
- Story Maker Classic v1.15 and Christmas Family Party v2.2 now load voice.js; before, they chose voices themselves.
- bilingual.js: fixed an endless loop (frozen page) when new text had a character with no zhuyin in the game's table. Times Tables uses it.
- sw.js: touched so devices save the new files for offline play.
- New tools/mandarin-check.mjs opens every page that speaks with fake voices. All 50 pages passed. Recorded Chinese clips were run through a speech recognizer (SenseVoice): no Cantonese narration found.
- Not tested: a real iPad.

## 2026-12-27 · BabalyNotes v1.3 (both) · Arcade menu v2.20 · Claude
- Reads in Mandarin only: never a Cantonese voice, even one saved by another game. Taiwan first, then mainland. With no Mandarin voice it stays silent and says how to add one. New 🗣 Voice button on the start screen.
- Tested headless with five fake voice lists, both games.

## 2026-12-27 · BabalyNotes v1.2 (both) · Arcade menu v2.19 · Claude
- Speaking: the child records three topics (listen back, redo), then fetches a grown-up, who passes a math gate, plays each one and gives 1 to 3 points. The boss's spoken sentence joins the same list. Unscored recordings wait on the home screen.
- Recordings stay in the browser on that device (IndexedDB), are deleted once scored and are never uploaded. Without a microphone the child can still finish.
- Tested headless with a fake microphone and with the microphone refused, both games. Not tested: a real iPad microphone.

## 2026-12-27 · BabalyNotes v1.1 (both) · Claude
- The password screen no longer leaves a taller empty page behind it (found by the arcade QA run).

## 2026-12-27 · Nora's BabalyNotes v1.0, Lucas's BabalyNotes v1.0 (new) · Arcade menu v2.17 · Claude
- Two review games, one in each child's own profile (games/babalynotes-nora/, games/babalynotes-lucas/; shared code in games/babalynotes/). Six stages: reading words, writing characters, building sentences, science, speaking, and a boss with missed questions.
- The lessons are encrypted; a parent types a password once per device. See games/babalynotes/README.md before touching anything.
- $1 only for a right first answer, once per question. Questions do not repeat until a stage has run out.
- Tested headless: wrong and right password, every stage, the money and no-repeat rules, reload without the stroke server, layouts at MacBook, iPad and phone sizes. Not tested: a real iPad (finger writing, voice, Home Screen app).

## 2026-12-27 · Card-pack dollars for first tries only · tracker.js `first-try-pay-4` · Arcade menu v2.18 · Doodle Dash v1.3 (separate repo) · Claude
- `KA.answer` adds $1 only when the question was right on the first try. Lumi's half pay for a second try is gone; its speed gate is unchanged. Money already saved is not touched.
- Some games ask a missed question again and call it try 1 (Times Tables, Spelling Bees). The tracker now remembers missed questions for the visit (sessionStorage `ka-missed-v1`), so the comeback is unpaid once. Pitch Smarts, Card Quest and Dino World are left out of that memory because one label there covers many questions; their own try numbers are right.
- Doodle Dash never sent a try number. It now counts the player's wrong guesses in the turn.
- Tested: Node checks of old and new tracker; real pages in headless Chrome (Kangaroo Quest, Zhuyin Spell-It, Spelling Bees, Time Expert, Pitch Smarts, Times Tables, Lumi; Doodle Dash with two players). Other games checked by reading their code. Not tested: real iPads.

## 2026-12-26 · Nora's Dance Studio v1.2 · Claude
- YouTube is gone from the whole game. The 3D trainer shows everything: she performs each part and each move with the whole stage, then dances larger than the camera picture. Smoother movement between poses.
- Real songs come from the family's own files, picked on the song screen and kept only in that browser (IndexedDB). The game finds the tempo and beat itself; "Fix the beat" is the backup. Without a file the studio beat plays.
- Picking a song plays about 12 seconds of it while the trainer dances along.
- Tested headless: made-up song files with known tempo and start (found within 0.02 s), simulated dancers with, without and with a broken file, starting a lesson during the preview, layouts at five sizes. Not tested: a bought song file, sound, a real child or TV.

## 2026-12-26 · Nora's Dance Studio v1.1 · Claude
- Lessons are now parts of 2 or 3 moves: learn each move, then dance just those moves to the real song (YouTube at 0.75x, then full speed) before the next part. Each part dances to its own spot in the song.
- All together also uses the real song at 0.75x, and the coach now calls the moves out, as she promised. The beat tap moved to the first lesson of each song.
- Pausing or a loading video now holds the dance, and if the video fails or does not start within a minute the lesson goes on with studio music.
- Stars from single-move lessons in v1.0 no longer count; steps are now parts, all together and Showtime.
- Tested headless with simulated dancers and a stand-in YouTube player (parts, paused, blocked and never-starting video) and layouts at five sizes. Not tested: the real YouTube player, sound, a real child or TV.

## 2026-12-26 · Nora's Dance Studio v1.0 (new, Tester) · Arcade menu v2.16 · Claude
- New camera dance game in games/lab/dance-studio/: a 3D coach teaches 15 moves for Lush Life, APT. and Shivers, and the webcam checks each pose. Per song: move lessons, all together, then Showtime with the YouTube video.
- One pose table (js/data.js) drives both the coach and the camera check. The picture delay to the TV is learned while dancing.
- Tested headless: simulated dancers (right, sloppy, wrong side, still, 900 ms late), one full routine through the real body tracker, camera refused, all screens at MacBook, iPad, phone both ways and 1920x1080. Not tested: a real child, camera or TV, sound, and the real YouTube player.

## 2026-12-26 · Capybara Blossom Forest v1.22 · Arcade menu v2.15 · Claude
- Try-out only: adding ?look=real to the address turns on a more real look (grass, bark, wood grain, stone, moving pond water with a muddy shore, shade where things touch the ground, stronger sun). Without it the game looks and draws as before.
- No downloads: one small noise picture and one ground-shade picture are made at start (src/js/099-real.js).

## 2026-12-26 · Arcade menu v2.14 + parent dashboard · Sign out all devices · Claude
- New shared `session.js`: every device compares its own sign-out time with the one kept by the Apps Script (on load, on return to the page, every minute). When the server's is newer it drops the saved code hash, relocks other kids' profiles and closes an open dashboard. A signed-out iPad keeps its owner and checks the next code online once, then works offline again.
- Dashboard has a "Sign out all devices" button (two taps). Changing the code in the Apps Script and deploying also signs everyone out.
- `tools/weekly-report/Code.gs` has new `session`, `check` and `signout` views; it must be pasted and deployed as a new version on the same link before the button works. The real code is never in this repo: the value in Code.gs is a placeholder, so never paste it over the live one.
- Tested headless with a mocked server (sign-out, wrong code, old code refused, button at four sizes) and the Google-side logic in Node. Not tested: real iPads.

## 2026-12-26 · Spell Battle v5.35 · TV Party v4.18 · sharper camera on the TV · Claude
- New shared `camera.js` (window.KACam). It opens 640x480 (known full view), then tries 1440x1080 and 1280x960 and keeps a sharper mode only if the picture shows the same full view (no cropped knees). The choice is remembered on the device. If the page stays under 22 fps for 5 seconds it steps down one level.
- Body tracking still gets a 640x480 copy, so a sharper picture does not slow tracking or TV Party's masks. TV Party cut-outs are drawn at 960x720. The camera size shows beside the fps (Spell Battle) and in the camera status line (TV Party).
- Fixed an older bug: on a sideways phone the Spell Battle menu stayed on top of the game.
- Spell Battle is now split: edit `src/`, run `build.py`.
- Tested headless with simulated cameras (`tools/camera-test/test.py`): full view, cropped, low only, dark, portrait, slow computer, leaving mid-start; both games at four sizes, no page errors, no scrolling. Not tested: the real MacBook camera (it did not answer from Chrome that day), Chromecast, a real TV.

## 2026-12-26 · Whole arcade · Playwright QA: Safari engine, iPad portrait, automatic runs · Claude
- Every tested game now runs in Chromium and WebKit, at five sizes (iPad portrait added). Pushes to main that change a game test it automatically (max 6 games). QA requests can list several games. Fixed false failures: pulsing start buttons, throwing solve() hooks, rotate-device screens. No game or version changes.
- Tested: hosted run 52022249598 (Dino Zhuyin, 80/80 in each engine) and 52023226283 (6 games, 12 jobs, no failures). Local Chromium sweep of all 60 games: 21 have real findings, listed in OPEN_ITEMS.md.

## 2026-12-26 · Voice Blaster v2.6 · Arcade menu v2.13 · Claude
- Treasure boxes can hold a new cannon: 11 to find (water gun, banana, bubble, pizza, snowball, rocket, soccer, chick, smelly sock, rainbow, poop). Each has its own picture, flying things, splash and sound, and a spoken Chinese name with zhuyin. All cannons are equally strong; score, timers and monster health do not change.
- Found cannons stay with that kid. Switch at any moment with the round button beside the cannon (or the G key), or on the new 大砲 page from the map. The first run with no extra cannon always has one box with a cannon; later about 3 runs in 4 do. One of the three boxes is still empty or a chest monster.
- Headless Chrome: Levels 1, 2, 3, 4, 7, 8 and 10 played to the end while switching cannons every moment; all 11 shots looked at frame by frame; map, cannon page, switching and finding fit at all four sizes; no page errors. Not tested: real iPhone, sounds by ear.
## 2026-12-26 · Dino Zhuyin Eggs v2.0 · Claude
- All 37 symbols (was 10) in 8 lands, one map page per land, 27 new baby dinosaurs. Existing progress is kept; Milo continues at the first unfinished stop.
- Seven new games, rotated by egg so lessons differ: flashlight, puzzle, lily-pad jump, fishing, slingshot, two houses, magic soup (blending). Trains now join up to three sounds. The parrot step rotates with robot, monkey, bear and alien voices (still on the device only).
- Six tone stops (ride the tone hill, hear the tone, put the tone mark on the word) and eight stories, each written only with symbols learned by then.
- `TRAINS`/`train` data replaced by `LANDS[i].blend`; new files `more.js` (games) and `story.js`. Lessons have 7 steps; `__test.go(sym, 7)` still opens hatch.
- Tested in headless Chromium: three full plays of every egg, tone stop, blend and story (295 activities each, sizes rotated over 393x660, 750x340, 1180x820, 1280x800) with an automatic solver and the real next buttons, no page errors, no scrolling, no stalls; the new games also played with a real mouse following the ghost hand, choice games with wrong answers, the friend voices with a simulated microphone, all 45 story pages checked for text fit.

## 2026-12-26 · Dino Zhuyin Eggs v1.10 · ChatGPT
- Opening 去孵蛋 button no longer awaits an audio promise, which could remain pending for 14 seconds. Explicit navigation synchronously opens map and cancels obsolete narration via wipe; duplicate taps ignored. Shortened intro prompt. Added deterministic hung-narration latency regression to Dino's hosted Playwright scenario. JS syntax and mocked synchronous navigation across four sizes passed; hosted run pending.

## 2026-12-26 · Whole arcade · Automated Playwright QA · ChatGPT
- Added GitHub Actions on Ubuntu 24.04 with pinned Playwright/Chromium, four required viewport sizes, isolated tester, asset/JS checks, screenshots and Markdown/JSON reports. Disposable QA request branches enable AI-triggered tests and retrieval with no Terminal/report upload.
- Dino Zhuyin v1.8 dedicated interaction regression (intro drag, rapid replay and map, first egg, hatch gestures, reload persistence): hosted run 52006163527 passed all 60 checks. Generic games get smoke/supporting game hooks until custom scenarios are added. Physical iOS, listening, microphone and offline caching are outside current test scope. No gameplay/menu version changes or registry changes.


## 2026-12-26 · Dino Zhuyin Eggs v1.9 · ChatGPT
- Preserve v1.8 opening movement and robust stage-owned egg gesture. Hatch completes directly into one interactive celebration (no 2.6-second reward timer cutting voice). Cracks use immediate SFX, not competing speech. Prompt starts with concise instruction, not a preceding symbol clip. Result supports dragging/tapping the dinosaur in a bounded play space; symbol follows. No automatic departure; clear spoken and visual next-egg/train/home action, replay and gesture hint. Dino taps and tip taps do not interrupt active narration.
- Syntax + mocked gesture/scene tests at four stage sizes: four taps/swipes, exactly-once completion, movement, prompt continuity and next action passed. Physical iPhone and real sound still pending.

## 2026-12-26 · Dino Zhuyin Eggs v1.8 · ChatGPT
- Final hatch: a stable stage-owned pointer gesture with capture-loss/cancel/blur recovery and bounded artwork motion; drag horizontally or vertically, or tap the egg four times. Visible four-stage progress, retained on scene redraw, saved completion before reward; no motion sensor permission required. Opening: move the dinosaur by dragging/tapping the field; explicit egg-shaped Find eggs action and replay button. Removed forced intro auto-advance and timed SFX, use a single concise local TTS instruction and wait for it to settle before intentional next action.
- Syntax + VM simulated pointer tests passed for tap/shake, lost capture and exactly-once completion, intro movement and next waiting for narration. Physical iPhone touch, actual TTS timing/pronunciation and browser layouts still need testing. Existing manifest already includes all touched files; no new assets.
- Voice Blaster v2.5 Mac retest with playtester v1.1 passed every executed assertion: +2 correct, -1 wrong, rapid repeat earns no points, corrected guess earns no extra stars; 22 ms correct and 5 ms wrong score feedback; no browser errors. Real voice/audio/physical Safari not tested.

## 2026-12-26 · Local Arcade Playtester v1.1 · ChatGPT
- First real Mac Chrome run against Voice Blaster v2.5: 25 assertions passed, one gameplay sequence blocked, five manual-only items untested. All four initial layouts fit; HTTP loads 984–1238 ms with the runner's fixed 850 ms settle; no browser errors observed. Both Say-mode doors displayed. Correct-answer verification stopped before score change; source inspection identified the 200 ms post-prompt input guard as the likely reason.
- Runner now waits 260 ms after ready before normal answer input, including retries, and reports last observed state on assertion timeouts. Compile/self-test passed; second Mac run pending. Game unchanged.

## 2026-12-26 · Dino Zhuyin Eggs v1.7 · ChatGPT
- Tracing: continuous forward path projection, interpolation between sparse pointer events, coalesced touch samples where supported, frame-batched ink/dino and star updates, exact endpoint sampling, pointer capture/lift/cancel handling and visible smaller non-bouncing walker. Preserve stroke order and progress when briefly off the path. No audio or other activity changes.
- Tests: syntax; synthetic 19 stroke paths at three sample spacings, fast corner-by-corner events, off-guide/lift/resume/backward/endpoint-only and fast straight movements. Very large chords cutting across tight corners are not accepted as valid tracing. Browser and real iPhone unavailable.

## 2026-12-26 · Dino Zhuyin Eggs v1.6 · ChatGPT
- Cave word choices: automatically pronounce both shuffled choices in order and highlight each card for its recorded voice playback. Tap a card to replay it; speaker repeats the question and both choices. Dragging stays enabled; no extra waiting gate. Recording cancellation clears highlights. No asset or parrot changes.
- Tests: JS syntax and mocked Web Audio start/end, rapid replay coalescing and cancellation passed. Browser/iPhone listening and four viewport checks pending (Chromium binary absent on execution host).

## 2026-12-26 · Dino Zhuyin Eggs v1.5 · ChatGPT
- Audio: one cancellable owner for speech, pauses and recordings; identical rapid replay taps coalesce; no queued previous-round speech, and no idle voice reminders (visual gesture hints remain). Each next round starts fresh; feeding repeats only the current target and no longer says 我還要吃. Essential intro narration is not skipped by random screen taps; microphone is not opened during startup. Parrot retains both own-voice playbacks and the speaker restarts listening without waiting for its watchdog.
- Guided progression in the tester link as well as child play: next unfinished egg only, completed eggs replayable; explicit `?kid=tester&free=1` for unrestricted QA. Existing saved progress retained.
- Node syntax checks and focused VM audio/progression regressions passed with simulated speech/playback. Local Chromium binary missing; no device audio, layout, or complete browser regression on v1.5 verified. Generated the changed game-registry row from the current menu; existing offline manifest already includes all changed files and assets; CI rebuilds it from the full repo.

## 2026-12-26 · Voice Blaster v2.5 · ChatGPT
- Symbol enrollment checks the best match across all 37 symbols (not merely this level) with a provisional 0.5 score margin; a wrong/uncertain take stays on the same symbol. Confirm, re-record, previous, explicit skip and per-symbol review before save/play. Old v2.4 loosely accepted templates must be reviewed again; no audio upload or waveform storage.
- Say mode no longer silently becomes tap mode on 拼音 and later levels. Safari tab uses the existing word speech recognizer; Home Screen/unsupported browsers get an explicit explanation, copy Safari link, or tap this level without changing the global Say preference. Single-symbol recognition remains local. Uncertain single-syllable questions get a voice retry and then a choice, not forced taps or wrong grades.
- Tap choices ignore input while the prompt speaks and for a brief cooldown; wrong choice deducts up to 1 star, no hit points for a corrected guess that round, and mastery still records a second try. Voice uncertainty is not penalized. Monster approach is capped at 1.6 distance units/s (1.25 timed, 1.8 pushback) and slows nearer the camera; existing timer lengths unchanged.
- 鱷魚 uses a new versioned clip, rebuilt from original Audio-CMN human è/yú syllables with preserved onset/tails, matched level and a short join. Official reading ㄜˋ ㄩˊ confirmed. Old clip retained. QC measured duration/peak and confirmed falling then rising source pitch; not listened to by ear or verified as native Taiwan whole-word audio.
- Node syntax and mocked tests: wrong/low-margin enrollment, manual confirmation, back/retake/review, Safari Say vs Home Screen explicit choice, wrong-tap deduction and no hit reward, cooldown during narration. Registry generated from latest menu and actual game index snapshots. Headless browser could not start (missing Chromium executable); no physical iPhone, real speech/playback or four-view layout test.

## 2026-12-26 · Capybara Blossom Forest v1.21 · Arcade menu v2.12 · Claude
- With both children side by side, the new Treasure hunt button pushed away the hammer at the treehouse and one of the two baby jobs. A place's own buttons now come first (up to four), then Games, Treasure hunt and the rest.
- New test tools/capy-world-test/buttons.py: what two players are offered at seven places, and that the buttons fit at four sizes. The two-player tests were run again. Not tested: two real iPads, real touch, sound.

## 2026-12-26 · Capybara Blossom Forest v1.20 · Arcade menu v2.11 · Claude
- In the cave, 出去 Go out no longer disappears when an animal friend is close. Hide and seek can't start inside the cave.
- A player can't be left outside the world: leaving a room always returns to the last good place.
- New test tools/capy-world-test/mixed.py: friends following, a carried present, the baby, the map and a lost friend, in and out of the cave, direct and relayed. Everything else was run again with v1.18 and v1.19 in: treehouse, baby, gifts, treasure map, cave, market, old activities, joining, all screens. Not tested: two real iPads, real touch, sound.

## 2026-12-26 · Capybara Blossom Forest v1.19 · Arcade menu v2.10 · Claude
- 夜市 Night market, sixth two-player game: animal friends order 地瓜球 and bubble tea. Only the server sees the orders and has to say them; the cook makes them. They swap jobs after three customers; six served and both win a bag. No clock, and a wrong tray is sent back.
- 拍照 Photo booth, seventh: each child picks a pose, face and outfit, either picks one of six places, and one countdown takes the picture on both tablets. Pictures of capybaras only (no camera). The album is kept on each device, up to 200 pictures.
- Both stand in a new corner of the forest at (-13, 13), on the map. The album also opens for one player.
- tools/capy-duo-test/play.py market and photo with two simulated players at four sizes, the market once at relay speed; tools/capy-world-test/market.py for the corner. Not tested: two real iPads, real touch, sound.

## 2026-12-26 · Capybara Blossom Forest v1.18 · Arcade menu v2.9 · Claude
- 一起尋寶 Treasure hunt, for two: one tablet has the map with X marks, the other has picture clues (tap one to hear it). Both must stand on the X to dig. Two wrong digs, then the right spot lights up. The chest gives a treasure from the treasure book to both, plus treehouse materials. Roles swap each time; clues get harder after 2 and 5 hunts.
- 秘密洞穴 Secret cave at (-14, -14), on the map: both stand on the two stones to open it. Three doors inside: one sees the colors and the other steps on them, jump at the same time three times, hold the plate for each other. Then a chest.
- All of it is in games/lab/capy-forest/quest.js, through window.CapyForest.
- tools/capy-quest-test (hunt.js, cave.js, look.js) with two simulated players: whole hunt, whole cave direct and relayed, 1200 generated puzzles each with exactly one answer. Layout at four sizes. together.py, baby.py and gifts.py still pass. Not tested: two real iPads, real touch, sound.

## 2026-12-26 · Capybara Blossom Forest v1.17 · Arcade menu v2.8 · Claude
- 藏禮物 Hide a gift, a button on the map card: pick one of eight presents, carry it on the head, hide it anywhere in the forest. The other child is told, sees a 🎁 roughly on the map, and opens it by walking up to it, the same day or another day. The one who hid it hears when it was found. Three can wait at a time.
- Four presents are hats to keep and wear (the friend sees them too); the others are treats and treehouse materials.
- The treehouse and gift cards now cover the Zoom out button.
- tools/capy-world-test/gifts.py with two simulated players, direct and relayed: found together, found alone on another day, giver told, nothing opened twice. Layout at four sizes. Not tested: two real iPads, real touch, sound.

## 2026-12-26 · Capybara Blossom Forest v1.16 · Arcade menu v2.7 · Claude
- 寶寶 Baby, on the map: a cradle at (14.5, -14.5). One child feeds, the other rocks, and doing both at the same time finishes in one go. One child alone can do both jobs. After a nap the baby gets out and follows whoever is close; it can be cuddled.
- It grows one step for each day it is cared for, up to ten, shown on a measuring post. The days are in the shared save, so a day on either tablet counts and the same day counts once. A missed day costs nothing.
- tools/capy-world-test/baby.py with two simulated players, direct and relayed, with the clock moved to another day. Layout at three sizes. Not tested: two real iPads, real touch, sound.

## 2026-12-26 · Capybara Blossom Forest v1.15 · Arcade menu v2.6 · Claude
- 樹屋 Treehouse at (14.5, 14.5), on the map. Wood, flowers and lanterns lie around the forest; whatever either child finds goes into one shared pile. Twelve parts to build, four hammerings each, and both can hammer at once. Tap a finished part to change its color. Climb up, sit, and slide down, together or alone.
- A shared save, separate from each child's own save, which is not touched. Every tablet keeps a full copy; copies are combined on joining. One child can build alone and nothing is lost.
- `window.CapyForest`: plug-in points for games in their own files (buttons, messages, shared save, a separate room, map places).
- tools/capy-world-test/together.py with two simulated players, direct and relayed: old save kept, building alone, combining, the same part built twice is paid for once, damaged save restored from the other tablet. Layout at four sizes. Not tested: two real iPads, real touch, sound.

## 2026-12-26 · Capybara Blossom Forest v1.14 · Arcade menu v2.5 · Claude
- Fifth two-player game, 一起抓 Catch together: a giant runaway 地瓜球 that is faster than one capybara and is only caught when both players are beside it. It slows when they come from two sides and tires after a few seconds. Three catches, no clock, no losing; both win a bag.
- Runs in its own small meadow inside duo.js. Player 0's tablet moves the ball. Positions go about 7 times a second, 4 through the relay.
- tools/capy-duo-test/play.py chase, with two simulated players at four sizes and once at relay speed: one player alone can't catch it, both tablets agree, a tap moves the capybara, both get the prize, no page errors. Not tested: two real iPads, real touch, sound.

## 2026-12-26 · Voice Blaster v2.4 · Arcade menu v2.4 · Claude
- Levels 1 to 3 now hear spoken single symbols (ㄅㄆㄇㄈ) on the device: `sym.js` with a small open speech model and a 0.8 MB network trained for the 37 symbols. Before a level, the kid says each of its symbols once ("teach the cannon your voice"). Nothing is uploaded and no recording is kept, only a list of numbers per symbol in that kid's records. A symbol it is not sure about is asked once more, then becomes a tap question, never a wrong answer.
- Accuracy offline on 14 or fewer real adult speakers per level who were not used for training, choosing among the level's symbols, first guess, not taught: L1 90%, L2 91%, L3 83%. After one taught take: 95%, 93%, 90%. Same recordings with the pitch raised by a third to imitate children, taught: 93%, 87%, 81%. The game also accepts a close second guess: 97%, 96%, 95% (raised pitch 97%, 96%, 91%), and then a different symbol passes about 2 to 3% of the time.
- Whole levels played in headless Chrome with real recordings fed into the microphone: L1 (2 speakers), L2 (2) and L3 (1) finished, median 0.3 s after the clip; with one wrong symbol on purpose per monster, 6 of 7 were refused. Denied microphone, no microphone and missing model all lead to a message and tapping. All four sizes fit. Not tested: real children, iPhone or iPad microphone and speed.
- Separate from the ChatGPT Zhuyin Voice Lab in `tools/zhuyin-voice-lab/`, which is unchanged.

## 2026-12-26 · Dino Zhuyin Eggs v1.4 · Claude
- From an outside playtest of v1.2, checked against v1.3. Still true and fixed: a tap during narration could freeze a step for up to 9 s (dig 9.6 to 1.0 s); the parrot waited 29 s for a silent child (now 14 s, with a skip button) and forever on a blocked or unanswered microphone (now it continues without recording); the egg-catching game won itself with a still basket.
- Volcano fills in 2.6 s and keeps its progress when he lets go. The speaker button restarts the turn while the parrot listens.
- Headless Chromium, simulated voice delays and microphone: each stall before and after, three eggs and both trains to the end, layout at four sizes; no page errors. Not tested: a real iPhone.

## 2026-12-25 · Voice Blaster research tool: Zhuyin Voice Lab v0.1 · ChatGPT
- Separate parent-supervised test tool at `tools/zhuyin-voice-lab/`; no edits to Voice Blaster v2.3, the menu, or children's profiles. Record 3–5 Taiwan classroom pronunciations per symbol, freeze templates, verify expected sounds with MFCC-like features and constrained DTW plus an impostor margin. Uncertain/late responses are retries or tap, never wrong grades.
- Raw PCM is transient; no child voice upload, tracker, remote speech API, or external dependency. Optional local-only feature save and CSV of pseudonymous evaluation results. Scoped static offline cache; real iOS offline test pending.
- Code parsed in Node; synthetic identity/different-frequency/silence checks passed (compare-only example about 208 ms for 185 synthetic templates on execution host, not iPhone or speech accuracy). No independent child speakers available. No measured recognition accuracy, false accepts/rejects, or human confusion pairs.
- Live v2.3 audio audit: downloaded/decoded 135 distinct clips (37 symbols, 16 standalone third tones, 82 connected words containing third tones). All 16 standalone third tones had heuristic dip-rise pitch patterns. ㄐ/ㄑ/ㄒ high-band energy fraction lower than MOE references; no audible quality verdict; connected-word tone sandhi not individually segmented. CSV and protocol in tool folder.
- Not tested: real iPhone Safari microphone, Home Screen, actual pronunciation, iOS latency, offline cold launch, listening quality. Keep live single-symbol levels tap-only until held-out evaluation passes.

## 2026-12-26 · Card Quest v1.3 · Arcade menu v2.3 · Claude
- Duo battle joining: it sent 0.peerjs.com the same message format that made that service hang up on real iPads in the forest game. It now uses the forest game's joiner (`src/js/28b-duo-net.js`, a copy of `games/lab/capy-forest/net.js` with its own room names): three public MQTT brokers and PeerJS at once, encrypted, one letter per service on screen.
- A dropped link no longer ends the battle: both devices rejoin by themselves for about a minute and carry on from the same move.
- No scrolling on the duo screens at all four sizes; the card picker has pages.
- Headless with local stand-ins (`tools/card-quest-test/`): old version fails to join on a strict PeerJS, new one plays full battles to the prize direct, by PeerJS, relayed, and with the link cut mid-battle; leaving and no-internet messages; no page errors. Not tested: the real services, two real iPads, touch, sound.

## 2026-12-26 · Capybara Blossom Forest v1.13 · Arcade menu v2.2 · Claude
- Accidental zoom: a touch whose end was lost stayed in the list, so every later one-finger drag zoomed the camera. Fixed. A resting palm no longer counts as a pinch. Page zoom (pinch, double tap) is blocked.
- 縮小 Zoom out button appears only while zoomed in (camera, View button or page zoom). If Safari keeps the page zoomed, the game shrinks itself to fit the visible part.
- 10 buttons instead of 6: nine actions and Change. Old picks are kept.
- Two real iPads joined with v1.12 (reported by the parent).
- Headless: four sizes, camera pinch, lost touch, forced page zoom; no page errors. Not tested: real Safari page zoom.

## 2026-12-26 · Voice Blaster v2.3 · Arcade menu v2.1 · Claude
- Words are now human recordings (`art/w-*.mp3`, Audio-CMN) instead of the device voice, whose third tone fell like a fourth. ㄐㄑㄒ use the same speakers, because the old clips hissed through the vowel. Fixed two wrong readings: 羊 (ㄧㄤˊ) and 東南西北 (ㄋㄢˊ).
- Faster: the second try opens after about 0.4 s (was 1.2 s or more), speech that stops changing counts as finished, a silent recognizer is restarted, the announcer is cut off instead of waited for, shorter walks, and a coarser picture on slow devices.
- Treasure boxes ask 要打開嗎？ (打開 or 不要, tapped or spoken) and hold a treasure, coins, nothing, or a chest monster that eats 2 stars. It rattles, and walking away from it earns 2 stars. The gift from the sky can be empty.
- Headless Chrome, sped up, fake recognizer: Levels 1, 2, 4, 5, 6, 8, 9, 10 played to the end; microphone never on while the announcer talks; all four box contents, opened and refused; all four sizes fit; every word has a clip; the pitch of every word ending in a third tone was measured to rise. Not tested: real iPhone delay, real speech, sound by ear.

## 2026-12-26 · Dino Zhuyin Eggs v1.3 · Claude
- Parent played v1.2 from a Home Screen icon: "not smooth, many weird delays and pauses". The next turn waited for spoken sentences to finish. Now the reward sound plays at once and the next turn is on screen about 0.7 s later (was 2.4 to 4.8 s); trains 3.3 to 4.1 s (was about 7).
- Fewer and shorter spoken sentences; all recordings load at the start; things move with `translate` only; no animated shadows. The parrot step opens the microphone once instead of once per turn.
- Tested: three eggs and both trains start to finish in headless Chromium with simulated phone voice delays and a fake microphone, one with the processor slowed 4x; layout at four sizes; no page errors. Not tested: a real iPhone, or parrot volume while the microphone is open.

## 2026-12-26 · Capybara Blossom Forest v1.12 · Arcade menu v2.0 · Claude
- Joining failed on two real iPads. The log from a real iPad shows 0.peerjs.com closing (code 1000) every joining player right after our first setup message. That service now only gets messages in the PeerJS library's own format and is a last resort.
- Joining now tries three public MQTT brokers at once (Eclipse, EMQX, HiveMQ). Setup messages and relayed game messages on them are encrypted with one-time keys. The box shows a line like "A✗1006 B✓ C✓ D✓", one letter per service.
- tools/capy-duo-test/real-link.html tests each service alone and all together.
- Card Quest's duo battle uses the old message format with the same service, so it probably fails the same way. Not changed.
- Headless with local copies of the services: each blocked in turn, all blocked, hanging, relay, dropped link and rejoin; no page errors. Not tested: the real brokers, two real iPads.

## 2026-12-26 · Capybara Blossom Forest v1.11 · Arcade menu v1.99 · Claude
- From an outside playtest. Joining: one refused or dropped connection to the public PeerJS service used to end it with "Could not connect". Now four tries, the host keeps its number, and a missing or failing WebRTC goes to the relay. Messages say which of 3 steps failed, with Try again.
- Map: a tap takes you straight there (was a long walk that was slow on slow devices and gave up after 14 s). Same for Go to my friend. Following friends come too.
- Eat: food shrinks bite by bite, crumbs, sound. A picture bubble shows the current action; confetti when one is done.
- For children who can't read: pictures on the buttons; on the first visit a hand points at walk, jump, then map.
- Headless: ten join-failure cases on a local PeerJS server, all places at four sizes, all actions, two pages on both links; no page errors. Not tested: the public PeerJS service itself, real tablets, touch, sound.

## 2026-12-26 · Voice Blaster v2.2 · Arcade menu v1.98 · Claude
- Levels 1 to 3 (single zhuyin symbols) are tap only, marked 👆 on the map, and never open the microphone, even with "Say it" chosen. Speaking starts at Level 4. Parent's real-device test: recognition does not hear ㄅㄆㄇㄈ.
- Headless Chrome with a fake recognizer in "Say it" mode: Levels 1 to 4 played to the end, microphone never on in 1 to 3; map and play screens fit upright and sideways phone.

## 2026-12-26 · Capybara Blossom Forest v1.10 · Arcade menu v1.97 · Claude
- Two tablets: the animal friends are now the same animals in the same spots. The tablet that made the room moves them; an animal a player is playing with, or that follows a player, is moved by that player's tablet. The other player can't take it until it is free.
- Headless with two pages on the direct link and the relay: positions, nap, follow, goodbye; no page errors. Not tested: real tablets.

## 2026-12-26 · Capybara Blossom Forest v1.9 · Arcade menu v1.96 · Claude
- Bigger world: four new places around the meadow, each with its own sky, light, tune and falling things. Lily pond (dreamy), snow hill (cozy), mushroom woods (spooky but friendly), orange orchard (silly).
- 11 one-button activities (swan boat, lily hop, feed the fish, sled, snowman, ice skate, campfire, jelly bounce, swing, shake tree, kite), 8 music stones, 6 lanterns, 3 shy ghosts, 12 treasures that hide somewhere new every day.
- 8 new sculpted friends (frog, otter, penguin, baby penguin, panda, fawn, fox, hedgehog; friends-model.js). Friends can follow the capybara. Map button, friends book and treasure book. 50 daily tasks.
- Two tablets: both can use the same boat, sled, swings, jelly, rink and more; snowball throwing; splash in the pond; lanterns, stones, ghosts and treasures count for both; the map shows the friend and has a button to walk there; hide-and-seek stays inside one place.
- 地瓜球 won in the mini-games can be shared with animal friends.
- The game is now split into src/ + build.py.
- Headless: all activities, four sizes, two pages over the direct link (part also on the relay), all older features again; no page errors. Not tested: real tablets, touch, sound, iPad speed (about as many draw calls as v1.8, up to 1.6 times the triangles).

## 2026-12-26 · Capybara Blossom Forest v1.8 · Arcade menu v1.95 · Claude
- Two-player mini-games (duo.js): 猜拳, 鬼臉 funny faces (team memory game), 跳舞 dance battle (each player picks slow or fast), 圈叉 tic-tac-toe (optional Help). Open with 小遊戲 Games when the two capybaras are close.
- The winner gets a bag of 地瓜球 and can share one. The number is kept in the save (`balls`) for later use in the forest.
- Headless with two pages over the real connection code: invite, play a full 猜拳, prize, one player leaving, on both the direct link and the relay; four sizes. Not tested: two real tablets, touch, sound.

## 2026-12-26 · Capybara Blossom Forest v1.7 · Arcade menu v1.94 · Claude
- Two tablets in the same forest: 一起玩 Together makes a room with a 4-digit number (net.js: PeerJS relay for setup, then WebRTC, relay fallback after 9 s, auto-reconnect for about a minute). Each capybara has a name tag; every activity shows on the other tablet because the whole pose is sent. No typing, no voice, only preset actions.
- For two: seesaw, ride on top, splash in the hot spring, nose boop, pass the ball, hide-and-seek (the hider turns into a blossom bush when still).
- Jump button (and Space); a second tap in the air flips. Stand moved from Space to R. New daily task: jump (32 total).
- Voice is Mandarin only. voice.js has KAVoice.mandarinOnly(true): never uses or lists zh-HK/yue voices, even if one was picked in another game. Other games are unchanged.
- Each kid keeps a separate save (Nora keeps the old one); Lucas starts with the blue coat.
- Headless with two pages: joining, wrong number, all two-player actions, dropped link and rejoin, relay mode, all single-player activities, four sizes; no page errors. Not tested: the real PeerJS relay, two real tablets, touch, sound, iPad speed.

## 2026-12-26 · Arcade menu v1.93 · Claude
- Capybara Blossom Forest is also on Lucas's page, on a new Game Development shelf (parent request). Nora and Tester keep it.

## 2026-12-25 · Capybara Blossom Forest v1.6 · Arcade menu v1.92 · Claude
- Stairs to the treehouse now climb by walking onto the bottom steps or tapping the stairs/treehouse; the Bridge button is no longer hidden by a nearby visitor.
- Headless at four sizes: tap, walk up, walk down, step away, climb again; no page errors. Not tested: real touch.

## 2026-12-26 · Voice Blaster v2.1 · Arcade menu v1.91 · Claude
- New show.js: a Mandarin announcer and boss voices (31 generated clips with zhuyin captions), about 20 synthesized sound effects, and an effects layer (confetti, coins, fireworks, lightning, flashes).
- Surprises in every maze: one golden monster (double points) and two of three others: a ghost that jumps out, a gift from the sky (double points or +5), a storm that shows the boss early.
- Streaks change the shot (3 fire, 5 lightning, 7 rainbow). Monsters pop, spin, fly off, freeze or squash. Bosses get an entrance, a rage phase and a finale with the kid's portrait. Star rating ignores bonus points.
- The announcer never talks while the microphone listens: each question waits for Show.quiet(). Flashes are at least half a second apart; flashes, bolts and shaking are off with the device's reduced-motion setting.
- Headless Chrome with a fake recognizer: all ten levels played to the end, no moment with the caption and the microphone on together, time-out path, sound levels, four sizes; no page errors. Not tested: real speech, microphone, touch, how it sounds on a device, iPad speed.

## 2026-12-26 · Voice Blaster v2.0 · Arcade menu v1.90 · Claude
- Ten levels instead of two, all unlocked: 1 first sounds, 2 more sounds, 3 vowels (single symbols, Ministry of Education recordings), 4 blending, 5 animals and food, 6 things and actions, 7 characters, 8 easy words, 9 harder words, 10 idioms. A new maze each time with three forks (one side leads to a treasure box), 30 treasures on a shelf, a different boss per level.
- Monsters are bent as meshes (rig.js) so arms, legs, wings and tails move; plain pictures without WebGL. Some monsters carry a fuse timer; later bosses ask for up to three words at once.
- Voice mode: single symbols and one-syllable words that are not heard turn into a tap question without costing a try; bosses with single symbols are always tapped.
- Headless Chrome with a fake recognizer: all ten levels played to the result screen (five by voice, five by tap) with mistakes, five microphone failures, four sizes; no page errors. Not tested: real speech, microphone, touch, sound, iPad speed.

## 2026-12-25 · Voice Blaster v1.0 (new) · Arcade menu v1.89 · Claude
- New first-person maze game for Nora and Lucas, Tester shelf only: read the word on a monster out loud and the megaphone fires. Level 1 = 80 words written in zhuyin only, Level 2 = 80 words in characters; 5 missions each, 8 monsters and a boss. Tap mode (hear it, tap the right monster among look-alikes) where voice cannot work.
- Voice uses the browser's speech recognition (zh-TW): Safari or Chrome tab with internet; not in Home Screen apps. It checks syllables, not tones or ㄓ/ㄗ and ㄣ/ㄥ pairs.
- Headless Chrome with a fake recognizer: one full voice mission and one full tap mission, misses, microphone errors, time-outs, layout at four sizes; no page errors. Real speech, a real microphone, sound and touch were not tested.

## 2026-12-25 · Dino Zhuyin Eggs v1.2 · Claude
- New parrot step (sixth activity): Milo says the symbol twice and one word; the parrot repeats his own voice, then in a silly higher voice. A "Listen" page on the start screen plays the correct sound and then Milo, and a parent marks each take. ✗ on a symbol brings it back in the parrot step and the listening games.
- Recordings stay in the browser on that device (newest five per sound), are never uploaded, and are cleared by Reset. The game does not grade him.
- Headless Chromium with a fake microphone: voice, silence, denied permission, marks, storage limit, four sizes; no page errors and no outgoing uploads. Not tested on a real iPhone microphone.

## 2026-12-25 · Dino Zhuyin Eggs v1.1 · Claude
- The 10 symbol sounds are now the Ministry of Education handbook recordings (human voice, CC BY 4.0). Syllables and picture words stay on Audio-CMN. Checked in headless Chromium that all clips load and decode; not listened to on a device.
- Fixed before release to anyone: egg cracks drew over the symbol; the walking dino jumped sideways when it turned around.

## 2026-12-25 · Dino Zhuyin Eggs v1.0 (new) · Arcade menu v1.88 · Claude
- New zhuyin starter game for Milo, Tester shelf only: 10 symbols (ㄅㄚㄇㄧㄉ, ㄨㄊㄋㄌㄩ), each an egg with seven touch activities (dig, trace twice, feed by ear, catch, match a word, shout at the volcano, shake to hatch), then a train that joins two sounds. Hatched dinos live on the map. iPhone upright first.
- Headless Chromium: all 10 lessons and both trains played start to finish; layout checked at four sizes; wrong answers, two-miss hint, leaving and resuming checked; no page errors. Real touch, the sound of the recordings and the device voice were not tested.

## 2026-12-24 · Capybara Blossom Forest v1.5 · Arcade menu v1.87 · Claude
- Roll redone: flops to its side, wriggles on its back with paws kicking, rolls back and shakes; stays on the ground (was spinning on its spine in the air).
- Headless frames checked on iPad size, ran on phone size; no page errors. Real devices not tested.

## 2026-12-24 · Capybara Blossom Forest v1.4 · Arcade menu v1.86 · Claude
- Capybara (yours and the visitor) rebuilt with a body, head, legs and ears sculpted in Blender (capy-model.js); fur grows from the surface and lies flat.
- Headless test at four sizes: interactions, all actions and colour change ran; no page errors, scrolling or overlapping buttons. Real touch, sound, voice and iPad speed not tested.

## 2026-12-24 · Capybara Blossom Forest v1.3 · Arcade menu v1.85 · Claude
- Five visitors (capybara, pig, two ducks, turtle) that roam, chill, soak, and come and go; say hi, share food, play ball, soak and nap together; five new daily tasks (31 total); plain bunny removed.
- Headless test at four sizes: interactions, visitor states, tunnel, bridge and all actions ran; no page errors, scrolling or overlapping buttons. Real touch, sound, voice and iPad speed not tested.

## 2026-12-24 · Capybara Blossom Forest v1.2 · Arcade menu v1.84 · Claude
- More realistic look: warm sun with soft shadows; drawn textures for grass, wood, bark, water and rocks; grass tufts and fallen petals; cherry trees with branches and blossom clusters, blossom bushes; rippling hot spring; layered fur, whiskers, breathing; blurred far background.
- Headless test at four sizes: tunnel, bridge, slide, stash, picker and all actions ran; no page errors, scrolling or overlapping buttons. Real touch, sound, voice and iPad speed not tested.

## 2026-12-24 · Nora's Magic Town v1.10 · Arcade menu v1.83 · Claude
- Change-making question before every purchase (two tries, then the sum is shown; +1 coin if right first time). Wild animals rest 3 minutes after a hunt. Beach, forest and castle actions drop things to collect. Painted pet room with bigger pets. Snack shop floor kept clear; farm animals stay solid. Paper-cutout edge on the drawn people.
- Headless test at four sizes: passed, no page errors or off-screen buttons. Real touch, sound, voice and iPad not tested.

## 2026-12-24 · Capybara Blossom Forest v1.1 · Arcade menu v1.82 · Claude
- After a screen recording of the reference game: closer follow camera, 6 round buttons (5 chosen actions plus a Change button that lists all 18), spot hints, done messages, tunnel with a fork, bridge, treehouse and slide, fruit carry and stash, 26 daily tasks with a list, soft fur, 6 hidden gems.
- Headless test at four sizes: tunnel, bridge, slide, stash, picker and all actions ran; no page errors, scrolling or overlapping buttons. Real touch, sound, voice and iPad speed not tested.

## 2026-12-24 · Nora's Magic Town v1.9 · Arcade menu v1.81 · Claude
- Emoji art replaced with paper-cutout pictures (buildings, snacks, ingredients, decorations, grill and steak stages, farm and wild animals with two poses); painted rooms for the house, clothes, snack and butcher shops; farm yard built from the barn, tree and tulip pictures.
- Headless test at four sizes: screens, walking (upstairs too), wardrobe and buying; no page errors, missing images or page scrolling. Real touch, sound and iPad not tested.

## 2026-12-24 · Atlas Quest v0.16 · Arcade menu v1.80 · ChatGPT
- Follow-up to v0.15 live visual check: separated overlapping Seattle and Elliott Bay labels; added SR 520 and I-90 labels in every wide map. v0.15 live desktop story and expand/close verified, and revised v0.16 SVG rendered and inspected. Physical iPhone verification pending.

## 2026-12-24 · Atlas Quest v0.15 · Arcade menu v1.79 · ChatGPT
- Replaced hand-drawn local map polygons with public-domain Census Bureau TIGERweb areal hydrography (Census2020) and primary road geometry (TIGERweb current physical features). Latitude/longitude projection keeps shapes and positions consistent. Repositioned landmark and mission pins, drew source-based I-90 and SR 520, and kept ferry trace on the water. Added north arrow and distance scale. No fake straight-line driving routes.
- Bounded the game/scene/map widths on phones, resized the portrait story area, added map expand/close control while narration continues, kept Traditional Chinese place names in English. Offline map geometry is embedded in existing journey.js; existing save/mission/audio content unchanged.
- Verified geometry map crops and SVG renders, all mission targets in view and correct geographic relationships, JS syntax. Actual phone rendering and interactive campaign regression pending browser deployment.

## 2026-12-24 · Capybara Blossom Forest v1.0 · Arcade menu v1.78 · Claude
- New game on Nora's Game Development shelf (also Tester): cute 3D capybara in a blue and pink cherry blossom forest, 18 one-button activities, joystick and tap to walk, Chinese with zhuyin and English.
- Headless test at four sizes with all activities run on MacBook size: no page errors, no clipped buttons or page scrolling. Real touch, sound, voice and iPad not tested; no second-AI test pass. The reference game stayed on its loading screen, so actions follow its listed controls.

## 2026-12-24 · Nora's Magic Town v1.8 · Arcade menu v1.77 · Claude
- Walk by tapping inside the house (upstairs too), clothes, snack, butcher and house shops; tap the bed, wardrobe, items or counter to walk there and use them.
- Headless test at four sizes: walking, bed, wardrobe and buying worked; no page errors or page scrolling. Real touch, sound and iPad not tested.

## 2026-12-24 · Nora's Magic Town v1.7 · Arcade menu v1.76 · Claude
- Butcher shop and steak grill (buy meat, flip and serve for coins); wild field where a boar, turkey or ox poofs into meat (no blood, pets excluded). Town map now has 13 places.
- Headless playtest at four sizes: no page errors, no off-screen buttons. Real touch, sound, voice and iPad not tested.

## 2026-12-24 · Atlas Quest v0.14 · Arcade menu v1.75 · ChatGPT
- Place-name recognition highlights the story text and local or regional map during recorded narration and device speech, including English place names in Traditional Chinese. Journal facts and replay use the same map; mission answers are not revealed. MP3 cues are estimates based on playback position, not word-aligned timestamps.
- Rebuilt game home as a scenic adventure hub with articulated explorer and companion, existing animated harbor/park scenery, glowing next-stop marker, progress beads, and a separate two-page route list. Preserves all chapters, story text, voice files, offline assets and save schema.
- Node mocked playback and voice boundary checks, regional/local cue switching, 10-chapter recognition coverage, home/route control and saved-next-stop checks passed. Physical sound, four-size browser layout and complete interactive campaign regression pending.

## 2026-12-24 · Nora's Magic Town v1.6 · Arcade menu v1.74 · Claude
- New paper-cutout art for puppy, leaf deer, shell turtle, fire fox, moon moth, panda and baby dragon; all 23 pets now share one style.
- Headless test at four sizes with all 23 pets: no page errors, no broken pictures, no scrolling. Real touch, sound and iPad not tested.

## 2026-12-24 · Nora's Magic Town v1.5 · Arcade menu v1.73 · Claude
- New paper-cutout animal art from the parent's two Gemini sheets: monkey, parrot, elephant, zebra, capybara, bear, owl, giraffe and deer replaced; lion, tiger, panda, koala, fox, bunny and penguin added (23 pets). Pet playroom now uses six columns when full. Saved pets kept.
- Headless test at 1280x800, 1180x820, 393x660, 750x340 with all 23 pets: no page errors, no broken pictures, no scrolling. Real touch, sound and iPad not tested.

## 2026-12-24 · Nora's Magic Town v1.4 · Arcade menu v1.72 · Claude
- Town map with streets and buildings, walk anywhere; snack shelves and shelf-style clothing shop; farm (eggs, milk, carrots, strawberries) with recipes; drawn cute snacks; pet babies after 3 snacks; skin color picker; four house themes; 12 new-and-old decorations in two pages; arcade with memory match and coin catch. No animal killing (not built). Saved progress kept.
- Headless playtest at 1280x800, 1180x820, 393x660, 750x340: no page errors, only small emoji clip notes; screenshots checked. Real touch, sound, voice and iPad not tested.

## 2026-12-24 · Nora's Magic Town v1.3 · Arcade menu v1.71 · Claude
- Walk to places on a town map (tap a place or the ground); bigger bushes that stay still; pet snack shop with six snacks; one shared pet playroom (feed, play ball); house with an upstairs bed to sleep in and cuter walls. Saved progress kept.
- Headless playtest at 1280x800, 1180x820, 393x660, 750x340: no page errors; screenshots checked. Real touch, sound, voice and iPad not tested.

## 2026-12-24 · Atlas Quest v0.13 · Arcade menu v1.70 · ChatGPT
- Fixed missing English narration on Jo's field journal by bundling exact MP3 recordings for every full story (24), every short story (24), and every journal fact (10), including the retained first page. Added 40 recorded mission prompts, for 97 new files total. Offline manifest updated. Mission Listen now reads the mapped prompt instead of an unmapped combined feedback string. Clear installed voices or compatible online voices remain fallback for unmatched prompts. One optional lock/ferry prompt batch was blocked; those prompts still use fallback.
- Verified exact-text coverage for all 58 story/fact passages, 97 files decode, quiet cut boundaries, and zero-device-voice playback mock on reported second page. No chapter, educational content, art, Mandarin or save changes. Real device playback/pronunciation not verified.

## 2026-12-24 · Arcade menu v1.69 · Claude
- New "遊戲開發 Game Development" shelf at the top of Nora's page, holding Nora's Magic Town v1.2 (still in Tester too). Game unchanged.

## 2026-12-24 · Nora's Magic Town v1.2 · Arcade menu v1.68 · Claude
- 16 animals, hidden in grass at a random spot; pet rooms (bed color, food bowl, follow me); house shop with three bigger houses up to a mansion; decorating (furniture, wall colors); art corner (a drawing earns 5 coins and hangs on the wall); three friends to talk to and dress up; town has 8 places. Saved v1.1 progress is kept.
- Headless playtest at 1280x800, 1180x820, 393x660, 750x340: no page errors; one 4px clip note on the shop's Rosa button fixed; screenshots checked. Real touch, sound, voice and iPad not tested.

## 2026-12-23 · Nora's Magic Town v1.1 · Arcade menu v1.67 · Claude
- Shorter body; soft shading on the doll; color choices for hair and clothes; changing room with curtain in the shop; puppy pet (first animal found in the portal, stand-in art drawn in code).
- Headless playtest at four sizes: no page errors, no scrolling. Real touch, sound and iPad not tested.

## 2026-12-23 · Nora's Magic Town v1.0 · Arcade menu v1.66 · Claude
- New Tester-only thin sample (games/lab/magic-town/, src/ + build.py): town with house, clothing shop, coin portal, beach, forest and castle; pets found through the portal give coins; coins buy clothes. Dress-up doll is cut from Runway Sketchbook source at build time; other art reused from Lumi and Wand Academy.
- Headless playtest at 1280x800, 1180x820, 393x660, 750x340: no page errors, no scrolling. Real touch, sound and iPad not tested.

## 2026-12-23 · Atlas Quest v0.12 · Arcade menu v1.65 · ChatGPT
- English voice hotfix: reject novelty and low-confidence installed voices, prioritize premium/enhanced clear English voices, normal pitch, guard against duplicate fallback playback; use the shared Arcade voice helper without overriding the explicitly selected offline English or Mandarin voice. New normalized exact opening story recording is cached locally. Other text still uses clear installed voices when no exact clip is available.
- Reused the existing explorer art atlas with independent elbow/knee joint pieces, hip/shoulder movement, face expression frames, head and torso gestures and companion head/body reactions, starting and stopping on narration playback. Walking remains active; reduced-motion preference respected. No change to campaign order or language content.
- Mocked voice ranking, rig construction, narration gesture lifecycle, syntax and MP3 decode/levels passed. Physical audio and browser appearance not verified; playable Chromium executable missing.

## 2026-12-23 · Atlas Quest v0.11 · Arcade menu v1.64 · ChatGPT
- Imported the complete offline Seattle/Bellevue campaign locally (279 game files, including both narration folders). Tester tile now uses a native Kids Arcade path without hosted-site authentication. Added Arcade return link, Tester launch default, local progress tracking integration, and local-device-only speech fallback. Public profile copy omits ages. Existing ten chapters and bilingual content retained.
- Offline generator includes all game assets; service worker serves cached MP3 byte ranges for Safari and preserves complete cached files. Static checks and simulated offline cache/range tests passed. Full browser/device QA remains pending (Chromium executable unavailable in workspace); prior v0.10 campaign playtest completed all ten chapters. Prior hosted-origin progress cannot auto-transfer.

## 2026-12-23 · Atlas Quest v0.10 · Arcade menu v1.63 · ChatGPT
- Added a Tester-only Phase 1 tile linking to the hosted Seattle and Bellevue campaign; release label v0.10. No other profile or game changed. Hosted launch requires internet and authorized sign-in; offline testing uses the separate standalone package. Menu source checked; actual device launch not verified.

## 2026-12-22 · Kangaroo Quest profile promotion · Arcade menu v1.62 · ChatGPT
- Promoted each v1.3 quest to the top of its own Student to Master shelf; kept both in Tester. Retired the Kanga Hop tile from the menu without deleting the legacy game or its records; old favorites resolve to the new age-appropriate quest. Nora’s existing 10-first-try weekly goal links to her new quest and includes both historical and new tracker IDs; weekly-report source updated to match and name both games. No change to Lucas’s goals, game content or wallet. Browser QA at 1280×800, 1180×820, 393×660 and 750×340 verified all profile tiles, correct child launch, Tester access, old favorite migration and combined historical/new local goal count; no page errors. Synthetic report goal fixture excluded Tester and second tries. Offline manifest regenerated unchanged. Physical device and deployed Apps Script not verified.

## 2026-12-22 · Kangaroo Quest (Nora + Lucas) v1.3 · ChatGPT
- Permanent Forest Lodge rewards per player/Tester storage: every completed 6-question practice earns 6 gems (24-question mock earns 12), plus one gem per three first-try correct, and one bonus-game pass. Completion earns base rewards even if every answer needed help. No real wallet changes, no random purchases. Unlock and equip seven visible companions (including capybara and Professor Duck); charms/stars/question records preserved. Passes and earned rewards persist; no charge or duplicate reward on reload or aborted bonus play.
- After each completed session, choose Firefly Chase (moving glowing targets, 7 catches for Lucas/10 for Nora, forgiving round timer) or Woodland Rune Match (4/6 card pairs, no timer or penalty). Completing either bonus earns 2 gems regardless of performance; one pass per completion, unused passes banked. Bonus screens share woodland atlas, bilingual labels, sounds; equipped companion appears in home and question adventure scene. Clean up game timers/listeners on exit or backgrounding.
- Independent minigame unit fixtures checked completion and cleanup. Browser QA four required viewports for both games: earned rewards, shop purchase/equip/no duplicate charge, abort preserves pass, full mini-game completion, reload persistence, all-wrong round still receives base reward. Existing practice, 72-puzzle banks, professor guidance and scratchpad untouched. Physical iPad/audio not verified. Menu v1.61, Tester.

## 2026-12-22 · Kangaroo Quest (Nora + Lucas) v1.2 · ChatGPT
- Retro pixel RPG chosen by parent after a five-style visual board. New original enchanted woodland and seven-character pixel sprite atlas (six buddies plus Professor Duck); adventure zones, animated exploration scene, parchment/wood UI, ten collectible forest charms that do not change educational scores. Magical rune bursts, gentle comic retry effects, rising chimes and softer miss sounds; honors reduced motion.
- Replaced number-swapped generator with separate banks of 72 distinct hand-designed grade-level puzzles, 24 per tier (144 total). Stable IDs, random order without reuse; finite pool ends rather than repeats. Existing active rounds and prior recording history preserved, new rounds use authored bank only.
- Professor Duck reads questions and visual strategy tips, teaches first misses without showing the answer and gives a two-step guided visual walkthrough after second misses. Whole-question speaker and tappable words in English and Traditional Chinese, via shared KAVoice. Correct-answer celebration retains the explanation. Scratchpad remains visible and preserves strokes.
- Includes the five-track music and always-visible scratchpad work from the intermediate v1.1 build below (never separately deployed). Menu v1.60; both titles remain in Tester. Split source to keep large authored banks maintainable; built live HTML from src. Offline list includes shared atlas.

## 2026-12-22 · Kangaroo Quest (Nora + Lucas) v1.1 · ChatGPT (intermediate, bundled in v1.2)
- Five original, quiet instrumental arrangements (Quiet Meadow, Rain on the Pond, Floating Clouds, Forest Lanterns, Capybara Daydream), synthesized offline. Shuffled without replacement; continues through all five and avoids repeating across shuffle boundaries. Gentle tones, no percussion; lower volume during question narration.
- Music starts after interaction, independently toggleable from the header; preference and last song persist per profile. Stops when the page is hidden and resumes on return. Lazy buffer cache prevents repeated synthesis.
- Scratchpad stays on-screen at all viewport sizes: stacked beneath the question on phone portrait and side-by-side on landscape/tablet/desktop; Tip moved to the question header and five compact choices stay visible. No separate Pad tab. Saved strokes and question state unchanged. Menu v1.59, game release v1.1.

## 2026-12-22 · Kangaroo Quest (Nora + Lucas) v1.0 · ChatGPT
- Two separate Tester games: grades 3–4 advanced reasoning for Nora; grades 1–2 visual and early reasoning for Lucas. Original generated question variants, five-choice problems at three difficulty tiers, 6-question practice and 24-question mock practice.
- Digital grid scratchpad accepts pointer/finger/Pencil input; two pens, undo, clear, saved on the current question. On compact phones the pad opens as a full-screen tab, on tablets/desktop it sits alongside the question. Tip offers a tailored strategy and visual model; after two misses, show an explanation. First/second-try stars, first-try mock points, hints-used stats, local resume and persistent unseen-question history. Tracker receives per-question attempts; Tester remains excluded as designed.
- Shared kit, read-aloud, bilingual labels and zhuyin. Independent math oracle checked 18,000 variants per level; zero answer failures. Headless Chromium played both tiers at all four required viewport sizes, including hint, scratchpad persistence, two tries, reveal, and 24-question completion; no page errors or clipped controls in the checked flows. Real iPad/Pencil or audio not verified.
- Added cheerful rotating kangaroo, fox, panda, rabbit, owl and capybara celebrations and confetti for correct answers, gentle wobble and friendly try-again feedback for misses, and reduced-motion support.
- Added Tester tiles and bumped menu to v1.58; regenerated game registry and offline manifest. Existing Kanga Hop unchanged.

## 2026-12-22 · Milo's Animal Workshop v2.2 · ChatGPT
- Hold all game taps while recorded Mandarin, KAVoice narration or an animal-call prompt plays; release on completion or audio failure, visibly pulse the speaker. Story dialogue advances after narration, with picture fallback on failed playback. Keep v2.1 math difficulty.
- Tap the correct block once and it flies to its animal slot; removed the circle target. Persist assembly drafts, story rounds/quiz and individual medals. Locked animal cards now explain what is needed and highlight Story mode.
- Math mistakes show concrete groups (addition and removal), then offer a related practice round after a guided answer. Rabbit carrot counting helper and basket feedback; animal taps repeat the current prompt. Preload home tools. No new artwork or asset paths.
- Syntax checks passed (`node --check`); local Chromium executable is missing its binary, so four viewport/physical voice and touch tests remain pending.

## 2026-12-20 · Milo's Animal Workshop v2.1 · Claude
- Opening: the fox peeks out and calls 「洛明！快來幫我！」; tap it (or 幫小狐狸 ▶) for 3 short spoken pages with blowing leaves / twinkling lights (`story.introPages`). Stories 2-3 intros are split into short pages too (snow / medals effect).
- Mini-games (chapters 2-9) are played in the scene: 3 big station cards on the ground (`#stage`, `.aw-station`; square board + bottom row on upright phones). Tapping a math card lights each picture and says the count; the right card's pictures fly to the animal and it jumps. Two misses = the right card glows.
- Harder math (Milo counts to 30, adds to 20): rabbit 6+7 and 15-4, squirrel count 23, panda 12-5, owl count 18 and 9+6, giraffe 8+5, elephant 20-8. Answers show a numeral + pictures in rows of five (count rounds hide the numeral until tapped); the equation shows at the top. Rabbit lines now use the shared voice.
- Building: grey see-through outline of the finished animal on the workbench, and on the first piece a hand shows "tap the brick, then tap the circle".
- Home: 4 main tools (food, pet, bath, ball) + ⋯ more (bed, trick, dance, hide, visit, move); a needed tool on the other page switches pages; animals about 40% bigger.
- Chromium headless at 1280x800, 1180x820, 393x660, 750x340: 0 page errors; all 16 station rounds, opening, book intros, workshop build, home both pages: no scroll, nothing off-screen; flow test (2 wrong + reveal + right -> next round, basket fills). Not tested: real iPad/iPhone touch and voice timing.

## 2026-12-20 · Milo's Animal Workshop v2.0 · Claude
- From a ChatGPT playtest of v1.9: story answers (mini-game rounds 2-9 and the clue questions) are shuffled each time; two wrong tries make the right answer glow so Milo taps it himself (house rule "two tries, then reveal"); pattern rounds (panda bamboo/acorn, elephant gold/silver) show the whole sequence + "?" on the board; counting pictures are all the same size (4 stars never smaller than 3); every story answer goes to tracker.js (`data-game="animal-workshop"`, `KA.answer`); button min size 44 -> 48 px; script/style cache-busters ws17 -> ws20 (v1.9 had changed files behind the old ws17 tag).
- Chromium headless at 1280x800, 1180x820, 393x660, 750x340: 0 page errors, no scroll/off-screen buttons on the 10 changed rounds and all 4 mode screens; reveal and shuffle checked by script. Not tested: real iPad/iPhone.

## 2026-12-20 · Milo's Animal Workshop v1.9 · Claude
- Felt art for the story mini-games (last emoji in story.js): rounds now carry `icons: [src, count, scale]`; game.js draws the picture count/size from felt PNGs and falls back to the old emoji if a file is missing. Reused acorn, tree-hole, bamboo, sky-star, tree; 8 new ChatGPT felt icons cut from one magenta sheet: story-items/snowflake, hurdle, medal-gold/silver/bronze, bucket-little/half/full.
- Chromium headless: all 8 changed rounds at 1280x800, 1180x820, 393x660, 750x340: 0 page errors, no scroll, no off-screen button. Not tested: real iPad/iPhone.

## 2026-12-20 · Dino Adventure v2.4 · ChatGPT
- Teach 150 Traditional characters through spoken examples, movement prompts, shape clues and slower stroke models. Count apples in groups of five. Extra time is available under 學習紀錄.
- 接著學 resumes the current local trail or selected lesson. Save after each stage, counted apple, completed stroke and review. Chromium reload tests included writing, both reviews and the next region.

## 2026-12-20 · Dino Adventure v2.3 · ChatGPT
- Open the guided pad automatically and require the last stroke to finish each lesson. Returning early, waiting or resetting cannot finish a character. Keep existing records and check writing history before review.
- Chromium checked idle, incomplete strokes, restart, return and completion on the first two numbers.

## 2026-12-20 · Dino Adventure v2.2 · ChatGPT
- Introduce character, sound, meaning and animated stroke order before recognition. Add optional tracing, replay, pause, countable apples and two short trail reviews. Preserve saves and track completed demonstrations separately.
- Chromium simulation covered all 150 characters, 64 trail reviews, 1,258 tracing paths, 11 mini-game introductions and six screen sizes. Physical iPad voice and touch checks remain open.

## 2026-12-20 · Milo's Animal Workshop v1.8 · Claude
- Gemini felt-art swap for Stories 2 and 3: 9 felt backdrops in `story-art/` (snow-forest, bamboo, snow-peak, snow-cave, night-forest, sports-field, tall-tree, river-field, podium; 1280x720 jpg). game.js preloads `story-art/<name>.jpg` and adds `.aw-art` only when it loads, so the old CSS stand-ins still show if a file is missing.
- 6 felt snack PNGs in `home-items/` (acorn, bamboo, grass, beetle, leaf, watermelon); `pic()` in homes-play.js tries the PNG first and falls back to the drawn SVG.
- Story picture answers for chapters 4-9 now use felt art (`answers` ids in workshop-data.js): 25 new `story-items/*.png` cut from 3 magenta Gemini sheets, plus 6 reused (stream, food, ball, bed, sand, mud). A missing PNG falls back to the old emoji. Elephant question now shows trunk / ear / tail.
- Chromium headless: 0 page errors; every backdrop loads at 1280x800 and 393x660 (background-only change, layout unchanged). Not tested: real iPad/iPhone.

## 2026-12-20 · Milo's Animal Workshop v1.7 · Claude
- Session 3 of 3: Story 3 「動物運動會 Sports Day」 after Story 2 (Story 2's finish now offers 「新故事：動物運動會」). 3 chapters: owl 貓頭鷹 (night forest: count 4 stars, tallest tree), giraffe 長頸鹿 (sports field: rectangle hurdle frame, count 2 hurdles), elephant 大象 (river: gold/silver pattern, fullest bucket). Mystery: the medal box is empty except a feather; the owl saw a tall shadow; the giraffe hung the medals in the tallest tree to keep them dry, they got muddy; the elephant washes them with its trunk.
- Finale: medal ceremony on a podium board, Milo taps each of the 9 friends to hang its medal (each gets its own award, its call and a KAVoice line); saves `medals`, and every home resident then wears a gold medal.
- New looks (owl with chest, giraffe with horns/ossicones and a long neck, elephant with tusks in the teeth slot), recipes, palettes (褐/金, 淺黃/咖啡, 灰藍/淺灰), synthesized calls (owl hoots, giraffe hum, elephant trumpet), home tricks (owl head turn, giraffe reaches a high leaf, elephant trunk shower) with SVG snacks (beetle, leaf, watermelon). CSS stand-in backdrops (night-forest, sports-field, tall-tree, river-field, podium).
- Workshop shelf: all 9 on MacBook/iPad; phones page it one story at a time (◀ 1/3 ▶).
- Chromium headless: full Story 3 play-through incl. one wrong answer per round and the whole ceremony at 1280x800, 1180x820, 393x660, 750x340: 0 page errors, no scroll and no off-screen button on every screen; homes with the 3 new animals + tricks + medals. Not tested: real iPad/iPhone touch and sound. No Gemini art round (Chrome not connected).

## 2026-12-20 · Milo's Animal Workshop v1.6 · Claude

- Session 2 of 3: Story 2 「初雪大準備 First Snow」 after Story 1 ends (Story 1's finish now offers 「新故事：初雪大準備」). 3 chapters, one new animal each: squirrel 松鼠 (snowy forest: count 3 acorns, biggest tree hole), panda 熊貓 (bamboo grove on the lower mountain: pattern, longest bamboo), goat 山羊 (snowy peak: square and triangle stepping stones). Mystery: missing acorns + a red mitten, solved by a baby goat who wanted to share a first-snow snack. Sound-guess now shows only the current story's 3 animals. New build pieces (horns slot), recipes and colours (紅/黃, 黑/白, 灰/米), CSS felt-wood looks, synthesized calls (squirrel chatter, bamboo crunch, goat bleat), home tricks (squirrel stash, panda roll, goat climb) with SVG snacks. Story 2 lines are read by the shared KAVoice (no recorded .wav). Workshop shelf fits 6 animals (one row on sideways phone). Owl moved to Story 3 (3 animals per story).
- Chromium headless: full Story 2 play-through incl. one wrong answer per round, 0 page errors, no-scroll at 1280x800, 1180x820, 393x660, 750x340 on every story screen + workshop; homes with the 3 new animals + tricks. Not tested: real iPad/iPhone touch and sound; backgrounds are CSS snow over existing art (no Gemini round: Chrome extension not connected this session).

## 2026-12-20 · Milo's Animal Workshop v1.5 · Claude

- Home upgrade (Session 1 of 3): faces with real feelings (happy, laugh, yum, love, surprise, sad with tear, sleepy, yuck) plus each species' own recorded call pitched/repeated per feeling; lively bodies (breathing, blinking, tail sway, ear flicks, head tilts, legs step while walking); visible moods (round belly, mud spots, sleepy droop, hungry rumble) that drift over real time; five-heart bar after caring; home love meter with 5 levels adding felt flowers, butterflies, flags, rainbow and fireflies; new tools 摸摸 (drag hand to pet), 特技 (fox pounce, rabbit dig, beaver dam), 朋友來玩 (animals from other homes visit: hug, chase, picnic); triple-tap tickle; funny wrong-item reactions; ball counts kicks to 5; dance tap combo; hide-and-seek peekaboo; moving waves goodbye. Toolbar is 10 tools (two rows on phone upright). Gemini felt icons for the 3 new tools and the decorations. Version badge now big (20px).
- Chromium headless: scripted play of every tool, no page errors; no-scroll at 1280x800, 1180x820, 393x660, 750x340; face close-ups. Not tested: real touch petting, sound on iPad/iPhone.

## 2026-12-17 · Dino Adventure v2.1 · ChatGPT

- Traditional Chinese interface, Zhuyin, Mandarin-only voice selection with Taiwan preference and expressive responses. Visible home progress, Classic discoveries, local backup and writing resume. The optional voice override leaves other games unchanged.
- Chromium at four sizes, 150 characters, 1258 guided strokes, legacy save and mixed-language voice list tests.

## 2026-12-17 · Dino Adventure v2.0 · ChatGPT
- Added six reusable Mandarin reaction clips to offline playback, animated expressions, varied live prompts, gentle retry coaching and voice previews.

- Renamed Little Character Forest on Tester only (menu v1.57). Expanded to 150 Traditional characters, 8 regions, tracing and free ink, XP companions, care, powers, island building, activity menu and parent progress. Preserved the storage key.
- Tested 1,258 tracing paths, reverse input, resume, 150 trail characters, activities, four Chromium sizes and offline manifest. Real iPad and voice pending.

## 2026-12-16 · Little Character Forest v1.4 · ChatGPT

- Tester adventure connects seven groves. Hold an edge to run, tap signs, chase butterflies and hatch companions. Added automatic transitions, adaptive 2–4 choices and end-of-grove review. Refined movement and corrected rabbit/tiger model mapping.
- Chromium WebGL at four sizes, including two tries, chapter changes, save and reload. Local assets unchanged.

## 2026-12-16 · Little Character Forest v1.3 · ChatGPT

- Tester only. Six articulated 3D pets, free play, feeding, apple hunt, 40 characters, listening missions, matching fallback, records and local star accessories. Classic v1.2 preserved.
- Chrome WebGL walkthrough across four viewport sizes. Offline manifest adds only the local renderer and classic page.

## 2026-12-16 · Little Character Forest v1.2 · ChatGPT

- Added 字字森林 to Tester Phase 1 only, with 19 characters, animal counting, interactive size/direction/nature activities, a local collection, and reused 3D art. Integrated shared voice/kit, free-play progress, offline assets and version badge; arcade menu v1.56.
- Browser test harness checked all 19 characters across 1280×800, 1180×820, 393×660 and 750×340; real-device touch/audio and separate AI review pending.

## 2026-12-14 · TV Party v4.17 · Claude

- From the other-AI playtest report: Kitchen cook prompts are now one big icon + one word per player, food spawns below the recipe cards and fades in, the hint bar is lower and shorter, the centre combo badge no longer covers a card, and the jump is easier. New golden-star race (+3, first pot to catch it).
- Sports: the live body is faded to 30% in swim, jump and bike so only the lane avatar reads; every 3rd sport is a team challenge (everyone finishes the goal together: +5 each).
- Workshop: the tag over each player shows the current move big ("P1 ✋抓一抓"); every 6th order is Santa's special order (all-different moves, gold ticket, +10).
- Dragon: egg progress bars and counts use the player's colour. Bubbles: bigger "find them" row; golden bubble every ~15 s (+5, big splash).
- Tested: headless sim, 4 sizes x all games (no scroll, no page errors), screenshots of Kitchen, Bubbles, Workshop, swim. Not tested: real camera, touch, sound.

## 2026-12-14 · Spell Battle v5.34 · Codex

- Added held boss windups, sharper landing effects, damped shaking and distinct original music for each arena and boss form. Verified score selection, mute and impact timing in simulation.

## 2026-12-14 · Spell Battle v5.33 · Codex

- Added Quartz Ram and Frost Lantern to the Crystal Sanctum roster. Upgraded the boss attacks with a descending fist, lane beams, crystal eruptions, and two-heart impacts. Added typed wards with visible spell and combo counters.

## 2026-12-14 · Spell Battle v5.32 · Codex

- Calibrate the menu cursor to the active player's body. Keep one controlling hand during a hold, tolerate brief tracking gaps, add larger capture zones, and shorten selection to 0.8 seconds. Require lowering the hand only after selection.

## 2026-12-14 · Spell Battle v5.31 · Codex

- Milo must alternate spells in battle. The shared availability check blocks repeat tap and camera casts, including Shield and Heal. The tutorial still accepts its current lesson pose.

## 2026-12-14 · TV Party v4.16 · Claude

- Sports bike: riders now face the way they ride and sit in separate lanes (lane offset perpendicular to the track, smaller sprites). Kick: each ball sits at its own player's feet with a coloured "P1 踢！" label; throw/shoot balls get a P1/P2/P3 tag; gauges moved so they never sit on a neighbour's ball.
- Dance Buddies: never the same pose twice in a row, a different dancer every wall, random mirroring, 3-step dance chains with a +3 bonus when all three are matched. (New poses still need new art.)
- Workshop: removed the dashed lines, "小精靈" tags and the duplicate Copy-me box (the bottom panel already shows the move), smaller elves, toy count moved onto the sleigh, target rings on the outer side.
- Dragon egg: jump is much easier (about half the height, shoulders count too, fewer jumps needed).
- Live player count: players join after 1 s, leave after 3 s, one-frame flicker ignored, and a short fade with "N 人一起玩" covers the layout change.
- Tested: headless sim at 4 sizes (no scroll, no page errors), screenshots of bike/kick/throw/Workshop/Dance, forced-perfect dance run (chain bonus +3). Not tested: real camera, touch, sound.

## 2026-12-14 · Spell Battle v5.30 · Codex

- Let mixed-height pairs cast Summon and Santa by reaching inward at their own shoulder or head height. Updated the pose instructions and simulated both player orders and out-of-range rejection.

## 2026-12-14 · Spell Battle v5.29 · Codex

- Add Aurora Dragon lane strikes, breakable golem fist and dragon wing, and Aurora Seed barriers that support Geode Crabs. Add a persistent opening-menu Level 2 shortcut after a Level 1 campaign win.
- Simulated lane damage, blocking, both boss parts, shield/interrupt combos, and the unlock at four viewport sizes.

## 2026-12-14 · Spell Battle v5.28 · Codex

- Added Block and Counter, a randomly selected active armor-break hero, Frostfire and Storm combos, five animal summon roles, and a timed three-star team bonus.
- Simulated hero selection, combo damage, summon roles, bonus hearts, and drawing at four viewport dimensions. Real camera tests remain open.

## 2026-12-14 · TV Party v4.15 · Claude

- Monster Kitchen: every player cooks their own dish from their own recipe card (soup = hands up and stir, pizza = clap to chop, noodles = jump to toss); food drops over each player's pot, biased to their recipe; Gemini ingredient and dish art.
- Dragon Flight School: egg hatches with 3 clear moves per player (clap, jump, hands up) shown on a card with step dots and counts; Gemini egg stages; flight shows gem/berry +1, ring +3, dodge cloud legend; Gemini collectible art.
- Bubble Paint Wall: 3 Gemini backgrounds (forest, sea, night) and 2 hidden animals per picture revealed by popping paint over them (+5, jumping animation, found tracker).
- Intro cards updated for the three games. Simulated 3-player runs: no page errors. Real camera, touch, sound not tested; the new jump and clap detectors have not been tried with a real body.

## 2026-12-14 · TV Party v4.14 · Claude

- Gemini art wired in: Sports swimmers, shark, runners, hurdles (log/rock/cone), pool and track backgrounds (scrolling) and 3 bike riders on the isometric bike backdrop; Workshop looping elf move demos (pump, wave, clap, hammer, reach, jump) in the Copy-me box and the player panel.
- Bike progress panel moved to bottom-left. Drawn versions stay as fallback if an image fails.
- Simulated 3-player runs (no page errors). Real camera, touch, sound not tested.

## 2026-12-14 · TV Party v4.13 · Claude

- Sports: swim and jump scenes are now a top-down view (each player gets their own lane, swimming/running up the screen toward the TV); bike is an isometric track so riders never overlap. Drawn stand-ins until the Gemini art arrives.
- Santa's Workshop: glowing "where to move" target rings per step (reach, hammer, wave, clap, pump, jump line) and a big looping "Copy me" move demo with a motion trail beside each player.
- Simulated 3-player runs at 1280x800, 1180x820, 393x660, 750x340: no page errors, no scrolling. Real camera, touch and sound not tested.

## 2026-12-14 · TV Party v4.12 · Claude

- Phase 1 of the user's six-game feedback list. Intro card before Kitchen, Dance, Dragon, Bubbles and Workshop: what to do first and how to score (Sports keeps its own intro). Tap to skip; skipped in demo mode.
- Shadow Sculptor became Dance Buddies (跟著跳跳跳): a goofy Gemini 3D character (banana, monster, robot, llama; 12 transparent poses in assets/dance/) strikes up / arms-out / squat and players match before a shrinking ring closes. The walls and bridge walls are gone. Arms-out matches the arms only (the lifted leg is not detected).
- Sports basketball and baseball: the ball is always in each player's hands and pops back in after every shot (no crate to reach for). Kick already had one ball per player.
- Sports image preload order: the six scene backdrops load first (fix for scenes still showing the old starfield with flat props), cache-bust ?v=4.12.
- Tested: simulated-camera screenshots of all six games (3 players), page errors none, intro card at 393x660. Not tested: real camera, touch, sound.

## 2026-12-13 · TV Party v4.11 · Codex

- After Grok's all-games review and Chrome checks, show Shadow's direction before the first wall and Bubble Paint's cue at the beginning of each round.
- Draw Kitchen and Dragon instructions in front of player graphics. Clear the Sports coach demo and Workshop introduction of gameplay panels that compete with the instructions.

## 2026-12-13 · TV Party v4.10 · Codex

- Sports countdown uses the same scenery as play. Added bilingual goals, kept the bike HUD out of the countdown, and aligned ball launch and landing with the player and the painted targets.
- All six games follow the detected player count after it stabilizes, preserve the round, and pause after everyone leaves frame. Workshop keeps active recipes during the change, and player prompts and panels fit narrower screens.
- Made the camera positioning cue smaller. Fixed simulator camera access and pinned forced sports for stable visual checks.

## 2026-12-13 · Spell Battle v5.27 · Codex

- Eased the Level 1 boss's second half with a halfway pause, a 2.5-second blast tell, 4.8 seconds of recovery, and at most one slower orb between blasts.

## 2026-12-13 · Spell Battle v5.26 · Codex

- Applied health-bar option B with five slim segments and a numerical count. Muted simulation passed the HUD and combat checks.

## 2026-12-13 · Spell Battle v5.25 · Codex

- Give each player five maximum hearts in all modes. Update the HUD, healing cap, Milo Heal lesson, and Santa refill. Simulated all four modes, Heal, the HUD, and Santa.

## 2026-12-13 · Spell Battle v5.24 · Codex

- Separate crossed-arm Shield from Revive with one wrist beside each ear. Allow a narrower uncrossed Revive and keep brief wrist drift from starting Shield mid-hold.

## 2026-12-13 · Spell Battle v5.23 · Codex

- Use forearm direction to distinguish Revive from Heal. Revive accepts a wider face-side range with elbows below wrists, and Heal rejects raised forearms. Reports now count recognized Revive frames.
- Simulated a low, wide revive, a brief tracking dip, and a successful hands-on-hips Heal.

## 2026-12-13 · Arcade menu v1.55 · Claude

- Fixed the bottom-right refresh button (↻) showing as a blank white circle in dark mode: it now has a dark icon color.

## 2026-12-13 · Arcade menu v1.54 · Claude

- Tester game cards now show each game's version (e.g. v3.1) next to the last-updated time. New `versions.json` is written by `tools/stamp-updated.py` (bot workflow updated) from each game's version badge.
## 2026-12-13 · TV Party v4.9 · Claude

- Sports Party characters redone in the same chunky glossy 3D cartoon style as the v4.8 backdrops: new Gemini sprite strips for the coach (jump, throw, shoot, kick, bike, swim), the shark (swim, chomp) and balls (soccer, basketball, throw ball). Balls now use the 3D sprites instead of the drawn circles with faces. Frame layout unchanged (4 frames per strip).

## 2026-12-13 · TV Party v4.8 · Claude

- Sports Party art revamp (style A, chunky glossy 3D cartoon): six new Gemini scene backdrops (`assets/sports/bg_*.webp`) for kick (stadium goal), shoot (arcade court and hoop), throw (carnival target), jump (hurdle track), bike (city street) and swim (pool with lanes). Old drawn goal, hoop, target and ground fills are skipped when the art loads. Ball flight lands on the art's goal, hoop and bullseye. Gameplay, goals and cues unchanged.

## 2026-12-13 · TV Party v4.7
- Santa's Workshop and Shadow Sculptor now support 3 players and live player-count changes like the other four games (no more 2P cap or restart). Workshop 3P: one step per player per toy; Shadow 3P: team walls with three holes, solo walls pick any of the three.

## 2026-12-13 · TV Party v4.6
- Bubble Paint Wall: bubbles now enter from all four edges at random and float across the screen in random directions.

## 2026-12-13 · TV Party v4.5
- Sports Party revamp: every sport has a clear goal shown on the intro (5.5 s) and during play ("目標：跳 6 次"). Each move = +1 and fills a progress bar on the player's card; finishing the goal gives +5 (first finisher +8) and the round ends once everyone is done. A "力量" meter next to each player shows how close the move is to counting; Jump shows a dashed line the hips must clear. Obstacles removed; ball sports always score. Bike keeps the race (2 laps).
- Fix: games quitting by themselves. The hold-hand-in-corner exit now only triggers on the home button circle and needs 3 s (waving or popping bubbles in the top corners used to exit after 2 s).

## 2026-12-13 · TV Party v4.4
- Bubble Paint Wall: bubbles now appear anywhere on the screen (grow in, drift gently, vanish after ~14 s) instead of only rising from the bottom, so the whole wall can be painted.

## 2026-12-13 · TV Party v4.3
- Live player count: if the TV sees a different number of people for 3 s during a game, the game switches to that many players (Kitchen, Bubbles, Dragon, Sports adjust in place and keep the score; Shadow and Workshop restart; both cap at 2P). Tracker looks for one more person than are playing so a new arrival is noticed.

## 2026-12-13 · TV Party v4.2
- Removed the Milo/Lucas/Nora and 1P/2P/3P buttons from the hub (difficulty stays at the middle level).
- Each game starts with a short "counting players" screen (live camera, up to 3 people); the number seen decides 1P/2P/3P. Falls back to 1 player after 7 s; no camera = unchanged.

## 2026-12-13 · TV Party v4.1
- Menu control: only the person standing on the left controls the hub cursor and buttons (1P menu tracking also picks the leftmost person; games unchanged).

## 2026-12-13 · TV Party v4.0
- Sports Bike is now a speed race: faster leg pumping = faster bike along a race track bar (P1/P2/P3; in 1P you race the coach). Crossing the line scores 3 (first place gets the label).
- Sports Jump: obstacles slower, a dashed jump line at each player, and a big flashing "跳！JUMP!" when the obstacle is about 1 s away.

## 2026-12-13 · TV Party v3.9
- Sports: clear pickup cues. Throw/Shoot show a dashed glowing ring and bouncing label "手伸過來拿球 Grab here" at the ball crate; Kick shows a bigger ball with "腳踢這裡 Kick here".

## 2026-12-13 · TV Party v3.8
- 3 players: new 3P button on the hub, P3 (green) slot, 3 columns/pots/lanes/scorecards in Kitchen, Bubbles, Dragon and Sports; result screen shows a P3 chip.
- Shadow Sculptor and Workshop still play as 2P (g.maxP = 2); the game says so and the chosen mode returns at the hub.
- Workshop: removed the middle tool→move box that covered the scene (the bottom bars already show the move).

## 2026-12-13 · TV Party v3.7 · Claude

- Game backgrounds are clear again: the live camera layer behind the game is lighter (30%, was 62%); the glowing kid cut-out stays crisp on top.

## 2026-12-13 · TV Party v3.6 · Claude

- Players are shown like Spell Battle: the live mirrored camera picture is a layer behind the game objects in every game (Sports included) and over the menu, with the glowing kid cut-out on top.

## 2026-12-13 · TV Party v3.5 · Claude

- Menu hand cursor now sits exactly on the player's palm (average of wrist and finger points) at the same spot where they see their hand on screen; any hand raised above the hip counts, and it follows faster.

## 2026-12-13 · TV Party v3.4 · Claude

- Sports Party jump: obstacles are capped to a low height (they grew as tall as the screen when a player stood close to the camera).

## 2026-12-13 · TV Party v3.3 · Claude

- Live camera picture now shows in the menu and in every game whenever the cut-out is missing (even if nobody is detected yet).
- Shadow Sculptor: a see-through copy of the real kids is drawn in front of the wall, so they can see where to stand.
- A small camera status badge (bottom right) shows camera on/off, how many people are seen, and video size, for debugging.

## 2026-12-13 · TV Party v3.2 · Claude

- Menu: if the kid cut-out is missing or blank, the live camera picture now shows over the menu too (before: nothing).

## 2026-12-13 · TV Party v3.1 · Claude

- Players now always show: if the person cut-out comes out empty, the game shows the live camera picture instead of nothing.
- The two home buttons in games and on the result screen now work with a mouse click or touch (before: only the hold-hand-in-corner gesture); they are bigger.
- In games, a glowing ball marks each player's hands so they can see what the game reads.

## 2026-12-13 · TV Party v3.0 · Claude

- Sports Party: the stick-figure coach and emoji are replaced by Gemini frame-by-frame animated art (Coach Sunny for all 6 sports, shark swim and chomp, log/rock/cone obstacles that wobble, rolling soccer ball). 12 sprite strips (4 frames each) in assets/sports/. Drawn versions stay as fallback if an image fails to load.

## 2026-12-13 · TV Party v2.9 · Claude

- Santa's Workshop: the move emoji are replaced by an animated cartoon kid doing the move (pump, wave, clap, hammer, grab, jump) on the order ticket, the bottom panel and the action bubble.

## 2026-12-13 · TV Party v2.8 · Claude

- Santa's Workshop: every toy now has two different recipes (random per toy) with 4 steps, mixing grab / hammer / pump / wave / clap / jump and clearer step names (e.g. 做形狀 became 吹大 Blow up).
- 2P: each player does exactly 2 steps per toy (4 steps total) at every difficulty.

## 2026-12-13 · TV Party v2.7 · Claude

- Result screen now offers the other 5 games as buttons; if nobody picks within 15 s a random other game starts. Again and Hub stay.
- Santa's Workshop clarity: each player gets a coloured P1/P2 tag on their body, a dashed line to the elf they control (tagged 小精靈), and a bubble beside the toy showing tool -> move with reps. Smaller order ticket so heads show. 'Reach' renamed 'Grab' (抓一抓 ✋, 抓零件/抓積木).

## 2026-12-13 · TV Party v2.6 · Claude

- Sports Party: cute drawn balls. Kick: a glowing soccer ball on the ground with 'kick me'. Shoot/throw: a ball crate beside you and a ball in your hands.
- Swim: ocean scene with a shark chasing you; swim strokes push it back, it never hurts.
- Jump: logs, rocks and cones slide in to jump over. Bike: a real bike with spinning wheels on a scrolling road.

## 2026-12-13 · TV Party v2.5 · Claude

- Removed the faint full-room camera layer behind the games and menu (it overlapped the art). Only the kids are shown.
- If no kid cut-out is available, the live camera picture is shown instead so the kids always see themselves in games.
- One hand cursor, always gold, bigger, with a white fill ring.

## 2026-12-13 · TV Party v2.4 · Claude

- The real kid (camera cut-out through the segmentation mask) is now shown in front of the menu (hub, calibration, result): drawn on the overlay layer above the buttons at 80% opacity, so they can see themselves reach for a game. In games the cut-out was already used (v1.5).
- Segmentation masks are on all the time again. The v1.8 theory (masks slow tracking) was wrong: the v2.0 recording showed fresh tracking with masks on; the cursor problem was gain.
- Tested with a fake camera in a headless browser. Not tested: real camera frame rate.

## 2026-12-13 · Spell Battle v5.22 · Codex

- Revive checks for one wrist on each side of the face before the Shield check when a partner is down. Brief tracking gaps preserve the 2.5-second hold, the progress ring appears by the rescuer, and copied reports count pose revives.
- In 3P, health bars follow the tracked players' head positions with spacing if players stand close. On mouse or tap, bars use the three player positions.
- Simulated Revive, Shield and Lightning, 3P rescue, and bar placement at the four target sizes and the reported 1600×851 browser size.
## 2026-12-13 · TV Party v2.3 · Claude

- Hand selection, second recording (parent's Chrome, v2.2): the hand was raised only ~100 px above the shoulder (reach .12 to .17), and the v2.2 lower gain left the cursor at y 575 to 680, below the Start button (y 450 to 525). v2.3: medium gain (y divisor .28H / 2.2 sh, x .24W / 2.1 sh) and a snap radius of 150 px on screens with 3 or fewer dwell buttons (calibration), 50 px elsewhere, so a normal hand raise reaches the button.
- Not tested with the parent's hand after this change.

## 2026-12-13 · TV Party v2.2 · Claude

- Fix: hub/calibration hand selection. A 15 s log recorded in the parent's real Chrome and webcam showed the hand cursor jumping across the whole screen (886,850 → 974,435 → 488,717 → 1303,707 → 0,293 in about 4 s) and only appearing in 6 of 72 samples, so it could never rest on a button for the 1.05 s dwell. Changes: about 1.6x lower cursor gain (x and y), stronger smoothing (.45 → .28), buttons within 36 px of the cursor count as hit, and a 0.4 s grace when tracking drops. Unit check: cursor rises evenly with hand height at close and far distance.
- Not tested: parent's hand on the hub after the fix.

## 2026-12-13 · TV Party v2.1 · Claude

- With a real camera the kid is shown on their own: no cartoon face/body, no costume on top (parent: looked weird). Cut-out in games, camera picture on hub. Cartoon kid + costume remain only for no-camera play.

## 2026-12-13 · TV Party v2.0 · Claude

- New: an orange "往後站一點！Step back!" banner appears (all screens that draw the kids, with a real camera) when a player's shoulders are wider than 45% of the screen, i.e. too close to the camera. Pixel test: banner drawn when close, not when normal. Not tested with a real camera.

## 2026-12-13 · TV Party v1.9 · Claude

- Fix: Shadow Sculptor said "對了" when the player did nothing (parent screenshot, huge hat = person very close to the camera). TV.poseScore now needs shoulder and wrist landmarks with visibility >= .5 and rejects a body wider than 60% of the screen, so junk tracking cannot match by luck. Costume size is capped at 16% of screen height so the hat can never cover the screen.
- Tested: poseScore unit check (stand vs plane = 0, plane = 1, low-visibility = 0, too-close = 0), playtests. Not tested: real camera.

## 2026-12-13 · Spell Battle v5.21 · Codex

- Simplified the opening menu to 1 Player, 2 Players, 3 Players, and Milo. Modes start with camera controls or fall back to click/tap when camera control is off or unavailable.
- Standard 1 Player scales boss health and draws only usable critical spells. Experimental 3 Player adds three camera lanes, individual hearts, and any-pair teamwork for Summon and Santa. Heal, Revive, and round reports include P3.
- Muted simulation covered all four modes and three-player identity, Summon, Heal, Revive, and 1P repeat-cast rules. Physical three-person camera play remains open.
## 2026-12-13 · TV Party v1.8 · Claude

- Fix: hand clicking on the hub menu stopped working after v1.5. Cause (most likely): v1.5 turned the segmentation masks on all the time, which slows pose tracking, and the hand cursor needs fresh tracking (p.seen within .18 s). Masks are now on only while a game runs (setMask(true) after g.init in launch) and off on the hub and calibration screens, as before v1.5.
- Not tested: real camera. Parent to confirm hand dwell-click works on the hub, and to watch game frame rate with the kid cut-out.

## 2026-12-13 · TV Party v1.7 · Claude

- Avatars: the no-camera avatar is now a compact cartoon kid (head, scarf, Santa hat with player band, shirt with player-colour belt, bell bracelets, shoes) instead of long coloured limbs that read as stick figure or pants. Also drawn on the hub and calibration screens, not only in games. With a camera, the kid cut-out (v1.5) is used.
- Tested: headless playtest, all 6 games rendered, no-scroll at 4 sizes (hub and result screens), timed-order test. Not tested: real webcam.

## 2026-12-13 · Spell Battle v5.20 · Codex

- Replaced the Crystal Sanctum roster with Prism Moth, Geode Crab, Aurora Seed, Crystal Golem and Aurora Dragon. Added prism shots, claw strikes, barriers, a targeted slam, and dragon volleys.
- Added articulated wings, claws, fists, staffs and trailing bodies across both levels, plus new attack tells, recoil and healer tethers. Added the five sprites to offline caching.
- Muted simulation passed the exclusive roster, both boss forms, spell counters, prior spell rotations, and articulated canvas drawing.
## 2026-12-13 · TV Party v1.6 · Claude

- Santa's Workshop: toys now grow from small to big while they are built (scale pumps up with progress), and every rep flies a part (icon) from the elf into the toy with a bigger pump. Parts still appear step by step (stuff, sew, bow...).
- Gemini art added in games/lab/tv-party/assets/workshop/ (workshop background, elf waving and cheering, red sleigh, teddy, train, robot, doll, ball, brick dino). Finished toys pop into the Gemini sprite; the drawn stand-ins stay as fallback and while building.
- Tested: headless playtest and screenshots. Not tested: real camera and TV.

## 2026-12-13 · TV Party v1.5 · Claude

- Kids are shown as themselves on the TV, not a stick figure: `TV.drawAura` now cuts the kid out of the camera video through the pose segmentation mask (masks are always on now), and draws a costume on top (Santa hat with a player-colour band, scarf, jingle-bell bracelets, shoulder sparkles). With no camera (mouse/keys) a cartoon kid is drawn instead. Shared by all 6 games that call drawAura.
- Tested: headless playtest (no errors), fake-camera cut-out + sim screenshots. Not tested: real webcam, real framerate with masks on.

2026-12-12 | ChatGPT | Guess Together (games/lab/guess-together/) | v1.0 | Tester Phase 1 only, 60 illustrated cards and shared stars. Menu v1.53. | Node 60-turn test

## 2026-12-13 · TV Party v1.4 · Claude

- New 6th mini-game 聖誕工坊 Santa's Workshop (games/lab/tv-party/js/games/workshop.js), thin v1.0 with procedural drawn stand-ins (Gemini art later): elves build toys on a conveyor belt, an order ticket shows a check per step, each step needs one body move (pump, wave, clap, hammer, reach, jump).
- Toys: teddy (stuff, sew, bow), train (grab, hammer, paint, whistle), robot (grab, hammer, battery, eyes), doll or ball (shape, decorate, wrap), Brick Dino (grab, snap, paint). Tiers: Milo 2 steps and 3 reps, Lucas 3 steps and 4 reps, Nora 4 steps and 5 reps with 44 s timed orders ("來不及了！" and the toy falls off the belt). Toys with fewer steps than the tier get a final "裝禮盒 Gift box" jump step.
- 1P does every station; 2P: P1 left half, P2 right half, the toy is handed across the belt (new toy enters as soon as P1's lane is empty, so the two work in parallel). Done toy: pop + ribbon + bow, then flies into the sleigh (sleigh fills with gifts).
- Reuses engine.js TV.hit / TV.miss combo (every rep is a hit, a finished toy is a big hit, near-misses for jump, pump, hammer and reach, expiry breaks the combo) and g.split for the P1/P2 result chips. Move detectors reuse the Sports Party logic: jump, shoot (pump), throw speed (hammer), plus new wave-flip, clap-close and reach-extend.
- Hub now has 6 cards (grid 6 columns); version badge, offline list and play-record version bumped to 1.4. Mouse/keys fallback without camera: F or click = P1 rep, J = P2 rep.
- Tested headless only: every tier in 1P and 2P, six detectors fed synthetic landmarks at all three tiers, timed-order loss, hub/result no-scroll check and play screenshots at 1280x800, 1180x820, 393x660 and 750x340. Not tested with the real camera, real TV cast audio or real motion.

## 2026-12-13 · Spell Battle v5.19 · Codex

- Practice Level 1 opens with 12 seconds of protection. Co-op enemies now show a charge countdown and target line before a breach can damage a player. Heart-loss callouts and copied reports identify the damage source.
- Increased damage and block readability, added Solo punch feedback, and held successful Solo pose cards for two seconds.
- Muted simulation verified the opening Fireball, grace timer, charge timing, Shield, freeze, kill cancellation, and the existing summon and critical pools. Real camera and TV play remain untested.

## 2026-12-13 · Spell Battle v5.18 · Codex

- Added a critical Fire Dragon animation, hand-origin Lightning, a Summon seal and lunge, Meteor target and ember rings, traveling Quake cracks, Heal charge and pulses, and a golden Revive link and restoration effect.
- Co-op critical bonuses cycle every 30 active seconds through a shuffled pool of all seven damage spells. Summon uses a shuffled pool of all ten animals, with the sprites listed for offline caching.
- Verified all ten sprites exist and exercised the critical rotation, summon pool, and canvas drawing with audio muted in a JavaScript simulation at the four target sizes. Physical camera and TV play were not tested.

## 2026-12-13 · TV Party v1.3 · Claude

- Combo: rising-pitch success sound and a "連擊 ×n" meter with a timer bar per player (team combo in Shadow Sculptor); milestone text at x3, x5, x10; stronger shake, hit-stop and star burst on every hit (engine.js TV.hit / TV.miss / TV.breakCombo; hooked into all 5 games).
- "差一點！" near-miss text and a soft fail sound: Sports Party when a move reached 65% of its threshold, Shadow Sculptor when the pose match was 75%+ at the wall. A near-miss keeps the Sports streak; a real miss resets the combo.
- Result screen: P1 / P2 split with best combo plus team total in 2P (points in Sports, bubbles in Bubble Paint, hits elsewhere), best combo in 1P, bigger pulsing "再玩一次 Again", smaller Hub button.
- Sports thresholds: Milo window x.55 (was .72), Lucas x.82 (was 1.0), Nora unchanged (1.2); shoot raise and swim angles also loosened for the two lower tiers.
- Numbered v1.3 because Dot already shipped v1.2 (hand cursor) the same morning. Tested headless only (simulated skeleton, hand-set poses for the near-miss tests, result screens at 3 sizes, no scrolling); not tested with the real camera, real TV cast audio or real motion.

## 2026-12-12 · Spell Battle v5.17 and TV Party v1.2 · Dot

- Hand selection is the default for the game menus and results. Mouse clicks and touch still work without changing settings. The browser may ask for camera permission; mouse-only play still works.
- Spell Battle starts the menu camera automatically and shares one camera startup with the camera battle. TV Party shows a single reachable hand cursor and a hold ring, without triggering clicks from mouse hover. Lowering your hand rearms selection.

## 2026-12-12 · Spell Battle v5.16 · Codex

- Replaced the eight individual pose lessons with one natural Mandarin voice, using Traditional Chinese scripts. Reused the same lines in the co-op tutorial where applicable. The audio plays in the game tab and is included offline.

## 2026-12-12 · Spell Battle v5.15 · Codex

- Improved hand-menu dwell and added a separate hand-selectable Next Stage button after a Level 1 win. Replay remains available.
- Mirrored the Ice diagram, shortened and showed solo spell cooldowns, and added eight side pose cards and direct monster taps or camera jabs in Milo Solo.
- Standardized Shield timing for taps and camera poses. Show the Revive pose when one co-op player is down.

## 2026-12-12 · TV Party v1.1 · Claude

- Sound: visible "sound off" banner until the browser audio is unlocked (hands-free start never gave it a click or key); all 40 voice lines are now recorded clips (assets/voice/*.mp3, map js/voice-map.js) played through Web Audio so the casted tab carries them to the TV.
- Play record: after every game (and on quit) a compact JSON line (version, tier, players, score, stars, seconds, camera/audio flags, per-game stats) goes to the tracker Progress tab as where "tv-party/<game>".
- Monster Kitchen: one pot per player (P1/P2 colors) with one shared recipe, step pills (catch, stir, soup), per-player stir bars and hands-up status, all players must stir.
- Shadow Sculptor: each wall labeled (you / both / bridge) with a P1/P2 tag per hole, green or amber glow and per-player right-or-wrong; 2P solo walls pick one player.
- Dragon Flight School: about 40 percent slower scroll and spawn with a 4 s get-ready ramp, stiffer direct hand-follow, bigger crystals, hand-height guide per player, control demo line; star targets lowered.
- Jungle Rhythm Vines removed from the hub, replaced by Sports Party 運動派對 (js/games/sports.js): coach demo then ~12 s each of jump, throw, shoot, bike, kick, swim; reps and goals score; P1 and P2 scores plus team total. Procedural stick-figure coach and props (no sprite art yet).
- Version badge is bigger and only shows on the calibration screen. Tested headless only (synthetic skeleton feed, all tiers, 1P and 2P, no page errors); not tested with the real camera or real cast audio.

## 2026-12-12 · TV Party v1.0 · Claude

- New webcam living-room arcade at games/lab/tv-party/ (Tester profile): 5 mini-games (Monster Kitchen, Shadow Sculptor, Dragon Flight School, Bubble Paint Wall, Jungle Rhythm Vines), 1P and 2P, ?kid= tiers, hands-free calibration and hub, 2-second top-corner exit. Art is 5 Gemini sprite sheets and 5 backgrounds, auto-keyed to WebP by tools/tv-party-atlas.py (frame rects in js/atlas.js). Arcade menu v1.51.

## 2026-12-12 · Spell Battle v5.14 · Dot

- Added webcam hand selection to the Spell Battle menu and results. Lower your hand, then raise one hand and hold over a button for about one second. Controls stay available after camera rounds and returning to the game menu. Camera Off, Practice/Tap, or leaving for the Arcade releases the camera. Copy test report remains a normal click.

## 2026-12-12 · Spell Battle v5.13 · Codex

- Made Heal complete after a steady 0.8-second pose, tolerate short pose-tracking gaps, and detect hands at the hips with either elbow visible and out. Added a visible cooldown cue and allowed Heal again once the cooldown ends.

## 2026-12-12 · Spell Battle v5.12 · Codex

- Added a direct Game Menu on the results screen and made the in-game back arrow return to it. Arcade preserves the current profile.
- Enlarged Milo’s lesson pose diagrams. Routed all Spell Battle speech through tab audio. Added recorded cues for Wave 3, positioning, warm-up and the eight solo lessons. Playback failures use an in-tab chime.

## 2026-12-12 · Spell Battle v5.11 · Codex

- Made Milo Solo Level 1 an eight-spell pose lesson with a matching tap button and practice targets. Completing or skipping the lesson opens the existing three-wave challenge as Solo Level 2.
- Made all individual spells available in the solo challenge. Tap Shield grants temporary protection, and the Thunder King's shield blocks damage from each attack spell.

## 2026-12-12 · Spell Battle v5.10 · Codex

- Made summoned animals larger at impact and added stronger first and second strike beats, with colored slash, dive, fire and shockwave effects matched to the animal. Each summon still registers one combat hit.

## 2026-12-12 · Spell Battle v5.9 · Codex

- Distinguished Ice and Wind using each wrist’s position relative to its own shoulder. Moving directly between the two cancels the previous partial charge.
- Expanded Milo Solo to three waves with 14 enemies, escalating health and speed, and a 24-HP Thunder King who briefly shields at half health. Beating an enemy restores one heart.

## 2026-12-12 · Spell Battle v5.8 · Codex

- Added Milo Solo with single-person camera tracking and a tap-only option. Raise either hand or press Zap to beat three slow minions and a short boss. The solo round has a one-heart floor and each defeated enemy restores hearts.

## 2026-12-12 · Spell Battle v5.7 · Codex

- Added a one-heart warning and a bilingual warm-up with a voiced 3–2–1 start. Level 1 victory opens a Level 2 preview.
- Level 2 adds two Crystal Sanctum waves and a Warden who evolves into a faster second form with a fresh health bar. Existing storybook sprites are reused with crystal effects.

## 2026-12-12 · Spell Battle v5.6 · Codex

- Replaced the boss warning with arena wards, a rumble and gradual Hornflame King reveal, a bilingual name card, a filling health bar, and a roar into the existing boss theme. Reduced-motion mode uses a still reveal. Combat begins at full HP with the existing attack timing and spell rules.
- Checked the sequence and canvas bounds at all four target sizes in normal and reduced-motion modes. No playable round reports were available.

## 2026-12-11 · Spell Battle v5.5 · Codex
- MacBook battle cards show large pose diagrams above bilingual names. Each player has a high-contrast three-heart bar with a numeric count.
- Summon animals each have a distinct 3–5 second attack animation and their existing animal sound. Each attack still does damage once, at contact.
- Finished and explicitly stopped rounds send anonymous diagnostic metrics to the existing arcade collector, with local retry until acknowledged.

## 2026-12-11 · Spell Battle v5.4 · Codex
- Camera playtest reports now show team Santa casts, per-player blocks and pose frames, full-heart Heal attempts, and remaining boss HP as a fraction. Dropped retired Ninja-mode metrics and reset the FPS sample window at the start of play.
- Tested camera and mouse report formatting with simulated results. Camera follow-up remains open.

## 2026-12-11 · Spell Battle v5.3 · Codex
- Kept the opening-screen title on one line and tightened the controls column to fit shorter MacBook windows with double-height pose diagrams.

## 2026-12-11 · Spell Battle v5.2 · Codex
- Fixed enemies getting pinned to the right by using the edges of both pose panels as the arena bounds.
- Made battle diagrams and bilingual labels clearer. On MacBook, the opening screen puts the ten pose cards beside the controls and doubles the diagram height.
- Tested JavaScript syntax and enemy movement at both arena edges. MacBook is the target device.

## 2026-12-11 · Spell Battle v5.1 · Claude
- Start-screen pose pictures bigger (about 1.5x: clamp(40px,10vh,88px); 50 px phone, 48 px sideways phone). No-scroll re-checked at all four sizes.

## 2026-12-11 · Spell Battle v5.0 · Claude
- Start screen now shows all 10 spell poses as a picture grid (stick figure + name, TEAM poses gold-outlined; how-to text on wide screens). Landscape phone uses two columns.
- Zhuyin tone marks now sit to the right of the zhuyin letters (was under them): `.zy` = `.zl` letters + `.zt` tone, built by `zyIn()`.
- Tested: no-scroll/no-clip at 1280x800, 1180x820, 393x660, 750x340 start screen. Not tested: real touch.

## 2026-12-11 · Spell Battle v4.9 + shared version badge · Claude
- Version badge (bottom-left) is bigger: font 11-12 px -> clamp(15px,2.2vmin,20px), more opaque, larger pill. Changed in `kit.js` (all kit games) and in Spell Battle's own style; rule added to docs/ai/RULES.md for all future games.
- Tested: badge size and no overlap with game buttons at 1280x800, 393x660, 750x340 on Spell Battle start and wave screens. Not tested: other kit games' screens one by one.

## 2026-12-11 · Spell Battle v4.8 · Claude
- Spell bar split to avoid clutter: Fireball, Shield, Lightning, Wind, Summon on the left; Santa, Ice, Meteor, Quake, Heal on the right (same cards, same highlight and dots).
- STOP is now the flat button at the top right (the big round STOP circle in the middle right is gone). Camera and pointer can still hold it for 2 s; a yellow progress bar shows under the button.
- Tested: headless layout check at 1280x690, 1280x800, 1180x820, 393x660, 750x340 on start, tutorial, wave, victory (no scroll, no overlap, no page errors); hold-to-stop on the top button ends the round after 2 s, and not when the pointer is elsewhere. Not tested: real camera hand/leg hold on the top button, real touch.

## 2026-12-11 · Spell Battle v4.7 · Claude
- Fix: team synergy (+15) fired for a single player (one Lightning hitting 3 enemies paid it twice; one player casting two spells within 0.9 s also paid it). Now it needs a hit from each player within 0.9 s, and pays at most once per 1.5 s.
- Fix: wave 2 goal ("break 2 armors or use Wind") double counted: one Wind on one knight completed it, and one Wind hitting 2 enemies completed it. Now a Wind cast counts once (a Wind that breaks an armor counts as that armor only).
- Fix: victory line showed the goal badge only if the LAST wave's goal was done; it now shows "Goals n/3".
- Layout fixes (no scrolling): left pose bar was cut off at 1280x690 (scaled down at heights up to 740 px); Skip tutorial button covered the mouse practice buttons on the upright phone (raised); start screen buttons were 6 px off screen at 750x340 (tighter spacing); mouse practice buttons stayed on screen over the victory buttons (now hidden when the round ends).
- Tested: headless mouse practice (combo build/decay, synergy true and false cases, 3 goals, no double award, victory text, replay resets state), 1280x690, 1280x800, 1180x820, 393x660, 750x340 on start, tutorial, wave, victory: no scroll, no offscreen or overlapping buttons, no page errors. Not tested: real two-person camera (Ice, Meteor, Quake, Heal, Santa poses), real device audio/touch.

## 2026-12-11 · Spell Battle v4.6 · Grok
- Juice + addiction pass: floating damage numbers, stronger hierarchical screen shake/flash, kill flash + expand ring, bigger charged-cast particles and text.
- Combo / streak system (switch spells to build COMBO xN, score multiplier, floating COMBO text, decays if idle).
- Team synergy bonus when both players land hits close together (+15 + green flash).
- Per-wave short goals shown on wave intro and as HUD progress (Wave 1: 6 kills, Wave 2: break armor / Wind, Wave 3: 4 different spells); +40 score on complete.
- Background lanterns react harder to shake; victory screen celebrates with particles, combo max, goal badge, and “one more round” prompt.
- Tested: mouse practice mode, syntax check, force-spawn + multi-spell casts, combo and goal progress visible, 4 sizes not re-checked this pass. Not tested: real two-person camera, real device audio/touch.

## 2026-12-11 · Spell Battle v4.5 · Claude
- Real art (made with ChatGPT in the parent's Chrome, magenta background chroma-keyed to webp): 4 new Summon animals (dragon, bear, owl, dolphin; now 10 kinds in `ANN`), sprites for the 6 new enemies (bat, slime, ghost, knight, bomber, healer), Santa on his sleigh with 2 reindeer (flipped to fly right to left) and a heal potion. Old drawn shapes and emoji stay as fallback if an image fails to load.
- Tested: all 10 animal and 8 new sprites load and draw, enemies and Santa screenshots checked, bar and buttons fit at 1280x800, 1180x820, 393x660, 750x340, no page errors. Not tested: real two-person camera, sound on devices, real touch.

## 2026-12-11 · Spell Battle v4.4 · Claude
- Santa team combo (6th row on the left bar): both players join their inner hands high above their heads, other arms down, hold 1 s. Santa flies across on a sleigh and drops a heal potion on each player: full hearts, and a downed player is revived. 40 s cooldown. While a team pose is held, single spells from the same poses are suppressed. Mouse mode has a Santa button per player.
- 6 new enemy types (drawn shapes for now, real art to come): Bat (zigzag, weak to Wind = crit), Slime (splits in two unless killed by Fire), Ghost (Fire and Quake pass through, weak to Lightning = crit), Knight (armor: only Wind, Meteor or a Summon animal breaks it, everything else CLANKs), Bomber (throws bombs that hurt BOTH players; Shield blocks, Wind blows bombs away), Healer (heals other enemies +1 every 3.5 s). Wave 1 imps + slimes, wave 2 adds bats, knights, ghosts, bombers; wave 3 adds healers. A tip is shown the first time each type appears. Frozen enemies also shatter for +1 damage.
- Enemies now bounce off the left spell bar. Test hooks: force, spawnOne, spread, hit, santaNow.

## 2026-12-11 · Spell Battle v4.3 · Claude
- Summon: now ONE animal per team cast (from between the two players), only one animal on screen at a time, it runs to an enemy, hits for 2x (SUMMON_DMG) and makes its own animal sound (Web Audio, `animalSnd`, also for the 4 animals still to come: dragon, bear, owl, dolphin). Bigger sprite.
- 4 new spells, each with a camera pose, a button in mouse mode, a hold ring and a sound: Ice (one arm straight out, other down: freezes all enemies 3 s, 1 damage to the nearest; hitting a frozen enemy with anything else shatters it for +1 damage; freezing the boss mid-attack cancels the attack), Meteor (one arm up, other down: big hit, 3x on one enemy, 1 splash), Quake (both arms out low like a ∧: stuns 2 s, pushes minions back, boss takes 2), Heal (hands on hips, elbows out: +1 heart, or the partner's if yours are full).
- Pose bar moved to the LEFT side and shows all 9 spells (2 columns on short landscape phones). The red STOP circle moved to the right in battle. Mouse-mode buttons are two rows (one per player). Tutorial still teaches the first 5 spells only.
- Test report now has a "New spells" line (casts and pose frames).

## 2026-12-11 · Spell Battle v4.2 · Claude
- Fix: team Summon (combo) never fired on a real camera (0 of 4316 frames in the parent's test report). Cause: the two inner wrists had to be closer than 0.9 shoulder-widths, but with fingertips touching the wrists are about 1 shoulder-width apart. Now: inner wrist at least 0.5 shoulder-widths toward the partner at shoulder height, wrists under 1.7 shoulder-widths apart, outer wrist clearly above the shoulder (keeps two people doing Wind from triggering it), hold 0.5 s. If both players' last spell was Summon, it shows "Cast another spell first!".
- Fix: Summon pose frame counter in the test report was never counted (always 0); now counted.
- Summon pose picture redrawn to match the text: side by side, inner arms meet at a spark, outer hand straight up; card and tips text now say the same ("inner arms out so fingertips touch in the middle, outer hand up").
- Test hook bt() also returns summons, pose and tm.

## 2026-12-11 · Spell Battle v4.1 · Claude
- Boss music (synthesized, no files): pre-boss taiko heartbeat that speeds up and ends in a gong; during the boss a taiko beat with a minor-pentatonic flute riff and a low drone; when the boss gets angry a gong hit, faster tempo, extra taiko, shaker and an octave-up flute layer. Follows the mute button and stops when the fight ends.
- Team Summon: random animals every cast (6 per team cast, 3 each, none repeated within a cast, and a cast avoids the previous cast's animals when it can). Now 6 kinds (new: fox, lion); target is 10, so add dragon, bear, owl and dolphin art, then add their names to ANN in index.html.
- Summon damage is an explicit 2x multiplier per animal hit (SUMMON_DMG).
- Pose bar: bigger Summon card with a 2-figure diagram labelled P1 / P2; on short landscape phones the bar moves up so it no longer covers the bottom icon row.


## 2026-12-11 · Spell Battle v4.0 · Claude
- Same spell can't be cast twice in a row (switch spells). Hold a pose longer = charge: release to cast, or hold 1.5 s for a charged cast with +25% damage (ring fills, "CHARGED +25%").
- Summon is now a TEAM pose for 2 players: stand side by side, touch fingertips in the middle, outer hand up (hold 0.6 s). 3 different animals per player.
- Revive: every 6 kills (or 12 s while someone is down) a heart drops; shoot it with Fireball to revive (2 hearts). Or the other player puts hands on head for 2.5 s (revives with 1 heart).
- Boss stays in place (no flying/swaying) and animates: wind-up pose with red glow, then attack pose with a shockwave (Gemini poses in assets/boss-windup.webp, boss-attack.webp). Orb shots also use the attack pose.


## 2026-12-11 · Spell Battle v3.9 (was Ninja Move Party) · Claude
- Target party removed; the game is Spell Battle only. Renamed "Spell Battle 法術大戰" (title, start screen, arcade menu). Folder games/lab/move-party/ kept so links and offline cache still work. Start screen now has one camera button plus a mouse practice button.


## 2026-12-11 · Ninja Move Party v3.8 (Spell Battle only) · Claude
- Harder: a spell can't auto-repeat while the pose is held (leave it ~0.3 s first); Fireball cooldown 1.5 s; Lightning hits the boss 2x (was 4x); 3 waves (6/7/8 enemies, wave 3 two at a time); minions 2-3 HP; boss 60 HP and angry below 50% (faster blasts and orbs).
- New art: sprites for minion, shooter, boss and angry boss (Gemini, keyed webp).
- Lightning A (sky strike: storm cloud, a bolt falls on each enemy) and Wind A (tornado flies from player to each enemy, then pushes it back); spells now travel to the enemy.
- New 5th spell Summon (one arm up, other arm out): 3 random animals (tiger, wolf, panda, eagle) run to enemies and bite. Tutorial now 5 steps; pose bar and practice buttons have a 5th row; compact pose bar on narrow phones.


2026-12-11 | Claude | Ninja Move Party (games/lab/move-party) | v3.7 | Spell Battle only: storybook-style spell art made with Gemini (assets/spell-fire|lightning|wind|shield.jpg, black background drawn additively): art on the flying fireball and its hit, lightning burst on every enemy, tornado on every enemy and at the caster on Wind, rotating glowing shield bubble; spell sounds given extra layers (crackle, thunder rumble, leaf swirl, chime arpeggio). Party mode untouched. Gemini cannot make audio files, so sounds stay synthesized | headless 3 sizes (Mac, phone upright, phone sideways) no scroll, no page errors, screenshots of all four spells; real camera/TV/audio on a real device NOT tested

2026-12-11 | Claude | Ninja Move Party (games/lab/move-party) | v3.6 | Lightning pose looser (wrist clearly above nose, or elbow above nose when the wrist is out of frame, each arm roughly above its own shoulder); P1/P2 identity after crossing now uses shoulder width as well as position (size only when the two are close); stand phase uses a dashed centre line with P1/P2 side labels instead of boxes; new 'Step back / Step closer' banner + voice (stand, tutorial, wave intros) when hips/hands/head are out of frame or the person is too big/small, and the stand countdown waits while it shows | headless fake-landmark tests (Lightning with wrists on/off frame, one hand up, crossing, framing cases), 4 sizes no scroll, no page errors; real camera and TV cast NOT tested; 'back'/'closer' mp3 clips not yet recorded (falls back to device voice)

2026-12-11 | Claude | Ninja Move Party (games/lab/move-party) | v3.5 | Voice lines now play as recorded clips (voice/*.mp3, Google TTS) from the page so Chromecast tab cast carries them with the music; falls back to KAVoice if a clip fails. New start-of-battle stand phase (camera only): P1 left / P2 right zones, 3-2-1 countdown when both are in place, then players are locked (one player alone for 6 s starts 1-player; Skip button). Offline list includes the clips. | headless 4 sizes (stand logic via __test.stand, no scroll, no page errors); real TV cast not tested

2026-12-11 | Claude | Ninja Move Party (games/lab/move-party) | v3.4 | Camera asks for 640x480 (4:3) instead of 640x360: on a MacBook Air camera 640x360 is a cropped slice (looked zoomed in, knees never seen); 4:3 shows the full sensor view. Found by comparing live frames in the user's Chrome | live camera check

2026-12-11 | Claude | Ninja Move Party (games/lab/move-party) | v3.3 | Camera diagnostics in the test report (camera name, stream size, zoom control, number of stream size changes); resets camera zoom to minimum when the camera exposes zoom. Page code has no zoom; shifting/zooming is likely the Mac camera's own Center Stage | node syntax, headless playtest

2026-12-11 | Claude | Ninja Move Party (games/lab/move-party) | v3.2 | Camera shows full frame (no zoom-crop); bigger instruction text; new spell effects (fireball glow+trail+explosion, 2-layer lightning, 3-ring wind with leaves, pulsing shield, screen tint, rings) and synthesized Web Audio sounds per spell; no segmentation in battle; detect() stops on end screen; errors reset per round | node syntax, headless playtest 4 sizes, no scroll, no page errors

2026-12-11 | Claude | Ninja Move Party (games/lab/move-party) | v3.1 | Spell Battle: fixed Play Again (null #tm), real camera body/face instead of ninja, 4 spells (Fireball, Shield, Lightning, Wind) with a side bar, tutorial with Skip and ON/OFF, easier Fireball, live pose badges, one minion at a time, life bars on all enemies, a random critical spell (x2) every 30 s, P1/P2 locked at start | Playwright at 4 sizes (no scroll, no errors), fake-landmark poses, full win and lose runs, Play Again twice; real camera not tested

2026-12-11 | Claude | Ninja Move Party (games/lab/move-party) | v3.0 | New Spell Battle mode (2 players, co-op): held poses cast spells (Fireball = hands together at the hip, Shield = arms crossed at the face); wave 1 minions, wave 2 minions that shoot, then an oni boss with a shield-me blast; hearts per player, win/lose screen, practice buttons for mouse/touch; Target party mode kept; test report has a Battle line + pose-frame counts; STOP needs a 2 s knee hold in battle | Headless Chromium 4 sizes (start, intro, waves, boss, end: no scroll, no errors), full win and lose runs via __test, fake landmarks checked that idle/hands-up/arms-wide/chest poses do not trigger spells; real camera and real-person pose thresholds NOT tested

2026-12-11 | Claude | Ninja Move Party (games/lab/move-party) | v2.0 | Whole-body ninja: MediaPipe body mask turns the real person into a black ninja silhouette (skeleton fallback if mask fails); animated ninja world (3 scenes: moonlit dojo, bamboo forest, snow mountain; lanterns flash on pops, torches, petals/fireflies/snow); action recognition with on-screen callouts (jump, kick, slash, hands up, duck) and a "Ninja Says" challenge (+5); camera-background toggle; test report now includes mask ms and actions seen | Headless Chromium 4 sizes, fake skeleton + fake mask screenshots of all 3 scenes, Ninja Says flow via __test; real camera, mask output format and action thresholds NOT tested

2026-12-11 | Claude | Ninja Move Party (games/lab/move-party) | v1.3 | Ninja costume drawn over each tracked player (black suit, hood with eye slit, headband in player color, red sash); hands-free STOP: hold a knee on the STOP circle 1.2 s (also a tap button and Esc) | Headless Chromium 4 sizes + fake-skeleton screenshot and knee-stop test; real camera not tested

2026-12-11 | Claude | Ninja Move Party (games/lab/move-party) | v1.2 | Phone-friendly (2 players, bigger targets, fps readout, upright-phone layout) and a test report (device, camera, model, fps, detect ms, players seen, pops, errors) shown on the end screen with a Copy button; last 10 reports kept in localStorage key mp.reports | Headless Chromium at 4 sizes incl. camera-error path; real camera not tested

2026-12-11 | Claude | Ninja Move Party (games/lab/move-party) | v1.0 | New Tester game: webcam + MediaPipe pose tracking (up to 3 players), ninja targets popped by hands/head/knees, bombs to dodge, 60 s round, mouse fallback | Headless Chromium at 4 sizes (no errors, no scroll, __test hook); camera and pose model NOT tested (CDN blocked in sandbox)

2026-12-11 | ChatGPT | Shrimp Life | v4.2 | Animated live shrimp, bait approach and retreat, species-specific rod resistance, safe tension landing progress and continuous drag controls | Independent Node VM 15 full sessions with natural fishing and actual pull controls; physical device/browser pending

2026-12-11 | ChatGPT | Shrimp Life | v4.1 | Single Taiwan RPG home entry, chapter camp, JRPG dialogues, prawn sprite atlas and painted underwater/prep/grill/peel/dining backgrounds | Node VM 15 campaign runs and rendered asset path; browser/device untested

2026-12-10 | ChatGPT | Shrimp Life | v4.0 | Underwater shrimp agents, 5-part drag rig assembly, 5 recipes, richer diner moods, 5 fictional Taiwan venues, 3 NPC tournaments and friendship stories/missions | Node VM all 15 campaign runs plus drag rig, recipes, tournaments, friendship rewards; hardware/browser not available

2026-12-10 | ChatGPT | Shrimp Life | v3.1 | Recurring original NPC cast, chapter dialogue, character directory and guest quests/friendship; swipe casting/hooking/tension, individual drag-to-plate and drag-to-feed | Node VM all 15 campaign runs, pointer tests, raw rejection and cooking stop, NPC reward; physical/browser untested

2026-12-10 | ChatGPT | Shrimp Life | v3.0 | Five-chapter RPG, XP/levels, tackle shop, 3 bait types, collection, depth and false signals, tension, prep, grill hot spots and timed dining; portrait float closeup | Node VM all 15 campaign runs, gear, failure, pause and zero catch; hardware/browser unavailable

2026-12-10 | ChatGPT | Shrimp Life | v2.0 | Burnt shrimp discarded, zero-to-three star results, distinct sauce preferences and animated dining, guided Milo, pause/exit confirmation and incremental catch records | Node VM all three profiles and fail/replay/exit paths; browser and hardware untested

2026-12-10 | ChatGPT | Shrimp Life | v1.3 | Traditional Chinese-only game UI, canvas/HUD, accessibility labels and AI Tester entry; profile keys and gameplay preserved | Node VM full loops and source checks, browser untested

2026-12-10 | ChatGPT | Shrimp Life | v1.2 | Multi-stage float, tap cooldown, pool/bait differences, seven-step tactile peeling, pixel cooking feedback, ambient sound and encouragement | Node VM full loop all three profiles, early tapping, undercooked gate, record idempotence; browser and physical devices untested

2026-12-10 | ChatGPT | Shrimp Life | v1.1 | AI Tester entry and isolated AI-test storage; no tracker loaded in AI mode | Source checks; browser untested

2026-12-10 | ChatGPT | 蝦蝦樂 / Shrimp Life (games/lab/shrimp-life) | v1.0 | New pixel-art Tester game: pool and bait selection, float timing, weighing, two-sided grilling, peeling, eating, profile records; arcade v1.49 | Independent Node VM gameplay QA and JS syntax passed; browser executable missing, physical iPad/audio untested

2026-12-10 | ChatGPT | Shared AI documentation | - | Backfilled prior Piano Pals, Christmas Family Party, Card Pack Opener, Baba Bank, Lumi Journey and Animal Workshop work in docs/ai/logs/2026-12-10-chatgpt-history-backfill.md; no game changes | Cross-checked commit history and registry; no gameplay retested

2026-12-09 | Claude | 水豚探長 / Captain Capybara (games/lab/detective-reader) | v6.0 | Epic series intro on the first Start tap (about 12 s, tap or ⏭ to skip, skipped for reduced motion): rotating sunburst, big ？, Captain rises as a silhouette then the title slams in with flash and shake, Piggy and Ducky slide in, ends on 'A new case awaits you!'. Synthesized anthem (drone, timpani, rising arpeggio, brass hit, hero theme, final chord; follows the shared mute) plus narrator voice lines through KAVoice. Deliberately not tied to case 001 so it works for every story; tap the title on the start screen to replay. Start-screen title glows. | Playwright 393x660 and 750x340: frames at 6 timestamps, skip button, hand-off to the story; sound and voice not heard on real devices

2026-12-08 | Claude | 水豚探長 / Captain Capybara (games/lab/detective-reader) | v5.9 | Dialog audit: every chunk of story, meet, reveal and interview text checked by script; only spoken lines are bubbles (the trophy engraving stays narration). Fixed a continued quote taking the wrong speaker (Captain's last reveal line was Piggy's). Piggy, Ducky and Captain cheer lines in the quiz and goalkeeper game are now speech bubbles, not toast banners. | Script listing every chunk as narration or bubble with speaker; Playwright 393x660 quiz bubble check

2026-12-08 | Claude | 水豚探長 / Captain Capybara (games/lab/detective-reader) | v5.8 | Quote-aware sentence splitting (a quote with ？/！ inside is one speaker's bubble, so 我是水豚探長 is now in the bubble). New story page: Coach phones the Captain for help, then the Captain answers. Page 3 shows the trophy close-up again (no clubhouse zoom). Face art swaps in by mood: coach_worry.webp, frog_sad.webp (caught); other characters keep their normal face. New club_empty.webp (trophy gone, dust ring) used for the clubhouse while the trophy is missing; the reveal keeps the full shelf. Each question now has exactly one correct answer. Celebration now has a Web Audio fanfare, sparkles and cheer (clip stays silent). | Playwright 393x660 story/reveal/quiz DOM checks and screenshots; sound and real devices not tested

2026-12-08 | Claude | 水豚探長 / Captain Capybara (games/lab/detective-reader) | v5.7 | Added assets/celebrate.mp4 (1.4 MB, 960x540, no audio): Flow clip made from a start frame built from the game's own character art (Captain, Piggy, Ducky, Coach, Rabbit, Fox, Frog, Bear, Auntie plus trophy), replacing the first clip where the capybara looked like a beaver and characters were missing | clip plays in headless Chromium (frames advance, no errors)

2026-12-08 | Claude | 水豚探長 / Captain Capybara (games/lab/detective-reader) | v5.6 | Case-solved celebration on the result screen: full-screen overlay that plays assets/celebrate.mp4 (Google Flow clip, 8 s) with a confetti burst, tap to skip; confetti only if the clip is missing (the clip is not in the repo yet); skipped video under reduced motion | confetti path tested headless at 393x660, no errors; video path untested until the file is added

2026-12-08 | Claude | 水豚探長 / Captain Capybara (games/lab/detective-reader) | v5.5 | Tapping an object now zooms the room art in on that object (ring, or its i_<id> sticker enlarged once made) and the text is a Captain speech bubble at the top, not the bottom box; zoom ends when the text ends. Cast in explorable rooms drawn at 68% size so the map reads bigger | headless run, no page errors, no scrolling at 393x660 and 750x340; real touch not tested

2026-12-08 | Claude | 水豚探長 / Captain Capybara (games/lab/detective-reader) | v5.4 | Opening field scene: characters smaller, frog now guards the goal and fox swapped to the lower right. Story page 2 split in two: trophy close-up (original SVG placeholder with the engraving 友誼第一，比賽第二 as real text with zhuyin), then a zoomed shot of the clubhouse shelf with the trophies. New mood system: motion plus a small mark (sparkle, shake with !, sweat drop, ?, z) chosen from the words of each line and shown on the speaker; no new face art | headless run with no page errors; screenshots at 393x660 and 750x340; real touch and sound not tested

2026-12-08 | Claude | Story Maker (games/lab/story-maker) | v3.19 | Batch Google Photos upload stalled on book 1 at "The End" with a full movie bar (iPad never fired the recorder's stop event): stop now has a 12 s fallback + requestData. Shared gphotos.js: queue write rejects on abort/full storage (was a silent hang), 120 s upload-stall timeout, 45-60 s timeouts on helper/Google calls so a stuck book fails and the batch moves on | headless 3-book batch with stubbed uploader finishes; real iPad Safari not tested

2026-12-08 | Claude | 水豚探長 / Captain Capybara (games/lab/detective-reader) | v5.3 | Item button grows to 64px once its sticker loads so the tap target matches the visible sticker (found by Gemini review; other Gemini points were already handled: stopPropagation, green visited ring, check badge) | page loads, no errors

2026-12-08 | Claude | 水豚探長 / Captain Capybara (games/lab/detective-reader) | v5.2 | Item hotspots now render assets/art/i_<id>.webp as a sticker (ring shown until the image loads, ring kept if the file is missing); art files not made yet. index.html edited directly because the pieces (style.css, art.js, engine.js, hooks.js, assemble.py) are not in the repo | page loads with no errors; stickers themselves not yet tested (no art)

2026-12-08 | Claude | 水豚探長 / Captain Capybara (games/lab/detective-reader) | v5.1 | Visual-novel rebuild (layout C): isometric room art per scene, sticker characters with speech bubbles and name tags, long talk split into tap-to-continue chunks, small bottom dialog box for narration; detective walks around rooms and between rooms, sidekicks follow or roam; Lucas removed (the kid plays Captain Capybara); no emojis; pond room and item art still placeholder (ring markers) | 4-size no-scroll test (EN on/off), full playthrough, mini-game 5/5, zhuyin table regenerated

2026-12-08 | Claude | 水豚探長 / Captain Capybara, was Detective Lucas (games/lab/detective-reader) | v5.0 | Renamed 水豚探長; caped capybara (original SVG, placeholder-quality art) is the star on title, intro and reveal; ◀ 上一頁 back button on every story page (visited pages skip the reading timer); richer personalities for Captain (yawns, hot springs, calm), Piggy (loud, timid, foodie) and Ducky (shy, list-maker) with in-character reactions to right/wrong answers and clues; case numbering (案件 001) and per-case mini-game: 小青守門 (read the sign 左/中/右, tap the direction, 5 shots, replayable from the result screen; answers tracked as reading-left-right); arcade menu v1.47 | Playwright: no-scroll at 4 sizes x EN on/off for 13 screens, full playthrough, back button, mini-game right and wrong answers, no page errors; real sound/touch not tested

2026-12-08 | Claude | Detective Lucas (games/lab/detective-reader) | v4.0 | Longer intro (8 pages) with town and trophy background; team of 水豚探長 (Captain Capybara), 小豬 (Piggy, bad advice) and 小鴨 (Ducky, helpful hints); each suspect has role, morning and a quote; suspect Duck replaced by Frog; harder case: hidden clues unlock after asking or checking, decoys (bun crumbs, tool bag), accusation lists mixed statements and evidence; catch unlocks after 6 questions + 4 objects + a provable lie; sentence-level highlight while reading; 🔊 buttons on long options | Playwright full playthrough at 4 sizes, EN on/off; screenshots checked; no page errors, no scrolling; real sound/touch not tested

2026-12-08 | Claude | Detective Lucas (games/lab/detective-reader) | v3.0 | True detective game: 4 places (clubhouse, field, snack stand, pond), tap objects to inspect, tap animals and choose which questions to ask, evidence notebook, then accuse: culprit, which statement was a lie, which evidence proves it. Story pages now read aloud automatically with zhuyin and a moving highlight on the character being read | Playwright full playthrough at 4 sizes, EN on/off, wrong picks included; highlight seen; no page errors, no scrolling; real sound/touch not tested

2026-12-08 | Claude | Detective Lucas (games/lab/detective-reader) | v2.0 | Rebuilt as a 豬探長-style mystery: story pages with before/after animated scenes, meet 4 suspects, ask 4 animals and check 3 objects (each needs reading + a question), then pick the culprit AND the clue that proves it; confession scene | Playwright full playthrough at 4 sizes, EN on/off, wrong answers on spot, culprit and proof steps; no page errors, no scrolling
2026-12-08 | Claude | Detective Lucas (games/lab/detective-reader) | v1.1 | Story, questions and buttons now in Traditional Chinese with zhuyin (EN button shows English); zhuyin table generated by tools/gen-detective-zy.py | Playwright at 4 sizes, EN on and off, no page errors, no scrolling
2026-12-08 | Claude | Detective Lucas (games/lab/detective-reader) | v1.0 | New thin sample in Tester: single-file reading RPG, 1 case (6 pages, 6 questions); speed gate, re-read on a wrong answer, shuffled answers; arcade menu v1.46 | Playwright playtest via __test at 4 sizes, no page errors, no scrolling; real touch/sound not tested
2026-12-08 | Claude | docs | - | Added AI_START_HERE.md, docs/ai/*, tools/gen-game-registry.py | registry script ran; no game code changed
2026-12-04 | Claude | Wand Academy (games/lab/wand-art, games/lucas-wand) | Nora v2.18, Lucas v1.26 | Finn added to a Year 3 memory window, Theo to a Year 4 one; finale videos rebuilt | finale re-rendered
2026-12-04 | Claude | Wand Academy | Nora v2.17, Lucas v1.25 | Finale memory windows show the aged classmate portraits | finale re-rendered
2026-12-04 | ChatGPT | Wand Academy | Nora v2.16, Lucas v1.24 | Classmates (Mei, Iris, Wren, Sunny, Juni, Opal, Celeste, Finn, Theo) age in Years 2-4; commit a96ee99. Finale videos were NOT updated by this change | verified later by Claude
2026-12-03 | Claude | Wand Academy | Nora v2.12-2.14, Lucas v1.14-1.16 | Skin-tone fix on Year 1 stills; kids grow Year 1 to Year 4; new portraits and Year 4 scenes; finale pipeline in tools/wand-finale/ | Playwright, finale render
2026-12-03 | Claude | Family Zoo (games/family-zoo) | v1.3, v1.4 | Land expansion 1,000 coins; removed in-game player picker; arcade menu v1.27 removed it from Lucas's profile | Playwright, 3D library did not load from CDN in the sandbox so the v1.4 in-browser check was incomplete
2026-12-02 | Claude | Story Maker (games/lab/story-maker) | v2.x-3.x | Page-by-page book maker, save-loss bug fix, 20 backgrounds, linked steps | playtest
2026-11-28 | Claude | Wand Academy | Nora v2.5, Lucas v1.7 | Year 3 painted art | Playwright caught a late-loaded art bug, fixed
2026-11-28 | Claude | Mini 4WD (games/lab/mini4wd) | v1.8-v2.5 (now v3.8 on 2026-11-29) | Chapter 2 build-a-car, store, jobs, cups, 20 car bodies | layout checks on 4 sizes
2026-11-27 | Claude | Mini 4WD | v1.1-v1.7 | No-scroll pager, zhuyin tone, camera modes, ChatGPT-made rear-view cars | layout checks on 4 sizes
2026-11-26 | Claude | Runway Sketchbook (Nora, Lucas) | v1.x | Learning jobs, picture hints, boys' items | regression playthroughs
2026-11-21 | Claude | Whole arcade | menu v1.x | Moved to GitHub Pages; bilingual names; icons; zhuyin tone fix | manual
