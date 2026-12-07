#!/usr/bin/env python3
"""(v97) Textures for the two stylised people (Max and the software company's account manager), derived from the CC0 MakeHuman data:
smooth skins with painted cheeks and lips, a stylised eye (large iris, clean white, catchlights), and the clothes recoloured to the
looks the owner supplied. Run with python3 -I; arguments: <asset root (x/)> <makehuman data> <mpfb data>. Writes <asset root>/custom/."""
import os, sys, json
import numpy as np
from PIL import Image, ImageFilter, ImageDraw
import cv2

X, MH, MP = sys.argv[1], sys.argv[2], sys.argv[3]
OUT = os.path.join(X, 'custom'); os.makedirs(OUT, exist_ok=True)


def srgb(h):
    h = h.lstrip('#'); return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)], np.float32)


def load(p): return np.asarray(Image.open(p).convert('RGBA'), np.float32) / 255.0


def save(a, p, rgb_only=False):
    a = np.clip(a * 255 + 0.5, 0, 255).astype(np.uint8)
    Image.fromarray(a[..., :3] if rgb_only else a).save(p, optimize=True)


def lum(rgb): return rgb[..., 0] * 0.2126 + rgb[..., 1] * 0.7152 + rgb[..., 2] * 0.0722


def remap(rgb, mask, dark, light, lo=None, hi=None):
    """luminance kept as shading, colour mapped between two sRGB colours; lo/hi: the luminance range of the source part (auto: 2nd-98th pct)"""
    L = lum(rgb)
    if mask.sum() == 0: return rgb
    if lo is None: lo, hi = np.percentile(L[mask], 2), np.percentile(L[mask], 98)
    t = np.clip((L - lo) / max(1e-3, hi - lo), 0, 1)[..., None]
    out = dark[None, None, :] * (1 - t) + light[None, None, :] * t
    rgb = rgb.copy(); rgb[mask] = out[mask]; return rgb


def inpaint(rgb, boxes, thr=None):
    H, W = rgb.shape[:2]; m = np.zeros((H, W), np.uint8); u8 = np.clip(rgb * 255, 0, 255).astype(np.uint8)
    for b in boxes:
        x0, y0, x1, y1 = int(b[0] * W), int(b[1] * H), int(b[2] * W), int(b[3] * H)
        if thr is None: m[y0:y1, x0:x1] = 255
        else:
            reg = u8[y0:y1, x0:x1].astype(np.int16); med = np.median(reg.reshape(-1, 3), axis=0); d = np.abs(reg - med).max(axis=2)
            m[y0:y1, x0:x1][d > thr] = 255
    m = cv2.dilate(m, np.ones((5, 5), np.uint8))
    return cv2.inpaint(u8, m, 6, cv2.INPAINT_TELEA).astype(np.float32) / 255.0


