import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://kozmajewels.com';

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#111210',
};

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "KOZMA JEWELS — Luxury Fine Jewellery & Lab Grown Diamonds",
    template: "%s | KOZMA JEWELS",
  },
  description: "Official KOZMA JEWELS (KOZMAJEWELS) flagship atelier. Mastercrafted IGI-certified lab grown diamond engagement rings, solitaires, earrings, and bespoke bridal jewellery in solid 18K gold and platinum with insured worldwide delivery.",
  applicationName: "KOZMA JEWELS",
  authors: [{ name: "KOZMA JEWELS Atelier" }],
  generator: "Next.js",
  keywords: [
    // Official Brand Names
    "KOZMAJEWELS",
    "KOZMA JEWELS",
    "Kozma Jewels",
    "Kozma Jewelers",
    "Kozma Jewelry",
    "Kozma Jewellery",
    "Kozma Diamonds",
    "Kozma Atelier",
    "Kozma Fine Jewellery",
    "Kozma Solitaires",
    "Kozma Bridal",

    // Common Misspellings & Typo Search Queries (Ensures ranking even with user typos)
    "Kosma Jewels",
    "KosmaJewels",
    "Kosma Jewelry",
    "Kosma Jewellery",
    "Kosma Jewelers",
    "Cozma Jewels",
    "CozmaJewels",
    "Cozma Jewelry",
    "Cozma Jewellery",
    "Kozma Jewelars",
    "Kozma Jewellary",
    "Kozma Jewellers",
    "Kozma Jewler",
    "Kozma Jewelery",
    "Kozma Jwellery",
    "Kozma Jewls",
    "Kozma Jwellers",
    "Kozmajewellars",
    "Kozma diamond ring",
    "Kozma lab grown",

    // High-Intent Commercial Diamond & Jewellery Keywords
    "lab grown diamond engagement rings",
    "lab grown diamond solitaires",
    "certified lab created diamonds",
    "18K solid gold diamond rings",
    "platinum solitaire diamond ring",
    "oval diamond engagement ring",
    "emerald cut diamond ring",
    "round brilliant solitaire",
    "pear cut diamond engagement ring",
    "radiant cut diamond solitaire",
    "marquise diamond ring",
    "cushion cut diamond ring",
    "bespoke bridal jewellery India",
    "custom engagement rings Mumbai",
    "fine jewellery atelier",
    "buy diamond ring online India",
    "IGI certified lab grown diamonds",
  ],
  creator: "KOZMA JEWELS",
  publisher: "KOZMA JEWELS",
  formatDetection: {
    email: true,
    address: true,
    telephone: true,
  },
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "KOZMA JEWELS — Haute Joaillerie & Lab Grown Diamonds",
    description: "Official Flagship Store: Handcrafted lab-grown diamond engagement rings, certified solitaires, and bespoke bridal commissions in 18K solid gold and platinum.",
    url: siteUrl,
    siteName: "KOZMA JEWELS",
    images: [
      {
        url: "/icon-512.png",
        width: 512,
        height: 512,
        alt: "KOZMA JEWELS Official Emblem",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "KOZMA JEWELS — Luxury Diamonds & Fine Jewellery",
    description: "Exquisite handcrafted engagement rings, certified lab grown diamonds, and bespoke bridal commissions in solid gold and platinum.",
    images: ["/icon-512.png"],
    creator: "@kozmajewels",
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    shortcut: "/favicon.ico",
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  category: "Jewellery",
};

// Rich Structured Data (JSON-LD) for Google Search Engine Knowledge Graph & Rich Snippets
const organizationSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["JewelryStore", "OnlineStore", "Organization"],
      "@id": `${siteUrl}/#organization`,
      "name": "KOZMA JEWELS",
      "alternateName": [
        "KOZMAJEWELS",
        "Kozma Jewels",
        "Kozma Jewelers",
        "Kozma Jewelry",
        "Kozma Jewellery",
        "Kozma Diamonds",
        "Kosma Jewels",
        "KosmaJewels",
        "Cozma Jewels",
        "CozmaJewels",
        "Kozma Jewelars",
        "Kozma Jewellary",
        "Kozma Jewellers",
      ],
      "url": siteUrl,
      "logo": {
        "@type": "ImageObject",
        "url": `${siteUrl}/icon-512.png`,
        "width": 512,
        "height": 512,
        "caption": "KOZMA JEWELS Emblem",
      },
      "image": `${siteUrl}/images/hero.jpg`,
      "description": "KOZMA JEWELS is a luxury haute joaillerie atelier specializing in IGI-certified lab grown diamond engagement rings, solitaires, and bespoke bridal commissions in 18K gold and platinum.",
      "telephone": "+91 98765 43210",
      "email": "concierge@kozmajewels.com",
      "priceRange": "$$$$",
      "currenciesAccepted": "USD, INR, EUR, GBP, AED",
      "paymentAccepted": "Cash on Delivery, Credit Card, Debit Card, UPI, Net Banking, Bank Wire",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "Bandra Kurla Complex, Atelier Suite 402",
        "addressLocality": "Mumbai",
        "addressRegion": "Maharashtra",
        "postalCode": "400051",
        "addressCountry": "IN",
      },
      "geo": {
        "@type": "GeoCoordinates",
        "latitude": 19.0657,
        "longitude": 72.8687,
      },
      "openingHoursSpecification": [
        {
          "@type": "OpeningHoursSpecification",
          "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
          "opens": "10:00",
          "closes": "20:00",
        },
      ],
      "sameAs": [
        "https://instagram.com/",
        "https://facebook.com/",
        "https://wa.me/919876543210",
      ],
      "hasOfferCatalog": {
        "@type": "OfferCatalog",
        "name": "KOZMA JEWELS Haute Joaillerie Collections",
        "itemListElement": [
          {
            "@type": "OfferCatalog",
            "name": "Lab-Grown Diamond Engagement Rings",
          },
          {
            "@type": "OfferCatalog",
            "name": "Diamond Solitaire Rings",
          },
          {
            "@type": "OfferCatalog",
            "name": "Moissanite Fine Rings",
          },
          {
            "@type": "OfferCatalog",
            "name": "Bespoke Bridal Jewellery",
          },
        ],
      },
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      "url": siteUrl,
      "name": "KOZMA JEWELS",
      "alternateName": [
        "KOZMAJEWELS",
        "Kozma Jewels",
        "Kosma Jewels",
        "Kozma Jewellery",
      ],
      "publisher": {
        "@id": `${siteUrl}/#organization`,
      },
      "potentialAction": {
        "@type": "SearchAction",
        "target": {
          "@type": "EntryPoint",
          "urlTemplate": `${siteUrl}/?search={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
      "inLanguage": "en-US",
    },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
