#!/usr/bin/env python3
"""
布丁狗＆帕恰狗的知識大冒險｜全站英文 MP3 索引重建＋缺漏補錄工具 (v6.18.0)
功能：
  1. 讀取現有 assets/audio/en/index.json（嚴格只增不減，絕不覆寫既有鍵值）
  2. 掃描磁碟現存所有 assets/audio/en/*.mp3，自動救回遺失的索引對照
  3. 掃描 banks/g1~g6/en.js 與星光圖書館 Vol.1~Vol.6 所有英文詞彙與例句
  4. 針對磁碟尚未產出的新詞彙（如 Vol.1 新增 8 道美食、Vol.6 30 張地標＆交通），
     使用 edge-tts (en-US-JennyNeural) 批次補錄並更新 index.json

使用方式（在家裡電腦安裝過 Python 與 edge-tts）：
  pip install edge-tts
  python tools/sync_and_backfill_en_audio.py --dry-run   # 先預覽救回數與待補錄數
  python tools/sync_and_backfill_en_audio.py             # 正式救回索引＋補錄缺漏 MP3
"""
import argparse
import asyncio
import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "assets" / "audio" / "en"
INDEX_PATH = AUDIO_DIR / "index.json"
VOICE = "en-US-JennyNeural"

# 針對英文語音模型容易誤唸的台灣音譯詞，提供純淨發音拼音對照（畫面文字不變）
PHONETIC_TTS_OVERRIDES = {
    "tamsui agei": "Tamsui Ah-gay",
    "one tamsui agei with mild sauce, please": "One Tamsui Ah-gay with mild sauce, please!",
}

# 餐車小遊戲等英文鼓勵短語（確保也有真人感 MP3）
EXTRA_EN_PHRASES = [
    "Yummy! Thank you!",
    "Awesome! My favorite!",
    "So tasty!",
    "Delicious! Thank you!",
    "donut",
    "French fries",
    "fried egg",
    "rice ball",
]


def norm_key(text: str) -> str:
    s = str(text or "").strip().lower()
    s = re.sub(r"""^[?!.,'"()\s]+|[?!.,'"()\s]+$""", "", s)
    s = re.sub(r"\s+", " ", s)
    return s


def make_filename(key: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "_", key).strip("_")
    if not slug:
        slug = "en_item"
    if len(slug) <= 40:
        return f"{slug}.mp3"
    h = hashlib.md5(key.encode("utf-8")).hexdigest()[:6]
    return f"{slug[:40]}_{h}.mp3"


def extract_english_texts() -> list[str]:
    texts = []
    # 1. All Pokedex banks (Vol. 1 ~ Vol. 6)
    pokedex_files = [
        "banks/taiwan_food_pokedex.js",
        "banks/costumes_pokedex.js",
        "banks/plants_pokedex.js",
        "banks/animals_pokedex.js",
        "banks/sky_pokedex.js",
        "banks/landmarks_pokedex.js",
    ]
    for rel in pokedex_files:
        p = ROOT / rel
        if not p.exists():
            continue
        raw = p.read_text(encoding="utf-8")
        for pat in [r'"en"\s*:\s*"([^"]+)"', r'"phraseEn"\s*:\s*"([^"]+)"']:
            texts.extend(re.findall(pat, raw))

    # 2. G1~G6 English banks (modular)
    for g in range(1, 7):
        p = ROOT / "banks" / f"g{g}" / "en.js"
        if not p.exists():
            continue
        raw = p.read_text(encoding="utf-8")
        for pat in [
            r'"w"\s*:\s*"([^"]+)"',
            r'"en"\s*:\s*"([^"]+)"',
            r'\bw\s*:\s*"([^"]+)"',
            r'\ben\s*:\s*"([^"]+)"',
        ]:
            texts.extend(re.findall(pat, raw))

    texts.extend(EXTRA_EN_PHRASES)

    # Deduplicate by norm_key while preserving readable original text
    seen = {}
    for t in texts:
        t_clean = t.strip()
        if not t_clean or "{{" in t_clean:
            continue
        # Only English-dominant strings
        if not re.search(r"[A-Za-z]", t_clean):
            continue
        k = norm_key(t_clean)
        if k and k not in seen:
            seen[k] = t_clean
    return list(seen.items())


