# 2026-12-26 · Claude · Card Quest v1.3 (from v1.2)
- Asked: fix two-player joining, same approach as the capybara forest game (offered by Claude, parent said yes).
- Found: `29-duo.js` sent OFFER/ANSWER/CANDIDATE in its own shape, the shape 0.peerjs.com hung up on in the forest game. Not seen failing on a real iPad for Card Quest itself; reproduced with a strict local stand-in.
- Did: see CHANGELOG. The room maker holds the battle state and sends it again after every rejoin.
- Tested: `tools/card-quest-test/duo.py` (all, A, relayC, dropC, none, leave, fit), four sizes.
- Not tested: real services, two real iPads, touch, sound.
- Trap: the joiner now exists twice. Copy any joining fix between `capy-forest/net.js` and `card-quest/src/js/28b-duo-net.js`.
