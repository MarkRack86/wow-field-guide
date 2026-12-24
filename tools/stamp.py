#!/usr/bin/env python3
"""Mark each script and the stylesheet in index.html with a short hash of its contents, like market.js?v=1a2b3c4d, so a browser
never mixes a new page with an old script from its cache. Run it after any change to style.css or a script, before committing.

Usage: python3 tools/stamp.py [--check]
"""
import hashlib
import os
import re
import sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
PAGE = os.path.join(ROOT, "index.html")


def stamp(match):
    with open(os.path.join(ROOT, match[2]), "rb") as f:
        return f'{match[1]}="{match[2]}?v={hashlib.sha256(f.read()).hexdigest()[:8]}"'


with open(PAGE, encoding="utf-8") as f:
    old = f.read()
new, n = re.subn(r'(src|href)="([\w-]+\.(?:js|css))(?:\?v=\w*)?"', stamp, old)
if "--check" in sys.argv:
    print("Stamps are right." if new == old else "Stamps are out of date: run python3 tools/stamp.py")
    sys.exit(new != old)
if new != old:
    with open(PAGE, "w", encoding="utf-8") as f:
        f.write(new)
print(f"Stamped {n} files.")
