#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
tools/check_assets.py
掃描專案內 HTML / CSS / JSON / JS 中所有靜態 ./assets/... 圖檔與音效路徑，
確認檔案實際存在於倉庫磁碟上，避免拼錯檔名導致上線破圖。
"""
import os
import re
import sys

if hasattr(sys.stdout, "reconfigure"):
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# 比對引號或 CSS url(...) 內寫死的靜態 assets 路徑（自動略過含 ${...} 動態樣板）
ASSET_RE = re.compile(
    r"""["'(](\.?/?assets/[A-Za-z0-9_./-]+\.(?:webp|png|jpg|jpeg|svg|gif|mp3|wav|ogg))(?:\?[^"')\s]*)?["')]"""
)

SCAN_ROOT_FILES = ("index.html", "styles.css", "manifest.json", "sw.js")
SCAN_EXTS = (".js", ".html", ".css", ".json")


def collect_target_files(root):
    targets = []
    for name in sorted(os.listdir(root)):
        full = os.path.join(root, name)
        if os.path.isfile(full) and (name in SCAN_ROOT_FILES or name.endswith(".js")):
            targets.append(full)
    banks_dir = os.path.join(root, "banks")
    if os.path.isdir(banks_dir):
        for dirpath, _, filenames in os.walk(banks_dir):
            for fn in sorted(filenames):
                if fn.endswith(SCAN_EXTS):
                    targets.append(os.path.join(dirpath, fn))
    return targets


def main():
    targets = collect_target_files(REPO_ROOT)
    checked_paths = set()
    missing = {}

    for full in targets:
        rel = os.path.relpath(full, REPO_ROOT).replace("\\", "/")
        try:
            with open(full, "r", encoding="utf-8", errors="ignore") as f:
                lines = f.readlines()
        except OSError:
            continue

        for lineno, line in enumerate(lines, 1):
            stripped = line.lstrip()
            if stripped.startswith("//") or stripped.startswith("*"):
                continue
            for m in ASSET_RE.finditer(line):
                raw = m.group(1)
                if "${" in raw or "{" in raw or "}" in raw or ".." in raw:
                    continue
                norm = raw.lstrip("./")
                checked_paths.add(norm)
                abs_asset = os.path.join(REPO_ROOT, *norm.split("/"))
                if not os.path.isfile(abs_asset):
                    missing.setdefault(norm, []).append((rel, lineno))

    print(f"  已掃描 {len(targets)} 個檔案，驗證 {len(checked_paths)} 筆靜態資源路徑。")
    if not missing:
        print("  ✅ 所有靜態圖檔與音效路徑皆存在，零破圖！")
        return 0

    print(f"\n  ❌ 發現 {len(missing)} 個找不到的靜態資源路徑：")
    for path in sorted(missing.keys()):
        locs = ", ".join(f"{f}:{ln}" for f, ln in missing[path][:5])
        more = f" (+{len(missing[path]) - 5} 處)" if len(missing[path]) > 5 else ""
        print(f"     - {path}  <-- {locs}{more}")
    return 1


if __name__ == "__main__":
    sys.exit(main())
