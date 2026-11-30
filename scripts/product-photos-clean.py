"""Round 3 product photos: clean shots on the site's paper colour (box + fan, tidy card layouts, one scatter)."""
import sys, random
sys.path.insert(0, __import__("os").path.dirname(__file__))
import importlib
P = importlib.import_module("product-photos")
Scene, layout, carpet, pile, fan_flat, place_flat, blurt_face, fsb_face, box_cutout = (
    P.Scene, P.layout, P.carpet, P.pile, P.fan_flat, P.place_flat, P.blurt_face, P.fsb_face, P.box_cutout)

def fan(S, faces, ox, oy, pfx, pfy, radius=70, a0=-34, a1=34, base=0):
    fan_flat(S, faces, ox, oy, pfx, pfy, radius, a0, a1, base_rot=base)

def flatlay(S, rows, cx, cy, w=520, gap=56, seed=1):
    """Cards laid straight down on the table, seen from above, in tidy rows with a hair of hand-placed wobble."""
    rnd = random.Random(seed)
    h = int(w * rows[0][0].height / rows[0][0].width)
    n = max(len(r) for r in rows)
    x0 = cx - (n * w + (n - 1) * gap) / 2 + w / 2
    y0 = cy - (len(rows) * h + (len(rows) - 1) * gap) / 2 + h / 2
    for j, row in enumerate(rows):
        for i, f in enumerate(row):
            im = f.resize((w, int(f.height * w / f.width)), P.Image.LANCZOS).rotate(rnd.uniform(-2.5, 2.5), P.Image.BICUBIC, expand=True)
            S.put(im, x0 + i * (w + gap) + rnd.uniform(-6, 6), y0 + j * (h + gap) + rnd.uniform(-6, 6), spread=0.8, op=0.2)


def faces():
    BW = 620
    B = {n: blurt_face(n, BW) for n in ('back', 'last', 'achoo', 'shorter', 'first')}
    FB = fsb_face(11, back=True, w_px=660)
    F = {i: fsb_face(i, w_px=660) for i in range(0, 25, 2)}
    return B, FB, F

def run(which):
    B, FB, F = faces()
    bseq = [B['first'], B['shorter'], B['achoo'], B['last'], B['back']]
    fseq = [F[2], F[8], F[14], F[20], FB]
    bfront = box_cutout('blurt-box-front'); ffront = box_cutout('fsb-box-front', gold=True)
    O = (2000, 1300)
    for key, box, seq, allf, w in (('blurt', bfront, bseq, list(B.values()), [5, 2, 1.4, 2, 2]),
                                   ('fsb', ffront, fseq, [FB] + list(F.values()), [1.5] + [1] * len(F))):
        if key not in which: continue
        # 1. the box with five cards fanned beside it
        S = Scene(4200, 3200)
        layout(S, *O, [('box', box, 0, 0, 0)])
        fan(S, seq, *O, 132, -76, radius=70, a0=-38, a1=38, base=-45)
        S.save(f'{key}-box', margin=0.05)
        # 2. a fan of six, close
        keep = P.PXMM; P.PXMM = keep * 1.35
        S = Scene(4400, 3400)
        fan(S, seq + [seq[0]] if key == 'blurt' else [F[0], F[6], F[12], F[18], F[24], FB], 2200, 1700, 0, 0, radius=95, a0=-50, a1=50, base=-45)
        P.PXMM = keep
        S.save(f'{key}-fan', margin=0.05)
        # 3. a tidy row on the table
        S = Scene(4600, 3400)
        row = seq if key == 'blurt' else [F[0], F[6], F[12], F[18], FB]
        flatlay(S, [row], 2300, 1500, seed=3)
        S.save(f'{key}-row', margin=0.05)
        # 4. the one messy shot: only cards, floor covered
        S = Scene(4800, 3800)
        layout(S, 2400, 1700, carpet(allf, w, 7, (-190, 260), (-220, 250)), sort=False)
        layout(S, 2400, 1700, pile(allf, w, 8, 60, 40, 12) + pile(allf, w, 9, -40, -60, 8), sort=False)
        S.save(f'{key}-scatter', fill=(2460, 1790, 3000))
    if 'bundle' in which:
        S = Scene(5200, 3600)
        layout(S, 2600, 1500, [('box', ffront, 75, -75, 0), ('box', bfront, -75, 75, 0)])
        mix = [B['first'], F[8], B['achoo'], F[20], B['back']]
        fan(S, mix, 2600, 1500, 95, 95, radius=60, a0=-42, a1=42, base=-45)
        S.save('bundle-box', margin=0.05)
        S = Scene(5200, 3600)
        flatlay(S, [bseq, [F[0], F[6], F[12], F[18], FB]], 2600, 1800, w=440, gap=48, seed=5)
        S.save('bundle-row', margin=0.05)


if __name__ == '__main__':
    run(sys.argv[1:] or ['blurt', 'fsb', 'bundle'])
