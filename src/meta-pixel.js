/**
 * Meta Pixel for sevenaii.com.
 * Set the Pixel ID here, or use VITE_META_PIXEL_ID in .env / Vercel.
 */
const HARDCODED_PIXEL_ID = '1419410637059642';
const GA_MEASUREMENT_ID = 'G-KR40S8LBM2';
const HARDCODED_DOMAIN_VERIFY = '';

const viteEnv = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {};
const PIXEL_ID = String(
  (typeof window !== 'undefined' && window.SEVENAI_META_PIXEL_ID) ||
    viteEnv.VITE_META_PIXEL_ID ||
    HARDCODED_PIXEL_ID ||
    ''
).trim();

const DOMAIN_VERIFY = String(
  (typeof window !== 'undefined' && window.SEVENAI_META_DOMAIN_VERIFY) ||
    viteEnv.VITE_META_DOMAIN_VERIFY ||
    HARDCODED_DOMAIN_VERIFY ||
    ''
).trim();

const CONSENT_KEY = 'sevenai_tracking_consent_v2';
const OLD_CONSENT_KEY = 'sevenai_ads_consent';
const CONTACT_SESSION_KEY = 'sevenai_meta_contact_fired';

let pixelReady = false;
let analyticsReady = false;
let listenersBound = false;

function getConsent() {
  try {
    const saved = JSON.parse(localStorage.getItem(CONSENT_KEY) || 'null');
    if (saved && typeof saved.analytics === 'boolean' && typeof saved.ads === 'boolean') return saved;
  } catch {
    /* ignore */
  }
  return null;
}

function setConsent(value) {
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify(value));
    localStorage.removeItem(OLD_CONSENT_KEY);
  } catch {
    /* ignore */
  }
}

