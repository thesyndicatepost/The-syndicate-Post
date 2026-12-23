import { DurableObject } from 'cloudflare:workers';
import catalogue from './content/articles.json';
const stories = new Set(catalogue.articles.map(a => a.slug));
const profiles = new Set(["/syndicates/bdr-syndicates","/syndicates/brian-ellison-racing-club","/syndicates/crest-racing","/syndicates/dynasty-racing","/syndicates/ed-dunlop-racing","/syndicates/emris-racing","/syndicates/five-star-racing-club","/syndicates/hasmonean-racing","/syndicates/joe-tickle-racing-club","/syndicates/middleham-park-racing","/syndicates/ownaracehorse","/syndicates/pat-morris-racing-club","/syndicates/peak-racing","/syndicates/quest-thoroughbreds","/syndicates/racing-to-profit-syndicate","/syndicates/rb-syndicates","/syndicates/rebecca-menzies-racing-club","/syndicates/richard-fahey-ebor-racing-club","/syndicates/robin-hood-racing","/syndicates/rogues-gallery-racing","/syndicates/ruth-carr-racing-club","/syndicates/simonell-racing-club","/syndicates/susan-corbett-racing","/syndicates/the-barmy-army","/syndicates/the-smart-set","/syndicates/the-taking-part-racing-club","/syndicates/the-yorkshire-9","/syndicates/ursa-major-racing","/syndicates/vesper-solis-racing","/syndicates/wise-choice-racing"]);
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
    if (!data || !valid(data)) return new Response(null,{status:400});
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
