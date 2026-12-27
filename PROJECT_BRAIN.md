# 🍮 布丁狗＆帕恰狗的知識大冒險｜專案核心大腦（PROJECT_BRAIN）

> **目前上線版本**：`v6.50.45`（`APP_CACHE = "sanrio-rpg-app-v6-50-45"`、`?v=6.50.45`；GAS 後端同步 `v6.50.45`）
> **適用範圍**：台灣 108 課綱國小 1～6 年級全科（國語、數學、自然、社會、英語）非營利 PWA 學習遊戲（康軒版主軸；英語採 *Let's Go*，G1–G2 輔以 *Oxford Phonics World*，G4–G6 雙層融入 *My Next Grammar 1–3*）。
> **SSOT 文件分工（按需載入，勿一次全塞）**：
>
> * `PROJECT_BRAIN.md`（本檔）：核心鐵律、名詞規範、近 5 版狀態、待辦藍圖（**每次開新對話必附**）。
> * `GAME_RULES_AND_ECONOMY.yaml`：全站獎勵公式、倍率、機率、上限與戰鬥數值唯一來源（**改數值／任務／平衡時加附**）。
> * `TECH_MAP.yaml`：函式索引、跨檔呼叫圖、高耦合 DOM 錨點（`python3 tools/generate_tech_map.py` 自動更新；**改程式架構／共用 DOM 時加附**）。
> * `CHANGELOG_ARCHIVE.md`：`v6.50.40` 及更早歷史歸檔（**日常開發免載入**）。

## 一、不可違反的核心鐵律（置頂紅線）

### 1. 教育與情感定位

* **陪伴、樹洞、自主與去考試化**：讓孩子在小夥伴陪伴下慢慢成長、累了可回小樹洞。**嚴禁**出現「考前、測驗、段考、結業、成績單、無壓力」等壓迫或空泛字眼，統一改用「第一篇／第二篇、假期挑戰、自主練功、溫故知新、守關小魔王、寒假擋路怪、暑假快來獸」。
* **低年級不超綱**：G1–G2 自然與社會嚴守 108 課綱「生活課程」範圍，字句簡短、語音友善，不超齡至中年級專有名詞。
* **跨年級無降級感**：英語「汪汪星光特訓門」連至低年級練功房時，標題**嚴禁出現年級別**，且僅注入 `_dojoGradeStageCache`，絕不覆蓋主線 `CLOUD_GRADE` 的 `STAGES`。
* **溫馨結尾原則**：創作與探索類小遊戲（手作、明信片、圖鑑）結尾須有溫暖情感回饋（郵戳、回信、夥伴反應），不可播完特效即草草結束。

### 2. 防暴雷與兒童友善名詞（SSOT）

* **大耳狗零暴雷防線**：未解鎖隱藏彩蛋前，所有關卡、題目、對話、提示、解析與圖鑑一律使用佔位符 `{{CIN_ZH}}`（雲朵好友）與 `{{CIN_EN}}`（Momo），絕不寫死角色名。
* **多音字統一**：全站介面、題庫與字典一律稱「**多音字**」（嚴禁「破音字」；底層保留舊存檔 `"破音字"` 鍵值相容）。
* **寵物暱稱與中文分級**：顯示寵物名稱必呼 `getMiniPetDisplayName(pet)`；稀有度標籤統一中文化（`暖心／閃耀／夢幻／特別／紀念`，清除 `R/SR/SSR`）。
* **20 項兒童友善名詞規範（除英語題目外，介面零英文縮寫、一概念一稱呼）**：

| 禁用／舊混用詞 | 緊湊簡稱（膠囊／鈕） | 一般主稱（標題／總覽） |
| :--- | :--- | :--- |
| `EXP` / `Lv.` / `HP` | 經驗 / N 級 / 體力 | 冒險經驗 / 等級 N / 怪物體力 |
| 傷害／增傷 / `Combo`／連擊 | 攻 / 連對 | 攻擊力 / 連續答對 |
| 必殺／大招 / 爆擊（移除） | 大絕招 / — | 小夥伴大絕招 / 學科攻擊加成 |
| `50/50`／削錯 / 免費提示 | 刪錯 / 小提示 | 刪錯小剪刀 / 小精靈提示 |
| `Boss` / `PK` / 保底 | 大魔王 / 對戰 / 必中 | 關卡大魔王 / 雙人對戰 / 集滿必得 |
| 詞條 / 滿星額度 / 護盾 | 字卡 / 滿星次數 / 護盾 | 稱號字卡 / 今日滿星次數 / 愛心護盾 |
| 門票 / 印章 / 星星 / 友誼 / 孵蛋 | 門票 / 印章 / ⭐ / 友誼 / 孵蛋 | 挑戰門票 / 環島印章 / 星星 / 星光友誼 / 孵蛋進度 |

