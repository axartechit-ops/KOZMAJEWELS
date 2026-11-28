'use client';

import { useState, useEffect, useMemo } from 'react';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import FeaturedEdit, { PRODUCTS } from '@/components/FeaturedEdit';
import ShopByShape, { DIAMOND_SHAPES } from '@/components/ShopByShape';
import ShapeRingsModal from '@/components/ShapeRingsModal';
import CraftsmanshipSection from '@/components/CraftsmanshipSection';
import StudioSection from '@/components/StudioSection';
import BespokeBanner from '@/components/BespokeBanner';
import Footer from '@/components/Footer';
import InquiryModal from '@/components/InquiryModal';
import QuickViewModal from '@/components/QuickViewModal';
import OrderModal from '@/components/OrderModal';
import RecentOrdersShowcase from '@/components/RecentOrdersShowcase';
import SideDrawer from '@/components/SideDrawer';
import StoryModal from '@/components/StoryModal';
import Toast from '@/components/Toast';
import TrendyRingsSection from '@/components/TrendyRingsSection';
import CommitmentToExcellence from '@/components/CommitmentToExcellence';
import { INITIAL_SHAPE_RINGS, getStoredShapeRings, fetchLiveRingsFromUpstash } from '@/data/shapeRings';
import { INITIAL_HERO_SLIDES, getStoredHeroSlides, fetchLiveHeroSlidesFromUpstash } from '@/data/heroSlides';
import { LAB_GROWN_TRENDY_RINGS, MOISSANITE_TRENDY_RINGS, ALL_TRENDY_RINGS, getStoredLabGrownRings, fetchLiveLabGrownRingsFromUpstash, getStoredMoissaniteRings, fetchLiveMoissaniteRingsFromUpstash } from '@/data/trendyRings';
import { DEFAULT_COMMISSIONS_CONFIG, getStoredCommissionsConfig, fetchLiveCommissionsConfigFromUpstash } from '@/data/commissionsShowcase';
import { DEFAULT_FEATURED_EDIT_CONFIG, getStoredFeaturedEditConfig, fetchLiveFeaturedEditConfigFromUpstash } from '@/data/featuredEditData';

