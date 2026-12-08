# Session log: Claude - set up shared AI docs - 2026-12-08

- **AI / model / tool:** Claude (Sonnet 5.5) in Claude chat with GitHub access
- **User request:** Build a structure online to store all game info and logs so other AIs have the latest info; upload what Claude knows and the request history; give a prompt for other AIs.
- **Games touched:** none (documentation only)
- **What I changed:** added AI_START_HERE.md, docs/ai/ (RULES, GAMES, DECISIONS, REQUESTS, CHANGELOG, OPEN_ITEMS, PROMPT_FOR_OTHER_AI, logs/), tools/gen-game-registry.py
- **What I tested:** ran the registry script (35 games found; versions read from each built index.html)
- **What I could NOT test:** whether ChatGPT or Gemini can read and push to the repo from their own tools
- **Source of history:** Claude's saved notes about the user plus summaries of earlier Claude chats. ChatGPT and Gemini sessions are not visible to Claude, so their history is missing until they upload their own logs.
- **Traps found:** repo was a shallow clone, so older git history was not read; the version in `src/shell.html` can lag the built `index.html`, so the registry reads the built file first.