### 3. 工程、防洗獎、存檔與發布 SOP 鐵律

* **結算防重領雙鎖**：所有發獎結算彈窗強制 `lockClose: true`（藏 `✕`、禁點背景關），且所有結算函式入口必加一次性旗標 `if (!battle || battle.finished) return; battle.finished = true;`。
* **純原生免編譯與嚴格 `<script>` 載入順序（11 支，不可調換）**：
  `1. banks/tts_pronounce_fix.js` → `2. game_data.js` → `3. game_core.js` → `4. game_cottage.js` → `5. game_secret_base.js` → `6. game_party.js` → `7. game_study.js` → `8. game_library.js` → `9. game_systems.js` → `10. english_arcade.js` → `11. game_en_playground.js`。
* **標準 4 步驟發布 SOP（每次改版必跑）**：
  1. 改完程式並通過 `node --check` 語法檢查。
  2. 同步三點版號：`game_systems.js`（`APP_VERSION`）、`sw.js`（`APP_CACHE` 與預快取 `?v=`）、`index.html`（`?v=`）——**絕不更動 `ASSET_CACHE = "sanrio-rpg-assets-v1"`、`BANK_CACHE = "sanrio-rpg-banks-v6"`、`CLOUD_CFG_KEY = "sanrio_rpg_cloud_cfg_G4"`**。
  3. 執行 `python3 tools/generate_tech_map.py` 更新 `TECH_MAP.yaml`。
  4. 若有改動數值／上限／規則，同步更新 `GAME_RULES_AND_ECONOMY.yaml`；若為新版本，於 `PROJECT_BRAIN.md` 頂部更新里程碑（維持僅留近 5 版，更舊移入 `CHANGELOG_ARCHIVE.md`）。
* **存檔與星等保護**：`stageBestStars` 永久鎖定最高星等；有效主線星計算（`computeEffectiveHonorStars()`）在模組化題庫尚未載入（`questions.length === 0`）時必維持預設 `40` 題，防剛登入誤暴衝星數；關卡代碼（`M1–M9`/`S1–S9`/`N1–N9`/`H1–H9`/`E1–E9`）永不更名；`state` 新增欄位必帶防禦預設值；雲端存檔採 `LZ1:` 無損壓縮守在 48K 字內且向下相容舊明文 JSON。
* **英文音檔索引＆發布包保護**：補錄 MP3 時**必須讀取既有 `assets/audio/en/index.json` 做增量合併，嚴禁整份覆蓋**（`v6.49.2` 基準 2,072 鍵／2,049 支 MP3；G4–G6 *MNG 1–3* 新增 252 句不重複 `ttsWord` 含 15 句展開 `{{CIN_EN}}` → `Cinnamoroll`/`Momo`，已於 2026-12-26 完成增量補錄）；覆蓋既有圖片必補或遞增 `?v=`；**日常發布預設直接出增量更新包（Patch ZIP）**。
* **武器、英雄鍵值與日期**：英雄代碼固定 `purin` / `pochacco` / `cinnamon`，僅 `default` 原始造型允許手拿武器，主題造型自動降級浮游；本地跨日重置**一律呼叫 `getTodayStr()`**（嚴禁不存在的 `getTodayDateStr()`）。

### 4. UI、語音與效能鐵律

