import { INITIAL_SHAPE_RINGS } from '@/data/shapeRings';
import { ALL_TRENDY_RINGS } from '@/data/trendyRings';
import { DEFAULT_FEATURED_EDIT_CONFIG } from '@/data/featuredEditData';

export default async function sitemap() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://kozmajewels.com';
  const currentDate = new Date().toISOString();

  // Core Static Routes
  const staticRoutes = [
    {
      url: `${baseUrl}`,
      lastModified: currentDate,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: currentDate,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
  ];

  // Consolidate Unique Products for Dynamic Product URLs
  const allProductIds = new Set();
  const productRoutes = [];

  const addProductRoute = (item) => {
    const id = item?.id || item?.handle;
    if (id && !allProductIds.has(id)) {
      allProductIds.add(id);
      productRoutes.push({
        url: `${baseUrl}/products/${encodeURIComponent(id)}`,
        lastModified: currentDate,
        changeFrequency: 'weekly',
        priority: 0.8,
      });
    }
  };

  if (Array.isArray(INITIAL_SHAPE_RINGS)) {
    INITIAL_SHAPE_RINGS.forEach(addProductRoute);
  }

  if (Array.isArray(ALL_TRENDY_RINGS)) {
    ALL_TRENDY_RINGS.forEach(addProductRoute);
  }

  if (DEFAULT_FEATURED_EDIT_CONFIG?.items && Array.isArray(DEFAULT_FEATURED_EDIT_CONFIG.items)) {
    DEFAULT_FEATURED_EDIT_CONFIG.items.forEach(addProductRoute);
  }

  return [...staticRoutes, ...productRoutes];
}
