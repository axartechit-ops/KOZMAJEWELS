'use client';

import Image from 'next/image';
import Link from 'next/link';
import styles from './FeaturedEdit.module.css';

import { DEFAULT_FEATURED_EDIT_CONFIG } from '@/data/featuredEditData';

export const PRODUCTS = DEFAULT_FEATURED_EDIT_CONFIG.items;

export default function FeaturedEdit({ 
  config = DEFAULT_FEATURED_EDIT_CONFIG,
  onSelectProduct, 
  onToggleWishlist, 
  wishlistIds = [], 
  onAddToCart,
  onOpenInquire 
}) {
  // If disabled by admin, hide completely from homepage
  if (config && config.isEnabled === false) {
    return null;
  }

  const eyebrow = config?.eyebrow || 'THE EDIT';
  const title = config?.title || 'Pieces to Keep Close';
  const shopAllText = config?.shopAllText || 'Shop by shape';
  const items = (config?.items || []).filter((p) => p && p.isActive !== false);

  const handleShopAllClick = (e) => {
    e.preventDefault();
    if (onOpenShapeRings) {
      onOpenShapeRings();
    } else {
      const el = document.getElementById('shop-by-shape');
      if (el) {
        const navHeight = window.innerWidth <= 640 ? 68 : 84;
        const elementPosition = el.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - navHeight;
        window.scrollTo({ top: Math.max(0, offsetPosition), behavior: 'smooth' });
      }
    }
    if (typeof window !== 'undefined' && window.location.hash) {
      try {
        window.history.replaceState(null, '', window.location.pathname);
      } catch (err) {}
    }
  };

  if (items.length === 0) {
    return null;
  }

  return (
    <section id="the-edit" className={styles.section}>
      <div className="site-container">
        {/* Section Header */}
        <div className={styles.headerRow}>
          <div>
            <span className={styles.eyebrow}>{eyebrow}</span>
            <h2 className={styles.title}>{title}</h2>
          </div>
          <Link href="/" onClick={handleShopAllClick} className={styles.shopAllLink}>
            {shopAllText} <span>&rarr;</span>
          </Link>
        </div>

        {/* Product Cards Grid */}
        <div className={styles.grid}>
          {items.map((product) => {
            const isWishlisted = wishlistIds.includes(product.id);
            return (
              <div key={product.id} className={styles.card}>
                <Link
                  href={`/products/${product.handle || product.id}`}
                  className={styles.imageWrapper}
                  aria-label={`View full details of ${product.name}`}
                >
                  <Image
                    src={product.image || '/images/ring-floral.jpg'}
                    alt={product.name}
                    fill
                    unoptimized={Boolean(product.image?.startsWith('data:') || product.image?.startsWith('http'))}
                    sizes="(max-width: 640px) 100vw, (max-width: 1200px) 50vw, 25vw"
                    className={styles.productImage}
                  />
                </Link>

                <div className={styles.contentWrapper}>
                  <span className={styles.category}>{product.category}</span>
                  <Link
                    href={`/products/${product.handle || product.id}`}
                    style={{ textDecoration: 'none' }}
                  >
                    <h3
                      className={styles.productName}
                      title="Click to view full details"
                    >
                      {product.name}
                    </h3>
                  </Link>
                  <p className={styles.specs}>{product.specs}</p>
                  <p className={styles.description}>{product.description}</p>

                  <div className={styles.pricing}>
                    <div className={styles.inrPrice}>{product.priceInr}</div>
                    <div className={styles.usdPrice}>{product.priceUsd}</div>
                  </div>

                  <div className={styles.actionBar}>
                    <Link
                      href={`/products/${product.handle || product.id}`}
                      className={styles.detailsButton}
                      style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      DETAILS
                    </Link>

                    {/* Quick view icon */}
                    <button
                      type="button"
                      className={styles.iconBtn}
                      onClick={() => onSelectProduct && onSelectProduct(product)}
                      aria-label={`View details of ${product.name}`}
                      title="Quick View"
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    </button>

                    {/* Wishlist icon */}
                    <button
                      type="button"
                      className={`${styles.iconBtn} ${isWishlisted ? styles.activeHeart : ''}`}
                      onClick={() => onToggleWishlist && onToggleWishlist(product)}
                      aria-label="Save to Wishlist"
                      title={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill={isWishlisted ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                      </svg>
                    </button>

                    {/* Inquire / Add to cart */}
                    <button
                      type="button"
                      className={styles.iconBtn}
                      onClick={() => {
                        if (onAddToCart) onAddToCart(product);
                      }}
                      aria-label="Add to bag or inquire"
                      title="Add to Selection"
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
