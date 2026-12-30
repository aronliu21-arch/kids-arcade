# Card Duel (卡牌對戰)
Two tablets, one battle. Each kid picks five cards from the Top 100 that Card Pack Opener already saved on that tablet.

- Generated. Do not hand-edit: it is built from the MacBook battle game (`tablet/build.py` there), then copied here.
- **No card names, card text, card pictures or kids' card lists may be added here.** The build stops if it finds any. Battle numbers, effect rules and moving characters go straight from the parent's Mac to the tablet (IndexedDB `card-duel-v1`), never through this repo.
- It only reads `cpo-offline-v1` (the saved binder). It never writes to it, or to the wallet.
- `net.js` is Card Quest's two-player link under another name. `wire.js` adds ordered delivery. `duel.js` runs the same battle on both tablets from numbered moves and shared dice, and compares a fingerprint after every move.
- Joining needs internet. Battle data comes from the Mac's card store at `/?battle=1`, or by itself when the store saves the binder.
- `window.__test = {state(), solve()}`.
