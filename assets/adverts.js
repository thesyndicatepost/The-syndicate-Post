(() => {
  const sections = document.querySelectorAll('.sh-categories section');
  const detail = document.getElementById('listing');
  if (!sections.length && !detail) return;
  const {valid, card, el} = window.TSPAdverts;
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(new Date());
  const date = ['year', 'month', 'day'].map(key => today.find(p => p.type === key).value).join('-');

  function horsePhoto(img, ad) {
    img.addEventListener('error', () => { img.src = ad.thumbnail; }, {once:true});
    img.referrerPolicy = 'no-referrer';
    img.src = ad.photo.startsWith('https://images.squarespace-cdn.com/content/v1/67bdbbe31238397fcefdbc4f/') ? ad.photo : ad.thumbnail;
  }
  function horseCard(ad) {
    const article = el('article', undefined, 'sh-card');
    const image = el('img');
    image.alt = ad.horse;
    image.style.width = '100%';
    horsePhoto(image, ad);
    const profile = el('a');
    profile.href = ad.url;
    profile.target = '_blank';
    profile.rel = 'noopener noreferrer';
    profile.append(image);
    const badge = el('img');
    badge.src = ad.thumbnail;
    badge.alt = '';
    badge.style.cssText = 'width:44px;vertical-align:middle;margin-right:10px';
    const brand = el('div', ad.operator, 'nw-kicker');
    brand.prepend(badge);
    const age = Number(date.slice(0,4)) - ad.foaled;
    const terms = ad.monthlyFrom ? ' from ' + new Date(ad.monthlyFrom+'T12:00Z').toLocaleDateString('en-GB',{dateStyle:'long'}) : ' · Confirm the first payment date with Craig';
    article.append(profile, el('p','Photo · '+ad.operator,'sh-note'), brand, el('h2', ad.horse),
      el('p','Trained by '+ad.trainer), el('p', ad.sex+' · Age '+age+' · Foaled '+ad.foaled+' · '+ad.pedigree),
      el('p',ad.description),el('strong',ad.arrangement+' · '+ad.remaining+'% remaining'),
      el('p',ad.upfront+' upfront · '+ad.ongoing+terms),el('p','Larger shares available on request.','sh-note'));
    const actions = el('div',undefined,'sh-actions');
    actions.style.marginBottom='18px';
    const email=el('a','Enquire with Craig Talbot','sh-btn');
    email.href='mailto:craig-talbot1@hotmail.co.uk?subject='+encodeURIComponent('Share enquiry – '+ad.horse);
    const phone=el('a','07703 724132');
    phone.href='tel:+447703724132';
    const official=el('a','Official horse profile ↗');
    official.href=ad.url;
    official.target='_blank';
    official.rel='noopener noreferrer';
    actions.append(email,phone,official);
    article.append(actions,el('p','Advert ends '+new Date(ad.end+'T12:00Z').toLocaleDateString('en-GB',{dateStyle:'medium'}),'sh-note'));
    return article;
  }

  fetch('content/adverts.json', {cache: 'no-cache'})
    .then(response => {
      if (!response.ok) throw Error();
      return response.json();
    })
    .then(({adverts}) => {
      adverts = adverts.map(ad => {
        const offer = ad?.offer;
        if (!offer || date > offer.until) return ad;
        const {priceLabel, upfront, ongoing, image} = offer;
        return {...ad, priceLabel, upfront, ongoing, image};
      });
      if (detail) {
        const ad = adverts.find(item => valid(item) && item.slug === detail.dataset.slug);
        if (!ad || ad.unavailable || ad.remaining === 0 || ad.end < date || ad.start > date) {
          detail.textContent = 'This listing is no longer available.';
          return;
        }
        const article = ad.photo ? horseCard(ad) : card(ad);
        article.querySelector('h2').replaceWith(el('h1', ad.horse));
        const poster = article.querySelector('img')?.parentElement;
        if (poster?.tagName === 'A') {
          const figure = el('figure', undefined, 'poster');
          const credit = poster.nextElementSibling;
          figure.append(poster, credit);
          article.prepend(figure);
        }
        const share = el('div', 'Share', 'share-links');
        const link = encodeURIComponent(location.origin + '/shares/' + ad.slug);
        for (const [label, prefix] of [['Facebook','https://www.facebook.com/sharer/sharer.php?u='],['X','https://twitter.com/intent/tweet?url='],['WhatsApp','https://wa.me/?text=']]) {
          const button = el('a', label);
          button.href = prefix + link;
          button.target = '_blank';
          button.rel = 'noopener noreferrer';
          share.append(button);
        }
        article.append(share);
        detail.replaceChildren(article);
        return;
      }
      const groups = new Map(Array.from(sections, section => [section.id, []]));
      const seen = new Set();
      for (const ad of adverts) {
        if (!valid(ad) || ad.unavailable || ad.remaining === 0 || ad.start > date || date > ad.end || seen.has(ad.slug)) continue;
        // Set category to flat, national-hunt or racing-clubs in content/adverts.json.
        const key = String(ad.category || '').trim().toLowerCase().replace(/\s+/g, '-');
        if (!groups.has(key)) {
          console.warn('Missing or invalid advert category', ad.slug);
          continue;
        }
        seen.add(ad.slug);
        groups.get(key).push(ad);
      }
      const alphabet = new Intl.Collator('en-GB', {sensitivity: 'base', numeric: true});
      const sortName = ad => ad.horse.trim().replace(/^the\s+/i, '');
      function previewCard(ad) {
        if (/^assets\/[a-z0-9-]+\.webp$/.test(ad.thumbnail)) {
          const preview = el('article', undefined, 'sh-card');
          const link = el('a', undefined, 'sh-preview');
          link.href = '/shares/' + ad.slug;
          const logo = el('img');
          logo.alt = '';
          if (ad.photo) {
            horsePhoto(logo,ad);
            logo.style.cssText='aspect-ratio:1;object-fit:cover;border-radius:6px';
          } else logo.src = ad.thumbnail;
          const info = el('div');
          info.append(el('h3', ad.horse), el('small', 'Trainer · ' + ad.trainer), el('strong', ad.photo ? ad.upfront+' for '+ad.arrangement.split(' ')[0] : ad.priceLabel || ad.upfront));
          if (ad.photo) info.append(el('small',ad.ongoing+' · '+ad.remaining+'% left'));
          link.append(logo, info, el('span', 'View full listing →', 'sh-btn'));
          preview.append(link);
          return preview;
        }
        const article = card(ad);
        article.querySelector('h2').replaceWith(el('h3', ad.horse));
        return article;
      }

      function syndicatePanel(horses) {
        const group = el('details', undefined, 'sh-syndicate');
        const summary = el('summary');
        const first = horses[0];
        if (/^assets\/[a-z0-9-]+\.webp$/.test(first.thumbnail)) {
          const logo = el('img');
          logo.src = first.thumbnail;
          logo.alt = '';
          summary.append(logo);
        }
        const info = el('span', undefined, 'sh-group-info');
        const prices = horses.map(ad => /^£[\d,]+(?:\.\d{1,2})?$/.test(ad.upfront.trim())
          ? Number(ad.upfront.replace(/[£,]/g, '')) : NaN);
        const count = horses.length === 1 ? '1 horse available' : horses.length + ' horses available';
        info.append(el('span', first.operator, 'sh-group-name'), el('span', count));
        if (prices.every(Number.isFinite)) {
          info.append(el('span', 'Shares from £' + Math.min(...prices).toLocaleString('en-GB') + ' upfront'));
        }
        const toggle = el('span', 'Click to view available horses', 'sh-group-action');
        group.addEventListener('toggle', () => {
          toggle.textContent = group.open ? 'Hide horses' : 'Click to view available horses';
        });
        info.append(toggle);
        summary.append(info);
        group.append(summary, ...horses.map(previewCard));
        return group;
      }

      const operatorName = name => name.trim().replace(/^the\s+/i, '');
      for (const section of sections) {
        const ads = groups.get(section.id);
        ads.sort((a, b) => alphabet.compare(sortName(a), sortName(b)) || a.slug.localeCompare(b.slug));
        const list = section.querySelector('.sh-list');
        if (section.id === 'racing-clubs') {
          list.replaceChildren(...ads.map(previewCard));
        } else {
          const syndicates = new Map();
          for (const ad of ads) {
            const key = ad.operator.trim().toLowerCase();
            if (!syndicates.has(key)) syndicates.set(key, []);
            syndicates.get(key).push(ad);
          }
          const ordered = [...syndicates.values()].sort((a,b) =>
            alphabet.compare(operatorName(a[0].operator), operatorName(b[0].operator)));
          list.replaceChildren(...ordered.map(syndicatePanel));
        }
        if (!ads.length) list.append(el('p', 'No current adverts', 'sh-note'));
      }
    })
    .catch(() => {
      if (detail) detail.textContent = 'Couldn’t load this listing. Please try again later.';
      sections.forEach(section => section.querySelector('.sh-list')
      .replaceChildren(el('p', 'Couldn’t load adverts. Please try again later.', 'sh-note')));
    });
})();
