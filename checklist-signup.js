/* Newsletter lead magnet. The Mailchimp embedded-form JSONP response
 * acknowledges a submission, not necessarily a confirmed double opt-in. */
(function () {
  'use strict';
  const form = document.getElementById('checklist-signup');
  const status = document.getElementById('checklist-status');
  const downloads = document.getElementById('checklist-downloads');
  if (!form || !status || !downloads) return;
  const button = form.querySelector('button[type=submit]');
  let pending = false;
  const campaign = new URLSearchParams(location.search);
  const sidebarAttribution = campaign.get('utm_source') === 'blog_sidebar' && campaign.get('utm_campaign') === 'free_checklists' && /^[a-z0-9-]{1,100}$/.test(campaign.get('utm_content') || '') ? {cta_location:'blog_sidebar',source_article:campaign.get('utm_content')} : {};
  function track(name, params) {
    try {
      if (localStorage.getItem('pyf_analytics_consent_v1') === 'yes' &&
          !window['ga-disable-G-7FTWVNYVLG'] && typeof window.gtag === 'function') {
        window.gtag('event', name, Object.assign({transport_type:'beacon'}, sidebarAttribution, params || {}));
      }
    } catch (_) {}
  }
  function unlock() {
    downloads.hidden = false;
    status.textContent = 'Your request was accepted. Your checklists are below. If Mailchimp asks you to confirm your subscription, check your inbox.';
    form.reset();
    downloads.scrollIntoView({block:'nearest',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  }
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (pending || !form.reportValidity()) return;
    pending = true;
    button.disabled = true;
    status.textContent = 'Submitting your request…';
    const endpoint = new URL(form.action);
    endpoint.pathname = endpoint.pathname.replace(/\/post$/, '/post-json');
    const callback = 'pyfMailchimp_' + Date.now() + '_' + Math.random().toString(36).slice(2);
    for (const [name,value] of new FormData(form)) endpoint.searchParams.set(name,value);
    endpoint.searchParams.set('c',callback);
    const script = document.createElement('script');
    let finished = false;
    let timer;
    function finish(message) {
      if (finished) return false;
      finished = true;
      clearTimeout(timer);
      script.remove();
      // Accommodate a delayed network response without granting access.
      window[callback] = function(){};
      setTimeout(function(){ delete window[callback]; },60000);
      pending = false;
      button.disabled = false;
      if (message) status.textContent = message;
      return true;
    }
    window[callback] = function (response) {
      if (!finish()) return;
      if (response && response.result === 'success') {
        track('newsletter_signup_accepted');
        unlock();
      } else if (response && /already subscribed/i.test(String(response.msg || ''))) {
        downloads.hidden = false;
        status.textContent = 'This address is already subscribed. Your checklists are below.';
      } else {
        status.textContent = 'Your request could not be accepted. Check your email address and try again.';
      }
    };
    script.onerror = function(){finish('The newsletter service could not be reached. Please try again.');};
    timer = setTimeout(function(){finish('The newsletter service took too long to respond. Please try again.');},15000);
    script.src = endpoint.toString();
    document.head.appendChild(script);
  });
  downloads.addEventListener('click', function(event) {
    const link = event.target.closest('a[data-checklist]');
    if (link && !downloads.hidden) track('checklist_download',{checklist_type:link.dataset.checklist});
  });
})();