"""Cuts the Satu Kain sheets: python potong.py <raw sheets> <clean sheets> <name ...>

They are flat batik shapes on magenta, four colours only.

The drawings are flat, so every pixel is snapped towards the nearest of the four cloth colours once the
backdrop has been taken out; that removes the pink rim completely instead of hiding it."""
import sys, numpy as np
from pathlib import Path
from PIL import Image
from scipy import ndimage as nd
WARNA = np.array([[21,13,168],[230,230,230],[235,174,7],[207,214,234]], np.float32)
def buang(c):
    key = np.median(np.concatenate([c[:8].reshape(-1,3), c[-8:].reshape(-1,3)]), 0)
    m = np.minimum(c[...,0], c[...,2]) - c[...,1]; full = min(key[0],key[2]) - key[1]
    # Each colour is itself a little pink on this measure (blue: 8, pale blue: -7). A mix of backdrop and colour lies between the two.
    best_a = np.zeros(c.shape[:2], np.float32); best_e = np.full(c.shape[:2], 1e9, np.float32); best_i = np.zeros(c.shape[:2], int)
    for i, w in enumerate(WARNA):
        d = w - key; a = np.clip(((c - key) @ d) / (d @ d), 0, 1); e = ((c - (key + a[...,None]*d))**2).sum(-1)
        take = e < best_e; best_a[take] = a[take]; best_e[take] = e[take]; best_i[take] = i
    a = np.clip((best_a - .06) / .86, 0, 1)
    f = np.clip((c - (1-best_a[...,None])*key) / np.maximum(best_a[...,None], .15), 0, 255)
    pink = np.clip((np.minimum(f[...,0],f[...,2]) - f[...,1] - 14) / 60, 0, 1)
    near = WARNA[best_i]; soft = np.maximum(pink, np.clip((.97-best_a)/.25,0,1))[...,None]
    f = f*(1-soft) + near*soft
    # Flat cloth colours again: what lies close to one of the four becomes exactly that colour.
    d = np.sqrt(((f[...,None,:] - WARNA)**2).sum(-1)); i = d.argmin(-1); return np.where(d.min(-1)[...,None] < 42, WARNA[i], f), a
def main(name, raw, clean):
    c = np.asarray(Image.open(raw / f'{name}.jpg').convert('RGB')).astype(np.float32); f,a = buang(c)
    Image.fromarray(np.dstack([f,a*255]).round().clip(0,255).astype(np.uint8)).save(clean / f'{name}.png')
    print(name, a.mean().round(3))
if __name__ == '__main__':
    raw, clean = map(Path, sys.argv[1:3]); clean.mkdir(parents=True, exist_ok=True)
    for name in sys.argv[3:]: main(name, raw, clean)
