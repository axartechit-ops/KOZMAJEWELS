'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { DEFAULT_CONTACT_INFO, getStoredContactInfo, fetchLiveContactInfoFromUpstash } from '@/data/contactInfo';
import styles from './Footer.module.css';

export default function Footer({ onOpenInquire, onOpenStory, onOpenCraftsmanship }) {
  const [contactInfo, setContactInfo] = useState(DEFAULT_CONTACT_INFO);

  useEffect(() => {
    // Sync local storage on mount (client only)
    setContactInfo(getStoredContactInfo());

    fetchLiveContactInfoFromUpstash().then((live) => {
      if (live) setContactInfo(live);
    });

    const syncContact = () => {
      setContactInfo(getStoredContactInfo());
    };

    window.addEventListener('storage', syncContact);
    window.addEventListener('contact_info_updated', syncContact);
    return () => {
      window.removeEventListener('storage', syncContact);
      window.removeEventListener('contact_info_updated', syncContact);
    };
  }, []);

  const cleanPhone = (contactInfo?.phone || '').replace(/[^0-9]/g, '');
  const cleanWhatsapp = (contactInfo?.whatsapp || contactInfo?.phone || '').replace(/[^0-9]/g, '');

  const scrollToTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSectionScroll = (sectionId) => (e) => {
    if (typeof window !== 'undefined') {
      if (window.location.pathname === '/') {
        e.preventDefault();
        const el = document.getElementById(sectionId);
        if (el) {
          const navHeight = window.innerWidth <= 640 ? 68 : 84;
          const elementPosition = el.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.pageYOffset - navHeight;
          window.scrollTo({ top: Math.max(0, offsetPosition), behavior: 'smooth' });
        }
        if (window.location.hash) {
          try {
            window.history.replaceState(null, '', window.location.pathname);
          } catch (err) {}
        }
      } else {
        try {
          sessionStorage.setItem('kozma_scroll_target', sectionId);
        } catch (err) {}
      }
    }
  };

  return (
    <footer id="contact" className={styles.footer}>
      <div className="site-container">

        {/* ── VIP Concierge Consultation Banner ── */}
        <div className={styles.conciergeCard}>
          <div>
            <span className={styles.conciergeEyebrow}>HAUTE JOAILLERIE CONCIERGE</span>
            <h3 className={styles.conciergeTitle}>Need Expert Guidance Selecting Your Diamond?</h3>
            <p className={styles.conciergeText}>
              Whether commissioning an extraordinary bespoke engagement ring or scheduling a private salon consultation in Mumbai, our certified master gemologists are at your disposal.
            </p>
          </div>

          <div className={styles.conciergeActions}>
            <a
              href={`https://wa.me/${cleanWhatsapp || cleanPhone || '919876543210'}?text=Hello%20KOZMAJEWELS,%20I%20would%20like%20to%20connect%20with%20the%20Concierge.`}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.actionBtnSecondary}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
              </svg>
              WhatsApp Concierge
            </a>

            <Link href="/contact" className={styles.actionBtnPrimary}>
              Book Salon Appointment →
            </Link>
          </div>
        </div>

        {/* ── 3. Main Structured Navigation Grid ── */}
        <div className={styles.mainGrid}>
          {/* Brand Info & Atelier Contact */}
          <div className={styles.brandCol}>
            <Link href="/" className={styles.brandLogoGroup}>
              <img src="/icon.svg" alt="KOZMA JEWELS" className={styles.footerLogoIcon} width="40" height="40" />
              <div className={styles.brandTextWrap}>
                <span className={styles.logo}>KOZMA</span>
                <span className={styles.logoJewels}>JEWELS</span>
              </div>
            </Link>
            <p className={styles.brandBio}>
              Handcrafting timeless heirloom engagement rings, lab-grown solitaires, and bespoke diamond jewellery in solid gold and platinum.
            </p>

            {/* Atelier Contact Card */}
            <div className={styles.contactCardBox}>
              {contactInfo?.phone && (
                <div className={styles.contactItem}>
                  <svg className={styles.contactIcon} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
                  </svg>
                  <div>
                    <div className={styles.contactLabel}>Direct Concierge</div>
                    <a href={`tel:${contactInfo.phone}`} className={styles.contactLink}>
                      {contactInfo.phone}
                    </a>
                  </div>
                </div>
              )}

              {contactInfo?.email && (
                <div className={styles.contactItem}>
                  <svg className={styles.contactIcon} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect width="20" height="16" x="2" y="4" rx="2"/>
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                  </svg>
                  <div>
                    <div className={styles.contactLabel}>Electronic Inquiries</div>
                    <a href={`mailto:${contactInfo.email}`} className={styles.contactLink}>
                      {contactInfo.email}
                    </a>
                  </div>
                </div>
              )}

              {contactInfo?.address && (
                <div className={styles.contactItem}>
                  <svg className={styles.contactIcon} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
                    <circle cx="12" cy="10" r="3"/>
                  </svg>
                  <div>
                    <div className={styles.contactLabel}>Flagship Atelier Location</div>
                    <a
                      href={contactInfo?.googleMapsUrl || `https://maps.google.com/?q=${encodeURIComponent(contactInfo.address)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.contactAddressText}
                      style={{ textDecoration: 'none', display: 'block' }}
                    >
                      {contactInfo.address} ↗
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Column 2: COLLECTIONS */}
          <div>
            <h4 className={styles.columnTitle}>COLLECTIONS</h4>
            <ul className={styles.linkList}>
              <li className={styles.linkItem}>
                <Link href="/" onClick={handleSectionScroll('lab-grown-collection')}>
                  Lab Grown Rings <span className={styles.badgePill}>New</span>
                </Link>
              </li>
              <li className={styles.linkItem}>
                <Link href="/" onClick={handleSectionScroll('moissanite-collection')}>
                  Moissanite Rings <span className={styles.badgePill}>Trending</span>
                </Link>
              </li>
              <li className={styles.linkItem}>
                <Link href="/" onClick={handleSectionScroll('shop-by-shape')}>
                  Shop by Diamond Shape
                </Link>
              </li>
              <li className={styles.linkItem}>
                <Link href="/" onClick={handleSectionScroll('the-edit')}>
                  The Edit — Featured Pieces
                </Link>
              </li>
              <li className={styles.linkItem}>
                <Link href="/" onClick={handleSectionScroll('bespoke')}>
                  Custom Atelier Bespoke
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: THE ATELIER */}
          <div>
            <h4 className={styles.columnTitle}>THE ATELIER</h4>
            <ul className={styles.linkList}>
              <li className={styles.linkItem}>
                <Link 
                  href="/"
                  onClick={(e) => {
                    if (onOpenStory) {
                      e.preventDefault();
                      onOpenStory();
                    } else {
                      handleSectionScroll('about')(e);
                    }
                  }}
                >
                  Our Heritage &amp; Story
                </Link>
              </li>
              <li className={styles.linkItem}>
                <Link 
                  href="/"
                  onClick={(e) => {
                    if (onOpenCraftsmanship) {
                      e.preventDefault();
                      onOpenCraftsmanship();
                    } else {
                      handleSectionScroll('craftsmanship')(e);
                    }
                  }}
                >
                  Master Craftsmanship
                </Link>
              </li>
              <li className={styles.linkItem}>
                <Link href="/" onClick={handleSectionScroll('recent-acquisitions')}>
                  Client Commissions
                </Link>
              </li>
              <li className={styles.linkItem}>
                <Link href="/" onClick={handleSectionScroll('commitment-to-excellence')}>
                  Our Quality Commitment
                </Link>
              </li>
              <li className={styles.linkItem}>
                <Link href="/contact">
                  Private Salon Visits
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: CLIENT SERVICES */}
          <div>
            <h4 className={styles.columnTitle}>CLIENT SERVICES</h4>
            <ul className={styles.linkList}>
              <li className={styles.linkItem}>
                <Link href="/contact">
                  100% Cash on Delivery
                </Link>
              </li>
              <li className={styles.linkItem}>
                <Link href="/contact">
                  Doorstep Unboxing Inspection
                </Link>
              </li>
              <li className={styles.linkItem}>
                <Link href="/contact">
                  Complimentary Ring Sizing
                </Link>
              </li>
              <li className={styles.linkItem}>
                <Link href="/contact">
                  Lifetime Polish &amp; Care
                </Link>
              </li>
              <li className={styles.linkItem}>
                <Link href="/contact">
                  Diamond Grading Reports
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 5: CONNECT CHANNELS */}
          <div className={styles.channelsCol}>
            <h4 className={styles.columnTitle}>CONNECT</h4>
            <div className={styles.channelsGrid}>
              <a
                href={contactInfo?.instagram || 'https://instagram.com/'}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.channelCard}
              >
                <div className={styles.channelLeft}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/>
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
                  </svg>
                  <span>Instagram</span>
                </div>
                <span>↗</span>
              </a>

              <a
                href={contactInfo?.facebook || 'https://facebook.com/'}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.channelCard}
              >
                <div className={styles.channelLeft}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
                  </svg>
                  <span>Facebook</span>
                </div>
                <span>↗</span>
              </a>

              <a
                href={`https://wa.me/${cleanWhatsapp || cleanPhone || '919876543210'}?text=Hello%20KOZMAJEWELS,%20I%20would%20like%20to%20connect%20with%20the%20Concierge.`}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.channelCard}
              >
                <div className={styles.channelLeft}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
                  </svg>
                  <span style={{ color: '#25d366' }}>WhatsApp Concierge</span>
                </div>
                <span>↗</span>
              </a>
            </div>
          </div>
        </div>

        {/* ── 4. Bottom Bar & Luxury Assurance ── */}
        <div className={styles.bottomBar}>
          <div>
            &copy; 2026 KOZMAJEWELS ATELIER. All rights reserved.
          </div>

          <div className={styles.bottomBadges}>
            <span className={styles.bottomBadgeItem}>
              <span className={styles.badgeDot}>✦</span> BIS Hallmarked Solid Gold
            </span>
            <span className={styles.bottomBadgeItem}>
              <span className={styles.badgeDot}>✦</span> IGI &amp; GIA Certified
            </span>
            <span className={styles.bottomBadgeItem}>
              <span className={styles.badgeDot}>✦</span> 100% Cash on Delivery
            </span>
          </div>

          <div className={styles.legalLinks}>
            <Link href="/contact">Privacy Policy</Link>
            <Link href="/contact">Terms of Commission</Link>
            <button
              type="button"
              onClick={scrollToTop}
              className={styles.backToTopBtn}
              title="Return to Top"
            >
              Top ↑
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
}
