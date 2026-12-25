# 🍮 布丁狗＆帕恰狗的知識大冒險｜專案核心大腦（PROJECT_BRAIN）

> **目前上線版本**：`v6.50.39`（`APP_CACHE = "sanrio-rpg-app-v6-50-39"`、`?v=6.50.39`）
> **適用範圍**：台灣 108 課綱國小 1～6 年級全科（國語、數學、自然、社會、英語）非營利 PWA 學習遊戲（康軒版主軸；英語採 *Let's Go*，G1–G2 輔以 *Oxford Phonics World*，G4–G6 雙層融入 *My Next Grammar 1–3*）。
> **SSOT 文件分工（按需載入，勿一次全塞）**：
>
> * `PROJECT_BRAIN.md`（本檔）：核心鐵律、名詞規範、近 5 版狀態、待辦藍圖（**每次開新對話必附**）。
> * `GAME_RULES_AND_ECONOMY.yaml`：全站獎勵公式、倍率、機率、上限與戰鬥數值唯一來源（**改數值／任務／平衡時加附**）。
> * `TECH_MAP.yaml`：函式索引、跨檔呼叫圖、高耦合 DOM 錨點（`python3 tools/generate_tech_map.py` 自動更新；**改程式架構／共用 DOM 時加附**）。
> * `CHANGELOG_ARCHIVE.md`：`v6.50.34` 及更早歷史歸檔（**日常開發免載入**）。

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
* **英文音檔索引＆發布包保護**：補錄 MP3 時**必須讀取既有 `assets/audio/en/index.json` 做增量合併，嚴禁整份覆蓋**（`v6.49.2` 基準 2,072 鍵／2,049 支 MP3；G4–G6 *MNG 1–3* 本波新增 252 句不重複 `ttsWord` 待增量補錄，掃描時須展開 `{{CIN_EN}}` → `Cinnamoroll` 與 `Momo`）；覆蓋既有圖片必補或遞增 `?v=`；**日常發布預設直接出增量更新包（Patch ZIP）**。
* **武器、英雄鍵值與日期**：英雄代碼固定 `purin` / `pochacco` / `cinnamon`，僅 `default` 原始造型允許手拿武器，主題造型自動降級浮游；本地跨日重置**一律呼叫 `getTodayStr()`**（嚴禁不存在的 `getTodayDateStr()`）。

### 4. UI、語音與效能鐵律

* **暖奶油粉彩高對比色票**：底面 `#FFFDF9` 配淺柔框線（`#F0D2DC`/`#EEDAB8`/`#C5DFEE`）與深墨／深可可字；按鈕／分頁／膠囊採柔和馬卡龍色配深字（柔粉 `#FAD9E6→#F6C4D8`/`#6E1F3F`、奶油黃 `#FFF0C8→#FFE1A0`/`#7A4A0A`、薄荷 `#D6F0E4`/`#1E5D46`、粉藍 `#D7EFFA`/`#1A5478`、薰衣草 `#E2E4FA`/`#373982`）。**嚴禁**使用高飽和 Tailwind `bg-*-500/600/700` 配白字（極小未讀紅點、細進度條、危急倒數、不可逆危險確認鈕除外）。
* **預編譯 Tailwind 防雷**：`styles.css` 不支援 `bg-[#FFFDF9]/92`、`bg-white/96` 或 `z-25/35` 等非標準類別；半透明請用 inline `rgba(...)`，層級用標準 `z-10..50` 或 inline `z-index`。
* **彈窗清理與防捲動穿透**：所有彈窗關閉必走 `closeModal()` 與 `stopAllTtsAndAudio()`，釋放散步／遊戲計時器、Firebase 連線與語音；主彈窗與獨立疊窗必呼叫 `syncOverlayScrollLock()`；內部捲軸加 `overscroll-behavior: contain`。
* **嚴格點擊式 TTS（禁自動播放）**：任何彈窗或頁面開啟時禁止自動朗讀，全面限按鈕點擊觸發；慢速 MP3 鎖定 `defaultPlaybackRate` 與 `onplaying` 防 iOS 重置。
* **局部 DOM 更新＋iOS 防閃**：彈窗／頁面內微互動（翻卡、篩選、換頁、數值更新）**禁止重呼外層 `open*Modal()` 重建整份 `innerHTML`**，必切專屬局部容器；所有內嵌水彩小圖示（`renderStickerIconHtml` / `renderHeroEmblemHtml` / `renderPetEmblemHtml`）一律使用 `decoding="sync"`、禁掛 `loading="lazy" decoding="async"`；Canvas 拍立得／展示櫃底部文字須經 `drawPolaroidCaptionLeftAsync()` 轉繪水彩小圖（禁直畫原生 OS Emoji）。
* **版面與字體治理**：戰鬥（`#battle-main-grid`）全裝置維持單欄方案 A，選項統一 2×2；採 `--device-scale × --read-scale × --local-scale` 雙層響應式字體，調字級直接改基準值不另掛倍率；非閱讀視覺彈窗加 `hideFontBtn: true` 隱藏無用 `A+`；題庫模式進場前必先 `await ensureSubjectBankLoaded()` / `ensureAllSubjectBanksLoaded()`。
* **已定案視覺基準（勿任意回退）**：
  * 首頁底部為零增高並排雙卡（左「今日導覽」藏 `#home-daily-cta` 改紅點＋暖粉框；右「下一套造型」直顯完整 6 字服裝名＋進度條＋`差 N ★`）；「換舞台」收為舞台右上角微透小圓鈕（`w-7 h-7 bg-white/65`）。
  * 戰鬥舞台採方案 B（`h-40 sm:h-52`）；`openBattleView()` 必與 `index.html` 同步站位（隊長 `86/144px`、左下 `64/98px` 掛 `anim-partner-idle`、左後 `62/92px` 大耳狗掛 `anim-cloud-float`／帕恰狗掛 `anim-partner-idle`，答對歡呼後自動接回原待機動畫）。
  * 小屋掛畫（即時 DOM 與 `drawCottageWallArtOnCanvas()`）統一維持 `object-cover` 滿版居中＋圓角奶油黃框＋白色畫紙底。

