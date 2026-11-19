'use client';

import { useState } from 'react';
import Image from 'next/image';
import styles from './OrderModal.module.css';

const RING_SIZES = [
  'US 4 (14.9mm)',
  'US 4.5 (15.3mm)',
  'US 5 (15.7mm)',
  'US 5.5 (16.1mm)',
  'US 6 (16.5mm)',
  'US 6.5 (16.9mm)',
  'US 7 (17.3mm)',
  'US 7.5 (17.7mm)',
  'US 8 (18.1mm)',
  'US 8.5 (18.5mm)',
  'US 9 (18.9mm)'
];

const PAYMENT_METHODS = [
  {
    id: 'cod',
    label: 'Cash on Delivery (COD)',
    sub: '100% Verified Doorstep Inspection. Pay with Cash or UPI upon unboxing.'
  }
];

export default function OrderModal({
  isOpen,
  onClose,
  item = null,
  items = [],
  onOrderPlaced
}) {
  const [step, setStep] = useState(1); // 1 = Details & Customization, 2 = Confirmed
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  // Form Fields
  const primaryItem = item || items[0] || {
    name: 'The Solstice Round Solitaire',
    image: '/images/ring-solitaire.jpg',
    metal: '18K Yellow Gold',
    carat: '2.00 Ct',
    priceInr: '₹1,95,000',
    priceUsd: '≈ $2,340 USD',
    shape: 'round'
  };

  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [country, setCountry] = useState('India');
  const [address, setAddress] = useState('');
  const [pincode, setPincode] = useState('');
  const [selectedSize, setSelectedSize] = useState(() => primaryItem?.size || 'US 7 (17.3mm)');
  const [engraving, setEngraving] = useState(() => primaryItem?.engraving || '');
  const [giftNotes, setGiftNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cod');

  if (!isOpen) return null;

  const handleSubmitOrder = async (e) => {
    e.preventDefault();

    if (!customerName.trim() || !email.trim()) {
      alert('Please provide your name and email address.');
      return;
    }

    setIsSubmitting(true);

    const orderPayload = {
      customerName: customerName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      city: city.trim() || 'Private Client',
      state: state.trim(),
      country: country.trim(),
      address: address.trim(),
      pincode: pincode.trim(),
      productName: primaryItem.name,
      shape: primaryItem.shape || 'round',
      metal: primaryItem.metal || '18K Yellow Gold',
      carat: primaryItem.carat || '2.00 Ct',
      size: selectedSize,
      priceInr: primaryItem.priceInr || '₹1,95,000',
      priceUsd: primaryItem.priceUsd || '≈ $2,340 USD',
      image: primaryItem.image || '/images/ring-solitaire.jpg',
      engraving: engraving.trim(),
      giftNotes: giftNotes.trim(),
      paymentMethod: 'Cash on Delivery (COD)'
    };

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload)
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to place order.');
      }

      setConfirmedOrder(data.order);
      setStep(2);

      if (onOrderPlaced) {
        onOrderPlaced(data.order);
      }
    } catch (err) {
      console.error('Order submission error:', err);
      alert(`Order placement issue: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.backdrop} onClick={onClose} role="dialog" aria-modal="true">
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <span className={styles.eyebrow}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
              KOZMAJEWELS ATELIER ACQUISITION
            </span>
            <h2 className={styles.title}>
              {step === 1 ? 'Complete Your Commission Order' : 'Commission Confirmed'}
            </h2>
          </div>

          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Close Order Modal"
          >
            ✕
          </button>
        </div>

        {step === 1 ? (
          <form onSubmit={handleSubmitOrder} style={{ display: 'contents' }}>
            <div className={styles.body}>
              {/* Stepper Indicator */}
              <div className={styles.stepBar}>
                <div className={`${styles.stepItem} ${styles.stepActive}`}>
                  <span className={styles.stepNum}>1</span>
                  <span>Piece &amp; Engraving</span>
                </div>
                <div className={`${styles.stepItem} ${styles.stepActive}`}>
                  <span className={styles.stepNum}>2</span>
                  <span>Delivery Address</span>
                </div>
                <div className={`${styles.stepItem} ${styles.stepActive}`}>
                  <span className={styles.stepNum}>3</span>
                  <span>Cash on Delivery</span>
                </div>
              </div>

              {/* Selected Piece Summary */}
              <div className={styles.pieceSummary}>
                <div className={styles.pieceImgWrapper}>
                  <Image
                    src={primaryItem.image}
                    alt={primaryItem.name}
                    fill
                    style={{ objectFit: 'cover' }}
                  />
                </div>
                <div className={styles.pieceDetails}>
                  <h3 className={styles.pieceTitle}>{primaryItem.name}</h3>
                  <div className={styles.pieceSpecs}>
                    {primaryItem.metal} · {primaryItem.carat} · Master-Cut
                  </div>
                  <div className={styles.piecePriceRow}>
                    <span className={styles.piecePriceInr}>{primaryItem.priceInr}</span>
                    <span className={styles.piecePriceUsd}>{primaryItem.priceUsd}</span>
                  </div>
                </div>
              </div>

              {/* Customization Details */}
              <div className={styles.formSection}>
                <h4 className={styles.sectionHeading}>Bespoke Sizing &amp; Inscriptions</h4>
                <div className={styles.inputGrid}>
                  <div className={styles.inputGroup}>
                    <label className={styles.inputLabel}>Ring Size</label>
                    <select
                      className={styles.selectField}
                      value={selectedSize}
                      onChange={(e) => setSelectedSize(e.target.value)}
                    >
                      {RING_SIZES.map((sz) => (
                        <option key={sz} value={sz}>{sz}</option>
                      ))}
                    </select>
                  </div>

                  <div className={styles.inputGroup}>
                    <label className={styles.inputLabel}>Inside-Band Engraving (Complimentary)</label>
                    <input
                      type="text"
                      className={styles.inputField}
                      placeholder="e.g. Forever &amp; Always (Max 25 chars)"
                      maxLength={25}
                      value={engraving}
                      onChange={(e) => setEngraving(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Delivery Details */}
              <div className={styles.formSection}>
                <h4 className={styles.sectionHeading}>Client &amp; Insured Shipping Details</h4>
                <div className={styles.inputGrid}>
                  <div className={styles.inputGroup}>
                    <label className={styles.inputLabel}>Full Name *</label>
                    <input
                      type="text"
                      className={styles.inputField}
                      placeholder="e.g. Priya Sharma"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      required
                    />
                  </div>

                  <div className={styles.inputGroup}>
                    <label className={styles.inputLabel}>Email Address (For Certificate) *</label>
                    <input
                      type="email"
                      className={styles.inputField}
                      placeholder="priya@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>

                  <div className={styles.inputGroup}>
                    <label className={styles.inputLabel}>Phone Number / WhatsApp</label>
                    <input
                      type="tel"
                      className={styles.inputField}
                      placeholder="+91 98765 43210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>

                  <div className={styles.inputGroup}>
                    <label className={styles.inputLabel}>City &amp; Country</label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                      <input
                        type="text"
                        className={styles.inputField}
                        placeholder="Mumbai"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                      />
                      <input
                        type="text"
                        className={styles.inputField}
                        placeholder="India"
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className={`${styles.inputGroup} ${styles.inputGridFull}`}>
                    <label className={styles.inputLabel}>Street Address &amp; Apartment / Suite</label>
                    <input
                      type="text"
                      className={styles.inputField}
                      placeholder="e.g. Flat 402, Royale Crest, Altamount Road"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Payment Methods - Always Cash on Delivery */}
              <div className={styles.formSection}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.65rem' }}>
                  <h4 className={styles.sectionHeading} style={{ margin: 0 }}>Payment Method</h4>
                  <span style={{ fontSize: '0.72rem', color: '#34d399', background: 'rgba(52, 211, 153, 0.1)', padding: '3px 10px', borderRadius: '4px', border: '1px solid rgba(52, 211, 153, 0.3)', fontWeight: '600', letterSpacing: '0.08em' }}>
                    ✦ ALL ORDERS CASH ON DELIVERY (COD)
                  </span>
                </div>
                <div className={styles.paymentGrid} style={{ gridTemplateColumns: '1fr' }}>
                  <div
                    className={`${styles.paymentOption} ${styles.selectedPayment}`}
                    style={{ cursor: 'default', background: 'rgba(215, 188, 133, 0.08)', borderColor: 'var(--gold-primary, #d7bc85)' }}
                  >
                    <div className={styles.paymentRadio} style={{ background: 'var(--gold-primary, #d7bc85)', boxShadow: '0 0 10px rgba(215, 188, 133, 0.5)' }}>
                      <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#0d0e0c', margin: 'auto' }} />
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
                        <span className={styles.paymentName} style={{ color: 'var(--gold-primary, #d7bc85)', fontWeight: '600' }}>
                          Cash on Delivery (COD)
                        </span>
                        <span style={{ fontSize: '0.65rem', background: '#d7bc85', color: '#171813', padding: '1px 6px', borderRadius: '3px', fontWeight: 'bold' }}>
                          DEFAULT FOR ALL ORDERS
                        </span>
                      </div>
                      <span className={styles.paymentSub} style={{ color: '#d0cbc2', lineHeight: '1.4' }}>
                        Zero upfront payment required. You can open and inspect your handcrafted ring at your doorstep before completing payment via Cash or UPI (GPay / PhonePe / Paytm) directly to the delivery agent.
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Assurance Trust Badges */}
              <div className={styles.assuranceRow}>
                <div className={styles.assuranceItem}>
                  <strong>IGI / GIA Certified</strong>
                  <span>100% Conflict-Free Lab Diamond</span>
                </div>
                <div className={styles.assuranceItem}>
                  <strong>Armored Delivery</strong>
                  <span>Fully Insured Door-to-Door</span>
                </div>
                <div className={styles.assuranceItem}>
                  <strong>30-Day Guarantee</strong>
                  <span>Complimentary Size Adjustment</span>
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className={styles.footer}>
              <div className={styles.footerTotal}>
                <span className={styles.totalLabel}>Total Commission Price</span>
                <span className={styles.totalAmount}>{primaryItem.priceInr}</span>
              </div>

              <button
                type="submit"
                className={styles.submitBtn}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <span>Securing Order in Atelier...</span>
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    CONFIRM &amp; PLACE ATELIER ORDER
                  </>
                )}
              </button>
            </div>
          </form>
        ) : (
          /* STEP 2: ORDER CONFIRMATION RECEIPT */
          <div className={styles.successScreen}>
            <div className={styles.successIconBadge}>
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>

            <h3 className={styles.successTitle}>Acquisition Officially Commissioned</h3>

            <div className={styles.orderIdPill}>
              REFERENCE: {confirmedOrder?.orderId || 'AUR-2026-CONFIRMED'}
            </div>

            <p className={styles.successDesc}>
              Thank you, <strong style={{ color: '#f2ede3' }}>{confirmedOrder?.customerName}</strong>. 
              Your commission for <strong style={{ color: '#d7bc85' }}>{confirmedOrder?.productName}</strong> ({confirmedOrder?.metal} · {confirmedOrder?.carat}) has entered our master bench jeweler queue.
            </p>

            <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(215,188,133,0.2)', padding: '0.85rem 1.1rem', borderRadius: '6px', margin: '1rem 0', fontSize: '0.82rem', color: '#e5ded1' }}>
              <div style={{ color: '#c5a059', fontSize: '0.7rem', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '0.2rem' }}>
                PAYMENT METHOD &amp; COMMISSION TOTAL
              </div>
              <div style={{ fontWeight: '600', color: '#f7f5f0', fontSize: '0.95rem' }}>
                💵 Cash on Delivery (COD) · {confirmedOrder?.priceInr || primaryItem.priceInr}
              </div>
              <div style={{ color: '#9e9d96', fontSize: '0.75rem', marginTop: '0.3rem' }}>
                Zero upfront payment charged. Please pay via Cash or UPI to the delivery courier upon doorstep unboxing &amp; inspection.
              </div>
            </div>

            <div className={styles.liveFeedAlert}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              <span>
                <strong>Live on Homepage:</strong> Your acquisition has been broadcast to the KOZMAJEWELS live recent acquisitions showcase!
              </span>
            </div>

            <button
              type="button"
              className={styles.doneBtn}
              onClick={onClose}
            >
              Return to Live Atelier Storefront &rarr;
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