def fill_nearest(rgb, mask, grow=0):
    """every masked pixel takes the colour of the nearest unmasked one (the painted part carried out over its surroundings, so that
    nothing of the sheet's background shows at a hem or a seam); grow: the mask widened by that many pixels first"""
    m = mask.astype(np.uint8)
    if grow: m = cv2.dilate(m, np.ones((2 * grow + 1, 2 * grow + 1), np.uint8))
    if m.all() or not m.any(): return rgb
    _, lab = cv2.distanceTransformWithLabels(m, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.nonzero(m == 0); lut = np.zeros((lab.max() + 1, 2), np.int64); lut[lab[ys, xs]] = np.stack([ys, xs], 1)
    src = lut[lab]; out = rgb.copy(); mm = m.astype(bool); out[mm] = rgb[src[..., 0][mm], src[..., 1][mm]]; return out


# ---------- the eye: clean white, a large dark-brown iris, a big pupil, two catchlights ----------
def eye():
    src = load(os.path.join(MH, 'eyes', 'materials', 'brown_eye.png')); H, W = src.shape[:2]
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); out = src.copy()
    scl = srgb('#f3efea'); out[..., :3] = scl * (0.9 + 0.1 * np.clip(src[..., :3].mean(axis=2, keepdims=True) / max(1e-3, src[..., :3].mean()), 0.6, 1.2))
    for cx, cy in ((0.7055, 0.2935), (0.2865, 0.7105)):  # the two eyes of the atlas (iris centres, image coordinates)
        dx, dy = (xx / W - cx), (yy / H - cy); r = np.sqrt(dx * dx + dy * dy)
        R, P = 0.135, 0.062
        ring = srgb('#140b07'); mid = srgb('#4a2a19'); inner = srgb('#7a4a2c')
        t = np.clip(r / R, 0, 1)[..., None]
        ang = np.arctan2(dy, dx); streak = 0.06 * np.sin(ang * 23) * np.sin(ang * 7 + 1.3)
        col = inner * (1 - t) + mid * t; col = col * (1 + streak[..., None] * (t > 0.45))
        col = np.where(t > 0.82, ring * ((t - 0.82) / 0.18) + col * (1 - (t - 0.82) / 0.18), col)
        a = np.clip((R - r) * W / 1.5 + 0.5, 0, 1)[..., None]; out[..., :3] = out[..., :3] * (1 - a) + col * a
        pa = np.clip((P - r) * W / 1.5 + 0.5, 0, 1)[..., None]; out[..., :3] = out[..., :3] * (1 - pa) + srgb('#050303') * pa
        # soft shadow of the upper lid over the top of the iris
        sh = np.clip(1 - (dy + R * 0.55) / (R * 0.9), 0, 1) * (r < R * 1.05); out[..., :3] *= (1 - 0.35 * sh[..., None])
        for ox, oy, rr, k in ((-0.042, -0.046, 0.03, 1.0), (0.04, 0.038, 0.013, 0.85)):
            d2 = np.sqrt((dx - ox) ** 2 + (dy - oy) ** 2); ha = np.clip((rr - d2) * W / 1.2 + 0.5, 0, 1)[..., None] * k
            out[..., :3] = out[..., :3] * (1 - ha) + 1.0 * ha
    save(out, os.path.join(OUT, 'eye_stylised.png'))


# ---------- the skins ----------
def base_mesh():
    v, vt, faces, grp = [], [], [], None
    for line in open(os.path.join(MP, '3dobjs', 'base.obj')):
        p = line.split()
        if not p: continue
        if p[0] == 'v': v.append([float(x) for x in p[1:4]])
        elif p[0] == 'vt': vt.append([float(x) for x in p[1:3]])
        elif p[0] == 'g': grp = p[1] if len(p) > 1 else None
        elif p[0] == 'f' and grp == 'body': faces.append([tuple(int(x) - 1 for x in c.split('/')[:2]) for c in p[1:]])
    return np.array(v), np.array(vt), faces


def paint(tex, fn):
    """for every texel of the face's triangles: its point on the neutral base mesh -> fn(points) gives (rgb, alpha) to lay over it"""
    v, vt, faces = base_mesh(); H, W = tex.shape[:2]; nose = v[np.argmax(np.where(v[:, 1] > 6.0, v[:, 2], -9))]
    tris = []
    for f in faces:
        for k in range(1, len(f) - 1): tris.append((f[0], f[k], f[k + 1]))
    for (a, ta), (b, tb), (c, tc) in tris:
        P3 = v[[a, b, c]]
        if P3[:, 1].min() < nose[1] - 1.6 or P3[:, 2].max() < nose[2] - 1.4: continue
        U = vt[[ta, tb, tc]] * [W, H]; U[:, 1] = H - U[:, 1]
        x0, y0 = np.floor(U.min(0)).astype(int); x1, y1 = np.ceil(U.max(0)).astype(int)
        x0, y0 = max(0, x0 - 1), max(0, y0 - 1); x1, y1 = min(W - 1, x1 + 1), min(H - 1, y1 + 1)
        if x1 < x0 or y1 < y0: continue
        yy, xx = np.mgrid[y0:y1 + 1, x0:x1 + 1].astype(np.float64); px = np.stack([xx.ravel() + 0.5, yy.ravel() + 0.5], 1)
        T = np.array([[U[1, 0] - U[0, 0], U[2, 0] - U[0, 0]], [U[1, 1] - U[0, 1], U[2, 1] - U[0, 1]]])
        if abs(np.linalg.det(T)) < 1e-9: continue
        l = np.linalg.solve(T, (px - U[0]).T).T; w0 = 1 - l[:, 0] - l[:, 1]
        inside = (l[:, 0] >= -0.02) & (l[:, 1] >= -0.02) & (w0 >= -0.02)
        if not inside.any(): continue
        Q = (w0[inside, None] * P3[0] + l[inside, 0:1] * P3[1] + l[inside, 1:2] * P3[2]) - nose
        col, al = fn(Q)
        xs, ys = px[inside, 0].astype(int), px[inside, 1].astype(int)
        tex[ys, xs, :3] = tex[ys, xs, :3] * (1 - al[:, None]) + col * al[:, None]
    return tex


