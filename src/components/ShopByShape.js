'use client';

import { useState, useRef, useEffect } from 'react';
import { DiamondShapeIcon } from './DiamondShapeIcons';
import styles from './ShopByShape.module.css';

export const DIAMOND_SHAPES = [
  {
    id: 'round',
    name: 'Round',
    subtitle: 'Brilliant Cut',
    ratio: '1.00 : 1.00',
    facets: '57–58 Facets',
    brilliance: 'Maximum Scintillation',
    settings: 'Classic Solitaire, Four-Prong Cathedral, Pavé Band',
    tagline: 'The undisputed classic with unmatched light dispersion, mathematical symmetry, and intense fire.',
    description: 'Calculated with 58 precision-cut facets to maximize total internal reflection, the Round Brilliant remains the world’s most coveted silhouette for engagement rings and solitaire heirlooms.'
  },
  {
    id: 'oval',
    name: 'Oval',
    subtitle: 'Elongated Brilliant',
    ratio: '1.35 – 1.50',
    facets: '56–58 Facets',
    brilliance: 'High Fiery Sparkle',
    settings: 'Solitaire, Hidden Halo, East-West Mount',
    tagline: 'A modern icon celebrated for its graceful, finger-slenderizing silhouette and intense fire.',
    description: 'Combining the explosive brilliance of the round cut with a flattering elongated outline, the oval stone creates the illusion of greater size and effortless contemporary elegance.'
  },
  {
    id: 'emerald',
    name: 'Emerald',
    subtitle: 'Step Cut',
    ratio: '1.30 – 1.55',
    facets: '57 Step Facets',
    brilliance: 'Hall-of-Mirrors Luster',
    settings: 'Art Deco Bezel, Three-Stone Tapered Baguettes',
    tagline: 'Architectural geometry and quiet luxury defined by open, hypnotic step-cut facets.',
    description: 'Favored by connoisseurs of timeless understated refinement, the Emerald Cut showcases pristine stone clarity through wide, parallel step facets that reflect deep flashes of pure light.'
  },
  {
    id: 'pear',
    name: 'Pear',
    subtitle: 'Teardrop Cut',
    ratio: '1.45 – 1.70',
    facets: '58 Facets',
    brilliance: 'Dazzling Scintillation',
    settings: 'V-Prong Cathedral, Halo, Asymmetrical Accent',
    tagline: 'A romantic silhouette merging round brilliance with a delicately tapered apex.',
    description: 'Symbolizing tears of joy and enduring love, the Pear shape flatters the hand with singular poise. Its unique asymmetrical profile offers versatile orientation—worn facing north or south.'
  },
  {
    id: 'princess',
    name: 'Princess',
    subtitle: 'Square Brilliant',
    ratio: '1.00 – 1.05',
    facets: '49–76 Facets',
    brilliance: 'Radiant Prismatic Glow',
    settings: 'V-Cap Prongs, Channel Band, Split Shank',
    tagline: 'Clean square architectural lines illuminated by vibrant inverted-pyramid faceting.',
    description: 'Second only to the round brilliant in popularity, the Princess cut delivers modern edge with sharp right-angled corners and deep optical fire that radiates from its pyramid pavilion.'
  },
  {
    id: 'cushion',
    name: 'Cushion',
    subtitle: 'Pillow Cut',
    ratio: '1.00 – 1.10',
    facets: '58 Facets',
    brilliance: 'Romantic Dispersion',
    settings: 'Vintage Halo, Double Claw Solitaire, Milgrain',
    tagline: 'Antique charm with pillow-soft rounded corners and luminous vintage glow.',
    description: 'Originating in the 19th-century Old Mine cut, the Cushion cut bridges antique romance and modern laboratory perfection with broad facets that emphasize color dispersion and warm flashes.'
  },
  {
    id: 'radiant',
    name: 'Radiant',
    subtitle: 'Brilliant Step Mix',
    ratio: '1.20 – 1.35',
    facets: '70 Facets',
    brilliance: 'Intense Crushed-Ice Sparkle',
    settings: 'Four-Claw Solitaire, Micro-Pavé, Hidden Collar',
    tagline: 'The cropped emerald outline supercharged with 70 dazzling brilliant-cut facets.',
    description: 'Engineered for those who adore the emerald silhouette but crave explosive fire. The Radiant cut features trimmed corners for exceptional durability and a deep, multi-faceted sparkle.'
  },
  {
    id: 'marquise',
    name: 'Marquise',
    subtitle: 'Navette Cut',
    ratio: '1.75 – 2.15',
    facets: '58 Facets',
    brilliance: 'Elongated Fire',
    settings: 'V-End Tip Prongs, Chevron Accent, East-West',
    tagline: 'A royal eye silhouette offering the largest surface area per carat of any diamond cut.',
    description: 'Commissioned by King Louis XV of France to resemble the smile of the Marquise de Pompadour. The boat-like navette silhouette dramatically elongates the fingers with majestic presence.'
  },
  {
    id: 'asscher',
    name: 'Asscher',
    subtitle: 'Square Step Cut',
    ratio: '1.00 – 1.03',
    facets: '58–74 Step Facets',
    brilliance: 'Deep Windmill Reflections',
    settings: 'Vintage Art Deco Mount, Corner Claws',
    tagline: 'Octagonal square cut with pronounced cropped corners and hypnotic windmill reflections.',
    description: 'Patented in 1902 by the legendary Asscher brothers in Amsterdam, this mesmerizing cut features high crowns and deep pavilion step facets that draw the viewer directly into its center.'
  },
  {
    id: 'heart',
    name: 'Heart',
    subtitle: 'Modified Brilliant',
    ratio: '0.90 – 1.10',
    facets: '56–59 Facets',
    brilliance: 'Scintillating Fire',
    settings: 'Three-Prong Bezel, Delicate Pavé, Pendant Mount',
    tagline: 'The ultimate emblem of affection, requiring masterful gem-cutting symmetry.',
    description: 'Crafted with a distinct cleft and balanced curved lobes, the Heart cut is one of the most demanding cuts to execute, requiring flawless balance and precision to maintain brilliant refraction.'
  },
  {
    id: 'baguette',
    name: 'Baguette',
    subtitle: 'Linear Step Cut',
    ratio: '1.50 – 2.50',
    facets: '14 Step Facets',
    brilliance: 'Pure Mirror Reflection',
    settings: 'Channel Set Eternity, Side Accents, Bar Mount',
    tagline: 'Sleek architectural lines favored for tailored bands and bespoke side stones.',
    description: 'Characterized by clean parallel edges and step facets, baguette diamonds impart an ultra-chic modernist aesthetic whether worn as a minimalist solo band or framing a prominent center stone.'
  },
  {
    id: 'elongatedcushion',
    name: 'Elongated Cushion',
    subtitle: 'Modified Cushion',
    ratio: '1.15 – 1.30',
    facets: '58–66 Facets',
    brilliance: 'Crushed Ice Radiance',
    settings: 'Whisper Thin Solitaire, Hidden Halo, Double Claw',
    tagline: 'Combines the softness of a pillow cut with finger-lengthening proportions.',
    description: 'The contemporary interpretation of the classic cushion cut, elongated proportions offer a graceful slenderizing effect while retaining the soft rounded corners and romantic fire.'
  }
];