function enableAnalytics() {
  if (!GA_MEASUREMENT_ID || analyticsReady) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  window.gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  window.gtag('consent', 'update', { analytics_storage: 'granted' });
  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID);
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`;
  document.head.appendChild(script);
  analyticsReady = true;
}

function applyConsent(consent) {
  if (consent.analytics) enableAnalytics();
  if (consent.ads) enablePixel();
}

function savePreferences(consent, banner) {
  const previous = getConsent();
  setConsent(consent);
  banner.remove();
  if (previous && ((previous.analytics && !consent.analytics) || (previous.ads && !consent.ads))) {
    location.reload();
    return;
  }
  applyConsent(consent);
}

function sprintValue() {
  return {
    value: 597,
    currency: 'EUR',
    content_name: 'Creative Testing Sprint',
    content_category: 'AI UGC ads',
  };
}

function injectDomainVerify() {
  if (!DOMAIN_VERIFY) return;
  if (document.querySelector('meta[name="facebook-domain-verification"]')) return;
  const meta = document.createElement('meta');
  meta.name = 'facebook-domain-verification';
  meta.content = DOMAIN_VERIFY;
  document.head.appendChild(meta);
}

function installFbqStub() {
  if (window.fbq) return;
  const n = (window.fbq = function () {
    n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
  });
  if (!window._fbq) window._fbq = n;
  n.push = n;
  n.loaded = true;
  n.version = '2.0';
  n.queue = [];
}

function loadFbevents() {
  if (document.querySelector('script[src*="fbevents.js"]')) return;
  const t = document.createElement('script');
  t.async = true;
  t.src = 'https://connect.facebook.net/en_US/fbevents.js';
  const s = document.getElementsByTagName('script')[0];
  s.parentNode.insertBefore(t, s);
}

function track(event, params, userData) {
  if (!pixelReady || typeof window.fbq !== 'function') return;
  const payload = params ? { ...params } : undefined;
  if (userData && (userData.em || userData.fn || userData.ph)) {
    window.fbq('track', event, payload || {}, userData);
    return;
  }
  window.fbq('track', event, payload);
}

function bindConversionListeners() {
  if (listenersBound) return;
  listenersBound = true;

  document.addEventListener(
    'click',
    (e) => {
      const link = e.target.closest('a[href="#formulario"], a[href="#contacto"], a[href="/#formulario"], a[href="/#contacto"], a[href*="/#formulario"], a[href*="/#contacto"]');
      if (!link) return;
      try {
        if (sessionStorage.getItem(CONTACT_SESSION_KEY)) return;
        sessionStorage.setItem(CONTACT_SESSION_KEY, '1');
      } catch {
        /* continue */
      }
      track('Contact', {
        content_name: (link.textContent || 'Submit brief').replace(/\s+/g, ' ').trim().slice(0, 80),
      });
    },
    true
  );
}

function fireLandingEvents() {
  track('PageView');
  const path = location.pathname.replace(/\/$/, '') || '/';
  if (path === '/creative-testing-sprint' || path.endsWith('/creative-testing-sprint')) {
    track('ViewContent', sprintValue());
  }
}

function enablePixel() {
  if (!PIXEL_ID || pixelReady) return;
  installFbqStub();
  loadFbevents();
  window.fbq('consent', 'grant');
  window.fbq('init', PIXEL_ID);
  pixelReady = true;
  fireLandingEvents();
  bindConversionListeners();
}

function injectBannerStyles() {
  if (document.getElementById('sevenai-cookie-styles')) return;
  const style = document.createElement('style');
  style.id = 'sevenai-cookie-styles';
  style.textContent = `
    #sevenai-cookie-banner {
      position: fixed;
      z-index: 70;
      left: 16px;
      right: 16px;
      bottom: calc(16px + env(safe-area-inset-bottom));
      max-width: 640px;
      margin: 0 auto;
      padding: 18px 20px;
      border-radius: 18px;
      background: #111111;
      color: #fff;
      box-shadow: 0 18px 50px rgba(0,0,0,.28);
      font-family: Inter, -apple-system, BlinkMacSystemFont, sans-serif;
    }
    #sevenai-cookie-banner p {
      margin: 0 0 14px;
      font-size: 13px;
      line-height: 1.55;
      color: #e5e5ea;
    }
    #sevenai-cookie-banner a { color: #d8b4fe; }
    #sevenai-cookie-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    #sevenai-cookie-actions button {
      border: 0;
      cursor: pointer;
      border-radius: 999px;
      padding: 9px 16px;
      font-size: 12px;
      font-weight: 700;
    }
    #sevenai-cookie-accept { background: #9333ea; color: #fff; }
    #sevenai-cookie-reject { background: #fff; color: #111; }
    #sevenai-cookie-save { background: #292929; color: #fff; border: 1px solid #777 !important; }
    #sevenai-cookie-options { display: flex; flex-wrap: wrap; gap: 8px 18px; margin: 0 0 14px; }
    #sevenai-cookie-options label { color: #fff; font-size: 13px; cursor: pointer; }
    #sevenai-cookie-options input { margin-right: 6px; accent-color: #9333ea; }
  `;
  document.head.appendChild(style);
}

function showConsentBanner() {
  if (document.getElementById('sevenai-cookie-banner')) return;
  injectBannerStyles();
  const banner = document.createElement('div');
  banner.id = 'sevenai-cookie-banner';
  banner.setAttribute('role', 'dialog');
  banner.setAttribute('aria-label', 'Cookie preferences');
  const consent = getConsent();
  banner.innerHTML = `<p>We use Google Analytics to measure visits and the Meta pixel to measure ads. Choose what to allow; you can keep browsing if you reject both. Learn more in our <a href="/cookies">Cookie Policy</a>.</p>
       <div id="sevenai-cookie-options">
         <label><input type="checkbox" id="sevenai-cookie-analytics" ${consent?.analytics ? 'checked' : ''}> Analytics</label>
         <label><input type="checkbox" id="sevenai-cookie-ads" ${consent?.ads ? 'checked' : ''}> Advertising</label>
       </div>
       <div id="sevenai-cookie-actions">
         <button type="button" id="sevenai-cookie-accept">Accept all</button>
         <button type="button" id="sevenai-cookie-save">Save preferences</button>
         <button type="button" id="sevenai-cookie-reject">Reject all</button>
       </div>`;
  document.body.appendChild(banner);
  document.getElementById('sevenai-cookie-accept').addEventListener('click', () => {
    savePreferences({ analytics: true, ads: true }, banner);
  });
  document.getElementById('sevenai-cookie-save').addEventListener('click', () => {
    savePreferences({
      analytics: document.getElementById('sevenai-cookie-analytics').checked,
      ads: document.getElementById('sevenai-cookie-ads').checked,
    }, banner);
  });
  document.getElementById('sevenai-cookie-reject').addEventListener('click', () => {
    savePreferences({ analytics: false, ads: false }, banner);
  });
}

function boot() {
  injectDomainVerify();
  window.sevenaiOpenConsentPreferences = showConsentBanner;
  window.sevenaiTrack = function (event, params, userData) {
    if (!pixelReady) return;
    track(event, params, userData);
  };
  window.sevenaiTrackLead = function (userData) {
    window.sevenaiTrack('Lead', sprintValue(), userData || {});
  };
  window.sevenaiTrackSchedule = function (userData) {
    window.sevenaiTrack('Schedule', sprintValue(), userData || {});
  };

  const consent = getConsent();
  if (consent) {
    applyConsent(consent);
  } else {
    if (document.body) showConsentBanner();
    else document.addEventListener('DOMContentLoaded', showConsentBanner);
  }
}

boot();
