'use client';

import styles from './GlassLoader.module.css';

export default function GlassLoader({
  mode = 'fullscreen', // 'fullscreen' | 'product-skeleton' | 'card'
  text = 'Curating Atelier Masterpieces...',
  brand = 'KOZMA JEWELS'
}) {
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

  if (mode === 'card') {
    return (
      <div className={styles.cardSkeleton} aria-label="Loading piece">
        <div className={styles.cardSkeletonMedia} />
        <div className={styles.cardSkeletonBody}>
          <div className={styles.skeletonLine} style={{ width: '40%', height: '12px' }} />
          <div className={styles.skeletonLine} style={{ width: '85%', height: '18px' }} />
          <div className={styles.skeletonLine} style={{ width: '50%', height: '22px', marginTop: '0.25rem' }} />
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
