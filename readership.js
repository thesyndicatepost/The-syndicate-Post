import { DurableObject } from 'cloudflare:workers';
import catalogue from './content/articles.json';
const stories = new Set(catalogue.articles.map(a => a.slug));
import listings from './content/adverts.json';
const profiles = new Set(Object.values(listings.profiles).map(slug => '/syndicates/'+slug));
const directory = new Set(["alan-king-racing-club", "anthony-honeyball-racing-club", "basher-watts-racing", "ben-pauling-racing-club", "bg-racing-syndicates", "blazing-blues-and-twos-racing-club", "chris-honour-racing", "dare-2-dream-racing", "david-pipe-racing-club", "diomed-racing", "donald-mccain-racing-club", "elite-racing-club", "ewan-whillans-racing-club", "foxtrot-racing", "fred-archer-racing", "gee-gees-racing", "geegeez-racing-syndicates", "the-good-racing-company", "grange-park-racing", "hambleton-racing", "harry-fry-racing-syndicate", "heart-of-the-south-racing", "highclere-thoroughbred-racing", "the-horse-watchers", "hot-to-trot-racing", "iain-jardine-racing-club", "insignia-racing", "jamie-snowden-racing-club", "kennet-valley-syndicates", "let-s-be-lucky-racing", "making-headway-racing", "martin-keighley-racing-partnerships", "mick-and-david-easterby-racing-club", "my-racing-manager", "myracehorse", "newmarket-racing-club", "nick-bradley-racing", "nick-brown-racing", "noel-fehily-racing-syndicates", "oakman-racing-club", "old-gold-racing", "ontoawinner", "opulence-thoroughbreds", "owners-group", "paddy-brennan-racing-syndicate", "pimlico-racing", "pompey-ventures", "premier-thoroughbred-racing", "quantum-leap-racing", "racing-club-rc-syndicates", "racing-knights", "roudee-racing", "royal-arch-racing", "run-away-racing", "stepping-stones-racing", "stuart-edmunds-racing-club", "surrey-racing", "tay-valley-chasers-racing-club", "thurloe-thoroughbreds", "tim-easterby-reality-partners", "value-racing-club", "whitsbury-racing-syndicates"]);
const destinations = new Map([
  ...Array.from(profiles, path => [path,path.slice('/syndicates/'.length)]),
  ...listings.adverts.map(ad => ['/shares/'+ad.slug,listings.profiles[ad.operator]]),
  ['/trainers/sara-ender','sara-ender'],
  ['/story-sara-ender-10-questions','sara-ender'],
  ['/story-ross-burdon-mesaafi','rb-racing'],
  ['/story-jack-campbell-10-questions','five-star-racing-club'],
  ['/story-craig-talbot-10-questions','ursa-major-racing'],
  ['/story-winning-connections-18-december-2026','paddy-brennan-racing-syndicate']
]);
const outbound = new Set(['website','contact-page','email','phone','whatsapp','social']);
const day = 86400000;
function valid({source, kind, target = ''}) {
  if (source !== 'home' && !stories.has(source)) return false;
  if (kind === 'view') return target === '';
  if (typeof target !== 'string') return false;
  if (['related','popular'].includes(kind)) return target.startsWith('/story-') && stories.has(target.slice(7));
  if (['mention','profile','listings','directory','ownership'].includes(kind))
    return profiles.has(target) || target === '/syndicates' || target === '/shares';
  return false;
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/readership') return env.ASSETS.fetch(request);
    if (request.method !== 'POST' || request.headers.get('Origin') !== url.origin)
      return new Response(null,{status:403});
    if (!Number(request.headers.get('Content-Length')) || Number(request.headers.get('Content-Length'))>512)
      return new Response(null,{status:413});
    const data = await request.json().catch(()=>null);
    if (outbound.has(data?.kind)) {
      if (data.source === '/syndicates') {
        if (typeof data.target !== 'string' ||
            !(directory.has(data.target) || profiles.has('/syndicates/'+data.target)))
          return new Response(null,{status:400});
      } else {
        data.target = destinations.get(data.source);
        if (!data.target) return new Response(null,{status:400});
      }
    } else if (!data || !valid(data)) return new Response(null,{status:400});
    if (/bot|crawl|spider|headless|preview/i.test(request.headers.get('User-Agent') || ''))
      return Response.json([]);
    const counter = env.READS.get(env.READS.idFromName('editorial'));
    const result = await counter.count(data.source,data.kind,data.target || '');
    return Response.json(result,{headers:{'Cache-Control':'no-store'}});
  }
};
export class Readership extends DurableObject {
  constructor(ctx, env) {
    super(ctx,env);
    this.sql = ctx.storage.sql;
    this.sql.exec('CREATE TABLE IF NOT EXISTS totals (day INTEGER, source TEXT, kind TEXT, target TEXT, n INTEGER, PRIMARY KEY(day, source, kind, target))');
  }
  async count(source,kind,target) {
    const today = Math.floor(Date.now()/day);
    if (await this.ctx.storage.getAlarm() === null) await this.ctx.storage.setAlarm((today+1)*day);
    if (source !== 'home' || kind !== 'view') {
      this.sql.exec('INSERT INTO totals VALUES(?,?,?,?,1) ON CONFLICT(day,source,kind,target) DO UPDATE SET n=n+1',today,source,kind,target);
    }
    if (kind !== 'view') return [];
    return this.sql.exec("SELECT source FROM totals WHERE day>=? AND kind='view' GROUP BY source ORDER BY SUM(n) DESC, source LIMIT 5",today-6).toArray().map(row=>row.source);
  }
  async alarm() {
    const today = Math.floor(Date.now()/day);
    this.sql.exec('DELETE FROM totals WHERE day<=?',today-30);
    if (this.sql.exec('SELECT 1 FROM totals LIMIT 1').toArray().length) await this.ctx.storage.setAlarm((today+1)*day);
  }
}
