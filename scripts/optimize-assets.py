import json
import shutil
from pathlib import Path
import numpy as np
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
IMG_DIR = ROOT / "public" / "images"
OPT_DIR = IMG_DIR / "opt"
DATA_DIR = ROOT / "public" / "data"
ARTIFACT_DIR = Path(r"C:\Users\mhesh\.gemini\antigravity\brain\968cd7fa-9b31-416f-9b99-25f905e02839")

# Generated luxury campaign, flat-lay, and ghost-mannequin assets to import from artifacts
LUXURY_IMPORTS = {
    "lux_hero_winter_1795974305766.jpg": "lux-hero-winter.jpg",
    "lux_hero_velvet_1795974317478.jpg": "lux-hero-velvet.jpg",
    "lux_atelier_cairo_1795974328608.jpg": "lux-atelier-cairo.jpg",
    "lux_style_modest_1795974303408.jpg": "lux-style-modest.jpg",
    "lux_style_formal_1795974312803.jpg": "lux-style-formal.jpg",
    "lux_style_casual_1795974323843.jpg": "lux-style-casual.jpg",
    "lux_style_denims_1795974333219.jpg": "lux-style-denims.jpg",
    "lux_packshot_80713_plaid_trench_1795974304945.jpg": "lux-packshot-80713.jpg",
    "lux_packshot_80702_short_trench_1795974313996.jpg": "lux-packshot-80702.jpg",
    "lux_packshot_80725_wide_trousers_1795974324337.jpg": "lux-packshot-80725.jpg",
    "lux_packshot_80630_denim_dress_1795974337995.jpg": "lux-packshot-80630.jpg",
}

# Local images actually rendered on the storefront + target max widths
TARGETS = {
    # New Quiet Luxury Maison assets
    "lux-hero-winter.jpg": 1600,
    "lux-hero-velvet.jpg": 1600,
    "lux-atelier-cairo.jpg": 1440,
    "lux-style-modest.jpg": 840,
    "lux-style-formal.jpg": 840,
    "lux-style-casual.jpg": 840,
    "lux-style-denims.jpg": 840,
    "lux-packshot-80713.jpg": 800,
    "lux-packshot-80702.jpg": 800,
    "lux-packshot-80725.jpg": 800,
    "lux-packshot-80630.jpg": 800,
    # Hero banners & triptychs (legacy editorial still used in Lookbook/categories)
    "mlameh-orig-hero-1.jpg": 1440,
    "mlameh-orig-hero-2.png": 820,
    "mlameh-orig-hero-3.jpg": 900,
    "mlameh-orig-velvet-jacket.jpg": 900,
    "mlameh-orig-velvet-set.jpg": 900,
    # Category strip & editorial sections
    "mlameh-col-jackets.jpg": 720,
    "mlameh-col-coats.jpg": 720,
    "mlameh-col-dresses.jpg": 720,
    "mlameh-col-pants.jpg": 720,
    "mlameh-long-trench.jpg": 820,
    "mlameh-short-trench-1.jpg": 820,
    "mlameh-wool-coat.jpg": 820,
    "mlameh-kimono-plum.jpg": 720,
    "mlameh-kimono-black.jpg": 540,
    "mlameh-double-breasted.jpg": 720,
    "mlameh-corduroy-jacket.jpg": 720,
    "mlameh-denim-maxi-dress.jpg": 820,
    "mlameh-denim-trench.jpg": 820,
    "mlameh-denim-wrap-shirt.jpg": 820,
    # AI-generated pure-white product packshots
    "cat-jackets.jpg": 800,
    "packshot-80724-white.jpg": 800,
}

# Gently lift faint neutral studio off-white backgrounds to pure #FFFFFF for seamless studio cards
WHITEN_BACKDROP = {
    "lux-packshot-80702.jpg",
    "lux-packshot-80725.jpg",
}


def whiten_studio_bg(img: Image.Image) -> Image.Image:
    arr = np.asarray(img, dtype=np.float32)
    mn = arr.min(axis=2)
    mx = arr.max(axis=2)
    sat = mx - mn
    # Neutral light studio paper pixels (luma >= 218, low saturation <= 18)
    # Smoothly ramp 218..236 -> pure 255 while preserving crisp garment shadows
    t = np.clip((mn - 216.0) / 18.0, 0.0, 1.0)
    neutral = np.clip((20.0 - sat) / 10.0, 0.0, 1.0)
    blend = (t * t * (3.0 - 2.0 * t)) * neutral
    out = arr * (1.0 - blend[..., None]) + 255.0 * blend[..., None]
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), mode="RGB")


