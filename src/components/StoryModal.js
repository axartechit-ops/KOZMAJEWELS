'use client';

import Image from 'next/image';
import styles from './InquiryModal.module.css';

export default function StoryModal({ isOpen, onClose, type = 'story' }) {
  if (!isOpen) return null;

  const isCraft = type === 'craft';

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()} style={{ maxWidth: '680px' }}>
        <button
          type="button"
          className={styles.closeButton}
          onClick={onClose}
          aria-label="Close"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <span className={styles.eyebrow}>
          {isCraft ? 'THE ART OF MAKING' : 'OUR WORLD'}
        </span>
        <h2 className={styles.title}>
          {isCraft ? 'Enduring Craftsmanship' : 'The KOZMAJEWELS Atelier'}
        </h2>

        <div style={{ position: 'relative', width: '100%', aspectRatio: '16/9', margin: '1.25rem 0', border: '1px solid #24231e', overflow: 'hidden' }}>
          <Image
            src={isCraft ? '/images/craft.jpg' : '/images/studio.jpg'}
            alt="Atelier craft"
            fill
            sizes="(max-width: 768px) 100vw, 600px"
            style={{ objectFit: 'cover' }}
          />
        </div>

        <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: '1.8', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {isCraft ? (
            <>
              <p>
                At KOZMAJEWELS, every piece is sculpted by master goldsmiths whose lineages of craftsmanship span generations. We begin with cold-drawn precious wire and hand-poured 18K solid gold, shaping each curve with fire, hammer, and jewelers’ saws.
              </p>
              <p>
                Our diamond setters place every gem under stereoscopic microscopes, tightening micro-prongs and burnishing bezels to ensure stones catch the light with maximal fire while retaining heirloom durability.
              </p>
            </>
          ) : (
            <>
              <p>
                Inspired by the profound richness of Indian adornment and modern minimalist silhouettes, KOZMAJEWELS bridges architectural grace with poetic romanticism.
              </p>
              <p>
                We believe fine jewellery shouldn’t merely sit inside a safe; it should be worn, lived in, and passed forward — holding the triumphs, loves, and milestones of every woman who wears it.
              </p>
            </>
          )}
        </div>

        <button
          type="button"
          className={styles.submitBtn}
          onClick={onClose}
          style={{ marginTop: '2rem', width: '100%' }}
        >
          EXPLORE THE COLLECTION
        </button>
      </div>
    </div>
  );
}

