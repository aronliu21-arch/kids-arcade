#!/usr/bin/env python3
"""Write offline-files.json: every file the service worker (sw.js) saves for offline play.
Run on every push by the GitHub Action, so new games are included automatically."""
import hashlib, json, pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
files = ["./", "index.html", "goals.js", "tracker.js", "session.js", "voice.js", "camera.js", "bilingual.js", "house.js", "kit.js", "sw.js", "updated.json", "versions.json"]
ext = set()
for p in sorted((root / "games").rglob("*.html")):
    if "src" in p.relative_to(root).parts:
        continue  # source pieces; build.py joins them into index.html
    rel = p.relative_to(root).as_posix()
    files.append(rel)
    if p.name == "index.html":
        files.append(rel[: -len("index.html")])
    s = p.read_text(encoding="utf-8", errors="ignore")
    ext.update(re.findall(r'<script[^>]+src="(https://[^"]+)"', s))
    ext.update(re.findall(r'<link[^>]+href="(https://fonts\.googleapis\.com/css2[^"]+)"', s))
for p in sorted(set((root / "games").rglob("art/*")) | set((root / "games/lab/move-party/voice").glob("*")) | set((root / "games/lab/move-party/assets").glob("animal-*.webp")) | set((root / "games/lab/move-party/assets").glob("sanctum-*.png")) | set((root / "games/lab/mini4wd/assets").rglob("*")) | set((root / "games/lab/mini4wd/art/crew").glob("*.webp"))):
    if p.suffix.lower() in (".webp", ".jpg", ".jpeg", ".png", ".mp3", ".wav"):
        files.append(p.relative_to(root).as_posix())
for p in sorted((root / "games/lab/tv-party").rglob("*")):
    if p.is_file() and p.suffix.lower() in (".webp", ".js", ".css"):
        files.append(p.relative_to(root).as_posix())
for p in sorted((root / "games/lab/dance-studio").rglob("*")):
    if p.is_file() and p.suffix.lower() in (".js", ".css", ".vrm"):
        files.append(p.relative_to(root).as_posix())
for p in sorted((root / "games/lab/atlas-quest").rglob("*")):
    if p.is_file() and p.suffix.lower() in (".webp", ".js", ".css", ".mp3", ".wav"):
        files.append(p.relative_to(root).as_posix())
files.extend(str(p.relative_to(root)) for p in sorted((root / "games/card-duel").glob("*.*")) if p.suffix in (".js", ".css"))  # code only: battles need internet, so pictures and music are not saved ahead
files.append("games/lab/capy-forest/capy-model.js")
files.append("games/lab/capy-forest/net.js")
files.append("games/lab/capy-forest/duo.js")
files.append("games/lab/capy-forest/quest.js")
files.append("games/lab/capy-forest/friends-model.js")
files.extend("games/lab/dino-zhuyin/"+n for n in ("data.js", "say.js", "more.js", "story.js", "game.js", "CREDITS.md"))
files.extend("games/lab/voice-blaster/"+n for n in ("data.js", "ear.js", "sym.js", "rig.js", "show.js", "game.js", "CREDITS.md"))
files.extend("games/lab/voice-blaster/sym/"+n for n in ("encoder.onnx", "head.bin", "ort.wasm.min.js", "ort-wasm-simd-threaded.mjs", "ort-wasm-simd-threaded.wasm"))
files.extend("games/babalynotes/"+n for n in ("app.js", "art.js", "report.js", "strokes.js", "zhuyin.js", "unlock.js", "style.css", "hanzi-writer.min.js", "ofp-zhuyin-fix-data.js", "ofp-zhuyin-fix.js", "ofp-zhuyin-fix-LICENSE.md"))
files.extend(str(p.relative_to(root)) for p in sorted((root / "games/babalynotes/font").glob("*.*")) if p.suffix in (".css", ".woff2"))
files.extend("games/babalynotes-"+k+"/lessons.json" for k in ("nora", "lucas"))
files.append("games/lab/character-forest/three.min.js")
files.append("games/lab/character-forest/ARPHICPL.TXT")
files.extend("games/lab/tv-party/assets/voice/v"+v+".mp3" for v in ("02", "09", "10", "11", "14", "25"))
files = [f for f in files if (root / f.rstrip("/")).exists() or f == "./" or f.endswith("/")]
out = sorted(set(files)) + sorted(ext)
(root / "offline-files.json").write_text(json.dumps(out, indent=0) + "\n", encoding="utf-8")
hashes = {}
for f in out:
    if f.startswith("https:") or f == "./":
        continue
    p = root / (f + "index.html" if f.endswith("/") else f)
    if p.is_file():
        hashes[f] = hashlib.sha1(p.read_bytes()).hexdigest()[:10]
(root / "offline-hashes.json").write_text(json.dumps(hashes, sort_keys=True, separators=(",", ":")) + "\n", encoding="utf-8")
print(len(out), "files listed for offline play;", len(hashes), "hashes written")
