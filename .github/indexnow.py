"""Notify IndexNow from main after the production deployment is visible."""
import concurrent.futures
import json
import os
from pathlib import Path
import re
import subprocess
import time
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET

HOST = 'thesyndicatepost.co.uk'
ROOT = 'https://' + HOST + '/'
KEY = '804997705e5be250e5159c792d57f8e4'
KEY_FILE = KEY + '.txt'
ENDPOINT = 'https://api.indexnow.org/indexnow'


def sitemap(data):
    pages = {}
    for item in ET.fromstring(data).findall('.//{*}loc'):
        url = item.text.strip()
        slug = url.removeprefix(ROOT)
        if not url.startswith(ROOT) or not re.fullmatch(r'[\w/-]*', slug):
            raise ValueError('Unexpected sitemap entry: ' + url)
        pages[url] = (slug + 'index' if not slug or slug.endswith('/') else slug) + '.html'
    return pages


def previous(before, path):
    return subprocess.check_output(['git', 'show', before + ':' + path])


def plan(before):
    pages = sitemap(Path('sitemap.xml').read_bytes())
    checks = {KEY_FILE: KEY.encode()}
    if not before or not before.strip('0'):
        return pages, set(), checks
    old = sitemap(previous(before, 'sitemap.xml'))
    changed = set(subprocess.check_output(
        ['git', 'diff', '--no-renames', '--name-only', before, 'HEAD'], text=True
    ).splitlines())
    if KEY_FILE in changed or '.github/workflows/indexnow.yml' in changed:
        return pages, set(), checks
    urls = {url for url, path in pages.items() if path in changed or url not in old}
    for name, prefix, sections in [
        ('adverts', 'shares/', ['shares', 'syndicates']),
        ('articles', 'story-', ['', 'winners', 'news', 'ownership-guides']),
    ]:
        path = 'content/' + name + '.json'
        if path not in changed:
            continue
        def records(data):
            return {r['slug']: r for r in json.loads(data)[name]}
        checks[path] = Path(path).read_bytes()
        a, b = records(previous(before, path)), records(checks[path])
        edits = {s for s in a.keys() | b.keys() if a.get(s) != b.get(s)}
        if edits:
            urls.update(ROOT + prefix + s for s in edits)
            urls.update(ROOT + s for s in sections)
    removed = {url for url in old.keys() - pages.keys() if not Path(old[url]).exists() or url.startswith(ROOT + 'shares/')}
    return {url: pages[url] for url in urls if url in pages}, removed, checks


def live(pair):
    url, expected = pair
    try:
        req = urllib.request.Request(url, headers={'Cache-Control': 'no-cache', 'User-Agent': 'TheSyndicatePost/1.0 (+https://thesyndicatepost.co.uk/)'})
        with urllib.request.urlopen(req, timeout=10) as response:
            if expected is None:
                return response.url != url or bool(re.search(rb'<meta[^>]*noindex', response.read(), re.I))
            body = response.read()
            if url.endswith('.txt') or url == ROOT:
                print('Key' if url.endswith('.txt') else 'Homepage', response.status, len(body), 'redirect', response.url != url, flush=True)
            if response.url != url or response.status != 200:
                return False
            if url.endswith('.txt'):
                return body.strip() == expected
            if re.search(rb'<meta[^>]*noindex', body, re.I):
                return False
            if url.endswith('.json'):
                return json.loads(body) == json.loads(expected)
            if 'noindex' in response.headers.get('X-Robots-Tag', '').lower():
                return False
            # Cloudflare can rewrite email links and inject analytics.
            title = re.search(rb'<title>.*?</title>', expected, re.S)
            return bool(title and title[0] in body and url.encode() in body)
    except urllib.error.HTTPError as error:
        if url.endswith('.txt') or url == ROOT:
            print('Key' if url.endswith('.txt') else 'Homepage', error.code, error.headers.get('Server'), error.read(150).decode(errors='replace'), flush=True)
        return expected is None and error.code in (404, 410)
    except (OSError, ValueError) as error:
        if url.endswith('.txt') or url == ROOT:
            print('Check failed:', type(error).__name__, str(error.reason if hasattr(error, 'reason') else error)[:90], flush=True)
        return False


def main():
    pages, removed, checks = plan(os.getenv('BEFORE'))
    for url, path in pages.items():
        html = Path(path).read_bytes()
        if re.search(rb'<meta[^>]*noindex', html, re.I):
            raise ValueError('Remove noindex URL from sitemap: ' + url)
        checks[url.removeprefix(ROOT)] = html
    urls = sorted(set(pages) | removed)
    if not urls:
        print('No published URL changes')
        return
    pending = {ROOT + p: content for p, content in checks.items()}
    pending.update(dict.fromkeys(removed))
    for delay in [5, 10, 20, 30, 40]:
        time.sleep(delay)
        if ROOT + KEY_FILE in pending and not live((ROOT + KEY_FILE, KEY.encode())):
            continue
        with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
            ready = list(pool.map(live, pending.items()))
        pending = {url: pending[url] for url, ok in zip(pending, ready) if not ok}
        if not pending:
            break
        print('Awaiting deployment:', len(pending), flush=True)
    if pending:
        raise RuntimeError('Production check failed: ' + str(len(pending)) + ' files')
    data = json.dumps(dict(host=HOST, key=KEY, keyLocation=ROOT + KEY_FILE, urlList=urls))
    req = urllib.request.Request(ENDPOINT, data.encode(), {'Content-Type': 'application/json; charset=utf-8'})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=20) as response:
                if response.status not in (200, 202):
                    raise RuntimeError(response.status)
                print('IndexNow HTTP', response.status, '-', len(urls), 'URLs')
                print('\n'.join(urls))
                return
        except urllib.error.HTTPError as error:
            if error.code < 500 or attempt == 2:
                raise
        except OSError:
            if attempt == 2:
                raise
        time.sleep(15 * (attempt + 1))


if __name__ == '__main__':
    main()
