(()=>{"use strict";const e=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n};function mount(box){if(box.dataset.shareMounted)return;box.dataset.shareMounted="true";box.classList.add("tsp-share");const title=box.dataset.shareTitle||document.title;const canonical=document.querySelector('link[rel="canonical"]')?.href;const current=new URL(location.href);const url=canonical||('https://thesyndicatepost.co.uk'+current.pathname+current.search+current.hash);const status=e("span","");status.setAttribute("role","status");status.className="tsp-share-status";function button(label,action){const b=e("button",label);b.type="button";b.addEventListener("click",action);box.append(b)}if(navigator.share)button("Share",async()=>{try{await navigator.share({title,url})}catch(err){if(err.name!=="AbortError")status.textContent="Sharing unavailable. Try Copy link."}});button("Copy link",async()=>{try{await navigator.clipboard.writeText(url);status.textContent="Link copied."}catch(err){status.textContent="Copy this address: "+url}});for(const [label,href] of [["Facebook","https://www.facebook.com/sharer/sharer.php?u="+encodeURIComponent(url)],["WhatsApp","https://wa.me/?text="+encodeURIComponent(title+" "+url)],["Email","mailto:?subject="+encodeURIComponent(title)+"&body="+encodeURIComponent(url)]]){const a=e("a",label);a.href=href;if(href.startsWith("https:")){a.target="_blank";a.rel="noopener noreferrer"}box.append(a)}box.append(status)}function scan(){document.querySelectorAll("[data-tsp-share]").forEach(mount)}scan();new MutationObserver(scan).observe(document.body,{childList:true,subtree:true})})();
// Static articles and the catalogue renderer share the same enhancements.
if (location.pathname.startsWith('/story-') || document.querySelector('#homepage-articles,[data-article],article.nw-article') || location.pathname.startsWith('/article')) {
  const style = document.createElement('link');
  style.rel = 'stylesheet';
  style.href = '/assets/reading.css';
  const reader = document.createElement('script');
  reader.src = '/assets/reading.js';
  document.head.append(style, reader);
}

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
