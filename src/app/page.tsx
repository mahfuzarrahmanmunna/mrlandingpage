import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { FinalCta } from "@/components/sections/FinalCta";
import { Footer } from "@/components/sections/Footer";
import { Header } from "@/components/sections/Header";
import { Hero } from "@/components/sections/Hero";
import { OrderSection } from "@/components/sections/OrderSection";
import { Specifications } from "@/components/sections/Specifications";
import { TrustHighlights } from "@/components/sections/TrustHighlights";
import { VariantSelector } from "@/components/sections/VariantSelector";
import { WhyChoose } from "@/components/sections/WhyChoose";
import { EnquiryForm } from "@/components/storefront/EnquiryForm";
import { GoogleTagManager } from "@/components/storefront/GoogleTagManager";
import { MetaPixel } from "@/components/storefront/MetaPixel";
import { StickyBar } from "@/components/storefront/StickyBar";
import { StorefrontAnalytics } from "@/components/storefront/StorefrontAnalytics";
import { StorefrontProvider } from "@/components/storefront/StorefrontProvider";
import { FloatingContactButtons } from "@/components/ui/FloatingContactButtons";
import { absoluteUrl, jsonLd, keywords, organizationJsonLd, productJsonLd, seoDescription, seoTitle } from "@/lib/seo";
import { textFor } from "@/lib/site-text";
import { getStorefront } from "@/lib/storefront";
import type { PublicProduct, PublicSettings } from "@/lib/types";

export async function generateMetadata(): Promise<Metadata> {
  const { product, settings } = await getStorefront();
  if (!product) {
    return {
      title: settings.brandName,
      description: settings.hero.subheadline || `${settings.brandName} — ঘড়ি।`,
      alternates: { canonical: "/" },
      robots: { index: false, follow: true },
    };
  }
  const title = seoTitle(product, settings);
  const description = seoDescription(product, settings);
  return {
    title,
    description,
    keywords: keywords(product, settings),
    alternates: { canonical: "/", languages: { "bn-BD": "/", "x-default": "/" } },
    category: "ঘড়ি",
    openGraph: {
      type: "website",
      url: "/",
      siteName: settings.brandName,
      title,
      description,
      locale: settings.currency.code === "BDT" ? "bn_BD" : "en_US",
      ...(product.videoUrl ? { videos: [{ url: absoluteUrl(product.videoUrl), type: "video/mp4" }] } : {}),
    },
    twitter: { card: "summary_large_image", title, description },
    // Preview/demo content stays out of search until the owner publishes real data.
    robots: product.isDemo
      ? { index: false, follow: false }
      : { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  };
}

async function copyrightYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

function StructuredData({ product, settings }: { product: PublicProduct; settings: PublicSettings }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(organizationJsonLd(settings))} />
      {/* Product data only for real listings — never for preview/demo content. */}
      {product.isDemo ? null : (
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(productJsonLd(product, settings))} />
      )}
    </>
  );
}

// function PreviewNotice() {
//   return (
//     <div className="border-b border-white/10 bg-ink px-4 py-2.5 text-center text-xs leading-relaxed tracking-wide text-porcelain/85">
//       <span className="mr-2 inline-flex items-center gap-2 font-semibold uppercase tracking-[0.18em] text-champagne-soft">
//         <span aria-hidden className="size-1.5 rounded-full bg-champagne" />
//         Preview
//       </span>
//       Supplier photos and specifications are for reference; verify the received batch and set live pricing, stock and delivery details before publishing.
//     </div>
//   );
// }

export default async function Home() {
  const [{ product, settings, connected }, year] = await Promise.all([getStorefront(), copyrightYear()]);
  const t = textFor(settings.texts);

  if (!product || product.variants.length === 0) {
    return (
      <>
        <GoogleTagManager />
        <MetaPixel />
        <Header brandName={settings.brandName} logoUrl={settings.logoUrl} announcement={settings.announcement} texts={settings.texts} />
        <main id="main" className="mx-auto grid min-h-[70vh] max-w-3xl place-items-center px-6 text-center">
          <div>
            <p className="label text-champagne-ink">{settings.brandName}</p>
            <h1 lang="bn" className="display mt-6 text-5xl text-ink">{t("emptyTitle")}</h1>
            {t("emptyText") ? <p lang="bn" className="mt-6 text-graphite">{t("emptyText")}</p> : null}
          </div>
        </main>
        <Footer settings={settings} year={year} />
        <FloatingContactButtons settings={settings} />
      </>
    );
  }

  return (
    <StorefrontProvider product={product} settings={settings} connected={connected}>
      <GoogleTagManager />
      <MetaPixel />
      <StorefrontAnalytics />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-ink focus:px-4 focus:py-3 focus:text-porcelain"
      >
        {t("a11ySkip")}
      </a>
      {/* {product.isDemo || !connected ? <PreviewNotice /> : null} */}
      <Header brandName={settings.brandName} logoUrl={settings.logoUrl} announcement={settings.announcement} texts={settings.texts} />
      <main id="main" lang="bn" className="bg-ivory">
        <div className="relative isolate overflow-x-clip bg-[radial-gradient(70%_60%_at_25%_0%,#f3ecdd_0%,transparent_70%),linear-gradient(180deg,#f7f3eb_0%,var(--ivory)_60%)]">
          <div className="relative z-10">
            <Hero />
          </div>
        </div>
        <TrustHighlights items={settings.trustHighlights} label={t("a11yTrust")} />
        <Specifications product={product} t={t} />
        <VariantSelector />
        <OrderSection t={t} />
        <WhyChoose brandName={settings.brandName} items={settings.whyChoose} testimonials={settings.testimonials} t={t} />
        <FinalCta title={product.title} image={product.images[0]} cod={settings.codEnabled} t={t} />
      </main>
      <Footer settings={settings} year={year} enquiry={<EnquiryForm />} />
      <StickyBar />
      <FloatingContactButtons settings={settings} />
      <MotionProvider />
      <StructuredData product={product} settings={settings} />
    </StorefrontProvider>
  );
}
