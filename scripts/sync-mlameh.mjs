import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const CACHE_PATH = path.join(ROOT, 'scripts', '.mlameh-cache.json');
const OUT_DIR = path.join(ROOT, 'public', 'data');
const HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  Accept: 'application/json, text/html;q=0.9',
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function loadCache() {
  try {
    const raw = await fs.readFile(CACHE_PATH, 'utf8');
    return JSON.parse(raw);
  } catch {
    return { productsPages: {}, collections: {}, pages: {} };
  }
}

async function saveCache(cache) {
  await fs.mkdir(path.dirname(CACHE_PATH), { recursive: true });
  await fs.writeFile(CACHE_PATH, JSON.stringify(cache), 'utf8');
}

async function fetchPolite(url, expectJson = true) {
  for (let attempt = 1; attempt <= 6; attempt++) {
    const res = await fetch(url, { headers: HEADERS });
    if (res.status === 429) {
      const retryAfter = Number(res.headers.get('retry-after') || '0');
      const waitMs = Math.max(retryAfter * 1000 + 2500, 12000 * attempt);
      console.log(`  [429] Rate limited on ${url}. Waiting ${Math.round(waitMs / 1000)}s (attempt ${attempt})...`);
      await sleep(waitMs);
      continue;
    }
    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      throw new Error(`HTTP ${res.status} on ${url}: ${txt.slice(0, 120)}`);
    }
    const text = await res.text();
    if (text.trim() === 'local_rate_limited') {
      console.log(`  [rate_limit] Body rate limited on ${url}. Waiting 62s...`);
      await sleep(62000);
      continue;
    }
    return expectJson ? JSON.parse(text) : text;
  }
  throw new Error(`Exhausted retries for ${url}`);
}

const COLOR_HEX_MAP = {
  black: '#141414',
  white: '#F8F8F8',
  'off white': '#F4EFE6',
  offwhite: '#F4EFE6',
  cream: '#EFE7D6',
  ivory: '#F5EFE0',
  beige: '#D5C2A8',
  sand: '#CBB699',
  camel: '#B98C5A',
  tan: '#BA8F63',
  khaki: '#9D8E6D',
  taupe: '#8E7D6F',
  brown: '#5C3D2E',
  chocolate: '#42281E',
  coffee: '#573B2D',
  espresso: '#35221B',
  mocha: '#6E5242',
  tobacco: '#84593C',
  havana: '#8A5A3B',
  cinnamon: '#8C4D33',
  rust: '#9B4128',
  terracotta: '#B85B43',
  burgundy: '#5A1217',
  burgandy: '#5A1217',
  maroon: '#58121B',
  wine: '#5E1625',
  plum: '#4A1826',
  red: '#A81C22',
  cherry: '#8C1520',
  crimson: '#9E1B24',
  pink: '#D897A6',
  'baby pink': '#EAC4CF',
  'dusty rose': '#BA848C',
  rose: '#C27C85',
  kashmir: '#B57B84',
  cashmere: '#C39A9E',
  mauve: '#9B7583',
  fuchsia: '#B62D6C',
  magenta: '#A6235F',
  purple: '#5B3969',
  lilac: '#B59EC6',
  lavender: '#B8A9C9',
  violet: '#62477A',
  navy: '#1B2A4A',
  navyblue: '#1B2A4A',
  'navy blue': '#1B2A4A',
  'dark blue': '#223656',
  indigo: '#2A3F5F',
  denim: '#4A688A',
  blue: '#3A628E',
  'medium blue': '#537BA4',
  'light blue': '#89A8C9',
  lightblue: '#89A8C9',
  'baby blue': '#A6C2DD',
  sky: '#8FB2D4',
  'sky blue': '#8FB2D4',
  petrol: '#1F4E5F',
  teal: '#226168',
  turquoise: '#3A8E95',
  mint: '#9FC5B4',
  sage: '#8FA38B',
  pistachio: '#A3B88C',
  olive: '#5D633E',
  green: '#2E593F',
  'dark green': '#1F402D',
  emerald: '#1B5E44',
  forest: '#244530',
  grey: '#7C7F84',
  gray: '#7C7F84',
  'light grey': '#B8BCC2',
  'dark grey': '#44474D',
  charcoal: '#3B3E44',
  anthracite: '#33363B',
  silver: '#BFC3C9',
  gold: '#C5A25D',
  mustard: '#C2922B',
  yellow: '#DFB642',
  orange: '#CC6B34',
  peach: '#E2A68C',
  coral: '#D46E5E',
  champagne: '#DFCFAF',
  oat: '#DDD2C0',
  stone: '#BDB4A6',
  ecru: '#E5DCCB',
  multi: '#5A1217',
  printed: '#4A4A4A',
};

