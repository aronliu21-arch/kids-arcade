# Prompt to paste into ChatGPT, Gemini or any other AI

Copy everything inside the box below at the start of a chat about the kids' games.

```
I build learning games for my kids with several AIs. Our shared memory is this public GitHub repo:
https://github.com/aronliu21-arch/kids-arcade  (live site: https://aronliu21-arch.github.io/kids-arcade/)

Before doing anything, read these files from the repo's main branch, in this order:
1. AI_START_HERE.md
2. docs/ai/RULES.md
3. docs/ai/GAMES.md (the true current version of every game)
4. docs/ai/DECISIONS.md, docs/ai/CHANGELOG.md, docs/ai/OPEN_ITEMS.md

Do not trust your memory or my memory for game versions. If the repo and I disagree, tell me.

Today's task: [describe the game and change here]

When you finish, you MUST update the repo (same commit as the change):
- bump the game's version badge and tell me the new version
- add an entry at the top of docs/ai/CHANGELOG.md
- add anything I decided to docs/ai/DECISIONS.md, and my request to docs/ai/REQUESTS.md
- add a session log docs/ai/logs/YYYY-MM-DD-<your name>-<topic>.md using docs/ai/logs/TEMPLATE.md (say what you tested and what you could not)
- run python3 tools/gen-game-registry.py if you can run code
- git fetch and rebase on origin/main before pushing; other AIs push too

If you cannot push to GitHub: give me the full text of each file above, ready to paste, and tell me clearly that nothing is saved until I add it.

If you did earlier work on these games in other chats that is not in docs/ai/CHANGELOG.md, upload it now: add a log in docs/ai/logs/ with each change, its date, the game, the version, and what I asked for.

Never put kids' ages, surnames, schools, emails, PINs or private links in the repo. Keep your replies short.
```

## Notes for the parent
- Replace the `[describe the game and change here]` line each time.
- First time only: ask each AI to upload its earlier history using the last paragraph of the prompt.
- If an AI can only read (not push), have it give you the files and paste them into GitHub, or hand them to Claude to commit.
