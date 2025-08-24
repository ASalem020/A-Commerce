export function initTelemetry() {
  const GA_ID = import.meta.env.VITE_GA_ID
  const SENTRY_DSN = import.meta.env.VITE_SENTRY_DSN
  const HOTJAR_ID = import.meta.env.VITE_HOTJAR_ID
  const HOTJAR_SV = import.meta.env.VITE_HOTJAR_SV || '6'
  const POSTHOG_KEY = import.meta.env.VITE_POSTHOG_KEY
  const POSTHOG_HOST = import.meta.env.VITE_POSTHOG_HOST || 'https://app.posthog.com'

  if (GA_ID) {
    // Minimal GA4 gtag loader
    const s = document.createElement('script')
    s.async = true
    s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`
    document.head.appendChild(s)
    window.dataLayer = window.dataLayer || []
    function gtag(){ window.dataLayer.push(arguments) }
    window.gtag = gtag
    gtag('js', new Date())
    gtag('config', GA_ID)
  } else {
    console.info('[telemetry] GA disabled (VITE_GA_ID not set)')
  }

  if (SENTRY_DSN) {
    // Use CDN loader to avoid bundler dependency; install @sentry/browser later if desired
    const s = document.createElement('script')
    s.async = true
    s.src = 'https://browser.sentry-cdn.com/7.120.1/bundle.min.js'
    s.crossOrigin = 'anonymous'
    s.onload = () => {
      if (window.Sentry) {
        window.Sentry.init({ dsn: SENTRY_DSN, tracesSampleRate: 1.0 })
        console.info('[telemetry] Sentry initialized (CDN)')
      }
    }
    s.onerror = () => {
      console.info('[telemetry] Failed to load Sentry CDN. To enable, install @sentry/browser or check network')
    }
    document.head.appendChild(s)
  } else {
    console.info('[telemetry] Sentry disabled (VITE_SENTRY_DSN not set)')
  }

  // Hotjar (optional)
  if (HOTJAR_ID) {
    (function(h,o,t,j,a,r){
      h.hj=h.hj||function(){(h.hj.q=h.hj.q||[]).push(arguments)};
      h._hjSettings={hjid:Number(HOTJAR_ID),hjsv:Number(HOTJAR_SV)};
      a=o.getElementsByTagName('head')[0];
      r=o.createElement('script');r.async=1;r.src=t+h._hjSettings.hjid+j+h._hjSettings.hjsv;
      a.appendChild(r);
    })(window,document,'https://static.hotjar.com/c/hotjar-','.js?sv=');
    console.info('[telemetry] Hotjar initialized')
  } else {
    console.info('[telemetry] Hotjar disabled (VITE_HOTJAR_ID not set)')
  }

  // PostHog (optional)
  if (POSTHOG_KEY) {
    (function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.async=!0,p.src=a||POSTHOG_HOST+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;void 0!==a?u=e[u]=[]:e.posthog=e.posthog||[],u.people=u.people||[];u.toString=function(t){var e="posthog";return"posthog"!==this._i&&(e+="."+this._i),t||(e+=" (stub)"),e};u.people.toString=function(){return u.toString(1)+".people (stub)"};o="capture identify alias people.set people.set_once set_config register register_once unregister opt_out_capturing has_opted_out_capturing opt_in_capturing reset isFeatureEnabled onFeatureFlags".split(" ");for(var c=0;c<o.length;c++)g(u,o[c]);e._i.push([i,s,a])},e.__SV=1)})(document,window.posthog||[]);
    window.posthog.init(POSTHOG_KEY,{api_host:POSTHOG_HOST})
    console.info('[telemetry] PostHog initialized')
  } else {
    console.info('[telemetry] PostHog disabled (VITE_POSTHOG_KEY not set)')
  }
}

export function trackPage(pathname) {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', 'page_view', { page_path: pathname })
  }
}
