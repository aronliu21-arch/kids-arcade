# Session log: Claude - Card Duel - 2026-12-30

- **AI / model / tool:** Claude Code
- **User request (their words, short):** can they each play on their iPad to battle each other; only with the cards in their Top 100 binder, already saved on the tablet
- **Games touched (folder + version before -> after):** `games/card-duel/` new -> v0.1; arcade menu v2.26 -> v2.27
- **What I changed:** new game folder (generated, see its README), one menu line (Tester), offline list (code files only), docs
- **What I tested and how:** two simulated tablets in headless Chrome, whole battles at six screen sizes, reload in the middle, rematch, direct and relayed link; the saved binder was compared before and after and did not change
- **What I could NOT test:** real iPads, real touch and sound, the Home Screen app, Safari
- **Commit(s) / link:** this commit
- **Decisions the user made (also copied to DECISIONS.md):** see Card Duel there
- **Open items / next steps:** first real play on two iPads; zhuyin; then move it to Nora and Lucas if the parent agrees
- **Traps found for the next AI:** the repo is public, so never add card names, texts, pictures or lists to this folder; card data comes from the Mac

## Later the same day: v0.1 -> v0.2, menu v2.27 -> v2.28
- **User request:** five places on top showing picked and empty; scoreboard on their own side; music and exit in the middle; bigger battle words
- **Tested:** 30 whole battles on two simulated tablets, five screen sizes, one at normal speed; saved binder unchanged
- **Not tested:** real iPads

## Later the same day: v0.2 -> v0.3, menu v2.28 -> v2.29
- **User request:** voice only; a press on the attack instructs them what to say
- **Tested:** whole battles with a stand-in microphone at six sizes, and one without
- **Not tested:** real voices, Safari's recognizer, real iPads

## Later the same day: v0.3 -> v0.4, menu v2.29 -> v2.30
- **User request:** the MacBook only watches the battle, on its own screen or cast to a TV
- **Tested:** two simulated tablets and a watching screen, direct and relayed, one battle at normal speed
- **Not tested:** real iPads, a real TV

## Later the same day: v0.4 -> v0.5, menu v2.30 -> v2.31
- **User request:** yes to a button that copies the Top 100 from the MacBook
- **Tested:** empty browsers copying a list and then playing a whole battle, three sizes; a real saved binder stays first and unchanged
- **Not tested:** real iPads, Safari itself

## Later the same day: v0.5 -> v0.6, menu v2.31 -> v2.32
- **User request:** make the copied Top 100 update by itself when a kid changes it
- **Tested:** made-up changes on the Mac side, then one press on a simulated tablet, four sizes
- **Not tested:** real iPads, Safari itself
- **Trap:** a web page from https cannot fetch from the Mac's http address, so the press cannot be avoided