* **暖奶油粉彩高對比色票**：底面 `#FFFDF9` 配淺柔框線（`#F0D2DC`/`#EEDAB8`/`#C5DFEE`）與深墨／深可可字；按鈕／分頁／膠囊採柔和馬卡龍色配深字（柔粉 `#FAD9E6→#F6C4D8`/`#6E1F3F`、奶油黃 `#FFF0C8→#FFE1A0`/`#7A4A0A`、薄荷 `#D6F0E4`/`#1E5D46`、粉藍 `#D7EFFA`/`#1A5478`、薰衣草 `#E2E4FA`/`#373982`）。**嚴禁**使用高飽和 Tailwind `bg-*-500/600/700` 配白字（極小未讀紅點、細進度條、危急倒數、不可逆危險確認鈕除外）。
* **預編譯 Tailwind 防雷**：`styles.css` 不支援 `bg-[#FFFDF9]/92`、`bg-white/96` 或 `z-25/35` 等非標準類別；半透明請用 inline `rgba(...)`，層級用標準 `z-10..50` 或 inline `z-index`。
* **彈窗清理與防捲動穿透**：所有彈窗關閉必走 `closeModal()` 與 `stopAllTtsAndAudio()`，釋放散步／遊戲計時器、Firebase 連線與語音；主彈窗與獨立疊窗必呼叫 `syncOverlayScrollLock()`；內部捲軸加 `overscroll-behavior: contain`。
* **嚴格點擊式 TTS（禁自動播放）**：任何彈窗或頁面開啟時禁止自動朗讀，全面限按鈕點擊觸發；慢速 MP3 鎖定 `defaultPlaybackRate` 與 `onplaying` 防 iOS 重置。
* **局部 DOM 更新＋iOS 防閃**：彈窗／頁面內微互動（翻卡、篩選、換頁、數值更新）**禁止重呼外層 `open*Modal()` 重建整份 `innerHTML`**，必切專屬局部容器；所有內嵌水彩小圖示（`renderStickerIconHtml` / `renderHeroEmblemHtml` / `renderPetEmblemHtml`）一律使用 `decoding="sync"`、禁掛 `loading="lazy" decoding="async"`；Canvas 拍立得／秘密基地拍立得／展示櫃底部文字皆須經 `drawPolaroidCaptionLeftAsync()` 轉繪水彩小圖（禁直畫原生 OS Emoji）；`_replaceWatercolorSeg()` 同步支援三犬中英文名（`帕恰狗|Pochacco`、`布丁狗|Pompompurin`、`大耳狗|Cinnamoroll`）。
* **版面與字體治理**：戰鬥（`#battle-main-grid`）全裝置維持單欄方案 A，選項統一 2×2；採 `--device-scale × --read-scale × --local-scale` 雙層響應式字體，調字級直接改基準值不另掛倍率；非閱讀視覺彈窗加 `hideFontBtn: true` 隱藏無用 `A+`；題庫模式進場前必先 `await ensureSubjectBankLoaded()` / `ensureAllSubjectBanksLoaded()`。
* **已定案視覺與互動基準（勿任意回退）**：
  * 首頁底部為零增高並排雙卡（左「今日導覽」藏 `#home-daily-cta` 改紅點＋暖粉框；右「下一套造型」直顯完整 6 字服裝名＋進度條＋`差 N ★`）；「換舞台」收為舞台右上角微透小圓鈕（`w-7 h-7 bg-white/65`），且 `#home-hero-stage-bg` 與 `#battle-arena-grid` 須保持 `z-0` ＋ `isolation:isolate`（內部浮鈕／氣泡 inline `z-index:25`），防止捲動穿透頂部 `z-30` 固定列。
  * 戰鬥舞台採方案 B（`h-40 sm:h-52`）；`openBattleView()` 必與 `index.html` 同步站位（隊長 `86/144px`、左下 `64/98px` 掛 `anim-partner-idle`、左後 `62/92px` 大耳狗掛 `anim-cloud-float`／帕恰狗掛 `anim-partner-idle`，答對歡呼後自動接回原待機動畫）。
  * 小屋掛畫（即時 DOM 與 `drawCottageWallArtOnCanvas()`）統一維持 `object-cover` 滿版居中＋圓角奶油黃框＋白色畫紙底。
  * 寵物屋維持「僅陪伴生效」三層提醒（標題膠囊 `陪伴 X/Y・僅陪伴生效`、休息中卡片柔灰褐 `#7E6F5E`＋`休息中・`、寵物護照狀態膠囊）與技能防截斷。
  * 英文練功房「汪汪文法小教室」採**方案 1**（柔粉底誤說 ➜ 薄荷綠底正解示範、無刪除線、`✏️ 換你試試：` 同規則練習＋選項洗牌）；三座跨年級特訓門標題直顯主題館名防截斷。
  * 秘密基地「英文接龍火車」採**方案 A** 退場（完成橫幅內嵌 `✓ 聽完了` 鈕＋點擊單字卡可重設的 15 秒閒置自動回待機）。
  * AI 互動雙批定案（全採純點擊觸發、四項 `BLOCK_LOW_AND_ABOVE` 安全鎖、大耳狗零暴雷、本機計數／書架 0 字元進雲端、離線自動降級）：秘密基地「主題貼紙點菜小劇場」（8 顆水彩貼紙、每日 3 次）、記憶小鬧鐘「易錯避雷小抄」（≥3 題啟動、每日 5 次＋雙層快取）、星光圖書館「魔法繪本工坊」（全屏上圖下文、扇形三圖封面＋頁 1–3、同行夥伴自由選、每日 3 本、本機小書架珍藏 5 本）。

