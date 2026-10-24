import styles from './BespokeBanner.module.css';

export default function BespokeBanner({ onDiscussDesign }) {
  return (
    <section id="bespoke" className={styles.bannerSection}>
      <div className="site-container">
        <span className={styles.eyebrow}>BESPOKE AT KOZMAJEWELS</span>
        <h2 className={styles.title}>Have a Design in Mind?</h2>
        <p className={styles.subtitle}>Let’s create something exceptional.</p>
        <button
          type="button"
          className={styles.discussButton}
          onClick={() => onDiscussDesign && onDiscussDesign()}
        >
          DISCUSS A DESIGN
        </button>
      </div>
    </section>
  );
}

