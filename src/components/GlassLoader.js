'use client';

import styles from './GlassLoader.module.css';

export function GlassCardSkeleton({ count = 1 }) {
  const items = Array.from({ length: count }, (_, idx) => idx);
  return (
    <>
      {items.map((i) => (
        <div key={i} className={styles.cardSkeleton} aria-label="Loading master piece">
          <div className={styles.cardSkeletonMedia}>
            <div className={styles.cardSkeletonShimmer} />
          </div>
          <div className={styles.cardSkeletonBody}>
            <div className={styles.skeletonLine} style={{ width: '42%', height: '12px' }} />
            <div className={styles.skeletonLine} style={{ width: '88%', height: '18px' }} />
            <div className={styles.skeletonLine} style={{ width: '55%', height: '22px', marginTop: '0.35rem' }} />
          </div>
        </div>
      ))}
    </>
  );
}

export function GlassScrollIndicator({ current = 0, total = 0, loading = false, text }) {
  const percent = total > 0 ? Math.min(100, Math.round((current / total) * 100)) : 100;

  return (
    <div className={styles.scrollIndicatorWrapper} aria-live="polite">
      <div className={styles.scrollGlassPill}>
        <div className={styles.pulseSparkleWrap}>
          {loading ? (
            <div className={styles.miniRingSpinner} />
          ) : (
            <span className={styles.pulseSparkle}>✦</span>
          )}
        </div>
        <div className={styles.scrollPillContent}>
          <span className={styles.scrollPillText}>
            {text || (loading
              ? 'Revealing more atelier masterpieces...'
              : `Discovered ${current} of ${total} master creations`)}
          </span>
          {total > 0 && (
            <div className={styles.pillProgressBar}>
              <div className={styles.pillProgressFill} style={{ width: `${percent}%` }} />
            </div>
          )}
        </div>
        <span className={styles.percentBadge}>{percent}%</span>
      </div>
    </div>
  );
}

export default function GlassLoader({
  mode = 'fullscreen', // 'fullscreen' | 'product-skeleton' | 'card' | 'card-skeleton' | 'scroll-indicator'
  count = 1,
  text = 'Curating Atelier Masterpieces...',
  brand = 'KOZMA JEWELS',
  current,
  total
}) {
  if (mode === 'scroll-indicator') {
    return <GlassScrollIndicator current={current} total={total} loading={true} text={text} />;
  }

  if (mode === 'card-skeleton' || mode === 'card') {
    return <GlassCardSkeleton count={count} />;
  }

  if (mode === 'product-skeleton') {
    return (
      <div className={styles.productSkeletonWrapper} aria-label="Loading product details">
        <div className={styles.productSkeletonGrid}>
          {/* Left Media Box Skeleton with Glass Effect */}
          <div className={styles.skeletonMediaBox}>
            <div className={styles.diamondSpinnerWrapper} style={{ transform: 'scale(0.85)' }}>
              <div className={styles.glowHalo} />
              <div className={styles.outerRing} />
              <div className={styles.innerRing} />
              <span className={styles.centerSparkle}>✦</span>
            </div>
          </div>

          {/* Right Info Details Skeleton with Glass Shimmer */}
          <div className={styles.skeletonInfo}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', width: '100%' }}>
              <div className={styles.skeletonLine} style={{ width: '150px', height: '26px' }} />
              <div className={styles.skeletonLine} style={{ width: '130px', height: '26px' }} />
            </div>

            <div className={styles.skeletonLine} style={{ width: '85%', height: '38px', marginTop: '0.4rem' }} />
            <div className={styles.skeletonLine} style={{ width: '60%', height: '18px' }} />

            {/* Price Plaque Placeholder */}
            <div className={styles.skeletonBox} style={{ height: '95px', padding: '1.25rem', width: '100%' }} />

            {/* Reassurance Pills Placeholder */}
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', width: '100%' }}>
              <div className={styles.skeletonLine} style={{ width: '150px', height: '28px', borderRadius: '20px' }} />
              <div className={styles.skeletonLine} style={{ width: '110px', height: '28px', borderRadius: '20px' }} />
              <div className={styles.skeletonLine} style={{ width: '130px', height: '28px', borderRadius: '20px' }} />
              <div className={styles.skeletonLine} style={{ width: '160px', height: '28px', borderRadius: '20px' }} />
            </div>

            {/* 4Cs Specs Box Placeholder */}
            <div className={styles.skeletonBox} style={{ height: '76px', width: '100%' }} />

            {/* Action Buttons Placeholder */}
            <div className={styles.skeletonLine} style={{ height: '54px', borderRadius: '8px', marginTop: '0.5rem', width: '100%', background: 'rgba(215, 188, 133, 0.12)', borderColor: 'rgba(215, 188, 133, 0.25)' }} />
          </div>
        </div>
      </div>
    );
  }

  // Default: Fullscreen / Overlay Glass Loader
  return (
    <div className={styles.fullscreenOverlay} role="status" aria-live="polite">
      <div className={styles.glassCard}>
        <div className={styles.diamondSpinnerWrapper}>
          <div className={styles.glowHalo} />
          <div className={styles.outerRing} />
          <div className={styles.innerRing} />
          <span className={styles.centerSparkle}>✦</span>
        </div>

        <div className={styles.loaderBrand}>{brand}</div>
        <div className={styles.loaderText}>{text}</div>

        <div className={styles.shimmerBar}>
          <div className={styles.shimmerBarFill} />
        </div>
      </div>
    </div>
  );
}
