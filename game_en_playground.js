// ====== v6.45.0: SANRIO ENGLISH FUN PLAYGROUND (英文趣味遊樂場) ======
// Positioning: Low-Star, High-Friendship ("陪小夥伴一起玩") interactive English games.
// Phase 1 (v6.45.0): Hub + Bakery English Order Battle + Sentence Magic Blocks (Lexical Chunks).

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
    if (!state || typeof state !== "object") return { dailyDate: _todayStr(), dailyPlays: 0, stamps: { bakery: {}, blocks: {} }, badges: {}, totalClears: 0 };
    if (!state.enPlayground || typeof state.enPlayground !== "object") {
      state.enPlayground = {
        dailyDate: _todayStr(),
        dailyPlays: 0,
        stamps: { bakery: {}, blocks: {} },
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
    const totalStamps =
      [1, 2, 3].filter(t => pg.stamps.bakery && pg.stamps.bakery[t]).length +
      [1, 2, 3].filter(t => pg.stamps.blocks && pg.stamps.blocks[t]).length;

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
              <span>${_wc(`⭐ 集章進度 ${totalStamps}/6・首局送孵蛋 +${PG_FIRST_EGG_BONUS}`, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5")}</span>
              <span class="inline-flex items-center gap-1">
                ${pg.badges.goldEar ? `<span class="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[10px] font-black">👂 金耳朵店長</span>` : ""}
                ${pg.badges.rainbowBuilder ? `<span class="px-2 py-0.5 rounded-full bg-purple-100 border border-purple-300 text-purple-900 text-[10px] font-black">🌈 彩虹建築師</span>` : ""}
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

        <!-- Upcoming Phase 2 & 3 Teasers -->
        <div class="space-y-1.5">
          <div class="text-[11px] font-black text-stone-500 px-1">${_wc("✨ 即將開幕的新設施預告", "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5")}</div>
          <div class="grid grid-cols-3 gap-1.5 text-center">
            <div class="p-2 rounded-2xl bg-stone-50 border border-stone-200/90 space-y-0.5 opacity-85">
              <div class="text-xs font-black text-stone-700">${_wc("💡 猜猜我是誰", "w-3.5 h-3.5 inline-block object-contain align-[-2px]")}</div>
              <div class="text-[10px] font-bold text-stone-500">英英線索推論</div>
              <span class="inline-block px-1.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[9.5px] font-black">即將開幕</span>
            </div>
            <div class="p-2 rounded-2xl bg-stone-50 border border-stone-200/90 space-y-0.5 opacity-85">
              <div class="text-xs font-black text-stone-700">${_wc("🔎 誰是臥底", "w-3.5 h-3.5 inline-block object-contain align-[-2px]")}</div>
              <div class="text-[10px] font-bold text-stone-500">單字語意分類</div>
              <span class="inline-block px-1.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[9.5px] font-black">即將開幕</span>
            </div>
            <div class="p-2 rounded-2xl bg-stone-50 border border-stone-200/90 space-y-0.5 opacity-85">
              <div class="text-xs font-black text-stone-700">${_wc("🚂 接龍火車", "w-3.5 h-3.5 inline-block object-contain align-[-2px]")}</div>
              <div class="text-[10px] font-bold text-stone-500">布丁狗字首尾</div>
              <span class="inline-block px-1.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[9.5px] font-black">籌備中</span>
            </div>
          </div>
        </div>
      </div>
    `;

    showModal("🎪 英文趣味遊樂場", bodyHtml, false, {
      closeLabel: "← 挑戰",
      hideFontBtn: true,
      onClose: () => { if (typeof openSpecialHubModal === "function") openSpecialHubModal("play"); },
      extraBtn: { label: "🏡 回小屋", onClick: () => { if (typeof openShopAndCottageModal === "function") openShopAndCottageModal(); } }
    });

    const b1 = document.getElementById("btn-pg-bakery");
    if (b1) b1.addEventListener("click", () => { if (typeof SFX !== "undefined") SFX.click(); openBakeryOrderGame(getDefaultEnPlaygroundTier()); });
    const b2 = document.getElementById("btn-pg-blocks");
    if (b2) b2.addEventListener("click", () => { if (typeof SFX !== "undefined") SFX.click(); openSentenceBlocksGame(getDefaultEnPlaygroundTier()); });
  }

  // ====== 2. GAME 1: BAKERY ENGLISH ORDER BATTLE (甜點屋英文點餐大作戰) ======
  const BAKERY_ITEMS = [
    { id: "pudding", en: "pudding", enPlural: "puddings", zh: "焦糖布丁", img: "./assets/images/tea/tea_purin_01.webp" },
    { id: "cupcake", en: "cupcake", enPlural: "cupcakes", zh: "杯子蛋糕", img: "./assets/images/icons/icon_t_cupcake.webp" },
    { id: "cookie", en: "cookie", enPlural: "cookies", zh: "手工餅乾", img: "./assets/images/icons/icon_bond_cookie.webp" },
    { id: "pancake", en: "pancake", enPlural: "pancakes", zh: "蜂蜜鬆餅", img: "./assets/images/icons/icon_pancakes.webp" },
    { id: "pie", en: "apple pie", enPlural: "apple pies", zh: "蘋果派", img: "./assets/images/icons/icon_pie.webp" },
    { id: "strawberry", en: "strawberry", enPlural: "strawberries", zh: "大草莓", img: "./assets/images/icons/icon_t_strawberry.webp" },
    { id: "icecream", en: "ice cream", enPlural: "ice creams", zh: "冰淇淋", img: "./assets/images/icons/icon_emblem_pochacco.webp" },
    { id: "boba", en: "bubble tea", enPlural: "bubble teas", zh: "珍珠奶茶", img: "./assets/images/icons/icon_food_boba.webp" },
    { id: "greentea", en: "green tea", enPlural: "green teas", zh: "抹茶拿鐵", img: "./assets/images/icons/icon_matcha.webp" },
    { id: "sandwich", en: "sandwich", enPlural: "sandwiches", zh: "三明治", img: "./assets/images/icons/icon_sandwich.webp" },
    { id: "candy", en: "candy", enPlural: "candies", zh: "星星糖果", img: "./assets/images/icons/icon_cot_candy.webp" },
    { id: "burger", en: "burger", enPlural: "burgers", zh: "小漢堡", img: "./assets/images/icons/icon_burger.webp" }
  ];

  const BAKERY_ITEM_MAP = Object.fromEntries(BAKERY_ITEMS.map(x => [x.id, x]));

  const BAKERY_ORDERS = {
    1: [
      { en: "Two puddings, please.", zh: "請給我兩個焦糖布丁。", want: { pudding: 2 }, menu: ["pudding", "cupcake", "cookie", "icecream", "boba", "strawberry"] },
      { en: "One cupcake, please.", zh: "請給我一個杯子蛋糕。", want: { cupcake: 1 }, menu: ["cupcake", "pudding", "pie", "cookie", "pancake", "candy"] },
      { en: "Three cookies, please.", zh: "請給我三塊手工餅乾。", want: { cookie: 3 }, menu: ["cookie", "pudding", "cupcake", "boba", "strawberry", "candy"] },
      { en: "Two pancakes, please.", zh: "請給我兩份蜂蜜鬆餅。", want: { pancake: 2 }, menu: ["pancake", "pie", "pudding", "cookie", "greentea", "icecream"] },
      { en: "One apple pie, please.", zh: "請給我一個蘋果派。", want: { pie: 1 }, menu: ["pie", "cupcake", "pancake", "pudding", "strawberry", "boba"] },
      { en: "Three strawberries, please.", zh: "請給我三顆大草莓。", want: { strawberry: 3 }, menu: ["strawberry", "candy", "cupcake", "cookie", "pudding", "icecream"] },
      { en: "Two ice creams, please.", zh: "請給我兩支冰淇淋。", want: { icecream: 2 }, menu: ["icecream", "boba", "pudding", "cookie", "cupcake", "candy"] },
      { en: "One bubble tea, please.", zh: "請給我一杯珍珠奶茶。", want: { boba: 1 }, menu: ["boba", "greentea", "pudding", "cookie", "pancake", "icecream"] },
      { en: "Two sandwiches, please.", zh: "請給我兩份三明治。", want: { sandwich: 2 }, menu: ["sandwich", "burger", "pie", "cookie", "boba", "pudding"] },
      { en: "Three candies, please.", zh: "請給我三顆星星糖果。", want: { candy: 3 }, menu: ["candy", "strawberry", "cookie", "cupcake", "pudding", "icecream"] }
    ],
    2: [
      { en: "Two puddings and one cupcake, please.", zh: "請給我兩個布丁和一個杯子蛋糕。", want: { pudding: 2, cupcake: 1 }, menu: ["pudding", "cupcake", "cookie", "pancake", "icecream", "boba"] },
      { en: "One apple pie and two cookies, please.", zh: "請給我一個蘋果派和兩塊餅乾。", want: { pie: 1, cookie: 2 }, menu: ["pie", "cookie", "cupcake", "pancake", "strawberry", "greentea"] },
      { en: "One bubble tea and two pancakes, please.", zh: "請給我一杯珍珠奶茶和兩份鬆餅。", want: { boba: 1, pancake: 2 }, menu: ["boba", "greentea", "pancake", "pudding", "cookie", "pie"] },
      { en: "Three strawberries and one ice cream, please.", zh: "請給我三顆草莓和一支冰淇淋。", want: { strawberry: 3, icecream: 1 }, menu: ["strawberry", "icecream", "candy", "cupcake", "pudding", "boba"] },
      { en: "One sandwich and two green teas, please.", zh: "請給我一份三明治和兩杯抹茶拿鐵。", want: { sandwich: 1, greentea: 2 }, menu: ["sandwich", "burger", "greentea", "boba", "cookie", "pie"] },
      { en: "Two cupcakes and two candies, please.", zh: "請給我兩個杯子蛋糕和兩顆糖果。", want: { cupcake: 2, candy: 2 }, menu: ["cupcake", "candy", "pudding", "strawberry", "cookie", "icecream"] },
      { en: "One burger and one bubble tea, please.", zh: "請給我一個小漢堡和一杯珍珠奶茶。", want: { burger: 1, boba: 1 }, menu: ["burger", "sandwich", "boba", "greentea", "pancake", "cookie"] },
      { en: "Two apple pies and one pudding, please.", zh: "請給我兩個蘋果派和一個布丁。", want: { pie: 2, pudding: 1 }, menu: ["pie", "pudding", "pancake", "cupcake", "cookie", "strawberry"] },
      { en: "Three cookies and one green tea, please.", zh: "請給我三塊餅乾和一杯抹茶拿鐵。", want: { cookie: 3, greentea: 1 }, menu: ["cookie", "greentea", "boba", "pudding", "candy", "cupcake"] },
      { en: "One ice cream and two pancakes, please.", zh: "請給我一支冰淇淋和兩份鬆餅。", want: { icecream: 1, pancake: 2 }, menu: ["icecream", "pancake", "pudding", "cupcake", "strawberry", "pie"] }
    ],
    3: [
      { en: "I want two puddings, not a cupcake.", zh: "我要兩個布丁，不要杯子蛋糕。", want: { pudding: 2 }, menu: ["pudding", "cupcake", "cookie", "pancake", "icecream", "boba"] },
      { en: "One bubble tea and two cookies, no candy, please.", zh: "一杯珍珠奶茶和兩塊餅乾，不要糖果喔。", want: { boba: 1, cookie: 2 }, menu: ["boba", "cookie", "candy", "greentea", "pudding", "cupcake"] },
      { en: "Not a burger! I'd like one sandwich and one green tea.", zh: "不要漢堡！我想要一份三明治和一杯抹茶拿鐵。", want: { sandwich: 1, greentea: 1 }, menu: ["burger", "sandwich", "greentea", "boba", "pie", "cookie"] },
      { en: "I want one pancake... oh, make it two pancakes, please!", zh: "我要一份鬆餅……喔，改成兩份鬆餅好了！", want: { pancake: 2 }, menu: ["pancake", "pie", "pudding", "cupcake", "cookie", "icecream"] },
      { en: "Two strawberries and one pie, not ice cream, please.", zh: "兩顆草莓和一個蘋果派，不要冰淇淋喔。", want: { strawberry: 2, pie: 1 }, menu: ["strawberry", "pie", "icecream", "cupcake", "pudding", "candy"] },
      { en: "I don't want green tea. Give me two bubble teas, please.", zh: "我不要抹茶拿鐵，請給我兩杯珍珠奶茶。", want: { boba: 2 }, menu: ["greentea", "boba", "pudding", "cookie", "icecream", "pancake"] },
      { en: "One cupcake and one cookie... wait, two cookies, please!", zh: "一個杯子蛋糕和一塊餅乾……等等，請給我兩塊餅乾！", want: { cupcake: 1, cookie: 2 }, menu: ["cupcake", "cookie", "pudding", "candy", "strawberry", "pie"] },
      { en: "I want three candies, not strawberries, please.", zh: "我要三顆糖果，不要草莓喔。", want: { candy: 3 }, menu: ["candy", "strawberry", "cookie", "cupcake", "pudding", "icecream"] },
      { en: "No pudding today! I'd like one apple pie and one ice cream.", zh: "今天不吃布丁！我想要一個蘋果派和一支冰淇淋。", want: { pie: 1, icecream: 1 }, menu: ["pudding", "pie", "icecream", "pancake", "cupcake", "boba"] },
      { en: "Two sandwiches, please. Oh, and one burger, not bubble tea.", zh: "請給我兩份三明治，喔還要一個漢堡，不要珍奶。", want: { sandwich: 2, burger: 1 }, menu: ["sandwich", "burger", "boba", "greentea", "cookie", "pie"] }
    ]
  };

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
    const orders = _shuffle(BAKERY_ORDERS[t] || BAKERY_ORDERS[2]).slice(0, 5);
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
        <button type="button" data-menu-add="${id}" ${st.solved ? "disabled" : ""} class="btn-bk-add sanrio-btn relative p-2 rounded-2xl border-2 text-center flex flex-col items-center justify-center gap-1 transition-all ${cnt > 0 ? "bg-[#FFF1F5] border-[#E49BB2] shadow-2xs" : "bg-white border-[#EFE0E6] hover:bg-pink-50/50"} ${st.solved ? "opacity-75" : ""}">
          ${cnt > 0 ? `<span class="absolute top-1 right-1 px-1.5 py-0.5 rounded-full bg-[#FAD9E6] text-[#7A2044] text-[10px] font-black leading-none">×${cnt}</span>` : ""}
          <img src="${it.img}" alt="${it.zh}" class="w-10 h-10 object-contain drop-shadow-2xs" />
          <span class="text-xs font-black text-stone-800 leading-tight">${it.zh}</span>
        </button>
      `;
    }).join("");

    const innerHtml = `
      <div id="pg-bakery-shell" class="space-y-2.5">
        ${renderTierSelectorHtml(st.tier, "btn-bk-tier")}

        <div class="flex items-center gap-2 px-0.5">
          <div class="grid grid-cols-5 gap-1.5 flex-1">${progressHtml}</div>
          <span class="text-[11px] font-black text-[#7A2044] shrink-0">第 ${st.idx + 1} / 5 位客人</span>
        </div>

        <!-- First-Person Counter Stage -->
        <div class="rounded-2xl border-2 border-[#EED2DC] overflow-hidden shadow-2xs bg-[#FFFDF9]">
          <div class="relative w-full h-40 sm:h-48 overflow-hidden">
            <img src="${PG_BANNER_BAKERY}" alt="甜點屋吧台" class="w-full h-full object-cover object-center" />
            <img src="${cust.img}" alt="${_esc(cust.name)}" class="w-24 h-24 sm:w-28 sm:h-28 object-contain sprite-cutout drop-shadow-md absolute left-1/2 bottom-3 -translate-x-1/2 ${st.solved ? "animate-bounce" : ""}" />
            <div class="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-white/92 border border-[#EBC6D3] text-[11px] font-black text-[#7A2044] shadow-2xs">
              ${_esc(cust.name)} 推門進來囉！
            </div>
            ${st.solved ? `<div class="absolute top-2 right-2 px-2.5 py-0.5 rounded-full bg-emerald-100/95 border border-emerald-300 text-emerald-900 text-[11px] font-black shadow-2xs">${_wc("✨ 滿意收餐！", "w-3.5 h-3.5 inline-block object-contain align-[-2px]")}</div>` : ""}
          </div>

          <div class="p-2.5 bg-[#FFFDF9] border-t border-[#F4DFEA] space-y-2">
            <div class="flex items-center justify-center gap-2 flex-wrap">
              <button id="btn-bk-listen" type="button" class="sanrio-btn px-3.5 py-2 rounded-2xl bg-[#FAD9E6] hover:bg-[#F5C6D8] border-2 border-[#DF8EAA] text-[#7A2044] text-xs sm:text-sm font-black inline-flex items-center gap-1 shadow-2xs">
                ${_wc("🔊 聽客人點餐")}
              </button>
              <button id="btn-bk-slow" type="button" class="sanrio-btn px-3 py-2 rounded-2xl bg-[#D7EFFA] hover:bg-[#C3E6F7] border-2 border-[#7DBBE0] text-[#1A5478] text-xs font-black inline-flex items-center gap-1">
                ${_wc("🐢 慢速再聽")}
              </button>
              ${!st.solved ? `
                <button id="btn-bk-peek" type="button" class="sanrio-btn px-2.5 py-2 rounded-2xl bg-white hover:bg-amber-50 border border-amber-300 text-amber-900 text-xs font-black inline-flex items-center gap-1">
                  ${_wc(st.peeked ? "👁️ 隱藏字幕" : "👀 偷看點餐單")}
                </button>` : ""}
            </div>

            ${(st.peeked || st.solved) ? `
              <div class="p-2 rounded-xl ${st.solved ? "bg-emerald-50 border border-emerald-200 text-emerald-950" : "bg-amber-50/90 border border-amber-200 text-amber-950"} text-center space-y-0.5">
                <div class="text-sm font-black">"${_esc(ord.en)}"</div>
                ${st.solved ? `<div class="text-xs font-bold text-emerald-800">${_esc(ord.zh)}</div>` : ""}
              </div>
            ` : `<div class="text-[11.5px] font-bold text-stone-500 text-center">先點「聽客人點餐」，靠耳朵聽出客人想吃什麼喔！</div>`}

            ${st.feedback ? `
              <div class="p-2 rounded-xl text-xs font-black text-center ${st.feedbackType === "ok" ? "bg-emerald-100/90 border border-emerald-300 text-emerald-900" : "bg-rose-50 border border-rose-200 text-rose-800"}">
                ${_wc(st.feedback, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5")}
              </div>` : ""}
          </div>
        </div>

        <!-- Serving Tray -->
        <div class="p-2.5 rounded-2xl bg-[#FFF7FA] border-2 border-[#F2C6D6] space-y-1.5">
          <div class="flex items-center justify-between text-[11px] font-black text-[#8E2A4A]">
            <span>店長托盤（點餐點可拿掉）</span>
            ${Object.values(st.tray).some(v => v > 0) && !st.solved ? `<button id="btn-bk-clear" type="button" class="text-rose-600 hover:underline font-black">清空托盤</button>` : ""}
          </div>
          <div class="min-h-[38px] flex flex-wrap items-center gap-1.5">${_formatTraySummary(st.tray)}</div>
        </div>

        <!-- Dessert Counter Grid -->
        <div class="grid grid-cols-3 gap-2">${menuHtml}</div>

        <!-- Action CTA -->
        <div class="flex justify-center pt-0.5">
          ${st.solved
            ? `<button id="btn-bk-next" type="button" class="sanrio-btn w-full py-3 rounded-2xl bg-gradient-to-r from-[#D6F3E6] to-[#D7EFFA] hover:from-[#C3ECDA] hover:to-[#C2E5F7] border-2 border-[#79C7A6] text-[#16543E] font-black text-sm sm:text-base shadow-xs">${st.idx + 1 >= st.orders.length ? _wc("🎉 結算今日營業獎勵！") : "迎接下一位客人 ➜"}</button>`
            : `<button id="btn-bk-serve" type="button" class="sanrio-btn w-full py-3 rounded-2xl bg-gradient-to-r from-[#FAD9E6] to-[#FDECC8] hover:from-[#F6C8DB] hover:to-[#FCE1AD] border-2 border-[#DF8EAA] text-[#7A2044] font-black text-sm sm:text-base shadow-xs">${_wc("🍽️ 上餐給客人！")}</button>`
          }
        </div>
      </div>
    `;

    const existing = document.getElementById("pg-bakery-shell");
    if (!forceModal && existing && existing.parentElement) {
      existing.parentElement.innerHTML = innerHtml;
    } else {
      showModal("🍮 甜點屋英文點餐大作戰", innerHtml, false, {
        closeLabel: "← 遊樂場",
        hideFontBtn: true,
        onClose: () => { _bkState = null; openEnglishPlaygroundHub(); }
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
      // Check exact match & generate gentle coaching hint if mismatched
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

  // ====== 3. GAME 2: SENTENCE MAGIC BLOCKS (句子魔法積木・Lexical Chunks) ======
  const BLOCK_SENTENCES = {
    1: [
      { zh: "我喜歡吃甜甜的布丁。", chunks: ["I", "like eating", "sweet pudding."], hint: "先說「誰（I）」→ 再說「做什麼（like eating）」→ 最後放「食物」喔！" },
      { zh: "這是我可愛的小狗。", chunks: ["This is", "my cute", "little dog."], hint: "介紹東西時，開頭先放「This is」喔！" },
      { zh: "我有一顆黃色的星星。", chunks: ["I have", "a yellow", "star."], hint: "先放「I have」，再放顏色和物品名稱！" },
      { zh: "我們喜歡一起玩遊戲。", chunks: ["We", "like to play", "games together."], hint: "先說「我們（We）」→ 喜歡做什麼 → 最後放「together」！" },
      { zh: "她有一頂粉紅色的帽子。", chunks: ["She has", "a pink", "hat."], hint: "主詞「She has」放最前面，顏色放名詞前面喔！" },
      { zh: "布丁狗很開心。", chunks: ["Pompompurin", "is", "very happy."], hint: "主角放第一格，後面接著「is」和心情喔！" },
      { zh: "我會唱英文歌。", chunks: ["I can", "sing", "English songs."], hint: "「I can」放開頭，再接動作「sing」和歌曲！" },
      { zh: "天上有好多白雲。", chunks: ["I see", "many white", "clouds."], hint: "先放「I see」，再接數量顏色與東西！" },
      { zh: "帕恰狗愛吃香蕉冰淇淋。", chunks: ["Pochacco", "loves", "banana ice cream."], hint: "先放主角「Pochacco」，再放「loves」和點心！" },
      { zh: "這顆蘋果又紅又甜。", chunks: ["This apple", "is", "red and sweet."], hint: "先放「This apple」，再接「is」與形容詞！" }
    ],
    2: [
      { zh: "她正在公園裡看書。", chunks: ["She", "is reading", "a book", "in the park."], hint: "英文的「地點（in the park）」要放在句尾喔！" },
      { zh: "我每天早上走路去上學。", chunks: ["I", "walk to school", "every morning."], hint: "英文的「時間（every morning）」要放在最後面喔！" },
      { zh: "他們星期天一起騎腳踏車。", chunks: ["They", "ride bikes", "together", "on Sundays."], hint: "「誰 → 動作 → 一起 → 星期幾（on Sundays）」放句尾！" },
      { zh: "小貓正在大樹下睡覺。", chunks: ["The cat", "is sleeping", "under the tree."], hint: "先說小貓在做什麼，最後才放地點「under the tree」！" },
      { zh: "我們放學後喜歡畫畫。", chunks: ["We", "like drawing", "pictures", "after school."], hint: "時間「after school」要放在整句最後面喔！" },
      { zh: "他正在廚房裡做蛋糕。", chunks: ["He", "is making", "a cake", "in the kitchen."], hint: "先講「He is making a cake」，地點「in the kitchen」放最後！" },
      { zh: "我和媽媽在超市買水果。", chunks: ["My mom and I", "buy fruit", "at the supermarket."], hint: "主詞先出來，再接動作「buy fruit」，地點放句尾！" },
      { zh: "我每天晚上刷牙。", chunks: ["I", "brush my teeth", "every night."], hint: "動作「brush my teeth」擺中間，時間「every night」放句尾！" },
      { zh: "小鳥正在藍天裡飛翔。", chunks: ["The birds", "are flying", "in the blue sky."], hint: "先說「The birds are flying」，地點「in the blue sky」放最後！" },
      { zh: "布丁狗在房間裡聽音樂。", chunks: ["Purin", "listens to music", "in his room."], hint: "「主角 → 動作語塊 → 地點（in his room）」最自然！" }
    ],
    3: [
      { zh: "你放學後都在哪裡打籃球？", chunks: ["Where", "do you", "play basketball", "after school?"], hint: "疑問詞「Where」放第一格，後面緊接助動詞「do you」喔！" },
      { zh: "你會幫我做一個蘋果派嗎？", chunks: ["Can you", "help me", "make an apple pie?"], hint: "問句把「Can you」放最前面，再接「help me」和動作！" },
      { zh: "她昨天在圖書館借了三本書。", chunks: ["She", "borrowed", "three books", "at the library", "yesterday."], hint: "英文習慣「地點（at the library）」放前面，「時間（yesterday）」放最尾端！" },
      { zh: "你週末喜歡去海邊玩嗎？", chunks: ["Do you", "like going", "to the beach", "on weekends?"], hint: "一般問句用「Do you」開頭，時間「on weekends」放最後！" },
      { zh: "我們明天要搭火車去台北。", chunks: ["We", "are going to", "take the train", "to Taipei", "tomorrow."], hint: "「We are going to」＋交通動作＋目的地＋時間「tomorrow」！" },
      { zh: "你最喜歡哪一個季節？", chunks: ["Which season", "do you", "like", "the best?"], hint: "「Which season」放開頭，接著「do you like」＋「the best?」" },
      { zh: "她每天早上都喝一杯熱牛奶。", chunks: ["She", "drinks", "a glass of", "warm milk", "every morning."], hint: "「She drinks」後接數量與飲品，時間「every morning」放句尾！" },
      { zh: "你上週末去動物園看了什麼？", chunks: ["What", "did you", "see", "at the zoo", "last weekend?"], hint: "過去式問句：「What → did you → see → 地點 → 時間」！" },
      { zh: "請把桌上的鉛筆盒遞給我。", chunks: ["Please", "pass me", "the pencil box", "on the desk."], hint: "禮貌請求先放「Please pass me」，再放物品與位置！" },
      { zh: "我以後想成為一位甜點師傅。", chunks: ["I", "want to be", "a dessert chef", "in the future."], hint: "「I want to be」接職業，未來時間「in the future」放句尾！" }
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

  let _blState = null;

  function openSentenceBlocksGame(tier) {
    const t = [1, 2, 3].includes(Number(tier)) ? Number(tier) : getDefaultEnPlaygroundTier();
    const list = _shuffle(BLOCK_SENTENCES[t] || BLOCK_SENTENCES[2]).slice(0, 5);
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
    let items = q.chunks.map((text, origIdx) => ({ uid: `b_${origIdx}`, text, origIdx, colorCls: BLOCK_COLORS[origIdx % BLOCK_COLORS.length] }));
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
    const rainbowCols = ["bg-rose-300", "bg-amber-300", "bg-emerald-300", "bg-sky-300", "bg-purple-300"];
    const bridgeHtml = st.list.map((_, i) => {
      const done = i < st.idx || (i === st.idx && st.solved);
      const cur = i === st.idx && !st.solved;
      return `<div class="h-2.5 rounded-full transition-all ${done ? rainbowCols[i % 5] : (cur ? "bg-pink-200 animate-pulse" : "bg-stone-200")}"></div>`;
    }).join("");

    const placedHtml = st.placed.length
      ? st.placed.map((blk, slotIdx) => {
          const isLocked = st.solved || st.lockedIndices.has(slotIdx);
          return `
            <button type="button" data-slot-idx="${slotIdx}" ${isLocked ? "disabled" : ""} class="btn-bl-remove sanrio-btn px-3 py-2 rounded-2xl border-2 text-sm font-black transition-all ${isLocked ? "bg-emerald-100 border-emerald-400 text-emerald-900" : blk.colorCls + " shadow-2xs"}">
              ${_esc(blk.text)}
            </button>
          `;
        }).join("")
      : `<span class="text-xs font-bold text-stone-400">點下方粉彩積木，依序排成正確的英文句子吧！</span>`;

    const poolHtml = st.pool.map((blk) => `
      <button type="button" data-pool-uid="${blk.uid}" class="btn-bl-pick sanrio-btn px-3.5 py-2.5 rounded-2xl border-2 text-sm font-black shadow-2xs transition-all hover:scale-[1.03] ${blk.colorCls}">
        ${_esc(blk.text)}
      </button>
    `).join("");

    const innerHtml = `
      <div id="pg-blocks-shell" class="space-y-2.5">
        ${renderTierSelectorHtml(st.tier, "btn-bl-tier")}

        <!-- Banner + Rainbow Bridge -->
        <div class="rounded-2xl border-2 border-[#C8DFF2] overflow-hidden shadow-2xs bg-[#FFFDF9]">
          <div class="relative w-full h-32 sm:h-40 overflow-hidden">
            <img src="${PG_BANNER_BLOCKS}" alt="句子魔法積木工坊" class="w-full h-full object-cover object-center" />
          </div>
          <div class="p-2.5 bg-[#FFFDF9] border-t border-[#DFECF7] space-y-1.5">
            <div class="flex items-center gap-2">
              <div class="grid grid-cols-5 gap-1.5 flex-1">${bridgeHtml}</div>
              <span class="text-[11px] font-black text-[#1E4F7A] shrink-0">彩虹橋 ${st.idx + (st.solved ? 1 : 0)}/5</span>
            </div>
            <div class="p-2 rounded-xl bg-sky-50/90 border border-sky-200 text-center">
              <div class="text-[11px] font-bold text-sky-700">請拼出這句話的英文：</div>
              <div class="text-sm sm:text-base font-black text-stone-800 mt-0.5">${_esc(q.zh)}</div>
            </div>
          </div>
        </div>

        <!-- Sentence Construction Slots -->
        <div class="p-3 rounded-2xl bg-[#FFFDF9] border-2 border-dashed ${st.solved ? "border-emerald-400 bg-emerald-50/40" : "border-[#B8D4EC]"} min-h-[68px] flex flex-wrap items-center justify-center gap-2">
          ${placedHtml}
        </div>

        ${st.feedback ? `
          <div class="p-2.5 rounded-xl text-xs font-black text-center ${st.feedbackType === "ok" ? "bg-emerald-100/90 border border-emerald-300 text-emerald-900" : "bg-amber-50 border border-amber-300 text-amber-900"}">
            ${_wc(st.feedback, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5")}
          </div>` : ""}

        ${st.solved ? `
          <div class="flex justify-center">
            <button id="btn-bl-say-full" type="button" class="sanrio-btn px-4 py-2 rounded-2xl bg-[#D7EFFA] hover:bg-[#C3E6F7] border-2 border-[#7DBBE0] text-[#1A5478] text-xs sm:text-sm font-black inline-flex items-center gap-1">
              ${_wc("🔊 聽整句英文語調")}
            </button>
          </div>
        ` : `
          <div class="p-3 rounded-2xl bg-pink-50/40 border border-pink-200/80 flex flex-wrap items-center justify-center gap-2 min-h-[64px]">
            ${poolHtml || `<span class="text-xs font-bold text-stone-400">積木都放上去了，按下檢查魔法吧！</span>`}
          </div>
        `}

        <!-- Action CTA -->
        <div class="flex items-center gap-2 pt-0.5">
          ${st.solved
            ? `<button id="btn-bl-next" type="button" class="sanrio-btn w-full py-3 rounded-2xl bg-gradient-to-r from-[#D6F3E6] to-[#D7EFFA] hover:from-[#C3ECDA] hover:to-[#C2E5F7] border-2 border-[#79C7A6] text-[#16543E] font-black text-sm sm:text-base shadow-xs">${st.idx + 1 >= st.list.length ? _wc("🌈 完成彩虹橋・領取高友誼！") : "下一段彩虹積木 ➜"}</button>`
            : `
              <button id="btn-bl-reset" type="button" class="sanrio-btn px-3.5 py-3 rounded-2xl bg-white hover:bg-stone-50 border-2 border-stone-200 text-stone-600 font-black text-xs sm:text-sm shrink-0">重排</button>
              <button id="btn-bl-check" type="button" ${st.pool.length > 0 ? "disabled" : ""} class="sanrio-btn flex-1 py-3 rounded-2xl bg-gradient-to-r from-[#D7EFFA] to-[#EAE0FA] hover:from-[#C2E6F7] hover:to-[#DFD0F8] border-2 border-[#7DBBE0] text-[#1E4F7A] font-black text-sm sm:text-base shadow-xs ${st.pool.length > 0 ? "opacity-55" : ""}">${_wc("✨ 施展積木魔法！")}</button>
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
        closeLabel: "← 遊樂場",
        hideFontBtn: true,
        onClose: () => { _blState = null; openEnglishPlaygroundHub(); }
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
      // Clear locks after the removed slot because indices shift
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
        // Lock prefix / exact-position blocks that are already right, return wrong blocks to pool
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
          ${res.newBadgeUnlocked && opts.badgeLabel ? `<div class="px-3 py-1.5 rounded-xl bg-amber-100/90 border border-amber-300 text-xs font-black text-amber-900">🏆 解鎖趣味稱號：${_esc(opts.badgeLabel)}！</div>` : ""}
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
      closeLabel: "← 遊樂場",
      hideFontBtn: true,
      onClose: () => openEnglishPlaygroundHub()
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
})();
