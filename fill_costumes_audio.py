#!/usr/bin/env python3
"""
補齊「節慶裝扮＆文化服飾圖鑑 30 套服飾＋生活英文短句」MP3 語音包（en-US-JennyNeural）
使用方式：
  1. 將本檔案放到專案根目錄（與 index.html 同層）
  2. 若尚未安裝套件，先執行一次：pip install edge-tts
  3. 執行：python fill_costumes_audio.py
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
  "Qipao",
  "The qipao has pretty buttons and flower patterns!",
  "Magua Jacket",
  "He wears a traditional jacket for the festival!",
  "Hakka Blue Shirt",
  "The Hakka blue shirt has lovely sleeve trims!",
  "Oil-Paper Umbrella",
  "This oil-paper umbrella has painted flowers on it!",
  "Amis Lover's Bag",
  "The red bag has colorful tassels and embroidery!",
  "Paiwan Glass Beads",
  "Each colorful glass bead tells a special story!",
  "Atayal Woven Shawl",
  "The red and white shawl has diamond patterns!",
  "Tao Traditional Vest",
  "The blue and white stripes look like ocean waves!",
  "Embroidered Shoes",
  "These pretty shoes have flower embroidery on them!",
  "Fragrant Sachet",
  "My cute sachet smells like fresh herbs!",
  "Lunar New Year Outfit",
  "I wear my red outfit for Lunar New Year!",
  "Moon Rabbit Headband",
  "She wears cute bunny ears for the Moon Festival!",
  "Halloween Witch Costume",
  "The little witch wears a tall hat and a starry cape!",
  "Christmas Red Cape",
  "Her red Christmas cape has soft white fur!",
  "Summer Yukata",
  "A light cotton yukata is great for summer festivals!",
  "Graduation Gown",
  "Students wear caps and gowns on graduation day!",
  "Princess Party Dress",
  "Her pink party dress has a big ribbon bow!",
  "Raincoat and Boots",
  "I put on my yellow raincoat on rainy days!",
  "Knit Hat and Scarf",
  "A warm hat and scarf keep me cozy in winter!",
  "Sun Hat and Sunglasses",
  "Wear a sun hat and sunglasses at the sunny beach!",
  "Japanese Kimono",
  "The Japanese kimono has a wide, colorful sash!",
  "Korean Hanbok",
  "A hanbok has a short jacket and a full long skirt!",
  "Scottish Kilt",
  "The Scottish kilt is famous for its plaid patterns!",
  "Mexican Sombrero",
  "A sombrero has a very wide brim to block the sun!",
  "Indian Sari",
  "An Indian sari is wrapped gracefully with gold trim!",
  "Dutch Wooden Clogs",
  "Dutch wooden clogs are painted with bright tulips!",
  "Vietnamese Ao Dai",
  "The ao dai is a long tunic worn over wide pants!",
  "Hawaiian Hula Skirt and Lei",
  "Dancers wear grass skirts and flower leis in Hawaii!",
  "Peruvian Poncho",
  "This warm poncho has bright geometric stripes!",
  "French Beret and Striped Shirt",
  "She wears a striped shirt and a red beret!"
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
