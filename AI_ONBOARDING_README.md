# 🤖 協力 AI 開發對齊指南（Sanrio Elementary RPG `v6.50.60`）

本整合包為《布丁狗＆帕恰狗的知識大冒險》專案之**最小完整交接套件**。新開對話或協力 AI **無須一次上傳 2 MB 以上的 JS 原始碼**，只要依下方「按需載入 SOP」附上精簡文件，即可省下約 80% 基礎額度並零踩雷接手開發。

## 📦 交接套件內容一覽

| 檔案 | 角色定位 | 何時附給 AI |
| :--- | :--- | :--- |
| `PROJECT_BRAIN.md` | **靈魂與鐵律**（精簡版）：核心理念、紅線、20 項名詞規範、三層通行碼與 VIP 雙空間基準、近 5 版狀態與待辦藍圖 | **每次開新對話必附** |
| `GAME_RULES_AND_ECONOMY.yaml` | **數值與規則 SSOT**：全站獎勵公式、倍率、機率、上限、戰鬥數值、三層通行碼額度與 VIP 客廳規則 | 改數值、獎勵、任務、平衡或 VIP 規則時加附 |
| `TECH_MAP.yaml` | **程式技術地圖**：11 支核心 JS 函式索引、跨檔呼叫與高耦合 DOM 錨點（本機執行腳本重建） | 改跨檔呼叫、共用 DOM、查結構時加附 |
| `CHANGELOG_ARCHIVE.md` | **歷史版本歸檔**（`v6.50.55` 及更早）：完整歷史紀錄 | **日常開發免載入**（僅考古查詢用） |
| `tools/generate_tech_map.py` | **地圖重建腳本**：大改版後執行 `python3 tools/generate_tech_map.py` 1 秒更新 `TECH_MAP.yaml` | 維護更新時使用 |

> **註**：舊版 `MEMORY_SNAPSHOT.md`（停留於 `v6.29.5`）已正式淘汰並自本整合包移除；若本機資料夾仍有殘留檔，請直接刪除以免誤導新對話。

## 🎯 開新對話「省額度按需載入」SOP

1. **固定基本盤（每次必附）**：`PROJECT_BRAIN.md` ＋ 本次任務需求說明。
2. **按任務選配（需要才附）**：
   - 調整**獎勵、掉落、任務、戰力公式、VIP 規則或三層通行碼** → 加附 `GAME_RULES_AND_ECONOMY.yaml`。
   - 處理**跨檔呼叫、共用 DOM 或架構排查** → 加附 `TECH_MAP.yaml`。
   - 修改**特定功能程式** → 僅貼上該支 `.js` 檔或 `Code.gs`（或相關函式片段），不要一次上傳全部核心檔。

## 📋 新開協力 AI 對話：開場指令範本

附上 `PROJECT_BRAIN.md`（以及本次需要的選配檔）後，直接貼上：

```text
請先閱讀我上傳的專案核心文件（以 PROJECT_BRAIN.md 為主，若有加附 TECH_MAP.yaml 或 GAME_RULES_AND_ECONOMY.yaml 請一併對齊）。

請嚴格遵守以下核心鐵律：
1. 教育與文案：陪伴、自主、去考試化（禁用考前／測驗／段考／結業／成績單／無壓力）；大耳狗未解鎖嚴守 {{CIN_ZH}} / {{CIN_EN}}；統一用「多音字」（禁破音字）並遵守 20 項兒童友善名詞規範。
2. 視覺與效能：全站暖奶油 #FFFDF9 配三麗鷗柔和粉彩深墨字（禁高飽和 500–700 配白字）；微互動採局部 DOM 更新、內嵌水彩小圖用 decoding="sync"；嚴禁自動播放 TTS（限點擊朗讀）；VIP 全屏覆蓋層鎖定 z-index: 42 不可蓋住全域彈窗 z-50。
3. 工程防呆：結算彈窗必加 lockClose: true 與 battle.finished 單次鎖；關閉必走 closeModal()；改版同步三處版號，絕不動 ASSET_CACHE、BANK_CACHE、CLOUD_CFG_KEY；英文 index.json 僅增量合併。
4. 協作原則：修 bug 或改版前，先釐清現象與需求、提出調整方案確認後再動手寫程式；需要程式碼時先告知要上傳哪支檔案或區段，不要憑空猜測。

讀完請用 3 句話確認已對齊目前版本（v6.50.60）與紅線，然後等我派工！
```

## 🔄 每次改版後的 30 秒同步步驟

1. 改完程式並通過電腦端 BAT 的 `node --check` 語法檢查。
2. 同步三點版號：`game_systems.js`（`APP_VERSION`）、`sw.js`（`APP_CACHE` 與預快取 `?v=`）、`index.html`（`?v=`）——**絕不改 `ASSET_CACHE`、`BANK_CACHE`、`CLOUD_CFG_KEY`**。
3. 執行 `python3 tools/generate_tech_map.py` 更新 `TECH_MAP.yaml`。
4. 若有改動數值／上限／規則，同步更新 `GAME_RULES_AND_ECONOMY.yaml`；若為新版本，於 `PROJECT_BRAIN.md` 頂部更新里程碑（維持僅留近 5 版，更舊移入 `CHANGELOG_ARCHIVE.md`）。
