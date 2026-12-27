# Session log: Claude - Nora's Dance Studio - 2026-12-26

- **AI / model / tool:** Claude Code
- **User request (their words, short):** find YouTube videos teaching kids to dance to pop music, build a training program with an instructor, verify using the camera, like TV games
- **Games touched (folder + version before -> after):** games/lab/dance-studio new v1.0; arcade menu 2.15 -> 2.16
- **What I changed:** new game folder, menu entry (Tester), offline list
- **What I tested and how:** headless Chromium: simulated dancers, one routine through the real pose model, camera refused, layouts at five sizes including 1920x1080
- **What I could NOT test:** real child, camera, TV, sound, the live YouTube player
- **Commit(s) / link:** see git log
- **Decisions the user made (also copied to DECISIONS.md):** HDMI; songs Lush Life, APT., Shivers
- **Open items / next steps:** first real play on the TV
- **Traps found for the next AI:** use the full pose model, the lite one misreads crossed arms and hands on hips; the coach's sleeve springs are removed because they flip on fast swings
- **Videos the moves were simplified from:** inK0AFZd8h8, zgM_WKCjq6Y, XxOAEpW8rPs, 1wm_3JxzE0Q. Showtime videos: 5xjhNvbSkNU, LPdrNeH05SQ, d3u1UokDo_o
- **Coach model:** VRM1_Constraint_Twist_Sample, (c) 2022 pixiv Inc., redistribution and changes allowed

## Later the same day: v1.1
- Request: teach a few moves first, then dance with the song for those moves before the next ones.
- Lessons are parts with the real song at 0.75x and full speed; see CHANGELOG for details and tests.

## Later the same day: v1.2
- Requests: no YouTube video in the app, the trainer shows the moves; a music preview when a song is picked.
- Song files stay in the browser. See CHANGELOG for details and tests.
- Trap: Song.open can be overtaken by a newer open; the seq check in music.js makes the old one fail as stale.
