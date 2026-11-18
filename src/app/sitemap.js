import { redis } from '@/lib/redis';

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

  try {
    const [shapeRings, labRings, moiRings, feConfig] = await Promise.all([
      redis.get('KOZMAJEWELS:shape_rings'),
      redis.get('kozmajewels:lab_grown_rings'),
      redis.get('kozmajewels:moissanite_rings'),
      redis.get('kozmajewels:featured_edit_config'),
    ]);

    if (Array.isArray(shapeRings)) shapeRings.forEach(addProductRoute);
    if (Array.isArray(labRings)) labRings.forEach(addProductRoute);
    if (Array.isArray(moiRings)) moiRings.forEach(addProductRoute);
    if (feConfig && Array.isArray(feConfig.items)) feConfig.items.forEach(addProductRoute);
  } catch (err) {
    console.warn('Sitemap live products fetch error:', err);
  }

  return [...staticRoutes, ...productRoutes];
}
