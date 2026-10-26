'use client';

import { useState, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { generateAutomaticSku } from '@/data/shapeRings';
import ImageLightboxModal from './ImageLightboxModal';
import RingSizeGuideModal from './RingSizeGuideModal';
import styles from './QuickViewModal.module.css';

// Metal options matching Claire Diamonds luxury catalog
export const METAL_OPTIONS = [
  { id: '18k-yellow', label: '18K Yellow Gold', short: '18K Yellow', type: 'gold', colorHex: '#e8cb82', multiplier: 1.0 },
  { id: '18k-white', label: '18K White Gold', short: '18K White', type: 'gold', colorHex: '#e8e8e8', multiplier: 1.0 },
  { id: '18k-rose', label: '18K Rose Gold', short: '18K Rose', type: 'gold', colorHex: '#f1b8a8', multiplier: 1.0 },
  { id: '14k-yellow', label: '14K Yellow Gold', short: '14K Yellow', type: 'gold', colorHex: '#d8ba70', multiplier: 0.91 },
  { id: '14k-white', label: '14K White Gold', short: '14K White', type: 'gold', colorHex: '#dcdcdc', multiplier: 0.91 },
  { id: '14k-rose', label: '14K Rose Gold', short: '14K Rose', type: 'gold', colorHex: '#e0a898', multiplier: 0.91 },
  { id: 'platinum-950', label: 'Platinum 950', short: 'Platinum', type: 'platinum', colorHex: '#cfd8dc', multiplier: 1.10 },
  { id: '925-silver', label: '925 Sterling Silver', short: '925 Silver', type: 'silver', colorHex: '#b0bec5', multiplier: 0.65 },
  { id: '10k-gold', label: '10K Solid Gold', short: '10K Gold', type: 'gold', colorHex: '#cfb268', multiplier: 0.82 }
];

// Carat weight choices matching Claire Diamonds
export const CARAT_OPTIONS = [
  { value: '1.50', label: '1.50 CT', multiplier: 0.82 },
  { value: '2.00', label: '2.00 CT', multiplier: 1.0 },
  { value: '3.00', label: '3.00 CT', multiplier: 1.35 },
  { value: '4.00', label: '4.00 CT', multiplier: 1.70 },
  { value: '5.00', label: '5.00 CT', multiplier: 2.05 }
];

// US Ring sizes with half sizes
export const RING_SIZES = [
  'US 4', 'US 4.5', 'US 5', 'US 5.5', 'US 6', 'US 6.5', 
  'US 7 (Standard)', 'US 7.5', 'US 8', 'US 8.5', 'US 9', 
  'US 9.5', 'US 10', 'US 10.5', 'US 11', 'US 11.5', 'US 12', 'Custom Size'
];

export default function QuickViewModal({
  product,
  onClose,
  onInquirePiece,
  onAddToCart,
  onToggleWishlist,
  isWishlisted = false,
  onPlaceOrder
}) {
  const [selectedImg, setSelectedImg] = useState(0);
  const [selectedMetal, setSelectedMetal] = useState('18K Yellow Gold');
  const [selectedCarat, setSelectedCarat] = useState('2.00');
  const [selectedSize, setSelectedSize] = useState('US 7 (Standard)');
  const [activeTab, setActiveTab] = useState('diamond'); // 'diamond' | 'band' | 'inclusions' | 'shipping'
  const [copiedLink, setCopiedLink] = useState(false);

  // Loupe & Modal Inspection State
  const [isHoveringZoom, setIsHoveringZoom] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 50, y: 50 });
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  if (!product) return null;

  const images = product.images && product.images.length > 0 ? product.images : [product.image];

  const mediaList = useMemo(() => {
    const list = [];
    const videoSrc = product.video;
    if (videoSrc) {
      list.push({
        type: 'video',
        src: videoSrc,
        poster: product.images?.[0] || product.image,
        label: 'Ring Live Video'
      });
    }
    const imgs = product.images && product.images.length > 0 ? product.images : [product.image].filter(Boolean);
    imgs.forEach((img, i) => {
      list.push({ type: 'image', src: img, label: `View ${i + 1}` });
    });
    return list.length > 0 ? list : [{ type: 'image', src: product.image, label: 'Main' }];
  }, [product]);

  const currentMedia = mediaList[selectedImg] || mediaList[0];

  // Base price extraction
  const rawInrNum = useMemo(() => {
    if (!product.priceInr) return 198000;
    const cleaned = String(product.priceInr).replace(/[^0-9]/g, '');
    return parseInt(cleaned, 10) || 198000;
  }, [product.priceInr]);

  // Dynamic pricing calculation based on selected metal & carat
  const { displayInr, displayUsd, compareInr, compareUsd } = useMemo(() => {
    const metalObj = METAL_OPTIONS.find((m) => m.label === selectedMetal) || METAL_OPTIONS[0];
    const caratObj = CARAT_OPTIONS.find((c) => c.value === selectedCarat) || CARAT_OPTIONS[1];

    const currentMultiplier = (metalObj.multiplier || 1.0) * (caratObj.multiplier || 1.0);
    const calculatedInr = Math.round((rawInrNum * currentMultiplier) / 500) * 500;
    const calculatedUsd = Math.round(calculatedInr / 83);
    const regularInr = Math.round((calculatedInr * 1.25) / 500) * 500;
    const regularUsd = Math.round(regularInr / 83);

    return {
      displayInr: `₹${calculatedInr.toLocaleString('en-IN')}`,
      displayUsd: `$${calculatedUsd.toLocaleString('en-US')} USD`,
      compareInr: `₹${regularInr.toLocaleString('en-IN')}`,
      compareUsd: `$${regularUsd.toLocaleString('en-US')} USD`
    };
  }, [rawInrNum, selectedMetal, selectedCarat]);

  // Live dynamic SKU automatically generated for the exact selected variant combination
  const activeSku = useMemo(() => {
    return generateAutomaticSku({
      shape: product.shape || 'emerald',
      metal: selectedMetal,
      carat: selectedCarat,
      size: selectedSize,
      baseSku: product.sku || ''
    });
  }, [product.shape, product.sku, selectedMetal, selectedCarat, selectedSize]);

  const [copiedSku, setCopiedSku] = useState(false);

  const handleCopySku = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard?.writeText(activeSku);
      setCopiedSku(true);
      setTimeout(() => setCopiedSku(false), 2000);
    }
  };

  const handleShare = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard?.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleInquire = () => {
    if (onInquirePiece) {
      onInquirePiece({
        ...product,
        name: product.name,
        sku: activeSku,
        specs: `${selectedMetal} · ${selectedCarat} Ct · Size ${selectedSize}`,
        priceInr: displayInr,
        priceUsd: displayUsd,
        selectedMetal,
        selectedCarat: `${selectedCarat} CT`,
        selectedSize
      });
    }
  };

  const handleBag = () => {
    if (onAddToCart) {
      onAddToCart({
        ...product,
        sku: activeSku,
        selectedMetal,
        selectedCarat: `${selectedCarat} CT`,
        selectedSize,
        priceInr: displayInr,
        priceUsd: displayUsd
      });
    }
  };

  const handleOrderNow = () => {
    if (onPlaceOrder) {
      onPlaceOrder({
        ...product,
        name: product.name,
        image: images[0] || product.image,
        metal: selectedMetal,
        carat: `${selectedCarat} Ct`,
        size: selectedSize,
        priceInr: displayInr,
        priceUsd: displayUsd,
        shape: product.shape || 'round'
      });
    }
  };

  // Determine shape title
  const shapeName = product.shape
    ? product.shape.charAt(0).toUpperCase() + product.shape.slice(1)
    : 'Emerald';

  return (
    <div className={styles.backdrop} onClick={onClose} role="dialog" aria-modal="true">
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* Top Control Bar */}
        <div className={styles.topBar}>
          <div className={styles.badgeRow}>
            <span className={styles.vintageBadge}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
              AUTHENTIC ATELIER CRAFT
            </span>
            <button
              type="button"
              className={styles.skuBadgeBtn}
              onClick={handleCopySku}
              title="Click to copy exact variant SKU"
            >
              <span className={styles.skuLabel}>SKU:</span>
              <span className={styles.skuCode}>{activeSku}</span>
              {copiedSku && (
                <span className={styles.skuCopied}>Copied!</span>
              )}
            </button>
          </div>

          <div className={styles.topActions}>
            <button
              type="button"
              className={styles.actionIconBtn}
              onClick={handleShare}
              title="Copy product link"
              aria-label="Share product"
            >
              {copiedLink ? (
                <span className={styles.copiedMsg}>Link Copied!</span>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
                  <polyline points="16 6 12 2 8 6" />
                  <line x1="12" y1="2" x2="12" y2="15" />
                </svg>
              )}
            </button>

            <button
              type="button"
              className={`${styles.actionIconBtn} ${isWishlisted ? styles.activeWish : ''}`}
              onClick={() => onToggleWishlist && onToggleWishlist(product)}
              title={isWishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'}
              aria-label="Wishlist"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill={isWishlisted ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
            </button>

            <Link
              href={`/products/${product.handle || product.id}`}
              className={styles.fullPageLink}
              onClick={onClose}
              title="Open dedicated product page"
            >
              <span>Full Page</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                <polyline points="15 3 21 3 21 9" />
                <line x1="10" y1="14" x2="21" y2="3" />
              </svg>
            </Link>

            <button
              type="button"
              className={styles.closeButton}
              onClick={onClose}
              aria-label="Close details"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>

        {/* Modal Layout Grid */}
        <div className={styles.modalGrid}>
          {/* LEFT: GALLERY SECTION */}
          <div className={styles.gallerySection}>
            <div
              className={styles.mainImageWrapper}
              onMouseEnter={() => {
                if (currentMedia?.type !== 'video') setIsHoveringZoom(true);
              }}
              onMouseLeave={() => setIsHoveringZoom(false)}
              onMouseMove={(e) => {
                if (currentMedia?.type === 'video') return;
                const rect = e.currentTarget.getBoundingClientRect();
                const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
                const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
                setZoomPosition({ x, y });
              }}
              onClick={() => {
                if (currentMedia?.type !== 'video') setLightboxOpen(true);
              }}
              title={currentMedia?.type !== 'video' ? 'Click to inspect in 4K Fullscreen' : undefined}
            >
              {currentMedia?.type === 'video' ? (
                <video
                  src={currentMedia.src}
                  poster={currentMedia.poster}
                  autoPlay
                  loop
                  muted
                  controls
                  playsInline
                  className={styles.mainVideo}
                />
              ) : (
                <Image
                  src={currentMedia?.src || product.image}
                  alt={product.name}
                  fill
                  priority
                  sizes="(max-width: 900px) 100vw, 550px"
                  className={styles.mainImage}
                  style={{
                    transform: isHoveringZoom ? 'scale(2.3)' : 'scale(1)',
                    transformOrigin: `${zoomPosition.x}% ${zoomPosition.y}%`
                  }}
                />
              )}
              <span className={styles.imageOverlayBadge}>
                {currentMedia?.type === 'video' ? (
                  <>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                      <polygon points="5 3 19 12 5 21 5 3" />
                    </svg>
                    LIVE VIDEO
                  </>
                ) : (
                  <>{selectedCarat} CT · {selectedMetal.split(' ')[0]}</>
                )}
              </span>

              {isHoveringZoom && currentMedia?.type !== 'video' && (
                <div className={styles.loupeIndicator}>
                  ✦ LOUPE 2.3X ACTIVE
                </div>
              )}

              {currentMedia?.type !== 'video' && (
                <button
                  type="button"
                  className={styles.inspect4kBtn}
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxOpen(true);
                  }}
                  title="Open 4K High Resolution Inspection"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    <line x1="11" y1="8" x2="11" y2="14" />
                    <line x1="8" y1="11" x2="14" y2="11" />
                  </svg>
                  <span>4K Inspect</span>
                </button>
              )}
            </div>

            {/* Thumbnail Row */}
            {mediaList.length > 1 && (
              <div className={styles.thumbnailRow}>
                {mediaList.map((media, idx) => (
                  <button
                    key={`${media.src}-${idx}`}
                    type="button"
                    className={`${styles.thumbBtn} ${selectedImg === idx ? styles.activeThumb : ''}`}
                    onClick={() => setSelectedImg(idx)}
                    aria-label={`View ${media.label}`}
                  >
                    {media.type === 'video' ? (
                      <>
                        <Image
                          src={media.poster || product.image}
                          alt="Video thumbnail"
                          fill
                          sizes="80px"
                          className={styles.thumbImg}
                        />
                        <div className={styles.videoBadgeOverlay}>
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                            <polygon points="10 8 16 12 10 16 10 8" fill="#d7bc85" />
                          </svg>
                          <span>VIDEO</span>
                        </div>
                      </>
                    ) : (
                      <Image
                        src={media.src}
                        alt={`${product.name} view ${idx + 1}`}
                        fill
                        sizes="80px"
                        className={styles.thumbImg}
                      />
                    )}
                  </button>
                ))}
              </div>
            )}

            {/* Key Trust Highlights under image */}
            <div className={styles.trustBanner}>
              <div className={styles.trustItem}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="1" y="3" width="15" height="13" />
                  <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                  <circle cx="5.5" cy="18.5" r="2.5" />
                  <circle cx="18.5" cy="18.5" r="2.5" />
                </svg>
                <span>Free Insured Worldwide Shipping</span>
              </div>
              <div className={styles.trustItem}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
                <span>IGI / Atelier Certified & Hallmarked</span>
              </div>
              <div className={styles.trustItem}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                  <path d="M3 3v5h5" />
                </svg>
                <span>30-Day Hassle-Free Returns</span>
              </div>
            </div>
          </div>

          {/* RIGHT: DETAILED CONFIGURATION & INFORMATION */}
          <div className={styles.infoSection}>
            {/* Reviews summary */}
            <div className={styles.ratingRow}>
              <div className={styles.stars}>
                {'★★★★★'}
              </div>
              <span className={styles.ratingText}>4.9 / 5.0 (48 Verified Atelier Reviews)</span>
            </div>

            {/* Title & Subtitle */}
            <h1 className={styles.title}>{product.name}</h1>
            <p className={styles.subtitle}>
              {product.subtitle || 'Engraved Floral Gold Band with Pavé Accents | Vintage-Inspired Bridal Ring'}
            </p>

            {/* Pricing Box with Comparison & Discount */}
            <div className={styles.priceContainer}>
              <div className={styles.priceRow}>
                <div className={styles.activePriceInr}>{displayInr}</div>
                <div className={styles.comparePriceInr}>{compareInr}</div>
                <span className={styles.saveBadge}>SAVE 20%</span>
              </div>
              <div className={styles.priceUsdRow}>
                <span className={styles.activePriceUsd}>{displayUsd}</span>
                <span className={styles.comparePriceUsd}>{compareUsd}</span>
                <span className={styles.taxNote}>· Taxes & Insured Shipping Included</span>
              </div>
            </div>

            {/* 4Cs GEMOLOGICAL BENCHMARK */}
            <div className={styles.diamondSpecsBar}>
              <div className={styles.specCol}>
                <span className={styles.specColTitle}>Cut Quality</span>
                <span className={styles.specColVal}>Ideal / Step</span>
                <span className={styles.specColSub}>Max Brilliance</span>
              </div>
              <div className={styles.specCol}>
                <span className={styles.specColTitle}>Color Grade</span>
                <span className={styles.specColVal}>E – F</span>
                <span className={styles.specColSub}>Rare Colorless</span>
              </div>
              <div className={styles.specCol}>
                <span className={styles.specColTitle}>Clarity</span>
                <span className={styles.specColVal}>VVS1 – VS1</span>
                <span className={styles.specColSub}>Eye-Clean Flawless</span>
              </div>
              <div className={styles.specCol}>
                <span className={styles.specColTitle}>Carat Weight</span>
                <span className={styles.specColVal}>{selectedCarat} Ct</span>
                <span className={styles.specColSub}>Custom Selected</span>
              </div>
            </div>

            {/* Description Text */}
            <p className={styles.descriptionText}>
              {product.description ||
                'Discover timeless elegance with this vintage-inspired engagement ring. Featuring a stunning step-cut diamond set in a secure claw mount, highlighted by an intricately hand-engraved floral shank and delicate pavé diamond accents.'}
            </p>

            {/* SELECTOR 1: METAL / PURITY */}
            <div className={styles.selectorGroup}>
              <div className={styles.selectorHeader}>
                <span className={styles.selectorLabel}>SELECT METAL & PURITY</span>
                <span className={styles.selectedValHighlight}>{selectedMetal}</span>
              </div>
              <div className={styles.metalChips}>
                {METAL_OPTIONS.map((metal) => {
                  const isSelected = selectedMetal === metal.label;
                  return (
                    <button
                      key={metal.id}
                      type="button"
                      className={`${styles.metalChip} ${isSelected ? styles.activeChip : ''}`}
                      onClick={() => setSelectedMetal(metal.label)}
                    >
                      <span
                        className={styles.metalSwatch}
                        style={{ backgroundColor: metal.colorHex }}
                      />
                      <span>{metal.short}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* SELECTOR 2: CARAT WEIGHT */}
            <div className={styles.selectorGroup}>
              <div className={styles.selectorHeader}>
                <span className={styles.selectorLabel}>CENTER STONE CARAT</span>
                <span className={styles.selectedValHighlight}>{selectedCarat} CT</span>
              </div>
              <div className={styles.caratChips}>
                {CARAT_OPTIONS.map((carat) => {
                  const isSelected = selectedCarat === carat.value;
                  return (
                    <button
                      key={carat.value}
                      type="button"
                      className={`${styles.caratChip} ${isSelected ? styles.activeChip : ''}`}
                      onClick={() => setSelectedCarat(carat.value)}
                    >
                      {carat.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* SELECTOR 3: RING SIZE */}
            <div className={styles.selectorGroup}>
              <div className={styles.selectorHeader}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <span className={styles.selectorLabel}>SELECT RING SIZE</span>
                  <button
                    type="button"
                    className={styles.sizeGuideLinkBtn}
                    onClick={() => setSizeGuideOpen(true)}
                  >
                    ✦ Sizing Guide
                  </button>
                </div>
                <span className={styles.selectedValHighlight}>{selectedSize}</span>
              </div>
              <div className={styles.sizeRow}>
                <select
                  value={selectedSize}
                  onChange={(e) => setSelectedSize(e.target.value)}
                  className={styles.sizeSelect}
                >
                  {RING_SIZES.map((sz) => (
                    <option key={sz} value={sz}>{sz}</option>
                  ))}
                </select>
                <span className={styles.sizeHelper}>
                  Complimentary 1-time free resizing included.
                </span>
              </div>
            </div>

            {/* Dynamic Dispatch & Insured Transit Notice */}
            <div className={styles.deliveryEstimator}>
              <span className={styles.deliveryIcon}>✦</span>
              <span>
                Order today &bull; Handcrafted, certified &amp; dispatched by our master jewelers with insured armored delivery.
              </span>
            </div>

            {/* ACCORDION / TABS (CLAIRE DIAMONDS STYLE) */}
            <div className={styles.specsTabsContainer}>
              <div className={styles.tabNav}>
                <button
                  type="button"
                  className={`${styles.tabBtn} ${activeTab === 'diamond' ? styles.activeTabBtn : ''}`}
                  onClick={() => setActiveTab('diamond')}
                >
                  Diamond Specs
                </button>
                <button
                  type="button"
                  className={`${styles.tabBtn} ${activeTab === 'band' ? styles.activeTabBtn : ''}`}
                  onClick={() => setActiveTab('band')}
                >
                  Band & Setting
                </button>
                <button
                  type="button"
                  className={`${styles.tabBtn} ${activeTab === 'inclusions' ? styles.activeTabBtn : ''}`}
                  onClick={() => setActiveTab('inclusions')}
                >
                  Inclusions
                </button>
                <button
                  type="button"
                  className={`${styles.tabBtn} ${activeTab === 'shipping' ? styles.activeTabBtn : ''}`}
                  onClick={() => setActiveTab('shipping')}
                >
                  Shipping & Returns
                </button>
              </div>

              <div className={styles.tabContent}>
                {activeTab === 'diamond' && (
                  <div className={styles.specsList}>
                    <div className={styles.specRow}>
                      <span className={styles.specName}>Center Stone Shape</span>
                      <span className={styles.specVal}>{shapeName} Cut (Step / Brilliant)</span>
                    </div>
                    <div className={styles.specRow}>
                      <span className={styles.specName}>Carat Weight</span>
                      <span className={styles.specVal}>{selectedCarat} Carats (Selected)</span>
                    </div>
                    <div className={styles.specRow}>
                      <span className={styles.specName}>Diamond Color Grade</span>
                      <span className={styles.specVal}>E – F (Exceptional Colorless)</span>
                    </div>
                    <div className={styles.specRow}>
                      <span className={styles.specName}>Diamond Clarity Grade</span>
                      <span className={styles.specVal}>VVS1 – VS1 (Flawless Eye-Clean)</span>
                    </div>
                    <div className={styles.specRow}>
                      <span className={styles.specName}>Cut / Polish / Symmetry</span>
                      <span className={styles.specVal}>Excellent / Ideal Proportions</span>
                    </div>
                    <div className={styles.specRow}>
                      <span className={styles.specName}>Side Stone Accents</span>
                      <span className={styles.specVal}>Micro-Pavé Round Brilliant Lab Diamonds (~0.35 CTW)</span>
                    </div>
                    <div className={styles.specRow}>
                      <span className={styles.specName}>Diamond Type</span>
                      <span className={styles.specVal}>Certified Lab-Grown (Eco-Conscious & Conflict-Free)</span>
                    </div>
                  </div>
                )}

                {activeTab === 'band' && (
                  <div className={styles.specsList}>
                    <div className={styles.specRow}>
                      <span className={styles.specName}>Metal Selected</span>
                      <span className={styles.specVal}>{selectedMetal}</span>
                    </div>
                    <div className={styles.specRow}>
                      <span className={styles.specName}>Band Engraving Motif</span>
                      <span className={styles.specVal}>Hand-Carved Botanical Flora with Vintage Milgrain</span>
                    </div>
                    <div className={styles.specRow}>
                      <span className={styles.specName}>Prong Setting</span>
                      <span className={styles.specVal}>4-Corner Reinforced Needle Prongs</span>
                    </div>
                    <div className={styles.specRow}>
                      <span className={styles.specName}>Band Width</span>
                      <span className={styles.specVal}>1.8mm – 2.0mm Delicate Taper</span>
                    </div>
                    <div className={styles.specRow}>
                      <span className={styles.specName}>Comfort Fit</span>
                      <span className={styles.specVal}>Yes, silky rounded inner shank for daily wear</span>
                    </div>
                    <div className={styles.specRow}>
                      <span className={styles.specName}>Hallmark & Laser Stamp</span>
                      <span className={styles.specVal}>BIS Hallmarked & Official Atelier Logo Inscribed</span>
                    </div>
                  </div>
                )}

                {activeTab === 'inclusions' && (
                  <div className={styles.specsList}>
                    <div className={styles.specRow}>
                      <span className={styles.specName}>Luxury Presentation Box</span>
                      <span className={styles.specVal}>Signature Forest-Green Velvet Keepsake Ring Box</span>
                    </div>
                    <div className={styles.specRow}>
                      <span className={styles.specName}>Diamond Certificate</span>
                      <span className={styles.specVal}>Official IGI / Atelier Authenticity Certificate</span>
                    </div>
                    <div className={styles.specRow}>
                      <span className={styles.specName}>Complimentary Gift</span>
                      <span className={styles.specVal}>Free Pair of Matching Diamond Studs or Pendant</span>
                    </div>
                    <div className={styles.specRow}>
                      <span className={styles.specName}>Travel Pouch</span>
                      <span className={styles.specVal}>Ultra-Soft Suede Pouch & Microfiber Cloth</span>
                    </div>
                  </div>
                )}

                {activeTab === 'shipping' && (
                  <div className={styles.specsList}>
                    <div className={styles.specRow}>
                      <span className={styles.specName}>Dispatch & Delivery</span>
                      <span className={styles.specVal}>5–7 Business Days with Express Courier</span>
                    </div>
                    <div className={styles.specRow}>
                      <span className={styles.specName}>Transit Insurance</span>
                      <span className={styles.specVal}>100% Fully Insured door-to-door delivery</span>
                    </div>
                    <div className={styles.specRow}>
                      <span className={styles.specName}>Return Window</span>
                      <span className={styles.specVal}>30-Day Hassle-Free Returns & Full Refund Guarantee</span>
                    </div>
                    <div className={styles.specRow}>
                      <span className={styles.specName}>Payment Terms</span>
                      <span className={styles.specVal} style={{ color: '#d7bc85', fontWeight: '600' }}>
                        100% Cash on Delivery (COD) · Pay upon delivery
                      </span>
                    </div>
                    <div className={styles.specRow}>
                      <span className={styles.specName}>Lifetime Warranty</span>
                      <span className={styles.specVal}>Complimentary Annual Cleaning, Prong Checks & Polish</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* ACTION BUTTONS (ORDER, INQUIRE & ADD TO BAG) */}
            <div className={styles.actionSection}>
              {onPlaceOrder && (
                <>
                  <button
                    type="button"
                    className={styles.orderNowBtn}
                    onClick={handleOrderNow}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                    </svg>
                    ✦ COMMISSION &amp; ORDER THIS PIECE ({displayInr})
                  </button>
                  <div style={{ fontSize: '0.72rem', color: '#34d399', textAlign: 'center', marginTop: '-0.35rem', marginBottom: '0.35rem', letterSpacing: '0.04em' }}>
                    💵 All Orders Cash on Delivery (COD) · Pay only after doorstep unboxing
                  </div>
                </>
              )}

              <button
                type="button"
                className={styles.inquireBtn}
                onClick={handleInquire}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
                INQUIRE VIA ATELIER CONCIERGE
              </button>

              <div className={styles.secondaryBtnRow}>
                <button
                  type="button"
                  className={styles.bagBtn}
                  onClick={handleBag}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                    <line x1="3" y1="6" x2="21" y2="6" />
                    <path d="M16 10a4 4 0 0 1-8 0" />
                  </svg>
                  ADD TO SELECTION BAG
                </button>

                <button
                  type="button"
                  className={`${styles.wishlistBtn} ${isWishlisted ? styles.activeWishlistBtn : ''}`}
                  onClick={() => onToggleWishlist && onToggleWishlist(product)}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill={isWishlisted ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                  </svg>
                  {isWishlisted ? 'SAVED TO WISHLIST' : 'SAVE TO WISHLIST'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4K High Resolution Diamond Lightbox Modal */}
      <ImageLightboxModal
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        mediaList={mediaList}
        initialIndex={selectedImg}
        productTitle={product.name}
      />

      {/* International Ring Size Guide Modal */}
      <RingSizeGuideModal
        isOpen={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        onSelectSize={(sz) => setSelectedSize(sz)}
      />
    </div>
  );
}
