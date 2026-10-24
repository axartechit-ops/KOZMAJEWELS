// Seed / Default curated slides for the Hero Banner Slider
export const INITIAL_HERO_SLIDES = [
  {
    id: 'slide-hero-1',
    eyebrow: 'AN EXPRESSION OF FOREVER',
    title: 'Jewellery, Designed to Tell a Story.',
    subtitle: 'Handcrafted, timeless jewellery to honour every chapter worth remembering with ethically sourced diamonds and solid recycled gold.',
    badge: 'ATELIER SIGNATURE',
    isAd: false,
    adTag: '',
    discount: '',
    imageUrl: '/images/hero.jpg',
    primaryButtonText: 'EXPLORE RINGS',
    primaryButtonLink: '#the-edit',
    secondaryButtonText: 'SHOP BY SHAPE',
    secondaryButtonLink: '#shop-by-shape',
    isActive: true,
    order: 1
  },
  {
    id: 'slide-hero-2',
    eyebrow: 'SEASONAL ATELIER PRIVILEGE',
    title: 'The Solitaire & Bridal Exhibition',
    subtitle: 'Enjoy complimentary diamond laser inscription, custom fit band sizing, and lifetime atelier maintenance on all high-carat solitaire acquisitions.',
    badge: 'FEATURED AD / PROMO',
    isAd: true,
    adTag: 'Exclusive Campaign',
    discount: 'Complimentary Bespoke Inscription & Polish',
    imageUrl: '/images/coll-bridal.jpg',
    primaryButtonText: 'INQUIRE PRIVILEGE',
    primaryButtonLink: '#inquire',
    secondaryButtonText: 'EXPLORE BRIDAL',
    secondaryButtonLink: '#the-edit',
    isActive: true,
    order: 2
  },
  {
    id: 'slide-hero-3',
    eyebrow: 'MASTER CUT SILHOUETTES',
    title: 'Radiance in Every Facet.',
    subtitle: 'Explore our master-cut diamond collection spanning Emerald, Oval, Radiant, and Pear cuts set in handcrafted 18K gold and platinum.',
    badge: 'NEW COLLECTION 2026',
    isAd: false,
    adTag: '',
    discount: '',
    imageUrl: '/images/ring-lifestyle.jpg',
    primaryButtonText: 'SHOP BY SHAPE',
    primaryButtonLink: '#shop-by-shape',
    secondaryButtonText: 'COMMISSION BESPOKE',
    secondaryButtonLink: '#inquire',
    isActive: true,
    order: 3
  },
  {
    id: 'slide-hero-4',
    eyebrow: 'THE ART OF BESPOKE',
    title: 'Sculpted by Hand, Crafted for Eternity.',
    subtitle: 'Collaborate one-on-one with our master jewellers to bring your bespoke vision to life with rare certified diamonds.',
    badge: 'CUSTOM COMMISSIONS',
    isAd: true,
    adTag: 'Bespoke Atelier Ad',
    discount: 'Direct Artisan Pricing · Zero Markups',
    imageUrl: '/images/craft.jpg',
    primaryButtonText: 'START YOUR DESIGN',
    primaryButtonLink: '#inquire',
    secondaryButtonText: 'DISCOVER CRAFT',
    secondaryButtonLink: '#craftsmanship',
    isActive: true,
    order: 4
  }
];

const LOCAL_STORAGE_KEY = 'KOZMAJEWELS_hero_slides_v1';

export function getStoredHeroSlides() {
  if (typeof window === 'undefined') return INITIAL_HERO_SLIDES;
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return INITIAL_HERO_SLIDES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_HERO_SLIDES;
  } catch (err) {
    console.warn('Failed to parse hero slides from localStorage:', err);
    return INITIAL_HERO_SLIDES;
  }
}

export function saveStoredHeroSlides(slides) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(slides));
    window.dispatchEvent(new Event('hero_slides_updated'));
  } catch (err) {
    console.warn('Failed to save hero slides to localStorage:', err);
  }
}

export async function fetchLiveHeroSlidesFromUpstash() {
  try {
    const res = await fetch('/api/hero-slides', { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP error ${res.status}`);
    const data = await res.json();
    if (data.success && Array.isArray(data.slides) && data.slides.length > 0) {
      saveStoredHeroSlides(data.slides);
      return data.slides;
    }
  } catch (err) {
    console.warn('Failed to fetch hero slides from Upstash Redis, using local fallback:', err);
  }
  return getStoredHeroSlides();
}

