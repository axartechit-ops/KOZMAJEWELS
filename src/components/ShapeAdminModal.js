'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import styles from './ShapeAdminModal.module.css';

const PRESET_IMAGES = [
  { label: 'Solitaire View', path: '/images/ring-solitaire.jpg' },
  { label: 'Close Up', path: '/images/ring-close.jpg' },
  { label: 'Side Profile', path: '/images/ring-side.jpg' },
  { label: 'Lifestyle Hand', path: '/images/ring-lifestyle.jpg' },
  { label: 'Floral Motif', path: '/images/ring-floral.jpg' },
  { label: 'Collection View', path: '/images/coll-rings.jpg' }
];

async function uploadFileToServer(file) {
  const formData = new FormData();
  formData.append('file', file);
  const res = await fetch('/api/upload', {
    method: 'POST',
    body: formData
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Upload failed with status ${res.status}`);
  }
  return await res.json();
}

function formatBytes(bytes) {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function ShapeAdminModal({
  isOpen,
  initialShape = 'round',
  shapes = [],
  allRings = [],
  onClose,
  onAddRing,
  onDeleteRing,
  onResetDefaults
}) {
  const [activeTab, setActiveTab] = useState('add'); // 'add' or 'manage'
  const [selectedShape, setSelectedShape] = useState(initialShape);
  const [ringName, setRingName] = useState('');
  const [carat, setCarat] = useState('2.00 Ct');
  const [metal, setMetal] = useState('18K Yellow Gold');
  const [setting, setSetting] = useState('Classic Solitaire');
  const [priceInr, setPriceInr] = useState('₹1,95,000');
  const [priceUsd, setPriceUsd] = useState('≈ $2,340 USD');
  const [selectedImage, setSelectedImage] = useState(PRESET_IMAGES[0].path);
  const [customImage, setCustomImage] = useState('');
  const [description, setDescription] = useState('');
  const [details, setDetails] = useState('');

  // Media upload state
  const [uploadedPrimary, setUploadedPrimary] = useState(null); // { url, name, size }
  const [isUploadingPrimary, setIsUploadingPrimary] = useState(false);
  const [uploadedGallery, setUploadedGallery] = useState([]); // array of { url, name, size }
  const [isUploadingGallery, setIsUploadingGallery] = useState(false);
  const [uploadedVideo, setUploadedVideo] = useState(null); // { url, name, size }
  const [customVideoUrl, setCustomVideoUrl] = useState('');
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [showPresets, setShowPresets] = useState(false);

  const primaryRef = useRef(null);
  const galleryRef = useRef(null);
  const videoRef = useRef(null);

  useEffect(() => {
    if (initialShape) {
      setSelectedShape(initialShape);
    }
  }, [initialShape]);

  if (!isOpen) return null;

  const handlePrimaryUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingPrimary(true);
    try {
      const res = await uploadFileToServer(file);
      setUploadedPrimary({ url: res.url, name: file.name, size: file.size });
      setCustomImage('');
    } catch (err) {
      alert(`Primary image upload failed: ${err.message}`);
    } finally {
      setIsUploadingPrimary(false);
    }
  };

  const handleGalleryUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setIsUploadingGallery(true);
    try {
      for (const file of Array.from(files)) {
        const res = await uploadFileToServer(file);
        setUploadedGallery((prev) => [...prev, { url: res.url, name: file.name, size: file.size }]);
      }
    } catch (err) {
      alert(`Gallery upload failed: ${err.message}`);
    } finally {
      setIsUploadingGallery(false);
    }
  };

  const handleVideoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingVideo(true);
    try {
      const res = await uploadFileToServer(file);
      setUploadedVideo({ url: res.url, name: file.name, size: file.size });
      setCustomVideoUrl('');
    } catch (err) {
      alert(`Video upload failed: ${err.message}`);
    } finally {
      setIsUploadingVideo(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!ringName.trim()) {
      alert('Please enter a ring name.');
      return;
    }

    const finalImage = uploadedPrimary?.url || customImage.trim() || selectedImage;
    if (!finalImage) {
      alert('Please upload or select an image for this ring.');
      return;
    }

    const shapeObj = shapes.find((s) => s.id === selectedShape);
    const shapeLabel = shapeObj ? shapeObj.name : selectedShape;

    // Build gallery images: ONLY include uploaded photos or chosen main photo
    // NO DEFAULT DUMMY PHOTOS ARE INJECTED!
    const galleryUrls = uploadedGallery.map((g) => g.url);
    const finalImagesList = galleryUrls.length > 0
      ? [finalImage, ...galleryUrls.filter((u) => u !== finalImage)]
      : [finalImage];

    const finalVideo = uploadedVideo?.url || customVideoUrl.trim() || null;

    const newRing = {
      id: `ring-${selectedShape}-${Date.now()}`,
      shape: selectedShape,
      name: ringName.trim(),
      specs: `${metal} · ${carat} · Certified`,
      category: 'RINGS',
      carat,
      metal,
      setting,
      priceInr: priceInr.startsWith('₹') ? priceInr : `₹${priceInr}`,
      priceUsd: priceUsd.includes('$') ? priceUsd : `≈ $${priceUsd} USD`,
      image: finalImage,
      images: finalImagesList,
      video: finalVideo,
      isCustomVideo: Boolean(finalVideo),
      description: description.trim() || `An exceptional certified ${shapeLabel} cut diamond ring set in ${metal} with a ${setting} mount.`,
      details: details.trim() || `Handcrafted in solid ${metal}. Features a certified ${shapeLabel} cut center stone with exquisite optical brilliance.`
    };

    if (onAddRing) {
      onAddRing(newRing);
    }

    // Reset form fields
    setRingName('');
    setDescription('');
    setDetails('');
    setUploadedPrimary(null);
    setUploadedGallery([]);
    setUploadedVideo(null);
    setCustomImage('');
    setCustomVideoUrl('');
    setActiveTab('manage');
  };

  const currentShapeRings = allRings.filter((r) => r.shape === selectedShape);

  return (
    <div className={styles.backdrop} onClick={onClose} role="dialog" aria-modal="true">
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.header}>
          <div>
            <span className={styles.headerBadge}>ADMINISTRATION ATELIER</span>
            <h2 className={styles.title}>Diamond Shape Rings Manager</h2>
          </div>
          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Close admin modal"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Tabs Bar */}
        <div className={styles.tabsBar}>
          <button
            type="button"
            className={`${styles.tabBtn} ${activeTab === 'add' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('add')}
          >
            + Add New Ring
          </button>
          <button
            type="button"
            className={`${styles.tabBtn} ${activeTab === 'manage' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('manage')}
          >
            Manage Catalog ({allRings.length} Total)
          </button>
        </div>

        {/* Content Body */}
        <div className={styles.body}>
          {activeTab === 'add' ? (
            <form onSubmit={handleSubmit} className={styles.form}>
              {/* Row 1: Shape selection & Ring Name */}
              <div className={styles.row}>
                <div className={styles.field}>
                  <label className={styles.label}>Select Diamond Shape *</label>
                  <select
                    className={styles.select}
                    value={selectedShape}
                    onChange={(e) => setSelectedShape(e.target.value)}
                  >
                    {shapes.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.subtitle})
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>Ring Title / Name *</label>
                  <input
                    type="text"
                    className={styles.input}
                    placeholder="e.g. The Royal Oval Cathedral Solitaire"
                    value={ringName}
                    onChange={(e) => setRingName(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* Row 2: Carat & Metal */}
              <div className={styles.row}>
                <div className={styles.field}>
                  <label className={styles.label}>Carat Weight</label>
                  <input
                    type="text"
                    className={styles.input}
                    placeholder="e.g. 2.00 Ct"
                    value={carat}
                    onChange={(e) => setCarat(e.target.value)}
                  />
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>Metal / Karat</label>
                  <select
                    className={styles.select}
                    value={metal}
                    onChange={(e) => setMetal(e.target.value)}
                  >
                    <option value="18K Yellow Gold">18K Yellow Gold</option>
                    <option value="18K White Gold">18K White Gold</option>
                    <option value="18K Rose Gold">18K Rose Gold</option>
                    <option value="Platinum 950">Platinum 950</option>
                    <option value="Two-Tone Gold">Two-Tone (Yellow & White Gold)</option>
                  </select>
                </div>
              </div>

              {/* Row 3: Setting & Prices */}
              <div className={styles.row}>
                <div className={styles.field}>
                  <label className={styles.label}>Setting Style</label>
                  <select
                    className={styles.select}
                    value={setting}
                    onChange={(e) => setSetting(e.target.value)}
                  >
                    <option value="Classic Solitaire">Classic Solitaire</option>
                    <option value="Four-Prong Cathedral">Four-Prong Cathedral</option>
                    <option value="Hidden Halo">Hidden Halo</option>
                    <option value="Three-Stone Trilogy">Three-Stone Trilogy</option>
                    <option value="Art Deco Bezel">Art Deco Bezel</option>
                    <option value="Floral Cluster">Floral Cluster</option>
                    <option value="French Pavé Band">French Pavé Band</option>
                    <option value="Channel Set Eternity">Channel Set Eternity</option>
                  </select>
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>Price INR & USD</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                    <input
                      type="text"
                      className={styles.input}
                      placeholder="₹1,95,000"
                      value={priceInr}
                      onChange={(e) => setPriceInr(e.target.value)}
                    />
                    <input
                      type="text"
                      className={styles.input}
                      placeholder="≈ $2,340 USD"
                      value={priceUsd}
                      onChange={(e) => setPriceUsd(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Media Vault Section */}
              <div className={styles.mediaVault}>
                <div className={styles.mediaVaultHeader}>
                  <h4 className={styles.vaultTitle}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect width="18" height="18" x="3" y="3" rx="2" ry="2"/>
                      <circle cx="9" cy="9" r="2"/>
                      <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>
                    </svg>
                    Ring Media &amp; Photography Vault
                  </h4>
                  <span style={{ fontSize: '0.65rem', color: '#d7bc85', letterSpacing: '0.1em' }}>
                    DEVICE UPLOAD
                  </span>
                </div>

                {/* 1. Primary Photo */}
                <div className={styles.field}>
                  <label className={styles.label}>Primary Product Photo * (From Device)</label>
                  {uploadedPrimary ? (
                    <div className={styles.previewCard}>
                      <div className={styles.previewThumb}>
                        <Image src={uploadedPrimary.url} alt={uploadedPrimary.name} fill style={{ objectFit: 'cover' }} />
                      </div>
                      <div className={styles.previewDetails}>
                        <div className={styles.previewName}>{uploadedPrimary.name}</div>
                        <div className={styles.previewSize}>{formatBytes(uploadedPrimary.size)} · Uploaded</div>
                      </div>
                      <button
                        type="button"
                        className={styles.removeBtn}
                        onClick={() => setUploadedPrimary(null)}
                      >
                        ✕ Remove
                      </button>
                    </div>
                  ) : (
                    <div
                      className={styles.uploadDropzone}
                      onClick={() => primaryRef.current?.click()}
                    >
                      <input
                        ref={primaryRef}
                        type="file"
                        accept="image/*"
                        className={styles.hiddenInput}
                        onChange={handlePrimaryUpload}
                      />
                      <div className={styles.dropzoneIcon}>
                        {isUploadingPrimary ? (
                          <div className={styles.spinner} />
                        ) : (
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                            <polyline points="17 8 12 3 7 8"/>
                            <line x1="12" y1="3" x2="12" y2="15"/>
                          </svg>
                        )}
                      </div>
                      <div className={styles.dropzoneTitle}>
                        {isUploadingPrimary ? 'Uploading to atelier...' : 'Click to Upload Primary Photo'}
                      </div>
                      <div className={styles.dropzoneSub}>Upload JPG, PNG, WEBP from your computer</div>
                    </div>
                  )}

                  {/* Optional presets toggle */}
                  <div style={{ marginTop: '0.5rem' }}>
                    <button
                      type="button"
                      style={{ background: 'none', border: 'none', color: '#d7bc85', fontSize: '0.72rem', cursor: 'pointer', textDecoration: 'underline' }}
                      onClick={() => setShowPresets(!showPresets)}
                    >
                      {showPresets ? '▲ Hide Presets' : '▼ Or Choose Atelier Preset / Custom URL'}
                    </button>
                    {showPresets && (
                      <div style={{ marginTop: '0.5rem' }}>
                        <div className={styles.thumbnailGrid}>
                          {PRESET_IMAGES.map((img) => (
                            <button
                              key={img.path}
                              type="button"
                              className={`${styles.thumbOption} ${selectedImage === img.path && !uploadedPrimary && !customImage ? styles.selectedThumb : ''}`}
                              onClick={() => {
                                setSelectedImage(img.path);
                                setUploadedPrimary(null);
                                setCustomImage('');
                              }}
                              title={img.label}
                            >
                              <Image src={img.path} alt={img.label} fill className={styles.thumbImg} />
                            </button>
                          ))}
                        </div>
                        <input
                          type="text"
                          className={styles.input}
                          style={{ marginTop: '0.5rem' }}
                          placeholder="Or enter remote CDN image URL (https://...)"
                          value={customImage}
                          onChange={(e) => {
                            setCustomImage(e.target.value);
                            setUploadedPrimary(null);
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* 2. Gallery Photos */}
                <div className={styles.field}>
                  <label className={styles.label}>Additional Gallery Angles (Multiple)</label>
                  <div
                    className={styles.uploadDropzone}
                    onClick={() => galleryRef.current?.click()}
                    style={{ padding: '1.25rem 1rem' }}
                  >
                    <input
                      ref={galleryRef}
                      type="file"
                      accept="image/*"
                      multiple
                      className={styles.hiddenInput}
                      onChange={handleGalleryUpload}
                    />
                    <div className={styles.dropzoneIcon}>
                      {isUploadingGallery ? (
                        <div className={styles.spinner} />
                      ) : (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect width="18" height="18" x="3" y="3" rx="2" ry="2"/>
                          <path d="M12 8v8"/>
                          <path d="M8 12h8"/>
                        </svg>
                      )}
                    </div>
                    <div className={styles.dropzoneTitle}>
                      {isUploadingGallery ? 'Uploading gallery photos...' : '+ Upload Gallery Angles'}
                    </div>
                  </div>

                  {uploadedGallery.length > 0 && (
                    <div className={styles.galleryStrip}>
                      {uploadedGallery.map((g, i) => (
                        <div key={i} className={styles.galleryThumb}>
                          <Image src={g.url} alt={g.name} fill style={{ objectFit: 'cover' }} />
                          <button
                            type="button"
                            className={styles.galleryDeleteBtn}
                            onClick={() => setUploadedGallery((prev) => prev.filter((_, idx) => idx !== i))}
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* 3. Product 360° Video */}
                <div className={styles.field}>
                  <label className={styles.label}>Product 360° Video (From Device)</label>
                  {uploadedVideo ? (
                    <div className={styles.videoCard}>
                      <video src={uploadedVideo.url} controls playsInline className={styles.modalVideoPlayer} />
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <div className={styles.previewName}>{uploadedVideo.name}</div>
                          <div className={styles.previewSize}>{formatBytes(uploadedVideo.size)} · Video Attached</div>
                        </div>
                        <button
                          type="button"
                          className={styles.removeBtn}
                          onClick={() => setUploadedVideo(null)}
                        >
                          ✕ Remove Video
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div
                      className={styles.uploadDropzone}
                      onClick={() => videoRef.current?.click()}
                    >
                      <input
                        ref={videoRef}
                        type="file"
                        accept="video/mp4,video/webm,video/quicktime,video/m4v"
                        className={styles.hiddenInput}
                        onChange={handleVideoUpload}
                      />
                      <div className={styles.dropzoneIcon}>
                        {isUploadingVideo ? (
                          <div className={styles.spinner} />
                        ) : (
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polygon points="23 7 16 12 23 17 23 7"/>
                            <rect width="14" height="14" x="1" y="5" rx="2" ry="2"/>
                          </svg>
                        )}
                      </div>
                      <div className={styles.dropzoneTitle}>
                        {isUploadingVideo ? 'Uploading video...' : 'Upload 360° Video (.MP4 / .WebM / .MOV)'}
                      </div>
                    </div>
                  )}

                  <input
                    type="text"
                    className={styles.input}
                    style={{ marginTop: '0.4rem' }}
                    placeholder="Or enter direct video URL (e.g. /videos/custom.mp4)"
                    value={customVideoUrl}
                    onChange={(e) => {
                      setCustomVideoUrl(e.target.value);
                      if (e.target.value.trim()) setUploadedVideo(null);
                    }}
                  />
                  <span style={{ fontSize: '0.7rem', color: '#78756d', marginTop: '0.2rem', display: 'block' }}>
                    If left blank, this ring will NOT show a video badge or play any default video.
                  </span>
                </div>
              </div>

              {/* Description & Details */}
              <div className={styles.field}>
                <label className={styles.label}>Short Description</label>
                <textarea
                  className={styles.textarea}
                  placeholder="A romantic center diamond held in yellow gold claw prongs with pure light refraction..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Craftsmanship Details (Optional)</label>
                <textarea
                  className={styles.textarea}
                  placeholder="Hand-sculpted in solid 18K gold. Hallmarked and certified..."
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                />
              </div>

              <button type="submit" className={styles.submitBtn}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 5v14M5 12h14" />
                </svg>
                Save &amp; Add Ring to {shapes.find((s) => s.id === selectedShape)?.name || selectedShape} Collection
              </button>
            </form>
          ) : (
            <div className={styles.manageList}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <span style={{ fontSize: '0.85rem', color: '#b6b0a4' }}>
                  Filter by Shape:
                </span>
                <select
                  className={styles.select}
                  style={{ width: 'auto', minWidth: '200px' }}
                  value={selectedShape}
                  onChange={(e) => setSelectedShape(e.target.value)}
                >
                  <option value="all">All Shapes ({allRings.length})</option>
                  {shapes.map((s) => {
                    const count = allRings.filter((r) => r.shape === s.id).length;
                    return (
                      <option key={s.id} value={s.id}>
                        {s.name} ({count} rings)
                      </option>
                    );
                  })}
                </select>
              </div>

              {(selectedShape === 'all' ? allRings : currentShapeRings).map((ring) => (
                <div key={ring.id} className={styles.manageItem}>
                  <div className={styles.itemLeft}>
                    <div className={styles.itemThumb}>
                      <Image src={ring.image} alt={ring.name} fill style={{ objectFit: 'cover' }} />
                    </div>
                    <div>
                      <div className={styles.itemTitle}>
                        {ring.name}
                        {Boolean(ring.video) && (
                          <span className={styles.videoBadge}>
                            <svg width="9" height="9" viewBox="0 0 24 24" fill="currentColor">
                              <polygon points="5 3 19 12 5 21 5 3" />
                            </svg>
                            360° VIDEO
                          </span>
                        )}
                        <span style={{ fontSize: '0.68rem', color: '#8c8980', marginLeft: '0.5rem' }}>
                          📸 {ring.images?.length || 1} photo{(ring.images?.length || 1) > 1 ? 's' : ''}
                        </span>
                      </div>
                      <div className={styles.itemMeta}>
                        Shape: <strong style={{ textTransform: 'capitalize' }}>{ring.shape}</strong> · {ring.specs} · {ring.priceInr}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    className={styles.deleteItemBtn}
                    onClick={() => {
                      if (confirm(`Remove "${ring.name}" from catalog?`)) {
                        if (onDeleteRing) onDeleteRing(ring.id);
                      }
                    }}
                  >
                    Delete
                  </button>
                </div>
              ))}

              {currentShapeRings.length === 0 && selectedShape !== 'all' && (
                <p style={{ textAlign: 'center', color: '#78756d', padding: '2rem' }}>
                  No rings currently in this shape. Use the &quot;Add New Ring&quot; tab to add one.
                </p>
              )}

              <button
                type="button"
                className={styles.resetBtn}
                onClick={() => {
                  if (confirm('Reset entire catalog back to KOZMAJEWELS default curated rings? Any custom rings will be removed.')) {
                    if (onResetDefaults) onResetDefaults();
                  }
                }}
              >
                Reset Catalog to Factory Defaults
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

