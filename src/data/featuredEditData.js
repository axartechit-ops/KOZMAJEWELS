// Configuration & items for "The Edit - Pieces to Keep Close"
// Demo products removed: only pieces added by admin are displayed.

export const DEMO_FEATURED_EDIT_IDS = new Set([
  'floral-diamond-ring',
  'solstice-solitaire-ring',
  'elysian-oval-ring',
  'mira-diamond-drops'
]);

export function isDemoFeaturedEditItem(item) {
  if (!item) return false;
  const id = String(item.id || '');
  return DEMO_FEATURED_EDIT_IDS.has(id);
}

export const DEFAULT_FEATURED_EDIT_CONFIG = {
  isEnabled: true, // Master ON / OFF toggle for homepage
  eyebrow: 'THE EDIT',
  title: 'Pieces to Keep Close',
  shopAllText: 'Shop by shape',
  shopAllLink: '#shop-by-shape',
  items: []
};

const FEATURED_EDIT_STORAGE_KEY = 'kozmajewels_featured_edit_config_v1';

export function getStoredFeaturedEditConfig() {
  if (typeof window === 'undefined') return DEFAULT_FEATURED_EDIT_CONFIG;
  try {
    const raw = localStorage.getItem(FEATURED_EDIT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        const cleanItems = Array.isArray(parsed.items)
          ? parsed.items.filter((item) => !isDemoFeaturedEditItem(item))
          : [];
        return {
          ...DEFAULT_FEATURED_EDIT_CONFIG,
          ...parsed,
          items: cleanItems
        };
      }
    }
  } catch (e) {
    console.warn('getStoredFeaturedEditConfig error:', e);
  }
  return DEFAULT_FEATURED_EDIT_CONFIG;
}

export function saveStoredFeaturedEditConfig(config) {
  if (typeof window === 'undefined') return;
  try {
    const cleanConfig = {
      ...config,
      items: Array.isArray(config?.items)
        ? config.items.filter((item) => !isDemoFeaturedEditItem(item))
        : []
    };
    localStorage.setItem(FEATURED_EDIT_STORAGE_KEY, JSON.stringify(cleanConfig));
    window.dispatchEvent(new Event('featured_edit_config_updated'));
  } catch (e) {
    console.warn('saveStoredFeaturedEditConfig error:', e);
  }
}

export async function fetchLiveFeaturedEditConfigFromUpstash() {
  try {
    const res = await fetch('/api/featured-edit');
    const data = await res.json();
    if (data.success && data.config) {
      const cleanConfig = {
        ...data.config,
        items: Array.isArray(data.config.items)
          ? data.config.items.filter((item) => !isDemoFeaturedEditItem(item))
          : []
      };
      saveStoredFeaturedEditConfig(cleanConfig);
      return cleanConfig;
    }
  } catch (e) {
    console.warn('fetchLiveFeaturedEditConfigFromUpstash error:', e);
  }
  return null;
}

export async function saveFeaturedEditConfigToUpstash(config) {
  const cleanConfig = {
    ...config,
    items: Array.isArray(config?.items)
      ? config.items.filter((item) => !isDemoFeaturedEditItem(item))
      : []
  };
  const res = await fetch('/api/featured-edit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ config: cleanConfig })
  });
  return await res.json();
}
