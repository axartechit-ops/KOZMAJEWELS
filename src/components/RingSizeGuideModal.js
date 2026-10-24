'use client';

import styles from './RingSizeGuideModal.module.css';

const SIZE_CHART = [
  { us: 'US 4', uk: 'H', india: '7', dia: '14.9 mm', circ: '46.8 mm' },
  { us: 'US 4.5', uk: 'I', india: '8', dia: '15.3 mm', circ: '48.0 mm' },
  { us: 'US 5', uk: 'J 1/2', india: '9', dia: '15.7 mm', circ: '49.3 mm' },
  { us: 'US 5.5', uk: 'K 1/2', india: '10', dia: '16.1 mm', circ: '50.6 mm' },
  { us: 'US 6', uk: 'L 1/2', india: '11', dia: '16.5 mm', circ: '51.9 mm' },
  { us: 'US 6.5', uk: 'M 1/2', india: '12', dia: '16.9 mm', circ: '53.1 mm' },
  { us: 'US 7 (Standard)', uk: 'N 1/2', india: '14', dia: '17.3 mm', circ: '54.4 mm' },
  { us: 'US 7.5', uk: 'O 1/2', india: '15', dia: '17.7 mm', circ: '55.7 mm' },
  { us: 'US 8', uk: 'P 1/2', india: '16', dia: '18.1 mm', circ: '57.0 mm' },
  { us: 'US 8.5', uk: 'Q 1/2', india: '17', dia: '18.5 mm', circ: '58.3 mm' },
  { us: 'US 9', uk: 'R 1/2', india: '19', dia: '18.9 mm', circ: '59.5 mm' }
];

export default function RingSizeGuideModal({ isOpen, onClose, onSelectSize }) {
  if (!isOpen) return null;

  return (
    <div className={styles.backdrop} onClick={onClose} role="dialog" aria-modal="true">
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <div className={styles.titleArea}>
            <span className={styles.subtitle}>ATELIER SIZING DIRECTORY</span>
            <h3>International Ring Size Guide</h3>
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close size guide"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className={styles.body}>
          <p className={styles.introText}>
            Our master jewelers handcraft each ring to exact micro-millimeter specifications. If you are between sizes, we recommend selecting the larger size for maximum comfort.
          </p>

          <div className={styles.tableWrapper}>
            <table className={styles.sizeTable}>
              <thead>
                <tr>
                  <th>US / Canada</th>
                  <th>UK / Aus</th>
                  <th>India</th>
                  <th>Inside Diameter</th>
                  <th>Circumference</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {SIZE_CHART.map((row) => (
                  <tr key={row.us}>
                    <td><strong>{row.us}</strong></td>
                    <td>{row.uk}</td>
                    <td>{row.india}</td>
                    <td>{row.dia}</td>
                    <td>{row.circ}</td>
                    <td>
                      {onSelectSize && (
                        <button
                          type="button"
                          style={{
                            background: 'transparent',
                            border: '1px solid rgba(197, 160, 89, 0.4)',
                            color: '#c5a059',
                            fontSize: '0.68rem',
                            padding: '0.25rem 0.55rem',
                            borderRadius: '2px',
                            cursor: 'pointer'
                          }}
                          onClick={() => {
                            onSelectSize(row.us);
                            onClose();
                          }}
                        >
                          Select
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className={styles.tipsBox}>
            <div className={styles.tipsTitle}>
              <span>✦</span> How to Measure at Home
            </div>
            <ul className={styles.tipsList}>
              <li><strong>Existing Ring:</strong> Measure the inside diameter (edge-to-edge across the center) of a ring that fits comfortably on the desired finger.</li>
              <li><strong>String or Strip of Paper:</strong> Wrap snug around the base of your finger, mark where it overlaps, and measure the flat length in millimeters against a ruler (Circumference).</li>
              <li><strong>Time of Day:</strong> Fingers are slightly larger in the evening and when warm. Avoid measuring when your hands are cold.</li>
            </ul>
          </div>
        </div>

        <div className={styles.footer}>
          <div className={styles.freeResizingBadge}>
            <span>✓</span> Complimentary 1-time free resizing included with every order
          </div>
          <button type="button" className={styles.doneBtn} onClick={onClose}>
            Close Guide
          </button>
        </div>
      </div>
    </div>
  );
}
