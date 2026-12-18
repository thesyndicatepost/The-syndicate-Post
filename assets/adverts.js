(() => {
  const sections = document.querySelectorAll('.sh-categories section');
  if (!sections.length) return;
  const {valid, card, el} = window.TSPAdverts;
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(new Date());
  const date = ['year', 'month', 'day'].map(key => today.find(p => p.type === key).value).join('-');

  fetch('content/adverts.json', {cache: 'no-cache'})
    .then(response => {
      if (!response.ok) throw Error();
      return response.json();
    })
    .then(({adverts}) => {
      const groups = new Map(Array.from(sections, section => [section.id, []]));
      const seen = new Set();
      for (const ad of adverts) {
        if (!valid(ad) || ad.start > date || date > ad.end || seen.has(ad.slug)) continue;
        // Set category to flat, national-hunt or racing-clubs in content/adverts.json.
        const key = String(ad.category || '').trim().toLowerCase().replace(/\s+/g, '-');
        if (!groups.has(key)) {
          console.warn('Missing or invalid advert category', ad.slug);
          continue;
        }
        seen.add(ad.slug);
        groups.get(key).push(ad);
      }
      for (const section of sections) {
        const ads = groups.get(section.id);
        ads.sort((a,b) => Number(!!b.featured) - Number(!!a.featured) || b.start.localeCompare(a.start));
        const list = section.querySelector('.sh-list');
        list.replaceChildren(...ads.map(ad => {
          const article = card(ad);
          article.querySelector('h2').replaceWith(el('h3', ad.horse));
          return article;
        }));
        if (!ads.length) list.append(el('p', 'No current adverts', 'sh-note'));
      }
    })
    .catch(() => sections.forEach(section => section.querySelector('.sh-list')
      .replaceChildren(el('p', 'Couldn’t load adverts. Please try again later.', 'sh-note'))));
})();
