# 2026-12-13 · Codex · TV Party v4.10

- Parent request: review the independent playtest and fix issues that affect kid-friendly movement, scenery and layout.
- Grok captured fallback-like scenes and sport switches. The original code used flat props during countdown and let the normal timers continue after forcing a sport.
- Use each sport's existing scene at countdown, keep painted targets steady, keep the race HUD in play, fit bilingual prompts to the screen and make the simulated camera path deterministic.
- All six games now apply a confirmed player count without restarting a round. Keep Workshop recipes in progress, retain score and timer, and pause after every player leaves view.
- JavaScriptCore exercised all six game loops at four canvas sizes, including 1–3 player transitions and Sports Party scene forcing. The harness used simulated input and stubbed canvas drawing.
- Real camera tracking, casting, touch and audio require device testing.
