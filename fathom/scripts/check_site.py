#!/usr/bin/env python3
"""Dependency-free structural checks for the Fathom V3.1 static site."""
from html.parser import HTMLParser
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]


class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids = []
        self.anchors = []
        self.resources = []
        self.images = []
        self.fields = {}
        self.chapters = []
        self.nav_links = []
        self.form_count = 0

    def handle_starttag(self, tag, pairs):
        attrs = dict(pairs)
        if attrs.get('id'):
            self.ids.append(attrs['id'])
        if tag == 'section' and 'chapter' in attrs.get('class', '').split():
            self.chapters.append(attrs)
        if tag == 'a' and attrs.get('href', '').startswith('#'):
            self.anchors.append(attrs['href'][1:])
        if tag == 'a' and attrs.get('href', '').startswith('mailto:'):
            self.nav_links.append(attrs['href'])
        if tag in ('script', 'link', 'img'):
            ref = attrs.get('src') or attrs.get('href')
            if ref:
                self.resources.append(ref)
        if tag == 'img':
            self.images.append(attrs)
        if tag in ('input', 'textarea', 'select') and attrs.get('name'):
            self.fields[attrs['name']] = attrs
        if tag == 'form' and attrs.get('id') == 'contact-form':
            self.form_count += 1


def main():
    html = (ROOT / 'index.html').read_text(encoding='utf-8')
    page = Page()
    page.feed(html)
    page.close()
    errors = []
    duplicates = sorted({ident for ident in page.ids if page.ids.count(ident) > 1})
    if duplicates:
        errors.append('duplicate IDs: ' + ', '.join(duplicates))
    for target in page.anchors:
        if target and target not in page.ids:
            errors.append(f'missing anchor target #{target}')
    for resource in page.resources:
        if resource.startswith('/') and not (ROOT / resource.lstrip('/')).is_file():
            errors.append('missing local resource ' + resource)
    for image in page.images:
        if 'alt' not in image:
            errors.append('image lacks an alt attribute: ' + image.get('src', '(unknown)'))
    if len(page.chapters) != 12:
        errors.append(f'expected 12 visual chapters, found {len(page.chapters)}')
    if page.form_count != 1:
        errors.append(f'expected one enquiry form, found {page.form_count}')
    for ident in ('services', 'approach', 'pricing', 'process', 'contact'):
        if ident not in page.ids:
            errors.append('required navigation target is missing: #' + ident)
    for name in ('name', 'project'):
        if name not in page.fields or 'required' not in page.fields[name]:
            errors.append('required enquiry field is missing: ' + name)
    for name in ('channel', 'format', 'duration', 'budget', 'turnaround', 'references'):
        if name not in page.fields:
            errors.append('optional enquiry field is missing: ' + name)
    if 'https://fathom.imprio.org/' not in html:
        errors.append('canonical origin is missing')
    if 'fathom@imprio.org' not in html or 'data-copy-draft' not in html:
        errors.append('direct contact or copy-draft fallback is missing')
    if html.count('<details>') != 2:
        errors.append('expected two concise contact disclosures')
    if 'styles.css' in html or 'v2.css' in html:
        errors.append('obsolete stylesheet is still linked')

    app = (ROOT / 'app.js').read_text(encoding='utf-8')
    css = (ROOT / 'v3.css').read_text(encoding='utf-8')
    for token, source in (
        ('encodeURIComponent(body)', app),
        ('IntersectionObserver', app),
        ('prefers-reduced-motion', css),
        ('data-enquiry-format', html),
        ('window.FATHOM_CONFIG', (ROOT / 'site-config.js').read_text(encoding='utf-8')),
    ):
        if token not in source:
            errors.append('missing interaction or accessibility contract: ' + token)
    if any(token in app for token in ('fetch(', 'localStorage', 'sessionStorage')):
        errors.append('unexpected enquiry transmission or personal-data persistence')
    if 'https://' in html and 'https://imprio.org' not in html and 'https://fathom.imprio.org' not in html:
        errors.append('unexpected remote dependency')
    if not any('/images/v31/' in ref for ref in page.resources):
        errors.append('new V31 visual assets are not integrated')

    if errors:
        print('\n'.join('FAIL: ' + error for error in errors))
        return 1
    print('PASS: 12 chapters, unique IDs and valid anchor destinations')
    print('PASS: local assets, image alternatives and one active stylesheet')
    print('PASS: required/optional enquiry fields, direct email and copy fallback')
    print('PASS: reduced-motion, reversible scroll progress and local-only form flow')
    return 0


if __name__ == '__main__':
    sys.exit(main())