async def synth_missing(missing_items: list[tuple[str, str, str]], concurrency: int = 4):
    try:
        import edge_tts
    except ImportError:
        print("❌ 尚未安裝 edge-tts，請先執行：pip install edge-tts")
        return 0

    sem = asyncio.Semaphore(concurrency)
    done = 0

    async def worker(key: str, raw_text: str, fname: str):
        nonlocal done
        out_file = AUDIO_DIR / fname
        async with sem:
            try:
                tts_text = PHONETIC_TTS_OVERRIDES.get(key, raw_text)
                comm = edge_tts.Communicate(tts_text, VOICE, rate="-5%")
                await comm.save(str(out_file))
                done += 1
                if done % 15 == 0 or done == len(missing_items):
                    print(f"   🔊 已補錄 {done}/{len(missing_items)}：{fname}")
            except Exception as e:
                print(f"   ⚠️ 補錄失敗 ({fname})：{e}")

    await asyncio.gather(*(worker(k, t, fn) for k, t, fn in missing_items))
    return done


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true", help="僅預覽掃描與待補錄清單，不寫入也不連線")
    args = ap.parse_args()

    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    existing_map = {}
    if INDEX_PATH.exists():
        try:
            d = json.loads(INDEX_PATH.read_text(encoding="utf-8"))
            if isinstance(d.get("map"), dict):
                existing_map.update(d["map"])
        except Exception as e:
            print(f"⚠️ 讀取舊 index.json 失敗（將建立新索引）：{e}")

    disk_files = {p.name for p in AUDIO_DIR.glob("*.mp3")}
    # Prefix lookup for recovering long hashed filenames already on disk
    disk_by_prefix = {}
    for fn in disk_files:
        stem = fn[:-4]
        disk_by_prefix.setdefault(stem[:40], []).append(fn)

    all_items = extract_english_texts()
    merged_map = dict(existing_map)
    recovered = 0
    missing = []

    for key, raw_text in all_items:
        if key in PHONETIC_TTS_OVERRIDES:
            fname = merged_map.get(key) or make_filename(key)
            merged_map[key] = fname
            missing.append((key, raw_text, fname))
            continue
        if key in merged_map and merged_map[key] in disk_files:
            continue
        candidate = make_filename(key)
        if candidate in disk_files:
            merged_map[key] = candidate
            recovered += 1
            continue
        # Try slug prefix match on disk (recovers hashes generated with slightly different hash algos)
        slug = re.sub(r"[^a-z0-9]+", "_", key).strip("_")
        pref_hits = disk_by_prefix.get(slug[:40], [])
        if len(pref_hits) == 1:
            merged_map[key] = pref_hits[0]
            recovered += 1
            continue
        missing.append((key, raw_text, candidate))


    # 3. 額外救回磁碟中其餘未帶雜湊碼的單字/短語 MP3（例如英文道館單字庫）
    mapped_files = set(merged_map.values())
    for fn in sorted(disk_files):
        if fn in mapped_files:
            continue
        stem = fn[:-4]
        if re.search(r"_[0-9a-f]{6}$", stem):
            continue
        guessed_key = norm_key(stem.replace("_", " "))
        if guessed_key and guessed_key not in merged_map:
            merged_map[guessed_key] = fn
            recovered += 1

    print("==========================================")
    print("🔊 英文 MP3 索引修復＋全站補錄報告")
    print(f"   磁碟現存 MP3：{len(disk_files)} 個")
    print(f"   原 index.json 鍵數：{len(existing_map)} 筆")
    print(f"   本次從磁碟救回鍵數：{recovered} 筆")
    print(f"   尚缺待補錄（JennyNeural）：{len(missing)} 筆")
    print("==========================================")

    if args.dry_run:
        for k, t, fn in missing[:20]:
            print(f"   [待補錄] {t} -> {fn}")
        if len(missing) > 20:
            print(f"   ... 另有 {len(missing) - 20} 筆")
        print("（以上為 --dry-run 預覽，未修改檔案）")
        return

    if missing:
        print("🚀 開始使用 en-US-JennyNeural 補錄缺漏音檔...")
        asyncio.run(synth_missing(missing))
        for key, _raw, fname in missing:
            if (AUDIO_DIR / fname).exists():
                merged_map[key] = fname

    out_payload = {
        "voice": VOICE,
        "count": len(merged_map),
        "map": dict(sorted(merged_map.items()))
    }
    INDEX_PATH.write_text(json.dumps(out_payload, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"✅ 完成！已更新 {INDEX_PATH}（共 {len(merged_map)} 筆有效音檔索引）")


if __name__ == "__main__":
    main()
