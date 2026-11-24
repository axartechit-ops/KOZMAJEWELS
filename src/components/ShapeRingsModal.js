'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { DiamondShapeIcon } from './DiamondShapeIcons';
import { GlassCardSkeleton, GlassScrollIndicator } from './GlassLoader';
import styles from './ShapeRingsModal.module.css';

export default function ShapeRingsModal({
  isOpen,
  shape,
  rings = [],
  onClose,
  onSelectProduct,
  onInquireRing,
  onAddToCart,
  onToggleWishlist,
  wishlistIds = [],
  onPlaceOrder
}) {
  const [selectedMetal, setSelectedMetal] = useState('ALL');
  const [selectedStoneType, setSelectedStoneType] = useState('ALL'); // 'ALL' | 'LAB GROWN' | 'MOISSANITE'

  // Lock background body scroll while modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const metals = ['ALL', 'Yellow Gold', 'White Gold', 'Rose Gold', 'Platinum'];
  const stoneTypes = ['ALL', 'Lab Grown', 'Moissanite'];

  const cleanUsdPrice = (val) => {
    if (!val) return '';
    let str = String(val).trim();
    return str.replace(/([0-9])USD/gi, '$1 USD');
  };

  const filteredRings = useMemo(() => {
    return rings.filter((ring) => {
      // 1. Metal filter
      if (selectedMetal !== 'ALL') {
        const metalStr = ((ring.metal || '') + ' ' + (ring.specs || '')).toLowerCase();
        if (!metalStr.includes(selectedMetal.toLowerCase())) return false;
      }
      // 2. Stone type filter
      if (selectedStoneType !== 'ALL') {
        const text = ((ring.fullTitle || '') + ' ' + (ring.name || '') + ' ' + (ring.badgeText || '') + ' ' + (ring.collection || '')).toLowerCase();
        if (selectedStoneType === 'Lab Grown') {
          if (!text.includes('lab grown') && !text.includes('lab-grown')) return false;
        } else if (selectedStoneType === 'Moissanite') {
          if (!text.includes('moissanite')) return false;
        }
      }
      return true;
    });
  }, [rings, selectedMetal, selectedStoneType]);

  // Infinite Scroll & Progressive Scroll Loading State
  const BATCH_SIZE = 8;
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const observerTarget = useRef(null);
  const modalBodyRef = useRef(null);

  // Reset pagination when shape or filters switch
  useEffect(() => {
    setVisibleCount(BATCH_SIZE);
    setIsLoadingMore(false);
    if (modalBodyRef.current) {
      modalBodyRef.current.scrollTop = 0;
    }
  }, [shape?.id, selectedMetal, selectedStoneType]);

  // Scroll sentinel detection via IntersectionObserver
  useEffect(() => {
    const target = observerTarget.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && visibleCount < filteredRings.length && !isLoadingMore) {
          setIsLoadingMore(true);
          setTimeout(() => {
            setVisibleCount((prev) => Math.min(prev + BATCH_SIZE, filteredRings.length));
            setIsLoadingMore(false);
          }, 350);
        }
      },
      {
        root: modalBodyRef.current,
        rootMargin: '160px',
        threshold: 0.05
      }
    );

    observer.observe(target);
    return () => {
      if (target) observer.unobserve(target);
    };
  }, [visibleCount, filteredRings.length, isLoadingMore]);

  if (!isOpen || !shape) return null;

  const displayedRings = filteredRings.slice(0, visibleCount);

  return (
    <div className={styles.backdrop} onClick={onClose} role="dialog" aria-modal="true">
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className={styles.modalHeader}>
          <div className={styles.headerLeft}>
            <div className={styles.shapeBadge}>
              <DiamondShapeIcon shape={shape.id} size={36} />
            </div>
            <div className={styles.titleArea}>
              <div className={styles.eyebrowRow}>
                <span className={styles.eyebrow}>
                  {shape.subtitle || 'MASTER CUT'} · CURATED RINGS
                </span>
                {shape.ratio && (
                  <span className={styles.ratioPill}>Ratio {shape.ratio}</span>
                )}
              </div>
              <h2 className={styles.title}>
                {shape.name} Cut Diamond Rings
              </h2>
              {shape.description && (
                <p className={styles.shapeDesc}>{shape.description}</p>
              )}
            </div>
          </div>

          <div className={styles.headerRight}>
            <button
              type="button"
              className={styles.closeButton}
              onClick={onClose}
              aria-label="Close rings list"
              title="Close (Esc)"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className={styles.filterToolbar}>
          <div className={styles.filterGroupsContainer}>
            {/* Metal Filter Pills */}
            <div className={styles.filterGroup}>
              <span className={styles.filterGroupLabel}>Metal:</span>
              <div className={styles.chipRow}>
                {metals.map((metal) => (
                  <button
                    key={metal}
                    type="button"
                    className={`${styles.filterChip} ${selectedMetal === metal ? styles.activeFilter : ''}`}
                    onClick={() => setSelectedMetal(metal)}
                  >
                    {metal}
                  </button>
                ))}
              </div>
            </div>

            {/* Stone Type Filter */}
            <div className={styles.filterGroup}>
              <span className={styles.filterGroupLabel}>Collection:</span>
              <div className={styles.chipRow}>
                {stoneTypes.map((type) => (
                  <button
                    key={type}
                    type="button"
                    className={`${styles.filterChip} ${selectedStoneType === type ? styles.activeFilter : ''}`}
                    onClick={() => setSelectedStoneType(type)}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className={styles.countBadge}>
            {filteredRings.length} {filteredRings.length === 1 ? 'Ring Design' : 'Ring Designs'} Found
          </div>
        </div>

        {/* Modal Body: Rings Grid */}
        <div className={styles.modalBody} ref={modalBodyRef}>
          {filteredRings.length > 0 ? (
            <>
              <div className={styles.ringsGrid}>
                {displayedRings.map((ring) => {
                const isWishlisted = wishlistIds.includes(ring.id);
                const isMoiss = (ring.badgeText === 'Moissanite') || ((ring.collection || '').toLowerCase().includes('moissanite')) || ((ring.name || '').toLowerCase().includes('moissanite'));

                return (
                  <div key={ring.id} className={styles.ringCard}>
                    {/* Ring Image Box */}
                    <div className={styles.imageBox}>
                      <Link
                        href={`/products/${ring.handle || ring.id}`}
                        className={styles.imageLink}
                        onClick={onClose}
                        aria-label={`View full details of ${ring.name}`}
                      >
                        <Image
                          src={ring.image || '/images/ring-solitaire.jpg'}
                          alt={ring.name}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 320px"
                          className={styles.ringImg}
                        />
                      </Link>

                      {/* Corner Badges */}
                      {isMoiss ? (
                        <span className={styles.moissBadge}>Moissanite</span>
                      ) : (
                        ring.carat ? (
                          <span className={styles.caratBadge}>{ring.carat}</span>
                        ) : (
                          <span className={styles.labBadge}>Lab Grown</span>
                        )
                      )}

                      {/* Top Right Floating Actions */}
                      <div className={styles.floatingActions}>
                        <button
                          type="button"
                          className={`${styles.iconBtn} ${isWishlisted ? styles.activeWishlist : ''}`}
                          onClick={() => onToggleWishlist && onToggleWishlist(ring)}
                          title={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
                          aria-label="Wishlist"
                        >
                          <svg width="15" height="15" viewBox="0 0 24 24" fill={isWishlisted ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                          </svg>
                        </button>

                        <button
                          type="button"
                          className={styles.iconBtn}
                          onClick={() => onSelectProduct && onSelectProduct(ring)}
                          title="Quick View Preview"
                          aria-label="Quick View"
                        >
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                        </button>
                      </div>

                      {/* Hover Quick Bar */}
                      <button
                        type="button"
                        className={styles.hoverQuickBar}
                        onClick={() => onSelectProduct && onSelectProduct(ring)}
                      >
                        QUICK VIEW
                      </button>
                    </div>

                    {/* Ring Information */}
                    <div className={styles.cardContent}>
                      <span className={styles.specsText}>{ring.specs || '18K Solid Gold · Certified'}</span>

                      <Link
                        href={`/products/${ring.handle || ring.id}`}
                        className={styles.titleLink}
                        onClick={onClose}
                        title={ring.fullTitle || ring.name}
                      >
                        <h3 className={styles.ringName}>{ring.name}</h3>
                      </Link>

                      {/* Pricing Display */}
                      <div className={styles.pricingBox}>
                        <div className={styles.mainPriceRow}>
                          <span className={styles.priceVal}>{cleanUsdPrice(ring.priceUsd) || ring.priceInr}</span>
                          {ring.comparePriceUsd && (
                            <span className={styles.compareVal}>{cleanUsdPrice(ring.comparePriceUsd)}</span>
                          )}
                          {ring.discountCode && (
                            <span className={styles.couponTag}>{ring.discountCode}</span>
                          )}
                        </div>
                        {ring.priceInr && ring.priceUsd && (
                          <div className={styles.subPriceRow}>
                            <span>Est. {ring.priceInr}</span>
                            {ring.payPriceUsd && (
                              <span className={styles.payHighlight}>· Pay {cleanUsdPrice(ring.payPriceUsd)}</span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Primary Actions */}
                      <div className={styles.actionRow}>
                        <button
                          type="button"
                          className={styles.orderBtn}
                          onClick={() => {
                            if (onPlaceOrder) {
                              onPlaceOrder(ring);
                            } else if (onSelectProduct) {
                              onSelectProduct(ring);
                            }
                          }}
                        >
                          ORDER
                        </button>

                        <button
                          type="button"
                          className={styles.inquireBtn}
                          onClick={() => onInquireRing && onInquireRing(ring)}
                          title="Inquire with Concierge"
                        >
                          INQUIRE
                        </button>

                        <button
                          type="button"
                          className={styles.cartIconBtn}
                          onClick={() => onAddToCart && onAddToCart(ring)}
                          title="Add to Selection Bag"
                          aria-label="Add to cart"
                        >
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                            <line x1="3" y1="6" x2="21" y2="6" />
                            <path d="M16 10a4 4 0 0 1-8 0" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Frosted Glass Skeletons while loading on scroll */}
              {isLoadingMore && <GlassCardSkeleton count={4} />}
            </div>

            {/* Scroll to Load Sentinel & Interactive Glass Progress Pill */}
            <div ref={observerTarget} style={{ width: '100%', minHeight: '30px' }}>
              <GlassScrollIndicator
                current={Math.min(visibleCount, filteredRings.length)}
                total={filteredRings.length}
                loading={isLoadingMore}
              />
            </div>
          </>
          ) : (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>✦</div>
              <h3 className={styles.emptyTitle}>No Rings Match Selected Filters</h3>
              <p className={styles.emptyText}>
                Try selecting &quot;ALL&quot; for metal and stone type, or commission a bespoke {shape.name} cut ring with our atelier.
              </p>
              <button
                type="button"
                className={styles.resetFilterBtn}
                onClick={() => {
                  setSelectedMetal('ALL');
                  setSelectedStoneType('ALL');
                }}
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>

        {/* Modal Footer Bar */}
        <div className={styles.modalFooter}>
          <div className={styles.footerNote}>
            <span>✦ 100% Conflict-Free Certified</span>
            <span className={styles.footerDivider}>•</span>
            <span>Free Insured Worldwide Transit</span>
            <span className={styles.footerDivider}>•</span>
            <span>30-Day Inspection Guarantee</span>
          </div>

          <button
            type="button"
            className={styles.bespokeInquireLink}
            onClick={() => onInquireRing && onInquireRing({ name: `Custom ${shape.name} Cut Solitaire`, specs: 'Bespoke Diamond Specification' })}
          >
            Custom {shape.name} Ring Commission &rarr;
          </button>
        </div>
      </div>
    </div>
  );
}
