import "./globals.css";

export const metadata = {
  title: "KOZMAJEWELS — Luxury Jewellery",
  description: "Handcrafted, timeless jewellery to honour every chapter worth remembering. Rings, diamond cuts, earrings, and bespoke bridal jewellery.",
  keywords: "fine jewellery, diamond rings, solitaire ring, diamond shapes, bespoke jewellery, luxury jewellery, KOZMAJEWELS",
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico', sizes: 'any' },
    ],
    shortcut: '/favicon.ico',
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>{children}</body>
    </html>
  );
}
