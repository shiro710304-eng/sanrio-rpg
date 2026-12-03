#!/usr/bin/env python3
import argparse
import asyncio
import hashlib
import json
import re
from pathlib import Path
import edge_tts

AUDIO_DIR = Path("assets/audio/en")
INDEX_FILE = AUDIO_DIR / "index.json"


def norm_key(text: str) -> str:
    s = str(text or "").strip().lower()
    s = re.sub(r"^[?!.,'\"()\s]+|[?!.,'\"()\s]+$", "", s)
    s = re.sub(r"\s+", " ", s)
    return s


def make_filename(key: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "_", key).strip("_")
    if not slug:
        slug = "w"
    if len(slug) > 48:
        h = hashlib.md5(key.encode("utf-8")).hexdigest()[:6]
        slug = f"{slug[:40]}_{h}"
    return f"{slug}.mp3"


def collect_english_terms():
    terms = {}

    def add(raw: str):
        raw = str(raw or "").strip()
        if not raw or len(raw) > 90:
            return
        if not re.search(r"[A-Za-z]", raw):
            return
        if re.search(r"[\u4e00-\u9fff]", raw):
            return
        k = norm_key(raw)
        if not k or len(k) < 1:
            return
        if k not in terms:
            terms[k] = raw

    v1000 = Path("banks/en_vocab_1000.js")
    if v1000.exists():
        txt = v1000.read_text(encoding="utf-8", errors="replace")
        j = txt[txt.find("["):txt.rfind("]") + 1]
        try:
            arr = json.loads(j)
            for row in arr:
                if isinstance(row, list) and row:
                    add(row[0])
        except Exception as e:
            print(f"[warn] parse en_vocab_1000.js failed: {e}")

    scan_files = list(Path("banks").rglob("*.js")) if Path("banks").exists() else []
    for extra in [Path("english_arcade.js"), Path("index.html")]:
        if extra.exists():
            scan_files.append(extra)

    patterns = [
        re.compile(r'["\']?ttsWord["\']?\s*:\s*["\']([^"\']{1,90})["\']'),
        re.compile(r'["\']?en["\']?\s*:\s*["\']([A-Za-z][A-Za-z0-9\s\'\.\,\?\!\-]{0,70})["\']'),
    ]

    for fpath in scan_files:
        if fpath.name in ("zh_helper.js", "zh_idioms_ext.js", "en_vocab_1000.js"):
            continue
        txt = fpath.read_text(encoding="utf-8", errors="replace")
        for pat in patterns:
            for m in pat.findall(txt):
                add(m)

    return sorted(terms.items(), key=lambda x: x[0])


async def synth_one(sem: asyncio.Semaphore, key: str, text: str, fname: str, voice: str, force: bool):
    out_path = AUDIO_DIR / fname
    if out_path.exists() and out_path.stat().st_size > 200 and not force:
        return "skip"
    async with sem:
        for attempt in range(3):
            try:
                comm = edge_tts.Communicate(text, voice=voice, rate="-4%")
                await comm.save(str(out_path))
                if out_path.exists() and out_path.stat().st_size > 200:
                    return "ok"
            except Exception as e:
                if attempt == 2:
                    print(f"[fail] {text}: {e}")
                    return "fail"
                await asyncio.sleep(1.2 * (attempt + 1))
    return "fail"


async def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--voice", default="en-US-JennyNeural")
    parser.add_argument("--force", action="store_true")
    parser.add_argument("--concurrency", type=int, default=6)
    args = parser.parse_args()

    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    items = collect_english_terms()
    print(f"Found {len(items)} unique English terms. Voice={args.voice}, Force={args.force}")

    index_map = {}
    used_fnames = set()
    tasks = []
    sem = asyncio.Semaphore(args.concurrency)

    for key, orig in items:
        fname = make_filename(key)
        if fname in used_fnames:
            h = hashlib.md5(key.encode("utf-8")).hexdigest()[:6]
            fname = fname.replace(".mp3", f"_{h}.mp3")
        used_fnames.add(fname)
        index_map[key] = fname
        tasks.append(synth_one(sem, key, orig, fname, args.voice, args.force))

    results = await asyncio.gather(*tasks)
    ok_n = results.count("ok")
    skip_n = results.count("skip")
    fail_n = results.count("fail")

    final_map = {k: fn for k, fn in index_map.items() if (AUDIO_DIR / fn).exists() and (AUDIO_DIR / fn).stat().st_size > 200}
    INDEX_FILE.write_text(
        json.dumps({"voice": args.voice, "count": len(final_map), "map": final_map}, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )
    print(f"Done! Generated={ok_n}, Skipped={skip_n}, Failed={fail_n}, Total in index.json={len(final_map)}")


if __name__ == "__main__":
    asyncio.run(main())
