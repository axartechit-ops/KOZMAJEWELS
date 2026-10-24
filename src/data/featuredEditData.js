// Configuration & initial default items for "The Edit - Pieces to Keep Close"
export const DEFAULT_FEATURED_EDIT_CONFIG = {
  isEnabled: true, // Master ON / OFF toggle for homepage
  eyebrow: 'THE EDIT',
  title: 'Pieces to Keep Close',
  shopAllText: 'Shop by shape',
  shopAllLink: '#shop-by-shape',
  items: [
    {
      id: 'floral-diamond-ring',
      category: 'RINGS',
      name: 'Floral Diamond Ring',
      specs: 'Yellow Gold · 18K · Natural',
      description: 'A delicate floral silhouette, set by hand.',
      priceInr: '₹1,25,000',
      priceUsd: '≈ $1,500 USD',
      image: '/images/ring-floral.jpg',
      images: [
        '/images/ring-floral.jpg',
        '/images/ring-close.jpg',
        '/images/ring-side.jpg'
      ],
      details: 'Meticulously crafted with a cluster of round brilliant natural diamonds forming a blossoming petal motif in solid 18K yellow gold.',
      isActive: true
    },
    {
      id: 'solstice-solitaire-ring',
      category: 'RINGS',
      name: 'Solstice Solitaire Ring',
      specs: 'White Gold · 18K · Natural',
      description: 'A luminous centre stone in a graceful setting.',
      priceInr: '₹1,85,000',
      priceUsd: '≈ $2,220 USD',
      image: '/images/ring-solitaire.jpg',
      images: [
        '/images/ring-solitaire.jpg',
        '/images/ring-lifestyle.jpg',
        '/images/ring-close.jpg'
      ],
      details: 'Featuring an exceptional certified natural solitaire diamond cradled in an 18K white gold four-prong cathedral setting for maximum brilliance.',
      isActive: true
    },
    {
      id: 'elysian-oval-ring',
      category: 'RINGS',
      name: 'Elysian Oval Solitaire Ring',
      specs: 'Yellow Gold · 18K · Natural',
      description: 'An elongated brilliant oval cut held in delicate claw prongs.',
      priceInr: '₹1,95,000',
      priceUsd: '≈ $2,340 USD',
      image: '/images/ring-close.jpg',
      images: [
        '/images/ring-close.jpg',
        '/images/ring-solitaire.jpg',
        '/images/ring-side.jpg'
      ],
      details: 'Masterfully set in solid 18K yellow gold, showcasing a certified 2.00 Ct oval brilliant cut diamond that slenderizes the finger with maximum scintillation.',
      isActive: true
    },
    {
      id: 'mira-diamond-drops',
      category: 'EARRINGS',
      name: 'Mira Diamond Drops',
      specs: 'Rose Gold · 18K · Natural',
      description: 'A refined pair with gentle movement.',
      priceInr: '₹1,12,000',
      priceUsd: '≈ $1,344 USD',
      image: '/images/earrings-mira.jpg',
      images: [
        '/images/earrings-mira.jpg',
        '/images/coll-earrings.jpg'
      ],
      details: 'Cascading natural diamonds bezel-set in warm 18K rose gold that catch and refract ambient light with every subtle movement.',
      isActive: true
    }
  ]
};

const FEATURED_EDIT_STORAGE_KEY = 'kozmajewels_featured_edit_config_v1';

export function getStoredFeaturedEditConfig() {
  if (typeof window === 'undefined') return DEFAULT_FEATURED_EDIT_CONFIG;
  try {
    const raw = localStorage.getItem(FEATURED_EDIT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return {
          ...DEFAULT_FEATURED_EDIT_CONFIG,
          ...parsed,
          items: Array.isArray(parsed.items) && parsed.items.length > 0 ? parsed.items : DEFAULT_FEATURED_EDIT_CONFIG.items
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
    localStorage.setItem(FEATURED_EDIT_STORAGE_KEY, JSON.stringify(config));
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
      saveStoredFeaturedEditConfig(data.config);
      return data.config;
    }
  } catch (e) {
    console.warn('fetchLiveFeaturedEditConfigFromUpstash error:', e);
  }
  return null;
}

export async function saveFeaturedEditConfigToUpstash(config) {
  const res = await fetch('/api/featured-edit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ config })
  });
  return await res.json();
}
