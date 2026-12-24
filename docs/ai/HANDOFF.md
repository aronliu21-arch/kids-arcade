# Handoff (latest chat state; a new chat told "continue <game>" reads this first)

## Nora's Magic Town — games/lab/magic-town/ — v1.5 (2026-12-24)
- Nora designs it; on her page (Game Development shelf) and in Tester. src/ + build.py (never edit index.html by hand).
- v1.5: 23 pets; 16 have new paper-cutout art from the parent's Gemini sheets (7 of them are new animals: lion, tiger, panda, koala, fox, bunny, penguin).
- Running request list: empty. Possible: a matching sheet for the 7 older pets (puppy, leaf deer, shell turtle, fire fox, moon moth, panda, baby dragon). Animal killing for meat was left out on purpose.
- Traps: new save fields go in fresh(); a saved game without `look` is ignored; CSS animations override `translate` on the same element.

Saved 2026-12-24 13:17 PST

## Milo's Animal Workshop — games/lab/animal-workshop/ — v2.1 (2026-12-20)
- Single-file JS game (no build.py), Tester profile. 3 stories (9 animals) + medal ceremony; felt art throughout.
- v2.1 just finished: fox-peek opening + short story pages, mini-games played in the scene with 3 big cards, math to 20/30 incl. subtraction, building outline + hand demo, home 4 main tools + more and bigger animals.
- Running request list: empty. Skipped by the user: free starter fox, mid-activity save.
- Possible next: Milo's real play test on the iPad (voice timing of the count-up, hand demo, card sizes); more math rounds/randomised numbers so replays differ.
- Traps: bump ?v=wsNN in index.html for any js/css change; scene() clears #stage + #pattern-strip; story rounds use math/shapes/choices/icons/sequence keys in story.js; showAnimal() rewrites #animal's class; ChatGPT image sheets: cut by connected components on magenta, no hole fill.

Saved 2026-12-20 19:44 PST
