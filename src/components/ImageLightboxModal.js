'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import styles from './ImageLightboxModal.module.css';

export default function ImageLightboxModal({
  isOpen,
  onClose,
  mediaList = [],
  initialIndex = 0,
  productTitle = 'KOZMAJEWELS Ring'
}) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [zoomLevel, setZoomLevel] = useState(1); // 1, 1.5, 2, 2.8

  useEffect(() => {
    setCurrentIndex(initialIndex);
    setZoomLevel(1);
  }, [initialIndex, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') {
        setCurrentIndex((prev) => (prev + 1) % mediaList.length);
        setZoomLevel(1);
      } else if (e.key === 'ArrowLeft') {
        setCurrentIndex((prev) => (prev - 1 + mediaList.length) % mediaList.length);
        setZoomLevel(1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, mediaList.length, onClose]);

  if (!isOpen || mediaList.length === 0) return null;

  const currentMedia = mediaList[currentIndex] || mediaList[0];

  const handleZoomIn = () => {
    setZoomLevel((prev) => Math.min(prev + 0.5, 2.8));
  };

  const handleZoomOut = () => {
    setZoomLevel((prev) => Math.max(prev - 0.5, 1));
  };

  const handleResetZoom = () => {
    setZoomLevel(1);
  };

  return (
    <div className={styles.backdrop} role="dialog" aria-modal="true">
      {/* Top Bar */}
      <div className={styles.topBar}>
        <div className={styles.pieceInfo}>
          <h3 className={styles.title}>{productTitle}</h3>
          <span className={styles.countPill}>
            {currentIndex + 1} of {mediaList.length} Angles
          </span>
        </div>

        <div className={styles.controlsGroup}>
          <button
            type="button"
            className={styles.zoomBtn}
            onClick={handleZoomOut}
            disabled={zoomLevel <= 1}
            title="Zoom out"
          >
            － Zoom Out
          </button>
          <button
            type="button"
            className={styles.zoomBtn}
            onClick={handleResetZoom}
            title="Reset Zoom"
          >
            {Math.round(zoomLevel * 100)}%
          </button>
          <button
            type="button"
            className={styles.zoomBtn}
            onClick={handleZoomIn}
            disabled={zoomLevel >= 2.8}
            title="Zoom in"
          >
            ＋ Zoom In
          </button>

          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close Lightbox"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Viewport */}
      <div className={styles.viewport} onClick={onClose}>
        <button
          type="button"
          className={`${styles.navArrow} ${styles.prevArrow}`}
          onClick={(e) => {
            e.stopPropagation();
            setCurrentIndex((prev) => (prev - 1 + mediaList.length) % mediaList.length);
            setZoomLevel(1);
          }}
          aria-label="Previous image"
        >
          ‹
        </button>

        <div
          className={styles.mediaContainer}
          onClick={(e) => e.stopPropagation()}
          style={{ transform: `scale(${zoomLevel})`, cursor: zoomLevel > 1 ? 'grab' : 'zoom-in' }}
          onDoubleClick={() => setZoomLevel((z) => (z > 1 ? 1 : 2))}
        >
          {currentMedia.type === 'video' ? (
            <video
              src={currentMedia.src}
              poster={currentMedia.poster}
              autoPlay
              loop
              controls
              playsInline
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
          ) : (
            <Image
              src={currentMedia.src}
              alt={productTitle}
              fill
              className={styles.lightboxImg}
              priority
            />
          )}
        </div>

        <button
          type="button"
          className={`${styles.navArrow} ${styles.nextArrow}`}
          onClick={(e) => {
            e.stopPropagation();
            setCurrentIndex((prev) => (prev + 1) % mediaList.length);
            setZoomLevel(1);
          }}
          aria-label="Next image"
        >
          ›
        </button>
      </div>

      {/* Bottom Thumbnail Strip */}
      <div className={styles.bottomBar}>
        {mediaList.map((media, idx) => (
          <button
            key={idx}
            type="button"
            className={`${styles.thumbBtn} ${currentIndex === idx ? styles.activeThumb : ''}`}
            onClick={() => {
              setCurrentIndex(idx);
              setZoomLevel(1);
            }}
          >
            <Image
              src={media.type === 'video' ? (media.poster || media.src) : media.src}
              alt={`Thumbnail ${idx + 1}`}
              fill
              style={{ objectFit: 'cover' }}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

