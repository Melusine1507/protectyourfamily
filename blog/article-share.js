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
