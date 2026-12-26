#!/usr/bin/env python3
"""Sculpts the forest friends of Capybara Blossom Forest as smooth one-piece meshes.
Blended ellipsoids -> marching cubes -> games/lab/capy-forest/friends-model.js
Needs: pip install numpy scikit-image.  Run: python3 tools/sculpt-capy-friends.py
Each part: v = Int16 positions x1000, c = RGB bytes, i = Uint16 triangles (all base64).
f = face pieces [kind, x, y, z, rx, ry, rz, color], placed on the sculpted surface."""
import base64, json, os
import numpy as np
from skimage.measure import marching_cubes

def rgb(h): return np.array([int(h[k:k+2], 16) for k in (1, 3, 5)], float)
def mirror(shapes):
    out = []
    for s in shapes:
        out.append(s)
        if s.get("m"): out.append({**s, "c": (-s["c"][0],) + tuple(s["c"][1:]), "rz": -s.get("rz", 0), "ry": -s.get("ry", 0)})
    return out
def E(c, r, k=.12, m=0, rx=0, ry=0, rz=0): return dict(c=c, r=r, k=k, m=m, rx=rx, ry=ry, rz=rz)
def local(P, s):
    q = P - np.array(s["c"], float)
    for ax, a in ((2, s.get("rz", 0)), (1, s.get("ry", 0)), (0, s.get("rx", 0))):
        if a:
            i, j = [(1, 2), (2, 0), (0, 1)][ax]; ca, sa = np.cos(a), np.sin(a)
            q = q.copy(); u, w = q[..., i].copy(), q[..., j].copy()
            q[..., i], q[..., j] = ca * u + sa * w, -sa * u + ca * w
    return q
def ell(P, s):
    q = local(P, s); r = np.array(s["r"], float)
    a = np.linalg.norm(q / r, axis=-1); b = np.linalg.norm(q / r**2, axis=-1) + 1e-9
    return a * (a - 1) / b
def field(P, shapes):
    d = None
    for s in shapes:
        e = ell(P, s)
        if d is None: d = e; continue
        k = s["k"]; h = np.clip(.5 + .5 * (d - e) / k, 0, 1); d = d * (1 - h) + e * h - k * h * (1 - h)
    return d
def sculpt(shapes, base, paint, step):
    shapes = mirror(shapes); lo = np.min([np.array(s["c"]) - max(s["r"]) for s in shapes], 0) - .15; hi = np.max([np.array(s["c"]) + max(s["r"]) for s in shapes], 0) + .15
    ax = [np.arange(lo[k], hi[k] + step, step) for k in range(3)]
    P = np.stack(np.meshgrid(*ax, indexing="ij"), -1)
    v, f, _, _ = marching_cubes(field(P, shapes), 0, spacing=(step,) * 3); v = v + lo
    # drop slivers: weld vertices that sit almost on top of each other
    key = np.round(v / (step * .5)).astype(int); _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1)
    v = v[first]; f = inv[f]; f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]
    a, b, c = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]
    if np.einsum("ij,ij->i", a, np.cross(b, c)).sum() < 0: f = f[:, ::-1]
    col = np.tile(rgb(base), (len(v), 1))
    for color, s in paint:
        for q in mirror([s]):
            w = np.clip(.5 - ell(v, q) / .05, 0, 1)[:, None]; col = col * (1 - w) + rgb(color) * w
    enc = lambda x, t: base64.b64encode(np.asarray(x).astype(t).tobytes()).decode()
    return dict(v=enc(np.round(v * 1000), "<i2"), c=enc(np.round(col), "u1"), i=enc(f.reshape(-1), "<u2")), len(v)
def surf(shapes, x, y):
    """front surface z at (x, y)"""
    z = np.arange(1.2, -1.2, -.004); d = field(np.stack([np.full_like(z, x), np.full_like(z, y), z], -1), mirror(shapes))
    k = np.argmax(d < 0); assert d[k] < 0, (x, y); return float(z[k])

