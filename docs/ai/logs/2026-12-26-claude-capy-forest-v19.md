# 2026-12-26 Claude: Capybara Blossom Forest v1.9
Asked: a bigger world with more to find and play with, more friends, a different feeling in each section (cozy, spooky, silly), and both tablets exploring it together.
Done: four places, 11 activities, 8 friends, treasures, map, books, shared toys. The page passed 100 KB, so it is split into src/ + build.py.
Tested: headless, one and two players, four sizes. Not tested: real tablets, touch, sound, speed.
Traps: things that never move are joined into one mesh per place (join/model); tall things that can block the camera go through aside(). A toy used only by the other player is moved here by running funPose with the friend's state (asMate), silently. Random places use sr() with a fixed seed so both tablets match.
