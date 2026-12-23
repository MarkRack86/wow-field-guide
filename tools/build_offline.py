#!/usr/bin/env python3
"""Build offline/wow-field-guide-offline.html: one file that opens in a browser with no internet and no Claude.

It puts the scripts, data/latest.json and data/updates.json inside index.html. Prices and character are frozen at the time of the build;
setting changes stay in that browser.

Usage: python3 tools/build_offline.py [repo folder]
"""
import datetime
import json
import os
import sys
from zoneinfo import ZoneInfo

root = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))


def read(name):
    with open(os.path.join(root, name), encoding="utf-8") as f:
        return f.read()


SCRIPTS = ("market.js", "plans.js", "gear-data.js", "build.js", "trade.js")
html, data, js = read("index.html"), read("data/latest.json").strip(), {n: read(n) for n in SCRIPTS}
updates = json.dumps(json.loads(read("data/updates.json")), separators=(",", ":"), ensure_ascii=False)
built = datetime.datetime.fromisoformat(json.loads(data)["built"].replace("Z", "+00:00")).astimezone(ZoneInfo("Europe/London"))
tags = {n: '<script src="%s"></script>' % n for n in SCRIPTS}
if any(html.count(t) != 1 for t in tags.values()) or html.count("</head>") != 1 or any("</script" in x.lower() for x in js.values()):
    sys.exit("index.html or one of its scripts isn't in the expected shape; nothing written.")
banner = ('<div role="note" style="background:#3a2c17;color:#fff8e6;font:600 13px/1.45 system-ui,sans-serif;'
          'padding:7px 12px;text-align:center">Offline copy, data from ' + built.strftime("%a %-d %b %Y at %H:%M") +
          " UK time. Prices and character don't update here. Changes you make stay in this browser.</div>")
# The Updates notes must come before the page's main script, which reads them; the data can wait until market.js.
notes = '<script type="application/json" id="wowf-updates">' + updates.replace("</", "<\\/") + "</script>"
page = html.replace("</head>", "</head>" + banner + notes, 1)
for n in SCRIPTS:
    before = '<script type="application/json" id="wowf-data">' + data.replace("</", "<\\/") + "</script>\n" if n == "market.js" else ""
    page = page.replace(tags[n], before + "<script>\n" + js[n] + "\n</script>", 1)
out = os.path.join(root, "offline", "wow-field-guide-offline.html")
os.makedirs(os.path.dirname(out), exist_ok=True)
with open(out, "w", encoding="utf-8") as f:
    f.write(page)
print("Wrote", os.path.relpath(out, root), "(%d KB)" % (len(page.encode("utf-8")) // 1024))
