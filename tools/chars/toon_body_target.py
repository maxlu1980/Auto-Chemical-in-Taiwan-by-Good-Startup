#!/usr/bin/env python3
"""(v98) The shape target of our own for Max and the account manager: the body slimmer all over (the references' figures are about five
heads tall with a slight body). A displacement of every vertex of the MakeHuman base mesh (its helpers and joint cubes included, so the
skeleton and the clothes follow), written as a MakeHuman .target file that the character builder applies like any other target
("custom/toon-body" in the specs).   python3 -I toon_body_target.py <mpfb data dir>   writes <data>/targets/custom/toon-body.target.gz"""
import gzip, os, sys
D = sys.argv[1]; os.makedirs(os.path.join(D, 'targets', 'custom'), exist_ok=True); n = 0
with gzip.open(os.path.join(D, 'targets', 'custom', 'toon-body.target.gz'), 'wt', encoding='utf8') as f:
    f.write('# (v98) Auto Chemical guide: a body target of our own (see tools/chars/README.md)\n'); i = 0
    for line in open(os.path.join(D, '3dobjs', 'base.obj'), encoding='utf8'):
        p = line.split()
        if p and p[0] == 'v':
            x, z = float(p[1]), float(p[3]); dx, dz = x * (0.86 - 1), z * (0.9 - 1)
            if abs(dx) > 1e-5 or abs(dz) > 1e-5: f.write('%d %.5f 0.00000 %.5f\n' % (i, dx, dz)); n += 1
            i += 1
print('toon-body', n)
