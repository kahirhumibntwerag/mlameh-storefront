from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "public" / "images" / "mlameh-logo-official.png"
OPT = ROOT / "public" / "images" / "opt"

TONES = {
    "white": (255, 255, 255),
    "dark": (20, 18, 16),       # #141210 obsidian
    "muted": (110, 104, 96),    # #6E6860 warm taupe
    "subtle": (154, 147, 138),  # #9A938A subtle stone
    "gold": (196, 168, 130),    # #C4A882 champagne gold
    "oxblood": (74, 14, 18),    # #4A0E12 house oxblood
}


def save_cutout(alpha_crop: np.ndarray, name: str, tone_keys=("white", "dark")):
    ys, xs = np.where(alpha_crop > 8)
    pad = 2
    y0, y1 = max(0, int(ys.min()) - pad), min(alpha_crop.shape[0], int(ys.max()) + pad + 1)
    x0, x1 = max(0, int(xs.min()) - pad), min(alpha_crop.shape[1], int(xs.max()) + pad + 1)
    a = alpha_crop[y0:y1, x0:x1]
    h, w = a.shape

    for tone_name in tone_keys:
        r, g, b = TONES[tone_name]
        rgba = np.zeros((h, w, 4), dtype=np.uint8)
        rgba[..., 0], rgba[..., 1], rgba[..., 2] = r, g, b
        rgba[..., 3] = a
        out_path = OPT / f"{name}-{tone_name}.png"
        Image.fromarray(rgba).save(out_path, optimize=True)
    print(f"[logo] {name}: {w}x{h} -> tones={list(tone_keys)}")


def main():
    OPT.mkdir(parents=True, exist_ok=True)
    im = Image.open(SRC).convert("L")
    arr = np.asarray(im, dtype=np.float32)
    alpha = np.clip((248.0 - arr) / 230.0 * 255.0, 0, 255).astype(np.uint8)

    left_block = alpha[455:625, 253:616]
    row_sum = left_block.sum(axis=1)
    # Find the gap between English MLAMEH (~459..513) and Arabic ملامح (~531..620)
    mid_gaps = [int(y + 455) for y in np.where(row_sum == 0)[0] if 505 <= (y + 455) <= 540]
    split_y = mid_gaps[len(mid_gaps) // 2] if mid_gaps else 522

    # 1. Full official lockup (MLAMEH + Arabic + script M)
    save_cutout(alpha[450:630, 245:840], "mlameh-full", ("white", "dark"))
    # 2. Pure original English geometric MLAMEH wordmark (all UI tones)
    save_cutout(alpha[450:split_y, 245:620], "mlameh-en", tuple(TONES.keys()))
    # 3. Pure original Arabic bespoke ملامح wordmark (all UI tones)
    save_cutout(alpha[split_y:630, 245:620], "mlameh-ar", tuple(TONES.keys()))


if __name__ == "__main__":
    main()