## 二、關卡、題庫與工具書架構摘要

* **方案 A 關卡解鎖（每科 9 關・全站 270 關・135★）**：
  * `1–3 關`：上學期核心（第 3 關守關小魔王）；`4–6 關`：下學期核心（通 3 關解鎖，可超前預習）。
  * `第 7 關`：純 1–3 關綜合（**通 3 關即提前解鎖**）；`第 8 關`：純 4–6 關綜合（通 4–6 關解鎖）；`第 9 關`：全冊最終大魔王（固定命名 `[科目名]大魔王`）。
* **G1–G6 題庫現況（共 `11,051` 題，含 G4–G6 *MNG 1–3* +252 題）**：
  * 原創三麗鷗世界觀改寫、零重複、零禁詞、無題號前綴；國語閱讀補 `〈課文名稱〉`、數學缺圖改純文字情境、英語聽音挖空必保留；交付前驗 `ans` 索引與跳脫字元。
  * **第二波課綱校準（Wave 2）已完成**：涵蓋 G4–G6 數學、G1–G6 社會與自然共 16 檔對齊康軒 115／114 課綱。
  * **G4–G6 英文文法升級與補音全數完工**（採向下相容選填欄位 `mngRef` / `grammarTag` / `vocabFocus`；`lessons.E1–E6` 補 `mngLessons` 並擴充同規則 `grammarBugs` 至每關 4 題／共 24 題；252 句新增 `ttsWord` 外部 MP3 已增量補錄完成）：
    * `banks/g4/en.js`（*Let's Go 4* × *MNG 1*）：380 → **464 題**（+84 題，22 課全覆蓋，34 題罐頭提示清零）。
    * `banks/g5/en.js`（*Let's Go 5* × *MNG 2*）：377 → **461 題**（+84 題，22 課全覆蓋，45 題罐頭提示清零）。
    * `banks/g6/en.js`（*Let's Go 6* × *MNG 3*）：380 → **464 題**（+84 題，22 課全覆蓋，38 題罐頭提示清零）。
* **工具書與六冊星光圖書館（已全數上線）**：
  * 國語生字／部首 `4,335` 字、多音字 `273` 字（FNV-1a 日期雜湊每日一字）、離線成語 `1,675` 句（8×31 寫作情境）；英語單字圖鑑 `935+` 詞條。
  * 6 冊星光圖書館（各冊皆含點圖放大燈箱與零懲罰互動小遊戲，大廳置頂「✨ 魔法繪本工坊」可跨冊挑 1–3 張已點亮圖鑑編 3 頁迷你繪本並珍藏至本機 5 本睡前小書架）：台灣在地美食（42）、傳統文化服飾（30）、四季花草植物（30）、台灣野生動物（30）、星空宇宙氣象（30）、台灣地標交通（30）。
  * 英文趣味遊樂場（`game_en_playground.js`）5 款低星高友誼互動遊戲已全數上線：甜點屋英文點餐大作戰、句子魔法積木、猜猜我是誰、誰是臥底、接龍火車。
  * *所有獎勵公式、無限塔／百寶／寵物／遊樂場數值均收斂於 `GAME_RULES_AND_ECONOMY.yaml`，本檔不重複羅列。*

