export const DEFAULT_CONTACT_INFO = {
  phone: '+91 98765 43210',
  whatsapp: '+91 98765 43210',
  email: 'concierge@kozmajewels.com',
  address: '14, Haute Joaillerie Boulevard, Bandra Kurla Complex, Mumbai, Maharashtra 400051, India',
  city: 'Mumbai',
  state: 'Maharashtra',
  country: 'India',
  pincode: '400051',
  hours: 'Monday – Saturday: 10:30 AM – 7:30 PM (IST)',
  googleMapsUrl: 'https://maps.google.com/?q=Bandra+Kurla+Complex+Mumbai',
  instagram: 'https://instagram.com',
  facebook: 'https://facebook.com',
  adminUrl: '/adminchnage',
};

const CONTACT_STORAGE_KEY = 'kozmajewels_contact_info_v1';

export function getStoredContactInfo() {
  if (typeof window === 'undefined') return DEFAULT_CONTACT_INFO;
  try {
    const raw = localStorage.getItem(CONTACT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return { ...DEFAULT_CONTACT_INFO, ...parsed };
      }
    }
  } catch (e) {
    console.warn('getStoredContactInfo error:', e);
  }
  return DEFAULT_CONTACT_INFO;
}

export function saveStoredContactInfo(info) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CONTACT_STORAGE_KEY, JSON.stringify(info));
    window.dispatchEvent(new Event('contact_info_updated'));
  } catch (e) {
    console.warn('saveStoredContactInfo error:', e);
  }
}

export async function fetchLiveContactInfoFromUpstash() {
  try {
    const res = await fetch('/api/contact-info');
    const data = await res.json();
    if (data.success && data.contactInfo) {
      saveStoredContactInfo(data.contactInfo);
      return data.contactInfo;
    }
  } catch (e) {
    console.warn('fetchLiveContactInfoFromUpstash error:', e);
  }
  return null;
}

export async function saveContactInfoToUpstash(info) {
  const res = await fetch('/api/contact-info', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contactInfo: info }),
  });
  return await res.json();
}
