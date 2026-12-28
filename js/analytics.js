// Google Analytics 4: visitor counts, live site only (local previews and test captures are not counted)
if (/(^|\.)balaroverseas\.com$/.test(location.hostname)) {
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=G-D6W5FLMR65';
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  gtag('js', new Date());
  gtag('config', 'G-D6W5FLMR65');
}
