# Session log: ChatGPT - Dino Zhuyin Eggs v1.8 - 2026-12-26

- **User request:** Final egg won't shake or move; intro audio delayed and cut off; allow moving dinosaur and tell child what to do next.
- **Game:** games/lab/dino-zhuyin/ v1.7 -> v1.8.
- **Changes:** Stage pointer capture recovery, bounded egg-art movement, drag or four taps, visual progress; save completion exactly once. Intro free movement, direct Find eggs action and replay, short speech with a more tolerant audio timeout, no forced intro timer or timed SFX.
- **Tests:** Node syntax; VM simulated stage drag/release, pointer capture loss and recovery, repeated taps and shake, completion once, intro movement, deliberate exit waits for mocked spoken instruction. Registry generator run on latest menu and changed game row merged into current registry. Existing offline manifest contains touched paths; no asset additions. No live iPhone/actual audio or browser layout verification.
- **Voice Blaster report:** user-provided Mac Chrome playtester v1.1 confirmed score changes and anti-guessing, 22/5 ms score response, 1377 ms retry ready; no browser events. No game modifications to Voice Blaster.
- **Next:** Real iPhone Home Screen refresh, replay and drag/tap hatch. TTS is still browser-dependent; actual auditory timing is not measured.
