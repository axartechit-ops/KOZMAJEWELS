// Curated Trendy Rings Collections
// All demo data removed: only admin-uploaded rings will appear in the catalog.

export function isDemoTrendyRing(r) {
  if (!r) return false;
  const id = String(r.id || '');
  const img = String(r.image || '');
  if (Boolean(r.originalShopifyId)) return true;
  if (img.includes('cdn.shopify.com')) return true;
  if (id.startsWith('lg-104') || id.startsWith('moi-104')) return true;
  return false;
}

export const LAB_GROWN_TRENDY_RINGS = [];
export const MOISSANITE_TRENDY_RINGS = [];
export const ALL_TRENDY_RINGS = [];

// ─── Lab Grown Rings — Local Storage + Upstash Redis helpers ───────────────

const LAB_GROWN_STORAGE_KEY = 'kozmajewels_lab_grown_rings_v1';

export function getStoredLabGrownRings() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(LAB_GROWN_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter((r) => !isDemoTrendyRing(r));
      }
    }
  } catch (e) {
    console.warn('getStoredLabGrownRings error:', e);
  }
  return [];
}

export function saveStoredLabGrownRings(rings) {
  if (typeof window === 'undefined') return;
  try {
    const cleaned = Array.isArray(rings) ? rings.filter((r) => !isDemoTrendyRing(r)) : [];
    localStorage.setItem(LAB_GROWN_STORAGE_KEY, JSON.stringify(cleaned));
    window.dispatchEvent(new Event('lab_grown_rings_updated'));
  } catch (e) {
    console.warn('saveStoredLabGrownRings error:', e);
  }
}

export async function fetchLiveLabGrownRingsFromUpstash() {
  try {
    const res = await fetch('/api/lab-grown-rings');
    const data = await res.json();
    if (data.success && Array.isArray(data.rings)) {
      const cleaned = data.rings.filter((r) => !isDemoTrendyRing(r));
      saveStoredLabGrownRings(cleaned);
      return cleaned;
    }
  } catch (e) {
    console.warn('fetchLiveLabGrownRingsFromUpstash error:', e);
  }
  return null;
}

export async function saveLabGrownRingsToUpstash(rings) {
  const cleaned = Array.isArray(rings) ? rings.filter((r) => !isDemoTrendyRing(r)) : [];
  const res = await fetch('/api/lab-grown-rings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ rings: cleaned }),
  });
  return await res.json();
}

// ─── Moissanite Rings — Local Storage + Upstash Redis helpers ──────────────

const MOISSANITE_STORAGE_KEY = 'kozmajewels_moissanite_rings_v1';

export function getStoredMoissaniteRings() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(MOISSANITE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter((r) => !isDemoTrendyRing(r));
      }
    }
  } catch (e) {
    console.warn('getStoredMoissaniteRings error:', e);
  }
  return [];
}

export function saveStoredMoissaniteRings(rings) {
  if (typeof window === 'undefined') return;
  try {
    const cleaned = Array.isArray(rings) ? rings.filter((r) => !isDemoTrendyRing(r)) : [];
    localStorage.setItem(MOISSANITE_STORAGE_KEY, JSON.stringify(cleaned));
    window.dispatchEvent(new Event('moissanite_rings_updated'));
  } catch (e) {
    console.warn('saveStoredMoissaniteRings error:', e);
  }
}

export async function fetchLiveMoissaniteRingsFromUpstash() {
  try {
    const res = await fetch('/api/moissanite-rings');
    const data = await res.json();
    if (data.success && Array.isArray(data.rings)) {
      const cleaned = data.rings.filter((r) => !isDemoTrendyRing(r));
      saveStoredMoissaniteRings(cleaned);
      return cleaned;
    }
  } catch (e) {
    console.warn('fetchLiveMoissaniteRingsFromUpstash error:', e);
  }
  return null;
}

export async function saveMoissaniteRingsToUpstash(rings) {
  const cleaned = Array.isArray(rings) ? rings.filter((r) => !isDemoTrendyRing(r)) : [];
  const res = await fetch('/api/moissanite-rings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ rings: cleaned }),
  });
  return await res.json();
}
