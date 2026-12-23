#!/usr/bin/env python3
"""Inline css/style.css and every js/*.js into OwnCity-single.html.

Run from the repo root after changing index.html, css or js:

    python3 tools/build-single.py

The result opens straight from disk (file://) with no server and no network.
"""
import io, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'index.html')
OUT = os.path.join(ROOT, 'OwnCity-single.html')

html = io.open(SRC, encoding='utf-8').read()


def read(rel):
    with io.open(os.path.join(ROOT, rel), encoding='utf-8') as f:
        return f.read()


# 1. local stylesheet -> <style>; external ones (webfonts) stay as links
def css_sub(m):
    href = m.group(1)
    if re.match(r'^(https?:)?//', href):
        return m.group(0)
    return '<style>\n' + read(re.sub(r'\?.*$', '', href)) + '\n</style>'

html, n_css = re.subn(r'<link rel="stylesheet" href="([^"]+?)(?:\?[^"]*)?">', css_sub, html)

# 2. every <script src="..."> -> inline <script>
def js_sub(m):
    attrs, src = m.group(1), m.group(2)
    path = re.sub(r'\?.*$', '', src)
    body = read(path)
    if '</script>' in body:
        raise SystemExit('cannot inline %s: it contains </script>' % src)
    return '<script%s>\n%s\n</script>' % (attrs, body)

html, n_js = re.subn(r'<script([^>]*?) src="([^"]+?)"><\/script>', js_sub, html)

left = [l for l in re.findall(r'<link rel="stylesheet" href="([^"]+)"', html)
        if not re.match(r'^(https?:)?//', l)]
if '<script src=' in html or left:
    raise SystemExit('something was left un-inlined')

with io.open(OUT, 'w', encoding='utf-8') as f:
    f.write(html)
print('wrote %s  (%d stylesheet, %d scripts inlined, %.1f KB)'
      % (os.path.basename(OUT), n_css, n_js, len(html) / 1024.0))
