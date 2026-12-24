# Handoff (latest chat state; a new chat told "continue <game>" reads this first)

## Nora's Magic Town — games/lab/magic-town/ — v1.8 (2026-12-24)
- Nora designs it; on her page (Game Development shelf) and in Tester. src/ + build.py (never edit index.html by hand).
- v1.6: 23 pets, all with paper-cutout art from the parent's Gemini sheets.
- v1.7: butcher shop + steak grill and wild field (poof into meat, no blood, pets excluded).
- v1.8: tap to walk inside the house and shops.
- Running request list: replace all emojis with real pictures, animate where it makes sense, add background art. Prompts given in chat for Gemini sheets (A snacks, B farm food and meat, C animals in two poses, D decorations and objects, E-H backgrounds); waiting for the images.
- Traps: new save fields go in fresh(); a saved game without `look` is ignored; CSS animations override `translate` on the same element.

Saved 2026-12-24 13:49 PST

## Milo's Animal Workshop — games/lab/animal-workshop/ — v2.1 (2026-12-20)
- Single-file JS game (no build.py), Tester profile. 3 stories (9 animals) + medal ceremony; felt art throughout.
- v2.1 just finished: fox-peek opening + short story pages, mini-games played in the scene with 3 big cards, math to 20/30 incl. subtraction, building outline + hand demo, home 4 main tools + more and bigger animals.
- Running request list: empty. Skipped by the user: free starter fox, mid-activity save.
- Possible next: Milo's real play test on the iPad (voice timing of the count-up, hand demo, card sizes); more math rounds/randomised numbers so replays differ.
- Traps: bump ?v=wsNN in index.html for any js/css change; scene() clears #stage + #pattern-strip; story rounds use math/shapes/choices/icons/sequence keys in story.js; showAnimal() rewrites #animal's class; ChatGPT image sheets: cut by connected components on magenta, no hole fill.

Saved 2026-12-20 19:44 PST
