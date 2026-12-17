(()=>{"use strict";
const base=new URL(".",document.currentScript.src);const root=new URL("../",base);
const url=p=>new URL(p,root).href;
const el=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x};
const link=(text,href,cls)=>{const x=el("a",cls,text);x.href=href;return x};
const categories=["From the Editor","News","Features","Interviews","Ownership guides","Winning Connections","Syndicate spotlight"];
const isWinningConnections=a=>a.category==="Winning Connections"||a.category==="Winner’s enclosure";
const isOwnershipGuide=a=>a.category==="Ownership guides";
const sectionOf=a=>isWinningConnections(a)?"winners":isOwnershipGuide(a)?"guides":"news";
const validSlug=s=>typeof s==="string"&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s);
const articleUrl=a=>url(a.staticPath==="story-"+a.slug?a.staticPath:"article.html?story="+encodeURIComponent(a.slug));
const formatDate=d=>new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(d+"T12:00:00Z"));
const safeImage=p=>typeof p==="string"&&/^assets\/[a-zA-Z0-9_./-]+\.(jpg|jpeg|png|webp|avif|svg)$/i.test(p)&&!p.includes("..");
const valid=a=>a&&validSlug(a.slug)&&typeof a.title==="string"&&(categories.includes(a.category)||a.category==="Winner’s enclosure")&&/^\d{4}-\d{2}-\d{2}$/.test(a.date)&&!isNaN(Date.parse(a.date))&&typeof a.author==="string"&&typeof a.summary==="string"&&Array.isArray(a.body)&&a.body.length>0&&a.body.every(s=>s&&typeof s.heading==="string"&&Array.isArray(s.paragraphs)&&s.paragraphs.length>0&&s.paragraphs.every(p=>typeof p==="string"));
function image(a,article=false){if(!a.image||!safeImage(a.image.path)||!a.image.alt||!a.image.credit)return null;const box=el(article?"figure":"div");const img=el("img","nw-image");img.src=url(a.image.path);img.alt=a.image.alt;img.loading="lazy";img.addEventListener("error",()=>box.hidden=true);box.append(img,el(article?"figcaption":"span","nw-image-credit",a.image.credit));return box}
function card(a){const c=el("article","nw-card");const im=image(a);if(im)c.append(im);c.append(el("div","nw-label",(a.slug==="paul-mcgonnell-10-questions"?"10 Questions":home && isWinningConnections(a)?"The Winning Connections":a.category)+(!home && a.featured?" · Featured":"")));const h=el("h3");h.append(link(a.title,articleUrl(a)));c.append(h,el("p","",a.summary),el("div","nw-meta",formatDate(a.date)),link("Read article →",articleUrl(a),"nw-link"));return c}
function fail(target,message){target.replaceChildren(el("p","nw-error",message))}
function renderHome(target, articles) {
  // The catalogue is already sorted by publication date.
  const posts = articles.filter(a => !isOwnershipGuide(a));
  if (!posts.length) return fail(target, "Our first articles are being prepared.");
  target.replaceChildren();
  const more = el("button", "btn feed-more", "Show more posts");
  more.type = "button";
  more.setAttribute("aria-controls", target.id);
  let shown = 0;
  function appendPosts() {
    const batch = posts.slice(shown, shown + 3).map(card);
    target.append(...batch);
    if (shown) batch[0].querySelector("h3 a").focus();
    shown += batch.length;
    more.hidden = shown >= posts.length;
  }
  more.addEventListener("click", appendPosts);
  target.after(more);
  appendPosts();
}
function renderArchive(target,articles){const q=document.getElementById("news-search"),cat=document.getElementById("news-category"),status=document.getElementById("news-count");for(const c of categories.filter(c=>c!=="Winning Connections"&&c!=="Ownership guides")){const o=el("option","",c);o.value=c;cat.append(o)}function draw(){const term=q.value.trim().toLowerCase();const filtered=articles.filter(a=>(!cat.value||a.category===cat.value)&&(!term||[a.title,a.summary,a.author,a.category,...a.body.flatMap(b=>[b.heading,...b.paragraphs])].join(" ").toLowerCase().includes(term)));status.textContent=filtered.length+" article"+(filtered.length===1?"":"s");target.replaceChildren(...filtered.map(card));if(!filtered.length)target.append(el("p","nw-error","No matching articles. Try a different category or search."))}q.addEventListener("input",draw);cat.addEventListener("change",draw);draw()}
function renderArticle(target,articles){const slug=new URLSearchParams(location.search).get("story"),a=articles.find(x=>x.slug===slug);if(!a){fail(target,"This article could not be found.");target.append(link("Browse all articles",url("news.html"),"nw-link"));return}if(a.staticPath==="story-"+a.slug){location.replace(articleUrl(a));return}document.title=a.title+" | The Syndicate Post";document.querySelector('meta[name="description"]')?.setAttribute("content",a.summary);const article=el("article","nw-article");article.append(el("div","nw-kicker",a.category),el("h1","nw-title",a.title),el("p","nw-intro",a.summary),el("div","nw-meta",a.author+" · "+formatDate(a.date)));const im=image(a,true);if(im)article.append(im);const body=el("div","nw-body");for(const section of a.body){if(section.heading)body.append(el("h2","",section.heading));for(const p of section.paragraphs)body.append(el("p","",p))}article.append(body);const share=link("Share by email", "mailto:?subject="+encodeURIComponent(a.title)+"&body="+encodeURIComponent(articleUrl(a)),"nw-link");const sharing=el("div");sharing.dataset.tspShare="";sharing.dataset.shareTitle=a.title;article.append(sharing);const related=el("section","nw-related");related.append(el("h2","","More from The Syndicate Post"));const grid=el("div","nw-grid");for(const item of articles.filter(x=>x.slug!==a.slug&&sectionOf(x)===sectionOf(a)).sort((x,y)=>Number(y.category===a.category)-Number(x.category===a.category)).slice(0,3))grid.append(card(item));related.append(grid);target.replaceChildren(article,related)}
const home=document.getElementById("homepage-articles"),archive=document.getElementById("news-list"),article=document.getElementById("article-content");const winners=document.getElementById("winner-stories");const guides=document.getElementById("ownership-guides-list");const target=home||archive||article||winners||guides;if(!target)return;
fetch(url("content/articles.json"),{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error("Article catalogue unavailable");return r.json()}).then(data=>{if(!Array.isArray(data.articles))throw Error("Invalid article catalogue");const seen=new Set();const articles=data.articles.filter(a=>valid(a)&&!seen.has(a.slug)&&seen.add(a.slug)).sort((a,b)=>b.date.localeCompare(a.date));if(home)renderHome(home,articles);else if(archive)renderArchive(archive,articles.filter(a=>sectionOf(a)==="news"));else if(article)renderArticle(article,articles);else if(guides){const list=articles.filter(isOwnershipGuide);if(list.length)guides.replaceChildren(...list.map(card));else fail(guides,"Ownership guides are being prepared.");}else if(winners){const stories=articles.filter(isWinningConnections);if(stories.length){const grid=el("div","nw-grid");grid.append(...stories.map(card));winners.replaceChildren(grid)}}}).catch(()=>{if(target.querySelector(".nw-card")){const notice=el("p","nw-error","The latest catalogue is temporarily unavailable. Showing the last published articles.");target.prepend(notice)}else if(winners){/* keep editorial invitation visible */}else fail(target,"Articles are temporarily unavailable. Please try again later.")});
})();