LEG = lambda w=1, l=1: [E((0, -.17 * l, 0), (.16 * w, .3 * l, .17 * w)), E((0, -.38 * l, .06), (.165 * w, .085, .21 * w), .08)]
EYE = "#2a1b25"
A = {}
def animal(id, body, bb, bp, head, hb, hp, face, leg=None, lb="#ffffff", lp=(), bs=.085, hs=.06, **meta):
    out = dict(meta); n = []
    out["b"], k = sculpt(body, bb, bp, bs); n.append(k)
    out["h"], k = sculpt(head, hb, hp, hs); n.append(k)
    if leg: out["l"], k = sculpt(leg, lb, lp, .07); n.append(k)
    out["f"] = []
    for kind, x, y, sink, rx, ry, rz, color in face:
        for s in ((-1, 1) if x else (1,)): out["f"].append([kind, round(s * x, 3), y, round(surf(head, x, y) - sink, 3), rx, ry, rz, color])
    A[id] = out; print(id, n)
FOUR = [[-.34, .45, .36], [.34, .45, .36], [-.36, .45, -.5], [.36, .45, -.5]]

BK = "#33303c"; W = "#fbf7f3"
animal("panda", [E((0, .72, -.1), (.66, .58, .78)), E((0, .85, .3), (.5, .42, .4)), E((0, .8, -.85), (.13, .12, .12))], W,
  [(BK, E((0, .75, .38), (.9, .8, .24)))],
  [E((0, 0, 0), (.5, .44, .42)), E((0, -.13, .3), (.24, .17, .18)), E((.36, .36, -.05), (.15, .15, .09), .05, 1), E((.3, -.14, .1), (.2, .18, .2), .1, 1)], W,
  [(BK, E((.38, .4, -.05), (.17, .16, .16), m=1)), (BK, E((.215, .05, .38), (.115, .15, .2), m=1, rz=-.5))],
  [("e", .19, .07, .02, .07, .085, .055, EYE), ("n", 0, -.06, .02, .075, .05, .05, EYE), ("c", .34, -.13, .03, .08, .055, .05, "#ff9fbc"), ("m", 0, -.19, .01, .06, .016, .02, "#7a3f50")],
  LEG(1.12), BK, hd=[0, 1.12, .6], lg=FOUR, size=1.0, speed=.8, fur=1)

FN = "#d79a63"; CR = "#fff0dc"
animal("deer", [E((0, .95, -.1), (.4, .38, .68)), E((0, 1.15, .42), (.22, .4, .22), .2, rx=.5), E((0, 1.12, -.76), (.1, .17, .09), .06, rx=-.5)], FN,
  [(CR, E((0, .6, 0), (.3, .2, .6))), (CR, E((0, 1.0, .62), (.17, .3, .14)))] + [("#fff6e8", E((x, y, z), (.075, .065, .075), m=1)) for x, y, z in ((.27, 1.2, -.1), (.35, 1.06, -.3), (.25, 1.22, -.42), (.36, 1.08, .06), (.17, 1.3, -.25))] + [(CR, E((0, 1.06, -.86), (.1, .16, .06)))],
  [E((0, 0, 0), (.32, .32, .33)), E((0, -.1, .27), (.18, .15, .22)), E((.4, .17, -.08), (.22, .1, .06), .06, 1, rz=.35), E((.13, .33, -.04), (.035, .13, .035), .03, 1, rz=-.2)], FN,
  [(CR, E((0, -.17, .34), (.2, .12, .24))), ("#ffc4cf", E((.42, .17, -.02), (.15, .055, .05), m=1, rz=.35)), ("#a8744a", E((.15, .4, -.04), (.07, .12, .07), m=1))],
  [("e", .2, .04, .025, .075, .1, .055, EYE), ("n", 0, -.06, .02, .07, .05, .05, "#4a3038"), ("c", .235, -.1, .03, .065, .045, .05, "#ff9fbc"), ("m", 0, -.17, .01, .05, .014, .02, "#7a3f50")],
  [E((0, -.28, 0), (.095, .42, .1)), E((0, -.6, .01), (.09, .1, .11), .04)], FN, [("#7a5240", E((0, -.65, 0), (.2, .09, .2)))], hd=[0, 1.62, .62], lg=[[-.23, .68, .32], [.23, .68, .32], [-.23, .68, -.45], [.23, .68, -.45]], size=.95, speed=1.3, fur=1)

