import Image from 'next/image';
import Link from 'next/link';
import styles from './CollectionsGrid.module.css';

export const COLLECTIONS = [
  {
    title: 'Rings',
    targetId: 'the-edit',
    image: '/images/coll-rings.jpg',
    alt: 'Fine Diamond Rings Collection'
  },
  {
    title: 'Necklaces',
    targetId: 'the-edit',
    image: '/images/coll-necklaces.jpg',
    alt: 'Diamond and Gold Necklaces Collection'
  },
  {
    title: 'Earrings',
    targetId: 'the-edit',
    image: '/images/coll-earrings.jpg',
    alt: 'Fine Diamond Earrings Collection'
  },
  {
    title: 'Bracelets',
    targetId: 'the-edit',
    image: '/images/coll-bracelets.jpg',
    alt: 'Aarya Diamond Bracelet Collection'
  },
  {
    title: 'Bridal Jewellery',
    targetId: 'the-edit',
    image: '/images/coll-bridal.jpg',
    alt: 'Noor Bridal Jewellery Set Collection'
  },
  {
    title: 'Custom Jewellery',
    targetId: 'bespoke',
    image: '/images/coll-custom.jpg',
    alt: 'Bespoke Custom Jewellery Studio'
  }
];

export default function CollectionsGrid({ onSelectCollection }) {
  return (
    <section id="collections" className={styles.section}>
      <div className="site-container">
        <span className={styles.eyebrow}>EXPLORE</span>
        <h2 className={styles.title}>The Collections</h2>

        <div className={styles.grid}>
          {COLLECTIONS.map((col) => (
            <Link
              key={col.title}
              href="/"
              className={styles.card}
              onClick={(e) => {
                if (onSelectCollection) {
                  onSelectCollection(col);
                } else if (col.targetId) {
                  e.preventDefault();
                  const el = document.getElementById(col.targetId);
                  if (el) {
                    const navHeight = window.innerWidth <= 640 ? 68 : 84;
                    const elementPosition = el.getBoundingClientRect().top;
                    const offsetPosition = elementPosition + window.pageYOffset - navHeight;
                    window.scrollTo({ top: Math.max(0, offsetPosition), behavior: 'smooth' });
                  }
                  if (typeof window !== 'undefined' && window.location.hash) {
                    try {
                      window.history.replaceState(null, '', window.location.pathname);
                    } catch (err) {}
                  }
                }
              }}
            >
              <Image
                src={col.image}
                alt={col.alt}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className={styles.image}
              />
              <div className={styles.gradientOverlay} />
              <div className={styles.cardContent}>
                <span className={styles.collectionName}>
                  {col.title} <span className={styles.arrow}>&rarr;</span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
