import json
import os
import urllib.request
from pathlib import Path
import numpy as np
import onnxruntime as ort
from PIL import Image, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parent.parent
CATALOG_PATH = ROOT / "public" / "data" / "mlameh-catalog.json"
MODEL_DIR = ROOT / "scripts" / ".models"
MODEL_PATH = MODEL_DIR / "u2net_cloth_seg.onnx"
OUT_DIR = ROOT / "public" / "images" / "packshots"

MODEL_URL = "https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2net_cloth_seg.onnx"

# Selected featured products: user's active PDP (80680-1) + top Winter '27 / Best Sellers + Category Strip icons
# mode: 'upper' (class 1), 'lower' (class 2), 'full' (class 3), 'upper_full' (1|3), 'all' (1|2|3)
TARGET_PRODUCTS = [
    ("80680-1", "upper_full"),                # Velvet Patterned long shirt (currently open in user's browser!)
    ("short-jacket", "upper"),                # Short Wool Jacket (80757)
    ("skirt-plaid-80757-1", "lower"),         # Wool Skirt (80757/1)
    ("the-skirt", "lower"),                   # Wool Skirt (80783/1)
    ("the-vest", "upper"),                    # Wool Vest
    ("brown-quilted-sweatshirt", "upper"),    # Brown Quilted Sweatshirt (80791)
    ("80713", "upper_full"),                  # Classic Plaid Double-Breasted Trench Coat
    ("wide-leg-wool-trousers", "lower"),      # Wide-Leg Wool Trousers (80725)
    ("short-trench-jacket", "upper_full"),    # Short Trench Jacket (80702)
    ("leather-jacket-1", "upper"),            # Leather Jacket (80638)
    ("wide-leg-pants-7", "lower"),            # Wide-Leg Pants (80719/1)
    ("relaxed-fit-pullover", "upper"),        # Relaxed Fit Pullover (80719)
    ("elegant-long-wrap-coat", "upper_full"), # Longline Jacket / Coat (80730)
    ("denim-maxi-dress", "upper_full"),       # Denim Maxi Dress (80630)
    ("classic-long-trench-coat", "upper_full"), # Classic Long Trench Coat (80714)
    ("corduroy-jacket", "upper"),             # Corduroy Jacket (80688)
]


def download_file(url: str, dest: Path):
    dest.parent.mkdir(parents=True, exist_ok=True)
    req = urllib.request.Request(
        url,
        headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"},
    )
    with urllib.request.urlopen(req, timeout=120) as resp, open(dest, "wb") as f:
        while True:
            chunk = resp.read(1024 * 256)
            if not chunk:
                break
            f.write(chunk)


def ensure_model():
    if MODEL_PATH.exists() and MODEL_PATH.stat().st_size > 100_000_000:
        print(f"[model] Cached at {MODEL_PATH}")
        return
    print(f"[model] Downloading u2net_cloth_seg.onnx (~168 MB)...")
    download_file(MODEL_URL, MODEL_PATH)
    print(f"[model] Downloaded ({MODEL_PATH.stat().st_size / 1e6:.1f} MB)")


def run_cloth_seg(session: ort.InferenceSession, img: Image.Image) -> np.ndarray:
    """Returns class map (H, W) with values 0=bg, 1=upper, 2=lower, 3=full."""
    orig_w, orig_h = img.size
    resized = img.convert("RGB").resize((768, 768), Image.Resampling.BILINEAR)
    arr = np.asarray(resized, dtype=np.float32) / 255.0
    # Standard U2Net cloth normalization: mean=0.5, std=0.5
    arr = (arr - 0.5) / 0.5
    inp = np.transpose(arr, (2, 0, 1))[None, :, :, :]

    input_name = session.get_inputs()[0].name
    outputs = session.run(None, {input_name: inp})
    logits = outputs[0][0]  # (4, 768, 768)

    # Softmax probabilities for smooth alpha edges
    logits = logits - np.max(logits, axis=0, keepdims=True)
    probs = np.exp(logits)
    probs = probs / np.sum(probs, axis=0, keepdims=True)

    # Resize each probability channel cleanly back to original dimensions
    resized_probs = np.zeros((4, orig_h, orig_w), dtype=np.float32)
    for c in range(4):
        ch_img = Image.fromarray((probs[c] * 255.0).clip(0, 255).astype(np.uint8), mode="L")
        ch_img = ch_img.resize((orig_w, orig_h), Image.Resampling.BILINEAR)
        resized_probs[c] = np.asarray(ch_img, dtype=np.float32) / 255.0
    return resized_probs


