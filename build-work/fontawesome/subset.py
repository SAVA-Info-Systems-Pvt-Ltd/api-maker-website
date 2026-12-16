#!/usr/bin/env python3
"""
Font Awesome of the website, served from apimaker.dev itself : small fonts with only the icons the pages use.

Run it after adding an icon (a class `fa-...` in a template, a glyph `0xf...` / `\\u{f...}` of a canvas drawing, a
`content: "\\f..."` in a stylesheet) :

    python3 -m venv /tmp/fa-venv && /tmp/fa-venv/bin/pip install fonttools brotli
    /tmp/fa-venv/bin/python build-work/fontawesome/subset.py

then commit what it wrote. Skipping it breaks nothing : every page also declares the whole fonts
(public/assets/fonts/fontawesome/fa-*.woff2) and the browser downloads one of them only for an icon the subset lacks.

Inputs  : build-work/fontawesome/all.min.css (Font Awesome Free 6.5.0, as published), the whole fonts above, and the
          icons found in src/ (html, ts, scss, css, md ; src/vendor left out).
Outputs : public/assets/fonts/fontawesome/fa-<style>-subset.<hash>.woff2 (the old ones removed : a new name, so no
          browser or Cloudflare keeps an old subset) ; src/vendor/fontawesome.css, the published CSS without its
          @font-face rules (angular.json styles) ; in src/index.html, the @font-face rules (between the markers
          fontawesome-faces) and the preload of the solid subset.

The @font-face rules are in src/index.html, not in the global styles : those load after the first paint, and a
stylesheet bringing @font-face rules makes the browser lay the whole page out again (a long task of 130 ms on a phone
in Lighthouse, 10 Dec 2026).

Each family gets two @font-face rules, with unicode-ranges that do not overlap : the subset has exactly its glyphs,
the whole font every other character. The browser draws each icon from the one font whose range holds it, and
downloads a font only when the page shows a character of its range. U+0020 belongs to the subset : the canvas drawings
(feature-engine.ts, hero-live.engine.ts, diagram.engine.ts) call document.fonts.load('900 12px "Font Awesome 6 Free"'),
which loads every face of the family whose range has a space, so only the subset.
"""
import hashlib
import os
import re
import sys

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CSS_IN = os.path.join(ROOT, 'build-work', 'fontawesome', 'all.min.css')
CSS_OUT = os.path.join(ROOT, 'src', 'vendor', 'fontawesome.css')
INDEX = os.path.join(ROOT, 'src', 'index.html')
FONT_DIR = os.path.join(ROOT, 'public', 'assets', 'fonts', 'fontawesome')
URL_DIR = '/assets/fonts/fontawesome'
SCAN_DIR = os.path.join(ROOT, 'src')
SKIP_DIR = os.path.join(ROOT, 'src', 'vendor')
SCAN_EXT = ('.html', '.ts', '.scss', '.css', '.md')

# family, weight, file of the whole font
FONTS = [
    ('Font Awesome 6 Free', 900, 'fa-solid-900'),
    ('Font Awesome 6 Free', 400, 'fa-regular-400'),
    ('Font Awesome 6 Brands', 400, 'fa-brands-400'),
]
PRELOADED = 'fa-solid-900'  # its subset is asked for at once by src/index.html

PUA = range(0xE000, 0xF900)
LAST = 0x10FFFF


def icon_codepoints(css):
    """Icon name -> code point, from rules like .fa-close:before,.fa-xmark:before{content:"\\f00d"}."""
    names = {}
    for selectors, code in re.findall(r'([^{}]+)\{content:"\\([0-9a-f]+)"\}', css):
        for name in re.findall(r'\.fa-([a-z0-9-]+):before', selectors):
            names[name] = int(code, 16)
    return names


def wanted_codepoints(names):
    found_names = set()
    points = {0x20}
    for folder, dirs, files in os.walk(SCAN_DIR):
        if os.path.abspath(folder).startswith(SKIP_DIR):
            continue
        for file in files:
            if not file.endswith(SCAN_EXT):
                continue
            text = open(os.path.join(folder, file), encoding='utf-8', errors='replace').read()
            found_names.update(re.findall(r'\bfa-([a-z0-9]+(?:-[a-z0-9]+)*)', text))
            hexes = re.findall(r'\\u\{([0-9a-fA-F]{4,5})\}', text)        # '\u{f1c0}'
            hexes += re.findall(r'\\u([0-9a-fA-F]{4})', text)              # '\uf1c0'
            hexes += re.findall(r'\b0x([0-9a-fA-F]{4})\b', text)           # 0xf1c0
            hexes += re.findall(r'\\([0-9a-fA-F]{4})(?![0-9a-fA-F])', text)  # content: "\f1c0"
            for h in hexes:
                if int(h, 16) in PUA:
                    points.add(int(h, 16))
            # The glyph tables of the canvas drawings, below the private area too : 'hashtag': 0x23 (feature-kit.ts)
            points.update(int(h, 16) for h in re.findall(r"'[a-z0-9-]+': *0x([0-9a-fA-F]{2,5})\b", text))
            points.update(ord(c) for c in text if ord(c) in PUA)       # a glyph pasted as it is
    points.update(names[n] for n in found_names if n in names)
    return points


