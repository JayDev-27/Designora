#!/usr/bin/env python3
"""Build site/components.json, the index the component gallery reads.

Every folder in components/ and animations/snippets/ needs an entry in that directory's SOURCES.json.

    python3 scripts/build-components.py
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ANIMATIONS = {
    "sliding-tabs": "Navigation", "accordion": "Navigation", "spring-toggle": "Forms", "error-shake": "Forms",
    "tooltip-open-close": "Overlays", "success-check": "Feedback", "skeleton-reveal": "Feedback", "like-burst": "Feedback",
}

out, problems = [], []
for base in ("components", "animations/snippets"):
    entries = {e["folder"]: e for e in json.loads((ROOT / base / "SOURCES.json").read_text())}
    folders = {p.name for p in (ROOT / base).iterdir() if p.is_dir() and not p.name.startswith("_")}
    problems += [f"{base}/{f} is missing from SOURCES.json" for f in sorted(folders - entries.keys())]
    problems += [f"{base}/SOURCES.json lists {f}, which has no folder" for f in sorted(entries.keys() - folders)]
    for folder, e in entries.items():
        category = e.get("category") or ("Liquid glass" if folder.startswith("glass-") else ANIMATIONS.get(folder, "Motion"))
        out.append({"id": folder, "name": e["name"], "path": f"{base}/{folder}/", "category": category,
                    "description": e.get("description", ""), "tech": e.get("tech", "")})
if problems:
    sys.exit("\n".join(problems))
(ROOT / "site/components.json").write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n")
print(f"wrote site/components.json: {len(out)} components")
