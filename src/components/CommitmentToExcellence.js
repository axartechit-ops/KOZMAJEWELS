'use client';

import styles from './CommitmentToExcellence.module.css';

export default function CommitmentToExcellence({ onOpenInquire }) {
  const commitments = [
    {
      id: 'shipping',
      title: 'Free Shipping Worldwide',
      highlight: 'Insured & Discreet',
      description: 'Complimentary, fully insured express delivery with real-time signature tracking to over 120 countries in elegant, tamper-evident packaging.',
      badgeText: 'Global Delivery',
      icon: (
        <svg viewBox="0 0 100 80" className={styles.iconSvg} fill="none" stroke="currentColor">
          {/* Van body */}
          <path d="M10 50h8m52 0h8m-68 0v-24h46l14 14v10h-6" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M50 26v24" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M10 26h40" strokeWidth="3" strokeLinecap="round" />
          <path d="M50 36h20l6 6v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          {/* Wheels */}
          <circle cx="26" cy="50" r="8" strokeWidth="3" fill="#141512" />
          <circle cx="26" cy="50" r="3" fill="currentColor" />
          <circle cx="70" cy="50" r="8" strokeWidth="3" fill="#141512" />
          <circle cx="70" cy="50" r="3" fill="currentColor" />
          {/* Speed motion lines */}
          <path d="M2 30h6M0 36h10M4 42h6" strokeWidth="2" strokeLinecap="round" />
          {/* Diamond on top */}
          <path d="M30 18l6-8 6 8-6 6-6-6z" strokeWidth="2" fill="rgba(215, 188, 133, 0.2)" />
        </svg>
      )
    },
    {
      id: 'service',
      title: '24/7 Customer Service',
      highlight: 'Dedicated Concierge',
      description: 'Connect directly with certified gemologists and bespoke jewelry consultants anytime via 24/7 live chat, telephone, or private WhatsApp.',
      badgeText: 'Around The Clock',
      icon: (
        <svg viewBox="0 0 100 80" className={styles.iconSvg} fill="none" stroke="currentColor">
          {/* Headband */}
          <path d="M26 44v-10a24 24 0 0 1 48 0v10" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          {/* Left Earpad */}
          <rect x="20" y="38" width="12" height="20" rx="6" strokeWidth="3" fill="#141512" />
          {/* Right Earpad */}
          <rect x="68" y="38" width="12" height="20" rx="6" strokeWidth="3" fill="#141512" />
          {/* Mic boom */}
          <path d="M74 54c0 10-8 16-20 16h-4" strokeWidth="3" strokeLinecap="round" />
          <circle cx="48" cy="70" r="4" fill="currentColor" strokeWidth="1" />
          {/* 24/7 Sparkle badge */}
          <circle cx="50" cy="24" r="8" strokeWidth="1.5" strokeDasharray="2 2" fill="rgba(215, 188, 133, 0.15)" />
          <path d="M50 19v10M45 24h10" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      )
    },
    {
      id: 'guarantee',
      title: '100% Money Back Guarantee',
      highlight: '30-Day Risk Free',
      description: 'Shop with unreserved peace of mind. Every standard piece includes a 30-day full money-back guarantee with zero restocking fees.',
      badgeText: '100% Risk Free',
      icon: (
        <svg viewBox="0 0 100 80" className={styles.iconSvg} fill="none" stroke="currentColor">
          {/* Rosette ribbon seal */}
          <path d="M50 10l5 3 6-1 4 4 6 1 2 6 5 3-1 6 3 5-3 5 1 6-5 3-2 6-6 1-4 4-6-1-5 3-5-3-6 1-4-4-6-1-2-6-5-3 1-6-3-5 3-5-1-6 5-3 2-6 6-1 4-4 6 1z" strokeWidth="2.5" fill="rgba(15, 61, 68, 0.25)" />
          {/* Inner ring */}
          <circle cx="50" cy="40" r="22" strokeWidth="2" strokeDasharray="3 3" />
          {/* 100% text */}
          <text x="50" y="38" textAnchor="middle" fill="currentColor" fontSize="11" fontWeight="800" letterSpacing="0.05em">100%</text>
          <text x="50" y="49" textAnchor="middle" fill="var(--gold-primary)" fontSize="6" fontWeight="700" letterSpacing="0.1em">MONEY BACK</text>
          {/* Ribbon tails */}
          <path d="M38 60l-6 14 10-4 8 4-4-14" strokeWidth="2" fill="#141512" />
          <path d="M62 60l6 14-10-4-8 4 4-14" strokeWidth="2" fill="#141512" />
        </svg>
      )
    },
    {
      id: 'price',
      title: 'Unbeatable Market Price',
      highlight: 'Direct Atelier Value',
      description: 'By operating direct from our master workshops to your hands, we eliminate inflated retail margins, ensuring premier craftsmanship at direct-source value.',
      badgeText: 'Atelier Direct',
      icon: (
        <svg viewBox="0 0 100 80" className={styles.iconSvg} fill="none" stroke="currentColor">
          {/* Laurel wreath */}
          <path d="M24 50c-6-10-4-24 6-32m-3 8c4-2 9-2 11 2m-14 8c4 0 9 2 9 6m-9 6c4 1 8 4 7 9" strokeWidth="2" strokeLinecap="round" />
          <path d="M76 50c6-10 4-24-6-32m3 8c-4-2-9-2-11 2m14 8c-4 0-9 2-9 6m9 6c-4 1-8 4-7 9" strokeWidth="2" strokeLinecap="round" />
          {/* Diamond price tag */}
          <rect x="36" y="24" width="28" height="38" rx="4" strokeWidth="2.5" fill="#141512" />
          <circle cx="50" cy="30" r="2.5" fill="currentColor" />
          {/* Dollar & Diamond */}
          <path d="M44 42l6-5 6 5-6 6-6-6z" strokeWidth="1.5" fill="rgba(215, 188, 133, 0.25)" />
          <text x="50" y="56" textAnchor="middle" fill="currentColor" fontSize="8" fontWeight="800">$ BEST</text>
        </svg>
      )
    },
    {
      id: 'verification',
      title: 'Video Call Verifications',
      highlight: 'HD Live Inspection',
      description: 'Inspect your exact selected diamond under 20x magnification, verify serial laser inscriptions, and check setting details before shipment.',
      badgeText: '1-on-1 Virtual',
      icon: (
        <svg viewBox="0 0 100 80" className={styles.iconSvg} fill="none" stroke="currentColor">
          {/* Laptop monitor */}
          <rect x="20" y="16" width="60" height="42" rx="3" strokeWidth="3" fill="#141512" />
          {/* Laptop Base */}
          <path d="M12 62h76l-4 6H16z" strokeWidth="2.5" fill="#1b1c18" />
          {/* Camera dot */}
          <circle cx="50" cy="21" r="1.5" fill="currentColor" />
          {/* Person on screen */}
          <circle cx="44" cy="34" r="6" strokeWidth="2" />
          <path d="M34 48c0-5 5-7 10-7s10 2 10 7" strokeWidth="2" strokeLinecap="round" />
          {/* Verification Shield badge on right side */}
          <path d="M60 30l7-3 7 3v6c0 6-7 10-7 10s-7-4-7-10v-6z" strokeWidth="2" fill="rgba(15, 61, 68, 0.5)" />
          <path d="M64 36l2 2 4-4" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    },
    {
      id: 'customers',
      title: 'Thousands of Happy Customers',
      highlight: '15,000+ Love Stories',
      description: 'Celebrated by discerning couples in over 60 countries. Backed by verified 5-star Google & Trustpilot ratings and a lifetime care commitment.',
      badgeText: '5-Star Rated',
      icon: (
        <svg viewBox="0 0 100 80" className={styles.iconSvg} fill="none" stroke="currentColor">
          {/* Community banner */}
          <path d="M15 58h70l-6 10H21z" strokeWidth="2" fill="rgba(15, 61, 68, 0.4)" />
          <text x="50" y="65" textAnchor="middle" fill="#ffffff" fontSize="5.5" fontWeight="700" letterSpacing="0.08em">THOUSANDS OF HAPPY CLIENTS</text>
          {/* 3 People figures */}
          {/* Left person */}
          <circle cx="34" cy="32" r="5" strokeWidth="2" />
          <path d="M26 46c0-4 4-6 8-6s8 2 8 6" strokeWidth="2" strokeLinecap="round" />
          {/* Center person */}
          <circle cx="50" cy="27" r="6" strokeWidth="2.5" />
          <path d="M40 44c0-5 5-7 10-7s10 2 10 7" strokeWidth="2.5" strokeLinecap="round" />
          {/* Right person */}
          <circle cx="66" cy="32" r="5" strokeWidth="2" />
          <path d="M58 46c0-4 4-6 8-6s8 2 8 6" strokeWidth="2" strokeLinecap="round" />
          {/* Stars above */}
          <path d="M50 14l1.5 3 3.5.5-2.5 2.5.5 3.5-3-1.5-3 1.5.5-3.5-2.5-2.5 3.5-.5z" fill="var(--gold-primary)" />
          <path d="M36 17l1 2 2.5.3-2 2 .4 2.5-2-1-2 1 .4-2.5-2-2 2.5-.3z" fill="var(--gold-primary)" />
          <path d="M64 17l1 2 2.5.3-2 2 .4 2.5-2-1-2 1 .4-2.5-2-2 2.5-.3z" fill="var(--gold-primary)" />
        </svg>
      )
    }
  ];

  return (
    <section className={styles.section} id="commitment-to-excellence">
      <div className={styles.container}>
        {/* Section Header */}
        <div className={styles.header}>
          <div className={styles.eyebrow}>
            <span className={styles.goldDot}>✦</span>
            <span>UNCOMPROMISING LUXURY STANDARD</span>
            <span className={styles.goldDot}>✦</span>
          </div>

          <h2 className={styles.title}>Our Commitment to Excellence</h2>

          <p className={styles.subtitle}>
            From ethical diamond cultivation and conflict-free certification to master goldsmithing and lifetime care, we hold every creation to the highest global standards.
          </p>
        </div>

        {/* 6 Commitments Grid */}
        <div className={styles.grid}>
          {commitments.map((item) => (
            <div key={item.id} className={styles.card}>
              {/* Badge */}
              <div className={styles.cardTop}>
                <span className={styles.badge}>{item.badgeText}</span>
                <span className={styles.highlightText}>{item.highlight}</span>
              </div>

              {/* Icon Container */}
              <div className={styles.iconWrapper}>
                {item.icon}
              </div>

              {/* Title & Description */}
              <h3 className={styles.cardTitle}>{item.title}</h3>
              <p className={styles.cardDescription}>{item.description}</p>

              {/* Card Footer Accent */}
              <div className={styles.cardFooter}>
                <span className={styles.cardFooterLine} />
                <span className={styles.verifiedCheck}>✓ Verified Promise</span>
              </div>
            </div>
          ))}
        </div>

        {/* Action Callout Bar */}
        <div className={styles.conciergeBar}>
          <div className={styles.conciergeContent}>
            <div className={styles.conciergeBadge}>LIVE GEMOLOGIST CONSULTATION</div>
            <h4 className={styles.conciergeTitle}>Experience Your Diamonds in Private Virtual HD</h4>
            <p className={styles.conciergeText}>
              Schedule a private 1-on-1 virtual appointment with our diamond specialists to view real stones, light performance, and cert details live.
            </p>
          </div>

          <button
            type="button"
            className={styles.consultBtn}
            onClick={() => onOpenInquire && onOpenInquire({ piece: 'Video Call Verification Consultation' })}
          >
            <span>BOOK VIDEO VERIFICATION</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14v-4z" />
              <rect x="3" y="6" width="12" height="12" rx="2" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
