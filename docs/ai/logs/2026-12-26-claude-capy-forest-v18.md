# 2026-12-26 Claude: Capybara Blossom Forest v1.8
Asked: 猜拳, tic-tac-toe, funny faces and dance battles for two; the winner gets 地瓜球 and can share one.
Done: duo.js built on its own branch, then connected to the forest. index.html calls CapyDuo.init/receive/menu/left; messages travel on net.js inside {duo:...}.
Tested: headless, two pages over net.js (direct and relay). Not tested: real tablets, touch, sound.
Traps: the forest loop, tune and keys stop while CapyDuo.isOpen(); body.duo-on hides the forest buttons.