## 二、關卡、題庫與工具書架構摘要

* **方案 A 關卡解鎖（每科 9 關・全站 270 關・135★）**：
  * `1–3 關`：上學期核心（第 3 關守關小魔王）；`4–6 關`：下學期核心（通 3 關解鎖，可超前預習）。
  * `第 7 關`：純 1–3 關綜合（**通 3 關即提前解鎖**）；`第 8 關`：純 4–6 關綜合（通 4–6 關解鎖）；`第 9 關`：全冊最終大魔王（固定命名 `[科目名]大魔王`）。
* **G1–G6 題庫現況（共 `11,051` 題，含 G4–G6 *MNG 1–3* +252 題）**：
  * 原創三麗鷗世界觀改寫、零重複、零禁詞、無題號前綴；國語閱讀補 `〈課文名稱〉`、數學缺圖改純文字情境、英語聽音挖空必保留；交付前驗 `ans` 索引與跳脫字元。
  * **G4–G6 英文文法升級完工**（採向下相容選填欄位 `mngRef` / `grammarTag` / `vocabFocus`；`lessons.E1–E6` 補 `mngLessons` 並擴充 `grammarBugs` 至每關 4 題／共 24 題）：
    * `banks/g4/en.js`（*Let's Go 4* × *MNG 1*）：380 → **464 題**（+84 題，22 課全覆蓋，34 題罐頭提示清零）。
    * `banks/g5/en.js`（*Let's Go 5* × *MNG 2*）：377 → **461 題**（+84 題，22 課全覆蓋，45 題罐頭提示清零）。
    * `banks/g6/en.js`（*Let's Go 6* × *MNG 3*）：380 → **464 題**（+84 題，22 課全覆蓋，38 題罐頭提示清零）。
* **工具書與六冊星光圖書館（已全數上線）**：
  * 國語生字／部首 `4,335` 字、多音字 `273` 字（FNV-1a 日期雜湊每日一字）、離線成語 `1,675` 句（8×31 寫作情境）；英語單字圖鑑 `935+` 詞條。
  * 6 冊星光圖書館（各冊皆含點圖放大燈箱與零懲罰互動小遊戲）：台灣在地美食（42）、傳統文化服飾（30）、四季花草植物（30）、台灣野生動物（30）、星空宇宙氣象（30）、台灣地標交通（30）。
  * *所有獎勵公式、無限塔／百寶／寵物／遊樂場數值均收斂於 `GAME_RULES_AND_ECONOMY.yaml`，本檔不重複羅列。*

## 三、近期版本里程碑（嚴格由新到舊，僅保留近 5 版）

> `v6.50.34` 及更早版本已全數歸檔至 `CHANGELOG_ARCHIVE.md`。

### `v6.50.39`（2026-12-24）G6 英文 × MNG 3 升級＋小屋掛畫還原 `object-cover`

* `banks/g6/en.js` 融入 *My Next Grammar 3*（380 → 464 題，+84 題、+12 練功房 `grammarBugs`），MNG 3 全 22 課 100% 覆蓋；修正 16 處標點／禁詞瑕疵並升級 38 題罐頭提示。
* 小屋即時掛畫與 `drawCottageWallArtOnCanvas()` 同步還原為統一 `object-cover` 滿版居中，保留奶油黃圓角框、純白畫紙底與拍立得底部水彩稱號圖示。