export default function ShopByShape({ 
  onOpenInquire, 
  onSelectShapeFilter,
  allRings = [],
  onOpenShapeRings
}) {
  const [activeShapeId, setActiveShapeId] = useState('round');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const trackRef = useRef(null);

  const getRingsCount = (shapeId) => {
    return allRings.filter((r) => r.shape === shapeId).length;
  };

  const checkScroll = () => {
    if (!trackRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = trackRef.current;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);

    const maxScroll = scrollWidth - clientWidth;
    if (maxScroll > 0) {
      setScrollProgress(scrollLeft / maxScroll);
    }
  };

  useEffect(() => {
    checkScroll();
    const el = trackRef.current;
    if (el) {
      el.addEventListener('scroll', checkScroll, { passive: true });
      window.addEventListener('resize', checkScroll);
    }
    return () => {
      if (el) el.removeEventListener('scroll', checkScroll);
      window.removeEventListener('resize', checkScroll);
    };
  }, []);

  const handleScroll = (direction) => {
    if (!trackRef.current) return;
    const scrollAmount = 320;
    trackRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth'
    });
  };

  const handleSelectShape = (shape) => {
    setActiveShapeId(shape.id);
    if (onSelectShapeFilter) {
      onSelectShapeFilter(shape);
    }
    if (onOpenShapeRings) {
      onOpenShapeRings(shape);
    }
  };

  return (
    <section id="shop-by-shape" className={styles.section} aria-label="Shop by Shape">
      <div className="site-container">
        {/* Header with Navigation Arrows and Admin Action */}
        <div className={styles.headerRow}>
          <div className={styles.headerText}>
            <span className={styles.eyebrow}>DISCOVER BY CUT</span>
            <h2 className={styles.title}>Shop by Shape</h2>
            <p className={styles.subtitle}>
              Every diamond silhouette reflects light and character in its own unique cadence.
              Click any shape to browse its ring collection or customize your bespoke setting.
            </p>
          </div>

          <div className={styles.carouselNav} aria-label="Shape carousel navigation">
            <button
              type="button"
              className={styles.navBtn}
              onClick={() => handleScroll('left')}
              disabled={!canScrollLeft}
              aria-label="Previous shapes"
              title="Previous shapes"
            >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
              <button
                type="button"
                className={styles.navBtn}
                onClick={() => handleScroll('right')}
                disabled={!canScrollRight}
                aria-label="Next shapes"
                title="Next shapes"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </div>
          </div>

        {/* Carousel / Track */}
        <div className={styles.trackContainer}>
          <div className={styles.track} ref={trackRef}>
            {DIAMOND_SHAPES.map((shape) => {
              const isActive = shape.id === activeShapeId;
              const count = getRingsCount(shape.id);
              return (
                <button
                  key={shape.id}
                  type="button"
                  className={`${styles.shapeCard} ${isActive ? styles.active : ''}`}
                  onClick={() => handleSelectShape(shape)}
                  aria-pressed={isActive}
                  aria-label={`Select ${shape.name} diamond shape (${count} rings available)`}
                >
                  <div className={styles.aura} />
                  <div className={styles.iconWrapper}>
                    <DiamondShapeIcon shape={shape.id} size={70} />
                  </div>
                  <span className={styles.shapeName}>{shape.name}</span>
                  <span className={styles.shapeCategory}>{shape.subtitle}</span>
                  <span className={styles.shapeCountBadge}>
                    {count} {count === 1 ? 'Ring' : 'Rings'}
                  </span>
                  {isActive && <div className={styles.activeDot} />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Pagination Indicator Dots */}
        <div className={styles.indicatorsRow} aria-hidden="true">
          {DIAMOND_SHAPES.slice(0, 8).map((shape, idx) => {
            const activeIdx = Math.round(scrollProgress * 7);
            return (
              <span
                key={shape.id}
                className={`${styles.indicatorDot} ${activeIdx === idx ? styles.active : ''}`}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
