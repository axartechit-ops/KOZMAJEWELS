'use client';

import Image from 'next/image';
import styles from './SideDrawer.module.css';

export default function SideDrawer({
  isOpen,
  type = 'cart', // 'cart' or 'wishlist'
  onClose,
  items = [],
  onRemoveItem,
  onProceedInquiry,
  onSelectItem,
  onPlaceOrder
}) {
  if (!isOpen) return null;

  const isCart = type === 'cart';
  const title = isCart ? 'Your Selection Bag' : 'Your Wishlist';

  return (
    <>
      <div className={styles.backdrop} onClick={onClose} />
      <div className={styles.drawer}>
        <div className={styles.header}>
          <h3 className={styles.title}>{title}</h3>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close Drawer"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className={styles.contentList}>
          {items.length === 0 ? (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>
                {isCart ? (
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
                    <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                    <path d="M3 6h18" />
                    <path d="M16 10a4 4 0 0 1-8 0" />
                  </svg>
                ) : (
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
                    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                  </svg>
                )}
              </div>
              <p>Your {isCart ? 'bag' : 'wishlist'} is currently empty.</p>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.id} className={styles.itemCard}>
                <div 
                  className={styles.itemImgWrapper}
                  onClick={() => {
                    if (onSelectItem) onSelectItem(item);
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="80px"
                    className={styles.itemImg}
                  />
                </div>
                <div className={styles.itemInfo}>
                  <div className={styles.itemCategory}>{item.category}</div>
                  <h4 
                    className={styles.itemName}
                    onClick={() => {
                      if (onSelectItem) onSelectItem(item);
                    }}
                    style={{ cursor: 'pointer' }}
                  >
                    {item.name}
                  </h4>
                  <div className={styles.itemPrice}>{item.priceInr}</div>
                  <button
                    type="button"
                    className={styles.removeBtn}
                    onClick={() => onRemoveItem && onRemoveItem(item.id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className={styles.footer}>
            <div className={styles.totalRow}>
              <span>Total Items</span>
              <span className={styles.totalAmount}>{items.length} piece{items.length > 1 ? 's' : ''}</span>
            </div>
            {isCart && onPlaceOrder && (
              <button
                type="button"
                className={styles.orderBtn}
                onClick={() => {
                  onClose();
                  onPlaceOrder(items[0], items);
                }}
              >
                ✦ PROCEED TO ATELIER ORDER ({items[0]?.priceInr || ''})
              </button>
            )}
            <button
              type="button"
              className={isCart && onPlaceOrder ? styles.inquireSecondaryBtn : styles.actionBtn}
              onClick={() => {
                onClose();
                if (onProceedInquiry) onProceedInquiry(items);
              }}
            >
              {isCart ? 'OR DISCUSS VIA CONCIERGE' : 'INQUIRE ALL SAVED PIECES'}
            </button>
          </div>
        )}
      </div>
    </>
  );
}