function guessColorHex(name) {
  const clean = String(name || '')
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (COLOR_HEX_MAP[clean]) return COLOR_HEX_MAP[clean];
  for (const [k, v] of Object.entries(COLOR_HEX_MAP)) {
    if (clean.includes(k)) return v;
  }
  return '#3A3A3A';
}

function stripHtml(html) {
  return String(html || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>|<\/li>|<\/div>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n')
    .trim();
}

function extractMetaFromBody(bodyText, title, sku, firstImg) {
  const codeMatch = bodyText.match(/(?:code|style\s*code|ref)[:\s#-]*([A-Za-z0-9/-]{3,16})/i);
  let code = codeMatch?.[1]?.trim();
  if (!code && sku) {
    const skuPart = String(sku).split(/[-_\s]/)[0];
    if (skuPart && skuPart.length >= 3) code = skuPart;
  }
  if (!code && firstImg) {
    const imgMatch = String(firstImg).match(/\/([A-Za-z]?\d{4,6})[_-]/);
    if (imgMatch) code = imgMatch[1];
  }
  if (!code) code = 'MLM';

  const matMatch = bodyText.match(/(?:^|\n)\s*(?:material|fabric)\s*[:\-]\s*([^\n•|]{2,55})/im);
  const lenMatch = bodyText.match(/(?:^|\n)\s*length\s*[:\-]\s*([^\n•|]{2,35})/im);
  const fitMatch = bodyText.match(/(?:^|\n)\s*(?:fit|cut)\s*[:\-]\s*([^\n•|]{2,35})/im);

  const lines = bodyText
    .split('\n')
    .map((l) => l.trim())
    .filter(
      (l) =>
        l.length > 15 &&
        !/^(code|material|fabric|length|size|care|washing|model)/i.test(l)
    );

  const description =
    lines[0] ||
    `${title} — Contemporary Egyptian womenswear crafted by Mlameh Fashion for versatile everyday and modest styling.`;

  return {
    code: code.toUpperCase(),
    material: matMatch?.[1]?.trim() || 'Premium Blended Fabric',
    length: lenMatch?.[1]?.trim() || 'Regular',
    fit: fitMatch?.[1]?.trim() || 'Relaxed Contemporary Fit',
    description,
  };
}

function classifyCategory(title, productType, colHandles) {
  const hay = `${title} ${productType} ${colHandles.join(' ')}`.toLowerCase();
  if (colHandles.includes('all-abayas') || colHandles.includes('abaya_26') || /\b(abaya|kimono|kaftan|isdal)\b/.test(hay))
    return 'abayas';
  if (colHandles.includes('all-coats') || colHandles.includes('coats-1') || /\b(trench|coat|overcoat)\b/.test(hay))
    return 'coats';
  if (colHandles.includes('all-blazers') || /\bblazer\b/.test(hay)) return 'blazers';
  if (colHandles.includes('all-jackets') || colHandles.includes('jackets') || /\b(jacket|bomber|puffer)\b/.test(hay))
    return 'jackets';
  if (colHandles.includes('all-dresses') || colHandles.includes('dresses-1') || /\bdress\b/.test(hay))
    return 'dresses';
  if (colHandles.includes('all-cardigans') || colHandles.includes('cardigan-1') || /\b(cardigan|pullover|sweater|knit)\b/.test(hay))
    return 'cardigans';
  if (colHandles.includes('all-skirts') || colHandles.includes('skirts-2') || /\bskirt\b/.test(hay))
    return 'skirts';
  if (colHandles.includes('vests') || /\bvest\b/.test(hay)) return 'vests';
  if (colHandles.includes('all-pants') || colHandles.includes('pants-2') || /\b(pant|trouser|jean|wide-leg|wide leg|palazzo|legging)\b/.test(hay))
    return 'pants';
  if (colHandles.includes('all-blouses') || colHandles.includes('blouse_26') || /\b(blouse|tunic)\b/.test(hay))
    return 'blouses';
  if (colHandles.includes('all-shirts') || colHandles.includes('shirts') || /\b(shirt|chemise)\b/.test(hay))
    return 'shirts';
  if (/\b(scarf|bag|belt|bracelet|accessory|accessories)\b/.test(hay)) return 'accessories';
  return 'tops';
}

function normalizeImageUrl(url, width = 800) {
  if (!url) return '';
  const clean = url.startsWith('//') ? `https:${url}` : url;
  if (clean.includes('width=')) return clean;
  return clean.includes('?') ? `${clean}&width=${width}` : `${clean}?width=${width}`;
}

function normalizeSize(raw) {
  const s = String(raw || '').trim().toUpperCase();
  if (!s || s === 'DEFAULT TITLE') return 'ONE SIZE';
  const cleaned = s.replace(/\s+/g, '');
  if (['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', '2XL', '3XL', '4XL', 'ONESIZE', 'FREESIZE', 'OS'].includes(cleaned)) {
    if (cleaned === '2XL') return 'XXL';
    if (cleaned === '3XL') return 'XXXL';
    if (cleaned === 'ONESIZE' || cleaned === 'FREESIZE' || cleaned === 'OS') return 'ONE SIZE';
    return cleaned;
  }
  return s.slice(0, 12);
}

const SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', '4XL', 'ONE SIZE'];
function sortSizes(sizes) {
  return [...sizes].sort((a, b) => {
    const ia = SIZE_ORDER.indexOf(a);
    const ib = SIZE_ORDER.indexOf(b);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.localeCompare(b, undefined, { numeric: true });
  });
}

async function main() {
  const inventoryOnly = process.argv.includes('--inventory-only');
  const cache = await loadCache();
  if (inventoryOnly) cache.productsPages = {};
  console.log('=== MLAMEH.COM REAL DATA SYNC ===');

  // 1. Fetch ALL product pages from /products.json?limit=250
  const allRawProducts = [];
  for (let page = 1; page <= 12; page++) {
    const key = `p_${page}`;
    let pageProducts = cache.productsPages[key];
    if (!pageProducts) {
      console.log(`Fetching /products.json?limit=250&page=${page}...`);
      const data = await fetchPolite(`https://mlameh.com/products.json?limit=250&page=${page}`);
      pageProducts = data.products || [];
      cache.productsPages[key] = pageProducts;
      await saveCache(cache);
      allRawProducts.push(...pageProducts);
      console.log(`  -> Got ${pageProducts.length} products (total so far: ${allRawProducts.length})`);
      if (pageProducts.length < 250) break;
      await sleep(4500);
    } else {
      allRawProducts.push(...pageProducts);
      console.log(`  [cache] page ${page}: ${pageProducts.length} products (total: ${allRawProducts.length})`);
      if (pageProducts.length < 250) break;
    }
  }

  console.log(`Total raw products fetched: ${allRawProducts.length}`);

  // 2. Fetch curated key collections for exact Mlameh storefront membership
  const TARGET_COLLECTIONS = [
    'winter27',
    'best-sellers',
    'new-arrivals',
    'denim',
    'modest',
    'casual-copy', // Formal on mlameh.com
    'modest-copy', // Casual on mlameh.com
    'special-prices',
    'special-prices-winter-27',
    'summer26',
    'summer',
    'jackets',
    'all-jackets',
    'coats-1',
    'all-coats',
    'dresses-1',
    'all-dresses',
    'pants-2',
    'all-pants',
    'shirts',
    'all-shirts',
    'skirts-2',
    'all-skirts',
    'cardigan-1',
    'all-cardigans',
    'abaya_26',
    'all-abayas',
    'blouse_26',
    'all-blouses',
    'all-blazers',
    'vests',
    'ramadan-new',
    'ملامح-مصرية',
  ];

  const collectionMap = {}; // handle -> Set(productId)
  for (const handle of inventoryOnly ? [] : TARGET_COLLECTIONS) {
    if (!cache.collections[handle]) {
      console.log(`Fetching collection "${handle}"...`);
      const ids = [];
      for (let page = 1; page <= 4; page++) {
        await sleep(3800);
        try {
          const url = `https://mlameh.com/collections/${encodeURIComponent(handle)}/products.json?limit=250&page=${page}`;
          const data = await fetchPolite(url);
          const batch = data.products || [];
          for (const p of batch) ids.push(p.id);
          if (batch.length < 250) break;
        } catch (err) {
          console.log(`  [skip] collection ${handle} p${page}: ${err.message}`);
          break;
        }
      }
      cache.collections[handle] = ids;
      await saveCache(cache);
      console.log(`  -> ${handle}: ${ids.length} products`);
    } else {
      console.log(`  [cache] collection ${handle}: ${cache.collections[handle].length} products`);
    }
    collectionMap[handle] = new Set(cache.collections[handle]);
  }

  // 3. Deduplicate & transform ALL real products
  const seenIds = new Set();
  const transformed = [];

  for (const raw of allRawProducts) {
    if (!raw || seenIds.has(raw.id)) continue;
    seenIds.add(raw.id);

    const images = (raw.images || []).map((img) => normalizeImageUrl(img.src, 800)).filter(Boolean);
    if (images.length === 0) continue; // skip draft items without photography

    const variants = raw.variants || [];
    if (variants.length === 0) continue;

    // Determine price & compare_at_price from first available variant (or first variant)
    const primaryVar = variants.find((v) => v.available) || variants[0];
    const price = Number(primaryVar.price) || 0;
    if (price <= 0) continue;
    const compareRaw = Number(primaryVar.compare_at_price) || 0;
    const originalPrice = compareRaw > price ? compareRaw : undefined;

    // Determine Color & Size option indexes
    const options = raw.options || [];
    let colorOptIdx = options.findIndex((o) => /color|colour|لون/i.test(o.name));
    let sizeOptIdx = options.findIndex((o) => /size|مقاس/i.test(o.name));

    if (colorOptIdx === -1 && sizeOptIdx === -1 && options.length >= 2) {
      // Heuristic: check if option1 looks like sizes
      const o1Vals = (options[0].values || []).map((v) => String(v).toUpperCase());
      const looksLikeSize = o1Vals.some((v) => ['S', 'M', 'L', 'XL', 'XXL', 'XXXL', '36', '38', '40', '42'].includes(v));
      if (looksLikeSize) {
        sizeOptIdx = 0;
        colorOptIdx = 1;
      } else {
        colorOptIdx = 0;
        sizeOptIdx = 1;
      }
    } else if (sizeOptIdx === -1 && options.length === 1 && options[0].name !== 'Title') {
      const o0Vals = (options[0].values || []).map((v) => String(v).toUpperCase());
      if (o0Vals.some((v) => ['S', 'M', 'L', 'XL', 'XXL', 'XXXL', '36', '38', '40', '42', 'ONE SIZE'].includes(v))) {
        sizeOptIdx = 0;
      } else {
        colorOptIdx = 0;
      }
    }

    const getOptVal = (v, idx) => (idx === 0 ? v.option1 : idx === 1 ? v.option2 : idx === 2 ? v.option3 : null);

    // Group variants by Color
    const colorGroups = new Map();
    const allSizesSet = new Set();

    for (const v of variants) {
      const rawColor = colorOptIdx !== -1 ? getOptVal(v, colorOptIdx) || 'STANDARD' : 'STANDARD';
      const colorName = String(rawColor).trim().toUpperCase().replace(/\bBURGANDY\b/g, 'BURGUNDY');
      const colorId = colorName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'standard';
      const size = sizeOptIdx !== -1 ? normalizeSize(getOptVal(v, sizeOptIdx)) : 'ONE SIZE';
      allSizesSet.add(size);

      if (!colorGroups.has(colorId)) {
        colorGroups.set(colorId, {
          id: colorId,
          name: colorName,
          hex: guessColorHex(colorName),
          images: [],
          availableSizes: new Set(),
          allSizes: new Set(),
        });
      }
      const grp = colorGroups.get(colorId);
      grp.allSizes.add(size);
      if (v.available) grp.availableSizes.add(size);
      if (v.featured_image?.src) {
        const norm = normalizeImageUrl(v.featured_image.src, 800);
        if (norm && !grp.images.includes(norm)) grp.images.push(norm);
      }
    }

    // Keep an explicitly assigned photo separate from the shared gallery fallbacks.
    const assignedColors = new Map();
    for (const grp of colorGroups.values()) {
      for (const image of grp.images) {
        const path = new URL(image).pathname;
        if (!assignedColors.has(path)) assignedColors.set(path, new Set());
        assignedColors.get(path).add(grp.id);
      }
    }

    const colors = Array.from(colorGroups.values()).map((grp) => {
      // Ensure each color has up to 4 images, preferring its variant image(s) first
      const mergedImgs = [...grp.images];
      for (const img of images) {
        if (mergedImgs.length >= 4) break;
        if (!mergedImgs.includes(img)) mergedImgs.push(img);
      }
      const oos = Array.from(allSizesSet).filter((s) => !grp.availableSizes.has(s));
      const tryOnImage = grp.images.find((image) => assignedColors.get(new URL(image).pathname)?.size === 1);
      return {
        id: grp.id,
        name: grp.name,
        hex: grp.hex,
        images: mergedImgs.slice(0, 4),
        ...(tryOnImage ? { tryOnImage } : {}),
        ...(oos.length > 0 ? { outOfStockSizes: sortSizes(oos) } : {}),
      };
    });

    const sizes = sortSizes(allSizesSet);
    const inStock = variants.some((v) => v.available);

    // Collection & style memberships
    const rawCols = [];
    for (const [handle, idSet] of Object.entries(collectionMap)) {
      if (idSet.has(raw.id)) rawCols.push(handle);
    }

    const category = classifyCategory(raw.title, raw.product_type || '', rawCols);

    const collections = new Set(['all', category]);
    if (rawCols.includes('winter27')) collections.add('winter-27');
    if (rawCols.includes('best-sellers')) collections.add('best-sellers');
    if (rawCols.includes('new-arrivals')) collections.add('new-arrivals');
    if (rawCols.includes('denim') || /denim|jean/i.test(raw.title)) collections.add('denims');
    if (rawCols.includes('modest') || category === 'abayas') collections.add('modest');
    if (rawCols.includes('casual-copy') || category === 'blazers') collections.add('formal');
    if (rawCols.includes('modest-copy')) collections.add('casual');
    if (rawCols.includes('summer26') || rawCols.includes('summer')) collections.add('summer');
    if (rawCols.includes('ramadan-new')) collections.add('ramadan');
    if (rawCols.includes('ملامح-مصرية')) collections.add('mlameh-masreya');
    if (originalPrice || rawCols.includes('special-prices') || rawCols.includes('special-prices-winter-27')) {
      collections.add('sale');
    }
    if (category === 'abayas' || category === 'skirts') collections.add('kimonos');

    const styles = [];
    if (collections.has('modest')) styles.push('modest');
    if (collections.has('formal')) styles.push('formal');
    if (collections.has('casual')) styles.push('casual');
    if (collections.has('denims')) styles.push('denims');
    if (styles.length === 0) styles.push('casual');

    const bodyText = stripHtml(raw.body_html);
    const meta = extractMetaFromBody(bodyText, raw.title, primaryVar.sku, images[0]);

    const isWinter27 = collections.has('winter-27');
    const isBestSeller = collections.has('best-sellers');
    const isNew = collections.has('new-arrivals') || isWinter27;
    const isOnSale = Boolean(originalPrice);
    const bogoEligible = !isOnSale && (isWinter27 || isBestSeller || collections.has('denims'));

    transformed.push({
      id: String(raw.id),
      slug: raw.handle,
      code: meta.code,
      title: raw.title.trim(),
      price,
      ...(originalPrice ? { originalPrice } : {}),
      category,
      collections: Array.from(collections),
      styles,
      material: meta.material,
      length: meta.length,
      fit: meta.fit,
      description: meta.description,
      sizes,
      colors,
      inStock,
      isNew,
      isBestSeller,
      bogoEligible,
      createdAt: raw.created_at || raw.published_at || '2026-01-01T00:00:00Z',
    });
  }

  // Refresh availability without replacing curated photography or collection membership.
  if (inventoryOnly) {
    const current = new Map(transformed.map(p => [p.id, p]));
    const read = async file => JSON.parse(await fs.readFile(path.join(OUT_DIR, file), 'utf8'));
    const catalog = await read('mlameh-catalog.json');
    const featured = await read('mlameh-featured.json');
    const meta = await read('mlameh-meta.json');
    for (const p of [...catalog, ...featured]) {
      const fresh = current.get(p.id);
      if (!fresh) throw new Error(`Incomplete inventory for ${p.id}. Run a full catalog sync.`);
      p.sizes = fresh.sizes;
      for (const color of p.colors) {
        const match = fresh.colors.find(c => c.id === color.id);
        color.outOfStockSizes = match ? match.outOfStockSizes : p.sizes;
      }
      p.inStock = fresh.inStock && p.colors.some(c => p.sizes.some(s => !c.outOfStockSizes?.includes(s)));
    }
    meta.inventorySyncedAt = new Date().toISOString();
    meta.inStockProducts = catalog.filter(p => p.inStock).length;
    await fs.writeFile(path.join(OUT_DIR, 'mlameh-catalog.json'), JSON.stringify(catalog));
    await fs.writeFile(path.join(OUT_DIR, 'mlameh-featured.json'), JSON.stringify(featured));
    await fs.writeFile(path.join(OUT_DIR, 'mlameh-meta.json'), JSON.stringify(meta, null, 2));
    return;
  }

  // Sort default catalog order: Best Sellers & Winter '27 first, then newest in-stock items
  transformed.sort((a, b) => {
    const score = (p) =>
      (p.inStock ? 1000 : 0) +
      (p.isBestSeller ? 400 : 0) +
      (p.collections.includes('winter-27') ? 200 : 0) +
      (p.isNew ? 50 : 0);
    const diff = score(b) - score(a);
    if (diff !== 0) return diff;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  // Compute summary stats
  const colCounts = {};
  for (const p of transformed) {
    for (const c of p.collections) {
      colCounts[c] = (colCounts[c] || 0) + 1;
    }
  }

  const prices = transformed.map((p) => p.price);
  const metaOut = {
    syncedAt: new Date().toISOString(),
    source: 'https://mlameh.com',
    totalProducts: transformed.length,
    inStockProducts: transformed.filter((p) => p.inStock).length,
    minPrice: Math.min(...prices),
    maxPrice: Math.max(...prices),
    collectionCounts: colCounts,
  };

  await fs.mkdir(OUT_DIR, { recursive: true });
  await fs.writeFile(path.join(OUT_DIR, 'mlameh-catalog.json'), JSON.stringify(transformed), 'utf8');
  await fs.writeFile(path.join(OUT_DIR, 'mlameh-meta.json'), JSON.stringify(metaOut, null, 2), 'utf8');

  console.log('\n=== SYNC COMPLETE ===');
  console.log(JSON.stringify(metaOut, null, 2));
}

main().catch((err) => {
  console.error('SYNC FAILED:', err);
  process.exit(1);
});
