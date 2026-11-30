"""Turn Codex-generated stickers on flat magenta into trimmed transparent PNGs.

Usage:
  uv run --python 3.12 --with pillow --with numpy --with scipy scripts/cutout.py assets/stickers-raw public/stickers

Only magenta connected to the image edge is removed, so magenta-ish pixels inside
the object are kept. Edge pixels are un-mixed from the magenta for a clean rim.
"""

import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

MAX_SIDE = 640
BG_THRESHOLD = 150  # how "magenta" a pixel must be to count as background (0-255)


def cutout(src: Path, dst: Path) -> None:
    rgb = np.asarray(Image.open(src).convert("RGB")).astype(np.float32)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    magenta = np.clip(np.minimum(r, b) - g, 0, 255)  # 255 = pure magenta, 0 = no magenta

    # Background = strongly magenta regions that touch the border.
    labels, _ = ndimage.label(magenta > BG_THRESHOLD)
    edge_labels = np.unique(np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]]))
    background = np.isin(labels, edge_labels[edge_labels > 0])

    # Plus enclosed pockets of near-pure magenta (e.g. inside a handle loop).
    pockets, count = ndimage.label(magenta > 220)
    sizes = ndimage.sum(np.ones_like(magenta), pockets, range(1, count + 1))
    background |= np.isin(pockets, np.flatnonzero(sizes > 150) + 1)

    # A thin band around the background gets partial alpha and the magenta removed.
    band = ndimage.binary_dilation(background, iterations=3) & ~background
    alpha = np.where(background, 0.0, 1.0)
    alpha[band] = 1.0 - magenta[band] / 255.0

    a = np.clip(alpha, 1e-3, 1.0)[..., None]
    pink = np.array([255.0, 0.0, 255.0])
    unmixed = np.clip((rgb - (1.0 - a) * pink) / a, 0, 255)
    out_rgb = np.where(band[..., None], unmixed, rgb)

    rgba = np.dstack([out_rgb, alpha * 255.0]).round().astype(np.uint8)
    img = Image.fromarray(rgba, "RGBA")
    img = img.crop(img.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox())
    img.thumbnail((MAX_SIDE, MAX_SIDE), Image.LANCZOS)
    img.save(dst, optimize=True)
    print(f"{dst}  {img.width}x{img.height}")


def main() -> None:
    src_dir, dst_dir = Path(sys.argv[1]), Path(sys.argv[2])
    dst_dir.mkdir(parents=True, exist_ok=True)
    for src in sorted(src_dir.glob("*.png")):
        cutout(src, dst_dir / src.name)


if __name__ == "__main__":
    main()