def build_packshot(img: Image.Image, probs: np.ndarray, mode: str) -> Image.Image:
    """Composite isolated real Mlameh garment cleanly onto a 900x1200 pure #FFFFFF Bershka studio canvas."""
    if mode == "upper":
        # If garment is detected mostly as 'full' (e.g. long coat/tunic), fall back gracefully
        upper_area = (probs[1] > 0.5).sum()
        full_area = (probs[3] > 0.5).sum()
        if full_area > upper_area * 1.4:
            mask_prob = probs[1] + probs[3]
        else:
            mask_prob = probs[1]
    elif mode == "lower":
        lower_area = (probs[2] > 0.5).sum()
        full_area = (probs[3] > 0.5).sum()
        if lower_area < 2000 and full_area > lower_area:
            mask_prob = probs[2] + probs[3]
        else:
            mask_prob = probs[2]
    elif mode == "full":
        mask_prob = probs[3] if (probs[3] > 0.5).sum() > 3000 else (probs[1] + probs[2] + probs[3])
    elif mode == "upper_full":
        mask_prob = probs[1] + probs[3]
    else:
        mask_prob = probs[1] + probs[2] + probs[3]

    mask_prob = np.clip(mask_prob, 0.0, 1.0)
    # Clean crisp studio alpha ramp (suppresses background haze while keeping soft anti-aliased edge)
    alpha = np.clip((mask_prob - 0.32) / 0.36, 0.0, 1.0)
    alpha_img = Image.fromarray((alpha * 255).astype(np.uint8), mode="L")
    # Slight morphological smoothing to remove tiny speckles
    alpha_img = alpha_img.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))
    alpha_img = alpha_img.filter(ImageFilter.GaussianBlur(radius=0.8))

    # Find tight bounding box of the garment
    bbox_mask = alpha_img.point(lambda p: 255 if p > 80 else 0)
    bbox = bbox_mask.getbbox()
    if not bbox:
        raise ValueError("Empty garment mask")

    x0, y0, x1, y1 = bbox
    pad = 8
    x0 = max(0, x0 - pad)
    y0 = max(0, y0 - pad)
    x1 = min(img.width, x1 + pad)
    y1 = min(img.height, y1 + pad)

    crop_rgb = img.convert("RGB").crop((x0, y0, x1, y1))
    crop_alpha = alpha_img.crop((x0, y0, x1, y1))

    # Target Bershka 3:4 pure #FFFFFF studio canvas
    canvas_w, canvas_h = 900, 1200
    max_w = int(canvas_w * 0.78)
    max_h = int(canvas_h * 0.80)

    scale = min(max_w / crop_rgb.width, max_h / crop_rgb.height)
    new_w = max(1, int(round(crop_rgb.width * scale)))
    new_h = max(1, int(round(crop_rgb.height * scale)))

    garment_rgb = crop_rgb.resize((new_w, new_h), Image.Resampling.LANCZOS)
    garment_alpha = crop_alpha.resize((new_w, new_h), Image.Resampling.LANCZOS)

    paste_x = (canvas_w - new_w) // 2
    paste_y = (canvas_h - new_h) // 2

    # Pure #FFFFFF studio background
    canvas = Image.new("RGBA", (canvas_w, canvas_h), (255, 255, 255, 255))

    # Subtle Bershka studio soft contact shadow behind garment
    shadow_alpha = garment_alpha.point(lambda p: int(p * 0.14))
    shadow_layer = Image.new("RGBA", (canvas_w, canvas_h), (0, 0, 0, 0))
    shadow_rgb = Image.new("RGB", (new_w, new_h), (30, 30, 30))
    shadow_layer.paste(shadow_rgb, (paste_x, paste_y + 16), shadow_alpha)
    shadow_layer = shadow_layer.filter(ImageFilter.GaussianBlur(radius=18))

    canvas = Image.alpha_composite(canvas, shadow_layer)
    garment_rgba = garment_rgb.convert("RGBA")
    garment_rgba.putalpha(garment_alpha)
    canvas.paste(garment_rgba, (paste_x, paste_y), garment_rgba)

    return canvas.convert("RGB")


def main():
    ensure_model()
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    tmp_dir = ROOT / "scripts" / ".tmp_src"
    tmp_dir.mkdir(parents=True, exist_ok=True)

    catalog = json.loads(CATALOG_PATH.read_text(encoding="utf-8"))
    by_slug = {p["slug"]: p for p in catalog}

    session = ort.InferenceSession(str(MODEL_PATH), providers=["CPUExecutionProvider"])
    generated_map = {}

    # Also include our already-generated pure-white ghost-mannequin Velvet Jacket (80622)!
    velvet_80622 = next((p for p in catalog if p.get("code") == "80622"), None)
    if velvet_80622:
        generated_map[velvet_80622["slug"]] = "/images/cat-jackets.jpg"

    for slug, mode in TARGET_PRODUCTS:
        prod = by_slug.get(slug)
        if not prod:
            # fallback partial match
            prod = next((p for p in catalog if slug in p["slug"]), None)
        if not prod:
            print(f"[skip] Slug not found: {slug}")
            continue

        img_url = prod["colors"][0]["images"][0]
        src_path = tmp_dir / f"{prod['slug']}.jpg"
        out_path = OUT_DIR / f"{prod['slug']}-white.jpg"

        try:
            if not src_path.exists():
                download_file(img_url, src_path)
            img = Image.open(src_path)
            img = ImageOps.exif_transpose(img)
            probs = run_cloth_seg(session, img)
            packshot = build_packshot(img, probs, mode)
            packshot.save(out_path, "JPEG", quality=93, optimize=True)
            rel_url = f"/images/packshots/{prod['slug']}-white.jpg"
            generated_map[prod["slug"]] = rel_url
            print(f"[ok] {prod['slug']} ({prod['title']}) -> {rel_url}")
        except Exception as exc:
            print(f"[err] {prod['slug']}: {exc}")

    # Inject studioImage directly into mlameh-catalog.json cleanly
    updated_count = 0
    for prod in catalog:
        if prod["slug"] in generated_map:
            prod["studioImage"] = generated_map[prod["slug"]]
            updated_count += 1

    CATALOG_PATH.write_text(json.dumps(catalog), encoding="utf-8")
    print(f"\n=== DONE: {updated_count} products enriched with pure-white #FFFFFF Bershka packshots ===")


if __name__ == "__main__":
    main()
