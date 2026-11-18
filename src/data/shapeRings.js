// Shape rings catalog
// Factory demo data removed: all rings are dynamically managed by admin uploads.

export const DEMO_SHAPE_RING_IDS = new Set([
  'ring-round-solstice',
  'ring-round-floral',
  'ring-round-crown',
  'ring-oval-elysian',
  'ring-oval-seraphina',
  'ring-oval-astrid',
  'ring-emerald-vintage-floral',
  'ring-emerald-palais',
  'ring-emerald-artdeco',
  'ring-pear-kozmajewels',
  'ring-pear-celeste',
  'ring-princess-royal',
  'ring-princess-channel',
  'ring-radiant-lumina',
  'ring-radiant-pave',
  'ring-cushion-vintage',
  'ring-marquise-empress',
  'ring-asscher-heritage',
  'ring-heart-amore',
  'ring-baguette-horizon',
  'ring-elongated-whisper'
]);

/**
 * Checks whether a ring is a factory demo ring that should be removed.
 */
export function isDemoShapeRing(ring) {
  if (!ring) return false;
  const id = String(ring.id || '');
  const img = String(ring.image || '');
  if (DEMO_SHAPE_RING_IDS.has(id)) return true;
  if (ring.originalShopifyId) return true;
  if (img.includes('cdn.shopify.com')) return true;
  return false;
}

// Default initial catalog is empty — only admin uploaded products are shown
export const INITIAL_SHAPE_RINGS = [];

const STORAGE_KEY = 'KOZMAJEWELS_shape_rings_v1';

export function getStoredShapeRings() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // Filter out any demo rings from local cache
    const cleaned = parsed.filter((r) => !isDemoShapeRing(r));
    return cleaned;
  } catch (e) {
    console.error('Error reading stored shape rings:', e);
    return [];
  }
}

export function saveStoredShapeRings(rings) {
  if (typeof window === 'undefined') return;
  try {
    const cleaned = Array.isArray(rings) ? rings.filter((r) => !isDemoShapeRing(r)) : [];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cleaned));
    // Asynchronously synchronize with Upstash Redis database
    fetch('/api/rings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rings: cleaned })
    }).catch((err) => {
      console.warn('Background sync to Upstash Redis failed:', err);
    });
  } catch (e) {
    console.error('Error saving stored shape rings:', e);
  }
}

export async function fetchLiveRingsFromUpstash() {
  if (typeof window === 'undefined') return [];
  try {
    const res = await fetch('/api/rings', { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch from Upstash Redis');
    const data = await res.json();
    if (data.success && Array.isArray(data.rings)) {
      const cleaned = data.rings.filter((r) => !isDemoShapeRing(r));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cleaned));
      return cleaned;
    }
  } catch (err) {
    console.warn('Could not load live rings from Upstash, falling back to local cache:', err);
  }
  return getStoredShapeRings();
}

/**
 * Automatically generates a standardized luxury jewelry SKU.
 * Format: [PREFIX]-[SHAPE]-[METAL]-[CARAT]-[SIZE]
 * Example: CDR516-EMR-18KY-200-SZ07
 */
export function generateAutomaticSku({
  shape = 'emerald',
  metal = '18K Yellow Gold',
  carat = '2.00 Ct',
  size = '',
  baseSku = '',
  name = ''
} = {}) {
  const shapeMap = {
    round: 'RND',
    oval: 'OVL',
    emerald: 'EMR',
    pear: 'PR',
    princess: 'PRN',
    cushion: 'CSH',
    radiant: 'RDT',
    marquise: 'MRQ',
    asscher: 'ASC',
    heart: 'HRT',
    baguette: 'BGT',
    elongatedcushion: 'ECSH'
  };

  const metalStr = (metal || '').toLowerCase();
  let metalCode = '18KY';
  if (metalStr.includes('platinum') || metalStr.includes('950')) metalCode = 'PT95';
  else if (metalStr.includes('silver') || metalStr.includes('925')) metalCode = 'SLV925';
  else if (metalStr.includes('10k')) {
    if (metalStr.includes('white')) metalCode = '10KW';
    else if (metalStr.includes('rose')) metalCode = '10KR';
    else metalCode = '10KY';
  } else if (metalStr.includes('14k')) {
    if (metalStr.includes('white')) metalCode = '14KW';
    else if (metalStr.includes('rose')) metalCode = '14KR';
    else metalCode = '14KY';
  } else if (metalStr.includes('18k')) {
    if (metalStr.includes('white')) metalCode = '18KW';
    else if (metalStr.includes('rose')) metalCode = '18KR';
    else metalCode = '18KY';
  } else if (metalStr.includes('two-tone')) {
    metalCode = '2TONE';
  }

  // Carat code (e.g. 2.00 -> 200, 1.50 -> 150)
  const caratNum = parseFloat(String(carat).replace(/[^0-9.]/g, '')) || 2.0;
  const caratCode = Math.round(caratNum * 100).toString();

  // Size code (e.g. US 7 -> SZ07, US 6.5 -> SZ065)
  let sizeCode = '';
  if (size && !size.toLowerCase().includes('custom')) {
    const sizeMatch = String(size).match(/[0-9.]+/);
    if (sizeMatch) {
      const num = parseFloat(sizeMatch[0]);
      sizeCode = `SZ${num < 10 ? '0' : ''}${String(num).replace('.', '')}`;
    }
  }

  const sCode = shapeMap[shape?.toLowerCase()] || (shape ? shape.slice(0, 3).toUpperCase() : 'EMR');
  
  let prefix = baseSku ? baseSku.trim().toUpperCase() : '';
  if (!prefix) {
    prefix = `AUR-${sCode}`;
  }

  const parts = [prefix, metalCode, caratCode];
  if (sizeCode) parts.push(sizeCode);
  return parts.join('-');
}
