"""Product photos v2: isometric studio scenes built around Nimisha's own Figma box renders.
Everything shares the boxes' isometric projection so cards lie on the same floor as the boxes."""
import math, sys, io, random
import numpy as np, cairosvg
from PIL import Image, ImageDraw, ImageFilter

random.seed(11); np.random.seed(11)
ART = '/home/user/work/art'; R = '/home/user/work/r'; OUT = '/home/user/work/shots2'
K = 1.7                 # upscale of the Figma renders
PXMM = 4.82 * K         # px per mm along an iso axis in the box renders
SH = (78, 58, 40)          # warm shadow, to sit on the paper colour
PAPER = (241, 236, 226)
SS = 2                  # supersample for cards
GOLD_D, GOLD_M, GOLD_L, GOLD_W = (np.array(c, np.float32) for c in
                                   ((112, 82, 30), (176, 138, 64), (228, 196, 120), (255, 244, 214)))
C30, S30 = math.cos(math.radians(30)), math.sin(math.radians(30))


# ---------- foil ----------
def foil(rgb, mask, angle=35, freq=1.0, seed=0):
    """Replace flat gold with a metallic foil: broad diagonal sheen bands, fine brushed grain,
    and a lit top-left edge on each foil stroke."""
    a = np.asarray(rgb.convert('RGB')).astype(np.float32)
    h, w = mask.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    t = math.radians(angle)
    p = (xx * math.cos(t) + yy * math.sin(t)) / max(w, h)
    rng = np.random.default_rng(seed)
    ph = rng.uniform(0, 6.28, 3)
    s = (0.55 * np.sin(p * 9 * freq + ph[0]) + 0.3 * np.sin(p * 23 * freq + ph[1]) + 0.15 * np.sin(p * 51 * freq + ph[2]))
    s = (s + 1) / 2                                     # 0..1
    s = np.clip(s, 0, 1) ** 1.6
    grain = rng.normal(0, 0.05, (h, w)).astype(np.float32)
    grain = np.asarray(Image.fromarray(((grain + .5) * 255).clip(0, 255).astype(np.uint8)).filter(
        ImageFilter.BoxBlur(1))).astype(np.float32) / 255 - .5
    s = np.clip(s + grain * 0.6, 0, 1)
    col = np.where(s[..., None] < .5,
                   GOLD_D + (GOLD_M - GOLD_D) * (s[..., None] / .5),
                   GOLD_M + (GOLD_L - GOLD_M) * ((s[..., None] - .5) / .5))
    # emboss: light catches the top-left side of each stroke
    m = Image.fromarray((mask * 255).astype(np.uint8))
    sh = np.asarray(m.transform(m.size, Image.AFFINE, (1, 0, 1.2, 0, 1, 1.2))).astype(np.float32) / 255
    rim = np.clip(mask - sh, 0, 1)
    col = col + (GOLD_W - col) * (rim[..., None] * 0.85)
    sparkle = (s > .93).astype(np.float32) * 0.5
    col = col + (GOLD_W - col) * sparkle[..., None]
    out = a * (1 - mask[..., None]) + col * mask[..., None]
    return Image.fromarray(out.clip(0, 255).astype(np.uint8))


def gold_mask(rgb):
    a = np.asarray(rgb.convert('RGB')).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    m = np.clip(((r - b) - 30) / 50, 0, 1) * np.clip((r - 70) / 40, 0, 1)
    return m