NV = "#45527e"
def peng(id, coat, belly, facec, **k):
    animal(id, [E((0, .62, 0), (.46, .6, .42)), E((.47, .68, 0), (.075, .3, .17), .05, 1, rz=.38), E((0, .22, -.4), (.14, .08, .16), .08)], coat, [(belly, E((0, .55, .36), (.34, .5, .3)))],
      [E((0, 0, 0), (.4, .37, .37))], coat, [(facec, E((.14, -.04, .33), (.19, .22, .24), m=1)), (facec, E((0, -.2, .3), (.24, .16, .26)))],
      [("e", .165, .05, .02, .07, .085, .055, EYE), ("n", 0, -.05, -.02, .085, .055, .12, "#ff9f2e"), ("c", .26, -.08, .03, .07, .05, .05, "#ff9fbc")],
      [E((0, 0, .06), (.15, .06, .2))], "#ff9f2e", hd=[0, 1.28, .04], lg=[[-.2, .07, .08], [.2, .07, .08]], **k)
peng("penguin", NV, "#ffffff", "#ffffff", size=.95, speed=.9, fur=.35)
peng("chick", "#a9b3c9", "#eef1f8", "#ffffff", size=.55, speed=1.2, fur=.7)

FR = "#86cf6b"; FB = "#eef7c4"
animal("frog", [E((0, .5, -.12), (.56, .4, .6)), E((.42, .3, -.3), (.22, .24, .36), .1, 1)], FR, [(FB, E((0, .3, .25), (.42, .3, .5))), ("#6bb856", E((.2, .9, -.2), (.1, .08, .12), m=1)), ("#6bb856", E((0, .88, -.45), (.12, .1, .12)))],
  [E((0, 0, 0), (.52, .32, .4)), E((.27, .27, .1), (.18, .18, .17), .07, 1)], FR, [(FB, E((0, -.24, .2), (.46, .17, .4)))],
  [("e", .27, .29, .025, .095, .11, .06, EYE), ("n", .07, .03, .012, .02, .016, .02, "#4d8a40"), ("c", .38, -.02, .03, .08, .055, .05, "#ff9fbc"), ("m", 0, -.1, .012, .17, .018, .03, "#4d8a40")],
  [E((0, -.14, 0), (.12, .2, .13)), E((0, -.25, .09), (.17, .05, .2), .06)], FR, hd=[0, .8, .42], lg=[[-.36, .3, .32], [.36, .3, .32], [-.5, .3, -.34], [.5, .3, -.34]], size=.62, speed=1.1, fur=0)

OT = "#8d6a55"; OC = "#ead7c2"
animal("otter", [E((0, .62, -.1), (.42, .4, .82)), E((0, .78, .42), (.34, .34, .34)), E((0, .5, -1.1), (.16, .13, .5), .14, rx=.25)], OT, [(OC, E((0, .62, .72), (.26, .34, .3))), (OC, E((0, .3, .1), (.3, .2, .7)))],
  [E((0, 0, 0), (.42, .35, .38)), E((0, -.1, .28), (.24, .16, .18)), E((.34, .2, -.05), (.1, .1, .07), .05, 1)], OT, [(OC, E((0, -.17, .26), (.36, .2, .34)))],
  [("e", .21, .06, .02, .065, .08, .05, EYE), ("n", 0, -.02, .015, .085, .055, .05, "#4a3038"), ("c", .3, -.1, .03, .075, .05, .05, "#ff9fbc"), ("m", 0, -.17, .01, .06, .015, .02, "#7a3f50")],
  LEG(.85), OT, hd=[0, 1.05, .62], lg=[[-.27, .42, .38], [.27, .42, .38], [-.29, .42, -.5], [.29, .42, -.5]], size=.8, speed=1.2, fur=1)

