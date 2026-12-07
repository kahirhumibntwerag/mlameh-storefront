# AGENTS.md — MLAMEH Storefront Handoff

## 1. Project Overview
Luxury e-commerce storefront for **MLAMEH Fashion (`mlameh.com`, Cairo contemporary modest womenswear)** featuring **1,564 real synced products across 32 collections**, bilingual English/Arabic (`EN`/`AR` + RTL support), and 11 Egypt boutique locations.

- **Stack:** React 19, TypeScript, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), React Router v7, Lucide Icons.
- **Persistence:** Bag, wishlist, user profile, checkout, and boutique fitting reservations use `localStorage` via `src/context/StoreContext.tsx`. Generated try-on previews use IndexedDB on the shopper's device.
- **Virtual try-on:** Vercel's `/api/try-on` uses the server-only `FASHN_API_KEY`. Its signed `/api/try-on-photo-review` request contains catalog references only. The local Vite server runs the same photo review directly through Python.
- **GitHub:** `https://github.com/kahirhumibntwerag/mlameh-storefront` (private, branch `main`)
- **Production URL (Vercel):** `https://mlameh-bershka.vercel.app`

---

## 2. Commands
```bash
# Install dependencies
npm install

# Local dev server (preferred explicit port on Windows/PowerShell)
npx vite --port 5199 --strictPort --host 127.0.0.1

# Local virtual try-on catalog photo review
python -m pip install -r scripts/requirements-try-on.txt

# Type-check & production build (must exit 0 before pushing/deploying)
npm run build

# Re-sync product catalog from mlameh.com Shopify JSON
node scripts/sync-mlameh.mjs

# Deploy to Vercel production (only when explicitly requested by user)
npx vercel build --prod
npx vercel deploy --prebuilt --prod --yes
```

---

## 3. Brand Identity & Non-Negotiable Visual Rules ("Cairo Modernist Maison")

### Color Tokens (`src/index.css`)
- **Primary Canvas (Sunlit Egyptian Limestone):** `#F7F4EE` (do NOT revert pages to clinical `#FFFFFF`)
- **Elevated / Card Warm Surfaces:** `#FBF9F5` (cards/inputs) and `#EFECE4` (warm travertine / non-studio mats)
- **Primary Ink (Espresso-Obsidian):** `#191613`
- **Muted / Secondary Ink:** `#6A6258` / `#8A8177`
- **House Oxblood Accent (1px hairlines, active underlines, bag dot, sale prices):** `#4A0E12`
- **Brushed Brass Accent:** `#B89B72` / `#9E825B` (light surfaces) and `#D3BA95` (dark surfaces)
- **Studio Packshot Mats:** Pure `#FFFFFF` framed with `ring-1 ring-[#191613]/[0.07]` so packshots float like gallery prints on `#F7F4EE`.

### Typography (`index.html`, `src/index.css`)
- **UI / Navigation / Micro-uppercase (`font-display`):** `Jost` (300–600)
- **Editorial Titles & PDP Headings (`font-serif-luxury`):** `Cormorant Garamond` (300–600 + Italic)
- **Arabic Calligraphic Whispers (`font-arabic-serif`):** `Amiri` (e.g., `القاهرة`, `شتاء ’٢٧`, `وسط البلد`, `دار القاهرة`)
- **Arabic UI:** `Cairo`

### Hard Brand Constraints (User-Directed)
1. **Original English `MLAMEH` wordmark ONLY:** Never render plain typed `MLAMEH` / `Mlameh` / `ملامح` in UI prose or headers, and **never** use the full bilingual+script lockup. Always use `<MlamehLogo tone="white|dark|muted|subtle|gold|oxblood" />` or `<BrandText text="..." tone="..." />` from `src/components/MlamehLogo.tsx` (powered by `public/images/opt/mlameh-en-*.png`). Exception: copyable promo codes like `MLAMEH10`.
2. **NO `01`, `02`, `03`… or `N°` numbering anywhere:** The user explicitly requested removing all index numbering across homepage slides, menu editions, catalog rail, and boutique cards. Do not reintroduce numbered prefixes or Zara-style `|01|` pipes.
3. **Ownable Chrome (not Zara clones):**
   - Top-left menu trigger is MLAMEH's **3-bar `≡` icon** (middle bar `74%` width, echoing the floating `E` in `MLAMEH`) — not a 2-line Zara hamburger.
   - Bag indicator is **`BAG · N`** with a tiny `#4A0E12` oxblood dot when populated — not `BAG [0]`.
   - Right-edge utility stack: `SEARCH`, `BAG · N`, `ACCOUNT`, `CONCIERGE`.

---

## 4. Architecture & Layout Invariants

### Data & Images
- **Catalog JSON:** `public/data/mlameh-catalog.json` (~1,564 products), `public/data/mlameh-featured.json` (fast initial load), `public/data/mlameh-meta.json`.
- **Product Photos:** Served externally from Mlameh's Shopify CDN (`https://cdn.shopify.com/s/files/1/0625/8996/0280/files/...`). `src/components/ProgressiveImage.tsx` handles Shopify responsive `?width=` / `srcSet` sizing, shimmer placeholders, and eager/lazy loading.
- **Local Editorial & Brand Assets:** Optimized `.webp` and transparent `.png` assets live in `public/images/opt/` (46 files). Legacy fallback `.jpg` images referenced by `src/data/products.ts` live in `public/images/`.
- **Flagship Studio Packshots (`studioImage`):** Six featured items (`80713`, `short-trench-jacket`, `wide-leg-wool-trousers`, `denim-dress-2`, `velvet-jacket`, `oversized-textured-shirt-relaxed-fit`) include a `studioImage` pointing to white-background packshots in `public/images/opt/`.

