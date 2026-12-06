#!/usr/bin/env python3
"""
布丁狗＆帕恰狗的知識大冒險｜一鍵素材完整性檢核腳本 (v6.8.10)
使用方式：
  1. 放於專案根目錄（與 index.html 同層）
  2. 執行：python check_assets_integrity.py
功能：
  - 檢查 banks/taiwan_food_pokedex.js 34 道台灣美食的 WebP 插畫與英文 MP3（菜名＋點餐短句）
  - 檢查 banks/en_vocab_1000.js 954 筆單字在 assets/audio/en/index.json 與實際 MP3 的覆蓋率
  - 檢查是否仍有已停用的舊單檔 banks/bank_g1.js ~ bank_g6.js
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def norm_audio_key(text: str) -> str:
    s = str(text or "").strip().lower()
    s = re.sub(r"""^[?!.,'"()\s]+|[?!.,'"()\s]+$""", "", s)
    s = re.sub(r"\s+", " ", s)
    return s


def load_en_audio_index():
    idx_path = ROOT / "assets" / "audio" / "en" / "index.json"
    if not idx_path.exists():
        print("⚠️ 找不到 assets/audio/en/index.json")
        return {}
    data = json.loads(idx_path.read_text(encoding="utf-8"))
    return data.get("map", {}) if isinstance(data, dict) else {}


def parse_tw_foods():
    p = ROOT / "banks" / "taiwan_food_pokedex.js"
    if not p.exists():
        print("⚠️ 找不到 banks/taiwan_food_pokedex.js")
        return []
    txt = p.read_text(encoding="utf-8")
    items = []
    for m in re.finditer(r'\{[^{}]*?id\s*:\s*"([^"]+)"[^{}]*?\}', txt, re.S):
        blk = m.group(0)

        def get_f(name):
            fm = re.search(rf'{name}\s*:\s*"([^"]*)"', blk)
            return fm.group(1) if fm else ""

        items.append({
            "id": m.group(1),
            "en": get_f("en"),
            "zh": get_f("zh"),
            "image": get_f("image"),
            "phraseEn": get_f("phraseEn"),
        })
    return items


def parse_en_vocab_1000():
    p = ROOT / "banks" / "en_vocab_1000.js"
    if not p.exists():
        print("⚠️ 找不到 banks/en_vocab_1000.js")
        return []
    txt = p.read_text(encoding="utf-8")
    return re.findall(r'\[\s*"([^"]+)"\s*,\s*"([^"]+)"', txt)


def main():
    print("==========================================")
    print("🍮 三麗鷗學習 RPG｜素材完整性一鍵檢核")
    print("==========================================")

    audio_map = load_en_audio_index()
    audio_dir = ROOT / "assets" / "audio" / "en"
    print(f"🔊 index.json 已收錄英文音檔鍵數：{len(audio_map)}")

    foods = parse_tw_foods()
    missing_imgs = []
    missing_food_mp3 = []
    for it in foods:
        img_rel = it["image"].lstrip("./")
        img_p = ROOT / img_rel
        if not img_rel or not img_p.exists() or img_p.stat().st_size == 0:
            missing_imgs.append(f"{it['id']} ({it['zh']}) -> {it['image']}")
        for label, term in (("菜名", it["en"]), ("點餐句", it["phraseEn"])):
            if not term:
                continue
            key = norm_audio_key(term)
            fname = audio_map.get(key)
            if not fname or not (audio_dir / fname).exists() or (audio_dir / fname).stat().st_size == 0:
                missing_food_mp3.append(f"{it['zh']} [{label}]: {term}")

    print(f"\n🍢 台灣美食圖鑑（共 {len(foods)} 道）：")
    print(f"   圖片缺漏或損毀：{len(missing_imgs)} 筆")
    for x in missing_imgs[:15]:
        print(f"     - {x}")
    print(f"   英文音檔缺漏：{len(missing_food_mp3)} 筆")
    for x in missing_food_mp3[:15]:
        print(f"     - {x}")

    vocab = parse_en_vocab_1000()
    missing_vocab_mp3 = []
    for en, zh in vocab:
        key = norm_audio_key(en)
        fname = audio_map.get(key)
        if not fname or not (audio_dir / fname).exists() or (audio_dir / fname).stat().st_size == 0:
            missing_vocab_mp3.append(f"{en} ({zh})")

    cov = (1 - len(missing_vocab_mp3) / len(vocab)) * 100 if vocab else 0
    print(f"\n📘 國小 1000 單字圖鑑（共 {len(vocab)} 字）：")
    print(f"   MP3 覆蓋率：{cov:.1f}%（缺漏 {len(missing_vocab_mp3)} 字）")
    for x in missing_vocab_mp3[:15]:
        print(f"     - {x}")
    if len(missing_vocab_mp3) > 15:
        print(f"     ... 另有 {len(missing_vocab_mp3) - 15} 字")

    legacy = [f"banks/bank_g{g}.js" for g in range(1, 7) if (ROOT / "banks" / f"bank_g{g}.js").exists()]
    print(f"\n🧹 舊版單檔題庫殘留：{len(legacy)} 支")
    for x in legacy:
        print(f"     - {x}（已改為分科載入，可安全刪除）")

    print("\n✅ 檢核完成！")


if __name__ == "__main__":
    main()
