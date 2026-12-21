# Handoff (latest chat state; a new chat told "continue <game>" reads this first)

## Milo's Animal Workshop — games/lab/animal-workshop/ — v2.0 (2026-12-20)
- Single-file JS game (no build.py), Tester profile. 3 stories (9 animals) + medal ceremony; all art is felt (Gemini + ChatGPT icons).
- v2.0 just finished from a ChatGPT playtest: shuffled answers, two-tries reveal glow, pattern strip on the board, equal-size counting icons, tracker.js logging, 48 px buttons.
- Running request list (ChatGPT ideas, waiting for the user to pick): 1 short animated opening (fox peeks, "洛明！快來幫我！"); 2 mini-games inside the scene (elephant drinks, giraffe jumps, tap stars to count); 3 workbench silhouette + demo; 4 free starter fox so modes aren't empty; 5 home: 4 main buttons + "more", bigger animal; 6 mid-activity save; 7 harder rounds (addition to 5, count to 6).
- Traps: bump ?v=wsNN in index.html for any js/css change; showAnimal() rewrites #animal's class; shelf CSS needs #parts in selectors; story icons are `icons: [src, count, scale]` in story.js; ChatGPT image sheets: cut by connected components on magenta, no hole fill (medal ribbons).

Saved 2026-12-20 19:28 PST
