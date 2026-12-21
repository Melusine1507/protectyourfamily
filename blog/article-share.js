/* Keep reader shares distinct from the author's promotional campaigns. */
(() => {
  const campaign = 'reader_share';
  function trackedLink(canonical, source, medium) {
    const url = new URL(canonical, location.origin);
    if (url.origin !== location.origin) return canonical;
    for (const key of [...url.searchParams.keys()]) {
      if (key.startsWith('utm_')) url.searchParams.delete(key);
    }
    url.hash = '';
    const slug = url.pathname.split('/').filter(Boolean).pop()?.replace(/\.html$/, '') || 'homepage';
    url.searchParams.set('utm_source', source);
    url.searchParams.set('utm_medium', medium);
    url.searchParams.set('utm_campaign', campaign);
    url.searchParams.set('utm_content', slug);
    return url.href;
  }
  function configureShares() {
    document.querySelectorAll('.article-share').forEach(group => {
      const copy = group.querySelector('[data-copy-article]');
      const canonical = copy?.dataset.copyArticle || document.querySelector('link[rel="canonical"]')?.href;
      if (!canonical) return;
      const title = document.querySelector('h1')?.textContent.trim() || document.title;
      group.querySelectorAll('a[href]').forEach(a => {
        const destination = new URL(a.href, location.href);
        const host = destination.hostname;
        if (host === 'www.linkedin.com' || host === 'linkedin.com') {
          destination.searchParams.set('url', trackedLink(canonical, 'linkedin', 'social'));
        } else if (host === 'www.facebook.com' || host === 'facebook.com') {
          destination.searchParams.set('u', trackedLink(canonical, 'facebook', 'social'));
        } else if (['twitter.com', 'www.twitter.com', 'x.com', 'www.x.com'].includes(host)) {
          destination.searchParams.set('url', trackedLink(canonical, 'x', 'social'));
        } else if (host === 'wa.me' || host === 'api.whatsapp.com') {
          destination.searchParams.set('text', title + ' ' + trackedLink(canonical, 'whatsapp', 'social'));
        } else if (destination.protocol === 'mailto:') {
          const subject = destination.searchParams.get('subject') || title;
          a.href = 'mailto:?subject=' + encodeURIComponent(subject) + '&body=' +
            encodeURIComponent(trackedLink(canonical, 'reader_email', 'email'));
          return;
        } else return;
        a.href = destination.href;
      });
      if (copy) copy.dataset.copyArticle = trackedLink(canonical, 'reader_copy', 'referral');
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', configureShares);
  else configureShares();
  document.addEventListener('click', async e => {
    const b = e.target.closest?.('[data-copy-article]');
    if (!b) return;
    const url = b.dataset.copyArticle;
    const label = b.querySelector('span');
    try {
      await navigator.clipboard.writeText(url);
      if (label) {
        label.textContent = 'Copied!';
        setTimeout(() => { label.textContent = 'Copy link'; }, 2500);
      }
    } catch (err) {
      window.prompt('Copy this article link:', url);
    }
  });
})();

/* Start the desktop sticky book panel alongside the article's lead picture. */
(() => {
  function alignBookPanels() {
    document.querySelectorAll('.reading').forEach(reading => {
      const article = reading.querySelector(':scope > article');
      const guide = reading.querySelector(':scope > .guide-stack');
      const leadImage = article?.querySelector(':scope > figure img');
      if (!guide || !leadImage) return;

      // A full-height grid rail preserves the sticky panel's scrolling range.
      const rail = document.createElement('div');
      rail.className = 'guide-rail';
      guide.before(rail);
      rail.appendChild(guide);

      let lastOffset = -1;
      function align() {
        guide.style.setProperty('--guide-stack-height', guide.getBoundingClientRect().height + 'px');
        const offset = Math.max(0, leadImage.getBoundingClientRect().top -
          reading.getBoundingClientRect().top);
        if (offset === lastOffset) return;
        rail.style.setProperty('--lead-image-offset', offset + 'px');
        lastOffset = offset;
      }
      align();
      window.addEventListener('resize', align, { passive: true });
      if (typeof ResizeObserver !== 'undefined') {
        const observer = new ResizeObserver(align);
        observer.observe(article);
        observer.observe(guide);
        // Header wrapping can move the lead image without changing its size.
        for (const child of article.children) {
          observer.observe(child);
          if (child.contains(leadImage)) break;
        }
      }
      if (document.fonts) document.fonts.ready.then(align);
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', alignBookPanels, { once: true });
  } else alignBookPanels();
})();

/* Measure sidebar CTA clicks without relying only on internal campaign tags. */
document.addEventListener('click', e => {
  const link = e.target.closest?.('[data-checklist-sidebar]');
  if (!link) return;
  try {
    if (localStorage.getItem('pyf_analytics_consent_v1') !== 'yes' || window['ga-disable-G-7FTWVNYVLG'] || typeof window.gtag !== 'function') return;
    const article = new URL(link.href).searchParams.get('utm_content') || location.pathname.split('/').pop().replace(/\.html$/, '');
    window.gtag('event','checklist_sidebar_click',{cta_location:'blog_sidebar',source_article:article,transport_type:'beacon'});
  } catch (_) {}
}, true);
