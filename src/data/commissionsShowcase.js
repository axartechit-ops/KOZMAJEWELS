// Default configuration & initial showcase items for "Recent Client Commissions Worldwide"
export const DEFAULT_COMMISSIONS_CONFIG = {
  isEnabled: true, // Master ON / OFF toggle for homepage
  eyebrow: 'LIVE ATELIER FEED · CONFIRMED ACQUISITIONS',
  title: 'Recent Client Commissions Worldwide',
  subtitle: 'Every KOZMAJEWELS piece is individually handcrafted to order in solid gold and platinum, accompanied by certified ethical diamonds. Discover the bespoke creations freshly crafted and dispatched to collectors across the globe.',
  stats: [
    { icon: '✦', text: '100% Conflict-Free Certified' },
    { icon: '✦', text: 'Direct Insured White-Glove Transit' },
    { icon: '✦', text: '100% Cash on Delivery (COD)' }
  ],
  items: [
    {
      id: 'comm-89412',
      orderId: 'AUR-2026-89412',
      customerName: 'Aarav Mehta',
      city: 'Mumbai',
      country: 'India',
      productName: 'The Solstice Round Solitaire',
      shape: 'round',
      metal: '18K Yellow Gold',
      carat: '2.00 Ct',
      size: 'US 6 (16.5mm)',
      priceInr: '₹1,85,000',
      priceUsd: '≈ $2,220 USD',
      image: '/images/ring-solitaire.jpg',
      status: 'In Atelier Crafting',
      engraving: 'A & S Forever',
      isActive: true,
      timeAgo: 'Just moments ago'
    },
    {
      id: 'comm-88742',
      orderId: 'AUR-2026-88742',
      customerName: 'Lady Genevieve',
      city: 'London',
      country: 'United Kingdom',
      productName: 'The Royal Vintage Emerald Solitaire',
      shape: 'emerald',
      metal: 'Platinum 950',
      carat: '2.50 Ct',
      size: 'US 6.5 (16.9mm)',
      priceInr: '₹2,65,000',
      priceUsd: '≈ $3,180 USD',
      image: '/images/ring-close.jpg',
      status: 'Quality Certified',
      engraving: 'Always & Always',
      isActive: true,
      timeAgo: '18 mins ago'
    },
    {
      id: 'comm-87920',
      orderId: 'AUR-2026-87920',
      customerName: 'Sophia Montgomery',
      city: 'New York',
      country: 'United States',
      productName: 'The Elysian Oval Solitaire',
      shape: 'oval',
      metal: '18K Rose Gold',
      carat: '2.20 Ct',
      size: 'US 7 (17.3mm)',
      priceInr: '₹2,10,000',
      priceUsd: '≈ $2,520 USD',
      image: '/images/ring-side.jpg',
      status: 'Insured Armored Transit',
      engraving: 'To Eternity',
      isActive: true,
      timeAgo: '42 mins ago'
    },
    {
      id: 'comm-86510',
      orderId: 'AUR-2026-86510',
      customerName: 'Claire Laurent',
      city: 'Paris',
      country: 'France',
      productName: 'The Luminary Pear Pavé Solitaire',
      shape: 'pear',
      metal: '18K White Gold',
      carat: '2.30 Ct',
      size: 'US 6.5 (16.9mm)',
      priceInr: '₹2,45,000',
      priceUsd: '≈ $2,940 USD',
      image: '/images/coll-rings.jpg',
      status: 'Quality Certified',
      engraving: 'Mon Amour',
      isActive: true,
      timeAgo: '1 hour ago'
    },
    {
      id: 'comm-85290',
      orderId: 'AUR-2026-85290',
      customerName: 'Zayed Al-Mansoor',
      city: 'Dubai',
      country: 'United Arab Emirates',
      productName: 'The Radiant Halo Crown Solitaire',
      shape: 'radiant',
      metal: 'Platinum 950',
      carat: '3.00 Ct',
      size: 'US 7.5 (17.7mm)',
      priceInr: '₹3,40,000',
      priceUsd: '≈ $4,080 USD',
      image: '/images/ring-floral.jpg',
      status: 'In Atelier Crafting',
      engraving: 'Everlasting Grace',
      isActive: true,
      timeAgo: '2 hours ago'
    },
    {
      id: 'comm-84180',
      orderId: 'AUR-2026-84180',
      customerName: 'Elena Rostova',
      city: 'Zurich',
      country: 'Switzerland',
      productName: 'The Cushion Vintage Milgrain Solitaire',
      shape: 'cushion',
      metal: '18K Solid Gold',
      carat: '2.40 Ct',
      size: 'US 6 (16.5mm)',
      priceInr: '₹2,28,000',
      priceUsd: '≈ $2,736 USD',
      image: '/images/ring-lifestyle.jpg',
      status: 'Insured Armored Transit',
      engraving: 'Forever United',
      isActive: true,
      timeAgo: '3 hours ago'
    }
  ]
};

const COMMISSIONS_STORAGE_KEY = 'kozmajewels_commissions_showcase_v1';

export function getStoredCommissionsConfig() {
  if (typeof window === 'undefined') return DEFAULT_COMMISSIONS_CONFIG;
  try {
    const raw = localStorage.getItem(COMMISSIONS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return {
          ...DEFAULT_COMMISSIONS_CONFIG,
          ...parsed,
          items: Array.isArray(parsed.items) && parsed.items.length > 0 ? parsed.items : DEFAULT_COMMISSIONS_CONFIG.items
        };
      }
    }
  } catch (e) {
    console.warn('getStoredCommissionsConfig error:', e);
  }
  return DEFAULT_COMMISSIONS_CONFIG;
}

export function saveStoredCommissionsConfig(config) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(COMMISSIONS_STORAGE_KEY, JSON.stringify(config));
    window.dispatchEvent(new Event('commissions_config_updated'));
  } catch (e) {
    console.warn('saveStoredCommissionsConfig error:', e);
  }
}

export async function fetchLiveCommissionsConfigFromUpstash() {
  try {
    const res = await fetch('/api/commissions-showcase');
    const data = await res.json();
    if (data.success && data.config) {
      saveStoredCommissionsConfig(data.config);
      return data.config;
    }
  } catch (e) {
    console.warn('fetchLiveCommissionsConfigFromUpstash error:', e);
  }
  return null;
}

export async function saveCommissionsConfigToUpstash(config) {
  const res = await fetch('/api/commissions-showcase', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ config })
  });
  return await res.json();
}