def main():
    OPT_DIR.mkdir(parents=True, exist_ok=True)

    # 1. Import generated luxury images from artifacts folder if available
    for src_name, dst_name in LUXURY_IMPORTS.items():
        art = ARTIFACT_DIR / src_name
        dst = IMG_DIR / dst_name
        if art.exists():
            shutil.copy2(art, dst)
            print(f"[import] {src_name} -> public/images/{dst_name}")

    total_before = 0
    total_after = 0

    for filename, max_w in TARGETS.items():
        src = IMG_DIR / filename
        if not src.exists():
            print(f"[skip] missing {filename}")
            continue
        stem = Path(filename).stem
        dst = OPT_DIR / f"{stem}.webp"

        img = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
        if filename in WHITEN_BACKDROP:
            img = whiten_studio_bg(img)
        if img.width > max_w:
            ratio = max_w / img.width
            img = img.resize((max_w, int(round(img.height * ratio))), Image.Resampling.LANCZOS)

        q = 84 if filename.startswith("lux-") else 82
        img.save(dst, "WEBP", quality=q, method=6)
        b_size = src.stat().st_size
        a_size = dst.stat().st_size
        total_before += b_size
        total_after += a_size
        pct = (1 - a_size / b_size) * 100
        print(f"[opt] {filename:34s} {b_size/1024:6.1f} KB -> {a_size/1024:5.1f} KB (-{pct:.0f}%)")

    print(
        f"\nTOTAL LOCAL IMAGES: {total_before/1024:.1f} KB -> {total_after/1024:.1f} KB "
        f"(-{(1 - total_after/total_before)*100:.1f}%)"
    )

    # Update catalog studioImage to crisp WebP for all 6 flagship packshot items
    cat_path = DATA_DIR / "mlameh-catalog.json"
    catalog = json.loads(cat_path.read_text(encoding="utf-8"))
    matched = []
    for p in catalog:
        slug = (p.get("slug") or "").lower()
        code = str(p.get("code") or "").strip()
        title = (p.get("name") or "").lower()
        if p.get("studioImage") == "/images/cat-jackets.jpg" or code == "80622":
            p["studioImage"] = "/images/opt/cat-jackets.webp"
            matched.append((p["slug"], p["studioImage"]))
        elif p.get("studioImage") == "/images/packshot-80724-white.jpg" or slug == "oversized-textured-shirt-relaxed-fit":
            p["studioImage"] = "/images/opt/packshot-80724-white.webp"
            matched.append((p["slug"], p["studioImage"]))
        elif slug == "80713" or code == "80713":
            p["studioImage"] = "/images/opt/lux-packshot-80713.webp"
            matched.append((p["slug"], p["studioImage"]))
        elif slug == "short-trench-jacket" or code == "80702":
            p["studioImage"] = "/images/opt/lux-packshot-80702.webp"
            matched.append((p["slug"], p["studioImage"]))
        elif slug == "wide-leg-wool-trousers" or code == "80725" or ("wide-leg" in title and "wool" in title):
            p["studioImage"] = "/images/opt/lux-packshot-80725.webp"
            matched.append((p["slug"], p["studioImage"]))
        elif slug == "denim-dress-2" or code == "80630":
            p["studioImage"] = "/images/opt/lux-packshot-80630.webp"
            matched.append((p["slug"], p["studioImage"]))

    print(f"ATTACHED STUDIO PACKSHOTS ({len(matched)}): {matched}")
    cat_path.write_text(json.dumps(catalog), encoding="utf-8")

    # Featured subset for instant Homepage + Look Modal paint (studio items + top in-stock + diverse style picks)
    featured = []
    seen = set()

    def add_prod(item):
        if item["id"] not in seen:
            seen.add(item["id"])
            featured.append(item)

    # Put all 6 flagship white-background studio packshots first!
    for p in catalog:
        if p.get("studioImage"):
            add_prod(p)
    for style in ("modest", "formal", "casual", "denims"):
        cnt = 0
        for p in catalog:
            if p.get("inStock") and style in (p.get("styles") or []):
                add_prod(p)
                cnt += 1
                if cnt >= 5:
                    break
    for p in catalog:
        if p.get("inStock"):
            add_prod(p)
        if len(featured) >= 36:
            break

    feat_path = DATA_DIR / "mlameh-featured.json"
    feat_path.write_text(json.dumps(featured), encoding="utf-8")
    print(f"GENERATED mlameh-featured.json: {len(featured)} items ({feat_path.stat().st_size/1024:.1f} KB)")


if __name__ == "__main__":
    main()
