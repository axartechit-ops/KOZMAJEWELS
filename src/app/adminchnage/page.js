'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { DiamondShapeIcon } from '@/components/DiamondShapeIcons';
import { DIAMOND_SHAPES } from '@/components/ShopByShape';
import { INITIAL_SHAPE_RINGS, getStoredShapeRings, saveStoredShapeRings, generateAutomaticSku, fetchLiveRingsFromUpstash } from '@/data/shapeRings';
import { INITIAL_HERO_SLIDES, getStoredHeroSlides, saveStoredHeroSlides, fetchLiveHeroSlidesFromUpstash } from '@/data/heroSlides';
import { LAB_GROWN_TRENDY_RINGS, MOISSANITE_TRENDY_RINGS, getStoredLabGrownRings, saveStoredLabGrownRings, fetchLiveLabGrownRingsFromUpstash, saveLabGrownRingsToUpstash, getStoredMoissaniteRings, saveStoredMoissaniteRings, fetchLiveMoissaniteRingsFromUpstash, saveMoissaniteRingsToUpstash } from '@/data/trendyRings';
import { DEFAULT_CONTACT_INFO, getStoredContactInfo, saveStoredContactInfo, fetchLiveContactInfoFromUpstash, saveContactInfoToUpstash } from '@/data/contactInfo';
import { DEFAULT_COMMISSIONS_CONFIG, getStoredCommissionsConfig, saveStoredCommissionsConfig, fetchLiveCommissionsConfigFromUpstash, saveCommissionsConfigToUpstash } from '@/data/commissionsShowcase';
import { DEFAULT_FEATURED_EDIT_CONFIG, getStoredFeaturedEditConfig, saveStoredFeaturedEditConfig, fetchLiveFeaturedEditConfigFromUpstash, saveFeaturedEditConfigToUpstash } from '@/data/featuredEditData';
import { uploadFileToServer } from '@/lib/uploadHelper';
import styles from './admin.module.css';

const PRESET_IMAGES = [
  { label: 'Solitaire Classic', path: '/images/ring-solitaire.jpg' },
  { label: 'Close Up Cut', path: '/images/ring-close.jpg' },
  { label: 'Side Profile', path: '/images/ring-side.jpg' },
  { label: 'Lifestyle Hand', path: '/images/ring-lifestyle.jpg' },
  { label: 'Floral Motif', path: '/images/ring-floral.jpg' },
  { label: 'Collection View', path: '/images/coll-rings.jpg' }
];

const HERO_PRESET_IMAGES = [
  { label: 'Hero Solitaire Hand', path: '/images/hero.jpg' },
  { label: 'Bridal Exhibition', path: '/images/coll-bridal.jpg' },
  { label: 'Diamond Rings Lifestyle', path: '/images/ring-lifestyle.jpg' },
  { label: 'Master Jeweller Crafting', path: '/images/craft.jpg' },
  { label: 'Studio Showcase', path: '/images/studio.jpg' },
  { label: 'Atelier Heritage', path: '/images/about.jpg' },
  { label: 'Solitaire Close-up', path: '/images/ring-solitaire.jpg' },
  { label: 'Bespoke Commissions', path: '/images/coll-custom.jpg' }
];



