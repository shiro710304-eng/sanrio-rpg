// ====== v6.50.1: SANRIO ENGLISH FUN PLAYGROUND (英文趣味遊樂場｜字級與兒童口語微調) ======
// Positioning: Low-Star, High-Friendship ("陪小夥伴一起玩") interactive English games.
// v6.46.3: Near-fullscreen gameMode/focusBackdrop, dynamic procedural Bakery Order Generator (12 items x multi-template),
//          fixed Bakery bounce centering & cream pill backdrop & 1-screen solved CTA,
//          60-sentence 4/5/6-chunk Sentence Magic Blocks without giveaway capitalization/punctuation + anti-repeat history.

(function () {
  const PG_BANNER_HUB = "./assets/images/en_playground_hub_banner.webp";
  const PG_BANNER_BAKERY = "./assets/images/en_bakery_counter_bg.webp";
  const PG_BANNER_BLOCKS = "./assets/images/en_sentence_blocks_banner.webp";

  const PG_TIER_META = {
    1: { stars: "⭐", name: "入門", gradeHint: "1–2 年級", dailyBond: 25, firstBond: 50, firstStar: 25, cls: "bg-[#D6F3E6] text-[#16543E] border-[#79C7A6]" },
    2: { stars: "⭐⭐", name: "進階", gradeHint: "3–4 年級", dailyBond: 35, firstBond: 80, firstStar: 35, cls: "bg-[#D7EFFA] text-[#1A5478] border-[#7DBBE0]" },
    3: { stars: "⭐⭐⭐", name: "挑戰", gradeHint: "5–6 年級", dailyBond: 50, firstBond: 120, firstStar: 50, cls: "bg-[#EAE0FA] text-[#4C2A78] border-[#B99BE2]" }
  };

  const PG_DAILY_HIGH_LIMIT = 3;
  const PG_DAILY_STAR = 20;
  const PG_FLOOR_BOND = 8;
  const PG_FIRST_EGG_BONUS = 2;

  function _wc(s, cls = "w-4 h-4 inline-block object-contain align-[-2px] mr-0.5 shrink-0") {
    return (typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(s, cls) : s;
  }

  function _esc(s) {
    return String(s || "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));
  }

  function _todayStr() {
    if (typeof getTodayStr === "function") return getTodayStr();
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function _speakEn(text, rate = 0.92) {
    if (!text) return;
    if (typeof speakText === "function") {
      speakText(text, "en-US", rate);
    } else if (window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = "en-US";
        u.rate = rate;
        window.speechSynthesis.speak(u);
      } catch (_) {}
    }
    if (typeof markDailyAction === "function") markDailyAction("tts", 1);
  }

  function _shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function ensureEnPlaygroundState() {
    if (!state || typeof state !== "object") return { dailyDate: _todayStr(), dailyPlays: 0, stamps: { bakery: {}, blocks: {}, guessWho: {}, oddOne: {}, wordChain: {} }, badges: {}, totalClears: 0 };
    if (!state.enPlayground || typeof state.enPlayground !== "object") {
      state.enPlayground = {
        dailyDate: _todayStr(),
        dailyPlays: 0,
        stamps: { bakery: {}, blocks: {}, guessWho: {}, oddOne: {}, wordChain: {} },
        badges: {},
        totalClears: 0
      };
    }
    const pg = state.enPlayground;
    const td = _todayStr();
    if (pg.dailyDate !== td) {
      pg.dailyDate = td;
      pg.dailyPlays = 0;
    }
    if (!pg.stamps || typeof pg.stamps !== "object") pg.stamps = { bakery: {}, blocks: {} };
    if (!pg.stamps.bakery) pg.stamps.bakery = {};
    if (!pg.stamps.blocks) pg.stamps.blocks = {};
    if (!pg.stamps.guessWho) pg.stamps.guessWho = {};
    if (!pg.stamps.oddOne) pg.stamps.oddOne = {};
    if (!pg.stamps.wordChain) pg.stamps.wordChain = {};
    if (!Array.isArray(pg.solvedGuessWho)) pg.solvedGuessWho = [];
    if (!pg.badges || typeof pg.badges !== "object") pg.badges = {};
    if (typeof pg.totalClears !== "number") pg.totalClears = 0;
    return pg;
  }

  function getDefaultEnPlaygroundTier() {
    const gNum = Number(String(typeof CLOUD_GRADE !== "undefined" ? CLOUD_GRADE : "G4").replace(/\D/g, "")) || 4;
    if (gNum <= 2) return 1;
    if (gNum <= 4) return 2;
    return 3;
  }

  function awardEnPlaygroundCompletion(gameKey, tier, badgeKey) {
    const pg = ensureEnPlaygroundState();
    const tm = PG_TIER_META[tier] || PG_TIER_META[2];
    const oldBondPts = state.bondExp || 0;
    const oldBondInfo = (typeof getBondInfo === "function") ? getBondInfo(oldBondPts) : { lv: 1, title: "初見小鄰居" };

    const isFirstToday = pg.dailyPlays === 0;
    const withinDailyHigh = pg.dailyPlays < PG_DAILY_HIGH_LIMIT;
    pg.dailyPlays += 1;
    pg.totalClears = (pg.totalClears || 0) + 1;

    let starGain = withinDailyHigh ? PG_DAILY_STAR : 0;
    let bondGain = withinDailyHigh ? tm.dailyBond : PG_FLOOR_BOND;
    let eggGain = 0;
    let isFirstTierClear = false;
    let newBadgeUnlocked = false;

    if (!pg.stamps[gameKey]) pg.stamps[gameKey] = {};
    if (!pg.stamps[gameKey][tier]) {
      pg.stamps[gameKey][tier] = true;
      isFirstTierClear = true;
      bondGain += tm.firstBond;
      starGain += tm.firstStar;
    }
    if (badgeKey && !pg.badges[badgeKey]) {
      pg.badges[badgeKey] = true;
      newBadgeUnlocked = true;
    }
    if (isFirstToday && typeof addPetEggProgress === "function") {
      addPetEggProgress(PG_FIRST_EGG_BONUS);
      eggGain = PG_FIRST_EGG_BONUS;
    }

    state.stars = (state.stars || 0) + starGain;
    state.bondExp = oldBondPts + bondGain;
    if (typeof markDailyAction === "function") markDailyAction("special", 1);
    if (typeof saveState === "function") saveState();
    if (typeof renderHUD === "function") renderHUD();

    const newBondInfo = (typeof getBondInfo === "function") ? getBondInfo(state.bondExp) : oldBondInfo;
    return {
      starGain,
      bondGain,
      eggGain,
      withinDailyHigh,
      remDailyHigh: Math.max(0, PG_DAILY_HIGH_LIMIT - pg.dailyPlays),
      isFirstTierClear,
      newBadgeUnlocked,
      leveledUp: newBondInfo.lv > oldBondInfo.lv,
      oldBondInfo,
      newBondInfo
    };
  }

  function renderTierSelectorHtml(activeTier, btnClass) {
    return `
      <div class="grid grid-cols-3 gap-1.5">
        ${[1, 2, 3].map(t => {
          const m = PG_TIER_META[t];
          const on = t === activeTier;
          return `
            <button type="button" data-pg-tier="${t}" class="${btnClass} sanrio-btn py-1.5 px-1.5 rounded-2xl border-2 text-center transition-all ${on ? m.cls + " shadow-2xs" : "bg-white border-stone-200 text-stone-600 hover:bg-pink-50/60"}">
              <div class="text-xs font-black leading-tight">${_wc(m.stars, "w-3.5 h-3.5 inline-block object-contain align-[-2px]")} ${m.name}</div>
              <div class="text-[10px] font-bold opacity-80 mt-0.5">${m.gradeHint}</div>
            </button>
          `;
        }).join("")}
      </div>
    `;
  }

  function renderStampsInline(gameStamps) {
    return [1, 2, 3].map(t => {
      const ok = !!(gameStamps && gameStamps[t]);
      const m = PG_TIER_META[t];
      return `<span class="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-black border ${ok ? "bg-[#FFF3CC] border-[#E5B85B] text-[#7A4A0A]" : "bg-stone-100 border-stone-200 text-stone-400"}">${ok ? _wc("⭐", "w-3 h-3 inline-block object-contain") : "☆"} ${m.name}</span>`;
    }).join("");
  }

  // ====== 1. PLAYGROUND HUB (英文趣味遊樂場大廳) ======
  function openEnglishPlaygroundHub() {
    const pg = ensureEnPlaygroundState();
    const remHigh = Math.max(0, PG_DAILY_HIGH_LIMIT - pg.dailyPlays);
    const bInfo = (typeof getBondInfo === "function") ? getBondInfo(state.bondExp || 0) : { lv: 1, title: "初見小鄰居" };
    const totalStamps = ["bakery", "blocks", "guessWho", "oddOne", "wordChain"].reduce(
      (sum, gk) => sum + [1, 2, 3].filter(t => pg.stamps[gk] && pg.stamps[gk][t]).length,
      0
    );

    const bodyHtml = `
      <div class="space-y-3">
        <!-- Storybook Hero Banner + Friendship Strip -->
        <div class="rounded-2xl border-2 border-[#EED2DC] overflow-hidden shadow-2xs bg-[#FFFDF9]">
          <div class="relative w-full aspect-[16/9] max-h-[195px] overflow-hidden">
            <img src="${PG_BANNER_HUB}" alt="英文趣味遊樂場" class="w-full h-full object-cover object-center" />
          </div>
          <div class="p-2.5 bg-[#FFFDF9] border-t border-[#F4DFEA] space-y-1.5">
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <span class="text-xs sm:text-sm font-black text-[#7A2044]">${_wc(`💕 陪小夥伴一起玩・友誼 ${bInfo.lv} 級`, "w-4 h-4 inline-block object-contain align-[-2px] mr-0.5")}</span>
              <span class="px-2.5 py-0.5 rounded-full text-[11px] font-black border ${remHigh > 0 ? "bg-[#FCE4EC] text-[#8E2A4A] border-[#E49BB2]" : "bg-stone-100 text-stone-600 border-stone-200"}">
                ${remHigh > 0 ? _wc(`🎁 今日高友誼 ${remHigh}/${PG_DAILY_HIGH_LIMIT} 局`, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5") : _wc(`💕 保底友誼 +${PG_FLOOR_BOND}/局`, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5")}
              </span>
            </div>
            <div class="text-[11px] font-bold text-stone-600 flex items-center justify-between gap-2 flex-wrap">
              <span>${_wc(`⭐ 集章進度 ${totalStamps}/15・首局送孵蛋 +${PG_FIRST_EGG_BONUS}`, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5")}</span>
              <span class="inline-flex items-center gap-1 flex-wrap">
                ${pg.badges.goldEar ? `<span class="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[10px] font-black inline-flex items-center">${_wc("👂 金耳朵店長", "w-3.5 h-3.5 inline-block object-contain mr-0.5")}</span>` : ""}
                ${pg.badges.rainbowBuilder ? `<span class="px-2 py-0.5 rounded-full bg-purple-100 border border-purple-300 text-purple-900 text-[10px] font-black inline-flex items-center">${_wc("🌈 彩虹建築師", "w-3.5 h-3.5 inline-block object-contain mr-0.5")}</span>` : ""}
                ${pg.badges.detective ? `<span class="px-2 py-0.5 rounded-full bg-[#FFF3CC] border border-[#E5B85B] text-[#7A4A0A] text-[10px] font-black inline-flex items-center">${_wc("🔍 星光小偵探", "w-3.5 h-3.5 inline-block object-contain mr-0.5")}</span>` : ""}
                ${pg.badges.eagleEye ? `<span class="px-2 py-0.5 rounded-full bg-[#D6F3E6] border border-[#79C7A6] text-[#16543E] text-[10px] font-black inline-flex items-center">${_wc("🎯 火眼金睛小隊長", "w-3.5 h-3.5 inline-block object-contain mr-0.5")}</span>` : ""}
                ${pg.badges.trainMaster ? `<span class="px-2 py-0.5 rounded-full bg-[#FCE4EC] border border-[#E49BB2] text-[#7A2044] text-[10px] font-black inline-flex items-center">${_wc("🚂 星光列車長", "w-3.5 h-3.5 inline-block object-contain mr-0.5")}</span>` : ""}
              </span>
            </div>
          </div>
        </div>

        <!-- Phase 1 Live Games -->
        <div class="space-y-2.5">
          <button id="btn-pg-bakery" type="button" class="sanrio-btn w-full rounded-2xl border-2 border-[#F0C8D4] bg-gradient-to-br from-[#FFF9FB] to-[#FFF5EC] hover:from-[#FFF0F5] hover:to-[#FFEAD9] overflow-hidden text-left shadow-2xs">
            <div class="flex items-stretch gap-2.5 p-2.5">
              <img src="${PG_BANNER_BAKERY}" alt="甜點屋英文點餐大作戰" class="w-24 h-20 sm:w-28 sm:h-22 rounded-xl object-cover border border-[#ECC6D3] shrink-0" />
              <div class="min-w-0 flex-1 flex flex-col justify-between">
                <div>
                  <div class="flex items-center justify-between gap-1">
                    <span class="text-sm sm:text-base font-black text-[#7A2044] truncate">${_wc("🍮 甜點屋英文點餐大作戰")}</span>
                    <span class="px-2 py-0.5 rounded-full bg-[#FAD9E6] text-[#7A2044] text-[10px] font-black shrink-0">開始 ➜</span>
                  </div>
                  <div class="text-[11.5px] font-bold text-stone-600 mt-0.5 leading-snug">當第一人稱甜點店長！聽小夥伴英文點餐、親手端出正確餐點。</div>
                </div>
                <div class="flex flex-wrap items-center gap-1 mt-1.5">${renderStampsInline(pg.stamps.bakery)}</div>
              </div>
            </div>
          </button>

          <button id="btn-pg-blocks" type="button" class="sanrio-btn w-full rounded-2xl border-2 border-[#C8DFF2] bg-gradient-to-br from-[#F7FBFF] to-[#FAF5FF] hover:from-[#EDF6FF] hover:to-[#F3EBFF] overflow-hidden text-left shadow-2xs">
            <div class="flex items-stretch gap-2.5 p-2.5">
              <img src="${PG_BANNER_BLOCKS}" alt="句子魔法積木" class="w-24 h-20 sm:w-28 sm:h-22 rounded-xl object-cover border border-[#BCD7EE] shrink-0" />
              <div class="min-w-0 flex-1 flex flex-col justify-between">
                <div>
                  <div class="flex items-center justify-between gap-1">
                    <span class="text-sm sm:text-base font-black text-[#1E4F7A] truncate">${_wc("🧩 句子魔法積木")}</span>
                    <span class="px-2 py-0.5 rounded-full bg-[#D7EFFA] text-[#1A5478] text-[10px] font-black shrink-0">開始 ➜</span>
                  </div>
                  <div class="text-[11.5px] font-bold text-stone-600 mt-0.5 leading-snug">用語塊積木幫帕恰狗和布丁狗蓋彩虹橋，輕鬆練出自然英文語序！</div>
                </div>
                <div class="flex flex-wrap items-center gap-1 mt-1.5">${renderStampsInline(pg.stamps.blocks)}</div>
              </div>
            </div>
          </button>
        </div>

        <!-- Phase 2 & 3 Newly Opened Games -->
        <div class="space-y-2.5">
          <button id="btn-pg-guess" type="button" class="sanrio-btn w-full rounded-2xl border-2 border-[#E8C98A] bg-gradient-to-br from-[#FFFDF5] to-[#FFF6E0] hover:from-[#FFF8E5] hover:to-[#FFEDC2] overflow-hidden text-left shadow-2xs">
            <div class="flex items-stretch gap-2.5 p-2.5">
              <img src="${PG_BANNER_GUESS}" alt="猜猜我是誰" class="w-24 h-20 sm:w-28 sm:h-22 rounded-xl object-cover border border-[#E6C782] shrink-0" />
              <div class="min-w-0 flex-1 flex flex-col justify-between">
                <div>
                  <div class="flex items-center justify-between gap-1">
                    <span class="text-sm sm:text-base font-black text-[#7A4A0A] truncate">${_wc("🔍 猜猜我是誰")}</span>
                    <span class="px-2 py-0.5 rounded-full bg-[#FFF0C2] text-[#7A4A0A] text-[10px] font-black shrink-0">開始 ➜</span>
                  </div>
                  <div class="text-[11.5px] font-bold text-stone-600 mt-0.5 leading-snug">當星光小偵探！逐句聽懂英文線索，越早推理出答案星越多！</div>
                </div>
                <div class="flex flex-wrap items-center gap-1 mt-1.5">${renderStampsInline(pg.stamps.guessWho)}</div>
              </div>
            </div>
          </button>

          <button id="btn-pg-odd" type="button" class="sanrio-btn w-full rounded-2xl border-2 border-[#9ED4B8] bg-gradient-to-br from-[#F3FBF6] to-[#EAF7F2] hover:from-[#E6F7EE] hover:to-[#DCF2E8] overflow-hidden text-left shadow-2xs">
            <div class="flex items-stretch gap-2.5 p-2.5">
              <img src="${PG_BANNER_ODD}" alt="誰是臥底" class="w-24 h-20 sm:w-28 sm:h-22 rounded-xl object-cover border border-[#96D0B2] shrink-0" />
              <div class="min-w-0 flex-1 flex flex-col justify-between">
                <div>
                  <div class="flex items-center justify-between gap-1">
                    <span class="text-sm sm:text-base font-black text-[#16543E] truncate">${_wc("🔎 誰是臥底")}</span>
                    <span class="px-2 py-0.5 rounded-full bg-[#D6F3E6] text-[#16543E] text-[10px] font-black shrink-0">開始 ➜</span>
                  </div>
                  <div class="text-[11.5px] font-bold text-stone-600 mt-0.5 leading-snug">花園圓桌小偵查！從 4 個英文單字中揪出不同類別的臥底！</div>
                </div>
                <div class="flex flex-wrap items-center gap-1 mt-1.5">${renderStampsInline(pg.stamps.oddOne)}</div>
              </div>
            </div>
          </button>

          <button id="btn-pg-chain" type="button" class="sanrio-btn w-full rounded-2xl border-2 border-[#F0B8CC] bg-gradient-to-br from-[#FFF5F8] to-[#F2F8FF] hover:from-[#FFEBF2] hover:to-[#E5F2FF] overflow-hidden text-left shadow-2xs">
            <div class="flex items-stretch gap-2.5 p-2.5">
              <img src="${PG_BANNER_CHAIN}" alt="接龍火車" class="w-24 h-20 sm:w-28 sm:h-22 rounded-xl object-cover border border-[#EAB4C8] shrink-0" />
              <div class="min-w-0 flex-1 flex flex-col justify-between">
                <div>
                  <div class="flex items-center justify-between gap-1">
                    <span class="text-sm sm:text-base font-black text-[#7A2044] truncate">${_wc("🚂 接龍火車")}</span>
                    <span class="px-2 py-0.5 rounded-full bg-[#FAD9E6] text-[#7A2044] text-[10px] font-black shrink-0">開始 ➜</span>
                  </div>
                  <div class="text-[11.5px] font-bold text-stone-600 mt-0.5 leading-snug">星光車站發車！聽發音找字首尾相接的車廂，拼好 5 節出發！</div>
                </div>
                <div class="flex flex-wrap items-center gap-1 mt-1.5">${renderStampsInline(pg.stamps.wordChain)}</div>
              </div>
            </div>
          </button>
        </div>
      </div>
    `;

    showModal("🎪 英文趣味遊樂場", bodyHtml, false, {
      closeLabel: "← 挑戰",
      focusBackdrop: true,
      hideFontBtn: true,
      onClose: () => { if (typeof openSpecialHubModal === "function") openSpecialHubModal("party"); },
      extraBtn: { label: "🏡 回小屋", onClick: () => { if (typeof openShopAndCottageModal === "function") openShopAndCottageModal(); } }
    });

    const b1 = document.getElementById("btn-pg-bakery");
    if (b1) b1.addEventListener("click", () => { if (typeof SFX !== "undefined") SFX.click(); openBakeryOrderGame(getDefaultEnPlaygroundTier()); });
    const b2 = document.getElementById("btn-pg-blocks");
    if (b2) b2.addEventListener("click", () => { if (typeof SFX !== "undefined") SFX.click(); openSentenceBlocksGame(getDefaultEnPlaygroundTier()); });
    const b3 = document.getElementById("btn-pg-guess");
    if (b3) b3.addEventListener("click", () => { if (typeof SFX !== "undefined") SFX.click(); openGuessWhoGame(getDefaultEnPlaygroundTier()); });
    const b4 = document.getElementById("btn-pg-odd");
    if (b4) b4.addEventListener("click", () => { if (typeof SFX !== "undefined") SFX.click(); openOddOneOutGame(getDefaultEnPlaygroundTier()); });
    const b5 = document.getElementById("btn-pg-chain");
    if (b5) b5.addEventListener("click", () => { if (typeof SFX !== "undefined") SFX.click(); openWordChainGame(getDefaultEnPlaygroundTier()); });
  }

  // ====== 2. GAME 1: BAKERY ENGLISH ORDER BATTLE (甜點屋英文點餐大作戰・動態點單生成器) ======
  const BAKERY_ITEMS = [
    { id: "pudding",    en: "pudding",    enPlural: "puddings",     zh: "焦糖布丁", shortZh: "布丁",   unit: "個", img: "./assets/images/tea/tea_purin_01.webp" },
    { id: "cupcake",    en: "cupcake",    enPlural: "cupcakes",     zh: "杯子蛋糕", shortZh: "杯子蛋糕", unit: "個", img: "./assets/images/icons/icon_t_cupcake.webp" },
    { id: "cookie",     en: "cookie",     enPlural: "cookies",      zh: "手工餅乾", shortZh: "餅乾",   unit: "塊", img: "./assets/images/icons/icon_bond_cookie.webp" },
    { id: "pancake",    en: "pancake",    enPlural: "pancakes",     zh: "蜂蜜鬆餅", shortZh: "鬆餅",   unit: "份", img: "./assets/images/icons/icon_pancakes.webp" },
    { id: "pie",        en: "apple pie",  enPlural: "apple pies",   zh: "蘋果派",   shortZh: "蘋果派", unit: "個", img: "./assets/images/icons/icon_pie.webp" },
    { id: "strawberry", en: "strawberry", enPlural: "strawberries", zh: "大草莓",   shortZh: "草莓",   unit: "顆", img: "./assets/images/icons/icon_t_strawberry.webp" },
    { id: "icecream",   en: "ice cream",  enPlural: "ice creams",   zh: "冰淇淋",   shortZh: "冰淇淋", unit: "支", img: "./assets/images/icons/icon_emblem_pochacco.webp" },
    { id: "boba",       en: "bubble tea", enPlural: "bubble teas",  zh: "珍珠奶茶", shortZh: "珍珠奶茶", unit: "杯", img: "./assets/images/icons/icon_food_boba.webp" },
    { id: "greentea",   en: "green tea",  enPlural: "green teas",   zh: "抹茶綠茶", shortZh: "抹茶綠茶", unit: "杯", img: "./assets/images/icons/icon_matcha.webp" },
    { id: "sandwich",   en: "sandwich",   enPlural: "sandwiches",   zh: "三明治",   shortZh: "三明治", unit: "份", img: "./assets/images/icons/icon_sandwich.webp" },
    { id: "candy",      en: "candy",      enPlural: "candies",      zh: "星星糖果", shortZh: "糖果",   unit: "顆", img: "./assets/images/icons/icon_cot_candy.webp" },
    { id: "burger",     en: "burger",     enPlural: "burgers",      zh: "小漢堡",   shortZh: "漢堡",   unit: "個", img: "./assets/images/icons/icon_burger.webp" }
  ];

  const BAKERY_ITEM_MAP = Object.fromEntries(BAKERY_ITEMS.map(x => [x.id, x]));
  const _NUM_EN = { 1: "one", 2: "two", 3: "three" };
  const _NUM_ZH = { 1: "一", 2: "兩", 3: "三" };
  const _bkRecentKeys = [];

  function _capFirst(s) {
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  }
  function _itemPhraseEn(item, qty) {
    return `${_NUM_EN[qty] || qty} ${qty > 1 ? item.enPlural : item.en}`;
  }
  function _itemPhraseZh(item, qty) {
    return `${_NUM_ZH[qty] || qty}${item.unit}${item.shortZh}`;
  }
  function _pickMenuIds(mustIds) {
    const set = new Set(mustIds);
    const others = _shuffle(BAKERY_ITEMS.map(x => x.id).filter(id => !set.has(id)));
    while (set.size < 6 && others.length) set.add(others.shift());
    return _shuffle(Array.from(set));
  }

  function _generateBakeryOrders(tier, count = 5) {
    const orders = [];
    const roundKeys = new Set();
    const recentSet = new Set(_bkRecentKeys.slice(-20));
    let guard = 0;

    while (orders.length < count && guard < 120) {
      guard += 1;
      const pool = _shuffle(BAKERY_ITEMS);
      let ord = null;
      let sig = "";

      if (tier === 1) {
        const a = pool[0];
        const q1 = [1, 2, 3][Math.floor(Math.random() * 3)];
        sig = `1:${a.id}:${q1}`;
        const pEn = _itemPhraseEn(a, q1);
        const pZh = _itemPhraseZh(a, q1);
        const tpls = [
          { en: `${_capFirst(pEn)}, please.`, zh: `請給我${pZh}。` },
          { en: `I'd like ${pEn}, please.`, zh: `我想要${pZh}，謝謝。` },
          { en: `Can I have ${pEn}?`, zh: `可以給我${pZh}嗎？` },
          { en: `Give me ${pEn}, please.`, zh: `請給我${pZh}喔。` }
        ];
        const t = tpls[Math.floor(Math.random() * tpls.length)];
        ord = { en: t.en, zh: t.zh, want: { [a.id]: q1 }, menu: _pickMenuIds([a.id]) };
      } else if (tier === 2) {
        const a = pool[0], b = pool[1];
        const q1 = [1, 2, 3][Math.floor(Math.random() * 3)];
        const q2 = [1, 2][Math.floor(Math.random() * 2)];
        sig = `2:${[a.id, b.id].sort().join("+")}:${q1},${q2}`;
        const p1En = _itemPhraseEn(a, q1), p2En = _itemPhraseEn(b, q2);
        const p1Zh = _itemPhraseZh(a, q1), p2Zh = _itemPhraseZh(b, q2);
        const tpls = [
          { en: `${_capFirst(p1En)} and ${p2En}, please.`, zh: `請給我${p1Zh}和${p2Zh}。` },
          { en: `I'd like ${p1En} and ${p2En}.`, zh: `我想要${p1Zh}和${p2Zh}。` },
          { en: `Can I have ${p1En} and ${p2En}, please?`, zh: `可以給我${p1Zh}和${p2Zh}嗎？` },
          { en: `Please give me ${p1En} and ${p2En}.`, zh: `請給我${p1Zh}和${p2Zh}喔。` }
        ];
        const t = tpls[Math.floor(Math.random() * tpls.length)];
        ord = { en: t.en, zh: t.zh, want: { [a.id]: q1, [b.id]: q2 }, menu: _pickMenuIds([a.id, b.id]) };
      } else {
        const a = pool[0], b = pool[1], decoy = pool[2];
        const pattern = orders.length % 3;
        if (pattern === 0) {
          // Negation + combo
          const q1 = [1, 2][Math.floor(Math.random() * 2)];
          const q2 = [1, 2][Math.floor(Math.random() * 2)];
          sig = `3a:${a.id}+${b.id}-${decoy.id}`;
          const p1En = _itemPhraseEn(a, q1), p2En = _itemPhraseEn(b, q2);
          const p1Zh = _itemPhraseZh(a, q1), p2Zh = _itemPhraseZh(b, q2);
          const subTpls = [
            { en: `${_capFirst(p1En)} and ${p2En}, no ${decoy.en}, please.`, zh: `我要${p1Zh}和${p2Zh}，不要${decoy.shortZh}喔。` },
            { en: `No ${decoy.en} today! I'd like ${p1En} and ${p2En}.`, zh: `今天不要${decoy.shortZh}！我想要${p1Zh}和${p2Zh}。` }
          ];
          const t = subTpls[Math.floor(Math.random() * subTpls.length)];
          ord = { en: t.en, zh: t.zh, want: { [a.id]: q1, [b.id]: q2 }, menu: _pickMenuIds([a.id, b.id, decoy.id]) };
        } else if (pattern === 1) {
          // Change-of-mind quantity
          const qFinal = [2, 3][Math.floor(Math.random() * 2)];
          sig = `3b:${a.id}:${qFinal}`;
          const pFinalEn = _itemPhraseEn(a, qFinal);
          const pFinalZh = _itemPhraseZh(a, qFinal);
          ord = {
            en: `I want one ${a.en}... oh, wait! Make it ${pFinalEn}, please!`,
            zh: `我要一${a.unit}${a.shortZh}……喔等等，改成${pFinalZh}好了！`,
            want: { [a.id]: qFinal },
            menu: _pickMenuIds([a.id, decoy.id])
          };
        } else {
          // Negation single or combo + change-of-mind
          const q1 = [1, 2][Math.floor(Math.random() * 2)];
          const q2 = [2, 3][Math.floor(Math.random() * 2)];
          sig = `3c:${a.id}+${b.id}:${q1},${q2}`;
          const p1En = _itemPhraseEn(a, q1), p2En = _itemPhraseEn(b, q2);
          const p1Zh = _itemPhraseZh(a, q1), p2Zh = _itemPhraseZh(b, q2);
          const subTpls = [
            {
              en: `I don't want ${decoy.en}. Give me ${p1En} and ${p2En}, please.`,
              zh: `我不要${decoy.shortZh}，請給我${p1Zh}和${p2Zh}。`,
              want: { [a.id]: q1, [b.id]: q2 },
              menu: _pickMenuIds([a.id, b.id, decoy.id])
            },
            {
              en: `${_capFirst(p1En)} and one ${b.en}... actually, ${p2En}, please!`,
              zh: `${p1Zh}和一${b.unit}${b.shortZh}……改一下，請給我${p2Zh}！`,
              want: { [a.id]: q1, [b.id]: q2 },
              menu: _pickMenuIds([a.id, b.id, decoy.id])
            }
          ];
          ord = subTpls[Math.floor(Math.random() * subTpls.length)];
        }
      }

      if (roundKeys.has(sig)) continue;
      if (recentSet.has(sig) && guard < 80) continue;
      roundKeys.add(sig);
      _bkRecentKeys.push(sig);
      if (_bkRecentKeys.length > 40) _bkRecentKeys.shift();
      orders.push(ord);
    }
    return orders;
  }

  function _getCustomerPool() {
    const list = [];
    if (typeof HEROES !== "undefined") {
      if (HEROES.purin) list.push({ name: "布丁狗", img: HEROES.purin.img, greet: "店長早安！今天有什麼好吃的點心呀？" });
      if (HEROES.pochacco) list.push({ name: "帕恰狗", img: HEROES.pochacco.img, greet: "剛跑完步肚子好餓，我要點餐囉！" });
      if (state && state.cinnamonUnlocked && HEROES.cinnamon) {
        list.push({ name: "大耳狗", img: HEROES.cinnamon.img, greet: "聞到甜甜的香氣就飛過來了～" });
      }
    }
    if (typeof MINI_PETS !== "undefined" && Array.isArray(MINI_PETS)) {
      MINI_PETS.slice(0, 6).forEach(mp => {
        if (mp && mp.img) {
          const customName = (state && state.miniPetNames && state.miniPetNames[mp.id]) || mp.name;
          list.push({ name: customName, img: mp.img, greet: "叮咚！我最喜歡店長做的點心了！" });
        }
      });
    }
    if (!list.length) {
      list.push({ name: "布丁狗", img: "./assets/purin.webp", greet: "店長早安！我要點餐囉！" });
    }
    return list;
  }

  let _bkState = null;

  function openBakeryOrderGame(tier) {
    const t = [1, 2, 3].includes(Number(tier)) ? Number(tier) : getDefaultEnPlaygroundTier();
    const orders = _generateBakeryOrders(t, 5);
    const customers = _shuffle(_getCustomerPool());
    _bkState = {
      tier: t,
      idx: 0,
      orders,
      customers,
      tray: {},
      peeked: false,
      usedAnyPeek: false,
      madeAnyMistake: false,
      solved: false,
      feedback: "",
      feedbackType: "idle" // idle | warn | ok
    };
    renderBakeryOrderView(true);
  }

  function _formatTraySummary(tray) {
    const entries = Object.entries(tray).filter(([, c]) => c > 0);
    if (!entries.length) return `<span class="text-xs font-bold text-stone-400">點下方甜點放上托盤吧！</span>`;
    return entries.map(([id, cnt]) => {
      const it = BAKERY_ITEM_MAP[id];
      if (!it) return "";
      return `
        <button type="button" data-tray-rm="${id}" class="btn-bk-tray-rm sanrio-btn px-2 py-1 rounded-xl bg-white border-2 border-[#EBBBC9] text-[#7A2044] text-xs font-black inline-flex items-center gap-1 shadow-2xs" title="點一下拿掉 1 份">
          <img src="${it.img}" alt="${it.zh}" class="w-5 h-5 object-contain" />
          <span>${it.zh}</span>
          <span class="px-1.5 py-0.2 rounded-full bg-[#FAD9E6] text-[10.5px]">×${cnt}</span>
        </button>
      `;
    }).join("");
  }

  function renderBakeryOrderView(forceModal = false) {
    if (!_bkState) return;
    const st = _bkState;
    const ord = st.orders[st.idx];
    const cust = st.customers[st.idx % st.customers.length];
    const progressHtml = st.orders.map((_, i) => {
      const done = i < st.idx || (i === st.idx && st.solved);
      const cur = i === st.idx && !st.solved;
      return `<div class="h-2 rounded-full transition-all ${done ? "bg-emerald-400" : (cur ? "bg-pink-400 animate-pulse" : "bg-pink-100")}"></div>`;
    }).join("");

    const menuHtml = ord.menu.map(id => {
      const it = BAKERY_ITEM_MAP[id];
      if (!it) return "";
      const cnt = st.tray[id] || 0;
      return `
        <button type="button" data-menu-add="${id}" ${st.solved ? "disabled" : ""} class="btn-bk-add sanrio-btn relative p-1.5 sm:p-2 rounded-2xl border-2 text-center flex flex-col items-center justify-center gap-0.5 transition-all ${cnt > 0 ? "bg-[#FFF1F5] border-[#E49BB2] shadow-2xs" : "bg-white border-[#EFE0E6] hover:bg-pink-50/50"} ${st.solved ? "opacity-75" : ""}">
          ${cnt > 0 ? `<span class="absolute top-1 right-1 px-1.5 py-0.5 rounded-full bg-[#FAD9E6] text-[#7A2044] text-[10px] font-black leading-none">×${cnt}</span>` : ""}
          <img src="${it.img}" alt="${it.zh}" class="w-9 h-9 sm:w-10 sm:h-10 object-contain drop-shadow-2xs" />
          <span class="text-xs font-black text-stone-800 leading-tight">${it.zh}</span>
        </button>
      `;
    }).join("");

    // Compact unified feedback block so "迎接下一位客人" stays visible in one screen without scrolling!
    let statusBlockHtml = "";
    if (st.solved) {
      statusBlockHtml = `
        <div class="px-2.5 py-2 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-center space-y-0.5">
          <div class="text-xs sm:text-sm font-black leading-snug">"${_esc(ord.en)}"</div>
          <div class="text-[11px] font-bold text-emerald-800">${_esc(ord.zh)}</div>
          <div class="text-[11px] font-black text-emerald-700 pt-0.5 border-t border-emerald-200/80">${_esc(cust.name)} 開心地說：「Yummy! Thank you!」</div>
        </div>
      `;
    } else if (st.peeked) {
      statusBlockHtml = `
        <div class="px-2.5 py-1.5 rounded-xl bg-amber-50/90 border border-amber-200 text-amber-950 text-center">
          <div class="text-xs sm:text-sm font-black">"${_esc(ord.en)}"</div>
        </div>
      `;
    } else {
      statusBlockHtml = `<div class="text-[11.5px] font-bold text-stone-500 text-center">先點「聽客人點餐」，靠耳朵聽出客人想吃什麼喔！</div>`;
    }

    const innerHtml = `
      <div id="pg-bakery-shell" class="space-y-2">
        ${renderTierSelectorHtml(st.tier, "btn-bk-tier")}

        <div class="flex items-center gap-2 px-0.5">
          <div class="grid grid-cols-5 gap-1.5 flex-1">${progressHtml}</div>
          <span class="text-[11px] font-black text-[#7A2044] shrink-0">第 ${st.idx + 1} / 5 位客人</span>
        </div>

        <!-- First-Person Counter Stage (Fixed Center Wrapper + Crisp Cream Pill) -->
        <div class="rounded-2xl border-2 border-[#EED2DC] overflow-hidden shadow-2xs bg-[#FFFDF9]">
          <div class="relative w-full h-36 sm:h-44 overflow-hidden">
            <img src="${PG_BANNER_BAKERY}" alt="甜點屋吧台" class="w-full h-full object-cover object-center" />
            <div class="absolute left-1/2 bottom-2.5 -translate-x-1/2 pointer-events-none">
              <img src="${cust.img}" alt="${_esc(cust.name)}" class="w-24 h-24 sm:w-28 sm:h-28 object-contain sprite-cutout drop-shadow-md ${st.solved ? "animate-bounce" : ""}" />
            </div>
            <div class="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-[#FFFDF9]/95 border border-[#EBC6D3] text-[11px] font-black text-[#7A2044] shadow-xs">
              ${_esc(cust.name)} 推門進來囉！
            </div>
            ${st.solved ? `<div class="absolute top-2 right-2 px-2.5 py-0.5 rounded-full bg-emerald-100/95 border border-emerald-300 text-emerald-900 text-[11px] font-black shadow-xs">${_wc("✨ 滿意收餐！", "w-3.5 h-3.5 inline-block object-contain align-[-2px]")}</div>` : ""}
          </div>

          <div class="p-2 bg-[#FFFDF9] border-t border-[#F4DFEA] space-y-1.5">
            <div class="flex items-center justify-center gap-2 flex-wrap">
              <button id="btn-bk-listen" type="button" class="sanrio-btn px-3 py-1.5 rounded-2xl bg-[#FAD9E6] hover:bg-[#F5C6D8] border-2 border-[#DF8EAA] text-[#7A2044] text-xs sm:text-sm font-black inline-flex items-center gap-1 shadow-2xs">
                ${_wc("🔊 聽客人點餐")}
              </button>
              <button id="btn-bk-slow" type="button" class="sanrio-btn px-2.5 py-1.5 rounded-2xl bg-[#D7EFFA] hover:bg-[#C3E6F7] border-2 border-[#7DBBE0] text-[#1A5478] text-xs font-black inline-flex items-center gap-1">
                ${_wc("🐢 慢速再聽")}
              </button>
              ${!st.solved ? `
                <button id="btn-bk-peek" type="button" class="sanrio-btn px-2.5 py-1.5 rounded-2xl bg-white hover:bg-amber-50 border border-amber-300 text-amber-900 text-xs font-black inline-flex items-center gap-1">
                  ${_wc(st.peeked ? "👁️ 隱藏字幕" : "👀 偷看點餐單")}
                </button>` : ""}
            </div>

            ${statusBlockHtml}

            ${(!st.solved && st.feedback) ? `
              <div class="p-2 rounded-xl text-xs font-black text-center bg-rose-50 border border-rose-200 text-rose-800">
                ${_wc(st.feedback, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5")}
              </div>` : ""}
          </div>
        </div>

        <!-- Serving Tray -->
        <div class="p-2 rounded-2xl bg-[#FFF7FA] border-2 border-[#F2C6D6] space-y-1">
          <div class="flex items-center justify-between text-[11px] font-black text-[#8E2A4A]">
            <span>店長托盤（點餐點可拿掉）</span>
            ${Object.values(st.tray).some(v => v > 0) && !st.solved ? `<button id="btn-bk-clear" type="button" class="text-rose-600 hover:underline font-black">清空托盤</button>` : ""}
          </div>
          <div class="min-h-[34px] flex flex-wrap items-center gap-1.5">${_formatTraySummary(st.tray)}</div>
        </div>

        <!-- Dessert Counter Grid -->
        <div class="grid grid-cols-3 gap-1.5 sm:gap-2">${menuHtml}</div>

        <!-- Action CTA -->
        <div class="flex justify-center pt-0.5">
          ${st.solved
            ? `<button id="btn-bk-next" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#D6F3E6] to-[#D7EFFA] hover:from-[#C3ECDA] hover:to-[#C2E5F7] border-2 border-[#79C7A6] text-[#16543E] font-black text-sm sm:text-base shadow-xs">${st.idx + 1 >= st.orders.length ? _wc("🎉 結算今日營業獎勵！") : "迎接下一位客人 ➜"}</button>`
            : `<button id="btn-bk-serve" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#FAD9E6] to-[#FDECC8] hover:from-[#F6C8DB] hover:to-[#FCE1AD] border-2 border-[#DF8EAA] text-[#7A2044] font-black text-sm sm:text-base shadow-xs inline-flex items-center justify-center gap-1.5"><img src="./assets/images/icons/icon_food_bell.webp" alt="" class="w-5 h-5 object-contain shrink-0" /><span>上餐給客人！</span></button>`
          }
        </div>
      </div>
    `;

    const existing = document.getElementById("pg-bakery-shell");
    if (!forceModal && existing && existing.parentElement) {
      existing.parentElement.innerHTML = innerHtml;
    } else {
      showModal("🍮 甜點屋英文點餐大作戰", innerHtml, false, {
        gameMode: true,
        backLabel: "← 遊樂場",
        onBack: () => { if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio(); _bkState = null; openEnglishPlaygroundHub(); }
      });
    }

    document.querySelectorAll(".btn-bk-tier").forEach(b => b.addEventListener("click", () => {
      const nt = Number(b.dataset.pgTier);
      if (nt !== st.tier) { if (typeof SFX !== "undefined") SFX.click(); openBakeryOrderGame(nt); }
    }));
    const listenBtn = document.getElementById("btn-bk-listen");
    if (listenBtn) listenBtn.addEventListener("click", () => { _speakEn(ord.en, 0.92); });
    const slowBtn = document.getElementById("btn-bk-slow");
    if (slowBtn) slowBtn.addEventListener("click", () => { _speakEn(ord.en, 0.68); });
    const peekBtn = document.getElementById("btn-bk-peek");
    if (peekBtn) peekBtn.addEventListener("click", () => {
      if (typeof SFX !== "undefined") SFX.click();
      st.peeked = !st.peeked;
      if (st.peeked) st.usedAnyPeek = true;
      renderBakeryOrderView(false);
    });
    const clearBtn = document.getElementById("btn-bk-clear");
    if (clearBtn) clearBtn.addEventListener("click", () => {
      if (typeof SFX !== "undefined") SFX.click();
      st.tray = {};
      st.feedback = "";
      renderBakeryOrderView(false);
    });
    document.querySelectorAll(".btn-bk-add").forEach(b => b.addEventListener("click", () => {
      if (st.solved) return;
      if (typeof SFX !== "undefined") SFX.click();
      const id = b.dataset.menuAdd;
      st.tray[id] = Math.min(5, (st.tray[id] || 0) + 1);
      st.feedback = "";
      renderBakeryOrderView(false);
    }));
    document.querySelectorAll(".btn-bk-tray-rm").forEach(b => b.addEventListener("click", () => {
      if (st.solved) return;
      if (typeof SFX !== "undefined") SFX.click();
      const id = b.dataset.trayRm;
      if (st.tray[id] > 1) st.tray[id] -= 1;
      else delete st.tray[id];
      st.feedback = "";
      renderBakeryOrderView(false);
    }));
    const serveBtn = document.getElementById("btn-bk-serve");
    if (serveBtn) serveBtn.addEventListener("click", () => {
      const want = ord.want;
      const trayEntries = Object.entries(st.tray).filter(([, c]) => c > 0);
      if (!trayEntries.length) {
        if (typeof SFX !== "undefined") SFX.wrong();
        st.feedback = "托盤還是空的喔！先聽聽客人點餐再放上點心吧～";
        st.feedbackType = "warn";
        renderBakeryOrderView(false);
        return;
      }
      let extraItem = null;
      let missingItem = null;
      let wrongQtyItem = null;
      for (const [id, cnt] of trayEntries) {
        if (!want[id]) { extraItem = id; break; }
        if (cnt !== want[id]) { wrongQtyItem = { id, have: cnt, need: want[id] }; break; }
      }
      if (!extraItem && !wrongQtyItem) {
        for (const [id, need] of Object.entries(want)) {
          if ((st.tray[id] || 0) < need) { missingItem = id; break; }
        }
      }

      if (!extraItem && !wrongQtyItem && !missingItem) {
        if (typeof SFX !== "undefined") SFX.win();
        st.solved = true;
        st.feedback = `太棒了！${cust.name} 開心地說：「Yummy! Thank you!」`;
        st.feedbackType = "ok";
        renderBakeryOrderView(false);
      } else {
        if (typeof SFX !== "undefined") SFX.wrong();
        st.madeAnyMistake = true;
        if (extraItem) {
          st.feedback = `咦，點餐裡好像沒有「${BAKERY_ITEM_MAP[extraItem].zh}」喔！點一下托盤拿掉再聽一次吧～`;
        } else if (wrongQtyItem) {
          const dir = wrongQtyItem.have < wrongQtyItem.need ? "少了一點" : "多了一點";
          st.feedback = `「${BAKERY_ITEM_MAP[wrongQtyItem.id].zh}」的數量好像${dir}喔，再點「慢速再聽」確認看看！`;
        } else if (missingItem) {
          st.feedback = `托盤好像還少了一樣點心喔，再聽一次點餐檢查一下吧！`;
        }
        st.feedbackType = "warn";
        renderBakeryOrderView(false);
      }
    });
    const nextBtn = document.getElementById("btn-bk-next");
    if (nextBtn) nextBtn.addEventListener("click", () => {
      if (typeof SFX !== "undefined") SFX.click();
      if (st.idx + 1 >= st.orders.length) {
        const badgeKey = (!st.usedAnyPeek && !st.madeAnyMistake) ? "goldEar" : null;
        const notes = st.orders.map(o => ({ en: o.en, zh: o.zh }));
        const tierNow = st.tier;
        _bkState = null;
        renderEnPlaygroundVictory({
          gameKey: "bakery",
          gameTitle: "甜點屋英文點餐大作戰",
          tier: tierNow,
          badgeKey,
          badgeLabel: "👂 金耳朵店長",
          notes,
          onReplay: () => openBakeryOrderGame(tierNow)
        });
      } else {
        st.idx += 1;
        st.tray = {};
        st.peeked = false;
        st.solved = false;
        st.feedback = "";
        st.feedbackType = "idle";
        renderBakeryOrderView(false);
      }
    });
  }

  // ====== 3. GAME 2: SENTENCE MAGIC BLOCKS (句子魔法積木・60 題 4/5/6 塊・去破梗設計) ======
  const BLOCK_SENTENCES = {
    // Tier 1 (1–2 年級): 20 題 × 4 塊
    1: [
      { zh: "我喜歡吃甜甜的布丁。", chunks: ["I", "like", "eating", "sweet pudding."], hint: "先說「I」→「like」→「eating」→ 最後放食物！" },
      { zh: "這是我可愛的小狗。", chunks: ["This", "is", "my cute", "little dog."], hint: "介紹東西先放「this」→「is」→「my cute」→「little dog」！" },
      { zh: "我有一顆黃色的星星。", chunks: ["I", "have", "a yellow", "star."], hint: "先放「I」→「have」，再接顏色「a yellow」和名詞「star」！" },
      { zh: "我們喜歡一起玩遊戲。", chunks: ["We", "like", "playing games", "together."], hint: "先放「we」→「like」→「playing games」，最後放「together」！" },
      { zh: "她有一頂粉紅色的帽子。", chunks: ["She", "has", "a pink", "hat."], hint: "主詞「she」接「has」，顏色「a pink」放名詞前面喔！" },
      { zh: "布丁狗今天非常開心。", chunks: ["Pompompurin", "is", "very happy", "today."], hint: "主角「Pompompurin」放開頭，時間「today」放最後！" },
      { zh: "我會唱好聽的英文歌。", chunks: ["I", "can", "sing", "English songs."], hint: "「I」→ 助動詞「can」→ 動作「sing」→「English songs」！" },
      { zh: "我看見許多白色的雲朵。", chunks: ["I", "see", "many white", "clouds."], hint: "先放「I」→「see」，再接數量顏色與雲朵！" },
      { zh: "帕恰狗愛吃香蕉冰淇淋。", chunks: ["Pochacco", "loves", "sweet banana", "ice cream."], hint: "先放主角「Pochacco」→「loves」→ 口味與點心！" },
      { zh: "這顆紅蘋果非常甜。", chunks: ["This", "red apple", "is", "very sweet."], hint: "主詞「this」＋「red apple」放前面，再接「is」和形容詞！" },
      { zh: "他每天早上都喝牛奶。", chunks: ["He", "drinks", "milk", "every morning."], hint: "「he」→ 動作「drinks」→「milk」，時間「every morning」放句尾！" },
      { zh: "小貓正在椅子上睡覺。", chunks: ["The cat", "is", "sleeping", "on the chair."], hint: "主詞「the cat」→「is」→「sleeping」，地點放最後！" },
      { zh: "我的媽媽是一位好老師。", chunks: ["My mom", "is", "a good", "teacher."], hint: "「my mom」→「is」→「a good」→「teacher」！" },
      { zh: "我喜歡紅色的草莓。", chunks: ["I", "like", "sweet red", "strawberries."], hint: "先說「I」→「like」，形容詞放「strawberries」前面喔！" },
      { zh: "太陽今天又大又熱。", chunks: ["The sun", "is", "very hot", "today."], hint: "主詞「the sun」→「is」→「very hot」，時間「today」放句尾！" },
      { zh: "我們是很好的朋友。", chunks: ["We", "are", "very good", "friends."], hint: "「we」配「are」，再接「very good」和「friends」！" },
      { zh: "這隻小兔子跑得很快。", chunks: ["This", "little rabbit", "can run", "very fast."], hint: "主詞「this」＋「little rabbit」→「can run」→「very fast」！" },
      { zh: "書桌上有兩枝藍色的筆。", chunks: ["There are", "two", "blue pens", "on the desk."], hint: "「there are」＋數量＋物品，位置「on the desk」放最後！" },
      { zh: "我每天都跟小狗一起玩。", chunks: ["I", "play", "with my dog", "every day."], hint: "「I」→「play」→「with my dog」，時間「every day」放句尾！" },
      { zh: "她喜歡畫可愛的小花。", chunks: ["She", "likes", "drawing", "cute flowers."], hint: "「she」→「likes」→「drawing」→「cute flowers」！" }
    ],
    // Tier 2 (3–4 年級): 20 題 × 5 塊
    2: [
      { zh: "她正在安靜的公園裡看書。", chunks: ["She", "is", "reading", "a book", "in the park."], hint: "「she」→「is」→「reading」→「a book」，地點「in the park」放最後！" },
      { zh: "我每天早上走路去學校。", chunks: ["I", "walk", "to", "school", "every morning."], hint: "「I」→「walk」→「to」→「school」，時間「every morning」放句尾！" },
      { zh: "他們星期天一起騎腳踏車。", chunks: ["They", "ride", "bikes", "together", "on Sundays."], hint: "「they」→「ride」→「bikes」→「together」，星期幾放最後！" },
      { zh: "小貓正在那棵大樹下睡覺。", chunks: ["The", "cat", "is sleeping", "under", "the big tree."], hint: "「the」＋「cat」→「is sleeping」→「under」＋地點！" },
      { zh: "我們放學後喜歡一起畫畫。", chunks: ["We", "like", "drawing", "pictures", "after school."], hint: "「we」→「like」→「drawing」→「pictures」，時間放句尾！" },
      { zh: "他正在廚房裡做草莓蛋糕。", chunks: ["He", "is", "making", "a cake", "in the kitchen."], hint: "先說「he is making a cake」，地點「in the kitchen」放句尾！" },
      { zh: "我和媽媽在超市買新鮮水果。", chunks: ["My mom", "and I", "buy", "fresh fruit", "at the supermarket."], hint: "主詞「my mom and I」→「buy」→「fresh fruit」，地點放最後！" },
      { zh: "我每天晚上睡前都會刷牙。", chunks: ["I", "always", "brush", "my teeth", "every night."], hint: "頻率「always」放動詞前，時間「every night」放最後！" },
      { zh: "小鳥正在晴朗的藍天裡飛翔。", chunks: ["The", "birds", "are", "flying", "in the blue sky."], hint: "「the birds」→「are」→「flying」，地點放句尾！" },
      { zh: "布丁狗喜歡在房間裡聽音樂。", chunks: ["Purin", "likes", "listening", "to music", "in his room."], hint: "「Purin」→「likes」→「listening to music」，地點放最後！" },
      { zh: "我們搭公車去參觀博物館。", chunks: ["We", "go", "to", "the museum", "by bus."], hint: "「we go to the museum」，交通方式「by bus」放句尾！" },
      { zh: "你喜歡在晴天去公園嗎？", chunks: ["Do", "you", "like", "going to the park", "on sunny days?"], hint: "問句開頭用「do」→「you」→「like」，時間放句尾！" },
      { zh: "哥哥放學後在操場打籃球。", chunks: ["My brother", "plays", "basketball", "at school", "after class."], hint: "「主詞 → plays → basketball → 地點 → 時間」最自然！" },
      { zh: "桌子上面有三顆甜甜的蘋果。", chunks: ["There", "are", "three", "sweet apples", "on the table."], hint: "「there」→「are」→「three」→「sweet apples」→ 位置！" },
      { zh: "爸爸正在客廳裡看報紙。", chunks: ["My dad", "is", "reading", "a newspaper", "in the living room."], hint: "「my dad」→「is」→「reading」→「a newspaper」→ 地點！" },
      { zh: "她通常在圖書館寫功課。", chunks: ["She", "usually", "does", "her homework", "at the library."], hint: "頻率「usually」放「does」前面，地點「at the library」放句尾！" },
      { zh: "小朋友正在草地上開心地奔跑。", chunks: ["The kids", "are", "running", "happily", "on the grass."], hint: "「the kids」→「are」→「running」→「happily」→ 地點！" },
      { zh: "我想要點一杯冰的珍珠奶茶。", chunks: ["I", "would like", "to order", "a cup of", "bubble tea."], hint: "「I」→「would like」→「to order」→「a cup of」→「bubble tea」！" },
      { zh: "我們週末一起去動物園看熊貓。", chunks: ["We", "go", "to the zoo", "to see pandas", "on weekends."], hint: "「we go to the zoo」接目的「to see pandas」，時間放最後！" },
      { zh: "這隻小狗很會接住黃色飛盤。", chunks: ["This", "cute dog", "can", "catch", "the yellow frisbee."], hint: "「this cute dog」→「can」→「catch」→「the yellow frisbee」！" }
    ],
    // Tier 3 (5–6 年級): 20 題 × 6 塊
    3: [
      { zh: "你放學後通常都在哪裡打籃球？", chunks: ["Where", "do", "you", "usually", "play basketball", "after school?"], hint: "疑問詞「where」開頭 →「do」→「you」→「usually」→ 動作 → 時間！" },
      { zh: "你可以幫我一起做蘋果派嗎？", chunks: ["Can", "you", "help", "me", "make", "an apple pie?"], hint: "「can」→「you」→「help」→「me」→「make」→「an apple pie」！" },
      { zh: "她昨天在圖書館借了三本書。", chunks: ["She", "borrowed", "three", "interesting books", "at the library", "yesterday."], hint: "英文習慣「地點（at the library）」在前，「時間（yesterday）」放最尾端！" },
      { zh: "你週末喜歡跟家人去海邊玩嗎？", chunks: ["Do", "you", "like", "going", "to the beach", "on weekends?"], hint: "「do」→「you」→「like」→「going」→ 地點 → 時間！" },
      { zh: "我們明天要搭火車去台北玩。", chunks: ["We", "are", "going to", "take the train", "to Taipei", "tomorrow."], hint: "「we are going to」＋交通動作＋目的地「to Taipei」＋時間「tomorrow」！" },
      { zh: "你在一年裡最喜歡哪一個季節？", chunks: ["Which", "season", "do", "you", "like", "the best?"], hint: "「which」＋「season」放開頭 →「do you」→「like」→「the best」！" },
      { zh: "她每天早上都會喝一杯熱牛奶。", chunks: ["She", "drinks", "a glass of", "warm", "milk", "every morning."], hint: "「she drinks」→「a glass of」→「warm milk」→ 時間放句尾！" },
      { zh: "你上週末去動物園看了什麼動物？", chunks: ["What", "did", "you", "see", "at the zoo", "last weekend?"], hint: "過去式問句：「what → did → you → see → 地點 → 時間」！" },
      { zh: "請把桌上那個藍色的鉛筆盒遞給我。", chunks: ["Please", "pass", "me", "the blue", "pencil box", "on the desk."], hint: "禮貌請求「please pass me」→ 物品「the blue pencil box」→ 位置！" },
      { zh: "我長大以後想成為一位甜點師傅。", chunks: ["I", "want", "to", "be", "a dessert chef", "in the future."], hint: "「I want to be」接職業，未來時間「in the future」放句尾！" },
      { zh: "這個草莓奶油蛋糕要多少錢呢？", chunks: ["How", "much", "is", "this", "sweet strawberry", "cake?"], hint: "問價錢用「how much」→「is」→「this」→ 蛋糕名稱！" },
      { zh: "我姊姊比我高而且很會游泳。", chunks: ["My", "sister", "is", "taller", "than", "me."], hint: "比較級句型：「my sister」→「is」→「taller」→「than」→「me」！" },
      { zh: "昨晚八點時我正在客廳看書。", chunks: ["I", "was", "reading", "a comic book", "at eight", "last night."], hint: "過去進行式「I was reading」→ 書名 → 精確時間 →「last night」！" },
      { zh: "下個週末我們全家要去山上露營。", chunks: ["My family", "will", "go", "camping", "in the mountains", "next weekend."], hint: "未來式「my family will go camping」→ 地點 → 時間！" },
      { zh: "你昨天有在學校看到帕恰狗嗎？", chunks: ["Did", "you", "see", "Pochacco", "at school", "yesterday?"], hint: "過去式問句：「did → you → see → Pochacco → 地點 → 時間」！" },
      { zh: "我們應該每天多喝水並早點睡覺。", chunks: ["We", "should", "drink", "more water", "and sleep early", "every day."], hint: "「we should」後接原形動詞「drink more water」，時間放句尾！" },
      { zh: "今天下雨了，記得帶雨傘出門喔。", chunks: ["It", "is", "raining", "outside,", "so bring", "your umbrella."], hint: "先說天氣「it is raining outside,」再接結果「so bring your umbrella」！" },
      { zh: "這本書比那本漫畫更有趣。", chunks: ["This", "storybook", "is", "more interesting", "than", "that comic."], hint: "長形容詞比較級：「is → more interesting → than → that comic」！" },
      { zh: "你每天都怎麼去學校上課呢？", chunks: ["How", "do", "you", "usually", "go", "to school?"], hint: "問交通方式：「how → do → you → usually → go → to school」！" },
      { zh: "謝謝你今天幫我整理了教室。", chunks: ["Thank", "you", "for", "helping me", "clean the classroom", "today."], hint: "「thank you for」後接 V-ing「helping me clean the classroom」＋時間！" }
    ]
  };

  const BLOCK_COLORS = [
    "bg-[#FCE4EC] border-[#E49BB2] text-[#7A2044]",
    "bg-[#D7EFFA] border-[#7DBBE0] text-[#1A5478]",
    "bg-[#D6F3E6] border-[#79C7A6] text-[#16543E]",
    "bg-[#FDECC8] border-[#DFAC5B] text-[#6E3B09]",
    "bg-[#EAE0FA] border-[#B99BE2] text-[#4C2A78]",
    "bg-[#FFE4D6] border-[#E8A587] text-[#7D3518]"
  ];

  // Proper nouns / words that naturally stay capitalized regardless of sentence position
  const KEEP_CAP_RE = /^(I|I'm|I'd|I'll|I've|Pompompurin|Pochacco|Purin|Taipei|Taiwan|Japan|English|Chinese|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|Sundays|Mondays|Fridays|Saturdays|Mr\.|Ms\.|Mrs\.)\b/;

  function _formatBlockDisplay(chunk) {
    const noEndPunct = String(chunk || "").replace(/[.?!]+$/, "");
    if (!noEndPunct) return "";
    if (KEEP_CAP_RE.test(noEndPunct)) return noEndPunct;
    return noEndPunct.charAt(0).toLowerCase() + noEndPunct.slice(1);
  }

  function _extractEndPunct(chunks) {
    const last = String((chunks && chunks[chunks.length - 1]) || "");
    const m = last.match(/([.?!]+)$/);
    return m ? m[1] : ".";
  }

  const _blRecentIdxByTier = { 1: [], 2: [], 3: [] };
  let _blState = null;

  function openSentenceBlocksGame(tier) {
    const t = [1, 2, 3].includes(Number(tier)) ? Number(tier) : getDefaultEnPlaygroundTier();
    const bank = BLOCK_SENTENCES[t] || BLOCK_SENTENCES[2];
    const recent = _blRecentIdxByTier[t] || [];
    const recentSet = new Set(recent);
    const unseenIdx = bank.map((_, i) => i).filter(i => !recentSet.has(i));
    let pickedIdx = _shuffle(unseenIdx).slice(0, 5);
    if (pickedIdx.length < 5) {
      const rest = _shuffle(bank.map((_, i) => i).filter(i => !pickedIdx.includes(i)));
      pickedIdx = pickedIdx.concat(rest.slice(0, 5 - pickedIdx.length));
    }
    _blRecentIdxByTier[t] = recent.concat(pickedIdx).slice(-12);
    const list = pickedIdx.map(i => bank[i]);

    _blState = {
      tier: t,
      idx: 0,
      list,
      pool: [],
      placed: [],
      lockedIndices: new Set(),
      usedAnyHint: false,
      solved: false,
      feedback: "",
      feedbackType: "idle"
    };
    _setupBlockQuestion();
    renderSentenceBlocksView(true);
  }

  function _setupBlockQuestion() {
    if (!_blState) return;
    const q = _blState.list[_blState.idx];
    let items = q.chunks.map((text, origIdx) => ({
      uid: `b_${origIdx}`,
      text,
      displayText: _formatBlockDisplay(text),
      origIdx,
      colorCls: BLOCK_COLORS[origIdx % BLOCK_COLORS.length]
    }));
    let shuffled = _shuffle(items);
    if (shuffled.every((x, i) => x.origIdx === i) && shuffled.length > 1) {
      [shuffled[0], shuffled[shuffled.length - 1]] = [shuffled[shuffled.length - 1], shuffled[0]];
    }
    _blState.pool = shuffled;
    _blState.placed = [];
    _blState.lockedIndices = new Set();
    _blState.solved = false;
    _blState.feedback = "";
    _blState.feedbackType = "idle";
  }

  function renderSentenceBlocksView(forceModal = false) {
    if (!_blState) return;
    const st = _blState;
    const q = st.list[st.idx];
    const fullSentence = q.chunks.join(" ");
    const endPunct = _extractEndPunct(q.chunks);
    const rainbowCols = ["bg-rose-300", "bg-amber-300", "bg-emerald-300", "bg-sky-300", "bg-purple-300"];
    const bridgeHtml = st.list.map((_, i) => {
      const done = i < st.idx || (i === st.idx && st.solved);
      const cur = i === st.idx && !st.solved;
      return `<div class="h-2.5 rounded-full transition-all ${done ? rainbowCols[i % 5] : (cur ? "bg-pink-200 animate-pulse" : "bg-stone-200")}"></div>`;
    }).join("");

    const placedHtml = st.placed.length
      ? st.placed.map((blk, slotIdx) => {
          const isLocked = st.solved || st.lockedIndices.has(slotIdx);
          const showLbl = st.solved ? blk.text : blk.displayText;
          return `
            <button type="button" data-slot-idx="${slotIdx}" ${isLocked ? "disabled" : ""} class="btn-bl-remove sanrio-btn min-w-[52px] px-4 py-2.5 rounded-2xl border-2 text-base sm:text-lg font-black transition-all ${isLocked ? "bg-emerald-100 border-emerald-400 text-emerald-900" : blk.colorCls + " shadow-2xs"}">
              ${_esc(showLbl)}
            </button>
          `;
        }).join("") + (!st.solved ? `<span class="text-base font-black text-sky-400 select-none px-0.5" title="句尾標點">${_esc(endPunct)}</span>` : "")
      : `<span class="text-xs font-bold text-stone-400">點下方粉彩積木，依序排成正確的英文句子吧！（句尾：${_esc(endPunct)}）</span>`;

    const poolHtml = st.pool.map((blk) => `
      <button type="button" data-pool-uid="${blk.uid}" class="btn-bl-pick sanrio-btn min-w-[52px] px-4 py-2.5 rounded-2xl border-2 text-base sm:text-lg font-black shadow-2xs transition-all hover:scale-[1.03] ${blk.colorCls}">
        ${_esc(blk.displayText)}
      </button>
    `).join("");

    const innerHtml = `
      <div id="pg-blocks-shell" class="space-y-2.5">
        ${renderTierSelectorHtml(st.tier, "btn-bl-tier")}

        <!-- Banner + Rainbow Bridge -->
        <div class="rounded-2xl border-2 border-[#C8DFF2] overflow-hidden shadow-2xs bg-[#FFFDF9]">
          <div class="relative w-full h-28 sm:h-36 overflow-hidden">
            <img src="${PG_BANNER_BLOCKS}" alt="句子魔法積木工坊" class="w-full h-full object-cover object-center" />
          </div>
          <div class="p-2.5 bg-[#FFFDF9] border-t border-[#DFECF7] space-y-1.5">
            <div class="flex items-center gap-2">
              <div class="grid grid-cols-5 gap-1.5 flex-1">${bridgeHtml}</div>
              <span class="text-[11px] font-black text-[#1E4F7A] shrink-0">彩虹橋 ${st.idx + (st.solved ? 1 : 0)}/5</span>
            </div>
            <div class="p-2 rounded-xl bg-sky-50/90 border border-sky-200 text-center">
              <div class="text-[11px] font-bold text-sky-700">請拼出這句話的英文（${q.chunks.length} 塊積木）：</div>
              <div class="pg-bl-prompt-zh text-base sm:text-lg font-black text-stone-800 mt-0.5">${_esc(q.zh)}</div>
            </div>
          </div>
        </div>

        <!-- Sentence Construction Slots -->
        <div class="p-2.5 sm:p-3 rounded-2xl bg-[#FFFDF9] border-2 border-dashed ${st.solved ? "border-emerald-400 bg-emerald-50/40" : "border-[#B8D4EC]"} min-h-[64px] flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
          ${placedHtml}
        </div>

        ${st.feedback ? `
          <div class="p-2 rounded-xl text-xs font-black text-center ${st.feedbackType === "ok" ? "bg-emerald-100/90 border border-emerald-300 text-emerald-900" : "bg-amber-50 border border-amber-300 text-amber-900"}">
            ${_wc(st.feedback, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5")}
          </div>` : ""}

        ${st.solved ? `
          <div class="flex justify-center">
            <button id="btn-bl-say-full" type="button" class="sanrio-btn px-4 py-2 rounded-2xl bg-[#D7EFFA] hover:bg-[#C3E6F7] border-2 border-[#7DBBE0] text-[#1A5478] text-xs sm:text-sm font-black inline-flex items-center gap-1">
              ${_wc("🔊 聽整句英文語調")}
            </button>
          </div>
        ` : `
          <div class="p-2.5 sm:p-3 rounded-2xl bg-pink-50/40 border border-pink-200/80 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 min-h-[60px]">
            ${poolHtml || `<span class="text-xs font-bold text-stone-400">積木都放上去了，按下檢查魔法吧！</span>`}
          </div>
        `}

        <!-- Action CTA -->
        <div class="flex items-center gap-2 pt-0.5">
          ${st.solved
            ? `<button id="btn-bl-next" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#D6F3E6] to-[#D7EFFA] hover:from-[#C3ECDA] hover:to-[#C2E5F7] border-2 border-[#79C7A6] text-[#16543E] font-black text-sm sm:text-base shadow-xs">${st.idx + 1 >= st.list.length ? _wc("🌈 完成彩虹橋・領取高友誼！") : "下一段彩虹積木 ➜"}</button>`
            : `
              <button id="btn-bl-reset" type="button" class="sanrio-btn px-3.5 py-2.5 rounded-2xl bg-white hover:bg-stone-50 border-2 border-stone-200 text-stone-600 font-black text-xs sm:text-sm shrink-0">重排</button>
              <button id="btn-bl-check" type="button" ${st.pool.length > 0 ? "disabled" : ""} class="sanrio-btn flex-1 py-2.5 rounded-2xl bg-gradient-to-r from-[#D7EFFA] to-[#EAE0FA] hover:from-[#C2E6F7] hover:to-[#DFD0F8] border-2 border-[#7DBBE0] text-[#1E4F7A] font-black text-sm sm:text-base shadow-xs ${st.pool.length > 0 ? "opacity-55" : ""}">${_wc("✨ 施展積木魔法！")}</button>
            `
          }
        </div>
      </div>
    `;

    const existing = document.getElementById("pg-blocks-shell");
    if (!forceModal && existing && existing.parentElement) {
      existing.parentElement.innerHTML = innerHtml;
    } else {
      showModal("🧩 句子魔法積木", innerHtml, false, {
        gameMode: true,
        backLabel: "← 遊樂場",
        onBack: () => { if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio(); _blState = null; openEnglishPlaygroundHub(); }
      });
    }

    document.querySelectorAll(".btn-bl-tier").forEach(b => b.addEventListener("click", () => {
      const nt = Number(b.dataset.pgTier);
      if (nt !== st.tier) { if (typeof SFX !== "undefined") SFX.click(); openSentenceBlocksGame(nt); }
    }));
    document.querySelectorAll(".btn-bl-pick").forEach(b => b.addEventListener("click", () => {
      if (st.solved) return;
      const uid = b.dataset.poolUid;
      const idx = st.pool.findIndex(x => x.uid === uid);
      if (idx === -1) return;
      const [blk] = st.pool.splice(idx, 1);
      st.placed.push(blk);
      st.feedback = "";
      _speakEn(blk.text.replace(/[.?!]+$/, ""), 0.94);
      renderSentenceBlocksView(false);
    }));
    document.querySelectorAll(".btn-bl-remove").forEach(b => b.addEventListener("click", () => {
      if (st.solved) return;
      const sIdx = Number(b.dataset.slotIdx);
      if (st.lockedIndices.has(sIdx)) return;
      if (typeof SFX !== "undefined") SFX.click();
      const [blk] = st.placed.splice(sIdx, 1);
      if (blk) st.pool.push(blk);
      const newLocks = new Set();
      st.lockedIndices.forEach(li => { if (li < sIdx) newLocks.add(li); });
      st.lockedIndices = newLocks;
      st.feedback = "";
      renderSentenceBlocksView(false);
    }));
    const resetBtn = document.getElementById("btn-bl-reset");
    if (resetBtn) resetBtn.addEventListener("click", () => {
      if (typeof SFX !== "undefined") SFX.click();
      st.placed.forEach(blk => st.pool.push(blk));
      st.placed = [];
      st.lockedIndices = new Set();
      st.feedback = "";
      renderSentenceBlocksView(false);
    });
    const checkBtn = document.getElementById("btn-bl-check");
    if (checkBtn) checkBtn.addEventListener("click", () => {
      if (st.pool.length > 0) return;
      const isCorrect = st.placed.every((blk, i) => blk.text === q.chunks[i]);
      if (isCorrect) {
        if (typeof SFX !== "undefined") SFX.win();
        st.solved = true;
        st.feedback = `✨ 完美拼成！"${fullSentence}"`;
        st.feedbackType = "ok";
        renderSentenceBlocksView(false);
      } else {
        if (typeof SFX !== "undefined") SFX.wrong();
        st.usedAnyHint = true;
        const nextPlaced = [];
        const nextLocks = new Set();
        st.placed.forEach((blk, i) => {
          if (blk.text === q.chunks[i] && nextPlaced.length === i) {
            nextLocks.add(i);
            nextPlaced.push(blk);
          } else {
            st.pool.push(blk);
          }
        });
        st.placed = nextPlaced;
        st.lockedIndices = nextLocks;
        st.feedback = `💡 小提示：${q.hint}`;
        st.feedbackType = "warn";
        renderSentenceBlocksView(false);
      }
    });
    const sayFullBtn = document.getElementById("btn-bl-say-full");
    if (sayFullBtn) sayFullBtn.addEventListener("click", () => { _speakEn(fullSentence, 0.9); });
    const nextBtn = document.getElementById("btn-bl-next");
    if (nextBtn) nextBtn.addEventListener("click", () => {
      if (typeof SFX !== "undefined") SFX.click();
      if (st.idx + 1 >= st.list.length) {
        const badgeKey = !st.usedAnyHint ? "rainbowBuilder" : null;
        const notes = st.list.map(item => ({ en: item.chunks.join(" "), zh: item.zh }));
        const tierNow = st.tier;
        _blState = null;
        renderEnPlaygroundVictory({
          gameKey: "blocks",
          gameTitle: "句子魔法積木",
          tier: tierNow,
          badgeKey,
          badgeLabel: "🌈 彩虹建築師",
          notes,
          onReplay: () => openSentenceBlocksGame(tierNow)
        });
      } else {
        st.idx += 1;
        _setupBlockQuestion();
        renderSentenceBlocksView(false);
      }
    });
  }


  // ====== 3.5 SHARED VOCAB LOADER & HELPERS (Phase 2/3) ======
  function _stopAudioSafe() {
    if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
    else if (typeof stopAllSpeechAndAudio === "function") stopAllSpeechAndAudio();
    else if (window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch (_) {} }
  }

  function _resolveCin(s) {
    return (typeof resolveHeroStoryText === "function") ? resolveHeroStoryText(s) : String(s || "").replace(/\{\{CIN_ZH\}\}/g, "神秘好友").replace(/\{\{CIN_EN\}\}/g, "friend");
  }

  function _getVocabList() {
    if (!Array.isArray(window.SANRIO_EN_VOCAB_1000)) return [];
    return window.SANRIO_EN_VOCAB_1000
      .filter(x => Array.isArray(x) && x[0] && x[1] && x[2] && Number(x[3]) <= 2)
      .map(x => ({
        word: String(x[0]).trim(),
        key: String(x[0]).trim().toLowerCase(),
        zh: String(x[1]).trim(),
        cat: String(x[2]).trim(),
        level: Number(x[3]) || 1,
        icon: String(x[4] || "")
      }));
  }

  function _ensureVocabReady(title, onReady) {
    const existing = _getVocabList();
    if (existing.length > 0) {
      onReady(existing);
      return;
    }
    showModal(title, `
      <div class="py-10 text-center space-y-3">
        <div class="text-sm font-black text-[#7A2044]">${_wc("✨ 正在準備英文單字小卡片…")}</div>
        <div class="text-xs font-bold text-stone-500">請稍候一下下喔！</div>
      </div>
    `, false, {
      gameMode: true,
      focusBackdrop: true,
      backLabel: "← 遊樂場",
      onBack: () => { _stopAudioSafe(); openEnglishPlaygroundHub(); }
    });
    if (typeof loadEnVocab1000Bank === "function") {
      loadEnVocab1000Bank().then(() => {
        const loaded = _getVocabList();
        if (loaded.length > 0) onReady(loaded);
        else {
          showModal(title, `
            <div class="py-8 text-center space-y-3">
              <div class="text-sm font-black text-rose-700">${_wc("⚠️ 單字庫暫時沒載入成功，請檢查網路再試一次！")}</div>
              <button id="btn-pg-vocab-retry" type="button" class="sanrio-btn px-5 py-2 rounded-2xl bg-[#FAD9E6] border-2 border-[#DF8EAA] text-[#7A2044] text-sm font-black">重新載入</button>
            </div>
          `, false, {
            gameMode: true,
            focusBackdrop: true,
            backLabel: "← 遊樂場",
            onBack: () => { _stopAudioSafe(); openEnglishPlaygroundHub(); }
          });
          const rb = document.getElementById("btn-pg-vocab-retry");
          if (rb) rb.addEventListener("click", () => { if (typeof SFX !== "undefined") SFX.click(); _ensureVocabReady(title, onReady); });
        }
      });
    }
  }

  function _renderWordIcon(iconStr, cls = "w-6 h-6 inline-block object-contain") {
    if (!iconStr) return "";
    if (typeof renderWatercolorTextHtml === "function") return renderWatercolorTextHtml(iconStr, cls);
    return _esc(iconStr);
  }

  // ====== 4. GAME 3: GUESS WHO (猜猜我是誰・英英線索推論) ======
  const PG_BANNER_GUESS = "./assets/images/en_guess_who_banner.webp";

  const GUESS_WHO_CURATED = {
    1: [
      { word: "apple", clues: ["I am a sweet red fruit.", "You can eat me for a snack."] },
      { word: "banana", clues: ["I am a long yellow fruit.", "Monkeys love to eat me."] },
      { word: "dog", clues: ["I am a cute pet.", "I say woof and wag my tail."] },
      { word: "cat", clues: ["I am a soft little pet.", "I say meow and love fish."] },
      { word: "sun", clues: ["I am big and bright in the sky.", "I make the day warm."] },
      { word: "bus", clues: ["I am a big car with many seats.", "Kids take me to school."] },
      { word: "bird", clues: ["I have two wings and feathers.", "I can fly high in the sky."] },
      { word: "fish", clues: ["I live in the water.", "I can swim very fast."] },
      { word: "milk", clues: ["I am a white drink.", "You can drink me for breakfast."] },
      { word: "cake", clues: ["I am soft and very sweet.", "People eat me on a birthday."] },
      { word: "frog", clues: ["I am small and green.", "I can jump and swim in water."] },
      { word: "book", clues: ["I have many paper pages.", "You can read fun stories in me."] }
    ],
    2: [
      { word: "elephant", clues: ["I am a huge gray animal.", "I have two very big ears.", "I use my long nose to drink water."] },
      { word: "giraffe", clues: ["I am a very tall animal.", "I have brown spots on my body.", "My long neck helps me eat high leaves."] },
      { word: "library", clues: ["I am a very quiet place.", "There are many shelves inside me.", "You can borrow books here for free."] },
      { word: "umbrella", clues: ["You hold me in your hand.", "You open me when the sky is gray.", "I keep you dry on rainy days."] },
      { word: "rabbit", clues: ["I am a soft furry animal.", "I have two very long ears.", "I like to hop and eat carrots."] },
      { word: "train", clues: ["I am very long and fast.", "I run on steel tracks.", "People wait for me at a station."] },
      { word: "pizza", clues: ["I am round and hot.", "I have cheese and tomato on top.", "Friends like to share slices of me."] },
      { word: "clock", clues: ["I have numbers from one to twelve.", "I have hands that move around.", "I help you know what time it is."] },
      { word: "panda", clues: ["I am a cute black and white bear.", "I live in the bamboo forest.", "I love eating green bamboo every day."] },
      { word: "rainbow", clues: ["I appear in the sky after rain.", "I look like a big colorful bridge.", "I have seven bright colors."] },
      { word: "bakery", clues: ["I am a warm shop on the street.", "I smell like sweet butter and sugar.", "You can buy fresh bread and cakes here."] },
      { word: "turtle", clues: ["I walk very slowly on land.", "I can also swim in the water.", "I carry a hard house on my back."] }
    ],
    3: [
      { word: "hospital", clues: ["I am an important building in a city.", "I stay open day and night.", "Doctors and nurses help sick people here."] },
      { word: "dictionary", clues: ["I am a thick book on your desk.", "My words are listed from A to Z.", "You check me to learn what a new word means."] },
      { word: "kangaroo", clues: ["I live in a sunny land far away.", "I have very strong back legs to jump.", "I carry my baby in a front pocket."] },
      { word: "museum", clues: ["I am a quiet place for visitors.", "You can see old art and history inside.", "Students often take a school trip to me."] },
      { word: "watermelon", clues: ["I am heavy, round, and green outside.", "Inside, I am bright red and juicy.", "People love eating me on hot summer days."] },
      { word: "airport", clues: ["I am a huge and busy place.", "Travelers bring suitcases here.", "Airplanes take off and land here every day."] },
      { word: "fireman", clues: ["I wear a strong helmet and heavy coat.", "I ride a loud red truck to help people.", "I use water to stop dangerous fires."] },
      { word: "refrigerator", alias: "fridge", clues: ["I stand quietly in the kitchen.", "It is always very cold inside me.", "I keep milk, fruit, and food fresh."] },
      { word: "typhoon", clues: ["I usually come in summer or autumn.", "I bring very strong winds and heavy rain.", "People stay safely indoors when I arrive."] },
      { word: "backpack", alias: "bag", clues: ["You carry me to school every morning.", "I hold your books, pens, and water bottle.", "You can put me on your shoulders or hold me."] },
      { word: "supermarket", clues: ["I am a bright store with many aisles.", "You push a shopping cart inside me.", "Families buy fruit, snacks, and drinks here."] },
      { word: "koala", clues: ["I am a sleepy gray animal.", "I spend almost all day up in trees.", "I love eating fresh green tree leaves."] }
    ]
  };

  const GW_CAT_EN = {
    "動物世界": { en: "an animal", hint: "a living creature" },
    "食物與飲品": { en: "a food or drink", hint: "something you can eat or drink" },
    "地點與交通": { en: "a place or vehicle", hint: "something about going places" },
    "家庭與人物": { en: "a person or family member", hint: "someone you may know" },
    "家庭與居家": { en: "something at home", hint: "a thing or room in a house" },
    "服飾與物品": { en: "something you wear or use", hint: "an everyday item" },
    "職業與學習": { en: "about school or jobs", hint: "something for learning or working" },
    "自然與天氣": { en: "in nature or weather", hint: "something you see outside" },
    "顏色與形狀": { en: "a color or shape", hint: "something you see in art" },
    "休閒與運動": { en: "a fun hobby or sport", hint: "something you do for fun" }
  };

  const _gwSessionRecent = [];
  let _gwState = null;

  function _safeClueCheck(clues, ansWord) {
    const root = ansWord.toLowerCase().replace(/[^a-z]/g, "");
    if (!root) return true;
    return clues.every(c => !c.toLowerCase().includes(root));
  }

  function _buildDynamicGuessItem(entry, tier, vocab) {
    const catMeta = GW_CAT_EN[entry.cat] || { en: "an everyday word", hint: "a common English word" };
    const cleanW = entry.word.replace(/[^A-Za-z]/g, "");
    const firstL = cleanW.charAt(0).toUpperCase();
    const lastL = cleanW.charAt(cleanW.length - 1).toUpperCase();
    const len = cleanW.length;

    let clues = [];
    if (tier === 1) {
      clues = [
        `I am ${catMeta.en}.`,
        `My name starts with "${firstL}" and has ${len} letters.`
      ];
    } else if (tier === 2) {
      clues = [
        `I am ${catMeta.en}.`,
        `You can think of ${catMeta.hint}.`,
        `My English word starts with "${firstL}" and has ${len} letters.`
      ];
    } else {
      clues = [
        `Think about ${catMeta.hint}.`,
        `My word has ${len} letters and ends with "${lastL}".`,
        `I am ${catMeta.en} starting with the letter "${firstL}".`
      ];
    }

    // Pick 3 distractors from same category first, then same level
    const sameCat = _shuffle(vocab.filter(v => v.key !== entry.key && v.cat === entry.cat && /^[A-Za-z ]{2,16}$/.test(v.word)));
    const otherCat = _shuffle(vocab.filter(v => v.key !== entry.key && v.cat !== entry.cat && /^[A-Za-z ]{2,16}$/.test(v.word)));
    const dist = [];
    for (const cand of [...sameCat, ...otherCat]) {
      if (dist.length >= 3) break;
      if (!dist.some(d => d.key === cand.key)) dist.push(cand);
    }
    return {
      answer: entry,
      clues,
      options: _shuffle([entry, ...dist]),
      isDynamic: true
    };
  }

  function _generateGuessWhoRound(tier, vocab) {
    const pg = ensureEnPlaygroundState();
    const solvedSet = new Set(pg.solvedGuessWho || []);
    const recentSet = new Set(_gwSessionRecent.slice(-15));
    const vMap = Object.fromEntries(vocab.map(v => [v.key, v]));

    // 1. Pick 3 curated riddles (prioritize unsolved & not recent)
    const curatedPool = (GUESS_WHO_CURATED[tier] || GUESS_WHO_CURATED[2])
      .map(c => {
        const lookupKey = (c.alias || c.word).toLowerCase();
        const vEntry = vMap[lookupKey] || vMap[c.word.toLowerCase()];
        if (!vEntry) return null;
        return { answer: vEntry, clues: c.clues, isDynamic: false };
      })
      .filter(Boolean);

    const sortPriority = (arr) => {
      const a1 = _shuffle(arr.filter(x => !solvedSet.has(x.answer.key) && !recentSet.has(x.answer.key)));
      const a2 = _shuffle(arr.filter(x => !solvedSet.has(x.answer.key) && recentSet.has(x.answer.key)));
      const a3 = _shuffle(arr.filter(x => solvedSet.has(x.answer.key) && !recentSet.has(x.answer.key)));
      const a4 = _shuffle(arr.filter(x => solvedSet.has(x.answer.key) && recentSet.has(x.answer.key)));
      return [...a1, ...a2, ...a3, ...a4];
    };

    const pickedCurated = sortPriority(curatedPool).slice(0, 3).map(item => {
      const sameCat = _shuffle(vocab.filter(v => v.key !== item.answer.key && v.cat === item.answer.cat && /^[A-Za-z ]{2,16}$/.test(v.word)));
      const otherCat = _shuffle(vocab.filter(v => v.key !== item.answer.key && v.cat !== item.answer.cat && /^[A-Za-z ]{2,16}$/.test(v.word)));
      const dist = [...sameCat, ...otherCat].slice(0, 3);
      return { ...item, options: _shuffle([item.answer, ...dist]) };
    });

    const usedKeys = new Set(pickedCurated.map(x => x.answer.key));

    // 2. Pick 2 dynamic vocab items from concrete categories
    const dynCats = Object.keys(GW_CAT_EN);
    const dynCandidates = vocab.filter(v =>
      !usedKeys.has(v.key) &&
      dynCats.includes(v.cat) &&
      /^[A-Za-z]{3,12}$/.test(v.word) &&
      (tier === 1 ? v.level === 1 : true)
    );
    const dynOrdered = sortPriority(dynCandidates.map(v => ({ answer: v }))).map(x => x.answer);
    const pickedDyn = [];
    for (const v of dynOrdered) {
      if (pickedDyn.length >= 2) break;
      const item = _buildDynamicGuessItem(v, tier, vocab);
      if (_safeClueCheck(item.clues, v.word)) {
        pickedDyn.push(item);
        usedKeys.add(v.key);
      }
    }

    const round = _shuffle([...pickedCurated, ...pickedDyn]).slice(0, 5);
    round.forEach(r => {
      _gwSessionRecent.push(r.answer.key);
      if (_gwSessionRecent.length > 30) _gwSessionRecent.shift();
    });
    return round;
  }

  function openGuessWhoGame(tier) {
    const t = [1, 2, 3].includes(Number(tier)) ? Number(tier) : getDefaultEnPlaygroundTier();
    _ensureVocabReady("🔍 猜猜我是誰", (vocab) => {
      const list = _generateGuessWhoRound(t, vocab);
      _gwState = {
        tier: t,
        idx: 0,
        list,
        revealedClues: 1,
        wrongKeys: [],
        solved: false,
        starsEarned: 0,
        totalStars: 0,
        totalWrong: 0,
        finished: false,
        feedback: ""
      };
      renderGuessWhoShell();
    });
  }

  function renderGuessWhoShell() {
    if (!_gwState) return;
    const st = _gwState;
    const innerHtml = `
      <div id="pg-guess-shell" class="space-y-2.5">
        ${renderTierSelectorHtml(st.tier, "btn-gw-tier")}
        <div class="flex items-center gap-2 px-0.5">
          <div id="gw-progress-bar" class="grid grid-cols-5 gap-1.5 flex-1"></div>
          <span id="gw-progress-txt" class="text-[11px] font-black text-[#7A4A0A] shrink-0"></span>
        </div>

        <!-- Upper 16:9 Stage: Detective Tent Desk -->
        <div class="rounded-2xl border-2 border-[#E8C98A] overflow-hidden shadow-2xs bg-[#FFFDF5]">
          <div class="relative w-full aspect-[16/9] max-h-[188px] overflow-hidden select-none">
            <img src="${PG_BANNER_GUESS}" alt="猜猜我是誰偵探書桌" class="w-full h-full object-cover object-center pointer-events-none" />
            <div id="gw-stage-desk" class="absolute left-1/2 bottom-2 -translate-x-1/2 w-[54%] max-w-[230px] flex justify-center pointer-events-none"></div>
          </div>
        </div>

        <!-- Lower #FFFDF9 Operation Area -->
        <div id="gw-clues-box" class="p-2.5 rounded-2xl bg-[#FFFDF9] border-2 border-[#EAD4A5] space-y-2"></div>
        <div id="gw-feedback-box" class="hidden"></div>
        <div id="gw-options-box" class="grid grid-cols-2 gap-2"></div>
        <div id="gw-cta-box" class="pt-0.5"></div>
      </div>
    `;

    showModal("🔍 猜猜我是誰", innerHtml, false, {
      gameMode: true,
      focusBackdrop: true,
      backLabel: "← 遊樂場",
      onBack: () => { _stopAudioSafe(); _gwState = null; openEnglishPlaygroundHub(); }
    });

    document.querySelectorAll(".btn-gw-tier").forEach(b => b.addEventListener("click", () => {
      const nt = Number(b.dataset.pgTier);
      if (nt !== st.tier) { _stopAudioSafe(); if (typeof SFX !== "undefined") SFX.click(); openGuessWhoGame(nt); }
    }));

    updateGuessWhoDom();
  }

  function updateGuessWhoDom() {
    if (!_gwState) return;
    const st = _gwState;
    const q = st.list[st.idx];
    if (!q) return;

    // 1. Progress bar
    const pBar = document.getElementById("gw-progress-bar");
    if (pBar) {
      pBar.innerHTML = st.list.map((_, i) => {
        const done = i < st.idx || (i === st.idx && st.solved);
        const cur = i === st.idx && !st.solved;
        return `<div class="h-2 rounded-full transition-all ${done ? "bg-amber-400" : (cur ? "bg-amber-300 animate-pulse" : "bg-amber-100")}"></div>`;
      }).join("");
    }
    const pTxt = document.getElementById("gw-progress-txt");
    if (pTxt) pTxt.textContent = `第 ${st.idx + 1} / ${st.list.length} 題`;

    // 2. Stage desk center focal overlay (local update only)
    const desk = document.getElementById("gw-stage-desk");
    if (desk) {
      if (st.solved) {
        const starIcons = "⭐".repeat(st.starsEarned || 1);
        desk.innerHTML = `
          <div class="px-3 py-1.5 rounded-2xl bg-[#FFFDF9]/95 border-2 border-[#E5B85B] shadow-md text-center flex items-center gap-2 animate-bounce">
            <span class="text-2xl leading-none shrink-0">${_renderWordIcon(q.answer.icon, "w-7 h-7 object-contain")}</span>
            <div class="text-left min-w-0">
              <div class="text-xs sm:text-sm font-black text-[#7A4A0A] leading-tight truncate">${_esc(q.answer.word)}</div>
              <div class="text-[10.5px] font-bold text-stone-600 leading-tight truncate">${_esc(q.answer.zh)} ${_wc(starIcons, "w-3 h-3 inline-block object-contain align-[-1px]")}</div>
            </div>
          </div>
        `;
      } else {
        desk.innerHTML = `
          <div class="px-3 py-1 rounded-2xl bg-[#FFFDF9]/92 border-2 border-[#E5C687] shadow-sm inline-flex items-center gap-1.5">
            ${_wc("❓", "w-5 h-5 object-contain shrink-0")}
            <span class="text-xs font-black text-[#7A4A0A] whitespace-nowrap">線索 ${st.revealedClues} / ${q.clues.length}</span>
          </div>
        `;
      }
    }

    // 3. Clues box
    const cluesBox = document.getElementById("gw-clues-box");
    if (cluesBox) {
      const shownClues = q.clues.slice(0, st.revealedClues);
      const canRevealMore = !st.solved && st.revealedClues < q.clues.length;
      cluesBox.innerHTML = `
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-black text-[#7A4A0A]">${_wc("💡 偵探線索筆記")}</span>
          <span class="text-[10.5px] font-bold text-stone-500">越早猜對星越多！</span>
        </div>
        <div class="space-y-1.5">
          ${shownClues.map((c, ci) => `
            <div class="p-2 rounded-xl bg-[#FFF8E7] border border-[#EAD4A5] flex items-center justify-between gap-2">
              <div class="min-w-0 flex-1">
                <span class="inline-block px-1.5 py-0.2 rounded-full bg-white border border-[#E5C687] text-[10px] font-black text-[#7A4A0A] mr-1">線索 ${ci + 1}</span>
                <span class="pg-gw-clue text-[15px] sm:text-base font-black text-stone-800 leading-snug">${_esc(c)}</span>
              </div>
              <div class="flex items-center gap-1 shrink-0">
                <button type="button" data-gw-say="${ci}" class="btn-gw-say sanrio-btn px-2 py-1 rounded-xl bg-white hover:bg-amber-50 border border-[#E5C687] text-[#7A4A0A] text-[11px] font-black inline-flex items-center gap-0.5" title="正常朗讀">${_wc("🔊", "w-3.5 h-3.5 inline-block object-contain")}</button>
                <button type="button" data-gw-slow="${ci}" class="btn-gw-slow sanrio-btn px-2 py-1 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-900 text-[11px] font-black inline-flex items-center gap-0.5" title="慢速朗讀">${_wc("🐢", "w-3.5 h-3.5 inline-block object-contain")}</button>
              </div>
            </div>
          `).join("")}
        </div>
        ${canRevealMore ? `
          <button id="btn-gw-more-clue" type="button" class="sanrio-btn w-full py-2 rounded-xl bg-[#FFF3D6] hover:bg-[#FDE8BA] border border-[#E3BE74] text-[#7A4A0A] text-sm font-black">
            ${_wc(`🔍 翻開第 ${st.revealedClues + 1} 句線索`)}
          </button>
        ` : ""}
      `;

      cluesBox.querySelectorAll(".btn-gw-say").forEach(b => b.addEventListener("click", () => {
        const ci = Number(b.dataset.gwSay);
        if (q.clues[ci]) _speakEn(q.clues[ci], 0.92);
      }));
      cluesBox.querySelectorAll(".btn-gw-slow").forEach(b => b.addEventListener("click", () => {
        const ci = Number(b.dataset.gwSlow);
        if (q.clues[ci]) _speakEn(q.clues[ci], 0.68);
      }));
      const moreBtn = document.getElementById("btn-gw-more-clue");
      if (moreBtn) moreBtn.addEventListener("click", () => {
        if (typeof SFX !== "undefined") SFX.click();
        st.revealedClues = Math.min(q.clues.length, st.revealedClues + 1);
        updateGuessWhoDom();
      });
    }

    // 4. Feedback box
    const fbBox = document.getElementById("gw-feedback-box");
    if (fbBox) {
      if (st.feedback) {
        fbBox.className = st.solved
          ? "p-2 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs sm:text-sm font-black text-center"
          : "p-2 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs font-black text-center";
        fbBox.innerHTML = _wc(st.feedback, "w-4 h-4 inline-block object-contain align-[-2px] mr-0.5");
      } else {
        fbBox.className = "hidden";
        fbBox.innerHTML = "";
      }
    }

    // 5. Options 2x2 grid (pure English word + mini speaker button)
    const optBox = document.getElementById("gw-options-box");
    if (optBox) {
      optBox.innerHTML = q.options.map((opt) => {
        const isWrong = st.wrongKeys.includes(opt.key);
        const isAns = st.solved && opt.key === q.answer.key;
        const cardCls = isAns
          ? "bg-emerald-50 border-emerald-400 text-emerald-900 ring-2 ring-emerald-200"
          : (isWrong
            ? "bg-stone-100 border-stone-200 text-stone-400 opacity-55"
            : "bg-[#FFFDF9] hover:bg-[#FFF8E7] border-[#E8C98A] text-stone-800 shadow-2xs");
        return `
          <div class="rounded-2xl border-2 p-1.5 flex items-center gap-1.5 transition-all ${cardCls}">
            <button type="button" data-gw-pick="${_esc(opt.key)}" ${(st.solved || isWrong) ? "disabled" : ""} class="btn-gw-pick flex-1 min-w-0 py-2 px-2 text-left rounded-xl font-black text-base sm:text-lg leading-tight truncate">
              ${_esc(opt.word)}${isAns ? ` <span class="text-xs font-bold text-emerald-700">(${_esc(opt.zh)})</span>` : ""}
            </button>
            <button type="button" data-gw-opt-say="${_esc(opt.word)}" class="btn-gw-opt-say sanrio-btn shrink-0 w-8 h-8 rounded-xl bg-white/90 hover:bg-sky-50 border border-sky-200 flex items-center justify-center" title="聽單字發音">
              ${_wc("🔊", "w-4 h-4 object-contain")}
            </button>
          </div>
        `;
      }).join("");

      optBox.querySelectorAll(".btn-gw-opt-say").forEach(b => b.addEventListener("click", (ev) => {
        ev.stopPropagation();
        _speakEn(b.dataset.gwOptSay, 0.92);
      }));
      optBox.querySelectorAll(".btn-gw-pick").forEach(b => b.addEventListener("click", () => {
        if (st.solved) return;
        const pickedKey = b.dataset.gwPick;
        if (st.wrongKeys.includes(pickedKey)) return;
        if (pickedKey === q.answer.key) {
          if (typeof SFX !== "undefined") SFX.win();
          st.solved = true;
          st.starsEarned = Math.max(1, 4 - st.revealedClues);
          st.totalStars += st.starsEarned;
          st.feedback = `🎉 猜對囉！答案就是 ${q.answer.word}（${q.answer.zh}）！`;
          const pg = ensureEnPlaygroundState();
          if (!Array.isArray(pg.solvedGuessWho)) pg.solvedGuessWho = [];
          if (!pg.solvedGuessWho.includes(q.answer.key)) {
            pg.solvedGuessWho.push(q.answer.key);
            if (typeof saveState === "function") saveState();
          }
          updateGuessWhoDom();
        } else {
          if (typeof SFX !== "undefined") SFX.wrong();
          st.wrongKeys.push(pickedKey);
          st.totalWrong += 1;
          if (st.revealedClues < q.clues.length) {
            st.revealedClues += 1;
            st.feedback = `💡 差一點點！小夥伴幫你翻開第 ${st.revealedClues} 句線索，再猜猜看喔～`;
          } else {
            st.feedback = `💡 不是這個喔！再聽一次上面的線索找找看吧～`;
          }
          updateGuessWhoDom();
        }
      }));
    }

    // 6. CTA button
    const ctaBox = document.getElementById("gw-cta-box");
    if (ctaBox) {
      if (st.solved) {
        const isLast = st.idx + 1 >= st.list.length;
        ctaBox.innerHTML = `
          <button id="btn-gw-next" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#D6F3E6] to-[#FFF3CC] hover:from-[#C3ECDA] hover:to-[#FDE7A8] border-2 border-[#79C7A6] text-[#16543E] font-black text-sm sm:text-base shadow-xs">
            ${isLast ? _wc("🎉 領取小偵探獎勵！") : "下一道謎題 ➜"}
          </button>
        `;
        const nb = document.getElementById("btn-gw-next");
        if (nb) {
          requestAnimationFrame(() => { try { nb.scrollIntoView({ behavior: "smooth", block: "nearest" }); } catch (_) {} });
          nb.addEventListener("click", () => {
          _stopAudioSafe();
          if (typeof SFX !== "undefined") SFX.click();
          if (st.idx + 1 >= st.list.length) {
            if (st.finished) return;
            st.finished = true;
            const badgeKey = (st.totalStars >= 12 || st.totalWrong === 0) ? "detective" : null;
            const notes = st.list.map(it => ({ en: `${it.answer.word} — ${it.clues[0]}`, zh: `${it.answer.zh}（${it.answer.cat}）` }));
            const tierNow = st.tier;
            _gwState = null;
            renderEnPlaygroundVictory({
              gameKey: "guessWho",
              gameTitle: "猜猜我是誰",
              tier: tierNow,
              badgeKey,
              badgeLabel: "🔍 星光小偵探",
              notes,
              onReplay: () => openGuessWhoGame(tierNow)
            });
          } else {
            st.idx += 1;
            st.revealedClues = 1;
            st.wrongKeys = [];
            st.solved = false;
            st.starsEarned = 0;
            st.feedback = "";
            updateGuessWhoDom();
          }
        });
        }
      } else {
        ctaBox.innerHTML = "";
      }
    }
  }

  // ====== 5. GAME 4: ODD ONE OUT (誰是臥底・單字語意分類) ======
  const PG_BANNER_ODD = "./assets/images/en_odd_one_out_banner.webp";

  // High-purity concrete categories for Tier 1 & 2 (verbs excluded)
  const ODD_SAFE_CATS = {
    "動物世界": { label: "動物", en: "an animal", exp: (w) => `${w} is not an animal.` },
    "食物與飲品": { label: "食物飲品", en: "food", exp: (w) => `${w} is not food.` },
    "地點與交通": { label: "交通地點", en: "a place or vehicle", exp: (w) => `${w} is not a place or vehicle.` },
    "家庭與人物": { label: "家人人物", en: "a person", exp: (w) => `${w} is not a person.` },
    "服飾與物品": { label: "穿戴或隨身物品", en: "something you wear or carry", exp: (w) => `${w} is not something you wear or carry.` },
    "顏色與形狀": { label: "顏色形狀", en: "a color or shape", exp: (w) => `${w} is not a color or shape.` },
    "自然與天氣": { label: "自然天氣", en: "nature", exp: (w) => `${w} is not nature.` },
    "數字與順序": { label: "數字", en: "a number", exp: (w) => `${w} is not a number.` }
  };
  const ODD_EXCLUDE_WORDS = new Set(["ride", "drive", "arrive", "send", "visit", "drink", "eat", "bite", "order", "taste", "grow", "count", "cook", "read", "write", "check", "ask", "borrow", "copy", "finish", "forget", "know", "learn", "lend", "pass", "prepare", "remember", "repeat", "spell", "study", "teach", "understand", "work", "color", "bat", "orange", "watch", "farm", "pet", "animal", "food", "fruit", "meat", "meal", "snack", "menu", "weather", "shape", "size", "space", "number", "name", "age", "people", "person", "family", "world", "place", "country", "traffic", "trip", "any", "some", "someone", "everyone", "nobody", "each", "every", "pair", "piece", "more", "most", "many", "much", "enough", "half", "last", "only", "another", "both", "stranger", "a few", "a little", "a lot"]);

  // Curated zero-controversy attribute sets for Tier 3 (and mixed into Tier 2)
  const ODD_CURATED_SETS = [
    { groupLabel: "飲料", groupEn: "a drink", group: ["milk", "juice", "water", "tea", "coffee", "soda"], spyPool: ["bread", "cake", "pizza", "rice", "cookie", "apple"], expEn: "Only this one is food, not a drink!", expZh: "其他三個都是飲料，只有它是固體食物！" },
    { groupLabel: "水果", groupEn: "a fruit", group: ["apple", "banana", "grape", "peach", "pear", "mango", "lemon", "strawberry", "watermelon", "pineapple"], spyPool: ["pizza", "hamburger", "noodles", "bread", "cheese", "steak"], expEn: "The other three are all sweet fruits!", expZh: "其他三個都是水果，只有它不是水果喔！" },
    { groupLabel: "會飛的", groupEn: "something that flies", group: ["bird", "bee", "airplane", "kite"], spyPool: ["dog", "fish", "turtle", "frog", "elephant", "bear"], expEn: "The other three can fly in the sky!", expZh: "其他三個都能飛上天空，只有它不會飛！" },
    { groupLabel: "交通工具", groupEn: "a vehicle", group: ["bus", "car", "bike", "train", "taxi", "boat", "ship", "truck", "airplane", "scooter"], spyPool: ["park", "zoo", "library", "hospital", "school", "bakery"], expEn: "The other three are vehicles for travel!", expZh: "其他三個都是交通工具，只有它是地點！" },
    { groupLabel: "地點場所", groupEn: "a place", group: ["park", "zoo", "school", "library", "hospital", "hotel", "museum", "bakery", "bookstore", "supermarket"], spyPool: ["bus", "train", "bike", "taxi", "car", "boat"], expEn: "The other three are places to visit!", expZh: "其他三個都是地點，只有它是交通工具！" },
    { groupLabel: "球類運動", groupEn: "a ball sport", group: ["basketball", "baseball", "soccer", "tennis", "volleyball", "badminton", "dodgeball"], spyPool: ["swim", "dance", "sing", "draw", "paint", "skate"], expEn: "The other three are ball or racket sports!", expZh: "其他三個都是球類運動，只有它不是！" },
    { groupLabel: "顏色", groupEn: "a color", group: ["red", "blue", "yellow", "green", "pink", "purple", "black", "white", "brown", "gray"], spyPool: ["circle", "square", "triangle", "diamond", "rectangle"], expEn: "The other three are colors, not shapes!", expZh: "其他三個都是顏色，只有它是形狀！" },
    { groupLabel: "形狀", groupEn: "a shape", group: ["circle", "square", "triangle", "diamond", "rectangle"], spyPool: ["red", "blue", "yellow", "green", "pink", "purple"], expEn: "The other three are shapes, not colors!", expZh: "其他三個都是形狀，只有它是顏色！" },
    { groupLabel: "文具用品", groupEn: "school supplies", group: ["book", "pen", "pencil", "eraser", "ruler", "crayon", "marker", "notebook", "scissors", "glue"], spyPool: ["doctor", "nurse", "teacher", "farmer", "driver", "singer"], expEn: "The other three are things for school!", expZh: "其他三個都是文具用品，只有它是職業！" },
    { groupLabel: "職業人物", groupEn: "a job", group: ["doctor", "nurse", "teacher", "farmer", "driver", "singer", "writer", "policeman", "fireman", "mailman"], spyPool: ["pencil", "eraser", "ruler", "book", "desk", "chair"], expEn: "The other three are jobs people do!", expZh: "其他三個都是職業，只有它是物品！" },
    { groupLabel: "穿在身上的服飾", groupEn: "clothing", group: ["hat", "dress", "shirt", "skirt", "pants", "shorts", "shoes", "boots", "socks"], spyPool: ["bed", "chair", "desk", "sofa", "table", "lamp"], expEn: "You can wear the other three!", expZh: "其他三個都可以穿戴在身上，只有它是家具！" },
    { groupLabel: "家裡家具家電", groupEn: "home furniture", group: ["bed", "chair", "desk", "sofa", "table", "lamp", "fridge", "fan"], spyPool: ["sun", "moon", "star", "cloud", "rain", "snow"], expEn: "The other three are things inside a home!", expZh: "其他三個都是家裡的家具家電，只有它在天空！" },
    { groupLabel: "水裡或兩棲動物", groupEn: "a water animal", group: ["fish", "frog", "turtle", "duck"], spyPool: ["lion", "tiger", "giraffe", "elephant", "zebra", "monkey"], expEn: "The other three love swimming in water!", expZh: "其他三個都愛在水裡游泳，只有它是草原動物！" },
    { groupLabel: "身體部位", groupEn: "a body part", group: ["ear", "eye", "foot", "hair", "hand", "head", "leg", "mouth", "nose"], spyPool: ["hat", "shoes", "socks", "glasses", "shirt", "dress"], expEn: "The other three are parts of your body!", expZh: "其他三個都是身體部位，只有它是穿戴物！" },
    { groupLabel: "天空自然現象", groupEn: "in the sky", group: ["sun", "moon", "star", "cloud", "rain", "snow", "rainbow"], spyPool: ["tree", "flower", "grass", "river", "lake", "mountain"], expEn: "You see the other three up in the sky!", expZh: "其他三個都在天空中，只有它在地面上！" },
    { groupLabel: "家庭成員", groupEn: "a family member", group: ["father", "mother", "brother", "sister", "grandfather", "grandmother", "uncle", "aunt", "cousin"], spyPool: ["teacher", "doctor", "nurse", "driver", "policeman", "singer"], expEn: "The other three are family members!", expZh: "其他三個都是家人，只有它是職業！" }
  ];

  let _oddState = null;

  function _generateOddOneRound(tier, vocab) {
    const vMap = Object.fromEntries(vocab.map(v => [v.key, v]));
    const round = [];

    if (tier === 3) {
      const pickedSets = _shuffle(ODD_CURATED_SETS).slice(0, 5);
      pickedSets.forEach(cs => {
        const gObjs = _shuffle(cs.group.map(w => vMap[w]).filter(Boolean)).slice(0, 3);
        const spyObj = _shuffle(cs.spyPool.map(w => vMap[w]).filter(Boolean))[0];
        if (gObjs.length === 3 && spyObj) {
          round.push({
            cards: _shuffle([...gObjs, spyObj]),
            spyKey: spyObj.key,
            groupLabel: cs.groupLabel,
            groupEn: cs.groupEn,
            expEn: cs.expEn,
            expZh: cs.expZh
          });
        }
      });
    } else {
      const safeCatKeys = Object.keys(ODD_SAFE_CATS);
      const byCat = {};
      safeCatKeys.forEach(c => {
        byCat[c] = vocab.filter(v =>
          v.cat === c &&
          !ODD_EXCLUDE_WORDS.has(v.key) &&
          /^[A-Za-z]{2,12}$/.test(v.word) &&
          (tier === 1 ? v.level === 1 : true)
        );
      });
      const validCats = safeCatKeys.filter(c => (byCat[c] || []).length >= 3);

      // Tier 2 mixes 2 curated life sub-groups + 3 dynamic cross-category sets
      if (tier === 2) {
        const subSets = _shuffle(ODD_CURATED_SETS.slice(0, 8)).slice(0, 2);
        subSets.forEach(cs => {
          const gObjs = _shuffle(cs.group.map(w => vMap[w]).filter(Boolean)).slice(0, 3);
          const spyObj = _shuffle(cs.spyPool.map(w => vMap[w]).filter(Boolean))[0];
          if (gObjs.length === 3 && spyObj) {
            round.push({
              cards: _shuffle([...gObjs, spyObj]),
              spyKey: spyObj.key,
              groupLabel: cs.groupLabel,
              groupEn: cs.groupEn,
              expEn: cs.expEn,
              expZh: cs.expZh
            });
          }
        });
      }

      const chosenCats = _shuffle(validCats);
      let ci = 0;
      while (round.length < 5 && ci < chosenCats.length * 2) {
        const mainCat = chosenCats[ci % chosenCats.length];
        ci += 1;
        const otherCats = validCats.filter(c => c !== mainCat);
        const spyCat = otherCats[Math.floor(Math.random() * otherCats.length)];
        const gObjs = _shuffle(byCat[mainCat]).slice(0, 3);
        const spyObj = _shuffle(byCat[spyCat])[0];
        if (gObjs.length === 3 && spyObj) {
          const meta = ODD_SAFE_CATS[mainCat];
          const spyMeta = ODD_SAFE_CATS[spyCat];
          round.push({
            cards: _shuffle([...gObjs, spyObj]),
            spyKey: spyObj.key,
            groupLabel: meta.label,
            groupEn: meta.en,
            expEn: `${_capFirst(spyObj.word)} is ${spyMeta.en}, not ${meta.en}!`,
            expZh: `其他三個都是【${meta.label}】，只有「${spyObj.zh}」是【${spyMeta.label}】！`
          });
        }
      }
    }
    return _shuffle(round).slice(0, 5);
  }

  function openOddOneOutGame(tier) {
    const t = [1, 2, 3].includes(Number(tier)) ? Number(tier) : getDefaultEnPlaygroundTier();
    _ensureVocabReady("🔎 誰是臥底", (vocab) => {
      const list = _generateOddOneRound(t, vocab);
      _oddState = {
        tier: t,
        idx: 0,
        list,
        wrongKeys: [],
        lastShakeKey: "",
        listeningKey: "",
        solved: false,
        starsEarned: 0,
        totalStars: 0,
        totalWrong: 0,
        finished: false,
        feedback: ""
      };
      renderOddOneShell();
    });
  }

  function renderOddOneShell() {
    if (!_oddState) return;
    const st = _oddState;
    const innerHtml = `
      <div id="pg-odd-shell" class="space-y-2.5">
        ${renderTierSelectorHtml(st.tier, "btn-odd-tier")}
        <div class="flex items-center gap-2 px-0.5">
          <div id="odd-progress-bar" class="grid grid-cols-5 gap-1.5 flex-1"></div>
          <span id="odd-progress-txt" class="text-[11px] font-black text-[#16543E] shrink-0"></span>
        </div>

        <!-- Upper 16:9 Stage: Garden Round Table -->
        <div class="rounded-2xl border-2 border-[#9ED4B8] overflow-hidden shadow-2xs bg-[#F3FBF6]">
          <div class="relative w-full aspect-[16/9] max-h-[188px] overflow-hidden select-none">
            <img src="${PG_BANNER_ODD}" alt="誰是臥底花園圓桌" class="w-full h-full object-cover object-center pointer-events-none" />
            <div id="odd-stage-table" class="absolute left-1/2 bottom-2.5 -translate-x-1/2 w-[56%] max-w-[240px] flex justify-center pointer-events-none"></div>
          </div>
        </div>

        <!-- Lower #FFFDF9 Operation Area -->
        <div id="odd-prompt-bar" class="px-3 py-2 rounded-2xl bg-[#F3FBF6] border border-[#B5E2CA] text-center text-sm sm:text-[15px] font-black text-[#16543E]"></div>
        <div id="odd-grid-box" class="grid grid-cols-2 gap-2"></div>
        <div id="odd-explain-box" class="hidden"></div>
        <div id="odd-cta-box" class="pt-0.5"></div>
      </div>
    `;

    showModal("🔎 誰是臥底", innerHtml, false, {
      gameMode: true,
      focusBackdrop: true,
      backLabel: "← 遊樂場",
      onBack: () => { _stopAudioSafe(); _oddState = null; openEnglishPlaygroundHub(); }
    });

    document.querySelectorAll(".btn-odd-tier").forEach(b => b.addEventListener("click", () => {
      const nt = Number(b.dataset.pgTier);
      if (nt !== st.tier) { _stopAudioSafe(); if (typeof SFX !== "undefined") SFX.click(); openOddOneOutGame(nt); }
    }));

    updateOddOneDom();
  }

  function updateOddOneDom() {
    if (!_oddState) return;
    const st = _oddState;
    const q = st.list[st.idx];
    if (!q) return;
    const spyObj = q.cards.find(c => c.key === q.spyKey) || q.cards[0];

    // 1. Progress
    const pBar = document.getElementById("odd-progress-bar");
    if (pBar) {
      pBar.innerHTML = st.list.map((_, i) => {
        const done = i < st.idx || (i === st.idx && st.solved);
        const cur = i === st.idx && !st.solved;
        return `<div class="h-2 rounded-full transition-all ${done ? "bg-emerald-400" : (cur ? "bg-teal-300 animate-pulse" : "bg-emerald-100")}"></div>`;
      }).join("");
    }
    const pTxt = document.getElementById("odd-progress-txt");
    if (pTxt) pTxt.textContent = `第 ${st.idx + 1} / ${st.list.length} 題`;

    // 2. Stage Round Table Center (4 face-down mini cards -> 1 enlarged spy reveal!)
    const tbl = document.getElementById("odd-stage-table");
    if (tbl) {
      if (st.solved) {
        const starIcons = "⭐".repeat(st.starsEarned || 1);
        tbl.innerHTML = `
          <div class="px-3 py-1.5 rounded-2xl bg-[#FFFDF9]/95 border-2 border-[#79C7A6] shadow-md flex items-center gap-2 animate-bounce">
            <span class="text-2xl leading-none shrink-0">${_renderWordIcon(spyObj.icon, "w-7 h-7 object-contain")}</span>
            <div class="text-left min-w-0">
              <div class="text-xs sm:text-sm font-black text-[#16543E] leading-tight truncate">${_esc(spyObj.word)}</div>
              <div class="text-[10.5px] font-bold text-stone-600 leading-tight truncate">${_esc(spyObj.zh)} ${_wc(starIcons, "w-3 h-3 inline-block object-contain align-[-1px]")}</div>
            </div>
          </div>
        `;
      } else {
        tbl.innerHTML = `
          <div class="flex items-center justify-center gap-1.5">
            ${q.cards.map((c, ci) => {
              const clearedInnocent = st.wrongKeys.includes(c.key);
              const isHearing = st.listeningKey === c.key;
              return `<div class="w-9 h-10 rounded-xl border-2 flex items-center justify-center shadow-xs transition-all ${clearedInnocent ? "bg-sky-50/90 border-sky-300 opacity-65" : (isHearing ? "bg-[#FFF3CC] border-[#E5B85B] scale-110" : "bg-[#FFFDF9]/95 border-[#9ED4B8]")}">
                ${clearedInnocent ? _wc("✅", "w-4 h-4 object-contain") : _wc("❓", "w-4 h-4 object-contain")}
              </div>`;
            }).join("")}
          </div>
        `;
      }
    }

    // 3. Prompt bar (hide redundant banner once solved so Next CTA stays cleanly in view)
    const prBar = document.getElementById("odd-prompt-bar");
    if (prBar) {
      if (st.solved) {
        prBar.classList.add("hidden");
        prBar.innerHTML = "";
      } else {
        prBar.classList.remove("hidden");
        prBar.innerHTML = _wc("🔎 4 個單字裡有 1 個和大家不一樣，找出誰是臥底吧！");
      }
    }

    // 4. 2x2 Cards
    const grid = document.getElementById("odd-grid-box");
    if (grid) {
      const showIconBeforeSolve = (st.tier === 1);
      grid.innerHTML = q.cards.map(c => {
        const isWrong = st.wrongKeys.includes(c.key);
        const isSpySolved = st.solved && c.key === q.spyKey;
        const shouldShake = st.lastShakeKey === c.key;
        const showIcon = showIconBeforeSolve || st.solved || isWrong;
        const cardCls = isSpySolved
          ? "bg-emerald-50 border-emerald-400 text-emerald-900 ring-2 ring-emerald-200"
          : (isWrong
            ? "bg-sky-50/80 border-sky-200 text-sky-900 opacity-85"
            : "bg-[#FFFDF9] hover:bg-[#F3FBF6] border-[#B5E2CA] text-stone-800 shadow-2xs");
        return `
          <div class="rounded-2xl border-2 ${st.solved ? "p-1.5 gap-1" : "p-2 gap-1.5"} flex flex-col justify-between transition-all ${cardCls} ${shouldShake ? "pg-card-shake" : ""}">
            <div class="flex items-center justify-between gap-1">
              <button type="button" data-odd-pick="${_esc(c.key)}" ${(st.solved || isWrong) ? "disabled" : ""} class="btn-odd-pick flex-1 min-w-0 py-1.5 px-1 text-left flex items-center gap-1.5">
                ${showIcon ? `<span class="text-xl leading-none shrink-0">${_renderWordIcon(c.icon, "w-6 h-6 object-contain")}</span>` : ""}
                <div class="min-w-0">
                  <div class="pg-odd-word text-base sm:text-lg font-black leading-tight truncate">${_esc(c.word)}</div>
                  ${(st.solved || isWrong) ? `<div class="text-[13px] font-bold text-stone-500 truncate">${_esc(c.zh)}</div>` : ""}
                </div>
              </button>
              <button type="button" data-odd-say="${_esc(c.key)}" data-odd-word="${_esc(c.word)}" class="btn-odd-say sanrio-btn shrink-0 w-8 h-8 rounded-xl bg-white hover:bg-sky-50 border border-sky-200 flex items-center justify-center" title="聽單字發音">
                ${_wc("🔊", "w-4 h-4 object-contain")}
              </button>
            </div>
            ${isWrong ? `<div class="px-2 py-0.5 rounded-lg bg-white/90 border border-sky-200 text-[10.5px] font-black text-sky-800 leading-snug">我是【${_esc(q.groupLabel)}】的夥伴喔！</div>` : ""}
            ${isSpySolved ? `<div class="px-2 py-0.5 rounded-lg bg-emerald-100 border border-emerald-300 text-[10.5px] font-black text-emerald-900">${_wc("🎯 抓到臥底！", "w-3.5 h-3.5 inline-block object-contain align-[-2px]")}</div>` : ""}
          </div>
        `;
      }).join("");

      grid.querySelectorAll(".btn-odd-say").forEach(b => b.addEventListener("click", (ev) => {
        ev.stopPropagation();
        st.listeningKey = b.dataset.oddSay;
        _speakEn(b.dataset.oddWord, 0.92);
        // Lightly highlight mini card on table without rebuilding grid
        const tEl = document.getElementById("odd-stage-table");
        if (tEl && !st.solved) updateOddOneDom();
      }));

      grid.querySelectorAll(".btn-odd-pick").forEach(b => b.addEventListener("click", () => {
        if (st.solved) return;
        const pk = b.dataset.oddPick;
        if (st.wrongKeys.includes(pk)) return;
        st.lastShakeKey = "";
        if (pk === q.spyKey) {
          if (typeof SFX !== "undefined") SFX.win();
          st.solved = true;
          st.starsEarned = Math.max(1, 3 - st.wrongKeys.length);
          st.totalStars += st.starsEarned;
          updateOddOneDom();
        } else {
          if (typeof SFX !== "undefined") SFX.wrong();
          st.wrongKeys.push(pk);
          st.totalWrong += 1;
          st.lastShakeKey = pk;
          updateOddOneDom();
        }
      }));
    }

    // 5. Explanation box (placed cleanly in lower #FFFDF9 zone with click-only speaker + manual next)
    const expBox = document.getElementById("odd-explain-box");
    if (expBox) {
      if (st.solved) {
        expBox.className = "p-2 rounded-2xl bg-emerald-50 border-2 border-emerald-300 flex items-center justify-between gap-2";
        expBox.innerHTML = `
          <div class="min-w-0 flex-1 text-left">
            <div class="text-sm sm:text-[15px] font-black text-emerald-950 leading-snug">${_esc(q.expEn)}</div>
            <div class="text-[13px] font-bold text-emerald-800 mt-0.5">${_esc(q.expZh)}</div>
          </div>
          <button id="btn-odd-exp-say" type="button" class="sanrio-btn shrink-0 px-2.5 py-1.5 rounded-xl bg-white hover:bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-black inline-flex items-center gap-1">
            ${_wc("🔊 聽解釋", "w-3.5 h-3.5 inline-block object-contain")}
          </button>
        `;
        const eb = document.getElementById("btn-odd-exp-say");
        if (eb) eb.addEventListener("click", () => _speakEn(q.expEn, 0.9));
      } else {
        expBox.className = "hidden";
        expBox.innerHTML = "";
      }
    }

    // 6. Manual Next CTA
    const ctaBox = document.getElementById("odd-cta-box");
    if (ctaBox) {
      if (st.solved) {
        const isLast = st.idx + 1 >= st.list.length;
        ctaBox.innerHTML = `
          <button id="btn-odd-next" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#D6F3E6] to-[#D7EFFA] hover:from-[#C3ECDA] hover:to-[#C2E5F7] border-2 border-[#79C7A6] text-[#16543E] font-black text-sm sm:text-base shadow-xs">
            ${isLast ? _wc("🎉 領取小隊長獎勵！") : "下一題 ➜"}
          </button>
        `;
        const nb = document.getElementById("btn-odd-next");
        if (nb) {
          requestAnimationFrame(() => { try { nb.scrollIntoView({ behavior: "smooth", block: "nearest" }); } catch (_) {} });
          nb.addEventListener("click", () => {
          _stopAudioSafe();
          if (typeof SFX !== "undefined") SFX.click();
          if (st.idx + 1 >= st.list.length) {
            if (st.finished) return;
            st.finished = true;
            const badgeKey = (st.totalWrong === 0 || st.totalStars >= 13) ? "eagleEye" : null;
            const notes = st.list.map(it => {
              const sp = it.cards.find(x => x.key === it.spyKey) || it.cards[0];
              return { en: `${sp.word} — ${it.expEn}`, zh: it.expZh };
            });
            const tierNow = st.tier;
            _oddState = null;
            renderEnPlaygroundVictory({
              gameKey: "oddOne",
              gameTitle: "誰是臥底",
              tier: tierNow,
              badgeKey,
              badgeLabel: "🎯 火眼金睛小隊長",
              notes,
              onReplay: () => openOddOneOutGame(tierNow)
            });
          } else {
            st.idx += 1;
            st.wrongKeys = [];
            st.lastShakeKey = "";
            st.listeningKey = "";
            st.solved = false;
            st.starsEarned = 0;
            updateOddOneDom();
          }
        });
        }
      } else {
        ctaBox.innerHTML = "";
      }
    }
  }

  // ====== 6. GAME 5: WORD CHAIN TRAIN (接龍火車・字首尾聽辨挑戰) ======
  const PG_BANNER_CHAIN = "./assets/images/en_word_chain_banner.webp";
  const WC_TARGET_CARS = 5;

  let _wcState = null;

  function _getChainVocabPool(tier, vocab) {
    return vocab.filter(v =>
      /^[A-Za-z]{3,11}$/.test(v.word) &&
      !v.key.endsWith("x") &&
      (tier === 1 ? v.level === 1 : true)
    );
  }

  function _buildChainStep(st) {
    const pool = st.pool;
    const used = new Set(st.cars.map(c => c.key));
    const prevCar = st.cars[st.cars.length - 1];
    const needLetter = prevCar.key.slice(-1);

    // Find valid next words starting with needLetter whose tail is also chainable
    const validNext = _shuffle(pool.filter(v => !used.has(v.key) && v.key.startsWith(needLetter)));
    if (validNext.length === 0) {
      // Forest Transfer Station auto-rescue!
      const fresh = _shuffle(pool.filter(v => !used.has(v.key)))[0];
      if (!fresh) return false;
      st.transferNotice = "前方遇到小溪彎道，列車長幫你換了一節星光轉接車廂！";
      st.cars[st.cars.length - 1] = fresh;
      return _buildChainStep(st);
    }

    let answer = validNext[0];
    let distractors = [];
    let categoryPrompt = "";

    if (st.tier === 3) {
      // Dual-condition: try to find 2 words starting with needLetter from DIFFERENT categories!
      const diffCatSameStart = validNext.find(v => v.key !== answer.key && v.cat !== answer.cat);
      const otherStart = _shuffle(pool.filter(v => !used.has(v.key) && !v.key.startsWith(needLetter)));
      if (diffCatSameStart && otherStart.length >= 1) {
        categoryPrompt = answer.cat;
        distractors = [diffCatSameStart, otherStart[0]];
      } else {
        distractors = otherStart.slice(0, 2);
      }
    } else {
      // Tier 1 & 2: distractors MUST start with different letters so listening identifies the right phonics head!
      const diffStart = _shuffle(pool.filter(v => !used.has(v.key) && !v.key.startsWith(needLetter)));
      const pickedLetters = new Set([needLetter]);
      for (const cand of diffStart) {
        const fl = cand.key.charAt(0);
        if (!pickedLetters.has(fl)) {
          pickedLetters.add(fl);
          distractors.push(cand);
        }
        if (distractors.length >= 2) break;
      }
    }

    st.stepAnswer = answer;
    st.stepCategory = categoryPrompt;
    st.stepCandidates = _shuffle([answer, ...distractors]);
    st.stepWrongKeys = [];
    st.stepHintUsed = false;
    st.stepEliminatedKey = "";
    st.stepSolved = false;
    return true;
  }

  function openWordChainGame(tier) {
    const t = [1, 2, 3].includes(Number(tier)) ? Number(tier) : getDefaultEnPlaygroundTier();
    _ensureVocabReady("🚂 接龍火車", (vocab) => {
      const pool = _getChainVocabPool(t, vocab);
      const starterPool = _shuffle(pool.filter(v => v.level === 1));
      const starter = starterPool[0] || pool[0];
      _wcState = {
        tier: t,
        pool,
        cars: [starter],
        stepAnswer: null,
        stepCategory: "",
        stepCandidates: [],
        stepWrongKeys: [],
        stepHintUsed: false,
        stepEliminatedKey: "",
        stepSolved: false,
        transferNotice: "",
        usedTransfer: false,
        totalWrong: 0,
        finished: false,
        feedback: ""
      };
      _buildChainStep(_wcState);
      renderWordChainShell();
    });
  }

  function renderWordChainShell() {
    if (!_wcState) return;
    const st = _wcState;
    const innerHtml = `
      <div id="pg-chain-shell" class="space-y-2.5">
        ${renderTierSelectorHtml(st.tier, "btn-wc-tier")}
        <div class="flex items-center gap-2 px-0.5">
          <div id="wc-progress-bar" class="grid grid-cols-5 gap-1.5 flex-1"></div>
          <span id="wc-progress-txt" class="text-[11px] font-black text-[#7A2044] shrink-0"></span>
        </div>

        <!-- Upper 16:9 Stage: Starlight Forest Station Platform -->
        <div class="rounded-2xl border-2 border-[#F0B8CC] overflow-hidden shadow-2xs bg-[#FFF5F8]">
          <div class="relative w-full aspect-[16/9] max-h-[188px] overflow-hidden select-none">
            <img src="${PG_BANNER_CHAIN}" alt="接龍火車森林月台" class="w-full h-full object-cover object-center pointer-events-none" />
            <div id="wc-platform-train" class="absolute inset-x-1.5 bottom-1.5 flex items-center justify-center gap-1 overflow-x-auto"></div>
          </div>
        </div>

        <!-- Lower #FFFDF9 Operation Area -->
        <div id="wc-target-box" class="p-2.5 rounded-2xl bg-[#FFFDF9] border-2 border-[#F2C6D6] space-y-1.5"></div>
        <div id="wc-feedback-box" class="hidden"></div>
        <div id="wc-candidates-box" class="grid grid-cols-1 sm:grid-cols-3 gap-2"></div>
        <div id="wc-rescue-box" class="flex items-center gap-2 pt-0.5"></div>
      </div>
    `;

    showModal("🚂 接龍火車", innerHtml, false, {
      gameMode: true,
      focusBackdrop: true,
      backLabel: "← 遊樂場",
      onBack: () => { _stopAudioSafe(); _wcState = null; openEnglishPlaygroundHub(); }
    });

    document.querySelectorAll(".btn-wc-tier").forEach(b => b.addEventListener("click", () => {
      const nt = Number(b.dataset.pgTier);
      if (nt !== st.tier) { _stopAudioSafe(); if (typeof SFX !== "undefined") SFX.click(); openWordChainGame(nt); }
    }));

    updateWordChainDom();
  }

  function _formatHighlightedWord(word, highlightHead, highlightTail) {
    const w = String(word || "");
    if (!w) return "";
    if (w.length === 1) return `<span class="text-rose-600 underline decoration-2">${_esc(w)}</span>`;
    const head = w.charAt(0);
    const mid = w.slice(1, -1);
    const tail = w.charAt(w.length - 1);
    return `${highlightHead ? `<span class="rounded bg-sky-100 text-sky-800 underline decoration-2">${_esc(head)}</span>` : _esc(head)}${_esc(mid)}${highlightTail ? `<span class="rounded bg-rose-100 text-rose-700 underline decoration-2">${_esc(tail)}</span>` : _esc(tail)}`;
  }

  function updateWordChainDom() {
    if (!_wcState) return;
    const st = _wcState;
    const curCount = st.cars.length;
    const allCoupled = curCount >= WC_TARGET_CARS;
    const prevCar = st.cars[curCount - 1];
    const needLetter = prevCar ? prevCar.key.slice(-1).toUpperCase() : "";

    // 1. Progress
    const pBar = document.getElementById("wc-progress-bar");
    if (pBar) {
      pBar.innerHTML = Array.from({ length: WC_TARGET_CARS }, (_, i) => {
        const done = i < curCount;
        const cur = i === curCount;
        return `<div class="h-2 rounded-full transition-all ${done ? "bg-pink-400" : (cur ? "bg-sky-300 animate-pulse" : "bg-pink-100")}"></div>`;
      }).join("");
    }
    const pTxt = document.getElementById("wc-progress-txt");
    if (pTxt) pTxt.textContent = `車廂 ${curCount} / ${WC_TARGET_CARS} 節`;

    // 2. Platform Train Cars (1..5)
    const plat = document.getElementById("wc-platform-train");
    if (plat) {
      plat.innerHTML = Array.from({ length: WC_TARGET_CARS }, (_, i) => {
        const car = st.cars[i];
        if (car) {
          const isLatest = i === curCount - 1;
          const hlHead = i > 0;
          const hlTail = isLatest && !allCoupled;
          return `
            <div class="px-2 py-1 rounded-xl bg-[#FFFDF9]/95 border-2 ${isLatest ? "border-[#E49BB2] shadow-sm" : "border-[#98C5EA]"} text-center shrink-0 min-w-[54px]">
              <div class="text-[11px] font-black text-stone-800 leading-tight">${_formatHighlightedWord(car.word, hlHead, hlTail)}</div>
              <div class="text-[9.5px] font-bold text-stone-500 leading-tight truncate max-w-[66px]">${_esc(car.zh)}</div>
            </div>
          `;
        }
        return `
          <div class="px-2 py-1 rounded-xl bg-white/70 border-2 border-dashed border-[#E8B8C8] text-center shrink-0 min-w-[44px]">
            <div class="text-[10px] font-black text-stone-400">第${i + 1}節</div>
          </div>
        `;
      }).join("");
    }

    // 3. Target prompt box
    const tBox = document.getElementById("wc-target-box");
    if (tBox) {
      if (allCoupled) {
        tBox.innerHTML = `
          <div class="text-center space-y-1">
            <div class="text-sm sm:text-base font-black text-emerald-800">${_wc("🚂 太棒了！5 節接龍小火車全部扣好出發囉！")}</div>
            <div class="text-xs font-bold text-stone-600">${st.cars.map(c => c.word).join(" → ")}</div>
          </div>
        `;
      } else {
        const prevFmt = _formatHighlightedWord(prevCar.word, curCount > 1, true);
        tBox.innerHTML = `
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <div class="text-[15px] sm:text-base font-black text-[#7A2044] leading-snug">
              上一節：<span class="px-1.5 py-0.5 rounded-lg bg-[#FFF5F8] border border-[#F0B8CC] text-stone-800">${prevFmt}</span>
              <span class="text-xs font-bold text-stone-500">(${_esc(prevCar.zh)})</span>
            </div>
            <button id="btn-wc-prev-say" type="button" class="sanrio-btn px-2.5 py-1 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-900 text-xs font-black inline-flex items-center gap-1 shrink-0">
              ${_wc("🔊 聽上一節", "w-3.5 h-3.5 inline-block object-contain")}
            </button>
          </div>
          <div class="text-[13.5px] sm:text-sm font-bold text-stone-700">
            ${st.stepCategory
              ? _wc(`🎯 找出「${needLetter}」開頭、而且是【${st.stepCategory}】的車廂！`)
              : _wc(`🔊 聽聽下面的聲音，找出「${needLetter}」開頭的車廂！`)}
          </div>
        `;
        const ps = document.getElementById("btn-wc-prev-say");
        if (ps) ps.addEventListener("click", () => _speakEn(prevCar.word, 0.9));
      }
    }

    // 4. Feedback / Transfer Station box
    const fbBox = document.getElementById("wc-feedback-box");
    if (fbBox) {
      const msg = st.transferNotice || st.feedback;
      if (msg) {
        fbBox.className = st.transferNotice
          ? "p-2 rounded-xl bg-sky-50 border border-sky-300 text-sky-900 text-xs font-black text-center"
          : (st.stepSolved || allCoupled
            ? "p-2 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-black text-center"
            : "p-2 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs font-black text-center");
        fbBox.innerHTML = _wc(msg, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5");
      } else {
        fbBox.className = "hidden";
        fbBox.innerHTML = "";
      }
    }

    // 5. Candidates (3 train cars)
    const candBox = document.getElementById("wc-candidates-box");
    if (candBox) {
      if (allCoupled) {
        candBox.innerHTML = "";
      } else {
        candBox.innerHTML = st.stepCandidates.map((cand, ci) => {
          const isWrong = st.stepWrongKeys.includes(cand.key) || st.stepEliminatedKey === cand.key;
          const isRevealed = isWrong;
          const showIcon = (st.tier === 1) || isRevealed;
          const cardCls = isWrong
            ? "bg-stone-100 border-stone-200 text-stone-400 opacity-50"
            : "bg-[#FFFDF9] hover:bg-[#FFF5F8] border-[#F0B8CC] text-stone-800 shadow-2xs";
          return `
            <div class="rounded-2xl border-2 p-2 flex sm:flex-col items-center justify-between gap-2 transition-all ${cardCls}">
              <button type="button" data-wc-say="${_esc(cand.word)}" class="btn-wc-say sanrio-btn px-3 py-2 rounded-xl bg-[#D7EFFA] hover:bg-[#C3E6F7] border border-[#7DBBE0] text-[#1A5478] text-sm sm:text-[15px] font-black inline-flex items-center justify-center gap-1 shrink-0 sm:w-full">
                ${_wc("🔊 聽發音", "w-4 h-4 inline-block object-contain")}
              </button>
              <button type="button" data-wc-pick="${_esc(cand.key)}" ${isWrong ? "disabled" : ""} class="btn-wc-pick flex-1 sm:w-full py-2 px-2.5 rounded-xl bg-white/90 hover:bg-[#FCE4EC] border border-[#EBBBC9] text-center font-black text-sm sm:text-[15px] flex items-center justify-center gap-1.5">
                ${showIcon ? `<span class="text-xl leading-none">${_renderWordIcon(cand.icon, "w-6 h-6 object-contain")}</span>` : ""}
                <span class="truncate">${isRevealed ? `${_esc(cand.word)} (${_esc(cand.zh)})` : `扣上車廂 ${ci + 1}`}</span>
              </button>
            </div>
          `;
        }).join("");

        candBox.querySelectorAll(".btn-wc-say").forEach(b => b.addEventListener("click", (ev) => {
          ev.stopPropagation();
          _speakEn(b.dataset.wcSay, st.tier === 1 ? 0.82 : 0.9);
        }));

        candBox.querySelectorAll(".btn-wc-pick").forEach(b => b.addEventListener("click", () => {
          if (allCoupled) return;
          const pk = b.dataset.wcPick;
          if (st.stepWrongKeys.includes(pk) || st.stepEliminatedKey === pk) return;
          st.transferNotice = "";
          if (pk === st.stepAnswer.key) {
            if (typeof SFX !== "undefined") SFX.win();
            st.cars.push(st.stepAnswer);
            if (st.cars.length < WC_TARGET_CARS) {
              st.feedback = `✅ 扣上「${st.stepAnswer.word}」（${st.stepAnswer.zh}）！`;
              _buildChainStep(st);
            } else {
              st.feedback = "";
            }
            updateWordChainDom();
          } else {
            if (typeof SFX !== "undefined") SFX.wrong();
            st.stepWrongKeys.push(pk);
            st.totalWrong += 1;
            const pickedObj = st.stepCandidates.find(x => x.key === pk);
            st.feedback = pickedObj
              ? `💡 「${pickedObj.word}」是 ${pickedObj.key.charAt(0).toUpperCase()} 開頭喔！我們要找 ${needLetter} 開頭的車廂～`
              : `💡 再點聽一次看看哪個是 ${needLetter} 開頭喔！`;
            updateWordChainDom();
          }
        }));
      }
    }

    // 6. Rescue / Victory CTA
    const rescueBox = document.getElementById("wc-rescue-box");
    if (rescueBox) {
      if (allCoupled) {
        rescueBox.innerHTML = `
          <button id="btn-wc-finish" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#D6F3E6] to-[#FAD9E6] hover:from-[#C3ECDA] hover:to-[#F6C8DB] border-2 border-[#79C7A6] text-[#16543E] font-black text-sm sm:text-base shadow-xs">
            ${_wc("🎉 抵達森林車站・領取列車長獎勵！")}
          </button>
        `;
        const fb = document.getElementById("btn-wc-finish");
        if (fb) fb.addEventListener("click", () => {
          _stopAudioSafe();
          if (typeof SFX !== "undefined") SFX.click();
          if (st.finished) return;
          st.finished = true;
          const badgeKey = (!st.usedTransfer && st.totalWrong <= 1) ? "trainMaster" : null;
          const notes = st.cars.map(c => ({ en: c.word, zh: `${c.zh}（${c.cat}）` }));
          const tierNow = st.tier;
          _wcState = null;
          renderEnPlaygroundVictory({
            gameKey: "wordChain",
            gameTitle: "接龍火車",
            tier: tierNow,
            badgeKey,
            badgeLabel: "🚂 星光列車長",
            notes,
            onReplay: () => openWordChainGame(tierNow)
          });
        });
      } else {
        rescueBox.innerHTML = `
          <button id="btn-wc-hint" type="button" ${st.stepHintUsed ? "disabled" : ""} class="sanrio-btn flex-1 py-2 px-2.5 rounded-2xl bg-[#FFF3D6] hover:bg-[#FDE8BA] border-2 border-[#E3BE74] text-[#7A4A0A] text-[13.5px] font-black ${st.stepHintUsed ? "opacity-50" : ""}">
            ${_wc("💡 幫我刪掉 1 個錯的")}
          </button>
          <button id="btn-wc-transfer" type="button" class="sanrio-btn flex-1 py-2 px-2.5 rounded-2xl bg-white hover:bg-sky-50 border-2 border-[#98C5EA] text-[#1D4E7C] text-[13.5px] font-black">
            ${_wc("🔄 換一節新車廂")}
          </button>
        `;
        const hb = document.getElementById("btn-wc-hint");
        if (hb) hb.addEventListener("click", () => {
          if (st.stepHintUsed) return;
          if (typeof SFX !== "undefined") SFX.click();
          st.stepHintUsed = true;
          const wrongCand = st.stepCandidates.find(c => c.key !== st.stepAnswer.key && !st.stepWrongKeys.includes(c.key));
          if (wrongCand) st.stepEliminatedKey = wrongCand.key;
          st.feedback = `💡 提示：幫你排除 1 個干擾車廂，仔細聽「${needLetter}」開頭的聲音喔！`;
          _speakEn(st.stepAnswer.word, 0.72);
          updateWordChainDom();
        });
        const tb = document.getElementById("btn-wc-transfer");
        if (tb) tb.addEventListener("click", () => {
          _stopAudioSafe();
          if (typeof SFX !== "undefined") SFX.click();
          st.usedTransfer = true;
          const used = new Set(st.cars.map(c => c.key));
          const fresh = _shuffle(st.pool.filter(v => !used.has(v.key)))[0];
          if (fresh) {
            st.cars[st.cars.length - 1] = fresh;
            st.transferNotice = `🔄 森林轉接站啟動！換成「${fresh.word}」（${fresh.zh}）當新起點囉！`;
            st.feedback = "";
            _buildChainStep(st);
            updateWordChainDom();
          }
        });
      }
    }
  }


  // ====== 4. UNIFIED HIGH-FRIENDSHIP CELEBRATION SCREEN ======
  function renderEnPlaygroundVictory(opts) {
    const res = awardEnPlaygroundCompletion(opts.gameKey, opts.tier, opts.badgeKey);
    const tm = PG_TIER_META[opts.tier] || PG_TIER_META[2];
    const bannerHtml = (typeof renderVictoryStageBannerHtml === "function")
      ? renderVictoryStageBannerHtml({
          badgeText: `${tm.stars} ${tm.name}通關`,
          subtitle: `和小夥伴一起玩「${opts.gameTitle}」大成功！`
        })
      : "";

    const notesHtml = (opts.notes || []).map((n, i) => `
      <div class="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-white border border-pink-100 text-left">
        <div class="min-w-0">
          <div class="text-xs font-black text-stone-800 leading-snug">${_esc(n.en)}</div>
          <div class="text-[11px] font-bold text-stone-500">${_esc(n.zh)}</div>
        </div>
        <button type="button" data-note-say="${i}" class="btn-pg-note-say sanrio-btn px-2 py-1 rounded-full bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-800 text-xs font-black shrink-0">${_wc("🔊", "w-3.5 h-3.5 inline-block object-contain")}</button>
      </div>
    `).join("");

    showModal("🎉 英文遊樂場完賽慶祝！", `
      <div class="space-y-3 text-center">
        ${bannerHtml}

        <div class="p-3 rounded-2xl bg-gradient-to-br from-[#FFF5F9] to-[#FFF9EC] border-2 border-[#EBBBC9] space-y-2">
          <div class="flex flex-wrap items-center justify-center gap-2 text-sm font-black">
            <span class="px-3 py-1 rounded-full bg-[#FCE4EC] border border-[#E49BB2] text-[#8E2A4A]">${_wc(`💕 星光友誼 +${res.bondGain}`)}</span>
            ${res.starGain > 0 ? `<span class="px-3 py-1 rounded-full bg-[#FFF3CC] border border-[#E5B85B] text-[#7A4A0A]">${_wc(`⭐ +${res.starGain}`)}</span>` : ""}
            ${res.eggGain > 0 ? `<span class="px-3 py-1 rounded-full bg-[#D6F3E6] border border-[#79C7A6] text-[#16543E]">${_wc(`🥚 孵蛋 +${res.eggGain}`)}</span>` : ""}
          </div>
          ${res.isFirstTierClear ? `<div class="text-xs font-black text-amber-800">${_wc(`🌟 首次點亮「${tm.name}」星章！已加發大滿貫友誼賀禮！`)}</div>` : ""}
          ${res.leveledUp ? `<div class="px-3 py-1.5 rounded-xl bg-white/90 border border-pink-300 text-xs font-black text-pink-800">${_wc(`🎉 星光友誼升級啦！${res.oldBondInfo.lv} 級 ➜ ${res.newBondInfo.lv} 級（${res.newBondInfo.title}）`)}</div>` : ""}
          ${res.newBadgeUnlocked && opts.badgeLabel ? `<div class="px-3 py-1.5 rounded-xl bg-amber-100/90 border border-amber-300 text-xs font-black text-amber-900">${_wc(`🏆 解鎖趣味稱號：${opts.badgeLabel}！`)}</div>` : ""}
          <div class="text-[11px] font-bold text-stone-500">
            ${res.remDailyHigh > 0 ? `今天還有 ${res.remDailyHigh} 局高友誼獎勵可領喔！` : `今日高友誼已領滿，之後每局仍有 +${PG_FLOOR_BOND} 保底友誼！`}
          </div>
        </div>

        <div class="p-2.5 rounded-2xl bg-pink-50/50 border border-pink-200/80 space-y-1.5 text-left">
          <div class="text-xs font-black text-[#7A2044] px-0.5">${_wc("📖 今日英文小筆記（點喇叭重聽）")}</div>
          <div class="space-y-1.5">${notesHtml}</div>
        </div>

        <div class="grid grid-cols-2 gap-2 pt-0.5">
          <button id="btn-pg-vic-hub" type="button" class="sanrio-btn py-2.5 rounded-2xl bg-white hover:bg-pink-50 border-2 border-pink-200 text-pink-800 font-black text-sm">回遊樂場大廳</button>
          <button id="btn-pg-vic-again" type="button" class="sanrio-btn py-2.5 rounded-2xl bg-gradient-to-r from-[#FAD9E6] to-[#FDECC8] hover:from-[#F6C8DB] hover:to-[#FCE1AD] border-2 border-[#DF8EAA] text-[#7A2044] font-black text-sm">再玩一局 ➜</button>
        </div>
      </div>
    `, false, {
      lockClose: true,
      closeLabel: "← 遊樂場",
      focusBackdrop: true,
      hideFontBtn: true,
      onClose: () => { _stopAudioSafe(); openEnglishPlaygroundHub(); }
    });

    document.querySelectorAll(".btn-pg-note-say").forEach(b => b.addEventListener("click", () => {
      const idx = Number(b.dataset.noteSay);
      const note = opts.notes && opts.notes[idx];
      if (note) _speakEn(note.en, 0.9);
    }));
    const hubBtn = document.getElementById("btn-pg-vic-hub");
    if (hubBtn) hubBtn.addEventListener("click", () => { if (typeof SFX !== "undefined") SFX.click(); openEnglishPlaygroundHub(); });
    const againBtn = document.getElementById("btn-pg-vic-again");
    if (againBtn) againBtn.addEventListener("click", () => { if (typeof SFX !== "undefined") SFX.click(); if (typeof opts.onReplay === "function") opts.onReplay(); });
  }

  window.ensureEnPlaygroundState = ensureEnPlaygroundState;
  window.openEnglishPlaygroundHub = openEnglishPlaygroundHub;
  window.openBakeryOrderGame = openBakeryOrderGame;
  window.openSentenceBlocksGame = openSentenceBlocksGame;
  window.openGuessWhoGame = openGuessWhoGame;
  window.openOddOneOutGame = openOddOneOutGame;
  window.openWordChainGame = openWordChainGame;
})();