### Homepage (`src/pages/HomePage.tsx`) — 8 Full-Viewport Snap Slides
1. **Winter ’27** — Full-bleed campaign with horizontal switcher (`WINTER ’27` / `THE VELVET STUDY` / `THE CAIRO ATELIER`)
2. **Outerwear & Trench** — Full-bleed 3-column vertical triptych
3. **The Velvet Study** — Full-bleed 50/50 split
4. **Modest & Tailoring (`وسط البلد`)** — Full-bleed 3-column Downtown Cairo street editorial (`mlameh-orig-velvet-set.webp`, `mlameh-col-pants.webp`, `mlameh-denim-trench.webp`)
5. **Dresses / Abayas & Kimonos** — Full-bleed 50/50 desert editorial split (both halves independently clickable to `/collection/dresses` and `/collection/abayas`)
6. **Selected Pieces (`WINTER ’27 COLLECTION`)** — 6-column Sunlit Limestone (`#F7F4EE`) studio packshot spread with `priorityImage` eager loading & quick-add `+`
7. **The Cairo Atelier** — Espresso-Obsidian (`#191613`) split with sculpted Cairo Arch (`rounded-t-[240px]`) & 11 boutiques CTA
8. **THE NEW** — Sunlit Limestone (`#F7F4EE`) end-cap with centered `MLAMEH`, bilingual whisper, `1px` oxblood vertical hairline, newsletter, and footer links

- **Slide Scroll Sync:** `HomePage.tsx` uses a deterministic scroll-center listener (`syncActiveSlide`) + `IntersectionObserver` to drive `activeSlide`, `SLIDE_HEADER_THEME` (`light` on Slides 0–4 & 6; `dark` on Slides 5 & 7), and `showGiantLogo` (`activeSlide <= 4`). Always keep `TOTAL_SLIDES`, `SLIDE_HEADER_THEME`, and `data-slide-idx` in lockstep when adding/removing slides.

### Product Detail Page (`src/pages/ProductDetailPage.tsx`)
- `src/App.tsx` applies `pt-[54px] lg:pt-0` on `/product/*` so desktop hero photography begins at `y = 32px` while clearing top-left `≡ + MLAMEH / CAIRO` (`x = 32..112px`).
- Distinct MLAMEH PDP features to preserve:
  - `Cormorant Garamond` Light title + `1px` House Oxblood rule
  - Instant `ON MODEL` / `GARMENT ONLY` hero toggle whenever `product.studioImage` exists
  - 2×2 **Silhouette, Drape & Modesty Profile** hairline grid (`COVERAGE`, `DRAPE & FIT`, `SIZE RANGE`, `FABRIC`)
  - **`RESERVE BOUTIQUE FITTING (11 LOCATIONS)`** portaled booking drawer generating `FIT-XXXXXX` confirmation codes

### Global Chrome & Modal Invariants
- **Right-Edge Clearance:** Desktop (`lg+`) inner page content containers must keep `lg:pe-[168px]` so content never collides with the fixed right-edge `SEARCH / BAG · N / ACCOUNT / CONCIERGE` column.
- **Modal Isolation:** Every drawer, dialog, and lightbox MUST render inside `<ModalPortal>` (`src/components/ModalPortal.tsx`), which sets `inert` on `#app-main-shell` and locks body scroll.
- **Architectural Arches:** Used intentionally as a Cairo motif on three focal spots: Menu Drawer preview (`rounded-t-[170px]`), Homepage Slide 7 (`rounded-t-[240px]`), and `src/pages/BranchesPage.tsx` hero (`rounded-t-[220px]`).

---

## 5. Key Files Map
- `src/App.tsx` — Routes, lazy-loaded drawers/pages, `#app-main-shell` wrapper
- `src/context/StoreContext.tsx` — Catalog loading (`mlameh-featured.json` → `mlameh-catalog.json`), cart, wishlist, language (`en`/`ar`), currency formatting, toast & modal state
- `src/components/Header.tsx` — Floating 3-bar `≡` chrome, right utility rail, full-canvas Menu Drawer
- `src/components/MlamehLogo.tsx` — `<MlamehLogo>` & `<BrandText>` wordmark replacement helpers
- `src/components/ZaraWordmark.tsx` — Monumental Homepage `MLAMEH` + `CAIRO · القاهرة` centerpiece
- `src/components/ProductCard.tsx` — Editorial (`VIEW 1`/`2`) & garment-study (`VIEW 3` / `zaraMinimal`) cards
- `src/components/ProgressiveImage.tsx` — Shopify CDN responsive sizing + shimmer + cache-safe load detection
- `src/pages/HomePage.tsx`, `CatalogPage.tsx`, `ProductDetailPage.tsx`, `BranchesPage.tsx` — Core views
- `src/data/branches.ts` — All 11 Egypt boutique addresses, hours, and phone numbers

---

## 6. Next Steps for Production E-Commerce Backend
When ready to move beyond the frontend prototype:
1. Replace static `public/data/mlameh-catalog.json` fetches in `StoreContext.tsx` with **Shopify Storefront API** queries (live inventory, real variant availability, and Shopify Checkout redirect) or a custom backend.
2. Persist boutique fitting reservations (`ProductDetailPage.tsx`) and concierge messages (`WhatsAppPill.tsx`) to an API / WhatsApp Business / CRM webhook.
3. Disable **Vercel Authentication** under Vercel Project Settings → Deployment Protection when ready for public access, and attach the production domain.
