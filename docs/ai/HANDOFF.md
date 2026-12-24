# Handoff (latest chat state; a new chat told "continue <game>" reads this first)

## Nora's Magic Town — games/lab/magic-town/ — v1.2 (2026-12-24)
- Nora designs it by voice; on Nora's page (Game Development shelf) and in Tester. src/ + build.py (never edit index.html by hand).
- v1.2 done: 16 animals in grass, pet rooms, house shop to mansion, decorating, art corner, three friends to dress up.
- Running request list (not built; wait for dad to say go): (1) an arcade building in the town with little games inside. Suggested first: animal memory match + coin catch, both earn coins. Open: which games she wants.
- From Nora's handwritten list (2026-12-24, not built): (2) bushes bigger and not moving (reading of 'booshis'); (3) walk to places; (4) pet snack shop; (5) one big shared pet room where pets play; (6) pets of the same kind make families/babies; (7) cuter house, bed upstairs; (8) cuter anime-style animals (needs new art: image tool + Mac Downloads linked); (9) pick a house theme; (10) more decorations.
- Suggested order: round 1 = 2,3,4,5,7; round 2 = 6,8,9,10 and arcade (1).
- Possible next: Nora plays it on the iPad; painted furniture and outfits instead of code-drawn; more things for friends to do.
- Traps: new save fields go in fresh() (load() merges saved keys over it); /tmp playtest script is not in the repo.

Saved 2026-12-24 12:36 PST

## Milo's Animal Workshop — games/lab/animal-workshop/ — v2.1 (2026-12-20)
- Single-file JS game (no build.py), Tester profile. 3 stories (9 animals) + medal ceremony; felt art throughout.
- v2.1 just finished: fox-peek opening + short story pages, mini-games played in the scene with 3 big cards, math to 20/30 incl. subtraction, building outline + hand demo, home 4 main tools + more and bigger animals.
- Running request list: empty. Skipped by the user: free starter fox, mid-activity save.
- Possible next: Milo's real play test on the iPad (voice timing of the count-up, hand demo, card sizes); more math rounds/randomised numbers so replays differ.
- Traps: bump ?v=wsNN in index.html for any js/css change; scene() clears #stage + #pattern-strip; story rounds use math/shapes/choices/icons/sequence keys in story.js; showAnimal() rewrites #animal's class; ChatGPT image sheets: cut by connected components on magenta, no hole fill.

Saved 2026-12-20 19:44 PST
