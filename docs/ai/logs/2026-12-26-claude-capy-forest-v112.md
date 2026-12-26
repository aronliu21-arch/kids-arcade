# 2026-12-26 · Claude · Capybara Blossom Forest v1.12
- Asked: two iPads didn't connect.
- Found: from the join test on a real iPad, 0.peerjs.com closes the joining player's socket (1000) about 0.3 s after OPEN, every time. The room maker, who sends nothing, stays connected. Likely cause: it rejects messages that are not in the PeerJS library's format. A local copy of the server software does not do this, so earlier tests passed.
- Did: net.js rewritten around several services at once; see the comment at its top.
- Open: Card Quest duo (src/js/29-duo.js) has the old format.
