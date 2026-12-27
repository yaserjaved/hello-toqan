"""Draws torn, crumpled paper with code. Every picture on the page comes from here."""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.interpolate import LinearNDInterpolator
from scipy.ndimage import gaussian_filter, distance_transform_edt, zoom

N = 1600
def _noise(rng, n, s):
    return gaussian_filter(rng.standard_normal((n, n)), s, mode='wrap') * s * 3.5

def _shade():
    """Light falling on crumpled paper: flat facets with sharp creases, plus fibre."""
    rng = np.random.default_rng(7); out = np.zeros((N, N))
    y, x = np.mgrid[0:N:2, 0:N:2]
    for count, amp, k in ((90, 34, .5), (420, 13, .38), (1500, 5, .22)):
        p = rng.uniform(-80, N + 80, (count, 2)); p = np.vstack([p, [[-300, -300], [-300, N+300], [N+300, -300], [N+300, N+300]]])
        h = LinearNDInterpolator(p, rng.uniform(-amp, amp, len(p)))(x, y)
        gy, gx = np.gradient(gaussian_filter(h, .8))
        lit = -(gx * .75 + gy * .65)
        crease = np.abs(h - gaussian_filter(h, 3))
        layer = np.tanh(lit * 1.5) * k * .3 + np.clip(crease, 0, 1.2) * .035
        out += zoom(layer, 2, order=1)[:N, :N]
    out += _noise(rng, N, 1.0) * .007 + _noise(rng, N, 30) * .0022
    return out
SHADE = _shade()
BLOT = _noise(np.random.default_rng(3), N, 9); BLOT /= BLOT.std()

def rgb(h): return np.array([int(h[i:i+2], 16) for i in (1, 3, 5)], float) / 255

def tear(poly, amp, rng, step=5):
    """Walk the outline and push it in and out, the way paper rips."""
    p = np.array(poly, float); out = []
    for a, b in zip(p, np.roll(p, -1, 0)):
        L = np.hypot(*(b - a)); n = max(2, int(L / step)); t = np.linspace(0, 1, n, endpoint=False)
        d = np.zeros(n)
        for s, k in ((n / 3, .5), (n / 9, .5), (n, .32)):
            m = max(2, int(s)); d += np.interp(t, np.linspace(0, 1, m), rng.uniform(-1, 1, m)) * k
        nrm = np.array([-(b - a)[1], (b - a)[0]]) / max(L, 1e-6)
        out += [tuple(a + (b - a) * u + nrm * amp * v) for u, v in zip(t, d)]
    return out

class Sheet:
    def __init__(s, w, h, seed=1):
        s.w, s.h = int(w), int(h); s.img = Image.new('RGBA', (s.w, s.h)); s.rng = np.random.default_rng(seed)
    def mask(s, polys, holes=()):
        k = 2; m = Image.new('L', (s.w * k, s.h * k)); d = ImageDraw.Draw(m)
        for p in polys: d.polygon([(x * k, y * k) for x, y in p], fill=255)
        for p in holes: d.polygon([(x * k, y * k) for x, y in p], fill=0)
        return np.asarray(m.resize((s.w, s.h), Image.LANCZOS), float) / 255
    def crop(s, src):
        reps = (s.h // N + 2, s.w // N + 2); r = s.rng
        a = src if r.random() < .5 else src[::-1]
        b = np.concatenate([a, a[:, ::-1]], 1); b = np.concatenate([b, b[::-1]], 0)
        b = np.tile(b, (s.h // (2*N) + 2, s.w // (2*N) + 2)) if s.w > N or s.h > N else b
        oy, ox = r.integers(0, b.shape[0] - s.h), r.integers(0, b.shape[1] - s.w)
        return b[oy:oy+s.h, ox:ox+s.w]
    def add(s, poly, color, amp=2.2, rim=3.0, shadow=(2, 4, 5, .32), crumple=1.0, holes=(), step=5):
        polys = [tear(poly, amp, s.rng, step)]; hs = [tear(h, amp * .7, s.rng, step) for h in holes]
        m = s.mask(polys, hs); d = distance_transform_edt(m > .5)
        w = np.clip(rim * (.55 + .75 * s.crop(BLOT)), 0, None)
        inner = np.clip(d - w, 0, 1.2) / 1.2
        base = rgb(color); lum = base.mean()
        light = s.crop(SHADE) * crumple * (1.15 if lum < .4 else 1)
        tint = s.crop(BLOT)[..., None] * .012
        col = base * inner[..., None] + (base * .3 + .7) * (1 - inner[..., None])
        col = np.clip(col * (1 + light[..., None] * 1.25) + light[..., None] * .10 + tint, 0, 1)
        if shadow:
            sx, sy, blur, a = shadow; sh = Image.fromarray((m * 255 * a).astype('uint8')).filter(ImageFilter.GaussianBlur(blur))
            lay = Image.new('RGBA', s.img.size, (28, 20, 34, 0)); lay.putalpha(sh)
            off = Image.new('RGBA', s.img.size); off.paste(lay, (int(sx), int(sy))); s.img = Image.alpha_composite(s.img, off)
        px = np.dstack([col, m]); s.img = Image.alpha_composite(s.img, Image.fromarray((px * 255).round().astype('uint8'), 'RGBA'))
        return s
    def save(s, path, q=84): s.img.save(path, 'WEBP', quality=q, alpha_quality=90, method=6)

def rect(x, y, w, h): return [(x, y), (x + w, y), (x + w, y + h), (x, y + h)]
def ell(cx, cy, rx, ry=None, n=40, a0=0, a1=360):
    ry = ry or rx; t = np.radians(np.linspace(a0, a1, n, endpoint=a1 - a0 < 360)); return [(cx + rx*np.cos(u), cy + ry*np.sin(u)) for u in t]
def rot(p, deg, cx, cy):
    a = np.radians(deg); c, s = np.cos(a), np.sin(a); return [(cx + (x-cx)*c - (y-cy)*s, cy + (x-cx)*s + (y-cy)*c) for x, y in p]
