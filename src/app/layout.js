import { Cormorant_Garamond, Montserrat } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata = {
  title: "KOZMAJEWELS — Luxury Jewellery",
  description: "Handcrafted, timeless jewellery to honour every chapter worth remembering. Rings, diamond cuts, earrings, and bespoke bridal jewellery.",
  keywords: "fine jewellery, diamond rings, solitaire ring, diamond shapes, bespoke jewellery, luxury jewellery, KOZMAJEWELS",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${montserrat.variable}`}>
      <body>{children}</body>
    </html>
  );
}

