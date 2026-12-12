import sys, json, numpy as np, cv2
from scipy import ndimage as ndi
def key(path):
    im = cv2.imread(path, cv2.IMREAD_COLOR)
    rgb = im[:, :, ::-1]
    mn = rgb.min(axis=2)
    cand = (mn >= 228).astype(np.uint8)
    n, lab = cv2.connectedComponents(cand, connectivity=4)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(border))
    alpha = np.where(bg, 0, 255).astype(np.uint8)
    # soften 1px fringe
    edge = (alpha > 0) & (cv2.dilate(bg.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0)
    alpha[edge] = 170
    out = np.dstack([rgb, alpha])
    return out, alpha
def boxes(alpha, grow=14, minarea=600):
    m = cv2.dilate((alpha > 0).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (grow, grow)))
    lab, n = ndi.label(m)
    res = []
    for i, sl in enumerate(ndi.find_objects(lab), 1):
        ys, xs = sl
        a = int(((lab[sl] == i) & (alpha[sl] > 0)).sum())
        if a < minarea: continue
        # tight box using real alpha
        sub = (lab[sl] == i) & (alpha[sl] > 0)
        yy, xx = np.where(sub)
        res.append([int(xs.start + xx.min()), int(ys.start + yy.min()), int(xx.max() - xx.min() + 1), int(yy.max() - yy.min() + 1)])
    return res
if __name__ == '__main__':
    src, name = sys.argv[1], sys.argv[2]
    out, alpha = key(src)
    cv2.imwrite(f'/home/claude/work/{name}.png', out[:, :, [2, 1, 0, 3]])
    bx = boxes(alpha, int(sys.argv[3]) if len(sys.argv) > 3 else 14)
    # cluster rows by y center
    bx.sort(key=lambda b: b[1] + b[3] / 2)
    rows = []
    for b in bx:
        cy = b[1] + b[3] / 2
        if rows and abs(cy - rows[-1]['cy']) < 70: rows[-1]['b'].append(b); rows[-1]['cy'] = np.mean([q[1] + q[3] / 2 for q in rows[-1]['b']])
        else: rows.append({'cy': cy, 'b': [b]})
    for r in rows:
        r['b'].sort(key=lambda b: b[0])
        print(round(r['cy']), len(r['b']), r['b'])
    json.dump([r['b'] for r in rows], open(f'/home/claude/work/{name}.rows.json', 'w'))
