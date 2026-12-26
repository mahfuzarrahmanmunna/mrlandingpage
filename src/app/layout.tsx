import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Hind_Siliguri, Manrope } from "next/font/google";
import { siteUrl } from "@/lib/env";
import "./globals.css";

// Fonts are not preloaded: on mobile data they would delay the main product photo.
// Text shows at once in the phone's own font and swaps when these arrive.
const body = Manrope({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  preload: false,
});

// Bengali copy: Hind Siliguri is the familiar, highly legible Bangla face for BD readers.
const bengali = Hind_Siliguri({
  variable: "--font-bengali",
  subsets: ["bengali"],
  weight: ["400", "600", "700"],
  display: "swap",
  preload: false,
});

// Refined serif, used only for the wordmark and a few Latin display accents.
const display = Cormorant_Garamond({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: "এমআর ইম্পেরিয়াল", template: "%s" },
  applicationName: "এমআর ইম্পেরিয়াল",
  creator: "এমআর ইম্পেরিয়াল",
  publisher: "এমআর ইম্পেরিয়াল",
  formatDetection: { telephone: false },
  // Google Search Console / Bing Webmaster verification (set the codes in env).
  verification: {
    ...(process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : {}),
    ...(process.env.BING_SITE_VERIFICATION ? { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION } } : {}),
  },
  // Geo targeting: tells search and AI engines the store serves Bangladesh.
  other: {
    "geo.region": "BD",
    "geo.placename": "Bangladesh",
    "geo.position": "23.8103;90.4125",
    ICBM: "23.8103, 90.4125",
    "content-language": "bn-BD",
  },
};

export const viewport: Viewport = {
  themeColor: "#fbfaf7",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="bn" data-scroll-behavior="smooth" className={`${body.variable} ${bengali.variable} ${display.variable} antialiased`}>
      <body className="min-h-dvh bg-ivory text-ink">
        {children}
      </body>
    </html>
  );
}
