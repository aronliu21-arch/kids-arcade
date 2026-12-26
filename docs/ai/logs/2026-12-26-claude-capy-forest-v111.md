# 2026-12-26 · Claude · Capybara Blossom Forest v1.11
- Asked: check and fix the findings of an outside playtest of v1.10.
- Found: net.js gave up on the first failed socket, and a failing WebRTC never reached the relay. The map walked at a capped step, so at low frame rate it looked like nothing happened.
- Not known: why the tester's own browser failed. The public PeerJS service cannot be reached from the build machine.
- Trap: the camera is called `cam`, not `camera`.
- Tests: tools/capy-duo-test/join-failures.py, tools/capy-world-test/{map-guide,join-panels}.py
