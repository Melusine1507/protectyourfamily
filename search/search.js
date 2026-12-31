'use strict';
(() => {
  const form = document.getElementById('search-form'), query = document.getElementById('search-query'), category = document.getElementById('search-category');
  const status = document.getElementById('search-status'), results = document.getElementById('search-results'), more = document.getElementById('search-more');
  const params = new URLSearchParams(location.search);
  query.value = (params.get('q') || '').slice(0, 150);
  category.value = params.get('category') || '';
  let documents = [], matches = [], shown = 0, ready = false, failed = false;
  const limit = 20;
  const normalize = value => String(value || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const words = value => normalize(value).match(/[\p{L}\p{N}]+/gu) || [];
  const decode = value => {
    const doc = new DOMParser().parseFromString(String(value || ''), 'text/html');
    return (doc.body.textContent || '').replace(/\s+/g,' ').trim();
  };
  function prepare(raw) {
    const doc = {...raw};
    for (const field of ['title','description','body','location']) doc[field] = decode(doc[field]);
    doc.fields = ['title','description','location','body'].map(field => words(doc[field]));
    return doc;
  }
  function tokenMatches(term, token) {
    return token === term || (term.length >= 3 && token.startsWith(term)) ||
      (term.length >= 5 && term.endsWith('s') && token === term.slice(0,-1));
  }
  function score(doc, terms) {
    let total = 0;
    for (const term of terms) {
      const hits = doc.fields.map(field => field.reduce((count, token) => count + Number(tokenMatches(term, token)), 0));
      if (!hits.some(Boolean)) return -1;
      total += (hits[0] ? 20 : 0) + (hits[1] ? 9 : 0) + (hits[2] ? 12 : 0) + Math.min(hits[3], 5);
    }
    if (terms.length > 1 && normalize(doc.title).includes(terms.join(' '))) total += 18;
    return total;
  }
  function excerpt(doc, terms) {
    if (!terms.length || terms.every(t => words(doc.description).some(w => tokenMatches(t,w)))) return doc.description || doc.body.slice(0, 220);
    const editorialBody = doc.body.replace(/^.*?\bShare:\s*LinkedIn\s*Facebook\s*X\s*WhatsApp\s*Email\s*Copy link\s*/i, '');
    const bodyWords = editorialBody.split(/\s+/);
    const first = bodyWords.findIndex(w => terms.some(t => words(w).some(token => tokenMatches(t,token))));
    if (first < 0) return doc.description || editorialBody.slice(0, 220);
    const start = Math.max(0, first - 10), end = Math.min(bodyWords.length, start + 35);
    return (start ? '…' : '') + bodyWords.slice(start,end).join(' ') + (end < bodyWords.length ? '…' : '');
  }
  function highlighted(node, str, terms) {
    for (const part of str.split(/(\s+)/)) {
      if (terms.some(term => words(part).some(token => tokenMatches(term,token)))) {
        const mark = document.createElement('mark'); mark.textContent = part; node.append(mark);
      } else node.append(document.createTextNode(part));
    }
  }
  function renderNext() {
    const terms = words(query.value);
    const next = matches.slice(shown, shown + limit);
    for (const {doc} of next) {
      const li = document.createElement('li'), meta = document.createElement('p'), h = document.createElement('h2'), a = document.createElement('a'), desc = document.createElement('p');
      meta.className = 'search-meta';
      const date = /^\d{4}-\d{2}-\d{2}$/.test(doc.date) ? new Intl.DateTimeFormat('en', {dateStyle:'medium',timeZone:'UTC'}).format(new Date(doc.date+'T00:00:00Z')) : '';
      meta.textContent = [doc.category,date].filter(Boolean).join(' · ');
      a.href = doc.url; highlighted(a, doc.title, terms); h.append(a);
      highlighted(desc, excerpt(doc,terms),terms); li.append(meta,h,desc); results.append(li);
    }
    shown += next.length; more.hidden = shown >= matches.length;
    if (more.hidden && next.length && document.activeElement === more) results.lastElementChild.querySelector('a').focus();
  }
  function run() {
    if (!ready || failed) return;
    const terms = [...new Set(words(query.value))];
    const selected = category.value;
    results.replaceChildren(); shown = 0; more.hidden = true;
    if (!terms.length && !selected) {
      status.textContent = documents.length + ' articles and resources available. Enter a keyword or choose a category.';
      return;
    }
    matches = documents.filter(doc => !selected || doc.category === selected).map(doc => ({doc,score:score(doc,terms)})).filter(r => r.score >= 0)
      .sort((a,b) => b.score-a.score || String(b.doc.date).localeCompare(String(a.doc.date)) || a.doc.title.localeCompare(b.doc.title));
    status.textContent = matches.length ? matches.length + (matches.length === 1 ? ' result' : ' results') : 'No results. Try a different term or select all categories.';
    renderNext();
  }
  function updateUrl() {
    const p = new URLSearchParams();
    if (query.value.trim()) p.set('q',query.value.trim());
    if (category.value) p.set('category',category.value);
    history.replaceState(null,'',location.pathname+(p.size?'?'+p:''));
  }
  form.addEventListener('submit', e => {e.preventDefault();updateUrl();run();});
  category.addEventListener('change', () => {updateUrl();run();});
  more.addEventListener('click',renderNext);
  fetch('/search-index.json',{credentials:'same-origin'}).then(response => {
    if (!response.ok) throw new Error('Search index unavailable');
    return response.json();
  }).then(data => {
    documents = data.filter(doc => doc.title && /^\/(?!\/)/.test(doc.url)).map(prepare);
    if (!documents.length) throw new Error('Search index empty');
    const available = new Set(documents.map(doc => doc.category));
    for (const option of category.options) if (option.value && !available.has(option.value)) option.hidden = true;
    if (category.value && !available.has(category.value)) category.value = '';
    ready = true; run();
  }).catch(() => {
    failed = true;
    status.textContent = 'Search is temporarily unavailable. Please reload this page or browse the blog and preparedness checklists.';
  });
})();
