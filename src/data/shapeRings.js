// Default curated rings catalog categorized by diamond shape
// Admin can add new rings, edit, and delete them with localStorage persistence.

export const INITIAL_SHAPE_RINGS = [
  // ROUND RINGS
  {
    id: 'ring-round-solstice',
    shape: 'round',
    name: 'The Solstice Round Solitaire',
    specs: '18K White Gold · 1.80 Ct · D/VVS1',
    category: 'RINGS',
    carat: '1.80 Ct',
    metal: '18K White Gold',
    setting: 'Four-Prong Cathedral',
    priceInr: '₹1,85,000',
    priceUsd: '≈ $2,220 USD',
    image: '/images/ring-solitaire.jpg',
    images: ['/images/ring-solitaire.jpg', '/images/ring-lifestyle.jpg', '/images/ring-close.jpg'],
    description: 'A brilliant round center diamond elevated in an iconic cathedral mount for pure 360-degree fire.',
    details: 'Masterfully set in solid 18K white gold. Features 58 precisely balanced facets that maximize total internal reflection and scintillation.'
  },
  {
    id: 'ring-round-floral',
    shape: 'round',
    name: 'The Floral Petal Cluster Ring',
    specs: '18K Yellow Gold · 1.50 Ct · E/VS1',
    category: 'RINGS',
    carat: '1.50 Ct',
    metal: '18K Yellow Gold',
    setting: 'Floral Cluster',
    priceInr: '₹1,45,000',
    priceUsd: '≈ $1,740 USD',
    image: '/images/ring-floral.jpg',
    images: ['/images/ring-floral.jpg', '/images/ring-close.jpg', '/images/ring-side.jpg'],
    description: 'Delicate floral geometry blooming with round brilliant diamonds in warm solid 18K gold.',
    details: 'Hand-sculpted petals securely holding radiant round diamonds, finished with micro-bead prongs and a polished comfort band.'
  },
  {
    id: 'ring-round-crown',
    shape: 'round',
    name: 'The KOZMAJEWELS Crown Six-Prong Ring',
    specs: 'Platinum 950 · 2.20 Ct · E/VVS2',
    category: 'RINGS',
    carat: '2.20 Ct',
    metal: 'Platinum',
    setting: 'Six-Prong Crown',
    priceInr: '₹2,40,000',
    priceUsd: '≈ $2,880 USD',
    image: '/images/ring-lifestyle.jpg',
    images: ['/images/ring-lifestyle.jpg', '/images/ring-close.jpg', '/images/coll-rings.jpg'],
    description: 'A regal high-profile six-prong solitaire designed to showcase maximum diamond brilliance.',
    details: 'Forged in pure hypoallergenic Platinum 950. The six rounded needle prongs hold an exceptional certified round diamond.'
  },

  // OVAL RINGS
  {
    id: 'ring-oval-elysian',
    shape: 'oval',
    name: 'The Elysian Oval Solitaire',
    specs: '18K Yellow Gold · 2.00 Ct · E/VVS1',
    category: 'RINGS',
    carat: '2.00 Ct',
    metal: '18K Yellow Gold',
    setting: 'Classic Solitaire',
    priceInr: '₹1,95,000',
    priceUsd: '≈ $2,340 USD',
    image: '/images/ring-close.jpg',
    images: ['/images/ring-close.jpg', '/images/ring-solitaire.jpg', '/images/ring-lifestyle.jpg'],
    description: 'A commanding elongated oval cut diamond held in delicate yellow gold claw prongs.',
    details: 'Elongated 1.42 ratio oval cut diamond that effortlessly slenderizes the finger while delivering fiery dispersion.'
  },
  {
    id: 'ring-oval-seraphina',
    shape: 'oval',
    name: 'The Seraphina Hidden Halo Oval',
    specs: '18K White Gold · 1.80 Ct · F/VS1',
    category: 'RINGS',
    carat: '1.80 Ct',
    metal: '18K White Gold',
    setting: 'Hidden Halo',
    priceInr: '₹1,80,000',
    priceUsd: '≈ $2,160 USD',
    image: '/images/coll-rings.jpg',
    images: ['/images/coll-rings.jpg', '/images/ring-side.jpg', '/images/ring-lifestyle.jpg'],
    description: 'Understated brilliance with a secret micro-pavé diamond halo glowing beneath the center oval stone.',
    details: 'Features a secret ring of 16 micro-cut round diamonds encircling the oval gallery, visible only from profile view.'
  },
  {
    id: 'ring-oval-astrid',
    shape: 'oval',
    name: 'The Astrid Trilogy Oval & Pear Ring',
    specs: '18K Rose Gold · 2.30 Ct · D/VVS2',
    category: 'RINGS',
    carat: '2.30 Ct',
    metal: '18K Rose Gold',
    setting: 'Three-Stone Trilogy',
    priceInr: '₹2,60,000',
    priceUsd: '≈ $3,120 USD',
    image: '/images/ring-side.jpg',
    images: ['/images/ring-side.jpg', '/images/ring-solitaire.jpg', '/images/ring-close.jpg'],
    description: 'A central oval diamond flanked by tapered pear diamond wings symbolizing past, present, and future.',
    details: 'Handcrafted in warm 18K rose gold with harmonious proportions that accentuate the oval stone’s graceful curvature.'
  },

  // EMERALD RINGS
  {
    id: 'ring-emerald-vintage-floral',
    shape: 'emerald',
    name: 'Emerald Cut Vintage Engraved Floral Diamond Ring',
    subtitle: 'Engraved Floral Gold Band with Pavé Accents',
    sku: 'CDR516',
    specs: '18K Yellow Gold · 2.00 Ct · E/VVS1',
    category: 'RINGS',
    carat: '2.00 Ct',
    metal: '18K Yellow Gold',
    setting: 'Four-Prong Floral Engraved Band with Pavé',
    priceInr: '₹1,98,000',
    priceUsd: '≈ $2,380 USD',
    comparePriceInr: '₹2,47,500',
    comparePriceUsd: '$2,975 USD',
    discount: '20% OFF',
    handle: 'emerald-cut-lab-grown-diamond-engagement-ring-engraved-floral-gold-band-with-pave-accents-vintage-inspired-bridal-ring',
    image: '/images/claire-emerald-1.webp',
    images: [
      '/images/claire-emerald-1.webp',
      '/images/claire-emerald-2.webp',
      '/images/claire-emerald-3.webp',
      '/images/claire-emerald-4.webp',
      '/images/claire-emerald-5.webp',
      '/images/claire-emerald-6.webp'
    ],
    video: '/videos/emerald-vintage-floral.mp4',
    description: 'Featuring a breathtaking emerald-cut lab-grown diamond held in a secure four-prong mount with an intricately hand-engraved botanical floral band and glistening micro-pavé accents.',
    details: 'Handcrafted in your choice of 925 silver, 10K–18K solid gold, or Platinum 950. Art Deco inspired step faceting generates hypnotic hall-of-mirrors brilliance paired with romantic antique milgrain detailing.',
    diamondDetails: {
      stone: 'Certified Lab-Grown Diamond',
      shape: 'Emerald Cut',
      color: 'E - F (Colorless)',
      clarity: 'VS1 - VVS1',
      cut: 'Excellent / Ideal',
      sideStones: 'Round Brilliant Micro-Pavé (~0.35 CTW)',
      certification: 'IGI / Atelier Certificate of Authenticity'
    },
    bandDetails: {
      width: '1.8mm – 2.0mm Tapered',
      profile: 'Hand-Engraved Floral Motif with Antique Milgrain',
      setting: '4-Corner Claw Prongs',
      fit: 'Ergonomic Comfort Fit'
    }
  },
  {
    id: 'ring-emerald-palais',
    shape: 'emerald',
    name: 'The Palais Emerald Step Ring',
    specs: '18K Yellow Gold · 2.50 Ct · D/VVS1',
    category: 'RINGS',
    carat: '2.50 Ct',
    metal: '18K Yellow Gold',
    setting: 'Four-Claw Solitaire',
    priceInr: '₹2,10,000',
    priceUsd: '≈ $2,520 USD',
    image: '/images/ring-solitaire.jpg',
    images: ['/images/ring-solitaire.jpg', '/images/ring-side.jpg'],
    description: 'Clean architectural lines and hypnotic hall-of-mirrors step faceting in solid 18K gold.',
    details: 'Showcases pure optical clarity with rectangular stepped facets and cropped safety corners, favored by modern royal icons.'
  },
  {
    id: 'ring-emerald-artdeco',
    shape: 'emerald',
    name: 'The Art Deco Bezel Emerald Ring',
    specs: 'Platinum 950 · 2.00 Ct · E/VS1',
    category: 'RINGS',
    carat: '2.00 Ct',
    metal: 'Platinum',
    setting: 'Art Deco Full Bezel',
    priceInr: '₹2,25,000',
    priceUsd: '≈ $2,700 USD',
    image: '/images/ring-close.jpg',
    images: ['/images/ring-close.jpg', '/images/coll-rings.jpg'],
    description: 'A low-profile full bezel frame in platinum celebrating vintage 1920s geometric design.',
    details: 'The flush bezel setting secures the step-cut emerald diamond seamlessly for everyday luxury and snag-free wear.'
  },

  // PEAR RINGS
  {
    id: 'ring-pear-kozmajewels',
    shape: 'pear',
    name: 'The KOZMAJEWELS Teardrop Pear Solitaire',
    specs: '18K Rose Gold · 1.90 Ct · E/VVS2',
    category: 'RINGS',
    carat: '1.90 Ct',
    metal: '18K Rose Gold',
    setting: 'V-Cap Prongs',
    priceInr: '₹1,88,000',
    priceUsd: '≈ $2,256 USD',
    image: '/images/ring-side.jpg',
    images: ['/images/ring-side.jpg', '/images/ring-lifestyle.jpg'],
    description: 'An elegant teardrop pear diamond cradled with a protective V-prong at the tapered apex.',
    details: 'Combines the dazzling scintillation of a round brilliant with an elongated teardrop point that flatters the finger.'
  },
  {
    id: 'ring-pear-celeste',
    shape: 'pear',
    name: 'The Celeste Pear Halo Ring',
    specs: '18K White Gold · 2.10 Ct · D/VS1',
    category: 'RINGS',
    carat: '2.10 Ct',
    metal: '18K White Gold',
    setting: 'Micro-Pavé Halo',
    priceInr: '₹2,15,000',
    priceUsd: '≈ $2,580 USD',
    image: '/images/ring-floral.jpg',
    images: ['/images/ring-floral.jpg', '/images/ring-close.jpg'],
    description: 'A fiery pear cut stone surrounded by a delicate rim of hand-set micro-pavé diamonds.',
    details: 'Increases the perceived face-up size of the pear stone by 30% while creating a radiant frame of uninterrupted shimmer.'
  },

  // PRINCESS RINGS
  {
    id: 'ring-princess-royal',
    shape: 'princess',
    name: 'The Royal Princess Solitaire',
    specs: '18K White Gold · 1.80 Ct · F/VVS2',
    category: 'RINGS',
    carat: '1.80 Ct',
    metal: '18K White Gold',
    setting: 'V-Corner Claws',
    priceInr: '₹1,75,000',
    priceUsd: '≈ $2,100 USD',
    image: '/images/coll-rings.jpg',
    images: ['/images/coll-rings.jpg', '/images/ring-close.jpg'],
    description: 'Crisp square geometry with vibrant inverted-pyramid faceting and protective corner v-prongs.',
    details: 'Crafted with precision right-angles and high-intensity chevron facets that refract rainbow-colored flashes.'
  },
  {
    id: 'ring-princess-channel',
    shape: 'princess',
    name: 'The Chevron Channel Princess Ring',
    specs: '18K Yellow Gold · 2.00 Ct · E/VS1',
    category: 'RINGS',
    carat: '2.00 Ct',
    metal: '18K Yellow Gold',
    setting: 'Channel Set Shoulders',
    priceInr: '₹2,05,000',
    priceUsd: '≈ $2,460 USD',
    image: '/images/ring-lifestyle.jpg',
    images: ['/images/ring-lifestyle.jpg', '/images/ring-solitaire.jpg'],
    description: 'A prominent square princess center stone complemented by seamless channel-set shoulder diamonds.',
    details: 'Solid 18K yellow gold band with recessed princess side stones creating a smooth, modern architectural silhouette.'
  },

  // RADIANT RINGS
  {
    id: 'ring-radiant-lumina',
    shape: 'radiant',
    name: 'The Lumina Crushed-Ice Radiant Ring',
    specs: '18K Yellow Gold · 2.20 Ct · D/VVS1',
    category: 'RINGS',
    carat: '2.20 Ct',
    metal: '18K Yellow Gold',
    setting: 'Corner Double Claws',
    priceInr: '₹2,15,000',
    priceUsd: '≈ $2,580 USD',
    image: '/images/ring-solitaire.jpg',
    images: ['/images/ring-solitaire.jpg', '/images/ring-lifestyle.jpg'],
    description: 'Cropped rectangular emerald outline supercharged with 70 brilliant facets for high-intensity fire.',
    details: 'Engineered for exceptional optical brilliance with crushed-ice scintillation that sparkles vividly in any ambient lighting.'
  },
  {
    id: 'ring-radiant-pave',
    shape: 'radiant',
    name: 'The Pavé Collar Radiant Ring',
    specs: '18K White Gold · 2.50 Ct · E/VS1',
    category: 'RINGS',
    carat: '2.50 Ct',
    metal: '18K White Gold',
    setting: 'Pavé Collar Solitaire',
    priceInr: '₹2,55,000',
    priceUsd: '≈ $3,060 USD',
    image: '/images/ring-close.jpg',
    images: ['/images/ring-close.jpg', '/images/coll-rings.jpg'],
    description: 'A magnificent 2.50 Ct radiant diamond resting above a pavé diamond collar band.',
    details: 'Features French pavé diamond detailing on a delicate 1.8mm comfort-fit solid white gold band.'
  },

  // CUSHION RINGS
  {
    id: 'ring-cushion-vintage',
    shape: 'cushion',
    name: 'The Vintage Romance Cushion Ring',
    specs: '18K Rose Gold · 2.00 Ct · E/VS1',
    category: 'RINGS',
    carat: '2.00 Ct',
    metal: '18K Rose Gold',
    setting: 'Double Claw Solitaire',
    priceInr: '₹1,98,000',
    priceUsd: '≈ $2,376 USD',
    image: '/images/ring-side.jpg',
    images: ['/images/ring-side.jpg', '/images/ring-floral.jpg'],
    description: 'Pillow-soft curved edges and antique brilliance set in romantic warm rose gold.',
    details: 'Inspired by 19th century heirloom jewellery with rounded corners and high crown dispersion.'
  },

  // MARQUISE RINGS
  {
    id: 'ring-marquise-empress',
    shape: 'marquise',
    name: 'The Empress Marquise Navette Ring',
    specs: '18K Yellow Gold · 1.95 Ct · D/VVS2',
    category: 'RINGS',
    carat: '1.95 Ct',
    metal: '18K Yellow Gold',
    setting: 'Six-Prong Navette',
    priceInr: '₹1,92,000',
    priceUsd: '≈ $2,304 USD',
    image: '/images/ring-lifestyle.jpg',
    images: ['/images/ring-lifestyle.jpg', '/images/ring-close.jpg'],
    description: 'Dramatic elongated eye silhouette offering the largest face-up finger coverage per carat.',
    details: 'Equipped with protective chevron tips at both pointed ends to safeguard the diamond’s corners.'
  },

  // ASSCHER RINGS
  {
    id: 'ring-asscher-heritage',
    shape: 'asscher',
    name: 'The Windmill Heritage Asscher Ring',
    specs: 'Platinum 950 · 2.20 Ct · D/VVS1',
    category: 'RINGS',
    carat: '2.20 Ct',
    metal: 'Platinum',
    setting: 'Art Deco Corner Claws',
    priceInr: '₹2,30,000',
    priceUsd: '≈ $2,760 USD',
    image: '/images/ring-close.jpg',
    images: ['/images/ring-close.jpg', '/images/ring-solitaire.jpg'],
    description: 'Deep square step facets drawing the gaze inward into a hypnotic windmill pattern.',
    details: 'An authentic tribute to the 1902 Amsterdam patent, crafted in solid high-density platinum.'
  },

  // HEART RINGS
  {
    id: 'ring-heart-amore',
    shape: 'heart',
    name: 'The Amore Heart Solitaire Ring',
    specs: '18K Rose Gold · 1.70 Ct · E/VS1',
    category: 'RINGS',
    carat: '1.70 Ct',
    metal: '18K Rose Gold',
    setting: 'Three-Prong Heart Mount',
    priceInr: '₹1,85,000',
    priceUsd: '≈ $2,220 USD',
    image: '/images/ring-floral.jpg',
    images: ['/images/ring-floral.jpg', '/images/ring-lifestyle.jpg'],
    description: 'A bespoke hand-cut heart shaped diamond symbolizing eternal affection and devotion.',
    details: 'Masterfully faceted with a balanced cleft and graceful lobes, mounted in warm 18K rose gold.'
  },

  // BAGUETTE RINGS
  {
    id: 'ring-baguette-horizon',
    shape: 'baguette',
    name: 'The Horizon Baguette Eternity Band',
    specs: '18K Yellow Gold · 1.50 Ct · F/VS1',
    category: 'RINGS',
    carat: '1.50 Ct',
    metal: '18K Yellow Gold',
    setting: 'Channel Set Eternity',
    priceInr: '₹1,35,000',
    priceUsd: '≈ $1,620 USD',
    image: '/images/coll-rings.jpg',
    images: ['/images/coll-rings.jpg', '/images/ring-side.jpg'],
    description: 'Sleek architectural step-cut baguettes aligned edge-to-edge in a seamless gold channel.',
    details: 'Pure linear geometry with mirror-like optical reflections, ideal as a standalone statement or wedding ring.'
  },

  // ELONGATED CUSHION RINGS
  {
    id: 'ring-elongated-whisper',
    shape: 'elongatedcushion',
    name: 'The Whisper Elongated Cushion Ring',
    specs: '18K White Gold · 2.30 Ct · D/VVS2',
    category: 'RINGS',
    carat: '2.30 Ct',
    metal: '18K White Gold',
    setting: 'Four-Claw Cathedral',
    priceInr: '₹2,28,000',
    priceUsd: '≈ $2,736 USD',
    image: '/images/ring-solitaire.jpg',
    images: ['/images/ring-solitaire.jpg', '/images/ring-close.jpg'],
    description: 'Elongated pillow silhouette delivering flattering finger proportions with vintage fire.',
    details: 'A contemporary 1.25 ratio elongated cushion cut diamond resting upon a whisper-thin cathedral band.'
  }
];

