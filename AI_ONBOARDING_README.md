# 🤖 協力 AI 開發對齊指南（Sanrio Elementary RPG `v6.31.1`）

本整合包為《布丁狗＆帕恰狗的知識大冒險》專案之**最小完整對齊套件**。任何新開的 AI 對話或協力 AI，**不需要一次上傳 1.6 MB 的 JS 原始碼**，只需讀完以下 3 份核心文件即可精準理解專案哲學、程式架構、跨檔相依與全站經濟數值。

## 📦 套件內容一覽

| 檔案 | 角色定位 | 何時必讀 |
| --- | --- | --- |
| `PROJECT_BRAIN.md` | **靈魂與鐵律**：核心陪伴哲學、去考試化原則、設計紅線、版本履歷、後續課綱與圖鑑路線圖 | 每次開新對話必附 |
| `TECH_MAP.yaml` | **程式地圖**：585 個頂層函式索引、跨檔呼叫圖、47 個高耦合 DOM 錨點、修改連動規則（由 `tools/generate_tech_map.py` 自動掃描） | 只要準備改 JS / HTML / CSS 必附 |
| `GAME_RULES_AND_ECONOMY.yaml` | **數值與規則 SSOT**：全站 6 支核心 JS 的獎勵公式、每日／每週上限、戰鬥傷害與保底機率、已修稽核紀錄 | 調整獎勵、新增模式、檢查平衡時必附 |
| `tools/generate_tech_map.py` | **地圖重建腳本**：每次大改版後執行 `python3 tools/generate_tech_map.py` 即可 1 秒更新 `TECH_MAP.yaml` | 維護更新時使用 |

## 📋 新開協力 AI 對話：直接複製貼上的開場指令

上傳 `PROJECT_BRAIN.md`、`TECH_MAP.yaml`、`GAME_RULES_AND_ECONOMY.yaml` 三份檔案後，直接貼上這段提示詞：

```text
請先閱讀我上傳的三份專案核心文件：
1. PROJECT_BRAIN.md（專案核心哲學、鐵律與版本狀態）
2. TECH_MAP.yaml（程式架構、跨檔呼叫與修改連動規則）
3. GAME_RULES_AND_ECONOMY.yaml（全站獎勵公式、上限與戰鬥數值）

請嚴格遵守以下鐵律：
- 語氣與核心理念：在小夥伴陪伴下慢慢成長，去考試化文案，禁用「無壓力」「破音字（改用多音字）」「考前/段考/結業/成績單」等詞。
- 技術紅線：禁止任何自動播放 TTS（限點擊朗讀）、禁止原生 alert/confirm/prompt、禁止暴雷大耳狗（用 {{CIN_ZH}}/{{CIN_EN}}）、結算彈窗必加 lockClose: true 與單次領獎鎖、絕不更動 ASSET_CACHE 與 BANK_CACHE。
- 動工原則：要修改程式碼前，先依 TECH_MAP.yaml 告訴我需要上傳哪幾支特定檔案（或哪幾行區段），不要憑空猜測未提供的程式碼。

讀完請用 3 句話確認你已對齊版本（目前為 v6.31.1）與核心紅線，然後等我派工！
```

## 🔄 每次改版後的 30 秒同步步驟

1. 改完程式碼並通過 `node --check` 語法檢查。
2. 確認三點快取同步：`index.html` 的 `?v=`、`sw.js` 的 `APP_CACHE` 與預快取清單、`game_systems.js` 的 `APP_VERSION`（**絕不改 `ASSET_CACHE` 與 `BANK_CACHE`**）。
3. 執行 `python3 tools/generate_tech_map.py` 更新 `TECH_MAP.yaml`。
4. 若有改動獎勵／上限／規則，順手更新 `GAME_RULES_AND_ECONOMY.yaml` 與 `PROJECT_BRAIN.md`。

- **v6.31.1（2026-12-12）**：新增 19 張手繪水彩圖示（總計 149 項）、全站 7 隻萌寵與小百科白話規範統一、明信片郵票與虛線精準對齊、景點小卡補中文朗讀與翻譯、美食彩蛋彈窗層級修復、環島 12 段方案 B 真實轉乘＋人物旁骰子倒數氣泡、星空氣象改為「日月運行」。
