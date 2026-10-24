'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import styles from './Hero.module.css';
import { INITIAL_HERO_SLIDES } from '@/data/heroSlides';

export default function Hero({
  slides: propSlides,
  onExploreRings,
  onShopByShape,
  onOpenInquire,
  onOpenCraftsmanship,
  onOpenStory
}) {
  const slides = (propSlides && propSlides.length > 0)
    ? propSlides.filter((s) => s.isActive !== false)
    : INITIAL_HERO_SLIDES;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [touchStartX, setTouchStartX] = useState(null);
  const timerRef = useRef(null);

  const safeIndex = slides.length > 0 ? currentIndex % slides.length : 0;
  const currentSlide = slides[safeIndex] || INITIAL_HERO_SLIDES[0];

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const handlePrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  // Autoplay timer
  useEffect(() => {
    if (!isPlaying || slides.length <= 1) return;

    timerRef.current = setInterval(() => {
      handleNext();
    }, 6500);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, slides.length, handleNext, currentIndex]);

  // Handle CTA button clicks
  const handleButtonClick = (e, buttonText, buttonLink) => {
    const textLower = (buttonText || '').toLowerCase();
    const linkLower = (buttonLink || '').toLowerCase();

    // Check action intentions
    if (linkLower === '#inquire' || textLower.includes('inquire') || textLower.includes('privilege') || textLower.includes('start your design') || textLower.includes('custom')) {
      if (onOpenInquire) {
        e.preventDefault();
        onOpenInquire({
          piece: currentSlide.title,
          message: `Inquiry regarding ${currentSlide.title} (${currentSlide.eyebrow || 'Hero Collection'}).`
        });
        return;
      }
    }

    if (linkLower === '#shop-by-shape' || textLower.includes('shape')) {
      if (onShopByShape) {
        e.preventDefault();
        onShopByShape();
        return;
      }
    }

    if (linkLower === '#craftsmanship' || textLower.includes('craft')) {
      if (onOpenCraftsmanship) {
        e.preventDefault();
        onOpenCraftsmanship();
        return;
      }
    }

    if (linkLower === '#the-edit' || textLower.includes('explore') || textLower.includes('ring') || textLower.includes('bridal') || textLower.includes('view')) {
      if (onExploreRings) {
        e.preventDefault();
        onExploreRings();
        return;
      }
    }

    // Default hash navigation or external link
    if (buttonLink && buttonLink.startsWith('#')) {
      e.preventDefault();
      const target = document.querySelector(buttonLink);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  // Touch swipe support for mobile
  const handleTouchStart = (e) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e) => {
    if (touchStartX === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX - touchEndX;

    if (diff > 45) {
      handleNext();
    } else if (diff < -45) {
      handlePrev();
    }
    setTouchStartX(null);
  };

  return (
    <section
      id="home"
      className={styles.heroSection}
      onMouseEnter={() => setIsPlaying(false)}
      onMouseLeave={() => setIsPlaying(true)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      aria-roledescription="carousel"
      aria-label="High Jewellery Hero Showcase"
    >
      {/* Background Slides */}
      <div className={styles.slideTrack}>
        {slides.map((slide, idx) => {
          const isActive = idx === safeIndex;
          const bgImg = slide.imageUrl || '/images/hero.jpg';

          return (
            <div
              key={slide.id || idx}
              className={`${styles.slideBg} ${isActive ? styles.slideBgActive : ''}`}
              style={{
                backgroundImage: `url('${bgImg}')`,
              }}
              aria-hidden={!isActive}
            />
          );
        })}
      </div>

      {/* Luxury Overlays */}
      <div className={styles.heroGradientOverlay} />
      <div className={styles.ambientSheen} />

      {/* Main Slide Content */}
      <div className={`site-container ${styles.heroContent}`}>
        <div key={currentSlide.id || safeIndex} className={styles.animatedSlideContent}>
          {/* Eyebrow & Ad Badges */}
          <div className={styles.badgeRow}>
            {currentSlide.eyebrow && (
              <span className={styles.eyebrow}>{currentSlide.eyebrow}</span>
            )}

            {currentSlide.isAd ? (
              <span className={styles.adBadge}>
                ✦ {currentSlide.adTag || 'PROMOTIONAL AD'}
              </span>
            ) : currentSlide.badge ? (
              <span className={styles.categoryBadge}>{currentSlide.badge}</span>
            ) : null}
          </div>

          {/* Discount / Perk banner if defined */}
          {currentSlide.discount && (
            <div className={styles.promoDiscountTag}>
              <span>✦</span>
              <strong>{currentSlide.discount}</strong>
            </div>
          )}

          {/* Headline */}
          <h1 className={styles.title}>
            {currentSlide.title}
          </h1>

          {/* Subtitle */}
          <p className={styles.subtitle}>
            {currentSlide.subtitle}
          </p>

          {/* CTA Buttons */}
          <div className={styles.buttonGroup}>
            {currentSlide.primaryButtonText && (
              <a
                href={currentSlide.primaryButtonLink || '#the-edit'}
                className={styles.primaryButton}
                onClick={(e) => handleButtonClick(e, currentSlide.primaryButtonText, currentSlide.primaryButtonLink)}
              >
                {currentSlide.primaryButtonText}
              </a>
            )}

            {currentSlide.secondaryButtonText && (
              <a
                href={currentSlide.secondaryButtonLink || '#shop-by-shape'}
                className={styles.secondaryButton}
                onClick={(e) => handleButtonClick(e, currentSlide.secondaryButtonText, currentSlide.secondaryButtonLink)}
              >
                {currentSlide.secondaryButtonText}
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Slider Controls Bar */}
      {slides.length > 1 && (
        <div className={styles.controlsContainer}>
          <div className={`site-container ${styles.controlsInner}`}>
            {/* Slide Pagination & Counter */}
            <div className={styles.paginationSection}>
              <div className={styles.slideCounter}>
                <span className={styles.slideCounterActive}>
                  {String(safeIndex + 1).padStart(2, '0')}
                </span>
                <span> / {String(slides.length).padStart(2, '0')}</span>
              </div>

              {/* Progress Dots */}
              <div className={styles.dotsWrapper}>
                {slides.map((slide, idx) => (
                  <button
                    key={slide.id || idx}
                    type="button"
                    className={`${styles.dotButton} ${idx === safeIndex ? styles.dotActive : ''}`}
                    onClick={() => setCurrentIndex(idx)}
                    title={`Slide ${idx + 1}: ${slide.title || ''}`}
                    aria-label={`Go to slide ${idx + 1}`}
                  >
                    <div className={styles.dotIndicator}>
                      {idx === safeIndex && isPlaying && (
                        <div className={styles.dotActiveProgress} />
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}
    </section>
  );
}
