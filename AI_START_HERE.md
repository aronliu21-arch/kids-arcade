# AI START HERE (read this first, every session)

This repo is the "Kids Arcade": learning and play games for three kids (Nora, Lucas, Milo), built by several AIs (Claude, ChatGPT, Gemini) for one parent. Because each AI starts with no memory, **this repo is the shared memory.** Do not rely on what you remember or on what the user tells you about versions: check here.

## Before you change anything (2 minutes)

1. Read `docs/ai/RULES.md` (standing rules from the parent; they apply to every game).
2. Read `docs/ai/GAMES.md` (current version of every game, folder, profiles, how it is built).
3. Read the game's section in `docs/ai/DECISIONS.md` and its recent lines in `docs/ai/CHANGELOG.md`.
4. Read `docs/ai/OPEN_ITEMS.md` (open questions, and who is working on which game right now).
5. Read the game's own `src/MAP.md` if it has one.

## After you change anything (required, same commit as the change)

1. Bump the game's version badge (`data-v` and `data-d`) and say the new version to the user.
2. Add one entry at the top of `docs/ai/CHANGELOG.md`.
3. Add or update decisions the user stated in `docs/ai/DECISIONS.md` (only what the user said, not your guesses).
4. If the user asked for something, add one line to `docs/ai/REQUESTS.md`.
5. Add a session log `docs/ai/logs/YYYY-MM-DD-<ai>-<topic>.md` (copy `docs/ai/logs/TEMPLATE.md`).
6. Run `python3 tools/gen-game-registry.py` so `docs/ai/GAMES.md` stays true.
7. `git fetch origin main && git rebase origin/main`, then push to `main`. Other AIs push here too.

If you cannot push, give the user the full text of the files above so they can paste them in, and say clearly that nothing is saved until they do.

## Automatic playtesting (when the parent says "test play")

Use `tools/playwright/README.md` to run the GitHub-hosted Playwright QA for the current game. Trigger it via a disposable QA request branch and retrieve the result/logs yourself. Do not ask the parent to paste Terminal commands or upload reports. Report exact tested version, failures, skipped checks, and device limitations; add game-specific scenarios for deeper tests. No merging the request branch into main.

## Privacy: this repo is PUBLIC

Never write into this repo: surnames, kids' ages or birthdays, school names, email addresses, phone numbers, addresses, PINs or passwords, API keys, private Drive/Sheet/Apps Script links, or photos of the kids. First names only. If unsure, leave it out.
