"""Point the extension at your deployed WhoseMyTG Cloud worker.

Usage: python3 scripts/set-cloud-url.py https://whosemytg-cloud.YOURNAME.workers.dev
Writes whosemytg/config.js and adds the worker's host to the manifest's host permissions.
"""
import json, re, sys
from pathlib import Path
from urllib.parse import urlparse

url = sys.argv[1].rstrip("/") if len(sys.argv) > 1 else ""
u = urlparse(url)
if u.scheme != "https" or not u.netloc:
    sys.exit("Give the full https:// address of your worker.")
root = Path(__file__).resolve().parent.parent / "whosemytg"
cfg = root / "config.js"
cfg.write_text(re.sub(r'const WHOSEMYTG_CLOUD_URL = ".*?";', f'const WHOSEMYTG_CLOUD_URL = "{url}";', cfg.read_text()))
mpath = root / "manifest.json"
m = json.loads(mpath.read_text())
host = f"https://{u.netloc}/*"
hp = [h for h in m["host_permissions"] if not h.endswith(".workers.dev/*")]
m["host_permissions"] = [host] + hp
mpath.write_text(json.dumps(m, indent=2, ensure_ascii=False) + "\n")
print(f"Done. Extension now uses {url}; host permission added: {host}")
