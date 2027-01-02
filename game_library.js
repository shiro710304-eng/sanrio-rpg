// 布丁狗＆帕恰狗的知識大冒險｜模組：game_library.js (v6.50.45)
// 自 game_study.js 拆出：星光圖書館書架大廳與第 2～6 冊主題圖鑑及附屬小遊戲。
function _libWc(tok, cls = "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0") {
  return (typeof renderStickerIconHtml === "function") ? renderStickerIconHtml(tok, cls) : tok;
}


// v6.12.0 P3: 📚 主題圖鑑整合入口（台灣美食 34 ＋ 文化服飾 30）＆ 4 大互動小彩蛋
// ============================================================================
let _themeDexActiveTab = "shelf"; // "shelf" | "food" | "costumes" | "plants" | "animals"
let _costumeSubCat = "all"; // "all" | "taiwan_heritage" | "festival_seasonal" | "world_costumes" | "worn" | "wish"
let _plantSubCat = "all"; // "all" | "seasonal_flowers" | "aromatic_herbs" | "campus_wonders" | "seen" | "wish"
let _animalSubCat = "all"; // "all" | "mountain" | "forest" | "wetland" | "ocean" | "seen" | "wish"
let _animalNightMode = false;

function ensureCostumePassport() {
  if (!state.costumePassport || typeof state.costumePassport !== "object") {
    state.costumePassport = { worn: [], wish: [], secretClicks: [] };
  }
  if (!Array.isArray(state.costumePassport.worn)) state.costumePassport.worn = [];
  if (!Array.isArray(state.costumePassport.wish)) state.costumePassport.wish = [];
  if (!Array.isArray(state.costumePassport.secretClicks)) state.costumePassport.secretClicks = [];
  return state.costumePassport;
}

function getCostumeMilestoneInfo(wornCount) {
  const meta = window.POKEDEX2_COSTUMES_META;
  const list = (meta && Array.isArray(meta.milestones)) ? meta.milestones : [
    { minCount: 0, title: "🌱 試衣間見習生", message: "歡迎來到魔法試衣間！" },
    { minCount: 8, title: "🎀 可愛穿搭小達人", message: "你已經認識好多特色服裝了！" },
    { minCount: 18, title: "👑 文化服飾造型師", message: "太厲害了！連 {{CIN_ZH}} 都好佩服！" },
    { minCount: 30, title: "🌟 環遊世界時尚大使", message: "恭喜集滿全部 30 套文化服飾！" }
  ];
  let cur = list[0];
  for (const m of list) {
    if (wornCount >= (m.minCount || 0)) cur = m;
  }
  return {
    title: resolveHeroStoryText(cur.title || ""),
    message: resolveHeroStoryText(cur.message || "")
  };
}

function applyCostumeTtsFix(text) {
  let out = resolveHeroStoryText(String(text || ""));
  const fix = window.POKEDEX2_COSTUMES_TTS_FIX;
  if (fix && typeof fix === "object") {
    Object.keys(fix).forEach(k => {
      if (k && out.includes(k)) out = out.split(k).join(fix[k]);
    });
  }
  return out;
}

let _landmarkSubCat = "all";
let _landmarkNatureCat = "all";
const _themeDexStatusFilter = { food: "all", costumes: "all", plants: "all", animals: "all", sky: "all", landmarks: "all" };

function dexCheckStickerSvg(bgHex = "#f59e0b", ringHex = "#ffffff") {
  const pastelMap = {
    "#f59e0b": { fill: "#FDECC8", border: "#DFB062", ink: "#6E3B09" },
    "#a855f7": { fill: "#EFE0F8", border: "#C498DC", ink: "#5B2A73" },
    "#10b981": { fill: "#DCF2E5", border: "#8CC7A7", ink: "#1E563B" },
    "#14b8a6": { fill: "#DAF0F3", border: "#8AC2CD", ink: "#1A5563" },
    "#6366f1": { fill: "#E6E3FA", border: "#ABA3DF", ink: "#3B3078" },
    "#f43f5e": { fill: "#FCE1EC", border: "#E09BB5", ink: "#7D2B4C" }
  };
  const pal = pastelMap[String(bgHex || "").toLowerCase()] || { fill: "#E6E3FA", border: "#ABA3DF", ink: "#3B3078" };
  return `<svg viewBox="0 0 24 24" class="w-5 h-5 drop-shadow-xs" aria-hidden="true"><circle cx="12" cy="12" r="10.2" fill="${pal.fill}" stroke="${pal.border}" stroke-width="1.8"/><path d="M7.8 12.4l2.9 3 5.8-6.2" fill="none" stroke="${pal.ink}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

function dexStarStickerSvg() {
  return `<svg viewBox="0 0 24 24" class="w-5 h-5 drop-shadow-sm" aria-hidden="true"><path d="M12 2.4l2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 16.3l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" fill="#fde047" stroke="#ffffff" stroke-width="2.2" stroke-linejoin="round"/><path d="M12 3.2l2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 15.6l-4.8 2.5.9-5.4-3.9-3.8 5.4-.8z" fill="#facc15" stroke="#b45309" stroke-width="1.1" stroke-linejoin="round"/></svg>`;
}

function dexMoonStickerSvg() {
  return `<svg viewBox="0 0 24 24" class="w-5 h-5 drop-shadow-sm" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#1e1b4b" stroke="#fde68a" stroke-width="1.8"/><path d="M14.8 6.8a5.8 5.8 0 1 0 3.4 9.5 4.8 4.8 0 0 1-3.4-9.5z" fill="#fde047"/></svg>`;
}

let _themeDexHubOpenSeq = 0;
async function openThemePokedexHubModal(opts = {}) {
  const fromCottage = !!(opts && opts.fromCottage);
  const myOpenSeq = ++_themeDexHubOpenSeq;
  if (opts && (opts.tab === "shelf" || opts.tab === "food" || opts.tab === "costumes" || opts.tab === "plants" || opts.tab === "animals" || opts.tab === "sky" || opts.tab === "landmarks")) {
    _themeDexActiveTab = opts.tab;
  } else if (opts && opts.fromCottage && !opts.keepTab) {
    _themeDexActiveTab = "shelf";
  }

  const needFood = !Array.isArray(window.SANRIO_TAIWAN_FOOD_POKEDEX);
  const needCostume = !Array.isArray(window.SANRIO_COSTUMES_POKEDEX);
  const needPlant = !Array.isArray(window.SANRIO_PLANTS_POKEDEX);
  const needAnimal = !Array.isArray(window.SANRIO_ANIMALS_POKEDEX);
  const needSky = !Array.isArray(window.SANRIO_SKY_POKEDEX);
  const needLandmarks = !Array.isArray(window.SANRIO_LANDMARKS_POKEDEX);
  if (needFood || needCostume || needPlant || needAnimal || needSky || needLandmarks) {
    showModal("✨ 星光圖書館", `
      <div data-lib-hub-loading="${myOpenSeq}" class="p-6 text-center space-y-2">
        <img src="${ASSETS.iconModalBook}" alt="" class="w-16 h-16 mx-auto object-contain sprite-cutout animate-bounce" />
        <div class="text-sm font-black text-amber-900">正在打開星光圖書館書架…</div>
      </div>
    `);
    await Promise.all([
      needFood && typeof loadTaiwanFoodPokedexBank === "function" ? loadTaiwanFoodPokedexBank() : Promise.resolve(),
      needCostume && typeof loadCostumePokedexBank === "function" ? loadCostumePokedexBank() : Promise.resolve(),
      needPlant && typeof loadPlantPokedexBank === "function" ? loadPlantPokedexBank() : Promise.resolve(),
      needAnimal && typeof loadAnimalPokedexBank === "function" ? loadAnimalPokedexBank() : Promise.resolve(),
      needSky && typeof loadSkyPokedexBank === "function" ? loadSkyPokedexBank() : Promise.resolve(),
      needLandmarks && typeof loadLandmarksPokedexBank === "function" ? loadLandmarksPokedexBank() : Promise.resolve()
    ]);
    if (_themeDexHubOpenSeq !== myOpenSeq) return;
    const moNow = document.getElementById("modal-overlay");
    if ((moNow && moNow.classList.contains("hidden")) || !document.querySelector('[data-lib-hub-loading="' + myOpenSeq + '"]')) return;
  }

  const foods = Array.isArray(window.SANRIO_TAIWAN_FOOD_POKEDEX) ? window.SANRIO_TAIWAN_FOOD_POKEDEX : [];
  const costumes = Array.isArray(window.SANRIO_COSTUMES_POKEDEX) ? window.SANRIO_COSTUMES_POKEDEX : [];
  const plants = Array.isArray(window.SANRIO_PLANTS_POKEDEX) ? window.SANRIO_PLANTS_POKEDEX : [];
  const animals = Array.isArray(window.SANRIO_ANIMALS_POKEDEX) ? window.SANRIO_ANIMALS_POKEDEX : [];
  const skies = Array.isArray(window.SANRIO_SKY_POKEDEX) ? window.SANRIO_SKY_POKEDEX : [];
  const landmarks = Array.isArray(window.SANRIO_LANDMARKS_POKEDEX) ? window.SANRIO_LANDMARKS_POKEDEX : [];
  const fPass = ensureTwFoodPassport();
  const cPass = ensureCostumePassport();
  const pPass = ensurePlantPassport();
  const aPass = ensureAnimalPassport();
  const sPass = ensureSkyPassport();
  const lPass = ensureLandmarksPassport();

  if (_themeDexActiveTab === "shelf") {
    const pickDailyCoverImg = (list, salt, fallback) => {
      if (!Array.isArray(list) || !list.length) return fallback || "";
      const valid = list.filter(x => x && x.image);
      if (!valid.length) return fallback || "";
      const d = new Date();
      const key = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}-${salt}`;
      let h = 2166136261;
      for (let i = 0; i < key.length; i++) {
        h ^= key.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      return valid[Math.abs(h) % valid.length].image;
    };
    const books = [
      {
        tab: "food",
        badge: "第 1 冊",
        miniImg: "./assets/images/shelf_mini_v1.webp?v=6.27.2",
        icon: "🍢",
        title: "台灣在地美食",
        thumb: pickDailyCoverImg(foods, "food", ""),
        done: fPass.eaten.length,
        total: foods.length || 42,
        grad: "from-amber-50 via-orange-50 to-yellow-50",
        border: "border-amber-300",
        bar: "bg-[#FDECC8]",
        titleCol: "text-amber-950"
      },
      {
        tab: "costumes",
        badge: "第 2 冊",
        miniImg: "./assets/images/shelf_mini_v2.webp?v=6.27.2",
        icon: "👘",
        title: "傳統文化服飾",
        thumb: pickDailyCoverImg(costumes, "costumes", ""),
        done: cPass.worn.length,
        total: costumes.length || 30,
        grad: "from-purple-50 via-pink-50 to-rose-50",
        border: "border-purple-300",
        bar: "bg-[#EAE0FA]",
        titleCol: "text-purple-950"
      },
      {
        tab: "plants",
        badge: "第 3 冊",
        miniImg: "./assets/images/shelf_mini_v3.webp?v=6.27.2",
        icon: "🌸",
        title: "四季花草植物",
        thumb: pickDailyCoverImg(plants, "plants", ""),
        done: pPass.seen.length,
        total: plants.length || 30,
        grad: "from-emerald-50 via-lime-50 to-teal-50",
        border: "border-emerald-300",
        bar: "bg-[#D6F3E6]",
        titleCol: "text-emerald-950"
      },
      {
        tab: "animals",
        badge: "第 4 冊",
        miniImg: "./assets/images/shelf_mini_v4.webp?v=6.27.2",
        icon: "🐾",
        title: "台灣野生動物",
        thumb: pickDailyCoverImg(animals, "animals", "./assets/images/pokedex4/tw_ani_01_black_bear.webp"),
        done: aPass.seen.length,
        total: animals.length || 30,
        grad: "from-sky-50 via-teal-50 to-amber-50",
        border: "border-teal-400",
        bar: "bg-[#D4F0EA]",
        titleCol: "text-teal-950"
      },
      {
        tab: "sky",
        badge: "第 5 冊",
        miniImg: "./assets/images/shelf_mini_v5.webp?v=6.27.2",
        icon: "🌌",
        title: "星空宇宙氣象",
        thumb: pickDailyCoverImg(skies, "sky", "./assets/images/pokedex5/sky_26.webp"),
        done: sPass.seen.length,
        total: skies.length || 30,
        grad: "from-indigo-50 via-sky-50 to-purple-50",
        border: "border-indigo-400",
        bar: "bg-[#E2E7FF]",
        titleCol: "text-indigo-950"
      },
      {
        tab: "landmarks",
        badge: "第 6 冊",
        isNew: true,
        miniImg: "./assets/images/shelf_mini_v6.webp?v=6.27.2",
        icon: "🗺️",
        title: "台灣地標交通",
        thumb: pickDailyCoverImg(landmarks, "landmarks", "./assets/images/pokedex6/tw_lm_01.webp"),
        done: lPass.seen.length,
        total: landmarks.length || 30,
        grad: "from-rose-50 via-amber-50 to-sky-50",
        border: "border-rose-400",
        bar: "bg-[#FDE2E6]",
        titleCol: "text-rose-950"
      }
    ];

    showModal("✨ 星光圖書館", `
      <div class="space-y-3">
        <div class="px-3 py-2 rounded-2xl bg-gradient-to-r from-amber-50 via-rose-50 to-sky-50 border border-amber-200 text-center text-xs sm:text-sm font-black text-amber-950">
          ${_libWc("📚")}挑一本喜歡的繪本圖鑑翻開看看吧！
        </div>
        ${(() => {
          const savedCnt = (typeof _libStoryLoadShelf === "function") ? _libStoryLoadShelf().length : 0;
          const remToday = (typeof _libStoryGetDailyRem === "function") ? _libStoryGetDailyRem() : ((typeof _libStoryGetDailyCap === "function") ? _libStoryGetDailyCap() : 3);
          const totalLit = fPass.eaten.length + cPass.worn.length + pPass.seen.length + aPass.seen.length + sPass.seen.length + lPass.seen.length;
          return `
          <button id="btn-shelf-open-storybook" type="button" class="sanrio-btn w-full p-2.5 rounded-2xl bg-gradient-to-r from-[#FFF4F8] via-[#FAF5FF] to-[#FFF9EB] hover:from-[#FCEBF2] hover:to-[#FFF3D8] border-2 border-[#DFB9E8] flex items-center justify-between gap-2 text-left shadow-xs">
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="w-11 h-11 rounded-2xl bg-white border border-[#E5C8EE] flex items-center justify-center shrink-0 shadow-2xs">
                ${_libWc("📖", "w-7 h-7 object-contain")}
              </div>
              <div class="min-w-0">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <span class="text-xs sm:text-sm font-black text-[#58266E]">${_libWc("✨", "w-3.5 h-3.5 inline-block object-contain align-[-2px]")}魔法繪本工坊</span>
                  <span class="px-1.5 py-0.5 rounded-full bg-[#FCE5F0] border border-[#E7A8C4] text-[#7D2B4C] text-[10px] font-black whitespace-nowrap">NEW</span>
                  ${savedCnt > 0 ? `<span class="px-1.5 py-0.5 rounded-full bg-white border border-[#D4C3F0] text-[#5B3A8C] text-[10px] font-black whitespace-nowrap">小書架 ${savedCnt}/5</span>` : ""}
                </div>
                <div class="text-[11px] font-bold text-[#6E568E] truncate mt-0.5">挑 3 張已點亮圖鑑（${totalLit} 張可選），跟小夥伴編 3 頁繪本！</div>
              </div>
            </div>
            <span class="px-2.5 py-1 rounded-full bg-[#EFE4FC] border border-[#C6A7EC] text-[#4A2E7A] text-xs font-black shrink-0 whitespace-nowrap">${remToday > 0 ? `開編 ▸` : `看書架 ▸`}</span>
          </button>`;
        })()}
        <div class="grid grid-cols-2 gap-2.5 pt-0.5">
          ${books.map(b => {
            const pct = b.total ? Math.min(100, Math.round((b.done / b.total) * 100)) : 0;
            return `
              <button type="button" data-shelf-open="${b.tab}" class="shelf-book-btn sanrio-btn relative overflow-visible p-2.5 rounded-2xl bg-gradient-to-br ${b.grad} border-2 ${b.border} flex flex-col items-center text-center gap-1.5 shadow-sm">
                ${b.isNew ? `<span class="absolute -top-2 -right-1.5 z-10 px-2 py-0.5 rounded-full bg-gradient-to-r from-[#FDE2E6] to-[#FCE0A8] text-[#8E2D3D] text-[10px] font-black shadow-xs border border-[#EA9AA8]">✨ NEW</span>` : ""}
                <div class="relative w-full aspect-square rounded-2xl bg-[#FFFDF7] border border-white/90 shadow-2xs overflow-hidden flex items-center justify-center p-1.5">
                  <span class="absolute top-1.5 left-1.5 z-10 px-2 py-0.5 rounded-full bg-white/90 border border-stone-200/80 text-[10.5px] font-black text-stone-600 shadow-2xs">${b.badge}</span>
                  ${b.thumb ? `<img src="${escapeHtmlSafe(b.thumb)}" alt="${escapeHtmlSafe(b.title)}" loading="lazy" class="w-full h-full object-contain" />` : `<span class="text-5xl">${b.icon}</span>`}
                </div>
                <div class="inline-flex items-center justify-center gap-1 text-[13px] sm:text-sm font-black ${b.titleCol} leading-tight w-full"><img decoding="sync" src="${escapeHtmlSafe(b.miniImg)}" alt="" class="w-4 h-4 object-contain shrink-0" /><span class="line-clamp-1">${escapeHtmlSafe(b.title)}</span></div>
                <div class="w-full flex items-center gap-2 pt-0.5">
                  <div class="flex-1 h-1 rounded-full bg-white/85 overflow-hidden border border-stone-200/70">
                    <div class="h-full ${b.bar} rounded-full transition-all" style="width:${pct}%;"></div>
                  </div>
                  <span class="text-[11px] font-black text-stone-600 tabular-nums shrink-0">${b.done}/${b.total}</span>
                </div>
              </button>`;
          }).join("")}
        </div>
      </div>
    `, false, {
      closeLabel: fromCottage ? "🏠 回小屋" : "關閉",
      onClose: () => {
        if (fromCottage && typeof openShopAndCottageModal === "function") openShopAndCottageModal();
        else closeModal(true);
      }
    });

    document.querySelectorAll(".shelf-book-btn").forEach(b => b.addEventListener("click", () => {
      SFX.click();
      const t = b.getAttribute("data-shelf-open") || "animals";
      _themeDexActiveTab = t;
      openThemePokedexHubModal({ fromCottage, tab: t, keepTab: true });
    }));
    const sbOpenBtn = document.getElementById("btn-shelf-open-storybook");
    if (sbOpenBtn) sbOpenBtn.addEventListener("click", () => {
      SFX.click();
      openLibraryStorybookModal({ fromCottage });
    });
    return;
  }

  const POKEDEX_IMG_SCALE_MAP = {
    tw_food_07: 1.28, // 肉圓
    tw_food_39: 1.22, // 茶葉蛋
    tw_plt_01: 1.32,  // 櫻花
    tw_plt_16: 1.24,  // 桂花
    tw_plt_04: 1.20,  // 波斯菊
    sky_01: 1.16,     // 積雲
    sky_04: 1.18,     // 彩虹
    sky_05: 1.20,     // 朝霞與晚霞
    sky_12: 1.18,     // 霧凇
    sky_13: 1.26,     // 露水與濃霧
    sky_15: 1.42,     // 氣象百葉箱與雨量計
    sky_16: 1.24,     // 太陽
    sky_17: 1.24,     // 地球
    sky_19: 1.22,     // 上弦月與下弦月
    sky_20: 1.26,     // 日食
    sky_21: 1.20,     // 月食
    sky_22: 1.26,     // 水星
    sky_23: 1.26,     // 金星
    sky_24: 1.26,     // 火星
    sky_25: 1.24,     // 木星
    sky_26: 1.22,     // 土星
    sky_27: 1.24,     // 冰巨星
    sky_28: 1.30,     // 極光
    sky_29: 1.34      // 流星與彗星
  };
  const DEX_CARD_SHORT_TITLES = {
    "滷肉飯 / 肉燥飯": "滷肉飯",
    "蔥抓餅 / 蔥油餅": "蔥抓餅",
    "梅雨季小雨衣與雨靴": "梅雨小雨衣",
    "寒流毛線帽與圍巾": "毛線帽與圍巾",
    "夏日草帽與太陽眼鏡": "草帽與墨鏡",
    "夏威夷草裙與花環": "夏威夷草裙",
    "法國貝雷帽與條紋衫": "法國貝雷帽",
    "幸運草（酢漿草）": "幸運草",
    "氣象百葉箱與雨量計": "氣象百葉箱",
    "冰巨星（天王星與海王星）": "冰巨星雙星",
    "北極星與北斗七星": "北極星與北斗",
    "金門風獅爺與莒光樓": "金門風獅爺",
    "環島之星觀光列車": "環島之星列車",
    "阿里山森林小火車": "阿里山小火車"
  };
  const getDexCardTitleInfo = (zh) => {
    const disp = DEX_CARD_SHORT_TITLES[zh] || String(zh || "");
    const cls = (typeof getAdaptiveFontClass === "function") ? getAdaptiveFontClass(disp, "dexCard") : "";
    return { disp, cls };
  };
  const getDexScaleStyle = (id) => POKEDEX_IMG_SCALE_MAP[id] ? `style="transform:scale(${POKEDEX_IMG_SCALE_MAP[id]});"` : "";
  const getDexBlendStyle = (id) => {
    const sc = POKEDEX_IMG_SCALE_MAP[id] ? `transform:scale(${POKEDEX_IMG_SCALE_MAP[id]});` : "";
    return `style="${sc}mix-blend-mode:multiply;filter:brightness(1.03) contrast(1.02);"`;
  };
  const getSkyDayStyle = (id) => {
    const sc = POKEDEX_IMG_SCALE_MAP[id] ? `transform:scale(${POKEDEX_IMG_SCALE_MAP[id]});` : "";
    return `style="${sc}mix-blend-mode:multiply;filter:brightness(1.04) contrast(1.02);-webkit-mask-image:radial-gradient(ellipse 80% 80% at 50% 50%, #000 70%, transparent 100%);mask-image:radial-gradient(ellipse 80% 80% at 50% 50%, #000 70%, transparent 100%);"`;
  };

  const bookHeaders = {
    food: { icon: "🍢", miniImg: "./assets/images/shelf_mini_v1.webp?v=6.27.2", fullTitle: "台灣在地美食", titleCol: "text-amber-950" },
    costumes: { icon: "👘", miniImg: "./assets/images/shelf_mini_v2.webp?v=6.27.2", fullTitle: "傳統文化服飾", titleCol: "text-purple-950" },
    plants: { icon: "🌸", miniImg: "./assets/images/shelf_mini_v3.webp?v=6.27.2", fullTitle: "四季花草植物", titleCol: "text-emerald-950" },
    animals: { icon: "🐾", miniImg: "./assets/images/shelf_mini_v4.webp?v=6.27.2", fullTitle: "台灣野生動物", titleCol: "text-teal-950" },
    sky: { icon: "🌌", miniImg: "./assets/images/shelf_mini_v5.webp?v=6.27.2", fullTitle: "星空宇宙氣象", titleCol: "text-indigo-950" },
    landmarks: { icon: "🗺️", miniImg: "./assets/images/shelf_mini_v6.webp?v=6.27.2", fullTitle: "台灣地標交通", titleCol: "text-rose-950" }
  };
  const activeBook = bookHeaders[_themeDexActiveTab] || bookHeaders.food;
  const statusFilter = _themeDexStatusFilter[_themeDexActiveTab] || "all";

  const renderStatusPillHtml = (kind, label, count, activeBgCls, inactiveCls, isActive) => `
    <button type="button" data-hub-status="${kind}" class="hub-status-btn dex-filter-pill sanrio-btn inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-black border whitespace-nowrap ${isActive ? activeBgCls : inactiveCls}">
      <span>${label}</span>
      <span class="tabular-nums">${count}</span>
      ${isActive ? `<span class="ml-0.5 text-[10px]">✕</span>` : ""}
    </button>`;

  const emptyStateHtml = (msg, darkMode = false) => `
    <div class="col-span-3 py-6 px-4 text-center space-y-2.5">
      <div class="text-xs sm:text-sm font-bold ${darkMode ? "text-indigo-200" : "text-stone-500"}">${msg}</div>
      <button type="button" id="btn-hub-reset-filter" class="sanrio-btn px-3.5 py-1.5 rounded-full bg-white border-2 border-amber-300 text-amber-900 text-xs font-black shadow-xs">顯示全部卡片</button>
    </div>`;

  let contentHtml = "";
  if (_themeDexActiveTab === "food") {
    const fTitle = getTwFoodPassportTitle(fPass.eaten.length);
    if (_twFoodSubCat === "eaten" || _twFoodSubCat === "want") _twFoodSubCat = "all";
    const fCats = [
      { id: "all", lbl: `✨ 全部 (${foods.length})` },
      { id: "main_dishes", lbl: "🍚 主食" },
      { id: "night_market", lbl: "🍢 夜市" },
      { id: "breakfast_dessert", lbl: "🧋 早餐甜點" }
    ];
    const shownFoods = foods.filter(item => {
      if (_twFoodSubCat !== "all" && item.category !== _twFoodSubCat) return false;
      if (statusFilter === "done" && !fPass.eaten.includes(item.id)) return false;
      if (statusFilter === "wish" && !fPass.want.includes(item.id)) return false;
      return true;
    });
    contentHtml = `
      <div class="p-2.5 rounded-2xl bg-gradient-to-r from-amber-50 via-orange-50 to-pink-50 border-2 border-amber-300 space-y-2">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <div class="text-xs sm:text-sm font-black text-amber-950">${fTitle}・${fPass.eaten.length}/${foods.length}</div>
          <div class="flex flex-wrap items-center gap-1.5">
            ${renderStatusPillHtml("done", "✓ 吃過", fPass.eaten.length, "bg-[#FDECC8] text-[#6E3B09] border-[#E0B06A]", "bg-white/95 text-amber-900 border-amber-300", statusFilter === "done")}
            ${renderStatusPillHtml("wish", "★ 想吃", fPass.want.length, "bg-[#FEF0B8] text-[#6E450A] border-[#DFB95E]", "bg-white/95 text-amber-800 border-amber-200", statusFilter === "wish")}
          </div>
        </div>
        <button id="btn-hub-nm-game" type="button" class="sanrio-btn dex-hub-play-btn w-full py-2.5 px-3.5 rounded-xl bg-[#FFF1E0] hover:bg-[#FDE2C4] border-2 border-[#E3B27A] text-[#6E3B09] font-black shadow-2xs flex items-center justify-between gap-2">
          <span class="inline-flex items-center gap-1.5">🛎️ 台灣美食小店長</span>
          <span class="px-2.5 py-0.5 rounded-full bg-white/85 border border-[#E6C49A] text-[#7A4412] text-[11px] font-black whitespace-nowrap">點餐出餐小遊戲 →</span>
        </button>
      </div>
      <div class="flex flex-wrap gap-1.5">
        ${fCats.map(c => `<button type="button" data-hub-fcat="${c.id}" class="hub-fcat-btn dex-filter-pill px-3 py-1.5 rounded-full font-black border ${_twFoodSubCat === c.id ? "bg-[#FDECC8] text-[#6E3B09] border-[#E0B06A]" : "bg-white text-amber-900 border-amber-200"}">${c.lbl}</button>`).join("")}
      </div>
      <div class="grid grid-cols-3 gap-2 pt-1.5">
        ${shownFoods.length ? shownFoods.map(item => {
          const isE = fPass.eaten.includes(item.id);
          const isW = fPass.want.includes(item.id);
          return `
            <button type="button" data-hub-open-food="${escapeHtmlSafe(item.id)}" class="hub-food-card sanrio-btn relative overflow-visible p-1.5 rounded-2xl bg-[#FDF8EC] border-2 ${isE ? "border-amber-400" : "border-[#F3E9D2]"} flex flex-col items-center text-center gap-1 shadow-2xs">
              ${(isE || isW) ? `<div class="absolute -top-2 -right-1.5 z-10 flex items-center gap-0.5 pointer-events-none">${isE ? dexCheckStickerSvg("#f59e0b") : ""}${isW ? dexStarStickerSvg() : ""}</div>` : ""}
              <div class="w-full aspect-square rounded-xl overflow-hidden flex items-center justify-center bg-[#FDF8EC]">
                <img src="${escapeHtmlSafe(item.image)}" alt="${escapeHtmlSafe(item.zh)}" loading="lazy" class="w-full h-full object-contain" ${getDexScaleStyle(item.id)} onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" />
                <div style="display:none;" class="w-full h-full items-center justify-center text-4xl">${item.fallbackEmoji || "🍢"}</div>
              </div>
              ${(() => { const ti = getDexCardTitleInfo(item.zh); return `<div class="dex-card-title ${ti.cls} font-black text-stone-800 line-clamp-1 w-full">${escapeHtmlSafe(ti.disp)}</div>`; })()}
              <div class="dex-card-sub font-bold text-stone-500 line-clamp-1 w-full">${escapeHtmlSafe(item.en)}</div>
            </button>`;
        }).join("") : emptyStateHtml("這個條件目前還沒有符合的美食喔！")}
      </div>
    `;
  } else if (_themeDexActiveTab === "costumes") {
    const ms = getCostumeMilestoneInfo(cPass.worn.length);
    if (_costumeSubCat === "worn" || _costumeSubCat === "wish") _costumeSubCat = "all";
    const cCats = [
      { id: "all", lbl: `👘 全部 (${costumes.length})` },
      { id: "taiwan_heritage", lbl: "🏮 台灣原民" },
      { id: "festival_seasonal", lbl: "🎀 節慶四季" },
      { id: "world_costumes", lbl: "🌍 世界文化" }
    ];
    const shownCos = costumes.filter(item => {
      if (_costumeSubCat !== "all" && item.category !== _costumeSubCat) return false;
      if (statusFilter === "done" && !cPass.worn.includes(item.id)) return false;
      if (statusFilter === "wish" && !cPass.wish.includes(item.id)) return false;
      return true;
    });
    contentHtml = `
      <div class="p-2.5 rounded-2xl bg-gradient-to-r from-purple-50 via-pink-50 to-amber-50 border-2 border-purple-300 space-y-2">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <div class="text-xs sm:text-sm font-black text-purple-950">${escapeHtmlSafe(ms.title)}・${cPass.worn.length}/${costumes.length}</div>
          <div class="flex flex-wrap items-center gap-1.5">
            ${renderStatusPillHtml("done", "✓ 認識", cPass.worn.length, "bg-[#EFE0F8] text-[#5B2A73] border-[#C498DC]", "bg-white/95 text-purple-900 border-purple-300", statusFilter === "done")}
            ${renderStatusPillHtml("wish", "★ 想穿", cPass.wish.length, "bg-[#FEF0B8] text-[#6E450A] border-[#DFB95E]", "bg-white/95 text-amber-800 border-amber-200", statusFilter === "wish")}
          </div>
        </div>
        <button id="btn-hub-stylist-game" type="button" class="sanrio-btn dex-hub-play-btn w-full py-2.5 px-3.5 rounded-xl bg-[#F5EAFA] hover:bg-[#EBD8F6] border-2 border-[#CFA4E2] text-[#5B2A73] font-black shadow-2xs flex items-center justify-between gap-2">
          <span class="inline-flex items-center gap-1.5">🎭 文化穿搭小店長</span>
          <span class="px-2.5 py-0.5 rounded-full bg-white/85 border border-[#D8B8E8] text-[#5B2A73] text-[11px] font-black whitespace-nowrap">挑衣搭配小遊戲 →</span>
        </button>
      </div>
      <div class="flex flex-wrap gap-1.5">
        ${cCats.map(c => `<button type="button" data-hub-ccat="${c.id}" class="hub-ccat-btn dex-filter-pill px-3 py-1.5 rounded-full font-black border ${_costumeSubCat === c.id ? "bg-[#EFE0F8] text-[#5B2A73] border-[#C498DC]" : "bg-white text-purple-900 border-purple-200"}">${c.lbl}</button>`).join("")}
      </div>
      <div class="grid grid-cols-3 gap-2 pt-1.5">
        ${shownCos.length ? shownCos.map(item => {
          const isWorn = cPass.worn.includes(item.id);
          const isWish = cPass.wish.includes(item.id);
          return `
            <button type="button" data-hub-open-costume="${escapeHtmlSafe(item.id)}" class="hub-cos-card sanrio-btn relative overflow-visible p-1.5 rounded-2xl bg-[#FFFDF7] border-2 ${isWorn ? "border-purple-400" : "border-amber-200"} flex flex-col items-center text-center gap-1 shadow-2xs">
              ${(isWorn || isWish) ? `<div class="absolute -top-2 -right-1.5 z-10 flex items-center gap-0.5 pointer-events-none">${isWorn ? dexCheckStickerSvg("#a855f7") : ""}${isWish ? dexStarStickerSvg() : ""}</div>` : ""}
              <div class="w-full aspect-square rounded-xl overflow-hidden flex items-center justify-center bg-[#FFFDF7] p-1">
                <img src="${escapeHtmlSafe(item.image)}" alt="${escapeHtmlSafe(item.zh)}" loading="lazy" class="w-full h-full object-contain" style="mix-blend-mode:multiply;" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" />
                <div style="display:none;" class="w-full h-full items-center justify-center text-4xl">${item.fallbackEmoji || "👒"}</div>
              </div>
              ${(() => { const ti = getDexCardTitleInfo(item.zh); return `<div class="dex-card-title ${ti.cls} font-black text-stone-800 line-clamp-1 w-full">${escapeHtmlSafe(ti.disp)}</div>`; })()}
              <div class="dex-card-sub font-bold text-stone-500 line-clamp-1 w-full">${escapeHtmlSafe(item.en)}</div>
            </button>`;
        }).join("") : emptyStateHtml("這個條件目前還沒有符合的服飾喔！")}
      </div>
    `;
  } else if (_themeDexActiveTab === "plants") {
    const pms = getPlantMilestoneInfo(pPass.seen.length);
    if (_plantSubCat === "seen" || _plantSubCat === "wish") _plantSubCat = "all";
    const pCats = [
      { id: "all", lbl: `🌸 全部 (${plants.length})` },
      { id: "seasonal_flowers", lbl: "🌸 四季花朵" },
      { id: "aromatic_herbs", lbl: "🌿 香氛草本" },
      { id: "campus_wonders", lbl: "🍀 校園奧秘" }
    ];
    const shownPlants = plants.filter(item => {
      if (_plantSubCat !== "all" && item.category !== _plantSubCat) return false;
      if (statusFilter === "done" && !pPass.seen.includes(item.id)) return false;
      if (statusFilter === "wish" && !pPass.wish.includes(item.id)) return false;
      return true;
    });
    contentHtml = `
      <div class="p-2.5 rounded-2xl bg-gradient-to-r from-emerald-50 via-lime-50 to-pink-50 border-2 border-emerald-300 space-y-2">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <div class="text-xs sm:text-sm font-black text-emerald-950">${escapeHtmlSafe(pms.title)}・${pPass.seen.length}/${plants.length}</div>
          <div class="flex flex-wrap items-center gap-1.5">
            ${renderStatusPillHtml("done", "✓ 見過", pPass.seen.length, "bg-[#DCF2E5] text-[#1E563B] border-[#8CC7A7]", "bg-white/95 text-emerald-900 border-emerald-300", statusFilter === "done")}
            ${renderStatusPillHtml("wish", "★ 想種", pPass.wish.length, "bg-[#FEF0B8] text-[#6E450A] border-[#DFB95E]", "bg-white/95 text-amber-800 border-amber-200", statusFilter === "wish")}
          </div>
        </div>
        <div class="space-y-1.5">
          <button id="btn-hub-florist-game" type="button" class="sanrio-btn dex-hub-play-btn w-full py-2.5 px-3.5 rounded-xl bg-[#E8F6EE] hover:bg-[#D5EEE0] border-2 border-[#9AD0B3] text-[#1E563B] shadow-2xs flex items-center justify-between gap-2">
            <span class="font-black">🌸 陽光溫室小花坊</span>
            <span class="px-2.5 py-0.5 rounded-full bg-white/85 border border-[#B2DEC6] text-[#286848] text-[11px] font-black whitespace-nowrap">點單・雙胞胎・5盆花架 →</span>
          </button>
          <div class="grid grid-cols-2 gap-2">
            <button id="btn-hub-bouquet-game" type="button" class="sanrio-btn dex-hub-play-btn py-2.5 px-2.5 rounded-xl bg-[#FCEBF2] hover:bg-[#F9D9E6] border-2 border-[#E5A7BE] text-[#7D2B4C] font-black shadow-2xs whitespace-nowrap">${_libWc("🎁")}手作花草木禮盒</button>
            <button id="btn-hub-press-game" type="button" class="sanrio-btn dex-hub-play-btn py-2.5 px-2.5 rounded-xl bg-[#FFF3DF] hover:bg-[#FDE6C4] border-2 border-[#E3B77E] text-[#6E3B09] font-black shadow-2xs whitespace-nowrap">✉️ 押花標本配對室</button>
          </div>
        </div>
      </div>
      <div class="flex flex-wrap gap-1.5">
        ${pCats.map(c => `<button type="button" data-hub-pcat="${c.id}" class="hub-pcat-btn dex-filter-pill px-3 py-1.5 rounded-full font-black border ${_plantSubCat === c.id ? "bg-[#DCF2E5] text-[#1E563B] border-[#8CC7A7]" : "bg-white text-emerald-900 border-emerald-200"}">${c.lbl}</button>`).join("")}
      </div>
      <div class="grid grid-cols-3 gap-2 pt-1.5">
        ${shownPlants.length ? shownPlants.map(item => {
          const isSeen = pPass.seen.includes(item.id);
          const isWish = pPass.wish.includes(item.id);
          return `
            <button type="button" data-hub-open-plant="${escapeHtmlSafe(item.id)}" class="hub-plt-card sanrio-btn relative overflow-visible p-1.5 rounded-2xl bg-[#FFFDF7] border-2 ${isSeen ? "border-emerald-400" : "border-amber-200"} flex flex-col items-center text-center gap-1 shadow-2xs">
              ${(isSeen || isWish) ? `<div class="absolute -top-2 -right-1.5 z-10 flex items-center gap-0.5 pointer-events-none">${isSeen ? dexCheckStickerSvg("#10b981") : ""}${isWish ? dexStarStickerSvg() : ""}</div>` : ""}
              <div class="w-full aspect-square rounded-xl overflow-hidden flex items-center justify-center bg-[#FFFDF7] p-1">
                <img src="${escapeHtmlSafe(item.image)}" alt="${escapeHtmlSafe(item.zh)}" loading="lazy" class="w-full h-full object-contain" ${getDexBlendStyle(item.id)} onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" />
                <div style="display:none;" class="w-full h-full items-center justify-center text-4xl">${item.fallbackEmoji || "🌸"}</div>
              </div>
              ${(() => { const ti = getDexCardTitleInfo(item.zh); return `<div class="dex-card-title ${ti.cls} font-black text-stone-800 line-clamp-1 w-full">${escapeHtmlSafe(ti.disp)}</div>`; })()}
              <div class="dex-card-sub font-bold text-stone-500 line-clamp-1 w-full">${escapeHtmlSafe(item.en)}</div>
            </button>`;
        }).join("") : emptyStateHtml("這個條件目前還沒有符合的花草喔！")}
      </div>
    `;
  } else if (_themeDexActiveTab === "animals") {
    const ams = getAnimalMilestoneInfo(aPass.seen.length);
    if (_animalSubCat === "seen" || _animalSubCat === "wish") _animalSubCat = "all";
    const habLabels = { mountain: "高山雲霧", forest: "淺山公園", wetland: "溪流濕地", ocean: "海岸海洋" };
    const aCats = [
      { id: "all", lbl: `🐾 全部 (${animals.length})` },
      { id: "mountain", lbl: "⛰️ 高山雲霧" },
      { id: "forest", lbl: "🌳 淺山公園" },
      { id: "wetland", lbl: "🏞️ 溪流濕地" },
      { id: "ocean", lbl: "🌊 海岸海洋" }
    ];
    const shownAnimals = animals.filter(item => {
      if (_animalSubCat !== "all" && item.habitat !== _animalSubCat) return false;
      if (statusFilter === "done" && !aPass.seen.includes(item.id)) return false;
      if (statusFilter === "wish" && !aPass.wish.includes(item.id)) return false;
      return true;
    });
    const isNight = !!_animalNightMode;
    contentHtml = `
      <div class="p-2.5 rounded-2xl border-2 space-y-2 transition-colors ${isNight ? "ani-night-panel" : "bg-gradient-to-r from-sky-50 via-teal-50 to-amber-50 border-teal-300"}">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <div class="min-w-0">
            <div class="text-xs sm:text-sm font-black ${isNight ? "text-amber-300" : "text-teal-950"}">${escapeHtmlSafe(ams.title)}・${aPass.seen.length}/${animals.length}</div>
            ${isNight ? `<div class="text-[11px] font-bold text-indigo-100 mt-0.5">🌙 夜晚手電筒開啟中！發亮金框是夜行明星</div>` : ""}
          </div>
          <button id="btn-hub-ani-night" type="button" class="sanrio-btn shrink-0 px-2.5 py-1 rounded-full text-[11px] font-black border shadow-2xs whitespace-nowrap ${isNight ? "bg-amber-400 text-slate-950 border-amber-300" : "bg-[#EEF0FB] hover:bg-[#E1E5F8] text-[#37427A] border-[#B6BFE8]"}">${isNight ? "☀️ 切回白天" : "🌙 夜晚手電筒"}</button>
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          ${renderStatusPillHtml("done", "✓ 認識", aPass.seen.length, "bg-[#DAF0F3] text-[#1A5563] border-[#8AC2CD]", "bg-white/95 text-teal-900 border-teal-300", statusFilter === "done")}
          ${renderStatusPillHtml("wish", "★ 想看", aPass.wish.length, "bg-[#FEF0B8] text-[#6E450A] border-[#DFB95E]", "bg-white/95 text-amber-800 border-amber-200", statusFilter === "wish")}
        </div>
        <div class="grid grid-cols-2 gap-2">
          <button id="btn-hub-ani-habitat" type="button" class="sanrio-btn dex-hub-play-btn py-2.5 px-2.5 rounded-xl bg-[#E8F6F8] hover:bg-[#D5EEF2] border-2 border-[#9CCED8] text-[#1A5563] font-black shadow-2xs whitespace-nowrap">🔭 送迷路動物回家</button>
          <button id="btn-hub-ani-detective" type="button" class="sanrio-btn dex-hub-play-btn py-2.5 px-2.5 rounded-xl bg-[#FFF3DF] hover:bg-[#FDE6C4] border-2 border-[#E3B77E] text-[#6E3B09] font-black shadow-2xs whitespace-nowrap">${_libWc("🔍")}保育小偵探</button>
        </div>
      </div>
      <div class="flex flex-wrap gap-1.5">
        ${aCats.map(c => `<button type="button" data-hub-acat="${c.id}" class="hub-acat-btn dex-filter-pill px-3 py-1.5 rounded-full font-black border ${_animalSubCat === c.id ? "bg-[#DAF0F3] text-[#1A5563] border-[#8AC2CD]" : "bg-white text-teal-900 border-teal-200"}">${c.lbl}</button>`).join("")}
      </div>
      <div class="grid grid-cols-3 gap-2 pt-1.5 ${isNight ? "ani-night-panel border p-2 rounded-2xl" : ""}">
        ${shownAnimals.length ? shownAnimals.map(item => {
          const isSeen = aPass.seen.includes(item.id);
          const isWish = aPass.wish.includes(item.id);
          const isStar = isNight && item.isNocturnal;
          const cardCls = isNight
            ? (isStar ? "ani-night-star" : "ani-night-card opacity-75")
            : (isSeen ? "bg-[#FFFDF7] border-teal-400" : "bg-[#FFFDF7] border-amber-200");
          const habSub = habLabels[item.habitat] || item.sizeLabel || "";
          return `
            <button type="button" data-hub-open-animal="${escapeHtmlSafe(item.id)}" class="hub-ani-card sanrio-btn relative overflow-visible p-1.5 rounded-2xl border-2 ${cardCls} flex flex-col items-center text-center gap-1 shadow-2xs">
              ${isStar ? `<div class="absolute -top-2 -left-1.5 z-10 pointer-events-none">${dexMoonStickerSvg()}</div>` : ""}
              ${(isSeen || isWish) ? `<div class="absolute -top-2 -right-1.5 z-10 flex items-center gap-0.5 pointer-events-none">${isSeen ? dexCheckStickerSvg("#14b8a6") : ""}${isWish ? dexStarStickerSvg() : ""}</div>` : ""}
              <div class="w-full aspect-square rounded-xl overflow-hidden flex items-center justify-center bg-[#FFFDF7] p-1">
                <img src="${escapeHtmlSafe(item.image)}" alt="${escapeHtmlSafe(item.zh)}" loading="lazy" class="w-full h-full object-contain" />
              </div>
              ${(() => { const ti = getDexCardTitleInfo(item.zh); return `<div class="dex-card-title ${ti.cls} font-black ${isNight ? (isStar ? "text-amber-200" : "text-slate-200") : "text-stone-800"} line-clamp-1 w-full">${escapeHtmlSafe(ti.disp)}</div>`; })()}
              <div class="dex-card-sub font-bold ${isNight ? "text-indigo-200/80" : "text-stone-500"} line-clamp-1 w-full">${escapeHtmlSafe(habSub)}</div>
            </button>`;
        }).join("") : emptyStateHtml("這個條件目前還沒有符合的動物喔！", isNight)}
      </div>
    `;
  } else if (_themeDexActiveTab === "sky") {
    const ms = getSkyMilestoneInfo(sPass.seen.length);
    const isNight = !!_skyNightMode;
    if (_skySubCat === "coLearned" || _skySubCat === "wish") _skySubCat = "all";
    const sCats = [
      { id: "all", lbl: `✨ 全部 (${skies.length})` },
      { id: "clouds_light", lbl: "☀️ 雲朵光影" },
      { id: "tw_weather", lbl: "🌧️ 台灣氣象" },
      { id: "sun_moon_earth", lbl: "🌙 日月運行" },
      { id: "planets_stars", lbl: "🪐 行星星空" }
    ];
    const shownSkies = skies.filter(item => {
      if (_skySubCat !== "all" && item.zone !== _skySubCat) return false;
      if (statusFilter === "done" && !sPass.seen.includes(item.id)) return false;
      if (statusFilter === "co" && !sPass.coLearned.includes(item.id)) return false;
      if (statusFilter === "wish" && !sPass.wish.includes(item.id)) return false;
      return true;
    });
    contentHtml = `
      <div class="p-2.5 rounded-2xl ${isNight ? "sky-night-panel border-2" : "bg-gradient-to-r from-indigo-50 via-sky-50 to-purple-50 border-2 border-indigo-300"} space-y-2 transition-colors">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <div class="text-xs sm:text-sm font-black ${isNight ? "text-amber-200" : "text-indigo-950"}">${escapeHtmlSafe(ms.title)}・${sPass.seen.length}/${skies.length}</div>
          <button id="btn-hub-sky-night" type="button" class="sanrio-btn shrink-0 px-2.5 py-1 rounded-full text-[11px] font-black border-2 shadow-2xs ${isNight ? "bg-[#FDECC8] text-[#7A4A0A] border-[#E5B85B]" : "bg-[#EEF0FB] hover:bg-[#E1E5F8] text-[#37427A] border-[#B6BFE8]"}">${isNight ? "☀️ 白晝觀雲" : "🌙 星空模式"}</button>
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          ${renderStatusPillHtml("done", "✓ 認識", sPass.seen.length, "bg-[#E6E3FA] text-[#3B3078] border-[#ABA3DF]", "bg-white/95 text-indigo-900 border-indigo-300", statusFilter === "done")}
          ${renderStatusPillHtml("wish", "★ 想看", sPass.wish.length, "bg-[#FEF0B8] text-[#6E450A] border-[#DFB95E]", "bg-white/95 text-amber-800 border-amber-200", statusFilter === "wish")}
          ${renderStatusPillHtml("co", "💗 親子", sPass.coLearned.length, "bg-[#FCE1EC] text-[#7D2B4C] border-[#E09BB5]", "bg-white/95 text-pink-800 border-pink-200", statusFilter === "co")}
        </div>
        <div class="grid grid-cols-3 gap-2">
          <button id="btn-hub-sky-weather" type="button" class="sanrio-btn dex-hub-play-btn py-2.5 px-1.5 rounded-2xl bg-[#E8F6F8] hover:bg-[#D5EEF2] border-2 border-[#9CCED8] text-[#1A5563] font-black shadow-2xs flex flex-col items-center justify-center gap-1 whitespace-nowrap"><span class="text-xl leading-none">🎙️</span><span>氣象主播</span></button>
          <button id="btn-hub-sky-telescope" type="button" class="sanrio-btn dex-hub-play-btn py-2.5 px-1.5 rounded-2xl bg-[#F1ECFA] hover:bg-[#E4DAF6] border-2 border-[#BFAEE5] text-[#453175] font-black shadow-2xs flex flex-col items-center justify-center gap-1 whitespace-nowrap"><span class="text-xl leading-none">🔭</span><span>望遠鏡</span></button>
          <button id="btn-hub-sky-altitude" type="button" class="sanrio-btn dex-hub-play-btn py-2.5 px-1.5 rounded-2xl bg-[#FCEBF2] hover:bg-[#F9D9E6] border-2 border-[#E5A7BE] text-[#7D2B4C] font-black shadow-2xs flex flex-col items-center justify-center gap-1 whitespace-nowrap"><span class="text-xl leading-none">🚀</span><span>宅急便</span></button>
        </div>
      </div>
      <div class="flex flex-wrap gap-1.5">
        ${sCats.map(c => `<button type="button" data-hub-scat="${c.id}" class="hub-scat-btn dex-filter-pill px-3 py-1.5 rounded-full font-black border ${_skySubCat === c.id ? "bg-[#E6E3FA] text-[#3B3078] border-[#ABA3DF]" : "bg-white text-indigo-900 border-indigo-200"}">${c.lbl}</button>`).join("")}
      </div>
      <div class="grid grid-cols-3 gap-2 pt-1.5 ${isNight ? "sky-night-panel border p-2 rounded-2xl" : ""}">
        ${shownSkies.length ? shownSkies.map(item => {
          const isSeen = sPass.seen.includes(item.id);
          const isWish = sPass.wish.includes(item.id);
          const isStar = isNight && item.isNightStar;
          const cardCls = isNight
            ? (isStar ? "sky-night-star" : "sky-night-card opacity-75")
            : (isSeen ? "bg-[#FFFDF7] border-indigo-400" : "bg-[#FFFDF7] border-sky-200");
          const tObj = getSkyTierObj(item.tier);
          return `
            <button type="button" data-hub-open-sky="${escapeHtmlSafe(item.id)}" class="hub-sky-card sanrio-btn relative overflow-visible p-1.5 rounded-2xl border-2 ${cardCls} flex flex-col items-center text-center gap-1 shadow-2xs">
              ${isStar ? `<div class="absolute -top-2 -left-1.5 z-10 pointer-events-none">${dexMoonStickerSvg()}</div>` : ""}
              ${(isSeen || isWish) ? `<div class="absolute -top-2 -right-1.5 z-10 flex items-center gap-0.5 pointer-events-none">${isSeen ? dexCheckStickerSvg("#6366f1") : ""}${isWish ? dexStarStickerSvg() : ""}</div>` : ""}
              <div class="w-full aspect-square rounded-xl overflow-hidden flex items-center justify-center ${isNight ? `bg-gradient-to-br ${item.cardGrad || "from-sky-50 to-indigo-50"}` : "bg-[#FFFDF7]"} p-0.5">
                <img src="${escapeHtmlSafe(item.image)}" alt="${escapeHtmlSafe(item.zh)}" loading="lazy" class="w-full h-full object-contain" ${isNight ? getDexScaleStyle(item.id) : getSkyDayStyle(item.id)} onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" />
                <div style="display:none;" class="w-full h-full items-center justify-center text-4xl">${item.fallbackEmoji || "✨"}</div>
              </div>
              ${(() => { const ti = getDexCardTitleInfo(item.zh); return `<div class="dex-card-title ${ti.cls} font-black ${isNight ? (isStar ? "text-amber-200" : "text-slate-200") : "text-stone-800"} line-clamp-1 w-full">${escapeHtmlSafe(ti.disp)}</div>`; })()}
              <div class="dex-card-sub font-bold ${isNight ? "text-indigo-200/80" : "text-stone-500"} line-clamp-1 w-full">${escapeHtmlSafe(tObj ? tObj.name : "")}</div>
            </button>`;
        }).join("") : emptyStateHtml("這個條件目前還沒有符合的天象卡片喔！", isNight)}
      </div>
    `;
  } else if (_themeDexActiveTab === "landmarks") {
    const lms = getLandmarksMilestoneInfo(lPass.seen.length);
    if (_landmarkSubCat === "seen" || _landmarkSubCat === "wish") _landmarkSubCat = "all";
    const lRegions = [
      { id: "all", lbl: `🗺️ 全部 (${landmarks.length})` },
      { id: "north", lbl: "🏙️ 北台灣" },
      { id: "central", lbl: "⛰️ 中台灣" },
      { id: "south", lbl: "🏯 南台灣" },
      { id: "east_island", lbl: "🌊 東＆離島" },
      { id: "transport", lbl: "🚆 環島交通" }
    ];
    if (_landmarkNatureCat === "transport") _landmarkNatureCat = "all";
    const lNatures = [
      { id: "all", lbl: "✨ 全部性質" },
      { id: "cultural", lbl: "🏛️ 人文古蹟" },
      { id: "natural", lbl: "🌿 自然地景" }
    ];
    const shownLandmarks = landmarks.filter(item => {
      if (_landmarkSubCat !== "all" && item.region !== _landmarkSubCat) return false;
      if (_landmarkNatureCat !== "all") {
        if (!(item.nature === _landmarkNatureCat || item.secondaryNature === _landmarkNatureCat)) return false;
      }
      if (statusFilter === "done" && !lPass.seen.includes(item.id)) return false;
      if (statusFilter === "wish" && !lPass.wish.includes(item.id)) return false;
      return true;
    });
    contentHtml = `
      <div class="p-2.5 rounded-2xl bg-gradient-to-r from-rose-50 via-amber-50 to-sky-50 border-2 border-rose-300 space-y-2">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <div class="text-xs sm:text-sm font-black text-rose-950 inline-flex items-center gap-1">${renderWatercolorTextHtml(lms.title, "w-4 h-4 inline-block object-contain shrink-0")}<span>・${lPass.seen.length}/${landmarks.length}</span></div>
          <div class="flex flex-wrap items-center gap-1.5">
            ${renderStatusPillHtml("done", "✓ 認識", lPass.seen.length, "bg-[#FCE1EC] text-[#7D2B4C] border-[#E09BB5]", "bg-white/95 text-rose-900 border-rose-300", statusFilter === "done")}
            ${renderStatusPillHtml("wish", "★ 想去", lPass.wish.length, "bg-[#FEF0B8] text-[#6E450A] border-[#DFB95E]", "bg-white/95 text-amber-800 border-amber-200", statusFilter === "wish")}
          </div>
        </div>
        <div class="grid grid-cols-3 gap-2">
          <button id="btn-hub-lm-monopoly" type="button" class="sanrio-btn dex-hub-play-btn py-2.5 px-1 rounded-2xl bg-[#FFF3DF] hover:bg-[#FDE6C4] border-2 border-[#E3B77E] text-[#6E3B09] font-black shadow-2xs whitespace-nowrap flex flex-col items-center justify-center gap-1"><img decoding="sync" src="./assets/images/icons/icon_mode_monopoly.webp" alt="" class="w-6 h-6 object-contain shrink-0" /><span>環島小富翁</span></button>
          <button id="btn-hub-lm-guide" type="button" class="sanrio-btn dex-hub-play-btn py-2.5 px-1 rounded-2xl bg-[#E8F6F8] hover:bg-[#D5EEF2] border-2 border-[#9CCED8] text-[#1A5563] font-black shadow-2xs whitespace-nowrap flex flex-col items-center justify-center gap-1"><img decoding="sync" src="./assets/images/icons/icon_ui_map.webp" alt="" class="w-6 h-6 object-contain shrink-0" /><span>環島小導遊</span></button>
          <button id="btn-hub-lm-postcard" type="button" class="sanrio-btn dex-hub-play-btn py-2.5 px-1 rounded-2xl bg-[#FCEBF2] hover:bg-[#F9D9E6] border-2 border-[#E5A7BE] text-[#7D2B4C] font-black shadow-2xs whitespace-nowrap flex flex-col items-center justify-center gap-1"><img decoding="sync" src="./assets/images/icons/icon_ui_postcard.webp" alt="" class="w-6 h-6 object-contain shrink-0" /><span>環島明信片</span></button>
        </div>
      </div>
      <div class="space-y-1.5">
        <div class="grid grid-cols-3 gap-1.5">
          ${lRegions.map(c => `<button type="button" data-hub-lcat="${c.id}" class="hub-lcat-btn dex-filter-pill px-1.5 py-2 rounded-full font-black border text-center whitespace-nowrap ${_landmarkSubCat === c.id ? "bg-[#FCE1EC] text-[#7D2B4C] border-[#E09BB5]" : "bg-white text-rose-900 border-rose-200"}">${c.lbl}</button>`).join("")}
        </div>
        <div class="grid grid-cols-3 gap-1.5">
          ${lNatures.map(n => `<button type="button" data-hub-lnat="${n.id}" class="hub-lnat-btn dex-filter-pill px-1.5 py-1 rounded-full font-black border text-center whitespace-nowrap ${_landmarkNatureCat === n.id ? "bg-[#FDECC8] text-[#6E3B09] border-[#E0B06A]" : "bg-amber-50/80 text-amber-900 border-amber-200"}">${n.lbl}</button>`).join("")}
        </div>
      </div>
      <div class="grid grid-cols-3 gap-2 pt-1.5">
        ${shownLandmarks.length ? shownLandmarks.map(item => {
          const isSeen = lPass.seen.includes(item.id);
          const isWish = lPass.wish.includes(item.id);
          return `
            <button type="button" data-hub-open-landmark="${escapeHtmlSafe(item.id)}" class="hub-lm-card sanrio-btn relative overflow-visible p-1.5 rounded-2xl bg-[#FFFDF7] border-2 ${isSeen ? "border-rose-400" : "border-amber-200"} flex flex-col items-center text-center gap-1 shadow-2xs">
              ${(isSeen || isWish) ? `<div class="absolute -top-2 -right-1.5 z-10 flex items-center gap-0.5 pointer-events-none">${isSeen ? dexCheckStickerSvg("#f43f5e") : ""}${isWish ? dexStarStickerSvg() : ""}</div>` : ""}
              <div class="w-full aspect-square rounded-xl overflow-hidden flex items-center justify-center bg-white p-1">
                <img src="${escapeHtmlSafe(item.image)}" alt="${escapeHtmlSafe(item.zh)}" loading="lazy" class="w-full h-full object-contain" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" />
                <div style="display:none;" class="w-full h-full items-center justify-center text-4xl">${item.fallbackEmoji || "🗺️"}</div>
              </div>
              ${(() => { const ti = getDexCardTitleInfo(item.zh); return `<div class="dex-card-title ${ti.cls} font-black text-stone-800 line-clamp-1 w-full">${escapeHtmlSafe(ti.disp)}</div>`; })()}
              <div class="dex-card-sub font-bold text-rose-700/90 line-clamp-1 w-full">${escapeHtmlSafe(item.locationShort)}</div>
            </button>`;
        }).join("") : emptyStateHtml("這個條件下目前還沒有符合的地標卡片喔！")}
      </div>
    `;
  }

  showModal(activeBook.fullTitle, `
    <div class="space-y-2.5">
      ${(typeof renderWatercolorHtmlSafe === "function") ? renderWatercolorHtmlSafe(contentHtml) : contentHtml}
    </div>
  `, false, {
    eyebrow: "✨ 星光圖書館",
    titleIconImg: activeBook.miniImg,
    backLabel: "← 書架",
    onBack: () => {
      _themeDexActiveTab = "shelf";
      openThemePokedexHubModal({ fromCottage, tab: "shelf", keepTab: true });
    },
    closeLabel: fromCottage ? "🏠 回小屋" : "關閉",
    onClose: () => {
      if (fromCottage && typeof openShopAndCottageModal === "function") openShopAndCottageModal();
      else closeModal(true);
    }
  });

  if (typeof attachModalScrollTopBtn === "function") attachModalScrollTopBtn();
  document.querySelectorAll(".hub-status-btn").forEach(b => b.addEventListener("click", () => {
    SFX.click();
    const k = b.getAttribute("data-hub-status") || "all";
    _themeDexStatusFilter[_themeDexActiveTab] = (_themeDexStatusFilter[_themeDexActiveTab] === k) ? "all" : k;
    openThemePokedexHubModal({ fromCottage, tab: _themeDexActiveTab, keepTab: true });
  }));

  const resetBtn = document.getElementById("btn-hub-reset-filter");
  if (resetBtn) resetBtn.addEventListener("click", () => {
    SFX.click();
    _themeDexStatusFilter[_themeDexActiveTab] = "all";
    if (_themeDexActiveTab === "food") _twFoodSubCat = "all";
    else if (_themeDexActiveTab === "costumes") _costumeSubCat = "all";
    else if (_themeDexActiveTab === "plants") _plantSubCat = "all";
    else if (_themeDexActiveTab === "animals") _animalSubCat = "all";
    else if (_themeDexActiveTab === "sky") _skySubCat = "all";
    else if (_themeDexActiveTab === "landmarks") { _landmarkSubCat = "all"; _landmarkNatureCat = "all"; }
    openThemePokedexHubModal({ fromCottage, tab: _themeDexActiveTab, keepTab: true });
  });

  document.querySelectorAll(".hub-fcat-btn").forEach(b => b.addEventListener("click", () => {
    SFX.click(); _twFoodSubCat = b.getAttribute("data-hub-fcat") || "all"; openThemePokedexHubModal({ fromCottage, tab: "food", keepTab: true });
  }));
  document.querySelectorAll(".hub-ccat-btn").forEach(b => b.addEventListener("click", () => {
    SFX.click(); _costumeSubCat = b.getAttribute("data-hub-ccat") || "all"; openThemePokedexHubModal({ fromCottage, tab: "costumes", keepTab: true });
  }));
  document.querySelectorAll(".hub-food-card").forEach(b => b.addEventListener("click", () => {
    SFX.click();
    const fid = b.getAttribute("data-hub-open-food");
    if (fid) openTaiwanFoodModal(fid, _twFoodSubCat, () => openThemePokedexHubModal({ fromCottage, tab: "food", keepTab: true }));
  }));
  document.querySelectorAll(".hub-cos-card").forEach(b => b.addEventListener("click", () => {
    SFX.click();
    const cid = b.getAttribute("data-hub-open-costume");
    if (cid) openCostumePokedexModal(cid, _costumeSubCat, () => openThemePokedexHubModal({ fromCottage, tab: "costumes", keepTab: true }));
  }));
  const nmBtn = document.getElementById("btn-hub-nm-game");
  if (nmBtn) nmBtn.addEventListener("click", () => { SFX.click(); if (typeof openNightMarketOrderGame === "function") openNightMarketOrderGame(); });
  document.querySelectorAll(".hub-pcat-btn").forEach(b => b.addEventListener("click", () => {
    SFX.click(); _plantSubCat = b.getAttribute("data-hub-pcat") || "all"; openThemePokedexHubModal({ fromCottage, tab: "plants", keepTab: true });
  }));
  document.querySelectorAll(".hub-plt-card").forEach(b => b.addEventListener("click", () => {
    SFX.click();
    const pid = b.getAttribute("data-hub-open-plant");
    if (pid) openPlantPokedexModal(pid, _plantSubCat, () => openThemePokedexHubModal({ fromCottage, tab: "plants", keepTab: true }));
  }));
  const styBtn = document.getElementById("btn-hub-stylist-game");
  if (styBtn) styBtn.addEventListener("click", () => { SFX.click(); openCostumeStylistGame(() => openThemePokedexHubModal({ fromCottage, tab: "costumes", keepTab: true })); });
  const flrBtn = document.getElementById("btn-hub-florist-game");
  if (flrBtn) flrBtn.addEventListener("click", () => { SFX.click(); openPlantFloristGame(() => openThemePokedexHubModal({ fromCottage, tab: "plants", keepTab: true })); });
  const bqtBtn = document.getElementById("btn-hub-bouquet-game");
  if (bqtBtn) bqtBtn.addEventListener("click", () => { SFX.click(); openPlantBouquetStudio(() => openThemePokedexHubModal({ fromCottage, tab: "plants", keepTab: true })); });
  const prsBtn = document.getElementById("btn-hub-press-game");
  if (prsBtn) prsBtn.addEventListener("click", () => { SFX.click(); openPlantPressGame(() => openThemePokedexHubModal({ fromCottage, tab: "plants", keepTab: true })); });

  const aniNightBtn = document.getElementById("btn-hub-ani-night");
  if (aniNightBtn) aniNightBtn.addEventListener("click", () => {
    SFX.click();
    _animalNightMode = !_animalNightMode;
    openThemePokedexHubModal({ fromCottage, tab: "animals", keepTab: true });
  });
  document.querySelectorAll(".hub-acat-btn").forEach(b => b.addEventListener("click", () => {
    SFX.click(); _animalSubCat = b.getAttribute("data-hub-acat") || "all"; openThemePokedexHubModal({ fromCottage, tab: "animals", keepTab: true });
  }));
  document.querySelectorAll(".hub-ani-card").forEach(b => b.addEventListener("click", () => {
    SFX.click();
    const aid = b.getAttribute("data-hub-open-animal");
    if (aid) openAnimalPokedexModal(aid, _animalSubCat, () => openThemePokedexHubModal({ fromCottage, tab: "animals", keepTab: true }));
  }));
  const aniHabBtn = document.getElementById("btn-hub-ani-habitat");
  if (aniHabBtn) aniHabBtn.addEventListener("click", () => {
    SFX.click();
    openAnimalHabitatGame(() => openThemePokedexHubModal({ fromCottage, tab: "animals", keepTab: true }));
  });
  const aniDetBtn = document.getElementById("btn-hub-ani-detective");
  if (aniDetBtn) aniDetBtn.addEventListener("click", () => {
    SFX.click();
    openAnimalDetectiveGame(() => openThemePokedexHubModal({ fromCottage, tab: "animals", keepTab: true }));
  });

  const skyNightBtn = document.getElementById("btn-hub-sky-night");
  if (skyNightBtn) skyNightBtn.addEventListener("click", () => {
    SFX.click(); _skyNightMode = !_skyNightMode; openThemePokedexHubModal({ fromCottage, tab: "sky", keepTab: true });
  });
  document.querySelectorAll(".hub-scat-btn").forEach(b => b.addEventListener("click", () => {
    SFX.click(); _skySubCat = b.getAttribute("data-hub-scat") || "all"; openThemePokedexHubModal({ fromCottage, tab: "sky", keepTab: true });
  }));
  document.querySelectorAll(".hub-sky-card").forEach(b => b.addEventListener("click", () => {
    SFX.click();
    const sid = b.getAttribute("data-hub-open-sky");
    if (sid) openSkyPokedexModal(sid, _skySubCat, () => openThemePokedexHubModal({ fromCottage, tab: "sky", keepTab: true }));
  }));
  const skyWeaBtn = document.getElementById("btn-hub-sky-weather");
  if (skyWeaBtn) skyWeaBtn.addEventListener("click", () => {
    SFX.click();
    openSkyWeatherAnchorGame(() => openThemePokedexHubModal({ fromCottage, tab: "sky", keepTab: true }));
  });
  const skyTelBtn = document.getElementById("btn-hub-sky-telescope");
  if (skyTelBtn) skyTelBtn.addEventListener("click", () => {
    SFX.click();
    openSkyTelescopeGame(() => openThemePokedexHubModal({ fromCottage, tab: "sky", keepTab: true }));
  });
  const skyAltBtn = document.getElementById("btn-hub-sky-altitude");
  if (skyAltBtn) skyAltBtn.addEventListener("click", () => {
    SFX.click();
    openSkyAltitudeGame(() => openThemePokedexHubModal({ fromCottage, tab: "sky", keepTab: true }));
  });

  document.querySelectorAll(".hub-lcat-btn").forEach(b => b.addEventListener("click", () => {
    SFX.click(); _landmarkSubCat = b.getAttribute("data-hub-lcat") || "all"; openThemePokedexHubModal({ fromCottage, tab: "landmarks", keepTab: true });
  }));
  document.querySelectorAll(".hub-lnat-btn").forEach(b => b.addEventListener("click", () => {
    SFX.click(); _landmarkNatureCat = b.getAttribute("data-hub-lnat") || "all"; openThemePokedexHubModal({ fromCottage, tab: "landmarks", keepTab: true });
  }));
  document.querySelectorAll(".hub-lm-card").forEach(b => b.addEventListener("click", () => {
    SFX.click();
    const lid = b.getAttribute("data-hub-open-landmark");
    if (lid) openLandmarkPokedexModal(lid, () => openThemePokedexHubModal({ fromCottage, tab: "landmarks", keepTab: true }));
  }));
  const lmMonoBtn = document.getElementById("btn-hub-lm-monopoly");
  if (lmMonoBtn) lmMonoBtn.addEventListener("click", () => {
    SFX.click();
    openLandmarksMonopolyGame(() => openThemePokedexHubModal({ fromCottage, tab: "landmarks", keepTab: true }));
  });
  const lmGuideBtn = document.getElementById("btn-hub-lm-guide");
  if (lmGuideBtn) lmGuideBtn.addEventListener("click", () => {
    SFX.click();
    openLandmarksGuideGame(() => openThemePokedexHubModal({ fromCottage, tab: "landmarks", keepTab: true }));
  });
  const lmPostBtn = document.getElementById("btn-hub-lm-postcard");
  if (lmPostBtn) lmPostBtn.addEventListener("click", () => {
    SFX.click();
    openLandmarksPostcardGame(() => openThemePokedexHubModal({ fromCottage, tab: "landmarks", keepTab: true }));
  });
}
function openCostumePokedexModal(costumeId, filterCat = "all", onUpdated = null) {
  grantPokedexDailyPraise("探索服飾圖鑑");
  const allCos = Array.isArray(window.SANRIO_COSTUMES_POKEDEX) ? window.SANRIO_COSTUMES_POKEDEX : [];
  if (!allCos.length) return;
  const pass = ensureCostumePassport();

  let list = allCos;
  if (filterCat && filterCat !== "all") {
    if (filterCat === "worn") list = allCos.filter(x => pass.worn.includes(x.id));
    else if (filterCat === "wish") list = allCos.filter(x => pass.wish.includes(x.id));
    else list = allCos.filter(x => x.category === filterCat);
    if (!list.length) list = allCos;
  }

  let curIdx = list.findIndex(x => x.id === costumeId);
  if (curIdx < 0) {
    list = allCos;
    curIdx = Math.max(0, list.findIndex(x => x.id === costumeId));
  }

  if (typeof window._closeCostumePokedexModal === "function") {
    try { window._closeCostumePokedexModal(true, true); } catch (_) {}
  }
  const oldOv = document.getElementById("costume-pokedex-overlay");
  if (oldOv) oldOv.remove();

  const ov = document.createElement("div");
  ov.id = "costume-pokedex-overlay";
  ov.className = "fixed inset-0 flex items-center justify-center p-2.5 sm:p-4 overscroll-none";
  ov.style.zIndex = "9999";
  ov.style.backgroundColor = "rgba(0,0,0,0.55)";
  ov.style.touchAction = "none";
  document.body.appendChild(ov);
  if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();

  let pushedHistory = false;
  try {
    if (!(typeof onlineRoom !== "undefined" && onlineRoom && !onlineRoom.finished)) {
      history.pushState({ costumeModal: true }, "");
      pushedHistory = true;
    }
  } catch (e) {}

  let imgTapCount = 0;
  let toastMsg = "";

  const onKeyDown = (ev) => {
    if (ev.key === "Escape") closeModalFn(false);
    else if (ev.key === "ArrowLeft") { SFX.click(); imgTapCount = 0; toastMsg = ""; curIdx = (curIdx - 1 + list.length) % list.length; renderCard(); }
    else if (ev.key === "ArrowRight") { SFX.click(); imgTapCount = 0; toastMsg = ""; curIdx = (curIdx + 1) % list.length; renderCard(); }
  };
  window.addEventListener("keydown", onKeyDown);

  const closeModalFn = (fromPopstate = false, silent = false) => {
    window.removeEventListener("keydown", onKeyDown);
    if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
    window._closeCostumePokedexModal = null;
    if (ov && ov.parentNode) ov.remove();
    if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
    if (!silent && pushedHistory && !fromPopstate) {
      pushedHistory = false;
      try { if (history.state && history.state.costumeModal) history.back(); } catch (e) {}
    }
    if (!silent && typeof onUpdated === "function") onUpdated();
  };
  window._closeCostumePokedexModal = closeModalFn;

  let touchStartX = 0, touchStartY = 0;

  const renderCard = () => {
    const item = list[curIdx] || list[0];
    const isWorn = pass.worn.includes(item.id);
    const isWish = pass.wish.includes(item.id);
    const compItem = item.compareWith ? allCos.find(x => x.id === item.compareWith) : null;
    const tagsHtml = (item.tags || []).map(t => `<span class="px-2 py-0.5 rounded-full bg-purple-100/90 border border-purple-200 text-purple-900 text-[10.5px] font-black whitespace-nowrap">${escapeHtmlSafe(t)}</span>`).join("");
    const curStep = (typeof _modalLocalFontStep === "number") ? _modalLocalFontStep : 0;
    const fontAttr = curStep === 2 ? 'data-local-font="xl"' : (curStep === 1 ? 'data-local-font="lg"' : "");
    const fontLbl = curStep === 2 ? "A++" : (curStep === 1 ? "A+ 大" : "A+");
    const fontBtnCls = curStep > 0 ? "bg-[#FDECC8] text-[#7A4A0A] border-[#E5B85B]" : "bg-amber-50 text-amber-900 border-amber-300";

    ov.innerHTML = `
      <div id="costume-card" ${fontAttr} class="dex-detail-card w-[94vw] max-w-[390px] sm:max-w-[430px] max-h-[93dvh] flex flex-col rounded-3xl border-4 border-purple-200 shadow-2xl overflow-hidden" style="background:#FFFDF7;">
        <div class="px-3.5 pt-3 pb-1.5 flex items-center justify-between gap-2 shrink-0">
          <div class="flex items-center gap-1 flex-wrap min-w-0">
            <span class="px-2.5 py-0.5 rounded-full bg-[#EAE0FA] text-[#4C2A78] text-[10.5px] font-black whitespace-nowrap border border-[#B99BE2]">${escapeHtmlSafe(item.cultureBadge || item.categoryLabel)}</span>
            <span class="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[10.5px] font-black whitespace-nowrap">${escapeHtmlSafe(item.originBadge || "")}</span>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button id="btn-cos-local-font" type="button" class="btn-detail-local-font sanrio-btn px-2.5 py-1 rounded-full border text-[11px] font-black whitespace-nowrap shadow-2xs ${fontBtnCls}" title="暫時放大圖卡文字（關閉後恢復預設）">${fontLbl}</button>
            <button id="btn-cos-close" type="button" aria-label="關閉" class="w-9 h-9 rounded-full bg-white hover:bg-purple-50 border-2 border-purple-200 text-stone-600 font-black text-base flex items-center justify-center shrink-0 shadow-xs">✕</button>
          </div>
        </div>

        <div class="px-4 pb-3 overflow-y-auto overscroll-contain space-y-2.5 flex-1" style="touch-action:pan-y;">
          <div class="flex flex-col items-center">
            <button id="btn-cos-img-say" type="button" title="點圖放大＋小彩蛋！" class="relative w-[200px] h-[200px] sm:w-[216px] sm:h-[216px] rounded-2xl border-2 border-purple-100 bg-[#FFFDF7] shadow-sm overflow-hidden flex items-center justify-center active:scale-95 transition-transform">
              <img src="${escapeHtmlSafe(item.image)}" alt="${escapeHtmlSafe(item.zh)}" loading="lazy" decoding="async" class="w-full h-full object-contain" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" />
              <div style="display:none;" class="w-full h-full items-center justify-center text-7xl">${item.fallbackEmoji || "👒"}</div>
            </button>
            ${toastMsg ? `<div class="mt-2 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-100 via-pink-100 to-purple-100 border border-pink-300 text-pink-900 text-[11px] font-black text-center">${escapeHtmlSafe(toastMsg)}</div>` : ""}
          </div>

          <div class="flex items-center justify-between gap-2 pt-0.5">
            <div class="min-w-0 flex-1">
              <div class="dex-detail-en font-black text-stone-800 break-words">${escapeHtmlSafe(item.en)}</div>
              <div class="flex items-center gap-1.5 flex-wrap mt-0.5">
                <span class="dex-detail-zh font-black text-purple-700">${escapeHtmlSafe(item.zh)}</span>
                ${item.enAlt ? `<span class="text-[11px] font-bold text-stone-400">(${escapeHtmlSafe(item.enAlt)})</span>` : ""}
              </div>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              <button id="btn-cos-say" type="button" class="sanrio-btn px-3 py-1.5 rounded-full bg-[#D7EFFA] hover:bg-[#D7EFFA] text-[#1A5478] text-xs font-black shadow-xs whitespace-nowrap border border-[#7DBBE0]">${(typeof renderStickerIconHtml==="function")?renderStickerIconHtml("🔊","w-4 h-4 inline-block object-contain align-[-3px] mr-0.5"):"🔊"}唸</button>
              <button id="btn-cos-slow" type="button" class="sanrio-btn px-2.5 py-1.5 rounded-full bg-[#FDECC8] hover:bg-[#FCE0A8] border border-[#E5B85B] text-[#7A4A0A] text-xs font-black shadow-xs whitespace-nowrap">${(typeof renderStickerIconHtml==="function")?renderStickerIconHtml("🐢","w-4 h-4 inline-block object-contain align-[-3px] mr-0.5"):"🐢"}慢</button>
            </div>
          </div>

          <div class="flex flex-wrap gap-1">${tagsHtml}</div>

          <div class="grid grid-cols-2 gap-1.5">
            <button id="btn-cos-worn" type="button" class="sanrio-btn py-1.5 px-2 rounded-xl border-2 text-xs font-black transition-all ${isWorn ? "bg-[#EAE0FA] border-[#B99BE2] text-[#4C2A78] shadow-xs" : "bg-white border-purple-200 text-purple-800 hover:bg-purple-50"}">${isWorn ? "✅ 👗 認識／穿過了" : "👗 認識／穿過了"}</button>
            <button id="btn-cos-wish" type="button" class="sanrio-btn py-1.5 px-2 rounded-xl border-2 text-xs font-black transition-all ${isWish ? "bg-[#FDECC8] border-[#E5B85B] text-[#7A4A0A] shadow-xs" : "bg-white border-amber-200 text-amber-800 hover:bg-amber-50"}">${isWish ? "⭐ ✨ 下次想穿" : "✨ 下次想穿"}</button>
          </div>

          <div class="p-2.5 rounded-2xl bg-white border-2 border-purple-200/80 text-left space-y-1">
            <div class="flex items-center justify-between gap-2">
              <div class="text-[11px] font-black text-purple-800">${_libWc("💡")}文化小故事</div>
              <button id="btn-cos-note-say" type="button" class="sanrio-btn px-2.5 py-0.5 rounded-full bg-purple-100 hover:bg-purple-200 border border-purple-300 text-purple-900 text-[11px] font-black shadow-2xs whitespace-nowrap">${(typeof renderStickerIconHtml==="function")?renderStickerIconHtml("🔊","w-4 h-4 inline-block object-contain align-[-3px] mr-0.5"):"🔊"}唸中文</button>
            </div>
            <div class="dex-detail-prose font-bold text-stone-700">${escapeHtmlSafe(item.note)}</div>
          </div>

          ${item.phraseEn ? `
            <div class="p-3 rounded-2xl bg-sky-50/90 border-2 border-sky-200 flex items-center justify-between gap-2 text-left">
              <div class="min-w-0 flex-1 space-y-0.5">
                <div class="text-[11px] font-black text-sky-800">${_libWc("🗣️")}生活英文這樣說：</div>
                <div class="dex-detail-phrase font-black text-stone-800 break-words">${escapeHtmlSafe(item.phraseEn)}</div>
                <div class="text-xs font-bold text-stone-500 leading-snug">${escapeHtmlSafe(item.phraseZh || "")}</div>
              </div>
              <div class="flex flex-col gap-1.5 shrink-0">
                <button id="btn-cos-phrase-say" type="button" class="sanrio-btn w-10 h-9 rounded-full bg-[#D7EFFA] hover:bg-[#D7EFFA] text-[#1A5478] text-xs font-black flex items-center justify-center shadow-xs border border-[#7DBBE0]" title="正常唸例句">${(typeof renderStickerIconHtml==="function")?renderStickerIconHtml("🔊","w-4 h-4 object-contain"):"🔊"}</button>
                <button id="btn-cos-phrase-slow" type="button" class="sanrio-btn w-10 h-8 rounded-full bg-[#FDECC8] hover:bg-[#FCE0A8] border border-[#E5B85B] text-[#7A4A0A] text-xs font-black flex items-center justify-center shadow-xs" title="慢速唸例句">${(typeof renderStickerIconHtml==="function")?renderStickerIconHtml("🐢","w-4 h-4 object-contain"):"🐢"}</button>
              </div>
            </div>` : ""}

          ${compItem ? `
            <button id="btn-cos-compare" type="button" class="sanrio-btn w-full py-1.5 px-3 rounded-xl bg-pink-50 hover:bg-pink-100 border border-pink-300 text-pink-800 text-xs font-black flex items-center justify-between gap-2">
              <span>${_libWc("🔗")}文化比一比：${escapeHtmlSafe(compItem.zh)}（${escapeHtmlSafe(compItem.en)}）</span>
              <span class="shrink-0">→</span>
            </button>` : ""}
        </div>

        <div class="px-3.5 py-2.5 bg-white/90 border-t-2 border-purple-100 flex items-center justify-between gap-2 shrink-0">
          <button id="btn-cos-prev" type="button" class="sanrio-btn px-3 py-1.5 rounded-xl bg-purple-100 hover:bg-purple-200 border border-purple-300 text-purple-950 text-xs font-black">◀ 上一套</button>
          <span class="text-xs font-black text-stone-500">${curIdx + 1} / ${list.length}</span>
          <button id="btn-cos-next" type="button" class="sanrio-btn px-3 py-1.5 rounded-xl bg-purple-100 hover:bg-purple-200 border border-purple-300 text-purple-950 text-xs font-black">下一套 ▶</button>
        </div>
      </div>`;

    const cardEl = ov.querySelector("#costume-card");
    ov.onclick = (ev) => { if (ev.target === ov) closeModalFn(false); };
    ov.querySelector("#btn-cos-close").onclick = () => { SFX.click(); closeModalFn(false); };
    const cosLfBtn = ov.querySelector("#btn-cos-local-font");
    if (cosLfBtn) cosLfBtn.onclick = () => {
      SFX.click();
      const nextStep = (((typeof _modalLocalFontStep === "number") ? _modalLocalFontStep : 0) + 1) % 3;
      if (typeof applyModalLocalFont === "function") applyModalLocalFont(nextStep);
    };
    ov.querySelector("#btn-cos-img-say").onclick = () => {
      SFX.click();
      const buddyPool = ["🍮 布丁狗", "🐾 帕恰狗"];
      if (state && state.cinnamonUnlocked) buddyPool.push("☁️ 大耳狗");
      const buddy = buddyPool[curIdx % buddyPool.length];
      if (!pass.secretClicks.includes(item.id)) {
        pass.secretClicks.push(item.id);
        saveState();
      }
      openDexArtLightbox({
        image: item.image,
        zh: item.zh,
        en: item.en,
        badge: item.country || "傳統文化服飾",
        eggIcon: "✨",
        eggTitle: `${item.zh}・小彩蛋`,
        eggText: `${buddy}悄悄說：「穿上${item.zh}一定超可愛！${item.funFact ? " " + item.funFact : ""}」`
      });
    };
    ov.querySelector("#btn-cos-say").onclick = () => { if (typeof speakText === "function") speakText(item.en, "en-US", 0.90); };
    ov.querySelector("#btn-cos-slow").onclick = () => { if (typeof speakSlow === "function") speakSlow(item.en); else if (typeof speakText === "function") speakText(item.en, "en-US", 0.50); };
    const noteSayBtn = ov.querySelector("#btn-cos-note-say");
    if (noteSayBtn) {
      noteSayBtn.onclick = () => {
        if (window.speechSynthesis && window.speechSynthesis.speaking && window._cosNoteReadingId === item.id) {
          window.speechSynthesis.cancel();
          window._cosNoteReadingId = "";
          return;
        }
        window._cosNoteReadingId = item.id;
        if (typeof speakText === "function") speakText(applyCostumeTtsFix(item.note), "zh-TW", 0.90);
      };
    }
    const phBtn = ov.querySelector("#btn-cos-phrase-say");
    if (phBtn) phBtn.onclick = () => { window._cosNoteReadingId = ""; if (typeof speakText === "function") speakText(item.phraseEn, "en-US", 0.88); };
    const phSlowBtn = ov.querySelector("#btn-cos-phrase-slow");
    if (phSlowBtn) phSlowBtn.onclick = () => { window._cosNoteReadingId = ""; if (typeof speakSlow === "function") speakSlow(item.phraseEn); else if (typeof speakText === "function") speakText(item.phraseEn, "en-US", 0.52); };

    ov.querySelector("#btn-cos-worn").onclick = () => {
      const i = pass.worn.indexOf(item.id);
      if (i >= 0) { SFX.click(); pass.worn.splice(i, 1); toastMsg = ""; }
      else {
        SFX.win();
        pass.worn.push(item.id);
        if ([8, 18, 30].includes(pass.worn.length)) {
          if (typeof confetti === "function") confetti({ particleCount: 75, spread: 75, origin: { y: 0.55 } });
          const ms = getCostumeMilestoneInfo(pass.worn.length);
          toastMsg = `🎉 達成里程碑！解鎖稱號「${ms.title}」！`;
        }
      }
      saveState();
      renderCard();
    };
    ov.querySelector("#btn-cos-wish").onclick = () => {
      const i = pass.wish.indexOf(item.id);
      if (i >= 0) { SFX.click(); pass.wish.splice(i, 1); }
      else { if (typeof SFX.petBoop === "function") SFX.petBoop(); else SFX.click(); pass.wish.push(item.id); }
      saveState();
      renderCard();
    };

    const cmpBtn = ov.querySelector("#btn-cos-compare");
    if (cmpBtn && compItem) {
      cmpBtn.onclick = () => {
        SFX.click();
        const prevZh = item.zh;
        imgTapCount = 0;
        const ni = list.findIndex(x => x.id === compItem.id);
        if (ni >= 0) { curIdx = ni; }
        else { list = allCos; curIdx = Math.max(0, list.findIndex(x => x.id === compItem.id)); }
        toastMsg = `🔗 剛從「${prevZh}」跳過來比一比，看看兩套服飾有什麼特色吧！`;
        renderCard();
      };
    }

    ov.querySelector("#btn-cos-prev").onclick = () => { SFX.click(); imgTapCount = 0; toastMsg = ""; curIdx = (curIdx - 1 + list.length) % list.length; renderCard(); };
    ov.querySelector("#btn-cos-next").onclick = () => { SFX.click(); imgTapCount = 0; toastMsg = ""; curIdx = (curIdx + 1) % list.length; renderCard(); };

    if (cardEl) {
      cardEl.addEventListener("touchstart", (e) => {
        if (e.touches && e.touches.length === 1) {
          touchStartX = e.touches[0].clientX;
          touchStartY = e.touches[0].clientY;
        }
      }, { passive: true });
      cardEl.addEventListener("touchend", (e) => {
        if (!e.changedTouches || !e.changedTouches.length) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          SFX.click();
          imgTapCount = 0;
          toastMsg = "";
          curIdx = dx < 0 ? (curIdx + 1) % list.length : (curIdx - 1 + list.length) % list.length;
          renderCard();
        }
      }, { passive: true });
    }
  };

  renderCard();
}

function openCostumeStylistGame(onDone = null) {
  grantPokedexDailyPraise("玩穿搭小達人");
  const allCos = Array.isArray(window.SANRIO_COSTUMES_POKEDEX) ? window.SANRIO_COSTUMES_POKEDEX : [];
  if (allCos.length < 4) return;
  const oldOv = document.getElementById("costume-stylist-overlay");
  if (oldOv) oldOv.remove();

  const ov = document.createElement("div");
  ov.id = "costume-stylist-overlay";
  ov.className = "fixed inset-0 flex items-center justify-center p-2.5 sm:p-4 overscroll-none";
  ov.style.zIndex = "9999";
  ov.style.backgroundColor = "rgba(0,0,0,0.55)";
  ov.style.touchAction = "none";
  document.body.appendChild(ov);
  if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();

  const closeGame = () => {
    if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
    if (ov && ov.parentNode) ov.remove();
    if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
    if (typeof onDone === "function") onDone();
  };

  const captainId = (state && state.hero) || "purin";
  const cinName = (typeof resolveHeroStoryText === "function") ? resolveHeroStoryText("{{CIN_ZH}}") : "雲朵好友";
  const captainName = captainId === "pochacco" ? "帕恰狗" : (captainId === "cinnamon" ? cinName : "布丁狗");
  const captainVisualHtml = (typeof renderHeroLayersHtml === "function")
    ? renderHeroLayersHtml(captainId, null, { compact: true })
    : `<img decoding="sync" src="${captainId === "pochacco" ? ASSETS.pochacco : (captainId === "cinnamon" ? ASSETS.cinnamon : ASSETS.purin)}" alt="${escapeHtmlSafe(captainName)}" class="w-full h-full object-contain sprite-cutout" />`;

  const allGuests = [
    { id: "purin", isHero: true, name: "布丁狗", img: ASSETS.avatarPurin, cheerEn: "So cute! I love this outfit!", cheerZh: "哇～就是這套！穿起來一定超可愛，謝謝小店長！" },
    { id: "pochacco", isHero: true, name: "帕恰狗", img: ASSETS.avatarPochacco, cheerEn: "Awesome style! Thank you!", cheerZh: "太棒了！小店長好懂我想要的風格，好開心！" }
  ];
  if (state && (state.cinnamorollUnlocked || state.cinnamonUnlocked)) {
    allGuests.push({ id: "cinnamon", isHero: true, name: cinName, img: ASSETS.avatarCinnamon, cheerEn: "How lovely! Thank you so much!", cheerZh: "好喜歡這套文化服飾，謝謝你溫柔地幫我搭配！" });
  }
  if (typeof MINI_PETS !== "undefined" && Array.isArray(MINI_PETS)) {
    const petStyleCheers = [
      { cheerEn: "So cute! Thank you!", tail: "在試衣鏡前開心轉圈圈！" },
      { cheerEn: "Awesome style!", tail: "眼睛亮晶晶地說超喜歡這套！" },
      { cheerEn: "How lovely! Thank you!", tail: "開心地比出大拇指謝謝小店長！" }
    ];
    MINI_PETS.forEach((p, idx) => {
      const dName = (typeof getMiniPetDisplayName === "function") ? getMiniPetDisplayName(p) : p.name;
      const ch = petStyleCheers[idx % petStyleCheers.length];
      allGuests.push({
        id: p.id,
        isHero: false,
        name: dName,
        img: p.img || `./assets/${p.id}.webp`,
        cheerEn: ch.cheerEn,
        cheerZh: `${dName}${ch.tail}`
      });
    });
  }
  const guestPool = allGuests.filter(g => g.id !== captainId);
  const guests = guestPool.length ? guestPool : allGuests;

  const getBoutiqueRank = (cnt) => {
    if (cnt >= 10) return { tier: 3, badge: "👑 星光精品總監", cls: "bg-amber-100 text-amber-950 border-amber-300" };
    if (cnt >= 5) return { tier: 2, badge: "✨ 人氣穿搭師", cls: "bg-pink-100 text-pink-900 border-pink-300" };
    if (cnt >= 2) return { tier: 1, badge: "🎀 溫柔小店長", cls: "bg-purple-100 text-purple-900 border-purple-300" };
    return { tier: 0, badge: "🌱 試衣見習生", cls: "bg-white/90 text-purple-900 border-purple-200" };
  };

  let deck = [...allCos].sort(() => Math.random() - 0.5);
  let deckIdx = 0;
  let served = 0;
  let isResting = false;
  let solved = false;
  let listeningMode = false;
  let peekRevealed = false;
  let hintFeedback = "";
  let currentTarget = null;
  let currentChoices = [];
  let currentGuest = guests[0];

  const shouldRestAfterGuest = (count) => {
    if (count < 5) return false;
    if (count === 5) return Math.random() < 0.25;
    if (count === 6) return Math.random() < 0.45;
    if (count === 7) return Math.random() < 0.70;
    return true;
  };

  const prepareNextGuest = () => {
    if (deckIdx >= deck.length) {
      deck = [...allCos].sort(() => Math.random() - 0.5);
      deckIdx = 0;
    }
    currentTarget = deck[deckIdx++];
    const distractors = allCos.filter(x => x.id !== currentTarget.id).sort(() => Math.random() - 0.5).slice(0, 3);
    currentChoices = [currentTarget, ...distractors].sort(() => Math.random() - 0.5);
    currentGuest = guests[served % guests.length];
    solved = false;
    peekRevealed = false;
    hintFeedback = "";
  };
  prepareNextGuest();

  const renderClosingSummary = () => {
    SFX.win();
    if (served >= 3 && typeof confetti === "function") confetti({ particleCount: 60, spread: 68, origin: { y: 0.55 } });
    const restHost = currentGuest || guests[0];
    const rank = getBoutiqueRank(served);
    ov.innerHTML = `
      <div class="w-[92vw] max-w-[370px] rounded-3xl border-4 border-purple-200 bg-[#FFFDF7] p-5 text-center space-y-3 shadow-2xl">
        <div class="w-16 h-16 mx-auto rounded-full bg-purple-50 border-2 border-purple-300 overflow-hidden"><img decoding="sync" src="${restHost.img}" alt="${escapeHtmlSafe(restHost.name)}" class="w-full h-full object-cover" /></div>
        <div class="inline-flex px-2.5 py-0.5 rounded-full border text-[11px] font-black ${rank.cls}">${rank.badge}</div>
        <div class="text-lg font-black text-purple-950 inline-flex items-center justify-center gap-1">${(typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml("☕ 星光服飾小店打烊休息囉！", "w-5 h-5 inline-block object-contain align-[-3px] mr-0.5 shrink-0") : "☕ 星光服飾小店打烊休息囉！"}</div>
        <div class="text-sm font-bold text-stone-700 leading-relaxed">
          ${served > 0
            ? `小店長今天幫了 <strong class="text-pink-600">${served} 位</strong>小夥伴挑到心儀的文化服飾，辛苦啦～我們先把衣架整理好、泡杯熱可可休息一下，下次再來開店喔！`
            : `先休息一下沒關係喔～隨時想幫小夥伴挑漂亮服飾時，再回來開店吧！`}
        </div>
        <button id="btn-sty-finish" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#EAE0FA] to-[#FAD9E6] hover:from-[#DFD1F8] hover:to-[#F5C6D8] border-2 border-[#C8A8E4] text-[#532B78] font-black text-sm shadow-xs">${(typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml("📚 回到傳統文化服飾", "w-4 h-4 inline-block object-contain align-[-3px] mr-1 shrink-0") : "📚 回到傳統文化服飾"}</button>
      </div>`;
    ov.onclick = (ev) => { if (ev.target === ov) closeGame(); };
    ov.querySelector("#btn-sty-finish").onclick = () => { SFX.click(); closeGame(); };
  };

  const renderRound = () => {
    if (isResting) {
      renderClosingSummary();
      return;
    }

    const target = currentTarget;
    const guest = currentGuest;
    const rank = getBoutiqueRank(served);
    const askLine = target.stylistAsk || target.note || "店長～可以幫我推薦一套漂亮又有文化特色的服飾嗎？";
    const guestVisualHtml = (guest.isHero && typeof renderHeroLayersHtml === "function")
      ? renderHeroLayersHtml(guest.id, null, { compact: true })
      : `<img decoding="sync" src="${escapeHtmlSafe(guest.img)}" alt="${escapeHtmlSafe(guest.name)}" class="w-full h-full object-contain sprite-cutout" />`;

    const curStepFont = (typeof _modalLocalFontStep === "number") ? _modalLocalFontStep : 0;
    const fontAttr = curStepFont === 2 ? 'data-local-font="xl"' : (curStepFont === 1 ? 'data-local-font="lg"' : "");
    const fontLbl = curStepFont === 2 ? "A++" : (curStepFont === 1 ? "A+ 大" : "A+");
    const fontBtnCls = curStepFont > 0 ? "bg-[#EAE0FA] text-[#4C2A78] border-[#B99BE2]" : "bg-white text-purple-900 border-purple-300";

    const enDisplayHtml = (!listeningMode || peekRevealed || solved)
      ? `<span class="text-pink-700 font-black">${escapeHtmlSafe(target.en)}</span>`
      : `<span class="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[11px] font-black">🎧 聽力模式（點「聽英文」猜猜看！）</span>`;

    ov.innerHTML = `
      <div ${fontAttr} class="dex-detail-card w-[95vw] max-w-[420px] max-h-[94dvh] flex flex-col rounded-3xl border-4 border-purple-300 shadow-2xl overflow-hidden" style="background:#FDF8FC;">
        <!-- Top Header -->
        <div class="px-3 py-2 bg-gradient-to-r from-purple-200 via-pink-100 to-amber-100 border-b-2 border-dashed border-purple-300 flex items-center justify-between gap-1.5 shrink-0">
          <div class="min-w-0 flex items-center gap-1.5">
            <span class="text-sm font-black text-purple-950 truncate inline-flex items-center gap-1">${typeof renderStickerIconHtml === "function" ? renderStickerIconHtml("👗", "w-4 h-4 object-contain shrink-0") : "👗"}文化穿搭小店長</span>
            <span class="px-2 py-0.5 rounded-full bg-white/90 border border-purple-300 text-[11px] font-black text-purple-900 whitespace-nowrap tabular-nums">${served} 位</span>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <button id="btn-sty-font" type="button" class="btn-detail-local-font sanrio-btn px-2 py-1 rounded-full border text-[11px] font-black ${fontBtnCls}">${fontLbl}</button>
            <button id="btn-sty-close" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-white border-2 border-purple-300 text-[11px] font-black text-purple-900 whitespace-nowrap">休息一下</button>
          </div>
        </div>

        <!-- Body -->
        <div class="p-3 overflow-y-auto overscroll-contain space-y-2.5 flex-1" style="touch-action:pan-y;">
          <!-- 3-Layer Sanrio Pastel Boutique Stage -->
          <div class="relative w-full aspect-[16/8.6] rounded-2xl overflow-hidden border-2 border-purple-200/90 shadow-sm bg-[#FBF4F9] select-none">
            <!-- Layer 1: Pastel Boutique Background -->
            <img loading="lazy" decoding="async" src="./assets/images/pokedex2/costume_boutique_bg.webp" alt="星光服飾小店" class="absolute inset-0 w-full h-full object-cover object-center" />

            <!-- Rank Badge & Sparkles -->
            <div class="absolute top-1.5 left-1.5 z-30 px-2 py-0.5 rounded-full border text-[10px] font-black shadow-2xs ${rank.cls}">${typeof renderWatercolorTextHtml === "function" ? renderWatercolorTextHtml(rank.badge, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5") : rank.badge}</div>
            ${rank.tier >= 1 ? `<div class="absolute top-2 left-[42%] right-[24%] z-20 flex justify-between pointer-events-none text-[11px]"><span class="truck-fairy-twinkle">✨</span><span class="truck-fairy-twinkle" style="animation-delay:0.4s;">🎀</span><span class="truck-fairy-twinkle" style="animation-delay:0.8s;">✨</span></div>` : ""}
            ${rank.tier >= 3 ? `<div class="absolute top-1.5 right-1.5 z-30 px-2 py-0.5 rounded-full border border-[#E5B85B] text-[#7A4A0A] text-[10px] font-black shadow" style="background:rgba(253,236,200,0.95);">👑 五星精品店</div>` : ""}

            <!-- Layer 2A: Captain welcoming guest on wooden floor in front of counter -->
            <div class="absolute z-20 pointer-events-none" style="left:27%; bottom:6%; width:24%; aspect-ratio:1/1;">
              <div class="absolute left-1/2 -translate-x-1/2 bottom-[2%] w-[72%] h-[15%] rounded-full pointer-events-none" style="background:radial-gradient(ellipse at center, rgba(120,72,38,0.28) 0%, rgba(120,72,38,0) 74%);"></div>
              <div class="relative w-full h-full ${solved ? "truck-captain-cheer" : "anim-hero-idle"}">
                ${captainVisualHtml}
              </div>
            </div>

            <!-- Layer 2B: Guest standing on sunny wooden floor near fitting mirror -->
            <div class="absolute z-20 pointer-events-none ${!solved && !hintFeedback ? "truck-guest-enter" : ""}" style="right:15%; bottom:6%; width:24%; aspect-ratio:1/1;">
              <div class="absolute left-1/2 -translate-x-1/2 bottom-[2%] w-[72%] h-[15%] rounded-full pointer-events-none" style="background:radial-gradient(ellipse at center, rgba(120,72,38,0.28) 0%, rgba(120,72,38,0) 74%);"></div>
              <div class="relative w-full h-full">
                ${guestVisualHtml}
              </div>
              ${solved ? `<div class="absolute -top-3 left-1/2 -translate-x-1/2 text-base animate-bounce">💖✨</div>` : ""}
            </div>

            <!-- Layer 3: Spotlight Costume Pop on Match -->
            ${solved ? `
              <div class="absolute z-30 pointer-events-none" style="left:48%; top:46%; transform:translate(-50%,-50%);">
                <div class="truck-serve-pop w-14 h-14 rounded-2xl bg-white/95 border-2 border-pink-300 shadow-lg p-1.5 flex items-center justify-center">
                  <img decoding="sync" src="${escapeHtmlSafe(target.image)}" alt="${escapeHtmlSafe(target.zh)}" class="w-full h-full object-contain" />
                </div>
              </div>` : ""}
          </div>

          <!-- Middle Guest Request Speech Bubble -->
          <div class="p-3 rounded-2xl bg-white border-2 border-purple-200 shadow-xs space-y-2">
            <div class="flex items-center justify-between gap-1.5 flex-wrap">
              <div class="flex items-center gap-1.5 min-w-0">
                <span class="text-xs font-black text-purple-900 truncate inline-flex items-center gap-1">${typeof renderStickerIconHtml === "function" ? renderStickerIconHtml("🎀", "w-3.5 h-3.5 object-contain shrink-0") : "🎀"}${escapeHtmlSafe(guest.name)} 逛店挑選中</span>
              </div>
              <button id="btn-sty-listen-toggle" type="button" class="sanrio-btn px-2 py-0.5 rounded-full border text-[10.5px] font-black whitespace-nowrap inline-flex items-center gap-1 ${listeningMode ? "bg-[#E4E7FB] text-[#35308E] border-[#A3ADE8]" : "bg-stone-50 text-stone-600 border-stone-200"}">
                ${typeof renderStickerIconHtml === "function" ? renderStickerIconHtml("🎧", "w-3.5 h-3.5 object-contain shrink-0") : "🎧"}${listeningMode ? "聽力挑戰 ON" : "聽力挑戰"}
              </button>
            </div>

            <div class="dex-detail-prose font-bold text-stone-800 leading-relaxed">「${escapeHtmlSafe(askLine)}」</div>
            <div class="text-xs font-bold text-stone-500">✨ 英文：${enDisplayHtml}</div>

            <div class="flex items-center gap-1.5 flex-wrap pt-0.5">
              <button id="btn-sty-say-zh" type="button" class="sanrio-btn h-8 px-2.5 rounded-full bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-950 text-xs font-black inline-flex items-center gap-1">${typeof renderStickerIconHtml === "function" ? renderStickerIconHtml("🔊", "w-3.5 h-3.5 object-contain") : "🔊"}唸題目</button>
              <button id="btn-sty-say" type="button" class="sanrio-btn h-8 px-3 rounded-full bg-[#E3F3FC] hover:bg-[#D0EAFA] border border-[#96CBEB] text-[#174A6B] text-xs font-black shadow-2xs inline-flex items-center gap-1">${typeof renderStickerIconHtml === "function" ? renderStickerIconHtml("🔊", "w-3.5 h-3.5 object-contain") : "🔊"}聽英文</button>
              <button id="btn-sty-slow" type="button" class="sanrio-btn h-8 px-2.5 rounded-full bg-purple-100 hover:bg-purple-200 border border-purple-300 text-purple-900 text-xs font-black inline-flex items-center gap-1">${typeof renderStickerIconHtml === "function" ? renderStickerIconHtml("🐢", "w-3.5 h-3.5 object-contain") : "🐢"}慢速聽</button>
              ${(listeningMode && !peekRevealed && !solved) ? `<button id="btn-sty-peek" type="button" class="sanrio-btn h-8 px-2.5 rounded-full bg-pink-50 hover:bg-pink-100 border border-pink-300 text-pink-700 text-xs font-black">👀 偷看英文</button>` : ""}
            </div>
          </div>

          <!-- Feedback / Next Guest Banner -->
          ${solved ? `
            <div class="p-2.5 rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-center space-y-1">
              <div class="flex items-center justify-center gap-1.5 flex-wrap">
                <span class="text-sm font-black text-emerald-800">“${escapeHtmlSafe(guest.cheerEn)}”</span>
                ${target.originBadge ? `<span class="px-2 py-0.5 rounded-full bg-purple-100 border border-purple-200 text-purple-800 text-[10.5px] font-black whitespace-nowrap">${escapeHtmlSafe(target.originBadge)}</span>` : ""}
              </div>
              <div class="text-xs font-bold text-emerald-700">${escapeHtmlSafe(guest.cheerZh)}</div>
              <div class="text-[11px] font-bold text-stone-600">${typeof renderStickerIconHtml === "function" ? renderStickerIconHtml("💡", "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5") : "💡 "}${escapeHtmlSafe(target.zh)}（${escapeHtmlSafe(target.en)}）${target.note ? `— ${escapeHtmlSafe(target.note)}` : ""}</div>
            </div>
            <button id="btn-sty-next" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#EFE3FA] to-[#FCE0EC] hover:from-[#E4D1F7] hover:to-[#F9CDE0] border-2 border-[#CFA7E4] text-[#5B2C82] text-sm font-black shadow-xs inline-flex items-center justify-center gap-1.5">${typeof renderStickerIconHtml === "function" ? renderStickerIconHtml("🎀", "w-4 h-4 object-contain") : "🎀"}招待下一位小客人！</button>
          ` : (hintFeedback ? `<div class="p-2 rounded-xl bg-amber-50 border border-amber-200 text-center text-xs font-bold text-amber-900 leading-relaxed space-y-1"><div>${escapeHtmlSafe(hintFeedback)}</div>${target.originBadge ? `<div><span class="inline-block px-2 py-0.5 rounded-full bg-purple-100 border border-purple-200 text-purple-800 text-[10.5px] font-black">${_libWc("💡")}文化小線索：${escapeHtmlSafe(target.originBadge)}</span></div>` : ""}</div>` : "")}

          <!-- Bottom 2x2 Costume Display Cards -->
          <div class="grid grid-cols-2 gap-2">
            ${currentChoices.map(c => {
              const isMatched = solved && c.id === target.id;
              return `
                <button type="button" data-sty-pick="${escapeHtmlSafe(c.id)}" class="sty-pick-btn sanrio-btn p-2.5 rounded-2xl border-2 text-center space-y-1.5 shadow-xs transition-all ${isMatched ? "bg-emerald-50 border-emerald-400 ring-2 ring-emerald-200" : "bg-white hover:bg-purple-50 border-purple-200"}">
                  <div class="w-[116px] h-[116px] sm:w-[132px] sm:h-[132px] mx-auto rounded-xl bg-[#FDF9FC] overflow-hidden flex items-center justify-center">
                    <img src="${escapeHtmlSafe(c.image)}" alt="${escapeHtmlSafe(c.zh)}" loading="lazy" class="w-full h-full object-contain" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" />
                    <div style="display:none;" class="w-full h-full items-center justify-center text-4xl">${c.fallbackEmoji || "👒"}</div>
                  </div>
                  <div class="nmo-choice-label font-black text-stone-800 break-words">${isMatched ? "✓ " : ""}${escapeHtmlSafe(c.zh)}</div>
                </button>`;
            }).join("")}
          </div>
        </div>
      </div>`;

    ov.onclick = (ev) => { if (ev.target === ov) renderClosingSummary(); };
    ov.querySelector("#btn-sty-close").onclick = () => { SFX.click(); renderClosingSummary(); };
    const fBtn = ov.querySelector("#btn-sty-font");
    if (fBtn) fBtn.onclick = () => {
      SFX.click();
      const ns = (((typeof _modalLocalFontStep === "number") ? _modalLocalFontStep : 0) + 1) % 3;
      if (typeof applyModalLocalFont === "function") applyModalLocalFont(ns);
    };
    const ltBtn = ov.querySelector("#btn-sty-listen-toggle");
    if (ltBtn) ltBtn.onclick = () => { SFX.click(); listeningMode = !listeningMode; peekRevealed = false; renderRound(); };
    const pkBtn = ov.querySelector("#btn-sty-peek");
    if (pkBtn) pkBtn.onclick = () => { SFX.click(); peekRevealed = true; renderRound(); };
    const styZhBtn = ov.querySelector("#btn-sty-say-zh");
    if (styZhBtn) styZhBtn.onclick = () => { SFX.click(); if (typeof speakText === "function") speakText(applyCostumeTtsFix(`${guest.name}說：${askLine}`), "zh-TW", 0.92); };
    const sayBtn = ov.querySelector("#btn-sty-say");
    if (sayBtn) sayBtn.onclick = () => { SFX.click(); if (typeof speakText === "function") speakText(target.en, "en-US", 0.90); };
    const slowBtn = ov.querySelector("#btn-sty-slow");
    if (slowBtn) slowBtn.onclick = () => {
      SFX.click();
      if (typeof speakSlow === "function") speakSlow(target.en);
      else if (typeof speakText === "function") speakText(target.en, "en-US", 0.68);
    };
    const nextBtn = ov.querySelector("#btn-sty-next");
    if (nextBtn) nextBtn.onclick = () => {
      SFX.click();
      if (shouldRestAfterGuest(served)) {
        isResting = true;
      } else {
        prepareNextGuest();
      }
      renderRound();
    };

    ov.querySelectorAll(".sty-pick-btn").forEach(b => {
      b.onclick = () => {
        if (solved) return;
        const pid = b.getAttribute("data-sty-pick");
        if (pid === target.id) {
          SFX.win();
          solved = true;
          served += 1;
          hintFeedback = "";
          if (typeof confetti === "function") confetti({ particleCount: 28, spread: 50, origin: { y: 0.62 } });
          renderRound();
        } else {
          SFX.click();
          const pickedItem = currentChoices.find(x => x.id === pid);
          const pickedLbl = pickedItem ? `「${pickedItem.zh}」` : "這套";
          hintFeedback = `💛 ${pickedLbl}也很可愛耶！不過我想找的是來自「${target.originBadge || target.categoryLabel}」的那一套，再幫我看看旁邊好嗎？`;
          renderRound();
        }
      };
    });
  };

  renderRound();
}


// ============================================================================
// v6.13.0: 🌸 主題圖鑑 Vol. 3《四季花草＆香氛植物圖鑑》＆ 4 大療癒互動玩法
// ============================================================================
function ensurePlantPassport() {
  if (!state.plantPassport || typeof state.plantPassport !== "object") {
    state.plantPassport = { seen: [], wish: [], secretClicks: [] };
  }
  if (!Array.isArray(state.plantPassport.seen)) state.plantPassport.seen = [];
  if (!Array.isArray(state.plantPassport.wish)) state.plantPassport.wish = [];
  if (!Array.isArray(state.plantPassport.secretClicks)) state.plantPassport.secretClicks = [];
  return state.plantPassport;
}

function getPlantMilestoneInfo(seenCount) {
  const meta = window.POKEDEX3_PLANTS_META;
  const list = (meta && Array.isArray(meta.milestones)) ? meta.milestones : [
    { minCount: 0, title: "🌱 小小花園見習生", message: "歡迎來到香氛小花坊！" },
    { minCount: 8, title: "🌼 香氛花草小達人", message: "哇！你已經認識好多花草了！" },
    { minCount: 18, title: "🌿 四季植物園藝師", message: "連 {{CIN_ZH}} 都好想跟你一起賞花！" },
    { minCount: 30, title: "🌸 魔法花園大精靈", message: "恭喜集滿全部 30 種四季花草！" }
  ];
  let cur = list[0];
  for (const m of list) {
    if (seenCount >= (m.minCount || 0)) cur = m;
  }
  return {
    title: resolveHeroStoryText(cur.title || ""),
    message: resolveHeroStoryText(cur.message || "")
  };
}

function applyPlantTtsFix(text) {
  let out = resolveHeroStoryText(String(text || ""));
  const fix = window.POKEDEX3_PLANTS_TTS_FIX;
  if (fix && typeof fix === "object") {
    Object.keys(fix).forEach(k => {
      if (k && out.includes(k)) out = out.split(k).join(fix[k]);
    });
  }
  return out;
}

// ----------------------------------------------------------------------------
// 玩法 2：植物詳情卡（一秒感官微互動 ＋ 雙胞胎比一比 ＋ 連點彩蛋）
// ----------------------------------------------------------------------------
function openPlantPokedexModal(plantId, filterCat = "all", onUpdated = null) {
  grantPokedexDailyPraise("探索植物圖鑑");
  const allPlt = Array.isArray(window.SANRIO_PLANTS_POKEDEX) ? window.SANRIO_PLANTS_POKEDEX : [];
  if (!allPlt.length) return;
  const pass = ensurePlantPassport();

  let list = allPlt;
  if (filterCat && filterCat !== "all") {
    if (filterCat === "seen") list = allPlt.filter(x => pass.seen.includes(x.id));
    else if (filterCat === "wish") list = allPlt.filter(x => pass.wish.includes(x.id));
    else list = allPlt.filter(x => x.category === filterCat);
    if (!list.length) list = allPlt;
  }

  let curIdx = list.findIndex(x => x.id === plantId);
  if (curIdx < 0) {
    list = allPlt;
    curIdx = Math.max(0, list.findIndex(x => x.id === plantId));
  }

  if (typeof window._closePlantPokedexModal === "function") {
    try { window._closePlantPokedexModal(true, true); } catch (_) {}
  }
  const oldOv = document.getElementById("plant-pokedex-overlay");
  if (oldOv) oldOv.remove();

  const ov = document.createElement("div");
  ov.id = "plant-pokedex-overlay";
  ov.className = "fixed inset-0 flex items-center justify-center p-2.5 sm:p-4 overscroll-none";
  ov.style.zIndex = "9999";
  ov.style.backgroundColor = "rgba(0,0,0,0.55)";
  ov.style.touchAction = "none";
  document.body.appendChild(ov);
  if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();

  let pushedHistory = false;
  try {
    if (!(typeof onlineRoom !== "undefined" && onlineRoom && !onlineRoom.finished)) {
      history.pushState({ plantModal: true }, "");
      pushedHistory = true;
    }
  } catch (e) {}

  let imgTapCount = 0;
  let toastMsg = "";
  let showTwinOther = false;

  const onKeyDown = (ev) => {
    if (ev.key === "Escape") closeModalFn(false);
    else if (ev.key === "ArrowLeft") { SFX.click(); imgTapCount = 0; toastMsg = ""; showTwinOther = false; curIdx = (curIdx - 1 + list.length) % list.length; renderCard(); }
    else if (ev.key === "ArrowRight") { SFX.click(); imgTapCount = 0; toastMsg = ""; showTwinOther = false; curIdx = (curIdx + 1) % list.length; renderCard(); }
  };
  window.addEventListener("keydown", onKeyDown);

  const closeModalFn = (fromPopstate = false, silent = false) => {
    window.removeEventListener("keydown", onKeyDown);
    if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
    window._closePlantPokedexModal = null;
    if (ov && ov.parentNode) ov.remove();
    if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
    if (!silent && pushedHistory && !fromPopstate) {
      pushedHistory = false;
      try { if (history.state && history.state.plantModal) history.back(); } catch (e) {}
    }
    if (!silent && typeof onUpdated === "function") onUpdated();
  };
  window._closePlantPokedexModal = closeModalFn;

  let touchStartX = 0, touchStartY = 0;

  const spawnParticles = (container, type) => {
    if (!container) return;
    const map = {
      scent: ["✨", "🌿", "🫧", "💫"],
      shy: ["🍃", "🤫", "✨"],
      puff: ["🌬️", "🤍", "🌸", "☁️"],
      sun: ["☀️", "✨", "💛"],
      dew: ["💧", "✨", "🫧"],
      caution: ["⚠️", "👀", "🌿"],
      leaf: ["🍀", "✨", "🌿"],
      sway: ["🍃", "🌸", "✨"]
    };
    const pool = map[type] || ["✨", "🌸", "🌿"];
    for (let i = 0; i < 6; i++) {
      const sp = document.createElement("span");
      sp.className = "plt-particle";
      sp.textContent = pool[i % pool.length];
      sp.style.left = `${22 + Math.random() * 56}%`;
      sp.style.top = `${30 + Math.random() * 40}%`;
      sp.style.setProperty("--plt-dx", `${Math.round((Math.random() - 0.5) * 46)}px`);
      sp.style.animationDelay = `${i * 70}ms`;
      container.appendChild(sp);
      setTimeout(() => { try { sp.remove(); } catch (_) {} }, 1250);
    }
  };

  const renderCard = () => {
    const item = list[curIdx] || list[0];
    const isSeen = pass.seen.includes(item.id);
    const isWish = pass.wish.includes(item.id);
    const compItem = item.compareWith ? allPlt.find(x => x.id === item.compareWith) : null;
    const tagsHtml = (item.tags || []).map(t => `<span class="px-2 py-0.5 rounded-full bg-emerald-100/90 border border-emerald-200 text-emerald-900 text-[10.5px] font-black whitespace-nowrap">${escapeHtmlSafe(t)}</span>`).join("");
    const act = item.sensoryAction || { type: "scent", btnLabel: "🌿 輕輕觀察一下", effectText: "仔細看看葉脈和花瓣，大自然好神奇！" };
    const twin = item.twinTip || null;
    const twinTarget = twin ? (allPlt.find(x => x.zh === twin.otherName) || (compItem && twin.otherName && compItem.zh.includes(twin.otherName) ? compItem : null)) : null;
    const curStep = (typeof _modalLocalFontStep === "number") ? _modalLocalFontStep : 0;
    const fontAttr = curStep === 2 ? 'data-local-font="xl"' : (curStep === 1 ? 'data-local-font="lg"' : "");
    const fontLbl = curStep === 2 ? "A++" : (curStep === 1 ? "A+ 大" : "A+");
    const fontBtnCls = curStep > 0 ? "bg-[#FDECC8] text-[#7A4A0A] border-[#E5B85B]" : "bg-amber-50 text-amber-900 border-amber-300";

    ov.innerHTML = `
      <div id="plant-card" ${fontAttr} class="dex-detail-card w-[94vw] max-w-[390px] sm:max-w-[430px] max-h-[93dvh] flex flex-col rounded-3xl border-4 border-emerald-200 shadow-2xl overflow-hidden" style="background:#FFFDF7;">
        <div class="px-3.5 pt-3 pb-1.5 flex items-center justify-between gap-2 shrink-0">
          <div class="flex items-center gap-1 flex-wrap min-w-0">
            <span class="px-2.5 py-0.5 rounded-full bg-[#D6F3E6] text-[#16543E] text-[10.5px] font-black whitespace-nowrap border border-[#79C7A6]">${escapeHtmlSafe(item.featureBadge || item.categoryLabel)}</span>
            <span class="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[10.5px] font-black whitespace-nowrap">${escapeHtmlSafe(item.seasonBadge || item.seasonTag || "")}</span>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button id="btn-plt-local-font" type="button" class="btn-detail-local-font sanrio-btn px-2.5 py-1 rounded-full border text-[11px] font-black whitespace-nowrap shadow-2xs ${fontBtnCls}" title="暫時放大圖卡文字（關閉後恢復預設）">${fontLbl}</button>
            <button id="btn-plt-close" type="button" aria-label="關閉" class="w-9 h-9 rounded-full bg-white hover:bg-emerald-50 border-2 border-emerald-200 text-stone-600 font-black text-base flex items-center justify-center shrink-0 shadow-xs">✕</button>
          </div>
        </div>

        <div class="px-4 pb-3 overflow-y-auto overscroll-contain space-y-2.5 flex-1" style="touch-action:pan-y;">
          <div class="flex flex-col items-center">
            <button id="btn-plt-img-say" type="button" title="點圖放大＋小彩蛋！" class="relative w-[198px] h-[198px] sm:w-[214px] sm:h-[214px] rounded-2xl border-2 border-emerald-100 bg-[#FFFDF7] shadow-sm overflow-hidden flex items-center justify-center active:scale-95 transition-transform">
              <img id="plt-card-img" src="${escapeHtmlSafe(item.image)}" alt="${escapeHtmlSafe(item.zh)}" loading="lazy" decoding="async" class="w-full h-full object-contain" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" />
              <div style="display:none;" class="w-full h-full items-center justify-center text-7xl">${item.fallbackEmoji || "🌸"}</div>
            </button>
            <button id="btn-plt-sensory" type="button" class="sanrio-btn mt-2 px-3.5 py-1 rounded-full bg-gradient-to-r from-emerald-100 via-lime-100 to-amber-100 hover:from-emerald-200 hover:to-amber-200 border border-emerald-300 text-emerald-900 text-xs font-black shadow-2xs">
              ${escapeHtmlSafe(act.btnLabel)}
            </button>
            <div id="plt-toast-slot" class="${toastMsg ? "mt-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-100 via-lime-100 to-emerald-100 border border-emerald-300 text-emerald-950 text-[11px] font-black text-center leading-snug" : "hidden"}">${escapeHtmlSafe(toastMsg)}</div>
          </div>

          <div class="flex items-center justify-between gap-2 pt-0.5">
            <div class="min-w-0 flex-1">
              <div class="dex-detail-en font-black text-stone-800 break-words">${escapeHtmlSafe(item.en)}</div>
              <div class="flex items-center gap-1.5 flex-wrap mt-0.5">
                <span class="dex-detail-zh font-black text-emerald-700">${escapeHtmlSafe(item.zh)}</span>
                ${item.enAlt ? `<span class="text-[11px] font-bold text-stone-400">(${escapeHtmlSafe(item.enAlt)})</span>` : ""}
              </div>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              <button id="btn-plt-say" type="button" class="sanrio-btn px-3 py-1.5 rounded-full bg-[#D7EFFA] hover:bg-[#D7EFFA] text-[#1A5478] text-xs font-black shadow-xs whitespace-nowrap border border-[#7DBBE0]">${(typeof renderStickerIconHtml==="function")?renderStickerIconHtml("🔊","w-4 h-4 inline-block object-contain align-[-3px] mr-0.5"):"🔊"}唸</button>
              <button id="btn-plt-slow" type="button" class="sanrio-btn px-2.5 py-1.5 rounded-full bg-[#FDECC8] hover:bg-[#FCE0A8] border border-[#E5B85B] text-[#7A4A0A] text-xs font-black shadow-xs whitespace-nowrap">${(typeof renderStickerIconHtml==="function")?renderStickerIconHtml("🐢","w-4 h-4 inline-block object-contain align-[-3px] mr-0.5"):"🐢"}慢</button>
            </div>
          </div>

          <div class="flex flex-wrap gap-1">
            ${tagsHtml}
            ${item.scentTag ? `<span class="px-2 py-0.5 rounded-full bg-pink-50 border border-pink-200 text-pink-800 text-[10.5px] font-black whitespace-nowrap">👃 ${escapeHtmlSafe(item.scentTag)}</span>` : ""}
          </div>

          <div class="grid grid-cols-2 gap-1.5">
            <button id="btn-plt-seen" type="button" class="sanrio-btn py-1.5 px-2 rounded-xl border-2 text-xs font-black transition-all ${isSeen ? "bg-[#D6F3E6] border-[#79C7A6] text-[#16543E] shadow-xs" : "bg-white border-emerald-200 text-emerald-800 hover:bg-emerald-50"}">${isSeen ? "✅ 🌱 認識／見過了" : "🌱 認識／見過了"}</button>
            <button id="btn-plt-wish" type="button" class="sanrio-btn py-1.5 px-2 rounded-xl border-2 text-xs font-black transition-all ${isWish ? "bg-[#FDECC8] border-[#E5B85B] text-[#7A4A0A] shadow-xs" : "bg-white border-amber-200 text-amber-800 hover:bg-amber-50"}">${isWish ? "⭐ 🌼 好想種種看" : "🌼 好想種種看"}</button>
          </div>

          <div class="p-2.5 rounded-2xl bg-white border-2 border-emerald-200/80 text-left space-y-1">
            <div class="flex items-center justify-between gap-2">
              <div class="text-[11px] font-black text-emerald-800">${_libWc("💡")}植物小秘密</div>
              <button id="btn-plt-note-say" type="button" class="sanrio-btn px-2.5 py-0.5 rounded-full bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 text-emerald-900 text-[11px] font-black shadow-2xs whitespace-nowrap">${(typeof renderStickerIconHtml==="function")?renderStickerIconHtml("🔊","w-4 h-4 inline-block object-contain align-[-3px] mr-0.5"):"🔊"}唸中文</button>
            </div>
            <div class="dex-detail-prose font-bold text-stone-700">${escapeHtmlSafe(item.note)}</div>
          </div>

          ${twin ? `
            <div class="p-2.5 rounded-2xl bg-amber-50/90 border-2 border-amber-200 text-left space-y-1.5">
              <div class="flex items-center justify-between gap-2">
                <div class="text-[11px] font-black text-amber-900">${_libWc("🔍")}雙胞胎比一比：${escapeHtmlSafe(item.zh)} vs. ${escapeHtmlSafe(twin.otherName)}</div>
                ${twinTarget ? `<button id="btn-plt-twin-jump" type="button" class="sanrio-btn px-2.5 py-0.5 rounded-full bg-[#FDECC8] hover:bg-[#FCE0A8] border border-[#E5B85B] text-[#7A4A0A] text-[10.5px] font-black shrink-0 shadow-2xs">去看${escapeHtmlSafe(twin.otherName)} →</button>` : `<span class="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-800 text-[10px] font-black shrink-0">${_libWc("💡")}延伸知識</span>`}
              </div>
              <div class="text-xs font-bold text-stone-700 leading-snug space-y-1">
                <div><span class="text-emerald-800 font-black">▶ ${escapeHtmlSafe(item.zh)}：</span>${escapeHtmlSafe(twin.myTrait)}</div>
                <div><span class="text-rose-700 font-black">▶ ${escapeHtmlSafe(twin.otherName)}：</span>${escapeHtmlSafe(twin.otherTrait)}</div>
              </div>
            </div>` : ""}

          ${item.phraseEn ? `
            <div class="p-3 rounded-2xl bg-sky-50/90 border-2 border-sky-200 flex items-center justify-between gap-2 text-left">
              <div class="min-w-0 flex-1 space-y-0.5">
                <div class="text-[11px] font-black text-sky-800">${_libWc("🗣️")}生活英文這樣說：</div>
                <div class="dex-detail-phrase font-black text-stone-800 break-words">${escapeHtmlSafe(item.phraseEn)}</div>
                <div class="text-xs font-bold text-stone-500 leading-snug">${escapeHtmlSafe(item.phraseZh || "")}</div>
              </div>
              <div class="flex flex-col gap-1.5 shrink-0">
                <button id="btn-plt-phrase-say" type="button" class="sanrio-btn w-10 h-9 rounded-full bg-[#D7EFFA] hover:bg-[#D7EFFA] text-[#1A5478] text-xs font-black flex items-center justify-center shadow-xs border border-[#7DBBE0]" title="正常唸例句">${(typeof renderStickerIconHtml==="function")?renderStickerIconHtml("🔊","w-4 h-4 object-contain"):"🔊"}</button>
                <button id="btn-plt-phrase-slow" type="button" class="sanrio-btn w-10 h-8 rounded-full bg-[#FDECC8] hover:bg-[#FCE0A8] border border-[#E5B85B] text-[#7A4A0A] text-xs font-black flex items-center justify-center shadow-xs" title="慢速唸例句">${(typeof renderStickerIconHtml==="function")?renderStickerIconHtml("🐢","w-4 h-4 object-contain"):"🐢"}</button>
              </div>
            </div>` : ""}

          ${compItem ? `
            <button id="btn-plt-compare" type="button" class="sanrio-btn w-full py-1.5 px-3 rounded-xl bg-pink-50 hover:bg-pink-100 border border-pink-300 text-pink-800 text-xs font-black flex items-center justify-between gap-2">
              <span>${_libWc("🔗")}植物比一比：${escapeHtmlSafe(compItem.zh)}（${escapeHtmlSafe(compItem.en)}）</span>
              <span class="shrink-0">→</span>
            </button>` : ""}
        </div>

        <div class="px-3.5 py-2.5 bg-white/90 border-t-2 border-emerald-100 flex items-center justify-between gap-2 shrink-0">
          <button id="btn-plt-prev" type="button" class="sanrio-btn px-3 py-1.5 rounded-xl bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 text-emerald-950 text-xs font-black">◀ 上一種</button>
          <span class="text-xs font-black text-stone-500">${curIdx + 1} / ${list.length}</span>
          <button id="btn-plt-next" type="button" class="sanrio-btn px-3 py-1.5 rounded-xl bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 text-emerald-950 text-xs font-black">下一種 ▶</button>
        </div>
      </div>`;

    const cardEl = ov.querySelector("#plant-card");
    ov.onclick = (ev) => { if (ev.target === ov) closeModalFn(false); };
    ov.querySelector("#btn-plt-close").onclick = () => { SFX.click(); closeModalFn(false); };
    const pltLfBtn = ov.querySelector("#btn-plt-local-font");
    if (pltLfBtn) pltLfBtn.onclick = () => {
      SFX.click();
      const nextStep = (((typeof _modalLocalFontStep === "number") ? _modalLocalFontStep : 0) + 1) % 3;
      if (typeof applyModalLocalFont === "function") applyModalLocalFont(nextStep);
    };

    ov.querySelector("#btn-plt-sensory").onclick = () => {
      if (typeof SFX.petBoop === "function") SFX.petBoop(); else SFX.click();
      const imgEl = ov.querySelector("#plt-card-img");
      const boxEl = ov.querySelector("#btn-plt-img-say");
      const cls = `plt-anim-${act.type || "scent"}`;
      if (imgEl) {
        imgEl.classList.remove(cls);
        void imgEl.offsetWidth;
        imgEl.classList.add(cls);
      }
      spawnParticles(boxEl, act.type || "scent");
      toastMsg = act.effectText;
      const slot = ov.querySelector("#plt-toast-slot");
      if (slot) {
        slot.textContent = toastMsg;
        slot.className = "mt-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-100 via-lime-100 to-emerald-100 border border-emerald-300 text-emerald-950 text-[11px] font-black text-center leading-snug";
      }
    };

    const twinJumpBtn = ov.querySelector("#btn-plt-twin-jump");
    if (twinJumpBtn && twinTarget) {
      twinJumpBtn.onclick = () => {
        SFX.click();
        const prevZh = item.zh;
        imgTapCount = 0;
        showTwinOther = false;
        const ni = list.findIndex(x => x.id === twinTarget.id);
        if (ni >= 0) curIdx = ni;
        else { list = allPlt; curIdx = Math.max(0, list.findIndex(x => x.id === twinTarget.id)); }
        toastMsg = `🔍 剛從「${prevZh}」跳過來比一比，看看它們哪裡不同吧！`;
        renderCard();
      };
    }

    ov.querySelector("#btn-plt-img-say").onclick = () => {
      SFX.click();
      const cinLbl = (typeof resolveHeroStoryText === "function") ? resolveHeroStoryText("☁️ {{CIN_ZH}}") : "☁️ 雲朵好友";
      const buddyPool = ["🍮 布丁狗", "🐾 帕恰狗"];
      if (state && (state.cinnamorollUnlocked || state.cinnamonUnlocked)) buddyPool.push(cinLbl);
      const buddy = buddyPool[curIdx % buddyPool.length];
      if (!pass.secretClicks.includes(item.id)) {
        pass.secretClicks.push(item.id);
        saveState();
      }
      openDexArtLightbox({
        image: item.image,
        zh: item.zh,
        en: item.en,
        badge: item.seasonLabel || "四季花草植物",
        eggIcon: "🌸",
        eggTitle: `${item.zh}・植物小彩蛋`,
        eggText: `${buddy}悄悄說：「下次去散步時，我們一起找找看${item.zh}吧！」${item.sensoryAction && item.sensoryAction.effectText ? " " + item.sensoryAction.effectText : ""}`
      });
    };
    ov.querySelector("#btn-plt-say").onclick = () => { if (typeof speakText === "function") speakText(item.en, "en-US", 0.90); };
    ov.querySelector("#btn-plt-slow").onclick = () => { if (typeof speakSlow === "function") speakSlow(item.en); else if (typeof speakText === "function") speakText(item.en, "en-US", 0.50); };
    const noteSayBtn = ov.querySelector("#btn-plt-note-say");
    if (noteSayBtn) {
      noteSayBtn.onclick = () => {
        if (window.speechSynthesis && window.speechSynthesis.speaking && window._pltNoteReadingId === item.id) {
          window.speechSynthesis.cancel();
          window._pltNoteReadingId = "";
          return;
        }
        window._pltNoteReadingId = item.id;
        if (typeof speakText === "function") speakText(applyPlantTtsFix(item.note), "zh-TW", 0.90);
      };
    }
    const phBtn = ov.querySelector("#btn-plt-phrase-say");
    if (phBtn) phBtn.onclick = () => { window._pltNoteReadingId = ""; if (typeof speakText === "function") speakText(item.phraseEn, "en-US", 0.88); };
    const phSlowBtn = ov.querySelector("#btn-plt-phrase-slow");
    if (phSlowBtn) phSlowBtn.onclick = () => { window._pltNoteReadingId = ""; if (typeof speakSlow === "function") speakSlow(item.phraseEn); else if (typeof speakText === "function") speakText(item.phraseEn, "en-US", 0.52); };

    ov.querySelector("#btn-plt-seen").onclick = () => {
      const i = pass.seen.indexOf(item.id);
      if (i >= 0) { SFX.click(); pass.seen.splice(i, 1); toastMsg = ""; }
      else {
        SFX.win();
        pass.seen.push(item.id);
        if ([8, 18, 30].includes(pass.seen.length)) {
          if (typeof confetti === "function") confetti({ particleCount: 75, spread: 75, origin: { y: 0.55 } });
          const ms = getPlantMilestoneInfo(pass.seen.length);
          toastMsg = `🎉 達成里程碑！解鎖稱號「${ms.title}」！`;
        }
      }
      saveState();
      renderCard();
    };
    ov.querySelector("#btn-plt-wish").onclick = () => {
      const i = pass.wish.indexOf(item.id);
      if (i >= 0) { SFX.click(); pass.wish.splice(i, 1); }
      else { if (typeof SFX.petBoop === "function") SFX.petBoop(); else SFX.click(); pass.wish.push(item.id); }
      saveState();
      renderCard();
    };

    const cmpBtn = ov.querySelector("#btn-plt-compare");
    if (cmpBtn && compItem) {
      cmpBtn.onclick = () => {
        SFX.click();
        const prevZh = item.zh;
        imgTapCount = 0;
        showTwinOther = false;
        const ni = list.findIndex(x => x.id === compItem.id);
        if (ni >= 0) curIdx = ni;
        else { list = allPlt; curIdx = Math.max(0, list.findIndex(x => x.id === compItem.id)); }
        toastMsg = `🔗 剛從「${prevZh}」跳過來比一比，看看兩種植物有什麼不同吧！`;
        renderCard();
      };
    }

    ov.querySelector("#btn-plt-prev").onclick = () => { SFX.click(); imgTapCount = 0; toastMsg = ""; showTwinOther = false; curIdx = (curIdx - 1 + list.length) % list.length; renderCard(); };
    ov.querySelector("#btn-plt-next").onclick = () => { SFX.click(); imgTapCount = 0; toastMsg = ""; showTwinOther = false; curIdx = (curIdx + 1) % list.length; renderCard(); };

    if (cardEl) {
      cardEl.addEventListener("touchstart", (e) => {
        if (e.touches && e.touches.length === 1) {
          touchStartX = e.touches[0].clientX;
          touchStartY = e.touches[0].clientY;
        }
      }, { passive: true });
      cardEl.addEventListener("touchend", (e) => {
        if (!e.changedTouches || !e.changedTouches.length) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          SFX.click();
          imgTapCount = 0;
          toastMsg = "";
          showTwinOther = false;
          curIdx = dx < 0 ? (curIdx + 1) % list.length : (curIdx - 1 + list.length) % list.length;
          renderCard();
        }
      }, { passive: true });
    }
  };

  renderCard();
}

// ----------------------------------------------------------------------------
// 玩法 4：🪴 花坊小店長＋佈置小櫥窗（非測驗、無分數、季節窗景＋溫柔休息）
// ----------------------------------------------------------------------------
function openPlantFloristGame(onDone = null) {
  grantPokedexDailyPraise("玩溫室小花坊");
  const allPlt = Array.isArray(window.SANRIO_PLANTS_POKEDEX) ? window.SANRIO_PLANTS_POKEDEX : [];
  if (allPlt.length < 4) return;
  const oldOv = document.getElementById("plant-florist-overlay");
  if (oldOv) oldOv.remove();

  const ov = document.createElement("div");
  ov.id = "plant-florist-overlay";
  ov.className = "fixed inset-0 flex items-center justify-center p-2.5 sm:p-4 overscroll-none";
  ov.style.zIndex = "9999";
  ov.style.backgroundColor = "rgba(0,0,0,0.55)";
  ov.style.touchAction = "none";
  document.body.appendChild(ov);
  if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();

  const closeGame = () => {
    if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
    if (ov && ov.parentNode) ov.remove();
    if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
    if (typeof onDone === "function") onDone();
  };

  const capId = (state && state.hero === "pochacco") ? "pochacco" : ((state && state.hero === "cinnamon" && (state.cinnamorollUnlocked || state.cinnamonUnlocked)) ? "cinnamon" : "purin");
  const captainVisualHtml = (typeof renderHeroLayersHtml === "function")
    ? renderHeroLayersHtml(capId, null, { compact: true })
    : `<img decoding="sync" src="${capId === "pochacco" ? ASSETS.avatarPochacco : ASSETS.avatarPurin}" alt="小店長" class="w-full h-full object-contain sprite-cutout" />`;

  const cinName = (typeof resolveHeroStoryText === "function") ? resolveHeroStoryText("{{CIN_ZH}}") : "雲朵好友";
  const allGuests = [
    { id: "purin", isHero: true, name: "布丁狗", img: ASSETS.avatarPurin, cheer: "哇～就是這株！擺上溫室木花台整個香氣四溢，謝謝小店長！" },
    { id: "pochacco", isHero: true, name: "帕恰狗", img: ASSETS.avatarPochacco, cheer: "眼睛好利喔！一下就幫我挑對了，今天心情像陽光一樣暖！" }
  ];
  if (state && (state.cinnamorollUnlocked || state.cinnamonUnlocked)) {
    allGuests.push({ id: "cinnamon", isHero: true, name: cinName, img: ASSETS.avatarCinnamon, cheer: "好溫柔的花草喔～擺在玻璃窗邊曬太陽一定超美！" });
  }
  if (typeof MINI_PETS !== "undefined" && Array.isArray(MINI_PETS)) {
    const petFloristCheers = [
      "開心地聞著花香說好療癒，謝謝小店長！",
      "輕輕拍手說這盆擺在窗邊一定超美！",
      "眼睛亮晶晶地捧著花盆說太喜歡啦！"
    ];
    MINI_PETS.forEach((p, idx) => {
      const dName = (typeof getMiniPetDisplayName === "function") ? getMiniPetDisplayName(p) : p.name;
      allGuests.push({
        id: p.id,
        isHero: false,
        name: dName,
        img: p.img || `./assets/${p.id}.webp`,
        cheer: `${dName}${petFloristCheers[idx % petFloristCheers.length]}`
      });
    });
  }
  const guests = allGuests.filter(g => g.id !== capId);
  if (!guests.length) guests.push(allGuests[0]);

  const byId = Object.fromEntries(allPlt.map(x => [x.id, x]));
  const byZh = Object.fromEntries(allPlt.map(x => [x.zh, x]));

  const getFloristRank = (cnt) => {
    if (cnt >= 5) return { tier: 3, badge: "👑 魔法溫室店長", cls: "bg-amber-100 text-amber-900 border-amber-400" };
    if (cnt >= 3) return { tier: 2, badge: "🌸 四季花藝達人", cls: "bg-pink-100 text-pink-900 border-pink-300" };
    if (cnt >= 1) return { tier: 1, badge: "🌿 香氛小花師", cls: "bg-emerald-100 text-emerald-900 border-emerald-300" };
    return { tier: 0, badge: "🌱 溫室見習生", cls: "bg-lime-50 text-emerald-900 border-emerald-200" };
  };

  const getSeasonAtmosphere = (seasonTag) => {
    const s = String(seasonTag || "");
    if (s.includes("春")) return { tint: "linear-gradient(180deg, rgba(255,214,229,0.26) 0%, rgba(255,255,255,0) 62%)", particle: "🌸", label: "🌷 春日陽光", pill: "bg-pink-100 text-pink-800 border-pink-200" };
    if (s.includes("夏")) return { tint: "linear-gradient(180deg, rgba(186,230,253,0.24) 0%, rgba(254,249,195,0.12) 60%, rgba(255,255,255,0) 80%)", particle: "✨", label: "☀️ 夏日晴空", pill: "bg-sky-100 text-sky-800 border-sky-200" };
    if (s.includes("秋")) return { tint: "linear-gradient(180deg, rgba(254,215,170,0.28) 0%, rgba(255,255,255,0) 65%)", particle: "🍂", label: "🍂 秋風暖陽", pill: "bg-orange-100 text-orange-800 border-orange-200" };
    if (s.includes("冬")) return { tint: "linear-gradient(180deg, rgba(224,231,255,0.28) 0%, rgba(255,255,255,0) 65%)", particle: "❄️", label: "❄️ 冬日晨光", pill: "bg-indigo-100 text-indigo-800 border-indigo-200" };
    return { tint: "linear-gradient(180deg, rgba(209,250,229,0.22) 0%, rgba(255,255,255,0) 62%)", particle: "🍃", label: "🌿 四季微風", pill: "bg-emerald-100 text-emerald-800 border-emerald-200" };
  };

  const maskPlantName = (text, zh) => {
    let out = String(text || "");
    const base = String(zh || "").split("（")[0].trim();
    if (zh) out = out.split(zh).join("這株植物");
    if (base && base !== zh) out = out.split(base).join("這株植物");
    return out;
  };

  let deck = [...allPlt].sort(() => Math.random() - 0.5);
  let deckIdx = 0;
  let served = 0;
  let shelfItems = [];
  let isResting = false;
  let listeningMode = false;
  let peekRevealed = false;
  let solved = false;
  let sensoryTriggered = false;
  let hintFeedback = "";
  let currentTarget = null;
  let currentMode = "ask"; // "ask" | "twin" | "clue"
  let currentPromptText = "";
  let currentChoices = [];
  let currentGuest = guests[0];

  const shouldRestAfterGuest = (count) => {
    if (count < 5) return false;
    if (count === 5) return Math.random() < 0.30;
    if (count === 6) return Math.random() < 0.50;
    if (count === 7) return Math.random() < 0.75;
    return true;
  };

  const prepareNextGuest = () => {
    if (deckIdx >= deck.length) {
      deck = [...allPlt].sort(() => Math.random() - 0.5);
      deckIdx = 0;
    }
    currentTarget = deck[deckIdx++];
    currentGuest = guests[served % guests.length];
    solved = false;
    peekRevealed = false;
    sensoryTriggered = false;
    hintFeedback = "";

    const twinObj = (currentTarget.twinTip && currentTarget.twinTip.otherName)
      ? (byZh[currentTarget.twinTip.otherName] || null)
      : null;

    // Choose question mode: twin (~35% if twin in deck), clue (~22%), else floristAsk
    const r = Math.random();
    if (twinObj && twinObj.id !== currentTarget.id && r < 0.36) {
      currentMode = "twin";
      currentPromptText = `「糟糕！我差點把『${currentTarget.twinTip.otherName}』當成今天要找的植物帶回家了！幸好記得秘訣是：${currentTarget.twinTip.myTrait}！」`;
      const others = allPlt
        .filter(x => x.id !== currentTarget.id && x.id !== twinObj.id && x.colorTag !== currentTarget.colorTag)
        .sort(() => Math.random() - 0.5)
        .slice(0, 2);
      if (others.length < 2) {
        const fb = allPlt.filter(x => x.id !== currentTarget.id && x.id !== twinObj.id && !others.some(o => o.id === x.id)).sort(() => Math.random() - 0.5);
        while (others.length < 2 && fb.length) others.push(fb.shift());
      }
      currentChoices = [currentTarget, twinObj, ...others].sort(() => Math.random() - 0.5);
    } else if (currentTarget.note && r >= 0.76) {
      currentMode = "clue";
      const firstSentence = maskPlantName(currentTarget.note.split("。")[0] + "。", currentTarget.zh);
      currentPromptText = `「店長～我想找一種有著『${currentTarget.scentTag || "自然清香"}』、在『${currentTarget.seasonTag || "四季"}』常見的植物！線索是：${firstSentence}」`;
      const strict = allPlt.filter(x => x.id !== currentTarget.id && x.id !== currentTarget.compareWith && x.scentTag !== currentTarget.scentTag && x.seasonTag !== currentTarget.seasonTag);
      const mid = allPlt.filter(x => x.id !== currentTarget.id && x.id !== currentTarget.compareWith && x.scentTag !== currentTarget.scentTag);
      const fb = allPlt.filter(x => x.id !== currentTarget.id && x.id !== currentTarget.compareWith);
      const chosen = [...strict].sort(() => Math.random() - 0.5).slice(0, 3);
      for (const pool of [mid, fb]) {
        const more = pool.filter(x => !chosen.some(c => c.id === x.id)).sort(() => Math.random() - 0.5);
        while (chosen.length < 3 && more.length) chosen.push(more.shift());
      }
      currentChoices = [currentTarget, ...chosen].sort(() => Math.random() - 0.5);
    } else {
      currentMode = "ask";
      currentPromptText = `「${currentTarget.floristAsk || maskPlantName(currentTarget.note, currentTarget.zh)}」`;
      const strict = allPlt.filter(x => x.id !== currentTarget.id && x.id !== currentTarget.compareWith && x.scentTag !== currentTarget.scentTag && x.colorTag !== currentTarget.colorTag);
      const fb = allPlt.filter(x => x.id !== currentTarget.id && x.id !== currentTarget.compareWith);
      const chosen = [...strict].sort(() => Math.random() - 0.5).slice(0, 3);
      const more = fb.filter(x => !chosen.some(c => c.id === x.id)).sort(() => Math.random() - 0.5);
      while (chosen.length < 3 && more.length) chosen.push(more.shift());
      currentChoices = [currentTarget, ...chosen].sort(() => Math.random() - 0.5);
    }
  };
  prepareNextGuest();

  const renderWoodenShelfHtml = () => {
    const full = shelfItems.length >= 5;
    const slots = [0, 1, 2, 3, 4].map(i => {
      const it = shelfItems[i];
      if (it) {
        return `
          <div class="w-9 h-9 rounded-xl bg-[#FFFDF7] border-2 ${full ? "border-amber-400" : "border-emerald-300"} flex items-center justify-center overflow-hidden shadow-xs" title="${escapeHtmlSafe(it.zh)}">
            <img decoding="sync" src="${escapeHtmlSafe(it.image)}" alt="${escapeHtmlSafe(it.zh)}" class="w-7 h-7 object-contain" style="mix-blend-mode:multiply;" />
          </div>`;
      }
      return `<div class="w-9 h-9 rounded-xl border border-dashed border-[#B68452] flex items-center justify-center text-xs text-[#9C6B3C]" style="background:rgba(255,253,247,0.65);">🪴</div>`;
    }).join("");
    return `
      <div class="px-2.5 py-1.5 rounded-b-2xl border-x-2 border-b-2 border-[#C79B6B] shadow-inner flex items-center justify-between gap-2" style="background:linear-gradient(180deg,#F5E2C4 0%,#E7C596 100%);">
        <div class="shrink-0 leading-tight">
          <div class="text-[11px] font-black text-[#6B4220]">🪵 ${shelfItems.length}/5 盆</div>
          <div class="text-[9.5px] font-bold text-[#8A5A2B]">${full ? "✨ 滿盆閃亮" : "木花台"}</div>
        </div>
        <div class="flex items-center justify-end gap-1.5 flex-1">${slots}</div>
      </div>`;
  };

  const renderClosingSummary = () => {
    SFX.win();
    if (served >= 3 && typeof confetti === "function") confetti({ particleCount: 60, spread: 68, origin: { y: 0.55 } });
    const restHost = currentGuest || guests[0];
    const rank = getFloristRank(served);
    const _flrWc = (s) => (typeof renderWatercolorHtmlSafe === "function") ? renderWatercolorHtmlSafe(s, "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0") : s;
    ov.innerHTML = _flrWc(`
      <div class="w-[92vw] max-w-[380px] rounded-3xl border-4 border-emerald-200 bg-[#FFFDF7] p-5 text-center space-y-3 shadow-2xl">
        <div class="w-16 h-16 mx-auto rounded-full bg-emerald-50 border-2 border-emerald-300 overflow-hidden"><img decoding="sync" src="${restHost.img}" alt="${escapeHtmlSafe(restHost.name)}" class="w-full h-full object-cover" /></div>
        <div class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-black ${rank.cls}">${rank.badge}</div>
        <div class="text-lg font-black text-emerald-950">☕ 陽光溫室花坊休息囉！</div>
        <div class="text-sm font-bold text-stone-700 leading-relaxed">
          ${served > 0
            ? `小店長今天幫了 <strong class="text-emerald-600">${served} 位</strong>小夥伴挑到心儀花草，木花台擺得超漂亮！泡杯花草茶休息一下，下次再來開店喔！`
            : `先休息一下沒關係喔～想替溫室擺滿可愛花草時，隨時再回來開店吧！`}
        </div>
        ${shelfItems.length ? `
          <div class="flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-2xl bg-[#F5E6D0] border border-[#D4A97A]">
            ${shelfItems.map(it => `<div class="w-11 h-11 rounded-xl bg-[#FFFDF7] border border-emerald-300 p-1 flex items-center justify-center"><img decoding="sync" src="${escapeHtmlSafe(it.image)}" alt="${escapeHtmlSafe(it.zh)}" class="w-full h-full object-contain" style="mix-blend-mode:multiply;" /></div>`).join("")}
          </div>` : ""}
        <div class="space-y-2 pt-1">
          <button id="btn-flr-goto-box" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#FCE1EB] to-[#FDE8D7] hover:from-[#F9D2E1] hover:to-[#FBDAC2] border-2 border-[#E398B4] text-[#7D2B4C] font-black text-sm shadow-xs">${_libWc("🎁")}帶著靈感去手作花草木禮盒 →</button>
          <button id="btn-flr-finish" type="button" class="sanrio-btn w-full py-2 rounded-2xl bg-emerald-100 border-2 border-emerald-300 text-emerald-900 font-black text-xs">${_libWc("📚")}回到四季花草植物</button>
        </div>
      </div>`);
    ov.onclick = (ev) => { if (ev.target === ov) closeGame(); };
    ov.querySelector("#btn-flr-finish").onclick = () => { SFX.click(); closeGame(); };
    ov.querySelector("#btn-flr-goto-box").onclick = () => {
      SFX.click();
      if (ov && ov.parentNode) ov.remove();
      if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
      openPlantBouquetStudio(onDone);
    };
  };

  const renderRound = () => {
    if (isResting) { renderClosingSummary(); return; }
    const target = currentTarget;
    const guest = currentGuest;
    const rank = getFloristRank(served);
    const atm = getSeasonAtmosphere(target.seasonTag);
    const guestVisualHtml = (guest.isHero && typeof renderHeroLayersHtml === "function")
      ? renderHeroLayersHtml(guest.id, null, { compact: true })
      : `<img decoding="sync" src="${escapeHtmlSafe(guest.img)}" alt="${escapeHtmlSafe(guest.name)}" class="w-full h-full object-contain sprite-cutout" />`;

    const curStepFont = (typeof _modalLocalFontStep === "number") ? _modalLocalFontStep : 0;
    const fontAttr = curStepFont === 2 ? 'data-local-font="xl"' : (curStepFont === 1 ? 'data-local-font="lg"' : "");
    const fontLbl = curStepFont === 2 ? "A++" : (curStepFont === 1 ? "A+ 大" : "A+");
    const fontBtnCls = curStepFont > 0 ? "bg-[#D3F1E5] text-[#154F3B] border-[#76C2A5]" : "bg-white text-emerald-900 border-emerald-300";

    const enDisplayHtml = (!listeningMode || peekRevealed || solved)
      ? `<span class="text-emerald-700 font-black">${escapeHtmlSafe(target.en)}</span>`
      : `<span class="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[11px] font-black">🎧 聽力模式（點「聽英文」猜猜看！）</span>`;

    const modeBadgeHtml = currentMode === "twin"
      ? `<span class="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[10px] font-black">${_libWc("🔍")}雙胞胎抓包挑戰</span>`
      : (currentMode === "clue"
        ? `<span class="px-2 py-0.5 rounded-full bg-teal-100 border border-teal-300 text-teal-900 text-[10px] font-black">🌿 香氣季節線索</span>`
        : `<span class="px-2 py-0.5 rounded-full border text-[10px] font-black ${atm.pill}">${atm.label}</span>`);

    ov.innerHTML = `
      <div ${fontAttr} class="dex-detail-card w-[95vw] max-w-[420px] max-h-[94dvh] flex flex-col rounded-3xl border-4 border-emerald-300 shadow-2xl overflow-hidden" style="background:#FAFDF7;">
        <!-- Top Header -->
        <div class="px-3 py-2 bg-gradient-to-r from-emerald-200 via-lime-100 to-amber-100 border-b-2 border-dashed border-emerald-300 flex items-center justify-between gap-1.5 shrink-0">
          <div class="min-w-0 flex items-center gap-1.5">
            <span class="text-sm font-black text-emerald-950 truncate">🌸 陽光溫室小花坊</span>
            <span class="px-2 py-0.5 rounded-full bg-white/90 border border-emerald-300 text-[11px] font-black text-emerald-900 whitespace-nowrap tabular-nums">${served} 位</span>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <button id="btn-flr-font" type="button" class="btn-detail-local-font sanrio-btn px-2 py-1 rounded-full border text-[11px] font-black ${fontBtnCls}">${fontLbl}</button>
            <button id="btn-flr-close" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-white border-2 border-emerald-300 text-[11px] font-black text-emerald-900 whitespace-nowrap">休息一下</button>
          </div>
        </div>

        <!-- Body -->
        <div class="p-2.5 overflow-y-auto overscroll-contain space-y-2 flex-1" style="touch-action:pan-y;">
          <!-- 3-Layer Sunlit Greenhouse Stage + Attached Wooden 5-Pot Shelf -->
          <div class="rounded-2xl overflow-hidden shadow-sm">
            <div class="relative w-full aspect-[16/7.2] overflow-hidden border-2 border-emerald-200/90 rounded-t-2xl bg-[#F5F9F0] select-none">
              <!-- Layer 1: Sunlit Greenhouse Background + Seasonal Tint -->
              <img loading="lazy" decoding="async" src="./assets/images/pokedex3/plant_greenhouse_bg.webp" alt="陽光玻璃溫室花坊" class="absolute inset-0 w-full h-full object-cover object-center" />
              <div class="absolute inset-0 pointer-events-none" style="background:${atm.tint};"></div>
              <div class="absolute top-2 left-[36%] right-[16%] z-10 flex justify-between pointer-events-none text-xs opacity-80">
                <span class="truck-fairy-twinkle">${atm.particle}</span>
                <span class="truck-fairy-twinkle" style="animation-delay:0.5s;">${atm.particle}</span>
                <span class="truck-fairy-twinkle" style="animation-delay:1.0s;">${atm.particle}</span>
              </div>

              <!-- Rank Badge -->
              <div class="absolute top-1.5 left-1.5 z-30 px-2 py-0.5 rounded-full border text-[10px] font-black shadow-2xs ${rank.cls}">${typeof renderWatercolorTextHtml === "function" ? renderWatercolorTextHtml(rank.badge, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5") : rank.badge}</div>
              ${rank.tier >= 3 ? `<div class="absolute top-1.5 right-1.5 z-30 px-2 py-0.5 rounded-full border border-[#E5B85B] text-[#7A4A0A] text-[10px] font-black shadow" style="background:rgba(253,236,200,0.95);">👑 五星花坊</div>` : ""}

              <!-- Layer 2A: Captain welcoming on sunny wooden floor in front of florist workbench -->
              <div class="absolute z-20 pointer-events-none" style="left:26%; bottom:6%; width:24%; aspect-ratio:1/1;">
                <div class="absolute left-1/2 -translate-x-1/2 bottom-[2%] w-[72%] h-[15%] rounded-full pointer-events-none" style="background:radial-gradient(ellipse at center, rgba(120,78,38,0.28) 0%, rgba(120,78,38,0) 74%);"></div>
                <div class="relative w-full h-full ${solved ? "truck-captain-cheer" : "anim-hero-idle"}">
                  ${captainVisualHtml}
                </div>
              </div>

              <!-- Layer 2B: Guest standing by right greenhouse door -->
              <div class="absolute z-20 pointer-events-none ${!solved && !hintFeedback ? "truck-guest-enter" : ""}" style="right:14%; bottom:6%; width:24%; aspect-ratio:1/1;">
                <div class="absolute left-1/2 -translate-x-1/2 bottom-[2%] w-[72%] h-[15%] rounded-full pointer-events-none" style="background:radial-gradient(ellipse at center, rgba(120,78,38,0.28) 0%, rgba(120,78,38,0) 74%);"></div>
                <div class="relative w-full h-full">
                  ${guestVisualHtml}
                </div>
                ${solved ? `<div class="absolute -top-3 left-1/2 -translate-x-1/2 text-base animate-bounce">${atm.particle}✨</div>` : ""}
              </div>

              <!-- Layer 3: Spotlight Plant Pop on Match -->
              ${solved ? `
                <div class="absolute z-30 pointer-events-none" style="left:48%; top:46%; transform:translate(-50%,-50%);">
                  <div class="truck-serve-pop w-14 h-14 rounded-2xl bg-[#FFFDF7] border-2 border-emerald-400 shadow-lg p-1.5 flex items-center justify-center ${sensoryTriggered ? "animate-bounce" : ""}">
                    <img decoding="sync" src="${escapeHtmlSafe(target.image)}" alt="${escapeHtmlSafe(target.zh)}" class="w-full h-full object-contain" style="mix-blend-mode:multiply;" />
                  </div>
                </div>` : ""}
            </div>
            ${renderWoodenShelfHtml()}
          </div>

          <!-- Middle Guest Request Card -->
          <div class="p-2.5 rounded-2xl bg-white border-2 border-emerald-200 shadow-xs space-y-1.5">
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="text-xs font-black text-emerald-900">💐 ${escapeHtmlSafe(guest.name)} 逛花坊中</span>
                ${modeBadgeHtml}
              </div>
              <button id="btn-flr-listen-toggle" type="button" class="sanrio-btn px-2.5 py-0.5 rounded-full border text-[11px] font-black inline-flex items-center gap-1 ${listeningMode ? "bg-[#E4E7FB] text-[#35308E] border-[#A3ADE8]" : "bg-stone-100 text-stone-700 border-stone-300"}">${typeof renderStickerIconHtml === "function" ? renderStickerIconHtml("🎧", "w-3.5 h-3.5 object-contain") : "🎧"}聽力挑戰</button>
            </div>

            <div class="dex-detail-note text-xs sm:text-sm font-black text-stone-800 leading-relaxed">
              ${escapeHtmlSafe(currentPromptText)}
            </div>

            <div class="flex items-center flex-wrap gap-1.5 text-[11px] font-bold">
              ${target.scentTag ? `<span class="px-2 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-800">👃 ${escapeHtmlSafe(target.scentTag)}</span>` : ""}
              ${target.colorTag ? `<span class="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800">🎨 ${escapeHtmlSafe(target.colorTag)}</span>` : ""}
              <span class="text-stone-500">✨ 英文：${enDisplayHtml}</span>
            </div>

            <div class="flex items-center flex-wrap gap-1.5 pt-0.5">
              <button id="btn-flr-say-ask" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 text-xs font-black inline-flex items-center gap-1"><img decoding="sync" src="./assets/images/icons/icon_ui_speaker.webp?v=2" alt="" class="w-4 h-4 object-contain" /><span>唸題目</span></button>
              <button id="btn-flr-say-en" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-[#EFF7FC] hover:bg-[#E1F1FA] border border-[#BBD9EC] text-[#1F5373] text-xs font-black inline-flex items-center gap-1"><img decoding="sync" src="./assets/images/icons/icon_ui_speaker.webp?v=2" alt="" class="w-4 h-4 object-contain" /><span>聽英文</span></button>
              <button id="btn-flr-say-slow" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-purple-100 hover:bg-purple-200 border border-purple-300 text-purple-900 text-xs font-black inline-flex items-center gap-1">${typeof renderStickerIconHtml === "function" ? renderStickerIconHtml("🐢", "w-3.5 h-3.5 object-contain") : "🐢"}慢速聽</button>
              ${listeningMode && !peekRevealed && !solved ? `<button id="btn-flr-peek" type="button" class="sanrio-btn px-2 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-[11px] font-black">👀 偷看英文</button>` : ""}
            </div>
          </div>

          <!-- Feedback / Solved Sensory Easter Egg -->
          ${solved ? `
            <div class="p-3 rounded-2xl bg-emerald-50 border-2 border-emerald-300 space-y-2">
              <div class="flex items-center justify-between gap-2 flex-wrap">
                <span class="text-xs font-black text-emerald-900">${escapeHtmlSafe(guest.cheer)}</span>
                ${currentMode === "twin" ? `<span class="px-2 py-0.5 rounded-full bg-amber-200 text-amber-950 text-[10px] font-black">🏆 成功分辨雙胞胎！</span>` : ""}
              </div>
              ${target.sensoryAction ? `
                <div class="flex items-center justify-between gap-2 flex-wrap bg-white/85 rounded-xl p-2 border border-emerald-200">
                  <div class="text-xs font-bold text-emerald-800 flex-1 min-w-0">
                    ${sensoryTriggered ? `✨ ${escapeHtmlSafe(target.sensoryAction.effectText)}` : "答對小彩蛋：點一下試試看這株植物的特色！"}
                  </div>
                  <button id="btn-flr-sensory" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-[#DCF3E7] hover:bg-[#CBEBD9] border border-[#84C9A8] text-[#17553E] text-[11px] font-black shrink-0">${escapeHtmlSafe(target.sensoryAction.btnLabel || "👆 試試互動")}</button>
                </div>` : ""}
              <button id="btn-flr-next" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#D9F3E7] to-[#D6F1EE] hover:from-[#C7ECDB] hover:to-[#C2E9E5] border-2 border-[#82C9AC] text-[#17553E] font-black text-sm shadow-xs">下一位客人 →</button>
            </div>` : (hintFeedback ? `
            <div class="px-3 py-2 rounded-2xl bg-amber-50 border-2 border-amber-300 text-xs font-black text-amber-900 text-center">
              ${escapeHtmlSafe(hintFeedback)}
            </div>` : "")}

          <!-- 2x2 Large Choice Cards (v6.34.0 compact vertical rhythm so all 4 show cleanly) -->
          <div class="grid grid-cols-2 gap-2">
            ${currentChoices.map(c => {
              const isTarget = c.id === target.id;
              const ring = solved && isTarget ? "border-[#6EC29C] bg-[#ECF9F2] ring-2 ring-[#BEE7D3]" : "border-emerald-200 bg-[#FFFDF7] hover:border-emerald-400";
              return `
                <button type="button" data-flr-choice="${escapeHtmlSafe(c.id)}" ${solved ? "disabled" : ""} class="flr-choice-btn sanrio-btn p-1.5 rounded-2xl border-2 ${ring} flex flex-col items-center gap-0.5 shadow-2xs transition">
                  <div class="w-24 h-24 sm:w-28 sm:h-28 rounded-xl bg-[#FFFDF7] flex items-center justify-center overflow-hidden">
                    <img loading="lazy" decoding="async" src="${escapeHtmlSafe(c.image)}" alt="${escapeHtmlSafe(c.zh)}" class="w-full h-full object-contain" style="mix-blend-mode:multiply;filter:brightness(1.03) contrast(1.02);" />
                  </div>
                  <div class="text-[15px] sm:text-base font-black text-[#4E3119] leading-tight pb-0.5">${escapeHtmlSafe(c.zh)}</div>
                </button>`;
            }).join("")}
          </div>
        </div>
      </div>`;

    ov.onclick = (ev) => { if (ev.target === ov) closeGame(); };
    const closeBtn = ov.querySelector("#btn-flr-close");
    if (closeBtn) closeBtn.onclick = () => { SFX.click(); isResting = true; renderRound(); };

    const fontBtn = ov.querySelector("#btn-flr-font");
    if (fontBtn) fontBtn.onclick = () => {
      SFX.click();
      if (typeof cycleModalLocalFont === "function") cycleModalLocalFont();
      else _modalLocalFontStep = ((_modalLocalFontStep || 0) + 1) % 3;
      renderRound();
    };

    const listenBtn = ov.querySelector("#btn-flr-listen-toggle");
    if (listenBtn) listenBtn.onclick = () => { SFX.click(); listeningMode = !listeningMode; peekRevealed = false; renderRound(); };

    const peekBtn = ov.querySelector("#btn-flr-peek");
    if (peekBtn) peekBtn.onclick = () => { SFX.click(); peekRevealed = true; renderRound(); };

    const sayAsk = ov.querySelector("#btn-flr-say-ask");
    if (sayAsk) sayAsk.onclick = () => { SFX.click(); if (typeof speakText === "function") speakText(currentPromptText, "zh-TW"); };
    const sayEn = ov.querySelector("#btn-flr-say-en");
    if (sayEn) sayEn.onclick = () => { SFX.click(); if (typeof speakEnglishSmart === "function") speakEnglishSmart(target.en, { rate: 0.92 }); else if (typeof speakText === "function") speakText(target.en, "en-US"); };
    const saySlow = ov.querySelector("#btn-flr-say-slow");
    if (saySlow) saySlow.onclick = () => { SFX.click(); if (typeof speakEnglishSmart === "function") speakEnglishSmart(target.en, { rate: 0.65 }); else if (typeof speakText === "function") speakText(target.en, "en-US"); };

    const sensBtn = ov.querySelector("#btn-flr-sensory");
    if (sensBtn) sensBtn.onclick = () => {
      SFX.win();
      sensoryTriggered = true;
      renderRound();
    };

    const nextBtn = ov.querySelector("#btn-flr-next");
    if (nextBtn) nextBtn.onclick = () => {
      SFX.click();
      if (shouldRestAfterGuest(served)) {
        isResting = true;
        renderRound();
      } else {
        prepareNextGuest();
        renderRound();
      }
    };

    ov.querySelectorAll(".flr-choice-btn").forEach(btn => {
      btn.onclick = () => {
        if (solved) return;
        const cid = btn.getAttribute("data-flr-choice");
        if (cid === target.id) {
          SFX.win();
          solved = true;
          hintFeedback = "";
          served += 1;
          if (shelfItems.length < 5 && !shelfItems.some(x => x.id === target.id)) {
            shelfItems.push(target);
          }
          if (shelfItems.length === 5 && typeof confetti === "function") {
            confetti({ particleCount: 55, spread: 65, origin: { y: 0.55 } });
          }
          renderRound();
        } else {
          SFX.wrong();
          const picked = byId[cid];
          hintFeedback = picked
            ? `💡 差一點點！那是「${picked.zh}」，再看看提示的「${target.colorTag || target.scentTag || "特徵"}」找找看喔！`
            : "💡 差一點點！再聽一次或看一次線索試試看喔！";
          renderRound();
        }
      };
    });
  };

  renderRound();
}

function openPlantBouquetStudio(onDone = null) {
  const allPlt = Array.isArray(window.SANRIO_PLANTS_POKEDEX) ? window.SANRIO_PLANTS_POKEDEX : [];
  if (allPlt.length < 3) return;
  const oldOv = document.getElementById("plant-bouquet-overlay");
  if (oldOv) oldOv.remove();

  const ov = document.createElement("div");
  ov.id = "plant-bouquet-overlay";
  ov.className = "fixed inset-0 flex items-center justify-center p-2.5 sm:p-4 overscroll-none";
  ov.style.zIndex = "9999";
  ov.style.backgroundColor = "rgba(0,0,0,0.55)";
  ov.style.touchAction = "none";
  document.body.appendChild(ov);
  if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();

  const closeStudio = () => {
    if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
    if (ov && ov.parentNode) ov.remove();
    if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
    if (typeof onDone === "function") onDone();
  };

  const wishes = [
    { icon: "🎀", text: "想做一盒「春天粉嫩又溫柔」的祝福木禮盒送給好朋友！", matchTag: "spring" },
    { icon: "🦟", text: "想組一盒「清香又讓蚊子不敢靠近」的陽台香草禮盒！", matchTag: "repel" },
    { icon: "🌙", text: "想配一盒「傍晚飄出溫柔香氣」的睡前舒壓香氛盒！", matchTag: "relax" },
    { icon: "☀️", text: "想送一盒「陽光活力滿滿」的元氣花草伴手禮！", matchTag: "bright" },
    { icon: "🍂", text: "想收集一盒「暖暖秋冬散步風」的書桌自然禮盒！", matchTag: "autumn" }
  ];

  const LINER_THEMES = {
    pink:  { label: "🌸 櫻花蕾絲", tint: "rgba(253,242,248,0.42)", border: "border-pink-200", badge: "bg-pink-100 text-pink-800 border-pink-200" },
    kraft: { label: "📜 復古牛皮", tint: "rgba(254,243,199,0.46)", border: "border-amber-300", badge: "bg-amber-100 text-amber-900 border-amber-300" },
    mint:  { label: "🌿 薄荷格紋", tint: "rgba(236,253,245,0.44)", border: "border-emerald-200", badge: "bg-emerald-100 text-emerald-800 border-emerald-200" }
  };

  const getCraftForm = (item) => {
    if (item.id === "tw_plt_28") return { icon: "🖼️", label: "安全觀察畫卡", cls: "bg-amber-100 text-amber-900 border-amber-300" };
    if (item.id === "tw_plt_25" || item.category === "campus_wonders") return { icon: "🪴", label: "迷你觀察盆栽", cls: "bg-emerald-100 text-emerald-900 border-emerald-300" };
    if (item.category === "aromatic_herbs") return { icon: "🌿", label: "乾燥香氛袋", cls: "bg-teal-100 text-teal-900 border-teal-300" };
    return { icon: "💐", label: "鮮花小束", cls: "bg-pink-100 text-pink-900 border-pink-300" };
  };

  const cinName = (typeof resolveHeroStoryText === "function") ? resolveHeroStoryText("{{CIN_ZH}}") : "雲朵好友";
  const recipients = [
    { id: "purin", name: "布丁狗", img: ASSETS.avatarPurin },
    { id: "pochacco", name: "帕恰狗", img: ASSETS.avatarPochacco }
  ];
  if (state && (state.cinnamorollUnlocked || state.cinnamonUnlocked)) {
    recipients.push({ id: "cinnamon", name: cinName, img: ASSETS.avatarCinnamon });
  }

  let wishIdx = Math.floor(Math.random() * wishes.length);
  let selectedIds = [];
  let filterCat = "all";
  let resultItems = null;
  let linerStyle = "pink";
  let safetyAlert = "";
  let giftedRecipient = null;

  const getGiftReaction = (cap, items) => {
    const names = items.map(x => x.zh).join("・");
    const tags = items.flatMap(x => x.bouquetTags || []);
    if (items.some(x => x.id === "tw_plt_28")) {
      if (cap.id === "pochacco") return `🐾 謝謝你這麼細心！把姑婆芋改做成安全觀察畫卡放進木禮盒超帥的，我要擺在書桌最顯眼的位置！`;
      if (cap.id === "cinnamon") return `☁️ 哇～謝謝你的安全觀察畫卡木禮盒！我們一起記住姑婆芋只能遠遠欣賞喔！`;
      return `🍮 哈哈～還好有安全小警衛提醒！這盒「${names}」知識木禮盒我超喜歡！`;
    }
    if (items.some(x => x.id === "tw_plt_25")) {
      if (cap.id === "pochacco") return `🐾 幫仙人掌換成可愛迷你盆栽裝進木禮盒太貼心了！擺在窗台曬太陽一定超有精神！`;
      if (cap.id === "cinnamon") return `☁️ 謝謝你保護大家的手手～這組「${names}」木禮盒好溫柔，我會好好照顧它的！`;
      return `🍮 嘿嘿！迷你仙人掌盆栽配木禮盒超有文創感，我要收進小屋當寶貝！`;
    }
    if (tags.includes("repel")) return `${cap.id === "pochacco" ? "🐾" : (cap.id === "cinnamon" ? "☁️" : "🍮")} 哇～這盒「${names}」香氛袋味道好清新，掛在陽台連小蚊子都不敢靠近啦！`;
    if (tags.includes("relax") || tags.includes("night")) return `${cap.id === "pochacco" ? "🐾" : (cap.id === "cinnamon" ? "☁️" : "🍮")} 好溫柔的香氣喔～今晚把這盒「${names}」放床頭，一定會做甜甜的好夢！`;
    if (tags.includes("bright")) return `${cap.id === "pochacco" ? "🐾" : (cap.id === "cinnamon" ? "☁️" : "🍮")} 一打開木禮盒就像看到陽光在微笑！「${names}」讓我今天元氣滿滿！`;
    return `${cap.id === "pochacco" ? "🐾" : (cap.id === "cinnamon" ? "☁️" : "🍮")} 哇呼～你親手挑的「${names}」三格木禮盒好精緻，這是我收過最暖心的花坊禮物！`;
  };

  const evaluateBoxTitle = (items) => {
    const tags = items.flatMap(x => x.bouquetTags || []);
    if (items.some(x => x.id === "tw_plt_28")) return { badge: "🛡️ 生態安全觀察禮盒", summary: "兼顧自然知識與安全守則的貼心手作木禮盒！" };
    if (tags.filter(t => t === "spring").length >= 2) return { badge: "🌸 春日櫻風花坊禮盒", summary: "粉嫩溫柔的春天氣息，一打開就像走進櫻花花園！" };
    if (tags.includes("repel")) return { badge: "🌿 陽台清香守護禮盒", summary: "清新草本香氣撲鼻，既療癒又能守護陽台小角落！" };
    if (tags.includes("relax")) return { badge: "🌙 晚安香氛療癒禮盒", summary: "柔和迷人的花草芬芳，是睡前最舒服的小驚喜！" };
    if (tags.includes("bright")) return { badge: "☀️ 陽光元氣花藝禮盒", summary: "明亮充滿活力，把大太陽的微笑裝進手作木盒裡！" };
    return { badge: "🎁 四季典藏植物木禮盒", summary: "獨一無二的三株植物搭配，每一格都藏著你的細心巧思！" };
  };

  const render = () => {
    const curStepFont = (typeof _modalLocalFontStep === "number") ? _modalLocalFontStep : 0;
    const fontAttr = curStepFont === 2 ? 'data-local-font="xl"' : (curStepFont === 1 ? 'data-local-font="lg"' : "");
    const fontLbl = curStepFont === 2 ? "A++" : (curStepFont === 1 ? "A+ 大" : "A+");

    if (resultItems) {
      const lt = LINER_THEMES[linerStyle] || LINER_THEMES.pink;
      const ev = evaluateBoxTitle(resultItems);
      ov.innerHTML = `
        <div ${fontAttr} class="dex-detail-card w-[95vw] max-w-[420px] max-h-[94dvh] flex flex-col rounded-3xl border-4 border-[#DFB98C] shadow-2xl overflow-hidden" style="background:#FFFBF3;">
          <div class="px-3.5 py-2.5 bg-gradient-to-r from-[#F9E4C8] via-[#FCE7F3] to-[#F9E4C8] border-b-2 border-dashed border-[#D8AC7A] flex items-center justify-between gap-2 shrink-0">
            <span class="text-sm font-black text-[#6B4220] truncate">${ev.badge}</span>
            <button id="btn-box-close" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-white border-2 border-[#D8AC7A] text-xs font-black text-[#6B4220]">關閉 ×</button>
          </div>
          <div class="p-3.5 overflow-y-auto overscroll-contain space-y-3 flex-1" style="touch-action:pan-y;">
            <!-- Handcrafted Wooden 3-Slot Botanical Gift Box -->
            <div class="relative w-full aspect-[4/3] rounded-2xl overflow-hidden border-2 border-[#D8AC7A] shadow-md bg-[#FAF5EA] select-none">
              <img loading="lazy" decoding="async" src="./assets/images/pokedex3/plant_giftbox_bg.webp" alt="手作三格木禮盒" class="absolute inset-0 w-full h-full object-cover object-center" />
              <div class="absolute inset-[18%_17%_15%_17%] rounded-xl pointer-events-none" style="background:${lt.tint};"></div>
              <div class="absolute inset-[23%_19%_17%_19%] grid grid-cols-3 gap-1.5 items-center">
                ${resultItems.map(it => {
                  const cf = getCraftForm(it);
                  return `
                    <div class="h-full rounded-xl bg-[#FFFDF7] border border-[#DFC6A5]/80 p-1 flex flex-col items-center justify-between text-center shadow-2xs">
                      <div class="w-full flex-1 flex items-center justify-center overflow-hidden">
                        <img decoding="sync" src="${escapeHtmlSafe(it.image)}" alt="${escapeHtmlSafe(it.zh)}" class="max-w-full max-h-full object-contain" style="mix-blend-mode:multiply;filter:brightness(1.04) contrast(1.02);-webkit-mask-image:radial-gradient(ellipse 76% 76% at 50% 50%, #000 66%, transparent 100%);mask-image:radial-gradient(ellipse 76% 76% at 50% 50%, #000 66%, transparent 100%);" />
                      </div>
                      <div class="w-full space-y-0.5 pt-0.5">
                        <div class="text-[10px] font-black text-stone-800 leading-tight truncate">${escapeHtmlSafe(it.zh)}</div>
                        <div class="inline-block px-1 py-0.5 rounded-md border text-[8.5px] font-black leading-none ${cf.cls}">${cf.icon} ${cf.label}</div>
                      </div>
                    </div>`;
                }).join("")}
              </div>
            </div>

            <!-- Liner Theme Switcher -->
            <div class="flex items-center justify-center gap-1.5 flex-wrap">
              ${Object.entries(LINER_THEMES).map(([k, v]) => `
                <button type="button" data-box-liner="${k}" class="box-liner-btn sanrio-btn px-2.5 py-1 rounded-full text-xs font-black border-2 ${linerStyle === k ? "bg-[#F5E3C8] text-[#5C3A1E] border-[#C89D6C] shadow-2xs" : "bg-white text-stone-700 border-[#E5D3B8]"}">${v.label}</button>`).join("")}
            </div>

            <div class="p-2.5 rounded-2xl bg-white border-2 border-[#EED3B1] text-xs font-bold text-stone-700 leading-relaxed text-center">
              ${escapeHtmlSafe(ev.summary)}
            </div>

            <!-- Gift Delivery Mini-Theater -->
            ${giftedRecipient ? `
              <div class="p-3 rounded-2xl bg-gradient-to-r from-pink-50 via-amber-50 to-emerald-50 border-2 border-pink-300 flex items-center gap-2.5 shadow-xs">
                <div class="w-12 h-12 rounded-full bg-white border-2 border-pink-300 overflow-hidden shrink-0">
                  <img decoding="sync" src="${giftedRecipient.img}" alt="${escapeHtmlSafe(giftedRecipient.name)}" class="w-full h-full object-cover" />
                </div>
                <div class="text-xs font-bold text-stone-800 leading-relaxed flex-1">
                  <div class="text-[11px] font-black text-pink-700 mb-0.5">💝 已送給 ${escapeHtmlSafe(giftedRecipient.name)}！</div>
                  ${escapeHtmlSafe(getGiftReaction(giftedRecipient, resultItems))}
                </div>
              </div>` : `
              <div class="space-y-1.5">
                <div class="text-[11px] font-black text-center text-[#7A512A]">💝 把這盒手作植物木禮盒送給哪位夥伴？</div>
                <div class="grid grid-cols-${recipients.length} gap-1.5">
                  ${recipients.map(r => `
                    <button type="button" data-box-gift="${r.id}" class="box-gift-btn sanrio-btn py-2 px-2 rounded-2xl bg-gradient-to-r from-amber-100 to-pink-100 hover:from-amber-200 hover:to-pink-200 border-2 border-pink-300 text-pink-900 text-xs font-black shadow-2xs flex items-center justify-center gap-1">
                      <img decoding="sync" src="${r.img}" alt="${escapeHtmlSafe(r.name)}" class="w-5 h-5 rounded-full bg-white object-cover" />
                      <span>送給${escapeHtmlSafe(r.name)}</span>
                    </button>`).join("")}
                </div>
              </div>`}

            <div class="grid grid-cols-2 gap-2 pt-0.5">
              <button id="btn-box-again" type="button" class="sanrio-btn py-2 rounded-2xl bg-pink-100 hover:bg-pink-200 border-2 border-pink-300 text-pink-900 text-xs font-black shadow-2xs">${_libWc("🎁")}再配一盒新禮盒</button>
              <button id="btn-box-back" type="button" class="sanrio-btn py-2 rounded-2xl bg-emerald-100 border-2 border-emerald-300 text-emerald-900 text-xs font-black">${_libWc("📚")}回圖鑑</button>
            </div>
          </div>
        </div>`;

      ov.onclick = (ev) => { if (ev.target === ov) closeStudio(); };
      ov.querySelector("#btn-box-close").onclick = () => { SFX.click(); closeStudio(); };
      ov.querySelector("#btn-box-back").onclick = () => { SFX.click(); closeStudio(); };
      ov.querySelector("#btn-box-again").onclick = () => {
        SFX.click();
        selectedIds = [];
        resultItems = null;
        giftedRecipient = null;
        safetyAlert = "";
        wishIdx = (wishIdx + 1) % wishes.length;
        render();
      };
      ov.querySelectorAll(".box-liner-btn").forEach(b => {
        b.onclick = () => { SFX.click(); linerStyle = b.getAttribute("data-box-liner") || "pink"; render(); };
      });
      ov.querySelectorAll(".box-gift-btn").forEach(b => {
        b.onclick = () => {
          SFX.win();
          const rid = b.getAttribute("data-box-gift");
          giftedRecipient = recipients.find(r => r.id === rid) || recipients[0];
          grantPokedexDailyPraise("手作植物木禮盒");
          if (typeof confetti === "function") confetti({ particleCount: 50, spread: 60, origin: { y: 0.55 } });
          render();
        };
      });
      return;
    }

    const wish = wishes[wishIdx];
    const wishPartner = recipients[wishIdx % recipients.length] || recipients[0];
    const selectedObjs = selectedIds.map(id => allPlt.find(x => x.id === id)).filter(Boolean);
    const hasWishMatch = selectedObjs.some(it => Array.isArray(it.bouquetTags) && it.bouquetTags.includes(wish.matchTag));
    const shown = filterCat === "all" ? allPlt : allPlt.filter(x => x.category === filterCat);
    const cats = [
      { id: "all", lbl: `全部 (${allPlt.length})` },
      { id: "seasonal_flowers", lbl: "🌸 四季花朵" },
      { id: "aromatic_herbs", lbl: "🌿 香氛草本" },
      { id: "campus_wonders", lbl: "🍀 校園奧秘" }
    ];
    const getShortBotanicalCue = (it) => {
      if (it.id === "tw_plt_28") return "🖼️ 安全畫卡";
      if (it.id === "tw_plt_25") return "🪴 迷你盆栽";
      const sTag = String(it.seasonTag || "").replace(/常見|開花|盛開/g, "").trim();
      const cTag = String(it.colorTag || "").split(/[・、／/]/)[0].trim();
      const scTag = String(it.scentTag || "").split(/[・、／/]/)[0].trim();
      if (sTag && cTag) return `${sTag}・${cTag}`.slice(0, 9);
      return (cTag || scTag || sTag || "自然花草").slice(0, 9);
    };

    ov.innerHTML = `
      <div ${fontAttr} class="dex-detail-card w-[95vw] max-w-[420px] max-h-[94dvh] flex flex-col rounded-3xl border-4 border-[#DFB98C] shadow-2xl overflow-hidden" style="background:#FFFBF3;">
        <!-- Warm Storybook Header -->
        <div class="px-3 py-2 bg-gradient-to-r from-[#F9E4C8] via-[#FCE7F3] to-[#F9E4C8] border-b-2 border-dashed border-[#D8AC7A] flex items-center justify-between gap-1.5 shrink-0">
          <span class="text-sm sm:text-base font-black text-[#6B4220] truncate">${_libWc("🎁")}手作花草木禮盒</span>
          <div class="flex items-center gap-1 shrink-0">
            <button id="btn-box-font" type="button" class="sanrio-btn px-2 py-1 rounded-full bg-white border border-[#D8AC7A] text-xs font-black text-[#6B4220]">${fontLbl}</button>
            <button id="btn-box-close" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-white border-2 border-[#D8AC7A] text-xs font-black text-[#6B4220]">關閉 ×</button>
          </div>
        </div>

        <div class="p-3 overflow-y-auto overscroll-contain space-y-2.5 flex-1" style="touch-action:pan-y;">
          <!-- Compact Partner Wish Note -->
          <div class="px-2.5 py-2 rounded-2xl bg-[#FFF4F8] border-2 border-[#F3C9D8] flex items-center gap-2">
            <div class="w-8 h-8 rounded-full bg-white border border-[#EAB0C6] overflow-hidden shrink-0">
              <img decoding="sync" src="${wishPartner.img}" alt="${escapeHtmlSafe(wishPartner.name)}" class="w-full h-full object-cover" />
            </div>
            <div class="min-w-0 flex-1 text-xs font-bold text-[#6E2D45] leading-snug">
              <div class="flex items-center gap-1.5 flex-wrap mb-0.5">
                <span class="font-black text-[#A3365D]">${wish.icon} ${escapeHtmlSafe(wishPartner.name)}的小心願</span>
                ${hasWishMatch ? `<span class="px-1.5 py-0.5 rounded-full bg-[#E3F6EC] border border-[#96D5B6] text-[#1D6046] text-[10px] font-black">✨ 好搭！</span>` : ""}
              </div>
              <div class="text-xs font-bold text-[#5C3A1E]">${escapeHtmlSafe(wish.text)}</div>
            </div>
            <button id="btn-box-wish" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-white hover:bg-[#FFF9FB] border border-[#EAB0C6] text-xs font-black text-[#8E3556] shrink-0 whitespace-nowrap">↻ 換靈感</button>
          </div>

          <!-- Safety Guard Instant Bubble (姑婆芋 / 仙人掌) -->
          ${safetyAlert ? `
            <div class="p-2.5 rounded-2xl bg-amber-50 border-2 border-amber-300 flex items-center gap-2 shadow-2xs">
              <div class="w-9 h-9 rounded-full bg-white border border-amber-300 overflow-hidden shrink-0">
                <img decoding="sync" src="${ASSETS.avatarPochacco}" alt="安全小警衛" class="w-full h-full object-cover" />
              </div>
              <div class="text-xs font-black text-amber-950 leading-snug flex-1">${escapeHtmlSafe(safetyAlert)}</div>
            </div>` : ""}

          <!-- Category Filter (enlarged .dex-filter-pill) -->
          <div class="flex flex-wrap gap-1.5">
            ${cats.map(c => `<button type="button" data-box-cat="${c.id}" class="box-cat-btn dex-filter-pill px-3 py-1 rounded-full font-black border ${filterCat === c.id ? "bg-[#FDE4ED] text-[#8E2A4A] border-[#E89EB8] shadow-2xs" : "bg-white text-[#5C3A1E] border-[#DFB98C]"}">${c.lbl}</button>`).join("")}
          </div>

          <!-- Seamless #FFFDF7 Plant Grid -->
          <div class="grid grid-cols-3 gap-2 pb-1">
            ${shown.map(it => {
              const pickIdx = selectedIds.indexOf(it.id);
              const picked = pickIdx >= 0;
              const dimmed = !picked && selectedIds.length >= 3;
              const cue = getShortBotanicalCue(it);
              return `
                <button type="button" data-box-pick="${escapeHtmlSafe(it.id)}" class="box-pick-btn sanrio-btn relative p-1.5 rounded-2xl bg-[#FFFDF7] border-2 ${picked ? "border-[#E385A4] ring-2 ring-[#F9D2DF]" : "border-[#E9D5B5] hover:border-[#E8A7BE]"} ${dimmed ? "opacity-50" : ""} flex flex-col items-center gap-1 shadow-2xs transition">
                  ${picked ? `<span class="absolute top-1 right-1 w-5 h-5 rounded-full bg-[#E1F5EB] border border-[#7CC9A7] text-[#1D6B4B] text-[11px] font-black flex items-center justify-center shadow-2xs">${pickIdx + 1}</span>` : ""}
                  <div class="w-full aspect-square rounded-xl bg-[#FFFDF7] flex items-center justify-center p-0.5 overflow-hidden">
                    <img src="${escapeHtmlSafe(it.image)}" alt="${escapeHtmlSafe(it.zh)}" loading="lazy" class="w-full h-full object-contain" style="mix-blend-mode:multiply;filter:brightness(1.04) contrast(1.02);-webkit-mask-image:radial-gradient(ellipse 76% 76% at 50% 50%, #000 66%, transparent 100%);mask-image:radial-gradient(ellipse 76% 76% at 50% 50%, #000 66%, transparent 100%);" />
                  </div>
                  <div class="text-xs font-black text-stone-800 leading-tight truncate w-full text-center">${escapeHtmlSafe(it.zh)}</div>
                  <div class="text-[10.5px] font-bold text-[#8A623C] leading-tight truncate w-full text-center">${escapeHtmlSafe(cue)}</div>
                </button>`;
            }).join("")}
          </div>
        </div>

        <!-- Sticky Bottom Warm-Wood 3-Slot Tray + Pack CTA -->
        <div class="px-3 py-2.5 bg-[#F7ECDC] border-t-2 border-[#DFB98C] flex items-center justify-between gap-2 shrink-0 shadow-[0_-4px_12px_rgba(120,78,38,0.08)]">
          <div class="flex items-center gap-1.5">
            ${[0, 1, 2].map(i => {
              const pid = selectedIds[i];
              const it = pid ? allPlt.find(x => x.id === pid) : null;
              if (it) {
                return `
                  <button type="button" data-box-rm="${escapeHtmlSafe(it.id)}" class="box-rm-btn relative w-12 h-12 rounded-xl bg-[#FFFDF7] border-2 border-[#E385A4] p-1 flex items-center justify-center shadow-2xs" title="點擊取消 ${escapeHtmlSafe(it.zh)}">
                    <img decoding="sync" src="${escapeHtmlSafe(it.image)}" alt="${escapeHtmlSafe(it.zh)}" class="w-full h-full object-contain" style="mix-blend-mode:multiply;" />
                    <span class="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#FCE1E6] border border-[#E593A5] text-[#9B2C42] text-[10px] font-black flex items-center justify-center leading-none">×</span>
                  </button>`;
              }
              return `<div class="w-12 h-12 rounded-xl border-2 border-dashed border-[#C79B6B] flex flex-col items-center justify-center text-[10px] font-black text-[#A77747]" style="background:rgba(255,253,247,0.9);"><span>${i + 1}</span></div>`;
            }).join("")}
          </div>
          <button id="btn-box-pack" type="button" ${selectedIds.length < 3 ? "disabled" : ""} class="sanrio-btn flex-1 py-2.5 px-3 rounded-2xl font-black text-xs sm:text-sm transition ${selectedIds.length === 3 ? "bg-gradient-to-r from-[#FCE1EB] to-[#FDE8D7] hover:from-[#F9D2E1] hover:to-[#FBDAC2] border-2 border-[#E398B4] text-[#7D2B4C] shadow-xs" : "bg-[#EFE6D8] border border-[#D8C3A6] text-[#9B8163] cursor-not-allowed"}">${selectedIds.length === 3 ? "✨ 綁緞帶裝盒！" : `還差 ${3 - selectedIds.length} 朵 (${selectedIds.length}/3)`}</button>
        </div>
      </div>`;

    ov.onclick = (ev) => { if (ev.target === ov) closeStudio(); };
    ov.querySelector("#btn-box-close").onclick = () => { SFX.click(); closeStudio(); };
    ov.querySelector("#btn-box-font").onclick = () => {
      SFX.click();
      if (typeof cycleModalLocalFont === "function") cycleModalLocalFont();
      else _modalLocalFontStep = ((_modalLocalFontStep || 0) + 1) % 3;
      render();
    };
    ov.querySelector("#btn-box-wish").onclick = () => { SFX.click(); wishIdx = (wishIdx + 1) % wishes.length; render(); };
    ov.querySelectorAll(".box-cat-btn").forEach(b => {
      b.onclick = () => { SFX.click(); filterCat = b.getAttribute("data-box-cat") || "all"; render(); };
    });
    ov.querySelectorAll(".box-rm-btn").forEach(b => {
      b.onclick = () => {
        SFX.click();
        const pid = b.getAttribute("data-box-rm");
        selectedIds = selectedIds.filter(x => x !== pid);
        if (!selectedIds.includes("tw_plt_28") && !selectedIds.includes("tw_plt_25")) safetyAlert = "";
        render();
      };
    });
    ov.querySelectorAll(".box-pick-btn").forEach(b => {
      b.onclick = () => {
        const pid = b.getAttribute("data-box-pick");
        if (selectedIds.includes(pid)) {
          SFX.click();
          selectedIds = selectedIds.filter(x => x !== pid);
          if (!selectedIds.includes("tw_plt_28") && !selectedIds.includes("tw_plt_25")) safetyAlert = "";
          render();
          return;
        }
        if (selectedIds.length >= 3) { SFX.wrong(); return; }
        SFX.click();
        selectedIds.push(pid);
        if (pid === "tw_plt_28") {
          safetyAlert = "🛡️ 安全小警衛提醒：姑婆芋汁液碰了會癢癢，等等幫你轉成「🖼️ 安全觀察畫卡」裝進木禮盒喔！";
        } else if (pid === "tw_plt_25") {
          safetyAlert = "🛡️ 安全小警衛提醒：仙人掌刺刺會扎手，等等幫你換成「🪴 迷你觀察盆栽」裝進木禮盒喔！";
        }
        render();
      };
    });
    const packBtn = ov.querySelector("#btn-box-pack");
    if (packBtn) packBtn.onclick = () => {
      if (selectedIds.length < 3) return;
      SFX.win();
      resultItems = selectedIds.map(id => allPlt.find(x => x.id === id)).filter(Boolean);
      giftedRecipient = null;
      if (typeof confetti === "function") confetti({ particleCount: 45, spread: 60, origin: { y: 0.55 } });
      render();
    };
  };

  render();
}

function openPlantPressGame(onDone = null) {
  const allPlt = Array.isArray(window.SANRIO_PLANTS_POKEDEX) ? window.SANRIO_PLANTS_POKEDEX : [];
  if (allPlt.length < 3) return;
  if (typeof window._closePlantPressOverlay === "function") {
    try { window._closePlantPressOverlay(true); } catch (_) {}
  }
  const oldOv = document.getElementById("plant-press-overlay");
  if (oldOv) oldOv.remove();

  const ov = document.createElement("div");
  ov.id = "plant-press-overlay";
  ov.className = "fixed inset-0 flex items-center justify-center p-2.5 sm:p-4 overscroll-none";
  ov.style.zIndex = "9999";
  ov.style.backgroundColor = "rgba(0,0,0,0.55)";
  ov.style.touchAction = "none";
  document.body.appendChild(ov);
  if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();

  const timers = [];
  const clearTimers = () => { while (timers.length) clearTimeout(timers.pop()); };

  const closePress = (silent = false) => {
    clearTimers();
    if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
    window._closePlantPressOverlay = null;
    if (ov && ov.parentNode) ov.remove();
    if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
    if (!silent && typeof onDone === "function") onDone();
  };
  window._closePlantPressOverlay = closePress;

  const PAPER_THEMES = {
    ivory: { label: "📄 象牙棉紙", bg: "#FFFDF7", border: "#DFC8A6", stampFrame: "#F7EFE1" },
    kraft: { label: "📜 復古牛皮", bg: "#F6E7CF", border: "#C89D6C", stampFrame: "#EFE0C6" },
    sakura:{ label: "🌸 淡粉櫻紙", bg: "#FFF2F6", border: "#F3B6CA", stampFrame: "#FDE7EE" }
  };
  const SEALS = [
    { id: "sakura", icon: "🌸", label: "櫻花蠟封" },
    { id: "leaf",   icon: "🌿", label: "葉片蠟封" },
    { id: "star",   icon: "✨", label: "星光蠟封" }
  ];

  const cinName = (typeof resolveHeroStoryText === "function") ? resolveHeroStoryText("{{CIN_ZH}}") : "雲朵好友";
  const mailTargets = [
    { id: "far_friend", name: "遠方的好朋友", icon: "💌", img: "" },
    { id: "purin", name: "布丁狗", icon: "🍮", img: ASSETS.avatarPurin },
    { id: "pochacco", name: "帕恰狗", icon: "🐾", img: ASSETS.avatarPochacco }
  ];
  if (state && (state.cinnamorollUnlocked || state.cinnamonUnlocked)) {
    mailTargets.push({ id: "cinnamon", name: cinName, icon: "☁️", img: ASSETS.avatarCinnamon });
  }

  const buildTraitText = (item) => {
    const rawTags = Array.isArray(item.tags) && item.tags.length ? item.tags.join("・") : (item.featureBadge || item.colorTag || "自然觀察");
    const extra = item.scentTag ? `（${item.scentTag}）` : (item.seasonTag ? `（${item.seasonTag}）` : "");
    let s = `${rawTags}${extra}`;
    const base = String(item.zh || "").split("（")[0].trim();
    if (item.zh) s = s.split(item.zh).join("這種花草");
    if (base && base !== item.zh) s = s.split(base).join("這種花草");
    return s;
  };

  let catFilter = "all";
  let roundPlants = [];
  let slips = [];
  let matched = {}; // plantId -> slipObj
  let selectedSlipId = null;
  let selectedPlantId = null;
  let justMatchedPlantId = null;
  let roundToken = 0;
  let gentleHint = "";
  let phase = "match"; // "match" | "pressing" | "postcard"
  let paperKey = "ivory";
  let sealKey = "sakura";
  let chosenTargetId = "far_friend";
  let mailedTarget = null;

  const dealNewRound = () => {
    clearTimers();
    const pool = catFilter === "all" ? [...allPlt] : allPlt.filter(x => x.category === catFilter);
    const shuffled = pool.sort(() => Math.random() - 0.5);
    const chosen = [];
    for (const p of shuffled) {
      if (chosen.length >= 3) break;
      if (chosen.some(c => c.compareWith === p.id || p.compareWith === c.id)) continue;
      chosen.push(p);
    }
    while (chosen.length < 3 && shuffled.length) {
      const next = shuffled.find(x => !chosen.some(c => c.id === x.id));
      if (!next) break;
      chosen.push(next);
    }
    roundPlants = chosen;
    slips = chosen.map(p => ({ id: p.id, text: buildTraitText(p), plant: p })).sort(() => Math.random() - 0.5);
    roundToken += 1;
    matched = {};
    selectedSlipId = null;
    selectedPlantId = chosen[0] ? chosen[0].id : null;
    justMatchedPlantId = null;
    gentleHint = "";
    phase = "match";
    mailedTarget = null;
  };
  dealNewRound();

  const splitTraitParts = (txt) => {
    const s = String(txt || "");
    const idx = s.indexOf("（");
    if (idx > 0) {
      return { main: s.slice(0, idx).trim(), sub: s.slice(idx).replace(/[（）]/g, "").trim() };
    }
    return { main: s, sub: "" };
  };

  const tryMatch = (plantId, slipId) => {
    if (!plantId || !slipId) return;
    if (matched[plantId]) return;
    const slip = slips.find(s => s.id === slipId);
    if (!slip) return;
    if (plantId === slipId) {
      SFX.win();
      matched[plantId] = slip;
      selectedSlipId = null;
      justMatchedPlantId = plantId;
      selectedPlantId = plantId;
      gentleHint = "";
      render();
      const myTok = roundToken;
      const nextPlant = roundPlants.find(p => !matched[p.id]);
      if (nextPlant) {
        timers.push(setTimeout(() => {
          if (!ov.isConnected || roundToken !== myTok || phase !== "match") return;
          if (justMatchedPlantId === plantId) justMatchedPlantId = null;
          if (!selectedPlantId || matched[selectedPlantId]) {
            const stillNext = roundPlants.find(p => !matched[p.id]);
            selectedPlantId = stillNext ? stillNext.id : plantId;
          }
          render();
        }, 650));
      }
    } else {
      SFX.wrong();
      gentleHint = `🐾 帕恰狗提醒：這張紙條寫著「${slip.text}」，再看看現在亮著的那株符不符合喔！`;
      selectedSlipId = null;
      selectedPlantId = plantId;
      render();
    }
  };

  const getMailReplyText = (targetObj, plants) => {
    const names = plants.map(p => p.zh).join("・");
    if (targetObj.id === "far_friend") {
      return `🕊️ 郵差小鳥已經帶著你的「${names}」復古押花明信片飛向遠方囉！收到的好朋友打開信封時，一定會聞到淡淡花香、露出大大的微笑呢 💌✨`;
    }
    if (targetObj.id === "pochacco") {
      return `🐾 帕恰狗回信：「收到你的『${names}』手工押花明信片啦！每一株的特徵都標得好清楚，我要貼在小屋牆上天天欣賞！」`;
    }
    if (targetObj.id === "cinnamon") {
      return `☁️ ${cinName} 回信：「哇～這張『${names}』押花明信片像魔法繪本一樣美！謝謝你寄給我這麼溫柔的自然禮物！」`;
    }
    return `🍮 布丁狗回信：「收到你的『${names}』押花明信片囉！我把它夾進最喜歡的繪本裡當書籤，每次翻書都會想起你喔！」`;
  };

  const render = () => {
    const curStepFont = (typeof _modalLocalFontStep === "number") ? _modalLocalFontStep : 0;
    const fontAttr = curStepFont === 2 ? 'data-local-font="xl"' : (curStepFont === 1 ? 'data-local-font="lg"' : "");
    const fontLbl = curStepFont === 2 ? "A++" : (curStepFont === 1 ? "A+ 大" : "A+");

    if (phase === "pressing") {
      ov.onclick = null;
      ov.innerHTML = `
        <div class="w-[88vw] max-w-[340px] rounded-3xl border-4 border-[#DFB98C] bg-[#FFFDF7] p-6 text-center space-y-3 shadow-2xl">
          <img src="${ASSETS.iconModalBook}" alt="" class="w-16 h-16 mx-auto object-contain sprite-cutout animate-bounce" />
          <div class="text-base font-black text-[#6B4220]">正在輕輕壓製復古植物押花…</div>
          <div class="text-xs font-bold text-stone-500">把三株花草的色彩與特徵，一起封存進棉紙明信片裡！</div>
        </div>`;
      return;
    }

    if (phase === "postcard") {
      const pt = PAPER_THEMES[paperKey] || PAPER_THEMES.ivory;
      const stripPlantAlias = (s) => String(s || "").replace(/[（(].*?[）)]/g, "").trim();
      ov.innerHTML = `
        <div ${fontAttr} class="dex-detail-card w-[96vw] max-w-[436px] max-h-[95dvh] flex flex-col rounded-3xl border-4 border-[#DFB98C] shadow-2xl overflow-hidden" style="background:#FFFDF9;">
          <div class="px-3.5 py-2.5 bg-gradient-to-r from-[#FBF0DE] via-[#FFF6E5] to-[#FCEBF2] border-b-2 border-dashed border-[#DFB98C] flex items-center justify-between gap-2 shrink-0">
            <span class="text-base font-black text-[#5C3A1E] flex items-center gap-1.5">
              <img decoding="sync" src="./assets/images/icon_mail_new.webp" alt="" class="w-5 h-5 object-contain" />
              <span>復古植物押花明信片</span>
            </span>
            <button id="btn-prs-close" type="button" class="sanrio-btn px-3 py-1 rounded-full bg-white border-2 border-[#DFB98C] text-xs font-black text-[#5C3A1E]">關閉 ×</button>
          </div>
          <div class="p-3.5 overflow-y-auto overscroll-contain space-y-3 flex-1" style="touch-action:pan-y;">
            <!-- Vintage Hand-Drawn 3-Slot Botanical Pressed-Flower Postcard (v6.28.0: seamless multiply + italic serif EN + crisp ZH) -->
            <div class="space-y-2">
              <div class="relative w-full aspect-[4/3] rounded-2xl overflow-hidden shadow-md border-2 border-[#D9B181] select-none bg-[#FFFDF7]">
                <img loading="lazy" decoding="async" src="./assets/images/pokedex3/plant_postcard_bg.webp" alt="復古植物押花明信片" class="absolute inset-0 w-full h-full object-cover object-center" />
                ${paperKey !== "ivory" ? `<div class="absolute inset-0 pointer-events-none" style="background:${paperKey === "kraft" ? "rgba(212,170,116,0.18)" : "rgba(246,170,204,0.16)"};"></div>` : ""}

                ${mailedTarget ? `
                  <div class="absolute top-[6%] right-[6%] px-2.5 py-0.5 rounded-full border-2 border-rose-500/85 text-rose-800 text-[11px] font-black shadow-xs" style="background:rgba(255,253,249,0.96); transform:rotate(-8deg);">
                    ✦ 已寄出
                  </div>` : ""}

                <!-- 3 Lace Specimen Slots (v6.28.1: radial feather mask melts seam on all 3 papers + centered ZH ribbon) -->
                ${roundPlants.map((p, idx) => {
                  const leftPct = idx === 0 ? "9.5%" : (idx === 1 ? "37.8%" : "66.2%");
                  const zhShort = stripPlantAlias(p.zh);
                  return `
                    <div class="absolute flex flex-col items-center justify-between pointer-events-none" style="left:${leftPct}; top:22.2%; width:24.2%; height:66.5%;">
                      <div class="w-full h-[62%] flex items-center justify-center px-1 pt-0.5">
                        <img decoding="sync" src="${escapeHtmlSafe(p.image)}" alt="${escapeHtmlSafe(p.zh)}" class="w-full h-full object-contain" style="mix-blend-mode:multiply;filter:brightness(1.04) contrast(1.03);-webkit-mask-image:radial-gradient(ellipse 72% 72% at 50% 50%, #000 62%, transparent 100%);mask-image:radial-gradient(ellipse 72% 72% at 50% 50%, #000 62%, transparent 100%);" />
                      </div>
                      <div class="w-full px-0.5 text-center leading-tight -mt-1" style="font-family:Georgia,'Times New Roman',serif; font-style:italic;">
                        <div class="${String(p.en || "").length > 12 ? "text-[9.5px] sm:text-[10.5px]" : "text-[11px] sm:text-[12px]"} font-bold text-[#6E4A28] leading-tight w-full break-words">${escapeHtmlSafe(p.en)}</div>
                      </div>
                      <div class="w-[88%] h-[20%] flex items-center justify-center text-center leading-none px-1" style="transform:translateY(3.5px);">
                        <div class="${zhShort.length >= 5 ? "text-[10.5px] sm:text-[11.5px] tracking-tight" : "text-[12px] sm:text-[13px]"} font-black text-[#4E3119] whitespace-nowrap">${escapeHtmlSafe(zhShort)}</div>
                      </div>
                    </div>`;
                }).join("")}
              </div>

              <!-- 1-Tap Paper Switcher + English Audio -->
              <div class="flex items-center justify-between gap-2">
                <button id="btn-prs-say-en" type="button" class="sanrio-btn px-3 py-1.5 rounded-full bg-[#EFF7FC] hover:bg-[#E1F1FA] border border-[#BBD9EC] text-[#1F5373] text-[13px] font-black shrink-0 inline-flex items-center gap-1"><img decoding="sync" src="./assets/images/icons/icon_ui_speaker.webp?v=2" alt="" class="w-4 h-4 object-contain" /><span>聽三株英文</span></button>
                <span class="text-xs font-bold text-[#7A512A]">目前紙質：${pt.label}</span>
              </div>
              <div class="grid grid-cols-3 gap-2">
                ${Object.entries(PAPER_THEMES).map(([k, v]) => `
                  <button type="button" data-prs-paper="${k}" class="prs-paper-btn sanrio-btn py-2 px-1.5 rounded-2xl text-[13px] font-black border-2 ${paperKey === k ? "bg-[#F7E8D0] text-[#4E3119] border-[#C89D6C] shadow-2xs" : "bg-white text-stone-700 border-[#EAD8C0] hover:bg-amber-50/60"}">${v.label}</button>`).join("")}
              </div>
            </div>

            <!-- Starlight Postbox Ending -->
            ${mailedTarget ? `
              <div class="p-3.5 rounded-2xl bg-[#FFF9F2] border-2 border-[#EED3DC] flex items-center gap-3 shadow-2xs">
                ${mailedTarget.img
                  ? `<div class="w-12 h-12 rounded-full bg-white border-2 border-[#E99CB3] overflow-hidden shrink-0"><img decoding="sync" src="${mailedTarget.img}" alt="${escapeHtmlSafe(mailedTarget.name)}" class="w-full h-full object-cover" /></div>`
                  : `<div class="w-12 h-12 rounded-full bg-white border-2 border-[#E99CB3] flex items-center justify-center text-2xl shrink-0">🕊️</div>`}
                <div class="text-sm font-bold text-stone-800 leading-relaxed flex-1">
                  ${escapeHtmlSafe(getMailReplyText(mailedTarget, roundPlants))}
                </div>
              </div>` : `
              <div class="p-3 rounded-2xl bg-[#FFFDF9] border-2 border-[#EED3B1] space-y-2.5">
                <div class="text-sm font-black text-center text-[#5C3A1E] flex items-center justify-center gap-1.5">
                  <img decoding="sync" src="./assets/images/icon_mail_new.webp" alt="" class="w-5 h-5 object-contain" />
                  <span>選擇收件人，寄出押花明信片</span>
                </div>
                <div class="grid grid-cols-2 gap-2">
                  ${mailTargets.map(t => `
                    <button type="button" data-prs-to="${t.id}" class="prs-to-btn sanrio-btn py-2.5 px-2.5 rounded-2xl text-sm font-black border-2 flex items-center justify-center gap-1.5 ${chosenTargetId === t.id ? "bg-[#FDE2EA] text-[#8E2A4A] border-[#E495AE] shadow-2xs" : "bg-white text-stone-800 border-[#EAD4B6] hover:bg-amber-50/60"}">
                      ${t.img ? `<img decoding="sync" src="${t.img}" alt="" class="w-6 h-6 rounded-full object-cover shrink-0" />` : `<span>${t.icon}</span>`}
                      <span class="truncate">${escapeHtmlSafe(t.name)}</span>
                    </button>`).join("")}
                </div>
                <button id="btn-prs-send" type="button" class="sanrio-btn w-full py-3 rounded-2xl bg-gradient-to-r from-[#FCE1EB] to-[#FDE8D7] hover:from-[#F9D2E1] hover:to-[#FBDAC2] border-2 border-[#E398B4] text-[#7D2B4C] text-[15px] font-black shadow-xs flex items-center justify-center gap-1.5">
                  <img decoding="sync" src="./assets/images/icon_mail_new.webp" alt="" class="w-5 h-5 object-contain" />
                  <span>投進星光郵筒・寄出明信片！</span>
                </button>
              </div>`}

            <div class="grid grid-cols-2 gap-2">
              <button id="btn-prs-again" type="button" class="sanrio-btn py-2.5 rounded-2xl bg-[#FFFDF9] hover:bg-amber-50/70 border-2 border-[#DFB98C] text-[#5C3A1E] text-sm font-black">${_libWc("🔄")}再做一張新押花</button>
              <button id="btn-prs-back" type="button" class="sanrio-btn py-2.5 rounded-2xl bg-[#FFFDF9] hover:bg-emerald-50/70 border-2 border-[#BEE0CE] text-[#225840] text-sm font-black">${_libWc("📚")}回圖鑑</button>
            </div>
          </div>
        </div>`;

      ov.onclick = (ev) => { if (ev.target === ov) closePress(); };
      ov.querySelector("#btn-prs-close").onclick = () => { SFX.click(); closePress(); };
      ov.querySelector("#btn-prs-back").onclick = () => { SFX.click(); closePress(); };
      ov.querySelector("#btn-prs-again").onclick = () => { SFX.click(); dealNewRound(); render(); };
      ov.querySelector("#btn-prs-say-en").onclick = () => {
        SFX.click();
        const phrase = roundPlants.map(p => p.en).join(", ");
        if (typeof speakEnglishSmart === "function") speakEnglishSmart(phrase, { rate: 0.88 });
        else if (typeof speakText === "function") speakText(phrase, "en-US");
      };
      ov.querySelectorAll(".prs-paper-btn").forEach(b => { b.onclick = () => { SFX.click(); paperKey = b.getAttribute("data-prs-paper") || "ivory"; render(); }; });
      ov.querySelectorAll(".prs-to-btn").forEach(b => { b.onclick = () => { SFX.click(); chosenTargetId = b.getAttribute("data-prs-to") || "far_friend"; render(); }; });
      const sendBtn = ov.querySelector("#btn-prs-send");
      if (sendBtn) sendBtn.onclick = () => {
        SFX.win();
        mailedTarget = mailTargets.find(t => t.id === chosenTargetId) || mailTargets[0];
        grantPokedexDailyPraise("寄出押花明信片");
        if (typeof confetti === "function") confetti({ particleCount: 50, spread: 60, origin: { y: 0.55 } });
        render();
      };
      return;
    }

    const matchedCnt = Object.keys(matched).length;
    const allMatched = matchedCnt >= roundPlants.length;
    const themeCats = [
      { id: "all", lbl: `<img decoding="sync" src="./assets/images/icons/icon_mode_monopoly.webp" alt="" class="w-4 h-4 object-contain inline-block align-middle mr-0.5" />隨機` },
      { id: "seasonal_flowers", lbl: "🌸 花朵" },
      { id: "aromatic_herbs", lbl: "🌿 草本" },
      { id: "campus_wonders", lbl: "🍀 校園" }
    ];
    const heroPlant = roundPlants.find(p => p.id === selectedPlantId) || roundPlants.find(p => !matched[p.id]) || roundPlants[0];
    const heroIdx = heroPlant ? roundPlants.findIndex(p => p.id === heroPlant.id) : 0;
    const heroMatched = heroPlant ? !!matched[heroPlant.id] : false;
    const heroJustMatched = heroPlant && justMatchedPlantId === heroPlant.id;

    ov.innerHTML = `
      <div ${fontAttr} class="dex-detail-card w-[95vw] max-w-[430px] max-h-[94dvh] flex flex-col rounded-3xl border-4 border-[#D9B181] shadow-2xl overflow-hidden" style="background:#FFFBF3;">
        <div class="px-3 py-2 bg-gradient-to-r from-[#F9E4C8] via-[#FEF3C7] to-[#FCE7F3] border-b-2 border-dashed border-[#D8AC7A] flex items-center justify-between gap-1.5 shrink-0">
          <span class="text-sm sm:text-base font-black text-[#6B4220] truncate">✉️ 押花標本配對室</span>
          <div class="flex items-center gap-1 shrink-0">
            <button id="btn-prs-font" type="button" class="sanrio-btn px-2 py-1 rounded-full bg-white border border-[#D8AC7A] text-xs font-black text-[#6B4220]">${fontLbl}</button>
            <button id="btn-prs-close" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-white border-2 border-[#D8AC7A] text-xs font-black text-[#6B4220]">關閉 ×</button>
          </div>
        </div>

        <div class="p-3 overflow-y-auto overscroll-contain space-y-2.5 flex-1" style="touch-action:pan-y;">
          <div class="flex items-center justify-between gap-1.5 flex-wrap">
            <div class="flex items-center gap-1 flex-wrap">
              ${themeCats.map(c => `<button type="button" data-prs-cat="${c.id}" class="prs-cat-btn dex-filter-pill px-2.5 py-1 rounded-full font-black border inline-flex items-center ${catFilter === c.id ? "bg-[#FDECC8] text-[#7A4B0E] border-[#DFAC5B] shadow-2xs" : "bg-white text-stone-700 border-[#DFB98C]"}">${c.lbl}</button>`).join("")}
            </div>
            <button id="btn-prs-reroll" type="button" class="sanrio-btn shrink-0 px-2.5 py-1 rounded-full bg-white hover:bg-amber-50 border border-[#DFB98C] text-xs font-black text-[#6B4220]">↻ 換三株</button>
          </div>

          <div class="px-2.5 py-1.5 rounded-xl bg-[#FFFDF9] border border-[#ECD6B5] text-xs sm:text-sm font-black text-[#6B4220] text-center">
            ${allMatched ? "✨ 全部貼好囉！按下面製作押花明信片！" : "👇 幫大圖選下面對的紙條貼上！"}
          </div>

          <!-- Hero Spotlight Stage (~190px) -->
          ${heroPlant ? `
            <div class="relative rounded-2xl bg-[#FFFDF7] border-2 ${heroMatched ? "border-[#84C9A8] bg-[#F2FBF6]" : "border-[#E398B4] ring-2 ring-[#FCE2EC]"} px-3 py-2 flex flex-col items-center justify-center shadow-2xs transition" style="min-height:186px;">
              <div class="w-full flex items-center justify-between gap-1.5 mb-1">
                <span class="px-2 py-0.5 rounded-full text-xs font-black border ${heroMatched ? "bg-[#E4F7ED] border-[#9FD7BA] text-[#1E5D46]" : "bg-[#FFF0F4] border-[#F2B5C7] text-[#9E3554]"}">
                  ${heroJustMatched ? "✨ 貼對囉！" : (heroMatched ? `✓ 第 ${heroIdx + 1} 株已完成` : `第 ${heroIdx + 1}/3 株・等待貼紙條`)}
                </span>
                ${heroMatched ? `<span class="text-sm font-black text-[#1E5D46]">${escapeHtmlSafe(heroPlant.zh)}</span>` : `<span class="text-xs font-bold text-[#8E6236]">仔細觀察葉片與花型</span>`}
              </div>
              <div class="w-[156px] h-[156px] sm:w-[168px] sm:h-[168px] flex items-center justify-center overflow-hidden">
                <img decoding="sync" src="${escapeHtmlSafe(heroPlant.image)}" alt="植物標本大圖" class="w-full h-full object-contain ${heroJustMatched ? "animate-bounce" : ""}" style="mix-blend-mode:multiply;" />
              </div>
            </div>` : ""}

          <!-- Compact 3-Plant Mini Thumbnail Strip -->
          <div class="grid grid-cols-3 gap-1.5">
            ${roundPlants.map((p, idx) => {
              const mSlip = matched[p.id];
              const isSel = heroPlant && heroPlant.id === p.id;
              return `
                <button type="button" data-prs-plant="${escapeHtmlSafe(p.id)}" class="prs-plant-btn sanrio-btn px-2 py-1.5 rounded-xl bg-[#FFFDF7] border-2 ${mSlip ? "border-[#84C9A8] bg-[#EFFAF4]" : (isSel ? "border-[#E37A96] bg-[#FFF4F7] ring-1 ring-[#F9C6D4]" : "border-[#DFB98C] hover:border-amber-500")} flex items-center gap-1.5 shadow-2xs transition min-w-0">
                  <div class="w-9 h-9 rounded-lg bg-[#FFFDF7] shrink-0 flex items-center justify-center overflow-hidden">
                    <img decoding="sync" src="${escapeHtmlSafe(p.image)}" alt="植物縮圖" class="w-full h-full object-contain" style="mix-blend-mode:multiply;" />
                  </div>
                  <div class="min-w-0 flex-1 text-left leading-tight">
                    <div class="text-xs font-black truncate ${mSlip ? "text-[#1E5D46]" : (isSel ? "text-[#9E3554]" : "text-[#6B4220]")}">${mSlip ? escapeHtmlSafe(p.zh) : `標本 #${idx + 1}`}</div>
                    <div class="text-[10.5px] font-bold ${mSlip ? "text-[#2E7D5C]" : "text-[#9A6F43]"}">${mSlip ? "✓ 已貼好" : (isSel ? "目前大圖" : "點我切換")}</div>
                  </div>
                </button>`;
            }).join("")}
          </div>

          <!-- Gentle Hint Bubble -->
          ${gentleHint ? `
            <div class="px-3 py-2 rounded-2xl bg-[#FFF8E6] border-2 border-[#E6C584] text-xs sm:text-sm font-black text-[#6B4220] leading-snug">
              ${escapeHtmlSafe(gentleHint)}
            </div>` : ""}

          <!-- Bottom 3 Kraft-Paper Trait Slips -->
          <div class="space-y-1.5">
            <div class="text-xs font-black text-[#7A512A]">🏷️ 特徵小紙條（已配對 ${matchedCnt}/3）</div>
            ${slips.map(s => {
              const used = !!matched[s.id];
              const isSel = selectedSlipId === s.id;
              const parts = splitTraitParts(s.text);
              return `
                <button type="button" data-prs-slip="${escapeHtmlSafe(s.id)}" ${used ? "disabled" : ""} class="prs-slip-btn sanrio-btn w-full px-3 py-2.5 rounded-2xl border-2 text-left flex items-center justify-between gap-2 transition ${used ? "bg-[#EFFAF4] border-[#A6D8BE] text-[#266047] opacity-70" : (isSel ? "bg-[#FFF0F4] border-[#E37A96] text-[#8E2A4A] ring-2 ring-[#F9C6D4]" : "bg-[#FAF0DF] border-[#D8B282] text-[#5C3A1E] hover:border-amber-500")}">
                  <div class="min-w-0 flex-1">
                    <div class="text-sm font-black leading-snug">${escapeHtmlSafe(parts.main)}</div>
                    ${parts.sub ? `<div class="text-xs font-bold ${used ? "text-[#3B7D60]" : "text-[#8A623C]"} mt-0.5">${escapeHtmlSafe(parts.sub)}</div>` : ""}
                  </div>
                  <span class="px-2.5 py-1 rounded-full text-xs font-black shrink-0 border ${used ? "bg-[#E4F7ED] border-[#9FD7BA] text-[#1E5D46]" : (isSel ? "bg-[#FDE2EA] border-[#E37A96] text-[#8E2A4A]" : "bg-[#FFF6DC] border-[#E0B96B] text-[#6B4220]")}">${used ? "✓ 已貼" : (isSel ? "📌 已選" : "貼上")}</span>
                </button>`;
            }).join("")}
          </div>

          <!-- Press Action CTA -->
          <button id="btn-prs-make" type="button" ${allMatched ? "" : "disabled"} class="sanrio-btn w-full py-2.5 rounded-2xl font-black text-sm shadow-xs transition ${allMatched ? "bg-gradient-to-r from-[#FCE1EB] to-[#FDE8D7] hover:from-[#F9D2E1] hover:to-[#FBDAC2] border-2 border-[#E398B4] text-[#7D2B4C]" : "bg-[#EFE6D8] border border-[#D8C3A6] text-[#9B8163] cursor-not-allowed"}">
            ${allMatched ? "🌸 製作押花明信片！" : `🌸 配對完成即可製作押花 (${matchedCnt}/3)`}
          </button>
        </div>
      </div>`;

    ov.onclick = (ev) => { if (ev.target === ov) closePress(); };
    ov.querySelector("#btn-prs-close").onclick = () => { SFX.click(); closePress(); };
    ov.querySelector("#btn-prs-font").onclick = () => {
      SFX.click();
      if (typeof cycleModalLocalFont === "function") cycleModalLocalFont();
      else _modalLocalFontStep = ((_modalLocalFontStep || 0) + 1) % 3;
      render();
    };
    ov.querySelector("#btn-prs-reroll").onclick = () => { SFX.click(); dealNewRound(); render(); };
    ov.querySelectorAll(".prs-cat-btn").forEach(b => {
      b.onclick = () => { SFX.click(); catFilter = b.getAttribute("data-prs-cat") || "all"; dealNewRound(); render(); };
    });
    ov.querySelectorAll(".prs-slip-btn").forEach(b => {
      b.onclick = () => {
        const sid = b.getAttribute("data-prs-slip");
        if (matched[sid]) return;
        SFX.click();
        if (selectedPlantId) {
          tryMatch(selectedPlantId, sid);
        } else {
          selectedSlipId = (selectedSlipId === sid) ? null : sid;
          render();
        }
      };
    });
    ov.querySelectorAll(".prs-plant-btn").forEach(b => {
      b.onclick = () => {
        const pid = b.getAttribute("data-prs-plant");
        SFX.click();
        justMatchedPlantId = null;
        if (!matched[pid] && selectedSlipId) {
          tryMatch(pid, selectedSlipId);
        } else {
          selectedPlantId = pid;
          render();
        }
      };
    });
    const makeBtn = ov.querySelector("#btn-prs-make");
    if (makeBtn) makeBtn.onclick = () => {
      if (!allMatched || phase !== "match") return;
      SFX.win();
      phase = "pressing";
      render();
      timers.push(setTimeout(() => {
        if (!ov.isConnected || phase !== "pressing") return;
        phase = "postcard";
        if (typeof confetti === "function") confetti({ particleCount: 55, spread: 65, origin: { y: 0.55 } });
        render();
      }, 600));
    };
  };

  render();
}

function openPlantWalkBingoModal(onDone = null) {
  openPlantPressGame(onDone);
}

// ============================================================================

function ensureAnimalPassport() {
  if (!state.animalPassport || typeof state.animalPassport !== "object") {
    state.animalPassport = { seen: [], wish: [], secretClicks: [], badges: [] };
  }
  if (!Array.isArray(state.animalPassport.seen)) state.animalPassport.seen = [];
  if (!Array.isArray(state.animalPassport.wish)) state.animalPassport.wish = [];
  if (!Array.isArray(state.animalPassport.secretClicks)) state.animalPassport.secretClicks = [];
  if (!Array.isArray(state.animalPassport.badges)) state.animalPassport.badges = [];
  return state.animalPassport;
}

function getAnimalMilestoneInfo(seenCount) {
  const meta = window.POKEDEX4_ANIMALS_META;
  const list = (meta && Array.isArray(meta.milestones)) ? meta.milestones : [
    { minCount: 0, title: "🌱 生態小新手", message: "歡迎來到台灣野生動物圖鑑！" },
    { minCount: 8, title: "🔍 保育小偵探", message: "你已經認識好多台灣野生好朋友！" },
    { minCount: 18, title: "🔭 台灣觀察家", message: "從高山到海洋都難不倒你！" },
    { minCount: 30, title: "🏅 守護台灣小大使", message: "恭喜認識全部 30 位台灣野生動物好朋友！" }
  ];
  let cur = list[0];
  for (const m of list) {
    if (seenCount >= (m.minCount || 0)) cur = m;
  }
  return {
    title: resolveHeroStoryText(cur.title || ""),
    message: resolveHeroStoryText(cur.message || "")
  };
}

function applyAnimalTtsFix(text) {
  let out = resolveHeroStoryText(String(text || ""));
  const fix = window.POKEDEX4_ANIMALS_TTS_FIX;
  if (fix && typeof fix === "object") {
    Object.keys(fix).forEach(k => {
      if (k && out.includes(k)) out = out.split(k).join(fix[k]);
    });
  }
  return out;
}

function renderAnimalEraserSvg() {
  return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true" class="inline-block shrink-0 align-text-bottom">
    <rect x="2.5" y="6.5" width="19" height="11" rx="3" fill="#FFFDF7" stroke="#92400E" stroke-width="1.8"/>
    <path d="M12 6.5H18.5C20.1569 6.5 21.5 7.84315 21.5 9.5V14.5C21.5 16.1569 20.1569 17.5 18.5 17.5H12V6.5Z" fill="#60A5FA" stroke="#92400E" stroke-width="1.8"/>
    <path d="M2.5 9.5C2.5 7.84315 3.84315 6.5 5.5 6.5H8.5V17.5H5.5C3.84315 17.5 2.5 16.1569 2.5 14.5V9.5Z" fill="#FDA4AF" stroke="#92400E" stroke-width="1.8"/>
  </svg>`;
}

function renderAnimalSizeBadgeHtml(item) {
  const meta = window.POKEDEX4_ANIMALS_META;
  const tier = (meta && meta.sizeTiers && meta.sizeTiers[item.sizeTier]) || { label: item.sizeLabel || "", icon: "📏", useEraserSvg: false };
  const iconHtml = tier.useEraserSvg
    ? renderAnimalEraserSvg()
    : `<span>${escapeHtmlSafe(tier.icon || "")}</span>`;
  return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-950 text-[10.5px] font-black whitespace-nowrap">${iconHtml}<span>${escapeHtmlSafe(tier.label || item.sizeLabel || "")}</span></span>`;
}

function getAnimalHabitatMeta(habId) {
  const meta = window.POKEDEX4_ANIMALS_META;
  const list = (meta && Array.isArray(meta.habitats)) ? meta.habitats : [];
  return list.find(h => h.id === habId) || { id: habId, icon: "🌿", label: "台灣棲地", shortLabel: "棲地", hintMiss: "再試試看別的家吧！" };
}

function openAnimalPokedexModal(animalId, filterCat = "all", onUpdated = null) {
  grantPokedexDailyPraise("探索動物圖鑑");
  const allAni = Array.isArray(window.SANRIO_ANIMALS_POKEDEX) ? window.SANRIO_ANIMALS_POKEDEX : [];
  if (!allAni.length) return;
  const pass = ensureAnimalPassport();

  let list = allAni;
  if (filterCat && filterCat !== "all") {
    if (filterCat === "seen") list = allAni.filter(x => pass.seen.includes(x.id));
    else if (filterCat === "wish") list = allAni.filter(x => pass.wish.includes(x.id));
    else list = allAni.filter(x => x.habitat === filterCat);
    if (!list.length) list = allAni;
  }

  let curIdx = list.findIndex(x => x.id === animalId);
  if (curIdx < 0) curIdx = 0;

  if (typeof window._closeAnimalPokedexModal === "function") {
    try { window._closeAnimalPokedexModal(true, true); } catch (_) {}
  }
  const existing = document.getElementById("animal-pokedex-overlay");
  if (existing) existing.remove();

  const ov = document.createElement("div");
  ov.id = "animal-pokedex-overlay";
  ov.className = "fixed inset-0 flex items-center justify-center p-2.5 backdrop-blur-xs";
  ov.style.zIndex = "95";
  ov.style.backgroundColor = "rgba(0,0,0,0.55)";
  ov.style.touchAction = "none";
  document.body.appendChild(ov);
  if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();

  let pushedHistory = false;
  try {
    if (!(typeof onlineRoom !== "undefined" && onlineRoom && !onlineRoom.finished)) {
      history.pushState({ animalModal: true }, "");
      pushedHistory = true;
    }
  } catch (e) {}

  let imgTapCount = 0;
  let toastMsg = "";
  let toastIcon = "";

  const onKeyDown = (ev) => {
    if (ev.key === "Escape") closeModalFn(false);
    else if (ev.key === "ArrowLeft") { SFX.click(); imgTapCount = 0; toastMsg = ""; toastIcon = ""; curIdx = (curIdx - 1 + list.length) % list.length; renderCard(); }
    else if (ev.key === "ArrowRight") { SFX.click(); imgTapCount = 0; toastMsg = ""; toastIcon = ""; curIdx = (curIdx + 1) % list.length; renderCard(); }
  };
  window.addEventListener("keydown", onKeyDown);

  const closeModalFn = (fromPopstate = false, silent = false) => {
    window.removeEventListener("keydown", onKeyDown);
    if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
    window._closeAnimalPokedexModal = null;
    if (ov && ov.parentNode) ov.remove();
    if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
    if (!silent && pushedHistory && !fromPopstate) {
      pushedHistory = false;
      try { if (history.state && history.state.animalModal) history.back(); } catch (e) {}
    }
    if (!silent && typeof onUpdated === "function") onUpdated();
  };
  window._closeAnimalPokedexModal = closeModalFn;

  const checkMilestoneCelebration = (beforeCount, afterCount) => {
    const thresholds = [8, 18, 30];
    const hit = thresholds.find(t => beforeCount < t && afterCount >= t);
    if (!hit) return;
    const ms = getAnimalMilestoneInfo(afterCount);
    if (typeof SFX.win === "function") SFX.win();
    if (typeof confetti === "function") confetti({ particleCount: 90, spread: 80, origin: { y: 0.55 } });
    toastIcon = "🎉";
    toastMsg = `新里程碑【${ms.title}】${ms.message}（已認識 ${afterCount} / ${allAni.length} 位台灣野生動物好朋友！）`;
    renderCard();
  };

  const renderCard = () => {
    const item = list[curIdx] || list[0];
    const isSeen = pass.seen.includes(item.id);
    const isWish = pass.wish.includes(item.id);
    const hab = getAnimalHabitatMeta(item.habitat);
    const nightGlow = !!(_animalNightMode && item.isNocturnal);
    const curStep = (typeof _modalLocalFontStep === "number") ? _modalLocalFontStep : 0;
    const fontAttr = curStep === 2 ? 'data-local-font="xl"' : (curStep === 1 ? 'data-local-font="lg"' : "");
    const fontLbl = curStep === 2 ? "A++" : (curStep === 1 ? "A+ 大" : "A+");
    const fontBtnCls = curStep > 0 ? "bg-[#FDECC8] text-[#7A4A0A] border-[#E5B85B]" : "bg-amber-50 text-amber-900 border-amber-300";

    ov.innerHTML = `
      <div id="animal-card" ${fontAttr} class="dex-detail-card w-[94vw] max-w-[390px] sm:max-w-[430px] max-h-[93dvh] flex flex-col rounded-3xl border-4 ${nightGlow ? "border-amber-400" : "border-teal-200"} shadow-2xl overflow-hidden" style="background:#FFFDF7;">
        <div class="px-3.5 pt-3 pb-1.5 flex items-center justify-between gap-1.5 shrink-0">
          <div class="flex items-center gap-1 flex-wrap min-w-0">
            <span class="px-2 py-0.5 rounded-full bg-[#D4F0EA] text-[#145549] text-[10.5px] font-black whitespace-nowrap border border-[#7AC2B4]">${hab.icon} ${escapeHtmlSafe(hab.shortLabel)}</span>
            ${renderAnimalSizeBadgeHtml(item)}
            ${item.isNocturnal ? `<span class="px-1.5 py-0.5 rounded-full bg-indigo-900 text-amber-200 text-[10px] font-black whitespace-nowrap">🌙 夜行</span>` : ""}
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button id="btn-ani-local-font" type="button" class="btn-detail-local-font sanrio-btn px-2.5 py-1 rounded-full border text-[11px] font-black whitespace-nowrap shadow-2xs ${fontBtnCls}" title="暫時放大圖卡文字（關閉後恢復預設）">${fontLbl}</button>
            <button id="btn-ani-close" type="button" aria-label="關閉" class="w-9 h-9 rounded-full bg-white hover:bg-teal-50 border-2 border-teal-200 text-stone-600 font-black text-base flex items-center justify-center shrink-0 shadow-xs">✕</button>
          </div>
        </div>

        <div class="px-4 pb-3 overflow-y-auto overscroll-contain space-y-2.5 flex-1" style="touch-action:pan-y;">
          <div class="flex flex-col items-center">
            <button id="btn-ani-tap" type="button" title="點圖放大＋小彩蛋！" class="relative w-[198px] h-[198px] sm:w-[214px] sm:h-[214px] rounded-2xl border-2 ${nightGlow ? "border-amber-300 shadow-md" : "border-teal-100 shadow-sm"} bg-[#FFFDF7] overflow-hidden flex items-center justify-center active:scale-95 transition-transform">
              <img id="ani-card-img" src="${escapeHtmlSafe(item.image)}" alt="${escapeHtmlSafe(item.zh)}" loading="lazy" decoding="async" class="w-full h-full object-contain" />
            </button>
            <div class="text-[10.5px] font-bold text-stone-400 mt-1">👆 點圖放大＋小彩蛋！</div>
            <div id="ani-toast-slot" class="${toastMsg ? "mt-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-50 via-teal-50 to-sky-50 border border-teal-300 text-teal-950 text-[11.5px] font-black text-center leading-snug" : "hidden"}">${toastIcon ? `<span class="mr-1">${escapeHtmlSafe(toastIcon)}</span>` : ""}${escapeHtmlSafe(toastMsg)}</div>
          </div>

          <div class="space-y-1.5 pt-0.5">
            <div class="flex items-baseline justify-between gap-2 flex-wrap">
              <div class="dex-detail-en font-black text-stone-800 leading-tight">${escapeHtmlSafe(item.zh)}</div>
              <div class="dex-detail-zh font-bold text-stone-500">${escapeHtmlSafe(item.en)}</div>
            </div>
            <div class="grid grid-cols-2 gap-1.5">
              <button id="btn-ani-say-zh" type="button" class="sanrio-btn py-1.5 px-2.5 rounded-full bg-[#D4F0EA] hover:bg-[#D4F0EA] text-[#145549] text-xs font-black shadow-xs whitespace-nowrap border border-[#7AC2B4]">${(typeof renderStickerIconHtml==="function")?renderStickerIconHtml("🔊","w-4 h-4 inline-block object-contain align-[-3px] mr-0.5"):"🔊"}聽小故事（中文）</button>
              <button id="btn-ani-say-en" type="button" class="sanrio-btn py-1.5 px-2.5 rounded-full bg-[#D7EFFA] hover:bg-[#D7EFFA] text-[#1A5478] text-xs font-black shadow-xs whitespace-nowrap border border-[#7DBBE0]">${(typeof renderStickerIconHtml==="function")?renderStickerIconHtml("🔊","w-4 h-4 inline-block object-contain align-[-3px] mr-0.5"):"🔊"}英文名稱</button>
            </div>
          </div>

          <div class="p-2.5 rounded-2xl bg-sky-50/80 border border-sky-200 text-[11.5px] font-bold text-sky-950 flex items-start justify-between gap-1.5">
            <div class="flex items-start gap-1.5 min-w-0">
              <span class="shrink-0">📍</span>
              <span><strong class="font-black">台灣常見地點：</strong>${escapeHtmlSafe(item.spotHint)}（${escapeHtmlSafe(item.dayNightLabel)}）</span>
            </div>
            <button id="btn-ani-say-spot" type="button" title="唸地點" class="sanrio-btn shrink-0 px-2 py-0.5 rounded-full bg-white border border-sky-300 text-sky-800 text-[10px] font-black">${(typeof renderStickerIconHtml==="function")?renderStickerIconHtml("🔊","w-4 h-4 object-contain"):"🔊"}</button>
          </div>

          <div class="p-3 rounded-2xl bg-white border-2 border-amber-100 dex-detail-prose font-bold text-stone-700">
            ${escapeHtmlSafe(item.story)}
          </div>

          ${item.nightWhisper ? `
            <div class="p-2.5 rounded-2xl ${nightGlow ? "bg-indigo-950 text-amber-100 border-2 border-amber-400" : "bg-indigo-50 text-indigo-950 border border-indigo-200"} text-xs font-bold leading-relaxed flex items-start justify-between gap-2">
              <span class="min-w-0">${escapeHtmlSafe(item.nightWhisper)}</span>
              <button id="btn-ani-say-night" type="button" title="唸夜行悄悄話" class="sanrio-btn shrink-0 px-2 py-0.5 rounded-full bg-white/90 border border-indigo-300 text-indigo-900 text-[10px] font-black">${(typeof renderStickerIconHtml==="function")?renderStickerIconHtml("🔊","w-4 h-4 object-contain"):"🔊"}</button>
            </div>` : ""}

          <div class="p-2.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-950 leading-relaxed">
            <div class="flex items-center justify-between gap-2 mb-0.5">
              <span class="font-black text-emerald-800">🤝 溫柔相處守則</span>
              <button id="btn-ani-say-rule" type="button" title="唸溫柔相處守則" class="sanrio-btn shrink-0 px-2 py-0.5 rounded-full bg-white border border-emerald-300 text-emerald-800 text-[10px] font-black">${(typeof renderStickerIconHtml==="function")?renderStickerIconHtml("🔊","w-4 h-4 inline-block object-contain align-[-3px] mr-0.5"):"🔊"}點我唸</button>
            </div>
            <div>${escapeHtmlSafe(item.gentleRule)}</div>
          </div>

          <div class="grid grid-cols-2 gap-2 pt-0.5">
            <button id="btn-ani-seen" type="button" class="sanrio-btn py-2 px-2 rounded-xl border-2 text-xs font-black ${isSeen ? "bg-[#D4F0EA] text-[#145549] border-[#7AC2B4]" : "bg-white text-teal-900 border-teal-300"}">${isSeen ? "🐾 已認識牠了 ✓" : "🐾 蓋章：認識牠了"}</button>
            <button id="btn-ani-wish" type="button" class="sanrio-btn py-2 px-2 rounded-xl border-2 text-xs font-black ${isWish ? "bg-[#FDECC8] text-[#7A4A0A] border-[#E5B85B]" : "bg-white text-amber-900 border-amber-300"}">${isWish ? "⭐ 想親眼看看 ✓" : "⭐ 想親眼看看"}</button>
          </div>
        </div>

        <div class="px-3.5 py-2.5 bg-white/90 border-t-2 border-teal-100 flex items-center justify-between gap-2 shrink-0">
          <button id="btn-ani-prev" type="button" class="sanrio-btn px-3 py-1.5 rounded-xl bg-teal-100 hover:bg-teal-200 border border-teal-300 text-teal-950 text-xs font-black">◀ 上一隻</button>
          <span class="text-xs font-black text-stone-500">${curIdx + 1} / ${list.length}</span>
          <button id="btn-ani-next" type="button" class="sanrio-btn px-3 py-1.5 rounded-xl bg-teal-100 hover:bg-teal-200 border border-teal-300 text-teal-950 text-xs font-black">下一隻 ▶</button>
        </div>
      </div>`;

    ov.onclick = (ev) => { if (ev.target === ov) closeModalFn(false); };
    ov.querySelector("#btn-ani-close").onclick = () => { SFX.click(); closeModalFn(false); };
    const aniLfBtn = ov.querySelector("#btn-ani-local-font");
    if (aniLfBtn) aniLfBtn.onclick = () => {
      SFX.click();
      const nextStep = (((typeof _modalLocalFontStep === "number") ? _modalLocalFontStep : 0) + 1) % 3;
      if (typeof applyModalLocalFont === "function") applyModalLocalFont(nextStep);
    };

    ov.querySelector("#btn-ani-tap").onclick = () => {
      if (typeof SFX.petBoop === "function") SFX.petBoop(); else SFX.click();
      const cinLbl = (typeof resolveHeroStoryText === "function") ? resolveHeroStoryText("☁️ {{CIN_ZH}}") : "☁️ 雲朵好友";
      const buddyPool = ["🍮 布丁狗", "🐾 帕恰狗"];
      if (state && (state.cinnamorollUnlocked || state.cinnamonUnlocked)) buddyPool.push(cinLbl);
      const buddy = buddyPool[curIdx % buddyPool.length];
      if (!pass.secretClicks.includes(item.id)) {
        pass.secretClicks.push(item.id);
        saveState();
      }
      const eggLine = item.tapText ? `${item.tapText}（${buddy}：下次郊遊我們一起溫柔觀察${item.zh}吧！）` : `${buddy}悄悄說：「下次去郊遊時，我們一起溫柔觀察${item.zh}吧！」`;
      openDexArtLightbox({
        image: item.image,
        zh: item.zh,
        en: item.en,
        badge: item.habitatLabel || "台灣野生動物",
        eggIcon: item.tapIcon || "🐾",
        eggTitle: `${item.zh}・生態小彩蛋`,
        eggText: eggLine
      });
    };

    ov.querySelector("#btn-ani-say-zh").onclick = () => {
      SFX.click();
      if (typeof speakText === "function") {
        speakText(applyAnimalTtsFix(`${item.zh}。${item.story}`), "zh-TW", 0.92);
      }
    };
    ov.querySelector("#btn-ani-say-en").onclick = () => {
      SFX.click();
      if (typeof speakText === "function") {
        speakText(item.en, "en-US", 0.90);
      }
    };
    const aniSpotBtn = ov.querySelector("#btn-ani-say-spot");
    if (aniSpotBtn) aniSpotBtn.onclick = () => { SFX.click(); if (typeof speakText === "function") speakText(applyAnimalTtsFix(`台灣常見地點：${item.spotHint}，${item.dayNightLabel}`), "zh-TW", 0.92); };
    const aniNightBtn = ov.querySelector("#btn-ani-say-night");
    if (aniNightBtn) aniNightBtn.onclick = () => { SFX.click(); if (typeof speakText === "function") speakText(applyAnimalTtsFix(item.nightWhisper), "zh-TW", 0.92); };
    const aniRuleBtn = ov.querySelector("#btn-ani-say-rule");
    if (aniRuleBtn) aniRuleBtn.onclick = () => { SFX.click(); if (typeof speakText === "function") speakText(applyAnimalTtsFix(`溫柔相處守則：${item.gentleRule}`), "zh-TW", 0.92); };

    ov.querySelector("#btn-ani-seen").onclick = () => {
      const before = pass.seen.length;
      const idx = pass.seen.indexOf(item.id);
      if (idx >= 0) {
        SFX.click();
        pass.seen.splice(idx, 1);
      } else {
        if (typeof SFX.petBoop === "function") SFX.petBoop(); else SFX.click();
        pass.seen.push(item.id);
      }
      saveState();
      renderCard();
      checkMilestoneCelebration(before, pass.seen.length);
    };
    ov.querySelector("#btn-ani-wish").onclick = () => {
      SFX.click();
      const idx = pass.wish.indexOf(item.id);
      if (idx >= 0) pass.wish.splice(idx, 1);
      else pass.wish.push(item.id);
      saveState();
      renderCard();
    };

    ov.querySelector("#btn-ani-prev").onclick = () => {
      SFX.click();
      if (window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch (_) {} }
      imgTapCount = 0; toastMsg = ""; toastIcon = "";
      curIdx = (curIdx - 1 + list.length) % list.length;
      renderCard();
    };
    ov.querySelector("#btn-ani-next").onclick = () => {
      SFX.click();
      if (window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch (_) {} }
      imgTapCount = 0; toastMsg = ""; toastIcon = "";
      curIdx = (curIdx + 1) % list.length;
      renderCard();
    };
  };

  renderCard();
}

// 共用輕量放大檢視卡：遊戲中點擊縮圖或已送達卡片，開啟超大插畫（答題中防劇透、送達後解鎖完整故事與點選朗讀）
function openPokedexQuickZoomModal(opts) {
  if (!opts) return;
  const old = document.getElementById("pokedex-quick-zoom-overlay");
  if (old) old.remove();

  const zov = document.createElement("div");
  zov.id = "pokedex-quick-zoom-overlay";
  zov.className = "fixed inset-0 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3";
  zov.style.zIndex = "99";
  const borderCls = opts.accentBorder || "border-teal-300";
  const btnGrad = opts.btnGrad || "from-[#D4F0EA] to-[#C5ECDC]";
  const unlocked = !!opts.unlocked;

  zov.innerHTML = `
    <div id="pokedex-zoom-card" class="w-[92vw] max-w-[400px] max-h-[90dvh] overflow-y-auto rounded-3xl border-4 ${borderCls} bg-[#FFFDF7] p-4 space-y-3 shadow-2xl">
      <div class="flex items-start justify-between gap-2">
        <div class="min-w-0">
          <div class="text-xl font-black text-stone-800 leading-tight">${escapeHtmlSafe(opts.zh || "")}</div>
          ${opts.en ? `<div class="text-xs font-extrabold text-stone-500 mt-0.5">${escapeHtmlSafe(opts.en)}</div>` : ""}
        </div>
        <button id="btn-pzoom-close" type="button" class="shrink-0 w-8 h-8 rounded-full bg-white border border-stone-200 text-stone-500 text-sm font-black shadow-2xs">✕</button>
      </div>

      <div class="flex flex-col items-center gap-2">
        <div class="w-[66vw] max-w-[270px] aspect-square rounded-2xl bg-[#FFFDF7] border-2 border-amber-200 shadow-sm overflow-hidden flex items-center justify-center p-1">
          <img loading="lazy" decoding="async" src="${escapeHtmlSafe(opts.image || "")}" alt="${escapeHtmlSafe(opts.zh || "")}" class="w-full h-full object-contain" />
        </div>
        ${opts.badgeHtml ? `<div class="flex items-center justify-center flex-wrap gap-1.5">${opts.badgeHtml}</div>` : ""}
      </div>

      ${unlocked ? `
        <div class="p-3 rounded-2xl bg-white border border-stone-200/90 space-y-2 shadow-2xs">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-black text-teal-900">📖 生態與知識小故事</span>
            <button id="btn-pzoom-say" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-gradient-to-r ${btnGrad} border border-pink-300 text-[#5B2142] text-[11px] font-black shadow-2xs">${(typeof renderStickerIconHtml==="function")?renderStickerIconHtml("🔊","w-4 h-4 inline-block object-contain align-[-3px] mr-0.5"):"🔊"}唸故事給我聽</button>
          </div>
          <p class="text-sm font-bold text-stone-700 leading-relaxed">${escapeHtmlSafe(opts.story || "")}</p>
          ${opts.ruleText ? `
            <div class="p-2.5 rounded-xl bg-amber-50/90 border border-amber-200 text-xs font-bold text-amber-950 leading-relaxed">
              <span class="font-black">${escapeHtmlSafe(opts.ruleLabel || "💡 溫柔小叮嚀")}：</span>${escapeHtmlSafe(opts.ruleText)}
            </div>` : ""}
        </div>
      ` : `
        <div class="p-3 rounded-2xl bg-amber-50/90 border border-amber-200 text-center space-y-2">
          <div class="text-xs font-black text-amber-950">🔒 ${escapeHtmlSafe(opts.unlockHint || "平安送回家後，就能解鎖完整小故事喔！✨")}</div>
          <button id="btn-pzoom-say-name" type="button" class="sanrio-btn px-3 py-1 rounded-full bg-white border border-amber-300 text-amber-900 text-xs font-black shadow-2xs">${(typeof renderStickerIconHtml==="function")?renderStickerIconHtml("🔊","w-4 h-4 inline-block object-contain align-[-3px] mr-0.5"):"🔊"}唸名字</button>
        </div>
      `}

      <button id="btn-pzoom-back" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r ${btnGrad} border border-pink-300 text-[#5B2142] font-black text-sm shadow-sm">${escapeHtmlSafe(opts.backLabel || "返回遊戲")}</button>
    </div>`;

  document.body.appendChild(zov);
  if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();

  const closeZoom = () => {
    if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
    zov.remove();
    if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
  };

  zov.onclick = (e) => {
    if (e.target === zov) { SFX.click(); closeZoom(); }
  };
  zov.querySelector("#btn-pzoom-close").onclick = () => { SFX.click(); closeZoom(); };
  zov.querySelector("#btn-pzoom-back").onclick = () => { SFX.click(); closeZoom(); };

  const sayBtn = zov.querySelector("#btn-pzoom-say");
  if (sayBtn) sayBtn.onclick = () => {
    SFX.click();
    const raw = `${opts.zh || ""}。${opts.story || ""}`;
    const fixed = typeof opts.ttsFixFn === "function" ? opts.ttsFixFn(raw) : raw;
    if (typeof speakText === "function") speakText(fixed, "zh-TW", 0.92);
  };
  const sayNameBtn = zov.querySelector("#btn-pzoom-say-name");
  if (sayNameBtn) sayNameBtn.onclick = () => {
    SFX.click();
    const raw = opts.zh || "";
    const fixed = typeof opts.ttsFixFn === "function" ? opts.ttsFixFn(raw) : raw;
    if (typeof speakText === "function") speakText(fixed, "zh-TW", 0.92);
  };
}

// 玩法 3：🐾 送迷路小動物回家（台灣生態專車版：4:5 山海分層舞台＋全身隊長＋去背專車出發＋次要棲地溫柔鼓勵）
function openAnimalHabitatGame(onBack = null) {
  const allAni = Array.isArray(window.SANRIO_ANIMALS_POKEDEX) ? window.SANRIO_ANIMALS_POKEDEX : [];
  const meta = window.POKEDEX4_ANIMALS_META;
  const habitats = (meta && Array.isArray(meta.habitats)) ? meta.habitats : [];
  if (!allAni.length || !habitats.length) return;
  const pass = ensureAnimalPassport();

  // 每趟 5 隻一輪：先從 4 個棲地各抽 1 隻，再隨機補 1 隻，讓孩子一趟走遍台灣山海！
  const buildDeck = () => {
    const picked = [];
    const usedIds = new Set();
    habitats.forEach(h => {
      const pool = allAni.filter(a => a.habitat === h.id);
      if (pool.length) {
        const chosen = pool[Math.floor(Math.random() * pool.length)];
        picked.push(chosen);
        usedIds.add(chosen.id);
      }
    });
    const rest = allAni.filter(a => !usedIds.has(a.id));
    if (rest.length) {
      picked.push(rest[Math.floor(Math.random() * rest.length)]);
    }
    return picked.sort(() => Math.random() - 0.5);
  };

  let deck = buildDeck();
  const buddyPool = (typeof getSkyBuddyPool === "function") ? getSkyBuddyPool() : [
    { id: "purin", name: "布丁狗", img: ASSETS.avatarPurin || ASSETS.purin, fullImg: ASSETS.purin }
  ];
  let buddyIdx = Math.max(0, buddyPool.findIndex(b => b.id === (state && state.hero)));
  let idx = 0;
  let phase = "idle"; // "idle" | "packing" | "traveling" | "landed" | "alt" | "wrong"
  let pickedHabId = "forest";
  let solved = false;
  let feedback = "";
  let habFontStep = 0;
  let timers = [];

  const clearTimers = () => {
    timers.forEach(t => clearTimeout(t));
    timers = [];
  };

  // 對應 4:5 animal_habitat_bg.webp 的四層台灣山海座標（left%, bottom%）
  const HAB_TARGET_POS = {
    mountain: { left: 54, bottom: 78 },
    forest:   { left: 58, bottom: 53 },
    wetland:  { left: 52, bottom: 30 },
    ocean:    { left: 62, bottom: 7 }
  };
  const HAB_TAGS = [
    { id: "mountain", label: "⛰️ 高山雲霧", top: "9%" },
    { id: "forest",   label: "🌳 淺山公園", top: "34%" },
    { id: "wetland",  label: "🏞️ 溪流濕地", top: "59%" },
    { id: "ocean",    label: "🌊 海岸海洋", top: "85%" }
  ];
  const HAB_VEHICLE_FALLBACK = {
    mountain: { name: "高山小火車", shortName: "小火車", img: "./assets/images/pokedex4/hab_1_train.webp" },
    forest:   { name: "森林腳踏車", shortName: "腳踏車", img: "./assets/images/pokedex4/hab_2_bike.webp" },
    wetland:  { name: "溪流小木舟", shortName: "小木舟", img: "./assets/images/pokedex4/hab_3_canoe.webp" },
    ocean:    { name: "海洋小帆船", shortName: "小帆船", img: "./assets/images/pokedex4/hab_4_boat.webp" }
  };

  const getHabVehicle = (habId) => {
    const h = habitats.find(x => x.id === habId);
    const fb = HAB_VEHICLE_FALLBACK[habId] || HAB_VEHICLE_FALLBACK.forest;
    return {
      name: (h && h.vehicleName) || fb.name,
      shortName: fb.shortName,
      img: ((h && h.vehicleImg) || fb.img) + "?v=6.16.6"
    };
  };

  const getTargetPos = (habId, animal) => {
    // 陸寄居蟹住海岸沙灘與防風林，落點精準停在沙灘防風林區、不停在深海！
    if (habId === "ocean" && animal && animal.id === "tw_ani_29") {
      return { left: 42, bottom: 13 };
    }
    return HAB_TARGET_POS[habId] || { left: 55, bottom: 48 };
  };

  if (typeof window._closeAnimalHabitatOverlay === "function") {
    try { window._closeAnimalHabitatOverlay(true); } catch (_) {}
  }
  const oldOv = document.getElementById("animal-habitat-overlay");
  if (oldOv) oldOv.remove();
  const ov = document.createElement("div");
  ov.id = "animal-habitat-overlay";
  ov.className = "fixed inset-0 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-2.5";
  ov.style.zIndex = "96";
  document.body.appendChild(ov);
  if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();

  const closeGame = (silent = false) => {
    clearTimers();
    if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
    window._closeAnimalHabitatOverlay = null;
    ov.remove();
    if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
    if (!silent && typeof onBack === "function") onBack();
  };
  window._closeAnimalHabitatOverlay = closeGame;

  const render = () => {
    if (idx >= deck.length) {
      if (!pass.badges.includes("habitat_helper")) { pass.badges.push("habitat_helper"); saveState(); }
      if (typeof confetti === "function") confetti({ particleCount: 55, spread: 65, origin: { y: 0.65 } });
      const buddy = buddyPool[buddyIdx % buddyPool.length];
      ov.innerHTML = `
        <div class="w-[92vw] max-w-[400px] rounded-3xl border-4 border-teal-300 bg-[#FFFDF7] p-5 text-center space-y-3 shadow-2xl">
          <div class="flex justify-center">
            <img decoding="sync" src="${escapeHtmlSafe(buddy.fullImg || buddy.img)}" alt="${escapeHtmlSafe(buddy.name)}" class="h-24 w-auto object-contain sky-buddy-idle" />
          </div>
          <div class="text-xl font-black text-teal-950">${_libWc("🎉")}本趟生態護送任務完成！</div>
          <p class="text-sm font-bold text-stone-700 leading-relaxed">太棒了！你和${escapeHtmlSafe(buddy.name)}一起搭著專車走遍高山、淺山、溪流與海洋，把 5 隻台灣小動物全都平安送回家囉！</p>
          <div class="flex flex-col gap-2 pt-1">
            <button id="btn-hab-again" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#D4F0EA] to-[#C5ECDC] text-[#145549] font-black text-sm shadow-sm border border-[#7AC2B4]">🐾 再送 5 隻小動物回家</button>
            <button id="btn-hab-done" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-white border-2 border-teal-200 text-teal-900 font-black text-sm">${_libWc("📚")}回到動物圖鑑</button>
          </div>
        </div>`;
      ov.querySelector("#btn-hab-again").onclick = () => {
        SFX.click();
        deck = buildDeck();
        idx = 0; solved = false; phase = "idle"; feedback = "";
        render();
      };
      ov.querySelector("#btn-hab-done").onclick = () => { SFX.click(); closeGame(); };
      return;
    }

    const card = deck[idx];
    const buddy = buddyPool[buddyIdx % buddyPool.length];
    const isBusy = phase === "packing" || phase === "traveling" || phase === "wrong" || phase === "alt";
    const showVehicle = phase === "traveling" || phase === "landed" || phase === "wrong" || phase === "alt";
    const targetPos = getTargetPos(pickedHabId, card);
    const veh = getHabVehicle(pickedHabId);
    const defaultPrompt = `「${card.zh}」最舒服的家在哪裡呢？點下方專車，讓我載牠平安回家吧！`;
    const bubbleText = feedback || defaultPrompt;

    ov.innerHTML = `
      <div class="w-[96vw] max-w-[450px] max-h-[94dvh] overflow-y-auto rounded-3xl border-4 border-teal-300 bg-[#FFFDF7] p-3 space-y-2.5 shadow-2xl">
        <!-- 頂部標題列 -->
        <div class="flex items-center justify-between gap-1.5">
          <span class="px-3 py-1 rounded-full bg-gradient-to-r from-teal-100 to-emerald-100 border border-teal-300 text-teal-900 text-xs sm:text-sm font-black shadow-2xs">🐾 送小動物回家・${idx + 1}/${deck.length}</span>
          <div class="flex items-center gap-1.5">
            ${renderMiniGameBuddyPickerHtml(buddyPool, buddyIdx, isBusy)}
            <button id="btn-hab-font" type="button" class="sanrio-btn px-2 h-7 rounded-full border text-[11px] font-black whitespace-nowrap ${habFontStep > 0 ? "bg-[#FDECC8] text-[#7A4A0A] border-[#E5B85B]" : "bg-amber-50 text-amber-900 border-amber-300"}">${habFontStep === 2 ? "A++" : (habFontStep === 1 ? "A+ 大" : "A+")}</button>
            <button id="btn-hab-close" type="button" class="px-2.5 h-7 rounded-full bg-white border border-stone-200 text-stone-500 text-xs font-black">✕</button>
          </div>
        </div>

        <!-- 上方大舞台：4:5 台灣山海四層生態底圖＋透明專車護送動畫 -->
        <div id="ani-habitat-stage" class="relative w-full h-[50dvh] min-h-[320px] max-h-[460px] rounded-2xl overflow-hidden border-2 border-teal-200 shadow-inner bg-emerald-50 select-none">
          <img loading="lazy" decoding="async" src="./assets/images/pokedex4/animal_habitat_bg.webp?v=6.16.6" alt="台灣山海生態地圖" class="w-full h-full object-cover object-center" />

          <!-- 左側 4 層放大棲地標籤 -->
          ${HAB_TAGS.map(tag => {
            const lit = showVehicle && pickedHabId === tag.id;
            return `
              <div class="absolute left-2.5 pointer-events-none px-2.5 py-1 rounded-full text-xs sm:text-[13px] font-black backdrop-blur-xs transition-all ${lit ? "bg-amber-400 text-amber-950 scale-105 shadow-md ring-2 ring-white" : "text-teal-950 border border-teal-200 shadow-sm"}" style="top:${tag.top};${lit ? "" : " background: rgba(255, 253, 247, 0.92);"}">
                ${tag.label}
              </div>`;
          }).join("")}

          <!-- 中央移動專車＋隊長圓頭像＋小動物卡 -->
          ${showVehicle ? `
            <div id="ani-hab-actor" class="absolute flex items-center gap-1.5 pointer-events-none ${(phase === "wrong" || phase === "alt") ? "sky-vehicle-wobble" : ""}" style="left: ${phase === "traveling" ? "55%" : `${targetPos.left}%`}; bottom: ${phase === "traveling" ? "46%" : `${targetPos.bottom}%`}; transform: translateX(-50%); transition: bottom 0.85s cubic-bezier(0.22, 1, 0.36, 1), left 0.85s cubic-bezier(0.22, 1, 0.36, 1);">
              <div class="relative shrink-0">
                <img decoding="sync" src="${escapeHtmlSafe(veh.img)}" alt="${escapeHtmlSafe(veh.name)}" class="w-16 h-16 sm:w-[72px] sm:h-[72px] object-contain sky-fly-glow" />
                <img decoding="sync" src="${escapeHtmlSafe(buddy.img)}" alt="${escapeHtmlSafe(buddy.name)}" class="w-7 h-7 rounded-full border-2 border-white bg-white shadow-md object-cover absolute -top-1.5 -right-1.5" />
                ${phase !== "landed" ? `
                  <div class="w-7 h-7 rounded-full bg-amber-100 border-2 border-amber-400 shadow-md overflow-hidden flex items-center justify-center absolute -bottom-1 -left-2">
                    <img decoding="sync" src="${escapeHtmlSafe(card.image)}" alt="" class="w-full h-full object-contain" />
                  </div>` : ""}
              </div>
              ${phase === "landed" ? `
                <button id="btn-hab-zoom-landed" type="button" title="點我看大圖與小故事" class="pointer-events-auto cursor-pointer relative sky-parcel-pop w-16 h-16 sm:w-[70px] sm:h-[70px] rounded-2xl border-2 border-amber-300 bg-[#FFFDF7] shadow-lg overflow-hidden p-0.5 flex items-center justify-center shrink-0 active:scale-95 transition-transform">
                  <img decoding="sync" src="${escapeHtmlSafe(card.image)}" alt="${escapeHtmlSafe(card.zh)}" class="w-full h-full object-contain" />
                  <span class="absolute bottom-0.5 right-0.5 w-4 h-4 rounded-full bg-white/95 border border-teal-200 text-[9px] flex items-center justify-center shadow-2xs">${_libWc("🔍")}</span>
                </button>` : ""}
            </div>
          ` : `
            <div class="absolute pointer-events-none flex flex-col items-center" style="left: 56%; bottom: 46%; transform: translateX(-50%);">
              <div class="px-2.5 py-0.5 rounded-full border border-teal-300 text-teal-950 text-[10.5px] font-black shadow-sm backdrop-blur-xs" style="background: rgba(255, 253, 247, 0.92);">🚩 生態專車出發站</div>
            </div>
          `}
        </div>

        <!-- 中段任務列：左＝全身隊長待機與加大題幹／右＝純淨全版目標大圖 -->
        <div class="grid grid-cols-12 gap-2 items-center p-2.5 rounded-2xl ${solved ? "bg-emerald-50 border-2 border-emerald-300" : (phase === "alt" ? "bg-amber-50 border-2 border-amber-300" : "bg-gradient-to-r from-teal-50/80 via-white to-emerald-50/80 border-2 border-teal-100")}">
          <div class="col-span-8 flex items-center gap-1.5 min-w-0">
            <div class="shrink-0 transition-all duration-300 ${showVehicle ? "scale-75 opacity-35" : "scale-100 opacity-100"}">
              <img decoding="sync" src="${escapeHtmlSafe(buddy.fullImg || buddy.img)}" alt="${escapeHtmlSafe(buddy.name)}" class="h-12 sm:h-14 w-auto object-contain ${!showVehicle ? "sky-buddy-idle" : ""}" />
            </div>
            <div class="min-w-0 flex-1 space-y-1.5">
              <div class="${habFontStep === 2 ? "text-[17px] sm:text-lg" : (habFontStep === 1 ? "text-[15.5px] sm:text-[17px]" : "text-sm sm:text-[15px]")} font-black ${solved ? "text-emerald-950" : "text-stone-800"} leading-snug">${escapeHtmlSafe(bubbleText)}</div>
              <div class="flex items-center gap-1.5 flex-wrap">
                <button id="btn-hab-say-fb" type="button" class="sanrio-btn px-2.5 py-0.5 rounded-full bg-white border border-teal-300 text-teal-900 text-[11px] font-black">${(typeof renderStickerIconHtml==="function")?renderStickerIconHtml("🔊","w-4 h-4 inline-block object-contain align-[-3px] mr-0.5"):"🔊"}唸給我聽</button>
                ${solved ? `<span class="text-[11px] font-black text-emerald-700">✨ 已平安到家！</span>` : ""}
              </div>
            </div>
          </div>

          <div class="col-span-4 flex items-center justify-center border-l border-teal-100 pl-2">
            <button id="btn-hab-zoom-card" type="button" title="點我看大圖" class="relative cursor-pointer w-24 h-24 sm:w-[104px] sm:h-[104px] rounded-2xl bg-[#FFFDF7] border-2 ${solved ? "border-emerald-400 ring-2 ring-emerald-200/70" : "border-amber-200 hover:border-teal-400"} overflow-hidden flex items-center justify-center p-1 shadow-xs active:scale-95 transition-transform ${phase === "packing" ? "sky-pack-shrink" : ""}">
              <img decoding="sync" src="${escapeHtmlSafe(card.image)}" alt="${escapeHtmlSafe(card.zh)}" class="w-full h-full object-contain" />
              <span class="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-white/95 border border-teal-200 text-[10px] flex items-center justify-center shadow-2xs">${_libWc("🔍")}</span>
            </button>
          </div>
        </div>

        <!-- 底部 4 格透明生態專車按鈕 -->
        <div class="grid grid-cols-4 gap-1.5">
          ${habitats.map(h => {
            const hv = getHabVehicle(h.id);
            const active = showVehicle && pickedHabId === h.id;
            return `
              <button type="button" data-hab-pick="${h.id}" ${isBusy || solved ? "disabled" : ""} class="hab-pick-btn sanrio-btn p-1.5 rounded-2xl border-2 flex flex-col items-center justify-center gap-0.5 transition-all ${active ? "border-amber-400 bg-amber-50 ring-2 ring-amber-300 scale-105 shadow-sm" : "border-teal-200 bg-white hover:bg-teal-50/70"} ${(isBusy || solved) && !active ? "opacity-55" : ""}">
                <img decoding="sync" src="${escapeHtmlSafe(hv.img)}" alt="${escapeHtmlSafe(hv.name)}" class="w-11 h-11 object-contain" />
                <span class="text-[11px] font-black text-teal-950 leading-tight whitespace-nowrap">${escapeHtmlSafe(h.shortLabel)}</span>
                <span class="text-[9.5px] font-bold text-stone-500 leading-none whitespace-nowrap">${escapeHtmlSafe(hv.shortName || hv.name)}</span>
              </button>`;
          }).join("")}
        </div>

        ${solved ? `<button id="btn-hab-next" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#D4F0EA] to-[#C5ECDC] text-[#145549] font-black text-sm shadow-sm border border-[#7AC2B4]">${idx + 1 < deck.length ? "送下一隻小動物回家 ➜" : "🎉 完成本趟生態護送任務！"}</button>` : ""}
      </div>`;

    // 進入移動階段時，於下一幀觸發 CSS 平順移動到目標棲地
    if (phase === "traveling") {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const actor = ov.querySelector("#ani-hab-actor");
          if (actor) {
            actor.style.left = `${targetPos.left}%`;
            actor.style.bottom = `${targetPos.bottom}%`;
          }
        });
      });
    }

    ov.querySelector("#btn-hab-close").onclick = () => { SFX.click(); closeGame(); };
    const habFontBtn = ov.querySelector("#btn-hab-font");
    if (habFontBtn) habFontBtn.onclick = () => { SFX.click(); habFontStep = (habFontStep + 1) % 3; render(); };
    bindMiniGameBuddyPicker(ov, buddyPool, (ni) => { buddyIdx = ni; render(); }, isBusy);
    const openAniZoom = () => {
      SFX.click();
      openPokedexQuickZoomModal({
        image: card.image,
        zh: card.zh,
        en: card.en,
        badgeHtml: `${renderAnimalSizeBadgeHtml(card)}<span class="px-2 py-0.5 rounded-full bg-teal-50 border border-teal-200 text-teal-900 text-[11px] font-black">${escapeHtmlSafe(card.dayNightLabel || "")}</span>`,
        story: card.story,
        ruleLabel: "🌿 溫柔守護小叮嚀",
        ruleText: card.gentleRule,
        unlocked: solved,
        unlockHint: "把牠平安送回家後，就能解鎖完整小故事喔！✨",
        ttsFixFn: applyAnimalTtsFix,
        accentBorder: "border-teal-300",
        btnGrad: "from-[#D4F0EA] to-[#C5ECDC]"
      });
    };
    const zoomCardBtn = ov.querySelector("#btn-hab-zoom-card");
    if (zoomCardBtn) zoomCardBtn.onclick = openAniZoom;
    const zoomLandedBtn = ov.querySelector("#btn-hab-zoom-landed");
    if (zoomLandedBtn) zoomLandedBtn.onclick = openAniZoom;

    const fbBtn = ov.querySelector("#btn-hab-say-fb");
    if (fbBtn) fbBtn.onclick = () => {
      SFX.click();
      if (typeof speakText === "function") speakText(applyAnimalTtsFix(bubbleText), "zh-TW", 0.92);
    };
    const nxtBtn = ov.querySelector("#btn-hab-next");
    if (nxtBtn) nxtBtn.onclick = () => {
      SFX.click();
      clearTimers();
      idx += 1; solved = false; phase = "idle"; feedback = "";
      render();
    };

    ov.querySelectorAll(".hab-pick-btn").forEach(b => {
      b.onclick = () => {
        if (solved || isBusy) return;
        const picked = b.getAttribute("data-hab-pick");
        if (!picked) return;
        SFX.click();
        clearTimers();
        pickedHabId = picked;
        phase = "packing";
        feedback = `${buddy.name}正搭著「${getHabVehicle(picked).name}」載${card.zh}出發囉！`;
        render();

        timers.push(setTimeout(() => {
          phase = "traveling";
          render();
        }, 280));

        timers.push(setTimeout(() => {
          const mainHab = getAnimalHabitatMeta(card.habitat);
          if (picked === card.habitat) {
            phase = "landed";
            solved = true;
            if (!pass.seen.includes(card.id)) pass.seen.push(card.id);
            if (!pass.badges.includes("habitat_helper")) pass.badges.push("habitat_helper");
            saveState();
            if (typeof SFX.win === "function") SFX.win();
            if (typeof confetti === "function") confetti({ particleCount: 40, spread: 60, origin: { y: 0.4 } });
            feedback = `🎉 ${buddy.name}：平安到家啦！${card.zh}最喜歡住在「${mainHab.shortLabel}」（常見地點：${card.spotHint}）喔！`;
            render();
          } else if (card.altHabitat && picked === card.altHabitat) {
            phase = "alt";
            if (typeof SFX.petBoop === "function") SFX.petBoop();
            const altMeta = getAnimalHabitatMeta(picked);
            feedback = card.id === "tw_ani_15"
              ? `✨ 你好懂生態喔！有些水生螢火蟲住溪邊，不過黑翅螢幼蟲住在潮濕森林落葉堆裡，再挑一台專車試試看！`
              : `✨ 你好懂生態喔！${card.zh}偶爾也會來「${altMeta.shortLabel}」散步，不過牠最常住的家在另一區，再點點看！`;
            render();
            timers.push(setTimeout(() => {
              phase = "idle";
              render();
            }, 1000));
          } else {
            phase = "wrong";
            const pickMeta = getAnimalHabitatMeta(picked);
            feedback = `💡 ${pickMeta.hintMiss}`;
            render();
            timers.push(setTimeout(() => {
              phase = "idle";
              render();
            }, 950));
          }
        }, 1220));
      };
    });
  };

  render();
}

// 共用分齡候選抽題器：1–2 年級 4 隻（2×2），3–6 年級 6 隻（3×2），依年級提高同棲地／同分區干擾比例
function pickDetectiveGradeNum() {
  try {
    const raw = (typeof CLOUD_GRADE !== "undefined" ? CLOUD_GRADE : (state && state.grade)) || "G4";
    const m = String(raw).match(/(\d+)/);
    const n = m ? parseInt(m[1], 10) : 4;
    return (n >= 1 && n <= 6) ? n : 4;
  } catch (_) {
    return 4;
  }
}

function buildGradedDetectiveChoices(allItems, target, groupKey, extraMatchFn) {
  const grade = pickDetectiveGradeNum();
  const totalCount = grade <= 2 ? 4 : 6; // 1–2 年級 4 隻 (2×2)，3–6 年級 6 隻 (3×2)
  const needOthers = totalCount - 1;
  const sameTarget = grade === 1 ? 0 : (grade === 2 ? 1 : (grade <= 4 ? 2 : 3));

  const others = allItems.filter(x => x.id !== target.id);
  const samePool = others.filter(x =>
    (groupKey && x[groupKey] === target[groupKey]) ||
    (grade >= 5 && typeof extraMatchFn === "function" && extraMatchFn(x, target))
  ).sort(() => Math.random() - 0.5);
  const diffPool = others.filter(x => !samePool.some(s => s.id === x.id)).sort(() => Math.random() - 0.5);

  const picked = [];
  const takeFrom = (arr, limit) => {
    for (let i = 0; i < arr.length && picked.length < needOthers && i < limit; i++) {
      if (!picked.some(p => p.id === arr[i].id)) picked.push(arr[i]);
    }
  };
  if (sameTarget > 0) takeFrom(samePool, sameTarget);
  takeFrom(diffPool, needOthers - picked.length);
  takeFrom(samePool, needOthers);

  return {
    grade,
    totalCount,
    choices: [target, ...picked.slice(0, needOthers)].sort(() => Math.random() - 0.5)
  };
}

// 玩法 4：🔍 保育小偵探：誰來過花園？（橫幅三站搜證小徑＋全身隊長拿放大鏡＋頁籤顯眼線索＋分齡 4/6 隻同棲地干擾＋刪去法）
function openAnimalDetectiveGame(onBack = null) {
  grantPokedexDailyPraise("玩保育小偵探");
  const allAni = Array.isArray(window.SANRIO_ANIMALS_POKEDEX) ? window.SANRIO_ANIMALS_POKEDEX : [];
  if (allAni.length < 6) return;
  const pass = ensureAnimalPassport();

  const buildDeck = () => [...allAni].sort(() => Math.random() - 0.5).slice(0, 5);
  let deck = buildDeck();
  const buddyPool = (typeof getSkyBuddyPool === "function") ? getSkyBuddyPool() : [
    { id: "purin", name: "布丁狗", img: ASSETS.avatarPurin || ASSETS.purin, fullImg: ASSETS.purin }
  ];
  let buddyIdx = Math.max(0, buddyPool.findIndex(b => b.id === (state && state.hero)));
  let idx = 0;
  let maxClue = 1;
  let activeClue = 1;
  let solved = false;
  let wrongIds = new Set();
  let feedback = "";
  let roundMeta = null;

  const STEP_META = [
    { step: 1, label: "① 現場痕跡", left: 18 },
    { step: 2, label: "② 習性體型", left: 50 },
    { step: 3, label: "③ 放大鏡特寫", left: 78 }
  ];

  const setupRound = () => {
    const target = deck[idx];
    roundMeta = buildGradedDetectiveChoices(
      allAni,
      target,
      "habitat",
      (a, b) => a.isNocturnal === b.isNocturnal || a.sizeTier === b.sizeTier
    );
    maxClue = 1;
    activeClue = 1;
    solved = false;
    wrongIds = new Set();
    feedback = "";
  };

  const oldOv = document.getElementById("animal-detective-overlay");
  if (oldOv) oldOv.remove();
  const ov = document.createElement("div");
  ov.id = "animal-detective-overlay";
  ov.className = "fixed inset-0 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-1.5 sm:p-2.5";
  ov.style.zIndex = "96";
  document.body.appendChild(ov);
  if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();

  const closeGame = () => {
    if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
    ov.remove();
    if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
    if (typeof onBack === "function") onBack();
  };

  const render = () => {
    if (idx >= deck.length) {
      if (!pass.badges.includes("detective_star")) { pass.badges.push("detective_star"); saveState(); }
      if (typeof confetti === "function") confetti({ particleCount: 55, spread: 65, origin: { y: 0.65 } });
      const buddy = buddyPool[buddyIdx % buddyPool.length];
      ov.innerHTML = `
        <div class="w-[92vw] max-w-[400px] rounded-3xl border-4 border-amber-300 bg-[#FFFDF7] p-5 text-center space-y-3 shadow-2xl">
          <div class="flex justify-center">
            <img decoding="sync" src="${escapeHtmlSafe(buddy.fullImg || buddy.img)}" alt="${escapeHtmlSafe(buddy.name)}" class="h-24 w-auto object-contain sky-buddy-idle" />
          </div>
          <div class="text-xl font-black text-amber-950">🏆 保育小偵探 5 案全破！</div>
          <p class="text-sm font-bold text-stone-700 leading-relaxed">太厲害了！你和${escapeHtmlSafe(buddy.name)}拿著放大鏡沿著花園小徑抽絲剝繭，成功找出 5 位神秘台灣小動物囉！</p>
          <div class="flex flex-col gap-2 pt-1">
            <button id="btn-det-again" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#FDECC8] to-[#FDECC8] text-[#7A4A0A] font-black text-sm shadow-sm border border-[#E5B85B]">${_libWc("🔍")}再挑戰 5 件新委託</button>
            <button id="btn-det-done" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-white border-2 border-amber-200 text-amber-950 font-black text-sm">${_libWc("📚")}回到動物圖鑑</button>
          </div>
        </div>`;
      ov.querySelector("#btn-det-again").onclick = () => {
        SFX.click();
        deck = buildDeck(); idx = 0; setupRound(); render();
      };
      ov.querySelector("#btn-det-done").onclick = () => { SFX.click(); closeGame(); };
      return;
    }

    const target = deck[idx];
    const buddy = buddyPool[buddyIdx % buddyPool.length];
    const clues = Array.isArray(target.clues) ? target.clues : [target.story];
    const currentClueText = clues[activeClue - 1] || clues[0] || "";
    const actorLeft = solved ? 72 : (STEP_META[activeClue - 1] ? STEP_META[activeClue - 1].left : 18);
    const gridCls = roundMeta.totalCount <= 4 ? "grid-cols-2" : "grid-cols-3";
    const curStep = (typeof _modalLocalFontStep === "number") ? _modalLocalFontStep : 0;
    const fontAttr = curStep === 2 ? 'data-local-font="xl"' : (curStep === 1 ? 'data-local-font="lg"' : "");
    const fontLbl = curStep === 2 ? "A++" : (curStep === 1 ? "A+ 大" : "A+");

    ov.innerHTML = `
      <div ${fontAttr} class="dex-detail-card w-[97vw] max-w-[460px] min-h-[86dvh] max-h-[95dvh] flex flex-col rounded-3xl border-4 border-[#E6C584] bg-[#FFFDF9] p-3 space-y-2.5 shadow-2xl overflow-y-auto">
        <div class="flex items-center justify-between gap-1.5 shrink-0">
          <span class="px-3 py-1 rounded-full bg-[#FFF2D6] border border-[#E3B77E] text-[#6E3B09] text-xs sm:text-sm font-black shadow-2xs">${_libWc("🔍")}保育小偵探・${idx + 1}/${deck.length}</span>
          <div class="flex items-center gap-1.5">
            ${renderMiniGameBuddyPickerHtml(buddyPool, buddyIdx, false)}
            <button id="btn-det-font" type="button" class="sanrio-btn px-2 h-7 rounded-full bg-[#FFF7DC] border border-[#E3B77E] text-[#6E3B09] text-[11px] font-black">${fontLbl}</button>
            <button id="btn-det-close" type="button" class="px-2.5 h-7 rounded-full bg-white border border-[#DFB98C] text-[#6B4220] text-xs font-black">✕</button>
          </div>
        </div>

        <!-- 加高花園搜證舞台（比照陽光溫室小花坊比例） -->
        <div class="relative w-full h-[176px] sm:h-[196px] rounded-2xl overflow-hidden border-2 border-[#E6C584] shadow-inner bg-emerald-50 select-none shrink-0">
          <img loading="lazy" decoding="async" src="./assets/images/pokedex4/animal_detective_bg.webp?v=6.16.8" alt="花園搜證小徑" class="w-full h-full object-cover object-center" />
          ${STEP_META.map(st => {
            const isUnlocked = st.step <= maxClue;
            const isNext = !solved && st.step === maxClue + 1;
            const isCurrent = st.step === activeClue && !solved;
            return `
              <button type="button" data-det-step="${st.step}" ${!isUnlocked && !isNext ? "disabled" : ""}
                class="det-step-dot absolute top-2 -translate-x-1/2 px-2.5 py-0.5 rounded-full text-[11px] font-black transition-all shadow-sm border ${isCurrent ? "bg-[#FDE68A] text-[#5C3A1E] border-white scale-105 ring-2 ring-[#FCD34D]" : isUnlocked ? "text-emerald-950 border-emerald-300 cursor-pointer" : isNext ? "bg-amber-100 text-amber-950 border-amber-400 animate-pulse cursor-pointer" : "text-stone-500 border-stone-300 opacity-75"}"
                style="left:${st.left}%;${(!isCurrent && !isNext) ? " background: rgba(255, 253, 247, 0.92);" : ""}">
                ${isUnlocked ? `✓ ${st.step}` : isNext ? `🔍 ${st.step}` : `🔒 ${st.step}`}
              </button>`;
          }).join("")}

          <div id="det-buddy-actor" class="absolute bottom-2 flex items-end pointer-events-none" style="left: ${actorLeft}%; transform: translateX(-50%); transition: left 0.6s cubic-bezier(0.22, 1, 0.36, 1);">
            <div class="relative">
              <img decoding="sync" src="${escapeHtmlSafe(buddy.fullImg || buddy.img)}" alt="${escapeHtmlSafe(buddy.name)}" class="h-[78px] sm:h-[86px] w-auto object-contain drop-shadow-md sky-buddy-idle" />
              <img decoding="sync" src="./assets/images/pokedex4/detective_magnifier.webp?v=6.16.8" alt="放大鏡" class="w-10 h-10 object-contain absolute -right-3 bottom-3 drop-shadow-sm" />
            </div>
          </div>

          ${solved ? `
            <button id="btn-det-zoom-stage" type="button" title="點我看大圖與完整故事" class="cursor-pointer sky-parcel-pop absolute right-3 bottom-3 w-16 h-16 sm:w-[74px] sm:h-[74px] rounded-2xl border-2 border-amber-300 bg-[#FFFDF7] shadow-lg p-0.5 flex items-center justify-center active:scale-95 transition-transform">
              <img decoding="sync" src="${escapeHtmlSafe(target.image)}" alt="${escapeHtmlSafe(target.zh)}" class="w-full h-full object-contain" style="mix-blend-mode:multiply;" />
              <span class="absolute bottom-0.5 right-0.5 w-4 h-4 rounded-full bg-white/95 border border-amber-300 text-[9px] flex items-center justify-center">${_libWc("🔍")}</span>
            </button>
          ` : `
            <div class="absolute right-3 bottom-3 w-11 h-11 rounded-full border-2 border-amber-200/90 flex items-center justify-center text-lg shadow-sm pointer-events-none" style="background: rgba(255, 253, 247, 0.88);">❓</div>
          `}
        </div>

        ${solved ? `
          <div class="p-3 rounded-2xl bg-[#EFF9F3] border-2 border-[#84C9A8] space-y-2 shrink-0">
            <div class="flex items-center justify-between gap-2">
              <span class="text-sm font-black text-[#1E5D46]">${_libWc("🎉")}破案成功！就是「${escapeHtmlSafe(target.zh)}」${maxClue === 1 ? "（🌟 神探直覺！）" : ""}</span>
              <button id="btn-det-say-solved" type="button" class="sanrio-btn shrink-0 px-2.5 py-1 rounded-full bg-white border border-[#84C9A8] text-[#1E5D46] text-xs font-black">${(typeof renderStickerIconHtml==="function")?renderStickerIconHtml("🔊","w-4 h-4 inline-block object-contain align-[-3px] mr-0.5"):"🔊"}聽牠說</button>
            </div>
            <p class="text-sm font-bold text-[#1D4E3B] leading-relaxed">${escapeHtmlSafe(target.caseSolved)}</p>
            <div class="flex gap-2">
              <button id="btn-det-zoom-story" type="button" class="sanrio-btn flex-1 py-2 rounded-xl bg-white border-2 border-[#9FD7BA] text-[#1E5D46] text-xs font-black">${_libWc("🔍")}看大圖與完整故事</button>
              <button id="btn-det-next" type="button" class="sanrio-btn flex-1 py-2 rounded-xl bg-[#DDF5E8] hover:bg-[#CBEEDB] border-2 border-[#7CC4A0] text-[#164A37] text-xs sm:text-sm font-black shadow-2xs">${idx + 1 < deck.length ? "下一件委託 ➜" : "🏆 領取小偵探徽章"}</button>
            </div>
          </div>
        ` : `
          <div class="p-2.5 rounded-2xl bg-[#FFF8EB] border-2 border-[#EED3B1] space-y-2 shrink-0">
            <div class="flex items-center justify-between gap-1.5">
              <div class="flex items-center gap-1 flex-wrap">
                ${STEP_META.map(st => {
                  const unlocked = st.step <= maxClue;
                  const active = st.step === activeClue;
                  return `
                    <button type="button" data-det-tab="${st.step}" ${!unlocked ? "disabled" : ""}
                      class="det-clue-tab px-2 py-0.5 rounded-full text-[11px] font-black transition-all ${active ? "bg-[#FDE68A] text-[#5C3A1E] border border-[#DF9B52]" : unlocked ? "bg-white text-[#6E450A] border border-[#E6C584]" : "bg-stone-100/80 text-stone-400 border border-stone-200"}">
                      ${unlocked ? st.label : `🔒 ${st.step}`}
                    </button>`;
                }).join("")}
              </div>
              <button id="btn-det-say" type="button" class="sanrio-btn shrink-0 px-2.5 py-0.5 rounded-full bg-white border border-[#DFB98C] text-[#5C3A1E] text-[11px] font-black">${(typeof renderStickerIconHtml==="function")?renderStickerIconHtml("🔊","w-4 h-4 inline-block object-contain align-[-3px] mr-0.5"):"🔊"}唸線索</button>
            </div>

            <div class="px-3 py-2.5 rounded-xl bg-white border-l-4 border-[#DF9B52] shadow-2xs">
              <div class="dex-detail-prose text-[15px] sm:text-base font-black text-stone-900 leading-relaxed">${escapeHtmlSafe(currentClueText)}</div>
            </div>

            ${feedback ? `<div class="px-2.5 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-900">${escapeHtmlSafe(feedback)}</div>` : ""}

            ${maxClue < 3 ? `
              <button id="btn-det-more" type="button" class="sanrio-btn w-full py-2 rounded-xl bg-[#FFEDD5] hover:bg-[#FDE1BE] border-2 border-[#E3B274] text-[#6E3B09] text-xs sm:text-sm font-black shadow-2xs">
                ${maxClue === 1 ? "🐾 往前走！尋找第 2 條線索（習性體型）" : "🔎 拿出放大鏡！照亮第 3 條關鍵線索"}
              </button>
            ` : ""}
          </div>
        `}

        <!-- 方案 A：3x2 滿版大正方形水彩圖卡＋底緣精簡標籤條 -->
        <div class="grid ${gridCls} gap-2 flex-1 content-start">
          ${roundMeta.choices.map(c => {
            const isElim = wrongIds.has(c.id);
            const isWin = solved && c.id === target.id;
            return `
              <button type="button" data-det-pick="${c.id}" ${(solved || isElim) ? "disabled" : ""}
                class="det-pick-btn sanrio-btn relative p-1 rounded-2xl border-2 flex flex-col items-center overflow-hidden transition-all ${isWin ? "bg-[#EFF9F3] border-[#7CC4A0] ring-2 ring-[#B7E4CC] scale-[1.02]" : isElim ? "bg-stone-100 border-stone-200 opacity-45 grayscale" : "bg-[#FFFDF7] hover:bg-[#FFF6E5] border-[#E6CBA4] shadow-2xs"}">
                <div class="w-full aspect-square rounded-xl bg-[#FFFDF7] overflow-hidden flex items-center justify-center p-0.5">
                  <img loading="lazy" decoding="async" src="${escapeHtmlSafe(c.image)}" alt="${escapeHtmlSafe(c.zh)}" class="w-full h-full object-contain" style="mix-blend-mode:multiply;" />
                </div>
                <div class="w-full py-1 px-1 text-[12.5px] sm:text-[13px] font-black text-[#4E3119] leading-tight text-center truncate bg-[#FFFDF9] border-t border-[#F2E4CE]">${escapeHtmlSafe(c.zh)}</div>
                ${isElim ? `<span class="absolute top-1 right-1 px-1.5 py-0.5 rounded-full bg-[#ECE8E1] text-[#57534E] border border-[#D6D0C5] text-[9.5px] font-black">不是牠</span>` : ""}
                ${isWin ? `<span class="absolute top-1 right-1 px-1.5 py-0.5 rounded-full bg-[#D6F3E6] text-[#16543E] text-[9.5px] font-black border border-[#79C7A6]">✓ 破案</span>` : ""}
              </button>`;
          }).join("")}
        </div>
      </div>`;

    const openTargetZoom = () => {
      SFX.click();
      openPokedexQuickZoomModal({
        image: target.image,
        zh: target.zh,
        en: target.en,
        badgeHtml: `${renderAnimalSizeBadgeHtml(target)}<span class="px-2 py-0.5 rounded-full bg-teal-50 border border-teal-200 text-teal-900 text-[11px] font-black">${escapeHtmlSafe(target.dayNightLabel || "")}</span>`,
        story: target.story,
        ruleLabel: "🌿 溫柔守護小叮嚀",
        ruleText: target.gentleRule,
        unlocked: true,
        ttsFixFn: applyAnimalTtsFix,
        accentBorder: "border-amber-300",
        btnGrad: "from-[#FDECC8] to-[#FDECC8]"
      });
    };

    ov.querySelector("#btn-det-close").onclick = () => { SFX.click(); closeGame(); };
    const detFontBtn = ov.querySelector("#btn-det-font");
    if (detFontBtn) detFontBtn.onclick = () => {
      SFX.click();
      if (typeof cycleModalLocalFont === "function") cycleModalLocalFont();
      else _modalLocalFontStep = ((_modalLocalFontStep || 0) + 1) % 3;
      render();
    };
    bindMiniGameBuddyPicker(ov, buddyPool, (ni) => { buddyIdx = ni; render(); }, false);

    const advanceClue = () => {
      if (maxClue >= 3 || solved) return;
      SFX.click();
      maxClue += 1;
      activeClue = maxClue;
      feedback = "";
      render();
    };
    const moreBtn = ov.querySelector("#btn-det-more");
    if (moreBtn) moreBtn.onclick = advanceClue;

    ov.querySelectorAll(".det-step-dot").forEach(b => b.onclick = () => {
      const s = parseInt(b.getAttribute("data-det-step"), 10);
      if (s <= maxClue) { SFX.click(); activeClue = s; render(); }
      else if (s === maxClue + 1 && !solved) advanceClue();
    });
    ov.querySelectorAll(".det-clue-tab").forEach(b => b.onclick = () => {
      const s = parseInt(b.getAttribute("data-det-tab"), 10);
      if (s <= maxClue) { SFX.click(); activeClue = s; render(); }
    });

    const sayBtn = ov.querySelector("#btn-det-say");
    if (sayBtn) sayBtn.onclick = () => {
      SFX.click();
      if (typeof speakText === "function") speakText(applyAnimalTtsFix(currentClueText), "zh-TW", 0.92);
    };
    const saySolvedBtn = ov.querySelector("#btn-det-say-solved");
    if (saySolvedBtn) saySolvedBtn.onclick = () => {
      SFX.click();
      if (typeof speakText === "function") speakText(applyAnimalTtsFix(target.caseSolved), "zh-TW", 0.92);
    };
    const zoomStageBtn = ov.querySelector("#btn-det-zoom-stage");
    if (zoomStageBtn) zoomStageBtn.onclick = openTargetZoom;
    const zoomStoryBtn = ov.querySelector("#btn-det-zoom-story");
    if (zoomStoryBtn) zoomStoryBtn.onclick = openTargetZoom;
    const nextBtn = ov.querySelector("#btn-det-next");
    if (nextBtn) nextBtn.onclick = () => {
      SFX.click();
      idx += 1;
      if (idx < deck.length) setupRound();
      render();
    };

    ov.querySelectorAll(".det-pick-btn").forEach(b => b.onclick = () => {
      if (solved) return;
      const pick = b.getAttribute("data-det-pick");
      if (pick === target.id) {
        if (typeof SFX.win === "function") SFX.win(); else SFX.click();
        if (typeof confetti === "function") confetti({ particleCount: 55, spread: 65, origin: { y: 0.55 } });
        solved = true;
        if (!pass.seen.includes(target.id)) pass.seen.push(target.id);
        if (!pass.badges.includes("detective_star")) pass.badges.push("detective_star");
        saveState();
        render();
      } else {
        SFX.click();
        wrongIds.add(pick);
        const pickedAni = roundMeta.choices.find(x => x.id === pick);
        feedback = maxClue < 3
          ? `💡 不是「${pickedAni ? pickedAni.zh : "這隻"}」喔！已幫你刪去，可以點上方往前找下一條線索！`
          : `💡 不是「${pickedAni ? pickedAni.zh : "這隻"}」喔！已幫你刪去，再對照看看 3 條線索吧！`;
        render();
      }
    });
  };

  setupRound();
  render();
}

// =========================================================================
// ✨ 星光圖書館第 5 冊｜星空宇宙＆奇幻氣象圖鑑（v6.16.0 完整互動引擎）
// 包含：5 階交通工具空間尺、小老師出題翻轉卡、全段點選式中文朗讀、
//       🎒 氣象打包主播台、🔭 星空望遠鏡 3 段對焦、🚀 宇宙探險尺
// =========================================================================
let _skySubCat = "all";
let _skyNightMode = false;

function ensureSkyPassport() {
  if (!state.skyPassport || typeof state.skyPassport !== "object") {
    state.skyPassport = { seen: [], wish: [], coLearned: [], secretClicks: [], badges: [] };
  }
  ["seen", "wish", "coLearned", "secretClicks", "badges"].forEach(k => {
    if (!Array.isArray(state.skyPassport[k])) state.skyPassport[k] = [];
  });
  return state.skyPassport;
}

function applySkyTtsFix(text) {
  let out = (typeof resolveHeroStoryText === "function") ? resolveHeroStoryText(String(text || "")) : String(text || "");
  const fix = window.POKEDEX5_SKY_TTS_FIX;
  if (fix && typeof fix === "object") {
    Object.keys(fix).forEach(k => {
      if (k && out.includes(k)) out = out.split(k).join(fix[k]);
    });
  }
  return out;
}

function getSkyTierObj(tierId) {
  const meta = window.POKEDEX5_SKY_META;
  const arr = (meta && Array.isArray(meta.altitudeTiers)) ? meta.altitudeTiers : [];
  return arr.find(t => t.id === tierId) || arr[1] || { id: "tier_2", rank: 2, name: "抬頭雲端", vehicle: "搭熱氣球", distanceHint: "白雲彩虹" };
}

function getSkyMilestoneInfo(seenCount) {
  const meta = window.POKEDEX5_SKY_META;
  const list = (meta && Array.isArray(meta.milestones)) ? meta.milestones : [
    { minCount: 0, title: "☁️ 抬頭看雲新手", message: "歡迎來到星光圖書館第 5 冊！", nextHint: "" }
  ];
  let cur = list[0];
  for (const m of list) {
    if (seenCount >= (m.minCount || 0)) cur = m;
  }
  return cur;
}

function getSkyBuddyPool() {
  const pool = [
    { id: "purin", name: "布丁狗", emoji: "🍮", img: ASSETS.avatarPurin, fullImg: ASSETS.purin || ASSETS.avatarPurin, ring: "border-amber-400" },
    { id: "pochacco", name: "帕恰狗", emoji: "🐾", img: ASSETS.avatarPochacco, fullImg: ASSETS.pochacco || ASSETS.avatarPochacco, ring: "border-emerald-400" }
  ];
  const hasCinn = (typeof isCinnamonUnlocked === "function") ? isCinnamonUnlocked() : !!(state && (state.cinnamorollUnlocked || state.cinnamonUnlocked));
  if (hasCinn) {
    const cinName = (typeof resolveHeroStoryText === "function") ? resolveHeroStoryText("{{CIN_ZH}}") : "雲朵好友";
    pool.push({ id: "cinnamon", name: cinName, emoji: "☁️", img: ASSETS.avatarCinnamon, fullImg: ASSETS.cinnamon || ASSETS.avatarCinnamon, ring: "border-sky-400" });
  }
  return pool;
}

function getSkyTierFlyImg(tierId) {
  const valid = ["tier_1", "tier_2", "tier_3", "tier_4", "tier_5"];
  const tid = valid.includes(tierId) ? tierId : "tier_2";
  return `./assets/images/pokedex5/${tid}_fly.webp`;
}

function renderMiniGameBuddyPickerHtml(buddyPool, activeIdx, disabled = false) {
  if (!Array.isArray(buddyPool) || buddyPool.length <= 1) return "";
  const curIdx = ((activeIdx % buddyPool.length) + buddyPool.length) % buddyPool.length;
  return `<div class="mini-buddy-picker inline-flex items-center gap-1 bg-amber-50/95 border border-amber-200 rounded-full px-1.5 py-0.5 shadow-2xs" title="點頭像切換小夥伴">
    ${buddyPool.map((b, i) => {
      const isAct = i === curIdx;
      const isCin = (b.id === "cinnamon") || String(b.img || "").includes("cinnamon");
      return `<button type="button" data-pick-buddy-idx="${i}" ${disabled ? "disabled" : ""} aria-label="切換為${escapeHtmlSafe(b.name)}" title="${escapeHtmlSafe(b.name)}" class="mini-buddy-avatar-btn relative w-7 h-7 rounded-full overflow-hidden border-2 transition-all flex items-center justify-center bg-white ${isAct ? `${b.ring || "border-amber-400"} ring-2 ring-amber-300 scale-105 shadow-xs z-10` : "border-stone-200 opacity-60 hover:opacity-100"} ${disabled ? "cursor-not-allowed" : "cursor-pointer"}">
        <img decoding="sync" src="${escapeHtmlSafe(b.img || "")}" alt="${escapeHtmlSafe(b.name)}" class="${isCin ? "w-full h-full object-contain p-0.5 scale-[0.86]" : "w-full h-full object-cover"}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" />
        <span style="display:none;" class="w-full h-full items-center justify-center text-xs">${b.emoji || "🐾"}</span>
      </button>`;
    }).join("")}
  </div>`;
}

function bindMiniGameBuddyPicker(container, buddyPool, onPick, disabled = false) {
  if (!container || !Array.isArray(buddyPool) || buddyPool.length <= 1) return;
  container.querySelectorAll(".mini-buddy-avatar-btn").forEach(btn => {
    btn.onclick = () => {
      if (disabled) return;
      const ni = Number(btn.getAttribute("data-pick-buddy-idx"));
      if (!Number.isFinite(ni) || ni < 0 || ni >= buddyPool.length) return;
      SFX.click();
      if (typeof onPick === "function") onPick(ni);
    };
  });
}

function getSkyActiveBuddy(preferredId) {
  const pool = getSkyBuddyPool();
  const want = preferredId || (state && state.hero) || "purin";
  return pool.find(b => b.id === want) || pool[0];
}

// 5 枚柔彩水彩風格圓潤內嵌 SVG（作為 tier_1~tier_5.webp 的精緻自動備援）
function getSkyTierSvg(tierId) {
  const map = {
    tier_1: `<svg viewBox="0 0 48 48" class="w-full h-full"><circle cx="24" cy="24" r="22" fill="#ECFDF5" stroke="#6EE7B7" stroke-width="2.5"/><path d="M14 29c0-5 4-9 8-9h2c2 0 4 2 4 5v2h5c2.2 0 4 1.8 4 4v2H14v-4z" fill="#FBBF24" stroke="#B45309" stroke-width="2" stroke-linejoin="round"/><circle cx="22" cy="24" r="2" fill="#FEF3C7"/><path d="M12 34h25" stroke="#10B981" stroke-width="2.5" stroke-linecap="round"/></svg>`,
    tier_2: `<svg viewBox="0 0 48 48" class="w-full h-full"><circle cx="24" cy="24" r="22" fill="#F0F9FF" stroke="#7DD3FC" stroke-width="2.5"/><ellipse cx="24" cy="19" rx="11" ry="12" fill="#F472B6" stroke="#BE185D" stroke-width="2"/><path d="M24 7c-4 3-4 21 0 24M24 7c4 3 4 21 0 24" fill="none" stroke="#FDE68A" stroke-width="2"/><line x1="20" y1="30" x2="21" y2="35" stroke="#92400E" stroke-width="1.8"/><line x1="28" y1="30" x2="27" y2="35" stroke="#92400E" stroke-width="1.8"/><rect x="19" y="34" width="10" height="6" rx="2" fill="#F59E0B" stroke="#92400E" stroke-width="1.8"/></svg>`,
    tier_3: `<svg viewBox="0 0 48 48" class="w-full h-full"><circle cx="24" cy="24" r="22" fill="#EEF2FF" stroke="#A5B4FC" stroke-width="2.5"/><path d="M10 27l24-9c3-1 5 1 4 4l-7 5 3 8-4 2-6-7-7 3-2 4-3-1 1-5-4-2z" fill="#38BDF8" stroke="#0369A1" stroke-width="2" stroke-linejoin="round"/><circle cx="27" cy="21" r="2.2" fill="#FFFDF7"/></svg>`,
    tier_4: `<svg viewBox="0 0 48 48" class="w-full h-full"><circle cx="24" cy="24" r="22" fill="#1E1B4B" stroke="#FCD34D" stroke-width="2.5"/><path d="M24 8c5 4 8 11 8 19l-4 5h-8l-4-5c0-8 3-15 8-19z" fill="#FFFDF7" stroke="#F59E0B" stroke-width="2"/><circle cx="24" cy="20" r="4" fill="#38BDF8" stroke="#0284C7" stroke-width="1.8"/><path d="M16 25l-5 5 5 1M32 25l5 5-5 1" fill="#FB7185" stroke="#E11D48" stroke-width="1.8" stroke-linejoin="round"/><path d="M21 33c1 4 3 6 3 6s2-2 3-6" fill="#FBBF24"/></svg>`,
    tier_5: `<svg viewBox="0 0 48 48" class="w-full h-full"><circle cx="24" cy="24" r="22" fill="#0F172A" stroke="#C084FC" stroke-width="2.5"/><ellipse cx="24" cy="26" rx="15" ry="6" fill="#A78BFA" stroke="#E9D5FF" stroke-width="2"/><path d="M15 24c1-7 17-7 18 0" fill="#67E8F9" stroke="#CFFAFE" stroke-width="1.8"/><circle cx="15" cy="26" r="1.8" fill="#FDE047"/><circle cx="24" cy="28" r="1.8" fill="#FDE047"/><circle cx="33" cy="26" r="1.8" fill="#FDE047"/><circle cx="12" cy="13" r="1.5" fill="#FDE047"/><circle cx="37" cy="14" r="1.2" fill="#F9A8D4"/></svg>`
  };
  return map[tierId] || map.tier_2;
}

function renderSkyTierIconHtml(tierId, sizeCls = "w-9 h-9") {
  const tObj = getSkyTierObj(tierId);
  return `
    <span class="relative inline-flex ${sizeCls} rounded-full overflow-hidden shrink-0 items-center justify-center">
      <img decoding="sync" src="${escapeHtmlSafe(tObj.img || "")}" alt="${escapeHtmlSafe(tObj.vehicle)}" class="w-full h-full object-contain" onerror="this.style.display='none';this.nextElementSibling.style.display='block';" />
      <span style="display:none;" class="w-full h-full">${getSkyTierSvg(tierId)}</span>
    </span>`;
}

// =========================================================================
// 1. 第 5 冊卡片詳情視窗（含 5 階空間條、全段點選式朗讀、🎤 小老師翻轉卡）
// =========================================================================
function openSkyPokedexModal(skyId, filterCat = "all", onUpdated = null) {
  grantPokedexDailyPraise("探索星空氣象圖鑑");
  const allSkies = Array.isArray(window.SANRIO_SKY_POKEDEX) ? window.SANRIO_SKY_POKEDEX : [];
  if (!allSkies.length) return;
  const pass = ensureSkyPassport();
  const list = allSkies.filter(item => {
    if (filterCat === "coLearned") return pass.coLearned.includes(item.id);
    if (filterCat === "wish") return pass.wish.includes(item.id);
    if (filterCat && filterCat !== "all") return item.zone === filterCat;
    return true;
  });
  let curIdx = Math.max(0, list.findIndex(x => x.id === skyId));
  if (!list.length) return;

  const meta = window.POKEDEX5_SKY_META || {};
  const tiers = Array.isArray(meta.altitudeTiers) ? meta.altitudeTiers : [];

  if (typeof window._closeSkyPokedexModal === "function") {
    try { window._closeSkyPokedexModal(true); } catch (_) {}
  }
  const oldOv = document.getElementById("sky-pokedex-overlay");
  if (oldOv) oldOv.remove();
  const ov = document.createElement("div");
  ov.id = "sky-pokedex-overlay";
  ov.className = "fixed inset-0 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-4";
  ov.style.zIndex = "95";
  document.body.appendChild(ov);
  if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();

  let imgTapCount = 0;
  let toastMsg = "";
  let toastIcon = "";
  let quizPanelOpen = false;
  let quizRevealed = false;
  let parentOutcomeMsg = "";

  const closeModalFn = (fromPop = false) => {
    if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
    if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
    window._closeSkyPokedexModal = null;
    if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
    if (!fromPop && typeof onUpdated === "function") onUpdated();
  };
  window._closeSkyPokedexModal = closeModalFn;

  const renderCard = () => {
    const item = list[curIdx];
    const isSeen = pass.seen.includes(item.id);
    const isWish = pass.wish.includes(item.id);
    const isCo = pass.coLearned.includes(item.id);
    const isNight = !!_skyNightMode;
    const nightGlow = isNight && item.isNightStar;
    const tObj = getSkyTierObj(item.tier);
    const buddy = getSkyActiveBuddy();

    const tierBarHtml = tiers.map(t => {
      const active = t.id === item.tier;
      return `
        <div class="flex flex-col items-center gap-0.5 flex-1 min-w-0">
          <div class="relative ${active ? "scale-110 ring-2 ring-amber-400 rounded-full shadow-sm" : "opacity-45"} transition-transform">
            ${renderSkyTierIconHtml(t.id, "w-8 h-8")}
            ${active ? `<img decoding="sync" src="${buddy.img}" alt="${escapeHtmlSafe(buddy.name)}" class="w-4 h-4 rounded-full border border-white bg-white absolute -bottom-1 -right-1 shadow-xs object-cover" />` : ""}
          </div>
          <span class="text-[11px] font-black leading-tight truncate max-w-full ${active ? (isNight ? "text-amber-300" : "text-indigo-800") : "text-stone-400"}">${escapeHtmlSafe(t.name)}</span>
        </div>`;
    }).join("");

    const curStepQuiz = (typeof _modalLocalFontStep === "number") ? _modalLocalFontStep : 0;
    const quizFontLbl = curStepQuiz === 2 ? "A++" : (curStepQuiz === 1 ? "A+ 大" : "A+");
    const quizFontBtnCls = curStepQuiz > 0 ? "bg-[#FDECC8] text-[#6E3B09] border-[#DFAC5B]" : "bg-white text-[#7D2B4C] border-[#EAB0C6]";
    const quizSpk = `<img decoding="sync" src="./assets/images/icons/icon_ui_speaker.webp?v=2" alt="" class="w-4 h-4 object-contain shrink-0" />`;
    const quizOverlayHtml = quizPanelOpen ? `
      <div class="absolute inset-0 z-20 flex flex-col ${nightGlow ? "bg-slate-900 text-slate-100" : "bg-gradient-to-b from-[#FFF5F8] via-[#FFFDF9] to-[#FFF9EE] text-stone-800"} overflow-hidden">
        <div class="px-3.5 py-2.5 ${nightGlow ? "bg-indigo-950 border-indigo-700" : "bg-white/95 border-[#F2C6D6]"} border-b-2 flex items-center justify-between gap-2 shrink-0">
          <span class="text-sm font-black ${nightGlow ? "text-amber-300" : "text-[#8E2A4A]"} truncate">${_libWc("🎤")}小老師出題卡</span>
          <div class="flex items-center gap-1.5 shrink-0">
            <button id="btn-sky-quiz-font" type="button" class="btn-detail-local-font sanrio-btn px-2.5 h-8 rounded-full border text-xs font-black ${quizFontBtnCls}">${quizFontLbl}</button>
            <button id="btn-sky-toggle-quiz" type="button" class="sanrio-btn px-3 h-8 rounded-full bg-white border border-[#EAB0C6] text-[#8E2A4A] text-xs font-black shrink-0">← 回圖鑑</button>
          </div>
        </div>

        <div class="${quizRevealed ? "p-3.5 gap-2.5" : "p-4 gap-3.5"} overflow-y-auto overscroll-contain flex-1 flex flex-col items-center justify-start" style="touch-action:pan-y;">
          <div class="${quizRevealed ? "w-[184px] h-[184px] sm:w-[196px] sm:h-[196px]" : "w-[260px] h-[260px] sm:w-[280px] sm:h-[280px]"} rounded-2xl border-2 ${nightGlow ? "border-amber-300/70 bg-slate-800" : "border-[#F2C6D6] bg-[#FFFDF7]"} shadow-sm overflow-hidden flex items-center justify-center shrink-0 transition-all duration-200 p-1">
            <img loading="lazy" decoding="async" src="${escapeHtmlSafe(item.image)}" alt="題目插畫" class="w-full h-full object-contain" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" />
            <div style="display:none;" class="w-full h-full items-center justify-center text-6xl">${item.fallbackEmoji || "✨"}</div>
          </div>

          <div class="w-full ${quizRevealed ? "p-3 space-y-1.5" : "p-4 space-y-2.5"} rounded-2xl bg-white border-2 border-[#F2C6D6] shadow-xs text-stone-800">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-black text-[#A3365D]">📋 遞給爸媽看（背後故事已遮住！）</span>
              <button id="btn-sky-say-paq" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-[#FFF3D6] hover:bg-[#FDE8BA] border border-[#E6C37A] text-[#6E450A] text-xs font-black shrink-0 inline-flex items-center gap-1">${quizSpk}<span>唸題目</span></button>
            </div>
            <div class="${quizRevealed ? "text-base" : "text-lg sm:text-xl"} font-black text-stone-800 leading-relaxed">${escapeHtmlSafe(item.parentAskQ)}</div>
          </div>

          ${!quizRevealed ? `
            <button id="btn-sky-reveal-ans" type="button" class="sanrio-btn w-full py-3 rounded-2xl bg-gradient-to-r from-[#FCE1EB] to-[#FDE8D7] hover:from-[#F9D2E1] hover:to-[#FBDAC2] border-2 border-[#E398B4] text-[#7D2B4C] text-base font-black shadow-xs">✨ 揭曉小老師解答！</button>
          ` : `
            <div class="w-full p-3.5 rounded-2xl bg-[#FFF8E8] border-2 border-[#E6C584] space-y-2 text-stone-800">
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-black text-[#6E450A]">${_libWc("💡")}小老師解答揭曉</span>
                <button id="btn-sky-say-paa" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-white border border-[#E6C584] text-[#6E450A] text-xs font-black shrink-0 inline-flex items-center gap-1">${quizSpk}<span>點我唸</span></button>
              </div>
              <div class="text-base sm:text-lg font-black text-stone-800 leading-relaxed">${escapeHtmlSafe(item.parentAskA)}</div>
            </div>

            <div class="w-full grid grid-cols-2 gap-2">
              <button id="btn-sky-parent-stumped" type="button" class="sanrio-btn py-2.5 px-2 rounded-xl bg-[#FCE4EC] hover:bg-[#F9D2DF] border-2 border-[#E49BB2] text-[#8E2A4A] text-xs sm:text-sm font-black shadow-2xs">😆 爸媽被我難倒了！</button>
              <button id="btn-sky-parent-right" type="button" class="sanrio-btn py-2.5 px-2 rounded-xl bg-[#E2F6EC] hover:bg-[#D1EFE0] border-2 border-[#86C9A8] text-[#1D5E44] text-xs sm:text-sm font-black shadow-2xs">👏 爸媽答對了！</button>
            </div>

            ${parentOutcomeMsg ? `<div class="w-full p-2.5 rounded-xl bg-white border border-[#F2C6D6] text-xs sm:text-sm font-black text-[#8E2A4A] text-center">${escapeHtmlSafe(parentOutcomeMsg)}</div>` : ""}

            <div class="w-full p-3 rounded-2xl bg-white/95 border border-[#C2DFEE] space-y-2 text-stone-800">
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-black text-[#1F5373]">🐾 10 秒親子小約定</span>
                <button id="btn-sky-say-task" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-[#EFF7FC] border border-[#BBD9EC] text-[#1F5373] text-xs font-black shrink-0 inline-flex items-center gap-1">${quizSpk}<span>點我唸</span></button>
              </div>
              <div class="text-sm font-bold text-stone-700 leading-relaxed">${escapeHtmlSafe(resolveHeroStoryText(item.togetherTask))}</div>
              <button id="btn-sky-colearn-stamp" type="button" class="sanrio-btn w-full py-2 rounded-xl border-2 text-sm font-black ${isCo ? "bg-[#FCE4EC] text-[#8E2A4A] border-[#E49BB2]" : "bg-white text-[#8E2A4A] border-[#F2C6D6] hover:bg-[#FFF5F8]"}">${isCo ? "💗 已蓋下親子共學章 ✓" : "💗 蓋下親子共學章"}</button>
            </div>
          `}
        </div>
      </div>` : "";

    const curStep = (typeof _modalLocalFontStep === "number") ? _modalLocalFontStep : 0;
    const fontAttr = curStep === 2 ? 'data-local-font="xl"' : (curStep === 1 ? 'data-local-font="lg"' : "");
    const fontLbl = curStep === 2 ? "A++" : (curStep === 1 ? "A+ 大" : "A+");
    const fontBtnCls = curStep > 0 ? "bg-[#FDECC8] text-[#7A4A0A] border-[#E5B85B]" : "bg-amber-50 text-amber-900 border-amber-300";
    ov.innerHTML = `
      <div id="sky-card" ${fontAttr} class="dex-detail-card relative w-[94vw] max-w-[430px] max-h-[94dvh] rounded-3xl border-4 ${nightGlow ? "border-amber-400 bg-slate-900 text-slate-100" : "border-indigo-300 bg-[#FFFDF7] text-stone-800"} shadow-2xl flex flex-col overflow-hidden">
        ${quizOverlayHtml}

        <div class="px-4 py-2.5 ${nightGlow ? "bg-indigo-950/90 border-indigo-700" : "bg-gradient-to-r from-indigo-50 via-sky-50 to-purple-50 border-indigo-100"} border-b-2 flex items-center justify-between gap-2 shrink-0">
          <div class="flex items-center gap-1.5 min-w-0">
            <span class="px-2.5 py-0.5 rounded-full bg-[#E5E7FB] border border-[#B2B9F2] text-[#322E85] text-xs font-black shrink-0">${escapeHtmlSafe(item.gradeTag || "天文氣象")}</span>
            <span class="text-xs sm:text-sm font-black truncate ${nightGlow ? "text-amber-200" : "text-indigo-950"}">${escapeHtmlSafe(tObj.vehicle)}・${escapeHtmlSafe(tObj.name)}</span>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button id="btn-sky-local-font" type="button" class="btn-detail-local-font sanrio-btn px-2.5 py-1 rounded-full border text-[11px] font-black whitespace-nowrap shadow-2xs ${fontBtnCls}" title="暫時放大圖卡文字（關閉後恢復預設）">${fontLbl}</button>
            <button id="btn-sky-close" type="button" class="px-3 h-8 rounded-full bg-white border border-indigo-200 text-stone-600 text-xs font-black shrink-0">關閉 ✕</button>
          </div>
        </div>

        <div class="px-4 py-3 overflow-y-auto overscroll-contain space-y-3 flex-1" style="touch-action:pan-y;">
          <div class="flex flex-col items-center">
            <button id="btn-sky-tap" type="button" title="點圖放大＋小彩蛋！" class="relative w-[70vw] max-w-[252px] aspect-square rounded-2xl border-2 ${nightGlow ? "border-amber-300/80 shadow-lg bg-[#FFFDF7]" : "border-indigo-100 shadow-xs bg-[#FFFDF7]"} overflow-hidden flex items-center justify-center active:scale-95 transition-transform">
              <img id="sky-card-img" src="${escapeHtmlSafe(item.image)}" alt="${escapeHtmlSafe(item.zh)}" loading="lazy" decoding="async" class="w-full h-full object-contain" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" />
              <div style="display:none;" class="w-full h-full flex-col items-center justify-center gap-1 p-2">
                <span class="text-6xl">${item.fallbackEmoji || "✨"}</span>
                <span class="text-xs font-black text-indigo-800 bg-white/80 px-2.5 py-0.5 rounded-full">${escapeHtmlSafe(item.zh)}</span>
              </div>
            </button>
            <div class="text-xs font-bold ${nightGlow ? "text-indigo-200/85" : "text-stone-400"} mt-1.5">👆 點圖放大＋小彩蛋！</div>
            <div id="sky-toast-slot" class="${toastMsg ? "mt-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-50 via-sky-50 to-purple-50 border border-indigo-300 text-indigo-950 text-xs sm:text-sm font-black text-center leading-snug" : "hidden"}">${toastIcon ? `<span class="mr-1">${escapeHtmlSafe(toastIcon)}</span>` : ""}${escapeHtmlSafe(toastMsg)}</div>
          </div>

          <div class="space-y-2">
            <div class="flex items-baseline justify-between gap-2 flex-wrap">
              <div class="dex-detail-en font-black ${nightGlow ? "text-amber-200" : "text-stone-800"} leading-tight">${escapeHtmlSafe(item.zh)}</div>
              <div class="dex-detail-zh font-bold ${nightGlow ? "text-indigo-200" : "text-stone-500"}">${escapeHtmlSafe(item.en)}</div>
            </div>
            <div class="grid grid-cols-2 gap-2">
              <button id="btn-sky-say-zh" type="button" class="sanrio-btn py-2 px-3 rounded-full bg-[#EAEBFB] hover:bg-[#DCE0FA] border border-[#B7BDF0] text-[#322E85] text-xs sm:text-sm font-black shadow-2xs whitespace-nowrap inline-flex items-center justify-center gap-1"><img decoding="sync" src="./assets/images/icons/icon_ui_speaker.webp?v=2" alt="" class="w-4 h-4 object-contain" /><span>唸故事（中文）</span></button>
              <button id="btn-sky-say-en" type="button" class="sanrio-btn py-2 px-3 rounded-full bg-[#E6F4FC] hover:bg-[#D5ECFA] border border-[#A5D3EC] text-[#1A4E6E] text-xs sm:text-sm font-black shadow-2xs whitespace-nowrap inline-flex items-center justify-center gap-1"><img decoding="sync" src="./assets/images/icons/icon_ui_speaker.webp?v=2" alt="" class="w-4 h-4 object-contain" /><span>聽英文名稱</span></button>
            </div>
          </div>

          <div class="p-3.5 rounded-2xl ${nightGlow ? "bg-slate-800/90 border border-indigo-700 text-slate-100" : "bg-white border-2 border-amber-100 text-stone-700"} dex-detail-prose font-bold">
            ${escapeHtmlSafe(item.story)}
          </div>

          <div class="p-2 rounded-2xl ${nightGlow ? "bg-slate-800/80 border border-indigo-700" : "bg-indigo-50/70 border border-indigo-100"}">
            <div class="flex items-center justify-between gap-1">${tierBarHtml}</div>
          </div>

          <div class="p-3 rounded-2xl bg-sky-50 border border-sky-200 text-sm font-bold text-sky-950 leading-relaxed space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <span class="font-black text-sky-800">${_libWc("🔎")}比一比小秘密</span>
              <button id="btn-sky-say-cmp" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-white border border-sky-300 text-sky-800 text-xs font-black shrink-0">${(typeof renderStickerIconHtml==="function")?renderStickerIconHtml("🔊","w-4 h-4 inline-block object-contain align-[-3px] mr-0.5"):"🔊"}點我唸</button>
            </div>
            <div>${escapeHtmlSafe(item.compareTip)}</div>
          </div>

          <div class="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-sm font-bold text-emerald-950 leading-relaxed space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <span class="font-black text-emerald-800">${_libWc("🛡️")}抬頭與安全叮嚀</span>
              <button id="btn-sky-say-rule" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-white border border-emerald-300 text-emerald-800 text-xs font-black shrink-0">${(typeof renderStickerIconHtml==="function")?renderStickerIconHtml("🔊","w-4 h-4 inline-block object-contain align-[-3px] mr-0.5"):"🔊"}點我唸</button>
            </div>
            <div>${escapeHtmlSafe(item.skyRule)}</div>
          </div>

          ${item.nightWhisper ? `
            <div class="p-3 rounded-2xl ${nightGlow ? "bg-indigo-950 text-amber-100 border-2 border-amber-400" : "bg-indigo-50 text-indigo-950 border border-indigo-200"} text-sm font-bold leading-relaxed flex items-start justify-between gap-2">
              <span class="min-w-0">🌙 ${escapeHtmlSafe(item.nightWhisper)}</span>
              <button id="btn-sky-say-night" type="button" class="sanrio-btn shrink-0 px-2.5 py-1 rounded-full bg-white/95 border border-indigo-300 text-indigo-900 text-xs font-black">${(typeof renderStickerIconHtml==="function")?renderStickerIconHtml("🔊","w-4 h-4 object-contain"):"🔊"}</button>
            </div>` : ""}

          ${!quizPanelOpen ? `
            <button id="btn-sky-toggle-quiz" type="button" class="sanrio-btn w-full p-3 rounded-2xl border-2 border-pink-300 bg-gradient-to-r from-pink-50 via-amber-50 to-sky-50 flex items-center justify-between gap-2 text-left shadow-xs">
              <div class="min-w-0">
                <div class="text-sm font-black text-pink-800">${_libWc("🎤")}拿去問問爸媽！當小小老師 ${isCo ? "💗" : ""}</div>
                <div class="text-xs font-bold text-pink-600/90 mt-0.5">點開會自動遮住故事，爸媽不會偷看到答案！</div>
              </div>
              <span class="px-2.5 py-1 rounded-full bg-white border border-pink-300 text-pink-700 text-xs font-black shrink-0">出題 ▸</span>
            </button>
          ` : ""}

          <div class="grid grid-cols-2 gap-2 pt-0.5">
            <button id="btn-sky-seen" type="button" class="sanrio-btn py-2.5 px-2 rounded-xl border-2 text-sm font-black ${isSeen ? "bg-[#E2E7FF] text-[#28357A] border-[#96A2EA]" : "bg-white text-indigo-900 border-indigo-300"}">${isSeen ? "✨ 已認識了 ✓" : "✨ 蓋章：認識了"}</button>
            <button id="btn-sky-wish" type="button" class="sanrio-btn py-2.5 px-2 rounded-xl border-2 text-sm font-black ${isWish ? "bg-[#FDECC8] text-[#7A4A0A] border-[#E5B85B]" : "bg-white text-amber-900 border-amber-300"}">${isWish ? "⭐ 想親眼看看 ✓" : "⭐ 想親眼看看"}</button>
          </div>
        </div>

        <div class="px-4 py-2.5 ${nightGlow ? "bg-indigo-950/90 border-indigo-700" : "bg-white/95 border-indigo-100"} border-t-2 flex items-center justify-between gap-2 shrink-0">
          <button id="btn-sky-prev" type="button" class="sanrio-btn px-3.5 py-2 rounded-xl bg-indigo-100 hover:bg-indigo-200 border border-indigo-300 text-indigo-950 text-xs sm:text-sm font-black">◀ 上一張</button>
          <span class="text-xs sm:text-sm font-black ${nightGlow ? "text-indigo-200" : "text-stone-500"}">${curIdx + 1} / ${list.length}</span>
          <button id="btn-sky-next" type="button" class="sanrio-btn px-3.5 py-2 rounded-xl bg-indigo-100 hover:bg-indigo-200 border border-indigo-300 text-indigo-950 text-xs sm:text-sm font-black">下一張 ▶</button>
        </div>
      </div>`;

    ov.onclick = (ev) => { if (ev.target === ov) closeModalFn(false); };
    ov.querySelector("#btn-sky-close").onclick = () => { SFX.click(); closeModalFn(false); };
    const skyQuizFontBtn = ov.querySelector("#btn-sky-quiz-font");
    if (skyQuizFontBtn) skyQuizFontBtn.onclick = () => {
      SFX.click();
      const nextStep = (((typeof _modalLocalFontStep === "number") ? _modalLocalFontStep : 0) + 1) % 3;
      if (typeof applyModalLocalFont === "function") applyModalLocalFont(nextStep);
      renderCard();
    };
    const skyLfBtn = ov.querySelector("#btn-sky-local-font");
    if (skyLfBtn) skyLfBtn.onclick = () => {
      SFX.click();
      const nextStep = (((typeof _modalLocalFontStep === "number") ? _modalLocalFontStep : 0) + 1) % 3;
      if (typeof applyModalLocalFont === "function") applyModalLocalFont(nextStep);
    };

    ov.querySelector("#btn-sky-tap").onclick = () => {
      if (typeof SFX.petBoop === "function") SFX.petBoop(); else SFX.click();
      const pool = getSkyBuddyPool();
      const chosen = pool[curIdx % pool.length];
      if (!pass.secretClicks.includes(item.id)) {
        pass.secretClicks.push(item.id);
        saveState();
      }
      const eggLine = item.tapText ? `${item.tapText}（${chosen.emoji} ${chosen.name}：下次一起抬頭尋找${item.zh}的身影吧！）` : `${chosen.emoji} ${chosen.name}悄悄說：「下次一起抬頭尋找${item.zh}的身影吧！」`;
      openDexArtLightbox({
        image: item.image,
        zh: item.zh,
        en: item.en,
        badge: item.gradeTag || "星空宇宙氣象",
        eggIcon: item.tapIcon || "✨",
        eggTitle: `${item.zh}・星空小彩蛋`,
        eggText: eggLine
      });
    };

    ov.querySelector("#btn-sky-say-zh").onclick = () => {
      SFX.click();
      if (typeof speakText === "function") speakText(applySkyTtsFix(`${item.zh}。${item.story}`), "zh-TW", 0.92);
    };
    ov.querySelector("#btn-sky-say-en").onclick = () => {
      SFX.click();
      if (typeof speakText === "function") speakText(item.en, "en-US", 0.90);
    };
    ov.querySelector("#btn-sky-say-cmp").onclick = () => {
      SFX.click();
      if (typeof speakText === "function") speakText(applySkyTtsFix(`比一比小秘密：${item.compareTip}`), "zh-TW", 0.92);
    };
    ov.querySelector("#btn-sky-say-rule").onclick = () => {
      SFX.click();
      if (typeof speakText === "function") speakText(applySkyTtsFix(`抬頭與安全叮嚀：${item.skyRule}`), "zh-TW", 0.92);
    };
    const nwBtn = ov.querySelector("#btn-sky-say-night");
    if (nwBtn) nwBtn.onclick = () => {
      SFX.click();
      if (typeof speakText === "function") speakText(applySkyTtsFix(item.nightWhisper), "zh-TW", 0.92);
    };

    ov.querySelector("#btn-sky-toggle-quiz").onclick = () => {
      SFX.click();
      quizPanelOpen = !quizPanelOpen;
      renderCard();
    };
    const paqBtn = ov.querySelector("#btn-sky-say-paq");
    if (paqBtn) paqBtn.onclick = () => {
      SFX.click();
      if (typeof speakText === "function") speakText(applySkyTtsFix(item.parentAskQ), "zh-TW", 0.92);
    };
    const revBtn = ov.querySelector("#btn-sky-reveal-ans");
    if (revBtn) revBtn.onclick = () => {
      SFX.click();
      quizRevealed = true;
      renderCard();
    };
    const paaBtn = ov.querySelector("#btn-sky-say-paa");
    if (paaBtn) paaBtn.onclick = () => {
      SFX.click();
      if (typeof speakText === "function") speakText(applySkyTtsFix(item.parentAskA), "zh-TW", 0.92);
    };
    const taskBtn = ov.querySelector("#btn-sky-say-task");
    if (taskBtn) taskBtn.onclick = () => {
      SFX.click();
      if (typeof speakText === "function") speakText(applySkyTtsFix(item.togetherTask), "zh-TW", 0.92);
    };
    const stumpedBtn = ov.querySelector("#btn-sky-parent-stumped");
    if (stumpedBtn) stumpedBtn.onclick = () => {
      if (typeof SFX.win === "function") SFX.win(); else SFX.click();
      if (typeof confetti === "function") confetti({ particleCount: 28, spread: 50, origin: { y: 0.7 } });
      parentOutcomeMsg = `🎉 哇～${buddy.name}幫你拍拍手！連大人都從小老師身上學到新知識囉！`;
      if (!pass.coLearned.includes(item.id)) { pass.coLearned.push(item.id); saveState(); }
      renderCard();
    };
    const rightBtn = ov.querySelector("#btn-sky-parent-right");
    if (rightBtn) rightBtn.onclick = () => {
      if (typeof SFX.win === "function") SFX.win(); else SFX.click();
      parentOutcomeMsg = `👏 好強喔！${buddy.name}說你們是最有默契的親子觀星小隊！`;
      if (!pass.coLearned.includes(item.id)) { pass.coLearned.push(item.id); saveState(); }
      renderCard();
    };
    const coBtn = ov.querySelector("#btn-sky-colearn-stamp");
    if (coBtn) coBtn.onclick = () => {
      const idx = pass.coLearned.indexOf(item.id);
      if (idx >= 0) { SFX.click(); pass.coLearned.splice(idx, 1); }
      else { if (typeof SFX.win === "function") SFX.win(); else SFX.click(); pass.coLearned.push(item.id); }
      saveState();
      renderCard();
    };

    ov.querySelector("#btn-sky-seen").onclick = () => {
      const idx = pass.seen.indexOf(item.id);
      if (idx >= 0) { SFX.click(); pass.seen.splice(idx, 1); }
      else { if (typeof SFX.petBoop === "function") SFX.petBoop(); else SFX.click(); pass.seen.push(item.id); }
      saveState();
      renderCard();
    };
    ov.querySelector("#btn-sky-wish").onclick = () => {
      SFX.click();
      const idx = pass.wish.indexOf(item.id);
      if (idx >= 0) pass.wish.splice(idx, 1);
      else pass.wish.push(item.id);
      saveState();
      renderCard();
    };
    ov.querySelector("#btn-sky-prev").onclick = () => {
      SFX.click();
      if (window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch (_) {} }
      curIdx = (curIdx - 1 + list.length) % list.length;
      imgTapCount = 0; toastMsg = ""; quizPanelOpen = false; quizRevealed = false; parentOutcomeMsg = "";
      renderCard();
    };
    ov.querySelector("#btn-sky-next").onclick = () => {
      SFX.click();
      if (window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch (_) {} }
      curIdx = (curIdx + 1) % list.length;
      imgTapCount = 0; toastMsg = ""; quizPanelOpen = false; quizRevealed = false; parentOutcomeMsg = "";
      renderCard();
    };
  };

  renderCard();
}

// =========================================================================
// 2. 小遊戲 A｜🎒 小小氣象台：幫小夥伴打包＋開播！（零扣分裝備箱 × 主播台）
// =========================================================================
function openSkyWeatherAnchorGame(onDone) {
  const meta = window.POKEDEX5_SKY_META || {};
  const cases = Array.isArray(meta.weatherCases) ? [...meta.weatherCases] : [];
  const gearPool = Array.isArray(meta.weatherGearPool) ? meta.weatherGearPool : [];
  if (!cases.length || !gearPool.length) return;
  const buddies = getSkyBuddyPool();
  const roundCases = cases.sort(() => Math.random() - 0.5).slice(0, 5);
  let idx = 0;
  let picked = [];
  let hintMsg = "";
  let broadcastMode = false;
  let readToParentDone = false;

  const oldOv = document.getElementById("sky-weather-overlay");
  if (oldOv) oldOv.remove();
  const ov = document.createElement("div");
  ov.id = "sky-weather-overlay";
  ov.className = "fixed inset-0 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-3";
  ov.style.zIndex = "96";
  document.body.appendChild(ov);
  if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();

  const closeGame = () => {
    if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
    if (ov.parentNode) ov.parentNode.removeChild(ov);
    if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
    if (typeof onDone === "function") onDone();
  };

  const getChoicesForCase = (c) => {
    const req = gearPool.filter(g => c.correctGear.includes(g.id));
    const others = gearPool.filter(g => !c.correctGear.includes(g.id)).sort(() => Math.random() - 0.5).slice(0, 4);
    return [...req, ...others].sort(() => Math.random() - 0.5);
  };
  let curGearChoices = getChoicesForCase(roundCases[0]);

  const render = () => {
    if (idx >= roundCases.length) {
      const pass = ensureSkyPassport();
      if (!pass.badges.includes("weather_anchor")) { pass.badges.push("weather_anchor"); saveState(); }
      if (typeof confetti === "function") confetti({ particleCount: 45, spread: 60, origin: { y: 0.65 } });
      ov.innerHTML = `
        <div class="w-[92vw] max-w-[390px] rounded-3xl border-4 border-sky-300 bg-[#FFFDF7] p-5 text-center space-y-3 shadow-2xl">
          <img src="${ASSETS.iconModalWeatherMic}" alt="小小氣象主播" decoding="sync" class="w-20 h-20 mx-auto object-contain drop-shadow-sm" />
          <div class="text-lg font-black text-sky-900">獲得「小小氣象主播」貼紙！</div>
          <p class="text-xs sm:text-sm font-bold text-stone-700 leading-relaxed">太棒了！你成功幫小夥伴打包完 5 趟天氣裝備，還完成了超專業的氣象播報！</p>
          <button id="btn-wtr-done" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#DCF0FC] to-[#D8F3EA] hover:from-[#CCE7F8] hover:to-[#C8ECE0] border-2 border-[#8EC6DE] text-[#1A4E66] font-black text-sm shadow-2xs">${_libWc("📚")}回到星空圖鑑</button>
        </div>`;
      ov.querySelector("#btn-wtr-done").onclick = () => { SFX.click(); closeGame(); };
      return;
    }

    const c = roundCases[idx];
    const buddy = buddies[idx % buddies.length];

    if (broadcastMode) {
      ov.innerHTML = `
        <div class="w-[92vw] max-w-[400px] rounded-3xl border-4 border-amber-300 bg-[#FFFDF7] p-4 space-y-3 shadow-2xl">
          <div class="flex items-center justify-between gap-2">
            <span class="px-2.5 py-0.5 rounded-full bg-[#FDE2E6] text-[#8E2D3D] text-xs font-black animate-pulse border border-[#EA9AA8]">🔴 ON AIR・三麗鷗氣象台</span>
            <button id="btn-wtr-close" type="button" class="px-2.5 h-7 rounded-full bg-white border border-stone-200 text-stone-500 text-xs font-black">離開 ✕</button>
          </div>
          <div class="relative w-full aspect-[16/8.6] rounded-2xl overflow-hidden border-2 border-sky-200 shadow-sm bg-[#F5F9FD] select-none">
            <img loading="lazy" decoding="async" src="./assets/images/pokedex5/sky_weather_anchor_bg.webp?v=6.24.2" alt="星空氣象主播台" class="absolute inset-0 w-full h-full object-cover object-center" />
            <div class="absolute top-1.5 left-1.5 z-20 px-2 py-0.5 rounded-full bg-[#FDE2E6] text-[#8E2D3D] text-[10px] font-black shadow animate-pulse border border-[#EA9AA8]">🔴 LIVE 播報中</div>
            <div class="absolute z-20 pointer-events-none" style="left:36%; bottom:5%; width:23%; aspect-ratio:1/1;">
              <div class="absolute left-1/2 -translate-x-1/2 bottom-[2%] w-[72%] h-[15%] rounded-full" style="background:radial-gradient(ellipse at center, rgba(110,76,42,0.28) 0%, rgba(110,76,42,0) 74%);"></div>
              <img decoding="sync" src="${escapeHtmlSafe(buddy.fullImg || buddy.img)}" alt="${escapeHtmlSafe(buddy.name)}" class="relative w-full h-full object-contain drop-shadow anim-hero-idle" />
            </div>
          </div>
          <div class="p-3.5 rounded-2xl bg-gradient-to-br from-sky-50 via-white to-amber-50 border-2 border-sky-300 shadow-inner space-y-2.5">
            <div class="flex items-center gap-2.5">
              <img decoding="sync" src="${buddy.img}" alt="${escapeHtmlSafe(buddy.name)}" class="w-12 h-12 rounded-full border-2 ${buddy.ring} bg-white object-cover shrink-0" />
              <div>
                <div class="text-xs font-black text-sky-900">🎙️ 今日小主播：${escapeHtmlSafe(c.title)}</div>
                <div class="text-[11px] font-bold text-stone-500">試著大聲唸給身邊的爸爸媽媽聽吧！</div>
              </div>
            </div>
            <div class="p-3 rounded-xl bg-white border border-sky-200 text-xs sm:text-sm font-black text-stone-800 leading-relaxed">
              「${escapeHtmlSafe(c.broadcastScript)}」
            </div>
            <div class="flex items-center justify-between gap-2">
              <button id="btn-wtr-say-script" type="button" class="sanrio-btn px-3 py-1.5 rounded-full bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-950 text-xs font-black">${(typeof renderStickerIconHtml==="function")?renderStickerIconHtml("🔊","w-4 h-4 inline-block object-contain align-[-3px] mr-0.5"):"🔊"}聽${escapeHtmlSafe(buddy.name)}示範播報</button>
              <button id="btn-wtr-parent-clap" type="button" class="sanrio-btn px-3 py-1.5 rounded-full ${readToParentDone ? "bg-[#FAD9E6] text-[#7A1F42]" : "bg-pink-100 text-pink-800 border border-pink-300"} text-xs font-black">${readToParentDone ? "💗 播報完成 ✓" : "💗 我唸給爸媽聽了"}</button>
            </div>
          </div>
          <button id="btn-wtr-next" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#D7EFFA] to-[#D6F3E6] text-[#1A5478] font-black text-sm shadow-sm border border-[#7DBBE0]">${idx + 1 < roundCases.length ? "下一則氣象播報 ➜" : "🎉 領取小主播貼紙！"}</button>
        </div>`;
      ov.querySelector("#btn-wtr-close").onclick = () => { SFX.click(); closeGame(); };
      ov.querySelector("#btn-wtr-say-script").onclick = () => {
        SFX.click();
        if (typeof speakText === "function") speakText(applySkyTtsFix(c.broadcastScript), "zh-TW", 0.92);
      };
      ov.querySelector("#btn-wtr-parent-clap").onclick = () => {
        if (typeof SFX.win === "function") SFX.win(); else SFX.click();
        readToParentDone = true;
        render();
      };
      ov.querySelector("#btn-wtr-next").onclick = () => {
        SFX.click();
        idx += 1;
        picked = []; hintMsg = ""; broadcastMode = false; readToParentDone = false;
        if (idx < roundCases.length) curGearChoices = getChoicesForCase(roundCases[idx]);
        render();
      };
      return;
    }

    ov.innerHTML = `
      <div class="w-[92vw] max-w-[400px] max-h-[92dvh] overflow-y-auto rounded-3xl border-4 border-sky-300 bg-[#FFFDF7] p-4 space-y-3 shadow-2xl">
        <div class="flex items-center justify-between gap-2">
          <span class="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#D7EFFA] to-[#D6F3E6] text-[#1A5478] text-xs font-black border border-[#7DBBE0]">🎒 小小氣象台・第 ${idx + 1}/${roundCases.length} 題</span>
          <button id="btn-wtr-close" type="button" class="px-2.5 h-7 rounded-full bg-white border border-sky-200 text-stone-500 text-xs font-black">先休息 ✕</button>
        </div>
        <div class="relative w-full aspect-[16/8.6] rounded-2xl overflow-hidden border-2 border-sky-200 shadow-sm bg-[#F5F9FD] select-none">
          <img loading="lazy" decoding="async" src="./assets/images/pokedex5/sky_weather_anchor_bg.webp?v=6.24.2" alt="星空氣象主播台" class="absolute inset-0 w-full h-full object-cover object-center" />
          <div class="absolute top-1.5 left-1.5 z-20 px-2 py-0.5 rounded-full bg-white/90 border border-sky-300 text-sky-900 text-[10px] font-black shadow-2xs">🌤️ 氣象觀測室</div>
          <div class="absolute z-20 pointer-events-none" style="right:13%; bottom:6%; width:24%; aspect-ratio:1/1;">
            <div class="absolute left-1/2 -translate-x-1/2 bottom-[2%] w-[72%] h-[15%] rounded-full" style="background:radial-gradient(ellipse at center, rgba(110,76,42,0.28) 0%, rgba(110,76,42,0) 74%);"></div>
            <img decoding="sync" src="${escapeHtmlSafe(buddy.fullImg || buddy.img)}" alt="${escapeHtmlSafe(buddy.name)}" class="relative w-full h-full object-contain drop-shadow anim-hero-idle" />
          </div>
        </div>
        <div class="p-3 rounded-2xl bg-sky-50 border-2 border-sky-200 space-y-2">
          <div class="flex items-start gap-2.5">
            <img decoding="sync" src="${buddy.img}" alt="${escapeHtmlSafe(buddy.name)}" class="w-12 h-12 rounded-full bg-white border-2 ${buddy.ring} object-cover shrink-0 mt-0.5" />
            <div class="min-w-0 flex-1 space-y-1">
              <div class="text-xs font-black text-sky-900">${escapeHtmlSafe(buddy.name)}要出門囉（${escapeHtmlSafe(c.title)}）：</div>
              <div class="text-xs sm:text-sm font-bold text-stone-800 leading-relaxed">「${escapeHtmlSafe(c.prompt)}」</div>
            </div>
          </div>
          <div class="flex items-center justify-between gap-2 pt-1 border-t border-sky-200/70">
            <span class="text-[11px] font-black text-teal-800">🎒 背包已裝：${picked.length} / 2 樣</span>
            <button id="btn-wtr-say-q" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-950 text-[11px] font-black">${(typeof renderStickerIconHtml==="function")?renderStickerIconHtml("🔊","w-4 h-4 inline-block object-contain align-[-3px] mr-0.5"):"🔊"}唸題目</button>
          </div>
        </div>
        ${hintMsg ? `<div class="p-2.5 rounded-xl bg-amber-50 border border-amber-300 text-xs font-black text-amber-900 leading-relaxed flex items-center justify-between gap-2"><span>💡 ${escapeHtmlSafe(hintMsg)}</span><button id="btn-wtr-say-hint" type="button" class="sanrio-btn shrink-0 px-2 py-0.5 rounded-full bg-white border border-amber-300 text-[10px]">${(typeof renderStickerIconHtml==="function")?renderStickerIconHtml("🔊","w-4 h-4 object-contain"):"🔊"}</button></div>` : ""}
        <div class="grid grid-cols-2 gap-2">
          ${curGearChoices.map(g => {
            const sel = picked.includes(g.id);
            return `
              <button type="button" data-gear-id="${g.id}" class="wtr-gear-btn sanrio-btn px-3 py-2.5 rounded-2xl border-2 flex items-center justify-center gap-2 ${sel ? "bg-[#D7EFFA] text-[#1A5478] border-[#7DBBE0] shadow-sm scale-[1.02]" : "bg-white text-stone-800 border-sky-200 hover:bg-sky-50"}">
                <span class="text-2xl leading-none shrink-0">${g.icon}</span>
                <span class="text-sm sm:text-base font-black leading-snug text-left">${escapeHtmlSafe(g.label)}</span>
              </button>`;
          }).join("")}
        </div>
        <button id="btn-wtr-launch" type="button" ${picked.length < 2 ? "disabled" : ""} class="sanrio-btn w-full py-2.5 rounded-2xl font-black text-sm shadow-sm ${picked.length === 2 ? "bg-gradient-to-r from-[#FAD9E6] to-[#FCE0A8] text-[#7A1F42]" : "bg-stone-200 text-stone-400 cursor-not-allowed"}">
          ${picked.length === 2 ? "🎙️ 裝備 OK！開始氣象播報！" : "請點選 2 樣裝備放進背包"}
        </button>
      </div>`;

    ov.querySelector("#btn-wtr-close").onclick = () => { SFX.click(); closeGame(); };
    ov.querySelector("#btn-wtr-say-q").onclick = () => {
      SFX.click();
      if (typeof speakText === "function") speakText(applySkyTtsFix(`${buddy.name}說：${c.prompt}`), "zh-TW", 0.92);
    };
    const hBtn = ov.querySelector("#btn-wtr-say-hint");
    if (hBtn) hBtn.onclick = () => {
      SFX.click();
      if (typeof speakText === "function") speakText(applySkyTtsFix(hintMsg), "zh-TW", 0.92);
    };
    ov.querySelectorAll(".wtr-gear-btn").forEach(b => {
      b.onclick = () => {
        SFX.click();
        const gid = b.getAttribute("data-gear-id");
        const pIdx = picked.indexOf(gid);
        if (pIdx >= 0) picked.splice(pIdx, 1);
        else if (picked.length < 2) picked.push(gid);
        else { picked.shift(); picked.push(gid); }
        hintMsg = "";
        render();
      };
    });
    ov.querySelector("#btn-wtr-launch").onclick = () => {
      if (picked.length < 2) return;
      const ok = c.correctGear.every(g => picked.includes(g));
      if (ok) {
        if (typeof SFX.win === "function") SFX.win(); else SFX.click();
        broadcastMode = true;
        render();
      } else {
        SFX.click();
        hintMsg = c.wrongHint;
        render();
      }
    };
  };

  render();
}

// =========================================================================
// 3. 小遊戲 B｜🔭 星空望遠鏡：3 段調焦找神秘天體（零扣分＋自動日夜目鏡）
// =========================================================================
function openSkyTelescopeGame(onDone) {
  grantPokedexDailyPraise("玩星空望遠鏡");
  const allSkies = (Array.isArray(window.SANRIO_SKY_POKEDEX) ? window.SANRIO_SKY_POKEDEX : []).filter(x => x.inTelescope !== false);
  if (allSkies.length < 6) return;

  const buildDeck = () => [...allSkies].sort(() => Math.random() - 0.5).slice(0, 5);
  let deck = buildDeck();
  const buddyPool = getSkyBuddyPool();
  let buddyIdx = Math.max(0, buddyPool.findIndex(b => b.id === (state && state.hero)));
  let idx = 0;
  let maxClue = 1;
  let activeClue = 1;
  let solved = false;
  let wrongIds = new Set();
  let feedback = "";
  let roundMeta = null;

  const STEP_META = [
    { step: 1, label: "① 調整方向", left: 18 },
    { step: 2, label: "② 轉動焦距", left: 50 },
    { step: 3, label: "③ 星光鎖定", left: 78 }
  ];

  const setupRound = () => {
    const target = deck[idx];
    roundMeta = buildGradedDetectiveChoices(
      allSkies,
      target,
      "zone",
      (a, b) => a.tier === b.tier
    );
    maxClue = 1;
    activeClue = 1;
    solved = false;
    wrongIds = new Set();
    feedback = "";
  };

  const oldOv = document.getElementById("sky-telescope-overlay");
  if (oldOv) oldOv.remove();
  const ov = document.createElement("div");
  ov.id = "sky-telescope-overlay";
  ov.className = "fixed inset-0 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-1.5 sm:p-2.5";
  ov.style.zIndex = "96";
  document.body.appendChild(ov);
  if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();

  const closeGame = () => {
    if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
    ov.remove();
    if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
    if (typeof onDone === "function") onDone();
  };

  const render = () => {
    if (idx >= deck.length) {
      const pass = ensureSkyPassport();
      if (!pass.badges.includes("sky_telescope")) { pass.badges.push("sky_telescope"); saveState(); }
      if (typeof confetti === "function") confetti({ particleCount: 55, spread: 65, origin: { y: 0.65 } });
      const buddy = buddyPool[buddyIdx % buddyPool.length];
      ov.innerHTML = `
        <div class="w-[92vw] max-w-[400px] rounded-3xl border-4 border-indigo-300 bg-[#FFFDF7] p-5 text-center space-y-3 shadow-2xl">
          <div class="flex justify-center">
            <img decoding="sync" src="${escapeHtmlSafe(buddy.fullImg || buddy.img)}" alt="${escapeHtmlSafe(buddy.name)}" class="h-24 w-auto object-contain sky-buddy-idle" />
          </div>
          <div class="text-xl font-black text-indigo-950">🔭 獲得「星空望遠鏡小神探」貼紙！</div>
          <p class="text-sm font-bold text-stone-700 leading-relaxed">太棒了！你和${escapeHtmlSafe(buddy.name)}在星空觀測台一步步調準焦距，成功對焦 5 個天空與宇宙奇景囉！</p>
          <div class="flex flex-col gap-2 pt-1">
            <button id="btn-tel-again" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#E2E7FF] to-[#FAD9E6] text-[#28357A] font-black text-sm shadow-sm border border-[#96A2EA]">🔭 再觀測 5 個新奇景</button>
            <button id="btn-tel-done" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-white border-2 border-indigo-200 text-indigo-950 font-black text-sm">${_libWc("📚")}回到星空圖鑑</button>
          </div>
        </div>`;
      ov.querySelector("#btn-tel-again").onclick = () => {
        SFX.click();
        deck = buildDeck(); idx = 0; setupRound(); render();
      };
      ov.querySelector("#btn-tel-done").onclick = () => { SFX.click(); closeGame(); };
      return;
    }

    const target = deck[idx];
    const buddy = buddyPool[buddyIdx % buddyPool.length];
    const clues = Array.isArray(target.clues) ? target.clues : [target.story];
    const currentClueText = clues[activeClue - 1] || clues[0] || "";
    const actorLeft = solved ? 70 : (STEP_META[activeClue - 1] ? STEP_META[activeClue - 1].left : 18);
    const gridCls = roundMeta.totalCount <= 4 ? "grid-cols-2" : "grid-cols-3";
    const curStep = (typeof _modalLocalFontStep === "number") ? _modalLocalFontStep : 0;
    const fontAttr = curStep === 2 ? 'data-local-font="xl"' : (curStep === 1 ? 'data-local-font="lg"' : "");
    const fontLbl = curStep === 2 ? "A++" : (curStep === 1 ? "A+ 大" : "A+");

    ov.innerHTML = `
      <div ${fontAttr} class="dex-detail-card w-[97vw] max-w-[460px] min-h-[86dvh] max-h-[95dvh] flex flex-col rounded-3xl border-4 border-[#C7BFE8] bg-[#FFFDF9] p-3 space-y-2.5 shadow-2xl overflow-y-auto">
        <div class="flex items-center justify-between gap-1.5 shrink-0">
          <span class="px-3 py-1 rounded-full bg-[#EFEBF9] border border-[#C7BFE8] text-[#3E2F73] text-xs sm:text-sm font-black shadow-2xs">🔭 星空望遠鏡・${idx + 1}/${deck.length}</span>
          <div class="flex items-center gap-1.5">
            ${renderMiniGameBuddyPickerHtml(buddyPool, buddyIdx, false)}
            <button id="btn-tel-font" type="button" class="sanrio-btn px-2 h-7 rounded-full bg-[#FFF7DC] border border-[#E3B77E] text-[#6E3B09] text-[11px] font-black">${fontLbl}</button>
            <button id="btn-tel-close" type="button" class="px-2.5 h-7 rounded-full bg-white border border-[#C7BFE8] text-[#4E3F82] text-xs font-black">✕</button>
          </div>
        </div>

        <!-- 加高星空觀測台舞台（比照陽光溫室小花坊比例） -->
        <div class="relative w-full h-[176px] sm:h-[196px] rounded-2xl overflow-hidden border-2 border-[#C7BFE8] shadow-inner bg-slate-900 select-none shrink-0">
          <img loading="lazy" decoding="async" src="./assets/images/pokedex5/sky_telescope_bg.webp?v=6.16.8" alt="星空觀測台" class="w-full h-full object-cover object-center" />
          ${STEP_META.map(st => {
            const isUnlocked = st.step <= maxClue;
            const isNext = !solved && st.step === maxClue + 1;
            const isCurrent = st.step === activeClue && !solved;
            return `
              <button type="button" data-tel-step="${st.step}" ${!isUnlocked && !isNext ? "disabled" : ""}
                class="tel-step-dot absolute top-2 -translate-x-1/2 px-2.5 py-0.5 rounded-full text-[11px] font-black transition-all shadow-sm border ${isCurrent ? "bg-[#FDE68A] text-[#5C3A1E] border-white scale-105 ring-2 ring-[#FCD34D]" : isUnlocked ? "text-indigo-950 border-indigo-200 cursor-pointer" : isNext ? "bg-amber-100 text-amber-950 border-amber-400 animate-pulse cursor-pointer" : "text-indigo-200 border-indigo-400/50 opacity-80"}"
                style="left:${st.left}%;${isCurrent || isNext ? "" : isUnlocked ? " background: rgba(255, 253, 247, 0.92);" : " background: rgba(30, 27, 75, 0.72);"}">
                ${isUnlocked ? `✓ ${st.step}` : isNext ? `🔭 ${st.step}` : `🔒 ${st.step}`}
              </button>`;
          }).join("")}

          <div id="tel-buddy-actor" class="absolute bottom-2 flex items-end pointer-events-none" style="left: ${actorLeft}%; transform: translateX(-50%); transition: left 0.6s cubic-bezier(0.22, 1, 0.36, 1);">
            <div class="relative">
              <img decoding="sync" src="${escapeHtmlSafe(buddy.fullImg || buddy.img)}" alt="${escapeHtmlSafe(buddy.name)}" class="h-[76px] sm:h-[84px] w-auto object-contain drop-shadow-md sky-buddy-idle" />
              <img decoding="sync" src="./assets/images/pokedex5/sky_mini_telescope.webp?v=6.16.8" alt="小望遠鏡" class="w-11 h-11 object-contain absolute -right-4 bottom-1 drop-shadow-sm" />
            </div>
          </div>

          ${solved ? `
            <button id="btn-tel-zoom-stage" type="button" title="點我看大圖與完整故事" class="cursor-pointer sky-parcel-pop absolute right-3 bottom-3 w-16 h-16 sm:w-[74px] sm:h-[74px] rounded-2xl border-2 border-amber-300 bg-[#FFFDF7] shadow-lg p-0.5 flex items-center justify-center active:scale-95 transition-transform">
              <img decoding="sync" src="${escapeHtmlSafe(target.image)}" alt="${escapeHtmlSafe(target.zh)}" class="w-full h-full object-contain" style="mix-blend-mode:multiply;" />
              <span class="absolute bottom-0.5 right-0.5 w-4 h-4 rounded-full bg-white/95 border border-indigo-300 text-[9px] flex items-center justify-center">${_libWc("🔍")}</span>
            </button>
          ` : `
            <div class="absolute right-3 top-9 w-11 h-11 rounded-full border-2 border-amber-300/80 flex items-center justify-center text-lg shadow-md pointer-events-none" style="background: rgba(30, 27, 75, 0.72);">✨</div>
          `}
        </div>

        ${solved ? `
          <div class="p-3 rounded-2xl bg-[#EFF9F3] border-2 border-[#84C9A8] space-y-2 shrink-0">
            <div class="flex items-center justify-between gap-2">
              <span class="text-sm font-black text-[#1E5D46]">✨ 對焦成功！就是「${escapeHtmlSafe(target.zh)}」${maxClue === 1 ? "（🌟 星光神眼！）" : ""}</span>
              <button id="btn-tel-say-solved" type="button" class="sanrio-btn shrink-0 px-2.5 py-1 rounded-full bg-white border border-[#84C9A8] text-[#1E5D46] text-xs font-black">${(typeof renderStickerIconHtml==="function")?renderStickerIconHtml("🔊","w-4 h-4 inline-block object-contain align-[-3px] mr-0.5"):"🔊"}聽介紹</button>
            </div>
            <p class="text-sm font-bold text-[#1D4E3B] leading-relaxed">${escapeHtmlSafe(target.caseSolved || target.story)}</p>
            <div class="flex gap-2">
              <button id="btn-tel-zoom-story" type="button" class="sanrio-btn flex-1 py-2 rounded-xl bg-white border-2 border-[#9FD7BA] text-[#1E5D46] text-xs font-black">${_libWc("🔍")}看大圖與完整故事</button>
              <button id="btn-tel-next" type="button" class="sanrio-btn flex-1 py-2 rounded-xl bg-[#EAE5FA] hover:bg-[#DDD5F6] border-2 border-[#B3A6E0] text-[#3E2F73] text-xs sm:text-sm font-black shadow-2xs">${idx + 1 < deck.length ? "對焦下一個奇景 ➜" : "🎉 領取望遠鏡貼紙"}</button>
            </div>
          </div>
        ` : `
          <div class="p-2.5 rounded-2xl bg-[#F5F2FC] border-2 border-[#D4CCF0] space-y-2 shrink-0">
            <div class="flex items-center justify-between gap-1.5">
              <div class="flex items-center gap-1 flex-wrap">
                ${STEP_META.map(st => {
                  const unlocked = st.step <= maxClue;
                  const active = st.step === activeClue;
                  return `
                    <button type="button" data-tel-tab="${st.step}" ${!unlocked ? "disabled" : ""}
                      class="tel-clue-tab px-2 py-0.5 rounded-full text-[11px] font-black transition-all ${active ? "bg-[#E2DAF7] text-[#3E2F73] border border-[#A89AD8]" : unlocked ? "bg-white text-[#4E3F82] border border-[#C7BFE8]" : "bg-stone-100/80 text-stone-400 border border-stone-200"}">
                      ${unlocked ? st.label : `🔒 ${st.step}`}
                    </button>`;
                }).join("")}
              </div>
              <button id="btn-tel-say" type="button" class="sanrio-btn shrink-0 px-2.5 py-0.5 rounded-full bg-white border border-[#C7BFE8] text-[#3E2F73] text-[11px] font-black">${(typeof renderStickerIconHtml==="function")?renderStickerIconHtml("🔊","w-4 h-4 inline-block object-contain align-[-3px] mr-0.5"):"🔊"}唸線索</button>
            </div>

            <div class="px-3 py-2.5 rounded-xl bg-white border-l-4 border-[#9B8CD6] shadow-2xs">
              <div class="dex-detail-prose text-[15px] sm:text-base font-black text-stone-900 leading-relaxed">${escapeHtmlSafe(currentClueText)}</div>
            </div>

            ${feedback ? `<div class="px-2.5 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-900">${escapeHtmlSafe(feedback)}</div>` : ""}

            ${maxClue < 3 ? `
              <button id="btn-tel-more" type="button" class="sanrio-btn w-full py-2 rounded-xl bg-[#EAE5FA] hover:bg-[#DDD5F6] border-2 border-[#B3A6E0] text-[#3E2F73] text-xs sm:text-sm font-black shadow-2xs">
                ${maxClue === 1 ? "🔭 往前走！轉動焦距看第 2 條線索" : "✨ 星光鎖定！看第 3 條關鍵線索"}
              </button>
            ` : ""}
          </div>
        `}

        <!-- 方案 A：3x2 滿版大正方形水彩圖卡＋底緣精簡標籤條 -->
        <div class="grid ${gridCls} gap-2 flex-1 content-start">
          ${roundMeta.choices.map(c => {
            const isElim = wrongIds.has(c.id);
            const isWin = solved && c.id === target.id;
            return `
              <button type="button" data-tel-pick="${c.id}" ${(solved || isElim) ? "disabled" : ""}
                class="tel-pick-btn sanrio-btn relative p-1 rounded-2xl border-2 flex flex-col items-center overflow-hidden transition-all ${isWin ? "bg-[#EFF9F3] border-[#7CC4A0] ring-2 ring-[#B7E4CC] scale-[1.02]" : isElim ? "bg-stone-100 border-stone-200 opacity-45 grayscale" : "bg-[#FFFDF7] hover:bg-[#F5F2FC] border-[#D4CCF0] shadow-2xs"}">
                <div class="w-full aspect-square rounded-xl bg-[#FFFDF7] overflow-hidden flex items-center justify-center p-0.5">
                  <img loading="lazy" decoding="async" src="${escapeHtmlSafe(c.image)}" alt="${escapeHtmlSafe(c.zh)}" class="w-full h-full object-contain" style="mix-blend-mode:multiply;" />
                </div>
                <div class="w-full py-1 px-1 text-[12.5px] sm:text-[13px] font-black text-[#3B2E66] leading-tight text-center truncate bg-[#FFFDF9] border-t border-[#ECE7F8]">${escapeHtmlSafe(c.zh)}</div>
                ${isElim ? `<span class="absolute top-1 right-1 px-1.5 py-0.5 rounded-full bg-[#ECE8E1] text-[#57534E] border border-[#D6D0C5] text-[9.5px] font-black">不是這個</span>` : ""}
                ${isWin ? `<span class="absolute top-1 right-1 px-1.5 py-0.5 rounded-full bg-[#D6F3E6] text-[#16543E] text-[9.5px] font-black border border-[#79C7A6]">✓ 對焦</span>` : ""}
              </button>`;
          }).join("")}
        </div>
      </div>`;

    const openTargetZoom = () => {
      SFX.click();
      openPokedexQuickZoomModal({
        image: target.image,
        zh: target.zh,
        en: target.en,
        badgeHtml: target.gradeTag ? `<span class="px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-900 text-[11px] font-black">${escapeHtmlSafe(target.gradeTag)}</span>` : "",
        story: target.story,
        ruleLabel: "🔭 安全觀測小叮嚀",
        ruleText: target.skyRule,
        unlocked: true,
        ttsFixFn: applySkyTtsFix,
        accentBorder: "border-indigo-300",
        btnGrad: "from-[#E2E7FF] to-[#FAD9E6]"
      });
    };

    ov.querySelector("#btn-tel-close").onclick = () => { SFX.click(); closeGame(); };
    const telFontBtn = ov.querySelector("#btn-tel-font");
    if (telFontBtn) telFontBtn.onclick = () => {
      SFX.click();
      if (typeof cycleModalLocalFont === "function") cycleModalLocalFont();
      else _modalLocalFontStep = ((_modalLocalFontStep || 0) + 1) % 3;
      render();
    };
    bindMiniGameBuddyPicker(ov, buddyPool, (ni) => { buddyIdx = ni; render(); }, false);

    const advanceClue = () => {
      if (maxClue >= 3 || solved) return;
      SFX.click();
      maxClue += 1;
      activeClue = maxClue;
      feedback = "";
      render();
    };
    const moreBtn = ov.querySelector("#btn-tel-more");
    if (moreBtn) moreBtn.onclick = advanceClue;

    ov.querySelectorAll(".tel-step-dot").forEach(b => b.onclick = () => {
      const s = parseInt(b.getAttribute("data-tel-step"), 10);
      if (s <= maxClue) { SFX.click(); activeClue = s; render(); }
      else if (s === maxClue + 1 && !solved) advanceClue();
    });
    ov.querySelectorAll(".tel-clue-tab").forEach(b => b.onclick = () => {
      const s = parseInt(b.getAttribute("data-tel-tab"), 10);
      if (s <= maxClue) { SFX.click(); activeClue = s; render(); }
    });

    const sayBtn = ov.querySelector("#btn-tel-say");
    if (sayBtn) sayBtn.onclick = () => {
      SFX.click();
      if (typeof speakText === "function") speakText(applySkyTtsFix(currentClueText), "zh-TW", 0.92);
    };
    const saySolvedBtn = ov.querySelector("#btn-tel-say-solved");
    if (saySolvedBtn) saySolvedBtn.onclick = () => {
      SFX.click();
      if (typeof speakText === "function") speakText(applySkyTtsFix(target.caseSolved || target.story), "zh-TW", 0.92);
    };
    const zoomStageBtn = ov.querySelector("#btn-tel-zoom-stage");
    if (zoomStageBtn) zoomStageBtn.onclick = openTargetZoom;
    const zoomStoryBtn = ov.querySelector("#btn-tel-zoom-story");
    if (zoomStoryBtn) zoomStoryBtn.onclick = openTargetZoom;
    const nextBtn = ov.querySelector("#btn-tel-next");
    if (nextBtn) nextBtn.onclick = () => {
      SFX.click();
      idx += 1;
      if (idx < deck.length) setupRound();
      render();
    };

    ov.querySelectorAll(".tel-pick-btn").forEach(b => b.onclick = () => {
      if (solved) return;
      const pick = b.getAttribute("data-tel-pick");
      if (pick === target.id) {
        if (typeof SFX.win === "function") SFX.win(); else SFX.click();
        if (typeof confetti === "function") confetti({ particleCount: 55, spread: 65, origin: { y: 0.55 } });
        solved = true;
        const pass = ensureSkyPassport();
        if (!pass.seen.includes(target.id)) pass.seen.push(target.id);
        if (!pass.badges.includes("sky_telescope")) pass.badges.push("sky_telescope");
        saveState();
        render();
      } else {
        SFX.click();
        wrongIds.add(pick);
        const pickedSky = roundMeta.choices.find(x => x.id === pick);
        feedback = maxClue < 3
          ? `💡 不是「${pickedSky ? pickedSky.zh : "這個"}」喔！已幫你刪去，可以點上方往前看下一條線索！`
          : `💡 不是「${pickedSky ? pickedSky.zh : "這個"}」喔！已幫你刪去，再對照 3 條線索試試看！`;
        render();
      }
    });
  };

  setupRound();
  render();
}

// =========================================================================
// 4. 小遊戲 C｜🚀 星光宅急便（方案 A：5 層繪本天空底圖＋隊長全身待機＋透明載具打包起飛動畫）
function openSkyAltitudeGame(onDone) {
  const allSkies = Array.isArray(window.SANRIO_SKY_POKEDEX) ? window.SANRIO_SKY_POKEDEX : [];
  const tiers = (window.POKEDEX5_SKY_META && Array.isArray(window.POKEDEX5_SKY_META.altitudeTiers)) ? window.POKEDEX5_SKY_META.altitudeTiers : [];
  if (!allSkies.length || !tiers.length) return;

  // 從 5 個空間層各抽 1 題，確保孩子一次完整飛過草地 → 雲端 → 高空 → 大氣層邊界 → 遙遠星海
  const deck = [];
  tiers.forEach(t => {
    const pool = allSkies.filter(x => x.tier === t.id);
    if (pool.length) deck.push(pool[Math.floor(Math.random() * pool.length)]);
  });
  deck.sort(() => Math.random() - 0.5);

  const buddyPool = getSkyBuddyPool();
  let buddyIdx = Math.max(0, buddyPool.findIndex(b => b.id === (state && state.hero)));
  let idx = 0;
  let phase = "idle"; // "idle" | "packing" | "flying" | "landed" | "wrong"
  let pickedTierId = "tier_1";
  let solved = false;
  let feedback = "";
  let altFontStep = 0;
  let timers = [];

  const clearTimers = () => {
    timers.forEach(t => clearTimeout(t));
    timers = [];
  };

  // 對應 4:5 星空加高版 sky_delivery_bg.webp 的 5 層高度百分比（從底部算起）
  const TIER_BOTTOM_PCT = {
    tier_1: 3,
    tier_2: 18,
    tier_3: 34,
    tier_4: 58,
    tier_5: 80
  };
  const TIER_SHORT_BTN = {
    tier_1: "走路",
    tier_2: "熱氣球",
    tier_3: "飛機",
    tier_4: "火箭",
    tier_5: "星光飛船"
  };

  if (typeof window._closeSkyAltitudeOverlay === "function") {
    try { window._closeSkyAltitudeOverlay(true); } catch (_) {}
  }
  const oldOv = document.getElementById("sky-altitude-overlay");
  if (oldOv) oldOv.remove();
  const ov = document.createElement("div");
  ov.id = "sky-altitude-overlay";
  ov.className = "fixed inset-0 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-2.5";
  ov.style.zIndex = "96";
  document.body.appendChild(ov);
  if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();

  const closeGame = (silent = false) => {
    clearTimers();
    if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
    window._closeSkyAltitudeOverlay = null;
    ov.remove();
    if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
    if (!silent && typeof onDone === "function") onDone();
  };
  window._closeSkyAltitudeOverlay = closeGame;

  const render = () => {
    if (idx >= deck.length) {
      const pass = ensureSkyPassport();
      if (!pass.badges.includes("sky_altitude")) { pass.badges.push("sky_altitude"); saveState(); }
      if (typeof confetti === "function") confetti({ particleCount: 45, spread: 60, origin: { y: 0.65 } });
      const buddy = buddyPool[buddyIdx % buddyPool.length];
      ov.innerHTML = `
        <div class="w-[92vw] max-w-[400px] rounded-3xl border-4 border-amber-300 bg-[#FFFDF7] p-5 text-center space-y-3 shadow-2xl">
          <div class="flex justify-center">
            <img decoding="sync" src="${escapeHtmlSafe(buddy.fullImg || buddy.img)}" alt="${escapeHtmlSafe(buddy.name)}" class="h-24 w-auto object-contain sky-buddy-idle" />
          </div>
          <div class="text-xl font-black text-indigo-950">獲得「星光宅急便小隊長」貼紙！</div>
          <p class="text-sm font-bold text-stone-700 leading-relaxed">太棒了！你和${escapeHtmlSafe(buddy.name)}從草地一路飛出地球大氣層，把 5 位天空與宇宙小夥伴全都平安送到家囉！</p>
          <button id="btn-alt-done" type="button" class="sanrio-btn w-full py-3 rounded-2xl bg-gradient-to-r from-[#FDECC8] to-[#FAD4DC] text-[#7A4A0A] font-black text-sm border border-[#E5B85B]">${_libWc("📚")}回到星空圖鑑</button>
        </div>`;
      ov.querySelector("#btn-alt-done").onclick = () => { SFX.click(); closeGame(); };
      return;
    }

    const card = deck[idx];
    const buddy = buddyPool[buddyIdx % buddyPool.length];
    const isBusy = phase === "packing" || phase === "flying" || phase === "wrong";
    const showFlyingVehicle = phase === "flying" || phase === "landed" || phase === "wrong";
    const targetBottom = TIER_BOTTOM_PCT[pickedTierId] ?? 5;
    const defaultPrompt = `「${card.zh}」住在哪一層天空呢？點下方交通工具，讓我載它回家吧！`;
    const bubbleText = feedback || defaultPrompt;

    const altitudeTags = [
      { id: "tier_5", label: "遙遠星海", top: "6%", dark: true },
      { id: "tier_4", label: "月亮附近", top: "31%", dark: true },
      { id: "tier_3", label: "高空大氣", top: "57%", dark: false },
      { id: "tier_2", label: "抬頭雲端", top: "73%", dark: false },
      { id: "tier_1", label: "就在身邊", top: "88%", dark: false }
    ];

    ov.innerHTML = `
      <div class="w-[96vw] max-w-[450px] max-h-[94dvh] overflow-y-auto rounded-3xl border-4 border-indigo-300 bg-[#FFFDF7] p-3 space-y-2.5 shadow-2xl">
        <!-- 頂部標題列 -->
        <div class="flex items-center justify-between gap-1.5">
          <span class="px-3 py-1 rounded-full bg-gradient-to-r from-[#FDECC8] to-[#FAD4DC] text-[#7A4A0A] text-xs sm:text-sm font-black shadow-xs border border-[#E5B85B]">🚀 星光宅急便・${idx + 1}/${deck.length}</span>
          <div class="flex items-center gap-1.5">
            ${renderMiniGameBuddyPickerHtml(buddyPool, buddyIdx, isBusy)}
            <button id="btn-alt-font" type="button" class="sanrio-btn px-2 h-7 rounded-full border text-[11px] font-black whitespace-nowrap ${altFontStep > 0 ? "bg-[#FDECC8] text-[#7A4A0A] border-[#E5B85B]" : "bg-amber-50 text-amber-900 border-amber-300"}">${altFontStep === 2 ? "A++" : (altFontStep === 1 ? "A+ 大" : "A+")}</button>
            <button id="btn-alt-close" type="button" class="px-2.5 h-7 rounded-full bg-white border border-stone-200 text-stone-500 text-xs font-black">✕</button>
          </div>
        </div>

        <!-- 上方大舞台：4:5 星空加高版 5 層繪本天空→宇宙底圖＋透明載具航道 -->
        <div id="sky-delivery-stage" class="relative w-full h-[52dvh] min-h-[330px] max-h-[470px] rounded-2xl overflow-hidden border-2 border-indigo-200 shadow-inner bg-slate-900 select-none">
          <img loading="lazy" decoding="async" src="./assets/images/pokedex5/sky_delivery_bg.webp?v=6.16.4" alt="天空到宇宙航道" class="w-full h-full object-cover object-center" />

          <!-- 居中貼合地球大氣層弧線頂點（起飛穿越時柔和淡出不擋視線） -->
          <div class="absolute left-1/2 -translate-x-1/2 pointer-events-none transition-opacity duration-300 ${phase === "flying" ? "opacity-25" : "opacity-95"}" style="top: 46.5%;">
            <span class="px-3 py-0.5 rounded-full bg-indigo-950/70 text-amber-200 text-[11px] font-black backdrop-blur-xs border border-cyan-200/50 shadow-sm whitespace-nowrap">✨ 跨出地球大氣層 ✨</span>
          </div>

          <!-- 左側 5 層放大高度標籤 -->
          ${altitudeTags.map(tag => {
            const lit = showFlyingVehicle && pickedTierId === tag.id;
            return `
              <div class="absolute left-2.5 pointer-events-none px-2.5 py-1 rounded-full text-xs sm:text-[13px] font-black backdrop-blur-xs transition-all ${lit ? "bg-amber-400 text-amber-950 scale-105 shadow-md ring-2 ring-white" : (tag.dark ? "bg-indigo-950/70 text-indigo-100 border border-indigo-300/35 shadow-xs" : "bg-white/85 text-indigo-950 border border-indigo-200/80 shadow-xs")}" style="top:${tag.top};">
                ${tag.label}
              </div>`;
          }).join("")}

          <!-- 中央飛行載具＋隊長頭像＋星光小包裹 -->
          ${showFlyingVehicle ? `
            <div id="sky-fly-actor" class="absolute flex items-center gap-1.5 pointer-events-none ${phase === "wrong" ? "sky-vehicle-wobble" : ""}" style="left: 55%; bottom: ${phase === "flying" ? "5%" : `${targetBottom}%`}; transform: translateX(-50%); transition: bottom 0.9s cubic-bezier(0.22, 1, 0.36, 1);">
              <div class="relative shrink-0">
                <img decoding="sync" src="${escapeHtmlSafe(getSkyTierFlyImg(pickedTierId))}" alt="飛行載具" class="w-16 h-16 sm:w-[72px] sm:h-[72px] object-contain sky-fly-glow" onerror="this.src='${escapeHtmlSafe(getSkyTierObj(pickedTierId).img || "")}';" />
                <img decoding="sync" src="${escapeHtmlSafe(buddy.img)}" alt="${escapeHtmlSafe(buddy.name)}" class="w-7 h-7 rounded-full border-2 border-white bg-white shadow-md object-cover absolute -top-1.5 -right-1.5" />
                ${phase !== "landed" ? `
                  <div class="w-7 h-7 rounded-full bg-amber-100 border-2 border-amber-400 shadow-md overflow-hidden flex items-center justify-center absolute -bottom-1 -left-2">
                    <img decoding="sync" src="${escapeHtmlSafe(card.image)}" alt="" class="w-full h-full object-contain" />
                  </div>` : ""}
              </div>
              ${phase === "landed" ? `
                <button id="btn-alt-zoom-landed" type="button" title="點我看大圖與小故事" class="pointer-events-auto cursor-pointer relative sky-parcel-pop w-16 h-16 sm:w-[70px] sm:h-[70px] rounded-2xl border-2 border-amber-300 bg-[#FFFDF7] shadow-lg overflow-hidden p-0.5 flex items-center justify-center shrink-0 active:scale-95 transition-transform">
                  <img decoding="sync" src="${escapeHtmlSafe(card.image)}" alt="${escapeHtmlSafe(card.zh)}" class="w-full h-full object-contain" />
                  <span class="absolute bottom-0.5 right-0.5 w-4 h-4 rounded-full bg-white/95 border border-indigo-200 text-[9px] flex items-center justify-center shadow-2xs">${_libWc("🔍")}</span>
                </button>` : ""}
            </div>
          ` : `
            <div class="absolute pointer-events-none flex flex-col items-center" style="left: 55%; bottom: 5%; transform: translateX(-50%);">
              <div class="px-2.5 py-0.5 rounded-full bg-white/85 border border-emerald-300 text-emerald-900 text-[10.5px] font-black shadow-xs">🚩 宅急便出發站</div>
            </div>
          `}
        </div>

        <!-- 中段任務列：左＝全身隊長待機與加大題幹／右＝純淨全版目標大圖 -->
        <div class="grid grid-cols-12 gap-2 items-center p-2.5 rounded-2xl ${solved ? "bg-emerald-50 border-2 border-emerald-300" : "bg-gradient-to-r from-indigo-50/80 via-white to-sky-50/80 border-2 border-indigo-100"}">
          <!-- 左側：隊長全身圖＋加大對話提示 -->
          <div class="col-span-8 flex items-center gap-1.5 min-w-0">
            <div class="shrink-0 transition-all duration-300 ${showFlyingVehicle ? "scale-75 opacity-35" : "scale-100 opacity-100"}">
              <img decoding="sync" src="${escapeHtmlSafe(buddy.fullImg || buddy.img)}" alt="${escapeHtmlSafe(buddy.name)}" class="${buddy.id === "cinnamon" ? "h-10 sm:h-12" : "h-12 sm:h-14"} w-auto object-contain ${!showFlyingVehicle ? "sky-buddy-idle" : ""}" />
            </div>
            <div class="min-w-0 flex-1 space-y-1.5">
              <div class="${altFontStep === 2 ? "text-[17px] sm:text-lg" : (altFontStep === 1 ? "text-[15.5px] sm:text-[17px]" : "text-sm sm:text-[15px]")} font-black ${solved ? "text-emerald-950" : "text-stone-800"} leading-snug">${escapeHtmlSafe(bubbleText)}</div>
              <div class="flex items-center gap-1.5 flex-wrap">
                <button id="btn-alt-say-fb" type="button" class="sanrio-btn px-2.5 py-0.5 rounded-full bg-white border border-amber-300 text-amber-900 text-[11px] font-black">${(typeof renderStickerIconHtml==="function")?renderStickerIconHtml("🔊","w-4 h-4 inline-block object-contain align-[-3px] mr-0.5"):"🔊"}唸給我聽</button>
                ${solved ? `<span class="text-[11px] font-black text-emerald-700">✨ 已平安送達！</span>` : ""}
              </div>
            </div>
          </div>

          <!-- 右側：純淨全版大圖 -->
          <div class="col-span-4 flex items-center justify-center border-l border-indigo-100 pl-2">
            <button id="btn-alt-zoom-card" type="button" title="點我看大圖" class="relative cursor-pointer w-24 h-24 sm:w-[104px] sm:h-[104px] rounded-2xl bg-[#FFFDF7] border-2 ${solved ? "border-emerald-400 ring-2 ring-emerald-200/70" : "border-sky-200 hover:border-indigo-400"} overflow-hidden flex items-center justify-center p-1 shadow-xs active:scale-95 transition-transform ${phase === "packing" ? "sky-pack-shrink" : ""}">
              <img decoding="sync" src="${escapeHtmlSafe(card.image)}" alt="${escapeHtmlSafe(card.zh)}" class="w-full h-full object-contain" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" />
              <div style="display:none;" class="w-full h-full items-center justify-center text-4xl">${card.fallbackEmoji || "✨"}</div>
              <span class="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-white/95 border border-indigo-200 text-[10px] flex items-center justify-center shadow-2xs">${_libWc("🔍")}</span>
            </button>
          </div>
        </div>

        <!-- 底部操作列：5 顆雙行按鈕（比照第 4 冊：粗體高度層級＋淡灰交通工具小標） -->
        <div class="grid grid-cols-5 gap-1">
          ${tiers.map(t => {
            const active = showFlyingVehicle && pickedTierId === t.id;
            const zoneTag = altitudeTags.find(a => a.id === t.id);
            const zoneLbl = zoneTag ? zoneTag.label : (t.shortLabel || "");
            const vehLbl = TIER_SHORT_BTN[t.id] || t.vehicle || "";
            return `
              <button type="button" data-alt-tier="${t.id}" ${isBusy || solved ? "disabled" : ""} class="alt-tier-btn sanrio-btn px-0.5 py-1.5 rounded-2xl border-2 flex flex-col items-center justify-center gap-0.5 transition-all ${active ? "border-amber-400 bg-amber-50 ring-2 ring-amber-300 scale-105 shadow-sm" : "border-indigo-200 bg-white hover:bg-indigo-50/70"} ${(isBusy || solved) && !active ? "opacity-55" : ""}">
                <img decoding="sync" src="${escapeHtmlSafe(getSkyTierFlyImg(t.id))}" alt="${escapeHtmlSafe(vehLbl)}" class="w-10 h-10 object-contain" onerror="this.src='${escapeHtmlSafe(t.img || "")}';" />
                <span class="text-[10.5px] font-black text-indigo-950 leading-tight whitespace-nowrap">${escapeHtmlSafe(zoneLbl)}</span>
                <span class="text-[9px] font-bold text-stone-500 leading-none whitespace-nowrap">${escapeHtmlSafe(vehLbl)}</span>
              </button>`;
          }).join("")}
        </div>

        ${solved ? `<button id="btn-alt-next" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#E2E7FF] to-[#FAD9E6] text-[#28357A] font-black text-sm shadow-sm border border-[#96A2EA]">${idx + 1 < deck.length ? "送下一位小夥伴回家 ➜" : "🎉 領取宅急便隊長貼紙！"}</button>` : ""}
      </div>`;

    // 若剛進入飛行階段，於下一幀觸發 CSS bottom 平順升空
    if (phase === "flying") {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const actor = ov.querySelector("#sky-fly-actor");
          if (actor) actor.style.bottom = `${targetBottom}%`;
        });
      });
    }

    ov.querySelector("#btn-alt-close").onclick = () => { SFX.click(); closeGame(); };
    const altFontBtn = ov.querySelector("#btn-alt-font");
    if (altFontBtn) altFontBtn.onclick = () => { SFX.click(); altFontStep = (altFontStep + 1) % 3; render(); };
    bindMiniGameBuddyPicker(ov, buddyPool, (ni) => { buddyIdx = ni; render(); }, isBusy);
    const openSkyZoom = () => {
      SFX.click();
      openPokedexQuickZoomModal({
        image: card.image,
        zh: card.zh,
        en: card.en,
        badgeHtml: card.gradeTag ? `<span class="px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-900 text-[11px] font-black">${escapeHtmlSafe(card.gradeTag)}</span>` : "",
        story: card.story,
        ruleLabel: "🔭 安全觀測小叮嚀",
        ruleText: card.skyRule,
        unlocked: solved,
        unlockHint: "把它平安送回家後，就能解鎖完整小故事喔！✨",
        ttsFixFn: applySkyTtsFix,
        accentBorder: "border-indigo-300",
        btnGrad: "from-[#E2E7FF] to-[#FAD9E6]"
      });
    };
    const skyZoomCardBtn = ov.querySelector("#btn-alt-zoom-card");
    if (skyZoomCardBtn) skyZoomCardBtn.onclick = openSkyZoom;
    const skyZoomLandedBtn = ov.querySelector("#btn-alt-zoom-landed");
    if (skyZoomLandedBtn) skyZoomLandedBtn.onclick = openSkyZoom;

    const fbBtn = ov.querySelector("#btn-alt-say-fb");
    if (fbBtn) fbBtn.onclick = () => {
      SFX.click();
      if (typeof speakText === "function") speakText(applySkyTtsFix(bubbleText), "zh-TW", 0.92);
    };
    const nxtBtn = ov.querySelector("#btn-alt-next");
    if (nxtBtn) nxtBtn.onclick = () => {
      SFX.click();
      clearTimers();
      idx += 1; solved = false; phase = "idle"; feedback = "";
      render();
    };

    ov.querySelectorAll(".alt-tier-btn").forEach(b => {
      b.onclick = () => {
        if (solved || isBusy) return;
        const picked = b.getAttribute("data-alt-tier");
        if (!picked) return;
        SFX.click();
        clearTimers();
        pickedTierId = picked;
        phase = "packing";
        feedback = `📦 正在把「${card.zh}」輕輕打包，準備搭${TIER_SHORT_BTN[picked] || "專車"}出發囉！`;
        render();

        // Step 2: 打包完成 → 載具起飛
        timers.push(setTimeout(() => {
          phase = "flying";
          render();

          // Step 3: 飛抵指定樓層 → 判定結果
          timers.push(setTimeout(() => {
            const pRank = getSkyTierObj(picked).rank || 2;
            const tRank = getSkyTierObj(card.tier).rank || 2;
            if (picked === card.tier) {
              if (typeof SFX.win === "function") SFX.win(); else SFX.click();
              if (typeof confetti === "function") confetti({ particleCount: 30, spread: 55, origin: { y: 0.45 } });
              solved = true;
              phase = "landed";
              feedback = `🎉 ${buddy.name}：${card.tierFunFact}`;
              render();
            } else {
              phase = "wrong";
              if (pRank < tRank) {
                feedback = `🚀 ${buddy.name}：太低囉～「${card.zh}」住得還要更高更遠，我們換一台再飛上去！`;
              } else {
                feedback = `🎈 ${buddy.name}：飛過頭囉～「${card.zh}」離地球比較近，我們降回來換一台！`;
              }
              render();
              // 輕晃後柔順返回草地待機
              timers.push(setTimeout(() => {
                phase = "idle";
                render();
              }, 1150));
            }
          }, 950));
        }, 460));
      };
    });
  };

  render();
}

// =========================================================================
// 🗺️ v6.18.0 星光圖書館第 6 冊《台灣地標古蹟＆環島交通圖鑑》
// 30 張手繪粉彩水彩卡片＋雙尺度地點＋雙軸性質雙標＋跨冊 Vol.1 美食串聯
// 三大輕鬆互動小遊戲：🎲 台灣環島小富翁 / 🗺️ 環島小導遊 / 🧳 小夥伴環島明信片
// =========================================================================

function ensureLandmarksPassport() {
  if (!state.landmarksPassport || typeof state.landmarksPassport !== "object") {
    state.landmarksPassport = { seen: [], wish: [], secretClicks: [], badges: [] };
  }
  ["seen", "wish", "secretClicks", "badges"].forEach(k => {
    if (!Array.isArray(state.landmarksPassport[k])) state.landmarksPassport[k] = [];
  });
  return state.landmarksPassport;
}

function getLandmarksMilestoneInfo(seenCount) {
  const list = [
    { minCount: 0,  title: "🎒 環島小小背包客", message: "翻開台灣地標與交通卡片，跟著布丁狗和帕恰狗展開環島探險吧！" },
    { minCount: 8,  title: "🚃 鐵道山海小旅人", message: "已經走訪好多縣市囉！點開圖片還能發現可愛小彩蛋呢！" },
    { minCount: 16, title: "🧭 台灣環島小導遊", message: "從北台灣到離島都難不倒你，順道看看 Vol.1 美食有沒有也蓋章吧！" },
    { minCount: 24, title: "🏆 寶島地標大達人", message: "快把全台灣 30 張地標與環島交通全部收集完成了！" },
    { minCount: 30, title: "👑 台灣環島全制霸王", message: "太厲害啦！30 張台灣地標古蹟與陸海空交通全部點亮完成！" }
  ];
  let cur = list[0];
  for (const m of list) {
    if (seenCount >= m.minCount) cur = m;
  }
  return cur;
}

// =========================================================================
// 🔍 v6.28.0 全六冊通用：點圖幾乎滿版燈箱＋下方暖奶油彩蛋卡（再點任一處收回）
// =========================================================================
function openDexArtLightbox({ image, zh = "", en = "", badge = "", eggIcon = "✨", eggTitle = "", eggText = "" } = {}) {
  if (!image) return;
  if (typeof window._closeDexArtLightbox === "function") {
    try { window._closeDexArtLightbox(); } catch (_) {}
  }
  const existing = document.getElementById("dex-art-lightbox-ov");
  if (existing) existing.remove();

  const lb = document.createElement("div");
  lb.id = "dex-art-lightbox-ov";
  lb.className = "fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center p-2.5 sm:p-4 cursor-pointer select-none";
  lb.style.zIndex = "9999";
  lb.style.animation = "fadeIn 0.16s ease-out";

  lb.innerHTML = `
    <div class="w-[94vw] max-w-[460px] flex flex-col items-center gap-2.5 pointer-events-none" style="animation: popIn 0.2s cubic-bezier(.22,1,.36,1);">
      <div class="relative w-full rounded-3xl border-[3px] border-[#F3DFC1] bg-[#FFFDF7] shadow-2xl overflow-hidden flex items-center justify-center p-1.5">
        <img loading="lazy" decoding="async" src="${escapeHtmlSafe(image)}" alt="${escapeHtmlSafe(zh)}" class="w-full max-h-[66dvh] object-contain rounded-2xl bg-[#FFFDF7]" />
        ${badge ? `<span class="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full border border-[#E6CBA4] text-[#5C3A1E] text-[11px] font-black shadow-xs" style="background:rgba(255,253,249,0.95);">${escapeHtmlSafe(badge)}</span>` : ""}
      </div>
      <div class="w-full rounded-2xl border-2 border-[#EED3B1] px-3.5 py-2.5 shadow-xl text-left space-y-1" style="background:rgba(255,253,249,0.97);">
        <div class="flex items-center justify-between gap-2">
          <div class="text-sm font-black text-[#5C3A1E] leading-tight">
            ${eggIcon ? `<span class="mr-1">${(typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(eggIcon, "w-4 h-4 inline-block object-contain align-[-3px]") : escapeHtmlSafe(eggIcon)}</span>` : ""}${escapeHtmlSafe(eggTitle || zh)}
          </div>
          ${en ? `<span class="text-[11px] font-bold text-[#9C6E3E] truncate max-w-[45%]">${escapeHtmlSafe(en)}</span>` : ""}
        </div>
        ${eggText ? `<div class="text-[13px] sm:text-sm font-bold text-stone-800 leading-relaxed">${escapeHtmlSafe(eggText)}</div>` : ""}
        <div class="text-[11px] font-black text-[#A07A54] text-center pt-0.5">${(typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml("✨ 輕點畫面任一處返回", "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5") : "✨ 輕點畫面任一處返回"}</div>
      </div>
    </div>
  `;

  const closeLb = () => {
    window.removeEventListener("keydown", onEsc);
    window._closeDexArtLightbox = null;
    if (lb.parentNode) lb.remove();
    if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
  };
  const onEsc = (e) => { if (e.key === "Escape") closeLb(); };
  window._closeDexArtLightbox = closeLb;
  lb.onclick = () => { if (typeof SFX !== "undefined" && SFX.click) SFX.click(); closeLb(); };
  window.addEventListener("keydown", onEsc);
  document.body.appendChild(lb);
  if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
}

function openLandmarkPokedexModal(landmarkId, onUpdated = null) {
  grantPokedexDailyPraise("探索台灣地標圖鑑");
  const all = Array.isArray(window.SANRIO_LANDMARKS_POKEDEX) ? window.SANRIO_LANDMARKS_POKEDEX : [];
  if (!all.length) return;
  const pass = ensureLandmarksPassport();
  const foods = Array.isArray(window.SANRIO_TAIWAN_FOOD_POKEDEX) ? window.SANRIO_TAIWAN_FOOD_POKEDEX : [];
  const fPass = ensureTwFoodPassport();

  let filtered = all.filter(item => {
    let okR = true;
    if (_landmarkSubCat === "seen") okR = pass.seen.includes(item.id);
    else if (_landmarkSubCat === "wish") okR = pass.wish.includes(item.id);
    else if (_landmarkSubCat !== "all") okR = item.region === _landmarkSubCat;
    if (!okR) return false;
    if (_landmarkNatureCat !== "all") return item.nature === _landmarkNatureCat || item.secondaryNature === _landmarkNatureCat;
    return true;
  });
  if (!filtered.length || !filtered.some(x => x.id === landmarkId)) filtered = all;

  let curIdx = Math.max(0, filtered.findIndex(x => x.id === landmarkId));
  let tapRevealed = false;

  const renderCard = () => {
    const item = filtered[curIdx] || all[0];
    const isSeen = pass.seen.includes(item.id);
    const isWish = pass.wish.includes(item.id);
    const nearbyFood = foods.find(f => f.id === item.nearbyFoodId) || null;
    const foodEaten = nearbyFood ? fPass.eaten.includes(nearbyFood.id) : false;

    const curStep = (typeof _modalLocalFontStep === "number") ? _modalLocalFontStep : 0;
    const fontAttr = curStep === 2 ? 'data-local-font="xl"' : (curStep === 1 ? 'data-local-font="lg"' : "");
    const fontLbl = curStep === 2 ? "A++" : (curStep === 1 ? "A+ 大" : "A+");
    const fontBtnCls = curStep > 0 ? "bg-[#FDECC8] text-[#7A4A0A] border-[#E5B85B]" : "bg-amber-50 text-amber-900 border-amber-300";
    showModal(`🗺️ ${item.zh}`, `
      <div ${fontAttr} class="dex-detail-card space-y-2.5">
        <!-- 雙尺度地點與性質雙標 -->
        <div class="flex items-center justify-between gap-1.5 flex-wrap">
          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="px-2.5 py-0.5 rounded-full bg-[#FCEBF0] border border-[#EAB6C5] text-[#8A3049] text-xs font-black inline-flex items-center gap-1">${typeof renderSoftLocationPinSvg === "function" ? renderSoftLocationPinSvg("w-3.5 h-3.5") : "📍"}<span>${escapeHtmlSafe(item.locationFull)}</span></span>
            <span class="px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-950 text-xs font-black">${escapeHtmlSafe(item.natureBadge)}</span>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button id="btn-lm-local-font" type="button" class="sanrio-btn px-2 py-0.5 rounded-full border text-xs font-black ${fontBtnCls}">${fontLbl}</button>
            <span class="text-xs font-black text-stone-400">${curIdx + 1} / ${filtered.length}</span>
          </div>
        </div>

        <!-- 手繪插畫主舞台（輕點放大滿版賞圖＋彩蛋） -->
        <div class="relative rounded-2xl border-2 border-amber-200 bg-[#FFFDF7] overflow-hidden shadow-xs">
          <button id="btn-lm-tap-art" type="button" class="block w-full text-left group relative focus:outline-none active:scale-[0.99] transition-transform">
            <img loading="lazy" decoding="async" src="${escapeHtmlSafe(item.image)}" alt="${escapeHtmlSafe(item.zh)}" class="w-full max-h-[285px] object-contain mx-auto bg-[#FFFDF7]" />
            <span class="absolute bottom-2 right-2 px-2.5 py-1 rounded-full border border-[#DFB98C] text-[11px] font-black text-[#6B4220] shadow-xs" style="background:rgba(255,253,249,0.95);">${_libWc("🔍")}點圖放大＋彩蛋</span>
          </button>
        </div>

        <!-- 中英雙語標題＋點擊朗讀 -->
        <div class="p-2.5 rounded-2xl bg-gradient-to-r from-rose-50 via-amber-50 to-sky-50 border-2 border-rose-200 flex items-center justify-between gap-2">
          <div class="min-w-0">
            <div class="dex-detail-en font-black text-stone-800 leading-tight">${escapeHtmlSafe(item.zh)}</div>
            <div class="dex-detail-zh font-black text-rose-700 mt-0.5">${escapeHtmlSafe(item.en)}</div>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button id="btn-lm-say-en" type="button" class="sanrio-btn px-2.5 py-1.5 rounded-full bg-[#E6F4FC] hover:bg-[#D5ECFA] border border-[#A5D3EC] text-[#1A4E6E] text-xs font-black shadow-2xs inline-flex items-center gap-1"><img decoding="sync" src="./assets/images/icons/icon_ui_speaker.webp?v=2" alt="" class="w-4 h-4 object-contain" /><span>英文</span></button>
            <button id="btn-lm-say-zh" type="button" class="sanrio-btn px-2.5 py-1.5 rounded-full bg-[#FFF2D4] hover:bg-[#FDE6B6] border border-[#E4BE72] text-[#6E450A] text-xs font-black shadow-2xs inline-flex items-center gap-1"><img decoding="sync" src="./assets/images/icons/icon_ui_speaker.webp?v=2" alt="" class="w-4 h-4 object-contain" /><span>唸故事</span></button>
          </div>
        </div>

        <!-- 護照蓋章列 -->
        <div class="grid grid-cols-2 gap-2">
          <button id="btn-lm-stamp-seen" type="button" class="sanrio-btn py-2 px-2 rounded-xl text-xs font-black border-2 ${isSeen ? "bg-[#FCE2EA] text-[#8A2948] border-[#E393AE] shadow-2xs" : "bg-white text-rose-900 border-rose-200"}">${isSeen ? "✓ 已認識／去過" : "📌 蓋上認識章"}</button>
          <button id="btn-lm-stamp-wish" type="button" class="sanrio-btn py-2 px-2 rounded-xl text-xs font-black border-2 ${isWish ? "bg-[#FFF0C4] text-[#6E450A] border-[#E2B762] shadow-2xs" : "bg-white text-amber-900 border-amber-200"}">${isWish ? "⭐ 已加入想去清單 ✓" : "⭐ 我想去看看"}</button>
        </div>

        <!-- 故事與自然/人文拆解 -->
        <div class="p-3 rounded-2xl bg-white border-2 border-stone-200 space-y-2 text-xs leading-relaxed text-stone-700 font-bold">
          <p class="dex-detail-prose">${escapeHtmlSafe(resolveHeroStoryText(item.story))}</p>
          <div class="p-2 rounded-xl bg-emerald-50/90 border border-emerald-200 text-[11px] text-emerald-950">
            <span class="font-black">🧭 自然與人文小筆記：</span>${escapeHtmlSafe(item.natureExplain)}
          </div>
          <div class="p-2 rounded-xl bg-amber-50/90 border border-amber-200 text-[11px] text-amber-950">
            <span class="font-black">${_libWc("💡")}你知道嗎？</span>${escapeHtmlSafe(item.funFact)}
          </div>
        </div>

        <!-- 實用旅行英文短句 -->
        <div class="p-2.5 rounded-2xl bg-sky-50 border-2 border-sky-200 flex items-center justify-between gap-2">
          <div class="min-w-0 flex-1 space-y-0.5">
            <div class="dex-detail-phrase font-black text-sky-900 break-words">${escapeHtmlSafe(item.phraseEn)}</div>
            <div class="text-xs font-bold text-stone-600 mt-0.5">${escapeHtmlSafe(item.phraseZh)}</div>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <button id="btn-lm-say-phrase" type="button" class="sanrio-btn px-2.5 py-1.5 rounded-full bg-[#E6F4FC] hover:bg-[#D5ECFA] border border-[#A5D3EC] text-[#1A4E6E] text-xs font-black shadow-2xs inline-flex items-center justify-center" title="正常唸例句"><img decoding="sync" src="./assets/images/icons/icon_ui_speaker.webp?v=2" alt="唸例句" class="w-4 h-4 object-contain" /></button>
            <button id="btn-lm-say-phrase-slow" type="button" class="sanrio-btn px-2.5 py-1.5 rounded-full bg-[#FFF2D4] hover:bg-[#FDE6B6] border border-[#E4BE72] text-[#6E450A] text-xs font-black shadow-2xs" title="慢速唸例句">${(typeof renderStickerIconHtml==="function")?renderStickerIconHtml("🐢","w-4 h-4 object-contain"):"🐢"}</button>
          </div>
        </div>

        <!-- 跨冊串聯：順道吃什麼？（第 1 冊台灣美食圖鑑） -->
        ${nearbyFood ? `
          <button id="btn-lm-jump-food" type="button" class="sanrio-btn w-full p-2.5 rounded-2xl bg-gradient-to-r from-amber-50 via-orange-50 to-yellow-50 border-2 border-amber-300 flex items-center justify-between gap-2 text-left">
            <div class="flex items-center gap-2.5 min-w-0">
              <img decoding="sync" src="${escapeHtmlSafe(nearbyFood.image)}" alt="${escapeHtmlSafe(nearbyFood.zh)}" class="w-12 h-12 rounded-xl object-contain bg-white border border-amber-200 shrink-0" />
              <div class="min-w-0">
                <div class="text-[10.5px] font-black text-amber-700">🍽️ 順道吃什麼？（第 1 冊台灣美食）${foodEaten ? "・⭐ 已吃過！" : ""}</div>
                <div class="text-xs font-black text-stone-800 truncate">${escapeHtmlSafe(nearbyFood.zh)} <span class="text-stone-500 font-bold">(${escapeHtmlSafe(nearbyFood.en)})</span></div>
              </div>
            </div>
            <span class="shrink-0 px-2.5 py-1 rounded-full bg-[#FFE9B8] border border-[#E0B566] text-[#6E450A] text-xs font-black">去看看 →</span>
          </button>
        ` : ""}

        <!-- 上一張 / 下一張 -->
        <div class="flex items-center justify-between gap-2 pt-1">
          <button id="btn-lm-prev" type="button" class="sanrio-btn flex-1 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-black">${_libWc("⬅️")}上一張</button>
          <button id="btn-lm-next" type="button" class="sanrio-btn flex-1 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-black">下一張 ${_libWc("➡️")}</button>
        </div>
      </div>
    `, false, {
      closeLabel: "← 返回圖鑑",
      onClose: () => { if (typeof onUpdated === "function") onUpdated(); else closeModal(true); }
    });

    const lmFontBtn = document.getElementById("btn-lm-local-font");
    if (lmFontBtn) lmFontBtn.onclick = () => {
      SFX.click();
      const nextStep = (((typeof _modalLocalFontStep === "number") ? _modalLocalFontStep : 0) + 1) % 3;
      if (typeof applyModalLocalFont === "function") applyModalLocalFont(nextStep);
      renderCard();
    };
    const tapBtn = document.getElementById("btn-lm-tap-art");
    if (tapBtn) tapBtn.onclick = () => {
      SFX.click();
      if (!pass.secretClicks.includes(item.id)) {
        pass.secretClicks.push(item.id);
        saveState();
      }
      openDexArtLightbox({
        image: item.image,
        zh: item.zh,
        en: item.en,
        badge: item.locationFull,
        eggIcon: item.tapIcon || "✨",
        eggTitle: item.tapTitle || `${item.zh}・小彩蛋`,
        eggText: resolveHeroStoryText(item.tapText || item.funFact || item.story || "")
      });
    };
    const sayEn = document.getElementById("btn-lm-say-en");
    if (sayEn) sayEn.onclick = () => { SFX.click(); if (typeof speakText === "function") speakText(item.en, "en-US", 0.9); };
    const sayZh = document.getElementById("btn-lm-say-zh");
    if (sayZh) sayZh.onclick = () => { SFX.click(); if (typeof speakText === "function") speakText(`${item.zh}。${resolveHeroStoryText(item.story)}`, "zh-TW", 0.92); };
    const sayPh = document.getElementById("btn-lm-say-phrase");
    if (sayPh) sayPh.onclick = () => { SFX.click(); if (typeof speakText === "function") speakText(item.phraseEn, "en-US", 0.9); };
    const sayPhSlow = document.getElementById("btn-lm-say-phrase-slow");
    if (sayPhSlow) sayPhSlow.onclick = () => { SFX.click(); if (typeof speakSlow === "function") speakSlow(item.phraseEn); else if (typeof speakText === "function") speakText(item.phraseEn, "en-US", 0.52); };

    const seenBtn = document.getElementById("btn-lm-stamp-seen");
    if (seenBtn) seenBtn.onclick = () => {
      SFX.click();
      const idxS = pass.seen.indexOf(item.id);
      if (idxS >= 0) pass.seen.splice(idxS, 1);
      else {
        pass.seen.push(item.id);
        if (typeof confetti === "function") confetti({ particleCount: 22, spread: 45, origin: { y: 0.6 } });
      }
      saveState();
      renderCard();
    };
    const wishBtn = document.getElementById("btn-lm-stamp-wish");
    if (wishBtn) wishBtn.onclick = () => {
      SFX.click();
      const idxW = pass.wish.indexOf(item.id);
      if (idxW >= 0) pass.wish.splice(idxW, 1);
      else pass.wish.push(item.id);
      saveState();
      renderCard();
    };

    const jumpFoodBtn = document.getElementById("btn-lm-jump-food");
    if (jumpFoodBtn && nearbyFood) jumpFoodBtn.onclick = () => {
      SFX.click();
      openTaiwanFoodModal(nearbyFood.id, "all", () => openLandmarkPokedexModal(item.id, onUpdated));
    };

    document.getElementById("btn-lm-prev").onclick = () => {
      SFX.click(); tapRevealed = false; curIdx = (curIdx - 1 + filtered.length) % filtered.length; renderCard();
    };
    document.getElementById("btn-lm-next").onclick = () => {
      SFX.click(); tapRevealed = false; curIdx = (curIdx + 1) % filtered.length; renderCard();
    };
  };

  renderCard();
}

// =========================================================================
// Game A: 🎲 台灣環島小富翁（4:5 真實比例台灣底圖＋12 站動態輪替池＋便當補給站＋離島任意門）
// =========================================================================
function openLandmarksMonopolyGame(onDone) {
  const all = Array.isArray(window.SANRIO_LANDMARKS_POKEDEX) ? window.SANRIO_LANDMARKS_POKEDEX : [];
  const slotsDef = Array.isArray(window.SANRIO_LANDMARKS_MONOPOLY_SLOTS) ? window.SANRIO_LANDMARKS_MONOPOLY_SLOTS : [];
  if (!all.length || !slotsDef.length) return;

  const pass = ensureLandmarksPassport();
  const foods = Array.isArray(window.SANRIO_TAIWAN_FOOD_POKEDEX) ? window.SANRIO_TAIWAN_FOOD_POKEDEX : [];
  const fPass = ensureTwFoodPassport();
  const buddyPool = getSkyBuddyPool();
  let buddyIdx = Math.max(0, buddyPool.findIndex(b => b.id === (state && state.hero)));
  const byId = Object.fromEntries(all.map(x => [x.id, x]));

  // v6.29.6 方案 B：21 個本島景點依 Google Maps 真實經緯度投影至水彩底圖（576 種組合窮舉驗證零重疊）
  const LANDMARK_DYNAMIC_COORDS = {
    tw_lm_01: { x: 70.4, y: 16.8 }, // 台北 101
    tw_lm_02: { x: 69.6, y: 16.0 }, // 國立故宮博物院
    tw_lm_03: { x: 64.6, y: 10.8 }, // 淡水紅毛城
    tw_lm_04: { x: 78.2, y: 14.2 }, // 九份山城
    tw_lm_05: { x: 75.6, y: 11.2 }, // 野柳女王頭
    tw_lm_06: { x: 61.5, y: 20.0 }, // 桃園大溪老街
    tw_lm_07: { x: 48.4, y: 31.2 }, // 苗栗龍騰斷橋
    tw_lm_08: { x: 40.2, y: 34.4 }, // 高美濕地
    tw_lm_09: { x: 41.0, y: 39.0 }, // 彰化扇形車庫
    tw_lm_10: { x: 38.2, y: 39.8 }, // 鹿港龍山寺
    tw_lm_11: { x: 51.7, y: 44.6 }, // 日月潭
    tw_lm_12: { x: 58.5, y: 39.5 }, // 清境農場
    tw_lm_13: { x: 48.6, y: 52.8 }, // 阿里山神木
    tw_lm_14: { x: 31.8, y: 65.4 }, // 台南赤崁樓
    tw_lm_15: { x: 30.4, y: 65.4 }, // 安平古堡
    tw_lm_16: { x: 34.2, y: 73.2 }, // 高雄龍虎塔
    tw_lm_17: { x: 33.8, y: 74.8 }, // 駁二藝術特區
    tw_lm_18: { x: 49.6, y: 90.8 }, // 鵝鑾鼻燈塔
    tw_lm_19: { x: 71.5, y: 37.0 }, // 太魯閣峽谷
    tw_lm_20: { x: 60.4, y: 62.8 }, // 台東伯朗大道
    tw_lm_21: { x: 65.6, y: 62.2 }  // 台東三仙台
  };

  const buildDynamicBoard = (prevIds = null) => slotsDef.map((s, idx) => {
    const pool = Array.isArray(s.pool) && s.pool.length ? s.pool : [s.activeId];
    let candidates = pool;
    if (prevIds && pool.length > 1) {
      const diff = pool.filter(id => id !== prevIds[idx]);
      if (diff.length) candidates = diff;
    }
    const pickId = candidates[Math.floor(Math.random() * candidates.length)];
    const dyn = LANDMARK_DYNAMIC_COORDS[pickId];
    const mx = dyn ? dyn.x : s.x;
    const my = dyn ? dyn.y : s.y;
    return Object.assign({}, s, { x: mx, y: my, activeId: pickId });
  });

  let board = buildDynamicBoard();

  const ISLAND_COORDS = {
    tw_lm_22: { x: 15.0, y: 53.0, label: "澎湖七美", transport: "tw_lm_29" },
    tw_lm_23: { x: 18.5, y: 13.5, label: "金門", transport: "tw_lm_30" },
    tw_lm_24: { x: 69.5, y: 88.5, label: "蘭嶼", transport: "tw_lm_30" }
  };

  // v6.31.1 方案 B：依台灣真實鐵道／航運／山海接駁地理指派第 6 冊水彩交通工具（修正阿里山 tw_lm_13 ID 錯位）
  const getLegTransport = (fromIdx, toIdx, forceId = null) => {
    let tid = forceId;
    let transfer = false;
    let customLabel = "";
    const toSlot = board[toIdx] || null;
    const toCardId = toSlot ? toSlot.activeId : "";
    if (!tid) {
      if (toIdx === 11) { tid = "tw_lm_29"; } // 11淡水 → 12離島任意門：藍色公路渡輪
      else if (fromIdx === 11) { tid = "tw_lm_30"; } // 12離島 → 1大台北：離島小飛機
      else if (fromIdx === 0 && toIdx === 1) { tid = "tw_lm_26"; transfer = true; customLabel = "環島之星＋山海接駁"; } // 1大台北 → 2九份／野柳
      else if (fromIdx === 3 && toIdx === 4) { tid = "tw_lm_26"; transfer = true; customLabel = "環島之星＋墾丁接駁"; } // 4台東 → 5墾丁
      else if (fromIdx === 4 && toIdx === 5) { tid = "tw_lm_26"; transfer = true; customLabel = "墾丁接駁轉乘環島之星"; } // 5墾丁 → 6高雄
      else if (fromIdx >= 1 && fromIdx <= 2 && toIdx >= 2 && toIdx <= 3) { tid = "tw_lm_26"; } // 東海岸環島之星
      else if (fromIdx === 7 && toIdx === 8) {
        if (toCardId === "tw_lm_13") { tid = "tw_lm_28"; } // 往阿里山神木（tw_lm_13）搭森林小火車
        else { tid = "tw_lm_25"; transfer = true; customLabel = "台灣高鐵＋山區接駁公車"; } // 往日月潭／清境農場
      }
      else if (fromIdx === 8 && toIdx === 9) { tid = "tw_lm_25"; transfer = true; customLabel = "山區接駁轉乘台灣高鐵"; } // 9高山湖泊（清境／日月潭／阿里山）→ 10桃苗山城
      else if (fromIdx === 9 && toIdx === 10) { tid = "tw_lm_27"; transfer = true; customLabel = "轉乘台北捷運淡水線"; } // 10桃苗 → 11淡水
      else { tid = "tw_lm_25"; } // 西部走廊高鐵（高雄↔台南↔中台灣）
    }
    const tObj = byId[tid] || { id: tid, zh: "環島之星觀光列車", image: "./assets/images/pokedex6/tw_lm_26.webp" };
    const metaMap = {
      tw_lm_25: { icon: "🚄", glideMs: 2300, hopMs: 2800, rideFeel: "平穩又安靜地飛快前進" },
      tw_lm_30: { icon: "✈️", glideMs: 2500, hopMs: 3000, rideFeel: "乘著海風飛過藍藍的大海" },
      tw_lm_27: { icon: "🚇", glideMs: 2700, hopMs: 3200, rideFeel: "叮咚一聲順暢穿過城市" },
      tw_lm_26: { icon: "🚂", glideMs: 3000, hopMs: 3500, rideFeel: "匡噹匡噹悠閒看著窗外風景" },
      tw_lm_29: { icon: "⛴️", glideMs: 3200, hopMs: 3700, rideFeel: "迎著白色浪花慢慢航行" },
      tw_lm_28: { icon: "🚃", glideMs: 3500, hopMs: 4000, rideFeel: "嗚嗚慢悠悠爬上翠綠森林山谷" }
    };
    const m = metaMap[tid] || metaMap.tw_lm_26;
    const displayName = customLabel || (transfer ? `${tObj.zh}（接駁轉乘）` : tObj.zh);
    return {
      id: tid, zh: tObj.zh, displayName, transfer,
      image: tObj.image, icon: m.icon,
      glideMs: m.glideMs, hopMs: m.hopMs, rideFeel: m.rideFeel
    };
  };

  // 建立有變化性的到站聊天與輕量互動（3 位小夥伴個性 × 原生小筆記 × 隨機事件）
  const buildArrivalData = (buddy, card, slot, transport, visitCount) => {
    const nearbyFood = foods.find(f => f.id === card.nearbyFoodId) || null;
    const foodEaten = !!(nearbyFood && fPass.eaten.includes(nearbyFood.id));
    const moods = [
      { tag: "☀️ 晴朗微風", line: "今天天氣超好，空氣裡都是旅行的味道！" },
      { tag: "🌤️ 雲朵散步", line: "抬頭看雲朵飄過去，整個人都放鬆了呢！" },
      { tag: "🌈 幸運時刻", line: "剛才在車窗外好像看到一道淡淡的陽光彩虹！" },
      { tag: "📷 風景明信片", line: "這裡的景色美得就像手繪明信片一樣！" }
    ];
    const mood = moods[Math.floor(Math.random() * moods.length)];

    let chatLine = "";
    if (slot.special === "bento") {
      if (buddy.id === "purin") chatLine = `「哇～剛搭${transport.zh}來到${card.zh}，池上木盒飯包香噴噴！吃飽飽獲得雙倍印章囉！」`;
      else if (buddy.id === "pochacco") chatLine = `「搭${transport.zh}一路兜風到${card.zh}正好肚子餓！一起吃木盒飯包補體力，印章雙倍！」`;
      else chatLine = `「呼～乘著微風來到${card.zh}，聞到好香的池上飯包！我們一邊野餐一邊拿雙倍印章吧！」`;
    } else if (nearbyFood && Math.random() < 0.65) {
      if (buddy.id === "purin") {
        chatLine = foodEaten
          ? `「耶！來到${card.zh}了！我聞到附近超香的『${nearbyFood.zh}』，你在第 1 冊吃過對不對？超懂吃的！」`
          : `「哇～來到${card.zh}了！聽說附近有超好吃的『${nearbyFood.zh}』，逛完風景好想順路去嚐一口！」`;
      } else if (buddy.id === "pochacco") {
        chatLine = foodEaten
          ? `「搭${transport.zh}抵達${card.zh}！走完這站剛好去回味『${nearbyFood.zh}』，體力瞬間滿格！」`
          : `「我們搭${transport.zh}衝到${card.zh}啦！等一下散完步，順道去第 1 冊找找『${nearbyFood.zh}』吧！」`;
      } else {
        chatLine = foodEaten
          ? `「飄到${card.zh}上空就聞到『${nearbyFood.zh}』的香氣，真開心你早就認識這道台灣美食囉！」`
          : `「${card.zh}的微風好舒服～聽說附近還能遇見『${nearbyFood.zh}』，好期待下次一起去野餐！」`;
      }
    } else {
      const tLabel = transport.transfer ? `${transport.zh}再轉乘接駁` : transport.zh;
      const purinPool = [
        `「搭${tLabel}，${transport.rideFeel || "一路欣賞窗外風景"}～終於來到${card.zh}囉！${mood.line}」`,
        `「哇！這裡就是${card.locationFull}的${card.zh}耶！好適合鋪野餐墊慢慢看風景～」`,
        `「第 ${visitCount} 次來到${card.zh}還是好喜歡！我們一起把這裡的景色收進回憶裡吧！」`
      ];
      const pochaccoPool = [
        `「搭乘${transport.zh}準時抵達${card.zh}！${mood.line}快來看看這裡有什麼厲害的！」`,
        `「耶！我們來到${card.locationFull}啦！${card.zh}這站超有特色，一起去探險吧！」`,
        `「剛才在${transport.zh}上看窗外風景超棒的，現在正式踩點${card.zh}！」`
      ];
      const cinPool = [
        `「跟著${transport.zh}一路追著雲朵來到${card.zh}，${mood.line}」`,
        `「輕輕降落在${card.locationFull}的${card.zh}～這裡的景色溫柔又迷人呢！」`,
        `「第 ${visitCount} 次拜訪${card.zh}，每一次看都覺得像新的冒險故事！」`
      ];
      const pool = buddy.id === "purin" ? purinPool : (buddy.id === "pochacco" ? pochaccoPool : cinPool);
      chatLine = pool[Math.floor(Math.random() * pool.length)];
    }

    // 約 40% 機率在一般站點觸發「輕鬆二選一互動」，打破無腦連點
    let choiceEvent = null;
    if (slot.special !== "bento" && Math.random() < 0.42) {
      choiceEvent = {
        prompt: `${buddy.name}問：在「${card.zh}」你想先做哪一件好玩的事？`,
        optA: { iconImg: "./assets/images/icons/icon_mode_camera.webp", label: "拍一張環島紀念照", reply: `咔嚓！${buddy.name}比出大大的 YA，把${card.zh}收進旅行相簿，額外獲得 +1 枚幸運印章！`, bonusStamp: 1 },
        optB: { iconImg: "./assets/images/icons/icon_train_hint.webp", label: "聽一個隱藏冷知識", reply: `💡 ${card.funFact || card.natureExplain}`, bonusStamp: 1 }
      };
    }

    return { card, slot, transport, visitCount, mood, nearbyFood, foodEaten, chatLine, choiceEvent, pickedChoice: null };
  };

  let curPos = 0; // 0..11
  let laps = 0;
  let stampsEarned = 0;
  let lastRoll = 0;
  let rollingFace = 0;
  let phase = "idle"; // idle | rolling | moving | arriving | island | arrival | lap_choice
  let customCoord = null;
  let activeTransport = null;
  let moveBanner = "";
  let arrivalData = null;
  let lapToast = "";
  let pendingLapChoice = false;
  let visitedSlots = new Set([0]);
  let visitCounts = { 0: 1 };
  const usedTransports = new Set();
  const timers = [];

  const clearTimers = () => { while (timers.length) clearTimeout(timers.pop()); };

  if (typeof window._closeLandmarksMonopolyOverlay === "function") {
    try { window._closeLandmarksMonopolyOverlay(true); } catch (_) {}
  }
  const oldOv = document.getElementById("landmarks-monopoly-overlay");
  if (oldOv) oldOv.remove();
  const ov = document.createElement("div");
  ov.id = "landmarks-monopoly-overlay";
  ov.className = "fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-1 sm:p-2";
  document.body.appendChild(ov);
  if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();

  const closeGame = (silent = false) => {
    clearTimers();
    if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
    window._closeLandmarksMonopolyOverlay = null;
    ov.remove();
    if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
    if (!silent && typeof onDone === "function") onDone();
  };
  window._closeLandmarksMonopolyOverlay = closeGame;

  const openArrivalForCurrent = (transportObj, forceCard = null) => {
    const buddy = buddyPool[buddyIdx % buddyPool.length];
    const slot = board[curPos] || board[0];
    const card = forceCard || byId[slot.activeId] || all[0];
    const vc = visitCounts[curPos] || 1;
    arrivalData = buildArrivalData(buddy, card, slot, transportObj || getLegTransport(curPos, curPos), vc);
    phase = "arrival";
    render();
  };

  const render = () => {
    const buddy = buddyPool[buddyIdx % buddyPool.length];
    const slot = board[curPos] || board[0];
    const card = byId[slot.activeId] || all[0];
    const posX = customCoord ? customCoord.x : slot.x;
    const posY = customCoord ? customCoord.y : slot.y;
    const isBusy = phase !== "idle";
    const previewTr = activeTransport || getLegTransport(curPos, (curPos + 1) % board.length);
    const routePoints = board.slice(0, 11).map(s => `${s.x},${s.y}`).concat(`${board[0].x},${board[0].y}`).join(" ");

    ov.innerHTML = `
      <div class="w-[98vw] max-w-[490px] max-h-[97dvh] flex flex-col rounded-3xl border-[3px] border-[#DFB98C] bg-[#FFFDF9] p-2 sm:p-2.5 gap-2 shadow-2xl overflow-y-auto">
        <!-- 頂部精簡標題列 -->
        <div class="flex items-center justify-between gap-1.5 shrink-0">
          <div class="flex items-center gap-1.5 min-w-0">
            <span class="px-2.5 py-1 rounded-full bg-[#FFF3DF] border border-[#E3B77E] text-[#5C3A1E] text-xs sm:text-[13px] font-black shadow-2xs truncate inline-flex items-center gap-1"><img decoding="sync" src="./assets/images/icons/icon_mode_monopoly.webp" alt="" class="w-4 h-4 object-contain shrink-0" /><span>台灣環島小富翁・第 ${laps + 1} 圈</span></span>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            ${renderMiniGameBuddyPickerHtml(buddyPool, buddyIdx, isBusy)}
            <button id="btn-mono-close" type="button" class="px-2.5 h-7 rounded-full bg-white border border-[#DFB98C] text-[#6B4220] text-xs font-black">✕</button>
          </div>
        </div>

        ${lapToast ? `
          <div class="px-3 py-1.5 rounded-2xl bg-[#FFF7DC] border border-[#E6C57A] text-[#6E450A] text-[12.5px] sm:text-[13px] font-black text-center shrink-0 inline-flex items-center justify-center gap-1.5">
            <img decoding="sync" src="./assets/images/icons/icon_ui_party_popper.webp" alt="" class="w-4 h-4 object-contain shrink-0" />
            <span>${escapeHtmlSafe(lapToast.replace(/^🎉\s*/, ""))}</span>
          </div>` : ""}

        <!-- 地圖正上方專屬「交通與站點播報列」（永不遮住台灣地圖與布丁狗！） -->
        <div id="mono-tr-win" class="rounded-2xl border-2 border-[#EED3B1] bg-[#FFF9EE] px-2.5 py-1.5 flex items-center gap-2.5 shrink-0 shadow-2xs">
          <div class="w-14 h-14 rounded-xl bg-[#FFFDF7] border border-[#EED3B1] overflow-hidden shrink-0 flex items-center justify-center p-0.5">
            <img decoding="sync" id="mono-tr-img" src="${escapeHtmlSafe(phase === "moving" && activeTransport ? activeTransport.image : previewTr.image)}" alt="${escapeHtmlSafe(phase === "moving" && activeTransport ? activeTransport.zh : previewTr.zh)}" class="w-full h-full object-contain" />
          </div>
          <div class="min-w-0 flex-1 space-y-0.5">
            <div id="mono-tr-title" class="text-[12.5px] sm:text-[13px] font-black text-[#9C5A34] truncate flex items-center gap-1">
              ${phase === "moving" && activeTransport
                ? `<span>${activeTransport.icon} ${escapeHtmlSafe(activeTransport.displayName)}</span>`
                : `${typeof renderSoftLocationPinSvg === "function" ? renderSoftLocationPinSvg("w-3.5 h-3.5") : "📍"}<span class="truncate">目前在第 ${slot.slot} 站・${escapeHtmlSafe(card.locationShort || card.locationFull)}</span>`}
            </div>
            <div id="mono-tr-desc" class="text-[13.5px] sm:text-sm font-black text-[#4E3119] leading-snug truncate">
              ${phase === "moving" && moveBanner
                ? escapeHtmlSafe(moveBanner)
                : `${escapeHtmlSafe(card.zh)}（準備搭${escapeHtmlSafe(previewTr.displayName)}）`}
            </div>
          </div>
        </div>

        <!-- 嚴格鎖定 4:5 不變形的完整台灣水彩大地圖（完全無遮擋！） -->
        <div class="flex items-center justify-center">
          <div class="relative w-full aspect-[4/5] mx-auto rounded-2xl overflow-hidden border-2 border-[#E2C298] shadow-inner bg-sky-50 select-none" style="max-height:68dvh; max-width:calc(68dvh * 0.8);">
            <img loading="lazy" decoding="async" src="./assets/images/pokedex6/landmarks_monopoly_bg.webp?v=6.18.0" alt="台灣環島手繪地圖" class="block w-full h-full object-fill" />

            <!-- 手繪虛線環島路線（隨方案 B 動態景點自動重繪） -->
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" class="absolute inset-0 w-full h-full pointer-events-none" style="z-index:5;">
              <polyline points="${routePoints}" fill="none" stroke="rgba(180,98,64,0.48)" stroke-width="0.95" stroke-dasharray="2.1 1.7" stroke-linecap="round" stroke-linejoin="round" />
            </svg>

            <!-- 12 站圓點（第 4 站便當／第 12 站任意門改為右上角小徽章，永不遮蓋站號！） -->
            ${board.map((s, i) => {
              const isHere = i === curPos && !customCoord;
              const isVis = visitedSlots.has(i);
              const dotCls = s.special === "bento"
                ? "bg-[#FFE6A3] border-white text-[#6E3B09]"
                : (s.special === "island"
                  ? "bg-[#7CC4E8] border-white text-white"
                  : (isVis ? "bg-[#E97A92] border-white text-white" : "border-[#E297A8] text-[#8E324B]"));
              const unvisStyle = (!s.special && !isVis) ? "background:rgba(255,253,249,0.96);" : "";
              const cornerBadge = s.special === "bento"
                ? `<img decoding="sync" src="./assets/images/icons/icon_mono_bento.webp" alt="" class="absolute -top-2 -right-2 w-4 h-4 object-contain drop-shadow-xs pointer-events-none" />`
                : (s.special === "island"
                  ? `<img decoding="sync" src="./assets/images/icons/icon_mono_door.webp" alt="" class="absolute -top-2 -right-2 w-4 h-4 object-contain drop-shadow-xs pointer-events-none" />`
                  : "");
              return `<button type="button" data-mono-peek="${i}" data-mono-dot="${i}" title="${escapeHtmlSafe(s.name)}" style="left:${s.x}%;top:${s.y}%;transform:translate(-50%,-50%);${unvisStyle}" class="mono-dot-btn absolute w-6 h-6 sm:w-7 sm:h-7 rounded-full border-2 ${dotCls} text-[10.5px] font-black shadow-md flex items-center justify-center transition-transform ${isHere ? "scale-[1.15] ring-2 ring-[#F7C768] z-20" : "z-10 hover:scale-110"}">
                <span>${s.slot}</span>${cornerBadge}
              </button>`;
            }).join("")}

            <!-- 小夥伴平滑慢速滑行棋子（v6.31.1 附智慧避邊水彩骰子＋即時步數倒數氣泡） -->
            <div id="mono-pawn" style="left:${posX}%;top:${posY}%;transform:translate(-50%,-126%);transition:left 2600ms cubic-bezier(.35,.05,.35,1), top 2600ms cubic-bezier(.35,.05,.35,1);" class="absolute z-30 pointer-events-none flex flex-col items-center">
              <div id="mono-dice-bubble" style="display:none; left:50%; transform:translateX(-50%); top:-36px;" class="absolute z-40 whitespace-nowrap min-w-max px-2.5 py-0.5 rounded-full bg-[#FFFDF7] border-2 border-[#E39BB8] text-[#7D2B4C] text-[11.5px] font-black shadow-md flex items-center gap-1 leading-tight">
                <img decoding="sync" id="mono-dice-icon" src="./assets/images/icons/icon_mode_monopoly.webp" alt="" class="w-4 h-4 object-contain shrink-0" />
                <span id="mono-dice-txt" class="shrink-0">1 步</span>
              </div>
              <div class="relative w-11 h-11 rounded-full border-2 ${buddy.ring || "border-amber-400"} bg-white shadow-lg ring-2 ring-white">
                <img decoding="sync" src="${escapeHtmlSafe(buddy.img)}" alt="${escapeHtmlSafe(buddy.name)}" class="w-full h-full object-cover rounded-full" />
                <span id="mono-pawn-badge" class="absolute -bottom-1 -right-1.5 w-5 h-5 rounded-full bg-[#FFFDF9] border border-[#DFB98C] text-[11px] flex items-center justify-center shadow-xs" style="display:${activeTransport && phase === "moving" ? "flex" : "none"};">${activeTransport ? activeTransport.icon : ""}</span>
              </div>
              <div class="w-0 h-0 border-l-[5px] border-r-[5px] border-t-[6px] border-l-transparent border-r-transparent border-t-[#D9822B] -mt-0.5"></div>
            </div>

            <!-- 右下外海：半透明目前位置站牌（移動中隱藏） -->
            <button id="btn-mono-reopen-card" type="button" class="absolute bottom-2 right-2 z-20 max-w-[56%] px-2.5 py-1.5 rounded-2xl border border-[#DFB98C] shadow-md text-left active:scale-95 transition-transform" style="display:${phase !== "moving" ? "block" : "none"}; background:rgba(255,253,247,0.94); backdrop-filter:blur(4px);">
              <div class="text-[10px] font-black text-[#9C5A34] leading-tight truncate">第 ${slot.slot} 站・${escapeHtmlSafe(card.locationShort || card.locationFull)}</div>
              <div class="flex items-center justify-between gap-1 mt-0.5">
                <span class="text-xs font-black text-[#4E3119] truncate">${escapeHtmlSafe(card.zh)}</span>
                <span class="shrink-0 text-[10px] font-black text-[#8E2A4A] bg-[#FCEBF2] px-1.5 py-0.5 rounded-full">${_libWc("🔍")}</span>
              </div>
            </button>
          </div>
        </div>

        <!-- 離島任意門選擇面板（停在第 12 站時出現） -->
        ${phase === "island" ? `
          <div class="p-2.5 rounded-2xl bg-[#EEF8FC] border-2 border-[#A6D3E6] space-y-2 shrink-0">
            <div class="text-xs sm:text-[13px] font-black text-[#1C5166]">🚪 離島任意門開啟！選一座離島搭渡輪或小飛機出發吧：</div>
            <div class="grid grid-cols-3 gap-1.5">
              ${["tw_lm_22", "tw_lm_23", "tw_lm_24"].map(iid => {
                const ic = byId[iid];
                const tIcon = ISLAND_COORDS[iid].transport === "tw_lm_29" ? "⛴️" : "✈️";
                return `<button type="button" data-pick-island="${iid}" class="mono-island-btn sanrio-btn p-1.5 rounded-xl bg-white border-2 border-[#B8DCEF] hover:border-[#6BB5D6] flex flex-col items-center gap-1 text-center">
                  <img decoding="sync" src="${escapeHtmlSafe(ic.image)}" alt="${escapeHtmlSafe(ic.zh)}" class="w-12 h-12 rounded-lg object-contain" />
                  <div class="text-[11px] font-black text-[#1C5166] leading-tight">${tIcon} ${escapeHtmlSafe(ISLAND_COORDS[iid].label)}</div>
                </button>`;
              }).join("")}
            </div>
          </div>
        ` : `
          <!-- 底部清爽單排控制列 -->
          <div class="flex items-center justify-between gap-2 shrink-0 pt-0.5">
            <div class="px-3 py-2 rounded-2xl bg-[#FFF6E5] border-2 border-[#E6C584] text-[#5C3A1E] text-xs font-black whitespace-nowrap">
              🎟️ 印章 ${stampsEarned}
            </div>
            <button id="btn-mono-roll" type="button" ${isBusy ? "disabled" : ""} class="sanrio-btn flex-1 py-2.5 px-4 rounded-2xl bg-gradient-to-r from-[#FCE1EB] to-[#FDE8D7] hover:from-[#F9D2E1] hover:to-[#FBDAC2] border-2 border-[#E398B4] text-[#7D2B4C] text-sm sm:text-[15px] font-black shadow-xs inline-flex items-center justify-center gap-1.5 ${isBusy ? "opacity-65 cursor-not-allowed" : ""}">
              ${phase === "rolling"
                ? `<img decoding="sync" src="./assets/images/icons/icon_mode_monopoly.webp" alt="" class="w-4 h-4 object-contain shrink-0" /><span>擲骰中…（${rollingFace || 1}）</span>`
                : (phase === "moving"
                  ? `<img decoding="sync" src="./assets/images/icons/icon_stage_train.webp" alt="" class="w-4 h-4 object-contain shrink-0" /><span>慢慢出發中…</span>`
                  : (phase === "arriving"
                    ? `${typeof renderSoftLocationPinSvg === "function" ? renderSoftLocationPinSvg("w-4 h-4") : "📍"}<span>抵達本站！正在打開風景卡…</span>`
                    : `<img decoding="sync" src="./assets/images/icons/icon_mode_monopoly.webp" alt="" class="w-4 h-4 object-contain shrink-0" /><span>${lastRoll ? `再擲一次（上次 ${lastRoll} 步）` : "擲骰子環島出發！"}</span>`))}
            </button>
          </div>
        `}
      </div>

      <!-- 第二階段：到站繪本大圖卡（自動展開，空間完全釋放！） -->
      ${phase === "arrival" && arrivalData ? (() => {
        const arrFontStep = (typeof _modalLocalFontStep === "number") ? _modalLocalFontStep : 0;
        const arrFontAttr = arrFontStep === 2 ? 'data-local-font="xl"' : (arrFontStep === 1 ? 'data-local-font="lg"' : "");
        const arrFontLbl = arrFontStep === 2 ? "A++" : (arrFontStep === 1 ? "A+ 大" : "A+");
        const arrFontBtnCls = arrFontStep > 0 ? "bg-[#FDECC8] text-[#6E3B09] border-[#DFAC5B]" : "bg-white text-[#6B4220] border-[#DFB98C]";
        const curGradeNum = (typeof pickDetectiveGradeNum === "function") ? pickDetectiveGradeNum() : 4;
        const whisperBtnHtml = curGradeNum <= 2
          ? `<button id="btn-mono-arr-say-chat" type="button" class="sanrio-btn shrink-0 px-2 py-0.5 rounded-full bg-white hover:bg-[#FFF5E4] border border-[#DFB98C] text-[#6B4220] text-[11px] font-black inline-flex items-center gap-1 shadow-2xs"><img decoding="sync" src="./assets/images/icons/icon_ui_speaker.webp?v=2" alt="" class="w-3.5 h-3.5 object-contain" /><span>唸給我聽</span></button>`
          : `<button id="btn-mono-arr-say-chat" type="button" title="朗讀悄悄話" class="sanrio-btn shrink-0 w-7 h-7 rounded-full bg-white hover:bg-[#FFF5E4] border border-[#DFB98C] flex items-center justify-center shadow-2xs"><img decoding="sync" src="./assets/images/icons/icon_ui_speaker.webp?v=2" alt="朗讀" class="w-4 h-4 object-contain" /></button>`;
        return `
        <div id="mono-arrival-ov" class="fixed inset-0 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-4" style="z-index:65; animation: fadeIn 0.18s ease-out;">
          <div id="mono-arrival-card" ${arrFontAttr} class="dex-detail-card w-[95vw] max-w-[440px] max-h-[92dvh] flex flex-col rounded-3xl border-4 border-[#DFB98C] bg-[#FFFDF9] shadow-2xl overflow-hidden" style="animation: popIn 0.22s cubic-bezier(.22,1,.36,1);">
            <div class="px-3.5 py-2 bg-gradient-to-r from-[#FBF0DE] via-[#FFF6E5] to-[#FCEBF2] border-b border-[#EED3B1] flex items-center justify-between gap-1.5 shrink-0">
              <div class="flex items-center gap-1.5 min-w-0">
                <span class="px-2 py-0.5 rounded-full bg-white border border-[#DFB98C] text-[#6B4220] text-[11px] font-black shrink-0">第 ${arrivalData.slot.slot} 站</span>
                <span class="text-sm font-black text-[#4E3119] truncate">${escapeHtmlSafe(arrivalData.card.zh)}</span>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <button id="btn-mono-arr-font" type="button" class="sanrio-btn px-2 py-0.5 rounded-full border text-[11px] font-black ${arrFontBtnCls}">${arrFontLbl}</button>
                <span class="text-[11px] font-black text-[#8A623C] hidden sm:inline">${(typeof renderWatercolorTextHtml==="function")?renderWatercolorTextHtml(arrivalData.mood.tag,"w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5"):escapeHtmlSafe(arrivalData.mood.tag)}</span>
              </div>
            </div>

            <div class="p-3 overflow-y-auto overscroll-contain space-y-2.5 flex-1" style="touch-action:pan-y;">
              <!-- 置中暖奶油明信片外框風景大圖 -->
              <div class="relative w-full rounded-2xl border-2 border-[#EED3B1] bg-[#FFFDF7] p-2 shadow-2xs flex items-center justify-center overflow-hidden">
                <img loading="lazy" decoding="async" src="${escapeHtmlSafe(arrivalData.card.image)}" alt="${escapeHtmlSafe(arrivalData.card.zh)}" class="w-full max-h-[268px] object-contain mx-auto rounded-xl bg-[#FFFDF7]" style="mix-blend-mode:multiply;" />
                <span class="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full border border-[#DFB98C] text-[#6B4220] text-[10.5px] font-black inline-flex items-center gap-0.5" style="background:rgba(255,253,249,0.96);">${typeof renderSoftLocationPinSvg === "function" ? renderSoftLocationPinSvg("w-3 h-3") : "📍"}<span>${escapeHtmlSafe(arrivalData.card.locationFull)}</span></span>
                <span class="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full border border-[#84C9A8] text-[#1E5D46] text-[10.5px] font-black" style="background:rgba(228,247,237,0.96);">${arrivalData.visitCount <= 1 ? "NEW 首次造訪" : `✓ 第 ${arrivalData.visitCount} 次來訪`}</span>
              </div>

              <!-- 小夥伴聊天室（全年級點選式語音朗讀！） -->
              <div class="p-2.5 rounded-2xl bg-[#FFF9EE] border-2 border-[#EED3B1] flex items-start gap-2.5">
                <img decoding="sync" src="${escapeHtmlSafe(buddy.img)}" alt="${escapeHtmlSafe(buddy.name)}" class="w-10 h-10 rounded-full object-cover border-2 ${buddy.ring || "border-amber-400"} bg-white shrink-0 mt-0.5" />
                <div class="min-w-0 flex-1 space-y-1">
                  <div class="flex items-center justify-between gap-1.5">
                    <div class="min-w-0">
                      <span class="text-xs font-black text-[#6B4220]">${escapeHtmlSafe(buddy.name)} 的旅途悄悄話</span>
                      <span class="ml-1 text-[10.5px] font-bold text-[#9C6E3E] whitespace-nowrap">${arrivalData.transport.icon} ${escapeHtmlSafe(arrivalData.transport.zh)}</span>
                    </div>
                    ${whisperBtnHtml}
                  </div>
                  <p class="text-[13px] font-bold text-stone-800 leading-relaxed">${escapeHtmlSafe(arrivalData.chatLine)}</p>
                </div>
              </div>

              <!-- 若有對應第一冊美食，順手附小卡（可一鍵跳轉美食圖鑑，關掉後回到本局） -->
              ${arrivalData.nearbyFood ? `
                <button id="btn-mono-arr-food" type="button" class="sanrio-btn w-full px-2.5 py-2 rounded-2xl bg-[#FFFDF7] hover:bg-[#FFF6E5] border-2 border-[#EED3B1] flex items-center justify-between gap-2 text-left">
                  <div class="flex items-center gap-2.5 min-w-0 flex-1">
                    <img decoding="sync" src="${escapeHtmlSafe(arrivalData.nearbyFood.image)}" alt="${escapeHtmlSafe(arrivalData.nearbyFood.zh)}" class="w-11 h-11 rounded-xl object-contain bg-[#FFFDF7] shrink-0" style="mix-blend-mode:multiply;" />
                    <div class="min-w-0 flex-1">
                      <div class="text-[10.5px] font-black text-[#9C5A34]">${(typeof renderWatercolorTextHtml==="function")?renderWatercolorTextHtml("🍽️ 順道美食情報","w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5"):"🍽️ 順道美食情報"}${arrivalData.foodEaten ? "・⭐ 第 1 冊已吃過！" : ""}</div>
                      <div class="text-xs font-black text-[#4E3119] truncate">${escapeHtmlSafe(arrivalData.nearbyFood.zh)}（${escapeHtmlSafe(arrivalData.nearbyFood.en)}）</div>
                    </div>
                  </div>
                  <span class="shrink-0 px-2.5 py-1 rounded-full bg-[#FFE9B8] border border-[#E0B566] text-[#6E450A] text-[11px] font-black">去看看 →</span>
                </button>` : ""}

              <!-- 偶發二選一輕互動（打破無腦連點） -->
              ${arrivalData.choiceEvent ? `
                <div id="mono-choice-box" class="p-2.5 rounded-2xl border-2 border-[#EAB5C9] space-y-2" style="background:rgba(252,235,242,0.72);">
                  <div class="text-xs font-black text-[#7D2B4C]">✨ ${escapeHtmlSafe(arrivalData.choiceEvent.prompt)}</div>
                  ${arrivalData.pickedChoice ? `
                    <div class="p-2 rounded-xl bg-white border border-[#EAB5C9] text-xs font-bold text-stone-800 leading-relaxed">${escapeHtmlSafe(arrivalData.pickedChoice)}</div>
                  ` : `
                    <div class="grid grid-cols-2 gap-1.5">
                      <button id="btn-mono-opt-a" type="button" class="sanrio-btn py-2 px-2 rounded-xl bg-white hover:bg-[#FFF5F8] border-2 border-[#E5A7BE] text-[#7D2B4C] text-xs font-black leading-tight inline-flex items-center justify-center gap-1">${arrivalData.choiceEvent.optA.iconImg ? `<img decoding="sync" src="${arrivalData.choiceEvent.optA.iconImg}" alt="" class="w-4 h-4 object-contain shrink-0" />` : ""}<span>${escapeHtmlSafe(arrivalData.choiceEvent.optA.label)}</span></button>
                      <button id="btn-mono-opt-b" type="button" class="sanrio-btn py-2 px-2 rounded-xl bg-white hover:bg-[#FFF8EC] border-2 border-[#E3BC86] text-[#6E450A] text-xs font-black leading-tight inline-flex items-center justify-center gap-1">${arrivalData.choiceEvent.optB.iconImg ? `<img decoding="sync" src="${arrivalData.choiceEvent.optB.iconImg}" alt="" class="w-4 h-4 object-contain shrink-0" />` : ""}<span>${escapeHtmlSafe(arrivalData.choiceEvent.optB.label)}</span></button>
                    </div>
                  `}
                </div>` : ""}

              <!-- 自然與人文小筆記＋低年級友善中文朗讀＋英中對照 -->
              <div class="p-2.5 rounded-2xl bg-[#EFF9F3] border border-[#BDE2CE] space-y-1.5">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-xs font-black text-[#1D563E]">${(typeof renderWatercolorTextHtml==="function")?renderWatercolorTextHtml("🧭 自然與人文小筆記","w-4 h-4 inline-block object-contain align-[-3px] mr-0.5"):"🧭 自然與人文小筆記"}</span>
                  <button id="btn-mono-arr-say-zh" type="button" class="sanrio-btn shrink-0 px-2.5 py-1 rounded-full bg-white border border-[#A7D9BE] text-[#1D563E] text-[11px] font-black shadow-2xs inline-flex items-center gap-1"><img decoding="sync" src="./assets/images/icons/icon_ui_speaker.webp?v=2" alt="" class="w-3.5 h-3.5 object-contain" /><span>唸中文</span></button>
                </div>
                <div class="text-xs font-bold text-[#1D563E] leading-relaxed">${escapeHtmlSafe(arrivalData.card.natureExplain)}</div>
                <div class="flex items-center justify-between gap-2 pt-1.5 border-t border-[#CBEAD9]">
                  <div class="min-w-0 flex-1 space-y-0.5">
                    <div class="text-[11.5px] font-black text-[#1F5373] leading-snug">${escapeHtmlSafe(arrivalData.card.phraseEn)}</div>
                    ${arrivalData.card.phraseZh ? `<div class="text-[11px] font-bold text-stone-600 leading-snug">${escapeHtmlSafe(arrivalData.card.phraseZh)}</div>` : ""}
                  </div>
                  <button id="btn-mono-arr-say" type="button" class="sanrio-btn shrink-0 px-2.5 py-1 rounded-full bg-white border border-[#BBD9EC] text-[#1F5373] text-[11px] font-black shadow-2xs">${(typeof renderWatercolorTextHtml==="function")?renderWatercolorTextHtml("🔊 唸英文","w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5"):"🔊 唸英文"}</button>
                </div>
              </div>
            </div>

            <div id="mono-arr-footer" class="p-2.5 border-t border-[#F0DEC4] bg-[#FFFDF9] shrink-0">
              ${(arrivalData.choiceEvent && !arrivalData.pickedChoice) ? `
                <div class="w-full py-2.5 px-3 rounded-2xl bg-[#FFF6E5] border-2 border-[#E6C584] text-[#8A5416] text-xs sm:text-[13px] font-black text-center">
                  👆 先點選上方的小互動選項，就能蓋章出發囉！
                </div>
              ` : `
                <button id="btn-mono-arr-go" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#FCE1EB] to-[#FDE8D7] hover:from-[#F9D2E1] hover:to-[#FBDAC2] border-2 border-[#E398B4] text-[#7D2B4C] text-sm font-black shadow-xs">
                  ${(typeof renderWatercolorTextHtml==="function")?renderWatercolorTextHtml(pendingLapChoice ? "🎉 蓋章完成本圈環島！" : "✨ 蓋章繼續環島！","w-4 h-4 inline-block object-contain align-[-3px] mr-1"):(pendingLapChoice ? "🎉 蓋章完成本圈環島！" : "✨ 蓋章繼續環島！")}
                </button>
              `}
            </div>
          </div>
        </div>`; })() : ""}

      <!-- 第三階段：每圈結束自由選擇（不限圈數，可繼續或重新規劃旅途！） -->
      ${phase === "lap_choice" ? `
        <div id="mono-lap-choice-ov" class="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3" style="z-index:66; animation: fadeIn 0.18s ease-out;">
          <div class="w-[94vw] max-w-[400px] rounded-3xl border-4 border-[#DFB98C] bg-[#FFFDF9] p-4 shadow-2xl text-center space-y-3" style="animation: popIn 0.22s cubic-bezier(.22,1,.36,1);">
            <div class="flex justify-center">
              <img decoding="sync" src="./assets/images/icons/icon_ui_party_popper.webp" alt="" class="w-12 h-12 object-contain drop-shadow-xs" />
            </div>
            <div class="space-y-1">
              <div class="text-base sm:text-lg font-black text-[#6B4220]">恭喜完成第 ${laps} 圈台灣環島！</div>
              <p class="text-[13px] font-bold text-[#7A5638] leading-relaxed">
                目前已經收集 <b>${stampsEarned}</b> 枚印章、搭過 <b>${usedTransports.size}</b> 種台灣交通工具！接下來想怎麼玩呢？
              </p>
            </div>
            <div class="space-y-2 pt-1">
              <button id="btn-mono-lap-continue" type="button" class="sanrio-btn w-full py-2.5 px-3 rounded-2xl bg-gradient-to-r from-[#FCE1EB] to-[#FDE8D7] hover:from-[#F9D2E1] hover:to-[#FBDAC2] border-2 border-[#E398B4] text-[#7D2B4C] text-sm font-black shadow-xs">
                🚀 繼續挑戰第 ${laps + 1} 圈（沿用目前路線）
              </button>
              <button id="btn-mono-lap-replan" type="button" class="sanrio-btn w-full py-2.5 px-3 rounded-2xl bg-gradient-to-r from-[#E8F6F8] to-[#EEF9F2] hover:from-[#D6EEF2] hover:to-[#DCF2E5] border-2 border-[#9CCED8] text-[#1A5563] text-sm font-black shadow-xs inline-flex items-center justify-center gap-1.5">
                <img decoding="sync" src="./assets/images/icons/icon_ui_map.webp" alt="" class="w-4 h-4 object-contain shrink-0" />
                <span>重新規劃全新旅途（換一批台灣景點）</span>
              </button>
            </div>
          </div>
        </div>` : ""}
    `;

    ov.querySelector("#btn-mono-close").onclick = () => { if (typeof stopAllSpeechAndAudio === "function") stopAllSpeechAndAudio(); window._monoArrZhReading = false; SFX.click(); closeGame(); };
    bindMiniGameBuddyPicker(ov, buddyPool, (ni) => { buddyIdx = ni; render(); }, isBusy);

    const reopenBtn = ov.querySelector("#btn-mono-reopen-card");
    if (reopenBtn) reopenBtn.onclick = () => {
      if (isBusy) return;
      SFX.click();
      openArrivalForCurrent(activeTransport || getLegTransport(curPos, curPos));
    };

    ov.querySelectorAll(".mono-dot-btn").forEach(btn => {
      btn.onclick = () => {
        if (isBusy) return;
        const si = Number(btn.getAttribute("data-mono-peek"));
        const sObj = board[si];
        if (!sObj) return;
        const sc = byId[sObj.activeId];
        if (!sc) return;
        SFX.click();
        openDexArtLightbox({
          image: sc.image,
          zh: sc.zh,
          en: sc.en,
          badge: `第 ${sObj.slot} 站・${sc.locationFull}`,
          eggIcon: "🗺️",
          eggTitle: `${sc.zh}・站點預覽`,
          eggText: sc.natureExplain || resolveHeroStoryText(sc.story || "")
        });
      };
    });

    // Arrival card bindings
    const arrFontBtn = ov.querySelector("#btn-mono-arr-font");
    if (arrFontBtn) arrFontBtn.onclick = () => {
      SFX.click();
      const nextStep = (((typeof _modalLocalFontStep === "number") ? _modalLocalFontStep : 0) + 1) % 3;
      if (typeof applyModalLocalFont === "function") applyModalLocalFont(nextStep);
      const cardEl = ov.querySelector("#mono-arrival-card");
      if (cardEl) {
        if (nextStep === 2) cardEl.setAttribute("data-local-font", "xl");
        else if (nextStep === 1) cardEl.setAttribute("data-local-font", "lg");
        else cardEl.removeAttribute("data-local-font");
      }
      arrFontBtn.textContent = nextStep === 2 ? "A++" : (nextStep === 1 ? "A+ 大" : "A+");
      arrFontBtn.className = "sanrio-btn px-2 py-0.5 rounded-full border text-[11px] font-black " + (nextStep > 0 ? "bg-[#FDECC8] text-[#6E3B09] border-[#DFAC5B]" : "bg-white text-[#7D2B4C] border-[#EAB0C6]");
    };
    const arrSayChat = ov.querySelector("#btn-mono-arr-say-chat");
    if (arrSayChat && arrivalData) arrSayChat.onclick = () => {
      SFX.click();
      if (typeof speakText === "function") speakText(arrivalData.chatLine || "", "zh-TW", 0.92);
    };
    const arrSay = ov.querySelector("#btn-mono-arr-say");
    if (arrSay && arrivalData) arrSay.onclick = () => {
      SFX.click();
      if (typeof speakText === "function") speakText(arrivalData.card.phraseEn || arrivalData.card.en, "en-US", 0.9);
    };
    const arrSayZh = ov.querySelector("#btn-mono-arr-say-zh");
    if (arrSayZh && arrivalData) arrSayZh.onclick = () => {
      SFX.click();
      const zhText = `${arrivalData.card.natureExplain || ""}`;
      if (window.speechSynthesis && window.speechSynthesis.speaking && window._monoArrZhReading) {
        if (typeof stopAllSpeechAndAudio === "function") stopAllSpeechAndAudio();
        window._monoArrZhReading = false;
        return;
      }
      window._monoArrZhReading = true;
      if (typeof speakText === "function") speakText(zhText, "zh-TW", 0.90);
    };
    const applyChoiceInPlace = (opt) => {
      SFX.win();
      stampsEarned += opt.bonusStamp || 1;
      arrivalData.pickedChoice = opt.reply;
      const box = ov.querySelector("#mono-choice-box");
      if (box) {
        box.innerHTML = `
          <div class="text-xs font-black text-[#7D2B4C]">✨ ${escapeHtmlSafe(arrivalData.choiceEvent.prompt)}</div>
          <div class="p-2 rounded-xl bg-white border border-[#EAB5C9] text-xs font-bold text-stone-800 leading-relaxed">${escapeHtmlSafe(arrivalData.pickedChoice)}</div>
        `;
      }
      const ftr = ov.querySelector("#mono-arr-footer");
      if (ftr) {
        const goLbl = (typeof renderWatercolorTextHtml === "function")
          ? renderWatercolorTextHtml(pendingLapChoice ? "🎉 蓋章完成本圈環島！" : "✨ 蓋章繼續環島！", "w-4 h-4 inline-block object-contain align-[-3px] mr-1")
          : (pendingLapChoice ? "🎉 蓋章完成本圈環島！" : "✨ 蓋章繼續環島！");
        ftr.innerHTML = `<button id="btn-mono-arr-go" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#FCE1EB] to-[#FDE8D7] hover:from-[#F9D2E1] hover:to-[#FBDAC2] border-2 border-[#E398B4] text-[#7D2B4C] text-sm font-black shadow-xs">${goLbl}</button>`;
        const goBtn = ftr.querySelector("#btn-mono-arr-go");
        if (goBtn) goBtn.onclick = () => {
          if (typeof stopAllSpeechAndAudio === "function") stopAllSpeechAndAudio();
          window._monoArrZhReading = false;
          SFX.click();
          arrivalData = null;
          if (pendingLapChoice) { phase = "lap_choice"; } else { phase = "idle"; }
          render();
        };
      }
    };
    const optA = ov.querySelector("#btn-mono-opt-a");
    if (optA && arrivalData && arrivalData.choiceEvent) optA.onclick = () => applyChoiceInPlace(arrivalData.choiceEvent.optA);
    const optB = ov.querySelector("#btn-mono-opt-b");
    if (optB && arrivalData && arrivalData.choiceEvent) optB.onclick = () => applyChoiceInPlace(arrivalData.choiceEvent.optB);
    const arrFoodBtn = ov.querySelector("#btn-mono-arr-food");
    if (arrFoodBtn && arrivalData && arrivalData.nearbyFood) arrFoodBtn.onclick = () => {
      if (typeof stopAllSpeechAndAudio === "function") stopAllSpeechAndAudio();
      window._monoArrZhReading = false;
      SFX.click();
      if (typeof openTaiwanFoodModal === "function") {
        ov.style.display = "none";
        openTaiwanFoodModal(arrivalData.nearbyFood.id, "all", () => {
          ov.style.display = "flex";
        });
      }
    };
    const arrGo = ov.querySelector("#btn-mono-arr-go");
    if (arrGo) arrGo.onclick = () => {
      if (typeof stopAllSpeechAndAudio === "function") stopAllSpeechAndAudio();
      window._monoArrZhReading = false;
      SFX.click();
      arrivalData = null;
      if (pendingLapChoice) {
        phase = "lap_choice";
      } else {
        phase = "idle";
      }
      render();
    };

    const btnLapCont = ov.querySelector("#btn-mono-lap-continue");
    if (btnLapCont) btnLapCont.onclick = () => {
      SFX.click();
      pendingLapChoice = false;
      phase = "idle";
      render();
    };
    const btnLapReplan = ov.querySelector("#btn-mono-lap-replan");
    if (btnLapReplan) btnLapReplan.onclick = () => {
      SFX.win();
      const prevIds = board.map(s => s.activeId);
      board = buildDynamicBoard(prevIds);
      curPos = 0;
      customCoord = null;
      activeTransport = null;
      lastRoll = 0;
      visitedSlots = new Set([0]);
      visitCounts = { 0: 1 };
      pendingLapChoice = false;
      lapToast = `🗺️ 已重新規劃第 ${laps + 1} 圈全新台灣路線！從大台北起點出發吧！`;
      phase = "idle";
      render();
    };

    // Helper: update pawn (with per-transport speed), top transport banner & dots IN-PLACE!
    const syncMovingDomInPlace = (xPct, yPct, trObj, bannerText, activeIdx = -1) => {
      const pawnEl = ov.querySelector("#mono-pawn");
      if (pawnEl) {
        const dur = (trObj && trObj.glideMs) ? trObj.glideMs : 2600;
        pawnEl.style.transition = `left ${dur}ms cubic-bezier(.35,.05,.35,1), top ${dur}ms cubic-bezier(.35,.05,.35,1)`;
        pawnEl.style.left = `${xPct}%`;
        pawnEl.style.top = `${yPct}%`;
      }
      const badgeEl = ov.querySelector("#mono-pawn-badge");
      if (badgeEl && trObj) {
        badgeEl.textContent = trObj.icon;
        badgeEl.style.display = "flex";
      }
      const plaqueEl = ov.querySelector("#btn-mono-reopen-card");
      if (plaqueEl) plaqueEl.style.display = "none";

      if (trObj) {
        const trImg = ov.querySelector("#mono-tr-img");
        const trTitle = ov.querySelector("#mono-tr-title");
        const trDesc = ov.querySelector("#mono-tr-desc");
        if (trImg && trImg.getAttribute("src") !== trObj.image) {
          trImg.src = trObj.image;
          trImg.alt = trObj.zh;
        }
        if (trTitle) trTitle.textContent = `${trObj.icon} ${trObj.displayName}`;
        if (trDesc) trDesc.textContent = bannerText;
      }
      const rBtn = ov.querySelector("#btn-mono-roll");
      if (rBtn && trObj) {
        rBtn.disabled = true;
        rBtn.classList.add("opacity-65");
        rBtn.textContent = `${trObj.icon} ${trObj.displayName}…`;
      }
      if (activeIdx >= 0) {
        ov.querySelectorAll("[data-mono-dot]").forEach(d => {
          const di = Number(d.getAttribute("data-mono-dot"));
          if (di === activeIdx) {
            d.classList.add("scale-[1.15]", "ring-2", "ring-[#F7C768]", "z-20");
            d.classList.remove("z-10");
            const ds = board[di];
            if (ds && !ds.special) {
              d.style.background = "";
              d.classList.remove("border-[#E297A8]", "text-[#8E324B]");
              d.classList.add("bg-[#E97A92]", "border-white", "text-white");
            }
          } else {
            d.classList.remove("scale-[1.15]", "ring-2", "ring-[#F7C768]", "z-20");
            d.classList.add("z-10");
          }
        });
      }
    };

    // Island picker (reading-friendly slow glide across the sea!)
    ov.querySelectorAll(".mono-island-btn").forEach(btn => {
      btn.onclick = () => {
        const iid = btn.getAttribute("data-pick-island");
        if (!iid || !byId[iid]) return;
        SFX.click();
        const ic = byId[iid];
        const tr = getLegTransport(11, 11, ISLAND_COORDS[iid].transport);
        usedTransports.add(tr.zh);
        board[11].activeId = iid;
        activeTransport = tr;
        moveBanner = `跨海前往：${ISLAND_COORDS[iid].label}`;
        phase = "moving";
        customCoord = null;
        render();
        timers.push(setTimeout(() => {
          customCoord = ISLAND_COORDS[iid];
          syncMovingDomInPlace(ISLAND_COORDS[iid].x, ISLAND_COORDS[iid].y, tr, moveBanner, 11);
        }, 1100));
        timers.push(setTimeout(() => {
          stampsEarned += 2;
          if (!pass.seen.includes(iid)) { pass.seen.push(iid); saveState(); }
          if (typeof SFX.win === "function") SFX.win();
          if (typeof confetti === "function") confetti({ particleCount: 28, spread: 60, origin: { y: 0.45 } });
          activeTransport = tr;
          phase = "arriving";
          render();
          timers.push(setTimeout(() => {
            openArrivalForCurrent(tr, ic);
          }, 1400));
        }, 1100 + tr.glideMs + 300));
      };
    });

    // Helper: update smart edge-avoiding watercolor dice & step countdown bubble beside pawn
    const updatePawnDiceBubble = (text, xPct, yPct, spinDeg = 0, pop = false) => {
      const bub = ov.querySelector("#mono-dice-bubble");
      const dIc = ov.querySelector("#mono-dice-icon");
      const dTx = ov.querySelector("#mono-dice-txt");
      if (!bub || !dTx) return;
      if (!text) { bub.style.display = "none"; return; }
      bub.style.display = "flex";
      dTx.textContent = text;
      if (yPct < 24) {
        bub.style.top = "52px";
      } else {
        bub.style.top = "-34px";
      }
      if (xPct > 72) {
        bub.style.left = "auto";
        bub.style.right = "0px";
        bub.style.transform = pop ? "scale(1.12)" : "scale(1)";
      } else if (xPct < 26) {
        bub.style.left = "0px";
        bub.style.right = "auto";
        bub.style.transform = pop ? "scale(1.12)" : "scale(1)";
      } else {
        bub.style.left = "50%";
        bub.style.right = "auto";
        bub.style.transform = pop ? "translateX(-50%) scale(1.12)" : "translateX(-50%) scale(1)";
      }
      bub.style.transition = "transform 0.16s cubic-bezier(.22,1,.36,1)";
      if (dIc) {
        dIc.style.transition = "transform 0.1s ease-out";
        dIc.style.transform = `rotate(${spinDeg}deg)`;
      }
    };

    // Dice Roll -> Reading Preview (1.5s) -> Per-Transport Slow Glide (2.8-4.0s/hop) -> Rest (1.4s) -> Arrival Card
    const rollBtn = ov.querySelector("#btn-mono-roll");
    if (rollBtn) rollBtn.onclick = () => {
      if (phase !== "idle") return;
      SFX.click();
      lapToast = "";
      phase = "rolling";
      customCoord = null;
      let ticks = 0;
      const curSlotStart = board[curPos] || board[0];
      const rollTick = () => {
        rollingFace = 1 + (ticks % 3);
        const rBtnLive = ov.querySelector("#btn-mono-roll");
        if (rBtnLive) {
          rBtnLive.disabled = true;
          rBtnLive.classList.add("opacity-65");
          rBtnLive.textContent = `🎲 擲骰中…（${rollingFace}）`;
        }
        updatePawnDiceBubble(`${rollingFace} 步…`, curSlotStart.x, curSlotStart.y, (ticks % 2 === 0 ? -24 : 24), false);
        ticks += 1;
        if (ticks < 5) {
          timers.push(setTimeout(rollTick, 105));
        } else {
          const step = 1 + Math.floor(Math.random() * 3);
          lastRoll = step;
          rollingFace = step;
          phase = "moving";
          let remaining = step;
          let crossedLap = false;

          // Destination preview golden halo
          const destIdx = (curPos + step) % board.length;
          ov.querySelectorAll("[data-mono-dot]").forEach(d => {
            const di = Number(d.getAttribute("data-mono-dot"));
            if (di === destIdx) d.classList.add("ring-4", "ring-[#F7C768]", "animate-pulse");
            else d.classList.remove("ring-4", "ring-[#F7C768]", "animate-pulse");
          });

          // 出發前 1.5 秒預告：讓孩子先讀完步數與交通工具再出發
          const firstNext = (curPos + 1) % board.length;
          const firstTr = getLegTransport(curPos, firstNext);
          activeTransport = firstTr;
          const startSlot = board[curPos] || board[0];
          moveBanner = `擲出 ${step} 步！準備搭車出發`;
          updatePawnDiceBubble(`骰出 ${step} 步！`, startSlot.x, startSlot.y, 0, true);
          syncMovingDomInPlace(startSlot.x, startSlot.y, firstTr, moveBanner, curPos);

          const doHop = () => {
            const fromIdx = curPos;
            const nextIdx = (curPos + 1) % board.length;
            if (curPos + 1 >= board.length) { laps += 1; crossedLap = true; }
            const tr = getLegTransport(fromIdx, nextIdx);
            usedTransports.add(tr.zh);
            activeTransport = tr;
            const targetSlot = board[nextIdx];
            const targetCard = byId[targetSlot.activeId] || all[0];
            moveBanner = `下一站：${targetCard.zh}（${targetSlot.name}）`;
            curPos = nextIdx;
            visitedSlots.add(curPos);
            SFX.click();
            syncMovingDomInPlace(targetSlot.x, targetSlot.y, tr, moveBanner, curPos);
            remaining -= 1;
            updatePawnDiceBubble(remaining > 0 ? `剩 ${remaining} 步` : "最後一步！", targetSlot.x, targetSlot.y, 0, false);

            if (remaining > 0) {
              timers.push(setTimeout(doHop, tr.hopMs));
            } else {
              // 抵達終點：等滑行完全到位 -> 顯示站點 -> 停頓 1.4 秒看清落點 -> 展開大圖卡
              timers.push(setTimeout(() => {
                visitCounts[curPos] = (visitCounts[curPos] || 0) + 1;
                const landed = board[curPos];
                const landedCard = byId[landed.activeId] || all[0];
                updatePawnDiceBubble("抵達！", landed.x, landed.y, 0, true);
                if (crossedLap) {
                  pendingLapChoice = true;
                  lapToast = `🎉 恭喜完成第 ${laps} 圈台灣環島！本趟搭過 ${usedTransports.size} 種台灣交通工具！`;
                  if (typeof confetti === "function") confetti({ particleCount: 45, spread: 70, origin: { y: 0.45 } });
                }
                if (landed.special === "island") {
                  phase = "island";
                  render();
                } else {
                  stampsEarned += (landed.special === "bento" ? 2 : 1);
                  if (!pass.seen.includes(landedCard.id)) { pass.seen.push(landedCard.id); saveState(); }
                  if (landed.special === "bento" && typeof SFX.win === "function") SFX.win();
                  phase = "arriving";
                  const trDescNow = ov.querySelector("#mono-tr-desc");
                  if (trDescNow) trDescNow.textContent = `抵達：${landedCard.zh}（${landed.name}）`;
                  timers.push(setTimeout(() => {
                    openArrivalForCurrent(tr, landedCard);
                  }, 1150));
                }
              }, tr.glideMs + 200));
            }
          };

          timers.push(setTimeout(doHop, 1500));
        }
      };
      rollTick();
    };
  };

  render();
}

// =========================================================================
// Game B: 🗺️ 環島小導遊（16:9 海岸導遊橫幅＋3 漸進線索＋分齡 4/6 卡＋零懲罰排除）
// =========================================================================
function openLandmarksGuideGame(onDone) {
  grantPokedexDailyPraise("玩環島小導遊");
  const all = Array.isArray(window.SANRIO_LANDMARKS_POKEDEX) ? window.SANRIO_LANDMARKS_POKEDEX : [];
  if (all.length < 4) return;
  const foods = Array.isArray(window.SANRIO_TAIWAN_FOOD_POKEDEX) ? window.SANRIO_TAIWAN_FOOD_POKEDEX : [];
  const pass = ensureLandmarksPassport();
  const buddyPool = getSkyBuddyPool();
  let buddyIdx = Math.max(0, buddyPool.findIndex(b => b.id === (state && state.hero)));

  const deck = all.slice().sort(() => Math.random() - 0.5).slice(0, 6);
  let idx = 0;
  let maxClue = 1;
  let activeClue = 1;
  let solved = false;
  let eliminated = new Set();
  let feedback = "";
  let roundMeta = null;

  const prepRound = () => {
    const target = deck[idx];
    roundMeta = buildGradedDetectiveChoices(all, target, "region", (c, t) => c.nature === t.nature);
    maxClue = 1;
    activeClue = 1;
    solved = false;
    eliminated = new Set();
    feedback = "";
  };
  prepRound();

  const oldOv = document.getElementById("landmarks-guide-overlay");
  if (oldOv) oldOv.remove();
  const ov = document.createElement("div");
  ov.id = "landmarks-guide-overlay";
  ov.className = "fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-1.5 sm:p-3";
  document.body.appendChild(ov);
  if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();

  const closeGame = () => {
    if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
    ov.remove();
    if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
    if (typeof onDone === "function") onDone();
  };

  const render = () => {
    const buddy = buddyPool[buddyIdx % buddyPool.length];
    const target = deck[idx];
    if (!target) {
      ov.innerHTML = `
        <div class="w-[94vw] max-w-[420px] rounded-3xl border-4 border-teal-300 bg-[#FFFDF7] p-5 text-center space-y-3 shadow-2xl">
          <img src="${ASSETS.badgePerfect}" alt="" class="w-20 h-20 mx-auto object-contain sprite-cutout" />
          <div class="text-lg font-black text-teal-900">環島小導遊任務大成功！</div>
          <div class="text-xs font-bold text-stone-600">${escapeHtmlSafe(buddy.name)} 幫你頒發「台灣環島導遊金牌」囉！</div>
          <button id="btn-guide-finish" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#E2F4FA] to-[#E2F7EE] border-2 border-[#8EC8D8] text-[#185263] text-sm font-black">回到台灣地標圖鑑</button>
        </div>
      `;
      ov.querySelector("#btn-guide-finish").onclick = () => { SFX.click(); closeGame(); };
      return;
    }

    const choices = roundMeta.choices;
    const gridCls = roundMeta.totalCount <= 4 ? "grid-cols-2" : "grid-cols-3";
    const clueText = (target.clues && target.clues[activeClue - 1]) || target.story;
    const nearbyFood = foods.find(f => f.id === target.nearbyFoodId) || null;
    const curStepFont = (typeof _modalLocalFontStep === "number") ? _modalLocalFontStep : 0;
    const fontAttr = curStepFont === 2 ? 'data-local-font="xl"' : (curStepFont === 1 ? 'data-local-font="lg"' : "");
    const fontLbl = curStepFont === 2 ? "A++" : (curStepFont === 1 ? "A+ 大" : "A+");
    const fontBtnCls = curStepFont > 0 ? "bg-[#FDECC8] text-[#6E3B09] border-[#DFAC5B]" : "bg-[#FFF6E5] text-[#6B4220] border-[#DFB98C]";

    ov.innerHTML = `
      <div ${fontAttr} class="dex-detail-card w-[96vw] max-w-[450px] min-h-[86dvh] max-h-[95dvh] flex flex-col justify-between overflow-y-auto rounded-3xl border-4 border-[#DFB98C] bg-[#FFFDF9] p-3 space-y-2.5 shadow-2xl">
        <div class="space-y-2.5">
          <div class="flex items-center justify-between gap-1.5">
            <span class="px-3 py-1 rounded-full bg-[#FFF3DF] border border-[#E3B77E] text-[#5C3A1E] text-xs sm:text-sm font-black shadow-2xs">🗺️ 環島小導遊・${idx + 1}/${deck.length}</span>
            <div class="flex items-center gap-1.5">
              ${renderMiniGameBuddyPickerHtml(buddyPool, buddyIdx, false)}
              <button id="btn-guide-font" type="button" class="sanrio-btn px-2 h-7 rounded-full border text-[11px] font-black ${fontBtnCls}">${fontLbl}</button>
              <button id="btn-guide-close" type="button" class="px-2.5 h-7 rounded-full bg-white border border-[#DFB98C] text-[#6B4220] text-xs font-black">✕</button>
            </div>
          </div>

          <!-- 16:9 海岸山谷導遊大橫幅（比照保育小偵探高比例） -->
          <div class="relative w-full h-[176px] sm:h-[196px] rounded-2xl overflow-hidden border-2 border-[#E2C298] shadow-inner bg-sky-50 select-none">
            <img loading="lazy" decoding="async" src="./assets/images/pokedex6/landmarks_guide_bg.webp?v=6.18.0" alt="台灣海岸環島風景" class="w-full h-full object-cover object-center" />
            <div class="absolute bottom-2 left-2 flex items-center gap-1.5 border border-[#DFB98C] rounded-full px-2.5 py-1 shadow-sm" style="background:rgba(255,253,249,0.94);">
              <img decoding="sync" src="${escapeHtmlSafe(buddy.img)}" alt="${escapeHtmlSafe(buddy.name)}" class="w-7 h-7 rounded-full object-cover border ${buddy.ring || "border-amber-400"}" />
              <span class="text-xs font-black text-[#4E3119]">${escapeHtmlSafe(buddy.name)} 導遊帶路中！</span>
            </div>
          </div>

          <!-- 3 步驟線索切換（暖奶油高對比粉彩） -->
          <div class="p-3 rounded-2xl bg-[#FFF9EE] border-2 border-[#EED3B1] space-y-2">
            <div class="flex items-center justify-between gap-1 flex-wrap">
              <div class="flex items-center gap-1">
                ${[1, 2, 3].map(n => {
                  const locked = n > maxClue && !solved;
                  const isAct = n === activeClue;
                  return `<button type="button" data-guide-clue="${n}" ${locked ? "disabled" : ""} class="guide-clue-btn px-2.5 py-0.5 rounded-full text-[11px] font-black border ${isAct ? "bg-[#FDECC8] text-[#6E3B09] border-[#DFAC5B]" : (locked ? "bg-stone-100 text-stone-400 border-stone-200" : "bg-white text-[#6B4220] border-[#DFB98C]")}">${locked ? `🔒 ${n}` : `線索 ${n}`}</button>`;
                }).join("")}
              </div>
              <button id="btn-guide-say" type="button" class="sanrio-btn px-2.5 py-0.5 rounded-full bg-white border border-[#DFB98C] text-[#5C3A1E] text-[11px] font-black shadow-2xs inline-flex items-center gap-1"><img decoding="sync" src="./assets/images/icons/icon_ui_speaker.webp?v=2" alt="" class="w-3.5 h-3.5 object-contain" /><span>唸線索</span></button>
            </div>
            <div class="p-2.5 rounded-xl bg-white border-l-4 border-[#DFB98C] dex-detail-note text-sm font-black text-[#4E3119] leading-relaxed">${escapeHtmlSafe(clueText)}</div>
            ${maxClue < 3 && !solved ? `<button id="btn-guide-more" type="button" class="sanrio-btn w-full py-2 rounded-xl bg-[#FFF0D6] hover:bg-[#FDE4BE] border border-[#E3B77E] text-[#6E3B09] text-xs font-black">🐾 往前走！看第 ${maxClue + 1} 條線索</button>` : ""}
          </div>

          ${feedback ? `
            <div class="p-2.5 rounded-2xl ${solved ? "bg-[#EFF9F3] border-[#9CD4B6] text-[#1D563E]" : "bg-[#FFF6E5] border-[#E6C584] text-[#6E450A]"} border-2 text-xs font-black space-y-2">
              <div>${escapeHtmlSafe(feedback)}</div>
              ${solved ? `
                <div class="flex items-center gap-1.5 flex-wrap">
                  <button id="btn-guide-zoom" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-white border border-[#9CD4B6] text-[#1D563E] text-[11px] font-black">${_libWc("🔍")}放大看故事</button>
                  ${nearbyFood ? `<button id="btn-guide-food" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-[#FFF3DF] border border-[#E3B77E] text-[#6E3B09] text-[11px] font-black">🍽️ 順道吃：${escapeHtmlSafe(nearbyFood.zh)}</button>` : ""}
                  <button id="btn-guide-next" type="button" class="sanrio-btn ml-auto px-3 py-1 rounded-full bg-[#E8F6F8] border-2 border-[#9CCED8] text-[#1A5563] text-xs font-black">下一題 ${_libWc("➡️")}</button>
                </div>
              ` : ""}
            </div>
          ` : ""}
        </div>

        <!-- 候選地標卡（方案 A 滿版大方卡，比照保育小偵探） -->
        <div class="grid ${gridCls} gap-2 pt-1">
          ${choices.map(c => {
            const isElim = eliminated.has(c.id);
            const isWin = solved && c.id === target.id;
            return `<button type="button" data-guide-pick="${escapeHtmlSafe(c.id)}" ${solved || isElim ? "disabled" : ""} class="guide-pick-btn sanrio-btn p-1.5 rounded-2xl border-2 ${isWin ? "bg-[#EFF9F3] border-[#6BBF96] ring-2 ring-[#B3E5CC]" : (isElim ? "bg-stone-100 border-stone-200 opacity-45" : "bg-[#FFFDF7] border-[#E8D2B5] hover:border-[#C99B66]")} flex flex-col items-center text-center gap-1 shadow-2xs">
              <div class="w-full aspect-square rounded-xl overflow-hidden bg-[#FFFDF7] flex items-center justify-center">
                <img loading="lazy" decoding="async" src="${escapeHtmlSafe(c.image)}" alt="${escapeHtmlSafe(c.zh)}" class="w-full h-full object-contain" style="mix-blend-mode:multiply;" />
              </div>
              <div class="text-xs sm:text-[13px] font-black text-[#4E3119] leading-tight line-clamp-1 pt-0.5">${escapeHtmlSafe(c.zh)}</div>
              ${solved ? `<div class="text-[10.5px] font-bold text-[#8A623C] leading-tight">${escapeHtmlSafe(c.locationShort)}</div>` : ""}
            </button>`;
          }).join("")}
        </div>
      </div>
    `;

    ov.querySelector("#btn-guide-close").onclick = () => { SFX.click(); closeGame(); };
    const gFontBtn = ov.querySelector("#btn-guide-font");
    if (gFontBtn) gFontBtn.onclick = () => {
      SFX.click();
      if (typeof cycleModalLocalFont === "function") cycleModalLocalFont();
      else _modalLocalFontStep = ((_modalLocalFontStep || 0) + 1) % 3;
      render();
    };
    bindMiniGameBuddyPicker(ov, buddyPool, (ni) => { buddyIdx = ni; render(); }, false);

    ov.querySelectorAll(".guide-clue-btn").forEach(b => {
      b.onclick = () => {
        const n = Number(b.getAttribute("data-guide-clue"));
        if (n <= maxClue || solved) { SFX.click(); activeClue = n; render(); }
      };
    });
    const moreBtn = ov.querySelector("#btn-guide-more");
    if (moreBtn) moreBtn.onclick = () => { SFX.click(); maxClue = Math.min(3, maxClue + 1); activeClue = maxClue; render(); };

    const sayBtn = ov.querySelector("#btn-guide-say");
    if (sayBtn) sayBtn.onclick = () => { SFX.click(); if (typeof speakText === "function") speakText(clueText, "zh-TW", 0.92); };

    ov.querySelectorAll(".guide-pick-btn").forEach(b => {
      b.onclick = () => {
        if (solved) return;
        const pid = b.getAttribute("data-guide-pick");
        if (!pid) return;
        if (pid === target.id) {
          if (typeof SFX.win === "function") SFX.win(); else SFX.click();
          if (typeof confetti === "function") confetti({ particleCount: 28, spread: 55, origin: { y: 0.5 } });
          solved = true;
          maxClue = 3;
          if (!pass.seen.includes(target.id)) { pass.seen.push(target.id); saveState(); }
          feedback = `🎉 ${buddy.name}：${target.caseSolved}`;
        } else {
          SFX.click();
          eliminated.add(pid);
          if (maxClue < 3) { maxClue += 1; activeClue = maxClue; }
          feedback = `🔍 ${buddy.name}：差一點點～已幫你畫掉這個選項，再看一條新線索試試看喔！`;
        }
        render();
      };
    });

    const zoomBtn = ov.querySelector("#btn-guide-zoom");
    if (zoomBtn) zoomBtn.onclick = () => {
      SFX.click();
      openPokedexQuickZoomModal({
        image: target.image, zh: target.zh, en: target.en,
        badgeHtml: `<span class="px-2 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-900 text-[11px] font-black">📍 ${escapeHtmlSafe(target.locationFull)}</span>`,
        story: resolveHeroStoryText(target.story),
        ruleLabel: "🧭 自然與人文小筆記", ruleText: target.natureExplain,
        unlocked: true, accentBorder: "border-sky-300", btnGrad: "from-[#D7EFFA] to-[#D6F3E6]"
      });
    };
    const foodBtn = ov.querySelector("#btn-guide-food");
    if (foodBtn && nearbyFood) foodBtn.onclick = () => {
      SFX.click();
      ov.style.display = "none";
      openTaiwanFoodModal(nearbyFood.id, "all", () => { ov.style.display = "flex"; });
    };
    const nextBtn = ov.querySelector("#btn-guide-next");
    if (nextBtn) nextBtn.onclick = () => {
      SFX.click();
      idx += 1;
      if (idx < deck.length) prepRound();
      render();
    };
  };

  render();
}

// =========================================================================
// Game C: 🧳 小夥伴環島明信片（自動偵測 Vol.1 美食護照觸發隱藏 ⭐ 地標＋美食雙制霸！）
// =========================================================================
function openLandmarksPostcardGame(onDone) {
  const all = Array.isArray(window.SANRIO_LANDMARKS_POKEDEX) ? window.SANRIO_LANDMARKS_POKEDEX : [];
  if (!all.length) return;
  const foods = Array.isArray(window.SANRIO_TAIWAN_FOOD_POKEDEX) ? window.SANRIO_TAIWAN_FOOD_POKEDEX : [];
  const fPass = ensureTwFoodPassport();
  const lPass = ensureLandmarksPassport();
  const buddyPool = getSkyBuddyPool();

  let buddyIdx = Math.max(0, buddyPool.findIndex(b => b.id === (state && state.hero)));
  let lmIdx = Math.max(0, all.findIndex(x => lPass.seen.includes(x.id)));
  const STAMPS = [
    { id: "train", img: "./assets/images/stamp_train.webp?v=6.28.0", label: "環島火車章", border: "border-[#E3A6B4] bg-[#FFFDF9]" },
    { id: "light", img: "./assets/images/stamp_lighthouse.webp?v=6.28.0", label: "台灣燈塔章", border: "border-[#9CC8DF] bg-[#FFFDF9]" },
    { id: "food",  img: "./assets/images/stamp_food.webp?v=6.28.0", label: "美食旅行章", border: "border-[#E3BC86] bg-[#FFFDF9]" }
  ];
  const PIN_SVG = (typeof renderSoftLocationPinSvg === "function")
    ? renderSoftLocationPinSvg("w-3 h-3 sm:w-3.5 sm:h-3.5")
    : `<svg viewBox="0 0 24 24" class="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 inline-block" aria-hidden="true"><path d="M12 2.5C8.1 2.5 5 5.5 5 9.4c0 4.9 5.9 10.6 6.4 11.1.3.3.9.3 1.2 0 .5-.5 6.4-6.2 6.4-11.1 0-3.9-3.1-6.9-7-6.9z" fill="#E88D84" stroke="#B85C54" stroke-width="1.4" stroke-linejoin="round"/><circle cx="12" cy="9.3" r="2.6" fill="#FFF9F4"/></svg>`;
  let stampIdx = 0;
  let foodStickerOn = false;
  let mailedMsg = "";

  const oldOv = document.getElementById("landmarks-postcard-overlay");
  if (oldOv) oldOv.remove();
  const ov = document.createElement("div");
  ov.id = "landmarks-postcard-overlay";
  ov.className = "fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-1.5 sm:p-3";
  document.body.appendChild(ov);
  if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();

  const closeGame = () => {
    if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
    ov.remove();
    if (typeof syncOverlayScrollLock === "function") syncOverlayScrollLock();
    if (typeof onDone === "function") onDone();
  };

  const render = () => {
    const buddy = buddyPool[buddyIdx % buddyPool.length];
    const card = all[lmIdx % all.length];
    const st = STAMPS[stampIdx % STAMPS.length];
    const nearbyFood = foods.find(f => f.id === card.nearbyFoodId) || null;
    const isDualMaster = !!(nearbyFood && fPass.eaten.includes(nearbyFood.id));
    if (!isDualMaster) foodStickerOn = false;

    ov.innerHTML = `
      <div class="w-[96vw] max-w-[450px] max-h-[95dvh] overflow-y-auto rounded-3xl border-4 border-[#DFB98C] bg-[#FFFDF9] p-3 space-y-2.5 shadow-2xl">
        <div class="flex items-center justify-between gap-1.5">
          <span class="text-[15px] font-black text-[#5C3A1E] flex items-center gap-1.5 pl-0.5">
            <img decoding="sync" src="./assets/images/icon_mail_new.webp" alt="" class="w-5 h-5 object-contain" />
            <span>小夥伴環島明信片</span>
          </span>
          <div class="flex items-center gap-1.5">
            ${renderMiniGameBuddyPickerHtml(buddyPool, buddyIdx, false)}
            <button id="btn-pc-close" type="button" class="px-2.5 h-7 rounded-full bg-white border border-[#DFB98C] text-[#6B4220] text-xs font-black">✕</button>
          </div>
        </div>

        ${isDualMaster ? `
          <div class="px-3 py-1.5 rounded-2xl bg-[#FFF7DC] border-2 border-[#E6C57A] text-[#6E450A] text-xs font-black flex items-center justify-between gap-2 shadow-2xs">
            <span class="leading-snug flex-1">⭐ 雙制霸！第 1 冊吃過「${escapeHtmlSafe(nearbyFood.zh)}」</span>
            <button id="btn-pc-food-sticker" type="button" class="sanrio-btn shrink-0 px-2.5 py-1 rounded-full border text-[11px] font-black ${foodStickerOn ? "bg-[#E4F7ED] border-[#84C9A8] text-[#1E5D46]" : "bg-[#FFEDD5] border-[#DF9B52] text-[#6E3B09]"}">
              ${foodStickerOn ? "✓ 已貼上" : "貼上美食"}
            </button>
          </div>` : ""}

        <!-- Hand-Drawn Taiwan Coastal Train Travel Postcard (v6.28.0: Plan A clean photo + 3 watercolor stamps + SVG pin + food sticker) -->
        <div class="relative w-full aspect-[4/3] rounded-2xl overflow-hidden border-2 border-[#D9B181] shadow-md bg-[#FFFDF7] select-none">
          <img loading="lazy" decoding="async" src="./assets/images/pokedex6/landmarks_postcard_bg.webp" alt="台灣環島明信片" class="absolute inset-0 w-full h-full object-cover object-center" />

          <!-- Left Photo Frame (100% clean, zero overlay text) -->
          <div class="absolute z-10 rounded-lg overflow-hidden bg-[#FFFDF7] flex items-center justify-center" style="left:11%; top:15.5%; width:45%; height:67.5%;">
            <img decoding="sync" src="${escapeHtmlSafe(card.image)}" alt="${escapeHtmlSafe(card.zh)}" class="w-full h-full object-cover" />
          </div>

          <!-- Optional Vol. 1 Dual-Master Food Sticker (v6.28.1: sits cleanly on top of photo frame corner) -->
          ${isDualMaster && foodStickerOn && nearbyFood ? `
            <div class="absolute z-30 rounded-xl bg-white p-0.5 shadow-lg border-2 border-white flex items-center justify-center pointer-events-none" style="left:53.5%; top:9.5%; width:16%; aspect-ratio:1/1; z-index:35; transform:rotate(-8deg); animation: popIn 0.22s cubic-bezier(.22,1,.36,1);">
              <img decoding="sync" src="${escapeHtmlSafe(nearbyFood.image)}" alt="${escapeHtmlSafe(nearbyFood.zh)}" class="w-full h-full object-contain rounded-lg" />
            </div>` : ""}

          <!-- Top-Right Watercolor Stamp Box (v6.34.0: object-contain + subtle cream inner padding so food/train/lighthouse art is never cropped) -->
          <div class="absolute z-20 flex items-center justify-center overflow-hidden rounded-[3px] p-[2px]" style="left:81.6%; top:11.3%; width:10.3%; height:18.2%; background:rgba(255,253,247,0.88);">
            <img decoding="sync" src="${escapeHtmlSafe(st.img)}" alt="${escapeHtmlSafe(st.label)}" class="w-full h-full object-contain" style="mix-blend-mode:multiply;filter:brightness(1.02) contrast(1.03);" />
          </div>

          ${mailedMsg ? `
            <div class="absolute z-30 px-2 py-0.5 rounded-full border-2 border-rose-500/85 text-rose-800 text-[9.5px] font-black shadow-xs" style="right:21%; top:11.5%; background:rgba(255,253,249,0.96); transform:rotate(-11deg);">
              ✦ 已寄出
            </div>` : ""}

          <!-- Middle-Right Clean 3-Line Writing Area (v6.34.0: left:68.2% clears paper plane, generous line-height prevents descender clipping) -->
          <div class="absolute z-20 text-left truncate text-[10.5px] sm:text-[12px] font-black text-[#4E3119] leading-[1.28] pb-[1px]" style="left:68.2%; right:7.2%; bottom:60.4%;">${escapeHtmlSafe(card.zh)}</div>
          <div class="absolute z-20 flex items-center gap-0.5 text-[9px] sm:text-[10px] font-bold text-[#9C443A] leading-[1.28] pb-[1px] min-w-0" style="left:68.2%; right:7.2%; bottom:53.0%;">
            ${PIN_SVG}
            <span class="truncate">${escapeHtmlSafe((card.locationFull && card.locationFull.length > 8 && card.locationShort) ? card.locationShort : card.locationFull)}</span>
          </div>
          <div class="absolute z-20 flex items-center gap-1 leading-[1.28] pb-[1px] min-w-0" style="left:68.2%; right:7.2%; bottom:45.6%;">
            <img decoding="sync" src="${escapeHtmlSafe(buddy.img)}" alt="${escapeHtmlSafe(buddy.name)}" class="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full object-cover border border-[#DFB98C] shrink-0" />
            <span class="text-[9px] sm:text-[10px] font-black text-[#6E4A28] truncate">From ${escapeHtmlSafe(buddy.name)}</span>
          </div>
        </div>

        <!-- Audio + English Sentence Bar -->
        <div class="p-2.5 rounded-2xl bg-white border border-[#EED3B1] flex items-center justify-between gap-2">
          <div class="min-w-0">
            <div class="text-xs font-black text-[#4E3119] leading-snug">${escapeHtmlSafe(card.phraseEn)}</div>
            <div class="text-[11.5px] font-bold text-stone-600 mt-0.5">${escapeHtmlSafe(card.phraseZh)}</div>
          </div>
          <button id="btn-pc-say" type="button" class="sanrio-btn shrink-0 px-3 py-1.5 rounded-full bg-[#EFF7FC] hover:bg-[#E1F1FA] border border-[#BBD9EC] text-[#1F5373] text-xs font-black shadow-2xs">${(typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml("🔊 朗讀", "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5") : "🔊 朗讀"}</button>
        </div>

        <!-- Warm Starlight Postbox Reply Card -->
        ${mailedMsg ? `
          <div class="p-3 rounded-2xl bg-[#FFF9F2] border-2 border-[#EED3DC] flex items-center gap-2.5 shadow-2xs">
            <div class="w-11 h-11 rounded-full bg-white border-2 border-[#E99CB3] flex items-center justify-center text-2xl shrink-0">🕊️</div>
            <div class="text-xs sm:text-[13px] font-bold text-stone-800 leading-relaxed flex-1">${escapeHtmlSafe(mailedMsg)}</div>
          </div>` : ""}

        <!-- Controls -->
        <div class="space-y-2">
          <div class="flex items-center justify-between gap-2">
            <button id="btn-pc-prev-lm" type="button" class="sanrio-btn px-3 py-1.5 rounded-xl bg-white hover:bg-amber-50 border-2 border-[#E6CBA4] text-xs font-black text-[#5C3A1E]">${(typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml("⬅️ 換景點", "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5") : "⬅️ 換景點"}</button>
            <div class="text-xs sm:text-[13px] font-black text-[#5C3A1E] truncate">${escapeHtmlSafe(card.zh)} (${lmIdx + 1}/${all.length})</div>
            <button id="btn-pc-next-lm" type="button" class="sanrio-btn px-3 py-1.5 rounded-xl bg-white hover:bg-amber-50 border-2 border-[#E6CBA4] text-xs font-black text-[#5C3A1E]">${(typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml("換景點 ➡️", "w-4 h-4 inline-block object-contain align-[-3px] ml-0.5") : "換景點 ➡️"}</button>
          </div>
          <div class="grid grid-cols-3 gap-1.5">
            ${STAMPS.map((s, i) => `<button type="button" data-pc-stamp="${i}" class="pc-stamp-btn sanrio-btn py-1.5 px-1.5 rounded-xl border-2 text-[11.5px] font-black flex items-center justify-center gap-1 ${i === stampIdx ? "bg-[#FFEDD5] border-[#DF9B52] text-[#6E3B09] shadow-2xs" : "bg-white border-[#EAD8C0] text-stone-700 hover:bg-amber-50/50"}"><img decoding="sync" src="${escapeHtmlSafe(s.img)}" alt="" class="w-5 h-5 object-contain shrink-0 rounded-xs" style="mix-blend-mode:multiply;" /><span class="truncate">${s.label}</span></button>`).join("")}
          </div>
          <button id="btn-pc-celebrate" type="button" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#FCE1EB] to-[#FDE8D7] hover:from-[#F9D2E1] hover:to-[#FBDAC2] border-2 border-[#E398B4] text-[#7D2B4C] text-sm font-black shadow-xs flex items-center justify-center gap-1.5">
            <img decoding="sync" src="./assets/images/icon_mail_new.webp" alt="" class="w-5 h-5 object-contain" />
            <span>${mailedMsg ? "再寄一張給其他好朋友！" : "蓋上紀念郵戳・寄給遠方的好朋友！"}</span>
          </button>
        </div>
      </div>
    `;

    ov.querySelector("#btn-pc-close").onclick = () => { SFX.click(); closeGame(); };
    bindMiniGameBuddyPicker(ov, buddyPool, (ni) => { buddyIdx = ni; mailedMsg = ""; render(); }, false);
    const fsBtn = ov.querySelector("#btn-pc-food-sticker");
    if (fsBtn) fsBtn.onclick = () => { SFX.click(); foodStickerOn = !foodStickerOn; render(); };
    ov.querySelector("#btn-pc-say").onclick = () => {
      SFX.click();
      if (typeof speakText === "function") speakText(`Greetings from ${card.en}! ${card.phraseEn}`, "en-US", 0.9);
    };
    ov.querySelector("#btn-pc-prev-lm").onclick = () => { SFX.click(); lmIdx = (lmIdx - 1 + all.length) % all.length; mailedMsg = ""; foodStickerOn = false; render(); };
    ov.querySelector("#btn-pc-next-lm").onclick = () => { SFX.click(); lmIdx = (lmIdx + 1) % all.length; mailedMsg = ""; foodStickerOn = false; render(); };
    ov.querySelectorAll(".pc-stamp-btn").forEach(b => {
      b.onclick = () => { SFX.click(); stampIdx = Number(b.getAttribute("data-pc-stamp")) || 0; render(); };
    });
    ov.querySelector("#btn-pc-celebrate").onclick = () => {
      if (typeof SFX.win === "function") SFX.win(); else SFX.click();
      if (!lPass.seen.includes(card.id)) { lPass.seen.push(card.id); saveState(); }
      if (typeof confetti === "function") confetti({ particleCount: isDualMaster ? 50 : 30, spread: 60, origin: { y: 0.45 } });
      mailedMsg = isDualMaster
        ? `郵差小鳥已經帶著${buddy.name}從「${card.zh}」寄出的環島明信片飛向遠方囉！收到的好朋友看到你的「⭐ ${nearbyFood.zh} 雙制霸${foodStickerOn ? "美食貼紙" : "金星章"}」，一定會超羨慕的 💌✨`
        : `郵差小鳥已經帶著${buddy.name}從「${card.zh}（${card.locationFull}）」寄出的環島明信片飛向遠方囉！好朋友收到時一定會露出大大的微笑 💌✨`;
      render();
    };
  };

  render();
}


// ============================================================================
// v6.50.45 (Batch 2): 📖 星光圖書館「魔法繪本工坊：挑 3 張圖鑑編 3 頁迷你繪本」
// - 手機全屏 (fullScreen: true) ＋ 上圖下文 ＋ 扇形三圖封面 (Page 0) ＋ 頁 1~3
// - 同行主角自由選（布丁狗／帕恰狗／已解鎖大耳狗 ＋ 所有已領養小屋寵物與自訂暱稱）
// - 本機 localStorage 睡前小書架（最多 5 本，0 字元進雲端）、0 星星防通膨、每日 3 本上限
// - 100% 局部 DOM 更新（#lib-storybook-root）、水彩小圖 decoding="sync"、純點擊式 TTS
// ============================================================================
const LIB_STORY_DAILY_KEY = "sanrio_rpg_lib_story_daily_v1";
const LIB_STORY_SHELF_KEY = "sanrio_rpg_lib_story_shelf_v1";
const LIB_STORY_DAILY_CAP = 3;
const LIB_STORY_SHELF_MAX = 5;

function _libStoryTodayStr() {
  return (typeof getTodayStr === "function") ? getTodayStr() : new Date().toISOString().slice(0, 10);
}

function _libStoryGetDailyUsed() {
  const today = _libStoryTodayStr();
  try {
    const obj = JSON.parse(localStorage.getItem(LIB_STORY_DAILY_KEY) || "null");
    if (obj && obj.date === today) return Math.max(0, Number(obj.count) || 0);
  } catch (_) {}
  return 0;
}

function _libStoryGetDailyCap() {
  return (typeof getCloudAiQuotaCap === "function") ? getCloudAiQuotaCap(LIB_STORY_DAILY_CAP) : LIB_STORY_DAILY_CAP;
}

function _libStoryGetDailyRem() {
  return Math.max(0, _libStoryGetDailyCap() - _libStoryGetDailyUsed());
}

function _libStoryMarkDailyUsed() {
  const today = _libStoryTodayStr();
  const next = _libStoryGetDailyUsed() + 1;
  try {
    localStorage.setItem(LIB_STORY_DAILY_KEY, JSON.stringify({ date: today, count: next }));
  } catch (_) {}
  return next;
}

function _libStoryLoadShelf() {
  try {
    const arr = JSON.parse(localStorage.getItem(LIB_STORY_SHELF_KEY) || "[]");
    if (Array.isArray(arr)) return arr.filter(b => b && b.id && b.title && Array.isArray(b.pages) && b.pages.length >= 3);
  } catch (_) {}
  return [];
}

function _libStorySaveShelf(list) {
  try {
    localStorage.setItem(LIB_STORY_SHELF_KEY, JSON.stringify((list || []).slice(0, LIB_STORY_SHELF_MAX)));
  } catch (_) {}
}

function _libStoryCanUseAi() {
  const enabled = !(typeof state === "object" && state && state.aiIdiomHelperEnabled === false);
  const cloudOk = (typeof isCloudAiAllowed === "function")
    ? isCloudAiAllowed()
    : !!(typeof cloudSession === "object" && cloudSession && cloudSession.apiUrl && cloudSession.familyKey && cloudSession.aiAllowed !== false);
  return enabled && cloudOk;
}

function _libStoryStopSpeech() {
  if (typeof stopAllTtsAndAudio === "function") {
    try { stopAllTtsAndAudio(); } catch (_) {}
  } else if (typeof window !== "undefined" && window.speechSynthesis) {
    try { window.speechSynthesis.cancel(); } catch (_) {}
  }
}

function _libStoryCollectAllCards() {
  const fPass = ensureTwFoodPassport();
  const cPass = ensureCostumePassport();
  const pPass = ensurePlantPassport();
  const aPass = ensureAnimalPassport();
  const sPass = ensureSkyPassport();
  const lPass = ensureLandmarksPassport();

  const vols = [
    { key: "food",      title: "台灣美食", miniImg: "./assets/images/shelf_mini_v1.webp?v=6.27.2", list: window.SANRIO_TAIWAN_FOOD_POKEDEX, litSet: new Set(fPass.eaten || []) },
    { key: "costumes",  title: "文化服飾", miniImg: "./assets/images/shelf_mini_v2.webp?v=6.27.2", list: window.SANRIO_COSTUMES_POKEDEX,     litSet: new Set(cPass.worn || []) },
    { key: "plants",    title: "四季花草", miniImg: "./assets/images/shelf_mini_v3.webp?v=6.27.2", list: window.SANRIO_PLANTS_POKEDEX,       litSet: new Set(pPass.seen || []) },
    { key: "animals",   title: "野生動物", miniImg: "./assets/images/shelf_mini_v4.webp?v=6.27.2", list: window.SANRIO_ANIMALS_POKEDEX,      litSet: new Set(aPass.seen || []) },
    { key: "sky",       title: "星空氣象", miniImg: "./assets/images/shelf_mini_v5.webp?v=6.27.2", list: window.SANRIO_SKY_POKEDEX,          litSet: new Set(sPass.seen || []) },
    { key: "landmarks", title: "台灣地標", miniImg: "./assets/images/shelf_mini_v6.webp?v=6.27.2", list: window.SANRIO_LANDMARKS_POKEDEX,    litSet: new Set(lPass.seen || []) }
  ];

  const allCards = [];
  vols.forEach(v => {
    const arr = Array.isArray(v.list) ? v.list : [];
    arr.forEach(item => {
      if (!item || !item.id || !item.zh) return;
      const rawNote = item.story || item.note || item.funFact || "";
      allCards.push({
        id: `${v.key}::${item.id}`,
        rawId: item.id,
        volKey: v.key,
        volTitle: v.title,
        zh: String(item.zh).trim(),
        en: String(item.en || "").trim(),
        image: String(item.image || ""),
        note: String(rawNote).trim().slice(0, 70),
        lit: v.litSet.has(item.id),
        isTrial: false
      });
    });
  });

  // Beginner-friendly guard: if 0 cards lit across all 6 volumes, unlock 3 cheerful trial cards so new players can play immediately
  const litCards = allCards.filter(c => c.lit);
  if (litCards.length === 0 && allCards.length >= 3) {
    const trialTargets = [
      allCards.find(c => c.volKey === "food") || allCards[0],
      allCards.find(c => c.volKey === "animals") || allCards[1],
      allCards.find(c => c.volKey === "landmarks") || allCards[2]
    ].filter(Boolean);
    const seenT = new Set();
    trialTargets.forEach(tc => {
      if (!seenT.has(tc.id)) {
        seenT.add(tc.id);
        tc.lit = true;
        tc.isTrial = true;
      }
    });
  }

  return { vols, allCards };
}

function _libStoryGetCompanionPool() {
  const cinOk = !!(typeof state === "object" && state && (state.cinnamonUnlocked || state.cinnamorollUnlocked));
  const list = [
    {
      id: "hero_purin",
      kind: "hero",
      name: "布丁狗",
      img: (typeof ASSETS !== "undefined" && ASSETS.avatarPurin) || "./assets/avatar_purin.webp",
      ring: "border-[#E5B85B]"
    },
    {
      id: "hero_pochacco",
      kind: "hero",
      name: "帕恰狗",
      img: (typeof ASSETS !== "undefined" && ASSETS.avatarPochacco) || "./assets/avatar_pochacco.webp",
      ring: "border-[#7CC4A0]"
    }
  ];
  if (cinOk) {
    list.push({
      id: "hero_cinnamon",
      kind: "hero",
      name: "大耳狗",
      img: (typeof ASSETS !== "undefined" && ASSETS.avatarCinnamon) || "./assets/avatar_cinnamon.webp",
      ring: "border-[#8FC2E8]"
    });
  }
  const ownedMap = (typeof state === "object" && state && state.ownedMiniPets) ? state.ownedMiniPets : {};
  if (typeof MINI_PETS !== "undefined" && Array.isArray(MINI_PETS)) {
    MINI_PETS.forEach(pet => {
      if (!pet || !(ownedMap[pet.id] > 0)) return;
      const dName = (typeof getMiniPetDisplayName === "function") ? getMiniPetDisplayName(pet) : (pet.name || "小跟班");
      list.push({
        id: `pet_${pet.id}`,
        kind: "pet",
        petId: pet.id,
        name: dName,
        img: pet.img || `./assets/${pet.id}.webp`,
        ring: "border-[#E59BB5]"
      });
    });
  }
  return list;
}

function _libStoryBuildOfflineFallback(buddy, pickedCards) {
  const c1 = pickedCards[0];
  const c2 = pickedCards[1] || pickedCards[0];
  const c3 = pickedCards[2] || pickedCards[1] || pickedCards[0];
  const bName = (buddy && buddy.name) || "布丁狗";
  const enPick = c3.en || c1.en || "adventure";
  const shortEn = enPick.length <= 18 ? `I love ${enPick}!` : "What a wonderful day!";
  const shortEnZh = enPick.length <= 18 ? `我最喜歡「${c3.zh}」了！` : "真是美好的一天！";
  return {
    title: `${bName}與${c1.zh}的星光旅行`,
    isOfflineStory: true,
    pages: [
      {
        stageTag: "出發相遇",
        text: `陽光暖暖的早晨，${bName}背起小背包走出小屋，第一眼就遇見了超有特色的「${c1.zh}」！${bName}開心地說：「今天一定會有很棒的發現喔！」`,
        buddyBubble: "一起出發吧！",
        enLine: "",
        enZh: ""
      },
      {
        stageTag: "趣味插曲",
        text: `走著走著，微風送來一陣驚喜，原來前面出現了「${c2.zh}」！${bName}瞪大眼睛仔細欣賞，還把這個可愛的秘密悄悄記在小本子裡。`,
        buddyBubble: "哇～好特別！",
        enLine: "",
        enZh: ""
      },
      {
        stageTag: "溫馨收尾",
        text: `傍晚時分，${bName}帶著滿滿回憶來到「${c3.zh}」旁邊休息。今天認識了這麼多奇妙的朋友，真是讓人微笑的閃亮小旅行！`,
        buddyBubble: "最棒的一天！",
        enLine: shortEn,
        enZh: shortEnZh
      }
    ]
  };
}

function _libStoryRenderFanHtml(cards, size = "lg") {
  const cList = (cards || []).slice(0, 3);
  const items = [
    cList[0] || null,
    cList[1] || cList[0] || null,
    cList[2] || cList[1] || cList[0] || null
  ].filter(Boolean);

  if (size === "sm") {
    const cfg = [
      { rot: "-10deg", tx: "-12px", ty: "3px", z: 1 },
      { rot: "0deg",   tx: "0px",   ty: "-2px", z: 3 },
      { rot: "10deg",  tx: "12px",  ty: "3px", z: 2 }
    ];
    return `
      <div class="relative w-16 h-14 shrink-0 flex items-center justify-center">
        ${items.map((c, i) => {
          const cf = cfg[i] || cfg[1];
          return `
            <div class="absolute w-10 h-11 rounded-lg bg-white border border-[#E5C9A8] shadow-xs p-0.5 flex items-center justify-center" style="transform:translate(${cf.tx},${cf.ty}) rotate(${cf.rot}); z-index:${cf.z};">
              <img src="${escapeHtmlSafe(c.image || "")}" alt="${escapeHtmlSafe(c.zh || "")}" decoding="sync" class="w-full h-full object-contain" />
            </div>`;
        }).join("")}
      </div>`;
  }

  // Cover Page (Page 0) large 3-card fan
  const cfgLg = [
    { rot: "-10deg", tx: "-62%", ty: "10px", scale: "0.90", z: 1 },
    { rot: "0deg",   tx: "0%",   ty: "-4px", scale: "1.02", z: 3 },
    { rot: "10deg",  tx: "62%",  ty: "10px", scale: "0.90", z: 2 }
  ];
  return `
    <div class="relative w-full h-[178px] sm:h-[204px] flex items-center justify-center select-none">
      ${items.map((c, i) => {
        const cf = cfgLg[i] || cfgLg[1];
        return `
          <div class="absolute w-[112px] sm:w-[128px] rounded-2xl bg-white border-2 border-[#EED3B1] shadow-md p-1.5 flex flex-col items-center gap-1" style="transform:translate(${cf.tx},${cf.ty}) rotate(${cf.rot}) scale(${cf.scale}); z-index:${cf.z};">
            <div class="w-full aspect-square rounded-xl bg-[#FFFDF7] overflow-hidden flex items-center justify-center p-1">
              <img src="${escapeHtmlSafe(c.image || "")}" alt="${escapeHtmlSafe(c.zh || "")}" decoding="sync" class="w-full h-full object-contain" />
            </div>
            <div class="text-[10.5px] font-black text-[#5C3A1E] truncate w-full text-center leading-tight">${escapeHtmlSafe(c.zh || "")}</div>
          </div>`;
      }).join("")}
    </div>`;
}

let _libStoryOpenSeq = 0;
async function openLibraryStorybookModal(opts = {}) {
  const fromCottage = !!(opts && opts.fromCottage);
  const myOpenSeq = ++_libStoryOpenSeq;

  // Ensure all 6 pokedex banks are loaded
  const needAny = !Array.isArray(window.SANRIO_TAIWAN_FOOD_POKEDEX)
    || !Array.isArray(window.SANRIO_COSTUMES_POKEDEX)
    || !Array.isArray(window.SANRIO_PLANTS_POKEDEX)
    || !Array.isArray(window.SANRIO_ANIMALS_POKEDEX)
    || !Array.isArray(window.SANRIO_SKY_POKEDEX)
    || !Array.isArray(window.SANRIO_LANDMARKS_POKEDEX);
  if (needAny) {
    await Promise.all([
      typeof loadTaiwanFoodPokedexBank === "function" ? loadTaiwanFoodPokedexBank() : Promise.resolve(),
      typeof loadCostumePokedexBank === "function" ? loadCostumePokedexBank() : Promise.resolve(),
      typeof loadPlantPokedexBank === "function" ? loadPlantPokedexBank() : Promise.resolve(),
      typeof loadAnimalPokedexBank === "function" ? loadAnimalPokedexBank() : Promise.resolve(),
      typeof loadSkyPokedexBank === "function" ? loadSkyPokedexBank() : Promise.resolve(),
      typeof loadLandmarksPokedexBank === "function" ? loadLandmarksPokedexBank() : Promise.resolve()
    ]);
    if (_libStoryOpenSeq !== myOpenSeq) return;
    const _moNow = document.getElementById("modal-overlay");
    if (_moNow && _moNow.classList.contains("hidden")) return;
  }

  const { vols, allCards } = _libStoryCollectAllCards();
  const cardById = Object.fromEntries(allCards.map(c => [c.id, c]));
  const companions = _libStoryGetCompanionPool();
  const defaultHeroId = `hero_${(typeof state === "object" && state && state.hero) || "purin"}`;

  let view = "picker"; // "picker" | "generating" | "reader"
  let pickerTab = "create"; // "create" | "shelf"
  let volFilter = "all";
  let selectedBuddyId = (companions.find(b => b.id === defaultHeroId) || companions[0]).id;
  let selectedCardIds = [];
  let pickerToast = "";
  let currentBook = null; // { id, title, date, buddy, cards, pages, stamped, isOfflineStory }
  let pageIdx = 0; // 0 = cover, 1..3 = story pages
  let genSeq = 0;
  let armedDeleteId = "";

  const returnToShelf = () => {
    _libStoryStopSpeech();
    genSeq += 1;
    _themeDexActiveTab = "shelf";
    openThemePokedexHubModal({ fromCottage, tab: "shelf", keepTab: true });
  };

  showModal("📖 魔法繪本工坊", `<div id="lib-storybook-root" class="min-h-full"></div>`, false, {
    fullScreen: true,
    eyebrow: "✨ 星光圖書館",
    backLabel: "← 書架",
    onBack: returnToShelf,
    closeLabel: fromCottage ? "🏠 回小屋" : "關閉",
    onClose: () => {
      _libStoryStopSpeech();
      genSeq += 1;
      if (fromCottage && typeof openShopAndCottageModal === "function") openShopAndCottageModal();
      else closeModal(true);
    }
  });

  const wcHtml = (html) => (typeof renderWatercolorHtmlSafe === "function") ? renderWatercolorHtmlSafe(html) : html;
  const getBuddy = () => companions.find(b => b.id === selectedBuddyId) || companions[0];

  const startGenerateStorybook = (forceOffline = false) => {
    if (selectedCardIds.length === 0) {
      pickerToast = "先挑 1～3 張已點亮的圖鑑，或點「隨機挑 3 張」就能開編喔！";
      renderRoot();
      return;
    }
    const buddy = getBuddy();
    const pickedCards = selectedCardIds.map(id => cardById[id]).filter(Boolean).slice(0, 3);
    if (!pickedCards.length) return;

    const launchBook = (resTitle, resPages, isOfflineStory, noteToast = "") => {
      const pageCards = [
        pickedCards[0],
        pickedCards[1] || pickedCards[0],
        pickedCards[2] || pickedCards[1] || pickedCards[0]
      ];
      currentBook = {
        id: "sbk_" + Date.now().toString(36) + "_" + Math.floor(Math.random() * 1000),
        title: resTitle,
        date: _libStoryTodayStr().replace(/-/g, "/"),
        buddy: { id: buddy.id, name: buddy.name, img: buddy.img },
        cards: pageCards.map(c => ({ id: c.id, zh: c.zh, en: c.en, image: c.image, volTitle: c.volTitle })),
        pages: resPages,
        stamped: false,
        isOfflineStory: !!isOfflineStory,
        noteToast: noteToast
      };
      pageIdx = 0;
      view = "reader";
      if (typeof SFX !== "undefined") SFX.win();
      if (typeof grantPokedexDailyPraise === "function") grantPokedexDailyPraise("創作星光繪本");
      renderRoot();
    };

    const canAi = _libStoryCanUseAi();
    const isOnline = (typeof navigator === "undefined") || navigator.onLine !== false;
    const rem = _libStoryGetDailyRem();
    const dailyCap = _libStoryGetDailyCap();

    if (forceOffline || !canAi || !isOnline || rem <= 0) {
      const fb = _libStoryBuildOfflineFallback(buddy, pickedCards);
      const reason = !isOnline
        ? "目前為離線模式，先用溫馨故事版陪你一起看繪本！"
        : (!canAi
          ? "未連線雲端 AI，先為你開一本溫馨離線小繪本！"
          : (rem <= 0 ? `今日 AI 專屬創作 ${dailyCap} 本已達上限，先用溫馨故事版繼續玩喔！` : ""));
      launchBook(fb.title, fb.pages, true, reason);
      return;
    }

    const mySeq = ++genSeq;
    view = "generating";
    pickerToast = "";
    renderRoot();

    fetch(cloudSession.apiUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        action: "libraryStorybook",
        familyKey: cloudSession.familyKey || "",
        grade: (typeof CLOUD_GRADE === "string" && CLOUD_GRADE) ? CLOUD_GRADE : "G4",
        cinnamonUnlocked: !!(typeof state === "object" && state && (state.cinnamonUnlocked || state.cinnamorollUnlocked)),
        buddy: { id: buddy.id, name: buddy.name, kind: buddy.kind },
        cards: pickedCards.map(c => ({ id: c.rawId, vol: c.volTitle, zh: c.zh, en: c.en, note: c.note }))
      })
    })
      .then(r => (r && r.ok) ? r.json() : null)
      .then(data => {
        if (genSeq !== mySeq || !document.getElementById("lib-storybook-root")) return;
        if (!data || !data.ok || !Array.isArray(data.pages) || data.pages.length < 3) {
          const fb = _libStoryBuildOfflineFallback(buddy, pickedCards);
          launchBook(fb.title, fb.pages, true, "靈感小精靈去打盹了，先為你送上溫馨故事版喔！");
          return;
        }
        _libStoryMarkDailyUsed();
        launchBook(data.title, data.pages, false, "");
      })
      .catch(() => {
        if (genSeq !== mySeq || !document.getElementById("lib-storybook-root")) return;
        const fb = _libStoryBuildOfflineFallback(buddy, pickedCards);
        launchBook(fb.title, fb.pages, true, "網路有點忙碌，先為你送上溫馨故事版喔！");
      });
  };

  const renderPickerHtml = () => {
    const shelf = _libStoryLoadShelf();
    const rem = _libStoryGetDailyRem();
    const dailyCap = _libStoryGetDailyCap();
    const canAi = _libStoryCanUseAi();
    const litAll = allCards.filter(c => c.lit);
    const volFiltered = volFilter === "all" ? allCards : allCards.filter(c => c.volKey === volFilter);
    const sortedCards = [
      ...volFiltered.filter(c => c.lit),
      ...volFiltered.filter(c => !c.lit)
    ];

    const tabsHtml = `
      <div class="grid grid-cols-2 gap-2">
        <button type="button" data-sbk-tab="create" class="sbk-tab-btn sanrio-btn py-2 px-3 rounded-2xl border-2 text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 ${pickerTab === "create" ? "bg-[#FAD9E6] border-[#DF8EAA] text-[#6E1F3F] shadow-2xs" : "bg-white border-[#F0D6DF] text-[#7D5566]"}">
          ${_libWc("✏️", "w-4 h-4 object-contain")}<span>編新繪本</span>
          <span class="px-1.5 py-0.5 rounded-full bg-white/85 text-[10px] font-black text-[#7A1F42]">${canAi ? `剩 ${rem}/${dailyCap}` : "離線版"}</span>
        </button>
        <button type="button" data-sbk-tab="shelf" class="sbk-tab-btn sanrio-btn py-2 px-3 rounded-2xl border-2 text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 ${pickerTab === "shelf" ? "bg-[#EAE0FA] border-[#B99BE2] text-[#4C2A78] shadow-2xs" : "bg-white border-[#E0D4F2] text-[#655282]"}">
          ${_libWc("📚", "w-4 h-4 object-contain")}<span>我的小書架</span>
          <span class="px-1.5 py-0.5 rounded-full bg-white/85 text-[10px] font-black text-[#4C2A78]">${shelf.length}/${LIB_STORY_SHELF_MAX}</span>
        </button>
      </div>`;

    if (pickerTab === "shelf") {
      return `
        <div class="space-y-3">
          ${tabsHtml}
          ${shelf.length === 0 ? `
            <div class="p-6 rounded-3xl bg-[#FFFBF2] border-2 border-[#EEDAB8] text-center space-y-2.5">
              <div class="w-14 h-14 mx-auto rounded-2xl bg-white border border-[#EEDAB8] flex items-center justify-center">${_libWc("📖", "w-9 h-9 object-contain")}</div>
              <div class="text-sm font-black text-[#6B4220]">睡前小書架還是空的喔！</div>
              <div class="text-xs font-bold text-stone-500 leading-relaxed">挑選 3 張已點亮的圖鑑，編出專屬迷你繪本並收進書架，最多可珍藏 ${LIB_STORY_SHELF_MAX} 本隨時翻閱！</div>
              <button id="btn-sbk-goto-create" type="button" class="sanrio-btn px-4 py-2 rounded-full bg-[#FAD9E6] border-2 border-[#DF8EAA] text-[#6E1F3F] text-xs font-black">✨ 現在去編第一本</button>
            </div>
          ` : `
            <div class="text-[11px] font-bold text-stone-500 px-1">點書本即可重新翻頁朗讀（純存本機，最多珍藏 ${LIB_STORY_SHELF_MAX} 本）</div>
            <div class="space-y-2.5">
              ${shelf.map(bk => {
                const isArmed = armedDeleteId === bk.id;
                return `
                <div class="p-2.5 rounded-2xl bg-[#FFFDF9] border-2 border-[#EED5E2] flex items-center gap-2.5 shadow-2xs">
                  <button type="button" data-sbk-open-saved="${escapeHtmlSafe(bk.id)}" class="sbk-open-saved flex items-center gap-2.5 flex-1 min-w-0 text-left">
                    ${_libStoryRenderFanHtml(bk.cards, "sm")}
                    <div class="min-w-0 flex-1 space-y-1">
                      <div class="text-sm font-black text-[#58266E] truncate">${escapeHtmlSafe(bk.title)}</div>
                      <div class="flex items-center gap-1.5 flex-wrap">
                        ${bk.buddy && bk.buddy.img ? `<img src="${escapeHtmlSafe(bk.buddy.img)}" alt="" decoding="sync" class="w-4 h-4 rounded-full object-cover border border-pink-200 bg-white shrink-0" />` : ""}
                        <span class="text-[11px] font-bold text-[#7D5566] truncate">同行：${escapeHtmlSafe((bk.buddy && bk.buddy.name) || "布丁狗")}</span>
                        <span class="text-[10.5px] font-bold text-stone-400">・${escapeHtmlSafe(bk.date || "")}</span>
                      </div>
                    </div>
                  </button>
                  <button type="button" data-sbk-del="${escapeHtmlSafe(bk.id)}" class="sbk-del-btn sanrio-btn shrink-0 px-2.5 py-1.5 rounded-xl border text-[11px] font-black whitespace-nowrap ${isArmed ? "bg-[#FDE2E6] border-[#EA9AA8] text-[#8E2D3D]" : "bg-stone-50 hover:bg-rose-50 border-stone-200 text-stone-500"}">${isArmed ? "確定刪除？" : "收起"}</button>
                </div>`;
              }).join("")}
            </div>
          `}
        </div>`;
    }

    const pickedObjs = selectedCardIds.map(id => cardById[id]).filter(Boolean);
    const hasTrialOnly = litAll.length > 0 && litAll.every(c => c.isTrial);

    return `
      <div class="space-y-3">
        ${tabsHtml}

        <!-- Step 1: Companion Picker -->
        <div class="p-2.5 rounded-2xl bg-[#FFFDF9] border-2 border-[#F0D6DF] space-y-2 shadow-2xs">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-black text-[#7A1F42]">1️⃣ 挑選今天同行的小夥伴</span>
            <span class="text-[11px] font-black text-[#A04568]">已選：${escapeHtmlSafe(getBuddy().name)}</span>
          </div>
          <div class="flex items-center gap-2 overflow-x-auto pb-1" style="scrollbar-width:thin;">
            ${companions.map(b => {
              const on = b.id === selectedBuddyId;
              return `
                <button type="button" data-sbk-buddy="${escapeHtmlSafe(b.id)}" class="sbk-buddy-btn sanrio-btn shrink-0 px-2 py-1.5 rounded-2xl border-2 flex flex-col items-center gap-1 min-w-[66px] transition-all ${on ? `bg-[#FFF1F6] ${b.ring} ring-2 ring-pink-200 shadow-2xs` : "bg-white border-stone-200 opacity-80 hover:opacity-100"}">
                  <div class="w-10 h-10 rounded-full bg-white border border-pink-100 overflow-hidden flex items-center justify-center p-0.5">
                    <img src="${escapeHtmlSafe(b.img)}" alt="${escapeHtmlSafe(b.name)}" decoding="sync" class="w-full h-full object-contain" />
                  </div>
                  <span class="text-[11px] font-black ${on ? "text-[#7A1F42]" : "text-stone-600"} whitespace-nowrap max-w-[68px] truncate">${escapeHtmlSafe(b.name)}</span>
                </button>`;
            }).join("")}
          </div>
        </div>

        <!-- Step 2: Pick 1~3 Lit Cards Across 6 Volumes -->
        <div class="space-y-2">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <span class="text-xs font-black text-[#58266E]">2️⃣ 挑 1～3 張已點亮圖鑑（已亮 ${litAll.length} 張）</span>
            <button id="btn-sbk-random" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-[#FFF0C8] hover:bg-[#FFE3A3] border border-[#E5B05A] text-[#7A4A0A] text-[11px] font-black inline-flex items-center gap-1 whitespace-nowrap">
              ${_libWc("🎲", "w-3.5 h-3.5 object-contain")}<span>幫我隨機挑 3 張</span>
            </button>
          </div>

          ${hasTrialOnly ? `<div class="px-3 py-1.5 rounded-xl bg-[#FFF8E6] border border-[#E8CE96] text-[11px] font-bold text-[#7A4A0A]">✨ 新手體驗：先借你 3 張人氣體驗卡玩玩看！去翻閱 6 冊圖鑑蓋章，就能解鎖更多故事主角喔！</div>` : ""}

          ${pickerToast ? `<div class="px-3 py-1.5 rounded-xl bg-[#FFF1F5] border border-[#EAB8CB] text-xs font-black text-[#8F2652] text-center">${escapeHtmlSafe(pickerToast)}</div>` : ""}

          <!-- 6-Volume Filter Chips -->
          <div class="flex items-center gap-1.5 overflow-x-auto pb-1" style="scrollbar-width:thin;">
            <button type="button" data-sbk-vol="all" class="sbk-vol-btn shrink-0 px-2.5 py-1 rounded-full text-[11px] font-black border ${volFilter === "all" ? "bg-[#EAE0FA] border-[#B99BE2] text-[#4C2A78]" : "bg-white border-stone-200 text-stone-600"}">全部 (${litAll.length})</button>
            ${vols.map(v => {
              const cnt = allCards.filter(c => c.volKey === v.key && c.lit).length;
              return `
                <button type="button" data-sbk-vol="${v.key}" class="sbk-vol-btn shrink-0 px-2.5 py-1 rounded-full text-[11px] font-black border inline-flex items-center gap-1 ${volFilter === v.key ? "bg-[#FAD9E6] border-[#DF8EAA] text-[#6E1F3F]" : "bg-white border-stone-200 text-stone-600"}">
                  <img src="${escapeHtmlSafe(v.miniImg)}" alt="" decoding="sync" class="w-3.5 h-3.5 object-contain" />
                  <span>${escapeHtmlSafe(v.title)} (${cnt})</span>
                </button>`;
            }).join("")}
          </div>

          <!-- Cards Grid -->
          <div class="grid grid-cols-3 gap-2">
            ${sortedCards.slice(0, 60).map(c => {
              const selIdx = selectedCardIds.indexOf(c.id);
              const isSel = selIdx >= 0;
              if (!c.lit) {
                return `
                  <button type="button" data-sbk-locked="${escapeHtmlSafe(c.volTitle)}" class="sbk-locked-card relative p-1.5 rounded-2xl bg-stone-100/85 border border-stone-200 flex flex-col items-center gap-1 opacity-65">
                    <span class="absolute top-1.5 right-1.5">${_libWc("🔒", "w-3.5 h-3.5 object-contain")}</span>
                    <div class="w-full aspect-square rounded-xl bg-white/70 flex items-center justify-center p-1 overflow-hidden">
                      <img src="${escapeHtmlSafe(c.image)}" alt="尚未點亮" loading="lazy" class="w-full h-full object-contain grayscale opacity-35" />
                    </div>
                    <div class="text-[11px] font-black text-stone-400 truncate w-full text-center">未點亮</div>
                  </button>`;
              }
              const dimmed = !isSel && selectedCardIds.length >= 3;
              return `
                <button type="button" data-sbk-card="${escapeHtmlSafe(c.id)}" class="sbk-card-btn sanrio-btn relative p-1.5 rounded-2xl bg-[#FFFDF7] border-2 ${isSel ? "border-[#D879A3] ring-2 ring-pink-200 shadow-xs" : "border-[#EAD8B8] hover:border-[#DF99B6]"} ${dimmed ? "opacity-55" : ""} flex flex-col items-center gap-1 transition">
                  ${isSel ? `<span class="absolute top-1 right-1 z-10 w-5 h-5 rounded-full bg-[#D6F0E4] border border-[#7BC2A4] text-[#1E5D46] text-[11px] font-black flex items-center justify-center shadow-2xs">${selIdx + 1}</span>` : ""}
                  ${c.isTrial ? `<span class="absolute top-1 left-1 z-10 px-1.5 py-0.5 rounded-full bg-[#FFF0C8] border border-[#E5B05A] text-[#7A4A0A] text-[9px] font-black leading-none">體驗</span>` : ""}
                  <div class="w-full aspect-square rounded-xl bg-[#FFFDF7] flex items-center justify-center p-1 overflow-hidden">
                    <img src="${escapeHtmlSafe(c.image)}" alt="${escapeHtmlSafe(c.zh)}" loading="lazy" class="w-full h-full object-contain" />
                  </div>
                  <div class="text-[11.5px] font-black text-stone-800 truncate w-full text-center leading-tight">${escapeHtmlSafe(c.zh)}</div>
                  <div class="text-[9.5px] font-bold text-[#8A623C] truncate w-full text-center leading-none">${escapeHtmlSafe(c.volTitle)}</div>
                </button>`;
            }).join("")}
          </div>
          ${sortedCards.length > 60 ? `<div class="text-center text-[11px] font-bold text-stone-400">切換上方冊別標籤可瀏覽更多圖鑑喔！</div>` : ""}
        </div>

        <!-- Sticky Bottom 3-Slot Bookmark Tray -->
        <div class="sticky bottom-0 z-20 -mx-3 sm:-mx-5 -mb-3 sm:-mb-5 mt-3 px-3 sm:px-5 py-2.5 bg-[#F8EFE2] border-t-2 border-[#DFB98C] shadow-[0_-4px_14px_rgba(110,70,30,0.12)]" style="padding-bottom: max(10px, env(safe-area-inset-bottom));">
          <div class="max-w-2xl mx-auto flex items-center justify-between gap-2">
            <div class="flex items-center gap-1.5 shrink-0">
              ${[0, 1, 2].map(i => {
                const c = pickedObjs[i];
                if (c) {
                  return `
                    <button type="button" data-sbk-rm="${escapeHtmlSafe(c.id)}" class="sbk-rm-btn relative w-12 h-12 rounded-xl bg-[#FFFDF7] border-2 border-[#DF8EAA] p-1 flex items-center justify-center shadow-2xs" title="點擊移除 ${escapeHtmlSafe(c.zh)}">
                      <img src="${escapeHtmlSafe(c.image)}" alt="${escapeHtmlSafe(c.zh)}" decoding="sync" class="w-full h-full object-contain" />
                      <span class="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#FCE1E6] border border-[#E593A5] text-[#9B2C42] text-[10px] font-black flex items-center justify-center leading-none">×</span>
                    </button>`;
                }
                return `<div class="w-12 h-12 rounded-xl bg-[#FFFDF9] border-2 border-dashed border-[#C79B6B] flex items-center justify-center text-[11px] font-black text-[#A77747]">${i + 1}</div>`;
              }).join("")}
            </div>
            <button id="btn-sbk-create" type="button" ${pickedObjs.length === 0 ? "disabled" : ""} class="sanrio-btn flex-1 py-2.5 px-3 rounded-2xl font-black text-xs sm:text-sm transition ${pickedObjs.length > 0 ? "bg-gradient-to-r from-[#FAD9E6] to-[#FFE8C8] hover:from-[#F6C4D8] hover:to-[#FCDCA8] border-2 border-[#DF8EAA] text-[#6E1F3F] shadow-xs" : "bg-[#EFE6D8] border border-[#D8C3A6] text-[#9B8163] cursor-not-allowed"}">
              ${pickedObjs.length > 0 ? `✨ 編出 3 頁繪本！(${pickedObjs.length}/3)` : "先挑 1～3 張圖鑑"}
            </button>
          </div>
        </div>
      </div>`;
  };

  const renderGeneratingHtml = () => {
    const buddy = getBuddy();
    const pickedCards = selectedCardIds.map(id => cardById[id]).filter(Boolean);
    const names = pickedCards.map(c => `「${c.zh}」`).join("、");
    return `
      <div class="min-h-[72dvh] flex flex-col items-center justify-center text-center p-4 space-y-4">
        ${_libStoryRenderFanHtml(pickedCards, "lg")}
        <div class="flex items-center justify-center gap-2">
          <div class="w-12 h-12 rounded-full bg-white border-2 border-[#E5A7BE] p-0.5 overflow-hidden shadow-sm animate-bounce">
            <img src="${escapeHtmlSafe(buddy.img)}" alt="${escapeHtmlSafe(buddy.name)}" decoding="sync" class="w-full h-full object-contain" />
          </div>
          <div class="px-3.5 py-2 rounded-2xl bg-white border-2 border-[#D4C3F0] text-xs sm:text-sm font-black text-[#4A2E7A] shadow-2xs">
            ${escapeHtmlSafe(buddy.name)}正在努力寫繪本故事喔…
          </div>
        </div>
        <div class="text-xs font-bold text-stone-500 max-w-xs leading-relaxed">
          把 ${escapeHtmlSafe(names)} 串成一本 3 頁專屬迷你繪本！
        </div>
        <button id="btn-sbk-cancel-gen" type="button" class="sanrio-btn px-4 py-1.5 rounded-full bg-white border border-stone-300 text-stone-600 text-xs font-black">先回選材頁</button>
      </div>`;
  };

  const renderReaderHtml = () => {
    if (!currentBook) return renderPickerHtml();
    const bk = currentBook;
    const shelf = _libStoryLoadShelf();
    const isSaved = shelf.some(x => x.id === bk.id);
    const dots = [0, 1, 2, 3].map(di => {
      const act = di === pageIdx;
      return `<button type="button" data-sbk-goto="${di}" aria-label="${di === 0 ? "封面" : `第 ${di} 頁`}" class="sbk-dot-btn h-2.5 rounded-full transition-all ${act ? "w-6 bg-[#DF8EAA]" : "w-2.5 bg-[#EBD3DE] hover:bg-[#E2B5C7]"}"></button>`;
    }).join("");

    // Page 0: 3-Card Fan Cover
    if (pageIdx === 0) {
      return `
        <div id="sbk-reader-shell" class="min-h-[78dvh] flex flex-col justify-between gap-3 py-1">
          <div class="flex items-center justify-between gap-2">
            <button id="btn-sbk-back-picker" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-white border border-pink-200 text-[#7A1F42] text-xs font-black whitespace-nowrap">← 換圖鑑／書架</button>
            <div class="flex items-center gap-1.5">${dots}</div>
            <span class="px-2 py-0.5 rounded-full bg-[#FFF0C8] border border-[#E5B05A] text-[#7A4A0A] text-[10.5px] font-black whitespace-nowrap">${bk.isOfflineStory ? "溫馨故事版" : "專屬繪本"}</span>
          </div>

          ${bk.noteToast ? `<div class="px-3 py-1.5 rounded-xl bg-[#FFF8E6] border border-[#E8CE96] text-[11px] font-bold text-[#7A4A0A] text-center">${escapeHtmlSafe(bk.noteToast)}</div>` : ""}

          <!-- Hardcover Storybook Cover -->
          <div class="flex-1 rounded-3xl border-[3px] border-[#E8C594] bg-gradient-to-b from-[#FFFDF7] via-[#FFF6FA] to-[#FFF9EC] p-4 shadow-md flex flex-col items-center justify-center text-center space-y-3 relative overflow-hidden">
            <div class="px-3 py-0.5 rounded-full bg-white/95 border border-[#EED3B1] text-[11px] font-black text-[#8A5A2B]">✨ 星光圖書館・迷你繪本</div>
            ${_libStoryRenderFanHtml(bk.cards, "lg")}
            <div class="space-y-1.5 pt-1">
              <div class="text-xl sm:text-2xl font-black text-[#6E1F3F] leading-snug px-2">《${escapeHtmlSafe(bk.title)}》</div>
              <div class="inline-flex items-center justify-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#F0D2DC] shadow-2xs">
                ${bk.buddy && bk.buddy.img ? `<img src="${escapeHtmlSafe(bk.buddy.img)}" alt="" decoding="sync" class="w-5 h-5 rounded-full object-contain bg-white" />` : ""}
                <span class="text-xs font-black text-[#7D2B4C]">作者：小主人 × ${escapeHtmlSafe((bk.buddy && bk.buddy.name) || "布丁狗")}</span>
                <span class="text-[11px] font-bold text-stone-400">・${escapeHtmlSafe(bk.date || "")}</span>
              </div>
            </div>
            <button id="btn-sbk-say-cover" type="button" class="sanrio-btn px-3.5 py-1.5 rounded-full bg-[#FFF0C8] hover:bg-[#FFE3A3] border border-[#E5B05A] text-[#7A4A0A] text-xs font-black inline-flex items-center gap-1">
              ${_libWc("🔊", "w-4 h-4 object-contain")}<span>唸書名</span>
            </button>
          </div>

          <button id="btn-sbk-next" type="button" class="sanrio-btn w-full py-3 rounded-2xl bg-gradient-to-r from-[#FAD9E6] to-[#FFE8C8] hover:from-[#F6C4D8] hover:to-[#FCDCA8] border-2 border-[#DF8EAA] text-[#6E1F3F] text-sm sm:text-base font-black shadow-xs flex items-center justify-center gap-1.5">
            ${_libWc("📖", "w-5 h-5 object-contain")}<span>翻開第 1 頁 ➜</span>
          </button>
        </div>`;
    }

    // Pages 1..3: Full-Screen Top-Image / Bottom-Text Picture Book Page
    const pi = pageIdx - 1;
    const pg = bk.pages[pi] || bk.pages[0];
    const card = (bk.cards && bk.cards[pi]) || (bk.cards && bk.cards[0]) || { zh: "", image: "" };
    const isLast = pageIdx === 3;

    return `
      <div id="sbk-reader-shell" class="min-h-[78dvh] flex flex-col justify-between gap-2.5 py-0.5">
        <!-- Top Slim Progress Row -->
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-1.5 shrink-0">${dots}</div>
          <div class="text-xs font-black text-[#6E1F3F] truncate flex-1 text-right">《${escapeHtmlSafe(bk.title)}》</div>
        </div>

        <!-- TOP HALF: 1:1 Watercolor Picture Book Illustration Frame -->
        <div class="relative w-full h-[35dvh] min-h-[195px] max-h-[290px] rounded-3xl border-[3px] border-[#EED3B1] bg-[#FFFDF7] shadow-sm overflow-hidden flex items-center justify-center p-3 select-none">
          <span class="absolute top-2.5 left-2.5 z-10 px-2.5 py-0.5 rounded-full bg-[#FFF0C8] border border-[#E5B05A] text-[#7A4A0A] text-[11px] font-black shadow-2xs">第 ${pageIdx} 頁・${escapeHtmlSafe(pg.stageTag || "")}</span>
          ${(isLast && bk.stamped) ? `
            <span class="absolute top-2.5 right-2.5 z-20 px-2.5 py-1 rounded-full border-2 border-[#D96B84] bg-[#FFF5F7] text-[#A22B48] text-[11px] font-black shadow-xs" style="transform:rotate(-7deg);">✦ 故事完成</span>
          ` : ""}
          <img src="${escapeHtmlSafe(card.image || "")}" alt="${escapeHtmlSafe(card.zh || "")}" decoding="sync" class="max-w-full max-h-full object-contain" />
          <span class="absolute bottom-2.5 left-2.5 z-10 px-2.5 py-0.5 rounded-full bg-white border border-[#E8CE96] text-[#5C3A1E] text-[11px] font-black shadow-2xs">${escapeHtmlSafe(card.zh || "")}</span>
          <div class="absolute bottom-2 right-2 z-10 flex items-center gap-1.5 max-w-[62%]">
            ${pg.buddyBubble ? `<span class="px-2.5 py-1 rounded-2xl bg-white border-2 border-[#EAB8CB] text-[#7A1F42] text-[11px] font-black shadow-xs leading-tight">${escapeHtmlSafe(pg.buddyBubble)}</span>` : ""}
            ${bk.buddy && bk.buddy.img ? `<div class="w-10 h-10 rounded-full bg-white border-2 border-[#E5A7BE] p-0.5 overflow-hidden shadow-sm shrink-0"><img src="${escapeHtmlSafe(bk.buddy.img)}" alt="${escapeHtmlSafe(bk.buddy.name)}" decoding="sync" class="w-full h-full object-contain" /></div>` : ""}
          </div>
        </div>

        <!-- BOTTOM HALF: Large Storybook Prose Card (Supports A+ Local Font Scaling) -->
        <div class="flex-1 rounded-3xl border-2 border-[#F0D2DC] bg-[#FFFDF9] p-3.5 shadow-xs flex flex-col justify-between gap-2.5 overflow-y-auto" style="overscroll-behavior:contain;">
          <div class="space-y-2.5">
            <p class="dex-detail-prose text-[16px] sm:text-lg font-bold text-[#3F2A1D] leading-[1.8] tracking-wide">${escapeHtmlSafe(pg.text || "")}</p>
            ${(isLast && pg.enLine) ? `
              <div class="p-2.5 rounded-2xl bg-[#EFF8FF] border border-[#B6DDF0] flex items-center justify-between gap-2">
                <div class="min-w-0 flex-1">
                  <div class="text-[13.5px] sm:text-sm font-black text-[#1A5478] break-words">${escapeHtmlSafe(pg.enLine)}</div>
                  ${pg.enZh ? `<div class="text-[11px] font-bold text-stone-500 mt-0.5">${escapeHtmlSafe(pg.enZh)}</div>` : ""}
                </div>
                <div class="flex items-center gap-1 shrink-0">
                  <button id="btn-sbk-say-en" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-[#D7EFFA] hover:bg-[#C2E5F7] border border-[#7DBBE0] text-[#1A5478] text-xs font-black inline-flex items-center gap-0.5">${_libWc("🔊", "w-3.5 h-3.5 object-contain")}<span>唸</span></button>
                  <button id="btn-sbk-say-en-slow" type="button" class="sanrio-btn px-2 py-1 rounded-full bg-[#FFF0C8] hover:bg-[#FFE3A3] border border-[#E5B05A] text-[#7A4A0A] text-xs font-black inline-flex items-center gap-0.5">${_libWc("🐢", "w-3.5 h-3.5 object-contain")}<span>慢</span></button>
                </div>
              </div>
            ` : ""}
          </div>

          <div class="flex items-center justify-between gap-2 pt-1 border-t border-[#F6E4EC]">
            <span class="text-[11px] font-bold text-stone-400">左右滑動也能翻頁喔</span>
            <button id="btn-sbk-say-page" type="button" class="sanrio-btn px-3 py-1.5 rounded-full bg-[#FFF0C8] hover:bg-[#FFE3A3] border border-[#E5B05A] text-[#7A4A0A] text-xs font-black inline-flex items-center gap-1 whitespace-nowrap">
              ${_libWc("🔊", "w-4 h-4 object-contain")}<span>唸這一頁</span>
            </button>
          </div>

          ${(isLast && bk.stamped) ? `
            <div class="p-2.5 rounded-2xl bg-[#FFF6FA] border-2 border-[#EAB8CB] space-y-2">
              <div class="text-xs font-black text-[#7A1F42] text-center">✨ 今天的專屬迷你繪本完成囉！</div>
              <div class="grid grid-cols-2 gap-2">
                <button id="btn-sbk-save-shelf" type="button" class="sanrio-btn py-2 px-2 rounded-xl border-2 text-xs font-black inline-flex items-center justify-center gap-1 ${isSaved ? "bg-[#D6F0E4] border-[#7BC2A4] text-[#1E5D46]" : "bg-[#EAE0FA] hover:bg-[#DDD0F7] border-[#B99BE2] text-[#4C2A78]"}">
                  ${_libWc("📚", "w-4 h-4 object-contain")}<span>${isSaved ? `已珍藏 (${shelf.length}/${LIB_STORY_SHELF_MAX})` : `收進小書架 (${shelf.length}/${LIB_STORY_SHELF_MAX})`}</span>
                </button>
                <button id="btn-sbk-make-another" type="button" class="sanrio-btn py-2 px-2 rounded-xl bg-white hover:bg-[#FFF5F8] border-2 border-[#EAB8CB] text-[#7A1F42] text-xs font-black inline-flex items-center justify-center gap-1">
                  ${_libWc("🔄", "w-4 h-4 object-contain")}<span>再編一本</span>
                </button>
              </div>
            </div>
          ` : ""}
        </div>

        <!-- Fixed Bottom Page-Turn Bar -->
        <div class="grid grid-cols-3 items-center gap-2 pt-0.5">
          <button id="btn-sbk-prev" type="button" class="sanrio-btn py-2.5 px-2 rounded-2xl bg-white hover:bg-[#FFF5F8] border-2 border-[#F0D2DC] text-[#7A1F42] text-xs sm:text-sm font-black whitespace-nowrap">◀ ${pageIdx === 1 ? "封面" : "上一頁"}</button>
          <div class="text-center text-xs sm:text-sm font-black text-[#7A4A0A] tabular-nums">${pageIdx} / 3</div>
          ${!isLast ? `
            <button id="btn-sbk-next" type="button" class="sanrio-btn py-2.5 px-2 rounded-2xl bg-gradient-to-r from-[#FAD9E6] to-[#FFE8C8] hover:from-[#F6C4D8] hover:to-[#FCDCA8] border-2 border-[#DF8EAA] text-[#6E1F3F] text-xs sm:text-sm font-black whitespace-nowrap">下一頁 ▶</button>
          ` : (!bk.stamped ? `
            <button id="btn-sbk-stamp" type="button" class="sanrio-btn py-2.5 px-2 rounded-2xl bg-gradient-to-r from-[#FFF0C8] to-[#FAD9E6] hover:from-[#FFE3A3] hover:to-[#F6C4D8] border-2 border-[#E5B05A] text-[#6E1F3F] text-xs sm:text-sm font-black whitespace-nowrap">✨ 蓋完成章</button>
          ` : `
            <button id="btn-sbk-open-shelf-after" type="button" class="sanrio-btn py-2.5 px-2 rounded-2xl bg-[#EAE0FA] hover:bg-[#DDD0F7] border-2 border-[#B99BE2] text-[#4C2A78] text-xs sm:text-sm font-black whitespace-nowrap">📚 回小書架</button>
          `)}
        </div>
      </div>`;
  };

  const renderRoot = () => {
    const root = document.getElementById("lib-storybook-root");
    if (!root) return;
    let html = "";
    if (view === "generating") html = renderGeneratingHtml();
    else if (view === "reader") html = renderReaderHtml();
    else html = renderPickerHtml();
    root.innerHTML = wcHtml(html);

    // Picker bindings
    root.querySelectorAll(".sbk-tab-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        SFX.click();
        pickerTab = btn.getAttribute("data-sbk-tab") || "create";
        armedDeleteId = "";
        pickerToast = "";
        renderRoot();
      });
    });
    const gotoCreate = document.getElementById("btn-sbk-goto-create");
    if (gotoCreate) gotoCreate.addEventListener("click", () => { SFX.click(); pickerTab = "create"; renderRoot(); });

    root.querySelectorAll(".sbk-buddy-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        SFX.click();
        selectedBuddyId = btn.getAttribute("data-sbk-buddy") || selectedBuddyId;
        renderRoot();
      });
    });
    root.querySelectorAll(".sbk-vol-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        SFX.click();
        volFilter = btn.getAttribute("data-sbk-vol") || "all";
        renderRoot();
      });
    });
    root.querySelectorAll(".sbk-card-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const cid = btn.getAttribute("data-sbk-card");
        if (!cid) return;
        const pos = selectedCardIds.indexOf(cid);
        if (pos >= 0) {
          SFX.click();
          selectedCardIds.splice(pos, 1);
          pickerToast = "";
        } else if (selectedCardIds.length >= 3) {
          SFX.click();
          pickerToast = "已經挑滿 3 張囉！點下面托盤的「×」可以換別張～";
        } else {
          SFX.click();
          selectedCardIds.push(cid);
          pickerToast = "";
        }
        renderRoot();
      });
    });
    root.querySelectorAll(".sbk-locked-card").forEach(btn => {
      btn.addEventListener("click", () => {
        SFX.click();
        const vt = btn.getAttribute("data-sbk-locked") || "圖鑑";
        pickerToast = `先去「${vt}」翻開這張圖鑑蓋章點亮，就能把牠編進繪本裡喔！`;
        renderRoot();
      });
    });
    root.querySelectorAll(".sbk-rm-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        SFX.click();
        const cid = btn.getAttribute("data-sbk-rm");
        selectedCardIds = selectedCardIds.filter(x => x !== cid);
        pickerToast = "";
        renderRoot();
      });
    });
    const rndBtn = document.getElementById("btn-sbk-random");
    if (rndBtn) rndBtn.addEventListener("click", () => {
      SFX.click();
      const litPool = allCards.filter(c => c.lit);
      if (!litPool.length) return;
      const shuffled = litPool.slice().sort(() => Math.random() - 0.5);
      // Prefer picking from distinct volumes when possible for fun crossover stories!
      const picked = [];
      const usedVols = new Set();
      shuffled.forEach(c => {
        if (picked.length < 3 && !usedVols.has(c.volKey)) {
          picked.push(c);
          usedVols.add(c.volKey);
        }
      });
      shuffled.forEach(c => {
        if (picked.length < 3 && !picked.some(x => x.id === c.id)) picked.push(c);
      });
      selectedCardIds = picked.map(c => c.id);
      pickerToast = `✨ 幫你挑好 ${picked.map(c => `「${c.zh}」`).join("＋")} 囉！`;
      renderRoot();
    });
    const createBtn = document.getElementById("btn-sbk-create");
    if (createBtn) createBtn.addEventListener("click", () => {
      SFX.click();
      startGenerateStorybook(false);
    });

    // Bookshelf open & two-step delete
    root.querySelectorAll(".sbk-open-saved").forEach(btn => {
      btn.addEventListener("click", () => {
        const bid = btn.getAttribute("data-sbk-open-saved");
        const found = _libStoryLoadShelf().find(x => x.id === bid);
        if (!found) return;
        SFX.click();
        currentBook = Object.assign({}, found, { stamped: true, noteToast: "" });
        pageIdx = 0;
        view = "reader";
        renderRoot();
      });
    });
    root.querySelectorAll(".sbk-del-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const bid = btn.getAttribute("data-sbk-del");
        if (!bid) return;
        SFX.click();
        if (armedDeleteId !== bid) {
          armedDeleteId = bid;
          renderRoot();
          return;
        }
        const nextList = _libStoryLoadShelf().filter(x => x.id !== bid);
        _libStorySaveShelf(nextList);
        armedDeleteId = "";
        renderRoot();
      });
    });

    // Generating cancel
    const cancelGen = document.getElementById("btn-sbk-cancel-gen");
    if (cancelGen) cancelGen.addEventListener("click", () => {
      SFX.click();
      genSeq += 1;
      view = "picker";
      renderRoot();
    });

    // Reader bindings
    const backPicker = document.getElementById("btn-sbk-back-picker");
    if (backPicker) backPicker.addEventListener("click", () => {
      _libStoryStopSpeech();
      SFX.click();
      view = "picker";
      renderRoot();
    });
    root.querySelectorAll(".sbk-dot-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        _libStoryStopSpeech();
        SFX.click();
        pageIdx = Math.max(0, Math.min(3, Number(btn.getAttribute("data-sbk-goto")) || 0));
        renderRoot();
      });
    });
    const prevBtn = document.getElementById("btn-sbk-prev");
    if (prevBtn) prevBtn.addEventListener("click", () => {
      _libStoryStopSpeech();
      SFX.click();
      if (pageIdx > 0) { pageIdx -= 1; renderRoot(); }
    });
    const nextBtn = document.getElementById("btn-sbk-next");
    if (nextBtn) nextBtn.addEventListener("click", () => {
      _libStoryStopSpeech();
      SFX.click();
      if (pageIdx < 3) { pageIdx += 1; renderRoot(); }
    });
    const stampBtn = document.getElementById("btn-sbk-stamp");
    if (stampBtn && currentBook) stampBtn.addEventListener("click", () => {
      if (typeof SFX !== "undefined") SFX.win();
      currentBook.stamped = true;
      if (typeof confetti === "function") confetti({ particleCount: 50, spread: 64, origin: { y: 0.55 } });
      renderRoot();
    });
    const saveShelfBtn = document.getElementById("btn-sbk-save-shelf");
    if (saveShelfBtn && currentBook) saveShelfBtn.addEventListener("click", () => {
      SFX.click();
      const shelf = _libStoryLoadShelf();
      if (shelf.some(x => x.id === currentBook.id)) {
        pickerTab = "shelf";
        view = "picker";
        _libStoryStopSpeech();
        renderRoot();
        return;
      }
      const toStore = {
        id: currentBook.id,
        title: currentBook.title,
        date: currentBook.date,
        buddy: currentBook.buddy,
        cards: currentBook.cards,
        pages: currentBook.pages,
        stamped: true,
        isOfflineStory: !!currentBook.isOfflineStory
      };
      shelf.unshift(toStore);
      while (shelf.length > LIB_STORY_SHELF_MAX) shelf.pop();
      _libStorySaveShelf(shelf);
      if (typeof SFX !== "undefined") SFX.win();
      renderRoot();
    });
    const makeAnotherBtn = document.getElementById("btn-sbk-make-another");
    if (makeAnotherBtn) makeAnotherBtn.addEventListener("click", () => {
      _libStoryStopSpeech();
      SFX.click();
      selectedCardIds = [];
      pickerTab = "create";
      pickerToast = "";
      view = "picker";
      renderRoot();
    });
    const openShelfAfter = document.getElementById("btn-sbk-open-shelf-after");
    if (openShelfAfter) openShelfAfter.addEventListener("click", () => {
      _libStoryStopSpeech();
      SFX.click();
      pickerTab = "shelf";
      view = "picker";
      renderRoot();
    });

    // Click-only TTS buttons
    const sayCover = document.getElementById("btn-sbk-say-cover");
    if (sayCover && currentBook) sayCover.addEventListener("click", () => {
      SFX.click();
      if (typeof speakText === "function") speakText(`${currentBook.title}。同行夥伴，${(currentBook.buddy && currentBook.buddy.name) || "布丁狗"}。`, "zh-TW", 0.92);
    });
    const sayPage = document.getElementById("btn-sbk-say-page");
    if (sayPage && currentBook && pageIdx >= 1) sayPage.addEventListener("click", () => {
      SFX.click();
      const pg = currentBook.pages[pageIdx - 1];
      if (pg && pg.text && typeof speakText === "function") speakText(pg.text, "zh-TW", 0.92);
    });
    const sayEn = document.getElementById("btn-sbk-say-en");
    if (sayEn && currentBook && pageIdx === 3) sayEn.addEventListener("click", () => {
      SFX.click();
      const pg = currentBook.pages[2];
      if (pg && pg.enLine && typeof speakText === "function") speakText(pg.enLine, "en-US", 0.90);
    });
    const sayEnSlow = document.getElementById("btn-sbk-say-en-slow");
    if (sayEnSlow && currentBook && pageIdx === 3) sayEnSlow.addEventListener("click", () => {
      SFX.click();
      const pg = currentBook.pages[2];
      if (pg && pg.enLine) {
        if (typeof speakSlow === "function") speakSlow(pg.enLine);
        else if (typeof speakText === "function") speakText(pg.enLine, "en-US", 0.56);
      }
    });

    // Touch swipe page-turn on reader shell
    const shell = document.getElementById("sbk-reader-shell");
    if (shell) {
      let sx = 0, sy = 0;
      shell.addEventListener("touchstart", (ev) => {
        if (ev.touches && ev.touches.length === 1) {
          sx = ev.touches[0].clientX;
          sy = ev.touches[0].clientY;
        }
      }, { passive: true });
      shell.addEventListener("touchend", (ev) => {
        if (!ev.changedTouches || !ev.changedTouches.length) return;
        const dx = ev.changedTouches[0].clientX - sx;
        const dy = ev.changedTouches[0].clientY - sy;
        if (Math.abs(dx) > 58 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          if (dx < 0 && pageIdx < 3) {
            _libStoryStopSpeech();
            SFX.click();
            pageIdx += 1;
            renderRoot();
          } else if (dx > 0 && pageIdx > 0) {
            _libStoryStopSpeech();
            SFX.click();
            pageIdx -= 1;
            renderRoot();
          }
        }
      }, { passive: true });
    }
  };

  renderRoot();
}
