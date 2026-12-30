"""Rebuild public listing links and sitemap from the London publication date."""
from datetime import datetime
from html import escape as e
import json
from pathlib import Path
import re
from zoneinfo import ZoneInfo

ROOT = 'https://thesyndicatepost.co.uk/'
# Only include reviewed 1% terms. Hide an example if its source terms change.
BUDGET = {
    'peak-racing-some-good-men-gone': ('£21 per month for a 1% share', '£21', '1% share'),
    'racing-to-profit-littletown-lad': ('£28 a month per 1%', '£28', '1% share'),
    'emris-racing-freya': ('A 1% lease costs £34 per month.', '£34', '1% lease'),
    'emris-racing-ellie': ('1% for £35,', '£35', '1% lease'),
    'vesper-solis-racing-hellcat': ('£40 a month for 1%', '£40', '1% share'),
    'racing-to-profit-ubetterseethis': ('£41.99 a month per 1% from 1 January 2027', '£41.99', '1% from January 2027'),
    'wise-choice-racing-mini-marj': ('1%: £350 upfront + £45/month', '£45', '1% permanent share'),
}
SECTIONS = {'racehorse-shares-under-50':'budget', 'uk-racing-clubs-2027':'racing-clubs', 'national-hunt-syndicates':'national-hunt'}


def names(a, section):
    title, byline = a['horse'], a['operator']
    if section == 'racing-clubs':
        if title in ('Bongo Man', 'W B Easy'):
            title, byline = a['ongoing'], title
        elif title in ('Iamyouare', 'Simonell Racing 2'):
            title, byline = byline, title
    return title, byline


def card(a, section):
    slug = a['slug']
    title, byline = names(a, section)
    detail, price = a['arrangement'], a['upfront']
    if section == 'budget':
        _, fee, detail = BUDGET[slug]
        initial = price + ' upfront' if price.startswith('£') else 'Ask about upfront fees'
        price = fee + ' a month'
        detail += ' · ' + initial
    elif section == 'racing-clubs' and a.get('priceLabel') and not a.get('offer'):
        price = a['priceLabel']
    elif section == 'national-hunt':
        price = a.get('priceLabel') or price
        detail = a['ongoing'] if '£' in a['ongoing'] and '£' not in price.replace(a['upfront'], '') else detail
    return (f'<a class="op-card" href="/shares/{slug}"><small>{e(byline)}</small>'
            f'<h3>{e(title)}</h3><p>{e(a["trainer"])}</p><strong>{e(price)}</strong>'
            f'<p>{e(detail)}</p><span>Full details →</span></a>')


def rebuild(day):
    records = json.loads(Path('content/adverts.json').read_text())['adverts']
    active = {}
    for a in records:
        slug = a['slug']
        if not re.fullmatch('[a-z0-9-]+', slug):
            raise ValueError(slug)
        if a.get('unavailable') or a.get('remaining') == 0 or not a['start'] <= day <= a['end']:
            continue
        if not Path('shares', slug+'.html').is_file():
            raise ValueError('Missing listing page: '+slug)
        offer = a.get('offer')
        if offer and day <= offer['until']:
            a = {**a, **{key:offer[key] for key in ('upfront','ongoing','priceLabel') if key in offer}, 'arrangement':offer['ongoing']}
        active[slug] = a
    for page in Path('shares').glob('*.html'):
        html = page.read_text()
        if 'id="listing"' not in html:
            continue
        rule = 'index,follow' if page.stem in active else 'noindex,follow'
        if page.stem not in active and 'data-archived-listing' not in html:
            html = re.sub(r'(<div id="listing"[^>]*>)(.*?)(</div>)',lambda m:m[1]+'<p data-archived-listing>This listing is no longer available. <a href="/shares">See current shares and clubs</a></p><template>'+m[2]+'</template>'+m[3],html, count=1, flags=re.S)
        if page.stem in active and 'data-archived-listing' in html:
            html = re.sub(r'<p data-archived-listing>.*?</p><template>(.*?)</template>',lambda m:m[1],html, count=1, flags=re.S)
        if page.stem in active and '<meta name="robots" content="noindex,follow">' not in html:
            continue
        html = re.sub(r'<meta name="robots" content="[^"]*">', f'<meta name="robots" content="{rule}">', html)
        page.write_text(html)
    share = Path('shares.html')
    html = share.read_text()
    for category in ('flat','national-hunt','racing-clubs'):
        ads = sorted((a for a in active.values() if a['category']==category),
                     key=lambda a:(a['operator'].casefold(),a['horse'].casefold()))
        links = '\n'.join('<a href="/shares/{}">{}</a>'.format(a['slug'],e(a['horse'] if a['operator'] in a['horse'] else a['horse']+' · '+a['operator'])) for a in ads)
        pattern = '(<section id="'+category+'".*?<div class="sh-list">).*?(</div>)'
        html, n = re.subn(pattern, lambda m:m[1]+links+m[2],html,count=1,flags=re.S)
        if not n:
            raise ValueError('Missing section '+category)
    share.write_text(html)
    for path, section in SECTIONS.items():
        page = Path(path+'.html')
        if section == 'budget':
            ads = [active[s] for s,(match,_,_) in BUDGET.items() if s in active and (active[s]['ongoing'].startswith(match) or active[s].get('priceLabel','').startswith(match))]
        else:
            ads = sorted((a for a in active.values() if a['category']==section),
                         key=lambda a:(a['operator'].casefold().removeprefix('the '),a['horse'].casefold()))
        if section == 'racing-clubs':
            ads.sort(key=lambda a: names(a, section)[0].casefold().removeprefix('the '))
        cards = '\n'.join(card(a,section) for a in ads) or '<p>No matching listings at present. <a href="/shares">Browse all opportunities</a></p>'
        html,n = re.subn('<!-- offers -->.*?<!-- end offers -->',lambda _: '<!-- offers -->'+cards+'<!-- end offers -->',page.read_text(),flags=re.S)
        if n!=1:
            raise ValueError(path)
        page.write_text(html)
    sitemap = Path('sitemap.xml')
    xml = sitemap.read_text()
    def keep(m):
        return m[0] if m[1] in active else ''
    xml = re.sub(r' *<url>\s*<loc>https://thesyndicatepost\.co\.uk/shares/([a-z0-9-]+)</loc>.*?</url>\n?',keep,xml,flags=re.S)
    for slug in active:
        url = ROOT + 'shares/' + slug
        if '<loc>'+url+'</loc>' not in xml:
            xml = xml.replace('</urlset>',f'  <url><loc>{url}</loc></url>\n</urlset>')
    sitemap.write_text(xml)
    print(len(active), 'active listings for', day)


if __name__=='__main__':
    rebuild(datetime.now(ZoneInfo('Europe/London')).date().isoformat())
