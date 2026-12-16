# 🤖 協力 AI 開發對齊指南（Sanrio Elementary RPG `v6.49.0`）

本整合包為《布丁狗＆帕恰狗的知識大冒險》專案之**最小完整對齊套件**。任何新開的 AI 對話或協力 AI，**不需要一次上傳 1.6 MB 的 JS 原始碼**，只需讀完以下 3 份核心文件即可精準理解專案哲學、程式架構、跨檔相依與全站經濟數值。

## 📦 套件內容一覽

| 檔案 | 角色定位 | 何時必讀 |
| --- | --- | --- |
| `PROJECT_BRAIN.md` | **靈魂與鐵律**：核心陪伴哲學、去考試化原則、設計紅線、版本履歷、後續課綱與圖鑑路線圖 | 每次開新對話必附 |
| `TECH_MAP.yaml` | **程式地圖**：621 個頂層函式索引、跨檔呼叫圖、47 個高耦合 DOM 錨點、修改連動規則（由 `tools/generate_tech_map.py` 自動掃描） | 只要準備改 JS / HTML / CSS 必附 |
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
- 視覺色調紅線：全站採暖奶油 `#FFFDF9`＋三麗鷗柔和粉彩配深墨字（柔粉／奶油黃／薄荷綠／粉藍／薰衣草），嚴禁於按鈕、分頁、膠囊與橫幅使用高飽和 `bg-*-500/600` 配白字（僅極小未讀紅點、細進度條與危險確認例外）。
- 技術紅線：禁止任何自動播放 TTS（限點擊朗讀）、禁止原生 alert/confirm/prompt、禁止暴雷大耳狗（用 {{CIN_ZH}}/{{CIN_EN}}）、結算彈窗必加 lockClose: true 與單次領獎鎖、絕不更動 ASSET_CACHE 與 BANK_CACHE。
- 動工原則：要修改程式碼前，先依 TECH_MAP.yaml 告訴我需要上傳哪幾支特定檔案（或哪幾行區段），不要憑空猜測未提供的程式碼。

讀完請用 3 句話確認你已對齊版本（目前為 v6.47.1）與核心紅線，然後等我派工！
```

## 🔄 每次改版後的 30 秒同步步驟

1. 改完程式碼並通過 `node --check` 語法檢查。
2. 確認三點快取同步：`index.html` 的 `?v=`、`sw.js` 的 `APP_CACHE` 與預快取清單、`game_systems.js` 的 `APP_VERSION`（**絕不改 `ASSET_CACHE` 與 `BANK_CACHE`**）。
3. 執行 `python3 tools/generate_tech_map.py` 更新 `TECH_MAP.yaml`。
4. 若有改動獎勵／上限／規則，順手更新 `GAME_RULES_AND_ECONOMY.yaml` 與 `PROJECT_BRAIN.md`。

- **v6.34.0（2026-12-12）**：G3＋G4 核心概念題庫 +900 題（全站 G1–G6 達 **9,899 題**，協力 AI 交叉審查通過）；百寶圖鑑 `defeatedMonsters` 切換修復；神話信依隊長技分科寄件（國社布丁狗／數自帕恰狗／英大耳狗）並自動同步舊信；四階寶物零撞色色譜（燕麥灰→薄荷綠→金粉→雙子星極光三色）＋神話大圖賞析文案升級；正式納入「UI 暖奶油粉彩色調鐵律」並完成第一波高頻核心畫面粉彩柔化。
- **v6.34.0（2026-12-12）**：新增 19 張手繪水彩圖示（總計 149 項）、全站 7 隻萌寵與小百科白話規範統一、明信片郵票與虛線精準對齊、景點小卡補中文朗讀與翻譯、美食彩蛋彈窗層級修復、環島 12 段方案 B 真實轉乘＋人物旁骰子倒數氣泡、星空氣象改為「日月運行」。

## v6.34.0（2026-12-12）G1＋G2 核心題庫大擴充、神話奇遇兩段式引導與圖鑑效能優化
- **G1＋G2 全五科核心概念題庫擴充（+930 題，全庫達 8,999 題）**：
  - G1 新增 480 題（含自然科依 115 課綱搬遷舊題至 N4/N8 並補強 N2/N3 各 +15 題），G1 合計 1,732 題。
  - G2 新增 450 題（五科每關 +10 題，easy:3/mid:5/hard:2），G2 合計 1,706 題。
  - 通過自動化質檢（0 重複、0 禁用詞、0 連 3 同答案）並套用跨 AI 審題 6 題精修。
- **百寶圖鑑卡頓修復與全圖書館懶載入**：
  - `renderTreasureIconHtml`、`renderStickerIconHtml`、`monsterHtml` 及 `game_study.js` 156 處 `<img>` 全面補上 `loading="lazy" decoding="async"`。
  - 百寶圖鑑改為每次先載 24 件寶物（附「⬇️ 顯示更多寶物」），怪物圖鑑預設收合，且 `closeModal()` 自動重置 `dexMainTab = "equip"`，根治 iOS Safari 卡頓與退出鎖死。
- **神話寶物（t121–t125）雙軌收緊＋兩段式奇遇引導＋覺醒慶典信**：
  - 五科神話第 3 試煉全面改為「特色軌 AND 本科題數 ／ OR 純本科題數保底」（英文 90/140、自然 120/160、社會 120/160、數學 130/170、國語 200/240）。
  - 新增小屋神話悄悄話（模組 F）、獨立終身防重欄位 `state.mythicClueSentIds` 與星光線索信（附一鍵直達該科百寶圖鑑）、未解鎖神話卡 3 格視覺進度條，以及解鎖神話自動寄發「👑 神話甦醒紀念信」（0 通膨）。
- **家長中心＆小信箱溫柔升級＋柔和粉彩統一**：
  - 家長週報新增唯讀「✨ 探索與陪伴小記」卡片、派發小夥伴邀約新增 4 組「💞 親子陪伴小約定」、信箱領取謝禮新增「小夥伴的小小慶功話（含點擊式朗讀）」、進行中/可領謝禮狀態標籤；家長中心 21 處高飽和按鈕全面統一為三麗鷗柔和粉彩。
- **冒險地圖小夥伴今日探險建議**：`renderMap()` 新增柔和不強制的小夥伴探險氣泡（優先挑選未滿 3★ 且近 7 天較少玩的科目）。
- **局部 DOM 更新原則（v6.47.1 起永久生效）**：彈窗／頁面內子控制互動禁止重呼外層 `open*Modal()` 重建整份 `innerHTML`，須透過獨立局部容器（如 `#dojo-body-slot`）僅更新變動區，避免整頁水彩圖示閃爍。

