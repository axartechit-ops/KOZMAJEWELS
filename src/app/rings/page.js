'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import QuickViewModal from '@/components/QuickViewModal';
import OrderModal from '@/components/OrderModal';
import InquiryModal from '@/components/InquiryModal';
import SideDrawer from '@/components/SideDrawer';
import Toast from '@/components/Toast';
import { GlassCardSkeleton, GlassScrollIndicator } from '@/components/GlassLoader';
import { DiamondShapeIcon } from '@/components/DiamondShapeIcons';
import { getStoredShapeRings, fetchLiveRingsFromUpstash } from '@/data/shapeRings';
import { getStoredLabGrownRings, fetchLiveLabGrownRingsFromUpstash, getStoredMoissaniteRings, fetchLiveMoissaniteRingsFromUpstash } from '@/data/trendyRings';
import { getStoredFeaturedEditConfig, fetchLiveFeaturedEditConfigFromUpstash } from '@/data/featuredEditData';
import styles from './rings.module.css';

const SHAPES_LIST = [
  { id: 'ALL', label: 'All Shapes' },
  { id: 'round', label: 'Round' },
  { id: 'oval', label: 'Oval' },
  { id: 'emerald', label: 'Emerald' },
  { id: 'pear', label: 'Pear' },
  { id: 'radiant', label: 'Radiant' },
  { id: 'cushion', label: 'Cushion' },
  { id: 'princess', label: 'Princess' },
  { id: 'marquise', label: 'Marquise' },
  { id: 'asscher', label: 'Asscher' },
  { id: 'heart', label: 'Heart' },
];

const CATEGORIES = [
  { id: 'ALL', label: 'All Rings' },
  { id: 'LAB_GROWN', label: 'Lab Grown Diamonds' },
  { id: 'MOISSANITE', label: 'Moissanite Rings' },
  { id: 'SOLITAIRE', label: 'Solitaire Engagement' },
  { id: 'HALO_VINTAGE', label: 'Halo & Vintage' },
  { id: 'ETERNITY', label: 'Eternity Bands' },
];

const METALS_LIST = [
  'All Metals',
  'Yellow Gold',
  'White Gold',
  'Rose Gold',
  'Platinum'
];