function formatBytes(bytes) {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);

  // Login form state
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginError, setLoginError] = useState('');

  // Dashboard state
  const [activeTab, setActiveTab] = useState('add'); // 'add' | 'catalog' | 'shapes' | 'inquiries'
  const [allRings, setAllRings] = useState([]);
  const [statusMessage, setStatusMessage] = useState('');

  // Upstash Redis Database status, Customer Inquiries & Client Orders
  const [dbStatus, setDbStatus] = useState(null);
  const [inquiries, setInquiries] = useState([]);
  const [orders, setOrders] = useState([]);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  // Add ring form state
  const [ringShape, setRingShape] = useState('round');
  const [ringName, setRingName] = useState('');
  const [sku, setSku] = useState('AUR-RND-18KY-200');
  const [isAutoSku, setIsAutoSku] = useState(true);
  const [carat, setCarat] = useState('2.00 Ct');
  const [metal, setMetal] = useState('18K Yellow Gold');
  const [setting, setSetting] = useState('Classic Solitaire');
  const [priceInr, setPriceInr] = useState('');
  const [priceUsd, setPriceUsd] = useState('');
  const [selectedImage, setSelectedImage] = useState(PRESET_IMAGES[0].path);
  const [customImage, setCustomImage] = useState('');
  const [description, setDescription] = useState('');
  const [details, setDetails] = useState('');

  // Media upload state for Add Ring
  const [uploadedPrimary, setUploadedPrimary] = useState(null); // { url, name, size }
  const [isUploadingPrimary, setIsUploadingPrimary] = useState(false);
  const [isDraggingPrimary, setIsDraggingPrimary] = useState(false);

  const [uploadedGallery, setUploadedGallery] = useState([]); // array of { url, name, size }
  const [isUploadingGallery, setIsUploadingGallery] = useState(false);
  const [isDraggingGallery, setIsDraggingGallery] = useState(false);

  const [showPresets, setShowPresets] = useState(false);

  // Edit ring state
  const [editingRing, setEditingRing] = useState(null);
  const [editShape, setEditShape] = useState('');
  const [editName, setEditName] = useState('');
  const [editSku, setEditSku] = useState('');
  const [editCarat, setEditCarat] = useState('');
  const [editMetal, setEditMetal] = useState('');
  const [editSetting, setEditSetting] = useState('');
  const [editPriceInr, setEditPriceInr] = useState('');
  const [editPriceUsd, setEditPriceUsd] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editDetails, setEditDetails] = useState('');
  const [editPrimary, setEditPrimary] = useState('');
  const [editGallery, setEditGallery] = useState([]);
  const [isEditUploadingPrimary, setIsEditUploadingPrimary] = useState(false);
  const [isEditUploadingGallery, setIsEditUploadingGallery] = useState(false);

  // File input refs
  const primaryInputRef = useRef(null);
  const galleryInputRef = useRef(null);
  const editPrimaryInputRef = useRef(null);
  const editGalleryInputRef = useRef(null);

  // Catalog filters
  const [filterShape, setFilterShape] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // ── Lab Grown Rings Admin State ──────────────────────────────────────────────
  const [labGrownRings, setLabGrownRings] = useState(getStoredLabGrownRings);
  const [lgSaving, setLgSaving] = useState(false);

  // Lab Grown — Add form
  const [lgAddName, setLgAddName] = useState('');
  const [lgAddSpecs, setLgAddSpecs] = useState('18K Yellow Gold · 2.00 Ct · VVS1');
  const [lgAddPriceUsd, setLgAddPriceUsd] = useState('');
  const [lgAddComparePriceUsd, setLgAddComparePriceUsd] = useState('');
  const [lgAddPriceInr, setLgAddPriceInr] = useState('');
  const [lgAddDiscountCode, setLgAddDiscountCode] = useState('SAVE15');
  const [lgAddTag, setLgAddTag] = useState('new-arrival');
  const [lgAddBadge, setLgAddBadge] = useState('New Arrival');
  const [lgAddImage, setLgAddImage] = useState('');
  const [lgUploadedAddFile, setLgUploadedAddFile] = useState(null);
  const [lgIsDraggingAdd, setLgIsDraggingAdd] = useState(false);
  const [lgIsDraggingEdit, setLgIsDraggingEdit] = useState(false);
  const [lgAddDescription, setLgAddDescription] = useState('');
  const [lgIsUploadingImage, setLgIsUploadingImage] = useState(false);
  const [showLgUploadedPicker, setShowLgUploadedPicker] = useState(false);
  const lgAddImageInputRef = useRef(null);

  // Lab Grown — Edit form
  const [lgEditingRing, setLgEditingRing] = useState(null);
  const [lgEditName, setLgEditName] = useState('');
  const [lgEditSpecs, setLgEditSpecs] = useState('');
  const [lgEditPriceUsd, setLgEditPriceUsd] = useState('');
  const [lgEditComparePriceUsd, setLgEditComparePriceUsd] = useState('');
  const [lgEditPriceInr, setLgEditPriceInr] = useState('');
  const [lgEditDiscountCode, setLgEditDiscountCode] = useState('');
  const [lgEditTag, setLgEditTag] = useState('new-arrival');
  const [lgEditBadge, setLgEditBadge] = useState('New Arrival');
  const [lgEditImage, setLgEditImage] = useState('');
  const [lgEditDescription, setLgEditDescription] = useState('');
  const [lgIsUploadingEditImage, setLgIsUploadingEditImage] = useState(false);
  const [showLgEditUploadedPicker, setShowLgEditUploadedPicker] = useState(false);
  const [lgSearchQuery, setLgSearchQuery] = useState('');
  const lgEditImageInputRef = useRef(null);

  // ── Moissanite Rings Admin State ──────────────────────────────────────────
  const [moissaniteRings, setMoissaniteRings] = useState(getStoredMoissaniteRings);
  const [moiSaving, setMoiSaving] = useState(false);

  // Moissanite — Add form
  const [moiAddName, setMoiAddName] = useState('');
  const [moiAddSpecs, setMoiAddSpecs] = useState('18K White Gold · 2.50 Ct · VVS+');
  const [moiAddPriceUsd, setMoiAddPriceUsd] = useState('');
  const [moiAddComparePriceUsd, setMoiAddComparePriceUsd] = useState('');
  const [moiAddPriceInr, setMoiAddPriceInr] = useState('');
  const [moiAddDiscountCode, setMoiAddDiscountCode] = useState('SAVE15');
  const [moiAddTag, setMoiAddTag] = useState('top-trending');
  const [moiAddBadge, setMoiAddBadge] = useState('Top Trending');
  const [moiAddImage, setMoiAddImage] = useState('');
  const [moiUploadedAddFile, setMoiUploadedAddFile] = useState(null);
  const [moiIsDraggingAdd, setMoiIsDraggingAdd] = useState(false);
  const [moiIsDraggingEdit, setMoiIsDraggingEdit] = useState(false);
  const [moiAddDescription, setMoiAddDescription] = useState('');
  const [moiIsUploadingImage, setMoiIsUploadingImage] = useState(false);
  const [showMoiUploadedPicker, setShowMoiUploadedPicker] = useState(false);
  const moiAddImageInputRef = useRef(null);

  // Moissanite — Edit form
  const [moiEditingRing, setMoiEditingRing] = useState(null);
  const [moiEditName, setMoiEditName] = useState('');
  const [moiEditSpecs, setMoiEditSpecs] = useState('');
  const [moiEditPriceUsd, setMoiEditPriceUsd] = useState('');
  const [moiEditComparePriceUsd, setMoiEditComparePriceUsd] = useState('');
  const [moiEditPriceInr, setMoiEditPriceInr] = useState('');
  const [moiEditDiscountCode, setMoiEditDiscountCode] = useState('');
  const [moiEditTag, setMoiEditTag] = useState('top-trending');
  const [moiEditBadge, setMoiEditBadge] = useState('Top Trending');
  const [moiEditImage, setMoiEditImage] = useState('');
  const [moiEditDescription, setMoiEditDescription] = useState('');
  const [moiIsUploadingEditImage, setMoiIsUploadingEditImage] = useState(false);
  const [showMoiEditUploadedPicker, setShowMoiEditUploadedPicker] = useState(false);
  const [moiSearchQuery, setMoiSearchQuery] = useState('');
  const moiEditImageInputRef = useRef(null);

  // Select uploaded catalog items into Lab Grown / Moissanite Trendy collections
  const [lgCatalogSearch, setLgCatalogSearch] = useState('');
  const [lgCatalogTag, setLgCatalogTag] = useState('new-arrival');
  const [moiCatalogSearch, setMoiCatalogSearch] = useState('');
  const [moiCatalogTag, setMoiCatalogTag] = useState('top-trending');

  // ── Contact Info State (synced with Upstash Redis & Footer/Contact Page) ──
  const [contactInfo, setContactInfo] = useState(getStoredContactInfo);
  const [contactPhone, setContactPhone] = useState(DEFAULT_CONTACT_INFO.phone);
  const [contactEmail, setContactEmail] = useState(DEFAULT_CONTACT_INFO.email);
  const [contactAddress, setContactAddress] = useState(DEFAULT_CONTACT_INFO.address);
  const [contactCity, setContactCity] = useState(DEFAULT_CONTACT_INFO.city);
  const [contactHours, setContactHours] = useState(DEFAULT_CONTACT_INFO.hours);
  const [contactMapsUrl, setContactMapsUrl] = useState(DEFAULT_CONTACT_INFO.googleMapsUrl);
  const [contactWhatsapp, setContactWhatsapp] = useState(DEFAULT_CONTACT_INFO.whatsapp || DEFAULT_CONTACT_INFO.phone);
  const [contactInstagram, setContactInstagram] = useState(DEFAULT_CONTACT_INFO.instagram || 'https://instagram.com');
  const [contactFacebook, setContactFacebook] = useState(DEFAULT_CONTACT_INFO.facebook || 'https://facebook.com');
  const [contactAdminUrl, setContactAdminUrl] = useState(DEFAULT_CONTACT_INFO.adminUrl || '/adminchnage');
  const [contactSaving, setContactSaving] = useState(false);

  // ── Recent Client Commissions Showcase State (Admin customizable & on/off toggle) ──
  const [commissionsConfig, setCommissionsConfig] = useState(DEFAULT_COMMISSIONS_CONFIG);
  const [commSaving, setCommSaving] = useState(false);
  const [commEyebrow, setCommEyebrow] = useState(DEFAULT_COMMISSIONS_CONFIG.eyebrow);
  const [commTitle, setCommTitle] = useState(DEFAULT_COMMISSIONS_CONFIG.title);
  const [commSubtitle, setCommSubtitle] = useState(DEFAULT_COMMISSIONS_CONFIG.subtitle);

  // Add Commission Form State
  const [commAddCustomerName, setCommAddCustomerName] = useState('');
  const [commAddCity, setCommAddCity] = useState('');
  const [commAddCountry, setCommAddCountry] = useState('India');
  const [commAddProductName, setCommAddProductName] = useState('');
  const [commAddShape, setCommAddShape] = useState('round');
  const [commAddMetal, setCommAddMetal] = useState('18K Yellow Gold');
  const [commAddCarat, setCommAddCarat] = useState('2.00 Ct');
  const [commAddPriceInr, setCommAddPriceInr] = useState('₹1,95,000');
  const [commAddStatus, setCommAddStatus] = useState('In Atelier Crafting');
  const [commAddEngraving, setCommAddEngraving] = useState('');
  const [commAddImage, setCommAddImage] = useState(PRESET_IMAGES[0].path);
  const [commUploadedAddFile, setCommUploadedAddFile] = useState(null);
  const [commIsDraggingAdd, setCommIsDraggingAdd] = useState(false);
  const [commIsUploadingAdd, setCommIsUploadingAdd] = useState(false);
  const commAddImageInputRef = useRef(null);

  // Edit Commission Form State
  const [commEditingItem, setCommEditingItem] = useState(null);
  const [commIsDraggingEdit, setCommIsDraggingEdit] = useState(false);
  const [commIsUploadingEdit, setCommIsUploadingEdit] = useState(false);
  const commEditImageInputRef = useRef(null);

  // ── "The Edit - Pieces to Keep Close" State (Admin customizable & on/off toggle) ──
  const [featuredEditConfig, setFeaturedEditConfig] = useState(DEFAULT_FEATURED_EDIT_CONFIG);
  const [feSaving, setFeSaving] = useState(false);
  const [feEyebrow, setFeEyebrow] = useState(DEFAULT_FEATURED_EDIT_CONFIG.eyebrow);
  const [feTitle, setFeTitle] = useState(DEFAULT_FEATURED_EDIT_CONFIG.title);
  const [feShopAllText, setFeShopAllText] = useState(DEFAULT_FEATURED_EDIT_CONFIG.shopAllText);
  const [feShopAllLink, setFeShopAllLink] = useState(DEFAULT_FEATURED_EDIT_CONFIG.shopAllLink);

  // Add Item Form State
  const [feAddName, setFeAddName] = useState('');
  const [feAddCategory, setFeAddCategory] = useState('RINGS');
  const [feAddSpecs, setFeAddSpecs] = useState('Yellow Gold · 18K · Natural');
  const [feAddDescription, setFeAddDescription] = useState('');
  const [feAddDetails, setFeAddDetails] = useState('');
  const [feAddPriceInr, setFeAddPriceInr] = useState('₹1,45,000');
  const [feAddPriceUsd, setFeAddPriceUsd] = useState('≈ $1,740 USD');
  const [feAddImage, setFeAddImage] = useState(PRESET_IMAGES[0].path);
  const [feUploadedAddFile, setFeUploadedAddFile] = useState(null);
  const [feIsDraggingAdd, setFeIsDraggingAdd] = useState(false);
  const [feIsUploadingAdd, setFeIsUploadingAdd] = useState(false);
  const feAddImageInputRef = useRef(null);

  // Edit Item Form State
  const [feEditingItem, setFeEditingItem] = useState(null);
  const [feIsDraggingEdit, setFeIsDraggingEdit] = useState(false);
  const [feIsUploadingEdit, setFeIsUploadingEdit] = useState(false);
  const feEditImageInputRef = useRef(null);

  // Hero Slider & Ads state
  const [heroSlides, setHeroSlides] = useState(INITIAL_HERO_SLIDES);
  const [slideEyebrow, setSlideEyebrow] = useState('AN EXPRESSION OF FOREVER');
  const [slideTitle, setSlideTitle] = useState('');
  const [slideSubtitle, setSlideSubtitle] = useState('');
  const [slideBadge, setSlideBadge] = useState('ATELIER SIGNATURE');
  const [slideIsAd, setSlideIsAd] = useState(false);
  const [slideAdTag, setSlideAdTag] = useState('Special Campaign');
  const [slideDiscount, setSlideDiscount] = useState('');
  const [slideImage, setSlideImage] = useState(HERO_PRESET_IMAGES[0].path);
  const [slideCustomImage, setSlideCustomImage] = useState('');
  const [slidePrimaryBtnText, setSlidePrimaryBtnText] = useState('EXPLORE RINGS');
  const [slidePrimaryBtnLink, setSlidePrimaryBtnLink] = useState('');
  const [slideSecondaryBtnText, setSlideSecondaryBtnText] = useState('SHOP BY SHAPE');
  const [slideSecondaryBtnLink, setSlideSecondaryBtnLink] = useState('');
  const [slideIsActive, setSlideIsActive] = useState(true);
  const [isUploadingSlideImage, setIsUploadingSlideImage] = useState(false);
  const [isDraggingSlideImage, setIsDraggingSlideImage] = useState(false);
  const [editingSlide, setEditingSlide] = useState(null);
  const [simulatorIndex, setSimulatorIndex] = useState(0);

  const slideFileInputRef = useRef(null);
  const editSlideFileInputRef = useRef(null);

  // Check login session on mount & connect to Upstash Redis
  useEffect(() => {
    const isLogged = typeof window !== 'undefined' && (sessionStorage.getItem('KOZMAJEWELS_admin_logged_in') === 'true');
    if (isLogged) {
      setIsAuthenticated(true);
    }
    const stored = getStoredShapeRings();
    setAllRings(stored);
    setAuthLoading(false);

    // Initial hero slides from local storage & Upstash Redis
    const storedSlides = getStoredHeroSlides();
    setHeroSlides(storedSlides);

    fetchLiveHeroSlidesFromUpstash().then((liveSlides) => {
      if (liveSlides && liveSlides.length > 0) {
        setHeroSlides(liveSlides);
      }
    });

    // Fetch live database state from Upstash Redis
    fetchLiveRingsFromUpstash().then((liveRings) => {
      if (Array.isArray(liveRings)) {
        setAllRings(liveRings);
      }
    });

    // Fetch live lab grown rings from Upstash Redis
    fetchLiveLabGrownRingsFromUpstash().then((liveLabRings) => {
      if (Array.isArray(liveLabRings)) {
        setLabGrownRings(liveLabRings);
      }
    });

    // Fetch live moissanite rings from Upstash Redis
    fetchLiveMoissaniteRingsFromUpstash().then((liveMoiRings) => {
      if (Array.isArray(liveMoiRings)) {
        setMoissaniteRings(liveMoiRings);
      }
    });

    // Fetch live contact info & studio address from Upstash Redis
    fetchLiveContactInfoFromUpstash().then((liveInfo) => {
      if (liveInfo) {
        setContactInfo(liveInfo);
        setContactPhone(liveInfo.phone || '');
        setContactEmail(liveInfo.email || '');
        setContactAddress(liveInfo.address || '');
        setContactCity(liveInfo.city || '');
        setContactHours(liveInfo.hours || '');
        setContactMapsUrl(liveInfo.googleMapsUrl || '');
        setContactWhatsapp(liveInfo.whatsapp || liveInfo.phone || DEFAULT_CONTACT_INFO.whatsapp);
        setContactInstagram(liveInfo.instagram || DEFAULT_CONTACT_INFO.instagram);
        setContactFacebook(liveInfo.facebook || DEFAULT_CONTACT_INFO.facebook);
        setContactAdminUrl(liveInfo.adminUrl || DEFAULT_CONTACT_INFO.adminUrl);
      }
    });

    // Check Upstash Redis connectivity & latency
    fetch('/api/db-status')
      .then((res) => res.json())
      .then((data) => setDbStatus(data))
      .catch((err) => console.warn('DB status error:', err));

    // Fetch customer inquiries stored in Upstash Redis
    fetch('/api/inquire')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.inquiries) {
          setInquiries(data.inquiries);
        }
      })
      .catch((err) => console.warn('Inquiries fetch error:', err));

    // Fetch client orders stored in Upstash Redis
    fetch('/api/orders')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.orders) {
          setOrders(data.orders);
        }
      })
      .catch((err) => console.warn('Orders fetch error:', err));

    // Fetch live commissions showcase configuration from Upstash Redis
    fetchLiveCommissionsConfigFromUpstash().then((liveConfig) => {
      if (liveConfig) {
        setCommissionsConfig(liveConfig);
        setCommEyebrow(liveConfig.eyebrow || DEFAULT_COMMISSIONS_CONFIG.eyebrow);
        setCommTitle(liveConfig.title || DEFAULT_COMMISSIONS_CONFIG.title);
        setCommSubtitle(liveConfig.subtitle || DEFAULT_COMMISSIONS_CONFIG.subtitle);
      }
    });

    // Initial local load & fetch live "The Edit - Pieces to Keep Close" config from Upstash Redis
    const storedFe = getStoredFeaturedEditConfig();
    setFeaturedEditConfig(storedFe);
    setFeEyebrow(storedFe.eyebrow || DEFAULT_FEATURED_EDIT_CONFIG.eyebrow);
    setFeTitle(storedFe.title || DEFAULT_FEATURED_EDIT_CONFIG.title);
    setFeShopAllText(storedFe.shopAllText || DEFAULT_FEATURED_EDIT_CONFIG.shopAllText);
    setFeShopAllLink(storedFe.shopAllLink || DEFAULT_FEATURED_EDIT_CONFIG.shopAllLink);

    fetchLiveFeaturedEditConfigFromUpstash().then((liveFe) => {
      if (liveFe) {
        setFeaturedEditConfig(liveFe);
        setFeEyebrow(liveFe.eyebrow || DEFAULT_FEATURED_EDIT_CONFIG.eyebrow);
        setFeTitle(liveFe.title || DEFAULT_FEATURED_EDIT_CONFIG.title);
        setFeShopAllText(liveFe.shopAllText || DEFAULT_FEATURED_EDIT_CONFIG.shopAllText);
        setFeShopAllLink(liveFe.shopAllLink || DEFAULT_FEATURED_EDIT_CONFIG.shopAllLink);
      }
    });
  }, []);

  const handleSaveContactInfo = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setContactSaving(true);
    const updated = {
      phone: contactPhone.trim(),
      whatsapp: contactWhatsapp.trim(),
      email: contactEmail.trim(),
      address: contactAddress.trim(),
      city: contactCity.trim(),
      hours: contactHours.trim(),
      googleMapsUrl: contactMapsUrl.trim(),
      instagram: contactInstagram.trim(),
      facebook: contactFacebook.trim(),
      adminUrl: contactAdminUrl.trim()
    };
    try {
      setContactInfo(updated);
      saveStoredContactInfo(updated);
      const res = await saveContactInfoToUpstash(updated);
      if (res && res.success) {
        setStatusMessage('Studio contact, social channels & address details successfully updated in Upstash Redis & live on website.');
      } else {
        setStatusMessage('Saved locally in browser (Upstash Redis response: ' + (res?.error || 'offline') + ')');
      }
    } catch (err) {
      console.warn('Error saving contact info:', err);
      setStatusMessage('Saved locally to browser storage.');
    } finally {
      setContactSaving(false);
    }
  };

  const handleResetContactInfo = async () => {
    if (!confirm('Reset contact information and atelier address to default?')) return;
    setContactSaving(true);
    try {
      setContactInfo(DEFAULT_CONTACT_INFO);
      setContactPhone(DEFAULT_CONTACT_INFO.phone);
      setContactWhatsapp(DEFAULT_CONTACT_INFO.whatsapp);
      setContactEmail(DEFAULT_CONTACT_INFO.email);
      setContactAddress(DEFAULT_CONTACT_INFO.address);
      setContactCity(DEFAULT_CONTACT_INFO.city);
      setContactHours(DEFAULT_CONTACT_INFO.hours);
      setContactMapsUrl(DEFAULT_CONTACT_INFO.googleMapsUrl);
      setContactInstagram(DEFAULT_CONTACT_INFO.instagram);
      setContactFacebook(DEFAULT_CONTACT_INFO.facebook);
      setContactAdminUrl(DEFAULT_CONTACT_INFO.adminUrl);
      saveStoredContactInfo(DEFAULT_CONTACT_INFO);
      await saveContactInfoToUpstash(DEFAULT_CONTACT_INFO);
      setStatusMessage('Contact information reset to default atelier settings.');
    } catch (err) {
      console.warn('Error resetting contact info:', err);
    } finally {
      setContactSaving(false);
    }
  };

  // ── Commissions Showcase Action Handlers ──
  const handleSaveCommissionsConfig = async (updatedConfig) => {
    setCommissionsConfig(updatedConfig);
    saveStoredCommissionsConfig(updatedConfig);
    setCommSaving(true);
    try {
      const res = await saveCommissionsConfigToUpstash(updatedConfig);
      if (res && res.success) {
        setStatusMessage('Client Commissions showcase configuration synchronized with Upstash Redis.');
      } else {
        setStatusMessage('Saved locally in browser (Upstash Redis: ' + (res?.error || 'offline') + ')');
      }
    } catch (err) {
      console.warn('Error saving commissions config:', err);
      setStatusMessage('Saved locally to browser storage.');
    } finally {
      setCommSaving(false);
    }
  };

  const handleToggleShowcaseEnabled = async () => {
    const updated = {
      ...commissionsConfig,
      isEnabled: !commissionsConfig.isEnabled
    };
    await handleSaveCommissionsConfig(updated);
    setStatusMessage(
      updated.isEnabled
        ? '✦ "Recent Client Commissions Worldwide" showcase is now LIVE on homepage!'
        : '✦ "Recent Client Commissions Worldwide" showcase is now HIDDEN from homepage.'
    );
  };

  const handleSaveShowcaseHeaders = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const updated = {
      ...commissionsConfig,
      eyebrow: commEyebrow.trim() || DEFAULT_COMMISSIONS_CONFIG.eyebrow,
      title: commTitle.trim() || DEFAULT_COMMISSIONS_CONFIG.title,
      subtitle: commSubtitle.trim() || DEFAULT_COMMISSIONS_CONFIG.subtitle
    };
    await handleSaveCommissionsConfig(updated);
    setStatusMessage('Showcase headline, eyebrow & description updated.');
  };

  const handleAddCommissionItem = async (e) => {
    e.preventDefault();
    if (!commAddProductName.trim()) {
      alert('Please enter a Ring / Product Name.');
      return;
    }
    if (!commAddCustomerName.trim()) {
      alert('Please enter a Client Name.');
      return;
    }

    const newItem = {
      id: `comm-${Date.now()}`,
      orderId: `AUR-2026-${Math.floor(80000 + Math.random() * 19000)}`,
      customerName: commAddCustomerName.trim(),
      city: commAddCity.trim() || 'Mumbai',
      country: commAddCountry.trim() || 'India',
      productName: commAddProductName.trim(),
      shape: commAddShape,
      metal: commAddMetal,
      carat: commAddCarat,
      size: 'US 7',
      priceInr: commAddPriceInr.trim() || '₹1,95,000',
      priceUsd: '≈ $2,340 USD',
      image: commAddImage || '/images/ring-solitaire.jpg',
      status: commAddStatus,
      engraving: commAddEngraving.trim(),
      isActive: true,
      timeAgo: 'Just moments ago',
      createdAt: new Date().toISOString()
    };

    const updated = {
      ...commissionsConfig,
      items: [newItem, ...(commissionsConfig.items || [])]
    };

    await handleSaveCommissionsConfig(updated);
    // Reset form
    setCommAddCustomerName('');
    setCommAddProductName('');
    setCommAddCity('');
    setCommAddEngraving('');
    setCommUploadedAddFile(null);
    setStatusMessage(`New client commission for "${newItem.productName}" added and published to showcase!`);
  };

  const handleToggleCommissionItem = async (id) => {
    const updatedItems = (commissionsConfig.items || []).map((it) =>
      it.id === id ? { ...it, isActive: it.isActive === false ? true : false } : it
    );
    await handleSaveCommissionsConfig({ ...commissionsConfig, items: updatedItems });
  };

  const handleDeleteCommissionItem = async (id) => {
    if (!confirm('Remove this commission from the showcase?')) return;
    const updatedItems = (commissionsConfig.items || []).filter((it) => it.id !== id);
    await handleSaveCommissionsConfig({ ...commissionsConfig, items: updatedItems });
    setStatusMessage('Showcase item removed.');
  };

  const handleMoveCommission = async (index, direction) => {
    const target = index + direction;
    const items = [...(commissionsConfig.items || [])];
    if (target < 0 || target >= items.length) return;
    const temp = items[index];
    items[index] = items[target];
    items[target] = temp;
    await handleSaveCommissionsConfig({ ...commissionsConfig, items });
  };

  const handleSaveEditedCommission = async (e) => {
    e.preventDefault();
    if (!commEditingItem) return;
    const updatedItems = (commissionsConfig.items || []).map((it) =>
      it.id === commEditingItem.id ? commEditingItem : it
    );
    await handleSaveCommissionsConfig({ ...commissionsConfig, items: updatedItems });
    setCommEditingItem(null);
    setStatusMessage(`Commission "${commEditingItem.productName}" updated successfully.`);
  };

  const handleResetDefaultCommissions = async () => {
    if (!confirm('Reset recent commissions showcase to default curated atelier collection?')) return;
    await handleSaveCommissionsConfig(DEFAULT_COMMISSIONS_CONFIG);
    setCommEyebrow(DEFAULT_COMMISSIONS_CONFIG.eyebrow);
    setCommTitle(DEFAULT_COMMISSIONS_CONFIG.title);
    setCommSubtitle(DEFAULT_COMMISSIONS_CONFIG.subtitle);
    setStatusMessage('Commissions showcase reset to default curated atelier showcase.');
  };

  // ── "The Edit - Pieces to Keep Close" Action Handlers ──
  const handleSaveFeaturedEditConfig = async (updatedConfig) => {
    setFeaturedEditConfig(updatedConfig);
    saveStoredFeaturedEditConfig(updatedConfig);
    setFeSaving(true);
    try {
      const res = await saveFeaturedEditConfigToUpstash(updatedConfig);
      if (res && res.success) {
        setStatusMessage('Pieces to Keep Close configuration synchronized with Upstash Redis.');
      } else {
        setStatusMessage('Saved locally in browser (Upstash Redis: ' + (res?.error || 'offline') + ')');
      }
    } catch (err) {
      console.warn('Error saving featured edit config:', err);
      setStatusMessage('Saved locally to browser storage.');
    } finally {
      setFeSaving(false);
    }
  };

  const handleToggleFeaturedEditEnabled = async () => {
    const updated = {
      ...featuredEditConfig,
      isEnabled: !featuredEditConfig.isEnabled
    };
    await handleSaveFeaturedEditConfig(updated);
    setStatusMessage(
      updated.isEnabled
        ? '✦ "Pieces to Keep Close" section is now LIVE on homepage!'
        : '✦ "Pieces to Keep Close" section is now HIDDEN from homepage.'
    );
  };

  const handleSaveFeaturedEditHeaders = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const updated = {
      ...featuredEditConfig,
      eyebrow: feEyebrow.trim() || DEFAULT_FEATURED_EDIT_CONFIG.eyebrow,
      title: feTitle.trim() || DEFAULT_FEATURED_EDIT_CONFIG.title,
      shopAllText: feShopAllText.trim() || DEFAULT_FEATURED_EDIT_CONFIG.shopAllText,
      shopAllLink: feShopAllLink.trim() || DEFAULT_FEATURED_EDIT_CONFIG.shopAllLink
    };
    await handleSaveFeaturedEditConfig(updated);
    setStatusMessage('Section titles & shop link updated successfully.');
  };

  const handleAddFeaturedEditItem = async (e) => {
    e.preventDefault();
    if (!feAddName.trim()) {
      alert('Please enter a piece name.');
      return;
    }
    const finalImage = feAddImage || PRESET_IMAGES[0].path;

    const newItem = {
      id: `edit-piece-${Date.now()}`,
      handle: feAddName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      category: feAddCategory.trim() || 'RINGS',
      name: feAddName.trim(),
      specs: feAddSpecs.trim() || 'Yellow Gold · 18K · Natural',
      description: feAddDescription.trim() || 'A luminous heirloom piece, masterfully crafted.',
      details: feAddDetails.trim() || feAddDescription.trim(),
      priceInr: feAddPriceInr.trim() || '₹1,45,000',
      priceUsd: feAddPriceUsd.trim() || '≈ $1,740 USD',
      image: finalImage,
      images: [finalImage],
      isActive: true,
      createdAt: new Date().toISOString()
    };

    const updated = {
      ...featuredEditConfig,
      items: [newItem, ...(featuredEditConfig.items || [])]
    };

    await handleSaveFeaturedEditConfig(updated);
    // Reset form
    setFeAddName('');
    setFeAddDescription('');
    setFeAddDetails('');
    setFeUploadedAddFile(null);
    setStatusMessage(`New piece "${newItem.name}" added and published to "Pieces to Keep Close"!`);
  };

  const handleToggleFeaturedEditItem = async (id) => {
    const updatedItems = (featuredEditConfig.items || []).map((it) =>
      it.id === id ? { ...it, isActive: it.isActive === false ? true : false } : it
    );
    await handleSaveFeaturedEditConfig({ ...featuredEditConfig, items: updatedItems });
  };

  const handleDeleteFeaturedEditItem = async (id) => {
    if (!confirm('Remove this piece from "Pieces to Keep Close"?')) return;
    const updatedItems = (featuredEditConfig.items || []).filter((it) => it.id !== id);
    await handleSaveFeaturedEditConfig({ ...featuredEditConfig, items: updatedItems });
    setStatusMessage('Piece removed.');
  };

  const handleMoveFeaturedEditItem = async (index, direction) => {
    const target = index + direction;
    const items = [...(featuredEditConfig.items || [])];
    if (target < 0 || target >= items.length) return;
    const temp = items[index];
    items[index] = items[target];
    items[target] = temp;
    await handleSaveFeaturedEditConfig({ ...featuredEditConfig, items });
  };

  const handleSaveEditedFeaturedEditItem = async (e) => {
    e.preventDefault();
    if (!feEditingItem) return;
    const updatedItems = (featuredEditConfig.items || []).map((it) =>
      it.id === feEditingItem.id ? feEditingItem : it
    );
    await handleSaveFeaturedEditConfig({ ...featuredEditConfig, items: updatedItems });
    setFeEditingItem(null);
    setStatusMessage(`Piece "${feEditingItem.name}" updated successfully.`);
  };

  const handleResetDefaultFeaturedEdit = async () => {
    if (!confirm('Clear all items from "Pieces to Keep Close"?')) return;
    await handleSaveFeaturedEditConfig({ ...DEFAULT_FEATURED_EDIT_CONFIG, items: [] });
    setFeaturedEditConfig({ ...DEFAULT_FEATURED_EDIT_CONFIG, items: [] });
    setFeEyebrow(DEFAULT_FEATURED_EDIT_CONFIG.eyebrow);
    setFeTitle(DEFAULT_FEATURED_EDIT_CONFIG.title);
    setFeShopAllText(DEFAULT_FEATURED_EDIT_CONFIG.shopAllText);
    setFeShopAllLink(DEFAULT_FEATURED_EDIT_CONFIG.shopAllLink);
    setStatusMessage('"Pieces to Keep Close" items cleared.');
  };

  const handleSaveHeroSlides = async (updatedSlides) => {
    setHeroSlides(updatedSlides);
    saveStoredHeroSlides(updatedSlides);
    try {
      const res = await fetch('/api/hero-slides', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slides: updatedSlides })
      });
      const data = await res.json();
      if (data.success) {
        setStatusMessage('Hero slides & ads synchronized with Upstash Redis.');
      } else {
        setStatusMessage('Saved locally (Upstash Redis response: ' + (data.error || 'error') + ')');
      }
    } catch (err) {
      console.warn('Hero slides sync error:', err);
      setStatusMessage('Saved to local browser storage.');
    }
  };

  const handleAddHeroSlide = async (e) => {
    e.preventDefault();
    if (!slideTitle.trim()) {
      alert('Please enter a headline title for the hero slide.');
      return;
    }

    const finalImage = slideCustomImage.trim() || slideImage || '/images/hero.jpg';

    const newSlide = {
      id: `slide-hero-${Date.now()}`,
      eyebrow: slideEyebrow.trim(),
      title: slideTitle.trim(),
      subtitle: slideSubtitle.trim(),
      badge: slideBadge.trim(),
      isAd: Boolean(slideIsAd),
      adTag: slideAdTag.trim(),
      discount: slideDiscount.trim(),
      imageUrl: finalImage,
      primaryButtonText: slidePrimaryBtnText.trim(),
      primaryButtonLink: slidePrimaryBtnLink.trim(),
      secondaryButtonText: slideSecondaryBtnText.trim(),
      secondaryButtonLink: slideSecondaryBtnLink.trim(),
      isActive: Boolean(slideIsActive),
      order: heroSlides.length + 1
    };

    const updated = [...heroSlides, newSlide];
    await handleSaveHeroSlides(updated);

    // Reset form
    setSlideTitle('');
    setSlideSubtitle('');
    setSlideCustomImage('');
    setSlideDiscount('');
    setStatusMessage(`New hero slide "${newSlide.title}" successfully added and published!`);
  };

  const handleDeleteHeroSlide = async (id) => {
    if (!confirm('Are you sure you want to remove this slide from the storefront hero slider?')) return;
    const updated = heroSlides.filter((s) => s.id !== id);
    await handleSaveHeroSlides(updated);
    setStatusMessage('Hero slide deleted.');
  };

  const handleToggleSlideActive = async (id) => {
    const updated = heroSlides.map((s) => (s.id === id ? { ...s, isActive: !s.isActive } : s));
    await handleSaveHeroSlides(updated);
  };

  const handleMoveSlide = async (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= heroSlides.length) return;
    const newSlides = [...heroSlides];
    const temp = newSlides[index];
    newSlides[index] = newSlides[targetIndex];
    newSlides[targetIndex] = temp;
    await handleSaveHeroSlides(newSlides);
  };

  const handleResetDefaultSlides = async () => {
    if (!confirm('Reset hero slider to default curated atelier slides?')) return;
    await handleSaveHeroSlides(INITIAL_HERO_SLIDES);
    setStatusMessage('Hero slider reset to default curated atelier showcase.');
  };

  const handleSlideFileUpload = async (file, isEditing = false) => {
    if (!file) return;
    try {
      setIsUploadingSlideImage(true);
      const data = await uploadFileToServer(file);
      if (data.url) {
        if (isEditing) {
          setEditingSlide((prev) => ({ ...prev, imageUrl: data.url }));
        } else {
          setSlideImage(data.url);
          setSlideCustomImage(data.url);
        }
        setStatusMessage('Image successfully uploaded and selected for hero slide!');
      }
    } catch (err) {
      alert('Upload failed: ' + err.message);
    } finally {
      setIsUploadingSlideImage(false);
    }
  };

  const handleEditSlideSave = async (e) => {
    e.preventDefault();
    if (!editingSlide) return;
    const updated = heroSlides.map((s) => (s.id === editingSlide.id ? editingSlide : s));
    await handleSaveHeroSlides(updated);
    setEditingSlide(null);
    setStatusMessage(`Hero slide "${editingSlide.title}" updated successfully.`);
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    setUpdatingOrderId(orderId);
    try {
      const res = await fetch('/api/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, status: newStatus })
      });
      const data = await res.json();
      if (data.success) {
        setOrders((prev) =>
          prev.map((o) => (o.orderId === orderId ? { ...o, status: newStatus } : o))
        );
        setStatusMessage(`Order ${orderId} updated to "${newStatus}" in Upstash Redis.`);
      } else {
        alert(data.error || 'Failed to update order status');
      }
    } catch (err) {
      alert('Error updating status: ' + err.message);
    } finally {
      setUpdatingOrderId(null);
    }
  };

  // Automatically recalculate SKU when attributes change (if auto-mode is enabled)
  useEffect(() => {
    if (isAutoSku) {
      const generated = generateAutomaticSku({
        shape: ringShape,
        metal,
        carat,
        name: ringName
      });
      setSku(generated);
    }
  }, [ringShape, metal, carat, isAutoSku]);

  // Upload Handlers for Add Form
  const handlePrimaryFileSelect = async (files) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file (JPEG, PNG, WEBP, etc.)');
      return;
    }
    setIsUploadingPrimary(true);
    try {
      const data = await uploadFileToServer(file);
      setUploadedPrimary({
        url: data.url,
        name: data.name || file.name,
        size: data.size || file.size
      });
      setCustomImage('');
    } catch (err) {
      console.error(err);
      alert(`Image upload failed: ${err.message}`);
    } finally {
      setIsUploadingPrimary(false);
    }
  };

  const handleGalleryFilesSelect = async (files) => {
    if (!files || files.length === 0) return;
    setIsUploadingGallery(true);
    try {
      for (const file of Array.from(files)) {
        if (!file.type.startsWith('image/')) continue;
        const data = await uploadFileToServer(file);
        setUploadedGallery((prev) => [
          ...prev,
          { url: data.url, name: data.name || file.name, size: data.size || file.size }
        ]);
      }
    } catch (err) {
      console.error(err);
      alert(`Gallery upload failed: ${err.message}`);
    } finally {
      setIsUploadingGallery(false);
    }
  };

  // Login handler
  const handleLogin = (e) => {
    e.preventDefault();
    setLoginError('');

    const user = loginUser.trim().toLowerCase();
    const pass = loginPass.trim();

    if ((user === 'kozmajwe' || user === 'kozmajwe@kozmajewels.com') && pass === 'kozma@2026') {
      sessionStorage.setItem('kozmajewels_admin_logged_in', 'true');
      setIsAuthenticated(true);
      setLoginUser('');
      setLoginPass('');
    } else {
      setLoginError('Invalid administrator credentials. Please check your username and password.');
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('kozmajewels_admin_logged_in');
    sessionStorage.removeItem('KOZMAJEWELS_admin_logged_in');
    setIsAuthenticated(false);
  };

  const handleAddRing = (e) => {
    e.preventDefault();
    if (!ringName.trim()) {
      alert('Please enter a ring name.');
      return;
    }

    // Determine final primary image
    const finalImage = uploadedPrimary?.url || customImage.trim() || selectedImage;
    if (!finalImage) {
      alert('Please upload or select an image for this ring.');
      return;
    }

    const shapeObj = DIAMOND_SHAPES.find((s) => s.id === ringShape);
    const shapeName = shapeObj ? shapeObj.name : ringShape;

    const finalSku = sku.trim() || generateAutomaticSku({
      shape: ringShape,
      metal,
      carat,
      name: ringName
    });

    // Gallery images: ONLY include uploaded photos or chosen main photo
    // NO DEFAULT DUMMY PHOTOS ARE INJECTED!
    const galleryUrls = uploadedGallery.map((g) => g.url);
    const finalImagesList = galleryUrls.length > 0
      ? [finalImage, ...galleryUrls.filter((u) => u !== finalImage)]
      : [finalImage];

    const newRing = {
      id: `ring-${ringShape}-${Date.now()}`,
      shape: ringShape,
      name: ringName.trim(),
      sku: finalSku,
      specs: `${metal} · ${carat} · Certified`,
      category: 'RINGS',
      carat,
      metal,
      setting,
      priceInr: priceInr.trim() ? (priceInr.trim().startsWith('₹') ? priceInr.trim() : `₹${priceInr.trim()}`) : '',
      priceUsd: priceUsd.trim() ? (priceUsd.includes('$') ? priceUsd.trim() : `≈ $${priceUsd.trim()} USD`) : '',
      image: finalImage,
      images: finalImagesList,
      video: null,
      isCustomVideo: false,
      description: description.trim() || `An exceptional certified ${shapeName} cut diamond ring set in ${metal} with a ${setting} mount.`,
      details: details.trim() || `Handcrafted in solid ${metal}. Features a certified ${shapeName} cut center stone with exquisite optical brilliance.`
    };

    const updated = [newRing, ...allRings];
    setAllRings(updated);
    saveStoredShapeRings(updated);

    setStatusMessage(`Successfully published "${newRing.name}" with your uploaded media! It is now live on the storefront.`);
    setTimeout(() => setStatusMessage(''), 5000);

    // Reset fields
    setRingName('');
    setDescription('');
    setDetails('');
    setUploadedPrimary(null);
    setUploadedGallery([]);
    setCustomImage('');
    setActiveTab('catalog');
    setFilterShape(ringShape);
  };

  const openEditModal = (ring) => {
    setEditingRing(ring);
    setEditShape(ring.shape || 'round');
    setEditName(ring.name || '');
    setEditSku(ring.sku || '');
    setEditCarat(ring.carat || '2.00 Ct');
    setEditMetal(ring.metal || '18K Yellow Gold');
    setEditSetting(ring.setting || 'Classic Solitaire');
    setEditPriceInr(ring.priceInr || '₹1,95,000');
    setEditPriceUsd(ring.priceUsd || '≈ $2,340 USD');
    setEditDesc(ring.description || '');
    setEditDetails(ring.details || '');
    setEditPrimary(ring.image || '');
    setEditGallery(ring.images ? ring.images.filter((img) => img !== ring.image) : []);
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editingRing) return;

    const shapeObj = DIAMOND_SHAPES.find((s) => s.id === editShape);
    const shapeName = shapeObj ? shapeObj.name : editShape;

    const allImages = editGallery.length > 0
      ? [editPrimary, ...editGallery.filter((img) => img !== editPrimary)]
      : [editPrimary];

    const updatedRing = {
      ...editingRing,
      shape: editShape,
      name: editName.trim(),
      sku: editSku.trim(),
      carat: editCarat,
      metal: editMetal,
      setting: editSetting,
      specs: `${editMetal} · ${editCarat} · Certified`,
      priceInr: editPriceInr.startsWith('₹') ? editPriceInr : `₹${editPriceInr}`,
      priceUsd: editPriceUsd.includes('$') ? editPriceUsd : `≈ $${editPriceUsd} USD`,
      image: editPrimary,
      images: allImages,
      description: editDesc.trim(),
      details: editDetails.trim()
    };

    const updatedList = allRings.map((r) => (r.id === editingRing.id ? updatedRing : r));
    setAllRings(updatedList);
    saveStoredShapeRings(updatedList);
    setEditingRing(null);

    setStatusMessage(`Successfully updated "${updatedRing.name}" media and details!`);
    setTimeout(() => setStatusMessage(''), 5000);
  };

  const handleDeleteRing = (ringId) => {
    const ringToDelete = allRings.find((r) => r.id === ringId);
    if (!ringToDelete) return;

    if (confirm(`Are you sure you want to delete "${ringToDelete.name}" from the live catalog?`)) {
      const updated = allRings.filter((r) => r.id !== ringId);
      setAllRings(updated);
      saveStoredShapeRings(updated);
      setStatusMessage(`Deleted "${ringToDelete.name}" from the catalog.`);
      setTimeout(() => setStatusMessage(''), 4000);
    }
  };

  const handleResetDefaults = () => {
    if (confirm('Clear all rings from this catalog? Only newly uploaded rings by you will be shown.')) {
      setAllRings([]);
      saveStoredShapeRings([]);
      setStatusMessage('Catalog cleared. Only newly uploaded rings will appear.');
      setTimeout(() => setStatusMessage(''), 4000);
    }
  };

  const handlePurgeAllDemoData = async () => {
    if (!confirm('Are you sure you want to remove ALL demo products from the store and database? Only newly uploaded products by you will be shown.')) {
      return;
    }
    try {
      // 1. Clear Shape Rings
      setAllRings([]);
      saveStoredShapeRings([]);

      // 2. Clear Lab Grown Rings
      setLabGrownRings([]);
      await handleLgSaveToRedis([]);

      // 3. Clear Moissanite Rings
      setMoissaniteRings([]);
      await handleMoiSaveToRedis([]);

      // 4. Clear Featured Edit items
      const cleanFe = { ...featuredEditConfig, items: [] };
      setFeaturedEditConfig(cleanFe);
      await handleSaveFeaturedEditConfig(cleanFe);

      setStatusMessage('✨ Success! All demo products have been completely removed. Only products you upload will now be shown on the live store.');
      setTimeout(() => setStatusMessage(''), 6000);
    } catch (err) {
      alert('Error purging demo data: ' + err.message);
    }
  };

  const uploadedAtelierImages = useMemo(() => {
    const seen = new Set();
    const list = [];
    const pushImg = (url, label) => {
      if (!url || typeof url !== 'string') return;
      const clean = url.trim();
      if (!clean || seen.has(clean)) return;
      seen.add(clean);
      list.push({ url: clean, label: label || 'Uploaded Image' });
    };

    labGrownRings.forEach((r) => {
      pushImg(r.image, r.name);
      if (Array.isArray(r.images)) r.images.forEach((img) => pushImg(img, r.name));
    });
    moissaniteRings.forEach((r) => {
      pushImg(r.image, r.name);
      if (Array.isArray(r.images)) r.images.forEach((img) => pushImg(img, r.name));
    });
    allRings.forEach((r) => {
      pushImg(r.image, r.name);
      if (Array.isArray(r.images)) r.images.forEach((img) => pushImg(img, r.name));
    });
    heroSlides.forEach((s) => pushImg(s.imageUrl, s.title || 'Hero Slide'));
    featuredEditConfig?.items?.forEach((it) => pushImg(it.image, it.name || 'Featured Piece'));
    commissionsConfig?.items?.forEach((it) => pushImg(it.image, it.productName || 'Commission'));
    PRESET_IMAGES.forEach((p) => pushImg(p.path, p.label));

    return list;
  }, [allRings, labGrownRings, moissaniteRings, heroSlides, featuredEditConfig, commissionsConfig]);

  const renderUploadedImagePicker = (selectedUrl, onSelect, onClose) => (
    <div className={styles.uploadedPickerBox}>
      <div className={styles.uploadedPickerHeader}>
        <span>Select any uploaded image ({uploadedAtelierImages.length} available)</span>
        <button
          type="button"
          onClick={onClose}
          style={{ background: 'none', border: 'none', color: '#d7bc85', fontSize: '0.75rem', cursor: 'pointer' }}
        >
          Close ✕
        </button>
      </div>
      <div className={styles.uploadedPickerGrid}>
        {uploadedAtelierImages.map((item) => {
          const isSelected = selectedUrl === item.url;
          return (
            <button
              key={item.url}
              type="button"
              onClick={() => {
                onSelect(item.url);
                onClose();
              }}
              className={`${styles.uploadedPickerItem} ${isSelected ? styles.uploadedPickerItemActive : ''}`}
              title={item.label}
            >
              <img
                src={item.url}
                alt={item.label}
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
              {isSelected && <span className={styles.uploadedPickerCheck}>✓</span>}
            </button>
          );
        })}
      </div>
    </div>
  );

  const handleToggleCatalogItemInCollection = async (collectionType, catalogRing, selectedTag) => {
    const isLab = collectionType === 'lab-grown';
    const currentList = isLab ? labGrownRings : moissaniteRings;
    const existing = currentList.find(
      (r) => r.sourceRingId === catalogRing.id || r.id === catalogRing.id || (r.name === catalogRing.name && r.image === catalogRing.image)
    );

    let updated;
    if (existing) {
      updated = currentList.filter((r) => r.id !== existing.id);
    } else {
      const rawPrice = parseFloat(String(catalogRing.priceUsd || '').replace(/[^0-9.]/g, '')) || 0;
      const formattedUsd = rawPrice > 0
        ? `$${rawPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
        : (catalogRing.priceUsd || '$0.00');
      const payPrice = rawPrice > 0 ? `$${(rawPrice * 0.85).toFixed(2)}` : '';

      const newTrendyRing = {
        id: `${isLab ? 'lg' : 'moi'}-cat-${catalogRing.id}-${Date.now()}`,
        sourceRingId: catalogRing.id,
        collection: collectionType,
        category: 'RINGS',
        shape: catalogRing.shape || 'round',
        tag: selectedTag || (isLab ? 'new-arrival' : 'top-trending'),
        badgeText: selectedTag === 'top-trending' ? 'Top Trending' : 'New Arrival',
        name: catalogRing.name,
        fullTitle: catalogRing.fullTitle || catalogRing.name,
        specs: catalogRing.specs || `${catalogRing.metal || '18K Solid Gold'} · ${catalogRing.carat || '2.00 Ct'}`,
        carat: catalogRing.carat || '2.00 Ct',
        metal: catalogRing.metal || '18K Solid Gold',
        priceUsd: formattedUsd,
        rawPrice,
        comparePriceUsd: catalogRing.comparePriceUsd || '',
        payPriceUsd: payPrice,
        discountCode: catalogRing.discountCode || 'SAVE15',
        priceInr: catalogRing.priceInr || '',
        image: catalogRing.image,
        images: Array.isArray(catalogRing.images) && catalogRing.images.length > 0 ? catalogRing.images : [catalogRing.image],
        description: catalogRing.description || '',
        details: catalogRing.details || catalogRing.description || '',
        rating: '5.0',
        reviewsCount: 14,
      };
      updated = [newTrendyRing, ...currentList];
    }

    if (isLab) {
      setLabGrownRings(updated);
      await handleLgSaveToRedis(updated);
    } else {
      setMoissaniteRings(updated);
      await handleMoiSaveToRedis(updated);
    }
  };

  const renderCatalogItemSelector = (collectionType, currentCollectionRings, searchVal, setSearchVal, selectedTag, setSelectedTag) => {
    const filteredCatalog = allRings.filter((r) => {
      if (!searchVal.trim()) return true;
      const q = searchVal.toLowerCase();
      return (
        (r.name || '').toLowerCase().includes(q) ||
        (r.shape || '').toLowerCase().includes(q) ||
        (r.specs || '').toLowerCase().includes(q) ||
        (r.sku || '').toLowerCase().includes(q)
      );
    });

    return (
      <div className={styles.formCard} style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
          <div>
            <h3 className={styles.formTitle} style={{ fontSize: '1.1rem', marginBottom: '0.25rem' }}>
              📦 Select Uploaded Catalog Items to Show on Home
            </h3>
            <p className={styles.formSubtitle} style={{ margin: 0 }}>
              Pick any ring you already uploaded in <strong>Manage Catalog ({allRings.length})</strong> to display it directly in this Home collection.
            </p>
          </div>
        </div>

        <div className={styles.catalogSelectorControls}>
          <input
            type="text"
            className={styles.formInput}
            style={{ flex: '1 1 220px' }}
            placeholder="Search uploaded catalog rings by name, shape, SKU..."
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
          />
          <select
            className={styles.formSelect}
            style={{ width: 'auto', minWidth: '170px' }}
            value={selectedTag}
            onChange={(e) => setSelectedTag(e.target.value)}
            title="Home tab placement when adding an item"
          >
            <option value="new-arrival">Add under: New Arrival</option>
            <option value="top-trending">Add under: Top Trending</option>
          </select>
        </div>

        {filteredCatalog.length > 0 ? (
          <div className={styles.catalogPickerGrid}>
            {filteredCatalog.map((ring) => {
              const isAdded = currentCollectionRings.some(
                (item) => item.sourceRingId === ring.id || item.id === ring.id || (item.name === ring.name && item.image === ring.image)
              );
              return (
                <div
                  key={ring.id}
                  className={`${styles.catalogPickerCard} ${isAdded ? styles.catalogPickerCardActive : ''}`}
                >
                  <div className={styles.catalogPickerThumb}>
                    <img
                      src={ring.image}
                      alt={ring.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                    <span className={styles.cardShapeBadge}>{ring.shape}</span>
                  </div>
                  <div className={styles.catalogPickerInfo}>
                    <h4 className={styles.catalogPickerTitle}>{ring.name}</h4>
                    <div className={styles.catalogPickerMeta}>{ring.specs || ring.metal}</div>
                    <div className={styles.catalogPickerMeta} style={{ color: '#d7bc85', fontWeight: 600, marginBottom: '0.45rem' }}>
                      {ring.priceUsd || ring.priceInr}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleCatalogItemInCollection(collectionType, ring, selectedTag)}
                      className={`${styles.catalogPickerBtn} ${isAdded ? styles.catalogPickerBtnActive : ''}`}
                    >
                      {isAdded ? '✓ Shown on Home (Remove)' : '+ Show in Collection'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '1.75rem 1rem', color: '#8c8980', fontSize: '0.84rem' }}>
            {allRings.length === 0
              ? 'No catalog rings uploaded yet. Upload rings in "+ Add New Ring" first, or create one directly below.'
              : 'No uploaded catalog rings match your search.'}
          </div>
        )}
      </div>
    );
  };

  // ── Lab Grown Rings CRUD Handlers ─────────────────────────────────────────

  const handleLgSaveToRedis = async (rings) => {
    saveStoredLabGrownRings(rings);
    setLgSaving(true);
    try {
      const data = await saveLabGrownRingsToUpstash(rings);
      if (data.success) {
        setStatusMessage(`Lab Grown collection (${rings.length} rings) synced live to Upstash Redis ✓`);
      } else {
        setStatusMessage('Saved locally (Redis sync: ' + (data.error || 'error') + ')');
      }
    } catch (err) {
      setStatusMessage('Saved to local storage (Redis offline).');
    } finally {
      setLgSaving(false);
      setTimeout(() => setStatusMessage(''), 5000);
    }
  };

  const handleLgAddImageUpload = async (files) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    if (!file.type.startsWith('image/')) { alert('Please select an image file (JPEG, PNG, WEBP, AVIF, etc.).'); return; }
    setLgIsUploadingImage(true);
    try {
      const data = await uploadFileToServer(file);
      setLgAddImage(data.url);
      setLgUploadedAddFile({ url: data.url, name: data.name || file.name, size: data.size || file.size });
    } catch (err) { alert('Upload failed: ' + err.message); }
    finally { setLgIsUploadingImage(false); }
  };

  const handleLgEditImageUpload = async (files) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    if (!file.type.startsWith('image/')) { alert('Please select an image file.'); return; }
    setLgIsUploadingEditImage(true);
    try {
      const data = await uploadFileToServer(file);
      setLgEditImage(data.url);
    } catch (err) { alert('Upload failed: ' + err.message); }
    finally { setLgIsUploadingEditImage(false); }
  };

  const handleLgAddRing = async (e) => {
    e.preventDefault();
    if (!lgAddName.trim()) { alert('Please enter a ring name.'); return; }
    if (!lgAddImage.trim()) { alert('Please upload a ring photo from your device.'); return; }
    if (!lgAddPriceUsd.trim()) { alert('Please enter a USD price.'); return; }

    const priceStr = lgAddPriceUsd.trim().startsWith('$') ? lgAddPriceUsd.trim() : `$${lgAddPriceUsd.trim()}`;
    const compareStr = lgAddComparePriceUsd.trim() ? (lgAddComparePriceUsd.startsWith('$') ? lgAddComparePriceUsd : `$${lgAddComparePriceUsd}`) : '';
    const rawPrice = parseFloat(lgAddPriceUsd.replace(/[^0-9.]/g, '')) || 0;
    const payPrice = `$${(rawPrice * 0.85).toFixed(2)}`;

    const newRing = {
      id: `lg-admin-${Date.now()}`,
      collection: 'lab-grown',
      category: 'RINGS',
      tag: lgAddTag,
      badgeText: lgAddBadge,
      name: lgAddName.trim(),
      fullTitle: lgAddName.trim(),
      specs: lgAddSpecs.trim(),
      carat: lgAddSpecs.split('·')[1]?.trim() || '2.00 Ct',
      metal: lgAddSpecs.split('·')[0]?.trim() || '18K Solid Gold',
      priceUsd: priceStr,
      rawPrice,
      comparePriceUsd: compareStr,
      payPriceUsd: payPrice,
      discountCode: lgAddDiscountCode.trim(),
      priceInr: lgAddPriceInr.trim() ? (lgAddPriceInr.startsWith('₹') ? lgAddPriceInr : `₹${lgAddPriceInr}`) : '',
      image: lgAddImage.trim(),
      images: [lgAddImage.trim()],
      description: lgAddDescription.trim() || 'Handcrafted with certified lab-grown diamonds.',
      details: lgAddDescription.trim(),
      rating: '5.0',
      reviewsCount: 12,
    };

    const updated = [newRing, ...labGrownRings];
    setLabGrownRings(updated);
    await handleLgSaveToRedis(updated);

    // Reset form
    setLgAddName(''); setLgAddSpecs('18K Yellow Gold · 2.00 Ct · VVS1');
    setLgAddPriceUsd(''); setLgAddComparePriceUsd(''); setLgAddPriceInr('');
    setLgAddDiscountCode('SAVE15'); setLgAddTag('new-arrival'); setLgAddBadge('New Arrival');
    setLgAddImage(''); setLgUploadedAddFile(null); setLgAddDescription('');
  };

  const openLgEdit = (ring) => {
    setLgEditingRing(ring);
    setLgEditName(ring.name || '');
    setLgEditSpecs(ring.specs || '');
    setLgEditPriceUsd(ring.priceUsd || '');
    setLgEditComparePriceUsd(ring.comparePriceUsd || '');
    setLgEditPriceInr(ring.priceInr || '');
    setLgEditDiscountCode(ring.discountCode || '');
    setLgEditTag(ring.tag || 'new-arrival');
    setLgEditBadge(ring.badgeText || 'New Arrival');
    setLgEditImage(ring.image || '');
    setLgEditDescription(ring.description || '');
  };

  const handleLgSaveEdit = async (e) => {
    e.preventDefault();
    if (!lgEditingRing) return;
    const updatedRing = {
      ...lgEditingRing,
      name: lgEditName.trim(),
      fullTitle: lgEditName.trim(),
      specs: lgEditSpecs.trim(),
      priceUsd: lgEditPriceUsd.startsWith('$') ? lgEditPriceUsd : `$${lgEditPriceUsd}`,
      comparePriceUsd: lgEditComparePriceUsd ? (lgEditComparePriceUsd.startsWith('$') ? lgEditComparePriceUsd : `$${lgEditComparePriceUsd}`) : '',
      priceInr: lgEditPriceInr ? (lgEditPriceInr.startsWith('₹') ? lgEditPriceInr : `₹${lgEditPriceInr}`) : '',
      discountCode: lgEditDiscountCode.trim(),
      tag: lgEditTag,
      badgeText: lgEditBadge,
      image: lgEditImage.trim(),
      images: [lgEditImage.trim(), ...(lgEditingRing.images || []).filter(i => i !== lgEditImage.trim())],
      description: lgEditDescription.trim(),
    };
    const updated = labGrownRings.map((r) => r.id === lgEditingRing.id ? updatedRing : r);
    setLabGrownRings(updated);
    await handleLgSaveToRedis(updated);
    setLgEditingRing(null);
  };

  const handleLgDelete = async (ringId) => {
    const r = labGrownRings.find((r) => r.id === ringId);
    if (!r || !confirm(`Delete "${r.name}" from the Lab Grown collection?`)) return;
    const updated = labGrownRings.filter((r) => r.id !== ringId);
    setLabGrownRings(updated);
    await handleLgSaveToRedis(updated);
  };

  const handleLgReset = async () => {
    if (!confirm('Clear all Lab Grown rings? Custom rings will be removed.')) return;
    setLabGrownRings([]);
    await handleLgSaveToRedis([]);
    setStatusMessage('Lab Grown collection cleared.');
  };

  // ── Moissanite Rings CRUD Handlers ────────────────────────────────────────

  const handleMoiSaveToRedis = async (rings) => {
    saveStoredMoissaniteRings(rings);
    setMoiSaving(true);
    try {
      const data = await saveMoissaniteRingsToUpstash(rings);
      if (data.success) {
        setStatusMessage(`Moissanite collection (${rings.length} rings) synced live to Upstash Redis ✓`);
      } else {
        setStatusMessage('Saved locally (Redis sync: ' + (data.error || 'error') + ')');
      }
    } catch (err) {
      setStatusMessage('Saved to local storage (Redis offline).');
    } finally {
      setMoiSaving(false);
      setTimeout(() => setStatusMessage(''), 5000);
    }
  };

  const handleMoiAddImageUpload = async (files) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    if (!file.type.startsWith('image/')) { alert('Please select an image file (JPEG, PNG, WEBP, AVIF, etc.).'); return; }
    setMoiIsUploadingImage(true);
    try {
      const data = await uploadFileToServer(file);
      setMoiAddImage(data.url);
      setMoiUploadedAddFile({ url: data.url, name: data.name || file.name, size: data.size || file.size });
    } catch (err) { alert('Upload failed: ' + err.message); }
    finally { setMoiIsUploadingImage(false); }
  };

  const handleMoiEditImageUpload = async (files) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    if (!file.type.startsWith('image/')) { alert('Please select an image file.'); return; }
    setMoiIsUploadingEditImage(true);
    try {
      const data = await uploadFileToServer(file);
      setMoiEditImage(data.url);
    } catch (err) { alert('Upload failed: ' + err.message); }
    finally { setMoiIsUploadingEditImage(false); }
  };

  const handleMoiAddRing = async (e) => {
    e.preventDefault();
    if (!moiAddName.trim()) { alert('Please enter a ring name.'); return; }
    if (!moiAddImage.trim()) { alert('Please upload a ring photo from your device.'); return; }
    if (!moiAddPriceUsd.trim()) { alert('Please enter a USD price.'); return; }

    const priceStr = moiAddPriceUsd.trim().startsWith('$') ? moiAddPriceUsd.trim() : `$${moiAddPriceUsd.trim()}`;
    const compareStr = moiAddComparePriceUsd.trim() ? (moiAddComparePriceUsd.startsWith('$') ? moiAddComparePriceUsd : `$${moiAddComparePriceUsd}`) : '';
    const rawPrice = parseFloat(moiAddPriceUsd.replace(/[^0-9.]/g, '')) || 0;
    const payPrice = `$${(rawPrice * 0.85).toFixed(2)}`;

    const newRing = {
      id: `moi-admin-${Date.now()}`,
      collection: 'moissanite',
      category: 'RINGS',
      tag: moiAddTag,
      badgeText: moiAddBadge,
      name: moiAddName.trim(),
      fullTitle: moiAddName.trim(),
      specs: moiAddSpecs.trim(),
      carat: moiAddSpecs.split('·')[1]?.trim() || '2.50 Ct',
      metal: moiAddSpecs.split('·')[0]?.trim() || '18K Solid Gold',
      priceUsd: priceStr,
      rawPrice,
      comparePriceUsd: compareStr,
      payPriceUsd: payPrice,
      discountCode: moiAddDiscountCode.trim(),
      priceInr: moiAddPriceInr.trim() ? (moiAddPriceInr.startsWith('₹') ? moiAddPriceInr : `₹${moiAddPriceInr}`) : '',
      image: moiAddImage.trim(),
      images: [moiAddImage.trim()],
      description: moiAddDescription.trim() || 'Handcrafted with certified premium Moissanite gemstones.',
      details: moiAddDescription.trim(),
      rating: '5.0',
      reviewsCount: 16,
    };

    const updated = [newRing, ...moissaniteRings];
    setMoissaniteRings(updated);
    await handleMoiSaveToRedis(updated);

    // Reset form
    setMoiAddName(''); setMoiAddSpecs('18K White Gold · 2.50 Ct · VVS+');
    setMoiAddPriceUsd(''); setMoiAddComparePriceUsd(''); setMoiAddPriceInr('');
    setMoiAddDiscountCode('SAVE15'); setMoiAddTag('top-trending'); setMoiAddBadge('Top Trending');
    setMoiAddImage(''); setMoiUploadedAddFile(null); setMoiAddDescription('');
  };

  const openMoiEdit = (ring) => {
    setMoiEditingRing(ring);
    setMoiEditName(ring.name || '');
    setMoiEditSpecs(ring.specs || '');
    setMoiEditPriceUsd(ring.priceUsd || '');
    setMoiEditComparePriceUsd(ring.comparePriceUsd || '');
    setMoiEditPriceInr(ring.priceInr || '');
    setMoiEditDiscountCode(ring.discountCode || '');
    setMoiEditTag(ring.tag || 'top-trending');
    setMoiEditBadge(ring.badgeText || 'Top Trending');
    setMoiEditImage(ring.image || '');
    setMoiEditDescription(ring.description || '');
  };

  const handleMoiSaveEdit = async (e) => {
    e.preventDefault();
    if (!moiEditingRing) return;
    const updatedRing = {
      ...moiEditingRing,
      name: moiEditName.trim(),
      fullTitle: moiEditName.trim(),
      specs: moiEditSpecs.trim(),
      priceUsd: moiEditPriceUsd.startsWith('$') ? moiEditPriceUsd : `$${moiEditPriceUsd}`,
      comparePriceUsd: moiEditComparePriceUsd ? (moiEditComparePriceUsd.startsWith('$') ? moiEditComparePriceUsd : `$${moiEditComparePriceUsd}`) : '',
      priceInr: moiEditPriceInr ? (moiEditPriceInr.startsWith('₹') ? moiEditPriceInr : `₹${moiEditPriceInr}`) : '',
      discountCode: moiEditDiscountCode.trim(),
      tag: moiEditTag,
      badgeText: moiEditBadge,
      image: moiEditImage.trim(),
      images: [moiEditImage.trim(), ...(moiEditingRing.images || []).filter(i => i !== moiEditImage.trim())],
      description: moiEditDescription.trim(),
    };
    const updated = moissaniteRings.map((r) => r.id === moiEditingRing.id ? updatedRing : r);
    setMoissaniteRings(updated);
    await handleMoiSaveToRedis(updated);
    setMoiEditingRing(null);
  };

  const handleMoiDelete = async (ringId) => {
    const r = moissaniteRings.find((r) => r.id === ringId);
    if (!r || !confirm(`Delete "${r.name}" from the Moissanite collection?`)) return;
    const updated = moissaniteRings.filter((r) => r.id !== ringId);
    setMoissaniteRings(updated);
    await handleMoiSaveToRedis(updated);
  };

  const handleMoiReset = async () => {
    if (!confirm('Clear all Moissanite rings? Custom rings will be removed.')) return;
    setMoissaniteRings([]);
    await handleMoiSaveToRedis([]);
    setStatusMessage('Moissanite collection cleared.');
  };


  if (authLoading) {
    return (
      <div className={styles.loginWrapper}>
        <div style={{ color: '#d7bc85', fontSize: '1rem', letterSpacing: '0.2em' }}>
          LOADING ATELIER PORTAL...
        </div>
      </div>
    );
  }

  // =========================================
  // VIEW 1: LOGIN SCREEN (if not authenticated)
  // =========================================
  if (!isAuthenticated) {
    return (
      <div className={styles.loginWrapper}>
        <div className={styles.loginCard}>
          <div className={styles.loginHeader}>
            <img src="/icon.svg" alt="KOZMA JEWELS" style={{ width: '48px', height: '48px', borderRadius: '12px', margin: '0 auto 12px', display: 'block', boxShadow: '0 4px 16px rgba(0,0,0,0.5)' }} />
            <div className={styles.loginLogo}>KOZMAJEWELS</div>
            <div className={styles.loginSublogo}>FINE JEWELLERY ATELIER</div>
            <h1 className={styles.loginTitle}>Admin Portal Login</h1>
            <p className={styles.loginSubtitle}>
              Restricted management area to curate diamond shapes, rings, and fine jewelry inventory.
            </p>
          </div>

          <form onSubmit={handleLogin} className={styles.loginForm}>
            {loginError && (
              <div className={styles.loginError}>{loginError}</div>
            )}

            <div className={styles.inputGroup}>
              <label className={styles.inputLabel}>Username or Admin Email</label>
              <input
                type="text"
                className={styles.inputField}
                placeholder="admin"
                value={loginUser}
                onChange={(e) => setLoginUser(e.target.value)}
                required
                autoFocus
              />
            </div>

            <div className={styles.inputGroup}>
              <label className={styles.inputLabel}>Password</label>
              <input
                type="password"
                className={styles.inputField}
                placeholder="••••••••"
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                required
              />
            </div>

            <button type="submit" className={styles.loginBtn}>
              Sign In to Atelier Dashboard &rarr;
            </button>
          </form>

          {/* Secure Portal Info */}
          <div className={styles.demoCredentials} style={{ color: '#8c877e', fontSize: '0.78rem' }}>
            Kozma Jewels Atelier Portal &middot; Authorized Personnel Only
          </div>

          <div className={styles.backLink}>
            <Link href="/">&larr; Return to Live Storefront</Link>
          </div>
        </div>
      </div>
    );
  }

  // =========================================
  // VIEW 2: AUTHENTICATED ADMIN DASHBOARD
  // =========================================
  const filteredRings = allRings.filter((ring) => {
    const matchesShape = filterShape === 'all' || ring.shape === filterShape;
    const matchesSearch = !searchQuery.trim() ||
      ring.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (ring.specs || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesShape && matchesSearch;
  });

  return (
    <div className={styles.adminContainer}>
      {/* Top Header */}
      <header className={styles.topNav}>
        <div className={styles.brandArea} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <img src="/icon.svg" alt="KOZMA JEWELS" style={{ width: '30px', height: '30px', borderRadius: '7px', boxShadow: '0 2px 8px rgba(0,0,0,0.4)' }} />
          <span className={styles.portalTitle}>KOZMAJEWELS ATELIER PORTAL</span>
          <span className={styles.sessionBadge}>Logged in as Administrator</span>

          {/* Upstash Redis Live Connection Status */}
          <div className={styles.dbStatusBadge}>
            <span className={styles.dbPulseDot} />
            <span>
              Upstash Redis: <strong className={styles.dbEndpointText}>valid-mouse-8559.upstash.io</strong>
              {dbStatus?.latencyMs ? ` · ${dbStatus.latencyMs}ms` : ' · Connected'}
            </span>
          </div>
        </div>

        <div className={styles.navRight}>
          <button
            type="button"
            onClick={handlePurgeAllDemoData}
            className={styles.purgeBtn}
            title="Purge all demo products from store and database"
          >
            <span>🧹</span> Remove All Demo Products
          </button>
          <Link href="/" target="_blank" className={styles.storefrontBtn}>
            View Live Storefront ↗
          </Link>
          <button type="button" className={styles.logoutBtn} onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className={styles.dashboardMain}>
        {/* Quick Stats Row */}
        <section className={styles.statsRow}>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>Total Rings in Catalog</span>
            <div className={styles.statNumber}>{allRings.length}</div>
            <span className={styles.statSub}>Synced with Upstash Redis</span>
          </div>

          <div className={styles.statCard}>
            <span className={styles.statLabel}>Active Diamond Shapes</span>
            <div className={styles.statNumber}>{DIAMOND_SHAPES.length}</div>
            <span className={styles.statSub}>Master-cut silhouettes</span>
          </div>

          <div className={styles.statCard}>
            <span className={styles.statLabel}>Upstash Database</span>
            <div className={styles.statNumber} style={{ color: '#34d399', fontSize: '1.45rem' }}>
              PONG · Active
            </div>
            <span className={styles.statSub}>{inquiries.length} Inquiries Received</span>
          </div>

          <div className={styles.statCard}>
            <span className={styles.statLabel}>Hero Slider &amp; Ads</span>
            <div className={styles.statNumber} style={{ color: '#d7bc85', fontSize: '1.45rem' }}>
              {heroSlides.filter((s) => s.isActive !== false).length} / {heroSlides.length}
            </div>
            <span className={styles.statSub}>
              {heroSlides.filter((s) => s.isAd).length} Promotional Ads Active
            </span>
          </div>
        </section>

        {/* Success / Status Banner */}
        {statusMessage && (
          <div className={styles.successBanner}>
            <span>{statusMessage}</span>
            <button
              type="button"
              onClick={() => setStatusMessage('')}
              style={{ background: 'none', border: 'none', color: '#34d399', cursor: 'pointer' }}
            >
              ✕
            </button>
          </div>
        )}

        {/* Mobile Section Quick Switcher (visible on mobile/tablet) */}
        <div className={styles.mobileTabSelector}>
          <label htmlFor="admin-section-select" className={styles.mobileTabLabel}>
            Select Management Section:
          </label>
          <div className={styles.mobileSelectWrap}>
            <select
              id="admin-section-select"
              value={activeTab}
              onChange={(e) => setActiveTab(e.target.value)}
              className={styles.mobileSelect}
            >
              <option value="slider">✦ Hero Slider &amp; Ads ({heroSlides.length})</option>
              <option value="add">+ Add New Ring</option>
              <option value="catalog">Manage Catalog ({allRings.length})</option>
              <option value="lab-grown">💎 Lab Grown ({labGrownRings.length})</option>
              <option value="moissanite">✨ Moissanite ({moissaniteRings.length})</option>
              <option value="shapes">Inventory by Shape</option>
              <option value="inquiries">Customer Inquiries ({inquiries.length})</option>
              <option value="orders">Client Orders ({orders.length})</option>
              <option value="contact">📍 Contact &amp; Address</option>
              <option value="commissions">🌍 Client Commissions ({commissionsConfig?.items?.length || 0})</option>
              <option value="featured-edit">✨ Pieces to Keep Close ({featuredEditConfig?.items?.length || 0})</option>
            </select>
          </div>
        </div>

        {/* Dashboard Tabs */}
        <nav className={styles.dashboardTabs}>
          <button
            type="button"
            className={`${styles.dashTabBtn} ${activeTab === 'slider' ? styles.activeDashTab : ''}`}
            onClick={() => setActiveTab('slider')}
          >
            ✦ Hero Slider &amp; Ads ({heroSlides.length})
          </button>
          <button
            type="button"
            className={`${styles.dashTabBtn} ${activeTab === 'add' ? styles.activeDashTab : ''}`}
            onClick={() => setActiveTab('add')}
          >
            + Add New Ring
          </button>
          <button
            type="button"
            className={`${styles.dashTabBtn} ${activeTab === 'catalog' ? styles.activeDashTab : ''}`}
            onClick={() => setActiveTab('catalog')}
          >
            Manage Catalog ({allRings.length})
          </button>
          <button
            type="button"
            className={`${styles.dashTabBtn} ${activeTab === 'lab-grown' ? styles.activeDashTab : ''}`}
            onClick={() => setActiveTab('lab-grown')}
            style={{ background: activeTab === 'lab-grown' ? 'linear-gradient(135deg,#1a3a2a,#0f2818)' : '' }}
          >
            💎 Lab Grown ({labGrownRings.length})
          </button>
          <button
            type="button"
            className={`${styles.dashTabBtn} ${activeTab === 'moissanite' ? styles.activeDashTab : ''}`}
            onClick={() => setActiveTab('moissanite')}
            style={{ background: activeTab === 'moissanite' ? 'linear-gradient(135deg,#2e2140,#1e152e)' : '' }}
          >
            ✨ Moissanite ({moissaniteRings.length})
          </button>
          <button
            type="button"
            className={`${styles.dashTabBtn} ${activeTab === 'shapes' ? styles.activeDashTab : ''}`}
            onClick={() => setActiveTab('shapes')}
          >
            Inventory by Shape
          </button>
          <button
            type="button"
            className={`${styles.dashTabBtn} ${activeTab === 'inquiries' ? styles.activeDashTab : ''}`}
            onClick={() => setActiveTab('inquiries')}
          >
            Customer Inquiries ({inquiries.length})
          </button>
          <button
            type="button"
            className={`${styles.dashTabBtn} ${activeTab === 'orders' ? styles.activeDashTab : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            Client Orders ({orders.length})
          </button>
          <button
            type="button"
            className={`${styles.dashTabBtn} ${activeTab === 'contact' ? styles.activeDashTab : ''}`}
            onClick={() => setActiveTab('contact')}
            style={{ background: activeTab === 'contact' ? 'linear-gradient(135deg,#362817,#21180d)' : '' }}
          >
            📍 Contact &amp; Address
          </button>
          <button
            type="button"
            className={`${styles.dashTabBtn} ${activeTab === 'commissions' ? styles.activeDashTab : ''}`}
            onClick={() => setActiveTab('commissions')}
            style={{ background: activeTab === 'commissions' ? 'linear-gradient(135deg,#1b2e2e,#111f1f)' : '' }}
          >
            🌍 Client Commissions ({commissionsConfig?.items?.length || 0})
            {commissionsConfig?.isEnabled ? (
              <span style={{ fontSize: '0.62rem', color: '#34d399', background: 'rgba(52,211,153,0.18)', padding: '1px 6px', borderRadius: '4px', marginLeft: '6px', fontWeight: 'bold' }}>ON</span>
            ) : (
              <span style={{ fontSize: '0.62rem', color: '#f87171', background: 'rgba(248,113,113,0.18)', padding: '1px 6px', borderRadius: '4px', marginLeft: '6px', fontWeight: 'bold' }}>OFF</span>
            )}
          </button>
          <button
            type="button"
            className={`${styles.dashTabBtn} ${activeTab === 'featured-edit' ? styles.activeDashTab : ''}`}
            onClick={() => setActiveTab('featured-edit')}
            style={{ background: activeTab === 'featured-edit' ? 'linear-gradient(135deg,#2e1e35,#1d1222)' : '' }}
          >
            ✨ Pieces to Keep Close ({featuredEditConfig?.items?.length || 0})
            {featuredEditConfig?.isEnabled ? (
              <span style={{ fontSize: '0.62rem', color: '#34d399', background: 'rgba(52,211,153,0.18)', padding: '1px 6px', borderRadius: '4px', marginLeft: '6px', fontWeight: 'bold' }}>ON</span>
            ) : (
              <span style={{ fontSize: '0.62rem', color: '#f87171', background: 'rgba(248,113,113,0.18)', padding: '1px 6px', borderRadius: '4px', marginLeft: '6px', fontWeight: 'bold' }}>OFF</span>
            )}
          </button>
        </nav>

        {/* TAB 0: HERO SLIDER & SLIDER ADS MANAGEMENT */}
        {activeTab === 'slider' && (
          <div>
            {/* Header & Quick Reset */}
            <div className={styles.formCard} style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <h2 className={styles.formTitle} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span>✦</span> Hero Section Slider &amp; Promotional Ads
                  </h2>
                  <p className={styles.formSubtitle}>
                    Manage the main storefront hero carousel. Add bespoke collection showcases or promotional ad banners with custom CTAs, perks, and luxury photography synced live to Upstash Redis.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleResetDefaultSlides}
                  className={styles.secondaryButton}
                  style={{ fontSize: '0.74rem', padding: '8px 16px', background: 'rgba(255, 255, 255, 0.05)', color: '#b6b0a4' }}
                >
                  ↺ Reset Curated Default Slides
                </button>
              </div>

              {/* LIVE HERO BANNER SIMULATOR */}
              {heroSlides.length > 0 && (
                <div className={styles.simulatorWrapper} style={{ marginTop: '1.5rem' }}>
                  <div className={styles.simulatorHeader}>
                    <div className={styles.simulatorTitle}>
                      <span>✦</span> Live Storefront Hero Preview
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <span style={{ fontSize: '0.72rem', color: '#9e9d96' }}>
                        Slide {simulatorIndex + 1} of {heroSlides.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSimulatorIndex((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)}
                        className={styles.reorderBtn}
                        title="Previous preview slide"
                      >
                        ‹
                      </button>
                      <button
                        type="button"
                        onClick={() => setSimulatorIndex((prev) => (prev + 1) % heroSlides.length)}
                        className={styles.reorderBtn}
                        title="Next preview slide"
                      >
                        ›
                      </button>
                    </div>
                  </div>

                  {(() => {
                    const simSlide = heroSlides[simulatorIndex] || heroSlides[0];
                    if (!simSlide) return null;
                    return (
                      <div
                        className={styles.simulatorScreen}
                        style={{
                          backgroundImage: `url('${simSlide.imageUrl || '/images/hero.jpg'}')`
                        }}
                      >
                        <div className={styles.simulatorOverlay} />
                        <div className={styles.simulatorContent}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.65rem' }}>
                            <span style={{ fontSize: '0.68rem', letterSpacing: '0.22em', color: '#d7bc85', fontWeight: '600', textTransform: 'uppercase' }}>
                              {simSlide.eyebrow || 'AN EXPRESSION OF FOREVER'}
                            </span>
                            {simSlide.isAd ? (
                              <span style={{ fontSize: '0.6rem', padding: '2px 8px', borderRadius: '999px', background: 'rgba(215, 188, 133, 0.25)', border: '1px solid #d7bc85', color: '#eeddb2', fontWeight: 'bold' }}>
                                ✦ {simSlide.adTag || 'PROMOTIONAL AD'}
                              </span>
                            ) : simSlide.badge ? (
                              <span style={{ fontSize: '0.6rem', padding: '2px 6px', background: 'rgba(255,255,255,0.08)', borderRadius: '2px', color: '#bbb' }}>
                                {simSlide.badge}
                              </span>
                            ) : null}
                          </div>

                          {simSlide.discount && (
                            <div style={{ fontSize: '0.74rem', color: '#eeddb2', background: 'rgba(215, 188, 133, 0.12)', borderLeft: '2px solid #d7bc85', padding: '4px 8px', marginBottom: '0.75rem', width: 'fit-content' }}>
                              ★ {simSlide.discount}
                            </div>
                          )}

                          <h3 style={{ fontFamily: 'var(--font-serif, serif)', fontSize: '1.85rem', color: '#f7f6f2', margin: '0 0 0.65rem 0', lineHeight: '1.2' }}>
                            {simSlide.title}
                          </h3>

                          <p style={{ fontSize: '0.85rem', color: '#b8b8b0', margin: '0 0 1.25rem 0', lineHeight: '1.5', maxWidth: '480px' }}>
                            {simSlide.subtitle}
                          </p>

                          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                            {simSlide.primaryButtonText && (
                              <span style={{ background: '#d7bc85', color: '#111', fontSize: '0.7rem', fontWeight: '600', letterSpacing: '0.12em', padding: '8px 18px', borderRadius: '2px', textTransform: 'uppercase' }}>
                                {simSlide.primaryButtonText}
                              </span>
                            )}
                            {simSlide.secondaryButtonText && (
                              <span style={{ border: '1px solid rgba(215, 188, 133, 0.7)', color: '#d7bc85', fontSize: '0.7rem', fontWeight: '500', letterSpacing: '0.12em', padding: '8px 18px', borderRadius: '2px', textTransform: 'uppercase' }}>
                                {simSlide.secondaryButtonText}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>

            {/* FORM TO ADD NEW HERO SLIDE OR PROMOTIONAL AD */}
            <div className={styles.formCard} style={{ marginBottom: '2rem' }}>
              <div className={styles.formHeader}>
                <h3 className={styles.formTitle}>+ Create New Hero Slide or Slider Ad</h3>
                <p className={styles.formSubtitle}>
                  Publish high-impact visuals and announcements directly to the first fold of your luxury storefront.
                </p>
              </div>

              {/* Slide Type Switcher */}
              <div className={styles.slideTypeSelector}>
                <div
                  className={`${styles.typeSelectCard} ${!slideIsAd ? styles.typeSelectActive : ''}`}
                  onClick={() => {
                    setSlideIsAd(false);
                    setSlideBadge('ATELIER SIGNATURE');
                  }}
                >
                  <div className={styles.typeCardTitle}>
                    <span>💎</span> Atelier Collection Showcase Slide
                  </div>
                  <div className={styles.typeCardDesc}>
                    Highlight signature ring collections, master craftsmanship, or bridal exhibitions with editorial imagery.
                  </div>
                </div>

                <div
                  className={`${styles.typeSelectCard} ${slideIsAd ? styles.typeSelectActive : ''}`}
                  onClick={() => {
                    setSlideIsAd(true);
                    setSlideBadge('FEATURED PROMO / AD');
                  }}
                >
                  <div className={styles.typeCardTitle}>
                    <span>✦</span> Promotional Ad / Sponsored Banner
                  </div>
                  <div className={styles.typeCardDesc}>
                    Feature exclusive discounts, complimentary inscriptions, concierge booking perks, or seasonal campaigns.
                  </div>
                </div>
              </div>

              <form onSubmit={handleAddHeroSlide} className={styles.gridForm}>
                {/* Row 1: Eyebrow & Badge */}
                <div className={styles.formRow}>
                  <div className={styles.inputGroup}>
                    <label className={styles.inputLabel}>Eyebrow / Tagline</label>
                    <input
                      type="text"
                      className={styles.inputField}
                      value={slideEyebrow}
                      onChange={(e) => setSlideEyebrow(e.target.value)}
                      placeholder="e.g. AN EXPRESSION OF FOREVER"
                    />
                  </div>

                  <div className={styles.inputGroup}>
                    <label className={styles.inputLabel}>
                      {slideIsAd ? 'Ad Badge / Pill Text' : 'Collection Badge'}
                    </label>
                    <input
                      type="text"
                      className={styles.inputField}
                      value={slideBadge}
                      onChange={(e) => setSlideBadge(e.target.value)}
                      placeholder={slideIsAd ? 'e.g. EXCLUSIVE PROMOTION' : 'e.g. SIGNATURE ATELIER'}
                    />
                  </div>
                </div>

                {/* If Ad: Promo Tag & Discount / Perk */}
                {slideIsAd && (
                  <div className={styles.formRow}>
                    <div className={styles.inputGroup}>
                      <label className={styles.inputLabel}>Campaign Identifier</label>
                      <input
                        type="text"
                        className={styles.inputField}
                        value={slideAdTag}
                        onChange={(e) => setSlideAdTag(e.target.value)}
                        placeholder="e.g. Atelier Summer Privilege, Partner Exhibition"
                      />
                    </div>

                    <div className={styles.inputGroup}>
                      <label className={styles.inputLabel}>Offer / Perk Highlight (Optional)</label>
                      <input
                        type="text"
                        className={styles.inputField}
                        value={slideDiscount}
                        onChange={(e) => setSlideDiscount(e.target.value)}
                        placeholder="e.g. Complimentary GIA Inscription & Atelier Sizing"
                      />
                    </div>
                  </div>
                )}

                {/* Headline Title */}
                <div className={styles.inputGroup}>
                  <label className={styles.inputLabel}>Headline Title *</label>
                  <input
                    type="text"
                    required
                    className={styles.inputField}
                    value={slideTitle}
                    onChange={(e) => setSlideTitle(e.target.value)}
                    placeholder="e.g. Jewellery, Designed to Tell a Story."
                  />
                </div>

                {/* Subtitle */}
                <div className={styles.inputGroup}>
                  <label className={styles.inputLabel}>Subtitle / Description</label>
                  <textarea
                    rows={2}
                    className={styles.inputField}
                    value={slideSubtitle}
                    onChange={(e) => setSlideSubtitle(e.target.value)}
                    placeholder="Handcrafted, timeless jewellery to honour every chapter worth remembering."
                  />
                </div>

                {/* Background Image Selection */}
                <div className={styles.inputGroup}>
                  <label className={styles.inputLabel}>Hero Background Image *</label>

                  {/* File Upload Area */}
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingSlideImage(true);
                    }}
                    onDragLeave={() => setIsDraggingSlideImage(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDraggingSlideImage(false);
                      if (e.dataTransfer.files?.[0]) {
                        handleSlideFileUpload(e.dataTransfer.files[0]);
                      }
                    }}
                    style={{
                      border: isDraggingSlideImage ? '2px dashed #d7bc85' : '1px dashed rgba(255,255,255,0.15)',
                      borderRadius: '8px',
                      padding: '1.25rem',
                      textAlign: 'center',
                      background: isDraggingSlideImage ? 'rgba(215, 188, 133, 0.08)' : 'rgba(255,255,255,0.02)',
                      cursor: 'pointer',
                      marginBottom: '0.85rem'
                    }}
                    onClick={() => slideFileInputRef.current?.click()}
                  >
                    <input
                      ref={slideFileInputRef}
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={(e) => {
                        if (e.target.files?.[0]) {
                          handleSlideFileUpload(e.target.files[0]);
                        }
                      }}
                    />
                    <div style={{ fontSize: '1.4rem', marginBottom: '0.35rem' }}>📷</div>
                    <div style={{ fontSize: '0.82rem', color: '#f2ede3', fontWeight: '500' }}>
                      {isUploadingSlideImage ? 'Uploading image...' : 'Click to Browse or Drag & Drop Luxury Image'}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: '#8c8980', marginTop: '0.2rem' }}>
                      Supports high-resolution JPG, PNG, WebP (Landscape recommended)
                    </div>
                  </div>

                  {/* Preset Luxury Image Library */}
                  <div style={{ marginBottom: '0.85rem' }}>
                    <span style={{ fontSize: '0.7rem', color: '#a39e94', textTransform: 'uppercase', letterSpacing: '0.1em', display: 'block', marginBottom: '0.4rem' }}>
                      Or choose from Curated Atelier Library:
                    </span>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '0.5rem' }}>
                      {HERO_PRESET_IMAGES.map((preset) => {
                        const isSelected = (slideCustomImage || slideImage) === preset.path;
                        return (
                          <div
                            key={preset.path}
                            onClick={() => {
                              setSlideImage(preset.path);
                              setSlideCustomImage(preset.path);
                            }}
                            style={{
                              border: isSelected ? '2px solid #d7bc85' : '1px solid rgba(255,255,255,0.1)',
                              borderRadius: '6px',
                              overflow: 'hidden',
                              background: '#141512',
                              cursor: 'pointer',
                              position: 'relative'
                            }}
                          >
                            <img
                              src={preset.path}
                              alt={preset.label}
                              style={{ width: '100%', height: '55px', objectFit: 'cover' }}
                            />
                            <div style={{ fontSize: '0.64rem', padding: '3px 5px', color: isSelected ? '#d7bc85' : '#cfcac0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {preset.label}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Custom URL Input */}
                  <input
                    type="text"
                    className={styles.inputField}
                    value={slideCustomImage}
                    onChange={(e) => setSlideCustomImage(e.target.value)}
                    placeholder="Or enter direct image URL (/images/... or https://...)"
                  />
                </div>

                {/* Primary Button CTA */}
                <div className={styles.formRow}>
                  <div className={styles.inputGroup}>
                    <label className={styles.inputLabel}>Primary Button Text</label>
                    <input
                      type="text"
                      className={styles.inputField}
                      value={slidePrimaryBtnText}
                      onChange={(e) => setSlidePrimaryBtnText(e.target.value)}
                      placeholder="e.g. EXPLORE RINGS or CLAIM OFFER"
                    />
                  </div>

                  <div className={styles.inputGroup}>
                    <label className={styles.inputLabel}>Primary Button Destination / Action</label>
                    <input
                      type="text"
                      className={styles.inputField}
                      value={slidePrimaryBtnLink}
                      onChange={(e) => setSlidePrimaryBtnLink(e.target.value)}
                      placeholder="#the-edit, #shop-by-shape, #inquire"
                    />
                  </div>
                </div>

                {/* Secondary Button CTA */}
                <div className={styles.formRow}>
                  <div className={styles.inputGroup}>
                    <label className={styles.inputLabel}>Secondary Button Text</label>
                    <input
                      type="text"
                      className={styles.inputField}
                      value={slideSecondaryBtnText}
                      onChange={(e) => setSlideSecondaryBtnText(e.target.value)}
                      placeholder="e.g. SHOP BY SHAPE or BESPOKE INQUIRY"
                    />
                  </div>

                  <div className={styles.inputGroup}>
                    <label className={styles.inputLabel}>Secondary Button Destination / Action</label>
                    <input
                      type="text"
                      className={styles.inputField}
                      value={slideSecondaryBtnLink}
                      onChange={(e) => setSlideSecondaryBtnLink(e.target.value)}
                      placeholder="#shop-by-shape, #inquire, #craftsmanship"
                    />
                  </div>
                </div>

                {/* Active Checkbox */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', margin: '0.5rem 0' }}>
                  <input
                    type="checkbox"
                    id="slideActiveCheck"
                    checked={slideIsActive}
                    onChange={(e) => setSlideIsActive(e.target.checked)}
                    style={{ width: '18px', height: '18px', accentColor: '#d7bc85', cursor: 'pointer' }}
                  />
                  <label htmlFor="slideActiveCheck" style={{ fontSize: '0.82rem', color: '#f2ede3', cursor: 'pointer' }}>
                    Publish and display immediately in the storefront hero slider
                  </label>
                </div>

                {/* Submit Button */}
                <button type="submit" className={styles.submitBtn} style={{ marginTop: '0.75rem' }}>
                  + Publish Hero Slide / Ad to Storefront
                </button>
              </form>
            </div>

            {/* LIST OF EXISTING HERO SLIDES & SLIDER ADS */}
            <div className={styles.formCard}>
              <div className={styles.formHeader}>
                <h3 className={styles.formTitle}>
                  Live Storefront Slides &amp; Ads ({heroSlides.length})
                </h3>
                <p className={styles.formSubtitle}>
                  Slides display in order from top to bottom. Toggle active status, reorder position, edit details, or remove slides.
                </p>
              </div>

              <div className={styles.slidesGrid}>
                {heroSlides.map((slide, idx) => (
                  <div
                    key={slide.id || idx}
                    className={`${styles.slideAdminCard} ${slide.isActive === false ? styles.slideAdminCardInactive : ''}`}
                  >
                    {/* Thumbnail */}
                    <div className={styles.slideThumbBox}>
                      <img
                        src={slide.imageUrl || '/images/hero.jpg'}
                        alt={slide.title}
                        className={styles.slideThumbImg}
                      />
                      <span className={`${styles.slideThumbBadge} ${slide.isAd ? styles.badgeAd : styles.badgeShowcase}`}>
                        {slide.isAd ? '✦ PROMO AD' : '💎 SHOWCASE'}
                      </span>
                    </div>

                    {/* Metadata */}
                    <div className={styles.slideMetaCol}>
                      <div className={styles.slideEyebrowTxt}>
                        {slide.eyebrow || 'AN EXPRESSION OF FOREVER'}
                      </div>
                      <h4 className={styles.slideTitleTxt}>
                        {slide.title}
                      </h4>
                      <div className={styles.slideSubTxt}>
                        {slide.subtitle}
                      </div>

                      {slide.discount && (
                        <div style={{ fontSize: '0.72rem', color: '#eeddb2', marginTop: '0.2rem' }}>
                          ★ <strong>Perk:</strong> {slide.discount}
                        </div>
                      )}

                      <div className={styles.slideButtonsPreview}>
                        {slide.primaryButtonText && (
                          <span className={styles.slideBtnTag}>
                            Primary: {slide.primaryButtonText} ({slide.primaryButtonLink || 'Explore'})
                          </span>
                        )}
                        {slide.secondaryButtonText && (
                          <span className={styles.slideBtnTag}>
                            Secondary: {slide.secondaryButtonText} ({slide.secondaryButtonLink || 'Shop By Shape'})
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Controls & Actions */}
                    <div className={styles.slideActionsCol}>
                      {/* Reorder Buttons */}
                      <div className={styles.reorderBtnGroup}>
                        <button
                          type="button"
                          className={styles.reorderBtn}
                          disabled={idx === 0}
                          onClick={() => handleMoveSlide(idx, -1)}
                          title="Move Slide Up"
                        >
                          ▲
                        </button>
                        <button
                          type="button"
                          className={styles.reorderBtn}
                          disabled={idx === heroSlides.length - 1}
                          onClick={() => handleMoveSlide(idx, 1)}
                          title="Move Slide Down"
                        >
                          ▼
                        </button>
                      </div>

                      {/* Active Status Toggle */}
                      <button
                        type="button"
                        onClick={() => handleToggleSlideActive(slide.id)}
                        className={`${styles.toggleActiveBtn} ${slide.isActive !== false ? styles.toggleActiveOn : styles.toggleActiveOff}`}
                        title="Click to toggle slide visibility on storefront"
                      >
                        {slide.isActive !== false ? '● Live on Storefront' : '○ Inactive / Hidden'}
                      </button>

                      {/* Edit / Delete Buttons */}
                      <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.2rem' }}>
                        <button
                          type="button"
                          onClick={() => setEditingSlide({ ...slide })}
                          className={styles.editBtn}
                          style={{ padding: '5px 12px', fontSize: '0.72rem' }}
                        >
                          ✎ Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteHeroSlide(slide.id)}
                          className={styles.deleteBtn}
                          style={{ padding: '5px 10px', fontSize: '0.72rem' }}
                        >
                          🗑 Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* EDIT SLIDE MODAL */}
            {editingSlide && (
              <div className={styles.slideModalOverlay} onClick={() => setEditingSlide(null)}>
                <div className={styles.slideModalCard} onClick={(e) => e.stopPropagation()}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                    <h3 style={{ fontFamily: 'var(--font-serif, serif)', fontSize: '1.4rem', color: '#f7f6f2', margin: 0 }}>
                      Edit Hero Slide / Slider Ad
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditingSlide(null)}
                      style={{ background: 'none', border: 'none', color: '#b6b0a4', fontSize: '1.2rem', cursor: 'pointer' }}
                    >
                      ✕
                    </button>
                  </div>

                  <form onSubmit={handleEditSlideSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div className={styles.inputGroup}>
                      <label className={styles.inputLabel}>Slide Eyebrow</label>
                      <input
                        type="text"
                        className={styles.inputField}
                        value={editingSlide.eyebrow || ''}
                        onChange={(e) => setEditingSlide({ ...editingSlide, eyebrow: e.target.value })}
                      />
                    </div>

                    <div className={styles.inputGroup}>
                      <label className={styles.inputLabel}>Headline Title *</label>
                      <input
                        type="text"
                        required
                        className={styles.inputField}
                        value={editingSlide.title || ''}
                        onChange={(e) => setEditingSlide({ ...editingSlide, title: e.target.value })}
                      />
                    </div>

                    <div className={styles.inputGroup}>
                      <label className={styles.inputLabel}>Subtitle / Description</label>
                      <textarea
                        rows={3}
                        className={styles.inputField}
                        value={editingSlide.subtitle || ''}
                        onChange={(e) => setEditingSlide({ ...editingSlide, subtitle: e.target.value })}
                      />
                    </div>

                    <div className={styles.formRow}>
                      <div className={styles.inputGroup}>
                        <label className={styles.inputLabel}>Badge Label</label>
                        <input
                          type="text"
                          className={styles.inputField}
                          value={editingSlide.badge || ''}
                          onChange={(e) => setEditingSlide({ ...editingSlide, badge: e.target.value })}
                        />
                      </div>

                      <div className={styles.inputGroup}>
                        <label className={styles.inputLabel}>Is Promotional Ad?</label>
                        <select
                          className={styles.inputField}
                          value={editingSlide.isAd ? 'true' : 'false'}
                          onChange={(e) => setEditingSlide({ ...editingSlide, isAd: e.target.value === 'true' })}
                        >
                          <option value="false">Showcase Slide</option>
                          <option value="true">Promotional Ad / Campaign</option>
                        </select>
                      </div>
                    </div>

                    {editingSlide.isAd && (
                      <div className={styles.formRow}>
                        <div className={styles.inputGroup}>
                          <label className={styles.inputLabel}>Ad Campaign Tag</label>
                          <input
                            type="text"
                            className={styles.inputField}
                            value={editingSlide.adTag || ''}
                            onChange={(e) => setEditingSlide({ ...editingSlide, adTag: e.target.value })}
                          />
                        </div>

                        <div className={styles.inputGroup}>
                          <label className={styles.inputLabel}>Perk / Discount Text</label>
                          <input
                            type="text"
                            className={styles.inputField}
                            value={editingSlide.discount || ''}
                            onChange={(e) => setEditingSlide({ ...editingSlide, discount: e.target.value })}
                          />
                        </div>
                      </div>
                    )}

                    <div className={styles.inputGroup}>
                      <label className={styles.inputLabel}>Background Image URL</label>
                      <input
                        type="text"
                        className={styles.inputField}
                        value={editingSlide.imageUrl || ''}
                        onChange={(e) => setEditingSlide({ ...editingSlide, imageUrl: e.target.value })}
                      />
                    </div>

                    {/* Quick upload for edit */}
                    <div>
                      <input
                        ref={editSlideFileInputRef}
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={(e) => {
                          if (e.target.files?.[0]) {
                            handleSlideFileUpload(e.target.files[0], true);
                          }
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => editSlideFileInputRef.current?.click()}
                        style={{
                          background: 'rgba(255,255,255,0.06)',
                          border: '1px solid rgba(255,255,255,0.12)',
                          color: '#eeddb2',
                          padding: '6px 14px',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '0.74rem'
                        }}
                      >
                        📷 Upload &amp; Replace Image
                      </button>
                    </div>

                    <div className={styles.formRow}>
                      <div className={styles.inputGroup}>
                        <label className={styles.inputLabel}>Primary Button Text</label>
                        <input
                          type="text"
                          className={styles.inputField}
                          value={editingSlide.primaryButtonText || ''}
                          onChange={(e) => setEditingSlide({ ...editingSlide, primaryButtonText: e.target.value })}
                        />
                      </div>
                      <div className={styles.inputGroup}>
                        <label className={styles.inputLabel}>Primary Button Link</label>
                        <input
                          type="text"
                          className={styles.inputField}
                          value={editingSlide.primaryButtonLink || ''}
                          onChange={(e) => setEditingSlide({ ...editingSlide, primaryButtonLink: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className={styles.formRow}>
                      <div className={styles.inputGroup}>
                        <label className={styles.inputLabel}>Secondary Button Text</label>
                        <input
                          type="text"
                          className={styles.inputField}
                          value={editingSlide.secondaryButtonText || ''}
                          onChange={(e) => setEditingSlide({ ...editingSlide, secondaryButtonText: e.target.value })}
                        />
                      </div>
                      <div className={styles.inputGroup}>
                        <label className={styles.inputLabel}>Secondary Button Link</label>
                        <input
                          type="text"
                          className={styles.inputField}
                          value={editingSlide.secondaryButtonLink || ''}
                          onChange={(e) => setEditingSlide({ ...editingSlide, secondaryButtonLink: e.target.value })}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <input
                        type="checkbox"
                        id="editSlideActiveCheck"
                        checked={editingSlide.isActive !== false}
                        onChange={(e) => setEditingSlide({ ...editingSlide, isActive: e.target.checked })}
                        style={{ width: '16px', height: '16px', accentColor: '#d7bc85' }}
                      />
                      <label htmlFor="editSlideActiveCheck" style={{ fontSize: '0.8rem', color: '#f2ede3' }}>
                        Active on live storefront
                      </label>
                    </div>

                    <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                      <button type="submit" className={styles.submitBtn} style={{ flex: 1 }}>
                        Save Changes
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingSlide(null)}
                        className={styles.secondaryButton}
                        style={{ padding: '10px 20px' }}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB: LAB GROWN TRENDY RINGS COLLECTION MANAGEMENT */}
        {activeTab === 'lab-grown' && (
          <div>
            {/* Header Row */}
            <div className={styles.formCard} style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <h2 className={styles.formTitle} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span>💎</span> Lab Grown Trendy Rings Collection
                  </h2>
                  <p className={styles.formSubtitle}>
                    Add, edit, or remove rings from the <strong>Lab Grown Trendy Rings</strong> section shown on the homepage. All changes sync live to Upstash Redis.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <Link
                    href="/"
                    target="_blank"
                    className={styles.secondaryButton}
                    style={{ fontSize: '0.74rem', padding: '8px 16px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.35rem', borderColor: '#d7bc85', color: '#d7bc85' }}
                  >
                    <span>↗</span> View on Home
                  </Link>
                  <button
                    type="button"
                    onClick={handleLgReset}
                    className={styles.secondaryButton}
                    style={{ fontSize: '0.74rem', padding: '8px 16px', background: 'rgba(255,255,255,0.05)', color: '#b6b0a4' }}
                  >
                    ↺ Reset to Defaults
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLgSaveToRedis(labGrownRings)}
                    className={styles.submitBtn}
                    disabled={lgSaving}
                    style={{ fontSize: '0.74rem', padding: '8px 20px' }}
                  >
                    {lgSaving ? 'Syncing…' : '↑ Sync to Redis'}
                  </button>
                </div>
              </div>

              {/* Stats Bar */}
              <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1rem', flexWrap: 'wrap' }}>
                <div style={{ fontSize: '0.8rem', color: '#9e9d96' }}>
                  Total: <strong style={{ color: '#d7bc85' }}>{labGrownRings.length}</strong> rings
                </div>
                <div style={{ fontSize: '0.8rem', color: '#9e9d96' }}>
                  New Arrivals: <strong style={{ color: '#34d399' }}>{labGrownRings.filter(r => r.tag === 'new-arrival').length}</strong>
                </div>
                <div style={{ fontSize: '0.8rem', color: '#9e9d96' }}>
                  Top Trending: <strong style={{ color: '#a78bfa' }}>{labGrownRings.filter(r => r.tag === 'top-trending').length}</strong>
                </div>
              </div>
            </div>

            {/* SELECT UPLOADED CATALOG ITEMS TO SHOW IN LAB GROWN COLLECTION */}
            {renderCatalogItemSelector('lab-grown', labGrownRings, lgCatalogSearch, setLgCatalogSearch, lgCatalogTag, setLgCatalogTag)}

            {/* ADD NEW LAB GROWN RING FORM */}
            <div className={styles.formCard} style={{ marginBottom: '1.5rem' }}>
              <h3 className={styles.formTitle} style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>
                + Add New Lab Grown Ring
              </h3>
              <form onSubmit={handleLgAddRing} className={styles.gridForm}>
                {/* Name */}
                <div className={styles.formRow}>
                  <div className={styles.formField} style={{ flex: 2 }}>
                    <label className={styles.formLabel}>Ring Name *</label>
                    <input
                      type="text"
                      className={styles.formInput}
                      placeholder="e.g. Oval Cut Lab Grown Solitaire Engagement Ring"
                      value={lgAddName}
                      onChange={(e) => setLgAddName(e.target.value)}
                      required
                    />
                  </div>
                  <div className={styles.formField}>
                    <label className={styles.formLabel}>Tab Tag</label>
                    <select className={styles.formSelect} value={lgAddTag} onChange={(e) => setLgAddTag(e.target.value)}>
                      <option value="new-arrival">New Arrival</option>
                      <option value="top-trending">Top Trending</option>
                    </select>
                  </div>
                  <div className={styles.formField}>
                    <label className={styles.formLabel}>Badge Text</label>
                    <input
                      type="text"
                      className={styles.formInput}
                      placeholder="New Arrival"
                      value={lgAddBadge}
                      onChange={(e) => setLgAddBadge(e.target.value)}
                    />
                  </div>
                </div>

                {/* Specs */}
                <div className={styles.formRow}>
                  <div className={styles.formField} style={{ flex: 2 }}>
                    <label className={styles.formLabel}>Specs Line</label>
                    <input
                      type="text"
                      className={styles.formInput}
                      placeholder="18K Yellow Gold · 2.00 Ct · VVS1"
                      value={lgAddSpecs}
                      onChange={(e) => setLgAddSpecs(e.target.value)}
                    />
                  </div>
                  <div className={styles.formField}>
                    <label className={styles.formLabel}>Discount Code</label>
                    <input
                      type="text"
                      className={styles.formInput}
                      placeholder="SAVE15"
                      value={lgAddDiscountCode}
                      onChange={(e) => setLgAddDiscountCode(e.target.value)}
                    />
                  </div>
                </div>

                {/* Pricing */}
                <div className={styles.formRow}>
                  <div className={styles.formField}>
                    <label className={styles.formLabel}>Price USD *</label>
                    <input
                      type="text"
                      className={styles.formInput}
                      placeholder="$1,397.00"
                      value={lgAddPriceUsd}
                      onChange={(e) => setLgAddPriceUsd(e.target.value)}
                      required
                    />
                  </div>
                  <div className={styles.formField}>
                    <label className={styles.formLabel}>Compare Price USD</label>
                    <input
                      type="text"
                      className={styles.formInput}
                      placeholder="$1,746.00"
                      value={lgAddComparePriceUsd}
                      onChange={(e) => setLgAddComparePriceUsd(e.target.value)}
                    />
                  </div>
                  <div className={styles.formField}>
                    <label className={styles.formLabel}>Price INR</label>
                    <input
                      type="text"
                      className={styles.formInput}
                      placeholder="₹1,16,230"
                      value={lgAddPriceInr}
                      onChange={(e) => setLgAddPriceInr(e.target.value)}
                    />
                  </div>
                </div>

                {/* Primary Ring Photo Upload from Device (NOT URL) */}
                <div className={styles.formField} style={{ marginBottom: '1.25rem' }}>
                  <label className={styles.formLabel}>
                    Primary Product Photo * (Uploaded from your device)
                  </label>

                  {lgAddImage ? (
                    <div className={styles.uploadedPreviewCard}>
                      <div className={styles.uploadedThumbWrapper}>
                        <img src={lgAddImage} alt="Uploaded Ring" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </div>
                      <div className={styles.uploadedInfo}>
                        <span className={styles.uploadedName}>{lgUploadedAddFile?.name || 'Lab Grown Ring Photo'}</span>
                        <span className={styles.uploadedMeta}>
                          {lgUploadedAddFile?.size ? formatBytes(lgUploadedAddFile.size) : 'Ready'} · Uploaded to Atelier Media Vault
                        </span>
                      </div>
                      <button
                        type="button"
                        className={styles.removeMediaBtn}
                        onClick={() => {
                          setLgAddImage('');
                          setLgUploadedAddFile(null);
                        }}
                      >
                        ✕ Remove Photo
                      </button>
                    </div>
                  ) : (
                    <div
                      className={`${styles.uploadDropzone} ${lgIsDraggingAdd ? styles.dropzoneHover : ''}`}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setLgIsDraggingAdd(true);
                      }}
                      onDragLeave={() => setLgIsDraggingAdd(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setLgIsDraggingAdd(false);
                        handleLgAddImageUpload(e.dataTransfer.files);
                      }}
                      onClick={() => lgAddImageInputRef.current?.click()}
                    >
                      <input
                        ref={lgAddImageInputRef}
                        type="file"
                        accept="image/*"
                        className={styles.uploadInputHidden}
                        onChange={(e) => handleLgAddImageUpload(e.target.files)}
                      />
                      <div className={styles.dropzoneIcon}>
                        {lgIsUploadingImage ? (
                          <div className={styles.uploadSpinner} />
                        ) : (
                          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                            <polyline points="17 8 12 3 7 8" />
                            <line x1="12" y1="3" x2="12" y2="15" />
                          </svg>
                        )}
                      </div>
                      <div className={styles.dropzoneTitle}>
                        {lgIsUploadingImage ? 'Uploading image to atelier media vault...' : 'Click to Upload Ring Photo or Drag & Drop'}
                      </div>
                      <div className={styles.dropzoneSub}>
                        Supports High-Res JPG, PNG, WEBP, AVIF from your computer or phone
                      </div>
                    </div>
                  )}

                  <div className={styles.uploadedPickerActions}>
                    <button
                      type="button"
                      className={styles.uploadedPickerToggle}
                      onClick={() => setShowLgUploadedPicker((prev) => !prev)}
                    >
                      <span>🖼️</span>
                      <span>
                        {showLgUploadedPicker
                          ? 'Hide Uploaded Images'
                          : `Select from Uploaded Images (${uploadedAtelierImages.length})`}
                      </span>
                    </button>
                  </div>

                  {showLgUploadedPicker &&
                    renderUploadedImagePicker(
                      lgAddImage,
                      (url) => {
                        setLgAddImage(url);
                        setLgUploadedAddFile({ url, name: 'Selected from Atelier Vault', size: 0 });
                      },
                      () => setShowLgUploadedPicker(false)
                    )}
                </div>

                {/* Description */}
                <div className={styles.inputGroup}>
                  <label className={styles.formLabel}>Short Description</label>
                  <textarea
                    className={styles.formInput}
                    rows={2}
                    placeholder="Handcrafted with certified conflict-free lab-grown diamonds..."
                    value={lgAddDescription}
                    onChange={(e) => setLgAddDescription(e.target.value)}
                    style={{ resize: 'vertical', minHeight: 60 }}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                  <button type="submit" className={styles.submitBtn} disabled={lgSaving}>
                    {lgSaving ? 'Publishing…' : '✦ Publish to Lab Grown Collection'}
                  </button>
                </div>
              </form>
            </div>

            {/* LAB GROWN RING CATALOG */}
            <div className={styles.formCard}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                <h3 className={styles.formTitle} style={{ fontSize: '1.05rem', margin: 0 }}>
                  Manage Collection ({labGrownRings.length} rings)
                </h3>
                <input
                  type="text"
                  className={styles.formInput}
                  placeholder="🔍 Search rings…"
                  value={lgSearchQuery}
                  onChange={(e) => setLgSearchQuery(e.target.value)}
                  style={{ width: 240, padding: '8px 12px', fontSize: '0.82rem' }}
                />
              </div>

              {labGrownRings.filter(r =>
                !lgSearchQuery.trim() ||
                r.name.toLowerCase().includes(lgSearchQuery.toLowerCase()) ||
                (r.specs || '').toLowerCase().includes(lgSearchQuery.toLowerCase())
              ).map((ring) => (
                <div
                  key={ring.id}
                  style={{
                    display: 'flex',
                    gap: '1rem',
                    alignItems: 'flex-start',
                    padding: '1rem',
                    borderRadius: 10,
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid #242320',
                    marginBottom: '0.75rem',
                    flexWrap: 'wrap',
                  }}
                >
                  {/* Thumbnail */}
                  <div style={{ flexShrink: 0 }}>
                    <img
                      src={ring.image}
                      alt={ring.name}
                      style={{ width: 72, height: 72, objectFit: 'cover', borderRadius: 8, border: '1px solid #2c2b26' }}
                    />
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem', color: '#f7f6f2', marginBottom: '0.2rem', lineClamp: 2 }}>
                      {ring.name}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#9e9d96', marginBottom: '0.3rem' }}>{ring.specs}</div>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.78rem', color: '#d7bc85', fontWeight: 600 }}>{ring.priceUsd}</span>
                      {ring.comparePriceUsd && (
                        <span style={{ fontSize: '0.72rem', color: '#6b6960', textDecoration: 'line-through' }}>{ring.comparePriceUsd}</span>
                      )}
                      <span style={{
                        fontSize: '0.68rem',
                        padding: '2px 7px',
                        borderRadius: 99,
                        background: ring.tag === 'top-trending' ? 'rgba(167,139,250,0.15)' : 'rgba(52,211,153,0.12)',
                        color: ring.tag === 'top-trending' ? '#a78bfa' : '#34d399',
                        border: `1px solid ${ring.tag === 'top-trending' ? 'rgba(167,139,250,0.3)' : 'rgba(52,211,153,0.25)'}`,
                        fontWeight: 600,
                        letterSpacing: '0.06em'
                      }}>
                        {ring.tag === 'top-trending' ? 'TOP TRENDING' : 'NEW ARRIVAL'}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className={styles.trendyCardActions}>
                    <button
                      type="button"
                      onClick={() => openLgEdit(ring)}
                      className={styles.trendyEditBtn}
                      title="Edit this lab-grown ring"
                    >
                      <span>✎</span> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleLgDelete(ring.id)}
                      className={styles.trendyDeleteBtn}
                      title="Delete this lab-grown ring"
                    >
                      <span>🗑</span> Delete
                    </button>
                  </div>
                </div>
              ))}

              {labGrownRings.filter(r =>
                !lgSearchQuery.trim() ||
                r.name.toLowerCase().includes(lgSearchQuery.toLowerCase()) ||
                (r.specs || '').toLowerCase().includes(lgSearchQuery.toLowerCase())
              ).length === 0 && (
                  <p style={{ color: '#6b6960', fontSize: '0.85rem', textAlign: 'center', padding: '2rem 0' }}>
                    No rings found. Add your first lab grown ring above.
                  </p>
                )}
            </div>

            {/* EDIT LAB GROWN RING MODAL */}
            {lgEditingRing && (
              <div className={styles.slideModalOverlay} onClick={() => setLgEditingRing(null)}>
                <div className={styles.slideModalCard} onClick={(e) => e.stopPropagation()} style={{ maxWidth: 700 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                    <h3 style={{ fontFamily: 'var(--font-serif, serif)', fontSize: '1.3rem', color: '#f7f6f2', margin: 0 }}>
                      Edit Lab Grown Ring
                    </h3>
                    <button type="button" onClick={() => setLgEditingRing(null)} style={{ background: 'none', border: 'none', color: '#b6b0a4', fontSize: '1.4rem', cursor: 'pointer' }}>✕</button>
                  </div>

                  <form onSubmit={handleLgSaveEdit}>
                    {/* Name & Tag */}
                    <div className={styles.formRow} style={{ marginBottom: '0.85rem' }}>
                      <div className={styles.inputGroup} style={{ flex: 2 }}>
                        <label className={styles.inputLabel}>Ring Name *</label>
                        <input type="text" className={styles.inputField} value={lgEditName} onChange={(e) => setLgEditName(e.target.value)} required />
                      </div>
                      <div className={styles.inputGroup}>
                        <label className={styles.inputLabel}>Tab Tag</label>
                        <select className={styles.inputField} value={lgEditTag} onChange={(e) => setLgEditTag(e.target.value)}>
                          <option value="new-arrival">New Arrival</option>
                          <option value="top-trending">Top Trending</option>
                        </select>
                      </div>
                      <div className={styles.inputGroup}>
                        <label className={styles.inputLabel}>Badge</label>
                        <input type="text" className={styles.inputField} value={lgEditBadge} onChange={(e) => setLgEditBadge(e.target.value)} />
                      </div>
                    </div>

                    {/* Specs */}
                    <div className={styles.formRow} style={{ marginBottom: '0.85rem' }}>
                      <div className={styles.inputGroup} style={{ flex: 2 }}>
                        <label className={styles.inputLabel}>Specs</label>
                        <input type="text" className={styles.inputField} value={lgEditSpecs} onChange={(e) => setLgEditSpecs(e.target.value)} />
                      </div>
                      <div className={styles.inputGroup}>
                        <label className={styles.inputLabel}>Discount Code</label>
                        <input type="text" className={styles.inputField} value={lgEditDiscountCode} onChange={(e) => setLgEditDiscountCode(e.target.value)} />
                      </div>
                    </div>

                    {/* Pricing */}
                    <div className={styles.formRow} style={{ marginBottom: '0.85rem' }}>
                      <div className={styles.inputGroup}>
                        <label className={styles.inputLabel}>Price USD</label>
                        <input type="text" className={styles.inputField} value={lgEditPriceUsd} onChange={(e) => setLgEditPriceUsd(e.target.value)} />
                      </div>
                      <div className={styles.inputGroup}>
                        <label className={styles.inputLabel}>Compare Price USD</label>
                        <input type="text" className={styles.inputField} value={lgEditComparePriceUsd} onChange={(e) => setLgEditComparePriceUsd(e.target.value)} />
                      </div>
                      <div className={styles.inputGroup}>
                        <label className={styles.inputLabel}>Price INR</label>
                        <input type="text" className={styles.inputField} value={lgEditPriceInr} onChange={(e) => setLgEditPriceInr(e.target.value)} />
                      </div>
                    </div>

                    {/* Ring Photo Upload from Device (NOT URL) */}
                    <div className={styles.inputGroup} style={{ marginBottom: '1rem' }}>
                      <label className={styles.inputLabel}>Ring Photo * (Uploaded from Device)</label>

                      {lgEditImage ? (
                        <div className={styles.uploadedPreviewCard}>
                          <div className={styles.uploadedThumbWrapper}>
                            <img src={lgEditImage} alt="Ring Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          </div>
                          <div className={styles.uploadedInfo}>
                            <span className={styles.uploadedName}>{lgEditName || 'Current Ring Photo'}</span>
                            <span className={styles.uploadedMeta}>Active Photo · Click below to replace from your computer or phone</span>
                          </div>
                          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              className={styles.secondaryButton}
                              onClick={() => lgEditImageInputRef.current?.click()}
                              disabled={lgIsUploadingEditImage}
                              style={{ padding: '8px 14px', fontSize: '0.74rem' }}
                            >
                              {lgIsUploadingEditImage ? 'Uploading…' : '↑ Replace Photo'}
                            </button>
                            <button
                              type="button"
                              className={styles.removeMediaBtn}
                              onClick={() => setLgEditImage('')}
                            >
                              ✕ Remove
                            </button>
                          </div>
                        </div>
                      ) : null}

                      <input
                        ref={lgEditImageInputRef}
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={(e) => handleLgEditImageUpload(e.target.files)}
                      />

                      {!lgEditImage && (
                        <div
                          className={`${styles.uploadDropzone} ${lgIsDraggingEdit ? styles.dropzoneHover : ''}`}
                          onDragOver={(e) => { e.preventDefault(); setLgIsDraggingEdit(true); }}
                          onDragLeave={() => setLgIsDraggingEdit(false)}
                          onDrop={(e) => {
                            e.preventDefault();
                            setLgIsDraggingEdit(false);
                            handleLgEditImageUpload(e.dataTransfer.files);
                          }}
                          onClick={() => lgEditImageInputRef.current?.click()}
                        >
                          <div className={styles.dropzoneIcon}>
                            {lgIsUploadingEditImage ? (
                              <div className={styles.uploadSpinner} />
                            ) : (
                              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                <polyline points="17 8 12 3 7 8" />
                                <line x1="12" y1="3" x2="12" y2="15" />
                              </svg>
                            )}
                          </div>
                          <div className={styles.dropzoneTitle}>
                            {lgIsUploadingEditImage ? 'Uploading image...' : 'Click to Upload Ring Photo or Drag & Drop'}
                          </div>
                          <div className={styles.dropzoneSub}>
                            Supports High-Res JPG, PNG, WEBP, AVIF directly from your device
                          </div>
                        </div>
                      )}

                      <div className={styles.uploadedPickerActions}>
                        <button
                          type="button"
                          className={styles.uploadedPickerToggle}
                          onClick={() => setShowLgEditUploadedPicker((prev) => !prev)}
                        >
                          <span>🖼️</span>
                          <span>
                            {showLgEditUploadedPicker
                              ? 'Hide Uploaded Images'
                              : `Select from Uploaded Images (${uploadedAtelierImages.length})`}
                          </span>
                        </button>
                      </div>

                      {showLgEditUploadedPicker &&
                        renderUploadedImagePicker(
                          lgEditImage,
                          (url) => setLgEditImage(url),
                          () => setShowLgEditUploadedPicker(false)
                        )}
                    </div>

                    {/* Description */}
                    <div className={styles.inputGroup} style={{ marginBottom: '1rem' }}>
                      <label className={styles.inputLabel}>Description</label>
                      <textarea
                        className={styles.inputField}
                        rows={3}
                        value={lgEditDescription}
                        onChange={(e) => setLgEditDescription(e.target.value)}
                        style={{ resize: 'vertical' }}
                      />
                    </div>

                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                      <button type="submit" className={styles.submitBtn} style={{ flex: 1 }} disabled={lgSaving}>
                        {lgSaving ? 'Saving…' : '✓ Save Changes & Sync'}
                      </button>
                      <button type="button" onClick={() => setLgEditingRing(null)} className={styles.secondaryButton} style={{ padding: '10px 20px' }}>
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB: MOISSANITE TRENDY RINGS COLLECTION MANAGEMENT */}
        {activeTab === 'moissanite' && (
          <div>
            {/* Header Row */}
            <div className={styles.formCard} style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <h2 className={styles.formTitle} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span>✨</span> Moissanite Trendy Rings Collection
                  </h2>
                  <p className={styles.formSubtitle}>
                    Add, edit, or remove rings from the <strong>Moissanite Trendy Rings</strong> section shown on the homepage. All changes sync live to Upstash Redis.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <Link
                    href="/"
                    target="_blank"
                    className={styles.secondaryButton}
                    style={{ fontSize: '0.74rem', padding: '8px 16px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.35rem', borderColor: '#d7bc85', color: '#d7bc85' }}
                  >
                    <span>↗</span> View on Home
                  </Link>
                  <button
                    type="button"
                    onClick={handleMoiReset}
                    className={styles.secondaryButton}
                    style={{ fontSize: '0.74rem', padding: '8px 16px', background: 'rgba(255,255,255,0.05)', color: '#b6b0a4' }}
                  >
                    ↺ Reset to Defaults
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoiSaveToRedis(moissaniteRings)}
                    className={styles.submitBtn}
                    disabled={moiSaving}
                    style={{ fontSize: '0.74rem', padding: '8px 20px' }}
                  >
                    {moiSaving ? 'Syncing…' : '↑ Sync to Redis'}
                  </button>
                </div>
              </div>

              {/* Stats Bar */}
              <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1rem', flexWrap: 'wrap' }}>
                <div style={{ fontSize: '0.8rem', color: '#9e9d96' }}>
                  Total: <strong style={{ color: '#d7bc85' }}>{moissaniteRings.length}</strong> rings
                </div>
                <div style={{ fontSize: '0.8rem', color: '#9e9d96' }}>
                  Top Trending: <strong style={{ color: '#a78bfa' }}>{moissaniteRings.filter(r => r.tag === 'top-trending').length}</strong>
                </div>
                <div style={{ fontSize: '0.8rem', color: '#9e9d96' }}>
                  New Arrivals: <strong style={{ color: '#34d399' }}>{moissaniteRings.filter(r => r.tag === 'new-arrival').length}</strong>
                </div>
              </div>
            </div>

            {/* SELECT UPLOADED CATALOG ITEMS TO SHOW IN MOISSANITE COLLECTION */}
            {renderCatalogItemSelector('moissanite', moissaniteRings, moiCatalogSearch, setMoiCatalogSearch, moiCatalogTag, setMoiCatalogTag)}

            {/* ADD NEW MOISSANITE RING FORM */}
            <div className={styles.formCard} style={{ marginBottom: '1.5rem' }}>
              <h3 className={styles.formTitle} style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>
                + Add New Moissanite Ring
              </h3>
              <form onSubmit={handleMoiAddRing} className={styles.gridForm}>
                {/* Name */}
                <div className={styles.formRow}>
                  <div className={styles.formField} style={{ flex: 2 }}>
                    <label className={styles.formLabel}>Ring Name *</label>
                    <input
                      type="text"
                      className={styles.formInput}
                      placeholder="e.g. Classic Round Cut Moissanite Solitaire Ring"
                      value={moiAddName}
                      onChange={(e) => setMoiAddName(e.target.value)}
                      required
                    />
                  </div>
                  <div className={styles.formField}>
                    <label className={styles.formLabel}>Category Tag</label>
                    <select
                      className={styles.formInput}
                      value={moiAddTag}
                      onChange={(e) => {
                        setMoiAddTag(e.target.value);
                        setMoiAddBadge(e.target.value === 'top-trending' ? 'Top Trending' : 'New Arrival');
                      }}
                    >
                      <option value="top-trending">Top Trending</option>
                      <option value="new-arrival">New Arrival</option>
                    </select>
                  </div>
                  <div className={styles.formField}>
                    <label className={styles.formLabel}>Badge Text</label>
                    <input
                      type="text"
                      className={styles.formInput}
                      value={moiAddBadge}
                      onChange={(e) => setMoiAddBadge(e.target.value)}
                    />
                  </div>
                </div>

                {/* Specs & Discount */}
                <div className={styles.formRow}>
                  <div className={styles.formField} style={{ flex: 2 }}>
                    <label className={styles.formLabel}>Specifications</label>
                    <input
                      type="text"
                      className={styles.formInput}
                      placeholder="e.g. 18K White Gold · 2.50 Ct · VVS+"
                      value={moiAddSpecs}
                      onChange={(e) => setMoiAddSpecs(e.target.value)}
                    />
                  </div>
                  <div className={styles.formField}>
                    <label className={styles.formLabel}>Discount Code</label>
                    <input
                      type="text"
                      className={styles.formInput}
                      placeholder="e.g. SAVE15"
                      value={moiAddDiscountCode}
                      onChange={(e) => setMoiAddDiscountCode(e.target.value)}
                    />
                  </div>
                </div>

                {/* Pricing */}
                <div className={styles.formRow}>
                  <div className={styles.formField}>
                    <label className={styles.formLabel}>Price USD ($) *</label>
                    <input
                      type="text"
                      className={styles.formInput}
                      placeholder="e.g. 890"
                      value={moiAddPriceUsd}
                      onChange={(e) => setMoiAddPriceUsd(e.target.value)}
                      required
                    />
                  </div>
                  <div className={styles.formField}>
                    <label className={styles.formLabel}>Compare Price USD</label>
                    <input
                      type="text"
                      className={styles.formInput}
                      placeholder="e.g. 1290"
                      value={moiAddComparePriceUsd}
                      onChange={(e) => setMoiAddComparePriceUsd(e.target.value)}
                    />
                  </div>
                  <div className={styles.formField}>
                    <label className={styles.formLabel}>Price INR (₹)</label>
                    <input
                      type="text"
                      className={styles.formInput}
                      placeholder="e.g. 74,000"
                      value={moiAddPriceInr}
                      onChange={(e) => setMoiAddPriceInr(e.target.value)}
                    />
                  </div>
                </div>

                {/* Primary Ring Photo Upload from Device (NOT URL) */}
                <div className={styles.formField} style={{ marginBottom: '1.25rem' }}>
                  <label className={styles.formLabel}>
                    Primary Product Photo * (Uploaded from your device)
                  </label>

                  {moiAddImage ? (
                    <div className={styles.uploadedPreviewCard}>
                      <div className={styles.uploadedThumbWrapper}>
                        <img src={moiAddImage} alt="Uploaded Ring" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </div>
                      <div className={styles.uploadedInfo}>
                        <span className={styles.uploadedName}>{moiUploadedAddFile?.name || 'Moissanite Ring Photo'}</span>
                        <span className={styles.uploadedMeta}>
                          {moiUploadedAddFile?.size ? formatBytes(moiUploadedAddFile.size) : 'Ready'} · Uploaded to Atelier Media Vault
                        </span>
                      </div>
                      <button
                        type="button"
                        className={styles.removeMediaBtn}
                        onClick={() => {
                          setMoiAddImage('');
                          setMoiUploadedAddFile(null);
                        }}
                      >
                        ✕ Remove Photo
                      </button>
                    </div>
                  ) : (
                    <div
                      className={`${styles.uploadDropzone} ${moiIsDraggingAdd ? styles.dropzoneHover : ''}`}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setMoiIsDraggingAdd(true);
                      }}
                      onDragLeave={() => setMoiIsDraggingAdd(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setMoiIsDraggingAdd(false);
                        handleMoiAddImageUpload(e.dataTransfer.files);
                      }}
                      onClick={() => moiAddImageInputRef.current?.click()}
                    >
                      <input
                        ref={moiAddImageInputRef}
                        type="file"
                        accept="image/*"
                        className={styles.uploadInputHidden}
                        onChange={(e) => handleMoiAddImageUpload(e.target.files)}
                      />
                      <div className={styles.dropzoneIcon}>
                        {moiIsUploadingImage ? (
                          <div className={styles.uploadSpinner} />
                        ) : (
                          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                            <polyline points="17 8 12 3 7 8" />
                            <line x1="12" y1="3" x2="12" y2="15" />
                          </svg>
                        )}
                      </div>
                      <div className={styles.dropzoneTitle}>
                        {moiIsUploadingImage ? 'Uploading image to atelier media vault...' : 'Click to Upload Ring Photo or Drag & Drop'}
                      </div>
                      <div className={styles.dropzoneSub}>
                        Supports High-Res JPG, PNG, WEBP, AVIF from your computer or phone
                      </div>
                    </div>
                  )}

                  <div className={styles.uploadedPickerActions}>
                    <button
                      type="button"
                      className={styles.uploadedPickerToggle}
                      onClick={() => setShowMoiUploadedPicker((prev) => !prev)}
                    >
                      <span>🖼️</span>
                      <span>
                        {showMoiUploadedPicker
                          ? 'Hide Uploaded Images'
                          : `Select from Uploaded Images (${uploadedAtelierImages.length})`}
                      </span>
                    </button>
                  </div>

                  {showMoiUploadedPicker &&
                    renderUploadedImagePicker(
                      moiAddImage,
                      (url) => {
                        setMoiAddImage(url);
                        setMoiUploadedAddFile({ url, name: 'Selected from Atelier Vault', size: 0 });
                      },
                      () => setShowMoiUploadedPicker(false)
                    )}
                </div>

                {/* Description */}
                <div className={styles.formField}>
                  <label className={styles.formLabel}>Description</label>
                  <textarea
                    className={styles.formInput}
                    rows={2}
                    placeholder="Short description highlighting the fire and cut of the Moissanite gemstone…"
                    value={moiAddDescription}
                    onChange={(e) => setMoiAddDescription(e.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  className={styles.submitBtn}
                  disabled={moiSaving}
                  style={{ alignSelf: 'flex-start', padding: '10px 24px' }}
                >
                  {moiSaving ? 'Adding…' : '+ Add to Moissanite Collection'}
                </button>
              </form>
            </div>

            {/* MOISSANITE RING CATALOG */}
            <div className={styles.formCard}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                <h3 className={styles.formTitle} style={{ fontSize: '1.05rem', margin: 0 }}>
                  Manage Collection ({moissaniteRings.length} rings)
                </h3>
                <input
                  type="text"
                  className={styles.formInput}
                  placeholder="🔍 Search rings…"
                  value={moiSearchQuery}
                  onChange={(e) => setMoiSearchQuery(e.target.value)}
                  style={{ width: 240, padding: '8px 12px', fontSize: '0.82rem' }}
                />
              </div>

              {moissaniteRings.filter(r =>
                !moiSearchQuery.trim() ||
                r.name.toLowerCase().includes(moiSearchQuery.toLowerCase()) ||
                (r.specs || '').toLowerCase().includes(moiSearchQuery.toLowerCase())
              ).map((ring) => (
                <div
                  key={ring.id}
                  style={{
                    display: 'flex',
                    gap: '1rem',
                    alignItems: 'center',
                    padding: '1rem',
                    borderRadius: 10,
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid #242320',
                    marginBottom: '0.75rem',
                    flexWrap: 'wrap',
                  }}
                >
                  {/* Thumbnail */}
                  <div style={{ flexShrink: 0 }}>
                    <img
                      src={ring.image}
                      alt={ring.name}
                      style={{ width: 72, height: 72, objectFit: 'cover', borderRadius: 8, border: '1px solid #2c2b26' }}
                    />
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem', color: '#f7f6f2', marginBottom: '0.2rem', lineClamp: 2 }}>
                      {ring.name}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#9e9d96', marginBottom: '0.3rem' }}>{ring.specs}</div>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.78rem', color: '#d7bc85', fontWeight: 600 }}>{ring.priceUsd}</span>
                      {ring.comparePriceUsd && (
                        <span style={{ fontSize: '0.72rem', color: '#6b6960', textDecoration: 'line-through' }}>{ring.comparePriceUsd}</span>
                      )}
                      <span style={{
                        fontSize: '0.68rem',
                        padding: '2px 7px',
                        borderRadius: 99,
                        background: ring.tag === 'top-trending' ? 'rgba(167,139,250,0.15)' : 'rgba(52,211,153,0.12)',
                        color: ring.tag === 'top-trending' ? '#a78bfa' : '#34d399',
                        border: `1px solid ${ring.tag === 'top-trending' ? 'rgba(167,139,250,0.3)' : 'rgba(52,211,153,0.25)'}`,
                        fontWeight: 600,
                        letterSpacing: '0.06em'
                      }}>
                        {ring.tag === 'top-trending' ? 'TOP TRENDING' : 'NEW ARRIVAL'}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className={styles.trendyCardActions}>
                    <button
                      type="button"
                      onClick={() => openMoiEdit(ring)}
                      className={styles.trendyEditBtn}
                      title="Edit this moissanite ring"
                    >
                      <span>✎</span> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoiDelete(ring.id)}
                      className={styles.trendyDeleteBtn}
                      title="Delete this moissanite ring"
                    >
                      <span>🗑</span> Delete
                    </button>
                  </div>
                </div>
              ))}

              {moissaniteRings.filter(r =>
                !moiSearchQuery.trim() ||
                r.name.toLowerCase().includes(moiSearchQuery.toLowerCase()) ||
                (r.specs || '').toLowerCase().includes(moiSearchQuery.toLowerCase())
              ).length === 0 && (
                  <p style={{ color: '#6b6960', fontSize: '0.85rem', textAlign: 'center', padding: '2rem 0' }}>
                    No rings found. Add your first moissanite ring above.
                  </p>
                )}
            </div>

            {/* EDIT MOISSANITE RING MODAL */}
            {moiEditingRing && (
              <div className={styles.slideModalOverlay} onClick={() => setMoiEditingRing(null)}>
                <div className={styles.slideModalCard} onClick={(e) => e.stopPropagation()} style={{ maxWidth: 700 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                    <h3 style={{ fontFamily: 'var(--font-serif, serif)', fontSize: '1.3rem', color: '#f7f6f2', margin: 0 }}>
                      Edit Moissanite Ring
                    </h3>
                    <button type="button" onClick={() => setMoiEditingRing(null)} style={{ background: 'none', border: 'none', color: '#b6b0a4', fontSize: '1.4rem', cursor: 'pointer' }}>✕</button>
                  </div>

                  <form onSubmit={handleMoiSaveEdit}>
                    {/* Name & Tag */}
                    <div className={styles.formRow} style={{ marginBottom: '0.85rem' }}>
                      <div className={styles.inputGroup} style={{ flex: 2 }}>
                        <label className={styles.inputLabel}>Ring Name *</label>
                        <input type="text" className={styles.inputField} value={moiEditName} onChange={(e) => setMoiEditName(e.target.value)} required />
                      </div>
                      <div className={styles.inputGroup}>
                        <label className={styles.inputLabel}>Tab Tag</label>
                        <select className={styles.inputField} value={moiEditTag} onChange={(e) => setMoiEditTag(e.target.value)}>
                          <option value="top-trending">Top Trending</option>
                          <option value="new-arrival">New Arrival</option>
                        </select>
                      </div>
                      <div className={styles.inputGroup}>
                        <label className={styles.inputLabel}>Badge</label>
                        <input type="text" className={styles.inputField} value={moiEditBadge} onChange={(e) => setMoiEditBadge(e.target.value)} />
                      </div>
                    </div>

                    {/* Specs */}
                    <div className={styles.formRow} style={{ marginBottom: '0.85rem' }}>
                      <div className={styles.inputGroup} style={{ flex: 2 }}>
                        <label className={styles.inputLabel}>Specs</label>
                        <input type="text" className={styles.inputField} value={moiEditSpecs} onChange={(e) => setMoiEditSpecs(e.target.value)} />
                      </div>
                      <div className={styles.inputGroup}>
                        <label className={styles.inputLabel}>Discount Code</label>
                        <input type="text" className={styles.inputField} value={moiEditDiscountCode} onChange={(e) => setMoiEditDiscountCode(e.target.value)} />
                      </div>
                    </div>

                    {/* Pricing */}
                    <div className={styles.formRow} style={{ marginBottom: '0.85rem' }}>
                      <div className={styles.inputGroup}>
                        <label className={styles.inputLabel}>Price USD</label>
                        <input type="text" className={styles.inputField} value={moiEditPriceUsd} onChange={(e) => setMoiEditPriceUsd(e.target.value)} />
                      </div>
                      <div className={styles.inputGroup}>
                        <label className={styles.inputLabel}>Compare Price USD</label>
                        <input type="text" className={styles.inputField} value={moiEditComparePriceUsd} onChange={(e) => setMoiEditComparePriceUsd(e.target.value)} />
                      </div>
                      <div className={styles.inputGroup}>
                        <label className={styles.inputLabel}>Price INR</label>
                        <input type="text" className={styles.inputField} value={moiEditPriceInr} onChange={(e) => setMoiEditPriceInr(e.target.value)} />
                      </div>
                    </div>

                    {/* Ring Photo Upload from Device (NOT URL) */}
                    <div className={styles.inputGroup} style={{ marginBottom: '1rem' }}>
                      <label className={styles.inputLabel}>Ring Photo * (Uploaded from Device)</label>

                      {moiEditImage ? (
                        <div className={styles.uploadedPreviewCard}>
                          <div className={styles.uploadedThumbWrapper}>
                            <img src={moiEditImage} alt="Ring Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          </div>
                          <div className={styles.uploadedInfo}>
                            <span className={styles.uploadedName}>{moiEditName || 'Current Ring Photo'}</span>
                            <span className={styles.uploadedMeta}>Active Photo · Click below to replace from your computer or phone</span>
                          </div>
                          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              className={styles.secondaryButton}
                              onClick={() => moiEditImageInputRef.current?.click()}
                              disabled={moiIsUploadingEditImage}
                              style={{ padding: '8px 14px', fontSize: '0.74rem' }}
                            >
                              {moiIsUploadingEditImage ? 'Uploading…' : '↑ Replace Photo'}
                            </button>
                            <button
                              type="button"
                              className={styles.removeMediaBtn}
                              onClick={() => setMoiEditImage('')}
                            >
                              ✕ Remove
                            </button>
                          </div>
                        </div>
                      ) : null}

                      <input
                        ref={moiEditImageInputRef}
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={(e) => handleMoiEditImageUpload(e.target.files)}
                      />

                      {!moiEditImage && (
                        <div
                          className={`${styles.uploadDropzone} ${moiIsDraggingEdit ? styles.dropzoneHover : ''}`}
                          onDragOver={(e) => { e.preventDefault(); setMoiIsDraggingEdit(true); }}
                          onDragLeave={() => setMoiIsDraggingEdit(false)}
                          onDrop={(e) => {
                            e.preventDefault();
                            setMoiIsDraggingEdit(false);
                            handleMoiEditImageUpload(e.dataTransfer.files);
                          }}
                          onClick={() => moiEditImageInputRef.current?.click()}
                        >
                          <div className={styles.dropzoneIcon}>
                            {moiIsUploadingEditImage ? (
                              <div className={styles.uploadSpinner} />
                            ) : (
                              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                <polyline points="17 8 12 3 7 8" />
                                <line x1="12" y1="3" x2="12" y2="15" />
                              </svg>
                            )}
                          </div>
                          <div className={styles.dropzoneTitle}>
                            {moiIsUploadingEditImage ? 'Uploading image...' : 'Click to Upload Ring Photo or Drag & Drop'}
                          </div>
                          <div className={styles.dropzoneSub}>
                            Supports High-Res JPG, PNG, WEBP, AVIF directly from your device
                          </div>
                        </div>
                      )}

                      <div className={styles.uploadedPickerActions}>
                        <button
                          type="button"
                          className={styles.uploadedPickerToggle}
                          onClick={() => setShowMoiEditUploadedPicker((prev) => !prev)}
                        >
                          <span>🖼️</span>
                          <span>
                            {showMoiEditUploadedPicker
                              ? 'Hide Uploaded Images'
                              : `Select from Uploaded Images (${uploadedAtelierImages.length})`}
                          </span>
                        </button>
                      </div>

                      {showMoiEditUploadedPicker &&
                        renderUploadedImagePicker(
                          moiEditImage,
                          (url) => setMoiEditImage(url),
                          () => setShowMoiEditUploadedPicker(false)
                        )}
                    </div>

                    {/* Description */}
                    <div className={styles.inputGroup} style={{ marginBottom: '1rem' }}>
                      <label className={styles.inputLabel}>Description</label>
                      <textarea
                        className={styles.inputField}
                        rows={3}
                        value={moiEditDescription}
                        onChange={(e) => setMoiEditDescription(e.target.value)}
                        style={{ resize: 'vertical' }}
                      />
                    </div>

                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                      <button type="submit" className={styles.submitBtn} style={{ flex: 1 }} disabled={moiSaving}>
                        {moiSaving ? 'Saving…' : '✓ Save Changes & Sync'}
                      </button>
                      <button type="button" onClick={() => setMoiEditingRing(null)} className={styles.secondaryButton} style={{ padding: '10px 20px' }}>
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}


        {/* TAB 1: ADD NEW RING FORM */}
        {activeTab === 'add' && (
          <div className={styles.formCard}>
            <div className={styles.formHeader}>
              <h2 className={styles.formTitle}>Add New Ring to Collection</h2>
              <p className={styles.formSubtitle}>
                Create and publish a new certified diamond ring design. It will immediately appear under its corresponding diamond shape on the homepage.
              </p>
            </div>

            <form onSubmit={handleAddRing} className={styles.gridForm}>
              {/* Row 1: Diamond Shape & Ring Title */}
              <div className={styles.formRow}>
                <div className={styles.formField}>
                  <label className={styles.formLabel}>Target Diamond Shape *</label>
                  <select
                    className={styles.formSelect}
                    value={ringShape}
                    onChange={(e) => setRingShape(e.target.value)}
                  >
                    {DIAMOND_SHAPES.map((s) => {
                      const count = allRings.filter((r) => r.shape === s.id).length;
                      return (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.subtitle}) — {count} rings currently
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div className={styles.formField}>
                  <label className={styles.formLabel}>Ring Title / Name *</label>
                  <input
                    type="text"
                    className={styles.formInput}
                    placeholder="e.g. The Royal Oval Cathedral Solitaire"
                    value={ringName}
                    onChange={(e) => setRingName(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* Row: Product SKU */}
              <div className={styles.formRow}>
                <div className={styles.formField}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label className={styles.formLabel}>Stock Keeping Unit (SKU) *</label>
                    <span style={{ fontSize: '0.68rem', color: '#55d691', fontWeight: 600, letterSpacing: '0.1em' }}>
                      {isAutoSku ? '⚡ DYNAMIC' : '✎ CUSTOM'}
                    </span>
                  </div>
                  <div className={styles.skuInputRow}>
                    <input
                      type="text"
                      className={styles.formInput}
                      placeholder="e.g. AUR-EMR-18KY-200"
                      value={sku}
                      onChange={(e) => {
                        setSku(e.target.value);
                        setIsAutoSku(false);
                      }}
                      required
                    />
                    <button
                      type="button"
                      className={styles.autoSkuBtn}
                      onClick={() => {
                        setIsAutoSku(true);
                        const gen = generateAutomaticSku({
                          shape: ringShape,
                          metal,
                          carat,
                          name: ringName
                        });
                        setSku(gen);
                      }}
                      title="Regenerate SKU"
                    >
                      Regenerate SKU
                    </button>
                  </div>
                  <span style={{ fontSize: '0.72rem', color: '#8c8980', marginTop: '2px' }}>
                    Standardized SKU dynamically created from Shape, Metal, and Carat.
                  </span>
                </div>
              </div>

              {/* Row 2: Carat & Metal */}
              <div className={styles.formRow}>
                <div className={styles.formField}>
                  <label className={styles.formLabel}>Carat Weight</label>
                  <input
                    type="text"
                    className={styles.formInput}
                    placeholder="e.g. 2.00 Ct"
                    value={carat}
                    onChange={(e) => setCarat(e.target.value)}
                  />
                </div>

                <div className={styles.formField}>
                  <label className={styles.formLabel}>Metal &amp; Karat</label>
                  <select
                    className={styles.formSelect}
                    value={metal}
                    onChange={(e) => setMetal(e.target.value)}
                  >
                    <option value="18K Yellow Gold">18K Yellow Gold</option>
                    <option value="18K White Gold">18K White Gold</option>
                    <option value="18K Rose Gold">18K Rose Gold</option>
                    <option value="14K Yellow Gold">14K Yellow Gold</option>
                    <option value="14K White Gold">14K White Gold</option>
                    <option value="14K Rose Gold">14K Rose Gold</option>
                    <option value="Platinum 950">Platinum 950</option>
                    <option value="925 Sterling Silver">925 Sterling Silver</option>
                    <option value="10K Solid Gold">10K Solid Gold</option>
                    <option value="Two-Tone Gold">Two-Tone (Yellow &amp; White Gold)</option>
                  </select>
                </div>
              </div>

              {/* Row 3: Setting & Prices */}
              <div className={styles.formRow}>
                <div className={styles.formField}>
                  <label className={styles.formLabel}>Setting Style</label>
                  <select
                    className={styles.formSelect}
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

                <div className={styles.formField}>
                  <label className={styles.formLabel}>Price INR &amp; USD</label>
                  <div className={styles.priceDualGrid}>
                    <input
                      type="text"
                      className={styles.formInput}
                      placeholder="₹1,95,000"
                      value={priceInr}
                      onChange={(e) => setPriceInr(e.target.value)}
                    />
                    <input
                      type="text"
                      className={styles.formInput}
                      placeholder="≈ $2,340 USD"
                      value={priceUsd}
                      onChange={(e) => setPriceUsd(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* =========================================
                  MEDIA UPLOAD SECTION (IMAGE & VIDEO)
                  ========================================= */}
              <div className={styles.mediaSection}>
                <div className={styles.mediaSectionHeader}>
                  <h3 className={styles.mediaSectionTitle}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                      <circle cx="9" cy="9" r="2" />
                      <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                    </svg>
                    Luxury Product Media Vault
                  </h3>
                  <span className={styles.mediaBadge}>System Uploads Active</span>
                </div>

                {/* 1. Primary Product Image */}
                <div className={styles.formField}>
                  <label className={styles.formLabel}>
                    Primary Product Photo * (Uploaded from your device)
                  </label>

                  {uploadedPrimary ? (
                    <div className={styles.uploadedPreviewCard}>
                      <div className={styles.uploadedThumbWrapper}>
                        <Image src={uploadedPrimary.url} alt={uploadedPrimary.name} fill style={{ objectFit: 'cover' }} />
                      </div>
                      <div className={styles.uploadedInfo}>
                        <span className={styles.uploadedName}>{uploadedPrimary.name}</span>
                        <span className={styles.uploadedMeta}>
                          {formatBytes(uploadedPrimary.size)} · Uploaded &amp; Ready
                        </span>
                      </div>
                      <button
                        type="button"
                        className={styles.removeMediaBtn}
                        onClick={() => setUploadedPrimary(null)}
                      >
                        ✕ Remove Photo
                      </button>
                    </div>
                  ) : (
                    <div
                      className={`${styles.uploadDropzone} ${isDraggingPrimary ? styles.dropzoneHover : ''}`}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDraggingPrimary(true);
                      }}
                      onDragLeave={() => setIsDraggingPrimary(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setIsDraggingPrimary(false);
                        handlePrimaryFileSelect(e.dataTransfer.files);
                      }}
                      onClick={() => primaryInputRef.current?.click()}
                    >
                      <input
                        ref={primaryInputRef}
                        type="file"
                        accept="image/*"
                        className={styles.uploadInputHidden}
                        onChange={(e) => handlePrimaryFileSelect(e.target.files)}
                      />
                      <div className={styles.dropzoneIcon}>
                        {isUploadingPrimary ? (
                          <div className={styles.uploadSpinner} />
                        ) : (
                          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                            <polyline points="17 8 12 3 7 8" />
                            <line x1="12" y1="3" x2="12" y2="15" />
                          </svg>
                        )}
                      </div>
                      <div className={styles.dropzoneTitle}>
                        {isUploadingPrimary ? 'Uploading image to atelier media vault...' : 'Click to Upload Primary Photo or Drag & Drop'}
                      </div>
                      <div className={styles.dropzoneSub}>
                        Supports High-Res JPG, PNG, WEBP, AVIF from your computer or phone
                      </div>
                    </div>
                  )}

                  {/* Optional Accordion for Presets or External URL */}
                  <div className={styles.presetAccordion} style={{ marginTop: '0.85rem' }}>
                    <button
                      type="button"
                      className={styles.presetAccordionHeader}
                      onClick={() => setShowPresets(!showPresets)}
                    >
                      <span>Or Choose from Atelier Studio Presets &amp; Custom URL</span>
                      <span>{showPresets ? '▲ Hide' : '▼ View Options'}</span>
                    </button>
                    {showPresets && (
                      <div className={styles.presetAccordionBody}>
                        <div className={styles.thumbGrid}>
                          {PRESET_IMAGES.map((img) => (
                            <button
                              key={img.path}
                              type="button"
                              className={`${styles.thumbBtn} ${selectedImage === img.path && !uploadedPrimary && !customImage ? styles.selectedThumb : ''}`}
                              onClick={() => {
                                setSelectedImage(img.path);
                                setUploadedPrimary(null);
                                setCustomImage('');
                              }}
                              title={img.label}
                            >
                              <Image src={img.path} alt={img.label} fill style={{ objectFit: 'cover' }} />
                            </button>
                          ))}
                        </div>
                        <input
                          type="text"
                          className={styles.formInput}
                          style={{ marginTop: '0.75rem' }}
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

                {/* 2. Additional Gallery Photos */}
                <div className={styles.formField}>
                  <label className={styles.formLabel}>
                    Additional Gallery Angles (Side Profile, Hand Wear, Macro Detail)
                  </label>
                  <div
                    className={`${styles.uploadDropzone} ${isDraggingGallery ? styles.dropzoneHover : ''}`}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingGallery(true);
                    }}
                    onDragLeave={() => setIsDraggingGallery(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDraggingGallery(false);
                      handleGalleryFilesSelect(e.dataTransfer.files);
                    }}
                    onClick={() => galleryInputRef.current?.click()}
                    style={{ padding: '1.5rem 1rem' }}
                  >
                    <input
                      ref={galleryInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      className={styles.uploadInputHidden}
                      onChange={(e) => handleGalleryFilesSelect(e.target.files)}
                    />
                    <div className={styles.dropzoneIcon}>
                      {isUploadingGallery ? (
                        <div className={styles.uploadSpinner} />
                      ) : (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                          <path d="M12 8v8" />
                          <path d="M8 12h8" />
                        </svg>
                      )}
                    </div>
                    <div className={styles.dropzoneTitle}>
                      {isUploadingGallery ? 'Uploading gallery photos...' : '+ Upload Additional Gallery Photos'}
                    </div>
                    <div className={styles.dropzoneSub}>
                      Select multiple images at once to build a rich luxury carousel
                    </div>
                  </div>

                  {uploadedGallery.length > 0 && (
                    <div className={styles.galleryGrid}>
                      {uploadedGallery.map((g, idx) => (
                        <div key={idx} className={styles.galleryCard}>
                          <Image src={g.url} alt={g.name} fill style={{ objectFit: 'cover' }} />
                          <span className={styles.galleryIndexBadge}>Angle {idx + 1}</span>
                          <button
                            type="button"
                            className={styles.removeGalleryBtn}
                            onClick={() => setUploadedGallery((prev) => prev.filter((_, i) => i !== idx))}
                            title="Remove photo"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  <span style={{ fontSize: '0.72rem', color: '#8c8980', marginTop: '0.4rem', display: 'block' }}>
                    Note: If no gallery photos are uploaded, only the primary photo will be shown. No placeholder images will be forced.
                  </span>
                </div>
              </div>

              {/* Description & Craftsmanship Details */}
              <div className={styles.formRow}>
                <div className={styles.formField}>
                  <label className={styles.formLabel}>Short Description</label>
                  <textarea
                    className={styles.formTextarea}
                    placeholder="A delicate elongated oval center diamond held in yellow gold claw prongs..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>

                <div className={styles.formField}>
                  <label className={styles.formLabel}>Craftsmanship Details</label>
                  <textarea
                    className={styles.formTextarea}
                    placeholder="Hand-sculpted in solid 18K gold. Hallmarked and certified..."
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                  />
                </div>
              </div>

              <button type="submit" className={styles.submitBtn}>
                + Publish Ring to Live Catalog
              </button>
            </form>
          </div>
        )}

        {/* TAB 2: MANAGE CATALOG */}
        {activeTab === 'catalog' && (
          <div>
            {/* Filter and Search Controls */}
            <div className={styles.catalogControls}>
              <div className={styles.searchBox}>
                <input
                  type="text"
                  className={styles.formInput}
                  placeholder="Search rings by name or metal..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span style={{ fontSize: '0.75rem', color: '#8c8980', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                  Filter by Shape:
                </span>
                <select
                  className={styles.formSelect}
                  style={{ width: 'auto', minWidth: '220px' }}
                  value={filterShape}
                  onChange={(e) => setFilterShape(e.target.value)}
                >
                  <option value="all">All Shapes ({allRings.length})</option>
                  {DIAMOND_SHAPES.map((s) => {
                    const count = allRings.filter((r) => r.shape === s.id).length;
                    return (
                      <option key={s.id} value={s.id}>
                        {s.name} ({count} rings)
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            {/* Rings Grid */}
            {filteredRings.length > 0 ? (
              <div className={styles.catalogGrid}>
                {filteredRings.map((ring) => {
                  const photosCount = ring.images?.length || 1;
                  return (
                    <div key={ring.id} className={styles.catalogCard}>
                      <div className={styles.cardImageWrapper}>
                        <Image src={ring.image} alt={ring.name} fill style={{ objectFit: 'cover' }} />
                        <span className={styles.cardShapeBadge}>{ring.shape}</span>

                        {/* Media Badges */}
                        <div className={styles.cardMediaBadges}>
                          <span className={styles.cardPhotosTag}>
                            📸 {photosCount} {photosCount === 1 ? 'Photo' : 'Photos'}
                          </span>
                        </div>

                        <button
                          type="button"
                          className={styles.cardDeleteBtn}
                          onClick={() => handleDeleteRing(ring.id)}
                          title="Delete ring from catalog"
                        >
                          ✕
                        </button>
                      </div>

                      <div className={styles.cardBody}>
                        <span className={styles.cardSkuBadge}>
                          SKU: {ring.sku || generateAutomaticSku({ shape: ring.shape, metal: ring.metal, carat: ring.carat, baseSku: ring.id })}
                        </span>
                        <span className={styles.cardSpecs}>{ring.specs}</span>
                        <h3 className={styles.cardTitle}>{ring.name}</h3>
                        <p className={styles.cardDesc}>{ring.description}</p>

                        <div className={styles.cardFooter}>
                          <div>
                            <div className={styles.cardPrice}>{ring.priceInr}</div>
                            <div className={styles.cardPriceUsd}>{ring.priceUsd}</div>
                          </div>
                        </div>

                        {/* Edit Action Row */}
                        <div className={styles.cardActionRow}>
                          <button
                            type="button"
                            className={styles.cardEditBtn}
                            onClick={() => openEditModal(ring)}
                          >
                            ✎ Edit Media &amp; Details
                          </button>
                          <button
                            type="button"
                            className={styles.cardDeleteActionBtn}
                            onClick={() => handleDeleteRing(ring.id)}
                            title="Delete ring"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '4rem 2rem', color: '#8c8980' }}>
                No rings match your search criteria.
              </div>
            )}

            {/* Reset Defaults */}
            <div style={{ marginTop: '3rem' }}>
              <button type="button" className={styles.resetCatalogBtn} onClick={handleResetDefaults} style={{ background: 'transparent', borderColor: '#b83232', color: '#e06c6c' }}>
                Clear Entire Shape Rings Catalog
              </button>
            </div>
          </div>
        )}

        {/* =========================================
            EDIT RING MODAL (MEDIA & SPECS)
            ========================================= */}
        {editingRing && (
          <div className={styles.editBackdrop} onClick={() => setEditingRing(null)}>
            <div className={styles.editModal} onClick={(e) => e.stopPropagation()}>
              <div className={styles.formHeader} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h2 className={styles.formTitle}>Edit Ring &amp; Update Media</h2>
                  <p className={styles.formSubtitle}>
                    Upload new photography and manage gallery angles directly from your device.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingRing(null)}
                  style={{
                    background: 'none',
                    border: '1px solid rgba(255,255,255,0.2)',
                    color: '#fff',
                    borderRadius: '50%',
                    width: '32px',
                    height: '32px',
                    cursor: 'pointer'
                  }}
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSaveEdit} className={styles.gridForm} style={{ marginTop: '1.25rem' }}>
                <div className={styles.formRow}>
                  <div className={styles.formField}>
                    <label className={styles.formLabel}>Diamond Shape</label>
                    <select
                      className={styles.formSelect}
                      value={editShape}
                      onChange={(e) => setEditShape(e.target.value)}
                    >
                      {DIAMOND_SHAPES.map((s) => (
                        <option key={s.id} value={s.id}>{s.name} ({s.subtitle})</option>
                      ))}
                    </select>
                  </div>

                  <div className={styles.formField}>
                    <label className={styles.formLabel}>Ring Title</label>
                    <input
                      type="text"
                      className={styles.formInput}
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className={styles.formRow}>
                  <div className={styles.formField}>
                    <label className={styles.formLabel}>SKU</label>
                    <input
                      type="text"
                      className={styles.formInput}
                      value={editSku}
                      onChange={(e) => setEditSku(e.target.value)}
                    />
                  </div>
                  <div className={styles.formField}>
                    <label className={styles.formLabel}>Carat</label>
                    <input
                      type="text"
                      className={styles.formInput}
                      value={editCarat}
                      onChange={(e) => setEditCarat(e.target.value)}
                    />
                  </div>
                </div>

                <div className={styles.formRow}>
                  <div className={styles.formField}>
                    <label className={styles.formLabel}>Price INR</label>
                    <input
                      type="text"
                      className={styles.formInput}
                      value={editPriceInr}
                      onChange={(e) => setEditPriceInr(e.target.value)}
                    />
                  </div>
                  <div className={styles.formField}>
                    <label className={styles.formLabel}>Price USD</label>
                    <input
                      type="text"
                      className={styles.formInput}
                      value={editPriceUsd}
                      onChange={(e) => setEditPriceUsd(e.target.value)}
                    />
                  </div>
                </div>

                {/* EDIT MEDIA VAULT */}
                <div className={styles.mediaSection}>
                  <h3 className={styles.mediaSectionTitle}>Update Photography</h3>

                  {/* Primary Photo */}
                  <div className={styles.formField}>
                    <label className={styles.formLabel}>Primary Photo</label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                      {editPrimary && (
                        <div className={styles.uploadedThumbWrapper}>
                          <Image src={editPrimary} alt="Primary" fill style={{ objectFit: 'cover' }} />
                        </div>
                      )}
                      <button
                        type="button"
                        className={styles.autoSkuBtn}
                        onClick={() => editPrimaryInputRef.current?.click()}
                      >
                        {isEditUploadingPrimary ? 'Uploading...' : 'Upload New Primary Photo'}
                      </button>
                      <input
                        ref={editPrimaryInputRef}
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          setIsEditUploadingPrimary(true);
                          try {
                            const res = await uploadFileToServer(file);
                            setEditPrimary(res.url);
                          } catch (err) {
                            alert(err.message);
                          } finally {
                            setIsEditUploadingPrimary(false);
                          }
                        }}
                      />
                    </div>
                  </div>

                  {/* Gallery Photos */}
                  <div className={styles.formField}>
                    <label className={styles.formLabel}>Gallery Photos</label>
                    <div className={styles.galleryGrid}>
                      {editGallery.map((img, i) => (
                        <div key={i} className={styles.galleryCard}>
                          <Image src={img} alt={`Gallery ${i}`} fill style={{ objectFit: 'cover' }} />
                          <button
                            type="button"
                            className={styles.removeGalleryBtn}
                            onClick={() => setEditGallery((prev) => prev.filter((_, idx) => idx !== i))}
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                    <button
                      type="button"
                      className={styles.autoSkuBtn}
                      style={{ marginTop: '0.75rem' }}
                      onClick={() => editGalleryInputRef.current?.click()}
                    >
                      {isEditUploadingGallery ? 'Uploading...' : '+ Upload Additional Gallery Angle'}
                    </button>
                    <input
                      ref={editGalleryInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      style={{ display: 'none' }}
                      onChange={async (e) => {
                        const files = e.target.files;
                        if (!files || files.length === 0) return;
                        setIsEditUploadingGallery(true);
                        try {
                          for (const file of Array.from(files)) {
                            const res = await uploadFileToServer(file);
                            setEditGallery((prev) => [...prev, res.url]);
                          }
                        } catch (err) {
                          alert(err.message);
                        } finally {
                          setIsEditUploadingGallery(false);
                        }
                      }}
                    />
                  </div>
                </div>

                <div className={styles.formRow}>
                  <div className={styles.formField}>
                    <label className={styles.formLabel}>Short Description</label>
                    <textarea
                      className={styles.formTextarea}
                      value={editDesc}
                      onChange={(e) => setEditDesc(e.target.value)}
                    />
                  </div>
                  <div className={styles.formField}>
                    <label className={styles.formLabel}>Craftsmanship Details</label>
                    <textarea
                      className={styles.formTextarea}
                      value={editDetails}
                      onChange={(e) => setEditDetails(e.target.value)}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                  <button type="submit" className={styles.submitBtn}>
                    Save Changes &amp; Publish
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingRing(null)}
                    style={{
                      background: 'transparent',
                      border: '1px solid rgba(255,255,255,0.2)',
                      color: '#e5ded1',
                      padding: '0.85rem 1.5rem',
                      borderRadius: '6px',
                      cursor: 'pointer'
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* TAB 3: INVENTORY BY SHAPE */}
        {activeTab === 'shapes' && (
          <div className={styles.inventoryGrid}>
            {DIAMOND_SHAPES.map((shape) => {
              const count = allRings.filter((r) => r.shape === shape.id).length;
              return (
                <div
                  key={shape.id}
                  className={styles.inventoryCard}
                  onClick={() => {
                    setFilterShape(shape.id);
                    setActiveTab('catalog');
                  }}
                  title={`View ${shape.name} rings in catalog`}
                >
                  <div className={styles.inventoryIcon}>
                    <DiamondShapeIcon shape={shape.id} size={40} />
                  </div>
                  <div>
                    <h3 className={styles.inventoryName}>{shape.name}</h3>
                    <div className={styles.inventoryCount}>
                      {count} {count === 1 ? 'Design' : 'Designs'} &rarr;
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 4: CUSTOMER INQUIRIES (FROM UPSTASH REDIS) */}
        {activeTab === 'inquiries' && (
          <div className={styles.formCard}>
            <div className={styles.formHeader} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 className={styles.formTitle}>Client Bespoke &amp; Ring Inquiries</h2>
                <p className={styles.formSubtitle}>
                  Persisted directly to Upstash Redis database list (<code>kozmajewels:inquiries</code>).
                </p>
              </div>
              <button
                type="button"
                className={styles.autoSkuBtn}
                onClick={() => {
                  fetch('/api/inquire')
                    .then((res) => res.json())
                    .then((data) => {
                      if (data.inquiries) setInquiries(data.inquiries);
                    });
                }}
              >
                ↻ Refresh Inquiries
              </button>
            </div>

            {inquiries.length > 0 ? (
              <div className={styles.inquiriesList} style={{ marginTop: '1.5rem' }}>
                {inquiries.map((inq, idx) => (
                  <div key={idx} className={styles.inquiryCard}>
                    <div className={styles.inquiryHeader}>
                      <span className={styles.inquiryRef}>
                        {inq.referenceId || `INQ-${idx + 1}`}
                      </span>
                      <span className={styles.inquiryDate}>
                        {inq.createdAt ? new Date(inq.createdAt).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }) : 'Recent'}
                      </span>
                    </div>

                    <div className={styles.inquiryClientGrid}>
                      <div>
                        <span className={styles.inquiryFieldLabel}>Client Name</span>
                        <div className={styles.inquiryFieldValue}>{inq.name || 'Anonymous Client'}</div>
                      </div>

                      <div>
                        <span className={styles.inquiryFieldLabel}>Email Address</span>
                        <div className={styles.inquiryFieldValue}>
                          <a href={`mailto:${inq.email}`} style={{ color: '#d7bc85', textDecoration: 'none' }}>
                            {inq.email} ↗
                          </a>
                        </div>
                      </div>

                      {inq.phone && (
                        <div>
                          <span className={styles.inquiryFieldLabel}>Telephone / WhatsApp</span>
                          <div className={styles.inquiryFieldValue}>
                            <a href={`tel:${inq.phone}`} style={{ color: '#e5ded1', textDecoration: 'none' }}>
                              {inq.phone}
                            </a>
                          </div>
                        </div>
                      )}

                      {(inq.productName || inq.shape) && (
                        <div>
                          <span className={styles.inquiryFieldLabel}>Interested Item / Shape</span>
                          <div className={styles.inquiryFieldValue}>
                            {inq.productName || inq.shape}
                          </div>
                        </div>
                      )}
                    </div>

                    {inq.message && (
                      <div className={styles.inquiryMessage}>
                        &ldquo;{inq.message}&rdquo;
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '4rem 2rem', color: '#8c8980' }}>
                <p style={{ fontSize: '1.1rem', color: '#c9bea7', marginBottom: '0.5rem' }}>
                  No customer inquiries received yet.
                </p>
                <p style={{ fontSize: '0.82rem' }}>
                  When clients inquire about bespoke rings or diamonds on the storefront, their details will be saved to your Upstash Redis database and listed here.
                </p>
              </div>
            )}
          </div>
        )}

        {/* TAB 5: CLIENT COMMISSIONS & ORDERS (FROM UPSTASH REDIS) */}
        {activeTab === 'orders' && (
          <div className={styles.formCard}>
            <div className={styles.formHeader} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 className={styles.formTitle}>Client Commissions &amp; Placed Orders</h2>
                <p className={styles.formSubtitle}>
                  Real user orders stored in Upstash Redis (<code>kozmajewels:orders</code>). Changing a status updates the database and reflects immediately on the homepage feed.
                </p>
              </div>
              <button
                type="button"
                className={styles.autoSkuBtn}
                onClick={() => {
                  fetch('/api/orders')
                    .then((res) => res.json())
                    .then((data) => {
                      if (data.orders) setOrders(data.orders);
                    });
                }}
              >
                ↻ Refresh Orders
              </button>
            </div>

            {orders.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginTop: '1.5rem' }}>
                {orders.map((ord, idx) => (
                  <div
                    key={ord.orderId || idx}
                    style={{
                      background: '#191a17',
                      border: '1px solid rgba(197, 160, 89, 0.25)',
                      borderRadius: '4px',
                      padding: '1.5rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '1.25rem'
                    }}
                  >
                    {/* Header Row */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <span style={{ fontFamily: 'monospace', color: '#c5a059', background: 'rgba(197, 160, 89, 0.1)', padding: '0.3rem 0.6rem', borderRadius: '3px', fontSize: '0.85rem' }}>
                          {ord.orderId || `AUR-2026-${idx + 1}`}
                        </span>
                        <span style={{ fontSize: '0.8rem', color: '#9e9d96' }}>
                          {ord.createdAt ? new Date(ord.createdAt).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }) : 'Recently Placed'}
                        </span>
                      </div>

                      {/* Status Selector */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <label style={{ fontSize: '0.75rem', color: '#c4c2ba', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                          Status:
                        </label>
                        <select
                          value={ord.status || 'Bespoke Order Placed'}
                          disabled={updatingOrderId === ord.orderId}
                          onChange={(e) => handleUpdateOrderStatus(ord.orderId, e.target.value)}
                          style={{
                            background: '#111210',
                            color: '#d4af37',
                            border: '1px solid rgba(197, 160, 89, 0.4)',
                            padding: '0.4rem 0.75rem',
                            borderRadius: '3px',
                            fontSize: '0.78rem',
                            fontWeight: '600'
                          }}
                        >
                          <option value="Bespoke Order Placed">Bespoke Order Placed</option>
                          <option value="In Atelier Crafting">In Atelier Crafting</option>
                          <option value="Quality Certified">Quality Certified</option>
                          <option value="Dispatched via Armored Courier">Dispatched via Armored Courier</option>
                          <option value="Delivered">Delivered &amp; Completed</option>
                        </select>
                      </div>
                    </div>

                    {/* Order Details Body */}
                    <div className={styles.orderDetailsGrid}>
                      {/* Product Thumbnail */}
                      <div className={styles.orderThumbBox}>
                        <Image
                          src={ord.image || '/images/ring-solitaire.jpg'}
                          alt={ord.productName || 'KOZMAJEWELS Ring'}
                          fill
                          style={{ objectFit: 'cover' }}
                        />
                      </div>

                      {/* Piece Information */}
                      <div>
                        <div style={{ fontSize: '0.7rem', color: '#c5a059', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
                          COMMISSIONED PIECE
                        </div>
                        <h3 style={{ fontSize: '1.15rem', color: '#f7f5f0', fontFamily: 'serif', margin: '0 0 0.5rem 0' }}>
                          {ord.productName}
                        </h3>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.65rem' }}>
                          {ord.metal && <span style={{ fontSize: '0.72rem', background: 'rgba(255,255,255,0.05)', padding: '0.2rem 0.5rem', borderRadius: '2px', color: '#cfcac0' }}>{ord.metal}</span>}
                          {ord.carat && <span style={{ fontSize: '0.72rem', background: 'rgba(255,255,255,0.05)', padding: '0.2rem 0.5rem', borderRadius: '2px', color: '#cfcac0' }}>{ord.carat}</span>}
                          {ord.size && <span style={{ fontSize: '0.72rem', background: 'rgba(255,255,255,0.05)', padding: '0.2rem 0.5rem', borderRadius: '2px', color: '#cfcac0' }}>Size: {ord.size}</span>}
                        </div>
                        {ord.engraving && (
                          <div style={{ fontSize: '0.78rem', color: '#e5c98a', fontStyle: 'italic', background: 'rgba(197, 160, 89, 0.08)', padding: '0.35rem 0.65rem', borderLeft: '2px solid #c5a059', marginBottom: '0.5rem' }}>
                            Inside Inscription: &ldquo;{ord.engraving}&rdquo;
                          </div>
                        )}
                        <div style={{ fontSize: '0.95rem', color: '#f7f5f0', fontWeight: '600' }}>
                          Total: {ord.priceInr || '₹1,95,000'} <span style={{ fontSize: '0.75rem', color: '#888780', fontWeight: 'normal' }}>({ord.priceUsd || ''})</span>
                        </div>
                      </div>

                      {/* Client Delivery & Payment Info */}
                      <div>
                        <div style={{ fontSize: '0.7rem', color: '#c5a059', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
                          CLIENT &amp; DELIVERY ADDRESS
                        </div>
                        <div style={{ fontSize: '0.95rem', color: '#f7f5f0', fontWeight: '500', marginBottom: '0.25rem' }}>
                          {ord.customerName}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: '#9e9d96', marginBottom: '0.2rem' }}>
                          Email: <a href={`mailto:${ord.email}`} style={{ color: '#d4af37', textDecoration: 'none' }}>{ord.email}</a>
                        </div>
                        {ord.phone && (
                          <div style={{ fontSize: '0.8rem', color: '#9e9d96', marginBottom: '0.35rem' }}>
                            Phone: <a href={`tel:${ord.phone}`} style={{ color: '#e5ded1', textDecoration: 'none' }}>{ord.phone}</a>
                          </div>
                        )}
                        <div style={{ fontSize: '0.78rem', color: '#cfcac0', lineHeight: '1.4', background: 'rgba(255,255,255,0.02)', padding: '0.5rem', borderRadius: '3px', border: '1px solid rgba(255,255,255,0.05)' }}>
                          <div>{ord.address || 'Address on file'}</div>
                          <div>{[ord.city, ord.state, ord.pincode, ord.country].filter(Boolean).join(', ')}</div>
                          <div style={{ marginTop: '0.35rem', color: '#c5a059', fontSize: '0.72rem', display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                            <span>Payment Method:</span>
                            <span style={{ color: '#34d399', fontWeight: '600', background: 'rgba(52, 211, 153, 0.1)', padding: '1px 6px', borderRadius: '3px', border: '1px solid rgba(52, 211, 153, 0.25)' }}>
                              💵 {ord.paymentMethod || 'Cash on Delivery (COD)'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '4rem 2rem', color: '#8c8980' }}>
                <p style={{ fontSize: '1.1rem', color: '#c9bea7', marginBottom: '0.5rem' }}>
                  No customer orders recorded yet.
                </p>
                <p style={{ fontSize: '0.82rem' }}>
                  When clients place bespoke orders on the storefront, their orders will be saved directly into Upstash Redis (<code>kozmajewels:orders</code>) and appear here.
                </p>
              </div>
            )}
          </div>
        )}

        {/* TAB 5: CONTACT & ADDRESS MANAGEMENT */}
        {activeTab === 'contact' && (
          <div>
            {/* Header Card */}
            <div className={styles.formCard} style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <h2 className={styles.formTitle} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span>📍</span> Flagship Atelier Contact Details &amp; Studio Address
                  </h2>
                  <p className={styles.formSubtitle}>
                    Manage the official mobile &amp; WhatsApp numbers, atelier salon address, concierge email, visiting hours, and Google Maps pin. Changes are saved directly to Upstash Redis (<code>kozmajewels:contact_info</code>) and immediately update across the storefront Footer and the dedicated Contact Page.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={handleResetContactInfo}
                    className={styles.secondaryButton}
                    disabled={contactSaving}
                    style={{ fontSize: '0.74rem', padding: '8px 16px', background: 'rgba(255, 255, 255, 0.05)', color: '#b6b0a4' }}
                  >
                    ↺ Reset Default Details
                  </button>
                  <Link
                    href="/contact"
                    target="_blank"
                    className={styles.secondaryButton}
                    style={{ fontSize: '0.74rem', padding: '8px 16px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', borderColor: '#d7bc85', color: '#d7bc85' }}
                  >
                    <span>↗</span> View Live Contact Page
                  </Link>
                </div>
              </div>
            </div>

            {/* Form & Live Preview Grid */}
            <div className={styles.contactAdminGrid}>

              {/* Left Column: Edit Form */}
              <div className={styles.formCard}>
                <div className={styles.formHeader} style={{ marginBottom: '1.25rem' }}>
                  <h3 className={styles.formTitle} style={{ fontSize: '1.15rem' }}>
                    Edit Atelier Contact &amp; Location
                  </h3>
                  <p className={styles.formSubtitle}>
                    Provide authentic atelier details to build credibility and ease VIP customer inquiries.
                  </p>
                </div>

                <form onSubmit={handleSaveContactInfo} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  {/* Phone / Mobile */}
                  <div className={styles.inputGroup}>
                    <label className={styles.inputLabel} style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Mobile &amp; WhatsApp Number *</span>
                      <span style={{ fontSize: '0.68rem', color: '#c5a059' }}>Direct Call + WhatsApp Chat</span>
                    </label>
                    <input
                      type="text"
                      className={styles.inputField}
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      placeholder="+91 98765 43210 or +1 (212) 555-0198"
                      required
                    />
                    <span style={{ fontSize: '0.7rem', color: '#8c8980', marginTop: '0.2rem' }}>
                      Clients clicking this in the footer or contact page will automatically trigger dialer calls and open WhatsApp chats.
                    </span>
                  </div>

                  {/* Concierge Email */}
                  <div className={styles.inputGroup}>
                    <label className={styles.inputLabel}>Customer Concierge Email *</label>
                    <input
                      type="email"
                      className={styles.inputField}
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="concierge@kozmajewels.com"
                      required
                    />
                  </div>

                  {/* Full Atelier Address */}
                  <div className={styles.inputGroup}>
                    <label className={styles.inputLabel}>Full Atelier / Studio Address *</label>
                    <textarea
                      className={styles.inputField}
                      rows={3}
                      value={contactAddress}
                      onChange={(e) => setContactAddress(e.target.value)}
                      placeholder="Suite 1400, Crown Pavilion, 724 Fifth Avenue, New York, NY 10019"
                      style={{ resize: 'vertical', lineHeight: '1.5', fontFamily: 'inherit' }}
                      required
                    />
                  </div>

                  {/* City & Region */}
                  <div className={styles.inputGroup}>
                    <label className={styles.inputLabel}>City &amp; Region / Landmark</label>
                    <input
                      type="text"
                      className={styles.inputField}
                      value={contactCity}
                      onChange={(e) => setContactCity(e.target.value)}
                      placeholder="Fifth Avenue, New York, NY 10022"
                    />
                  </div>

                  {/* Visiting Hours */}
                  <div className={styles.inputGroup}>
                    <label className={styles.inputLabel}>Salon Visiting &amp; Consultation Hours</label>
                    <input
                      type="text"
                      className={styles.inputField}
                      value={contactHours}
                      onChange={(e) => setContactHours(e.target.value)}
                      placeholder="Mon – Sat: 10:30 AM – 7:30 PM | Sun: By Private Appointment"
                    />
                  </div>

                  {/* Google Maps Link */}
                  <div className={styles.inputGroup}>
                    <label className={styles.inputLabel}>Google Maps Link (URL)</label>
                    <input
                      type="url"
                      className={styles.inputField}
                      value={contactMapsUrl}
                      onChange={(e) => setContactMapsUrl(e.target.value)}
                      placeholder="https://maps.google.com/?q=..."
                    />
                    <span style={{ fontSize: '0.7rem', color: '#8c8980', marginTop: '0.2rem' }}>
                      Allows visitors to open directions directly in Google Maps or Apple Maps.
                    </span>
                  </div>

                  {/* Official Social Channels & Admin Portal Section */}
                  <div style={{ marginTop: '0.75rem', paddingTop: '1rem', borderTop: '1px solid rgba(215, 188, 133, 0.15)' }}>
                    <div style={{ fontSize: '0.76rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: '#d7bc85', fontWeight: '600', marginBottom: '0.75rem' }}>
                      ✦ Official Social Channels &amp; Atelier Links
                    </div>

                    {/* Instagram URL */}
                    <div className={styles.inputGroup} style={{ marginBottom: '0.9rem' }}>
                      <label className={styles.inputLabel}>Instagram Profile URL</label>
                      <input
                        type="url"
                        className={styles.inputField}
                        value={contactInstagram}
                        onChange={(e) => setContactInstagram(e.target.value)}
                        placeholder="https://instagram.com/kozmajewels"
                      />
                    </div>

                    {/* Facebook URL */}
                    <div className={styles.inputGroup} style={{ marginBottom: '0.9rem' }}>
                      <label className={styles.inputLabel}>Facebook Page URL</label>
                      <input
                        type="url"
                        className={styles.inputField}
                        value={contactFacebook}
                        onChange={(e) => setContactFacebook(e.target.value)}
                        placeholder="https://facebook.com/kozmajewels"
                      />
                    </div>

                    {/* WhatsApp Concierge */}
                    <div className={styles.inputGroup} style={{ marginBottom: '0.9rem' }}>
                      <label className={styles.inputLabel}>WhatsApp Concierge Number / Direct Link</label>
                      <input
                        type="text"
                        className={styles.inputField}
                        value={contactWhatsapp}
                        onChange={(e) => setContactWhatsapp(e.target.value)}
                        placeholder="+91 98765 43210 or https://wa.me/919876543210"
                      />
                    </div>

                    {/* Atelier Admin Login URL */}
                    <div className={styles.inputGroup}>
                      <label className={styles.inputLabel}>Atelier Admin Portal Link</label>
                      <input
                        type="text"
                        className={styles.inputField}
                        value={contactAdminUrl}
                        onChange={(e) => setContactAdminUrl(e.target.value)}
                        placeholder="/adminchnage or https://kozmajewels.com/adminchnage"
                      />
                    </div>
                  </div>

                  {/* Submit Button */}
                  <div style={{ marginTop: '0.5rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <button
                      type="submit"
                      disabled={contactSaving}
                      className={styles.primaryButton}
                      style={{ flex: 1, padding: '12px 24px', fontSize: '0.85rem' }}
                    >
                      {contactSaving ? 'Saving to Upstash Redis...' : 'Save & Publish Live Contact Details'}
                    </button>
                  </div>
                </form>
              </div>

              {/* Right Column: Live Storefront Preview */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {/* Contact Page Preview Box */}
                <div className={styles.formCard} style={{ background: '#12130f', border: '1px solid rgba(215, 188, 133, 0.3)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', borderBottom: '1px solid rgba(215, 188, 133, 0.15)', paddingBottom: '0.75rem' }}>
                    <div style={{ fontSize: '0.76rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#d7bc85', fontWeight: '600' }}>
                      ✦ Live Contact Page Preview
                    </div>
                    <span style={{ fontSize: '0.68rem', color: '#34d399', background: 'rgba(52, 211, 153, 0.1)', padding: '2px 8px', borderRadius: '10px' }}>
                      Syncs Real-Time
                    </span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {/* Card 1: Direct Telephony */}
                    <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.06)' }}>
                      <div style={{ fontSize: '0.68rem', color: '#c5a059', letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: '0.35rem' }}>
                        TELEPHONE &amp; WHATSAPP
                      </div>
                      <div style={{ fontSize: '1.05rem', color: '#f7f5f0', fontFamily: 'var(--font-serif, serif)', fontWeight: '500', marginBottom: '0.35rem' }}>
                        {contactPhone || '+1 (212) 555-0198'}
                      </div>
                      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                        <a
                          href={`tel:${(contactPhone || '').replace(/\s+/g, '')}`}
                          style={{ fontSize: '0.7rem', color: '#d7bc85', textDecoration: 'none', background: 'rgba(215,188,133,0.1)', padding: '4px 10px', borderRadius: '4px', border: '1px solid rgba(215,188,133,0.2)' }}
                        >
                          📞 Test Call
                        </a>
                        <a
                          href={`https://wa.me/${(contactWhatsapp || contactPhone || '').replace(/[^0-9]/g, '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ fontSize: '0.7rem', color: '#25d366', textDecoration: 'none', background: 'rgba(37,211,102,0.1)', padding: '4px 10px', borderRadius: '4px', border: '1px solid rgba(37,211,102,0.2)' }}
                        >
                          💬 Test WhatsApp
                        </a>
                      </div>
                    </div>

                    {/* Card 2: Concierge Email */}
                    <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.06)' }}>
                      <div style={{ fontSize: '0.68rem', color: '#c5a059', letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: '0.35rem' }}>
                        CONCIERGE INQUIRIES
                      </div>
                      <div style={{ fontSize: '0.92rem', color: '#f7f5f0', marginBottom: '0.2rem' }}>
                        <a href={`mailto:${contactEmail}`} style={{ color: '#d7bc85', textDecoration: 'none' }}>
                          {contactEmail || 'concierge@kozmajewels.com'}
                        </a>
                      </div>
                      <div style={{ fontSize: '0.72rem', color: '#9e9d96' }}>
                        Dedicated bespoke commissions &amp; ring consultations
                      </div>
                    </div>

                    {/* Card 3: Address & Hours */}
                    <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.06)' }}>
                      <div style={{ fontSize: '0.68rem', color: '#c5a059', letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: '0.35rem' }}>
                        FLAGSHIP ATELIER SALON
                      </div>
                      <div style={{ fontSize: '0.85rem', color: '#e5ded1', lineHeight: '1.5', marginBottom: '0.4rem', whiteSpace: 'pre-line' }}>
                        {contactAddress || 'Suite 1400, Crown Pavilion, 724 Fifth Avenue, New York, NY 10019'}
                      </div>
                      {contactCity && (
                        <div style={{ fontSize: '0.75rem', color: '#9e9d96', marginBottom: '0.4rem' }}>
                          📍 {contactCity}
                        </div>
                      )}
                      <div style={{ fontSize: '0.75rem', color: '#c5a059', marginTop: '0.35rem', paddingTop: '0.35rem', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                        🕒 {contactHours || 'Mon – Sat: 10:30 AM – 7:30 PM'}
                      </div>
                    </div>

                    {/* Card 4: Official Atelier Channels */}
                    <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '6px', border: '1px solid rgba(215,188,133,0.2)' }}>
                      <div style={{ fontSize: '0.68rem', color: '#c5a059', letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: '0.35rem' }}>
                        ATELIER SOCIAL &amp; PORTAL CHANNELS
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', marginTop: '0.5rem' }}>
                        <a href={contactInstagram || 'https://instagram.com/'} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.74rem', color: '#d7bc85', textDecoration: 'none', display: 'flex', justifyContent: 'space-between' }}>
                          <span>📸 Instagram ↗</span> <span style={{ color: '#888', fontSize: '0.68rem' }}>{contactInstagram}</span>
                        </a>
                        <a href={contactFacebook || 'https://facebook.com/'} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.74rem', color: '#d7bc85', textDecoration: 'none', display: 'flex', justifyContent: 'space-between' }}>
                          <span>🌐 Facebook ↗</span> <span style={{ color: '#888', fontSize: '0.68rem' }}>{contactFacebook}</span>
                        </a>
                        <a href={`https://wa.me/${(contactWhatsapp || contactPhone || '').replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.74rem', color: '#25d366', textDecoration: 'none', display: 'flex', justifyContent: 'space-between' }}>
                          <span>💬 WhatsApp Concierge ↗</span> <span style={{ color: '#888', fontSize: '0.68rem' }}>{contactWhatsapp}</span>
                        </a>
                        <Link href={contactAdminUrl || '/adminchnage'} style={{ fontSize: '0.74rem', color: '#34d399', textDecoration: 'none', display: 'flex', justifyContent: 'space-between' }}>
                          <span>🔐 Atelier Admin Login</span> <span>{contactAdminUrl || '/adminchnage'}</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer Preview Box */}
                <div className={styles.formCard} style={{ background: '#0e0f0c', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                  <div style={{ fontSize: '0.72rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: '#a39e94', marginBottom: '0.75rem' }}>
                    ✦ Storefront Footer Column Preview
                  </div>
                  <div style={{ background: '#171813', padding: '1.25rem', borderRadius: '6px', border: '1px solid rgba(215,188,133,0.15)' }}>
                    <div style={{ fontSize: '0.75rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#d7bc85', fontWeight: '600', marginBottom: '0.75rem' }}>
                      Atelier &amp; Concierge
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.78rem', color: '#b6b0a4' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ color: '#d7bc85' }}>📞</span>
                        <span style={{ color: '#e5ded1' }}>{contactPhone || '+1 (212) 555-0198'}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ color: '#d7bc85' }}>✉</span>
                        <span style={{ color: '#e5ded1' }}>{contactEmail || 'concierge@kozmajewels.com'}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', marginTop: '0.2rem' }}>
                        <span style={{ color: '#d7bc85' }}>📍</span>
                        <span style={{ color: '#9e9d96', fontSize: '0.74rem', lineHeight: '1.4' }}>
                          {contactAddress || 'Suite 1400, Crown Pavilion, 724 Fifth Avenue, New York'}
                        </span>
                      </div>
                    </div>

                    <div style={{ marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                      <div style={{ fontSize: '0.72rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#d7bc85', fontWeight: '600', marginBottom: '0.4rem' }}>
                        Connect
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.74rem', color: '#b6b0a4' }}>
                        <span>Instagram ↗</span>
                        <span>Facebook ↗</span>
                        <span>WhatsApp Concierge ↗</span>
                        <span>Atelier Admin Login ↗</span>
                      </div>
                    </div>
                  </div>
                </div>

              </div>

            </div>
          </div>
        )}

        {/* TAB 6: RECENT CLIENT COMMISSIONS SHOWCASE MANAGEMENT (CUSTOMIZE & ON/OFF) */}
        {activeTab === 'commissions' && (
          <div>
            {/* Top Master Switch Card */}
            <div className={styles.formCard} style={{ marginBottom: '1.5rem', background: 'radial-gradient(circle at 10% 20%, rgba(27, 46, 46, 0.4) 0%, rgba(20, 21, 17, 0.95) 100%)', borderColor: 'rgba(52, 211, 153, 0.3)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.25rem' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.35rem' }}>
                    <span style={{ fontSize: '1.3rem' }}>🌍</span>
                    <h2 className={styles.formTitle} style={{ margin: 0 }}>
                      Recent Client Commissions Worldwide — Showcase Controls
                    </h2>
                  </div>
                  <p className={styles.formSubtitle} style={{ margin: 0, maxWidth: '780px' }}>
                    Take full control of the live recent commissions feed displayed on the homepage. Customize client stories, ring specifications, dispatch status badges, and toggle the entire section <strong>ON</strong> or <strong>OFF</strong> with real-time Upstash Redis sync.
                  </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                  {/* Master ON/OFF Switch */}
                  <button
                    type="button"
                    onClick={handleToggleShowcaseEnabled}
                    disabled={commSaving}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.65rem',
                      padding: '10px 20px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      border: commissionsConfig.isEnabled ? '1px solid #34d399' : '1px solid #f87171',
                      background: commissionsConfig.isEnabled
                        ? 'linear-gradient(135deg, rgba(52, 211, 153, 0.25), rgba(16, 185, 129, 0.1))'
                        : 'linear-gradient(135deg, rgba(248, 113, 113, 0.25), rgba(239, 68, 68, 0.1))',
                      color: commissionsConfig.isEnabled ? '#34d399' : '#f87171',
                      fontWeight: '700',
                      fontSize: '0.85rem',
                      letterSpacing: '0.08em',
                      boxShadow: commissionsConfig.isEnabled
                        ? '0 0 20px rgba(52, 211, 153, 0.2)'
                        : '0 0 20px rgba(248, 113, 113, 0.2)'
                    }}
                  >
                    <span
                      style={{
                        width: '10px',
                        height: '10px',
                        borderRadius: '50%',
                        backgroundColor: commissionsConfig.isEnabled ? '#34d399' : '#f87171',
                        boxShadow: commissionsConfig.isEnabled ? '0 0 8px #34d399' : '0 0 8px #f87171'
                      }}
                    />
                    <span>{commissionsConfig.isEnabled ? 'SECTION: ACTIVE ON HOMEPAGE' : 'SECTION: HIDDEN ON HOMEPAGE'}</span>
                    <span style={{ fontSize: '0.7rem', opacity: 0.8, textDecoration: 'underline' }}>
                      (Click to {commissionsConfig.isEnabled ? 'Turn OFF' : 'Turn ON'})
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleResetDefaultCommissions}
                    className={styles.secondaryButton}
                    disabled={commSaving}
                    style={{ fontSize: '0.74rem', padding: '10px 16px', background: 'rgba(255, 255, 255, 0.05)', color: '#b6b0a4' }}
                  >
                    ↺ Reset Curated Defaults
                  </button>

                  <a
                    href="/#recent-acquisitions"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.secondaryButton}
                    style={{ fontSize: '0.74rem', padding: '10px 16px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', borderColor: '#d7bc85', color: '#d7bc85' }}
                  >
                    <span>↗</span> View on Homepage
                  </a>
                </div>
              </div>
            </div>

            {/* Section Text & Headlines Customization Card */}
            <div className={styles.formCard} style={{ marginBottom: '1.75rem' }}>
              <div className={styles.formHeader} style={{ marginBottom: '1.25rem' }}>
                <h3 className={styles.formTitle} style={{ fontSize: '1.15rem' }}>
                  Customize Section Headings &amp; Subtitle
                </h3>
                <p className={styles.formSubtitle}>
                  Tailor the editorial eyebrow, main title, and brand guarantee statement displayed above the commission cards.
                </p>
              </div>

              <form onSubmit={handleSaveShowcaseHeaders} className={styles.gridForm}>
                <div className={styles.formRow}>
                  <div className={styles.inputGroup}>
                    <label className={styles.inputLabel}>Eyebrow / Live Tagline</label>
                    <input
                      type="text"
                      className={styles.inputField}
                      value={commEyebrow}
                      onChange={(e) => setCommEyebrow(e.target.value)}
                      placeholder="e.g. LIVE ATELIER FEED · CONFIRMED ACQUISITIONS"
                    />
                  </div>

                  <div className={styles.inputGroup}>
                    <label className={styles.inputLabel}>Section Headline Title</label>
                    <input
                      type="text"
                      className={styles.inputField}
                      value={commTitle}
                      onChange={(e) => setCommTitle(e.target.value)}
                      placeholder="e.g. Recent Client Commissions Worldwide"
                      required
                    />
                  </div>
                </div>

                <div className={styles.inputGroup} style={{ marginBottom: '1rem' }}>
                  <label className={styles.inputLabel}>Section Subtitle / Narrative Description</label>
                  <textarea
                    className={styles.inputField}
                    rows={2}
                    value={commSubtitle}
                    onChange={(e) => setCommSubtitle(e.target.value)}
                    placeholder="Every KOZMAJEWELS piece is individually handcrafted to order in solid gold and platinum..."
                    style={{ resize: 'vertical', lineHeight: '1.5', fontFamily: 'inherit' }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={commSaving}
                  className={styles.primaryButton}
                  style={{ alignSelf: 'flex-start', padding: '10px 22px', fontSize: '0.8rem' }}
                >
                  Save Section Headlines
                </button>
              </form>
            </div>

            {/* Add New Commission Showcase Item Card */}
            <div className={styles.formCard} style={{ marginBottom: '2rem' }}>
              <div className={styles.formHeader} style={{ marginBottom: '1.25rem' }}>
                <h3 className={styles.formTitle} style={{ fontSize: '1.15rem' }}>
                  + Add Custom Client Commission to Showcase
                </h3>
                <p className={styles.formSubtitle}>
                  Highlight recent acquisitions with authentic collector details, precious metals, diamond specifications, and handcrafted ring photos.
                </p>
              </div>

              <form onSubmit={handleAddCommissionItem} className={styles.gridForm}>
                {/* Row 1: Client Name, City & Country */}
                <div className={styles.formRow} style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
                  <div className={styles.inputGroup}>
                    <label className={styles.inputLabel}>Client Name / Title *</label>
                    <input
                      type="text"
                      className={styles.inputField}
                      value={commAddCustomerName}
                      onChange={(e) => setCommAddCustomerName(e.target.value)}
                      placeholder="e.g. Aarav Mehta or Lady Genevieve"
                      required
                    />
                  </div>

                  <div className={styles.inputGroup}>
                    <label className={styles.inputLabel}>City &amp; Landmark</label>
                    <input
                      type="text"
                      className={styles.inputField}
                      value={commAddCity}
                      onChange={(e) => setCommAddCity(e.target.value)}
                      placeholder="e.g. Mumbai, London, New York"
                    />
                  </div>

                  <div className={styles.inputGroup}>
                    <label className={styles.inputLabel}>Country</label>
                    <input
                      type="text"
                      className={styles.inputField}
                      value={commAddCountry}
                      onChange={(e) => setCommAddCountry(e.target.value)}
                      placeholder="e.g. India, United Kingdom, USA"
                    />
                  </div>
                </div>

                {/* Row 2: Product Name & Shape */}
                <div className={styles.formRow}>
                  <div className={styles.inputGroup}>
                    <label className={styles.inputLabel}>Ring / Commission Name *</label>
                    <input
                      type="text"
                      className={styles.inputField}
                      value={commAddProductName}
                      onChange={(e) => setCommAddProductName(e.target.value)}
                      placeholder="e.g. The Solstice Round Solitaire"
                      required
                    />
                  </div>

                  <div className={styles.inputGroup}>
                    <label className={styles.inputLabel}>Diamond Shape / Cut</label>
                    <select
                      className={styles.inputField}
                      value={commAddShape}
                      onChange={(e) => setCommAddShape(e.target.value)}
                    >
                      {DIAMOND_SHAPES.map((sh) => (
                        <option key={sh.id} value={sh.id}>
                          {sh.name} Cut
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Row 3: Metal, Carat, Price & Status */}
                <div className={styles.formRow} style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
                  <div className={styles.inputGroup}>
                    <label className={styles.inputLabel}>Metal Setting</label>
                    <select
                      className={styles.inputField}
                      value={commAddMetal}
                      onChange={(e) => setCommAddMetal(e.target.value)}
                    >
                      <option value="18K Yellow Gold">18K Yellow Gold</option>
                      <option value="18K White Gold">18K White Gold</option>
                      <option value="Platinum 950">Platinum 950</option>
                      <option value="18K Rose Gold">18K Rose Gold</option>
                      <option value="14K Yellow Gold">14K Yellow Gold</option>
                    </select>
                  </div>

                  <div className={styles.inputGroup}>
                    <label className={styles.inputLabel}>Carat Weight</label>
                    <input
                      type="text"
                      className={styles.inputField}
                      value={commAddCarat}
                      onChange={(e) => setCommAddCarat(e.target.value)}
                      placeholder="e.g. 2.00 Ct or 2.50 Ct"
                    />
                  </div>

                  <div className={styles.inputGroup}>
                    <label className={styles.inputLabel}>Commission Total (INR)</label>
                    <input
                      type="text"
                      className={styles.inputField}
                      value={commAddPriceInr}
                      onChange={(e) => setCommAddPriceInr(e.target.value)}
                      placeholder="e.g. ₹1,95,000"
                    />
                  </div>

                  <div className={styles.inputGroup}>
                    <label className={styles.inputLabel}>Crafting / Transit Status</label>
                    <select
                      className={styles.inputField}
                      value={commAddStatus}
                      onChange={(e) => setCommAddStatus(e.target.value)}
                    >
                      <option value="In Atelier Crafting">In Atelier Crafting</option>
                      <option value="Quality Certified">Quality Certified</option>
                      <option value="Insured Armored Transit">Insured Armored Transit</option>
                      <option value="White-Glove Dispatched">White-Glove Dispatched</option>
                      <option value="Delivered to Client">Delivered to Client</option>
                    </select>
                  </div>
                </div>

                {/* Row 4: Engraving Inscription */}
                <div className={styles.inputGroup}>
                  <label className={styles.inputLabel}>Inside Laser Engraving (Optional)</label>
                  <input
                    type="text"
                    className={styles.inputField}
                    value={commAddEngraving}
                    onChange={(e) => setCommAddEngraving(e.target.value)}
                    placeholder="e.g. A & S Forever, Always & Always, Mon Amour"
                  />
                </div>

                {/* Row 5: Ring Image Upload Dropzone */}
                <div className={styles.inputGroup} style={{ marginTop: '0.5rem' }}>
                  <label className={styles.inputLabel}>Ring Photograph (Upload Device Photo or Pick Preset)</label>

                  {/* Hidden file input */}
                  <input
                    type="file"
                    ref={commAddImageInputRef}
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      try {
                        setCommIsUploadingAdd(true);
                        const data = await uploadFileToServer(file);
                        if (data.url) {
                          setCommAddImage(data.url);
                          setCommUploadedAddFile(data);
                          setStatusMessage('Image successfully uploaded and selected!');
                        }
                      } catch (err) {
                        alert('Upload failed: ' + err.message);
                      } finally {
                        setCommIsUploadingAdd(false);
                      }
                    }}
                  />

                  {/* Dropzone Container */}
                  <div
                    style={{
                      border: commIsDraggingAdd ? '2px dashed #d7bc85' : '1px dashed rgba(215, 188, 133, 0.4)',
                      background: commIsDraggingAdd ? 'rgba(215, 188, 133, 0.08)' : 'rgba(255, 255, 255, 0.02)',
                      padding: '1.5rem',
                      borderRadius: '8px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.75rem',
                      cursor: 'pointer',
                      textAlign: 'center'
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setCommIsDraggingAdd(true);
                    }}
                    onDragLeave={() => setCommIsDraggingAdd(false)}
                    onDrop={async (e) => {
                      e.preventDefault();
                      setCommIsDraggingAdd(false);
                      const file = e.dataTransfer.files?.[0];
                      if (!file) return;
                      try {
                        setCommIsUploadingAdd(true);
                        const data = await uploadFileToServer(file);
                        if (data.url) {
                          setCommAddImage(data.url);
                          setCommUploadedAddFile(data);
                          setStatusMessage('Image successfully uploaded and selected!');
                        }
                      } catch (err) {
                        alert('Upload failed: ' + err.message);
                      } finally {
                        setCommIsUploadingAdd(false);
                      }
                    }}
                    onClick={() => commAddImageInputRef.current?.click()}
                  >
                    <div style={{ fontSize: '1.8rem', color: '#d7bc85' }}>📸</div>
                    <div>
                      <span style={{ color: '#d7bc85', fontWeight: '600', fontSize: '0.85rem' }}>
                        {commIsUploadingAdd ? 'Uploading ring image to server...' : 'Click or Drag & Drop ring photo from device'}
                      </span>
                      <p style={{ fontSize: '0.74rem', color: '#8c8980', margin: '4px 0 0 0' }}>
                        Supports JPG, PNG, WEBP files up to 10MB
                      </p>
                    </div>

                    {/* Preview of selected image */}
                    {commAddImage && (
                      <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem', background: '#141512', padding: '6px 12px', borderRadius: '6px', border: '1px solid rgba(215, 188, 133, 0.25)' }}>
                        <img
                          src={commAddImage}
                          alt="Selected ring preview"
                          style={{ width: '48px', height: '48px', objectFit: 'cover', borderRadius: '4px' }}
                        />
                        <div style={{ textAlign: 'left' }}>
                          <div style={{ fontSize: '0.72rem', color: '#34d399', fontWeight: 'bold' }}>✓ Selected Photo</div>
                          <div style={{ fontSize: '0.68rem', color: '#9e9d96', maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {commUploadedAddFile?.fileName || commAddImage}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Or Pick Curated Atelier Preset Photo */}
                  <div style={{ marginTop: '0.75rem' }}>
                    <div style={{ fontSize: '0.7rem', color: '#9e9d96', marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                      Or Pick Curated Atelier Preset:
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      {PRESET_IMAGES.map((img) => (
                        <button
                          key={img.path}
                          type="button"
                          onClick={() => setCommAddImage(img.path)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.4rem',
                            padding: '4px 8px',
                            background: commAddImage === img.path ? 'rgba(215,188,133,0.2)' : 'rgba(255,255,255,0.03)',
                            border: commAddImage === img.path ? '1px solid #d7bc85' : '1px solid rgba(255,255,255,0.08)',
                            borderRadius: '4px',
                            color: commAddImage === img.path ? '#d7bc85' : '#b6b0a4',
                            fontSize: '0.7rem',
                            cursor: 'pointer'
                          }}
                        >
                          <img src={img.path} alt={img.label} style={{ width: '18px', height: '18px', objectFit: 'cover', borderRadius: '2px' }} />
                          <span>{img.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Submit Add Button */}
                <div style={{ marginTop: '1.25rem' }}>
                  <button
                    type="submit"
                    disabled={commSaving || commIsUploadingAdd}
                    className={styles.primaryButton}
                    style={{ padding: '12px 28px', fontSize: '0.85rem' }}
                  >
                    {commSaving ? 'Saving to Upstash Redis...' : '✦ Add Commission to Homepage Showcase'}
                  </button>
                </div>
              </form>
            </div>

            {/* List of Configured Commissions Showcase Items */}
            <div className={styles.formCard}>
              <div className={styles.formHeader} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div>
                  <h3 className={styles.formTitle} style={{ fontSize: '1.15rem' }}>
                    Configured Showcase Feed ({commissionsConfig?.items?.length || 0} commissions)
                  </h3>
                  <p className={styles.formSubtitle}>
                    Use the quick toggles to choose which commissions are visible on the homepage, drag/reorder their position, or edit their details.
                  </p>
                </div>
                <div style={{ fontSize: '0.75rem', color: '#c5a059', background: 'rgba(197, 160, 89, 0.1)', padding: '4px 12px', borderRadius: '6px', border: '1px solid rgba(197, 160, 89, 0.25)' }}>
                  Visible on Homepage: {commissionsConfig?.items?.filter((it) => it.isActive !== false).length || 0} of {commissionsConfig?.items?.length || 0}
                </div>
              </div>

              {commissionsConfig?.items && commissionsConfig.items.length > 0 ? (
                <div className={styles.commissionsAdminGrid}>
                  {commissionsConfig.items.map((item, idx) => {
                    const isItemActive = item.isActive !== false;
                    const statusClass = item.status?.toLowerCase().includes('craft')
                      ? '#38bdf8'
                      : item.status?.toLowerCase().includes('cert')
                        ? '#34d399'
                        : '#c084fc';

                    return (
                      <div
                        key={item.id || idx}
                        style={{
                          background: isItemActive ? 'rgba(255, 255, 255, 0.02)' : 'rgba(255, 255, 255, 0.01)',
                          border: isItemActive ? '1px solid rgba(215, 188, 133, 0.2)' : '1px dashed rgba(255, 255, 255, 0.1)',
                          borderRadius: '8px',
                          overflow: 'hidden',
                          opacity: isItemActive ? 1 : 0.65,
                          transition: 'all 0.2s ease',
                          display: 'flex',
                          flexDirection: 'column'
                        }}
                      >
                        {/* Top Image & Status Row */}
                        <div style={{ position: 'relative', height: '180px', width: '100%', background: '#141512' }}>
                          <img
                            src={item.image || '/images/ring-solitaire.jpg'}
                            alt={item.productName}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                          <div style={{ position: 'absolute', top: '10px', left: '10px', display: 'flex', gap: '0.4rem' }}>
                            <span style={{ fontSize: '0.65rem', background: 'rgba(0,0,0,0.75)', color: '#e5ded1', padding: '2px 8px', borderRadius: '4px', backdropFilter: 'blur(4px)' }}>
                              #{idx + 1} · {item.orderId || `AUR-${idx}`}
                            </span>
                          </div>

                          <div style={{ position: 'absolute', top: '10px', right: '10px' }}>
                            <span
                              style={{
                                fontSize: '0.65rem',
                                background: isItemActive ? 'rgba(52, 211, 153, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                                border: isItemActive ? '1px solid #34d399' : '1px solid #ef4444',
                                color: isItemActive ? '#34d399' : '#ef4444',
                                padding: '2px 8px',
                                borderRadius: '4px',
                                fontWeight: 'bold'
                              }}
                            >
                              {isItemActive ? '● SHOWN ON HOME' : '○ HIDDEN'}
                            </span>
                          </div>

                          <div style={{ position: 'absolute', bottom: '10px', left: '10px' }}>
                            <span style={{ fontSize: '0.68rem', background: 'rgba(0,0,0,0.8)', color: statusClass, border: `1px solid ${statusClass}`, padding: '2px 8px', borderRadius: '4px', fontWeight: '500' }}>
                              ✦ {item.status || 'In Atelier Crafting'}
                            </span>
                          </div>
                        </div>

                        {/* Card Content */}
                        <div style={{ padding: '1rem', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                          <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.25rem' }}>
                              <h4 style={{ margin: 0, fontSize: '0.98rem', color: '#f7f5f0', fontFamily: 'var(--font-serif, serif)' }}>
                                {item.productName}
                              </h4>
                              <span style={{ fontSize: '0.85rem', color: '#d7bc85', fontWeight: '600' }}>
                                {item.priceInr || '₹1,95,000'}
                              </span>
                            </div>

                            <div style={{ fontSize: '0.75rem', color: '#9e9d96', marginBottom: '0.5rem' }}>
                              Client: <strong style={{ color: '#e5ded1' }}>{item.customerName}</strong> ({[item.city, item.country].filter(Boolean).join(', ')})
                            </div>

                            <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                              {item.metal && (
                                <span style={{ fontSize: '0.65rem', background: 'rgba(255,255,255,0.05)', color: '#b6b0a4', padding: '2px 6px', borderRadius: '3px' }}>
                                  {item.metal}
                                </span>
                              )}
                              {item.carat && (
                                <span style={{ fontSize: '0.65rem', background: 'rgba(255,255,255,0.05)', color: '#b6b0a4', padding: '2px 6px', borderRadius: '3px' }}>
                                  {item.carat}
                                </span>
                              )}
                              {item.shape && (
                                <span style={{ fontSize: '0.65rem', background: 'rgba(255,255,255,0.05)', color: '#b6b0a4', padding: '2px 6px', borderRadius: '3px', textTransform: 'uppercase' }}>
                                  {item.shape} CUT
                                </span>
                              )}
                            </div>

                            {item.engraving && (
                              <div style={{ fontSize: '0.7rem', color: '#cfcac0', background: 'rgba(215, 188, 133, 0.05)', border: '1px solid rgba(215, 188, 133, 0.15)', padding: '4px 8px', borderRadius: '4px', marginBottom: '0.75rem' }}>
                                <span>Inside Inscription:</span> &ldquo;{item.engraving}&rdquo;
                              </div>
                            )}
                          </div>

                          {/* Card Action Controls */}
                          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', borderTop: '1px solid rgba(255, 255, 255, 0.06)', paddingTop: '0.75rem', marginTop: '0.5rem' }}>
                            {/* Visibility Toggle */}
                            <button
                              type="button"
                              onClick={() => handleToggleCommissionItem(item.id)}
                              style={{
                                flex: 1,
                                fontSize: '0.72rem',
                                padding: '6px 10px',
                                borderRadius: '4px',
                                border: isItemActive ? '1px solid rgba(239,68,68,0.4)' : '1px solid rgba(52,211,153,0.4)',
                                background: isItemActive ? 'rgba(239,68,68,0.1)' : 'rgba(52,211,153,0.1)',
                                color: isItemActive ? '#f87171' : '#34d399',
                                cursor: 'pointer',
                                fontWeight: '500'
                              }}
                            >
                              {isItemActive ? 'Hide from Home' : 'Show on Home'}
                            </button>

                            {/* Reorder Buttons */}
                            <button
                              type="button"
                              onClick={() => handleMoveCommission(idx, -1)}
                              disabled={idx === 0}
                              title="Move Up"
                              style={{ padding: '6px 9px', fontSize: '0.72rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#e5ded1', borderRadius: '4px', cursor: idx === 0 ? 'not-allowed' : 'pointer' }}
                            >
                              ▲
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMoveCommission(idx, 1)}
                              disabled={idx === commissionsConfig.items.length - 1}
                              title="Move Down"
                              style={{ padding: '6px 9px', fontSize: '0.72rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#e5ded1', borderRadius: '4px', cursor: idx === commissionsConfig.items.length - 1 ? 'not-allowed' : 'pointer' }}
                            >
                              ▼
                            </button>

                            {/* Edit Button */}
                            <button
                              type="button"
                              onClick={() => setCommEditingItem(item)}
                              style={{ padding: '6px 12px', fontSize: '0.72rem', background: 'rgba(215,188,133,0.1)', border: '1px solid rgba(215,188,133,0.3)', color: '#d7bc85', borderRadius: '4px', cursor: 'pointer' }}
                            >
                              ✎ Edit
                            </button>

                            {/* Delete Button */}
                            <button
                              type="button"
                              onClick={() => handleDeleteCommissionItem(item.id)}
                              style={{ padding: '6px 10px', fontSize: '0.72rem', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', color: '#9e9d96', borderRadius: '4px', cursor: 'pointer' }}
                            >
                              🗑
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '3rem 1rem', color: '#8c8980' }}>
                  <p>No showcase commissions configured yet.</p>
                  <button
                    type="button"
                    onClick={handleResetDefaultCommissions}
                    className={styles.secondaryButton}
                    style={{ marginTop: '0.5rem' }}
                  >
                    Load Default Curated Commissions
                  </button>
                </div>
              )}
            </div>

            {/* IN-PLACE EDIT COMMISSION MODAL */}
            {commEditingItem && (
              <div
                style={{
                  position: 'fixed',
                  inset: 0,
                  background: 'rgba(0, 0, 0, 0.85)',
                  backdropFilter: 'blur(8px)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 9999,
                  padding: '1.5rem'
                }}
                onClick={() => setCommEditingItem(null)}
              >
                <div
                  style={{
                    width: '100%',
                    maxWidth: '680px',
                    maxHeight: '90vh',
                    overflowY: 'auto',
                    background: '#151612',
                    border: '1px solid rgba(215, 188, 133, 0.4)',
                    borderRadius: '12px',
                    padding: '2rem',
                    boxShadow: '0 25px 60px rgba(0,0,0,0.9)'
                  }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid rgba(215, 188, 133, 0.2)', paddingBottom: '0.75rem' }}>
                    <h3 style={{ margin: 0, fontSize: '1.25rem', color: '#f7f5f0', fontFamily: 'var(--font-serif, serif)' }}>
                      Edit Showcase Commission: {commEditingItem.productName}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setCommEditingItem(null)}
                      style={{ background: 'none', border: 'none', color: '#b6b0a4', fontSize: '1.25rem', cursor: 'pointer' }}
                    >
                      ✕
                    </button>
                  </div>

                  <form onSubmit={handleSaveEditedCommission} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div className={styles.formRow}>
                      <div className={styles.inputGroup}>
                        <label className={styles.inputLabel}>Client Name *</label>
                        <input
                          type="text"
                          className={styles.inputField}
                          value={commEditingItem.customerName}
                          onChange={(e) => setCommEditingItem({ ...commEditingItem, customerName: e.target.value })}
                          required
                        />
                      </div>
                      <div className={styles.inputGroup}>
                        <label className={styles.inputLabel}>City &amp; Country</label>
                        <input
                          type="text"
                          className={styles.inputField}
                          value={commEditingItem.city}
                          onChange={(e) => setCommEditingItem({ ...commEditingItem, city: e.target.value })}
                          placeholder="e.g. Mumbai, India"
                        />
                      </div>
                    </div>

                    <div className={styles.formRow}>
                      <div className={styles.inputGroup}>
                        <label className={styles.inputLabel}>Ring / Commission Name *</label>
                        <input
                          type="text"
                          className={styles.inputField}
                          value={commEditingItem.productName}
                          onChange={(e) => setCommEditingItem({ ...commEditingItem, productName: e.target.value })}
                          required
                        />
                      </div>
                      <div className={styles.inputGroup}>
                        <label className={styles.inputLabel}>Price (INR)</label>
                        <input
                          type="text"
                          className={styles.inputField}
                          value={commEditingItem.priceInr}
                          onChange={(e) => setCommEditingItem({ ...commEditingItem, priceInr: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className={`${styles.formRow} ${styles.formRowThree}`}>
                      <div className={styles.inputGroup}>
                        <label className={styles.inputLabel}>Metal</label>
                        <input
                          type="text"
                          className={styles.inputField}
                          value={commEditingItem.metal}
                          onChange={(e) => setCommEditingItem({ ...commEditingItem, metal: e.target.value })}
                        />
                      </div>
                      <div className={styles.inputGroup}>
                        <label className={styles.inputLabel}>Carat</label>
                        <input
                          type="text"
                          className={styles.inputField}
                          value={commEditingItem.carat}
                          onChange={(e) => setCommEditingItem({ ...commEditingItem, carat: e.target.value })}
                        />
                      </div>
                      <div className={styles.inputGroup}>
                        <label className={styles.inputLabel}>Shape</label>
                        <input
                          type="text"
                          className={styles.inputField}
                          value={commEditingItem.shape}
                          onChange={(e) => setCommEditingItem({ ...commEditingItem, shape: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className={styles.formRow}>
                      <div className={styles.inputGroup}>
                        <label className={styles.inputLabel}>Crafting Status</label>
                        <select
                          className={styles.inputField}
                          value={commEditingItem.status}
                          onChange={(e) => setCommEditingItem({ ...commEditingItem, status: e.target.value })}
                        >
                          <option value="In Atelier Crafting">In Atelier Crafting</option>
                          <option value="Quality Certified">Quality Certified</option>
                          <option value="Insured Armored Transit">Insured Armored Transit</option>
                          <option value="White-Glove Dispatched">White-Glove Dispatched</option>
                          <option value="Delivered to Client">Delivered to Client</option>
                        </select>
                      </div>
                      <div className={styles.inputGroup}>
                        <label className={styles.inputLabel}>Inside Inscription</label>
                        <input
                          type="text"
                          className={styles.inputField}
                          value={commEditingItem.engraving || ''}
                          onChange={(e) => setCommEditingItem({ ...commEditingItem, engraving: e.target.value })}
                          placeholder="e.g. Always & Forever"
                        />
                      </div>
                    </div>

                    {/* Image URL & Upload for Edit */}
                    <div className={styles.inputGroup}>
                      <label className={styles.inputLabel}>Photo URL / Upload</label>
                      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                        <input
                          type="text"
                          className={styles.inputField}
                          value={commEditingItem.image}
                          onChange={(e) => setCommEditingItem({ ...commEditingItem, image: e.target.value })}
                          style={{ flex: 1 }}
                        />
                        <input
                          type="file"
                          ref={commEditImageInputRef}
                          accept="image/*"
                          style={{ display: 'none' }}
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            try {
                              setCommIsUploadingEdit(true);
                              const data = await uploadFileToServer(file);
                              if (data.url) {
                                setCommEditingItem((prev) => ({ ...prev, image: data.url }));
                              }
                            } catch (err) {
                              alert('Upload failed: ' + err.message);
                            } finally {
                              setCommIsUploadingEdit(false);
                            }
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => commEditImageInputRef.current?.click()}
                          className={styles.secondaryButton}
                          style={{ padding: '8px 14px', fontSize: '0.75rem', whiteSpace: 'nowrap' }}
                        >
                          {commIsUploadingEdit ? 'Uploading...' : '📁 Upload New File'}
                        </button>
                      </div>
                    </div>

                    {/* Visibility Switch */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.5rem', background: 'rgba(255,255,255,0.02)', padding: '0.75rem 1rem', borderRadius: '6px' }}>
                      <input
                        type="checkbox"
                        id="commEditActiveCheck"
                        checked={commEditingItem.isActive !== false}
                        onChange={(e) => setCommEditingItem({ ...commEditingItem, isActive: e.target.checked })}
                        style={{ width: '18px', height: '18px', accentColor: '#d7bc85', cursor: 'pointer' }}
                      />
                      <label htmlFor="commEditActiveCheck" style={{ fontSize: '0.82rem', color: '#f2ede3', cursor: 'pointer' }}>
                        Visible in the Homepage Live Feed Showcase
                      </label>
                    </div>

                    {/* Actions */}
                    <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                      <button
                        type="submit"
                        className={styles.primaryButton}
                        style={{ flex: 1, padding: '12px 24px' }}
                      >
                        Save &amp; Update Commission
                      </button>
                      <button
                        type="button"
                        onClick={() => setCommEditingItem(null)}
                        className={styles.secondaryButton}
                        style={{ padding: '12px 20px' }}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB: THE EDIT - PIECES TO KEEP CLOSE */}
        {activeTab === 'featured-edit' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* Master ON/OFF Switch & Reset Header */}
            <div
              className={styles.formCard}
              style={{
                background: featuredEditConfig?.isEnabled
                  ? 'linear-gradient(135deg, rgba(52, 211, 153, 0.08), rgba(26, 46, 38, 0.4))'
                  : 'linear-gradient(135deg, rgba(248, 113, 113, 0.08), rgba(46, 26, 26, 0.4))',
                border: featuredEditConfig?.isEnabled
                  ? '1px solid rgba(52, 211, 153, 0.3)'
                  : '1px solid rgba(248, 113, 113, 0.3)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.25rem' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.35rem' }}>
                    <span style={{ fontSize: '1.4rem' }}>✨</span>
                    <h2 className={styles.formTitle} style={{ margin: 0 }}>
                      Pieces to Keep Close (The Edit)
                    </h2>
                    <span
                      style={{
                        padding: '4px 12px',
                        borderRadius: '999px',
                        fontSize: '0.75rem',
                        fontWeight: '700',
                        letterSpacing: '0.08em',
                        textTransform: 'uppercase',
                        background: featuredEditConfig?.isEnabled ? 'rgba(52, 211, 153, 0.2)' : 'rgba(248, 113, 113, 0.2)',
                        color: featuredEditConfig?.isEnabled ? '#34d399' : '#f87171',
                        border: featuredEditConfig?.isEnabled ? '1px solid #34d399' : '1px solid #f87171'
                      }}
                    >
                      {featuredEditConfig?.isEnabled ? '● Active on Homepage' : '○ Hidden from Homepage'}
                    </span>
                  </div>
                  <p className={styles.formSubtitle} style={{ margin: 0, maxWidth: '750px' }}>
                    Fully customize, curate, add new bespoke pieces, reorder, or completely toggle ON/OFF the &quot;Pieces to Keep Close&quot; featured showcase on the homepage.
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={handleToggleFeaturedEditEnabled}
                    className={styles.primaryButton}
                    disabled={feSaving}
                    style={{
                      background: featuredEditConfig?.isEnabled ? '#991b1b' : '#065f46',
                      borderColor: featuredEditConfig?.isEnabled ? '#ef4444' : '#10b981',
                      color: '#ffffff',
                      padding: '10px 22px',
                      fontSize: '0.82rem',
                      fontWeight: '600'
                    }}
                  >
                    {featuredEditConfig?.isEnabled ? 'Turn Section OFF' : 'Turn Section ON'}
                  </button>

                  <button
                    type="button"
                    onClick={handleResetDefaultFeaturedEdit}
                    className={styles.secondaryButton}
                    style={{ fontSize: '0.8rem', padding: '10px 18px', background: 'rgba(255, 255, 255, 0.05)', color: '#b6b0a4' }}
                  >
                    ↺ Reset Curated Defaults
                  </button>
                </div>
              </div>
            </div>

            {/* Section Titles & Navigation Customizer Form */}
            <div className={styles.formCard}>
              <h3 className={styles.formTitle} style={{ fontSize: '1.1rem', marginBottom: '0.4rem', color: '#d7bc85' }}>
                ✏️ Section Headings &amp; Link
              </h3>
              <p className={styles.formSubtitle} style={{ marginBottom: '1.25rem' }}>
                Customize the eyebrow label, main title, and call-to-action link shown above the pieces grid.
              </p>

              <form onSubmit={handleSaveFeaturedEditHeaders} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className={styles.formRow}>
                  <div className={styles.inputGroup} style={{ flex: '1' }}>
                    <label className={styles.inputLabel}>Eyebrow Text</label>
                    <input
                      type="text"
                      className={styles.inputField}
                      value={feEyebrow}
                      onChange={(e) => setFeEyebrow(e.target.value)}
                      placeholder="THE EDIT"
                    />
                  </div>

                  <div className={styles.inputGroup} style={{ flex: '2' }}>
                    <label className={styles.inputLabel}>Main Section Title</label>
                    <input
                      type="text"
                      className={styles.inputField}
                      value={feTitle}
                      onChange={(e) => setFeTitle(e.target.value)}
                      placeholder="Pieces to Keep Close"
                    />
                  </div>
                </div>

                <div className={styles.formRow}>
                  <div className={styles.inputGroup} style={{ flex: '1' }}>
                    <label className={styles.inputLabel}>Action Link Text</label>
                    <input
                      type="text"
                      className={styles.inputField}
                      value={feShopAllText}
                      onChange={(e) => setFeShopAllText(e.target.value)}
                      placeholder="Shop by shape"
                    />
                  </div>

                  <div className={styles.inputGroup} style={{ flex: '1' }}>
                    <label className={styles.inputLabel}>Action Link Target (URL / Anchor)</label>
                    <input
                      type="text"
                      className={styles.inputField}
                      value={feShopAllLink}
                      onChange={(e) => setFeShopAllLink(e.target.value)}
                      placeholder="#shop-by-shape"
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                  <button
                    type="submit"
                    className={styles.primaryButton}
                    disabled={feSaving}
                    style={{ padding: '10px 24px', fontSize: '0.85rem' }}
                  >
                    Save Section Headings
                  </button>
                </div>
              </form>
            </div>

            {/* Add New Piece Form */}
            <div className={styles.formCard}>
              <h3 className={styles.formTitle} style={{ fontSize: '1.1rem', marginBottom: '0.4rem', color: '#d7bc85' }}>
                + Add New Piece to &quot;Pieces to Keep Close&quot;
              </h3>
              <p className={styles.formSubtitle} style={{ marginBottom: '1.25rem' }}>
                Upload high-resolution photography from your computer or phone and publish a new heirloom jewel directly to the showcase.
              </p>

              <form onSubmit={handleAddFeaturedEditItem} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
                <div className={styles.formRow}>
                  <div className={styles.inputGroup} style={{ flex: '2' }}>
                    <label className={styles.inputLabel}>Piece Name *</label>
                    <input
                      type="text"
                      className={styles.inputField}
                      placeholder="e.g. Celestial Marquise Solitaire Ring"
                      value={feAddName}
                      onChange={(e) => setFeAddName(e.target.value)}
                      required
                    />
                  </div>

                  <div className={styles.inputGroup} style={{ flex: '1' }}>
                    <label className={styles.inputLabel}>Category *</label>
                    <select
                      className={styles.inputField}
                      value={feAddCategory}
                      onChange={(e) => setFeAddCategory(e.target.value)}
                    >
                      <option value="RINGS">RINGS</option>
                      <option value="EARRINGS">EARRINGS</option>
                      <option value="NECKLACES">NECKLACES</option>
                      <option value="BRACELETS">BRACELETS</option>
                      <option value="BESPOKE">BESPOKE</option>
                    </select>
                  </div>
                </div>

                <div className={styles.formRow}>
                  <div className={styles.inputGroup} style={{ flex: '2' }}>
                    <label className={styles.inputLabel}>Specifications / Metal / Stone</label>
                    <input
                      type="text"
                      className={styles.inputField}
                      placeholder="e.g. Yellow Gold · 18K · Natural"
                      value={feAddSpecs}
                      onChange={(e) => setFeAddSpecs(e.target.value)}
                    />
                  </div>

                  <div className={styles.inputGroup} style={{ flex: '1' }}>
                    <label className={styles.inputLabel}>Price INR (₹) *</label>
                    <input
                      type="text"
                      className={styles.inputField}
                      placeholder="₹1,45,000"
                      value={feAddPriceInr}
                      onChange={(e) => setFeAddPriceInr(e.target.value)}
                      required
                    />
                  </div>

                  <div className={styles.inputGroup} style={{ flex: '1' }}>
                    <label className={styles.inputLabel}>Price USD (≈ $)</label>
                    <input
                      type="text"
                      className={styles.inputField}
                      placeholder="≈ $1,740 USD"
                      value={feAddPriceUsd}
                      onChange={(e) => setFeAddPriceUsd(e.target.value)}
                    />
                  </div>
                </div>

                <div className={styles.formRow}>
                  <div className={styles.inputGroup} style={{ flex: '1' }}>
                    <label className={styles.inputLabel}>Short Catchphrase / Description</label>
                    <input
                      type="text"
                      className={styles.inputField}
                      placeholder="e.g. A luminous centre stone in a graceful cathedral setting."
                      value={feAddDescription}
                      onChange={(e) => setFeAddDescription(e.target.value)}
                    />
                  </div>
                </div>

                <div className={styles.formRow}>
                  <div className={styles.inputGroup} style={{ flex: '1' }}>
                    <label className={styles.inputLabel}>Full Crafting Details</label>
                    <textarea
                      className={styles.inputField}
                      rows={2}
                      placeholder="e.g. Masterfully set in solid 18K yellow gold, showcasing a certified 2.00 Ct brilliant cut stone."
                      value={feAddDetails}
                      onChange={(e) => setFeAddDetails(e.target.value)}
                    />
                  </div>
                </div>

                {/* Photo Upload from Device or Preset */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <label className={styles.inputLabel}>Piece Photography (Direct File Upload from Device)</label>

                  {/* Dropzone */}
                  <div
                    onDragOver={(e) => { e.preventDefault(); setFeIsDraggingAdd(true); }}
                    onDragLeave={() => setFeIsDraggingAdd(false)}
                    onDrop={async (e) => {
                      e.preventDefault();
                      setFeIsDraggingAdd(false);
                      const file = e.dataTransfer.files?.[0];
                      if (!file) return;
                      try {
                        setFeIsUploadingAdd(true);
                        const data = await uploadFileToServer(file);
                        if (data.url) {
                          setFeAddImage(data.url);
                          setFeUploadedAddFile({ url: data.url, name: file.name, size: file.size });
                        }
                      } catch (err) {
                        alert('Upload failed: ' + err.message);
                      } finally {
                        setFeIsUploadingAdd(false);
                      }
                    }}
                    style={{
                      border: feIsDraggingAdd ? '2px dashed #d7bc85' : '1px dashed rgba(215, 188, 133, 0.4)',
                      borderRadius: '8px',
                      padding: '1.25rem',
                      textAlign: 'center',
                      background: feIsDraggingAdd ? 'rgba(215, 188, 133, 0.08)' : 'rgba(255, 255, 255, 0.02)',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                    onClick={() => feAddImageInputRef.current?.click()}
                  >
                    <input
                      type="file"
                      ref={feAddImageInputRef}
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        try {
                          setFeIsUploadingAdd(true);
                          const data = await uploadFileToServer(file);
                          if (data.url) {
                            setFeAddImage(data.url);
                            setFeUploadedAddFile({ url: data.url, name: file.name, size: file.size });
                          }
                        } catch (err) {
                          alert('Upload failed: ' + err.message);
                        } finally {
                          setFeIsUploadingAdd(false);
                        }
                      }}
                    />
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ fontSize: '1.75rem' }}>📸</span>
                      <span style={{ fontSize: '0.85rem', color: '#f2ede3' }}>
                        {feIsUploadingAdd
                          ? 'Uploading image from device...'
                          : feUploadedAddFile
                            ? `✓ Uploaded: ${feUploadedAddFile.name} (${formatBytes(feUploadedAddFile.size)})`
                            : 'Drag & drop ring image here, or click to browse from device'}
                      </span>
                      <span style={{ fontSize: '0.72rem', color: '#b6b0a4' }}>
                        Supports JPEG, PNG, WEBP, AVIF high-res jewelry photography
                      </span>
                    </div>
                  </div>

                  {/* Or select preset */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.35rem' }}>
                    <span style={{ fontSize: '0.75rem', color: '#b6b0a4' }}>Or choose curated studio preset:</span>
                    {PRESET_IMAGES.map((preset) => (
                      <button
                        type="button"
                        key={preset.path}
                        onClick={() => {
                          setFeAddImage(preset.path);
                          setFeUploadedAddFile(null);
                        }}
                        style={{
                          background: feAddImage === preset.path ? 'rgba(215, 188, 133, 0.25)' : 'rgba(255, 255, 255, 0.05)',
                          border: feAddImage === preset.path ? '1px solid #d7bc85' : '1px solid rgba(255, 255, 255, 0.1)',
                          color: feAddImage === preset.path ? '#d7bc85' : '#b6b0a4',
                          padding: '3px 8px',
                          borderRadius: '4px',
                          fontSize: '0.7rem',
                          cursor: 'pointer'
                        }}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>

                  {/* Preview Image */}
                  {feAddImage && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.5rem', background: 'rgba(255,255,255,0.02)', padding: '0.5rem', borderRadius: '6px' }}>
                      <div style={{ position: 'relative', width: '56px', height: '56px', borderRadius: '4px', overflow: 'hidden', border: '1px solid rgba(215,188,133,0.3)' }}>
                        <Image src={feAddImage} alt="Preview" fill unoptimized style={{ objectFit: 'cover' }} />
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontSize: '0.78rem', color: '#34d399', fontWeight: 'bold' }}>✓ Selected Image Active</span>
                        <span style={{ fontSize: '0.7rem', color: '#b6b0a4', wordBreak: 'break-all' }}>{feAddImage.slice(0, 60)}...</span>
                      </div>
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                  <button
                    type="submit"
                    className={styles.primaryButton}
                    disabled={feSaving}
                    style={{ padding: '12px 28px', fontSize: '0.9rem' }}
                  >
                    + Publish Piece to &quot;Pieces to Keep Close&quot;
                  </button>
                </div>
              </form>
            </div>

            {/* Showcase Items Grid & Reordering */}
            <div className={styles.formCard}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <h3 className={styles.formTitle} style={{ fontSize: '1.1rem', margin: 0, color: '#d7bc85' }}>
                    💎 Current Showcase Pieces ({featuredEditConfig?.items?.length || 0})
                  </h3>
                  <p className={styles.formSubtitle} style={{ margin: '0.25rem 0 0' }}>
                    Rearrange card order with Move Up / Move Down, toggle visibility, edit details, or remove pieces.
                  </p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.25rem' }}>
                {(featuredEditConfig?.items || []).map((item, idx) => {
                  const isVisible = item.isActive !== false;
                  return (
                    <div
                      key={item.id}
                      style={{
                        background: isVisible ? 'rgba(255, 255, 255, 0.03)' : 'rgba(255, 255, 255, 0.01)',
                        border: isVisible ? '1px solid rgba(215, 188, 133, 0.3)' : '1px dashed rgba(255, 255, 255, 0.15)',
                        borderRadius: '8px',
                        overflow: 'hidden',
                        display: 'flex',
                        flexDirection: 'column',
                        opacity: isVisible ? 1 : 0.6,
                        transition: 'all 0.2s ease'
                      }}
                    >
                      {/* Image container */}
                      <div style={{ position: 'relative', width: '100%', height: '180px', background: '#0a0a0a' }}>
                        <Image
                          src={item.image || '/images/ring-floral.jpg'}
                          alt={item.name}
                          fill
                          unoptimized={Boolean(item.image?.startsWith('data:') || item.image?.startsWith('http'))}
                          style={{ objectFit: 'cover' }}
                        />

                        {/* Top Badges */}
                        <div style={{ position: 'absolute', top: '8px', left: '8px', display: 'flex', gap: '4px' }}>
                          <span
                            style={{
                              background: 'rgba(0, 0, 0, 0.75)',
                              backdropFilter: 'blur(4px)',
                              color: '#d7bc85',
                              padding: '2px 8px',
                              borderRadius: '4px',
                              fontSize: '0.68rem',
                              fontWeight: '600',
                              letterSpacing: '0.06em'
                            }}
                          >
                            {item.category || 'RINGS'}
                          </span>
                        </div>

                        {/* Visibility Pill */}
                        <div style={{ position: 'absolute', top: '8px', right: '8px' }}>
                          <span
                            style={{
                              background: isVisible ? 'rgba(52, 211, 153, 0.85)' : 'rgba(248, 113, 113, 0.85)',
                              color: '#000',
                              padding: '2px 8px',
                              borderRadius: '999px',
                              fontSize: '0.65rem',
                              fontWeight: 'bold',
                              textTransform: 'uppercase'
                            }}
                          >
                            {isVisible ? 'Active' : 'Hidden'}
                          </span>
                        </div>
                      </div>

                      {/* Content details */}
                      <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', flex: 1, gap: '0.4rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                          <h4 style={{ margin: 0, fontSize: '0.98rem', color: '#f7f5f0', fontFamily: 'var(--font-serif, serif)' }}>
                            {item.name}
                          </h4>
                        </div>

                        <span style={{ fontSize: '0.74rem', color: '#d7bc85' }}>
                          {item.specs}
                        </span>

                        <p style={{ margin: '0.2rem 0', fontSize: '0.74rem', color: '#b6b0a4', lineHeight: 1.4, flex: 1 }}>
                          {item.description}
                        </p>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.4rem', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '0.5rem' }}>
                          <span style={{ fontSize: '0.85rem', color: '#f2ede3', fontWeight: 'bold' }}>
                            {item.priceInr}
                          </span>
                          <span style={{ fontSize: '0.72rem', color: '#888' }}>
                            {item.priceUsd}
                          </span>
                        </div>

                        {/* Action buttons */}
                        <div style={{ display: 'flex', gap: '0.35rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            onClick={() => handleToggleFeaturedEditItem(item.id)}
                            className={styles.secondaryButton}
                            style={{ flex: 1, padding: '6px 8px', fontSize: '0.72rem' }}
                            title="Toggle Show / Hide on homepage"
                          >
                            {isVisible ? 'Hide' : 'Show'}
                          </button>

                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => handleMoveFeaturedEditItem(idx, -1)}
                            className={styles.secondaryButton}
                            style={{ padding: '6px 10px', fontSize: '0.72rem', opacity: idx === 0 ? 0.4 : 1 }}
                            title="Move Up"
                          >
                            ↑
                          </button>

                          <button
                            type="button"
                            disabled={idx === (featuredEditConfig?.items || []).length - 1}
                            onClick={() => handleMoveFeaturedEditItem(idx, 1)}
                            className={styles.secondaryButton}
                            style={{ padding: '6px 10px', fontSize: '0.72rem', opacity: idx === (featuredEditConfig?.items || []).length - 1 ? 0.4 : 1 }}
                            title="Move Down"
                          >
                            ↓
                          </button>

                          <button
                            type="button"
                            onClick={() => setFeEditingItem({ ...item })}
                            className={styles.secondaryButton}
                            style={{ padding: '6px 10px', fontSize: '0.72rem', background: 'rgba(215, 188, 133, 0.15)', color: '#d7bc85', borderColor: '#d7bc85' }}
                            title="Edit Piece Details"
                          >
                            ✏️ Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteFeaturedEditItem(item.id)}
                            className={styles.secondaryButton}
                            style={{ padding: '6px 10px', fontSize: '0.72rem', color: '#f87171', borderColor: 'rgba(248, 113, 113, 0.4)' }}
                            title="Remove Piece"
                          >
                            🗑
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* In-Place Edit Modal */}
            {feEditingItem && (
              <div
                style={{
                  position: 'fixed',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  background: 'rgba(0, 0, 0, 0.85)',
                  backdropFilter: 'blur(8px)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 9999,
                  padding: '1rem'
                }}
              >
                <div
                  style={{
                    background: '#141414',
                    border: '1px solid #d7bc85',
                    borderRadius: '12px',
                    width: '100%',
                    maxWidth: '650px',
                    maxHeight: '90vh',
                    overflowY: 'auto',
                    padding: '1.75rem',
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid rgba(215, 188, 133, 0.2)', paddingBottom: '0.75rem' }}>
                    <h3 style={{ margin: 0, fontSize: '1.25rem', color: '#f7f5f0', fontFamily: 'var(--font-serif, serif)' }}>
                      Edit Piece: {feEditingItem.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setFeEditingItem(null)}
                      style={{ background: 'none', border: 'none', color: '#b6b0a4', fontSize: '1.25rem', cursor: 'pointer' }}
                    >
                      ✕
                    </button>
                  </div>

                  <form onSubmit={handleSaveEditedFeaturedEditItem} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div className={styles.formRow}>
                      <div className={styles.inputGroup} style={{ flex: '2' }}>
                        <label className={styles.inputLabel}>Piece Name *</label>
                        <input
                          type="text"
                          className={styles.inputField}
                          value={feEditingItem.name}
                          onChange={(e) => setFeEditingItem({ ...feEditingItem, name: e.target.value })}
                          required
                        />
                      </div>
                      <div className={styles.inputGroup} style={{ flex: '1' }}>
                        <label className={styles.inputLabel}>Category *</label>
                        <select
                          className={styles.inputField}
                          value={feEditingItem.category || 'RINGS'}
                          onChange={(e) => setFeEditingItem({ ...feEditingItem, category: e.target.value })}
                        >
                          <option value="RINGS">RINGS</option>
                          <option value="EARRINGS">EARRINGS</option>
                          <option value="NECKLACES">NECKLACES</option>
                          <option value="BRACELETS">BRACELETS</option>
                          <option value="BESPOKE">BESPOKE</option>
                        </select>
                      </div>
                    </div>

                    <div className={styles.formRow}>
                      <div className={styles.inputGroup} style={{ flex: '2' }}>
                        <label className={styles.inputLabel}>Specifications</label>
                        <input
                          type="text"
                          className={styles.inputField}
                          value={feEditingItem.specs || ''}
                          onChange={(e) => setFeEditingItem({ ...feEditingItem, specs: e.target.value })}
                        />
                      </div>
                      <div className={styles.inputGroup} style={{ flex: '1' }}>
                        <label className={styles.inputLabel}>Price INR *</label>
                        <input
                          type="text"
                          className={styles.inputField}
                          value={feEditingItem.priceInr || ''}
                          onChange={(e) => setFeEditingItem({ ...feEditingItem, priceInr: e.target.value })}
                          required
                        />
                      </div>
                      <div className={styles.inputGroup} style={{ flex: '1' }}>
                        <label className={styles.inputLabel}>Price USD</label>
                        <input
                          type="text"
                          className={styles.inputField}
                          value={feEditingItem.priceUsd || ''}
                          onChange={(e) => setFeEditingItem({ ...feEditingItem, priceUsd: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className={styles.formRow}>
                      <div className={styles.inputGroup} style={{ flex: '1' }}>
                        <label className={styles.inputLabel}>Short Catchphrase</label>
                        <input
                          type="text"
                          className={styles.inputField}
                          value={feEditingItem.description || ''}
                          onChange={(e) => setFeEditingItem({ ...feEditingItem, description: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className={styles.formRow}>
                      <div className={styles.inputGroup} style={{ flex: '1' }}>
                        <label className={styles.inputLabel}>Crafting Details</label>
                        <textarea
                          className={styles.inputField}
                          rows={2}
                          value={feEditingItem.details || ''}
                          onChange={(e) => setFeEditingItem({ ...feEditingItem, details: e.target.value })}
                        />
                      </div>
                    </div>

                    {/* Image Edit & Upload */}
                    <div className={styles.inputGroup}>
                      <label className={styles.inputLabel}>Change Piece Photography</label>
                      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                        <div style={{ position: 'relative', width: '56px', height: '56px', borderRadius: '4px', overflow: 'hidden', border: '1px solid rgba(215, 188, 133, 0.3)', flexShrink: 0 }}>
                          <Image src={feEditingItem.image || '/images/ring-floral.jpg'} alt="Thumb" fill unoptimized style={{ objectFit: 'cover' }} />
                        </div>
                        <input
                          type="text"
                          className={styles.inputField}
                          value={feEditingItem.image || ''}
                          onChange={(e) => setFeEditingItem({ ...feEditingItem, image: e.target.value })}
                          placeholder="Image URL or upload file"
                          style={{ flex: 1 }}
                        />
                        <input
                          type="file"
                          ref={feEditImageInputRef}
                          accept="image/*"
                          style={{ display: 'none' }}
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            try {
                              setFeIsUploadingEdit(true);
                              const data = await uploadFileToServer(file);
                              if (data.url) {
                                setFeEditingItem((prev) => ({ ...prev, image: data.url }));
                              }
                            } catch (err) {
                              alert('Upload failed: ' + err.message);
                            } finally {
                              setFeIsUploadingEdit(false);
                            }
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => feEditImageInputRef.current?.click()}
                          className={styles.secondaryButton}
                          style={{ padding: '8px 14px', fontSize: '0.75rem', whiteSpace: 'nowrap' }}
                        >
                          {feIsUploadingEdit ? 'Uploading...' : '📁 Upload New File'}
                        </button>
                      </div>
                    </div>

                    {/* Visibility Switch */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.5rem', background: 'rgba(255,255,255,0.02)', padding: '0.75rem 1rem', borderRadius: '6px' }}>
                      <input
                        type="checkbox"
                        id="feEditActiveCheck"
                        checked={feEditingItem.isActive !== false}
                        onChange={(e) => setFeEditingItem({ ...feEditingItem, isActive: e.target.checked })}
                        style={{ width: '18px', height: '18px', accentColor: '#d7bc85', cursor: 'pointer' }}
                      />
                      <label htmlFor="feEditActiveCheck" style={{ fontSize: '0.82rem', color: '#f2ede3', cursor: 'pointer' }}>
                        Visible in the Homepage &quot;Pieces to Keep Close&quot; Showcase
                      </label>
                    </div>

                    {/* Actions */}
                    <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                      <button
                        type="submit"
                        className={styles.primaryButton}
                        style={{ flex: 1, padding: '12px 24px' }}
                      >
                        Save &amp; Update Piece
                      </button>
                      <button
                        type="button"
                        onClick={() => setFeEditingItem(null)}
                        className={styles.secondaryButton}
                        style={{ padding: '12px 20px' }}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}


