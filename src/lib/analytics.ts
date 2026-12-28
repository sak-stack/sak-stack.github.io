declare global {
  interface Window {
    dataLayer: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const GA_ID_PATTERN = /^G-[A-Z0-9]+$/i;
const SCRIPT_ATTR = 'data-ga4-measurement-id';

function getMeasurementId(): string | null {
  const raw = (import.meta.env.VITE_GA_MEASUREMENT_ID ?? '').trim();
  if (!raw || !GA_ID_PATTERN.test(raw)) return null;
  return raw;
}

/**
 * Loads Google Analytics 4 (gtag.js) when VITE_GA_MEASUREMENT_ID is configured
 * with a valid G-XXXXXXXXXX measurement ID. Safely no-ops otherwise.
 */
export function initAnalytics(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const measurementId = getMeasurementId();
  if (!measurementId) return;

  if (
    typeof window.gtag === 'function' ||
    document.querySelector('script[src*="googletagmanager.com/gtag/js"]') ||
    document.querySelector(`script[${SCRIPT_ATTR}="${measurementId}"]`)
  ) {
    return;
  }

  window.dataLayer = window.dataLayer || [];
  function gtag(...args: unknown[]) {
    window.dataLayer.push(args);
  }
  window.gtag = gtag;

  gtag('js', new Date());
  gtag('config', measurementId, {
    anonymize_ip: true,
  });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  script.setAttribute(SCRIPT_ATTR, measurementId);
  document.head.appendChild(script);
}

export function trackEvent(
  eventName: string,
  params?: Record<string, string | number | boolean>
): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  window.gtag('event', eventName, params ?? {});
}
