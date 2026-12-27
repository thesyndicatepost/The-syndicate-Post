(()=>{"use strict";const ids=["slug","horse","operator","trainer","arrangement","upfront","ongoing","description","url","start","end"];const date=s=>typeof s==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;const valid=a=>{if(!a||!ids.every(k=>typeof a[k]==="string"&&a[k].trim())||! /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(a.slug)||!date(a.start)||!date(a.end)||a.end<a.start)return false;try{const u=new URL(a.url);if(u.protocol!=="https:"||u.username||u.password)return false}catch(e){return false}return !a.image||(/^assets\/[a-zA-Z0-9_./-]+\.(jpg|jpeg|png|webp|avif)$/i.test(a.image)&&!a.image.includes("..")&&typeof a.credit==="string"&&!!a.credit.trim())};const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};const format=s=>new Intl.DateTimeFormat("en-GB",{dateStyle:"medium",timeZone:"UTC"}).format(new Date(s+"T12:00:00Z"));const card=a=>{const c=el("article",undefined,"sh-card");if(a.featured)c.append(el("div","Featured","nw-kicker"));if(a.category==='racing-clubs' && Array.isArray(a.benefits)){
  c.append(el('h2',a.horse),el('p','Trained by '+a.trainer));
  if(a.image){
    const poster=el('a'), img=el('img');
    poster.href=a.image;
    poster.target='_blank';
    poster.rel='noopener noreferrer';
    img.src=a.image;
    img.alt='Open the full '+a.horse+' poster in a new tab';
    img.style.cssText='display:block;width:100%;height:auto';
    poster.append(img);
    c.append(poster,el('p',a.credit,'sh-note'));
  }
  c.append(el('strong',a.upfront+' · '+a.arrangement),el('p',a.ongoing),el('p',a.description));
  const list=el('ul');
  list.style.paddingLeft='1.2em';
  for(const benefit of a.benefits) list.append(el('li',benefit));
  c.append(list);
  const join=el('a',a.enquiryOnly ? 'Enquire with the club ↗' : a.url.startsWith('https://chat.whatsapp.com/') ? 'Join the club WhatsApp ↗' : a.url.startsWith('https://www.instagram.com/') ? 'Enquire on Instagram ↗' : 'Apply on the club website ↗','sh-btn');
  join.href=a.url;
  join.target='_blank';
  join.rel='noopener noreferrer';
  c.append(join);
  if(a.email && /^[\w.+-]+@[\w.-]+$/.test(a.email)){
    const line=el('p','Enquiries · '), email=el('a',a.email);
    email.href='mailto:'+a.email;
    line.style.cssText='margin-top:14px;overflow-wrap:anywhere';
    line.append(email);
    c.append(line);
  }
  if(a.contact && /^07[0-9]{9}$/.test(String(a.phone).replace(/ /g,''))){
    const line=el('p','Enquiries · '+a.contact+' '), phone=el('a',a.phone);
    phone.href='tel:+44'+a.phone.replace(/ /g,'').slice(1);
    line.style.marginTop='14px';
    line.append(phone);
    c.append(line);
  }
  c.append(el('p','Advert ends '+format(a.end),'sh-note'));
  return c;
}
if(a.image){const img=el("img");img.src=a.image;img.alt=a.horse;img.loading="lazy";img.style.cssText="width:100%;aspect-ratio:16/9;object-fit:contain";c.append(img,el("p",a.credit,"sh-note"))}c.append(el("h2",a.horse),el("p",a.operator+" · Trainer: "+a.trainer),el("p",a.description),el("p","Arrangement: "+a.arrangement),el("p","Upfront cost: "+a.upfront),el("p","Ongoing costs and terms: "+a.ongoing),el("p","Advert ends "+format(a.end),"sh-note"));const link=el("a","Visit official offer ↗","sh-btn");link.href=a.url;link.rel="noopener noreferrer";c.append(link);return c};window.TSPAdverts={ids,valid,card,el};})();
// Keep older detail pages in step with the main navigation.
(() => {
  const menu = document.querySelector('nav.nw-nav');
  const shares = menu?.querySelector('a[href="shares.html"],a[href="/shares"]');
  if (!shares || menu.querySelector('a[href="/syndication-opportunities"]')) return;
  const link = document.createElement('a');
  link.href = '/syndication-opportunities';
  link.textContent = 'Syndication Opportunities';
  shares.after(link);
})();

;(() => {
  if (document.querySelector('script[src="/assets/outbound.js"]')) return;
  const script = document.createElement('script');
  script.src = '/assets/outbound.js';
  document.head.append(script);
})();