export default function Home() {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [inquiryModalOpen, setInquiryModalOpen] = useState(false);
  const [inquiryData, setInquiryData] = useState({});
  const [wishlist, setWishlist] = useState([]);
  const [cart, setCart] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerView, setDrawerView] = useState('cart'); // 'cart' or 'wishlist'
  const [storyModalOpen, setStoryModalOpen] = useState(false);
  const [storyType, setStoryType] = useState('craft'); // 'craft' or 'story'
  const [toasts, setToasts] = useState([]);

  // Shape Rings State (synced with Upstash Redis & /admin dashboard)
  const [shapeRings, setShapeRings] = useState(INITIAL_SHAPE_RINGS);
  const [selectedShapeForRings, setSelectedShapeForRings] = useState(null);

  // Hero Slider & Ads State (synced with Upstash Redis & /admin dashboard)
  const [heroSlides, setHeroSlides] = useState(INITIAL_HERO_SLIDES);

  // Lab Grown Trendy Rings State (synced with Upstash Redis & /admin dashboard)
  const [labGrownRings, setLabGrownRings] = useState(LAB_GROWN_TRENDY_RINGS);

  // Moissanite Trendy Rings State (synced with Upstash Redis & /admin dashboard)
  const [moissaniteRings, setMoissaniteRings] = useState(MOISSANITE_TRENDY_RINGS);

  // Recent Commissions Showcase State (Admin customizable & toggleable ON/OFF)
  const [commissionsConfig, setCommissionsConfig] = useState(DEFAULT_COMMISSIONS_CONFIG);

  // The Edit - Pieces to Keep Close State (Admin customizable & toggleable ON/OFF)
  const [featuredEditConfig, setFeaturedEditConfig] = useState(DEFAULT_FEATURED_EDIT_CONFIG);

  // Live Orders State (synced with Upstash Redis)
  const [orders, setOrders] = useState([]);
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [orderModalItem, setOrderModalItem] = useState(null);

  useEffect(() => {
    // 1. Initial fast local load (runs only on client after mount, preventing SSR mismatch)
    const stored = getStoredShapeRings();
    setShapeRings(stored);

    const storedSlides = getStoredHeroSlides();
    setHeroSlides(storedSlides);

    const storedLab = getStoredLabGrownRings();
    setLabGrownRings(storedLab);

    const storedMoi = getStoredMoissaniteRings();
    setMoissaniteRings(storedMoi);

    const storedCommissions = getStoredCommissionsConfig();
    setCommissionsConfig(storedCommissions);

    const storedFeaturedEdit = getStoredFeaturedEditConfig();
    setFeaturedEditConfig(storedFeaturedEdit);

    // 2. Fetch live database state from Upstash Redis
    fetchLiveRingsFromUpstash().then((liveRings) => {
      if (Array.isArray(liveRings)) {
        setShapeRings(liveRings);
      }
    });

    fetchLiveHeroSlidesFromUpstash().then((liveSlides) => {
      if (Array.isArray(liveSlides) && liveSlides.length > 0) {
        setHeroSlides(liveSlides);
      }
    });

    // Fetch live lab grown rings from Upstash Redis
    fetchLiveLabGrownRingsFromUpstash().then((liveLabRings) => {
      if (Array.isArray(liveLabRings)) {
        setLabGrownRings(liveLabRings);
      }
    });

    // Fetch live moissanite rings from Upstash Redis
    fetchLiveMoissaniteRingsFromUpstash().then((liveMoiRings) => {
      if (Array.isArray(liveMoiRings)) {
        setMoissaniteRings(liveMoiRings);
      }
    });

    // Fetch live commissions showcase configuration from Upstash Redis
    fetchLiveCommissionsConfigFromUpstash().then((liveConfig) => {
      if (liveConfig) {
        setCommissionsConfig(liveConfig);
      }
    });

    // Fetch live Pieces to Keep Close (Featured Edit) configuration from Upstash Redis
    fetchLiveFeaturedEditConfigFromUpstash().then((liveConfig) => {
      if (liveConfig) {
        setFeaturedEditConfig(liveConfig);
      }
    });

    // 3. Fetch live client orders from Upstash Redis
    fetch('/api/orders')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.orders) {
          setOrders(data.orders);
        }
      })
      .catch((err) => console.warn('Could not load orders:', err));

    const syncRings = () => {
      const s = getStoredShapeRings();
      setShapeRings(s);
    };

    const syncHeroSlides = () => {
      const s = getStoredHeroSlides();
      setHeroSlides(s);
    };

    const syncLabGrownRings = () => {
      const s = getStoredLabGrownRings();
      setLabGrownRings(s);
    };

    const syncMoissaniteRings = () => {
      const s = getStoredMoissaniteRings();
      setMoissaniteRings(s);
    };

    const syncCommissions = () => {
      const s = getStoredCommissionsConfig();
      setCommissionsConfig(s);
    };

    const syncFeaturedEdit = () => {
      const s = getStoredFeaturedEditConfig();
      setFeaturedEditConfig(s);
    };

    window.addEventListener('storage', syncRings);
    window.addEventListener('focus', syncRings);
    window.addEventListener('storage', syncHeroSlides);
    window.addEventListener('focus', syncHeroSlides);
    window.addEventListener('hero_slides_updated', syncHeroSlides);
    window.addEventListener('storage', syncLabGrownRings);
    window.addEventListener('lab_grown_rings_updated', syncLabGrownRings);
    window.addEventListener('storage', syncMoissaniteRings);
    window.addEventListener('moissanite_rings_updated', syncMoissaniteRings);
    window.addEventListener('storage', syncCommissions);
    window.addEventListener('commissions_config_updated', syncCommissions);
    window.addEventListener('storage', syncFeaturedEdit);
    window.addEventListener('featured_edit_config_updated', syncFeaturedEdit);

    return () => {
      window.removeEventListener('storage', syncRings);
      window.removeEventListener('focus', syncRings);
      window.removeEventListener('storage', syncHeroSlides);
      window.removeEventListener('focus', syncHeroSlides);
      window.removeEventListener('hero_slides_updated', syncHeroSlides);
      window.removeEventListener('storage', syncLabGrownRings);
      window.removeEventListener('lab_grown_rings_updated', syncLabGrownRings);
      window.removeEventListener('storage', syncMoissaniteRings);
      window.removeEventListener('moissanite_rings_updated', syncMoissaniteRings);
      window.removeEventListener('storage', syncCommissions);
      window.removeEventListener('commissions_config_updated', syncCommissions);
      window.removeEventListener('storage', syncFeaturedEdit);
      window.removeEventListener('featured_edit_config_updated', syncFeaturedEdit);
    };
  }, []);

  // Smoothly scroll to target section while keeping URL 100% clean (removes any '#' from browser address bar)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    let targetId = '';

    // If an external link or old bookmark has a '#', remove it immediately from the address bar
    if (window.location.hash && window.location.hash.length > 1) {
      targetId = window.location.hash.replace('#', '');
      try {
        window.history.replaceState(null, '', window.location.pathname);
      } catch (err) {}
    } else {
      // Check if arriving from a subpage via sessionStorage
      try {
        const stored = sessionStorage.getItem('kozma_scroll_target');
        if (stored) {
          targetId = stored;
          sessionStorage.removeItem('kozma_scroll_target');
        }
      } catch (err) {}
    }

    if (!targetId) return;

    const scrollToTarget = () => {
      const el = document.getElementById(targetId);
      if (el) {
        const navHeight = window.innerWidth <= 640 ? 68 : 84;
        const elementPosition = el.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - navHeight;
        window.scrollTo({
          top: Math.max(0, offsetPosition),
          behavior: 'smooth',
        });
      }
    };

    // Staged timers handle async DOM mount and hero image/slide layout adjustments
    const t1 = setTimeout(scrollToTarget, 100);
    const t2 = setTimeout(scrollToTarget, 400);
    const t3 = setTimeout(scrollToTarget, 800);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, []);

  // Merged shape rings pool including curated diamond shapes and authentic lab grown / moissanite rings
  const allAvailableRings = useMemo(() => {
    const trendyMapped = ALL_TRENDY_RINGS.map((r) => {
      let inferredShape = 'round';
      const t = (r.fullTitle || r.name || '').toLowerCase();
      if (t.includes('oval')) inferredShape = 'oval';
      else if (t.includes('emerald')) inferredShape = 'emerald';
      else if (t.includes('pear')) inferredShape = 'pear';
      else if (t.includes('cushion')) inferredShape = 'cushion';
      else if (t.includes('radiant')) inferredShape = 'radiant';
      else if (t.includes('marquise')) inferredShape = 'marquise';
      else if (t.includes('asscher')) inferredShape = 'asscher';
      else if (t.includes('princess')) inferredShape = 'princess';
      else if (t.includes('heart')) inferredShape = 'heart';

      return {
        ...r,
        shape: r.shape || inferredShape,
      };
    });

    const seenIds = new Set();
    const seenSigs = new Set();
    const deduped = [];
    for (const r of [...trendyMapped, ...shapeRings]) {
      if (!r) continue;
      const ids = [r.sourceRingId, r.id, r.handle].filter(Boolean).map((v) => String(v).trim());
      if (ids.some((v) => seenIds.has(v))) continue;
      const nm = String(r.name || r.fullTitle || '').trim().toLowerCase().replace(/\s+/g, ' ');
      const im = String(r.image || r.imageUrl || '').trim().toLowerCase();
      const sig = nm && im ? `${nm}::${im}` : nm;
      if (sig && seenSigs.has(sig)) continue;
      ids.forEach((v) => seenIds.add(v));
      if (sig) seenSigs.add(sig);
      deduped.push(r);
    }
    return deduped;
  }, [shapeRings]);

  const handleOpenOrderModal = (item = null) => {
    setOrderModalItem(item);
    setOrderModalOpen(true);
  };

  const handleOrderPlaced = (newOrder) => {
    setOrders((prev) => [newOrder, ...prev]);
    addToast(`Acquisition confirmed! Order Ref: ${newOrder.orderId}`);
  };

  const addToast = (message) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const handleOpenShapeRings = (shape) => {
    setSelectedShapeForRings(shape);
  };

  const handleOpenInquire = (customData = {}) => {
    setInquiryData(customData);
    setInquiryModalOpen(true);
  };

  const handleToggleWishlist = (product) => {
    setWishlist((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      if (exists) {
        addToast(`Removed "${product.name}" from Wishlist`);
        return prev.filter((p) => p.id !== product.id);
      } else {
        addToast(`Saved "${product.name}" to Wishlist`);
        return [...prev, product];
      }
    });
  };

  const handleAddToCart = (product) => {
    setCart((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      if (exists) {
        addToast(`"${product.name}" is already in your Selection Bag`);
        return prev;
      }
      addToast(`Added "${product.name}" to Selection Bag`);
      return [...prev, product];
    });
  };

  const handleRemoveWishlistItem = (id) => {
    setWishlist((prev) => prev.filter((p) => p.id !== id));
  };

  const handleRemoveCartItem = (id) => {
    setCart((prev) => prev.filter((p) => p.id !== id));
  };

  const handleOpenCraft = () => {
    setStoryType('craft');
    setStoryModalOpen(true);
  };

  const handleOpenStory = () => {
    setStoryType('story');
    setStoryModalOpen(true);
  };

  return (
    <main style={{ minHeight: '100vh', backgroundColor: '#111210' }}>
      {/* Navigation Header */}
      <Navbar
        onOpenInquire={() => handleOpenInquire({ piece: 'General Fine Jewellery Inquiry' })}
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

      {/* Hero Section */}
      <Hero
        slides={heroSlides}
        onExploreRings={() => {
          const el = document.getElementById('the-edit');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
        onShopByShape={() => {
          const el = document.getElementById('shop-by-shape');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
        onOpenInquire={handleOpenInquire}
        onOpenCraftsmanship={handleOpenCraft}
        onOpenStory={handleOpenStory}
      />

      {/* Shop by Shape (like Claire Diamonds) */}
      <ShopByShape
        allRings={allAvailableRings}
        onOpenShapeRings={handleOpenShapeRings}
        onOpenInquire={handleOpenInquire}
      />

      {/* Lab Grown Trendy Rings Collection */}
      <TrendyRingsSection
        title="Lab Grown Trendy Rings Collection"
        subtitle="Ethically cultivated lab-grown diamond engagement rings handcrafted in solid gold and platinum. Exceptional fire, brilliance, and timeless elegance."
        rings={labGrownRings}
        collectionType="lab-grown"
        onSelectProduct={(product) => setSelectedProduct(product)}
        onToggleWishlist={handleToggleWishlist}
        wishlistIds={wishlist.map((p) => p.id)}
        onAddToCart={handleAddToCart}
        onOpenInquire={(data) => handleOpenInquire(data)}
        onOpenOrder={handleOpenOrderModal}
      />

      {/* Moissanite Trendy Rings Collection */}
      <TrendyRingsSection
        title="Moissanite Trendy Rings Collection"
        subtitle="Breathtaking refractive fire with certified premium Moissanite gemstones set by hand in solid precious gold."
        rings={moissaniteRings}
        collectionType="moissanite"
        onSelectProduct={(product) => setSelectedProduct(product)}
        onToggleWishlist={handleToggleWishlist}
        wishlistIds={wishlist.map((p) => p.id)}
        onAddToCart={handleAddToCart}
        onOpenInquire={(data) => handleOpenInquire(data)}
        onOpenOrder={handleOpenOrderModal}
      />

      {/* The Edit - Pieces to Keep Close (Admin customizable & toggleable ON/OFF) */}
      {featuredEditConfig?.isEnabled !== false && (
        <FeaturedEdit
          config={featuredEditConfig}
          onSelectProduct={(product) => setSelectedProduct(product)}
          onToggleWishlist={handleToggleWishlist}
          wishlistIds={wishlist.map((p) => p.id)}
          onAddToCart={handleAddToCart}
          onOpenInquire={(piece) => handleOpenInquire({ piece: piece ? piece.name : '' })}
        />
      )}

      {/* Live Recent Commissions & Orders Showcase (Customized & Toggled by Admin) */}
      {commissionsConfig?.isEnabled !== false && (
        <RecentOrdersShowcase
          config={commissionsConfig}
          orders={orders}
          onOpenOrderModal={handleOpenOrderModal}
          onOpenInquire={handleOpenInquire}
        />
      )}

      {/* Our Commitment to Excellence */}
      <CommitmentToExcellence
        onOpenInquire={handleOpenInquire}
      />

      {/* The Art of Making - Craftsmanship */}
      <CraftsmanshipSection
        onOpenCraftsmanship={handleOpenCraft}
      />

      {/* Our World - About the Studio */}
      <StudioSection
        onOpenStory={handleOpenStory}
      />

      {/* Bespoke at KOZMAJEWELS */}
      <BespokeBanner
        onDiscussDesign={() => handleOpenInquire({ piece: 'Bespoke Design Commission' })}
      />

      {/* Site Footer */}
      <Footer
        onOpenInquire={handleOpenInquire}
        onOpenStory={handleOpenStory}
        onOpenCraftsmanship={handleOpenCraft}
      />

      {/* Quick View Product Modal */}
      {selectedProduct && (
        <QuickViewModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onPlaceOrder={(orderConfig) => {
            setSelectedProduct(null);
            handleOpenOrderModal(orderConfig);
          }}
          onInquirePiece={(prod) => {
            setSelectedProduct(null);
            const metalDesc = prod.selectedMetal || prod.metal || '';
            const caratDesc = prod.selectedCarat || prod.carat || '';
            const sizeDesc = prod.selectedSize ? `Size ${prod.selectedSize}` : '';
            const specsSummary = [metalDesc, caratDesc, sizeDesc].filter(Boolean).join(' · ');

            handleOpenInquire({
              piece: `${prod.name}${specsSummary ? ` (${specsSummary})` : ''}`,
              message: `I would like to inquire about ${prod.name} configured in ${metalDesc || 'Solid Gold'} (${caratDesc || '2.00 Ct'}, ${sizeDesc || 'Standard Size'}) priced at ${prod.priceInr || ''}. Please share diamond certification details and delivery schedule.`
            });
          }}
          onAddToCart={handleAddToCart}
          onToggleWishlist={handleToggleWishlist}
          isWishlisted={wishlist.some((p) => p.id === selectedProduct.id)}
        />
      )}

      {/* Concierge & Inquire Modal */}
      <InquiryModal
        isOpen={inquiryModalOpen}
        onClose={() => setInquiryModalOpen(false)}
        initialData={inquiryData}
      />

      {/* Atelier Bespoke Order Placement Modal */}
      <OrderModal
        isOpen={orderModalOpen}
        onClose={() => setOrderModalOpen(false)}
        item={orderModalItem}
        onOrderPlaced={handleOrderPlaced}
      />

      {/* Story / Craftsmanship Modal */}
      <StoryModal
        isOpen={storyModalOpen}
        onClose={() => setStoryModalOpen(false)}
        type={storyType}
      />

      {/* Cart & Wishlist Drawers */}
      <SideDrawer
        isOpen={drawerOpen}
        type={drawerView}
        onClose={() => setDrawerOpen(false)}
        items={drawerView === 'cart' ? cart : wishlist}
        onPlaceOrder={(orderItem) => {
          setDrawerOpen(false);
          handleOpenOrderModal(orderItem);
        }}
        onRemoveItem={drawerView === 'cart' ? handleRemoveCartItem : handleRemoveWishlistItem}
        onSelectItem={(item) => {
          setDrawerOpen(false);
          setSelectedProduct(item);
        }}
        onProceedInquiry={(items) => {
          const names = items.map((i) => i.name).join(', ');
          handleOpenInquire({
            piece: names,
            message: `I am interested in acquiring the following pieces from my selection: ${names}.`
          });
        }}
      />

      {/* Shape Rings Modal - Lists all rings of selected diamond shape */}
      {selectedShapeForRings && (
        <ShapeRingsModal
          isOpen={Boolean(selectedShapeForRings)}
          shape={selectedShapeForRings}
          rings={allAvailableRings.filter((r) => r.shape === selectedShapeForRings.id)}
          onClose={() => setSelectedShapeForRings(null)}
          onSelectProduct={(product) => setSelectedProduct(product)}
          onPlaceOrder={(ringItem) => {
            setSelectedShapeForRings(null);
            handleOpenOrderModal(ringItem);
          }}
          onInquireRing={(ring) => {
            setSelectedShapeForRings(null);
            handleOpenInquire({
              piece: `${ring.name} (${ring.specs})`,
              message: `I would like to inquire about the ${ring.name} priced at ${ring.priceInr}. Please advise on available sizes and certification details.`
            });
          }}
          onAddToCart={handleAddToCart}
          onToggleWishlist={handleToggleWishlist}
          wishlistIds={wishlist.map((p) => p.id)}
        />
      )}

      {/* Toast notifications */}
      <Toast toasts={toasts} />
    </main>
  );
}

