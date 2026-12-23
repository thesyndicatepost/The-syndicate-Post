(() => {
  'use strict';
  const clubs = [["bdr-syndicates","BDR Syndicates","/assets/bdr-syndicates-logo.webp"],["brian-ellison-racing-club","Brian Ellison Racing Club","/assets/brian-ellison-racing-club.webp"],["crest-racing","Crest Racing","/assets/crest-racing-logo.webp"],["dynasty-racing","Dynasty Racing","/assets/dynasty-racing-logo.webp"],["ed-dunlop-racing","Ed Dunlop Racing","/assets/ed-dunlop-racing-club.webp"],["emris-racing","Emris Racing","/assets/emris-logo.webp"],["five-star-racing-club","Five Star Racing Club","/assets/five-star-racing-club.webp"],["hasmonean-racing","Hasmonean Racing","/assets/hasmonean-racing-logo.webp"],["joe-tickle-racing-club","Joe Tickle Racing Club","/assets/joe-tickle-racing-club.webp"],["middleham-park-racing","Middleham Park Racing","/assets/middleham-park-racing-logo.webp"],["ownaracehorse","Ownaracehorse","/assets/oar-colours.webp"],["pat-morris-racing-club","Pat Morris Racing Club","/assets/pat-morris-racing-logo.webp"],["peak-racing","Peak Racing","/assets/peak-logo.webp"],["quest-thoroughbreds","Quest Thoroughbreds","/assets/quest-thoroughbreds-logo.webp"],["racing-to-profit-syndicate","Racing To Profit Syndicate","/assets/rtp-syndicate-logo.webp"],["rb-syndicates","RB Racing","/assets/rb-racing-logo.webp"],["rebecca-menzies-racing-club","Rebecca Menzies Racing Club","/assets/rebecca-menzies-racing-club.webp"],["richard-fahey-ebor-racing-club","Richard Fahey Ebor Racing Club","/assets/ebor-racing-club.webp"],["robin-hood-racing","Robin Hood Racing","/assets/robin-hood-racing-logo.png"],["rogues-gallery-racing","Rogues Gallery Racing","/assets/rogues-gallery-racing-logo.webp"],["ruth-carr-racing-club","Ruth Carr Racing Club","/assets/ruth-carr-logo.webp"],["simonell-racing-club","Simonell Racing Club","/assets/simonell-racing-club.webp"],["susan-corbett-racing","Susan Corbett Racing","/assets/susan-corbett-racing-logo.webp"],["the-barmy-army","The Barmy Army","/assets/the-barmy-army.webp"],["the-smart-set","The Smart Set","/assets/smart-set-silks.png"],["the-yorkshire-9","The Yorkshire 9","/assets/the-yorkshire-9.webp"],["ursa-major-racing","URSA Major Racing","/assets/ursa-major-logo.webp"],["vesper-solis-racing","Vesper Solis Racing","/assets/vesper-solis-racing-logo.webp"],["wise-choice-racing","Wise Choice Racing","/assets/wcr-logo.jpg"]];
  const winners = {
    // Only confirmed winners with profiles. A preview or a runner-up is not a win.
    'winning-connections-14-december-2026': ['ownaracehorse','pat-morris-racing-club'],
    'winning-connections-15-december-2026': ['richard-fahey-ebor-racing-club'],
    'winning-connections-16-december-2026': ['ursa-major-racing'],
    'winning-connections-18-december-2026': ['quest-thoroughbreds'],
    'winning-connections-19-december-2026': ['ursa-major-racing']
  };
  const features = {
    'craig-talbot-10-questions':'ursa-major-racing',
    'jack-campbell-10-questions':'five-star-racing-club'
  };
  const home = document.querySelector('#homepage-articles');
  const slug = location.pathname.match(/^\/story-([a-z0-9-]+)(?:\.html)?\/?$/)?.[1]
    || new URLSearchParams(location.search).get('story');
  if (!home && !slug) return;
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    node.className = cls;
    if (text) node.textContent = text;
    return node;
  };
  function link(label, href, type) {
    const a = el('a','read-'+type,label);
    a.href = href;
    a.dataset.readLink = type;
    return a;
  }
  function picture(src, cls) {
    const img = el('img',cls);
    img.alt = '';
    img.loading = 'lazy';
    img.src = src;
    img.onerror = () => img.remove();
    return img;
  }
  function block(title) {
    const section = el('section','read-block');
    section.append(el('h2','read-heading',title));
    return section;
  }
  function mentions(article) {
    const seen = new Set();
    const itemIsEbor = article.textContent.includes('Richard Fahey Ebor Racing Club');
    const walker = document.createTreeWalker(article, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) {
      const n = walker.currentNode;
      if (n.parentElement.closest('p,li,td,.race-result,.results') &&
          !n.parentElement.closest('a,h1,h2,h3,button,figcaption,.nw-related,[data-tsp-share]')) nodes.push(n);
    }
    for (const n of nodes) {
      const matches = [];
      for (const [id,name] of clubs) {
        if (seen.has(id)) continue;
        const re = new RegExp('\\b'+name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b','i');
        const m = re.exec(n.data) || (id==='richard-fahey-ebor-racing-club' && itemIsEbor && /\bEbor Racing Club\b/i.exec(n.data));
        if (m) matches.push({id,at:m.index,label:m[0]});
      }
      let start = 0;
      for (const {id,at,label} of matches.sort((a,b)=>a.at-b.at)) {
        if (at < start) continue;
        n.before(n.data.slice(start,at),link(label,'/syndicates/'+id,'mention'));
        start = at+label.length;
        seen.add(id);
      }
      if (start) n.data = n.data.slice(start);
    }
  }
  function ownership(item, isWinner) {
    const ids = isWinner ? (item.winningProfiles || winners[item.slug] || []) :
      [item.featuredProfile || features[item.slug]];
    const profiles = ids.map(id=>clubs.find(c=>c[0]===id)).filter(Boolean);
    if (!profiles.length && !isWinner) return null;
    const box = el('section','read-ownership');
    if (isWinner) box.append(el('h2','read-heading',profiles.length ? 'Explore the winning syndicates' : 'Explore syndicates and racing clubs'));
    for (const [id,name,logo] of profiles) {
      const row = el('div','read-row');
      const info = el('div','read-info');
      info.append(el(isWinner?'h3':'h2','read-name',isWinner?name:'Interested in ownership with '+name+'?'));
      const path = '/syndicates/'+id;
      const links = el('div','read-actions');
      links.append(link('View profile →',path,'profile'),link('View current listings →',path+'#available-title','listings'));
      info.append(links);
      row.append(picture(logo,'read-logo'),info);
      box.append(row);
    }
    if (isWinner) box.append(link('Browse the syndicate directory →','/syndicates','directory'));
    return box;
  }
  const win = a=>a.category==='Winning Connections' || a.slug.startsWith('winning-connections-');
  const url = a=>a.staticPath==='story-'+a.slug ? '/'+a.staticPath : '/article?story='+encodeURIComponent(a.slug);
  function recommendations(item, others) {
    const isWinner = win(item);
    const raceDate = a => {
      const match = a.slug.match(/(\d{1,2})-([a-z]+)-(\d{4})$/);
      return match ? Date.parse(match.slice(1).join(' ')+' UTC') : Date.parse(a.date);
    };
    const previous = others.filter(a=>win(a) && raceDate(a)<raceDate(item))
      .sort((a,b)=>raceDate(b)-raceDate(a));
    const pool = isWinner ? (previous.length ? previous : others.filter(win)) :
      others.filter(a=>!win(a)).sort((a,b)=>Number(b.category===item.category)-Number(a.category===item.category));
    if (!pool.length) return null;
    const section = block(isWinner ? (previous.length?'Previous Winning Connections':'More Winning Connections') : 'You may also enjoy');
    const grid = el('div','read-grid');
    for (const a of pool.slice(0,3)) {
      const card = link('',url(a),'related');
      if (a.image?.path) card.append(picture('/'+a.image.path,'read-thumb'));
      else card.append(el('span','read-guide','Ownership guide'));
      card.append(el('span','read-title',a.title));
      grid.append(card);
    }
    section.append(grid);
    return section;
  }
  async function mount() {
    const catalogue = await fetch('/content/articles.json',{cache:'no-cache'}).then(r=>r.json());
    const stories = catalogue.articles.filter(a=>/^[a-z0-9-]+$/.test(a.slug) && a.title)
      .sort((a,b)=>b.date.localeCompare(a.date));
    const current = stories.find(a=>a.slug===slug);
    if (!home && !current) return;
    const root = el('div','read-next');
    if (home) document.querySelector('#news').after(root);
    else {
      const article = document.querySelector('article.nw-article');
      if (!article) return;
      const related = recommendations(current, stories.filter(a=>a.slug!==slug));
      const owner = ownership(current,win(current));
      if (owner) root.append(owner);
      if (related) {
        for (const a of article.querySelectorAll('p > a:only-child')) {
          if (/^More (from The Syndicate Post|Winning Connections)/i.test(a.textContent.trim())) a.parentElement.remove();
        }
        document.querySelectorAll('main .nw-related').forEach(n=>n.remove());
        root.append(related);
      }
      mentions(article);
      article.after(root);
    }
    const source = home ? 'home' : slug;
    function record(e) {
      if (!e.isTrusted || (e.type==='auxclick' && e.button!==1)) return;
      const a = e.target.closest('main a[href]');
      if (!a || a.origin!==location.origin) return;
      const target = a.pathname.replace(/\.html$/,'');
      const kind = a.dataset.readLink || (/^\/(shares|syndicates)(\/|$)/.test(target)?'ownership':'');
      if (kind) navigator.sendBeacon?.('/readership',JSON.stringify({source,kind,target}));
    }
    document.addEventListener('click',record,true);
    document.addEventListener('auxclick',record,true);
    const rank = await fetch('/readership',{method:'POST',body:JSON.stringify({source,kind:'view'})})
      .then(r=>r.ok?r.json():[]).catch(()=>[]);
    // A dated Cloudflare snapshot is shown only during the initial collection period.
    const initial = ['craig-talbot-10-questions','ross-burdon-mesaafi','jack-campbell-10-questions','paul-mcgonnell-10-questions','winning-connections-21-december-2026'];
    const snapshot = rank.length<5 && Date.now()<Date.parse('2026-12-27T00:00:00Z');
    const list = (snapshot?initial:rank).map(id=>stories.find(a=>a.slug===id)).filter(Boolean).slice(0,5);
    if (!list.length) return;
    const popular = block(snapshot?'Most read · 20–22 December':'Most read this week');
    const ol = el('ol','read-list');
    for (const a of list) {
      const li = el('li','read-entry');
      if (a.slug===slug) li.append(el('span','read-current',a.title+' · You’re reading this'));
      else li.append(link(a.title,url(a),'popular'));
      ol.append(li);
    }
    popular.append(ol);
    root.append(popular);
  }
  function start() {
    if (home || document.querySelector('article.nw-article')) {
      mount().catch(()=>{}); return;
    }
    const observer = new MutationObserver(()=>{
      if (document.querySelector('article.nw-article')) {observer.disconnect();mount().catch(()=>{});}
    });
    observer.observe(document.body,{childList:true,subtree:true});
  }
  start();
})();
