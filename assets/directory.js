(() => {
  const form = document.getElementById('directory-search');
  const input = document.getElementById('syndicate-search');
  const normalise = value => value.toLowerCase().replace(/[^a-z0-9]/g,'');
  function draw() {
    const words = input.value.split(/\s+/).map(normalise).filter(Boolean);
    let found = false;
    for (const section of document.querySelectorAll('[data-directory-section]')) {
      let count = 0;
      for (const item of section.querySelectorAll('article, li')) {
        const name = normalise(item.dataset.name || item.textContent);
        item.hidden = !words.every(word => name.includes(word)) || (words.length && item.hasAttribute('data-profile-duplicate'));
        if (!item.hidden) count++;
      }
      section.hidden = !count;
      if (count) found = true;
    }
    document.getElementById('directory-empty').hidden = found;
  }

  async function updateFeatured() {
    const response = await fetch('/content/adverts.json', {cache:'no-cache'});
    if (!response.ok) return;
    const {adverts, profiles} = await response.json();
    if (!Array.isArray(adverts) || !profiles) return;
    const {valid, el} = window.TSPAdverts;
    const date = new Intl.DateTimeFormat('sv-SE', {
      timeZone:'Europe/London', year:'numeric', month:'2-digit', day:'2-digit'
    }).format(new Date());
    const active = new Set();
    const seen = new Set();
    for (const ad of adverts) {
      if (!valid(ad) || ad.unavailable || ad.remaining === 0 || ad.start > date || date > ad.end || seen.has(ad.slug)) continue;
      seen.add(ad.slug);
      active.add(profiles[ad.operator]);
    }
    const featured = document.getElementById('featured-syndicates');
    // Keep editorially featured profiles visible even when prices are enquiry-only.
    for (const item of featured.querySelectorAll('article[data-featured-pinned]')) active.add(item.id);
    const inactive = [...featured.querySelectorAll('article')].filter(item => !active.has(item.id));
    if (!inactive.length) return;

    // Profiles stay accessible after the last available listing ends.
    const section = el('section',undefined,'sp-block');
    section.dataset.directorySection = '';
    section.setAttribute('aria-labelledby','profiles-heading');
    const heading = el('h2',active.size ? 'More syndicate profiles' : 'Syndicate profiles');
    heading.id = 'profiles-heading';
    const grid = el('div',undefined,'sp-grid');
    for (const item of inactive) {
      const link = item.querySelector('.sp-link');
      link.querySelector('p').remove();
      link.querySelector('div').append(link.querySelector('.sp-read'));
      grid.append(item);
    }
    section.append(heading,grid);
    featured.after(section);
    draw();
  }

  form.hidden = false;
  form.addEventListener('submit', event => {event.preventDefault(); draw();});
  input.addEventListener('input', draw);
  input.addEventListener('search', draw);
  window.addEventListener('pageshow', draw);
  for (const link of document.querySelectorAll('.sp-tools nav a')) {
    link.addEventListener('click', () => { input.value=''; draw(); });
  }
  draw();
  updateFeatured().catch(error => console.warn('Could not refresh featured syndicates',error));
})();
