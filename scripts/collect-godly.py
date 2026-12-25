#!/usr/bin/env python3
"""Index what godly.design publishes openly (its robots.txt allows every path).

  data/godly-apps.json    mobile apps with their App Store screenshots
  data/godly-logos.json   logos, wordmarks and symbols, linked to the designer's own post
  data/godly.json         tools, resources and page sections that are not indexed yet are appended

Only names, taglines, categories, tags and links are stored. Images stay on Godly's servers and
belong to their owners. Deals, promo codes and reposted social posts are left out on purpose, and
so are logos that Godly lists without a link to the original.
Python standard library only.

    python3 scripts/collect-godly.py
"""
import html
import json
import re
import urllib.request
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from datetime import date
from pathlib import Path
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

DATA = Path(__file__).resolve().parent.parent / "data"
SITE = "https://godly.design"
CDN = "https://cdn.godly.design/"
UA = {"User-Agent": "Designora-reference-index/1.0"}
TODAY = date.today().isoformat()
TRACKING = re.compile(r"^(utm_\w+|ref|via|aff|s|t|igsh|igshid|img_index|tracking_source|fbclid|gclid)$")


def get(path):
    path = path if path.endswith((".xml", "/")) else f"{path}/"
    with urllib.request.urlopen(urllib.request.Request(f"{SITE}/{path}", headers=UA), timeout=40) as response:
        return response.read().decode("utf-8", "replace")


def text(value):
    return re.sub(r"\s+", " ", html.unescape(str(value or ""))).strip()


def link(value):
    """A public https link without campaign or tracking parameters, or None."""
    parts = urlsplit(html.unescape(str(value or "")).strip())
    if parts.scheme not in ("http", "https") or "." not in parts.netloc:
        return None
    query = urlencode([(k, v) for k, v in parse_qsl(parts.query) if not TRACKING.match(k)])
    return urlunsplit(("https", parts.netloc.lower(), parts.path, query, ""))


def key(url):
    parts = urlsplit(url)
    return parts.netloc.removeprefix("www.") + parts.path.rstrip("/").lower() + ("?" + parts.query if parts.query else "")


def image(value):
    return value if str(value or "").startswith(CDN) else None


def embedded(page, name):
    """Entries beyond the first screen, which every listing page ships as JSON."""
    match = re.search(rf'<script[^>]*id="remaining-{name}-data"[^>]*>(\[.*?\])</script>', page, re.S)
    if not match:
        raise SystemExit(f"godly.design changed: no '{name}' data on the page")
    return json.loads(match[1])


def cards(page):
    """Entries of the first screen, which are plain HTML."""
    for block in re.findall(r"<article.*?</article>", page, re.S):
        if CDN not in block:
            continue
        find = lambda pattern: (re.search(pattern, block, re.S) or [None, ""])[1]
        yield {"name": text(find(r"<h3[^>]*>(.*?)</h3>")), "url": find(r'href="(https?://[^"]+)"'),
               "image": find(r'<img src="([^"]+)"'), "category": text(find(r'data-category="([^"]*)"')),
               "line": text(re.sub(r"<[^>]+>", "", find(r"<p[^>]*>(.*?)</p>")))}


def write(filename, source, items):
    seen = Counter()
    for item in items:
        if "id" in item:
            seen[item["id"]] += 1
            if seen[item["id"]] > 1:
                item["id"] += f"-{seen[item['id']]}"
    (DATA / filename).write_text(json.dumps({"source": source, "collected": TODAY, "count": len(items), "items": items},
                                            indent=2, ensure_ascii=False) + "\n")
    print(f"{filename}: {len(items)}")


def app_from_page(url):
    page = get(url.removeprefix(SITE + "/"))
    for block in re.findall(r'<script type="application/ld\+json">(.*?)</script>', page, re.S):
        data = json.loads(block)
        if data.get("@type") == "SoftwareApplication":
            store = re.search(r'href="(https://apps\.apple\.com/[^"]+)"', page)
            return {"name": data["name"].removesuffix(" - App Screenshots & Icon"), "slug": url.split("/")[-1],
                    "subtitle": data.get("description"), "appUrl": store and store[1], "iconUrl": data.get("image"),
                    "categories": [data["applicationCategory"]] if data.get("applicationCategory") else [],
                    "screenshots": [{"imageUrl": shot} for shot in data.get("screenshot") or []]}
    raise SystemExit(f"godly.design changed: no app data on {url}")


