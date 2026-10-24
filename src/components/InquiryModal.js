'use client';

import { useState } from 'react';
import styles from './InquiryModal.module.css';

export default function InquiryModal({ isOpen, onClose, initialData = {} }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    piece: initialData.piece || 'General Consultation',
    budget: 'Under ₹2,00,000',
    message: initialData.message || ''
  });

  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [referenceId, setReferenceId] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/inquire', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Submission failed');
      }

      setSubmitted(true);
      setReferenceId(data.referenceId || `AUR-${Date.now().toString().slice(-6)}`);
    } catch (err) {
      setErrorMsg(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className={styles.closeButton}
          onClick={onClose}
          aria-label="Close Modal"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {submitted ? (
          <div className={styles.successBox}>
            <div className={styles.successIcon}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <span className={styles.eyebrow}>INQUIRY RECEIVED</span>
            <h3 className={styles.title}>Thank You</h3>
            <p className={styles.subtitle}>
              Our master jeweller and client advisor will review your request and get in touch within 24 hours.
            </p>
            <div>
              <span className={styles.refCode}>Ref: {referenceId}</span>
            </div>
            <button
              type="button"
              className={styles.submitBtn}
              onClick={onClose}
              style={{ marginTop: '1.5rem', width: '100%' }}
            >
              CLOSE
            </button>
          </div>
        ) : (
          <>
            <span className={styles.eyebrow}>KOZMAJEWELS CONCIERGE</span>
            <h3 className={styles.title}>Bespoke & Private Inquiries</h3>
            <p className={styles.subtitle}>
              Connect with our diamond specialists for bespoke designs, sizing, or private viewing appointments.
            </p>

            {errorMsg && (
              <div style={{ color: '#e5625c', fontSize: '0.8rem', marginBottom: '1rem' }}>
                {errorMsg}
              </div>
            )}

            <form className={styles.form} onSubmit={handleSubmit}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Your Name *</label>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="e.g. Radhika Sharma"
                  className={styles.input}
                  value={formData.name}
                  onChange={handleChange}
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Email Address *</label>
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="e.g. radhika@example.com"
                  className={styles.input}
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Phone / WhatsApp</label>
                <input
                  type="tel"
                  name="phone"
                  placeholder="+91 98765 43210"
                  className={styles.input}
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Piece of Interest</label>
                <input
                  type="text"
                  name="piece"
                  className={styles.input}
                  value={formData.piece}
                  onChange={handleChange}
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Estimated Budget</label>
                <select
                  name="budget"
                  className={styles.select}
                  value={formData.budget}
                  onChange={handleChange}
                >
                  <option value="Under ₹1,50,000">Under ₹1,50,000</option>
                  <option value="₹1,50,000 - ₹3,00,000">₹1,50,000 - ₹3,00,000</option>
                  <option value="₹3,00,000 - ₹5,00,000">₹3,00,000 - ₹5,00,000</option>
                  <option value="₹5,00,000+ (Haute Joaillerie)">₹5,00,000+ (Haute Joaillerie)</option>
                </select>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Your Message / Requirements</label>
                <textarea
                  name="message"
                  placeholder="Tell us about your preferences, custom ring size, preferred metal (18K Yellow/White/Rose Gold), or diamond shape..."
                  className={styles.textarea}
                  value={formData.message}
                  onChange={handleChange}
                />
              </div>

              <button
                type="submit"
                className={styles.submitBtn}
                disabled={loading}
              >
                {loading ? 'SENDING INQUIRY...' : 'SUBMIT INQUIRY'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

