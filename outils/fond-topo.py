# Fond « carte topographique » original et raccordable (tuile répétée sans couture).
import sys, numpy as np, contourpy
rng = np.random.default_rng(7)
T, N = 800, 260                      # taille de la tuile (px) et finesse de la grille
x = np.linspace(0, 1, N, endpoint=False)
X, Y = np.meshgrid(x, x)
Z = np.zeros_like(X)
for _ in range(26):                  # collines gaussiennes sur un tore -> tuile périodique
    cx, cy = rng.random(2); s = rng.uniform(.05, .2); h = rng.uniform(-1, 1.4)
    dx = np.minimum(abs(X-cx), 1-abs(X-cx)); dy = np.minimum(abs(Y-cy), 1-abs(Y-cy))
    Z += h*np.exp(-(dx**2+dy**2)/(2*s*s))
for k in range(1, 5):                # petites ondulations périodiques
    Z += .06/k*np.sin(2*np.pi*(k*X + rng.integers(1,3)*Y) + rng.random()*6)
# On recolle des bords pour que les courbes traversent proprement la tuile
P = 12
Zp = np.pad(Z, P, mode='wrap'); xp = (np.arange(-P, N+P))/N*T
gen = contourpy.contour_generator(xp, xp, Zp)
levels = np.linspace(Z.min(), Z.max(), 34)[1:-1]
def svg(line, line_master, grid, op_line, op_master, op_grid):
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{T}" height="{T}" viewBox="0 0 {T} {T}">']
    # Quadrillage kilométrique, comme sur une carte
    out.append(f'<g stroke="{grid}" stroke-opacity="{op_grid}" stroke-width="1">' + ''.join(
        f'<path d="M{v} 0V{T}M0 {v}H{T}"/>' for v in range(0, T, 200)) + '</g>')
    for i, lv in enumerate(levels):
        master = i % 5 == 4          # une courbe maîtresse sur cinq, plus épaisse
        d = ''
        for seg in gen.lines(lv):
            if len(seg) < 4: continue
            seg = seg[::2] if len(seg) > 8 else seg
            d += 'M' + 'L'.join(f'{a:.0f} {b:.0f}' for a, b in seg)
        if d:
            out.append(f'<path d="{d}" fill="none" stroke="{line_master if master else line}" '
                       f'stroke-opacity="{op_master if master else op_line}" stroke-width="{1.6 if master else .8}" stroke-linejoin="round"/>')
    out.append('</svg>')
    return '\n'.join(out)
dest = sys.argv[1]
open(dest + '/topo-clair.svg', 'w').write(svg('#A0673A', '#8A5530', '#2E7DB8', .28, .42, .13))
open(dest + '/topo-sombre.svg', 'w').write(svg('#E9D8C2', '#F2E4D0', '#7FB6E0', .11, .18, .08))
