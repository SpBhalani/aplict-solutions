import Script from 'next/script';

/** GA4 property for aplictsolutions.com. */
export const GA_ID = 'G-8N79TT4KE8';

/**
 * Site-wide GA4 tag. Loads only in production builds, so local development does not count as traffic.
 * Admin pages are excluded with Google's ga-disable flag. Page views on client-side navigation are sent by
 * GA4 enhanced measurement ("Page changes based on browser history events", on by default).
 */
export default function GoogleAnalytics() {
  if (process.env.NODE_ENV !== 'production') return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      <Script id="google-analytics" strategy="afterInteractive">
        {`window['ga-disable-${GA_ID}'] = /^\\/admin(\\/|$)/.test(location.pathname);
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_ID}');`}
      </Script>
    </>
  );
}