def g3(Q, c, s): d = (Q - np.array(c)) / np.array(s); return np.exp(-0.5 * (d * d).sum(axis=1))


def skin(src_rel, name, tone, blush, blush_k, lip, lip_k, extra=None):
    src = load(os.path.join(X, src_rel)); rgb = src[..., :3]; H, W = rgb.shape[:2]
    # smooth: the pores and blemishes out, the broad shading in
    sm = np.asarray(Image.fromarray((rgb * 255).astype(np.uint8)).resize((W // 6, H // 6), Image.LANCZOS).resize((W, H), Image.BICUBIC), np.float32) / 255
    sm = cv2.GaussianBlur(sm, (0, 0), 3)
    rgb = sm * 0.92 + rgb * 0.08
    # tone: the mean of the skin to the stylised colour, the variation kept softly
    L = lum(rgb); m = L > 0.25; mean = rgb[m].mean(axis=0); t = srgb(tone)
    rgb = np.clip(t + (rgb - mean) * 0.55, 0, 1)
    tex = np.concatenate([rgb, np.ones((H, W, 1), np.float32)], axis=2)
    def fn(Q):
        a = np.zeros(len(Q)); col = np.zeros((len(Q), 3)) + srgb(blush)
        cb = blush_k * np.maximum(g3(Q, (0.5, -0.15, -0.3), (0.28, 0.2, 0.5)), g3(Q, (-0.5, -0.15, -0.3), (0.28, 0.2, 0.5)))
        lp = lip_k * g3(Q, (0, -0.4, -0.15), (0.3, 0.075, 0.4))
        a = np.maximum(cb, lp); w = lp / np.maximum(1e-6, cb + lp)
        col = srgb(blush)[None] * (1 - w[:, None]) + srgb(lip)[None] * w[:, None]
        if extra: c2, a2 = extra(Q); col = col * (1 - a2[:, None]) + c2 * a2[:, None]; a = np.maximum(a, a2)
        return col, np.clip(a, 0, 1)
    tex = paint(tex, fn)
    d = os.path.join(OUT, 'skins', name); os.makedirs(d, exist_ok=True); save(tex[..., :3], os.path.join(d, name + '_diffuse.png'), True)
    open(os.path.join(d, name + '.mhmat'), 'w').write('name %s\ndiffuseColor 1.0 1.0 1.0\ndiffuseTexture %s_diffuse.png\n' % (name, name))


# ---------- the clothes ----------
def cloth(src_rel, out_name, fn):
    src = load(os.path.join(X, src_rel)); rgb = fn(src[..., :3].copy(), src)
    d = os.path.join(OUT, 'clothes'); os.makedirs(d, exist_ok=True); save(np.concatenate([rgb, src[..., 3:4]], axis=2), os.path.join(d, out_name))


def hsv(rgb):
    mx, mn = rgb.max(axis=2), rgb.min(axis=2); s = (mx - mn) / np.maximum(mx, 1e-3); return mx, s


def max_warm(rgb, src):  # male_casualsuit06: the white tee -> dark charcoal; the jeans -> black joggers
    rgb[int(0.955 * rgb.shape[0]):, int(0.83 * rgb.shape[1]):] = 0.8
    v, s = hsv(rgb); jeans = (rgb[..., 2] > rgb[..., 0] + 0.06) & (s > 0.12)
    jeans = cv2.dilate(jeans.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool) & (np.arange(rgb.shape[0])[:, None] > rgb.shape[0] * 0.42)
    tee = ~jeans; logo = (s > 0.25) & tee
    rgb[logo] = 0.85; rgb = remap(rgb, tee, srgb('#26262a'), srgb('#404146'), lo=0.45, hi=0.95); rgb = remap(rgb, jeans, srgb('#0d0d0f'), srgb('#2c2c31'))
    rgb = inpaint(rgb, [[0.195, 0.115, 0.3, 0.165], [0.445, 0.118, 0.625, 0.2], [0.728, 0.148, 0.754, 0.182], [0.487, 0.451, 0.543, 0.476]]); return rgb


def max_cool(rgb, src):  # male_casualsuit05: the jacket -> olive; the striped shirt -> black; the jeans -> charcoal-black
    rgb[int(0.955 * rgb.shape[0]):, int(0.83 * rgb.shape[1]):] = 0.0; rgb = inpaint(rgb, [[0.83, 0.0, 1.0, 0.03]])
    v, s = hsv(rgb); r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    H, W = rgb.shape[:2]; yy, xx = np.mgrid[0:H, 0:W] / np.array([H, W])[:, None, None]
    jbox = (yy > 0.535) & (xx < 0.625)  # (v98) the jeans by their place on the sheet, the sheet's black carried out of their hems and seams
    rgb = np.where(jbox[..., None], fill_nearest(rgb, jbox & (v < 0.07), 4), rgb); jeans = jbox
    stripe = ((r > g + 0.08) & (s > 0.2)) | ((v < 0.16) & (src[..., 3] > 0.5))
    shirt_box = ((xx > 0.57) & (xx < 0.64) & (yy < 0.27)) | ((xx > 0.82) & (xx < 0.93) & (yy > 0.23) & (yy < 0.58)) | ((xx > 0.6) & (xx < 0.82) & (yy > 0.54) & (yy < 0.61)) | ((yy < 0.17) & (xx < 0.21))
    shirt = shirt_box & ~jeans; jacket = ~jeans & ~shirt
    rgb = remap(rgb, jacket, srgb('#3a3c1f'), srgb('#7a7a45')); rgb = remap(rgb, shirt, srgb('#0b0b0c'), srgb('#2a2a2e')); rgb = remap(rgb, jeans, srgb('#121214'), srgb('#36363b')); return rgb


def ol_casual(rgb, src):  # female_casualsuit01: the blue tee -> black; the jeans a deeper indigo
    rgb = inpaint(rgb, [[0.712, 0.155, 0.865, 0.315]]); rgb = inpaint(rgb, [[0.487, 0.451, 0.543, 0.476]], thr=22); rgb[int(0.955 * rgb.shape[0]):, int(0.83 * rgb.shape[1]):] = 0.8
    H = rgb.shape[0]; top = np.zeros(rgb.shape[:2], bool); top[:int(0.435 * H)] = True; yy, xx = np.mgrid[0:H, 0:rgb.shape[1]] / H
    top |= (xx > 0.7) & (yy > 0.53) & (yy < 0.88)
    v, s_ = hsv(rgb); rgb = np.where(top[..., None], rgb, fill_nearest(rgb, ~top & (s_ < 0.1) & (v > 0.6), 5))  # (v98) the sheet's light grey out of the jeans' hems
    jeans = ~top
    rgb = remap(rgb, top, srgb('#0e0e10'), srgb('#2e2e33')); rgb = remap(rgb, jeans, srgb('#151c33'), srgb('#5a6c98')); return rgb


def ol_day(rgb, src):  # female_elegantsuit01: the striped blouse and the grey skirt -> one black dress
    rgb[int(0.955 * rgb.shape[0]):, int(0.83 * rgb.shape[1]):] = 0.25
    m = np.ones(rgb.shape[:2], bool); L = lum(rgb); btn = L > 0.62
    rgb = remap(rgb, m & ~btn, srgb('#0c0c0e'), srgb('#2b2b30'), lo=0.05, hi=0.6); rgb[btn] = srgb('#1a1a1c'); return rgb


def shoes(accent, sock=None):
    def f(rgb, src):
        v, s = hsv(rgb); green = (rgb[..., 1] > rgb[..., 0] + 0.08) & (rgb[..., 1] > rgb[..., 2] + 0.05) & (s > 0.25)
        rgb = inpaint(rgb, [[0.44, 0.6, 0.52, 0.68]], thr=40)
        # (v98) plain white uppers, as in the references: the side stripes, the perforations and the lettering of the source painted over
        # in one off-white, shaded only by the broad light and dark of the white that was there
        H, W = rgb.shape[:2]; v2, s2 = hsv(rgb); whb = (s2 < 0.22) & (v2 > 0.5); k = int(0.05 * W) | 1
        box = np.zeros((H, W), bool); box[int(0.47 * H):int(0.93 * H), int(0.1 * W):int(0.9 * W)] = True
        closed = cv2.morphologyEx(whb.astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))).astype(bool) & box
        gd = cv2.dilate(green.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool); whf = whb.astype(np.float32); sg = 0.02 * W
        shade = cv2.GaussianBlur(lum(rgb) * whf, (0, 0), sg) / np.maximum(cv2.GaussianBlur(whf, (0, 0), sg), 1e-3)
        t = np.clip(0.9 + 0.5 * (shade / max(1e-3, float(np.median(shade[closed]))) - 1), 0.72, 1.03); paint = closed & ~gd
        rgb[paint] = (srgb('#eeede9')[None, None, :] * t[..., None])[paint]
        L = lum(rgb)[..., None]; rgb = np.where(green[..., None], srgb(accent) * (0.55 + 0.6 * L), rgb)
        v, s = hsv(rgb); white = (s < 0.2) & (v > 0.45); rgb[white] = np.clip(rgb[white] * 1.08 + 0.04, 0, 1)
        # (v98) the sole: one dark rubber, its tread kept as shading only (the paint and the moulded mark of the source gone)
        sole = np.zeros((H, W), bool); sole[:int(0.262 * H), int(0.2 * W):] = True; sole &= lum(rgb) > 0.015
        rgb = inpaint(rgb, [[0.262, 0.115, 0.315, 0.19]]); rgb = remap(rgb, sole, srgb('#111113'), srgb('#2f2f33'), lo=0.02, hi=0.5)
        if sock is not None: H, W = rgb.shape[:2]; rgb[int(0.84 * H):, int(0.77 * W):] = srgb(sock)  # the sock's patch of the atlas: the colour of the skin (bare ankles) or of the trousers
        return rgb
    return f


if __name__ == '__main__':
    eye()
    skin('skins/young_asian_male/young_lightskinned_male_diffuse3.png', 'max_skin', '#eec5a8', '#e8a48c', 0.18, '#c98a7c', 0.45)
    skin('skins/young_asian_female/young_lightskinned_female_diffuse3.png', 'ol_skin', '#f4cdb3', '#f29a8a', 0.42, '#d77b78', 0.75)
    cloth('clothes/male_casualsuit06/male_casualsuit06_diffuse.png', 'max_warm.png', max_warm)
    cloth('clothes/male_casualsuit05/male_casualsuit05_diffuse.png', 'max_cool.png', max_cool)
    cloth('clothes/female_casualsuit01/female_casualsuit01_diffuse.png', 'ol_casual.png', ol_casual)
    cloth('clothes/female_elegantsuit01/female_elegantsuit01_diffuse.png', 'ol_day.png', ol_day)
    cloth('clothes/shoes05/shoes05_diffuse.png', 'shoes_max.png', shoes('#e8742a', '#151517'))
    cloth('clothes/shoes05/shoes05_diffuse.png', 'shoes_ol.png', shoes('#d9d9d6', '#f4c6a4'))
    print('ok')
