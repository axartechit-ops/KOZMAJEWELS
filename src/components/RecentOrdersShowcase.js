'use client';

import Image from 'next/image';
import styles from './RecentOrdersShowcase.module.css';

function formatTimeAgo(isoString) {
  if (!isoString) return 'Recently';
  try {
    const diffMs = Date.now() - new Date(isoString).getTime();
    const diffSec = Math.floor(diffMs / 1000);
    if (diffSec < 60) return 'Just moments ago';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin} min${diffMin > 1 ? 's' : ''} ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr} hour${diffHr > 1 ? 's' : ''} ago`;
    const diffDays = Math.floor(diffHr / 24);
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  } catch {
    return 'Recently';
  }
}

function maskClientName(fullName) {
  if (!fullName) return 'Private Collector';
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[parts.length - 1][0]}.`;
}

export default function RecentOrdersShowcase({
  config = null,
  orders = [],
  onOpenOrderModal,
  onOpenInquire
}) {
  // If admin has turned this section OFF, do not render on homepage
  if (config && config.isEnabled === false) {
    return null;
  }

  // Determine items to showcase: prioritize admin custom/curated items that are active
  const candidateItems = (config && Array.isArray(config.items) && config.items.length > 0)
    ? config.items.filter((item) => item.isActive !== false)
    : orders.slice(0, 6);

  if (!candidateItems || candidateItems.length === 0) {
    return null;
  }

  const eyebrowText = config?.eyebrow || 'LIVE ATELIER FEED · CONFIRMED ACQUISITIONS';
  const rawTitle = config?.title || 'Recent Client Commissions Worldwide';
  const subtitleText = config?.subtitle || 'Every KOZMAJEWELS piece is individually handcrafted to order in solid gold and platinum, accompanied by certified ethical diamonds. Discover the bespoke creations freshly crafted and dispatched to collectors across the globe.';

  const statsList = config?.stats || [
    { icon: '✦', text: '100% Conflict-Free Certified' },
    { icon: '✦', text: 'Direct Insured White-Glove Transit' },
    { icon: '✦', text: '100% Cash on Delivery (COD)' }
  ];

  // Helper to format title with highlighted keyword if present
  const renderTitle = () => {
    if (rawTitle.includes('Commissions')) {
      const parts = rawTitle.split('Commissions');
      return (
        <>
          {parts[0]}
          <span className={styles.titleHighlight}>Commissions</span>
          {parts[1]}
        </>
      );
    }
    return rawTitle;
  };

  return (
    <section className={styles.section} id="recent-acquisitions">
      <div className={styles.container}>
        {/* Section Header */}
        <div className={styles.header}>
          <div className={styles.livePill}>
            <span className={styles.pulseDot} />
            {eyebrowText}
          </div>

          <h2 className={styles.title}>
            {renderTitle()}
          </h2>

          <p className={styles.subtitle}>
            {subtitleText}
          </p>

          <div className={styles.statsBar}>
            {statsList.map((st, i) => (
              <span key={i} style={{ display: 'contents' }}>
                <div className={styles.statItem}>
                  <span className={styles.statIcon}>{st.icon || '✦'}</span>
                  <span>{st.text}</span>
                </div>
                {i < statsList.length - 1 && <span className={styles.statDot}>•</span>}
              </span>
            ))}
          </div>
        </div>

        {/* Orders / Commissions Grid */}
        <div className={styles.grid}>
          {candidateItems.slice(0, 8).map((order, idx) => {
            const clientDisplay = maskClientName(order.customerName);
            const locationDisplay = [order.city, order.country].filter(Boolean).join(', ') || 'Global Client';
            const statusText = order.status || 'In Atelier Crafting';
            const statusClass = statusText.toLowerCase().includes('craft')
              ? styles.statusCrafting
              : statusText.toLowerCase().includes('cert')
              ? styles.statusCertified
              : styles.statusDispatched;

            return (
              <div key={order.id || order.orderId || idx} className={styles.card}>
                <div className={styles.imageWrapper}>
                  <Image
                    src={order.image || '/images/ring-solitaire.jpg'}
                    alt={order.productName || 'KOZMAJEWELS Ring'}
                    fill
                    className={styles.ringImg}
                    sizes="(max-width: 680px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  <div className={styles.imageOverlay}>
                    <span className={styles.orderRef}>
                      {order.orderId || `AUR-2026-${89000 + idx}`}
                    </span>
                    <span className={`${styles.statusBadge} ${statusClass}`}>
                      <span className={styles.statusDot} />
                      {statusText}
                    </span>
                  </div>
                </div>

                <div className={styles.cardBody}>
                  <div className={styles.clientRow}>
                    <span className={styles.clientName}>
                      <span className={styles.verifiedCheck}>✓</span>
                      {clientDisplay} · {locationDisplay}
                    </span>
                    <span className={styles.timeAgo} suppressHydrationWarning>
                      {order.timeAgo || formatTimeAgo(order.createdAt)}
                    </span>
                  </div>

                  <h3 className={styles.productName}>
                    {order.productName}
                  </h3>

                  <div className={styles.specsPills}>
                    {order.metal && <span className={styles.specPill}>{order.metal}</span>}
                    {order.carat && <span className={styles.specPill}>{order.carat}</span>}
                    {order.size && <span className={styles.specPill}>{order.size}</span>}
                    {order.shape && (
                      <span className={styles.specPill}>
                        {order.shape.toUpperCase()} CUT
                      </span>
                    )}
                  </div>

                  {order.engraving && (
                    <div className={styles.engravingBox}>
                      <span>Inside Inscription:</span> &ldquo;{order.engraving}&rdquo;
                    </div>
                  )}

                  <div className={styles.priceRow}>
                    <div>
                      <div className={styles.priceLabel}>Commission Total</div>
                      <div className={styles.priceAmount}>
                        {order.priceInr || '₹1,95,000'}
                      </div>
                    </div>
                    <button
                      type="button"
                      className={styles.orderActionBtn}
                      onClick={() => {
                        if (onOpenOrderModal) {
                          onOpenOrderModal({
                            name: order.productName,
                            image: order.image,
                            metal: order.metal,
                            carat: order.carat,
                            priceInr: order.priceInr,
                            priceUsd: order.priceUsd,
                            shape: order.shape
                          });
                        }
                      }}
                    >
                      <span>COMMISSION SIMILAR</span>
                      <span>→</span>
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