const STORAGE_KEY = 'KOZMAJEWELS_shape_rings_v1';

export function getStoredShapeRings() {
  if (typeof window === 'undefined') return INITIAL_SHAPE_RINGS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_SHAPE_RINGS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_SHAPE_RINGS;

    // Merge in new curated rings (e.g. ring-emerald-vintage-floral) if missing from old cache
    const merged = [...parsed];
    INITIAL_SHAPE_RINGS.forEach((initRing) => {
      const idx = merged.findIndex((r) => r.id === initRing.id);
      if (idx === -1) {
        merged.push(initRing);
      } else {
        // Only set video if the initial curated ring actually defined a video
        if (initRing.video && !merged[idx].video) {
          merged[idx] = { ...merged[idx], video: initRing.video };
        } else if (
          merged[idx].video === '/videos/emerald-vintage-floral.mp4' &&
          initRing.id !== 'ring-emerald-vintage-floral' &&
          !merged[idx].isCustomVideo
        ) {
          // Clean up legacy bug that erroneously defaulted emerald video to other rings
          const cleaned = { ...merged[idx] };
          delete cleaned.video;
          merged[idx] = cleaned;
        }

        if (!merged[idx].handle && initRing.handle) {
          merged[idx].handle = initRing.handle;
        }
      }
    });
    return merged;
  } catch (e) {
    console.error('Error reading stored shape rings:', e);
    return INITIAL_SHAPE_RINGS;
  }
}

export function saveStoredShapeRings(rings) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(rings));
    // Asynchronously synchronize with Upstash Redis database
    fetch('/api/rings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rings })
    }).catch((err) => {
      console.warn('Background sync to Upstash Redis failed:', err);
    });
  } catch (e) {
    console.error('Error saving stored shape rings:', e);
  }
}

export async function fetchLiveRingsFromUpstash() {
  if (typeof window === 'undefined') return INITIAL_SHAPE_RINGS;
  try {
    const res = await fetch('/api/rings', { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch from Upstash Redis');
    const data = await res.json();
    if (data.success && Array.isArray(data.rings) && data.rings.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data.rings));
      return data.rings;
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
    // Generate clean prefix based on brand/name
    prefix = `AUR-${sCode}`;
  }

  const parts = [prefix, metalCode, caratCode];
  if (sizeCode) parts.push(sizeCode);
  return parts.join('-');
}


