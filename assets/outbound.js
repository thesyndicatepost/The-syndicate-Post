// Only send local catalogue keys. Never send the href, link text or message.
(() => {
  if (window.tspOutboundInstalled) return;
  window.tspOutboundInstalled = true;
  const page = location.pathname.replace(/(?:\.html|\/)$/, '');
  const stories = {
    '/story-sara-ender-10-questions': 'enderracing.co.uk',
    '/story-ross-burdon-mesaafi': 'mailto:',
    '/story-jack-campbell-10-questions': 'fivestarracingclub.com',
    '/story-craig-talbot-10-questions': 'ursamajorracing.com',
    '/story-winning-connections-18-december-2026': 'paddybrennanracing.com'
  };
  function record(event) {
    if (!event.isTrusted || event.button !== (event.type === 'auxclick' ? 1 : 0)) return;
    const link = event.target.closest?.('main a[href]');
    if (!link || link.closest('.share-links,.tsp-share,[data-share]')) return;
    const url = new URL(link.href, document.baseURI);
    const host = url.hostname.replace(/^www\./,'');
    if (host === 'thesyndicatepost.co.uk' || host === location.hostname ||
        /^(sportinglife.com|tattersalls.com|scottishracing.co.uk)$/.test(host) ||
        /\.(pdf|webp|jpg|jpeg|png|svg)$/i.test(url.pathname)) return;
    let kind;
    if (url.protocol === 'mailto:') {
      if (!url.pathname || /thesyndicatepostuk/i.test(url.pathname)) return;
      kind = 'email';
    } else if (url.protocol === 'tel:') kind = 'phone';
    else if (/^https?:$/.test(url.protocol)) {
      if (/^(wa\.me|([a-z]+\.)?whatsapp\.com)$/.test(host)) {
        if (url.pathname === '/' && !url.searchParams.has('phone')) return;
        kind = 'whatsapp';
      } else if (/^(instagram|facebook|messenger|x|twitter)\.com$/.test(host)) {
        if (/sharer|intent\/|thesyndicatepostuk|sydicatepostuk|19CLEv2ge3/i.test(url.pathname)) return;
        kind = 'social';
      } else kind = /\b(contact|enquir(?:y|ies)|enquire)\b/i.test(url.pathname) ? 'contact-page' : 'website';
    } else return;

    let target = '';
    if (page === '/syndicates') {
      const row = link.closest('li[data-name]');
      target = row?.querySelector('a[href^="/syndicates/"]')?.pathname.split('/')[2] || row?.id;
      if (!target) return;
    } else if (page.startsWith('/story-')) {
      if (stories[page] !== (kind === 'email' ? url.protocol : host)) return;
    } else if (!/^\/(shares|syndicates)\/[a-z0-9-]+$/.test(page) && page !== '/trainers/sara-ender') return;
    const body = JSON.stringify({source:page,kind,target});
    try {
      if (navigator.sendBeacon?.('/readership',body)) return;
    } catch {}
    fetch('/readership',{method:'POST',body,keepalive:true}).catch(()=>{});
  }
  document.addEventListener('click',record,true);
  document.addEventListener('auxclick',record,true);
})();
