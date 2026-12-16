#!/usr/bin/env python3
"""
Auto-generate TECH_MAP.yaml for the Sanrio Elementary 5-Subject RPG.
Combines curated architectural contracts (load order, change-coupling matrix,
persistence redlines, CSS token contracts) with live static analysis of all
core JS/HTML/CSS files (exact line numbers, cross-file call graph, DOM ID
bindings, localStorage keys, bank loaders, and cache version sync points).

Usage (from repo root):
  python3 tools/generate_tech_map.py
"""
import os
import re
import glob
from datetime import datetime

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_FILE = os.path.join(REPO_ROOT, "TECH_MAP.yaml")

CORE_JS_LOAD_ORDER = [
    "banks/tts_pronounce_fix.js",
    "game_data.js",
    "game_core.js",
    "game_cottage.js",
    "game_secret_base.js",
    "game_party.js",
    "game_study.js",
    "game_systems.js",
    "english_arcade.js",
    "game_en_playground.js",
]

SHARED_GLOBALS = [
    "APP_VERSION",
    "CLOUD_GRADE",
    "CLOUD_CFG_KEY",
    "state",
    "STAGES",
    "battle",
    "ASSETS",
    "SFX",
    "MINI_PETS",
    "_modalLocalFontStep",
    "_battleLocalFontStep",
]

def read_text(rel_path):
    with open(os.path.join(REPO_ROOT, rel_path), "r", encoding="utf-8") as f:
        return f.read()

def yaml_escape(s):
    s = str(s).replace("\\", "\\\\").replace('"', '\\"')
    return f'"{s}"'

def extract_top_level_functions(content):
    """Return list of (fn_name, line_no) for top-level function declarations."""
    results = []
    for idx, line in enumerate(content.splitlines(), 1):
        m = re.match(r'^(?:async\s+)?function\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*\(', line)
        if m:
            results.append((m.group(1), idx))
    return results

def extract_dom_ids_from_html(html_text):
    ids = {}
    for idx, line in enumerate(html_text.splitlines(), 1):
        for m in re.finditer(r'\bid="([A-Za-z0-9_-]+)"', line):
            ids.setdefault(m.group(1), idx)
    return ids

def extract_js_dom_refs(js_text):
    refs = set()
    for m in re.finditer(r'getElementById\(\s*["\']([A-Za-z0-9_-]+)["\']\s*\)', js_text):
        refs.add(m.group(1))
    for m in re.finditer(r'querySelector(?:All)?\(\s*["\']#([A-Za-z0-9_-]+)["\']\s*\)', js_text):
        refs.add(m.group(1))
    return refs

def extract_localstorage_keys(js_text):
    keys = set()
    for m in re.finditer(r'localStorage\.(?:getItem|setItem|removeItem)\(\s*["\']([^"\']+)["\']', js_text):
        keys.add(m.group(1))
    for m in re.finditer(r'(?:const|let|var)\s+([A-Z0-9_]*KEY[A-Z0-9_]*)\s*=\s*["\']([^"\']+)["\']', js_text):
        keys.add(f"{m.group(1)}={m.group(2)}")
    return sorted(keys)

def extract_cache_versions(index_text, sw_text, systems_text):
    app_ver = re.search(r'const\s+APP_VERSION\s*=\s*"([^"]+)"', systems_text)
    sw_app = re.search(r'const\s+APP_CACHE\s*=\s*"([^"]+)"', sw_text)
    sw_asset = re.search(r'const\s+ASSET_CACHE\s*=\s*"([^"]+)"', sw_text)
    sw_bank = re.search(r'const\s+BANK_CACHE\s*=\s*"([^"]+)"', sw_text)
    idx_tags = re.findall(r'(?:src|href)="(\./[^"]+\?v=[^"]+)"', index_text)
    bank_loaders = re.findall(r'const\s+base\s*=\s*"(\./banks/[^"]+\?v=[^"]+)"', systems_text)
    return {
        "app_version": app_ver.group(1) if app_ver else "unknown",
        "sw_app_cache": sw_app.group(1) if sw_app else "unknown",
        "sw_asset_cache_locked": sw_asset.group(1) if sw_asset else "unknown",
        "sw_bank_cache_locked": sw_bank.group(1) if sw_bank else "unknown",
        "index_versioned_assets": idx_tags,
        "pokedex_bank_loaders": bank_loaders,
    }

