'use client';

import { useState } from 'react';
import Image from 'next/image';
import styles from './ShopByShape.module.css';

export const DIAMOND_SHAPES = [
  {
    id: 'round',
    name: 'Round',
    subtitle: 'Brilliant Cut',
    d: 'A timeless classic with maximum sparkle, the most loved shape for engagement rings.',
    img: '/images/shapes/round.webp',
    labUrl: '/collections/engagement-rings-lab-grown-diamonds-round',
    moiUrl: '/collections/engagement-rings-moissanite-diamonds-round',
    ratio: '1.00 : 1.00',
    facets: '57–58 Facets',
    brilliance: 'Maximum Scintillation',
    settings: 'Classic Solitaire, Four-Prong Cathedral, Pavé Band',
    tagline: 'The undisputed classic with unmatched light dispersion, mathematical symmetry, and intense fire.',
    description: 'A timeless classic with maximum sparkle, the most loved shape for engagement rings.'
  },
  {
    id: 'oval',
    name: 'Oval',
    subtitle: 'Elongated Brilliant',
    d: 'Elongated and graceful, it makes the stone look bigger and the finger look slimmer.',
    img: '/images/shapes/oval.webp',
    labUrl: '/collections/engagement-rings-lab-grown-diamonds-oval',
    moiUrl: '/collections/engagement-rings-moissanite-diamonds-oval',
    ratio: '1.35 – 1.50',
    facets: '56–58 Facets',
    brilliance: 'High Fiery Sparkle',
    settings: 'Solitaire, Hidden Halo, East-West Mount',
    tagline: 'A modern icon celebrated for its graceful, finger-slenderizing silhouette and intense fire.',
    description: 'Elongated and graceful, it makes the stone look bigger and the finger look slimmer.'
  },
  {
    id: 'emerald',
    name: 'Emerald',
    subtitle: 'Step Cut',
    d: 'Clean step-cut facets and a long, elegant outline for a refined look.',
    img: '/images/shapes/emerald.webp',
    labUrl: '/collections/engagement-rings-lab-grown-diamonds-emerald',
    moiUrl: '/collections/engagement-rings-moissanite-diamonds-emerald',
    ratio: '1.30 – 1.55',
    facets: '57 Step Facets',
    brilliance: 'Hall-of-Mirrors Luster',
    settings: 'Art Deco Bezel, Three-Stone Tapered Baguettes',
    tagline: 'Architectural geometry and quiet luxury defined by open, hypnotic step-cut facets.',
    description: 'Clean step-cut facets and a long, elegant outline for a refined look.'
  },
  {
    id: 'pear',
    name: 'Pear',
    subtitle: 'Teardrop Cut',
    d: 'A soft teardrop that blends round brilliance with a sleek, modern point.',
    img: '/images/shapes/pear.webp',
    labUrl: '/collections/engagement-rings-lab-grown-diamonds-pear',
    moiUrl: '/collections/engagement-rings-moissanite-diamonds-pear',
    ratio: '1.45 – 1.70',
    facets: '58 Facets',
    brilliance: 'Dazzling Scintillation',
    settings: 'V-Prong Cathedral, Halo, Asymmetrical Accent',
    tagline: 'A romantic silhouette merging round brilliance with a delicately tapered apex.',
    description: 'A soft teardrop that blends round brilliance with a sleek, modern point.'
  },
  {
    id: 'princess',
    name: 'Princess',
    subtitle: 'Square Brilliant',
    d: 'Square, crisp and brilliant, a modern choice with sharp style.',
    img: '/images/shapes/princess.webp',
    labUrl: '/collections/engagement-rings-lab-grown-diamonds-princess',
    moiUrl: '/collections/engagement-rings-moissanite-diamonds-princess',
    ratio: '1.00 – 1.05',
    facets: '49–76 Facets',
    brilliance: 'Radiant Prismatic Glow',
    settings: 'V-Cap Prongs, Channel Band, Split Shank',
    tagline: 'Clean square architectural lines illuminated by vibrant inverted-pyramid faceting.',
    description: 'Square, crisp and brilliant, a modern choice with sharp style.'
  },
  {
    id: 'cushion',
    name: 'Cushion',
    subtitle: 'Pillow Cut',
    d: 'Soft rounded corners and a romantic, vintage-inspired glow.',
    img: '/images/shapes/cushion.webp',
    labUrl: '/collections/engagement-rings-lab-grown-diamonds-cushion',
    moiUrl: '/collections/engagement-rings-moissanite-diamonds-cushion',
    ratio: '1.00 – 1.10',
    facets: '58 Facets',
    brilliance: 'Romantic Dispersion',
    settings: 'Vintage Halo, Double Claw Solitaire, Milgrain',
    tagline: 'Antique charm with pillow-soft rounded corners and luminous vintage glow.',
    description: 'Soft rounded corners and a romantic, vintage-inspired glow.'
  },
  {
    id: 'radiant',
    name: 'Radiant',
    subtitle: 'Brilliant Step Mix',
    d: 'Trimmed corners with bold brilliance, sparkle with structure.',
    img: '/images/shapes/radiant.webp',
    labUrl: '/collections/engagement-rings-lab-grown-diamonds-radiant',
    moiUrl: '/collections/engagement-rings-moissanite-diamonds-radiant',
    ratio: '1.20 – 1.35',
    facets: '70 Facets',
    brilliance: 'Intense Crushed-Ice Sparkle',
    settings: 'Four-Claw Solitaire, Micro-Pavé, Hidden Collar',
    tagline: 'The cropped emerald outline supercharged with 70 dazzling brilliant-cut facets.',
    description: 'Trimmed corners with bold brilliance, sparkle with structure.'
  },
  {
    id: 'asscher',
    name: 'Asscher',
    subtitle: 'Square Step Cut',
    d: 'A square step cut with an Art Deco, hall-of-mirrors effect.',
    img: '/images/shapes/asscher.png',
    labUrl: '/collections/engagement-rings-lab-grown-diamonds-asscher',
    moiUrl: '/collections/engagement-rings-moissanite-diamonds-asscher',
    ratio: '1.00 – 1.03',
    facets: '58–74 Step Facets',
    brilliance: 'Deep Windmill Reflections',
    settings: 'Vintage Art Deco Mount, Corner Claws',
    tagline: 'Octagonal square cut with pronounced cropped corners and hypnotic windmill reflections.',
    description: 'A square step cut with an Art Deco, hall-of-mirrors effect.'
  },
  {
    id: 'marquise',
    name: 'Marquise',
    subtitle: 'Navette Cut',
    d: 'A long, pointed shape that maximises size and makes a bold statement.',
    img: '/images/shapes/marquise.webp',
    labUrl: '/collections/engagement-rings-lab-grown-diamonds-marquise',
    moiUrl: '/collections/engagement-rings-moissanite-diamonds-marquise',
    ratio: '1.75 – 2.15',
    facets: '58 Facets',
    brilliance: 'Elongated Fire',
    settings: 'V-End Tip Prongs, Chevron Accent, East-West',
    tagline: 'A royal eye silhouette offering the largest surface area per carat of any diamond cut.',
    description: 'A long, pointed shape that maximises size and makes a bold statement.'
  },
  {
    id: 'heart',
    name: 'Heart',
    subtitle: 'Modified Brilliant',
    d: 'The ultimate symbol of love, cut for sparkle and meaning.',
    img: '/images/shapes/heart.webp',
    labUrl: '/collections/engagement-rings-lab-grown-diamonds-heart',
    moiUrl: '/collections/engagement-rings-moissanite-diamonds-heart',
    ratio: '0.90 – 1.10',
    facets: '56–59 Facets',
    brilliance: 'Scintillating Fire',
    settings: 'Three-Prong Bezel, Delicate Pavé, Pendant Mount',
    tagline: 'The ultimate emblem of affection, requiring masterful gem-cutting symmetry.',
    description: 'The ultimate symbol of love, cut for sparkle and meaning.'
  },
  {
    id: 'antiquecut',
    name: 'Antique Cut',
    subtitle: 'Lozenge & Old-World Cut',
    d: 'Old-world facets with a soft, candle-lit sparkle full of character.',
    img: '/images/shapes/antiquecut.webp',
    labUrl: '/collections/engagement-rings-lab-grown-diamonds-antique-cut',
    moiUrl: '/collections/engagement-rings-moissanite-diamonds-antique-cut',
    ratio: '1.20 – 1.40',
    facets: 'Historic Faceting',
    brilliance: 'Warm Romance',
    settings: 'Heirloom Bezel, Milgrain Filigree, Victorian Claw',
    tagline: 'Distinctive vintage lozenge outline reminiscent of 19th-century royal commission jewelry.',
    description: 'Old-world facets with a soft, candle-lit sparkle full of character.'
  },
  {
    id: 'elongatedcushion',
    name: 'Elongated Cushion',
    subtitle: 'Modified Cushion',
    d: 'A cushion stretched long for a graceful, modern silhouette.',
    img: '/images/shapes/elongatedcushion.png',
    labUrl: '/collections/engagement-rings-lab-grown-diamonds-elongated-cushion',
    moiUrl: '/collections/engagement-rings-moissanite-diamonds-elongated-cushion',
    ratio: '1.15 – 1.30',
    facets: '58–66 Facets',
    brilliance: 'Crushed Ice Radiance',
    settings: 'Whisper Thin Solitaire, Hidden Halo, Double Claw',
    tagline: 'Combines the softness of a pillow cut with finger-lengthening proportions.',
    description: 'A cushion stretched long for a graceful, modern silhouette.'
  },
  {
    id: 'baguette',
    name: 'Baguette',
    subtitle: 'Linear Step Cut',
    d: 'Long rectangular step cut with a calm, mirror-like shine.',
    img: '/images/shapes/baguette.png?v=2',
    labUrl: '/collections/baguette-lab-grown-diamonds-engagement-rings',
    moiUrl: '/collections/engagement-rings-moissanite-diamonds-baugatte',
    ratio: '1.50 – 2.50',
    facets: '14 Step Facets',
    brilliance: 'Pure Mirror Reflection',
    settings: 'Channel Set Eternity, Side Accents, Bar Mount',
    tagline: 'Sleek architectural lines favored for tailored bands and bespoke side stones.',
    description: 'Long rectangular step cut with a calm, mirror-like shine.'
  }
];

