# 2026-12-26 · Claude · Capybara Blossom Forest v1.13
- Asked: a way back from accidental zoom; 10 buttons instead of 6.
- Found: `ptr` kept touches whose pointerup never came. Now a primary touch clears the list.
- Choice: 10 buttons = nine actions + Change, counted the same way as the old 6.
- Not known: whether the parent saw camera zoom or Safari page zoom; both are covered.
- Tests: tools/capy-world-test/{zoom,page-zoom}.py
