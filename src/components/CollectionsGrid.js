import Image from 'next/image';
import styles from './CollectionsGrid.module.css';

export const COLLECTIONS = [
  {
    title: 'Rings',
    href: '#the-edit',
    image: '/images/coll-rings.jpg',
    alt: 'Fine Diamond Rings Collection'
  },
  {
    title: 'Necklaces',
    href: '#the-edit',
    image: '/images/coll-necklaces.jpg',
    alt: 'Diamond and Gold Necklaces Collection'
  },
  {
    title: 'Earrings',
    href: '#the-edit',
    image: '/images/coll-earrings.jpg',
    alt: 'Fine Diamond Earrings Collection'
  },
  {
    title: 'Bracelets',
    href: '#the-edit',
    image: '/images/coll-bracelets.jpg',
    alt: 'Aarya Diamond Bracelet Collection'
  },
  {
    title: 'Bridal Jewellery',
    href: '#the-edit',
    image: '/images/coll-bridal.jpg',
    alt: 'Noor Bridal Jewellery Set Collection'
  },
  {
    title: 'Custom Jewellery',
    href: '#bespoke',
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
            <a
              key={col.title}
              href={col.href}
              className={styles.card}
              onClick={(e) => {
                if (onSelectCollection) {
                  onSelectCollection(col);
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
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