export default function ShopByShape({
  onOpenInquire,
  onSelectShapeFilter,
  allRings = [],
  onOpenShapeRings
}) {
  const [stone, setStone] = useState('lab'); // 'lab' = Lab-Grown Diamond, 'moi' = Moissanite
  const [activeShapeId, setActiveShapeId] = useState('round');

  const currentShape = DIAMOND_SHAPES.find((s) => s.id === activeShapeId) || DIAMOND_SHAPES[0];

  const handleSelectShape = (shape) => {
    setActiveShapeId(shape.id);
    if (onSelectShapeFilter) {
      onSelectShapeFilter(shape);
    }
  };

  const handleShapeClick = (shape) => {
    setActiveShapeId(shape.id);
    if (onOpenShapeRings) {
      onOpenShapeRings(shape);
    } else if (onSelectShapeFilter) {
      onSelectShapeFilter(shape);
    }
  };

  const handleExploreClick = () => {
    if (onOpenShapeRings) {
      onOpenShapeRings(currentShape);
    } else {
      const el = document.getElementById(stone === 'lab' ? 'lab-grown-rings' : 'moissanite-rings') || document.getElementById('the-edit');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="shop-by-shape" className={styles.section} aria-label="Shop Ring by Shape">
      <div className={styles.cdx} data-cdx>
        {/* LEFT COLUMN: TITLE, TABS & SHOWCASE CARD */}
        <div>
          <p className={styles.cdx__e}>Explore by diamond shape</p>
          <h2 className={styles.cdx__h}>Shop Ring by Shape</h2>

          {/* STONE TOGGLE PILLS */}
          <div className={styles.cdx__tabs} role="tablist" aria-label="Stone Type Selection">
            <button
              type="button"
              role="tab"
              aria-selected={stone === 'lab'}
              className={`${styles.cdx__tab} ${stone === 'lab' ? styles.isOn : ''}`}
              onClick={() => setStone('lab')}
            >
              Lab-Grown Diamond
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={stone === 'moi'}
              className={`${styles.cdx__tab} ${stone === 'moi' ? styles.isOn : ''}`}
              onClick={() => setStone('moi')}
            >
              Moissanite
            </button>
          </div>

          {/* ACTIVE SHAPE SHOWCASE CARD */}
          <div className={styles.cdx__card}>
            <div className={styles.cdx__pic}>
              <img
                src={currentShape.img}
                alt={currentShape.name}
                width={150}
                height={150}
              />
            </div>
            <div className={styles.cdx__cardBody}>
              <span className={styles.cdx__ln}></span>
              <h3 className={styles.cdx__t}>
                {currentShape.name} {stone === 'lab' ? 'Lab Grown Diamond Rings' : 'Moissanite Rings'}
              </h3>
              <p className={styles.cdx__d}>{currentShape.d}</p>
              <button
                type="button"
                className={styles.cdx__btn}
                onClick={handleExploreClick}
                aria-label={`Explore ${currentShape.name} Rings`}
              >
                Explore {currentShape.name} Rings &rarr;
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: ARCH SHAPE BUTTONS GRID */}
        <div className={styles.cdx__grid} role="list" aria-label="Diamond Shapes">
          {DIAMOND_SHAPES.map((shape) => {
            const isActive = shape.id === activeShapeId;
            return (
              <button
                key={shape.id}
                type="button"
                role="listitem"
                aria-label={`Select ${shape.name} Cut`}
                className={`${styles.cdx__s} ${isActive ? styles.isOn : ''}`}
                onMouseEnter={() => handleSelectShape(shape)}
                onClick={() => handleShapeClick(shape)}
              >
                <img
                  src={shape.img}
                  alt={shape.name}
                  width={58}
                  height={58}
                  loading="lazy"
                />
                <span>{shape.name}</span>
                <i aria-hidden="true">&rarr;</i>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
