#!/usr/bin/env python3
"""HTTP-level checks for the local Fathom V3.1 preview."""
from urllib.error import URLError
from urllib.request import urlopen
import sys

BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8080'
checks = {
    '/': (b'Your ideas.', b'Prepare enquiry email', b'Long-form'),
    '/v3.css': (b'InstrumentLocal', b'prefers-reduced-motion', b'@media (min-width: 860px)'),
    '/app.js': (b'encodeURIComponent(body)', b'IntersectionObserver', b'Copy the draft instead'),
    '/site-config.js': (b'contactEmail', b'indicativePriceINR'),
    '/assets/website/brand/Fathom-Logo.png': (b'PNG',),
    '/assets/website/fonts/inter/Inter-Variable.ttf': (b'\x00\x01\x00\x00',),
    '/assets/website/images/v31/camera-detail-31726562.webp': (b'RIFF', b'WEBP'),
    '/assets/website/images/v31/creator-recording-7676488.webp': (b'RIFF', b'WEBP'),
    '/assets/website/images/v31/audio-production-4988133.webp': (b'RIFF', b'WEBP'),
    '/assets/website/images/v31/filmstrip-texture-10276243.webp': (b'RIFF', b'WEBP'),
    '/assets/website/images/v31/creative-planning-8472493.webp': (b'RIFF', b'WEBP'),
    '/assets/website/images/v31/editing-interface-31718971.webp': (b'RIFF', b'WEBP'),
    '/assets/website/images/v31/short-form-production-13929769.webp': (b'RIFF', b'WEBP'),
    '/assets/website/images/v31/production-workspace-34002297.webp': (b'RIFF', b'WEBP'),
    '/assets/website/images/v31/colour-grading-8100060.webp': (b'RIFF', b'WEBP'),
    '/assets/website/images/v31/cobalt-paper-33949995.webp': (b'RIFF', b'WEBP'),
    '/assets/website/images/v31/editorial-workspace-6177636.webp': (b'RIFF', b'WEBP'),
}

for path, markers in checks.items():
    try:
        with urlopen(BASE + path, timeout=8) as response:
            body = response.read()
            if response.status != 200 or not all(marker in body for marker in markers):
                raise RuntimeError('status or content mismatch')
            print(f'PASS: {path} ({len(body)} bytes)')
    except (URLError, RuntimeError, TimeoutError) as error:
        print(f'FAIL: {path}: {error}')
        sys.exit(1)
