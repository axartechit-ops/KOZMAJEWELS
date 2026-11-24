'use client';

import { useState, useEffect, useMemo, useRef, use, Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import InquiryModal from '@/components/InquiryModal';
import OrderModal from '@/components/OrderModal';
import SideDrawer from '@/components/SideDrawer';
import Toast from '@/components/Toast';
import ImageLightboxModal from '@/components/ImageLightboxModal';
import RingSizeGuideModal from '@/components/RingSizeGuideModal';
import GlassLoader, { GlassCardSkeleton, GlassScrollIndicator } from '@/components/GlassLoader';
import { getStoredShapeRings, fetchLiveRingsFromUpstash, generateAutomaticSku } from '@/data/shapeRings';
import { getStoredLabGrownRings, getStoredMoissaniteRings, fetchLiveLabGrownRingsFromUpstash, fetchLiveMoissaniteRingsFromUpstash } from '@/data/trendyRings';
import { getStoredFeaturedEditConfig, fetchLiveFeaturedEditConfigFromUpstash } from '@/data/featuredEditData';
import { METAL_OPTIONS, CARAT_OPTIONS, RING_SIZES } from '@/components/QuickViewModal';
import styles from './productPage.module.css';

function ProductDetailContent({ params }) {
  // Unwrap Next.js 15+ dynamic route params
  const resolvedParams = params && typeof params.then === 'function' ? use(params) : params;
  const productId = resolvedParams?.id;

  // Initialize with catalog match immediately
  const initialRing = useMemo(() => {
    if (!productId) return null;
    const allStored = [
      ...getStoredShapeRings(),
      ...getStoredLabGrownRings(),
      ...getStoredMoissaniteRings(),
      ...(getStoredFeaturedEditConfig()?.items || [])
    ];
    return allStored.find((r) => r.id === productId || r.handle === productId) || null;
  }, [productId]);

  const [ring, setRing] = useState(initialRing);
  const [selectedMediaIdx, setSelectedMediaIdx] = useState(0); // 0 = video if present, or photo
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);

  // Variant Configuration
  const [selectedMetal, setSelectedMetal] = useState(() => initialRing?.metal || '18K Yellow Gold');
  const [selectedCarat, setSelectedCarat] = useState(() => {
    if (initialRing?.carat) {
      const cNum = parseFloat(initialRing.carat.replace(/[^0-9.]/g, ''));
      if (cNum) return cNum.toFixed(2);
    }
    return '2.00';
  });
  const [selectedSize, setSelectedSize] = useState('US 7 (Standard)');
  const [activeTab, setActiveTab] = useState('diamond'); // 'diamond' | 'band' | 'inclusions' | 'shipping'
  const [copiedSku, setCopiedSku] = useState(false);
  const [engravingText, setEngravingText] = useState('');
  const [showEngraving, setShowEngraving] = useState(false);

  const getMetalGradient = (metal) => {
    const lbl = metal?.label || '';
    if (lbl.includes('Yellow') || lbl.includes('10K')) {
      return 'radial-gradient(circle at 35% 35%, #fff5c0 0%, #e6be53 45%, #9c7b20 100%)';
    }
    if (lbl.includes('Rose')) {
      return 'radial-gradient(circle at 35% 35%, #ffebe3 0%, #e8a593 45%, #b5604b 100%)';
    }
    if (lbl.includes('Platinum')) {
      return 'radial-gradient(circle at 35% 35%, #f4f6f8 0%, #cbd2d9 50%, #7b8590 100%)';
    }
    return 'radial-gradient(circle at 35% 35%, #ffffff 0%, #e2e6eb 50%, #9ba3ab 100%)';
  };

  // Interactive Loupe & Lightbox Inspection State
  const [isHoveringZoom, setIsHoveringZoom] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 50, y: 50 });
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  // Progressive Scroll to Load Atelier Recommendations
  const [relatedVisibleCount, setRelatedVisibleCount] = useState(4);
  const [isLoadingRelated, setIsLoadingRelated] = useState(false);
  const relatedObserverRef = useRef(null);

  const relatedRings = useMemo(() => {
    const all = [
      ...getStoredShapeRings(),
      ...getStoredLabGrownRings(),
      ...getStoredMoissaniteRings(),
    ];
    return all.filter((r) => r.id !== productId && r.handle !== productId);
  }, [productId]);

  useEffect(() => {
    const target = relatedObserverRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && relatedVisibleCount < relatedRings.length && !isLoadingRelated) {
          setIsLoadingRelated(true);
          setTimeout(() => {
            setRelatedVisibleCount((prev) => Math.min(prev + 4, relatedRings.length));
            setIsLoadingRelated(false);
          }, 350);
        }
      },
      {
        rootMargin: '180px',
        threshold: 0.05
      }
    );

    observer.observe(target);
    return () => {
      if (target) observer.unobserve(target);
    };
  }, [relatedVisibleCount, relatedRings.length, isLoadingRelated]);

  // Mobile Touch Swipe Handling
  const [touchStartX, setTouchStartX] = useState(null);
  const [touchEndX, setTouchEndX] = useState(null);

  const handleTouchStart = (e) => {
    if (e.targetTouches && e.targetTouches.length > 0) {
      setTouchStartX(e.targetTouches[0].clientX);
      setTouchEndX(e.targetTouches[0].clientX);
    }
  };

  const handleTouchMove = (e) => {
    if (e.targetTouches && e.targetTouches.length > 0) {
      setTouchEndX(e.targetTouches[0].clientX);
    }
  };

  const handleTouchEnd = () => {
    if (touchStartX === null || touchEndX === null) return;
    const distance = touchStartX - touchEndX;
    const threshold = 40;
    if (distance > threshold && mediaList.length > 1) {
      setSelectedMediaIdx((prev) => (prev + 1) % mediaList.length);
    } else if (distance < -threshold && mediaList.length > 1) {
      setSelectedMediaIdx((prev) => (prev - 1 + mediaList.length) % mediaList.length);
    }
    setTouchStartX(null);
    setTouchEndX(null);
  };

  const handlePrevMedia = (e) => {
    e.stopPropagation();
    if (mediaList.length > 1) {
      setSelectedMediaIdx((prev) => (prev - 1 + mediaList.length) % mediaList.length);
    }
  };

  const handleNextMedia = (e) => {
    e.stopPropagation();
    if (mediaList.length > 1) {
      setSelectedMediaIdx((prev) => (prev + 1) % mediaList.length);
    }
  };

  // Storefront Global State
  const [wishlist, setWishlist] = useState([]);
  const [cart, setCart] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerView, setDrawerView] = useState('cart');
  const [inquiryModalOpen, setInquiryModalOpen] = useState(false);
  const [inquiryData, setInquiryData] = useState({});
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  // Find ring in catalog
  useEffect(() => {
    if (!productId) return;
    const allStored = [
      ...getStoredShapeRings(),
      ...getStoredLabGrownRings(),
      ...getStoredMoissaniteRings(),
      ...(getStoredFeaturedEditConfig()?.items || [])
    ];
    const found = allStored.find((r) => r.id === productId || r.handle === productId);

    if (found) {
      setRing(found);
      if (found.metal) setSelectedMetal(found.metal);
      if (found.carat) {
        const cNum = parseFloat(found.carat.replace(/[^0-9.]/g, ''));
        if (cNum) setSelectedCarat(cNum.toFixed(2));
      }
    } else {
      // Also fetch live from Upstash
      Promise.all([
        fetchLiveRingsFromUpstash(),
        fetchLiveLabGrownRingsFromUpstash(),
        fetchLiveMoissaniteRingsFromUpstash(),
        fetchLiveFeaturedEditConfigFromUpstash()
      ]).then(([r1, r2, r3, feConfig]) => {
        const liveCatalog = [
          ...(r1 || []),
          ...(r2 || []),
          ...(r3 || []),
          ...(feConfig?.items || [])
        ];
        const liveFound = liveCatalog.find((r) => r.id === productId || r.handle === productId);
        if (liveFound) {
          setRing(liveFound);
          if (liveFound.metal) setSelectedMetal(liveFound.metal);
          if (liveFound.carat) {
            const cNum = parseFloat(liveFound.carat.replace(/[^0-9.]/g, ''));
            if (cNum) setSelectedCarat(cNum.toFixed(2));
          }
        }
      });
    }
  }, [productId]);

  const addToast = (message) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  // Build media items list (Video first if available, followed by images)
  const mediaList = useMemo(() => {
    if (!ring) return [];
    const list = [];
    const videoSrc = ring.video;
    if (videoSrc) {
      list.push({
        type: 'video',
        src: videoSrc,
        poster: ring.images?.[0] || ring.image,
        label: 'Ring Live 360° Video'
      });
    }
    const ringImages = ring.images && ring.images.length > 0 ? ring.images : [ring.image];
    ringImages.forEach((img, idx) => {
      list.push({
        type: 'image',
        src: img,
        label: `View ${idx + 1}`
      });
    });
    return list;
  }, [ring]);

  // Base price extraction
  const rawInrNum = useMemo(() => {
    if (!ring?.priceInr) return 198000;
    const cleaned = String(ring.priceInr).replace(/[^0-9]/g, '');
    return parseInt(cleaned, 10) || 198000;
  }, [ring?.priceInr]);

  // Dynamic pricing calculation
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

  // Dynamic SKU generation
  const activeSku = useMemo(() => {
    if (!ring) return 'CDR516-18KY-200-SZ07';
    return generateAutomaticSku({
      shape: ring.shape || 'emerald',
      metal: selectedMetal,
      carat: selectedCarat,
      size: selectedSize,
      baseSku: ring.sku || ''
    });
  }, [ring, selectedMetal, selectedCarat, selectedSize]);

  const handleCopySku = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard?.writeText(activeSku);
      setCopiedSku(true);
      setTimeout(() => setCopiedSku(false), 2000);
    }
  };

  const handleInquire = () => {
    const engravingNote = engravingText ? ` · Engraved: "${engravingText}"` : '';
    setInquiryData({
      piece: `${ring?.name} (${selectedMetal} · ${selectedCarat} Ct · Size ${selectedSize}${engravingNote})`,
      message: `I would like to inquire about the ${ring?.name} (SKU: ${activeSku}) configured in ${selectedMetal} with a ${selectedCarat} Ct diamond (Size: ${selectedSize}${engravingNote}) priced at ${displayInr}. Please advise on certification details and delivery schedule.`
    });
    setInquiryModalOpen(true);
  };

  const handleAddToCart = () => {
    if (!ring) return;
    const configuredItem = {
      ...ring,
      id: `${ring.id}-${selectedMetal}-${selectedCarat}-${selectedSize}${engravingText ? `-${engravingText}` : ''}`,
      name: ring.name,
      sku: activeSku,
      selectedMetal,
      selectedCarat: `${selectedCarat} CT`,
      selectedSize,
      engraving: engravingText || undefined,
      priceInr: displayInr,
      priceUsd: displayUsd
    };

    setCart((prev) => {
      const exists = prev.some((p) => p.sku === activeSku);
      if (exists) {
        addToast(`"${ring.name}" is already in your Selection Bag`);
        return prev;
      }
      addToast(`Added "${ring.name}" (${activeSku}) to Selection Bag`);
      return [...prev, configuredItem];
    });
  };

  const isWishlisted = ring ? wishlist.some((w) => w.id === ring.id) : false;

  const handleToggleWishlist = () => {
    if (!ring) return;
    setWishlist((prev) => {
      const exists = prev.some((w) => w.id === ring.id);
      if (exists) {
        addToast(`Removed "${ring.name}" from Wishlist`);
        return prev.filter((w) => w.id !== ring.id);
      } else {
        addToast(`Saved "${ring.name}" to Wishlist`);
        return [...prev, ring];
      }
    });
  };

  const [loadTimedOut, setLoadTimedOut] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setLoadTimedOut(true), 2500);
    return () => clearTimeout(timer);
  }, []);

  if (!ring) {
    if (loadTimedOut) {
      return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: '#111210', color: '#d7bc85', letterSpacing: '0.1em', padding: '20px', textAlign: 'center' }}>
          <div style={{ fontSize: '1.8rem', marginBottom: '16px' }}>✦</div>
          <h2 style={{ fontFamily: 'Playfair Display, serif', color: '#f5f0eb', marginBottom: '12px', fontSize: '1.5rem' }}>Piece Not Found</h2>
          <p style={{ color: '#888', maxWidth: '420px', marginBottom: '24px', fontSize: '0.9rem', lineHeight: 1.6 }}>
            This jewelry piece is not in the live collection or has been removed.
          </p>
          <Link href="/" style={{ padding: '12px 28px', background: '#c5a880', color: '#0d0d0d', fontWeight: 600, textDecoration: 'none', fontSize: '0.8rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            Return to Storefront
          </Link>
        </div>
      );
    }
    return <GlassLoader mode="product-skeleton" />;
  }

  const currentMedia = mediaList[selectedMediaIdx] || mediaList[0];
  const shapeTitle = ring.shape ? ring.shape.charAt(0).toUpperCase() + ring.shape.slice(1) : 'Emerald';

  return (
    <div className={styles.pageContainer}>
      {/* Navigation Header */}
      <Navbar
        onOpenInquire={() => {
          setInquiryData({ piece: `${ring.name} (${activeSku})` });
          setInquiryModalOpen(true);
        }}
        wishlistCount={wishlist.length}
        cartCount={cart.length}
        onOpenWishlist={() => {
          setDrawerView('wishlist');
          setDrawerOpen(true);
        }}
        onOpenCart={() => {
          setDrawerView('cart');
          setDrawerOpen(true);
        }}
      />

      <main className={styles.mainContent}>
        <div className="site-container">
          {/* Breadcrumb Navigation */}
          <nav className={styles.breadcrumbNav} aria-label="Breadcrumb">
            <Link href="/" className={styles.breadcrumbLink}>Home</Link>
            <span className={styles.breadcrumbSep}>/</span>
            <Link
              href="/"
              className={styles.breadcrumbLink}
              onClick={() => {
                try { sessionStorage.setItem('kozma_scroll_target', 'shop-by-shape'); } catch (err) {}
              }}
            >
              Engagement Rings
            </Link>
            <span className={styles.breadcrumbSep}>/</span>
            <Link
              href="/"
              className={styles.breadcrumbLink}
              onClick={() => {
                try { sessionStorage.setItem('kozma_scroll_target', 'shop-by-shape'); } catch (err) {}
              }}
            >
              {shapeTitle} Cut Rings
            </Link>
            <span className={`${styles.breadcrumbSep} ${styles.breadcrumbDesktopOnly}`}>/</span>
            <span className={`${styles.breadcrumbCurrent} ${styles.breadcrumbDesktopOnly}`} title={ring.name}>{ring.name}</span>
          </nav>

          {/* Product Layout Grid */}
          <div className={styles.productGrid}>
            {/* LEFT: MEDIA SHOWCASE (VIDEO & PHOTOS) */}
            <div className={styles.mediaSection}>
              <div
                className={styles.mainMediaWrapper}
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
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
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
                    src={currentMedia?.src || ring.image}
                    alt={ring.name}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 650px"
                    className={styles.mainImage}
                    style={{
                      transform: isHoveringZoom ? 'scale(2.3)' : 'scale(1)',
                      transformOrigin: `${zoomPosition.x}% ${zoomPosition.y}%`
                    }}
                  />
                )}

                <div className={styles.mediaOverlayBadge}>
                  {currentMedia?.type === 'video' ? (
                    <>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                        <polygon points="5 3 19 12 5 21 5 3" />
                      </svg>
                      LIVE 360° VIDEO
                    </>
                  ) : (
                    <>{selectedCarat} CT · {selectedMetal.split(' ')[0]}</>
                  )}
                </div>

                {/* Media Counter Badge */}
                <div className={styles.mediaCounterBadge}>
                  {selectedMediaIdx + 1} / {mediaList.length}
                </div>

                {/* Floating Chevron Navigation Arrows (Mobile & Desktop) */}
                {mediaList.length > 1 && (
                  <>
                    <button
                      type="button"
                      className={`${styles.mediaNavBtn} ${styles.mediaNavPrev}`}
                      onClick={handlePrevMedia}
                      aria-label="Previous view"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="15 18 9 12 15 6" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      className={`${styles.mediaNavBtn} ${styles.mediaNavNext}`}
                      onClick={handleNextMedia}
                      aria-label="Next view"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </button>
                  </>
                )}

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
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="11" cy="11" r="8" />
                      <line x1="21" y1="21" x2="16.65" y2="16.65" />
                      <line x1="11" y1="8" x2="11" y2="14" />
                      <line x1="8" y1="11" x2="14" y2="11" />
                    </svg>
                    <span>4K Inspect</span>
                  </button>
                )}
              </div>

              {/* Mobile Slide Dots (for instant touch feedback) */}
              {mediaList.length > 1 && (
                <div className={styles.mobilePaginationDots}>
                  {mediaList.map((_, dotIdx) => (
                    <button
                      key={dotIdx}
                      type="button"
                      className={`${styles.mobileDot} ${selectedMediaIdx === dotIdx ? styles.activeMobileDot : ''}`}
                      onClick={() => setSelectedMediaIdx(dotIdx)}
                      aria-label={`Go to view ${dotIdx + 1}`}
                    />
                  ))}
                </div>
              )}

              {/* Thumbnails Gallery Strip */}
              <div className={styles.thumbnailStrip}>
                {mediaList.map((media, idx) => {
                  const isActive = selectedMediaIdx === idx;
                  return (
                    <button
                      key={`${media.src}-${idx}`}
                      type="button"
                      className={`${styles.thumbBtn} ${isActive ? styles.activeThumb : ''}`}
                      onClick={() => setSelectedMediaIdx(idx)}
                      aria-label={`View ${media.label}`}
                    >
                      {media.type === 'video' ? (
                        <>
                          <Image
                            src={media.poster || ring.image}
                            alt="Video thumbnail"
                            fill
                            sizes="80px"
                            className={styles.thumbImg}
                          />
                          <div className={styles.videoThumbBadge}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                              <circle cx="12" cy="12" r="10" fill="rgba(0,0,0,0.6)" />
                              <polygon points="10 8 16 12 10 16 10 8" fill="#d7bc85" />
                            </svg>
                            <span>VIDEO</span>
                          </div>
                        </>
                      ) : (
                        <Image
                          src={media.src}
                          alt={media.label}
                          fill
                          sizes="80px"
                          className={styles.thumbImg}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Key Atelier Trust Badges */}
              <div className={styles.trustGrid}>
                <div className={styles.trustItem}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <rect x="1" y="3" width="15" height="13" />
                    <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                    <circle cx="5.5" cy="18.5" r="2.5" />
                    <circle cx="18.5" cy="18.5" r="2.5" />
                  </svg>
                  <span>Free Insured Doorstep Delivery</span>
                </div>
                <div className={styles.trustItem}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                  <span>IGI / Atelier Authenticity Certificate</span>
                </div>
                <div className={styles.trustItem}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                    <path d="M3 3v5h5" />
                  </svg>
                  <span>30-Day Risk-Free Returns & Full Refund</span>
                </div>
                <div className={styles.trustItem}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                  <span>Complimentary Bridal Diamond Gift</span>
                </div>
              </div>
            </div>

            {/* RIGHT: PRODUCT INFO & VARIANT CONFIGURATION */}
            <div className={styles.infoSection}>
              <div className={styles.topBadgeRow}>
                <span className={styles.vintageTag}>VINTAGE BRIDAL ATELIER</span>
                <button
                  type="button"
                  className={styles.skuBadgeBtn}
                  onClick={handleCopySku}
                  title={`Click to copy exact SKU: ${activeSku}`}
                >
                  <span className={styles.skuLabel}>SKU:</span>
                  <span className={styles.skuCode} title={activeSku}>{activeSku}</span>
                  {copiedSku && <span className={styles.skuCopied}>Copied!</span>}
                </button>
              </div>

              {/* Reviews Summary */}
              <div className={styles.reviewStarsRow}>
                <div className={styles.stars}>★★★★★</div>
                <span className={styles.reviewCount}>4.9 / 5.0 (48 Verified Customer Reviews)</span>
              </div>

              {/* Title & Subtitle */}
              <h1 className={styles.productTitle}>{ring.name}</h1>
              <p className={styles.productSubtitle}>
                {ring.subtitle || 'Engraved Floral Gold Band with Pavé Accents | Vintage-Inspired Bridal Ring'}
              </p>

              {/* Price Card */}
              <div className={styles.priceCard}>
                <div className={styles.pricePrimaryRow}>
                  <div className={styles.inrPrice}>{displayInr}</div>
                  <div className={styles.compareInr}>{compareInr}</div>
                  <span className={styles.saveBadge}>SAVE 20%</span>
                </div>
                <div className={styles.priceSecondaryRow}>
                  <span className={styles.usdPrice}>{displayUsd}</span>
                  <span className={styles.compareUsd}>{compareUsd}</span>
                  <span className={styles.taxNote}>· All Duties, Taxes &amp; Transit Insurance Included</span>
                </div>
              </div>

              {/* Quick Reassurance Pill Bar (Mobile & Desktop) */}
              <div className={styles.quickReassuranceBar}>
                <span className={styles.reassurancePill}>✦ Free Armored Delivery</span>
                <span className={styles.reassurancePill}>✦ IGI Certified</span>
                <span className={styles.reassurancePill}>✦ 30-Day Returns</span>
                <span className={styles.reassurancePill}>✦ 100% Cash on Delivery</span>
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

              <p className={styles.descriptionParagraph}>
                {ring.description ||
                  'Featuring a stunning emerald-cut lab grown diamond in a secure gold setting, this vintage-inspired ring showcases an intricately engraved floral band and delicate pavé diamond accents. The combination of classic Art Deco details and luxurious craftsmanship celebrates everlasting love with sophisticated style.'}
              </p>

              {/* VARIANT CONFIGURATOR */}
              <div className={styles.optionsSection}>
                {/* 1. Metal Selection */}
                <div className={styles.optionBlock}>
                  <div className={styles.optionHeader}>
                    <span className={styles.optionLabel}>1. SELECT METAL &amp; PURITY</span>
                    <span className={styles.optionSelectedVal}>{selectedMetal}</span>
                  </div>
                  <div className={styles.metalGrid}>
                    {METAL_OPTIONS.map((metal) => {
                      const isSelected = selectedMetal === metal.label;
                      return (
                        <button
                          key={metal.id}
                          type="button"
                          className={`${styles.metalChip} ${isSelected ? styles.activeChip : ''}`}
                          onClick={() => setSelectedMetal(metal.label)}
                        >
                          <span className={styles.metalSwatch} style={{ background: getMetalGradient(metal) }} />
                          <span>{metal.short}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Carat Weight Selection */}
                <div className={styles.optionBlock}>
                  <div className={styles.optionHeader}>
                    <span className={styles.optionLabel}>2. CENTER STONE CARAT</span>
                    <span className={styles.optionSelectedVal}>{selectedCarat} CT</span>
                  </div>
                  <div className={styles.caratGrid}>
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

                {/* 3. Ring Size Selection */}
                <div className={styles.optionBlock}>
                  <div className={styles.optionHeader}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                      <span className={styles.optionLabel}>3. SELECT RING SIZE</span>
                      <button
                        type="button"
                        className={styles.sizeGuideLinkBtn}
                        onClick={() => setSizeGuideOpen(true)}
                      >
                        ✦ Sizing Guide
                      </button>
                    </div>
                    <span className={styles.optionSelectedVal}>{selectedSize}</span>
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
                    <span className={styles.sizeNote}>
                      Complimentary 1-time free resizing included.
                    </span>
                  </div>

                  {/* Complimentary Laser Engraving Option */}
                  <div className={styles.engravingBlock}>
                    <button
                      type="button"
                      className={styles.engravingToggleBtn}
                      onClick={() => setShowEngraving((prev) => !prev)}
                    >
                      <span className={styles.engravingToggleIcon}>✦</span>
                      <span>
                        {showEngraving
                          ? 'Remove Custom Laser Engraving'
                          : '+ Complimentary Laser Engraving (Free Inside Band)'}
                      </span>
                    </button>
                    {showEngraving && (
                      <div className={styles.engravingInputRow}>
                        <input
                          type="text"
                          maxLength={24}
                          value={engravingText}
                          onChange={(e) => setEngravingText(e.target.value)}
                          placeholder="e.g. Forever & Always, 12.04.24, A & S"
                          className={styles.engravingInput}
                        />
                        <span className={styles.engravingCounter}>{24 - engravingText.length} left</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Dynamic Dispatch & Insured Transit Notice */}
              <div className={styles.deliveryEstimator}>
                <span className={styles.deliveryIcon}>✦</span>
                <span>
                  Order in solid gold or platinum today &bull; Handcrafted, certified &amp; dispatched by our master jewelers with insured armored delivery.
                </span>
              </div>

              {/* Stock Status */}
              <div className={styles.stockStatus}>
                <span className={styles.stockDot} />
                <span>In Stock &middot; Handcrafted &amp; Dispatched within 5–7 Business Days</span>
              </div>

              {/* Primary Actions */}
              <div className={styles.actionBlock}>
                <button
                  type="button"
                  className={styles.orderPrimaryBtn}
                  onClick={() => setOrderModalOpen(true)}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                  ✦ COMMISSION & ORDER THIS PIECE ({displayInr})
                </button>

                <button
                  type="button"
                  className={styles.inquirePrimaryBtn}
                  onClick={handleInquire}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                  INQUIRE VIA ATELIER CONCIERGE
                </button>

                <div className={styles.secondaryRow}>
                  <button
                    type="button"
                    className={styles.bagBtn}
                    onClick={handleAddToCart}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                      <line x1="3" y1="6" x2="21" y2="6" />
                      <path d="M16 10a4 4 0 0 1-8 0" />
                    </svg>
                    ADD TO SELECTION BAG
                  </button>

                  <button
                    type="button"
                    className={`${styles.wishlistBtn} ${isWishlisted ? styles.activeWishlistBtn : ''}`}
                    onClick={handleToggleWishlist}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill={isWishlisted ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
                      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                    </svg>
                    {isWishlisted ? 'SAVED TO WISHLIST' : 'SAVE TO WISHLIST'}
                  </button>
                </div>
              </div>

              {/* SPECIFICATION ACCORDION / TABS */}
              <div className={styles.accordionsContainer}>
                <div className={styles.tabNavigation}>
                  <button
                    type="button"
                    className={`${styles.tabBtn} ${activeTab === 'diamond' ? styles.activeTabBtn : ''}`}
                    onClick={() => setActiveTab('diamond')}
                  >
                    Diamond Details
                  </button>
                  <button
                    type="button"
                    className={`${styles.tabBtn} ${activeTab === 'band' ? styles.activeTabBtn : ''}`}
                    onClick={() => setActiveTab('band')}
                  >
                    Band &amp; Setting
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
                    Shipping &amp; Returns
                  </button>
                </div>

                <div className={styles.tabPanel}>
                  {activeTab === 'diamond' && (
                    <div className={styles.specsTable}>
                      <div className={styles.specRow}>
                        <span className={styles.specKey}>Center Stone Cut</span>
                        <span className={styles.specValue}>{shapeTitle} Cut (Hall-of-Mirrors Step Facets)</span>
                      </div>
                      <div className={styles.specRow}>
                        <span className={styles.specKey}>Selected Weight</span>
                        <span className={styles.specValue}>{selectedCarat} Carats</span>
                      </div>
                      <div className={styles.specRow}>
                        <span className={styles.specKey}>Color Grade</span>
                        <span className={styles.specValue}>E – F (Exceptional Colorless)</span>
                      </div>
                      <div className={styles.specRow}>
                        <span className={styles.specKey}>Clarity Grade</span>
                        <span className={styles.specValue}>VVS1 – VS1 (Flawless Eye-Clean)</span>
                      </div>
                      <div className={styles.specRow}>
                        <span className={styles.specKey}>Side Stones</span>
                        <span className={styles.specValue}>Round Brilliant Micro-Pavé (~0.35 CTW)</span>
                      </div>
                      <div className={styles.specRow}>
                        <span className={styles.specKey}>Stone Provenance</span>
                        <span className={styles.specValue}>Certified Sustainable Lab-Grown Diamond</span>
                      </div>
                    </div>
                  )}

                  {activeTab === 'band' && (
                    <div className={styles.specsTable}>
                      <div className={styles.specRow}>
                        <span className={styles.specKey}>Precious Metal</span>
                        <span className={styles.specValue}>{selectedMetal}</span>
                      </div>
                      <div className={styles.specRow}>
                        <span className={styles.specKey}>Band Architecture</span>
                        <span className={styles.specValue}>Hand-Carved Botanical Flora with Antique Milgrain</span>
                      </div>
                      <div className={styles.specRow}>
                        <span className={styles.specKey}>Setting Mount</span>
                        <span className={styles.specValue}>4-Corner Reinforced Needle Claw Prongs</span>
                      </div>
                      <div className={styles.specRow}>
                        <span className={styles.specKey}>Band Width</span>
                        <span className={styles.specValue}>1.8mm – 2.0mm Delicate Taper</span>
                      </div>
                      <div className={styles.specRow}>
                        <span className={styles.specKey}>Comfort Fit</span>
                        <span className={styles.specValue}>Yes, contoured silky inner shank</span>
                      </div>
                    </div>
                  )}

                  {activeTab === 'inclusions' && (
                    <div className={styles.specsTable}>
                      <div className={styles.specRow}>
                        <span className={styles.specKey}>Luxury Presentation Box</span>
                        <span className={styles.specValue}>Signature Velvet Keepsake Ring Box &amp; Gift Bag</span>
                      </div>
                      <div className={styles.specRow}>
                        <span className={styles.specKey}>Certificate</span>
                        <span className={styles.specValue}>Official IGI / Atelier Authenticity Certificate</span>
                      </div>
                      <div className={styles.specRow}>
                        <span className={styles.specKey}>Complimentary Gift</span>
                        <span className={styles.specValue}>Free Matching Moissanite/Diamond Studs with Order</span>
                      </div>
                      <div className={styles.specRow}>
                        <span className={styles.specKey}>Care Kit</span>
                        <span className={styles.specValue}>Ultra-Soft Suede Pouch &amp; Microfiber Polishing Cloth</span>
                      </div>
                    </div>
                  )}

                  {activeTab === 'shipping' && (
                    <div className={styles.specsTable}>
                      <div className={styles.specRow}>
                        <span className={styles.specKey}>Dispatch &amp; Courier</span>
                        <span className={styles.specValue}>5–7 Business Days with Express Insured Courier</span>
                      </div>
                      <div className={styles.specRow}>
                        <span className={styles.specKey}>Transit Insurance</span>
                        <span className={styles.specValue}>100% Fully Insured door-to-door delivery</span>
                      </div>
                      <div className={styles.specRow}>
                        <span className={styles.specKey}>Return Guarantee</span>
                        <span className={styles.specValue}>30-Day Hassle-Free Returns &amp; Full Refund</span>
                      </div>
                      <div className={styles.specRow}>
                        <span className={styles.specKey}>Payment Terms</span>
                        <span className={styles.specValue} style={{ color: '#d7bc85', fontWeight: '600' }}>
                          100% Cash on Delivery (COD) — Zero advance needed, pay upon doorstep inspection
                        </span>
                      </div>
                      <div className={styles.specRow}>
                        <span className={styles.specKey}>Warranty</span>
                        <span className={styles.specValue}>Lifetime Manufacturing Warranty &amp; Annual Cleaning</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* THE KOZMA ATELIER HERITAGE & PROMISES */}
          <section className={styles.heritageSection}>
            <div className={styles.heritageHeader}>
              <span className={styles.heritageEyebrow}>THE ATELIER STANDARD</span>
              <h2 className={styles.heritageTitle}>Uncompromising Craftsmanship &amp; Trust</h2>
            </div>
            <div className={styles.heritageGrid}>
              <div className={styles.heritageCard}>
                <div className={styles.heritageIcon}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                </div>
                <h3 className={styles.heritageCardTitle}>Master Bench Forged</h3>
                <p className={styles.heritageCardDesc}>
                  Individually forged in solid gold or 950 platinum with microscopically calibrated needle-claw prongs.
                </p>
              </div>

              <div className={styles.heritageCard}>
                <div className={styles.heritageIcon}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    <path d="m9 12 2 2 4-4" />
                  </svg>
                </div>
                <h3 className={styles.heritageCardTitle}>IGI Certified &amp; Ethical</h3>
                <p className={styles.heritageCardDesc}>
                  Accompanied by an official international gemological report verifying color, clarity, and precision step cut.
                </p>
              </div>

              <div className={styles.heritageCard}>
                <div className={styles.heritageIcon}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <rect x="1" y="3" width="15" height="13" />
                    <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                    <circle cx="5.5" cy="18.5" r="2.5" />
                    <circle cx="18.5" cy="18.5" r="2.5" />
                  </svg>
                </div>
                <h3 className={styles.heritageCardTitle}>Armored Insured Transit</h3>
                <p className={styles.heritageCardDesc}>
                  Dispatched in tamper-evident security packaging with 100% insured transit and zero-risk Cash on Delivery (COD).
                </p>
              </div>

              <div className={styles.heritageCard}>
                <div className={styles.heritageIcon}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                    <path d="M3 3v5h5" />
                  </svg>
                </div>
                <h3 className={styles.heritageCardTitle}>Lifetime Atelier Care</h3>
                <p className={styles.heritageCardDesc}>
                  Complimentary 1-time ring resizing, annual ultrasonic deep cleaning, and lifetime manufacturing warranty.
                </p>
              </div>
            </div>
          </section>

          {/* CUSTOMER REVIEWS SECTION (JUST LIKE CLAIRE DIAMONDS) */}
          <section className={styles.reviewsSection}>
            <div className={styles.reviewsHeader}>
              <span className={styles.reviewsEyebrow}>ATELIER CLIENT STORIES</span>
              <h2 className={styles.reviewsTitle}>Customer Reviews &amp; Experiences</h2>
              <p style={{ color: '#8c877e', fontSize: '0.88rem' }}>
                Every ring is handcrafted by our master artisans to tell an unforgettable story of timeless devotion.
              </p>
            </div>

            <div className={styles.reviewsGrid}>
              <div className={styles.reviewCard}>
                <div className={styles.reviewCardStars}>★★★★★</div>
                <h3 className={styles.reviewCardTitle}>Absolutely Breathtaking in Person!</h3>
                <p className={styles.reviewCardBody}>
                  &ldquo;The video was stunning, but opening the luxury velvet box in person took my breath away. The hand-engraved floral band and the step-cut clarity of the emerald diamond catch light like nothing I have ever seen.&rdquo;
                </p>
                <div className={styles.reviewerMeta}>
                  <span className={styles.reviewerName}>Sophia &amp; Julian M.</span>
                  <span className={styles.verifiedBadge}>✓ Verified Buyer</span>
                </div>
              </div>

              <div className={styles.reviewCard}>
                <div className={styles.reviewCardStars}>★★★★★</div>
                <h3 className={styles.reviewCardTitle}>The Vintage Floral Detailing is Perfection</h3>
                <p className={styles.reviewCardBody}>
                  &ldquo;I ordered this ring in 18K yellow gold with a 3-carat center stone. The craftsmanship is museum-quality. The comfort fit band makes wearing it every day an absolute joy. Highly recommend!&rdquo;
                </p>
                <div className={styles.reviewerMeta}>
                  <span className={styles.reviewerName}>Elena R.</span>
                  <span className={styles.verifiedBadge}>✓ Verified Buyer</span>
                </div>
              </div>

              <div className={styles.reviewCard}>
                <div className={styles.reviewCardStars}>★★★★★</div>
                <h3 className={styles.reviewCardTitle}>Exceptional Service &amp; Quick Delivery</h3>
                <p className={styles.reviewCardBody}>
                  &ldquo;From customizing the ring size to answering questions about the diamond certification, the atelier team was wonderful. The ring arrived fully insured in a gorgeous box with the certificate.&rdquo;
                </p>
                <div className={styles.reviewerMeta}>
                  <span className={styles.reviewerName}>Marcus T.</span>
                  <span className={styles.verifiedBadge}>✓ Verified Buyer</span>
                </div>
              </div>
            </div>
          </section>

          {/* CURATED ATELIER RECOMMENDATIONS - SCROLL TO LOAD */}
          {relatedRings.length > 0 && (
            <section className={styles.relatedSection}>
              <div className={styles.relatedHeader}>
                <span className={styles.relatedEyebrow}>HAUTE JOAILLERIE COMPANIONS</span>
                <h2 className={styles.relatedTitle}>You May Also Admire</h2>
                <p className={styles.relatedSubtitle}>
                  Meticulously hand-forged companion pieces and solitaire cuts from our atelier vault.
                </p>
              </div>

              <div className={styles.relatedGrid}>
                {relatedRings.slice(0, relatedVisibleCount).map((r) => (
                  <div key={r.id} className={styles.relatedCard}>
                    <div className={styles.relatedImageBox}>
                      <Link href={`/products/${r.handle || r.id}`}>
                        <Image
                          src={r.image || '/images/ring-solitaire.jpg'}
                          alt={r.name}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 320px"
                          className={styles.relatedImg}
                        />
                      </Link>
                      {r.carat && <span className={styles.relatedBadge}>{r.carat}</span>}
                    </div>
                    <div className={styles.relatedBody}>
                      <span className={styles.relatedSpecs}>{r.specs || '18K Solid Gold · Certified'}</span>
                      <Link href={`/products/${r.handle || r.id}`} className={styles.relatedNameLink}>
                        <h4 className={styles.relatedName}>{r.name}</h4>
                      </Link>
                      <div className={styles.relatedPrice}>{r.priceInr || r.priceUsd}</div>
                    </div>
                  </div>
                ))}

                {isLoadingRelated && <GlassCardSkeleton count={4} />}
              </div>

              {relatedRings.length > relatedVisibleCount && (
                <div ref={relatedObserverRef} style={{ width: '100%', marginTop: '1.5rem' }}>
                  <GlassScrollIndicator
                    current={Math.min(relatedVisibleCount, relatedRings.length)}
                    total={relatedRings.length}
                    loading={isLoadingRelated}
                  />
                </div>
              )}
            </section>
          )}
        </div>
      </main>

      {/* MOBILE STICKY BOTTOM ACTION BAR */}
      <div className={styles.mobileStickyBar}>
        <div className={styles.mobileStickyInfo}>
          <div className={styles.mobileStickyPrice}>{displayInr}</div>
          <div className={styles.mobileStickySubtitle}>
            {selectedCarat} Ct · {selectedMetal.split(' ')[0]}
          </div>
        </div>
        <div className={styles.mobileStickyActions}>
          <button
            type="button"
            className={styles.mobileStickyBagBtn}
            onClick={handleAddToCart}
            aria-label="Add to Selection Bag"
            title="Add to Selection Bag"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
          </button>
          <button
            type="button"
            className={styles.mobileStickyInquireBtn}
            onClick={handleInquire}
            aria-label="Atelier Concierge Inquiry"
            title="Concierge"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          </button>
          <button
            type="button"
            className={styles.mobileStickyOrderBtn}
            onClick={() => setOrderModalOpen(true)}
          >
            <span>COMMISSION NOW</span>
          </button>
        </div>
      </div>

      {/* Footer */}
      <Footer
        onOpenInquire={() => {
          setInquiryData({ piece: `${ring.name} (${activeSku})` });
          setInquiryModalOpen(true);
        }}
      />

      {/* Concierge & Inquire Modal */}
      <InquiryModal
        isOpen={inquiryModalOpen}
        onClose={() => setInquiryModalOpen(false)}
        initialData={inquiryData}
      />

      {/* Atelier Order Placement Modal */}
      {ring && (
        <OrderModal
          isOpen={orderModalOpen}
          onClose={() => setOrderModalOpen(false)}
          item={{
            name: ring.name,
            image: mediaList.find((m) => m.type === 'image')?.src || ring.image,
            metal: selectedMetal,
            carat: `${selectedCarat} Ct`,
            size: selectedSize,
            priceInr: displayInr,
            priceUsd: displayUsd,
            shape: ring.shape || 'round',
            engraving: engravingText || undefined
          }}
          onOrderPlaced={(order) => {
            addToast(`Commission confirmed for ${order.productName}! Reference: ${order.orderId}`);
          }}
        />
      )}

      {/* Side Drawer (Cart & Wishlist) */}
      <SideDrawer
        isOpen={drawerOpen}
        type={drawerView}
        onClose={() => setDrawerOpen(false)}
        items={drawerView === 'cart' ? cart : wishlist}
        onPlaceOrder={(orderItem) => {
          setDrawerOpen(false);
          setOrderModalOpen(true);
        }}
        onRemoveItem={(id) => {
          if (drawerView === 'cart') setCart((prev) => prev.filter((p) => p.sku !== id && p.id !== id));
          else setWishlist((prev) => prev.filter((p) => p.id !== id));
        }}
        onProceedInquiry={(items) => {
          const names = items.map((i) => `${i.name} (${i.sku || ''})`).join(', ');
          setInquiryData({
            piece: names,
            message: `I am interested in acquiring the following pieces from my selection: ${names}.`
          });
          setDrawerOpen(false);
          setInquiryModalOpen(true);
        }}
      />

      {/* 4K High Resolution Diamond Lightbox Modal */}
      <ImageLightboxModal
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        mediaList={mediaList}
        initialIndex={selectedMediaIdx}
        productTitle={ring.name}
      />

      {/* International Ring Size Guide Modal */}
      <RingSizeGuideModal
        isOpen={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        onSelectSize={(sz) => setSelectedSize(sz)}
      />

      {/* Feedback Toast */}
      <Toast toasts={toasts} />
    </div>
  );
}

export default function ProductDetailPage(props) {
  return (
    <Suspense fallback={<GlassLoader mode="product-skeleton" />}>
      <ProductDetailContent {...props} />
    </Suspense>
  );
}
