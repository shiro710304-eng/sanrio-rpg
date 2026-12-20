#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
tools/sync_bank_counts.py
統計 1 至 6 年級（G1–G6）五科（國語、數學、自然、社會、英文）題庫總題數，
印出各年級／各科明細表，並自動同步更新根目錄 GAME_RULES_AND_ECONOMY.yaml 的
meta.question_bank_total 與 meta.question_bank_breakdown（保留原有註解與排版）。

用法：
  python tools/sync_bank_counts.py             # 統計並同步更新 YAML
  python tools/sync_bank_counts.py --dry-run   # 僅統計預覽，不寫入檔案
  python tools/sync_bank_counts.py --strict    # 若 30 支分科題庫有缺檔或 0 題則回傳錯誤碼 1
"""
import argparse
import json
import os
import re
import shutil
import subprocess
import sys

if hasattr(sys.stdout, "reconfigure"):
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BANKS_DIR = os.path.join(REPO_ROOT, "banks")
YAML_PATH = os.path.join(REPO_ROOT, "GAME_RULES_AND_ECONOMY.yaml")

GRADES = ["G1", "G2", "G3", "G4", "G5", "G6"]
SUBJECTS = [
    ("國語", "zh"),
    ("數學", "math"),
    ("自然", "sci"),
    ("社會", "soc"),
    ("英文", "en"),
]

ASSIGN_RE = re.compile(
    r'window\.SANRIO_SUBJECT_BANKS\s*\[\s*["\']G[1-6]["\']\s*\]\s*\[\s*["\'][^"\']+["\']\s*\]\s*=\s*',
    re.S,
)


def parse_modular_bank_json(text):
    """優先用純 Python json.loads 解析標準模組化題庫（零外部相依、速度最快）。"""
    m = ASSIGN_RE.search(text)
    if not m:
        return None
    rhs = text[m.end():].strip()
    if rhs.endswith(";"):
        rhs = rhs[:-1].strip()
    try:
        obj = json.loads(rhs)
        if isinstance(obj, dict) and isinstance(obj.get("stages"), dict):
            return obj
    except json.JSONDecodeError:
        return None
    return None


def parse_modular_bank_via_node(file_path, grade, subj):
    """若題庫含有非嚴格 JSON 的 JS 語法（如單引號／未加引號 key／尾隨逗號），改用 Node 安全執行取得精確題數。"""
    node_bin = shutil.which("node")
    if not node_bin:
        return None
    js_runner = (
        "const fs=require('fs'), vm=require('vm');"
        "const p=process.argv[1], g=process.argv[2], s=process.argv[3];"
        "const ctx={window:{}, ASSETS:{}};"
        "vm.runInNewContext(fs.readFileSync(p,'utf8'), ctx);"
        "const b=(ctx.window.SANRIO_SUBJECT_BANKS||{})[g]||{};"
        "const obj=b[s];"
        "if(!obj||!obj.stages){console.log(JSON.stringify(null));process.exit(0);}"
        "const out={};"
        "for(const [k,v] of Object.entries(obj.stages)){if(Array.isArray(v)) out[k]=v.length;}"
        "console.log(JSON.stringify(out));"
    )
    try:
        res = subprocess.run(
            [node_bin, "-e", js_runner, file_path, grade, subj],
            capture_output=True,
            text=True,
            encoding="utf-8",
            timeout=15,
        )
        if res.returncode == 0 and res.stdout.strip():
            data = json.loads(res.stdout.strip())
            if isinstance(data, dict):
                return data
    except Exception:
        return None
    return None


def count_subject_file(file_path, grade, subj):
    """回傳 (stage_counts_dict, total_questions, method)。"""
    with open(file_path, "r", encoding="utf-8") as f:
        text = f.read()

    obj = parse_modular_bank_json(text)
    if obj is not None:
        stage_counts = {
            sid: len(qlist)
            for sid, qlist in obj["stages"].items()
            if isinstance(qlist, list)
        }
        return stage_counts, sum(stage_counts.values()), "json"

    node_counts = parse_modular_bank_via_node(file_path, grade, subj)
    if node_counts is not None:
        return node_counts, sum(node_counts.values()), "node"

    # 最後保底：在沒有 Node 且非標準 JSON 時，以題目物件特徵估算（僅限 stages 區段，避免計入 matchPairs／lessons）
    stages_idx = text.find('"stages"')
    if stages_idx < 0:
        stages_idx = text.find("stages:")
    slice_txt = text[stages_idx:] if stages_idx >= 0 else text
    for stop_tok in ('"matchPairs"', "matchPairs:", '"lessons"', "lessons:"):
        si = slice_txt.find(stop_tok)
        if si > 0:
            slice_txt = slice_txt[:si]
    approx = len(re.findall(r'["\']?opts["\']?\s*:\s*\[', slice_txt))
    return {}, approx, "regex-fallback"


def scan_all_banks():
    """掃描 banks/g1..g6 下五科題庫，回傳統計結構與缺漏清單。"""
    matrix = {}       # grade -> {subj: count}
    stage_totals = {} # grade -> stage_count
    missing = []
    warnings = []

    for grade in GRADES:
        g_dir = os.path.join(BANKS_DIR, grade.lower())
        matrix[grade] = {}
        stage_totals[grade] = 0
        for subj, fkey in SUBJECTS:
            fpath = os.path.join(g_dir, f"{fkey}.js")
            if not os.path.isfile(fpath):
                matrix[grade][subj] = 0
                missing.append(f"banks/{grade.lower()}/{fkey}.js")
                continue
            sc, total, method = count_subject_file(fpath, grade, subj)
            matrix[grade][subj] = total
            stage_totals[grade] += len(sc)
            if total == 0:
                warnings.append(f"banks/{grade.lower()}/{fkey}.js 題數為 0")
            elif method == "regex-fallback":
                warnings.append(f"banks/{grade.lower()}/{fkey}.js 使用 regex 備援估算（建議確認 JSON 格式）")

    grand_total = sum(
        matrix[g][s] for g in GRADES for s, _ in SUBJECTS
    )
    subj_totals = {
        s: sum(matrix[g][s] for g in GRADES) for s, _ in SUBJECTS
    }
    grade_totals = {
        g: sum(matrix[g][s] for s, _ in SUBJECTS) for g in GRADES
    }
    return {
        "matrix": matrix,
        "grade_totals": grade_totals,
        "subj_totals": subj_totals,
        "stage_totals": stage_totals,
        "grand_total": grand_total,
        "missing": missing,
        "warnings": warnings,
    }


def print_summary(stats):
    subj_names = [s for s, _ in SUBJECTS]
    print("\n=== 1–6 年級全科題庫統計總表 ===")
    header = f"{'年級':<4} | " + " | ".join(f"{s:>4}" for s in subj_names) + " |   合計"
    print(header)
    print("-" * len(header) + "--------")
    for g in GRADES:
        row_vals = " | ".join(f"{stats['matrix'][g][s]:>6}" for s in subj_names)
        print(f"{g:<4} | {row_vals} | {stats['grade_totals'][g]:>6}")
    print("-" * len(header) + "--------")
    sub_vals = " | ".join(f"{stats['subj_totals'][s]:>6}" for s in subj_names)
    print(f"{'合計':<4} | {sub_vals} | {stats['grand_total']:>6}")

    if stats["missing"]:
        print(f"\n⚠️ 缺少 {len(stats['missing'])} 支題庫檔：")
        for m in stats["missing"]:
            print(f"   - {m}")
    if stats["warnings"]:
        print(f"\n⚠️ 注意事項：")
        for w in stats["warnings"]:
            print(f"   - {w}")


def build_breakdown_yaml_lines(stats):
    """產生縮排 2 格的 meta.question_bank_breakdown YAML 區塊。"""
    lines = ["  question_bank_breakdown:"]
    for g in GRADES:
        parts = " / ".join(f"{s} {stats['matrix'][g][s]}" for s, _ in SUBJECTS)
        lines.append(f'    {g}: "{stats["grade_totals"][g]:,} 題（{parts}）"')
    subj_parts = " / ".join(f"{s} {stats['subj_totals'][s]:,}" for s, _ in SUBJECTS)
    lines.append(f'    by_subject: "{subj_parts}"')
    return lines


def update_yaml_file(yaml_path, stats, dry_run=False):
    if not os.path.isfile(yaml_path):
        print(f"\n❌ 找不到 {yaml_path}，無法同步更新。")
        return False

    with open(yaml_path, "rb") as f:
        raw_bytes = f.read()
    newline = "\r\n" if b"\r\n" in raw_bytes else "\n"
    text = raw_bytes.decode("utf-8")
    lines = text.splitlines()

    # 1. 找到 meta: 區塊內的 question_bank_total 行
    in_meta = False
    target_idx = -1
    for i, line in enumerate(lines):
        if re.match(r"^meta\s*:\s*$", line):
            in_meta = True
            continue
        if in_meta and line and not line.startswith(" ") and not line.startswith("#"):
            break
        if in_meta and re.match(r"^  question_bank_total\s*:", line):
            target_idx = i
            break

    if target_idx < 0:
        print("\n❌ GAME_RULES_AND_ECONOMY.yaml 的 meta 區塊中找不到 question_bank_total 欄位。")
        return False

    new_total_line = f"  question_bank_total: {stats['grand_total']}"
    breakdown_lines = build_breakdown_yaml_lines(stats)

    # 2. 若緊接在後面已有舊的 question_bank_breakdown 區塊，先移除再重建
    end_idx = target_idx + 1
    if end_idx < len(lines) and re.match(r"^  question_bank_breakdown\s*:", lines[end_idx]):
        end_idx += 1
        while end_idx < len(lines) and lines[end_idx].startswith("    "):
            end_idx += 1

    new_lines = lines[:target_idx] + [new_total_line] + breakdown_lines + lines[end_idx:]
    new_text = newline.join(new_lines) + newline

    if dry_run:
        print("\n[dry-run] 預計寫入 GAME_RULES_AND_ECONOMY.yaml：")
        print(new_total_line)
        for bl in breakdown_lines:
            print(bl)
        return True

    if new_text == text:
        print(f"\n✅ GAME_RULES_AND_ECONOMY.yaml 已是最新題數（{stats['grand_total']:,} 題），無需變動。")
        return True

    with open(yaml_path, "wb") as f:
        f.write(new_text.encode("utf-8"))
    print(f"\n✅ 已同步更新 GAME_RULES_AND_ECONOMY.yaml：question_bank_total = {stats['grand_total']:,} 題（含 G1–G6 各科明細）。")
    return True


def main():
    parser = argparse.ArgumentParser(description="統計 1–6 年級全科題庫總題數並同步更新 GAME_RULES_AND_ECONOMY.yaml")
    parser.add_argument("--dry-run", action="store_true", help="只印出統計與預計寫入內容，不修改 YAML")
    parser.add_argument("--strict", action="store_true", help="若有缺漏分科檔案或題數為 0，回傳非零結束碼")
    args = parser.parse_args()

    if not os.path.isdir(BANKS_DIR):
        print(f"❌ 找不到題庫資料夾：{BANKS_DIR}")
        return 1

    stats = scan_all_banks()
    print_summary(stats)

    if args.strict and (stats["missing"] or any("題數為 0" in w for w in stats["warnings"])):
        print("\n❌ 嚴格模式檢查未通過：請先補齊缺漏或空題庫檔案。")
        return 1

    ok = update_yaml_file(YAML_PATH, stats, dry_run=args.dry_run)
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
