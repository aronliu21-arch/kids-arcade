#!/usr/bin/env python3
"""Fill the zhuyin table (ZYD) in games/lab/detective-reader/index.html for every Chinese character the page uses.
Readings come from the other games' generated tables; HAND adds or overrides. Reports characters with no reading."""
import re, glob, json, pathlib, sys
root = pathlib.Path(__file__).resolve().parent.parent
page = root / "games/lab/detective-reader/index.html"
U = {}
for f in glob.glob(str(root / "games/**/*.js"), recursive=True) + glob.glob(str(root / "games/**/*.html"), recursive=True):
    if "detective-reader" in f: continue
    t = open(f, encoding="utf-8", errors="ignore").read()
    for m in re.finditer(r'"([一-鿿])"\s*:\s*"(˙?[ㄅ-ㄩ]+[ˊˇˋ]?)"', t):
        U.setdefault(m.group(1), []).append(m.group(2))
HAND = json.load(open(pathlib.Path(__file__).with_name("detective-zy-hand.json"), encoding="utf-8"))
s = page.read_text(encoding="utf-8")
body = re.sub(r"var ZYD=\{.*?\};/\*ZYD\*/", "", s, flags=re.S)
chars = sorted(set(re.findall(r"[一-鿿]", body)))
D, missing = {}, []
for c in chars:
    if c in HAND: D[c] = HAND[c]
    elif c in U: D[c] = max(set(U[c]), key=U[c].count)
    else: missing.append(c)
out = "var ZYD=" + json.dumps(D, ensure_ascii=False, separators=(",", ":")) + ";/*ZYD*/"
s = re.sub(r"var ZYD=\{.*?\};/\*ZYD\*/", lambda m: out, s, flags=re.S)
page.write_text(s, encoding="utf-8")
print(len(D), "characters; missing:", "".join(missing) or "none")
