'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from './Navbar.module.css';

export default function Navbar({ onOpenInquire, wishlistCount = 0, cartCount = 0, onOpenWishlist, onOpenCart }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'HOME', href: '#home' },
    { label: 'SHAPES', href: '#shop-by-shape' },
    { label: 'RINGS', href: '#the-edit' },
    { label: 'EARRINGS', href: '#the-edit' },
    { label: 'ABOUT', href: '#about' },
    { label: 'CONTACT', href: '/contact' },
  ];

  return (
    <header className={`${styles.header} ${scrolled ? styles.scrolled : ''}`}>
      <div className={styles.navContainer}>
        {/* Brand Logo */}
        <Link href="/" className={styles.brand}>
          <img src="/icon.svg" alt="KOZMA JEWELS" className={styles.brandLogoIcon} width="36" height="36" />
          <div className={styles.brandTextGroup}>
            <span className={styles.brandName}>KOZMA</span>
            <span className={styles.brandSub}>JEWELS</span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className={styles.desktopNav}>
          {navLinks.map((link) => (
            <a key={link.label} href={link.href} className={styles.navLink}>
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right Actions */}
        <div className={styles.navActions}>
          {/* Wishlist Button */}
          <button 
            type="button" 
            className={styles.iconActionBtn} 
            onClick={onOpenWishlist}
            aria-label={`Wishlist (${wishlistCount})`}
            title="Wishlist"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
            </svg>
            {wishlistCount > 0 && (
              <span className={styles.badgeBubble}>{wishlistCount}</span>
            )}
          </button>

          {/* Cart / Bag Button */}
          <button 
            type="button" 
            className={styles.iconActionBtn} 
            onClick={onOpenCart}
            aria-label={`Shopping Bag (${cartCount})`}
            title="Shopping Bag"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
              <path d="M3 6h18" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
            {cartCount > 0 && (
              <span className={styles.badgeBubble}>{cartCount}</span>
            )}
          </button>

          {/* Inquire CTA */}
          <button 
            type="button" 
            className={styles.inquireButton}
            onClick={() => onOpenInquire && onOpenInquire()}
          >
            INQUIRE
          </button>

          {/* Mobile Menu Hamburger */}
          <button
            type="button"
            className={`${styles.iconActionBtn} ${styles.mobileMenuToggle}`}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      <div className={`${styles.mobileDrawer} ${mobileMenuOpen ? styles.mobileDrawerOpen : ''}`}>
        {navLinks.map((link) => (
          <a
            key={link.label}
            href={link.href}
            className={styles.navLink}
            onClick={() => setMobileMenuOpen(false)}
          >
            {link.label}
          </a>
        ))}
        <button
          type="button"
          className={styles.mobileInquire}
          onClick={() => {
            setMobileMenuOpen(false);
            if (onOpenInquire) onOpenInquire();
          }}
        >
          INQUIRE
        </button>
      </div>
    </header>
  );
}

