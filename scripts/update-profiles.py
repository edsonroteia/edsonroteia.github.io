#!/usr/bin/env python3
"""Snapshot the public profile data the header cards show, into options/profiles.js.

Google Scholar has no API and can't be called from a browser, so its numbers come from
this snapshot. GitHub and Bluesky are also fetched live by the page; the snapshot is
their fallback (rate limits, offline).

    python3 scripts/update-profiles.py

Only standard-library Python. Run it every now and then (Scholar may answer with a
captcha if it's run too often or from a datacenter IP).
"""
import datetime as dt
import html
import json
import pathlib
import re
import urllib.request

SCHOLAR_ID = 'tHOHQ7IAAAAJ'
GITHUB = 'edsonroteia'
BSKY = 'edsonroteia.bsky.social'
# research repos only, in the order to break ties in stars
REPOS = ['cav-mae-sync', 'tta-vid', 'AVRT', 'mmfm_website']
OUT = pathlib.Path(__file__).resolve().parent.parent / 'options' / 'profiles.js'
UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'


def get(url, accept='*/*'):
    req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept': accept, 'Accept-Language': 'en'})
    with urllib.request.urlopen(req, timeout=20) as r:
        return r.read().decode('utf-8')


def scholar():
    s = get(f'https://scholar.google.com/citations?hl=en&user={SCHOLAR_ID}&sortby=pubdate&pagesize=20')
    if 'gsc_rsb_std' not in s:
        raise RuntimeError('Scholar did not return the profile (captcha?)')
    n = [int(x) for x in re.findall(r'gsc_rsb_std">(\d+)', s)]
    since = re.search(r'Since (\d{4})', s)
    years = [[int(y), int(c)] for y, c in zip(re.findall(r'class="gsc_g_t"[^>]*>(\d+)<', s), re.findall(r'class="gsc_g_al">(\d+)<', s))]
    papers, seen = [], {}
    for row in re.findall(r'<tr class="gsc_a_tr">(.*?)</tr>', s, re.S):
        t = re.search(r'href="([^"]+)" class="gsc_a_at">(.*?)</a>', row)
        if not t:
            continue
        title = html.unescape(re.sub('<.*?>', '', t.group(2))).strip()
        gray = re.findall(r'<div class="gs_gray">(.*?)</div>', row)
        venue = html.unescape(re.sub('<.*?>', '', gray[1])).rsplit(',', 1)[0].strip() if len(gray) > 1 else ''
        c = re.search(r'class="gsc_a_ac gs_ibl">(\d*)<', row)
        y = re.search(r'gsc_a_h gsc_a_hc gs_ibl">(\d*)<', row)
        p = {'title': title, 'venue': venue, 'year': int(y.group(1)) if y and y.group(1) else None,
             'cites': int(c.group(1)) if c and c.group(1) else 0, 'href': 'https://scholar.google.com' + html.unescape(t.group(1))}
        key = re.sub(r'[^a-z]', '', title.lower())[:40]
        if key in seen:  # Scholar lists some papers twice; keep the better-cited one
            q = seen[key]
            if p['cites'] > q['cites']:
                q.update(p)
            continue
        seen[key] = p
        papers.append(p)
    return {'url': f'https://scholar.google.com/citations?hl=en&user={SCHOLAR_ID}',
            'citations': n[0], 'h': n[2], 'i10': n[4], 'since': int(since.group(1)) if since else None,
            'citationsSince': n[1], 'years': years, 'papers': papers[:6]}


def github():
    u = json.loads(get(f'https://api.github.com/users/{GITHUB}', 'application/vnd.github+json'))
    rs = json.loads(get(f'https://api.github.com/users/{GITHUB}/repos?per_page=100&type=owner', 'application/vnd.github+json'))
    rs = [r for r in rs if r['name'] in REPOS]
    rs.sort(key=lambda r: (-r['stargazers_count'], REPOS.index(r['name'])))
    return {'login': u['login'], 'followers': u['followers'], 'repos': u['public_repos'],
            'top': [{'name': r['name'], 'description': r['description'], 'stars': r['stargazers_count'],
                     'language': r['language'], 'url': r['html_url']} for r in rs]}


def bsky():
    base = 'https://public.api.bsky.app/xrpc/'
    p = json.loads(get(f'{base}app.bsky.actor.getProfile?actor={BSKY}'))
    f = json.loads(get(f'{base}app.bsky.feed.getAuthorFeed?actor={BSKY}&limit=10&filter=posts_no_replies'))
    latest = None
    for it in f.get('feed', []):
        post = it['post']
        if 'reason' in it or post['author']['did'] != p['did']:
            continue  # skip reposts
        latest = {'text': post['record'].get('text', ''), 'date': post['record'].get('createdAt', '')[:10],
                  'likes': post.get('likeCount', 0), 'reposts': post.get('repostCount', 0),
                  'url': f"https://bsky.app/profile/{BSKY}/post/{post['uri'].rsplit('/', 1)[-1]}"}
        break
    return {'handle': BSKY, 'followers': p.get('followersCount', 0), 'follows': p.get('followsCount', 0),
            'posts': p.get('postsCount', 0), 'banner': p.get('banner'), 'latest': latest}


def main():
    old = {}
    if OUT.exists():
        m = re.search(r'window\.PROFILES = (\{.*\});', OUT.read_text(), re.S)
        old = json.loads(m.group(1)) if m else {}
    data = {'updated': dt.date.today().isoformat()}
    for k, fn in (('scholar', scholar), ('github', github), ('bsky', bsky)):
        try:
            data[k] = fn()
        except Exception as e:  # keep the last good snapshot for this source
            print(f'{k}: {e}; keeping the previous snapshot')
            data[k] = old.get(k)
    OUT.write_text('/* Generated by scripts/update-profiles.py. Do not edit by hand. */\n'
                   f'window.PROFILES = {json.dumps(data, ensure_ascii=False, indent=1)};\n')
    print('wrote', OUT)


if __name__ == '__main__':
    main()