FX = "#f0935a"; DK = "#5e4048"
animal("fox", [E((0, .75, -.1), (.42, .4, .68)), E((0, .88, .38), (.33, .36, .3)), E((0, .82, -.98), (.24, .24, .46), .14, rx=.55), E((0, 1.12, -1.32), (.14, .15, .24), .16, rx=.8)], FX, [("#fff7ee", E((0, .72, .66), (.27, .4, .26))), ("#fff7ee", E((0, 1.16, -1.4), (.26, .2, .22), rx=.8))],
  [E((0, 0, 0), (.43, .36, .36)), E((0, -.12, .32), (.16, .12, .2), .14), E((.28, .34, -.05), (.14, .26, .08), .06, 1, rz=-.22), E((.27, -.1, .1), (.2, .16, .18), .1, 1)], FX,
  [("#fff7ee", E((.24, -.2, .26), (.24, .15, .28), m=1)), ("#fff7ee", E((0, -.2, .4), (.15, .1, .26))), (DK, E((.34, .56, -.05), (.12, .12, .12), m=1)), ("#ffc9b8", E((.285, .32, .04), (.075, .15, .06), m=1, rz=-.22))],
  [("e", .19, .03, .02, .065, .085, .05, EYE), ("n", 0, -.07, .015, .06, .045, .045, EYE), ("c", .31, -.09, .03, .07, .045, .05, "#ff8fae"), ("m", 0, -.175, .01, .05, .014, .02, "#7a3f50")],
  LEG(.82, 1.05), FX, [(DK, E((0, -.4, 0), (.3, .22, .4)))], hd=[0, 1.18, .58], lg=[[-.25, .46, .36], [.25, .46, .36], [-.27, .46, -.5], [.27, .46, -.5]], size=.85, speed=1.4, fur=1)

HB = "#8a6a5c"; HF = "#f3dcc0"
animal("hedgehog", [E((0, .58, -.12), (.56, .52, .66))], HB, [(HF, E((0, .22, .15), (.42, .28, .6))), (HF, E((0, .5, .5), (.3, .3, .2)))],
  [E((0, 0, 0), (.38, .33, .34)), E((0, -.08, .32), (.15, .13, .22), .14), E((.27, .2, .02), (.1, .11, .06), .04, 1)], HF, [(HB, E((0, .22, -.3), (.6, .4, .34)))],
  [("e", .17, .05, .02, .065, .085, .05, EYE), ("n", 0, -.05, .02, .065, .055, .055, "#4a3038"), ("c", .26, -.09, .03, .075, .05, .05, "#ff9fbc"), ("m", 0, -.15, .01, .05, .014, .02, "#7a3f50")],
  [E((0, -.1, 0), (.12, .16, .13)), E((0, -.19, .05), (.12, .06, .16), .05)], HF, hd=[0, .66, .5], lg=[[-.28, .24, .28], [.28, .24, .28], [-.3, .24, -.4], [.3, .24, -.4]], size=.62, speed=.9, fur=2)

out = os.path.join(os.path.dirname(__file__), "..", "games/lab/capy-forest/friends-model.js")
open(out, "w").write("/* made by tools/sculpt-capy-friends.py; do not edit by hand */\nwindow.CAPY_FRIENDS=" + json.dumps(A, separators=(",", ":")) + ";\n")
print(os.path.getsize(out) // 1024, "KB")
