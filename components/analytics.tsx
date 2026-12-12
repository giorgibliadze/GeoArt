'use client';

import Script from 'next/script';
import {useEffect} from 'react';
import {usePathname} from 'next/navigation';
import {localeFromPathname} from '@/lib/i18n';
import {contacts,siteUrl} from '@/lib/config';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    geoartAnalytics?: {id: string; path?: string};
  }
}

const id = process.env.NEXT_GA_MEASUREMENT_ID?.trim();
const enabled = process.env.NODE_ENV === 'production' && !!id && /^G-[A-Z0-9]+$/.test(id);

export function Analytics() {
  const pathname = usePathname();
  useEffect(() => {
    if (!enabled || !id) return;
    window.dataLayer = window.dataLayer || [];
    // gtag's documented queue format uses an Arguments object.
    // eslint-disable-next-line prefer-rest-params
    window.gtag = window.gtag || function () { window.dataLayer!.push(arguments); };
    if (!window.geoartAnalytics) {
      window.geoartAnalytics = {id};
      window.gtag('js', new Date());
      window.gtag('config', id, {send_page_view: false, allow_google_signals: false});
    }
    // Ignore fragments and query strings, including any personal data in them.
    if (window.geoartAnalytics.path !== pathname) {
      window.geoartAnalytics.path = pathname;
      window.gtag('event', 'page_view', {
        send_to: id, page_location: new URL(pathname, siteUrl).href,
        page_path: pathname, page_title: document.title,
        language: localeFromPathname(pathname), page_referrer: '',
      });
    }
  }, [pathname]);

  useEffect(() => {
    if (!enabled) return;
    const onClick = (event: MouseEvent) => {
      const anchor = event.target instanceof Element ? event.target.closest('a') : null;
      if (!anchor) return;
      const index = contacts.findIndex(contact => contact.href === anchor.getAttribute('href'));
      if (index < 0) return;
      const location = anchor.closest('footer') ? 'footer' : anchor.closest('#contact') ? 'contact' : null;
      if (!location) return;
      window.gtag?.('event', ['click_phone', 'click_email', 'click_facebook'][index], {
        send_to: id, page: window.location.pathname,
        language: localeFromPathname(window.location.pathname), link_location: location,
        page_location: new URL(window.location.pathname, siteUrl).href,
        page_referrer: '', transport_type: 'beacon',
      });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  return enabled ? <Script id="google-analytics" src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="afterInteractive"/> : null;
}
