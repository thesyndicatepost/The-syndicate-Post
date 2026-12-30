(() => {
  const sections = document.querySelectorAll('.sh-categories section');
  const detail = document.getElementById('listing');
  const profile = document.getElementById('profile-listings');
  if (!sections.length && !detail && !profile) return;
  const {valid, card, el} = window.TSPAdverts;
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(new Date());
  const date = ['year', 'month', 'day'].map(key => today.find(p => p.type === key).value).join('-');

  const yardImage = value => typeof value === 'string' && value.startsWith('https://www.bryansmart-racing.com/wp-content/uploads/');
  function horsePhoto(img, ad) {
    img.addEventListener('error', () => { img.src = ad.thumbnail; }, {once:true});
    img.referrerPolicy = 'no-referrer';
    img.src = yardImage(ad.photo) || ad.photo.startsWith('https://images.squarespace-cdn.com/content/v1/67bdbbe31238397fcefdbc4f/') ? ad.photo : ad.thumbnail;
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
    article.append(profile, el('p','Photo · '+(ad.credit || ad.operator),'sh-note'), brand, el('h2', ad.horse),
      el('p','Trained by '+ad.trainer), el('p', ad.sex+' · Age '+age+' · Foaled '+ad.foaled+' · '+ad.pedigree),
      el('p',ad.description));
    if (ad.tiers) {
      const money = n => '£' + n.toLocaleString('en-GB');
      article.append(el('strong','Ownership options'), el('p','The upfront price covers purchase, transport, vet and farrier fees, insurance, breaking and training up to the start of March 2027.'));
      for (const [share, cost, monthly] of ad.tiers) {
        article.append(el('strong',share+'% · '+money(cost)+' upfront'),
          el('p',money(monthly)+' a month for ten months or '+money(monthly*10)+' in full by 1 March 2027.'));
      }
      article.append(el('p','Training and racing fees cover March to December 2027. Each 5% share includes one owner’s badge. Ask the yard about availability and other share sizes.'));
    } else article.append(el('strong',ad.arrangement+' · '+ad.remaining+'% remaining'),
      el('p',ad.upfront+' upfront · '+ad.ongoing+terms),el('p','Larger shares available on request.','sh-note'));
    const actions = el('div',undefined,'sh-actions');
    actions.style.marginBottom='18px';
    const email=el('a','Enquire with '+(ad.email ? ad.trainer+' Racing' : 'Craig Talbot'),'sh-btn');
    email.href='mailto:'+(ad.email || 'craig-talbot1@hotmail.co.uk')+'?subject='+encodeURIComponent('Share enquiry – '+ad.horse);
    actions.append(email);
    for (const [name,number] of ad.phones || [['','07703 724132']]) {
      const phone=el('a',(name+' '+number).trim());
      phone.href='tel:+44'+number.replace(/ /g,'').slice(1);
      actions.append(phone);
    }
    const official=el('a','Official horse profile ↗');
    official.href=ad.url;
    official.target='_blank';
    official.rel='noopener noreferrer';
    actions.append(official);
    article.append(actions,el('p','Advert ends '+new Date(ad.end+'T12:00Z').toLocaleDateString('en-GB',{dateStyle:'medium'}),'sh-note'));
    return article;
  }

  function wcrLogo() {
    const img=el('img');
    img.src='assets/wcr-logo.jpg'; img.alt='Wise Choice Racing';
    img.style.cssText='width:100%;max-width:180px;height:auto;aspect-ratio:auto;border-radius:0;display:block;margin-bottom:12px';
    return img;
  }
  function profileCard(ad) {
    const c=el('article',undefined,'sh-card');
    const image=el('img');image.src=ad.profileImage;image.alt=ad.horse;image.style.width='100%';
    const photo=el('a');photo.href=image.src;photo.target='_blank';photo.rel='noopener noreferrer';photo.append(image);
    const logo=el('img');logo.src=ad.thumbnail;logo.alt=ad.operator;logo.style.cssText='display:block;width:160px;max-width:100%;background:white;padding:8px;border-radius:4px;margin-bottom:14px';
    c.append(photo,el('p','Photo · '+ad.operator,'sh-note'),logo,el('div',ad.arrangement,'nw-kicker'),el('h2',ad.horse),el('p','Trainer · '+ad.trainer),el('p',ad.description));
    for(let i=0;i<ad.sections.length;i+=2)c.append(el('strong',ad.sections[i]),el('p',ad.sections[i+1]));
    if(ad.arrangement==='Racing syndicate') c.append(el('strong','Following your horse'),el('p','Members can arrange yard visits and receive reports before and after races. Raceday badges are limited, with priority for shares of 5% or more and a ballot if needed.'));
    const actions=el('div',undefined,'sh-actions');
    for(const [label,url] of [['View at '+ad.operator+' ↗',ad.url],[ad.email,'mailto:'+ad.email+'?subject='+encodeURIComponent(ad.horse+' enquiry')],[ad.phone,'tel:'+ad.phone.replace(/ /g,'')]]){
      const link=el('a',label);link.href=url;if(url===ad.url){link.className='sh-btn';link.target='_blank';link.rel='noopener noreferrer'}actions.append(link);
    }
    c.append(actions,el('p','Advert ends '+new Date(ad.end+'T12:00Z').toLocaleDateString('en-GB',{dateStyle:'medium'}),'sh-note'));return c;
  }
  function seasonalCard(ad) {
    const c=el('article',undefined,'sh-card');
    const image=el('img');image.src=ad.seasonImage;image.alt=ad.horse;image.style.width='100%';
    const photo=el('a');photo.href=image.src;photo.target='_blank';photo.rel='noopener noreferrer';photo.append(image);
    const fmt=s=>new Date(s+'T12:00Z').toLocaleDateString('en-GB',{dateStyle:'medium'});
    const season=(date>ad.seasonStart?'Season in progress · Ends '+fmt(ad.seasonEnd):fmt(ad.seasonStart)+' – '+fmt(ad.seasonEnd));
    c.append(photo,el('p','Photo · Ownaracehorse','sh-note'),el('div',ad.operator,'nw-kicker'),el('h2',ad.horse),el('p','Trained by '+ad.trainer),el('p',ad.description),el('strong',ad.priceLabel),el('p',season),el('p',ad.ongoing),el('p','Each horse has its own racing club. One seasonal share qualifies for a proportion of any prize money. Members can follow updates, visit the yard and apply for raceday badges. Complimentary badges are limited.'));
    const link=el('a','View '+ad.horse+' at Ownaracehorse ↗','sh-btn');link.href=ad.url;link.target='_blank';link.rel='noopener noreferrer';link.style.whiteSpace='normal';c.append(link);
    if(ad.bundle){
      const north=ad.bundle===2716;
      const p=el('p',north?'The Northern Mix includes 0.30% each in Ebchester and Hoshiko and 0.25% in Beatrice. ':'The Southern Mix includes 0.25% each in Miss Pretty, Edge Of Desire and Hello Cotai. ');
      p.style.marginTop='20px';
      const deal=el('a',north?'Northern Mix · £550 ↗':'Southern Mix · £580 ↗');deal.href='https://www.ownaracehorse.co.uk/horseprofile.php?hid='+ad.bundle;deal.target='_blank';deal.rel='noopener noreferrer';p.append(deal);c.append(p);
    }
    c.append(el('p','Advert ends '+fmt(ad.end),'sh-note'));return c;
  }
  function operatorLogo(ad, size) {
    const img=el('img');
    img.src=ad.operatorLogo;
    img.alt=ad.operator;
    img.style.cssText='display:block;width:'+size+';height:auto;aspect-ratio:1;object-fit:cover;object-position:left center;border-radius:6px;background:white';
    return img;
  }

  const christmasActive = ad => ad.christmasUntil && date <= ad.christmasUntil;
  function christmasBanner(text) {
    const banner=el('span',text);
    banner.style.cssText='display:block;padding:7px 10px;background:var(--button);color:var(--brand-black);font-size:14px;font-weight:700;line-height:1.35;border-radius:4px;margin:8px 0';
    return banner;
  }

  function galleryCard(ad) {
    const c=el('article',undefined,'sh-card');
    const media=el('aside',undefined,'poster');
    for(const [id,caption] of ad.gallery){
      const img=el('img');
      img.src=ad.localGallery ? 'assets/'+id+'.webp' : ad.peakListing ? 'assets/peak-'+id+'.webp' : 'assets/wcr-'+id+'.jpg'; img.alt=caption;
      img.style.cssText='width:100%;height:auto;display:block;max-height:480px;object-fit:contain;background:#151515';
      if(ad.peakListing) img.style.cssText='display:block;width:100%;aspect-ratio:4/5;object-fit:cover;object-position:center 47%';
      const link=el('a'); link.href=img.src; link.target='_blank'; link.rel='noopener noreferrer';
      link.append(img); media.append(link,el('p',caption+' · '+ad.operator,'sh-note'));
    }
    if (ad.gallery.length) c.append(media);
    const badge=ad.operatorLogo ? operatorLogo(ad,'109px') : ad.localGallery ? el('div',ad.operator,'nw-kicker') : ad.peakListing ? el('img') : wcrLogo();
    if(ad.peakListing){badge.src=ad.thumbnail;badge.alt=ad.operator;badge.style.cssText='width:86px;border-radius:50%';}
    c.append(badge,el('h2',ad.horse),el('p','Trainer · '+ad.trainer),el('p',ad.description));
    if(ad.actionLabel && ad.localGallery && !ad.options){
      c.append(el('strong',ad.arrangement+' · '+ad.priceLabel),el('p',ad.ongoing));
      if(christmasActive(ad)){
        c.append(christmasBanner('Christmas offer · Join for one month'),
          el('p','Choose a single month with Dynasty Racing. The offer covers lease shares and racing clubs only. Equity purchases are excluded.'));
      }
      for(const line of ad.details)c.append(el('p',line));
    }else if(ad.peakListing){
      c.append(el('strong',ad.priceLabel),el('p',ad.ongoing),el('strong','Winter and spring plans'),el('p',ad.plan),el('strong','What members receive'));
      const list=el('ul');for(const entry of ad.benefits)list.append(el('li',entry));c.append(list);
    }else if(ad.options){
      c.append(el('strong',ad.arrangement));
      const table=el('table'); table.style.cssText='width:100%;border-collapse:collapse;margin:12px 0 20px;text-align:left';
      for(const [i,row] of [['Share','Upfront','Monthly'],...ad.options].entries()){
        const tr=el('tr');
        for(const value of row){const cell=el(i?'td':'th',value);cell.style.cssText='padding:8px 2px;border-bottom:1px solid #555';tr.append(cell)}
        table.append(tr);
      }
      const wrap=el('div');wrap.style.cssText='overflow:auto;width:100%;max-width:100%';wrap.append(table);c.append(wrap);
      for(const line of ad.details)c.append(el('p',line));
    }else{
      c.append(el('strong',ad.upfront+' · '+ad.arrangement),el('p',ad.ongoing));
      const ul=el('ul');ul.style.paddingLeft='18px';for(const item of ad.benefits)ul.append(el('li',item));c.append(ul);
    }
    if (Array.isArray(ad.contacts)) {
      const calls = el('div', undefined, 'sh-actions');
      for (const [name, number] of ad.contacts) {
        const digits = number.replace(/ /g, '');
        if (!/^07[0-9]{9}$/.test(digits)) continue;
        const call = el('a', name+' · '+number);
        call.href = 'tel:+44'+digits.slice(1);
        calls.append(call);
      }
      c.append(calls);
    }
    const go=el('a',ad.actionLabel || (ad.peakListing?'Contact Peak Racing ↗':ad.localGallery?'View Robin Hood Racing fees ↗':ad.options?'View shares at Wise Choice Racing ↗':'Visit the racing club ↗'),'sh-btn');
    go.href=ad.url;go.target='_blank';go.rel='noopener noreferrer';
    const email=el('a',ad.email);email.style.overflowWrap='anywhere';email.href='mailto:'+ad.email+'?subject='+encodeURIComponent(ad.horse+' enquiry');
    const actions=el('div',undefined,'sh-actions');actions.append(go);if(ad.email)actions.append(email);
    if (typeof ad.instagram === 'string' && /^[a-z0-9._]{1,30}$/i.test(ad.instagram)) {
      const instagram = el('a', 'Message on Instagram ↗');
      instagram.href = 'https://www.instagram.com/' + ad.instagram + '/';
      instagram.target = '_blank';
      instagram.rel = 'noopener noreferrer';
      actions.append(instagram);
    }
    c.append(actions,el('p','Advert ends '+new Date(ad.end+'T12:00Z').toLocaleDateString('en-GB',{dateStyle:'medium'}),'sh-note'));
    return c;
  }
  function addListingPhoto(link, ad) {
    const image = el('img');
    image.alt = ''; // The adjacent listing already names the horse or club.
    image.loading = 'lazy';
    image.decoding = 'async';
    image.width = 288;
    image.height = 240;
    image.className = 'sp-thumb';
    const src = ad.listingThumbnail || ad.profileImage || ad.seasonImage;
    if (src) {
      image.src = src;
    } else if (ad.photo) {
      horsePhoto(image, ad);
    } else if (ad.gallery?.length) {
      const id = ad.gallery[0][0];
      image.src = ad.localGallery ? 'assets/'+id+'.webp' : ad.peakListing ? 'assets/peak-'+id+'.webp' : 'assets/wcr-'+id+'.jpg';
    } else if (ad.category === 'racing-clubs' && (ad.thumbnail || ad.brandImage)) {
      image.src = ad.thumbnail || ad.brandImage;
      image.classList.add('sp-club-mark');
    } else {
      return;
    }
    image.addEventListener('error', () => {
      if (image.naturalWidth === 0) image.remove();
    }, {once:true});
    link.prepend(image);
  }

  function showProfileOffers(ads) {
    const groups = [
      ['flat','Flat'], ['national-hunt','National Hunt'], ['racing-clubs','Racing clubs']
    ];
    const fragment = document.createDocumentFragment();
    for (const [type,title] of groups) {
      const matches = ads.filter(ad => ad.category === type && (profile.dataset.trainer ? ad.trainer === profile.dataset.trainer && ad.operator !== profile.dataset.operator : ad.operator === profile.dataset.operator))
        .sort((a,b) => (a.clubName || a.horse).localeCompare(b.clubName || b.horse,'en-GB'));
      if (!matches.length) continue;
      const list = el('div',undefined,'sp-offers');
      for (const ad of matches) {
        const link = el('a',undefined,'sp-offer');
        link.href = '/shares/'+ad.slug;
        const trainer = ad.trainer === 'To be confirmed' ? 'Trainer to be confirmed' : ad.trainer;
        const label = profile.dataset.trainer ? ad.operator : ad.clubName ? ad.horse+' · '+trainer : trainer;
        let price = ad.priceLabel || ad.upfront;
        if (ad.offer && ad.category === 'racing-clubs') price = ad.upfront;
        if (ad.photo) price = ad.arrangement+' · '+ad.upfront+' upfront · '+ad.ongoing;
        if (ad.options && ad.localGallery) price += ' · '+ad.ongoing;
        if (ad.actionLabel && !ad.clubName && !ad.options) price = ad.arrangement+' · '+price+(ad.christmasUntil ? '' : ' · '+ad.ongoing);
        link.append(el('b',ad.clubName || ad.horse),el('small',label),el('span',price));
        if (ad.offer && date <= ad.offer.until) link.append(el('small',ad.ongoing));
        if (christmasActive(ad)) link.append(el('small','Christmas offer · Join for one month'));
        const copy = el('div',undefined,'sp-offer-copy');
        copy.append(...link.childNodes);
        link.append(copy);
        addListingPhoto(link,ad);
        list.append(link);
      }
      fragment.append(el('h3',title),list);
    }
    if (!fragment.childElementCount) fragment.append(el('p',profile.dataset.trainer ? 'There are no other current listings for this yard.' : 'There are no current listings for this operator.'));
    profile.replaceChildren(fragment);
  }

  fetch('content/adverts.json', {cache: 'no-cache'})
    .then(response => {
      if (!response.ok) throw Error();
      return response.json();
    })
    .then(({adverts, profiles = {}}) => {
      function profileLink(ad) {
        const slug = profiles[ad.operator];
        if (!slug || !/^[a-z0-9-]+$/.test(slug)) return null;
        const link = el('a',ad.operator+' profile →','sh-profile');
        link.href = '/syndicates/'+slug;
        link.style.cssText = 'display:block;width:fit-content;max-width:100%;overflow-wrap:anywhere;padding:10px 0;font-size:15px;font-weight:650';
        return link;
      }
      adverts = adverts.map(ad => {
        const offer = ad?.offer;
        if (!offer || date > offer.until) return ad;
        const {priceLabel, upfront, ongoing, image} = offer;
        return {...ad, priceLabel, upfront, ongoing, image};
      });
      const seen = new Set();
      adverts = adverts.filter(ad => {
        if (!valid(ad) || ad.unavailable || ad.remaining === 0 || ad.start > date || date > ad.end || seen.has(ad.slug)) return false;
        seen.add(ad.slug);
        return true;
      });
      if (profile) {
        showProfileOffers(adverts);
        return;
      }
      if (detail) {
        const ad = adverts.find(item => item.slug === detail.dataset.slug);
        if (!ad) {
          detail.textContent = 'This listing is no longer available.';
          return;
        }
        const article = ad.profileImage ? profileCard(ad) : ad.seasonImage ? seasonalCard(ad) : ad.gallery && (ad.brandImage || ad.peakListing || ad.localGallery) ? galleryCard(ad) : ad.photo ? horseCard(ad) : card(ad);
        const title = el('h1',ad.horse);
        article.querySelector('h2').replaceWith(title);
        const operator = profileLink(ad);
        if (operator) title.after(operator);
        const poster = article.querySelector('img')?.parentElement;
        if (!ad.gallery && poster?.tagName === 'A') {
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
        // Keep the listing's captioned photos when the current club terms load.
        const photos = detail.querySelector(':scope > .club-photos');
        if (photos) article.querySelector('strong')?.after(photos);
        detail.replaceChildren(article);
        return;
      }
      // Map each trainer once, using the training yard rather than the syndicate office.
      // Add alternate advert names to the same row. Unknown yards stay in All locations.
      const yards = new Map();
      const trainerKey = name => name.trim().toLowerCase().replaceAll('’', "'").replace(/\s+and\s+/g, ' & ');
      function yard(region, place, ...trainers) {
        for (const name of trainers) yards.set(trainerKey(name), {region, place});
      }
      yard('East Midlands', 'Adstone, Northamptonshire', 'Billy Aprahamian');
      yard('East Midlands', 'Church Broughton, Derbyshire', 'John Mackie');
      yard('East Midlands', 'Newark, Nottinghamshire', 'Joey Ramsden');
      yard('East of England', 'Newmarket, Suffolk', 'Gay Kelleway', 'Oli Rix', 'Ross Burdon', 'Dylan Cunha',
        'James Owen', 'William Knight', 'Ed Dunlop');
      yard('North East', 'Denton, County Durham', 'Michael Dods');
      yard('North East', 'Mordon, County Durham', 'Rebecca Menzies');
      yard('North East', 'Otterburn, Northumberland', 'Susan Corbett');
      yard('North West', 'Cholmondeley, Cheshire', 'Donald McCain');
      yard('North West', 'Prescot, Merseyside', 'Patrick Morris', 'Pat Morris');
      yard('Scotland', 'Carrutherstown, Dumfries and Galloway', 'Iain Jardine');
      yard('Scotland', 'Uplawmoor, near Glasgow', 'Jim Goldie');
      yard('Scotland', 'Galashiels, Scottish Borders', 'Katie Scott', 'Katie Scott (Arabica Queen)');
      yard('South East', 'Edgcote, near Banbury, Oxfordshire', 'Ben Case');
      yard('South East', 'Epsom, Surrey', 'Jim Boyle');
      yard('South East', 'Lambourn, Berkshire', 'Nicky Henderson');
      yard('South East', 'Upper Lambourn, Berkshire', 'Archie Watson');
      yard('South East', 'West Ilsley, Berkshire', 'Jack Channon');
      yard('South West', 'Near Cheltenham, Gloucestershire', 'Fergal O’Brien');
      yard('South West', 'Kentisbeare, Devon', 'Rod Millman');
      yard('South West', 'Longburton, Dorset', 'Daisy Hitchins');
      yard('South West', 'Near Marlborough, Wiltshire', 'Emma Lavelle', 'Richard Hannon');
      yard('South West', 'Mosterton, Dorset', 'Anthony Honeyball');
      yard('South West', 'Rockley, Wiltshire', 'Dan Horsford');
      yard('South West', 'Stow-on-the-Wold, Gloucestershire', 'David Killahena & Graeme McPherson');
      yard('South West', 'Sutton Veny, Wiltshire', 'Max Comley');
      yard('South West', 'Near Tiverton, Devon', 'Joe Tickle');
      yard('South West', 'Wroughton, Wiltshire', 'Robbie Llewellyn');
      yard('Wales', 'Penhow, Newport', 'Rob Stephens', 'Robert Stephens');
      yard('West Midlands', 'Alcester, Warwickshire', 'Dan Skelton');
      yard('West Midlands', 'Billingsley, Shropshire', 'Alastair Ralph');
      yard('West Midlands', 'Woolhope, Herefordshire', 'Tom Lacey');
      yard('Yorkshire', 'Guiseley, West Yorkshire', 'Sam England');
      yard('Yorkshire', 'Kirklevington, North Yorkshire', 'Jessica Bedi');
      yard('Yorkshire', 'Maunby, North Yorkshire', 'David & Nicola Barron');
      yard('Yorkshire', 'Malton, North Yorkshire', 'Richard & Peter Fahey', 'Ollie Pears');
      yard('Yorkshire', 'Middleham, North Yorkshire', 'Micky Hammond & Becky Smith', 'Karl Burke', 'Charlie Johnston', 'Ed Bethell');
      yard('Yorkshire', 'Norton, North Yorkshire', 'Craig Lidster', 'Brian Ellison', 'Adrian Keatley');
      yard('Yorkshire', 'Sheriff Hutton, North Yorkshire', 'Mick & David Easterby', 'Michael & David Easterby');
      yard('Yorkshire', 'Stillington, North Yorkshire', 'Ruth Carr');
      yard('Yorkshire', 'Thirsk, North Yorkshire', 'Bryan & Beth Smart');
      yard('Yorkshire', 'Upper Helmsley, North Yorkshire', 'David O’Meara');

      const yardFor = ad => yards.get(trainerKey(ad.trainer));
      function trainerLabel(ad) {
        if (ad.trainer === 'To be confirmed') return 'Trainer to be confirmed';
        const prefix = ad.clubName ? ad.horse : 'Trainer';
        const place = yardFor(ad)?.place;
        return prefix + ' · ' + ad.trainer + (place ? ' · ' + place : '');
      }

      const groups = new Map(Array.from(sections, section => [section.id, []]));
      for (const ad of adverts) {
        // Set category to flat, national-hunt or racing-clubs in content/adverts.json.
        const key = String(ad.category || '').trim().toLowerCase().replace(/\s+/g, '-');
        if (!groups.has(key)) {
          console.warn('Missing or invalid advert category', ad.slug);
          continue;
        }
        groups.get(key).push(ad);
      }
      const alphabet = new Intl.Collator('en-GB', {sensitivity: 'base', numeric: true});
      const sortName = ad => ad.horse.trim().replace(/^the\s+/i, '');
      function previewCard(ad) {
        if (ad.detailPage && !ad.thumbnail) {
          const preview = el('article', undefined, 'sh-card');
          const link = el('a', undefined, 'sh-preview');
          link.style.gridTemplateColumns = '1fr';
          if(ad.gallery?.length){
            if(ad.category==='racing-clubs') link.append(wcrLogo());
            else {
              const img=el('img');img.src='assets/wcr-'+ad.gallery[0][0]+'.jpg';img.alt=ad.gallery[0][1];
              img.style.cssText='width:100%;max-height:235px;object-fit:contain;background:#151515';link.append(img);
            }
          }
          link.href = '/shares/' + ad.slug;
          const info = el('div');
          info.append(el('h3', ad.horse), el('small', trainerLabel(ad)), el('strong', ad.priceLabel || ad.upfront));
          link.append(info, el('span', 'View full listing →', 'sh-btn'));
          preview.append(link);
          return preview;
        }
        if (/^assets\/[a-z0-9-]+\.webp$/.test(ad.thumbnail) || yardImage(ad.thumbnail)) {
          const preview = el('article', undefined, 'sh-card');
          const link = el('a', undefined, 'sh-preview');
          link.href = '/shares/' + ad.slug;
          const logo = el('img');
          logo.alt = '';
          if (ad.previewPhoto && ad.listingThumbnail) {
            logo.src = ad.listingThumbnail;
          } else if (ad.photo) {
            horsePhoto(logo,ad);
            logo.style.cssText='aspect-ratio:1;object-fit:cover;border-radius:6px';
          } else if(ad.profileImage || ad.seasonImage){logo.src=ad.profileImage || ad.seasonImage;logo.style.cssText='aspect-ratio:1;object-fit:cover';} else if(ad.peakListing){logo.src='assets/peak-haydock.webp';logo.style.cssText='aspect-ratio:1;object-fit:cover';} else logo.src = ad.thumbnail;
          const info = el('div');
          info.append(el('h3', ad.horse), el('small', trainerLabel(ad)), el('strong', ad.photo ? ad.upfront+' for '+ad.arrangement.split(' ')[0] : ad.priceLabel || ad.upfront));
          if (ad.photo) info.append(el('small',ad.ongoing+(ad.remaining == null ? (ad.monthlyFrom ? ' from '+new Date(ad.monthlyFrom+'T12:00Z').toLocaleDateString('en-GB',{month:'long',year:'numeric'}) : '') : ' · '+ad.remaining+'% left')));
          if(ad.clubName){
            const brand=operatorLogo(ad,'64px');
            brand.style.margin='8px auto 0';
            const images=el('span');
            images.append(logo,brand);
            link.append(images);
            info.querySelector('h3').textContent=ad.clubName;
          }else if(ad.localGallery) info.append(el('small',ad.ongoing));
          if(ad.clubName && christmasActive(ad)) {
            const offer=christmasBanner('Christmas offer · Join for one month');
            offer.style.gridColumn='1/-1';
            link.prepend(offer);
          }
          if(!ad.clubName && christmasActive(ad)) info.append(el('small','One-month lease available for Christmas'));
          if(ad.availability){
            const photo=el('span');
            photo.style.cssText='position:relative;display:block';
            const label=el('span',ad.availability);
            label.style.cssText='position:absolute;inset:auto 0 0;background:#191915;color:#ffe19a;font:bold 12px/1.2 sans-serif;text-align:center;padding:4px 0;border-radius:0 0 5px 5px';
            logo.style.display='block';
            photo.append(logo,label);
            link.append(photo);
          }else if(!ad.clubName) link.append(logo);
          link.append(info, el('span', 'View full listing →', 'sh-btn'));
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
        if (first.operatorLogo) {
          const logo=operatorLogo(first,'clamp(56px,22%,84px)');
          logo.alt='';
          summary.append(logo);
        } else if (/^assets\/[a-z0-9-]+\.webp$/.test(first.thumbnail) || yardImage(first.thumbnail)) {
          const logo = el('img');
          logo.src = first.thumbnail;
          if(first.profileImage)logo.style.cssText='width:26%;aspect-ratio:auto;border-radius:4px;background:white;padding:4px';
          logo.alt = '';
          summary.append(logo);
        }
        const info = el('span', undefined, 'sh-group-info');
        const prices = horses.map(ad => /^£[\d,]+(?:\.\d{1,2})?$/.test(ad.upfront.trim())
          ? Number(ad.upfront.replace(/[£,]/g, '')) : NaN);
        const count = horses.some(ad => ad.availability === 'Availability on enquiry') ? horses.length + (horses.length === 1 ? ' listing' : ' listings') + ' · confirm availability' : horses.length === 1 ? '1 horse available' : horses.length + ' horses available';
        if(first.brandImage) info.append(wcrLogo());
        info.append(el('span', first.operator, 'sh-group-name'), el('span', count));
        if (first.profileImage) {
          const leases = horses.map(ad => Number(ad.priceLabel?.match(/£([0-9.]+) per month/)?.[1]));
          if (horses.length === 1) info.append(el('span', first.priceLabel));
          else if (leases.every(Number.isFinite)) info.append(el('span', 'Leases from £' + Math.min(...leases) + ' per month'));
        }
        else if(first.seasonImage) info.append(el('span','Seasonal club shares from £'+Math.min(...prices)));
        else if(first.previewPhoto && horses.length === 1) info.append(el('span',first.arrangement));
        else if(first.peakListing) info.append(el('span',first.priceLabel));
        else if (prices.every(Number.isFinite)) {
          info.append(el('span', 'Shares from £' + Math.min(...prices).toLocaleString('en-GB') + ' upfront'));
        }
        const eligible=horses.filter(christmasActive);
        if(eligible.length){
          const scope=eligible.length===horses.length ? 'Lease for a month' : eligible.map(ad=>ad.horse).join(', ')+' only';
          info.append(christmasBanner('Christmas offer · '+scope));
        }
        const toggle = el('span', 'Click to view available horses', 'sh-group-action');
        group.addEventListener('toggle', () => {
          toggle.textContent = group.open ? 'Hide horses' : 'Click to view available horses';
        });
        info.append(toggle);
        summary.append(info);
        group.append(summary);
        const operator = profileLink(first);
        if (operator) group.append(operator);
        group.append(...horses.map(previewCard));
        return group;
      }

      const operatorName = name => name.trim().replace(/^the\s+/i, '');
      function renderSection(section, ads) {
        const list = section.querySelector('.sh-list');
        if (section.id === 'racing-clubs') {
          list.replaceChildren(...ads.map(ad => {
            const item = previewCard(ad);
            const operator = profileLink(ad);
            if (operator) item.append(operator);
            return item;
          }));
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

      const panel = document.querySelector('.sh-filter');
      const select = panel?.querySelector('select');
      const clear = panel?.querySelector('button');
      const counts = new Map();
      let total = 0;
      for (const ads of groups.values()) {
        ads.sort((a, b) => alphabet.compare(sortName(a), sortName(b)) || a.slug.localeCompare(b.slug));
        total += ads.length;
        for (const ad of ads) {
          const region = yardFor(ad)?.region;
          if (region) counts.set(region, (counts.get(region) || 0) + 1);
        }
      }

      function render(region) {
        let visible = 0;
        for (const section of sections) {
          const all = groups.get(section.id);
          const ads = region ? all.filter(ad => yardFor(ad)?.region === region) : all;
          section.hidden = Boolean(region && !ads.length);
          const jump = document.querySelector('.sh-jump a[href="#' + section.id + '"]');
          if (jump) jump.hidden = section.hidden;
          if (!section.hidden) visible++;
          renderSection(section, ads);
        }
        document.querySelector('.sh-categories').style.setProperty('--sections', visible);
        document.querySelector('.sh-jump')?.style.setProperty('--sections', visible);
        if (!panel) return;
        const count = region ? counts.get(region) : total;
        panel.querySelector('[role=status]').textContent = count + (count === 1 ? ' listing' : ' listings');
        clear.disabled = !region;
      }

      if (panel && counts.size) {
        const key = name => name.toLowerCase().replaceAll(' ', '-');
        const regions = [...counts.keys()].sort(alphabet.compare);
        for (const name of regions) {
          select.add(new Option(name + ' (' + counts.get(name) + ')', key(name)));
        }
        const current = new URL(location.href).searchParams.get('region');
        select.value = regions.some(name => key(name) === current) ? current : '';
        function applyFilter() {
          render(regions.find(name => key(name) === select.value));
          const url = new URL(location.href);
          if (select.value) url.searchParams.set('region', select.value);
          else url.searchParams.delete('region');
          if (groups.has(url.hash.slice(1))) url.hash = '';
          history.replaceState(history.state, '', url);
        }
        select.addEventListener('change', applyFilter);
        clear.addEventListener('click', () => {
          select.value = '';
          select.focus();
          applyFilter();
        });
        panel.hidden = false;
        render(regions.find(name => key(name) === current));
      } else {
        render();
      }
    })
    .catch(() => {
      if (profile) profile.prepend(el('p','Current listings could not be loaded. Please try again later.'));
      if (detail) detail.textContent = 'Couldn’t load this listing. Please try again later.';
      sections.forEach(section => section.querySelector('.sh-list')
      .replaceChildren(el('p', 'Couldn’t load adverts. Please try again later.', 'sh-note')));
    });
})();