# ---------- box renders ----------
def box_cutout(name, gold=False):
    im = Image.open(f'{ART}/{name}.png').convert('RGB')
    im = im.crop((14, 14, 846, 712))                    # drop frame edge + caption
    a = np.asarray(im).astype(np.float32)
    bg = np.array([242, 242, 240], np.float32)
    d = np.abs(a - bg).max(2)
    sat = a.max(2) - a.min(2)
    solid = (d > 28) & ((sat > 18) | (a.mean(2) < 120))
    solid = np.asarray(Image.fromarray((solid * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3))
                       .filter(ImageFilter.MinFilter(3))) > 127
    lum = a.mean(2)
    shadow = np.clip((bg.mean() - lum) / bg.mean() * 1.9, 0, 1)
    alpha = np.where(solid, 1.0, shadow)
    rgb = np.where(solid[..., None], a, np.array([24, 26, 32], np.float32))
    out = Image.fromarray(rgb.astype(np.uint8))
    out.putalpha(Image.fromarray((alpha * 255).astype(np.uint8)))
    out = out.resize((int(out.width * K), int(out.height * K)), Image.LANCZOS)
    if gold:
        rgbi = out.convert('RGB')
        m = gold_mask(rgbi) * (np.asarray(out.split()[3]) / 255.0)
        out2 = foil(rgbi, m, angle=-25, freq=1.4, seed=3)
        out2.putalpha(out.split()[3])
        out = out2
    # light sharpening after upscale
    al = out.split()[3]
    out = out.convert('RGB').filter(ImageFilter.UnsharpMask(1.2, 60, 2))
    out.putalpha(al)
    return out


# ---------- card faces ----------
def blurt_face(name, w_px):
    b = cairosvg.svg2png(url=f'/home/user/work/blurt/{name}.svg', output_width=w_px)
    return Image.open(io.BytesIO(b)).convert('RGBA')


def fsb_face(i, back=False, w_px=600):
    im = Image.open(f'{R}/fsb-{(2 * i + (2 if back else 1)):02d}.png').convert('RGB')
    w, h = im.size
    bx = round(w * 3 / 63); by = round(h * 3 / 96)
    im = im.crop((bx, by, w - bx, h - by)).resize((w_px, int(w_px * 90 / 57)), Image.LANCZOS)
    a = np.asarray(im).astype(np.float32)
    if back:
        m = gold_mask(im)
    else:
        field = a[a.shape[0] // 5, a.shape[1] // 6]
        m = np.clip((np.abs(a - field).sum(2) - 25) / 40, 0, 1)
    im = foil(im, m, angle=30 if back else 50, freq=1.0, seed=i + (50 if back else 0))
    im = im.convert('RGBA')
    mk = Image.new('L', im.size, 0)
    ImageDraw.Draw(mk).rounded_rectangle((0, 0, im.width - 1, im.height - 1), int(im.width * 3.4 / 57), fill=255)
    im.putalpha(mk)
    return im


def grain(im, amt=1.4):
    a = np.asarray(im).astype(np.float32)
    a[..., :3] += np.random.normal(0, amt, a[..., :3].shape)
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))


# ---------- iso projection ----------
def iso_flat(face, rot=0.0, scale=None):
    """lay a card flat on the iso floor. rot spins it in the floor plane (degrees)."""
    mm_w = 57
    s = PXMM * mm_w / face.width if scale is None else scale
    r = math.radians(rot)
    # card axes in floor coords (mm-ish units) after in-plane rotation
    ux, uy = math.cos(r), math.sin(r)
    vx, vy = -math.sin(r), math.cos(r)
    # floor -> screen: X -> (C30, S30), Y -> (-C30, S30)
    def scr(fx, fy):
        return ((fx - fy) * C30, (fx + fy) * S30)
    ax = scr(ux, uy); ay = scr(vx, vy)
    A = np.array([[ax[0], ay[0]], [ax[1], ay[1]]]) * s
    w, h = face.size
    corners = np.array([[0, 0], [w, 0], [0, h], [w, h]]).T
    pts = A @ corners
    minx, miny = pts.min(1); maxx, maxy = pts.max(1)
    W, H = int(math.ceil(maxx - minx)) + 2, int(math.ceil(maxy - miny)) + 2
    Ai = np.linalg.inv(A)
    # output (X,Y) -> input: Ai @ ([X,Y] + [minx,miny])
    c = Ai @ np.array([minx, miny])
    data = (Ai[0, 0], Ai[0, 1], c[0], Ai[1, 0], Ai[1, 1], c[1])
    big = face.resize((w * 2, h * 2), Image.LANCZOS)
    data2 = tuple(v * 2 for v in data)
    out = big.transform((W, H), Image.AFFINE, data2, resample=Image.BICUBIC)
    return out


