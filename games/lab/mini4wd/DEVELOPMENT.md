# Mini 4WD Racers development and release checklist

Baseline audited: 376115b. Expansion 613f525 only modified generated HTML. The source still held the five-cup draft. Live tester showed v3.2 and opened the tester shortcuts in Chrome. The arcade listing remains tester-only. The v3.3 changes are an integration milestone.

Status vocabulary: Not started, Implementing, Implemented, Tested, Verified on deployed game, Blocked. A status here applies only to the work named in that row. Git history for this directory identifies the change set containing each row.

| Assignment | Status | Source / evidence | Tests and remaining work |
| --- | --- | --- | --- |
| 1. Source, generated output, live build, assets, storage, physics, arcade, deployment audit | Tested | build.py, src/, index.html, root kit.js, tracker.js, voice.js, sw.js, stamp-updated.yml | Recovered all IDs c1–c25 from 613f525. Baseline tested from the public tester URL. |
| 2. Progress tracking, independent work, regular commits, no paid services | Implementing | DEVELOPMENT.md and Git history | Record every verified integration and test. Preserve ongoing handoff. |
| 3. Responsive layout and isolated child/tester saves | Implementing | 05-ui.js, 08-main.js, main.css | Profile records keep their existing keys. Tester uses a separate settings namespace and in-memory campaign saves. Test existing saves, touch controls, and all five viewports. |
| 4. Traditional Chinese, English, Taiwan voice and textbook Zhuyin | Implementing | 03-text.js, 00-zy.js, voice.js | Added missing source characters without deleting audited phrase overrides. Audit contextual Taiwan readings, user-entered names and mobile layout. |
| 5. Ten heroes and personalization | Implementing | 05-ui.js, 07-race.js, 08-main.js, art/hero-*.webp | Existing 40 assets and character selection/name/team flow. Verify all appearance/expression contexts, add first build car naming and later rename, audit residual hero-specific copy. |
| 6. RPG, mystery and illustrated visual direction | Implementing | 01-data.js, 09-ch2data.js | Extend legacy first episode and town with location-specific narrative, mystery and true RPG progression. |
| 7. Five story chapters, each with five competitions | Implementing | 09-ch2data.js, 11-ch2.js | Five sets of race definitions and location labels restored. Write and integrate five substantial chapter arcs, objectives, exploration, engineering lessons, chapter endings and rewards. |
| 8. 25 competitions, win unlock, retries, trophies and requirements | Implementing | 09-ch2data.js, 11-ch2.js, tests/balance.cjs | No calendar, grade or race-fee gate. Next race requires a victory. Loss allows tuning and retry. Existing four track layouts are shared. Add location-specific track features, race briefings, scale entry and progression, test acquisition path and add bespoke trophies/discoveries. |
| 9. Eight recruitable teammates and two active abilities | Not started | Existing Kai/Benny illustrations and dialogue | Add recruitment, illustrated roster, friendship, active selection and gameplay benefits. |
| 10. Automatic and interactive fixed-lane race modes | Implementing | 02-sim.js, 07-race.js | Existing automatic fixed-lane race. Interactive timing and educational power-ups pending. |
| 11. Exactly 50 additional components and physics | Not started | 02-sim.js, 09-ch2data.js, 10-carart.js, 11-ch2.js | 10 body, 7 motor, 5 gear, 6 tire, 6 roller, 4 chassis, 4 wing, 4 battery, 4 stabilizer/damper. Each requires bilingual tradeoffs, catalog ID, genuine art and equipment/stat integration. Keep baseline parts. |
| 12. Five component collections, lock enforcement and endgame rewards | Not started | 09-ch2data.js, 11-ch2.js | 10 initially available, 10 after each of Chapters 1–4, individual victory gates and secret discoveries. Add shaded item cards, shared validation and Chapter 5 awards. |
| 13. Artwork production, Drive originals, optimized versions and catalog | Implementing | art/, assets/, Drive links below | Existing hero catalog found. No new artwork created in this milestone. Inventory recovered source archive, reuse approved art, then produce component angles, new portraits, scenes, locations, track environments, trophies and discoveries. Publish optimized files and record integration in master catalog. |
| 14. Car customization and previews | Implementing | 10-carart.js, 11-ch2.js | Existing body, motor, gears, tires, rollers, wing and paint. Add name, chassis, batteries, dampers, applied stickers/team logo, matching previews and multiple saved builds if practical. |
| 15. Clickable and walkable exploration | Implementing | 11-ch2.js | Existing clickable town. Add chapter world map, walkable levels, NPC quests, locations, blueprints and secret discoveries. |
| 16. Affordable repairs and engineering feedback | Not started | 07-race.js, 11-ch2.js | Add damage, adjustment, battery recovery, mechanic assistance and free path to retry. |
| 17. Adaptive education and useful feedback | Implementing | 01-data.js, 06-garage.js, 09-ch2data.js, 11-ch2.js | Existing build lessons, school quizzes and jobs. Add adaptive levels, geography, cross-chapter activities, science, language, math and life-skills coverage. |
| 18. Parent dashboard | Implementing | tracker.js, src/shell.html, 11-ch2.js | Wired race results and progress for named child profiles. Verify dashboard ingestion and add question/attempt/subject and equipment, discovery and recruitment reporting. Verify idle and session behavior. |
| 19. Build, saves, arcade and offline compatibility | Implementing | build.py, src/, index.html, sw.js, tools/build-offline-list.py, offline-files.json | Source and generated page reconciled. Offline manifest now includes nested game artwork. Verify offline first-load/update and Safari playback. Preserve existing data on future migrations. |
| 20. Forty release tests | Implementing | tests/balance.cjs, test matrix below | Browser verified the baseline tester menu. Engine balance test works at the race-simulation layer. Browser and device tests remain separate. |
| 21. Live progress and release evidence | Implementing | DEVELOPMENT.md | Update rows with commit IDs, precise evidence, and screenshots before release. |
| 22. Final deployment and deliverables | Not started | tester-only listing in root index.html | Final public version, history, completed checklist, master asset catalog, full QA report, screenshots, unresolved limitations and instructions after release gates pass. |

