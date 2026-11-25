'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import styles from './TrendyRingsSection.module.css';

export default function TrendyRingsSection({
  title = 'Lab Grown Trendy Rings Collection',
  subtitle = 'Discover meticulously crafted ethical diamond rings in solid gold and platinum.',
  rings = [],
  collectionType = 'lab-grown', // 'lab-grown' or 'moissanite'
  onSelectProduct,
  onToggleWishlist,
  wishlistIds = [],
  onAddToCart,
  onOpenInquire,
  onOpenOrder,
}) {
  const [activeTab, setActiveTab] = useState('new-arrival'); // 'new-arrival' | 'top-trending'
  const [scrollProgress, setScrollProgress] = useState(0);
  const sliderRef = useRef(null);

  // Filter rings by selected tab
  const filteredRings = rings.filter((ring) => {
    if (!ring.tag) return true;
    return ring.tag === activeTab;
  });

  // If a tab has fewer items, fallback to displaying all rings from this collection
  const displayedRings = filteredRings.length > 0 ? filteredRings : rings;

  const handleSliderScroll = () => {
    if (sliderRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = sliderRef.current;
      const maxScroll = scrollWidth - clientWidth;
      if (maxScroll > 0) {
        setScrollProgress(Math.round((scrollLeft / maxScroll) * 100));
      }
    }
  };

  const handleScroll = (direction) => {
    if (sliderRef.current) {
      const scrollAmount = direction === 'left' ? -340 : 340;
      sliderRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const isMoissanite = collectionType === 'moissanite';

  return (
    <section className={styles.section} id={isMoissanite ? 'moissanite-collection' : 'lab-grown-collection'}>
      <div className={styles.container}>
        {/* Section Header */}
        <div className={styles.header}>
          <div className={styles.eyebrowBadge}>
          </div>

          <h2 className={styles.title}>{title}</h2>

          <p className={styles.subtitle}>{subtitle}</p>

          {/* Filter Tabs */}
          <div className={styles.tabContainer}>
            <button
              type="button"
              className={`${styles.tabBtn} ${activeTab === 'new-arrival' ? styles.activeTab : ''}`}
              onClick={() => setActiveTab('new-arrival')}
            >
              NEW ARRIVAL
            </button>
            <button
              type="button"
              className={`${styles.tabBtn} ${activeTab === 'top-trending' ? styles.activeTab : ''}`}
              onClick={() => setActiveTab('top-trending')}
            >
              TOP TRENDING
            </button>
          </div>
        </div>

        {/* Carousel / Slider Navigation */}
        {displayedRings.length > 0 ? (
          <div className={styles.sliderWrapper}>
            <button
              type="button"
              className={`${styles.navArrow} ${styles.prevArrow}`}
              onClick={() => handleScroll('left')}
              aria-label="Previous rings"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>

            <div className={styles.slider} ref={sliderRef} onScroll={handleSliderScroll}>
              {displayedRings.map((ring) => {
                const isWishlisted = wishlistIds.includes(ring.id);

                return (
                  <div key={ring.id} className={styles.card}>
                    {/* Image Container */}
                    <div className={styles.imageBox}>
                      <Link
                        href={`/products/${ring.handle || ring.id}`}
                        className={styles.imageLink}
                        aria-label={`View ${ring.name}`}
                      >
                        <Image
                          src={ring.image}
                          alt={ring.name}
                          fill
                          unoptimized={Boolean(
                            ring.image?.startsWith('/api/') ||
                            ring.image?.startsWith('/uploads/') ||
                            ring.image?.startsWith('data:') ||
                            ring.image?.startsWith('http')
                          )}
                          sizes="(max-width: 640px) 280px, (max-width: 1024px) 320px, 340px"
                          className={styles.productImg}
                        />
                      </Link>

                      {/* Corner Badge */}
                      {isMoissanite ? (
                        <span className={styles.moissaniteBadge}>Moissanite</span>
                      ) : (
                        ring.badgeText && ring.badgeText !== 'Best Seller' && (
                          <span className={styles.cornerBadge}>{ring.badgeText}</span>
                        )
                      )}

                      {/* Top Right Floating Action Icons */}
                      <div className={styles.floatingActions}>
                        <button
                          type="button"
                          className={`${styles.iconCircle} ${isWishlisted ? styles.activeWishlist : ''}`}
                          onClick={() => onToggleWishlist && onToggleWishlist(ring)}
                          aria-label="Wishlist item"
                          title={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
                        >
                          <svg width="15" height="15" viewBox="0 0 24 24" fill={isWishlisted ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                          </svg>
                        </button>

                        <button
                          type="button"
                          className={styles.iconCircle}
                          onClick={() => onSelectProduct && onSelectProduct(ring)}
                          aria-label="Quick View"
                          title="Quick View"
                        >
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                        </button>
                      </div>

                      {/* Hover Overlay Button */}
                      <button
                        type="button"
                        className={styles.quickViewBar}
                        onClick={() => onSelectProduct && onSelectProduct(ring)}
                      >
                        <span>QUICK VIEW</span>
                      </button>
                    </div>

                    {/* Card Content */}
                    <div className={styles.cardContent}>
                      {/* Rating Stars */}
                      <div className={styles.ratingRow}>
                        <div className={styles.stars}>
                          {'★'.repeat(5)}
                        </div>
                        <span className={styles.ratingText} suppressHydrationWarning>
                          {ring.rating || '5.0'} ({ring.reviewsCount || 48})
                        </span>
                      </div>

                      {/* Title */}
                      <Link
                        href={`/products/${ring.handle || ring.id}`}
                        className={styles.titleLink}
                        title={ring.fullTitle || ring.name}
                      >
                        <h3 className={styles.productName}>{ring.name}</h3>
                      </Link>

                      {/* Specs Line */}
                      <p className={styles.specsText}>{ring.specs}</p>

                      {/* Pricing */}
                      <div className={styles.priceContainer}>
                        <div className={styles.fromPriceRow}>
                          <span className={styles.pricePrefix}>From</span>
                          <span className={styles.mainPrice}>{ring.priceUsd}</span>
                          {ring.comparePriceUsd && (
                            <span className={styles.comparePrice}>{ring.comparePriceUsd}</span>
                          )}
                        </div>

                        <div className={styles.payDiscountRow}>
                          <span className={styles.payLabel}>Pay {ring.payPriceUsd}</span>
                          {ring.discountCode && (
                            <span className={styles.couponTag}>{ring.discountCode}</span>
                          )}
                          <span className={styles.inrEstimate}>({ring.priceInr})</span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className={styles.cardActions}>
                        <button
                          type="button"
                          className={styles.bagBtn}
                          onClick={() => onAddToCart && onAddToCart(ring)}
                        >
                          ADD TO BAG
                        </button>

                        <button
                          type="button"
                          className={styles.inquireBtn}
                          onClick={() => onOpenInquire && onOpenInquire({ piece: `${ring.name} (${ring.priceUsd})` })}
                          title="Inquire with Concierge"
                        >
                          INQUIRE
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              className={`${styles.navArrow} ${styles.nextArrow}`}
              onClick={() => handleScroll('right')}
              aria-label="Next rings"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>

            {displayedRings.length > 3 && (
              <div className={styles.sliderProgressRow}>
                <div className={styles.sliderTrackWrapper}>
                  <div className={styles.sliderTrackFill} style={{ width: `${Math.max(14, scrollProgress)}%` }} />
                </div>
                <span className={styles.sliderScrollHint}>✦ Scroll / Drag to Discover Master Cuts ({scrollProgress}%)</span>
              </div>
            )}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '60px 20px', background: 'rgba(255, 255, 255, 0.02)', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.06)', margin: '20px 0' }}>
            <div style={{ fontSize: '1.6rem', color: '#c5a880', marginBottom: '12px' }}>✦</div>
            <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.15rem', color: '#f5f0eb', marginBottom: '8px', letterSpacing: '0.04em' }}>
              Collection in Atelier Preparation
            </h3>
            <p style={{ color: '#888', fontSize: '0.88rem', maxWidth: '440px', margin: '0 auto', lineHeight: 1.6 }}>
              New certified {isMoissanite ? 'Moissanite' : 'Lab Grown Diamond'} rings uploaded by the atelier will appear here. Inquire with our concierge for bespoke commissions.
            </p>
          </div>
        )}

        {/* View All Button */}
        {displayedRings.length > 0 && (
          <div className={styles.bottomCtaRow}>
            <Link
              href={`/products/${displayedRings[0]?.handle || displayedRings[0]?.id}`}
              className={styles.viewAllBtn}
            >
              <span>VIEW ALL {isMoissanite ? 'MOISSANITE' : 'LAB GROWN'} RINGS</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14" />
                <path d="M12 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
