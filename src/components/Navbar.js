'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './Navbar.module.css';

export default function Navbar({ onOpenInquire, wishlistCount = 0, cartCount = 0, onOpenWishlist, onOpenCart }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
      document.body.style.touchAction = 'none';
    } else {
      document.body.style.overflow = '';
      document.body.style.touchAction = '';
    }
    return () => {
      document.body.style.overflow = '';
      document.body.style.touchAction = '';
    };
  }, [mobileMenuOpen]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const navLinks = [
    { label: 'HOME', href: '/', sectionId: 'home' },
    { label: 'SHAPES', href: '/', sectionId: 'shop-by-shape' },
    { label: 'RINGS', href: '/rings' },
    { label: 'EARRINGS', href: '/', sectionId: 'the-edit' },
    { label: 'ABOUT', href: '/', sectionId: 'about' },
    { label: 'CONTACT', href: '/contact' },
  ];

  const handleNavClick = (e, linkOrHref) => {
    setMobileMenuOpen(false);
    const sectionId = typeof linkOrHref === 'object' ? linkOrHref.sectionId : (linkOrHref.startsWith('/#') ? linkOrHref.replace('/#', '') : (linkOrHref === '/' ? 'home' : null));

    if (sectionId) {
      if (typeof window !== 'undefined') {
        if (window.location.pathname === '/') {
          e.preventDefault();
          if (sectionId === 'home') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          } else {
            const el = document.getElementById(sectionId);
            if (el) {
              const navHeight = window.innerWidth <= 640 ? 68 : 84;
              const elementPosition = el.getBoundingClientRect().top;
              const offsetPosition = elementPosition + window.pageYOffset - navHeight;
              window.scrollTo({
                top: Math.max(0, offsetPosition),
                behavior: 'smooth'
              });
            }
          }
          // Remove any '#' from URL bar immediately so it stays completely clean
          if (window.location.hash) {
            try {
              window.history.replaceState(null, '', window.location.pathname);
            } catch (err) {}
          }
        } else {
          // Navigating from a subpage (e.g. /rings, /products/..., or /contact) to homepage section
          if (sectionId !== 'home') {
            try {
              sessionStorage.setItem('kozma_scroll_target', sectionId);
            } catch (err) {}
          }
        }
      }
    }
  };

  return (
    <header className={`${styles.header} ${scrolled ? styles.scrolled : ''}`}>
      <div className={styles.navContainer}>
        {/* Brand Logo */}
        <Link href="/" className={styles.brand} onClick={(e) => handleNavClick(e, { sectionId: 'home' })}>
          <img src="/icon.svg" alt="KOZMA JEWELS" className={styles.brandLogoIcon} width="36" height="36" />
          <div className={styles.brandTextGroup}>
            <span className={styles.brandName}>KOZMA</span>
            <span className={styles.brandSub}>JEWELS</span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className={styles.desktopNav} aria-label="Main Navigation">
          {navLinks.map((link) => {
            const isActive = link.href === pathname && !link.sectionId;
            return (
              <Link
                key={link.label}
                href={link.href}
                className={`${styles.navLink} ${isActive ? styles.navLinkActive : ''}`}
                onClick={(e) => handleNavClick(e, link)}
              >
                {link.label}
              </Link>
            );
          })}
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
            aria-label={mobileMenuOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
            aria-expanded={mobileMenuOpen}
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

      {/* Backdrop Dimmer for Mobile Menu */}
      {mobileMenuOpen && (
        <div
          className={styles.mobileBackdrop}
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile Drawer Menu */}
      <div className={`${styles.mobileDrawer} ${mobileMenuOpen ? styles.mobileDrawerOpen : ''}`} role="dialog" aria-modal="true">
        <div className={styles.mobileNavList}>
          {navLinks.map((link) => {
            const isActive = link.href === pathname && !link.sectionId;
            return (
              <Link
                key={link.label}
                href={link.href}
                className={`${styles.mobileNavLink} ${isActive ? styles.mobileNavLinkActive : ''}`}
                onClick={(e) => handleNavClick(e, link)}
              >
                <span className={styles.mobileNavText}>{link.label}</span>
                <span className={styles.mobileNavArrow}>✦</span>
              </Link>
            );
          })}
        </div>

        <div className={styles.mobileDrawerFooter}>
          <button
            type="button"
            className={styles.mobileInquireBtn}
            onClick={() => {
              setMobileMenuOpen(false);
              if (onOpenInquire) onOpenInquire();
            }}
          >
            <span>CONCIERGE INQUIRY</span>
            <span className={styles.inquireStar}>✦</span>
          </button>

          <div className={styles.mobileQuickActions}>
            <button
              type="button"
              className={styles.mobileQuickBtn}
              onClick={() => {
                setMobileMenuOpen(false);
                if (onOpenWishlist) onOpenWishlist();
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
              </svg>
              <span>Wishlist ({wishlistCount})</span>
            </button>
            <button
              type="button"
              className={styles.mobileQuickBtn}
              onClick={() => {
                setMobileMenuOpen(false);
                if (onOpenCart) onOpenCart();
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                <path d="M3 6h18" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
              <span>Bag ({cartCount})</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