def with_thickness(card, px=2.0, edge=(232, 230, 224)):
    """paper edge below a flat card"""
    al = card.split()[3]
    e = Image.new('RGBA', (card.width, card.height + int(px) + 1), (0, 0, 0, 0))
    ed = Image.new('RGBA', card.size, edge + (255,)); ed.putalpha(al)
    for k in range(int(px), 0, -1):
        e.alpha_composite(ed, (0, k))
    e.alpha_composite(card, (0, 0))
    return e


def iso_stack(face, n, rot=0, per=0.42, edge=(236, 234, 228), line=(205, 202, 194)):
    top = iso_flat(face, rot)
    dz = per * PXMM
    H = int(n * dz) + 2
    out = Image.new('RGBA', (top.width, top.height + H), (0, 0, 0, 0))
    al = top.split()[3]
    for k in range(n, 0, -1):
        col = edge if k % 2 else line
        ed = Image.new('RGBA', top.size, col + (255,)); ed.putalpha(al)
        out.alpha_composite(ed, (0, int(k * dz)))
    out.alpha_composite(top, (0, 0))
    return out


def upright(face, lean=0.0, scale=None, side='right'):
    """card standing, leaning back against something, seen in iso: face plane along an iso axis."""
    s = PXMM * 57 / face.width if scale is None else scale
    # card x -> along iso axis, card y -> mostly vertical with a lean
    if side == 'right':   # face visible on the right-facing plane (like box right side)
        ax = (C30, -S30)
    else:
        ax = (C30, S30)
    lr = math.radians(lean)
    ay = (math.sin(lr) * (-ax[1]) * 0 + 0.0, math.cos(lr))
    # lean back: top moves along the floor normal direction (away) => screen up-left/right
    away = (-C30, -S30) if side == 'right' else (C30, -S30)
    ay = (away[0] * math.sin(lr), math.cos(lr) + away[1] * math.sin(lr))
    A = np.array([[ax[0], ay[0]], [ax[1], ay[1]]]) * s
    w, h = face.size
    pts = A @ np.array([[0, 0], [w, 0], [0, h], [w, h]]).T
    minx, miny = pts.min(1); maxx, maxy = pts.max(1)
    W, H = int(maxx - minx) + 2, int(maxy - miny) + 2
    Ai = np.linalg.inv(A); c = Ai @ np.array([minx, miny])
    big = face.resize((w * 2, h * 2), Image.LANCZOS)
    data = tuple(v * 2 for v in (Ai[0, 0], Ai[0, 1], c[0], Ai[1, 0], Ai[1, 1], c[1]))
    return big.transform((W, H), Image.AFFINE, data, resample=Image.BICUBIC)


