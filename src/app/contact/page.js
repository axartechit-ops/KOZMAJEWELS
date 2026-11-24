'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import InquiryModal from '@/components/InquiryModal';
import SideDrawer from '@/components/SideDrawer';
import { DEFAULT_CONTACT_INFO, getStoredContactInfo, fetchLiveContactInfoFromUpstash } from '@/data/contactInfo';
import styles from './contact.module.css';

export default function ContactPage() {
  const [contactInfo, setContactInfo] = useState(DEFAULT_CONTACT_INFO);
  const [wishlist, setWishlist] = useState([]);
  const [cart, setCart] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerView, setDrawerView] = useState('cart'); // 'cart' or 'wishlist'
  const [inquiryModalOpen, setInquiryModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    interest: 'Bespoke Engagement Ring',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    // Client-side hydration sync
    setContactInfo(getStoredContactInfo());

    // Load wishlist & cart from localStorage
    try {
      const storedWish = JSON.parse(localStorage.getItem('kozma_wishlist') || '[]');
      setWishlist(storedWish);
      const storedCart = JSON.parse(localStorage.getItem('kozma_cart') || '[]');
      setCart(storedCart);
    } catch (e) {}

    fetchLiveContactInfoFromUpstash().then((live) => {
      if (live) setContactInfo(live);
    });

    const sync = () => setContactInfo(getStoredContactInfo());
    const syncStorage = () => {
      try {
        const storedWish = JSON.parse(localStorage.getItem('kozma_wishlist') || '[]');
        setWishlist(storedWish);
        const storedCart = JSON.parse(localStorage.getItem('kozma_cart') || '[]');
        setCart(storedCart);
      } catch (e) {}
    };

    window.addEventListener('storage', sync);
    window.addEventListener('storage', syncStorage);
    window.addEventListener('contact_info_updated', sync);
    window.addEventListener('cart_updated', syncStorage);
    window.addEventListener('wishlist_updated', syncStorage);

    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('storage', syncStorage);
      window.removeEventListener('contact_info_updated', sync);
      window.removeEventListener('cart_updated', syncStorage);
      window.removeEventListener('wishlist_updated', syncStorage);
    };
  }, []);

  const cleanPhone = (contactInfo?.phone || '').replace(/[^0-9]/g, '');
  const cleanWhatsapp = (contactInfo?.whatsapp || contactInfo?.phone || '').replace(/[^0-9]/g, '');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/inquire', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientName: formData.name,
          clientEmail: formData.email,
          clientPhone: formData.phone,
          productTitle: formData.interest,
          inquiryType: 'Private Studio & Atelier Contact',
          notes: formData.message,
          timestamp: new Date().toISOString()
        })
      });

      const data = await res.json();
      if (data.success) {
        setSubmittedRef(data.referenceId || `AUR-INQ-${Date.now().toString().slice(-6)}`);
      } else {
        setErrorMsg(data.error || 'Failed to submit inquiry. Please try calling directly.');
      }
    } catch (err) {
      setErrorMsg('Network error. Please contact us via phone or WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.contactPage}>
      {/* Global Navigation Bar */}
      <Navbar
        onOpenInquire={() => setInquiryModalOpen(true)}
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

      {/* Breadcrumb Bar */}
      <nav className={styles.breadcrumbBar} aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span className={styles.breadcrumbSep}>/</span>
        <span className={styles.breadcrumbCurrent}>Contact &amp; Private Salon</span>
      </nav>

      {/* Hero Section */}
      <section className={styles.heroSection}>
        <span className={styles.eyebrow}>HAUTE JOAILLERIE CONCIERGE</span>
        <h1 className={styles.title}>
          Private Appointments &amp; <span className={styles.titleGold}>Direct Atelier Contact</span>
        </h1>
        <p className={styles.subtitle}>
          Whether commissioning an extraordinary bespoke engagement ring or scheduling a private salon consultation, our personal jewellery specialists are at your complete disposal.
        </p>
      </section>

      {/* Contact Cards Container */}
      <main className={styles.cardsContainer}>
        <div className={styles.cardsGrid}>
          {/* Card 1: Direct Mobile & WhatsApp */}
          <div className={styles.contactCard}>
            <div className={styles.cardIconBox}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
              </svg>
            </div>
            <div className={styles.cardCategory}>TELEPHONY &amp; WHATSAPP</div>
            <h2 className={styles.cardHeading}>Direct Concierge Line</h2>
            <div className={styles.cardValue}>
              <a href={`tel:${contactInfo?.phone}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                {contactInfo?.phone}
              </a>
            </div>
            <p style={{ fontSize: '0.85rem', color: '#9e9d96', lineHeight: 1.6, marginBottom: '1.25rem' }}>
              Speak with a certified diamond consultant for real-time ring sizing, metal selection, and urgent bespoke orders.
            </p>
            <div className={styles.cardButtonRow}>
              <a href={`tel:${contactInfo?.phone}`} className={styles.cardBtnPrimary}>
                Call Now
              </a>
              <a
                href={`https://wa.me/${cleanPhone || '919876543210'}?text=Hello%20KOZMAJEWELS,%20I%20would%20like%20to%20inquire%20about%20a%20bespoke%20ring.`}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.cardBtnSecondary}
              >
                WhatsApp Chat
              </a>
            </div>
          </div>

          {/* Card 2: Atelier Address */}
          <div className={styles.contactCard}>
            <div className={styles.cardIconBox}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
            </div>
            <div className={styles.cardCategory}>FLAGSHIP STUDIO &amp; SALON</div>
            <h2 className={styles.cardHeading}>Atelier Location</h2>
            <div className={styles.cardAddress}>
              {contactInfo?.address}
            </div>
            <div className={styles.cardHours}>
              <strong style={{ color: '#d7bc85', display: 'block', marginBottom: '4px' }}>Visiting Hours:</strong>
              {contactInfo?.hours}
            </div>
            <div className={styles.cardButtonRow}>
              <a
                href={contactInfo?.googleMapsUrl || `https://maps.google.com/?q=${encodeURIComponent(contactInfo?.address || 'Mumbai')}`}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.cardBtnPrimary}
              >
                Google Maps ↗
              </a>
            </div>
          </div>

          {/* Card 3: Email & Bespoke Inquiries */}
          <div className={styles.contactCard}>
            <div className={styles.cardIconBox}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect width="20" height="16" x="2" y="4" rx="2"/>
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
              </svg>
            </div>
            <div className={styles.cardCategory}>ELECTRONIC INQUIRIES</div>
            <h2 className={styles.cardHeading}>Atelier Inquiries</h2>
            <div className={styles.cardValue} style={{ fontSize: '1rem' }}>
              <a href={`mailto:${contactInfo?.email}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                {contactInfo?.email}
              </a>
            </div>
            <p style={{ fontSize: '0.85rem', color: '#9e9d96', lineHeight: 1.6, marginBottom: '1.25rem' }}>
              Send custom ring sketches, CAD references, or request diamond certificates from our master gemologists.
            </p>
            <div className={styles.cardButtonRow}>
              <a href={`mailto:${contactInfo?.email}`} className={styles.cardBtnPrimary}>
                Send Email
              </a>
            </div>
          </div>

          {/* Card 4: Official Atelier Channels & Concierge Portal */}
          <div className={styles.contactCard}>
            <div className={styles.cardIconBox}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
            </div>
            <div className={styles.cardCategory}>DIRECT CHANNELS &amp; PORTAL</div>
            <h2 className={styles.cardHeading}>Connect With Atelier</h2>
            <div className={styles.channelLinksContainer}>
              <a
                href={contactInfo?.instagram || 'https://instagram.com/'}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.channelLinkItem}
              >
                <span>Instagram</span>
                <span className={styles.channelArrow}>↗</span>
              </a>

              <a
                href={contactInfo?.facebook || 'https://facebook.com/'}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.channelLinkItem}
              >
                <span>Facebook</span>
                <span className={styles.channelArrow}>↗</span>
              </a>

              <a
                href={`https://wa.me/${cleanWhatsapp || cleanPhone || '919876543210'}?text=Hello%20KOZMAJEWELS,%20I%20would%20like%20to%20connect%20with%20the%20Concierge.`}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.channelLinkItem}
              >
                <span>WhatsApp Concierge</span>
                <span className={styles.channelArrow}>↗</span>
              </a>

              <Link
                href={contactInfo?.adminUrl || '/adminchnage'}
                className={`${styles.channelLinkItem} ${styles.channelAdminItem}`}
              >
                <span>Atelier Admin Login</span>
                <span className={styles.channelArrow}>↗</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Quick Channels Bar */}
        <div className={styles.quickChannelsBar}>
          <span className={styles.quickChannelsLabel}>Verified Atelier Channels:</span>
          <div className={styles.quickChannelsList}>
            <a href={contactInfo?.instagram || 'https://instagram.com/'} target="_blank" rel="noopener noreferrer">
              Instagram ↗
            </a>
            <span className={styles.quickDot}>•</span>
            <a href={contactInfo?.facebook || 'https://facebook.com/'} target="_blank" rel="noopener noreferrer">
              Facebook ↗
            </a>
            <span className={styles.quickDot}>•</span>
            <a href={`https://wa.me/${cleanWhatsapp || cleanPhone || '919876543210'}?text=Hello%20KOZMAJEWELS,%20I%20would%20like%20to%20connect%20with%20the%20Concierge.`} target="_blank" rel="noopener noreferrer">
              WhatsApp Concierge ↗
            </a>
            <span className={styles.quickDot}>•</span>
            <Link href={contactInfo?.adminUrl || '/adminchnage'}>
              Atelier Admin Login ↗
            </Link>
          </div>
        </div>

        {/* Appointment & Inquiry Form Section */}
        <section className={styles.formSection}>
          <div>
            <span className={styles.eyebrow}>PRIVATE SALON VISITS</span>
            <h2 className={styles.formIntroTitle}>Schedule an Atelier Consultation</h2>
            <p className={styles.formIntroText}>
              Meet one-on-one with our master artisans. View certified lab-grown diamonds, high-fire moissanite stones, and try on handcrafted solid gold and platinum mounts in a confidential private salon setting.
            </p>

            <ul className={styles.perksList}>
              <li className={styles.perkItem}>
                <span className={styles.perkDot} />
                <span>Complimentary stereoscopic diamond cut inspection</span>
              </li>
              <li className={styles.perkItem}>
                <span className={styles.perkDot} />
                <span>Precision finger sizing with comfort-fit gauges</span>
              </li>
              <li className={styles.perkItem}>
                <span className={styles.perkDot} />
                <span>Custom CAD 3D modeling and bespoke wax prototypes</span>
              </li>
              <li className={styles.perkItem}>
                <span className={styles.perkDot} />
                <span>Insured worldwide delivery &amp; lifetime warranty</span>
              </li>
            </ul>
          </div>

          <div>
            {submittedRef ? (
              <div className={styles.successBox}>
                <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>✓</div>
                <h3 className={styles.successTitle}>Inquiry Confirmed</h3>
                <p className={styles.successText}>
                  Thank you. Your consultation inquiry has been recorded in our Atelier ledger with Reference <strong>{submittedRef}</strong>. A jewellery specialist will contact you on your mobile number shortly.
                </p>
                <button
                  type="button"
                  className={styles.cardBtnPrimary}
                  onClick={() => {
                    setSubmittedRef(null);
                    setFormData({ name: '', email: '', phone: '', interest: 'Bespoke Engagement Ring', message: '' });
                  }}
                  style={{ border: 'none', cursor: 'pointer' }}
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className={styles.inquiryForm}>
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Your Full Name *</label>
                    <input
                      type="text"
                      className={styles.formInput}
                      placeholder="e.g. Radhika Sharma"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Mobile / WhatsApp Number *</label>
                    <input
                      type="tel"
                      className={styles.formInput}
                      placeholder="+91 98765 43210"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Email Address *</label>
                    <input
                      type="email"
                      className={styles.formInput}
                      placeholder="you@domain.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Consultation Interest</label>
                    <select
                      className={styles.formInput}
                      value={formData.interest}
                      onChange={(e) => setFormData({ ...formData, interest: e.target.value })}
                    >
                      <option value="Bespoke Engagement Ring">Bespoke Engagement Ring</option>
                      <option value="Lab Grown Diamond Collection">Lab Grown Diamond Collection</option>
                      <option value="Moissanite Collection Inquiry">Moissanite Collection Inquiry</option>
                      <option value="Private Studio Appointment">Private Studio Appointment</option>
                      <option value="Custom Ring Redesign / Heirlooms">Custom Ring Redesign / Heirlooms</option>
                    </select>
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Message or Diamond Preferences</label>
                  <textarea
                    className={styles.formInput}
                    rows={4}
                    placeholder="Tell us about desired diamond shape (Oval, Round, Emerald...), metal (18K Yellow, White, Rose Gold, Platinum), or timeline..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  />
                </div>

                {errorMsg && (
                  <div style={{ color: '#ef4444', fontSize: '0.82rem' }}>
                    {errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  className={styles.submitBtn}
                  disabled={submitting}
                >
                  {submitting ? 'Submitting to Atelier...' : 'Submit Consultation Request →'}
                </button>
              </form>
            )}
          </div>
        </section>
      </main>

      {/* Global Footer */}
      <Footer />

      {/* Inquiry Modal */}
      <InquiryModal
        isOpen={inquiryModalOpen}
        onClose={() => setInquiryModalOpen(false)}
        initialData={{ piece: 'Private Atelier Consultation & Salon Appointment' }}
      />

      {/* Cart & Wishlist Drawer */}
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
          localStorage.setItem(key, JSON.stringify(updated));
        }}
        onSwitchView={(newView) => setDrawerView(newView)}
        onOpenInquire={(item) => {
          setDrawerOpen(false);
          setInquiryModalOpen(true);
        }}
      />
    </div>
  );
}
