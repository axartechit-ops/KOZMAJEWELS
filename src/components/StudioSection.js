import Image from 'next/image';
import styles from './CraftsmanshipSection.module.css';

export default function StudioSection({ onOpenStory }) {
  return (
    <section id="about" className={styles.section}>
      <div className="site-container">
        <div className={`${styles.twoColumn} ${styles.twoColumnReversed}`}>
          {/* Left: Content */}
          <div className={styles.contentWrapper}>
            <span className={styles.eyebrow}>OUR WORLD</span>
            <h2 className={styles.title}>About the Studio</h2>
            <p className={styles.copy}>
              Inspired by the richness of Indian craftsmanship, our studio creates jewellery that feels personal today and precious for generations.
            </p>
            <button
              type="button"
              className={styles.outlineButton}
              onClick={() => onOpenStory && onOpenStory()}
            >
              DISCOVER OUR STORY
            </button>
          </div>

          {/* Right: Studio Workbench Image */}
          <div className={styles.imageWrapper}>
            <Image
              src="/images/studio.jpg"
              alt="A jewelry workshop desk with hand tools, silver chain, and crafting equipment."
              fill
              sizes="(max-width: 992px) 100vw, 55vw"
              className={styles.image}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