def spans(points):
    """Sorted code points -> [(first, last), ...]."""
    out = []
    for p in sorted(points):
        if out and p == out[-1][1] + 1:
            out[-1] = (out[-1][0], p)
        else:
            out.append((p, p))
    return out


def complement(points):
    """Every code point but these, as spans."""
    out, start = [], 0
    for a, b in spans(points):
        if a > start:
            out.append((start, a - 1))
        start = b + 1
    if start <= LAST:
        out.append((start, LAST))
    return out


def css_range(span_list):
    return ','.join(f'U+{a:X}' if a == b else f'U+{a:X}-{b:X}' for a, b in span_list)


def main():
    css = open(CSS_IN, encoding='utf-8').read()
    names = icon_codepoints(css)
    wanted = wanted_codepoints(names)

    for file in os.listdir(FONT_DIR):
        if '-subset' in file:
            os.remove(os.path.join(FONT_DIR, file))

    faces = []
    preload = None
    for family, weight, base in FONTS:
        whole = os.path.join(FONT_DIR, base + '.woff2')
        cmap = TTFont(whole).getBestCmap()
        keep = sorted(p for p in wanted if p in cmap)

        options = subset.Options()
        options.flavor = 'woff2'
        options.name_IDs = ['*']          # copyright and licence (SIL OFL 1.1) stay in the font
        options.name_languages = ['*']
        options.layout_features = ['*']
        options.notdef_outline = True
        font = subset.load_font(whole, options)
        subsetter = subset.Subsetter(options)
        subsetter.populate(unicodes=keep)
        subsetter.subset(font)
        temp = os.path.join(FONT_DIR, base + '-subset.tmp')
        subset.save_font(font, temp, options)
        data = open(temp, 'rb').read()
        name = f'{base}-subset.{hashlib.sha256(data).hexdigest()[:10]}.woff2'
        os.replace(temp, os.path.join(FONT_DIR, name))
        print(f'{name}: {len(keep)} glyphs, {len(data)} bytes (whole font {os.path.getsize(whole)} bytes)')
        if base == PRELOADED:
            preload = f'{URL_DIR}/{name}'

        in_subset = set(keep) | {0x20}
        common = f'font-family: "{family}"; font-style: normal; font-weight: {weight}; font-display: block'
        faces.append(f'@font-face {{ {common}; src: url({URL_DIR}/{base}.woff2) format("woff2"); '
                     f'unicode-range: {css_range(complement(in_subset))}; }}')
        faces.append(f'@font-face {{ {common}; src: url({URL_DIR}/{name}) format("woff2"); '
                     f'unicode-range: {css_range(spans(in_subset))}; }}')

    # The published @font-face rules go, with the families of Font Awesome 4 and 5 : no page names them
    body = re.sub(r'@font-face\{[^}]*\}', '', css)
    body = re.sub(r'/\*!.*?\*/', '', body, count=1, flags=re.S).strip()
    head = ('/*!\n * Font Awesome Free 6.5.0 by @fontawesome - https://fontawesome.com\n'
            ' * License - https://fontawesome.com/license/free (Icons: CC BY 4.0, Fonts: SIL OFL 1.1, Code: MIT License)\n'
            ' * Copyright 2023 Fonticons, Inc.\n */\n'
            '/* Written by build-work/fontawesome/subset.py : run it again rather than editing this file. */\n')
    with open(CSS_OUT, 'w', encoding='utf-8') as out:
        out.write(head + body + '\n')
    print(f'{CSS_OUT}: {os.path.getsize(CSS_OUT)} bytes, {len(wanted)} code points wanted')

    index = open(INDEX, encoding='utf-8').read()
    pattern = re.escape(URL_DIR) + r'/' + PRELOADED + r'-subset[^"]*\.woff2'
    block = re.compile(r'(/\* fontawesome-faces:start \*/).*?(\n *?/\* fontawesome-faces:end \*/)', re.S)
    if not re.search(pattern, index) or not block.search(index):
        print(f'{INDEX}: no preload of {PRELOADED}-subset or no fontawesome-faces markers, nothing changed', file=sys.stderr)
        return 1
    index = re.sub(pattern, preload, index)
    index = block.sub(lambda m: m.group(1) + ''.join('\n        ' + f for f in faces) + m.group(2), index)
    with open(INDEX, 'w', encoding='utf-8') as out:
        out.write(index)
    print(f'{INDEX}: preload {preload}, {len(faces)} @font-face rules')
    return 0


if __name__ == '__main__':
    sys.exit(main())
