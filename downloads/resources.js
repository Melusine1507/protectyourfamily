/* Download links work without JavaScript. Track only with analytics consent. */
(function () {
  'use strict';
  const campaign = new URLSearchParams(location.search);
  const sourceArticle = campaign.get('utm_content') || '';
  const attribution = campaign.get('utm_source') === 'blog_sidebar' &&
    campaign.get('utm_campaign') === 'free_checklists' &&
    /^[a-z0-9-]{1,100}$/.test(sourceArticle)
      ? {cta_location:'blog_sidebar',source_article:sourceArticle} : {};
  document.addEventListener('click', function(event) {
    const link = event.target.closest('a[data-checklist]');
    if (!link) return;
    try {
      if (localStorage.getItem('pyf_analytics_consent_v1') === 'yes' &&
          localStorage.getItem('pyf_owner_analytics_excluded_v1') !== 'yes' &&
          !window['ga-disable-G-7FTWVNYVLG'] && typeof window.gtag === 'function') {
        window.gtag('event','checklist_download',Object.assign({
          checklist_type:link.dataset.checklist,transport_type:'beacon'
        },attribution));
      }
    } catch (_) {}
  });
})();
