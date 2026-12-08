#!/usr/bin/env python3
"""
布丁狗＆帕恰狗的知識大冒險｜一鍵專案健康與素材完整性檢核腳本 (v6.18.0)
使用方式：
  1. 放於專案根目錄（與 index.html 同層）
  2. 執行：python3 check_assets_integrity.py
"""
import glob
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def check_legacy_banks():
    found = [f"banks/bank_g{i}.js" for i in range(1, 7) if (ROOT / "banks" / f"bank_g{i}.js").exists()]
    print(f"🧹 舊版單檔題庫殘留：{len(found)} 支")
    for p in found:
        print(f"   ⚠️ {p}（已改為分科載入，可安全刪除）")
    return len(found) == 0


def check_cache_sync():
    sw = (ROOT / "sw.js").read_text(encoding="utf-8")
    idx = (ROOT / "index.html").read_text(encoding="utf-8")
    gs = (ROOT / "game_systems.js").read_text(encoding="utf-8")

    m_ver = re.search(r'const APP_VERSION\s*=\s*"v([0-9.]+)"', gs)
    m_cache = re.search(r'const APP_CACHE\s*=\s*"sanrio-rpg-app-v([0-9-]+)"', sw)
    app_ver = m_ver.group(1) if m_ver else "?"
    cache_ver = m_cache.group(1).replace("-", ".") if m_cache else "?"

    sw_urls = set(re.findall(r"\./[a-zA-Z0-9_./-]+\?v=[0-9.]+", sw))
    idx_urls = {u for u in re.findall(r"\./[a-zA-Z0-9_./-]+\?v=[0-9.]+", idx) if not u.startswith("./assets/")}
    diff_sw = sorted(sw_urls - idx_urls)
    diff_idx = sorted(idx_urls - sw_urls)

    ok = (app_ver == cache_ver) and not diff_sw and not diff_idx
    print(f"🔄 三處版號與快取同步：{'✅ 一致' if ok else '⚠️ 不一致'}（APP_VERSION=v{app_ver}, APP_CACHE=v{cache_ver}）")
    if diff_sw:
        print("   僅在 sw.js：", diff_sw)
    if diff_idx:
        print("   僅在 index.html：", diff_idx)
    return ok


def check_achievements():
    gd = (ROOT / "game_data.js").read_text(encoding="utf-8")
    m = re.search(r"const ACHIEVEMENTS\s*=\s*\[(.*?)\];", gd, re.S)
    if not m:
        print("⚠️ 找不到 ACHIEVEMENTS")
        return False
    ids = []
    conds = {}
    for ln in m.group(1).splitlines():
        im = re.search(r"id:\s*['\"](a\d+[a-z]?)['\"]", ln)
        cm = re.search(r"check:\s*(.+?)\s*\},?\s*$", ln)
        if im:
            ids.append(im.group(1))
        if im and cm:
            norm = re.sub(r"[\s()]+", "", cm.group(1))
            conds.setdefault(norm, []).append(im.group(1))
    dup_ids = [x for x in set(ids) if ids.count(x) > 1]
    dup_conds = {k: v for k, v in conds.items() if len(v) > 1}
    ok = not dup_ids and not dup_conds
    print(f"🏆 成就清單檢核（共 {len(ids)} 項）：{'✅ 無重複 ID 與重複條件' if ok else '⚠️ 發現異常'}")
    if dup_ids:
        print("   重複 ID：", dup_ids)
    if dup_conds:
        for v in dup_conds.values():
            print("   重複條件：", v)
    return ok


def check_pokedex_images():
    books = [
        ("第1冊 台灣美食", "banks/taiwan_food_pokedex.js"),
        ("第2冊 文化服飾", "banks/costumes_pokedex.js"),
        ("第3冊 四季花草", "banks/plants_pokedex.js"),
        ("第4冊 台灣野生動物", "banks/animals_pokedex.js"),
        ("第5冊 星空宇宙氣象", "banks/sky_pokedex.js"),
        ("第6冊 台灣地標與環島交通", "banks/landmarks_pokedex.js"),
    ]
    all_ok = True
    print("📚 星光圖書館 6 冊圖片資產檢核：")
    for label, rel in books:
        p = ROOT / rel
        if not p.exists():
            print(f"   ⚠️ {label}：找不到 {rel}")
            all_ok = False
            continue
        txt = p.read_text(encoding="utf-8")
        imgs = sorted(set(re.findall(r"assets/images/[^'\"\s)]+\.webp", txt)))
        missing = [im for im in imgs if not (ROOT / im).exists()]
        status = "✅" if not missing else f"⚠️ 缺 {len(missing)} 張"
        print(f"   {label}：{len(imgs)} 張參考圖 {status}")
        for im in missing[:5]:
            print(f"      - 缺漏：{im}")
        if missing:
            all_ok = False
    extra = [
        "assets/images/pokedex4/animal_habitat_bg.webp",
        "assets/images/pokedex4/hab_1_train.webp",
        "assets/images/pokedex4/hab_2_bike.webp",
        "assets/images/pokedex4/hab_3_canoe.webp",
        "assets/images/pokedex4/hab_4_boat.webp",
        "assets/images/pokedex4/animal_detective_bg.webp",
        "assets/images/pokedex4/detective_magnifier.webp",
        "assets/images/pokedex5/sky_altitude_bg.webp",
        "assets/images/pokedex5/sky_telescope_bg.webp",
        "assets/images/pokedex5/sky_mini_telescope.webp",
        "assets/images/pokedex6/landmarks_monopoly_bg.webp",
        "assets/images/pokedex6/landmarks_guide_bg.webp",
    ]
    miss_extra = [im for im in extra if not (ROOT / im).exists()]
    print(f"   互動小遊戲專屬素材：{len(extra) - len(miss_extra)}/{len(extra)} 張 {'✅' if not miss_extra else '⚠️'}")
    if miss_extra:
        all_ok = False
        for im in miss_extra:
            print(f"      - 缺漏：{im}")
    return all_ok


def check_hygiene():
    std_op = set(range(0, 105, 5))
    issues = []
    for fn in sorted(glob.glob(str(ROOT / "*.js")) + glob.glob(str(ROOT / "*.html"))):
        name = Path(fn).name
        txt = Path(fn).read_text(encoding="utf-8")
        for pat, label in [(r"\balert\(", "alert()"), (r"\bconfirm\(", "confirm()"), (r"\bprompt\(", "prompt()")]:
            if re.search(pat, txt):
                issues.append(f"{name}: 含原生 {label}")
        for mm in re.finditer(r"(?:bg|text|border|from|via|to|ring|shadow)-[a-z]+(?:-\d+)?/(\d+)", txt):
            if int(mm.group(1)) not in std_op:
                issues.append(f"{name}: 非標準 Tailwind 透明度 {mm.group(0)}")
    print(f"🧼 程式碼衛生檢核：{'✅ 全部通過' if not issues else f'⚠️ 發現 {len(issues)} 處'}")
    for it in issues[:10]:
        print("   -", it)
    return not issues


def main():
    print("==========================================")
    print("🍮 三麗鷗學習 RPG｜專案健康與素材一鍵檢核")
    print("==========================================")
    r1 = check_legacy_banks()
    r2 = check_cache_sync()
    r3 = check_achievements()
    r4 = check_pokedex_images()
    r5 = check_hygiene()
    print("==========================================")
    print("✅ 全數檢核通過！" if all([r1, r2, r3, r4, r5]) else "⚠️ 部分項目需留意，請見上方清單。")


if __name__ == "__main__":
    main()
