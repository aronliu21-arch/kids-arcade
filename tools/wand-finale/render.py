"""Wand Academy Year 4 finale renderer (1280x720, 30 fps, 60 s, <=8 MB).

Usage: python3 tools/wand-finale/render.py config.json out.mp4

config.json keys:
  name        kid's first name (used in the end card)
  intro       still image for the opening title (Year 4 reunion)
  end         still image for "The End" (Year 4 night sky)
  clips       [year1.mp4, year2.mp4, year3.mp4, year4.mp4]  (Google Flow / Veo clips, 8 s)
  memories    folder with memory-0.jpg .. memory-9.jpg (tools/wand-finale/memories.py)
  audio       file whose audio track is used (e.g. the previous finale.mp4 or finale-music.wav)
Layout: memory window left in Years 1 and 3, right in Years 2 and 4.
"""
import json, subprocess, sys
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H, FPS, DUR = 1280, 720, 30, 60.0
FONT = '/usr/share/fonts/truetype/google-fonts/ofl/crimsontext/CrimsonText-SemiBold.ttf'
GOLD, WHITE = (246, 214, 128), (255, 255, 255)
TITLES = ['The Fading Letters', 'The Dragon Pact', 'The Silver Pen', "Ember's True Friend"]
CAPS = ['Lost on Day One', 'The Dragon Egg Hatches', 'My First Wand Duel',
        'The Secret Diary', 'Flying to the Five Peaks', 'The Whisper Finds a Home',
        "Celeste's Welcome Duel", 'Pip Hatches', 'Beating the Silver Pen', 'Goodbye, Echo']
XF = 0.6  # crossfade seconds

cfg = json.load(open(sys.argv[1])); OUT = sys.argv[2]

def font(sz): return ImageFont.truetype(FONT, sz)

def text_layer(lines):
    """lines: [(text, size, color, y, tracking)] -> RGBA overlay with soft shadow."""
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    sh = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ds = ImageDraw.Draw(sh)
    for txt, sz, col, y, tr in lines:
        f = font(sz)
        if tr:
            txt = (' ' * 0).join(txt)  # letter spacing drawn manually below
            ws = [d.textlength(c, font=f) + tr for c in txt]; x = (W - sum(ws) + tr) / 2
            for c, w in zip(txt, ws):
                ds.text((x + 2, y + 3), c, font=f, fill=(0, 0, 0, 200)); d.text((x, y), c, font=f, fill=col + (255,)); x += w
        else:
            w = d.textlength(txt, font=f); x = (W - w) / 2
            ds.text((x + 2, y + 3), txt, font=f, fill=(0, 0, 0, 210)); d.text((x, y), txt, font=f, fill=col + (255,))
    sh = sh.filter(ImageFilter.GaussianBlur(4))
    return Image.alpha_composite(sh, im)

def bottom_grad(h=190, a=0.62):
    g = np.zeros((H, W, 4), np.uint8); ramp = np.linspace(0, a * 255, h)[:, None]
    g[H - h:, :, 3] = ramp; return Image.fromarray(g, 'RGBA')

def window(img_path, left):
    ww, wh = 400, 250; x = 30 if left else W - 30 - ww; y = 30
    im = Image.open(img_path).convert('RGB').resize((ww, wh), Image.LANCZOS)
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    sh = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle((x - 2, y + 4, x + ww + 8, y + wh + 12), 18, fill=(0, 0, 0, 150))
    lay = Image.alpha_composite(lay, sh.filter(ImageFilter.GaussianBlur(8)))
    mask = Image.new('L', (ww, wh), 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, ww - 1, wh - 1), 14, fill=255)
    lay.paste(im, (x, y), mask)
    ImageDraw.Draw(lay).rounded_rectangle((x - 3, y - 3, x + ww + 2, y + wh + 2), 16, outline=GOLD + (255,), width=5)
    return lay

def arr(im): a = np.asarray(im, np.float32); return a[..., :3], a[..., 3:4] / 255.0