export default function RingsCatalogPage() {
  // Master Pool of Rings
  const [allRings, setAllRings] = useState([]);
  const [isLoadingInitial, setIsLoadingInitial] = useState(true);

  // Filters State
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [activeShape, setActiveShape] = useState('ALL');
  const [activeMetal, setActiveMetal] = useState('All Metals');
  const [sortBy, setSortBy] = useState('featured');
  const [searchQuery, setSearchQuery] = useState('');

  // Pagination & Progressive Infinite Scroll
  const BATCH_SIZE = 12;
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const observerTarget = useRef(null);

  // User Interactive Modals & Drawers
  const [wishlist, setWishlist] = useState([]);
  const [cart, setCart] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [orderModalItem, setOrderModalItem] = useState(null);
  const [inquiryModalOpen, setInquiryModalOpen] = useState(false);
  const [inquiryData, setInquiryData] = useState({});
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerView, setDrawerView] = useState('cart'); // 'cart' | 'wishlist'
  const [toasts, setToasts] = useState([]);

  const addToast = (msg) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message: msg }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  // 1. Initial Load & Synchronization from Local Storage and Upstash Redis
  useEffect(() => {
    const normalizeAndDeduplicateRings = (rawCombined) => {
      const seenIds = new Set();
      const seenSignatures = new Set();
      const normalized = [];

      for (const r of rawCombined) {
        if (!r) continue;

        const idCandidates = [r.sourceRingId, r.id, r.handle].filter(Boolean).map((v) => String(v).trim());
        if (idCandidates.some((idVal) => seenIds.has(idVal))) continue;

        const normName = String(r.name || r.fullTitle || '')
          .trim()
          .toLowerCase()
          .replace(/\s+/g, ' ');
        const normImg = String(r.image || r.imageUrl || '').trim().toLowerCase();
        const contentSig = normName && normImg ? `${normName}::${normImg}` : normName;

        if (contentSig && seenSignatures.has(contentSig)) continue;

        idCandidates.forEach((idVal) => seenIds.add(idVal));
        if (contentSig) seenSignatures.add(contentSig);

        // Normalize ring data
        let inferredShape = (r.shape || '').toLowerCase();
        const text = ((r.fullTitle || '') + ' ' + (r.name || '') + ' ' + (r.specs || '')).toLowerCase();

        if (!inferredShape) {
          if (text.includes('oval')) inferredShape = 'oval';
          else if (text.includes('emerald')) inferredShape = 'emerald';
          else if (text.includes('pear')) inferredShape = 'pear';
          else if (text.includes('radiant')) inferredShape = 'radiant';
          else if (text.includes('cushion')) inferredShape = 'cushion';
          else if (text.includes('princess')) inferredShape = 'princess';
          else if (text.includes('marquise')) inferredShape = 'marquise';
          else if (text.includes('asscher')) inferredShape = 'asscher';
          else if (text.includes('heart')) inferredShape = 'heart';
          else inferredShape = 'round';
        }

        const rawUsdNum = parseFloat(String(r.priceUsd || '').replace(/[^0-9.]/g, '')) || 0;
        const rawInrSource = r.price ?? r.priceInr ?? '';
        const parsedInr = typeof r.price === 'number'
          ? r.price
          : parseInt(String(rawInrSource).replace(/[^0-9]/g, ''), 10) || 0;

        const priceNum = parsedInr > 0
          ? parsedInr
          : (rawUsdNum > 0 ? Math.round(rawUsdNum * 84) : 195000);

        const rawOrigInr = typeof r.originalPrice === 'number'
          ? r.originalPrice
          : parseInt(String(r.originalPrice || '').replace(/[^0-9]/g, ''), 10) || 0;

        const cleanUsd = r.priceUsd
          ? (() => {
              let s = String(r.priceUsd).replace(/≈\s*/g, '').replace(/([0-9])USD/gi, '$1 USD').trim();
              if (s && !/usd/i.test(s)) s = `${s} USD`;
              return s;
            })()
          : `$${Math.round(priceNum / 84).toLocaleString('en-US')} USD`;

        const cleanCompareUsd = r.comparePriceUsd
          ? String(r.comparePriceUsd).replace(/≈\s*/g, '').replace(/([0-9])USD/gi, '$1 USD').trim()
          : '';

        const formattedInr = parsedInr > 0
          ? (String(r.priceInr || '').trim().startsWith('₹') ? String(r.priceInr).trim() : `₹${parsedInr.toLocaleString('en-IN')}`)
          : `₹${priceNum.toLocaleString('en-IN')}`;

        const mainPriceDisplay = r.priceUsd ? cleanUsd : formattedInr;
        const origPriceDisplay = cleanCompareUsd || (rawOrigInr > priceNum ? `₹${rawOrigInr.toLocaleString('en-IN')}` : '');
        const subPriceDisplay = r.priceUsd
          ? `Est. ${formattedInr} · Duties & Insured Transit Incl.`
          : `${cleanUsd} · Duties & Insured Transit Incl.`;

        normalized.push({
          ...r,
          id: r.id || `ring-${Date.now()}-${Math.random()}`,
          name: r.name || r.fullTitle || 'High Jewellery Solitaire Ring',
          shape: inferredShape,
          priceNum,
          formattedPrice: mainPriceDisplay,
          origPriceNum: rawOrigInr,
          formattedOrigPrice: origPriceDisplay,
          discountText: r.discountCode || r.discount || '',
          usdPrice: subPriceDisplay,
          metal: r.metal || '18K Yellow Gold',
          carat: r.carat || '2.00 Ct',
          image: r.image || r.imageUrl || '/images/hero.jpg',
          rating: r.rating || '5.0',
          reviewsCount: r.reviewsCount || 48
        });
      }

      return normalized;
    };

    const loadAllRings = () => {
      const storedShapes = getStoredShapeRings();
      const storedLab = getStoredLabGrownRings();
      const storedMoi = getStoredMoissaniteRings();
      const storedEdit = getStoredFeaturedEditConfig()?.items || [];

      const rawCombined = [...storedShapes, ...storedLab, ...storedMoi, ...storedEdit];
      setAllRings(normalizeAndDeduplicateRings(rawCombined));
      setIsLoadingInitial(false);
    };

    loadAllRings();

    // Fetch live state from Upstash Redis
    Promise.all([
      fetchLiveRingsFromUpstash(),
      fetchLiveLabGrownRingsFromUpstash(),
      fetchLiveMoissaniteRingsFromUpstash(),
      fetchLiveFeaturedEditConfigFromUpstash()
    ]).then(([liveShapes, liveLab, liveMoi, liveEditConfig]) => {
      const rawCombined = [
        ...(Array.isArray(liveShapes) ? liveShapes : []),
        ...(Array.isArray(liveLab) ? liveLab : []),
        ...(Array.isArray(liveMoi) ? liveMoi : []),
        ...(Array.isArray(liveEditConfig?.items) ? liveEditConfig.items : [])
      ];

      if (rawCombined.length > 0) {
        const normalized = normalizeAndDeduplicateRings(rawCombined);
        if (normalized.length > 0) {
          setAllRings(normalized);
        }
      }
    });

    // Wishlist and Cart sync
    try {
      const storedWish = JSON.parse(localStorage.getItem('kozma_wishlist') || '[]');
      setWishlist(storedWish);
      const storedCart = JSON.parse(localStorage.getItem('kozma_cart') || '[]');
      setCart(storedCart);
    } catch (e) {}

    const syncStorage = () => {
      try {
        const storedWish = JSON.parse(localStorage.getItem('kozma_wishlist') || '[]');
        setWishlist(storedWish);
        const storedCart = JSON.parse(localStorage.getItem('kozma_cart') || '[]');
        setCart(storedCart);
      } catch (e) {}
    };

    window.addEventListener('storage', syncStorage);
    window.addEventListener('cart_updated', syncStorage);
    window.addEventListener('wishlist_updated', syncStorage);

    return () => {
      window.removeEventListener('storage', syncStorage);
      window.removeEventListener('cart_updated', syncStorage);
      window.removeEventListener('wishlist_updated', syncStorage);
    };
  }, []);

  // Filter & Sort Logic
  const filteredRings = useMemo(() => {
    return allRings
      .filter((ring) => {
        // 1. Search Query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const target = `${ring.name} ${ring.fullTitle} ${ring.shape} ${ring.metal} ${ring.specs} ${ring.id}`.toLowerCase();
          if (!target.includes(q)) return false;
        }

        // 2. Category Tab Filter
        if (activeCategory !== 'ALL') {
          const fullText = `${ring.name} ${ring.fullTitle} ${ring.badgeText} ${ring.collection || ''}`.toLowerCase();
          if (activeCategory === 'LAB_GROWN') {
            if (!fullText.includes('lab grown') && !fullText.includes('lab-grown')) return false;
          } else if (activeCategory === 'MOISSANITE') {
            if (!fullText.includes('moissanite')) return false;
          } else if (activeCategory === 'SOLITAIRE') {
            if (!fullText.includes('solitaire') && !fullText.includes('engagement') && !fullText.includes('prong')) return false;
          } else if (activeCategory === 'HALO_VINTAGE') {
            if (!fullText.includes('halo') && !fullText.includes('vintage') && !fullText.includes('engraved') && !fullText.includes('art deco')) return false;
          } else if (activeCategory === 'ETERNITY') {
            if (!fullText.includes('eternity') && !fullText.includes('band') && !fullText.includes('pave')) return false;
          }
        }

        // 3. Shape Filter
        if (activeShape !== 'ALL') {
          if (ring.shape !== activeShape.toLowerCase()) return false;
        }

        // 4. Metal Filter
        if (activeMetal !== 'All Metals') {
          const mStr = `${ring.metal || ''} ${ring.specs || ''}`.toLowerCase();
          if (!mStr.includes(activeMetal.toLowerCase())) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-low') return a.priceNum - b.priceNum;
        if (sortBy === 'price-high') return b.priceNum - a.priceNum;
        if (sortBy === 'rating') return parseFloat(b.rating || 0) - parseFloat(a.rating || 0);
        if (sortBy === 'carat-high') {
          const ca = parseFloat(String(a.carat || '0').replace(/[^0-9.]/g, '')) || 0;
          const cb = parseFloat(String(b.carat || '0').replace(/[^0-9.]/g, '')) || 0;
          return cb - ca;
        }
        return 0; // 'featured' retains natural curator order
      });
  }, [allRings, searchQuery, activeCategory, activeShape, activeMetal, sortBy]);

  // Reset pagination on filter change
  useEffect(() => {
    setVisibleCount(BATCH_SIZE);
  }, [searchQuery, activeCategory, activeShape, activeMetal, sortBy]);

  // Infinite Scroll Observer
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
      { threshold: 0.1, rootMargin: '200px' }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [visibleCount, filteredRings.length, isLoadingMore]);

  // Cart & Wishlist Handlers
  const handleToggleWishlist = (ring) => {
    const isSaved = wishlist.some((w) => w.id === ring.id);
    let updated;
    if (isSaved) {
      updated = wishlist.filter((w) => w.id !== ring.id);
      addToast(`Removed "${ring.name}" from Wishlist`);
    } else {
      updated = [...wishlist, ring];
      addToast(`Added "${ring.name}" to Wishlist ✦`);
    }
    setWishlist(updated);
    try {
      localStorage.setItem('kozma_wishlist', JSON.stringify(updated));
      window.dispatchEvent(new Event('wishlist_updated'));
    } catch (e) {}
  };

  const handleAddToCart = (ring) => {
    const isExisting = cart.some((c) => c.id === ring.id);
    let updated;
    if (!isExisting) {
      updated = [...cart, ring];
      addToast(`Added "${ring.name}" to your Shopping Bag ✦`);
    } else {
      updated = cart;
      addToast(`"${ring.name}" is already in your Bag`);
    }
    setCart(updated);
    try {
      localStorage.setItem('kozma_cart', JSON.stringify(updated));
      window.dispatchEvent(new Event('cart_updated'));
    } catch (e) {}
    setDrawerView('cart');
    setDrawerOpen(true);
  };

  const handleOrderNow = (ring) => {
    setOrderModalItem({
      title: ring.name,
      price: ring.formattedPrice,
      image: ring.image,
      metal: ring.metal,
      carat: ring.carat,
      shape: ring.shape,
      id: ring.id
    });
    setOrderModalOpen(true);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setActiveCategory('ALL');
    setActiveShape('ALL');
    setActiveMetal('All Metals');
    setSortBy('featured');
  };

  const displayedRings = filteredRings.slice(0, visibleCount);

  return (
    <div className={styles.pageContainer}>
      {/* Global Navigation Bar */}
      <Navbar
        onOpenInquire={() => {
          setInquiryData({ piece: 'All Rings Collection Inquiry' });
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
        {/* Breadcrumb Navigation */}
        <nav className={styles.breadcrumbBar} aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span className={styles.breadcrumbSep}>/</span>
          <span className={styles.breadcrumbCurrent}>All Engagement &amp; Solitaire Rings</span>
        </nav>

        {/* Hero Header */}
        <header className={styles.heroHeader}>
          <span className={styles.eyebrow}>ATELIER SOLITAIRE &amp; BRIDAL CATALOG</span>
          <h1 className={styles.title}>
            All High Jewellery <span className={styles.titleGold}>Rings</span>
          </h1>
          <p className={styles.subtitle}>
            Explore our complete handcrafted collection of IGI-certified lab grown diamonds, moissanite engagement rings, and bespoke solitaires sculpted in solid 18K gold and platinum.
          </p>
        </header>

        {/* Filter and Search Controls Toolbar */}
        <section className={styles.filterContainer} aria-label="Ring Collection Filters">
          <div className={styles.filterCard}>
            {/* Search Input & Select Dropdowns */}
            <div className={styles.searchControlsRow}>
              <div className={styles.searchWrap}>
                <svg className={styles.searchIcon} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"/>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
                <input
                  type="text"
                  className={styles.searchInput}
                  placeholder="Search rings by shape, metal, style (e.g. Oval 18K Yellow Gold)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className={styles.dropdownGroup}>
                <select
                  className={styles.selectInput}
                  value={activeMetal}
                  onChange={(e) => setActiveMetal(e.target.value)}
                  aria-label="Filter by Metal"
                >
                  {METALS_LIST.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>

                <select
                  className={styles.selectInput}
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sort rings"
                >
                  <option value="featured">Featured Atelier Pieces</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="carat-high">Carat: High to Low</option>
                  <option value="rating">Highest Rated Reviews</option>
                </select>
              </div>
            </div>

            {/* Category / Stone Type Filter Tabs */}
            <div className={styles.categoryTabs}>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`${styles.categoryTabBtn} ${activeCategory === cat.id ? styles.categoryTabActive : ''}`}
                  onClick={() => setActiveCategory(cat.id)}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Diamond Shape Filter Pills */}
            <div className={styles.shapeFilterBar}>
              {SHAPES_LIST.map((sh) => (
                <button
                  key={sh.id}
                  type="button"
                  className={`${styles.shapePill} ${activeShape === sh.id ? styles.shapePillActive : ''}`}
                  onClick={() => setActiveShape(sh.id)}
                >
                  {sh.id !== 'ALL' && (
                    <span className={styles.shapeIconSvg}>
                      <DiamondShapeIcon shape={sh.id} size={16} />
                    </span>
                  )}
                  <span>{sh.label}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Results Counter & Active Indicator */}
        <div className={styles.resultsSummaryRow}>
          <div>
            Showing <span className={styles.countNumber}>{filteredRings.length}</span> Mastercrafted Rings
            {activeShape !== 'ALL' && ` in ${activeShape.toUpperCase()} cut`}
            {activeCategory !== 'ALL' && ` · ${CATEGORIES.find((c) => c.id === activeCategory)?.label}`}
          </div>
          {(searchQuery || activeCategory !== 'ALL' || activeShape !== 'ALL' || activeMetal !== 'All Metals' || sortBy !== 'featured') && (
            <button type="button" className={styles.clearFiltersBtn} onClick={handleResetFilters}>
              Reset Filters ✕
            </button>
          )}
        </div>

        {/* Ring Cards Grid */}
        <section className={styles.gridContainer} aria-label="Rings Catalog">
          {isLoadingInitial ? (
            <GlassCardSkeleton count={8} />
          ) : displayedRings.length > 0 ? (
            displayedRings.map((ring) => {
              const isWishlisted = wishlist.some((w) => w.id === ring.id);

              return (
                <article key={ring.id} className={styles.card}>
                  {/* Image Container */}
                  <div className={styles.imageBox}>
                    <Link href={`/products/${ring.handle || ring.id}`} aria-label={`View ${ring.name}`}>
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
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        className={styles.productImg}
                        loading="lazy"
                      />
                    </Link>

                    {/* Corner Tag */}
                    <span className={styles.badgeLeft}>
                      {ring.carat} · {ring.shape ? ring.shape.toUpperCase() : 'SOLITAIRE'}
                    </span>

                    {/* Hover Quick View Bar */}
                    <button
                      type="button"
                      className={styles.hoverQuickBar}
                      onClick={() => setSelectedProduct(ring)}
                    >
                      QUICK VIEW
                    </button>

                    {/* Top Right Floating Actions */}
                    <div className={styles.floatingActions}>
                      <button
                        type="button"
                        className={`${styles.iconCircle} ${isWishlisted ? styles.activeWishlist : ''}`}
                        onClick={() => handleToggleWishlist(ring)}
                        aria-label="Wishlist item"
                        title={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill={isWishlisted ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
                          <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                        </svg>
                      </button>

                      <button
                        type="button"
                        className={styles.iconCircle}
                        onClick={() => setSelectedProduct(ring)}
                        aria-label="Quick View Details"
                        title="Quick View Details"
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className={styles.cardBody}>
                    <div className={styles.ratingRow}>
                      <span className={styles.stars}>{'★'.repeat(5)}</span>
                      <span className={styles.ratingText}>{ring.rating} ({ring.reviewsCount})</span>
                    </div>

                    <Link href={`/products/${ring.handle || ring.id}`} className={styles.cardTitle} title={ring.name}>
                      {ring.name}
                    </Link>

                    <p className={styles.specsLine}>
                      {ring.specs || `${ring.metal} · ${ring.carat} · Certified`}
                    </p>

                    <div className={styles.priceBox}>
                      <div className={styles.priceRow}>
                        <span className={styles.currentPrice}>{ring.formattedPrice}</span>
                        {ring.formattedOrigPrice && (
                          <span className={styles.originalPrice}>{ring.formattedOrigPrice}</span>
                        )}
                        {ring.discountText && (
                          <span className={styles.discountBadge}>{ring.discountText}</span>
                        )}
                      </div>
                      <span className={styles.usdPrice}>{ring.usdPrice}</span>
                    </div>

                    <div className={styles.cardActions}>
                      <Link href={`/products/${ring.handle || ring.id}`} className={styles.viewDetailsBtn}>
                        View Details
                      </Link>
                      <button
                        type="button"
                        className={styles.orderNowBtn}
                        onClick={() => handleOrderNow(ring)}
                      >
                        Acquire ✦
                      </button>
                    </div>
                  </div>
                </article>
              );
            })
          ) : (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>✦</div>
              <h3 className={styles.emptyTitle}>No matching rings found</h3>
              <p className={styles.emptyText}>
                We could not find any rings matching your current filter criteria. Try selecting another shape, metal, or clear search queries.
              </p>
              <button type="button" className={styles.resetBtn} onClick={handleResetFilters}>
                View All Rings
              </button>
            </div>
          )}
        </section>

        {/* Infinite Scroll Sentinel & Loader */}
        <div ref={observerTarget} className={styles.sentinel}>
          {isLoadingMore && (
            <div style={{ maxWidth: '1320px', margin: '1.5rem auto', padding: '0 1.5rem' }}>
              <GlassCardSkeleton count={4} />
            </div>
          )}
        </div>

        {/* Scroll Progress Indicator */}
        <div style={{ maxWidth: '420px', margin: '2rem auto 0', padding: '0 1.5rem' }}>
          <GlassScrollIndicator
            current={displayedRings.length}
            total={filteredRings.length}
            loading={isLoadingMore}
            text="Exquisite Solitaires Curated"
          />
        </div>
      </main>

      {/* Global Footer */}
      <Footer />

      {/* Quick View Modal */}
      {selectedProduct && (
        <QuickViewModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={(item) => {
            handleAddToCart(item);
            setSelectedProduct(null);
          }}
          onToggleWishlist={() => handleToggleWishlist(selectedProduct)}
          isWishlisted={wishlist.some((w) => w.id === selectedProduct.id)}
          onPlaceOrder={(orderConfig) => {
            setSelectedProduct(null);
            handleOrderNow(orderConfig);
          }}
          onInquirePiece={(prod) => {
            setSelectedProduct(null);
            setInquiryData({ piece: `${prod.name} (${prod.specs || prod.carat})` });
            setInquiryModalOpen(true);
          }}
        />
      )}

      {/* Instant Order Modal */}
      <OrderModal
        isOpen={orderModalOpen}
        onClose={() => setOrderModalOpen(false)}
        item={orderModalItem}
        onOrderPlaced={(newOrder) => {
          addToast(`Acquisition confirmed! Order Ref: ${newOrder.orderId}`);
        }}
      />

      {/* Concierge Inquiry Modal */}
      <InquiryModal
        isOpen={inquiryModalOpen}
        onClose={() => setInquiryModalOpen(false)}
        initialData={inquiryData}
      />

      {/* Cart & Wishlist Side Drawer */}
      <SideDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        view={drawerView}
        items={drawerView === 'cart' ? cart : wishlist}
        onRemoveItem={(item) => {
          const key = drawerView === 'cart' ? 'kozma_cart' : 'kozma_wishlist';
          const updated = (drawerView === 'cart' ? cart : wishlist).filter((i) => i.id !== item.id);
          if (drawerView === 'cart') setCart(updated);
          else setWishlist(updated);
          try {
            localStorage.setItem(key, JSON.stringify(updated));
            window.dispatchEvent(new Event(drawerView === 'cart' ? 'cart_updated' : 'wishlist_updated'));
          } catch (e) {}
        }}
        onSwitchView={(newView) => setDrawerView(newView)}
        onOpenInquire={(item) => {
          setDrawerOpen(false);
          setInquiryData({ piece: item?.name || 'Selected Atelier Piece' });
          setInquiryModalOpen(true);
        }}
        onOpenOrder={(orderItem) => {
          setDrawerOpen(false);
          handleOrderNow(orderItem);
        }}
      />

      {/* Toast Notification Container */}
      <Toast toasts={toasts} />
    </div>
  );
}
