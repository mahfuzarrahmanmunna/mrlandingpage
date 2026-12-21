import Script from "next/script";

/**
 * Google Analytics 4 (gtag.js), loaded directly — no GTM container needed.
 * Set NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX to turn it on.
 *
 * Don't also add a GA4 tag inside GTM for the same property, or every visit is counted twice.
 * Age/gender reports need "Google signals" switched on in GA4 Admin → Data collection.
 */
export function GoogleAnalytics() {
  const id = gaMeasurementId();
  if (!id) return null;

  return (
    <>
      <Script id="ga4-loader" src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="afterInteractive" />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${id}',{allow_google_signals:true,allow_ad_personalization_signals:true});(window.__gtagPending||[]).forEach(function(a){gtag.apply(null,a);});window.__gtagPending=[];`}
      </Script>
    </>
  );
}

export function gaMeasurementId() {
  const id = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
  return id && /^G-[A-Z0-9]+$/.test(id) ? id : null;
}