- **v6.47.2 永久規則補充（iOS 小圖防閃）**：所有內嵌水彩小圖示（`renderStickerIconHtml` / `renderHeroEmblemHtml` / `renderPetEmblemHtml`）一律使用 `decoding="sync"`、禁掛 `loading="lazy" decoding="async"`；單字卡翻頁類微互動必須切到卡片專屬內層 slot（如 `#dojo-flashcard-slot`）。

## v6.47.3（2026-12-16）即時修復＋日常介面精修
- **連線題庫預載與防空白修復 (`game_party.js`)**：`openCoopLauncher`、`enterOnlineReadyRoom` 背景預載 `ensureAllSubjectBanksLoaded`，`startCoopGame` 與 `startOnlineMatch` 改為 `async` 並 `await` 題庫載入；修正連線「知識配對競速賽」牌面全空與「接力傳炸彈」房客端空白問題，並補上 `buildCoopPool` / `matchBoards` 兜底題庫與 `renderOnlineArena` `catch` 防護。
- **雙人／連線寵物選角修復 (`game_party.js`)**：`getPartySelectableAvatars()` 修正支援物件格式 `state.ownedMiniPets`（`{ petId: level }`），已擁有的萌寵小夥伴皆可正常選為出戰頭像。
- **小屋滿版＋共用房間功能條＋展示櫃 100% 上限 (`game_cottage.js`, `game_systems.js`, `styles.css`)**：`showModal` 新增 `fullScreen: true`（手機版 `100dvh`/`100vw` 含 iOS 安全區域）；解鎖第 2 間全房間解鎖滿版下午茶條，解鎖第 3 間全房間收斂為左右並排「下午茶｜星光許願」（每日各 1 次全小屋共用，隨房間主題切換名稱）；星光展示櫃滿等萌寵進度上限鎖定 `100%` 並拿掉 `/ 6`。
- **成語小助手情境收合 (`game_study.js`)**：8 張寫作情境卡預設收合為 1 條局部展開列，讓「布丁狗今天推薦的成語」直接露在首屏。
- **每日＆每週委託、戰鬥萌寵應援、記憶小鬧鐘 (`game_cottage.js`, `game_core.js`, `game_study.js`)**：銀寶箱灰字精簡單行不換行；每週委託全區水彩化並將 `淨化` 改為 `重溫`；移除戰鬥萌寵應援名字前多餘原生 emoji；記憶小鬧鐘暖身答題選項改為 `2×2` 網格並水彩化等級／唸題圖示。
