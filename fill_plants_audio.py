#!/usr/bin/env python3
"""
補齊「四季花草＆香氛植物圖鑑 30 種植物＋生活英文短句」MP3 語音包（en-US-JennyNeural）
使用方式：
  1. 將本檔案放到專案根目錄（與 index.html 同層）
  2. 若尚未安裝套件，先執行一次：pip install edge-tts
  3. 執行：python fill_plants_audio.py
  4. 自動產出缺漏的 .mp3 到 assets/audio/en/ 並同步更新 assets/audio/en/index.json
"""
import asyncio
import hashlib
import json
import os
import re
import sys

try:
    import edge_tts
except ImportError:
    print("❌ 尚未安裝 edge-tts，請先執行：pip install edge-tts")
    sys.exit(1)

VOICE = "en-US-JennyNeural"
OUT_DIR = os.path.join("assets", "audio", "en")
INDEX_PATH = os.path.join(OUT_DIR, "index.json")

TERMS = [
  "Cherry Blossom",
  "Pink cherry blossoms bloom in spring!",
  "Sunflower",
  "The bright yellow sunflower faces the morning sun!",
  "Tulip",
  "This tulip looks like a cute little cup!",
  "Cosmos",
  "Colorful cosmos dance gently in the wind!",
  "Plum Blossom",
  "Plum blossoms bloom bravely in cold winter!",
  "Camellia",
  "The pink camellia has shiny dark green leaves!",
  "Hibiscus",
  "The bright red hibiscus loves warm sunshine!",
  "Wisteria",
  "Purple wisteria hangs down like a waterfall!",
  "Hyacinth",
  "The hyacinth has many tiny star-shaped flowers!",
  "Lupine",
  "Golden lupines grow beside tea fields in spring!",
  "Lavender",
  "Lavender smells soft and helps you relax!",
  "Jasmine",
  "White jasmine flowers smell sweet in the evening!",
  "Rosemary",
  "Touch the rosemary leaves to smell the fresh scent!",
  "Mint",
  "Fresh mint leaves smell cool and refreshing!",
  "Rose",
  "The red rose has soft petals and a sweet smell!",
  "Osmanthus",
  "Tiny golden osmanthus flowers smell like honey!",
  "Chamomile",
  "Chamomile flowers smell like sweet green apples!",
  "Lemongrass",
  "Lemongrass has long green leaves with a lemon smell!",
  "Lemon Balm",
  "Bees love the sweet lemon scent of lemon balm!",
  "Tuberose",
  "The white tuberose smells strongest at night!",
  "Clover",
  "Can you find a lucky four-leaf clover?",
  "Dandelion",
  "Blow the white dandelion seeds into the sky!",
  "Mimosa",
  "The mimosa leaves close gently when you touch them!",
  "Water Lily",
  "A pink water lily floats peacefully on the pond!",
  "Cactus",
  "A cactus stores water inside its thick green stem!",
  "Formosan Sweet Gum",
  "Sweet gum leaves turn bright orange and red in autumn!",
  "Silvergrass",
  "Silvergrass waves like silver snow on autumn hills!",
  "Giant Taro",
  "Look at the giant taro leaves, but do not eat them!",
  "Impatiens",
  "Bright impatiens flowers bloom all year in the garden!",
  "Coleus",
  "Coleus leaves look like a colorful painting!"
]


def norm_key(text: str) -> str:
    s = str(text or "").strip().lower()
    s = re.sub(r"^[?!.,'\"()\s]+|[?!.,'\"()\s]+$", "", s)
    s = re.sub(r"\s+", " ", s)
    return s


def make_fname(key: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "_", key).strip("_")
    if len(slug) > 42:
        h = hashlib.md5(key.encode("utf-8")).hexdigest()[:6]
        slug = slug[:40].rstrip("_") + "_" + h
    return f"{slug}.mp3"


async def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    if os.path.exists(INDEX_PATH):
        with open(INDEX_PATH, "r", encoding="utf-8") as f:
            data = json.load(f)
    else:
        data = {"voice": VOICE, "count": 0, "map": {}}

    amap = data.setdefault("map", {})
    generated = 0

    for raw in TERMS:
        key = norm_key(raw)
        if not key:
            continue
        fname = amap.get(key) or make_fname(key)
        fpath = os.path.join(OUT_DIR, fname)
        if not os.path.exists(fpath):
            print(f"🎙️ 生成 {fname}  ({raw})")
            comm = edge_tts.Communicate(raw, VOICE)
            await comm.save(fpath)
            generated += 1
        amap[key] = fname

    data["voice"] = data.get("voice") or VOICE
    data["map"] = dict(sorted(amap.items(), key=lambda kv: kv[0]))
    data["count"] = len(data["map"])

    with open(INDEX_PATH, "w", encoding="utf-8", newline="\n") as f:
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))

    print(f"\n✅ 完成！新生成 {generated} 個 MP3，index.json 目前共 {data['count']} 筆語音。")


if __name__ == "__main__":
    asyncio.run(main())