## 三、近期版本里程碑（嚴格由新到舊，僅保留近 5 版）

> `v6.50.40` 及更早版本已全數歸檔至 `CHANGELOG_ARCHIVE.md`。

### `v6.50.45`（2026-12-27）星光圖書館「魔法繪本工坊（3 頁迷你繪本）」＋GAS `libraryStorybook`

* `game_library.js` 於星光圖書館大廳置頂新增 **`✨ 魔法繪本工坊`**（`openLibraryStorybookModal`）：同行夥伴可自由挑選英雄與所有已領養小屋寵物（帶自訂暱稱、嚴守大耳狗零暴雷），跨 6 冊挑選 1～3 張已點亮圖鑑（附 `🎲 隨機挑 3 張`、未點亮剪影引導收集、0 張點亮自動贈 3 張體驗卡、底部 `sticky` 3 格書籤托盤）。
* 閱讀器採手機全屏（`fullScreen: true`）＋**扇形三圖封面（第 0 頁）**＋**上圖下文 3 頁翻書**（支援左右滑動、`A+` 字級放大、純點擊式中文／第 3 頁生活英文朗讀與慢速聽、`✨ 蓋完成章` 禮花、本機 `localStorage` 最多珍藏 5 本睡前小書架）；維持 0 星星防通膨、每日 3 本上限，離線／滿額自動切溫馨故事版，全流程於 `#lib-storybook-root` 局部更新零閃爍。
* GAS 後端（`Code.gs` `v6.50.45`）新增 `action: "libraryStorybook"`（`callGeminiForLibraryStorybook`＋`testLibraryStorybook`），掛載四項兒童安全鎖與依年級分流繪本語氣。

### `v6.50.44`（2026-12-26）第一批 AI 互動（點菜小劇場＋易錯避雷小抄）＋GAS 成語快取碰撞根治

* **秘密基地「主題貼紙點菜小劇場」**（`game_secret_base.js` ＋ GAS `secretBaseSkit`）：8 顆水彩主題貼紙（零打字風險、每日 3 次本機計數），帶入場上 3 位夥伴與自訂暱稱現場演 3 句短劇（含生活英文點擊發音），離線或滿額自動無縫降級播放原 89 齣經典小劇場。
* **記憶小鬧鐘「易錯避雷小抄」**（`game_study.js` ＋ GAS `wrongBankCoach`）：錯題列表 ≥3 題啟動，優先聚焦 `failCnt >= 2` 重點題（最多 8 題），依科目派專屬小夥伴整理 2～3 張白話口訣與 `✕ 誤區 ➜ ✓ 正確寫法` 對照卡（點擊朗讀、每日 5 次上限、本機＋GAS 30 分鐘雙層快取、局部更新 `#ma-ai-coach-slot`）。
* **GAS 後端 `v6.50.44` 修復與加固**（`Code.gs`）：根治 `callGeminiForIdioms` 單參數 `base64EncodeWebSafe` 將中文字壓成 `?` 導致同字數中文撞快取的 P0 問題，改採 `UTF-8 SHA-256`＋升版前綴 `idiom_v2_`（空結果不寫入快取、放寬推薦 3–5 句與 `maxOutputTokens: 1024` 提升白名單命中率）；加固 `callGeminiWithFallback_`（納管 `code >= 500` 與非 JSON 重試）、補齊小屋聊天全部 8 隻寵物人設與雲端存檔 49,500 字元單格上限防呆。

### `v6.50.43`（2026-12-26）修復主頁下滑「換舞台」鈕穿透頂部列＋隔離舞台圖層上下文

* `index.html` 的 `#home-hero-stage-bg` 與 `#battle-arena-grid` 補上 `z-0` 與 inline `isolation:isolate; z-index:0;`，鎖定獨立堆疊上下文；`#btn-open-stage-picker` 與 `#home-pet-bubble` 由 `z-30` 改為 inline `z-index:25;`，徹底防止主頁下滑時浮壓於 `sticky top-0 z-30` 頂部固定列上方。