def apps():
    rows = embedded(get("apps"), "apps")
    known = {row["slug"] for row in rows}
    listed = re.findall(r"<loc>(https://godly\.design/app/[^<]+)</loc>", get("sitemap.xml"))
    with ThreadPoolExecutor(4) as pool:
        rows += pool.map(app_from_page, [url for url in listed if url.split("/")[-1] not in known])
    items = []
    for row in rows:
        shots = [shot["imageUrl"] for shot in row["screenshots"] if image(shot.get("imageUrl"))]
        if not shots:
            continue
        name, categories = text(row["name"]), [text(c) for c in row["categories"]]
        items.append({"id": f"godly-apps-{row['slug']}", "name": name, "url": f"{SITE}/app/{row['slug']}",
                      "source": f"{SITE}/apps", "category": (categories or ["App"])[0], "description": text(row["subtitle"]),
                      "platform": "iPhone", "tags": ["mobile app", "app screenshots", *categories[1:]],
                      "appStore": link(row["appUrl"]), "icon": image(row["iconUrl"]),
                      "preview": shots[0], "previewSource": "publisher-thumbnail",
                      "gallery": [{"file": shot, "label": f"Screenshot {i}"} for i, shot in enumerate(shots[1:], 2)],
                      "attribution": f"Curated by Godly; app and screenshots belong to the maker of {name}", "collected": TODAY})
    write("godly-apps.json", f"{SITE}/apps", sorted(items, key=lambda item: item["name"].lower()))


def logos():
    page = get("logos")
    rows = [{"name": c["name"], "slug": Path(c["image"]).stem, "siteUrl": c["url"], "logo": c["image"], "description": "",
             "categories": [], "styles": [], "industries": []} for c in cards(page)] + embedded(page, "logos")
    items, skipped, seen = [], 0, set()
    for row in rows:
        url, logo = link(row["siteUrl"]), image(row["logo"])
        if not url or not logo or logo in seen:
            skipped += 1
            continue
        seen.add(logo)
        mood = [m.strip().lower() for m in text(row["description"]).removeprefix("Mood:").split(";") if m.strip()] if text(row["description"]).startswith("Mood:") else []
        category = text((row["categories"] or ["Logo"])[0])
        items.append({"id": f"godly-logos-{row['slug']}", "name": text(row["name"]), "url": url, "source": f"{SITE}/logos",
                      "category": category, "styles": [text(s) for s in row["styles"]], "tags": ["logo", *mood],
                      "industries": [text(i) for i in row["industries"]], "preview": logo, "previewSource": "publisher-thumbnail",
                      "attribution": "Curated by Godly; the logo belongs to its designer and brand", "collected": TODAY})
    print(f"logos skipped (no original link, no image or a repeat): {skipped}")
    write("godly-logos.json", f"{SITE}/logos", sorted(items, key=lambda item: item["name"].lower()))


def references():
    """Append new tools, resources and sections to data/godly.json; existing entries keep their place."""
    path = DATA / "godly.json"
    data = json.loads(path.read_text())
    items = data["items"]
    known = {key(item["url"]): item for item in items if item["section"] in ("tools", "resources")}
    added = Counter()
    for section in ("tools", "resources"):
        page = get(section)
        rows = [{"title": c["name"], "url": c["url"], "category": c["category"], "oneLiner": c["line"], "screenshot": c["image"]} for c in cards(page)]
        for row in rows + embedded(page, section):
            url = link(row["url"])
            if not url or not text(row["title"]):
                continue
            shot = image(row.get("ogImage")) or image(row.get("screenshot")) or image(row.get("thumbnail"))
            entry = known.get(key(url))
            if entry is None:
                entry = {"name": text(row["title"]), "section": section, "category": text(row["category"]),
                         "description": text(row["oneLiner"]), "url": url, "source": f"{SITE}/{section}"}
                known[key(url)] = entry
                items.append(entry)
                added[section] += 1
            if shot and not entry.get("preview"):
                entry.update({"preview": shot, "previewSource": "publisher-thumbnail"})
    have = {item["url"] for item in items}
    labels = {"HERO": "hero", "CTA": "cta", "FOOTER": "footer"}
    for row in embedded(get("sections"), "sections"):
        label = re.sub(r"\s*\d+$", "", text(row["typeLabel"]).upper())
        section, url = labels.get(label, "sections"), f"{SITE}/website/{row['slug']}#{row['type']}"
        same = any(item["section"] == section and item["name"].lower() == text(row["name"]).lower() for item in items)
        if url in have or (section in labels.values() and same):
            continue
        items.append({"name": text(row["name"]), "section": section, "category": label.capitalize() if section == "sections" else "",
                      "description": f"{'FAQ' if label == 'FAQ' else label.capitalize()} section of {urlsplit(row['siteUrl']).netloc.removeprefix('www.')}",
                      "url": url, "source": f"{SITE}/sections", "preview": row["thumbnail"], "previewSource": "publisher-thumbnail"})
        have.add(url)
        added[section] += 1
    data.update({"collected": TODAY, "count": len(items)})
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n")
    print(f"godly.json: {len(items)}, added {dict(added)}")


if __name__ == "__main__":
    apps()
    logos()
    references()
