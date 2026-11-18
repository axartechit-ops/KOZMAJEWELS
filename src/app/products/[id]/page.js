import { Suspense } from 'react';
import { connection } from 'next/server';
import ProductPageClient from './ProductPageClient';
import { INITIAL_SHAPE_RINGS } from '@/data/shapeRings';
import { ALL_TRENDY_RINGS } from '@/data/trendyRings';
import { DEFAULT_FEATURED_EDIT_CONFIG } from '@/data/featuredEditData';

export async function generateStaticParams() {
  const ids = new Set();
  const params = [];

  const addId = (item) => {
    const id = item?.id || item?.handle;
    if (id && !ids.has(id)) {
      ids.add(id);
      params.push({ id });
    }
  };

  if (Array.isArray(INITIAL_SHAPE_RINGS)) {
    INITIAL_SHAPE_RINGS.forEach(addId);
  }
  if (Array.isArray(ALL_TRENDY_RINGS)) {
    ALL_TRENDY_RINGS.forEach(addId);
  }
  if (Array.isArray(DEFAULT_FEATURED_EDIT_CONFIG?.items)) {
    DEFAULT_FEATURED_EDIT_CONFIG.items.forEach(addId);
  }

  // Next.js 16 Cache Components requires at least 1 static param for build validation
  if (params.length === 0) {
    params.push({ id: 'preview' });
  }

  return params;
}

function findProduct(id) {
  if (!id) return null;
  return (
    INITIAL_SHAPE_RINGS.find((r) => r.id === id || r.handle === id) ||
    ALL_TRENDY_RINGS.find((r) => r.id === id || r.handle === id) ||
    (DEFAULT_FEATURED_EDIT_CONFIG?.items && DEFAULT_FEATURED_EDIT_CONFIG.items.find((p) => p.id === id || p.handle === id)) ||
    null
  );
}

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const productId = resolvedParams?.id;
  const product = findProduct(productId);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://kozmajewels.com';

  if (!product) {
    return {
      metadataBase: new URL(siteUrl),
      title: "Luxury Diamond Ring Masterpiece | KOZMA JEWELS",
      description: "Explore exquisite handcrafted lab-grown diamond engagement rings and bespoke solitaires in 18K solid gold and platinum at KOZMA JEWELS.",
    };
  }

  const title = `${product.name} — Certified Diamond Solitaire Ring`;
  const description = `Shop ${product.name} at KOZMA JEWELS. Handcrafted in solid 18K gold and platinum with ${product.specs || `${product.carat || '2.00 Ct'} diamond fire`}. Includes certification, bespoke resizing, and worldwide insured courier.`;
  const imageUrl = product.image || (Array.isArray(product.images) && product.images[0]) || '/images/hero.jpg';

  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    keywords: [
      product.name,
      `${product.shape || 'diamond'} engagement ring`,
      "lab grown diamond ring",
      "solitaire diamond ring",
      "18K gold ring",
      "KOZMA JEWELS ring",
      "Kozma Jewels",
      "Kosma Jewels",
      "Cozma Jewels",
    ],
    openGraph: {
      title: `${title} | KOZMA JEWELS`,
      description,
      url: `/products/${productId}`,
      siteName: "KOZMA JEWELS",
      images: [
        {
          url: imageUrl,
          width: 800,
          height: 800,
          alt: product.name,
        },
      ],
      type: "website",
    },
    alternates: {
      canonical: `/products/${productId}`,
    },
  };
}

const ConnectionMarker = async () => {
  await connection();
  return null;
};

async function DynamicMetadataMarker() {
  return (
    <Suspense fallback={null}>
      <ConnectionMarker />
    </Suspense>
  );
}

async function ProductDetailInner({ paramsPromise }) {
  const resolvedParams = await paramsPromise;
  const product = findProduct(resolvedParams?.id);

  const productJsonLd = product
    ? {
        "@context": "https://schema.org",
        "@type": "Product",
        "name": product.name,
        "image": product.image || "/images/hero.jpg",
        "description": product.description || `Handcrafted ${product.name} in solid gold and platinum with certified lab-grown diamonds.`,
        "sku": product.sku || product.id,
        "brand": {
          "@type": "Brand",
          "name": "KOZMA JEWELS",
        },
        "offers": {
          "@type": "Offer",
          "url": `https://kozmajewels.com/products/${resolvedParams?.id}`,
          "priceCurrency": "INR",
          "price": (product.priceInr || "145000").replace(/[^0-9]/g, "") || "145000",
          "availability": "https://schema.org/InStock",
          "itemCondition": "https://schema.org/NewCondition",
        },
      }
    : null;

  return (
    <>
      {productJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
        />
      )}
      <ProductPageClient params={resolvedParams} />
    </>
  );
}

export default function ProductDetailPage({ params }) {
  return (
    <>
      <DynamicMetadataMarker />
      <Suspense
        fallback={
          <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#111210', color: '#d7bc85', letterSpacing: '0.2em', fontFamily: 'monospace' }}>
            LOADING ATELIER MASTERPIECE...
          </div>
        }
      >
        <ProductDetailInner paramsPromise={params} />
      </Suspense>
    </>
  );
}