class Clip:
    """Sequential frame reader at 1280x720; frame(t) returns the frame at source time t (monotonic)."""
    def __init__(self, path, still=False):
        self.still = still
        if still:
            self.img = cv2.cvtColor(cv2.resize(cv2.imread(path), (W, H), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB).astype(np.float32)
            return
        self.cap = cv2.VideoCapture(path); self.fps = self.cap.get(cv2.CAP_PROP_FPS) or 24
        self.n = int(self.cap.get(cv2.CAP_PROP_FRAME_COUNT)); self.i = -1; self.cur = None; self.nxt = None
    def _read(self):
        ok, f = self.cap.read()
        if ok: self.i += 1; return cv2.cvtColor(cv2.resize(f, (W, H), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB).astype(np.float32)
        return None
    def frame(self, t):
        if self.still: return self.img
        pos = min(t * self.fps, self.n - 1.001); k = int(pos)
        if self.cur is None: self.cur = self._read(); self.nxt = self._read()
        while self.i - 1 < k and self.nxt is not None:
            n2 = self._read()
            if n2 is None: break
            self.cur, self.nxt = self.nxt, n2
        if self.nxt is None: return self.cur
        a = pos - (self.i - 1); a = min(max(a, 0), 1)
        return self.cur * (1 - a) + self.nxt * a   # frame blend for slow motion

def zoom(img, z, cx=0.5, cy=0.5):
    if z <= 1.0001: return img
    M = np.float32([[z, 0, (1 - z) * W * cx], [0, z, (1 - z) * H * cy]])
    return cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)

# ---- timeline -------------------------------------------------------------
YL = 14.5
SEG = [  # (start, end, source, rate, zoom0, zoom1)
    (0.0, 4.8 + XF, Clip(cfg['intro'], True), 1, 1.0, 1.07),
    (4.8, 4.8 + YL + XF, Clip(cfg['clips'][0]), 8.0 / (YL + XF), 1.0, 1.06),
    (4.8 + YL, 4.8 + 2 * YL + XF, Clip(cfg['clips'][1]), 8.0 / (YL + XF), 1.0, 1.06),
    (4.8 + 2 * YL, 4.8 + 3 * YL + XF, Clip(cfg['clips'][2]), 8.0 / (YL + XF), 1.0, 1.06),
    (48.3, 54.0 + XF, Clip(cfg['clips'][3]), 1.0, 1.0, 1.04),
    (54.0, DUR, Clip(cfg['end'], True), 1, 1.0, 1.06),
]
GRAD = bottom_grad()
OV = []  # (start, end, layer RGB, alpha)
def add(s, e, layer): OV.append((s, e) + arr(layer))
add(0.3, 5.1, text_layer([("Ember's True Friend", 66, GOLD, 34, 0), ('Wand Academy  ·  Year 4', 24, WHITE, 112, 0)]))
for y in range(3):
    s = SEG[y + 1][0]
    add(s + 0.4, s + 3.3, Image.alpha_composite(GRAD, text_layer([(f'YEAR {y + 1}', 26, GOLD, 590, 3), (TITLES[y], 50, WHITE, 618, 0)])))
    for j in range(3):
        m = y * 3 + j; ms = s + 3.5 + j * 3.65
        lay = Image.alpha_composite(window(f"{cfg['memories']}/memory-{m}.jpg", left=(y != 1)), GRAD)
        add(ms, ms + 3.4, Image.alpha_composite(lay, text_layer([(CAPS[m], 32, WHITE, 652, 0)])))
s4 = SEG[4][0]
add(s4 + 0.4, s4 + 2.9, Image.alpha_composite(GRAD, text_layer([('YEAR 4', 26, GOLD, 590, 3), (TITLES[3], 50, WHITE, 618, 0)])))
lay = Image.alpha_composite(window(f"{cfg['memories']}/memory-9.jpg", left=False), GRAD)
add(s4 + 3.0, s4 + 5.9, Image.alpha_composite(lay, text_layer([(CAPS[9], 32, WHITE, 652, 0)])))
add(54.6, DUR + 1, Image.alpha_composite(GRAD, text_layer([('The End', 76, GOLD, 560, 0), (f"{cfg['name']}, Graduate of Inkwell Academy", 28, WHITE, 650, 0)])))

def ramp(t, s, e, f=0.35):
    if t < s or t > e: return 0.0
    return min(1.0, (t - s) / f, (e - t) / f)

# ---- render ---------------------------------------------------------------
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                        '-i', cfg['audio'], '-map', '0:v', '-map', '1:a', '-t', str(DUR),
                        '-af', f'afade=t=out:st={DUR - 2.5}:d=2.5', '-c:a', 'aac', '-b:a', '96k',
                        '-c:v', 'libx264', '-preset', 'slow', '-b:v', '880k', '-maxrate', '1400k', '-bufsize', '2800k',
                        '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT], stdin=subprocess.PIPE)
for fi in range(int(DUR * FPS)):
    t = fi / FPS; acc = None; wsum = 0
    for (s, e, clip, rate, z0, z1) in SEG:
        if s <= t < e:
            w = min(1.0, (t - s) / XF) if s > 0 else 1.0
            fr = zoom(clip.frame((t - s) * rate), z0 + (z1 - z0) * (t - s) / (e - s))
            acc = fr if acc is None else acc * (1 - w) + fr * w
    frame = acc
    for (s, e, rgb, al) in OV:
        k = ramp(t, s, e)
        if k > 0: frame = frame * (1 - al * k) + rgb * (al * k)
    enc.stdin.write(np.clip(frame, 0, 255).astype(np.uint8).tobytes())
    if fi % 300 == 0: print('t', t, flush=True)
enc.stdin.close(); enc.wait(); print('done', OUT)
