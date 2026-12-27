# move-party source map

Edit these files, then run `python3 games/.../build.py` (never edit index.html by hand). `shell.html` holds the page markup.

- `css/01.css` styles (12 KB)
- `js/01-part.js` (12 KB): $, cv, W, ENV, rng, resize, MP_VER, MP_URL, MODEL, ROUND, COLORS, KINDS, ACTS, SCENES, PAL, S, T, landmarker, say, status, zyIn, zhHTML, devShort, pct, buildReport …
- `js/02-BATTLE-MUSIC.js` (12 KB): BATTLE_MUSIC, battleTheme, bmNote, bmTick, musBoss, spSnd, animalSnd, ring, fxp, tint, SA, sart, EN, ANN, aok, aart, TAB_VOICE, VC, vstop, vload, tabVoiceSequence, tabVoice, sfx, handMenu, MENU_HOLD …
- `js/03-handMenuFrame.js` (13 KB): handMenuFrame, startCamera, vdim, mapPt, maskToCanvas, detect, onResult, dist, actions, burst, onAction, updSays, envInit, pagoda, bamboo, torch, drawEnv
- `js/04-newGame.js` (12 KB): newGame, endGame, spawn, popB, hits, stopGeo, nearStop, drawBody, drawNinja, SPELLS, KEYS, lessonKeys, SVG0, SVGI, PEMO, BOSSHP, SOLO_WAVES
- `js/05-directLevel.js` (12 KB): directLevel, battleLevel, refreshLevelChoice, CRYSTAL_ENEMIES, CRYSTAL_BOSS, CRITICAL_SPELLS, nextSpellChoice, playerCount, newBT, tutOn, initKind, showHint, tutHTML, standZ, startStand, endStand, lockIn, updStand, drawStand, frameIssue, chkFrame, drawFrameMsg, startTut, soloLesson
- `js/06-tutNext.js` (15 KB): tutNext, finishTut, startWarmup, updateWarmup, startIntro, isPres, idCost, mapSlots, mapLanes, mapThree, SOLO_COOLDOWN, SOLO_CASTS, soloSpellAvailable, soloHit, trackPunch, castSolo, SHIELD_DURATION, activateShield, trackShieldPose, trackSoloSpell, sideArmPose, HEAL_HOLD, healPose, trackHeal, REVIVE_HOLD …
- `js/07-nearestEnemy.js` (12 KB): nearestEnemy, okc, chg, bumpCombo, teamSyn, setWaveGoal, goalProg, revive, spawnHeart, hTarget, heartHit, teamHandsNear, teamGesture, teamSum, castSanta, castFire, castLight, AN_ATTACK, drawSummonImpact, drawAnimalAttack, ANIMAL_CHOICES, pickAnimal
- `js/08-applySummonHit.js` (14 KB): applySummonHit, SUMMON_DMG, summonBusy, castSummon, castWind, castIce, castMeteor, castQuake, castLeaf, OPENING_GRACE, HIT_SOURCE, hurt, targetSlot, shootOrb, hasEnemyBarrier, updateSeedBarrier, startCounter, heroReady, heroPunch, ENRAGED_BLAST_WINDUP, BOSS_REDUCED_MOTION, bossWindup, bossImpact, updateLevelOneBoss, dragonLaneGeometry …
- `js/09-FORCE.js` (23 KB): FORCE, pickType, spawnMinion, BOSS_ENTRY, bossBeat, bossPosition, startBossIntro, bossEntrySound, updateBossIntro, spellCombo, crystalWardHint, crystalWardAllows, hitEnemy, updateBonusChallenge, updBT
- `js/10-endBattle.js` (12 KB): endBattle, ENEMY_RIGS, rigPath, enemyPose, drawEnemyRig, oddE, oni, drawCrystalMarks, drawBossBar
- `js/11-drawBossIntro.js` (27 KB): drawBossIntro, spellEffect, effectEllipse, spellArc, electricLine, drawSpellEffects, drawSanctumCreature, drawBT
- `js/12-mvCard.js` (12 KB): mvCard, lifeCard, positionThreeLives, renderLife, last, frame, unlock, readyHandCamera, autoMenuCamera, selectMode, goCamera, stopGameCamera, soloButtons, renderSoloSpells
- `js/13-startFromResults.js` (7 KB): startFromResults, showGameMenu, arcadeHomeURL
