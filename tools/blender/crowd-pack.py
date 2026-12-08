"""Pack the rendered tiles into the crowd atlas the game reads.

Each tile: a lit render and a region-mask render. Out: R = shirt (or the wave card),
G = skin, B = trousers and shoes below the shoulder line, hair or cap above it; each
channel = that region's share x shading. Black = empty. Shading is the lit render's
brightness over the region's median, so the game's colour shows through as is."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

#   python3 tools/blender/crowd-pack.py /tmp/crowd-tiles tex [--check DIR]
# Quality 80 with no colour subsampling: each channel is its own map, so subsampling would
# bleed one region into the next. The game sharpens the shares (src/vis/strip-venue.js).
SRC = Path(sys.argv[1]); OUT = Path(sys.argv[2])
CHECK = Path(sys.argv[sys.argv.index("--check") + 1]) if "--check" in sys.argv else None
BODIES = ["m1", "f1", "m2", "f2"]
TW, TH = 168, 512
W, H = 2048, 2048


def tile(tag):
    lit = np.asarray(Image.open(SRC / f"{tag}_lit.png").convert("RGBA"), np.float32) / 255
    msk = np.asarray(Image.open(SRC / f"{tag}_mask.png").convert("RGBA"), np.float32) / 255
    a = np.maximum(lit[..., 3], msk[..., 3])
    lum = (0.2126 * lit[..., 0] + 0.7152 * lit[..., 1] + 0.0722 * lit[..., 2]) / np.maximum(lit[..., 3], 1e-3)
    m = msk[..., :3] / np.maximum(msk[..., 3:4], 1e-3)
    hair = np.minimum(m[..., 0], m[..., 2])          # magenta = hair or cap -> the B channel
    w = np.stack([m[..., 0] - hair, m[..., 1], m[..., 2]], -1)
    w = w / np.maximum(w.sum(-1, keepdims=True), 1e-3)
    out = np.zeros_like(w)
    inside = a > 0.5
    for ch, target in ((0, 0.84), (1, 0.86), (2, 0.84)):
        sel = inside & (w[..., ch] > 0.6)
        med = np.median(lum[sel]) if sel.any() else 0.5
        s = np.clip(lum / max(med, 1e-3) * target, 0.28, 1.0)
        out[..., ch] = w[..., ch] * s
    # hair is darker than clothes on purpose: keep its own brightness a bit lower
    out *= inside[..., None]
    return out


atlas = np.zeros((H, W, 3), np.float32)
for row, b in enumerate(BODIES):
    for col in range(12):
        tag = f"{b}_{col % 6}{'h' if col >= 6 else ''}"
        atlas[row * TH:(row + 1) * TH, col * TW:(col + 1) * TW] = tile(tag)
img = Image.fromarray((np.clip(atlas, 0, 1) * 255 + 0.5).astype(np.uint8), "RGB")
OUT.mkdir(parents=True, exist_ok=True)
img.save(OUT / "crowd.jpg", quality=80, subsampling=0, optimize=True)
img.resize((W // 2, H // 2), Image.LANCZOS).save(OUT / "crowd-lite.jpg", quality=80, subsampling=0, optimize=True)
if CHECK:
    CHECK.mkdir(parents=True, exist_ok=True); img.save(CHECK / "crowd-check.png")
for f in ("crowd.jpg", "crowd-lite.jpg"):
    print(f, (OUT / f).stat().st_size)
