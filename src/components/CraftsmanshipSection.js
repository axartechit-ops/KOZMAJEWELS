import Image from 'next/image';
import styles from './CraftsmanshipSection.module.css';

export default function CraftsmanshipSection({ onOpenCraftsmanship }) {
  return (
    <section id="craftsmanship" className={styles.section}>
      <div className="site-container">
        <div className={styles.twoColumn}>
          {/* Left: Artisan Blowtorch Image */}
          <div className={styles.imageWrapper}>
            <Image
              src="/images/craft.jpg"
              alt="A skilled artisan using a blowtorch and pliers to craft handmade jewelry with precision."
              fill
              sizes="(max-width: 992px) 100vw, 55vw"
              className={styles.image}
            />
          </div>

          {/* Right: Content */}
          <div className={styles.contentWrapper}>
            <span className={styles.eyebrow}>THE ART OF MAKING</span>
            <h2 className={styles.title}>Crafted with Purpose, Designed for You.</h2>
            <p className={styles.copy}>
              From the first sketch to the final setting, every detail is considered by skilled hands. Precious materials meet enduring design in pieces made to become part of your story.
            </p>
            <button
              type="button"
              className={styles.outlineButton}
              onClick={() => onOpenCraftsmanship && onOpenCraftsmanship()}
            >
              OUR CRAFTSMANSHIP
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
