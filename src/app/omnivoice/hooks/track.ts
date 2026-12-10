/** Google Analytics events (the site-wide gtag is loaded in app/layout.tsx). Never pass personal data. */
export function track(event: string, params: Record<string, string | number> = {}) {
  const w = window as Window & { gtag?: (...args: unknown[]) => void };
  w.gtag?.('event', event, params);
}