# ---------- scene ----------
class Scene:
    def __init__(s, w, h, bg=None):
        bg = bg or PAPER
        s.im = Image.new('RGBA', (w, h), bg + (255,))

    def shadow(s, obj, x, y, spread=1.0, op=0.28):
        # work on a local patch around the object so big scenes stay quick
        pad = int(40 * spread) + 20
        X0, Y0 = max(int(x) - pad, 0), max(int(y) - pad, 0)
        X1, Y1 = min(int(x) + obj.width + pad + 20, s.im.width), min(int(y) + obj.height + pad + 20, s.im.height)
        if X1 <= X0 or Y1 <= Y0:
            return
        size = (X1 - X0, Y1 - Y0)
        al = obj.split()[3]
        lay = Image.new('L', size, 0)
        lay.paste(al, (int(x + 4 * spread) - X0, int(y + 9 * spread) - Y0))
        lay = lay.filter(ImageFilter.GaussianBlur(10 * spread)).point(lambda v: int(v * op))
        tight = Image.new('L', size, 0); tight.paste(al, (int(x + 1) - X0, int(y + 2) - Y0))
        tight = tight.filter(ImageFilter.GaussianBlur(2)).point(lambda v: int(v * 0.35))
        patch = s.im.crop((X0, Y0, X1, Y1))
        for L in (lay, tight):
            d = Image.new('RGBA', size, SH + (0,)); d.putalpha(L)
            patch = Image.alpha_composite(patch, d)
        s.im.paste(patch, (X0, Y0))

    def put(s, obj, cx, cy, shadow=True, spread=1.0, op=0.28, anchor='c'):
        x = cx - obj.width / 2 if anchor == 'c' else cx
        y = cy - obj.height / 2 if anchor == 'c' else cy
        if shadow:
            s.shadow(obj, x, y, spread, op)
        s.im.alpha_composite(obj, (int(x), int(y)))

    def save(s, name, crop=None, out_w=1600, aspect=4/3, margin=0.05, fill=None):
        im = s.im.convert('RGB')
        a = np.abs(np.asarray(im).astype(int) - np.array(PAPER)).max(2)
        ys, xs = np.where(a > 14)
        x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
        w, h = x1 - x0, y1 - y0
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        W = max(w * (1 + 2 * margin), h * (1 + 2 * margin) * aspect)
        H = W / aspect
        if fill:   # fill=(cx, cy, width): an explicit frame, inside the card carpet
            cx, cy, W = fill; H = W / aspect
        box = (int(cx - W / 2), int(cy - H / 2), int(cx + W / 2), int(cy + H / 2))
        canvas = Image.new('RGB', (box[2] - box[0], box[3] - box[1]), PAPER)
        canvas.paste(im.crop((max(box[0], 0), max(box[1], 0), min(box[2], im.width), min(box[3], im.height))),
                     (max(-box[0], 0), max(-box[1], 0)))
        im = grain(canvas.convert('RGBA'), 1.2).convert('RGB')
        im = im.resize((out_w, int(out_w / aspect)), Image.LANCZOS)
        im.save(f'{OUT}/{name}.jpg', quality=88, optimize=True, progressive=True)
        im.resize((im.width // 2, im.height // 2), Image.LANCZOS).save(f'{OUT}/{name}-sm.jpg', quality=84, optimize=True)


def floor_to_screen(fx, fy):
    return ((fx - fy) * C30 * PXMM, (fx + fy) * S30 * PXMM)


def place_flat(S, face, ox, oy, fx, fy, rot, thick=True, op=0.24):
    c = iso_flat(face, rot)
    if thick:
        c = with_thickness(c, 2.2)
    sx, sy = floor_to_screen(fx, fy)
    S.put(c, ox + sx, oy + sy, spread=0.7, op=op)


def fan_flat(S, faces, ox, oy, pfx, pfy, radius, a0, a1, base_rot=0):
    n = len(faces)
    items = []
    for k, f in enumerate(faces):
        a = a0 + (a1 - a0) * (k / (n - 1) if n > 1 else .5)
        r = math.radians(a + base_rot)
        fx = pfx + radius * math.sin(r); fy = pfy - radius * math.cos(r)
        items.append((k, f, fx, fy, a + base_rot))
    for k, f, fx, fy, a in items:          # draw in order: later cards on top
        place_flat(S, f, ox, oy, fx, fy, a + random.uniform(-.5, .5), op=0.16)


def box_put(S, box, cx, cy):
    # ground shadow from the box silhouette, long and soft to the lower right
    al = box.split()[3].point(lambda v: 255 if v > 200 else 0)
    sh = Image.new('L', S.im.size, 0)
    x = int(cx - box.width / 2); y = int(cy - box.height / 2)
    sh.paste(al, (x + 26, y + 30))
    sh = sh.filter(ImageFilter.GaussianBlur(28)).point(lambda v: int(v * .26))
    d = Image.new('RGBA', S.im.size, SH + (0,)); d.putalpha(sh); S.im = Image.alpha_composite(S.im, d)
    sh2 = Image.new('L', S.im.size, 0); sh2.paste(al, (x + 4, y + 6))
    sh2 = sh2.filter(ImageFilter.GaussianBlur(6)).point(lambda v: int(v * .3))
    d = Image.new('RGBA', S.im.size, SH + (0,)); d.putalpha(sh2); S.im = Image.alpha_composite(S.im, d)
    S.im.alpha_composite(box, (x, y))


def stack_put(S, face, n, ox, oy, fx, fy, rot=0):
    st = iso_stack(face, n, rot=rot)
    top_h = iso_flat(face, rot).height
    sx, sy = floor_to_screen(fx, fy)
    S.put(st, ox + sx, oy + sy + (st.height - top_h) / 2, spread=1.0, op=.22)


def layout(S, ox, oy, items, sort=True):
    """items: (kind, obj, fx, fy, rot[, n]) drawn back-to-front by floor depth"""
    for it in (sorted(items, key=lambda t: t[2] + t[3]) if sort else items):
        kind, obj, fx, fy, rot = it[:5]
        if kind == 'card':
            place_flat(S, obj, ox, oy, fx, fy, rot)
        elif kind == 'stack':
            stack_put(S, obj, it[5], ox, oy, fx, fy, rot)
        elif kind == 'box':
            sx, sy = floor_to_screen(fx, fy)
            box_put(S, obj, ox + sx + 3, oy + sy - 207)


def carpet(faces, weights, seed, fx_rng, fy_rng, step=46, keep_out=None):
    """A floor covered in cards dropped any old way: jittered grid, random spin, random order."""
    rnd = random.Random(seed)
    items = []
    fx = fx_rng[0]
    while fx <= fx_rng[1]:
        fy = fy_rng[0]
        while fy <= fy_rng[1]:
            x, y = fx + rnd.uniform(-18, 18), fy + rnd.uniform(-18, 18)
            if not (keep_out and keep_out[0] < x < keep_out[1] and keep_out[2] < y < keep_out[3]):
                items.append(('card', rnd.choices(faces, weights)[0], x, y, rnd.uniform(-90, 90)))
            fy += step
        fx += step
    rnd.shuffle(items)
    return items


def pile(faces, weights, seed, fx, fy, n=12, spread=10, base=None):
    """A half-hearted pile: a short stack underneath and cards slid on top at odd angles."""
    rnd = random.Random(seed)
    out = []
    if base is not None:
        out.append(('stack', base, fx, fy, rnd.uniform(-30, 30), rnd.randint(10, 18)))
    for _ in range(n):
        out.append(('card', rnd.choices(faces, weights)[0], fx + rnd.uniform(-spread, spread),
                    fy + rnd.uniform(-spread, spread), rnd.uniform(-70, 70)))
    return out


def run(which):
    BW = 560
    B = {n: blurt_face(n, BW) for n in ('back', 'last', 'achoo', 'shorter', 'first')}
    bf = [B[k] for k in ('back', 'last', 'achoo', 'shorter', 'first')]; bw = [5, 2, 1.4, 2, 2]
    bfront = box_cutout('blurt-box-front'); bback = box_cutout('blurt-box-back')
    ffront = box_cutout('fsb-box-front', gold=True); fback = box_cutout('fsb-box-back', gold=True)
    FW = 600
    BOX_OUT = (-40, 40, -54, 54)
    big = (4800, 3800); O = (2400, 1700)
    # frame: centred a little below the box, tight enough that cards run off every edge
    frame = lambda ox, oy, w=3000: (ox + 60, oy + 90, w)
    if 'blurt' in which:
        for name, box, seed in (('blurt-1', bfront, 1), ('blurt-3', bback, 3)):
            S = Scene(*big)
            layout(S, *O, carpet(bf, bw, seed, (-190, 260), (-220, 250), keep_out=BOX_OUT), sort=False)
            layout(S, *O, pile(bf, bw, seed + 10, 104, -40, 11, base=B['back']) +
                   pile(bf, bw, seed + 20, 30, 120, 9, base=None), sort=False)
            layout(S, *O, [('box', box, 0, 0, 0)])
            layout(S, *O, pile(bf, bw, seed + 30, 140, 92, 7), sort=False)
            S.save(name, fill=frame(*O))
        S = Scene(*big)
        layout(S, *O, carpet(bf, bw, 2, (-190, 260), (-220, 250)), sort=False)
        layout(S, *O, [('stack', B['back'], 0, 0, -4, 36)])
        layout(S, *O, pile(bf, bw, 12, 70, 70, 14, base=B['back']) + pile(bf, bw, 13, -60, 90, 8), sort=False)
        S.save('blurt-2', fill=frame(*O))
    if 'fsb' in which:
        FB = fsb_face(11, back=True, w_px=FW)
        F = [fsb_face(i, w_px=FW) for i in range(0, 25, 2)]
        ff = [FB] + F; fw = [1.5] + [1] * len(F)
        for name, box, seed in (('fsb-1', ffront, 4), ('fsb-3', fback, 6)):
            S = Scene(*big)
            layout(S, *O, carpet(ff, fw, seed, (-190, 260), (-220, 250), keep_out=BOX_OUT), sort=False)
            layout(S, *O, pile(ff, fw, seed + 10, 104, -40, 11, base=FB) + pile(ff, fw, seed + 20, 30, 120, 9), sort=False)
            layout(S, *O, [('box', box, 0, 0, 0)])
            layout(S, *O, pile(ff, fw, seed + 30, 140, 92, 7), sort=False)
            S.save(name, fill=frame(*O))
        global PXMM
        keep = PXMM; PXMM = keep * 2.2
        bigc = fsb_face(4, back=True, w_px=1500)
        fr = fsb_face(20, w_px=1500); fr2 = fsb_face(8, w_px=1500)
        S = Scene(5600, 4000)
        layout(S, 2800, 1900, [('card', fr2, -30, 30, -26), ('card', fr, 34, -30, 22), ('card', bigc, 0, 0, -4)], sort=False)
        PXMM = keep
        S.save('fsb-2', margin=0.04)
    if 'bundle' in which:
        FB = fsb_face(11, back=True, w_px=FW)
        F = [fsb_face(i, w_px=FW) for i in range(0, 25, 3)]
        ff = [FB] + F; fw = [1.5] + [1] * len(F)
        size = (5200, 4000); o = (2600, 1800)
        CUT = -28          # floor line fy = CUT splits the two games
        A = Scene(*size)   # BLURT side (towards the viewer, lower left)
        layout(A, *o, carpet(bf, bw, 41, (-230, 280), (-260, 270)), sort=False)
        layout(A, *o, pile(bf, bw, 42, 120, 60, 10, base=B['back']) + pile(bf, bw, 43, -40, 150, 8), sort=False)
        Bs = Scene(*size)  # 50 Shades side (away, upper right)
        layout(Bs, *o, carpet(ff, fw, 44, (-230, 280), (-260, 270)), sort=False)
        layout(Bs, *o, pile(ff, fw, 45, 110, -130, 10, base=FB), sort=False)
        yy, xx = np.mgrid[0:size[1], 0:size[0]].astype(np.float32)
        sx, sy = xx - o[0], yy - o[1]
        fy = (sy / (S30 * PXMM) - sx / (C30 * PXMM)) / 2
        side = Image.fromarray(((fy > CUT) * 255).astype(np.uint8))
        im = Image.composite(A.im, Bs.im, side)
        # the divider: a clean paper gutter with a fine ink rule down the middle
        gut = Image.fromarray(((np.abs(fy - CUT) < 5) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1))
        im = Image.composite(Image.new('RGBA', size, (250, 247, 240, 255)), im, gut)
        rule = Image.fromarray(((np.abs(fy - CUT) < 0.55) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))
        im = Image.composite(Image.new('RGBA', size, (29, 27, 24, 255)), im, rule)
        S = Scene(*size); S.im = im
        S.save("bundle-scatter", fill=(o[0] + 40, o[1] + 40, 3400))
        layout(S, *o, [('box', ffront, 40, -110, 0), ('box', bfront, -10, 60, 0)])
        S.save("bundle-1", fill=(o[0] + 40, o[1] + 40, 3400))


if __name__ == '__main__':
    run(sys.argv[1:] or ['blurt', 'fsb', 'bundle'])