### `v6.50.42`（2026-12-26）秘密基地英文接龍火車方案 A 退場＋拍立得底部水彩化

* `game_secret_base.js` 修正英文接龍火車跑完卡在 `"train"` 狀態無法回待機散步與還原家具的問題：完成橫幅精簡並內嵌薄荷粉彩 **`✓ 聽完了`** 鈕（點擊立刻 `resumeCozySecretBase()`），同時新增可延長的 **15 秒閒置計時器**（每次點單字卡聽發音自動重新倒數，活動切換或關窗時由 `stopSecretBaseActivities()` 清除）。
* `captureSecretBasePolaroid()` 升級為 `async` 並串接 `drawPolaroidCaptionLeftAsync()`，秘密基地拍立得底部稱號同步轉繪水彩小圖（零原生 Emoji）。

### `v6.50.41`（2026-12-26）英文練功房方案 1 改錯升級＋選項洗牌＋全水彩化＋三狗英文名徽章

* `game_study.js`「汪汪文法小教室」升級為**方案 1**：誤說改柔粉底框（移除紅字刪除線防遮拼字）同行接上薄荷綠底 `✅ 正確說法`（`bg.right` 具防呆隱藏），下方改 `✏️ 換你試試：` 並為 **`grammarBugs` 與 `warmup` 選項加入前端洗牌**；全練功房 21 處動態 `textContent` 全面改走 `_dojoWc()` 清零原生 Emoji（`⏹️`→`■`）。
* 三座跨年級特訓門標題去掉「英文練功房｜」前綴防手機截斷，修正選中特訓門副標對比度（`text-indigo-100`→`text-[#3B4B96]`），底部遊樂場宣傳卡更新為 5 款互動遊戲文案並改 `decoding="sync"`。
* `game_core.js` 的 `_replaceWatercolorSeg()` 擴充同時匹配中英文三犬名（`帕恰狗|Pochacco`、`布丁狗|Pompompurin`、`大耳狗|Cinnamoroll`）；同步對齊 `banks/g4–g6/en.js` 全部 30 題跳規則 MNG `grammarBugs` 為 100% 同規則對應（2026-12-26 已於 GitHub 增量補齊 G4–G6 新增 252 句外部英文 MP3）。

## 四、待執行藍圖（僅保留未開發／進行中項目）

1. **[P1・本機例行] 同步 `TECH_MAP.yaml` 自動索引**：
   * 本機覆蓋完三份 SSOT 文件後執行 `node --check` 與 `python3 tools/generate_tech_map.py`，讓函式行號索引對齊 `v6.50.45`。
2. **[P2・第三批 AI 候選（按需評估）]**：
   * 答錯解析「換個生活比喻講給我聽」（戰鬥／記憶小鬧鐘隨選 1 鍵、針對誤選選項 60 字內生活比喻、`SHA-256` 24 小時快取）。
   * 國語小助手「造句小教練」（語音輸入主力包容同音錯字＋可選拍紙本抓錯別字，溫柔回饋不打分）。
3. **[P2・輕量技術債・隨改順清]**（不急著專開一版，下次改版順手清）：
   * 將 18 處殘留小圖示 `loading="lazy" decoding="async"`（`game_study.js` 15 處含 `zhWcImg`、`game_systems.js` 3 處）改為 `decoding="sync"` 貫徹 iOS 防閃鐵律。
   * 將 8 處任意色碼半透明類別（`game_core.js` 3、`game_cottage.js` 3、`game_study.js` 1、`game_systems.js` 1，如 `bg-[#FFFDF9]/95`）改為 inline `rgba(...)`，強化純離線 PWA 穩定度。
   * 潤飾 `index.html` `<meta property="og:description">` 內的「AI 考卷副本館」為「AI 專屬副本館」。
4. **[P3・實玩觀察期] 依實機回饋微調**：
   * 1–6 年級題庫、Wave 2 課綱校準、G4–G6 *MNG 1–3* 文法與外部 MP3、六冊圖書館＋魔法繪本工坊、秘密基地點菜小劇場、記憶小鬧鐘避雷小抄與英文遊樂場 5 款遊戲皆已就位；優先讓孩子實玩收集回饋再決定是否啟動第三批。