def main():
    index_text = read_text("index.html")
    sw_text = read_text("sw.js")
    css_text = read_text("styles.css")

    js_texts = {}
    fn_defs_by_file = {}
    fn_owner = {}  # fn_name -> (file, line)
    for rel in CORE_JS_LOAD_ORDER:
        txt = read_text(rel)
        js_texts[rel] = txt
        defs = extract_top_level_functions(txt)
        fn_defs_by_file[rel] = defs
        for name, lno in defs:
            fn_owner[name] = (rel, lno)

    # Cross-file call graph: for each JS file, find calls to top-level functions owned by OTHER files
    cross_calls = {}  # caller_file -> { owner_file: sorted([fn_name, ...]) }
    all_fn_names = set(fn_owner.keys())
    call_pattern = re.compile(r'\b([A-Za-z_$][A-Za-z0-9_$]*)\s*\(')
    for rel, txt in js_texts.items():
        used = set(call_pattern.findall(txt)) & all_fn_names
        by_target = {}
        for fn in sorted(used):
            owner_file, _ = fn_owner[fn]
            if owner_file != rel:
                by_target.setdefault(owner_file, []).append(fn)
        cross_calls[rel] = by_target

    # Shared global references per file
    global_refs = {}
    for g in SHARED_GLOBALS:
        pat = re.compile(rf'\b{re.escape(g)}\b')
        files_using = [rel for rel, txt in js_texts.items() if pat.search(txt)]
        global_refs[g] = files_using

    # DOM ID bindings: index.html IDs referenced by core JS files
    html_ids = extract_dom_ids_from_html(index_text)
    dom_bindings = {}
    for rel, txt in js_texts.items():
        refs = extract_js_dom_refs(txt)
        for dom_id in sorted(refs):
            if dom_id in html_ids:
                dom_bindings.setdefault(dom_id, {"html_line": html_ids[dom_id], "js_files": []})
                dom_bindings[dom_id]["js_files"].append(rel)

    # Multi-file shared DOM IDs (high-risk anchors touched by >= 2 JS files)
    shared_dom_ids = {k: v for k, v in sorted(dom_bindings.items()) if len(v["js_files"]) >= 2}

    # localStorage keys per file
    ls_by_file = {}
    for rel, txt in js_texts.items():
        keys = extract_localstorage_keys(txt)
        if keys:
            ls_by_file[rel] = keys

    # Cache versions
    cache_info = extract_cache_versions(index_text, sw_text, js_texts["game_systems.js"])

    # CSS custom properties
    css_vars = sorted(set(re.findall(r'(--[a-z0-9-]+)\s*:', css_text)))

    # Bank file inventory
    grade_banks = sorted([os.path.relpath(p, REPO_ROOT) for p in glob.glob(os.path.join(REPO_ROOT, "banks/g*/*.js"))])
    pokedex_banks = sorted([os.path.relpath(p, REPO_ROOT) for p in glob.glob(os.path.join(REPO_ROOT, "banks/*_pokedex.js"))])

    # Build YAML output
    lines = []
    lines.append("# ============================================================================")
    lines.append("# TECH_MAP.yaml — 布丁狗＆帕恰狗的知識大冒險｜AI 開發技術地圖（自動掃描版）")
    lines.append("# 搭配檔案：PROJECT_BRAIN.md（核心理念、教育規範與設計鐵律）")
    lines.append("# 重新產生指令：python3 tools/generate_tech_map.py")
    lines.append("# ============================================================================")
    lines.append("meta:")
    lines.append(f'  app_version: {yaml_escape(cache_info["app_version"])}')
    lines.append(f'  generated_at: {yaml_escape(datetime.now().strftime("%Y-%m-%d %H:%M"))}')
    lines.append('  architecture: "Vanilla JS SPA + PWA (no bundler, strict global <script> load order)"')
    lines.append('  companion_doc: "PROJECT_BRAIN.md"')
    lines.append("")

    lines.append("cache_and_sync_points:")
    lines.append(f'  app_cache: {yaml_escape(cache_info["sw_app_cache"])}')
    lines.append(f'  asset_cache_never_rename: {yaml_escape(cache_info["sw_asset_cache_locked"])}')
    lines.append(f'  bank_cache_never_rename: {yaml_escape(cache_info["sw_bank_cache_locked"])}')
    lines.append("  index_html_versioned_tags:")
    for t in cache_info["index_versioned_assets"]:
        lines.append(f"    - {yaml_escape(t)}")
    lines.append("  pokedex_bank_loaders_in_game_systems:")
    for t in cache_info["pokedex_bank_loaders"]:
        lines.append(f"    - {yaml_escape(t)}")
    lines.append("")

    lines.append("change_coupling_matrix:")
    couplings = [
        {
            "when_editing": "Any core JS or styles.css",
            "must_also_update": [
                "game_systems.js (APP_VERSION)",
                "sw.js (APP_CACHE + matching ?v= in CORE_PRECACHE_URLS)",
                "index.html (matching ?v= on <script>/<link>)",
            ],
            "never_touch": ["sw.js ASSET_CACHE", "sw.js BANK_CACHE"],
        },
        {
            "when_editing": "Pokedex images (overwrite/normalize existing .webp)",
            "must_also_update": [
                "Append or bump ?v=N on updated image URLs inside banks/*_pokedex.js",
                "Bump matching bank loader ?v= in game_systems.js",
            ],
            "never_touch": ["sw.js ASSET_CACHE (permanent cache-first)"],
        },
        {
            "when_editing": "Any modal or full-screen overlay (Starlight Library / mini-games)",
            "must_also_update": [
                "Route close/backdrop click through closeModal() or stopAllSpeechAndAudio()",
                "Attach .dex-detail-card + data-local-font attribute if A+ local scaling is supported",
                "Enforce lockClose: true + one-shot battle.finished guard on reward modals",
            ],
            "never_touch": ["Auto-play TTS on modal open (click-only iron rule)"],
        },
        {
            "when_editing": "Battle layout or font scaling",
            "must_also_update": [
                "index.html (#battle-main-grid stays single-column vertical Scheme A across all viewports)",
                "styles.css (--device-scale, --read-scale, --local-scale hierarchy)",
            ],
            "never_touch": ["Adding stacked extra font multiplier layers"],
        },
        {
            "when_editing": "Stage names, badges, or UI copy",
            "must_also_update": [
                "Keep de-exam adventure copy (第一篇/第二篇/假期挑戰/守關小魔王/寒假擋路怪/暑假快來獸/自主練功)",
                "Use {{CIN_ZH}} / {{CIN_EN}} placeholders (zero spoilers before unlock)",
                "Use 多音字 strictly (never 破音字); zero '無壓力' anywhere",
            ],
            "never_touch": ["Stage IDs M1-M9 / S1-S9 / N1-N9 / H1-H9 / E1-E9 (cloud save keys)"],
        },
    ]
    for c in couplings:
        lines.append(f'  - when_editing: {yaml_escape(c["when_editing"])}')
        lines.append("    must_also_update:")
        for m in c["must_also_update"]:
            lines.append(f"      - {yaml_escape(m)}")
        lines.append("    never_touch:")
        for n in c["never_touch"]:
            lines.append(f"      - {yaml_escape(n)}")
    lines.append("")

    lines.append("script_load_order_and_inventory:")
    for idx, rel in enumerate(CORE_JS_LOAD_ORDER, 1):
        txt = js_texts[rel]
        line_cnt = len(txt.splitlines())
        size_kb = round(os.path.getsize(os.path.join(REPO_ROOT, rel)) / 1024, 1)
        defs = fn_defs_by_file[rel]
        lines.append(f"  - order: {idx}")
        lines.append(f"    file: {yaml_escape(rel)}")
        lines.append(f"    lines: {line_cnt}")
        lines.append(f"    size_kb: {size_kb}")
        lines.append(f"    top_level_function_count: {len(defs)}")
        # List key functions (all if <= 25, else first 20 + note)
        if defs:
            lines.append("    key_functions:")
            for fn, lno in defs[:30]:
                lines.append(f'      - "{fn} (L{lno})"')
            if len(defs) > 30:
                lines.append(f'      - "... +{len(defs) - 30} more functions"')
    lines.append("")

    lines.append("cross_file_call_graph:")
    for caller in CORE_JS_LOAD_ORDER:
        targets = cross_calls.get(caller, {})
        if not targets:
            continue
        lines.append(f"  {yaml_escape(caller)}:")
        for target_file, fns in sorted(targets.items()):
            lines.append(f"    calls_{target_file.replace('/', '_').replace('.', '_')}: [{', '.join(fns)}]")
    lines.append("")

    lines.append("shared_globals_map:")
    for g, files_using in global_refs.items():
        lines.append(f"  {g}: [{', '.join(files_using)}]")
    lines.append("")

    lines.append("css_tokens:")
    lines.append(f"  file: \"styles.css\" # {len(css_text.splitlines())} lines")
    lines.append(f"  custom_properties: [{', '.join(css_vars)}]")
    lines.append("")

    lines.append("high_coupling_dom_anchors:")
    lines.append("  # index.html IDs referenced by 2 or more JS modules — DO NOT rename without updating all listed files")
    for dom_id, info in shared_dom_ids.items():
        lines.append(f'  {dom_id}: {{ html_line: {info["html_line"]}, js_files: [{", ".join(info["js_files"])}] }}')
    lines.append("")

    lines.append("persistence_and_localstorage_keys:")
    for rel, keys in ls_by_file.items():
        lines.append(f"  {yaml_escape(rel)}:")
        for k in keys:
            lines.append(f"    - {yaml_escape(k)}")
    lines.append("")

    lines.append("banks_inventory:")
    lines.append(f"  grade_subject_banks_count: {len(grade_banks)}")
    lines.append(f"  pokedex_banks: [{', '.join(pokedex_banks)}]")
    lines.append("")

    with open(OUT_FILE, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))

    print(f"[OK] Generated {OUT_FILE} ({os.path.getsize(OUT_FILE)/1024:.1f} KB, {len(lines)} lines)")
    print(f"     Shared DOM anchors (>=2 JS files): {len(shared_dom_ids)}")
    print(f"     Total top-level functions indexed: {len(fn_owner)}")

if __name__ == "__main__":
    main()