### `v6.50.38`（2026-12-24）G5 英文 × MNG 2 升級＋戰鬥左下呼吸動畫＋拍立得底部水彩化

* `banks/g5/en.js` 融入 *My Next Grammar 2*（377 → 461 題，+84 題、+12 `grammarBugs`），MNG 2 全 22 課 100% 覆蓋；修正 17 處標點／禁詞瑕疵並升級 45 題罐頭提示。
* `styles.css`／`game_core.js` 新增錯拍呼吸動畫 `anim-partner-idle` 套用至左下同伴與地面後排同伴，並修正答對歡呼後自動接回原待機動畫，微調 3px 避開棒棒糖法杖。
* `game_cottage.js` 新增 `drawPolaroidCaptionLeftAsync()` 並補 `🌃` → `icon_cot_moon.webp`，拍立得／展示櫃底部稱號全面水彩化。（當時掛畫改 1:1 留白，後於 `v6.50.39` 還原為 `object-cover`。）

### `v6.50.37`（2026-12-24）G4 英文 × MNG 1 升級

* `banks/g4/en.js` 融入 *My Next Grammar 1*（380 → 464 題，+84 題、+12 `grammarBugs`），MNG 1 全 22 課 100% 覆蓋；修正多處錯字、主詞／語音不一致與禁詞瑕疵，升級 34 題罐頭提示。

### `v6.50.36`（2026-12-24）戰鬥隊友放大（方案 B）＋每日一字修復＋拍立得掛畫 1:1 還原

* 戰鬥舞台微增高至 `h-40 sm:h-52`，同步放大隊長 `86/144px`、左下同伴 `66/100px`、左後同伴 `62/92px`。
* 全站修正 5 處誤寫 `getTodayDateStr()` 為 `getTodayStr()`；小字典每日一字與每日成語改採 `YYYY-MM-DD` FNV-1a 雜湊種子，且「換一個／換一句」防連續重複。
* 新增 `drawCottageWallArtOnCanvas()` 統一拍立得與展示櫃掛畫圓角黃框、純白畫紙底與比例繪製。

### `v6.50.35`（2026-12-24）修正戰鬥站位覆寫＋有效主線星數誤算＋首頁左卡防截斷

* 修正 `game_core.js` 的 `openBattleView()` 覆寫站位導致三犬擠在一起的問題，同步校正 `index.html` 初始類別。
* 修正 `game_systems.js` 的 `computeEffectiveHonorStars()`，未載入模組化題庫（`questions.length === 0`）時維持預設 `40` 題，避免剛登入誤暴衝星數。
* 修正 `renderHUD()` 對主頁並排左卡副標的覆寫與 `#home-daily-cta` 隱藏鎖定，有待領獎勵時切換暖粉強調框。

## 四、待執行藍圖（僅保留未開發／進行中項目）

## 四、待執行藍圖（僅保留未開發／進行中項目）

1. **[P1・待補音] G4–G6 英文新增 252 句 `ttsWord` 外部 MP3 增量補錄**：
   * 涵蓋 G4（85 句／4 句含 `{{CIN_EN}}`）、G5（83 句／5 句含 `{{CIN_EN}}`）、G6（84 句／6 句含 `{{CIN_EN}}`）；回家後觸發 GitHub Actions `gen_audio.yml`（或本機 `edge-tts` 腳本）對 `assets/audio/en/index.json` 做增量合併（展開 `Cinnamoroll`／`Momo` 後最多 267 支 MP3）。
2. **[P1・待清] 3 處技術小細節清理（可併入下一版小快修）**：
   * `game_systems.js` 第 6757 行 `"sanrio-rpg-banks-v2"` → `"sanrio-rpg-banks-v6"`；`index.html` 第 529 行 `z-25` → 標準 `z-20`/`z-30`；`game_study.js` 第 8246 行 `bg-white/92` → 標準透明度或 inline `rgba(...)`。
3. **[P2・校對] `GAME_RULES_AND_ECONOMY.yaml` 數值對齊**：
   * 確認已納入 `v6.50.12–v6.50.27` 新規則（暖蛋分流、雙／三寵連攜疊加、下午茶結算時機、流星許願保底、裏塔 51F+）與英文趣味遊樂場 5 款遊戲獎勵數值。
4. **[P3・隨修] 中低頻舊頁外觀與實機回饋微調**：
   * 進入穩定遊玩觀察期，依實際遊玩遇到的零星細節隨手微調，暫不另開新大功能專版。