## Release test matrix

| IDs | Coverage | Status |
| --- | --- | --- |
| 1–6 | Fresh start, gender, ten appearances, asset loading, hero naming, selected hero in story | Implementing |
| 7–11 | Team/car naming sequence, reload, save compatibility, tester isolation | Implementing |
| 12–14 | 25 playable races, win unlock, loss and retry | Implementing. Engine test available via `node games/lab/mini4wd/tests/balance.cjs`. |
| 15–19 | Store visuals and lock enforcement, victory/discovery unlocks, 50 genuine artworks | Not started |
| 20–21 | Component physics and visual consistency | Implementing |
| 22–23 | Recruitment and two real teammate advantages | Not started |
| 24–26 | Automatic, interactive, educational boost | Implementing |
| 27–30 | Repair, exploration, transitions and five endings | Not started |
| 31–38 | Bilingual, Zhuyin, voice, accessibility, images, console, speed and offline | Implementing. Test iPhone 390×844 and 844×390, iPad 768×1024 and 1024×768, desktop 1440×900, and real Safari where available. |
| 39–40 | Dashboard integration and world championship/endgame | Implementing |

## Approved artwork and build references

- [Mini 4WD Racing master folder](https://drive.google.com/drive/folders/1oIfgSQ9diyQa2Yc2nqhLg5-cgZsh59El)
- [Approved playable characters](https://drive.google.com/drive/folders/1gYi5VsISVuXFIeBuqp1Kzw8_Utxzktk7), with original concept sheets, v1 and v2 optimized packs, and catalog
- [Character catalog v2](https://drive.google.com/file/d/18wgETs3ywo9FtpRDXE6JbKPq92yEhb_N/view)
- The master folder also contains the existing town NPC portraits, recovered source artwork and the Claude component archive.
- For builds from the repository root, run `python3 games/lab/mini4wd/build.py` and `python3 tools/build-offline-list.py`. Keep the checked-in pronunciation data with its manual phrase overrides when building.
- Tester entry for arena QA: open the GitHub Pages game with `?kid=tester`, tap Start, use Tester → Ch 2: cup day, choose a hero and name, then select Race arena. The auto race runs in fixed lanes. Do not enable the game for children until the release-critical tests pass.

## Test results and continuation

- **Verified on deployed game** — Commit [987adfa](https://github.com/aronliu21-arch/kids-arcade/commit/987adfae2ed4e5d69bee9c57f20557cd160316f8) is live as v3.3. Cloud Chrome opened Tester, selected girl appearance G4, entered a synthetic hero name, opened the Neighborhood Cup from town, and started the three-lap race. The selected name appeared in the standings.
- **Tested** — Local Chromium at 390×844, 844×390, 768×1024, 1024×768 and 1440×900. Selected all five boy and all five girl appearances at each size, verified both sets of body art loaded, then verified hero naming and the opening story. These checks are viewport emulation, not Safari device checks.
- **Tested** — All 25 races were started and finished in local Chromium in order and produced first place. Each result advanced to the next cup. Accelerated test used track-specific injected builds, so store affordability and earnings progression still need end-to-end testing. The separate Node balance test found a winning build for every cup with unfavorable player luck and favorable rival luck.
- **Remaining release work** — Preserve c1–c25 save identifiers. Build the new catalog alongside existing parts, verify track-specific tradeoffs and enforce unlocks in every equipment and buying path. Then finish the story, teammates, exploration, interactive race mechanics, adaptive lessons, asset production and release test matrix. Use the approved Drive asset packs before commissioning more art. Keep commits small enough to verify each feature in the tester listing.
- **Tested in v3.3.1** — Local Chromium at 390×844 bought the personalized kit, named and renamed it, reloaded, and verified a seeded older save's points remained intact. A separate tester attempt intentionally removed rollers, ran a course-out, preserved the same next event, and used free repair before retrying. The same test completed an Oval shop practice and reached its dedicated results screen. The store practice callback previously fell through to the story practice overlay.
- **Implemented in v3.3.1** — Garage science question results now use the shared Arcade answer event with a question ID, attempts, expected answer, and engineering subject. Dashboard receipt still needs verification. Car naming and repair do not require a new save schema; older cars can be named from the shop.

- **Verified on deployed game** — Commit [aedccd5](https://github.com/aronliu21-arch/kids-arcade/commit/aedccd50a46e2f441c65e5a5050210f4b9d49549) showed v3.3.1 on the [versioned tester URL](https://aronliu21-arch.github.io/kids-arcade/games/lab/mini4wd/?kid=tester&build=331). The unversioned tester URL served an older cached copy during rollout.
- **Tested offline** — Local Chromium at 1024×768 filled the service-worker cache, switched the browser offline, reloaded, opened character selection and story, and completed a fixed-lane Neighborhood Cup race. The cached hero, shop backdrop, body art and nested food/customer assets were present. The offline victory unlocked c2. Safari and interrupted precache behavior require independent tests.
- **Artwork inventory** — Confirmed the master Drive contains the ten-character v2 catalog and optimized archive, eight town NPC originals, retro car and shell reference sheets, parts and track style sheets, and the prior component archive. Their existence is not evidence that they provide the 50 required new components or the chapter art.

## v3.4 campaign expansion

| Requirement | Status | Files | Test and remaining work |
| --- | --- | --- | --- |
| Five named chapters, opening and ending scenes, 25 competition stops, rival story | Tested | src/js/12-campaign.js, src/js/11-ch2.js, assets/travel | All five ending scenes opened in Chromium. The first chapter transition, scout and actual race-result progression were exercised. Finish-to-end scene transitions need to be exercised directly from each championship result on Safari. |
| Clickable route and walkable exploration | Tested | src/js/11-ch2.js, src/css/main.css, assets/travel | The player walked to the first clue, logged it and entered the arena. Later stops remain locked until their preceding wins. Five chapter settings share their background across nearby stop locations. School, home, jobs and shop remain on the clickable town map. |
| Eight teammates, two active selections, character art, friendship and abilities | Tested | src/js/12-campaign.js, src/js/11-ch2.js, src/js/02-sim.js, art/crew | Tested Kai and Benny recruitment, two selections and live friendship progress. Six new portraits plus existing Kai and Benny artwork. Individual later teammate combinations need more playtesting. |
| Automatic and timing races, lessons and power-ups | Tested | src/js/07-race.js, src/js/08-main.js, src/js/11-ch2.js | Real game race verified a straightaway timing boost, lesson duration bonus and next cup unlock. Race timer now resets between races. Pit lessons teach speed, friction and torque, with adaptive engineering and math questions. Broader adaptive geography and language activities remain in scope. |
| Exactly 50 illustrated new parts with five collections, physical effects, locks and secret discoveries | Tested | src/js/13-parts.js, src/js/02-sim.js, src/js/11-ch2.js, assets/exp | Chromium decoded all 50 files and verified distinct IDs, category counts, collection counts, finite changed statistics, blocked direct purchase, victory gate, and discovery gate. Components use original top/three-quarter inventory illustrations. Rear views reuse the illustrated artwork projected into vehicle layers. Dedicated angle-specific sprite sets are pending. |
| Custom car preview, paint, sticker, team wordmark and saved builds | Tested | src/js/10-carart.js, src/js/11-ch2.js | Intro kit naming carried forward. Verified paint/wordmark controls and build-slot save/restore in a 390×844 Chromium viewport. Chapter 5 victories unlock five livery colors and the route supports championship replay. |
| New art and asset catalog | Implemented | asset-catalog-v3.4.csv, art/crew, assets/exp, assets/travel | New transparent WebP components, portraits, chapter settings, championship trophies and discovery illustrations. Original atlases and optimized bundles are filed separately in Drive. |
| Release-critical device checks and dashboard | Implementing | DEVELOPMENT.md test matrix, tracker.js integration | Automated Chromium and browser smoke coverage. Physical iPhone/iPad Safari, full polyphonic Taiwan reading review, actual dashboard ingestion and independent manual end-to-end reviews still gate child promotion. |

## v3.4.1 release validation

- Commit [cfba4eb](https://github.com/aronliu21-arch/kids-arcade/commit/cfba4eb84d0066f011a314912591004767c11a6c) was verified on GitHub Pages as v3.4. The subsequent v3.4.1 changes add five illustrated travel lessons, new expressions for Rex, dedicated rear camera sprites for all ten new bodies, and additional dashboard event wiring.
- Automated Chromium played all 25 cups in order at accelerated speed and reached first place on all 25 using synthetic race builds. The onboarding suite exercised all ten appearances at each of the five requested viewport sizes. The component suite exercised the buy lock, the secret discovery check, all 50 art files, all numerical stat changes, and saved builds.
- A separate v3.4.1 offline Chromium test purchased the car kit using the normal control, named it, acquired four upgrades within its remaining NT$1,520, answered a travel lesson with corrective feedback, won the first cup, and verified the second cup unlocked. All 50 component sprites, ten dedicated rear body sprites, eight teammate portraits and three Rex expressions decoded after network disconnection.
- The remaining device QA is physical iPhone/iPad Safari, verification of device-installed Taiwan Mandarin speech voices, a complete Taiwanese contextual Zhuyin review, and live receipt in the parent dashboard. Tester data is intentionally excluded. The child listing remains closed until these checks pass.

- **Verified on deployed game** — Commit [3372eaf](https://github.com/aronliu21-arch/kids-arcade/commit/3372eafcda8e2bda67c28f159b7079f3c5021466) is live as [v3.4.1](https://aronliu21-arch.github.io/kids-arcade/games/lab/mini4wd/?kid=tester&build=341-final). Cloud Chrome created a hero, entered the route, verified that the next stop was locked, walked to the first clue, logged the lap chart, and observed the NT$50 reward.
- **Tested** — Each of the five championship races was played to its winning result in Chromium, and the trophy and ending were verified from that result. The world title completed progression and left the championship available to replay. These championship tests used seeded builds.
- **Tested** — The shared Arcade tracker queued two Geography answer attempts with correct attempt numbers and correctness flags plus a discovery progress event. Outbound test telemetry was blocked. Production dashboard receipt still requires verification.
- **Asset catalog** — [v3.4.1 catalog with 83 new production assets](https://drive.google.com/file/d/1k2-h8Loka7Qg88LKGIczAqbAqU8k6UO4/view?usp=drivesdk). Dedicated rear views are integrated for the ten new shells. Other parts use illustrated layers in the two vehicle projections, and five shared destination environments cover the 25 stops.

## v3.4.5 player feedback

| Requirement | Status | Source | Test status |
|---|---|---|---|
| Story and race music, speech ducking, chase sprite proportions, chapter continuation, clear NT$480 price | Implemented | src/js/04-audio.js, 07-race.js, 08-main.js, 10-carart.js, 11-ch2.js | Full release playthrough pending |
| Teacher portrait, lesson diagrams, spoken optional challenges and correct-answer cheers | Tested | src/js/09-ch2data.js, 11-ch2.js, assets/school-work | Chromium at five requested sizes |
| Illustrated jobs and safe early exit to town | Tested | src/js/11-ch2.js, src/shell.html, assets/school-work | Delivery exit checked at five sizes |
| Car naming after assembly and mandatory competition parts | Tested | src/js/05-ui.js, 11-ch2.js | Naming and missing-roller block checked |
| Compact chapter locks, fitted vs preview stats, yellow Buy, visible tire trade-off | Tested | src/js/02-sim.js, 11-ch2.js, 13-parts.js, src/css/main.css | Checked 25/15/5/0 locks and soft tire deltas |
| New artwork master and WebP derivatives | Implemented | asset-catalog-v3.4.csv, offline-files.json | Drive accepted the original and all six derivatives |

Part unlock counts apply to the 50 expansion items. Older owned upgrades are grandfathered. The chapter schedule replaces individual victory/discovery gates for store items. Discovery quests and their rewards remain.

## v3.4.6 feedback fixes

The store uses the same six metrics for its left-side preview and selected-part comparison. Comparison stays in its own footer. Recruitment dialogs reuse the roster portrait. Chase rendering uses the projected lane clearance to size the rear sprite. The next chapter returns to the town map and School offers review at any time. Chromium checked the store, portrait, afternoon review, and chase rendering at all five target viewport sizes. The broader store and chase camera layouts are awaiting player selection.

## v3.4.7

- S1 adds a single-scroll all-parts catalog, category filters, 20% smaller component names, six comparison bars, and tighter cards. C2 uses the approved close, low chase framing.
- Tester opens all five chapter intros and route maps. Earlier victories are seeded only for the disposable tester profile.
- Campus lesson cards use the full available width. Each school answer has its own audio button that does not submit the choice.
- Chapter 3 terrain survey, Chapter 4 pit inspector, and Chapter 5 timing desk use the existing shift and pay system. Existing travel art is reused.
- Rival pace is 93% of the previous baseline. Deterministic testing at unfavorable speed rolls found 15–64 wins per race across at least three motors and four gears and tires. This is a simulated balance check.
- All 48 teaching cards have card-specific visual supports, including labeled circuit states, diagrams for cornering, arithmetic groups, timing graphics, and bilingual vocabulary labels. Later weeks can review both teaching units.

## v3.4.8 · Chapter school and race calendar

- Five chapters contain three counted cups each. Each retains its championship finale and original race IDs. Older records, trophies, payments, and collections stay intact. The opening garage race is a warm-up.
- Twenty-five race-linked lessons give each chapter a Monday–Friday curriculum. Each correct lesson quiz awards its benefit once. Missed lessons and the previous classroom bank are available under review.
- The calendar marks today's day and time and recommends races Wednesday, Friday, and Saturday. Winning unlocks the next cup without a calendar or grade gate. The next chapter begins on a Monday.
- The pit lists applied lesson bonuses and compares estimated time before and after school tuning. Lessons affect automatic and interactive physics; timed boost duration applies in interactive mode.
- The starter-kit screen now illustrates the included parts and points out that rollers are separate. Short dialogue panels fit their contents and the calendar uses the full width.
- Automated Chromium completed all 15 cups via live race loops using tuned tester builds. At five target screen sizes it checked the calendar, the starter kit, all 25 new lesson screens, and answer speaker controls. Physical iOS hardware, offline use, and family save behavior remain outside this test pass.

## v3.4.9 · Narration and hands-on lessons

- Dialogue and school teaching cards auto-read when narration is enabled. Replay buttons also work when automatic narration is off and respect sound mute and language settings. Questions, answers, and feedback have independent audio, so listening does not commit a choice.
- The 25 campaign lessons now open with hands-on activities. Parts, duties, and chassis comparisons use the race simulator. Circuit, budget, lap average, and timing activities show the consequence of each tap before the quiz.
- The lesson feedback panel scrolls into view on short screens so children can replay the explanation.

## v3.4.10 · Assembly garage

Town and the hobby store link to a dedicated assembly view. Purchases go to owned parts without changing the equipped build. The workbench shows installed components and missing required slots, filters owned parts by slot, and updates the existing car preview and saved build after installation. The starter-kit purchase opens the workbench and highlights the first missing part.

## v3.5.0 · Assembly bench, store cleanup, Chapter 1 hands-on lessons

- Store opens on Buy, the "All parts" chip is gone, cards grow to fit so art, names, prices and lock labels stay inside. The big starter-kit page shows once; later visits get a compact kit card.
- Assembly garage is a drag-to-assemble bench: the kit arrives in pieces (body, motor, gears, tires) and each part is dragged onto its spot; a wrong spot buzzes and says where it goes. Tap a part, then a spot, also works. Design (paint, sticker, logo, saved builds) now sits under the bench; the Design tab is gone.
- Each new chapter (and the first Chapter 2 town visit) opens Monday-morning school.
- Dialog boxes read themselves aloud when their own code didn't; every multiple-choice answer has a 🔊 button; English lines containing a typed Chinese name are read by the Chinese voice.
- Cheer: 30 lines with the car, team and hero names; no repeats until all 30 have played.
- Chapter 1 lessons: tap-the-circuit (switch, loose wire, battery), two-car duels on the real track and physics (tires, rollers, gears) with a per-section time breakdown, and a boost-on-the-straight practice on the oval. Each lesson adds a concept question before the race question.
- Fixes: lesson labs no longer wrap into a clipped side column on phones; zhuyin added for 庫 置 必 擁 and new text; the title intro timer can no longer pull a player back to the menu.
- Tested: headless Chromium at 393×660, 750×340, 768×1024, 1180×820, 1440×900 (kit showcase/compact card, drag assembly incl. a wrong drop, store card containment, all three Chapter 1 lab types, two-question quiz with answer audio, 30 unique cheers, dialog auto-read, no page errors). Not tested: real iPhone/iPad touch dragging, Safari, device voices.
