# 四驅小隊 v3.4.1 testing report

Release commit [3372eaf](https://github.com/aronliu21-arch/kids-arcade/commit/3372eafcda8e2bda67c28f159b7079f3c5021466). [GitHub Pages Tester](https://aronliu21-arch.github.io/kids-arcade/games/lab/mini4wd/?kid=tester&build=341-final).

**Environments.** Cloud Chrome on GitHub Pages and automated Linux Chromium and WebKit 26.5 at 390×844, 844×390, 768×1024, 1024×768 and 1440×900. Emulated dimensions do not stand in for physical iPhone and iPad validation. Tests used synthetic hero and team names, isolated storage, and blocked outbound telemetry. Dedicated race tests advanced the clock and seeded competitive builds. The independent starter test paid for the car and upgrades from normal balances before winning.

| ID | Requirement | Result |
| --- | --- | --- |
| 1 | Fresh player opens game | Passed in all five Chromium viewports and on the deployed Tester page. |
| 2 | Gender selection | Both buttons exercised in the five-size Chromium sweep. |
| 3 | Ten selectable appearances | All ten selected at every Chromium viewport. |
| 4 | Artwork loading | Body art decoded at each size. New component and cast art decoded in the offline suite. |
| 5 | Hero naming after appearance | Passed in Chromium and on Pages. |
| 6 | Selected hero in story | Opening scene used the selected profile. Live G4 appeared in exploration. |
| 7 | Team naming at formation | Passed precisely at the team-formation line across all five WebKit viewports. |
| 8 | First personalized car naming | The normal kit purchase opened naming. Verified with the tester's actual starting balance. |
| 9 | Reload persistence | Seeded child-profile customization and car rename persisted across reload. |
| 10 | Existing save preservation | A seeded older profile retained points and existing fields after car naming. |
| 11 | Tester isolation | Separate tester settings, transient progress and direct checks that seeded child records remained untouched. |
| 12 | All 25 races playable | All 25 finished through the Chromium race interface. The later events used seeded builds. |
| 13 | Victory unlocks next race | All 25 sequential wins advanced correctly. Normal first purchase path also unlocked the next event offline. |
| 14 | Loss allows retry | Deliberate course-out, same cup retained, free repair and retry available. |
| 15 | Locked item shading | Real artwork and lock state verified in the store. |
| 16 | Locked purchase and equipment | Blocked direct buy, locked options excluded from fitting, and snapshot loads validate ownership and availability. |
| 17 | Cup victories unlock parts | Verified purchase lock before a win and validated cup IDs and collection counts across the catalog. |
| 18 | Secret discovery gate | Verified victory alone kept a secret item locked, then discovery enabled the same purchase. |
| 19 | Fifty genuine illustrations | All 50 unique part files decoded, with matching ID and category counts. |
| 20 | Parts affect racing | All 50 produced finite changed stats. Tested actual vehicle builds in the race UI. |
| 21 | Car reflects equipment | Visually inspected garage and racing screenshots; all ten rear-view shell images decoded. Every part permutation has not been visually inspected. |
| 22 | Recruitment | Kai and Benny conversations and joining passed. Roster integrates six new character illustrations for eight teammates total. |
| 23 | Two active teammate effects | Kai and Benny selected together; race completed and friendship incremented. Other pairings need additional balance playtesting. |
| 24 | Automatic race mode | Passed all 25. |
| 25 | Interactive race mode | Actual timed straightaway boost used successfully, with feedback and a result count. |
| 26 | Educational power-ups | Correct pit answer extended the timed boost; travel lesson also provided an explanation after a wrong answer. |
| 27 | Affordable repair | Real course-out produced free repair before retry. |
| 28 | Exploration | Walked, collected the lap chart and received NT$50 on the public build. |
| 29 | Chapter transitions | Verified the opening through race entry and chapter-ending continuation in the championship tests. |
| 30 | Five chapter endings | Won all five championship races and checked associated trophies and ending scenes. |
| 31 | Chinese and English | Both displayed on the tested flow at all five sizes. Full translation copyediting remains open. |
| 32 | Zhuyin layout and completeness | Built-in source character coverage audited. Verified that Zhuyin sat to the right of the characters in the opening dialogue at all five WebKit sizes. Full word-by-word contextual Taiwan pronunciation audit remains open. |
| 33 | Voice narration | Shared Taiwan Mandarin narration code preserved. Physical iOS voice availability and audio quality remain unverified. |
| 34 | Accessible controls and clipping | Tapped through the hero picker, team name, and walk/collect controls at all five WebKit sizes. Exhaustive buttons and physical keyboard/safe-area coverage remain open. |
| 35 | Broken images | All production expansion sprites decoded, including all fifty items, ten rear bodies and the eight teammate and three Rex portraits. Legacy art outside the tested flow was not exhaustively rechecked. |
| 36 | Critical browser errors | No page exceptions in completed Chromium gameplay tests. |
| 37 | Mobile performance | Gameplay completed on mobile-size browser contexts. No physical-device frame-rate or memory measurements. |
| 38 | Offline play | Cleared network after caching; opened, purchased and named the car, loaded assets, won a real race and unlocked the next cup. |
| 39 | Dashboard integration | Actual shared tracker queued two geography attempts and a discovery milestone in isolation. Production dashboard delivery still needs confirmation. |
| 40 | World Championship and endgame | Actual seeded World Championship race won, trophy and conclusion shown, replay unlocked. |

**Release decision.** The campaign is playable on GitHub Pages under Tester. Physical Safari, device voices, full contextual pronunciation review and end-to-end dashboard delivery remain acceptance checks for the children's Arcade listing.

**Start instructions.** Tap Start, Tester, then Ch 2: cup day for the short route into the competition town. Choose and name a hero. Race route opens the chapter stops and walkable discoveries. Race arena opens tuning, teammate selection, pit lessons, automatic races and timing races. To play from the beginning, choose the main Racer button at the menu.

## v3.4.2 regression checks

- Won the Taipei Final, chose **Back to town**, and verified that the first ending played. Interrupted it and recovered it from the earned chapter's route tab. Verified that an older save with a recorded win and no ending flag could also open the scene.
- Ran the starter loss at 844×390. The result offered a specific upgrade based on a comparison of simulated lap times. **Tune and retry** was immediately reachable, and the shop button opened the recommended part. The custom hero name appeared once in the live board and result.
- At all five viewport sizes, chose each of the ten racers and checked their unique bilingual descriptions. The white Back button displayed dark Chinese text. Story dialogue showed one hero name and used the full-size scene character without the inset portrait. Naming dialogs likewise use one image.
- Verified the battery lesson's merged card sends both passages to narration automatically and on replay. Checked both bilingual and Chinese-only payloads through the shared voice interface. Physical device audio remains a separate check.

## v3.4.3 regression checks

- At phone portrait, phone landscape and tablet landscape sizes, tapped words in a racer bio, story dialogue and a garage lesson. Checked the voice payload for the single tapped token and correct language, including Chinese with English-only automatic narration. Confirmed word taps do not advance the story, Next still works and the full lesson speaker still sends both passages.
- Ran the Hills practice track in top and chase camera views. The repeated ramp arrows are gone. The road's slope colors, simple bilingual slope labels and racing physics remain.

## v3.4.4 regression check

- Tapped Cheer during a practice race and checked that its displayed team line was sent to the voice interface for bilingual, Chinese-only and English-only modes. Verified the manual button with automatic narration off and verified global mute suppressed it. Timing mode still delegates the button to Boost.

## v3.4.5 targeted browser regression

Local Chromium checked 390×844, 844×390, 768×1024, 1024×768, and 1440×900. The tested paths exercised the real generated game UI for the illustrated batteries lesson, optional bonus question, narration calls and teacher cheer, job exit, locked inventory, current versus preview tire performance, incomplete competition build, and first car naming. Speech output was intercepted to verify the text dispatched. Physical iOS speech output was not exercised. The balance simulation completed a legal winning time for all 25 competitions.
