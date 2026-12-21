import Script from "next/script";

/** Public GTM container ID — visible in page HTML by design. Override with NEXT_PUBLIC_GTM_ID. */
const DEFAULT_CONTAINER_ID = "GTM-WNRHN448";

/** Loads after the page itself; events fired earlier wait in `dataLayer`. */
export function GoogleTagManager() {
  const containerId = process.env.NEXT_PUBLIC_GTM_ID?.trim() || DEFAULT_CONTAINER_ID;
  if (!/^GTM-[A-Z0-9]+$/.test(containerId)) return null;

  return (
    <>
      <Script id="gtm-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];window.dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});`}
      </Script>
      <Script
        id="gtm-loader"
        src={`https://www.googletagmanager.com/gtm.js?id=${containerId}`}
        strategy="lazyOnload"
      />
      <noscript>
        <iframe
          src={`https://www.googletagmanager.com/ns.html?id=${containerId}`}
          height="0"
          width="0"
          title="Google Tag Manager"
          style={{ display: "none", visibility: "hidden" }}
        />
      </noscript>
    </>
  );
}