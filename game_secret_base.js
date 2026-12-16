// ============================================================
// game_secret_base.js — v6.49.1
// 1) Shared 4-column Nameplate Icon Picker Modal (Classic + Owned Pets)
// 2) Standalone Full-Bleed 4:3 Secret Base (萌寵秘密基地, 3 Unlockable Destinations)
//    - Strict AND Unlock Conditions (4 pets / Lv.8+6 pets / Lv.15+8 pets)
//    - Free Wandering Buddies (6~11 scaled heroes & pets)
//    - Top-Center Theatre Bubble, Smooth Walk-In Race w/ Solid Inward Bubbles,
//      Looping Oval Word-Chain Train (2.5s relay), & Scheme-A Cloud-Poof Hide-and-Seek
// ============================================================

const NAMEPLATE_CLASSIC_ICONS = [
  { token: "🏠", label: "小屋" },
  { token: "🍰", label: "甜點" },
  { token: "🔭", label: "觀星" },
  { token: "🌸", label: "櫻花" },
  { token: "🏖️", label: "海灘" },
  { token: "🏕️", label: "露營" },
  { token: "🌙", label: "月亮" },
  { token: "⭐", label: "星星" },
  { token: "🍮", label: "布丁" },
  { token: "🎀", label: "緞帶" },
  { token: "🌳", label: "樹洞" },
  { token: "🍓", label: "草莓" }
];

const NAMEPLATE_PET_ICON_MAP = [
  { token: "pet_dog",        petId: "pet_hood_dog",     shortName: "戴帽小汪" },
  { token: "pet_mint",       petId: "pet_mint_hamster", shortName: "薄荷倉鼠" },
  { token: "pet_pink",       petId: "pet_pink_hamster", shortName: "粉紅倉倉" },
  { token: "pet_chinchilla", petId: "pet_chinchilla",   shortName: "小龍貓" },
  { token: "pet_berry",      petId: "pet_berry_cat",    shortName: "草莓小貓" },
  { token: "pet_duck",       petId: "pet_cloud_duck",   shortName: "星光小鴨" },
  { token: "pet_unicorn",    petId: "pet_star_unicorn", shortName: "小獨角獸" },
  { token: "pet_pony",       petId: "pet_lucky_pony",   shortName: "元寶小馬" }
];

const SECRET_BASE_DEFS = [
  {
    id: "base_treehouse",
    defaultIcon: "🌳",
    defaultName: "陽光樹洞基地",
    shortName: "樹洞基地",
    img: "./assets/images/bg_base_treehouse.webp",
    fallbackBg: "linear-gradient(180deg, #E8F5E0 0%, #F7E8C8 55%, #E7C99B 100%)",
    particleType: "sunbeam",
    unlockText: "寵物收集滿 4 隻",
    shortLock: "4 隻寵物",
    themeAccent: "#7A4B1E",
    hideProps: [
      { emoji: "🧺", label: "編織小籃子", bg: "from-[#FFF6E5] to-[#F7E0B5] border-[#D8A866]" },
      { emoji: "🪴", label: "蓬鬆小盆栽", bg: "from-[#EEF9EC] to-[#D1EDD0] border-[#82BE86]" },
      { emoji: "🎁", label: "秘密木頭箱", bg: "from-[#FFF1E6] to-[#F7D5BA] border-[#D4976C]" }
    ]
  },
  {
    id: "base_garden",
    defaultIcon: "🍓",
    defaultName: "草莓花園帳篷",
    shortName: "草莓花園",
    img: "./assets/images/bg_base_garden.webp",
    fallbackBg: "linear-gradient(180deg, #E4F5FC 0%, #FBEBF0 48%, #CBE5B5 100%)",
    particleType: "petals",
    unlockText: "星光友誼達 Lv.8 且寵物滿 6 隻",
    shortLock: "友誼Lv.8＋6寵",
    themeAccent: "#9E2A4F",
    hideProps: [
      { emoji: "🌿", label: "草莓小草叢", bg: "from-[#EEF9E8] to-[#CBEAC0] border-[#7DBE74]" },
      { emoji: "🧺", label: "野餐小提籃", bg: "from-[#FFF5EB] to-[#F8DFC2] border-[#DDA874]" },
      { emoji: "💐", label: "香香大花叢", bg: "from-[#FFF0F6] to-[#FAD4E6] border-[#E498B8]" }
    ]
  },
  {
    id: "base_cloud",
    defaultIcon: "🌈",
    defaultName: "雲端彩虹浮島",
    shortName: "雲端浮島",
    img: "./assets/images/bg_base_cloud.webp",
    fallbackBg: "linear-gradient(180deg, #D5EEFF 0%, #FBE7F3 48%, #F6E6CE 100%)",
    particleType: "starlight",
    unlockText: "星光友誼達 Lv.15 且寵物滿 8 隻",
    shortLock: "友誼Lv.15＋8寵",
    themeAccent: "#2A5488",
    hideProps: [
      { emoji: "☁️", label: "蓬蓬棉花雲", bg: "from-[#FFFFFF] to-[#E6F4FF] border-[#9EC8EE]" },
      { emoji: "⭐", label: "星星大抱枕", bg: "from-[#FFFBE6] to-[#FDEBB2] border-[#E4BF64]" },
      { emoji: "🎀", label: "雲朵禮物盒", bg: "from-[#FFF0F7] to-[#F9D6EA] border-[#E29AC2]" }
    ]
  }
];

function _sbEsc(s) {
  if (typeof escapeHtmlSafe === "function") return escapeHtmlSafe(s);
  return String(s || "").replace(/[&<>"']/g, m => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[m]));
}

function _sbWc(text, cls = "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0") {
  if (typeof renderWatercolorTextHtml === "function") return renderWatercolorTextHtml(text, cls);
  return _sbEsc(text);
}

function _sbIcon(token, cls = "w-5 h-5 inline-block object-contain shrink-0") {
  if (typeof renderStickerIconHtml === "function") return renderStickerIconHtml(token, cls);
  return `<span>${_sbEsc(token)}</span>`;
}

// ---------- Shared 4-Column Nameplate Icon Picker Modal ----------
function openNameplateIconPickerModal(opts = {}) {
  const currentIcon = opts.currentIcon || "🏠";
  const previewText = (opts.previewText || "").trim() || opts.fallbackName || "秘密基地";
  const titleText = opts.title || "選擇門牌圖樣";
  const onSelect = typeof opts.onSelect === "function" ? opts.onSelect : () => {};

  const existing = document.getElementById("nameplate-icon-picker-overlay");
  if (existing) existing.remove();

  const ownedMap = (state && state.ownedMiniPets) || {};
  const ownedPets = NAMEPLATE_PET_ICON_MAP.filter(p => (ownedMap[p.petId] || 0) > 0);
  const totalPetsCount = NAMEPLATE_PET_ICON_MAP.length;
  let picked = currentIcon;

  const renderTile = (token, label, active) => `
    <button type="button" data-np-token="${_sbEsc(token)}" class="np-icon-tile flex flex-col items-center justify-center gap-1 p-2 rounded-2xl border-2 transition-all active:scale-95 ${active ? "bg-[#FCE5F0] border-[#E07AA2] shadow-sm ring-2 ring-pink-200/80" : "bg-white border-pink-100 hover:border-pink-300 hover:bg-pink-50/40"}">
      <div class="w-12 h-12 flex items-center justify-center rounded-xl bg-white/90 border border-pink-100/80">
        ${_sbIcon(token, "w-10 h-10 object-contain")}
      </div>
      <span class="text-[11px] font-black text-stone-700 truncate max-w-full leading-tight">${_sbEsc(label)}</span>
    </button>
  `;

  const overlay = document.createElement("div");
  overlay.id = "nameplate-icon-picker-overlay";
  overlay.className = "fixed inset-0 z-[140] bg-stone-900/45 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4";
  overlay.innerHTML = `
    <div class="w-full max-w-md max-h-[86vh] bg-[#FFFDF9] rounded-3xl border-2 border-pink-300 shadow-2xl flex flex-col overflow-hidden">
      <div class="px-4 py-3 bg-gradient-to-r from-[#FFF0F6] via-[#FFF7EA] to-[#EEF7FF] border-b border-pink-200 flex items-center justify-between gap-2 shrink-0">
        <div class="text-sm sm:text-base font-black text-pink-800 inline-flex items-center gap-1.5">
          ${_sbIcon("✏️", "w-5 h-5 object-contain shrink-0")}<span>${_sbEsc(titleText)}</span>
        </div>
        <button id="btn-np-picker-close" type="button" class="w-8 h-8 rounded-full bg-white border border-pink-200 text-stone-500 hover:text-pink-600 font-black">✕</button>
      </div>
      <div class="px-4 py-2.5 bg-amber-50/70 border-b border-amber-200/70 flex items-center justify-between gap-2 shrink-0">
        <span class="text-[11px] font-black text-amber-800 shrink-0">即時預覽</span>
        <div id="np-live-preview" class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-2xl bg-white border-2 border-pink-300 shadow-2xs min-w-0">
          <span id="np-preview-icon" class="shrink-0">${_sbIcon(picked, "w-8 h-8 object-contain")}</span>
          <span class="text-sm sm:text-base font-black text-pink-900 truncate">${_sbEsc(previewText)}</span>
        </div>
      </div>
      <div class="p-3.5 sm:p-4 overflow-y-auto space-y-4 flex-1">
        <div>
          <div class="text-xs font-black text-pink-800 mb-2 flex items-center gap-1.5">
            ${_sbIcon("🏠", "w-4 h-4 object-contain")}<span>經典門牌</span>
          </div>
          <div class="grid grid-cols-4 gap-2">
            ${NAMEPLATE_CLASSIC_ICONS.map(it => renderTile(it.token, it.label, picked === it.token)).join("")}
          </div>
        </div>
        <div>
          <div class="flex items-center justify-between gap-2 mb-2">
            <div class="text-xs font-black text-amber-900 flex items-center gap-1.5">
              ${_sbIcon("🐾", "w-4 h-4 object-contain")}<span>我的小屋寵物</span>
            </div>
            <span class="text-[10.5px] font-bold text-stone-500">已收集 ${ownedPets.length}/${totalPetsCount}</span>
          </div>
          ${ownedPets.length ? `
            <div class="grid grid-cols-4 gap-2">
              ${ownedPets.map(p => renderTile(p.token, p.shortName, picked === p.token)).join("")}
            </div>
          ` : `
            <div class="p-3 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs font-bold text-amber-900 text-center">
              孵出小屋寵物後，就能把牠們的可愛大頭放上門牌囉！
            </div>
          `}
        </div>
      </div>
      <div class="px-4 py-3 bg-white border-t border-pink-100 flex items-center justify-end gap-2 shrink-0">
        <button id="btn-np-picker-cancel" type="button" class="sanrio-btn px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-black">取消</button>
        <button id="btn-np-picker-confirm" type="button" class="sanrio-btn px-4 py-2 rounded-xl bg-gradient-to-r from-[#FAD9E6] to-[#FCE8C8] hover:from-[#F6C5D9] hover:to-[#FADCA8] border-2 border-[#E298B3] text-[#7A1F42] text-xs sm:text-sm font-black shadow-xs">✓ 選用這個圖樣</button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  const closeOverlay = () => overlay.remove();
  overlay.addEventListener("click", (e) => { if (e.target === overlay) closeOverlay(); });
  overlay.querySelector("#btn-np-picker-close").addEventListener("click", () => { if (typeof SFX !== "undefined") SFX.click(); closeOverlay(); });
  overlay.querySelector("#btn-np-picker-cancel").addEventListener("click", () => { if (typeof SFX !== "undefined") SFX.click(); closeOverlay(); });
  overlay.querySelectorAll(".np-icon-tile").forEach(btn => {
    btn.addEventListener("click", () => {
      if (typeof SFX !== "undefined") SFX.click();
      picked = btn.getAttribute("data-np-token") || "🏠";
      overlay.querySelectorAll(".np-icon-tile").forEach(b => {
        const on = b === btn;
        b.className = `np-icon-tile flex flex-col items-center justify-center gap-1 p-2 rounded-2xl border-2 transition-all active:scale-95 ${on ? "bg-[#FCE5F0] border-[#E07AA2] shadow-sm ring-2 ring-pink-200/80" : "bg-white border-pink-100 hover:border-pink-300 hover:bg-pink-50/40"}`;
      });
      const pv = overlay.querySelector("#np-preview-icon");
      if (pv) pv.innerHTML = _sbIcon(picked, "w-8 h-8 object-contain");
    });
  });
  overlay.querySelector("#btn-np-picker-confirm").addEventListener("click", () => {
    if (typeof SFX !== "undefined") SFX.win();
    closeOverlay();
    onSelect(picked);
  });
}

// ---------- Secret Base State & Strict AND Progression ----------
function ensureSecretBaseState() {
  if (!state || typeof state !== "object") return { activeBaseId: "base_treehouse", bases: {} };
  if (!state.secretBases || typeof state.secretBases !== "object") {
    state.secretBases = { activeBaseId: "base_treehouse", bases: {} };
  }
  if (!state.secretBases.bases || typeof state.secretBases.bases !== "object") {
    state.secretBases.bases = {};
  }
  SECRET_BASE_DEFS.forEach(def => {
    if (!state.secretBases.bases[def.id] || typeof state.secretBases.bases[def.id] !== "object") {
      state.secretBases.bases[def.id] = { name: "", icon: "", placedFurniture: [], furniturePos: {} };
    }
    const b = state.secretBases.bases[def.id];
    if (!Array.isArray(b.placedFurniture)) b.placedFurniture = [];
    if (!b.furniturePos || typeof b.furniturePos !== "object") b.furniturePos = {};
  });
  if (!SECRET_BASE_DEFS.some(d => d.id === state.secretBases.activeBaseId)) {
    state.secretBases.activeBaseId = "base_treehouse";
  }
  return state.secretBases;
}

function getSecretBaseProgress() {
  const ownedMap = (state && state.ownedMiniPets) || {};
  const ownedPetCount = Object.keys(ownedMap).filter(k => (ownedMap[k] || 0) > 0).length;
  const bondInfo = (typeof getBondInfo === "function") ? getBondInfo((state && state.bondExp) || 0) : { lv: 1 };
  const bondLv = bondInfo.lv || 1;
  const details = SECRET_BASE_DEFS.map(def => {
    let unlocked = false;
    let progressHint = "";
    if (def.id === "base_treehouse") {
      unlocked = ownedPetCount >= 4;
      progressHint = unlocked ? "已解鎖" : `寵物 ${ownedPetCount}/4`;
    } else if (def.id === "base_garden") {
      unlocked = bondLv >= 8 && ownedPetCount >= 6;
      progressHint = unlocked ? "已解鎖" : `友誼 Lv.${bondLv}/8・寵物 ${ownedPetCount}/6`;
    } else if (def.id === "base_cloud") {
      unlocked = bondLv >= 15 && ownedPetCount >= 8;
      progressHint = unlocked ? "已解鎖" : `友誼 Lv.${bondLv}/15・寵物 ${ownedPetCount}/8`;
    }
    return { def, unlocked, progressHint };
  });
  const unlockedIds = details.filter(d => d.unlocked).map(d => d.def.id);
  return {
    ownedPetCount,
    bondLv,
    details,
    unlockedIds,
    unlockedCount: unlockedIds.length,
    totalCount: SECRET_BASE_DEFS.length
  };
}

function getSecretBaseDisplay(baseId) {
  const sb = ensureSecretBaseState();
  const def = SECRET_BASE_DEFS.find(d => d.id === baseId) || SECRET_BASE_DEFS[0];
  const rec = (sb.bases && sb.bases[def.id]) || {};
  const hasCustom = !!(rec.name && rec.name.trim());
  return {
    def,
    icon: rec.icon || def.defaultIcon,
    name: hasCustom ? rec.name.trim() : def.defaultName,
    isCustom: hasCustom || !!(rec.icon && rec.icon !== def.defaultIcon)
  };
}

function buildSecretBaseBannerHtml() {
  const prog = getSecretBaseProgress();
  const anyOpen = prog.unlockedCount > 0;
  const badgeText = anyOpen
    ? `已解鎖 ${prog.unlockedCount}/${prog.totalCount} ▸`
    : `寵物 ${prog.ownedPetCount}/4 解鎖 ▸`;
  return `
    <button id="btn-cottage-secret-base" type="button" class="sanrio-btn w-full py-2 px-3 rounded-2xl ${anyOpen ? "bg-gradient-to-r from-[#FFF7E6] via-[#FFF0F6] to-[#EDF7FF] hover:from-[#FFEEC9] hover:to-[#E2F1FF] border-2 border-[#E7B79B]" : "bg-[#FFFDF9] hover:bg-amber-50/70 border-2 border-[#E6D5C3]"} flex items-center justify-between gap-2 shadow-2xs">
      <span class="inline-flex items-center gap-1.5 text-sm font-black ${anyOpen ? "text-[#6D3B1A]" : "text-stone-600"} min-w-0">
        ${_sbIcon("🌳", "w-6 h-6 object-contain shrink-0")}
        <span class="truncate">萌寵秘密基地</span>
        ${anyOpen ? `<span class="text-[10px] font-black px-1.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 shrink-0">NEW</span>` : ""}
      </span>
      <span class="text-xs sm:text-sm font-black ${anyOpen ? "text-[#A04568]" : "text-amber-700"} shrink-0 whitespace-nowrap">${badgeText}</span>
    </button>
  `;
}

// ---------- Secret Base Buddies (2~3 Heroes + 4~8 Owned Pets) ----------
function getSecretBaseBuddies() {
  const buddies = [];
  const hasCinn = !!(state && state.cinnamonUnlocked);
  const heroIds = hasCinn ? ["purin", "pochacco", "cinnamon"] : ["purin", "pochacco"];
  heroIds.forEach(hid => {
    const hObj = (typeof HEROES !== "undefined" && HEROES[hid]) ? HEROES[hid] : { name: hid === "purin" ? "布丁狗" : (hid === "pochacco" ? "帕恰狗" : "大耳狗") };
    buddies.push({
      uid: `hero_${hid}`,
      kind: "hero",
      heroId: hid,
      name: hObj.name,
      shortName: hObj.name,
      isFly: hid === "cinnamon"
    });
  });
  const ownedMap = (state && state.ownedMiniPets) || {};
  const petsCatalog = (typeof MINI_PETS !== "undefined" && Array.isArray(MINI_PETS)) ? MINI_PETS : [];
  const ownedPets = petsCatalog.filter(p => (ownedMap[p.id] || 0) > 0).slice(0, 8);
  ownedPets.forEach(pet => {
    const dName = (typeof getMiniPetDisplayName === "function") ? getMiniPetDisplayName(pet) : pet.name;
    buddies.push({
      uid: `pet_${pet.id}`,
      kind: "pet",
      petId: pet.id,
      name: dName,
      shortName: dName.length > 5 ? dName.slice(0, 5) : dName,
      img: pet.img,
      lv: Math.min(5, ownedMap[pet.id] || 1)
    });
  });
  return buddies;
}

// Generate natural relaxed scatter positions across the lower 50% open floor (no rigid 2 rows)
function computeSecretBaseSlots(count) {
  const slots = [];
  for (let i = 0; i < count; i++) {
    let best = null;
    for (let tries = 0; tries < 28; tries++) {
      const left = Math.round(9 + Math.random() * 72);
      const bottom = Math.round(6 + Math.random() * 31);
      const tooClose = slots.some(s => Math.hypot(s.left - left, (s.bottom - bottom) * 1.45) < 16);
      best = {
        left,
        bottom,
        z: 54 - bottom,
        scale: bottom > 24 ? 0.92 : 1.0,
        face: Math.random() < 0.5 ? 1 : -1
      };
      if (!tooClose) break;
    }
    slots.push(best);
  }
  return slots;
}

// ---------- Runtime Controller & Free Wandering Engine ----------
let _sbRuntime = {
  timers: [],
  wanderTimer: null,
  rafId: null,
  mode: "idle", // idle | theatre | race | train | hide
  decorMode: false,
  polaroidMode: false,
  renameOpen: false,
  draftIcon: "",
  activeBaseId: "base_treehouse",
  buddies: [],
  posMap: {} // uid -> { left, bottom, face }
};

function stopSecretBaseWander() {
  if (_sbRuntime.wanderTimer) {
    clearTimeout(_sbRuntime.wanderTimer);
    _sbRuntime.wanderTimer = null;
  }
}

function startSecretBaseWander() {
  stopSecretBaseWander();
  if (_sbRuntime.mode !== "idle" || _sbRuntime.decorMode || _sbRuntime.polaroidMode) return;
  const stage = document.getElementById("secret-base-stage");
  if (!stage) return;

  const scheduleNext = () => {
    _sbRuntime.wanderTimer = setTimeout(() => {
      if (_sbRuntime.mode !== "idle" || _sbRuntime.decorMode || _sbRuntime.polaroidMode) return;
      const stg = document.getElementById("secret-base-stage");
      if (!stg) return;
      const pool = _sbRuntime.buddies;
      if (!pool.length) return;
      // Pick 1~2 buddies to stroll calmly
      const movers = [...pool].sort(() => Math.random() - 0.5).slice(0, Math.random() < 0.45 ? 2 : 1);
      movers.forEach(b => {
        const el = stg.querySelector(`[data-sb-uid="${b.uid}"]`);
        if (!el) return;
        const cur = _sbRuntime.posMap[b.uid] || { left: 45, bottom: 16, face: 1 };
        const nextL = Math.round(9 + Math.random() * 72);
        const nextB = b.isFly ? Math.round(16 + Math.random() * 24) : Math.round(6 + Math.random() * 31);
        const dist = Math.hypot(nextL - cur.left, nextB - cur.bottom);
        const durMs = Math.max(1100, Math.min(2600, Math.round(dist * 38)));
        const face = nextL >= cur.left ? 1 : -1;
        _sbRuntime.posMap[b.uid] = { left: nextL, bottom: nextB, face };

        el.style.transition = `left ${durMs}ms ease-in-out, bottom ${durMs}ms ease-in-out, opacity 0.35s ease`;
        el.style.left = `${nextL}%`;
        el.style.bottom = `${nextB}%`;
        el.style.zIndex = String(54 - nextB);
        const inner = el.querySelector(".sb-buddy-inner");
        if (inner) inner.style.transform = `scaleX(${face})`;
      });
      scheduleNext();
    }, 2400 + Math.floor(Math.random() * 1700));
  };
  scheduleNext();
}

function stopSecretBaseActivities() {
  stopSecretBaseWander();
  _sbRuntime.timers.forEach(id => clearTimeout(id));
  _sbRuntime.timers = [];
  if (_sbRuntime.rafId) {
    cancelAnimationFrame(_sbRuntime.rafId);
    _sbRuntime.rafId = null;
  }
  _sbRuntime.mode = "idle";
  const stage = document.getElementById("secret-base-stage");
  if (stage) {
    stage.querySelectorAll(".sb-fx-layer, .sb-bubble-node, .sb-race-track-fx, .sb-train-card, .sb-hide-prop, .sb-poof-cloud").forEach(el => el.remove());
    stage.querySelectorAll(".sb-buddy-node").forEach(el => {
      el.style.opacity = "1";
      el.style.transform = "";
      el.classList.remove("sb-hop-fast", "sb-racing-waddle", "sb-boost-glow", "sb-speaker-glow", "sb-pop-out");
    });
  }
  const banner = document.getElementById("sb-activity-banner");
  if (banner) {
    banner.classList.add("hidden");
    banner.innerHTML = "";
  }
  const thBub = document.getElementById("sb-theatre-bubble");
  if (thBub) {
    thBub.classList.add("hidden");
    thBub.innerHTML = "";
  }
}

function _sbLater(fn, ms) {
  const id = setTimeout(fn, ms);
  _sbRuntime.timers.push(id);
  return id;
}

// Smoothly walk a buddy from current position to target with distance-based duration
function walkBuddyTo(uid, targetL, targetB, opts = {}) {
  const stage = document.getElementById("secret-base-stage");
  if (!stage) return 0;
  const el = stage.querySelector(`[data-sb-uid="${uid}"]`);
  if (!el) return 0;
  const curL = parseFloat(el.style.left || "45");
  const curB = parseFloat(el.style.bottom || "16");
  const dist = Math.hypot(targetL - curL, targetB - curB);
  const minMs = opts.minMs || 1300;
  const maxMs = opts.maxMs || 2200;
  const durMs = Math.max(minMs, Math.min(maxMs, Math.round(dist * 34)));
  const moveFace = targetL >= curL ? 1 : -1;

  el.style.transition = `left ${durMs}ms ease-in-out, bottom ${durMs}ms ease-in-out, opacity 0.35s ease`;
  el.style.left = `${targetL}%`;
  el.style.bottom = `${targetB}%`;
  el.style.zIndex = String(opts.zIndex != null ? opts.zIndex : (54 - Math.round(targetB)));
  const inner = el.querySelector(".sb-buddy-inner");
  if (inner) inner.style.transform = `scaleX(${moveFace})`;

  _sbRuntime.posMap[uid] = { left: targetL, bottom: targetB, face: opts.endFace != null ? opts.endFace : moveFace };
  if (opts.endFace != null && opts.endFace !== moveFace) {
    _sbLater(() => {
      if (inner) inner.style.transform = `scaleX(${opts.endFace})`;
    }, durMs + 30);
  }
  return durMs;
}

// Solid-white speech bubble that extends INWARD on left/right edges (max 2 visible)
function showSecretBaseBubble(uid, htmlText, durationMs = 3000, speakEnText = "") {
  const stage = document.getElementById("secret-base-stage");
  if (!stage) return;
  const buddyEl = stage.querySelector(`[data-sb-uid="${uid}"]`);
  if (!buddyEl) return;

  const existing = Array.from(stage.querySelectorAll(".sb-bubble-node"));
  while (existing.length >= 2) {
    const oldest = existing.shift();
    if (oldest) oldest.remove();
  }

  const leftPct = parseFloat(buddyEl.style.left || "50");
  const bottomPct = parseFloat(buddyEl.style.bottom || "20");
  const topBottom = Math.min(76, bottomPct + 16);

  const bub = document.createElement("div");
  bub.className = "sb-bubble-node absolute z-[72] bg-white border-2 border-pink-400 rounded-2xl px-2.5 py-1 text-[11px] sm:text-xs font-black text-pink-900 shadow-lg max-w-[68%] leading-snug transition-opacity duration-300";
  bub.style.backgroundColor = "#ffffff";
  bub.style.bottom = `${topBottom}%`;

  // Extend inward so edge bubbles never clip or stack awkwardly
  if (leftPct < 32) {
    bub.style.left = `${Math.max(3, leftPct)}%`;
    bub.style.right = "auto";
    bub.style.transform = "none";
    bub.style.textAlign = "left";
  } else if (leftPct > 65) {
    bub.style.left = "auto";
    bub.style.right = `${Math.max(3, 100 - leftPct - 12)}%`;
    bub.style.transform = "none";
    bub.style.textAlign = "right";
  } else {
    bub.style.left = `${leftPct + 5}%`;
    bub.style.right = "auto";
    bub.style.transform = "translateX(-50%)";
    bub.style.textAlign = "center";
  }

  bub.innerHTML = speakEnText
    ? `<span class="inline-flex items-center gap-1 flex-wrap"><span>${htmlText}</span><button type="button" data-sb-speak="${_sbEsc(speakEnText)}" class="sb-speak-btn inline-flex items-center justify-center w-5 h-5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[10px] shrink-0" title="聽英文發音">🔊</button></span>`
    : htmlText;
  if (!speakEnText) bub.classList.add("pointer-events-none");

  stage.appendChild(bub);
  if (speakEnText) {
    const spBtn = bub.querySelector(".sb-speak-btn");
    if (spBtn) {
      spBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (typeof speakText === "function") speakText(speakEnText, "en-US", 0.92);
      });
    }
  }
  _sbLater(() => {
    bub.style.opacity = "0";
    _sbLater(() => bub.remove(), 300);
  }, durationMs);
}

// Top-center solid bubble for Theatre & Announcements (matches Cottage top bubble)
function showSecretBaseTopBubble(speakerName, text, speakEnText = "") {
  const thBub = document.getElementById("sb-theatre-bubble");
  if (!thBub) return;
  const speakBtn = speakEnText
    ? `<button type="button" id="btn-sb-top-speak" class="inline-flex items-center justify-center px-1.5 py-0.5 rounded-full bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 text-[11px] font-black ml-1 shrink-0" title="聽英文發音">🔊</button>`
    : "";
  thBub.innerHTML = `<span class="inline-flex items-center flex-wrap justify-center gap-1"><span class="px-2 py-0.5 rounded-full bg-[#FCE5F0] border border-[#E5A7BE] text-[#7A1F42] text-[11px] font-black shrink-0">${_sbEsc(speakerName)}</span><span class="text-stone-800">${_sbEsc(text)}</span>${speakBtn}</span>`;
  thBub.classList.remove("hidden");
  if (speakEnText) {
    const sp = document.getElementById("btn-sb-top-speak");
    if (sp) sp.addEventListener("click", (e) => {
      e.stopPropagation();
      if (typeof speakText === "function") speakText(speakEnText, "en-US", 0.92);
    });
  }
}

function setSecretBaseBanner(html, accentCls = "bg-white border-pink-300 text-pink-800") {
  const banner = document.getElementById("sb-activity-banner");
  if (!banner) return;
  banner.className = `absolute top-2 left-1/2 -translate-x-1/2 z-[74] px-3 py-1 rounded-full border-2 shadow-md text-xs sm:text-sm font-black whitespace-nowrap max-w-[92%] truncate ${accentCls}`;
  banner.style.backgroundColor = "";
  banner.innerHTML = html;
  banner.classList.remove("hidden");
}

function resumeCozySecretBase() {
  stopSecretBaseActivities();
  const stage = document.getElementById("secret-base-stage");
  if (stage) {
    const slots = computeSecretBaseSlots(_sbRuntime.buddies.length);
    _sbRuntime.buddies.forEach((b, i) => {
      const s = slots[i];
      if (s) walkBuddyTo(b.uid, s.left, s.bottom, { minMs: 900, maxMs: 1500, endFace: s.face });
    });
  }
  _sbLater(() => {
    if (_sbRuntime.mode === "idle") startSecretBaseWander();
  }, 1600);
}

// ---------- Activity 1: 💬 萌寵小劇場 (Top-Center Bubble + Speaker Hop) ----------
function startSecretBaseTheatre() {
  stopSecretBaseActivities();
  _sbRuntime.mode = "theatre";
  if (typeof SFX !== "undefined") SFX.click();

  const buddies = _sbRuntime.buddies;
  if (buddies.length < 2) return;
  const picks = [...buddies].sort(() => Math.random() - 0.5).slice(0, Math.min(3, buddies.length));
  const [a, b, c] = [picks[0], picks[1], picks[2] || picks[0]];
  const baseId = _sbRuntime.activeBaseId;

  const scriptsByBase = {
    base_treehouse: [
      [
        { who: a, text: "陽光從圓圓窗戶照進來，樹洞好暖和呀！", en: "" },
        { who: b, text: "Good morning! 我們一起去溜木頭溜滑梯吧！", en: "Good morning!" },
        { who: c, text: "耶～樹洞裡還有好多松果小秘密喔！", en: "" }
      ],
      [
        { who: a, text: "小知識時間！你知道樹幹的「年輪」一圈大約代表一年嗎？", en: "" },
        { who: b, text: "Wow, so cool! 那我們的大樹洞一定超有智慧！", en: "Wow, so cool!" },
        { who: c, text: "跟小主人一起讀書，我們也越來越聰明囉！", en: "" }
      ]
    ],
    base_garden: [
      [
        { who: a, text: "聞到香香的草莓味了！蕾絲帳篷裡面好舒服～", en: "" },
        { who: b, text: "Let's have a picnic! 大家一起來野餐吧！", en: "Let's have a picnic!" },
        { who: c, text: "信箱裡好像有小主人寄來的加油信喔！", en: "" }
      ],
      [
        { who: a, text: "小知識時間！草莓表面一顆顆像芝麻的小點，其實才是真正的果實喔！", en: "" },
        { who: b, text: "Really? That's amazing! 我以為那是種子呢！", en: "Really? That's amazing!" },
        { who: c, text: "下次吃草莓的時候，我要仔細數一數！", en: "" }
      ]
    ],
    base_cloud: [
      [
        { who: a, text: "哇～站在雲端浮島上，彩虹就在我們旁邊耶！", en: "" },
        { who: b, text: "You did a great job! 謝謝小主人帶我們飛這麼高！", en: "You did a great job!" },
        { who: c, text: "軟綿綿的雲朵好像棉花糖，好想滾一圈喔～", en: "" }
      ],
      [
        { who: a, text: "小知識時間！彩虹的七種顏色由外到內是「紅橙黃綠藍靛紫」喔！", en: "" },
        { who: b, text: "Look at the rainbow! 每一道顏色都閃閃發亮！", en: "Look at the rainbow!" },
        { who: c, text: "我們要把幸運彩虹送給認真學習的小主人！", en: "" }
      ]
    ]
  };

  const pool = scriptsByBase[baseId] || scriptsByBase.base_treehouse;
  const lines = pool[Math.floor(Math.random() * pool.length)];

  lines.forEach((line, idx) => {
    _sbLater(() => {
      if (_sbRuntime.mode !== "theatre") return;
      const stage = document.getElementById("secret-base-stage");
      if (stage) {
        stage.querySelectorAll(".sb-buddy-node").forEach(n => n.classList.remove("sb-hop-fast", "sb-speaker-glow"));
        const el = stage.querySelector(`[data-sb-uid="${line.who.uid}"]`);
        if (el) {
          el.classList.add("sb-hop-fast", "sb-speaker-glow");
          _sbLater(() => el.classList.remove("sb-hop-fast"), 1200);
        }
      }
      if (typeof SFX !== "undefined") SFX.click();
      showSecretBaseTopBubble(line.who.name, line.text, line.en);
    }, idx * 3200 + 180);
  });

  _sbLater(() => {
    if (_sbRuntime.mode === "theatre") {
      const stage = document.getElementById("secret-base-stage");
      if (stage) stage.querySelectorAll(".sb-buddy-node").forEach(n => n.classList.remove("sb-hop-fast", "sb-speaker-glow"));
      _sbRuntime.mode = "idle";
      startSecretBaseWander();
    }
  }, lines.length * 3200 + 2000);
}

// ---------- Activity 2: 🏃 萌寵大賽跑 (Smooth Walk-In + Solid Inward Bubbles) ----------
function startSecretBaseRace() {
  stopSecretBaseActivities();
  _sbRuntime.mode = "race";
  if (typeof SFX !== "undefined") SFX.click();

  const stage = document.getElementById("secret-base-stage");
  if (!stage) return;
  const buddies = _sbRuntime.buddies;
  const total = buddies.length;
  const racerCount = total >= 10 ? 5 : (total >= 8 ? 4 : Math.min(3, total));
  const shuffled = [...buddies].sort(() => Math.random() - 0.5);
  const racers = shuffled.slice(0, racerCount);
  const spectators = shuffled.slice(racerCount);

  // Add finish line & soft track lane lines
  const trackFx = document.createElement("div");
  trackFx.className = "sb-race-track-fx absolute inset-0 pointer-events-none z-[16]";
  trackFx.innerHTML = `
    <div class="absolute left-[10%] bottom-[7%] h-[40%] w-2.5 rounded-full opacity-90" style="background:repeating-linear-gradient(180deg,#fff 0 6px,#f472b6 6px 12px);border:1px solid rgba(236,72,153,0.45);"></div>
    <div class="absolute left-[5.5%] bottom-[48%] px-2 py-0.5 rounded-full bg-white border border-pink-300 text-[10px] font-black text-pink-700 shadow-xs">🏁 終點</div>
  `;
  stage.appendChild(trackFx);

  const laneBottoms = racerCount === 3
    ? [12, 23, 34]
    : (racerCount === 4 ? [10, 19, 28, 37] : [9, 16, 23, 30, 37]);

  // Phase 0: Smooth distance-based walk-in (1.5s ~ 2.2s)
  setSecretBaseBanner("🏁 小夥伴正在走向起跑線...", "bg-white border-amber-300 text-amber-900");
  let maxWalkMs = 1500;
  const racerState = racers.map((r, i) => {
    const b = laneBottoms[i];
    const el = stage.querySelector(`[data-sb-uid="${r.uid}"]`);
    const dur = walkBuddyTo(r.uid, 83, b, { minMs: 1450, maxMs: 2250, zIndex: 52 - Math.round(b), endFace: -1 });
    if (dur > maxWalkMs) maxWalkMs = dur;
    return {
      buddy: r,
      el,
      laneBottom: b,
      x: 83,
      baseSpeed: 6.0 + Math.random() * 1.3,
      pausedUntil: 0,
      boostUntil: 0
    };
  });

  spectators.forEach((sp, i) => {
    const isTop = i % 2 === 0;
    const idxInRow = Math.floor(i / 2);
    const leftPos = Math.min(78, 22 + idxInRow * 21);
    const dur = walkBuddyTo(sp.uid, leftPos, isTop ? 45 : 2, { minMs: 1300, maxMs: 2100, zIndex: isTop ? 20 : 60, endFace: 1 });
    if (dur > maxWalkMs) maxWalkMs = dur;
  });

  const cheers = [
    "Go! Go! Go! 加油！",
    "You can do it! 衝呀！",
    "Keep going! 快到終點了！",
    "Way to go! 跑得好快！"
  ];

  // Act 1: Countdown right after everyone calmly reaches the starting line
  const cdStart = maxWalkMs + 220;
  _sbLater(() => {
    if (_sbRuntime.mode !== "race") return;
    setSecretBaseBanner("🏁 Ready...", "bg-white border-amber-300 text-amber-900");
  }, cdStart);
  _sbLater(() => {
    if (_sbRuntime.mode !== "race") return;
    setSecretBaseBanner("🏁 Ready... Set...", "bg-white border-pink-300 text-pink-800");
  }, cdStart + 700);
  _sbLater(() => {
    if (_sbRuntime.mode !== "race") return;
    if (typeof SFX !== "undefined") SFX.win();
    setSecretBaseBanner("🚀 GO! 萌寵大賽跑開始！", "bg-[#FFF3CC] border-amber-400 text-amber-950");

    racerState.forEach(rs => {
      if (rs.el) {
        rs.el.style.transition = "none";
        rs.el.classList.add("sb-racing-waddle");
      }
    });

    if (spectators.length) {
      showSecretBaseBubble(spectators[0].uid, cheers[Math.floor(Math.random() * cheers.length)], 2400);
    }

    const startTs = performance.now();
    let lastTs = startTs;
    let funnyDone = false;
    let boostDone = false;
    let cheer2Done = false;
    let finished = false;
    const finishX = 11;

    const tick = (now) => {
      if (_sbRuntime.mode !== "race" || finished) return;
      const dt = Math.min(0.06, (now - lastTs) / 1000);
      lastTs = now;
      const elapsed = (now - startTs) / 1000;

      // Act 2 (~3.0s): Mid-race funny event
      if (!funnyDone && elapsed >= 3.0) {
        funnyDone = true;
        const victim = racerState[Math.floor(Math.random() * racerState.length)];
        victim.pausedUntil = now + 1150;
        const funnyLines = ["哎呀！停下來聞小花一下～", "等等！差點被蝴蝶吸引走了！", "哇！跳起來閃過小草葉！"];
        showSecretBaseBubble(victim.buddy.uid, funnyLines[Math.floor(Math.random() * funnyLines.length)], 2100);
      }

      if (!cheer2Done && elapsed >= 5.0 && spectators.length) {
        cheer2Done = true;
        const sp = spectators[Math.floor(Math.random() * spectators.length)];
        showSecretBaseBubble(sp.uid, cheers[(Math.floor(Math.random() * cheers.length) + 1) % cheers.length], 2200);
      }

      // Act 3 (~5.8s): Falling 🌟 星星加速帶 on trailing lane for 1.7s overtake!
      if (!boostDone && elapsed >= 5.8) {
        boostDone = true;
        const trailer = [...racerState].sort((a, b) => b.x - a.x)[0];
        if (trailer) {
          trailer.boostUntil = now + 1750;
          if (trailer.el) trailer.el.classList.add("sb-boost-glow");
          const pad = document.createElement("div");
          pad.className = "sb-fx-layer absolute z-[19] px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-300 via-yellow-200 to-pink-200 border border-amber-400 text-[10px] font-black text-amber-950 shadow animate-bounce pointer-events-none";
          pad.style.left = `${Math.max(18, trailer.x - 8)}%`;
          pad.style.bottom = `${trailer.laneBottom}%`;
          pad.textContent = "🌟 星星加速帶!";
          stage.appendChild(pad);
          _sbLater(() => pad.remove(), 1800);
          setSecretBaseBanner(`🌟 星星加速帶降臨！${trailer.buddy.shortName} 逆轉衝刺！`, "bg-[#FFF3CC] border-amber-400 text-amber-950");
          showSecretBaseBubble(trailer.buddy.uid, "Super Star Boost! 衝呀！", 1900);
        }
      }

      let winner = null;
      racerState.forEach(rs => {
        // Natural stride speed curve
        let spd = rs.baseSpeed + Math.sin(elapsed * 2.6 + rs.laneBottom) * 0.85;
        if (now < rs.pausedUntil) spd = 0.5;
        else if (now < rs.boostUntil) spd = 16.5;
        else if (rs.el) rs.el.classList.remove("sb-boost-glow");

        rs.x = Math.max(finishX, rs.x - spd * dt);
        if (rs.el) {
          rs.el.style.left = `${rs.x.toFixed(2)}%`;
          // Subtle natural bounce synced to progress
          const bounceY = now < rs.pausedUntil ? 0 : Math.abs(Math.sin(elapsed * (now < rs.boostUntil ? 16 : 10) + rs.laneBottom)) * 1.4;
          rs.el.style.bottom = `${(rs.laneBottom + bounceY).toFixed(2)}%`;
        }
        if (rs.x <= finishX && !winner) winner = rs;
      });

      if (winner || elapsed >= 11.2) {
        finished = true;
        if (!winner) winner = [...racerState].sort((a, b) => a.x - b.x)[0];
        racerState.forEach(rs => {
          if (rs.el) {
            rs.el.classList.remove("sb-racing-waddle", "sb-boost-glow");
            rs.el.style.bottom = `${rs.laneBottom}%`;
          }
        });
        if (winner && winner.el) {
          winner.el.classList.add("sb-hop-fast");
          const crown = document.createElement("div");
          crown.className = "sb-fx-layer absolute -top-6 left-1/2 -translate-x-1/2 text-lg sm:text-xl animate-bounce pointer-events-none";
          crown.textContent = "👑";
          winner.el.appendChild(crown);
        }
        if (typeof SFX !== "undefined") SFX.win();
        if (typeof confetti === "function") confetti({ particleCount: 55, spread: 68, origin: { y: 0.48 } });
        setSecretBaseBanner(`👑 Bravo! 冠軍是 ${winner.buddy.shortName}！`, "bg-[#FFF0F6] border-pink-400 text-[#7A2044]");
        showSecretBaseBubble(winner.buddy.uid, "Yay! Bravo! 謝謝大家加油！", 2600);

        _sbLater(() => {
          if (_sbRuntime.mode === "race") resumeCozySecretBase();
        }, 3000);
        return;
      }

      _sbRuntime.rafId = requestAnimationFrame(tick);
    };
    _sbRuntime.rafId = requestAnimationFrame(tick);
  }, cdStart + 1450);
}

// ---------- Activity 3: 🚂 英文接龍小火車 (Line Up 2.2s -> Slow Oval Loop -> 2.5s Relay Call) ----------
function buildEnglishWordChain(chainLen = 5) {
  const grade = (typeof CLOUD_GRADE !== "undefined" && CLOUD_GRADE) ? CLOUD_GRADE : "G4";
  const gradeOrderMap = {
    G1: ["G1", "G2", "G3"],
    G2: ["G2", "G1", "G3"],
    G3: ["G3", "G2", "G4"],
    G4: ["G4", "G3", "G5"],
    G5: ["G5", "G4", "G6"],
    G6: ["G6", "G5", "G4"]
  };
  const bankMap = {
    G1: typeof SPELL_BANK_G1 !== "undefined" ? SPELL_BANK_G1 : [],
    G2: typeof SPELL_BANK_G2 !== "undefined" ? SPELL_BANK_G2 : [],
    G3: typeof SPELL_BANK_G3 !== "undefined" ? SPELL_BANK_G3 : [],
    G4: typeof SPELL_BANK_G4 !== "undefined" ? SPELL_BANK_G4 : [],
    G5: typeof SPELL_BANK_G5 !== "undefined" ? SPELL_BANK_G5 : [],
    G6: typeof SPELL_BANK_G6 !== "undefined" ? SPELL_BANK_G6 : []
  };
  const primary = (bankMap[grade] || []).filter(x => x && x.w && /^[A-Za-z]+$/.test(x.w));
  const fallbackAll = (gradeOrderMap[grade] || ["G3", "G4", "G2", "G5", "G1", "G6"])
    .flatMap(g => bankMap[g] || [])
    .concat(Object.values(bankMap).flat())
    .filter(x => x && x.w && /^[A-Za-z]+$/.test(x.w));

  const dedup = (arr) => {
    const seen = new Set();
    return arr.filter(it => {
      const k = it.w.toUpperCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  };
  const primaryPool = dedup(primary);
  const fullPool = dedup(fallbackAll);

  if (!fullPool.length) {
    return [
      { w: "APPLE", zh: "蘋果" },
      { w: "EGG", zh: "雞蛋" },
      { w: "GIRL", zh: "女孩" },
      { w: "LION", zh: "獅子" },
      { w: "NOSE", zh: "鼻子" }
    ].slice(0, chainLen);
  }

  const starts = (primaryPool.length ? primaryPool : fullPool).slice().sort(() => Math.random() - 0.5);
  let bestChain = [];
  for (let attempt = 0; attempt < Math.min(24, starts.length); attempt++) {
    const chain = [starts[attempt]];
    const used = new Set([starts[attempt].w.toUpperCase()]);
    for (let step = 1; step < chainLen; step++) {
      const prev = chain[chain.length - 1].w.toUpperCase();
      const needChar = prev[prev.length - 1];
      let candidates = primaryPool.filter(it => !used.has(it.w.toUpperCase()) && it.w.toUpperCase().startsWith(needChar));
      if (!candidates.length) {
        candidates = fullPool.filter(it => !used.has(it.w.toUpperCase()) && it.w.toUpperCase().startsWith(needChar));
      }
      if (!candidates.length) break;
      const pick = candidates[Math.floor(Math.random() * candidates.length)];
      chain.push(pick);
      used.add(pick.w.toUpperCase());
    }
    if (chain.length > bestChain.length) bestChain = chain;
    if (bestChain.length >= chainLen) break;
  }
  return bestChain;
}

function startSecretBaseWordTrain() {
  stopSecretBaseActivities();
  _sbRuntime.mode = "train";
  if (typeof SFX !== "undefined") SFX.click();

  const stage = document.getElementById("secret-base-stage");
  if (!stage) return;
  const buddies = _sbRuntime.buddies;
  const trainLen = Math.min(5, Math.max(4, buddies.length));
  const chain = buildEnglishWordChain(trainLen);
  const trainBuddies = buddies.slice(0, chain.length);
  const spectators = buddies.slice(chain.length);

  // Oval track geometry on the lower open floor
  const cx = 44, cy = 22, rx = 33, ry = 13;
  const angleStep = 0.62;
  const startTheta = Math.PI * 0.85; // start near bottom-left moving gently

  // Phase 1: Calmly walk into line formation (2.0 ~ 2.5s)
  setSecretBaseBanner("🚂 小夥伴正在排隊集合，火車快開動囉！", "bg-white border-amber-300 text-amber-950");
  let maxLineUpMs = 2000;
  trainBuddies.forEach((b, i) => {
    const th = startTheta - i * angleStep;
    const tx = cx + rx * Math.cos(th);
    const ty = cy + ry * Math.sin(th);
    const dur = walkBuddyTo(b.uid, tx, ty, { minMs: 1800, maxMs: 2450, zIndex: 54 - Math.round(ty) });
    if (dur > maxLineUpMs) maxLineUpMs = dur;
  });
  spectators.forEach((sp, i) => {
    walkBuddyTo(sp.uid, 16 + i * 16, 44, { minMs: 1400, maxMs: 2100, zIndex: 20, endFace: 1 });
  });

  // Phase 2: Slow oval chugging loop + Phase 3: Relay word-calling every 2.5s
  _sbLater(() => {
    if (_sbRuntime.mode !== "train") return;
    if (typeof SFX !== "undefined") SFX.win();
    const gradeLbl = (typeof CLOUD_GRADE !== "undefined" && CLOUD_GRADE) ? CLOUD_GRADE.replace("G", "") + "年級" : "";
    setSecretBaseBanner(`🚂 嗚嗚～英文接龍火車開動！（${gradeLbl}）`, "bg-[#FFF7E2] border-amber-400 text-amber-950");

    const els = trainBuddies.map(b => stage.querySelector(`[data-sb-uid="${b.uid}"]`));
    els.forEach(el => {
      if (el) el.style.transition = "none";
    });

    const loopStart = performance.now();
    const speedRad = 0.27; // calm, gentle loop speed
    const revealedSet = new Set();
    const calledWords = [];

    // Schedule each carriage to call out its word every 2.5s
    chain.forEach((wordObj, idx) => {
      _sbLater(() => {
        if (_sbRuntime.mode !== "train") return;
        const el = els[idx];
        const b = trainBuddies[idx];
        if (!el || !b) return;
        revealedSet.add(idx);
        calledWords.push(wordObj.w.toUpperCase());

        const wUp = String(wordObj.w || "").toUpperCase();
        const firstCh = wUp.slice(0, 1);
        const midCh = wUp.length > 2 ? wUp.slice(1, -1) : "";
        const lastCh = wUp.length > 1 ? wUp.slice(-1) : "";

        const card = document.createElement("button");
        card.type = "button";
        card.className = "sb-train-card absolute -top-10 left-1/2 -translate-x-1/2 z-[72] px-2 py-0.5 rounded-xl bg-white hover:bg-amber-50 border-2 border-amber-400 shadow-md text-center whitespace-nowrap active:scale-95 transition-transform";
        card.style.backgroundColor = "#ffffff";
        card.innerHTML = `
          <div class="text-[11px] sm:text-xs font-black tracking-wide leading-tight">
            <span class="text-rose-600 underline decoration-2">${_sbEsc(firstCh)}</span><span class="text-stone-800">${_sbEsc(midCh)}</span><span class="text-sky-600 underline decoration-2">${_sbEsc(lastCh)}</span>
          </div>
          <div class="text-[9.5px] font-bold text-stone-600 leading-tight">${_sbEsc(wordObj.zh || "")} 🔊</div>
        `;
        card.addEventListener("click", (e) => {
          e.stopPropagation();
          if (typeof speakText === "function") speakText(wordObj.w, "en-US", 0.9);
          el.classList.add("sb-hop-fast");
          _sbLater(() => el.classList.remove("sb-hop-fast"), 700);
        });
        el.appendChild(card);
        el.classList.add("sb-hop-fast");
        _sbLater(() => el.classList.remove("sb-hop-fast"), 900);
        if (typeof SFX !== "undefined") SFX.click();

        setSecretBaseBanner(`🚂 ${calledWords.join(" → ")}`, "bg-[#FFF7E2] border-amber-400 text-amber-950");
      }, idx * 2500 + 400);
    });

    const totalRunMs = chain.length * 2500 + 2200;
    const tickTrain = (now) => {
      if (_sbRuntime.mode !== "train") return;
      const elapsed = now - loopStart;
      const tSec = elapsed / 1000;

      trainBuddies.forEach((b, i) => {
        const el = els[i];
        if (!el) return;
        const th = startTheta + tSec * speedRad - i * angleStep;
        const x = cx + rx * Math.cos(th);
        const y = cy + ry * Math.sin(th);
        // Derivative of cos(th) is -sin(th): determines horizontal facing direction
        const vx = -rx * Math.sin(th);
        const face = vx >= 0 ? 1 : -1;
        el.style.left = `${x.toFixed(2)}%`;
        el.style.bottom = `${y.toFixed(2)}%`;
        el.style.zIndex = String(56 - Math.round(y));
        const inner = el.querySelector(".sb-buddy-inner");
        if (inner) inner.style.transform = `scaleX(${face})`;
      });

      if (elapsed < totalRunMs) {
        _sbRuntime.rafId = requestAnimationFrame(tickTrain);
      } else {
        // Gentle stop so kids can tap any carriage card to practice pronunciation
        setSecretBaseBanner(`🚂 接龍完成！點任一張單字卡聽發音 🔊`, "bg-white border-emerald-400 text-emerald-800");
        _sbRuntime.rafId = null;
      }
    };
    _sbRuntime.rafId = requestAnimationFrame(tickTrain);
  }, maxLineUpMs + 200);
}

// ---------- Activity 4: 🙈 基地躲貓貓 (Scheme A: Cloud Poof + 3 Wiggling Themed Props) ----------
function startSecretBaseHideAndSeek() {
  stopSecretBaseActivities();
  _sbRuntime.mode = "hide";
  if (typeof SFX !== "undefined") SFX.click();

  const stage = document.getElementById("secret-base-stage");
  if (!stage) return;
  const def = SECRET_BASE_DEFS.find(d => d.id === _sbRuntime.activeBaseId) || SECRET_BASE_DEFS[0];
  const buddies = _sbRuntime.buddies;
  const hiders = [...buddies].sort(() => Math.random() - 0.5).slice(0, Math.min(3, buddies.length));
  const foundSet = new Set();

  setSecretBaseBanner("✨ 3、2、1… 噗！小夥伴變身躲起來囉！", "bg-white border-pink-300 text-pink-800");

  // Step 1: Spawn pastel starlight cloud poofs right where the 3 hiders stand
  hiders.forEach((h) => {
    const el = stage.querySelector(`[data-sb-uid="${h.uid}"]`);
    if (!el) return;
    const curL = parseFloat(el.style.left || "45");
    const curB = parseFloat(el.style.bottom || "18");

    const poof = document.createElement("div");
    poof.className = "sb-poof-cloud absolute z-[69] pointer-events-none flex items-center justify-center";
    poof.style.left = `${curL}%`;
    poof.style.bottom = `${curB}%`;
    poof.innerHTML = `<div class="px-2.5 py-1.5 rounded-full bg-white border-2 border-pink-200 shadow-md text-base sm:text-lg font-black">☁️✨</div>`;
    stage.appendChild(poof);

    el.style.transition = "opacity 0.45s ease, transform 0.45s ease";
    el.style.opacity = "0";
    el.style.transform = "scale(0.35)";
    _sbLater(() => poof.remove(), 750);
  });

  // Step 2 (0.72s): Spawn 3 themed wiggling hiding props at randomized floor positions
  _sbLater(() => {
    if (_sbRuntime.mode !== "hide") return;
    const propsPool = (def.hideProps || SECRET_BASE_DEFS[0].hideProps).slice().sort(() => Math.random() - 0.5);
    // 3 well-separated randomized zones (left / center / right) on the open floor
    const zones = [
      { left: 16 + Math.floor(Math.random() * 10), bottom: 10 + Math.floor(Math.random() * 18) },
      { left: 45 + Math.floor(Math.random() * 10), bottom: 14 + Math.floor(Math.random() * 18) },
      { left: 73 + Math.floor(Math.random() * 10), bottom: 10 + Math.floor(Math.random() * 18) }
    ].sort(() => Math.random() - 0.5);

    const peekQuotes = [
      { txt: "Peek-a-boo! 被你發現囉！", en: "Peek-a-boo!" },
      { txt: "You found me! 好厲害喔！", en: "You found me!" },
      { txt: "Surprise! 這裡超好躲的說～", en: "Surprise!" }
    ];

    hiders.forEach((h, idx) => {
      const spot = zones[idx];
      const prop = propsPool[idx % propsPool.length];
      const el = stage.querySelector(`[data-sb-uid="${h.uid}"]`);
      if (el) {
        el.style.transition = "none";
        el.style.left = `${Math.max(6, Math.min(82, spot.left - 5))}%`;
        el.style.bottom = `${spot.bottom}%`;
        el.style.zIndex = String(56 - spot.bottom);
      }

      const propBtn = document.createElement("button");
      propBtn.type = "button";
      propBtn.className = `sb-hide-prop sb-prop-wiggle absolute z-[68] flex flex-col items-center justify-center px-3 py-2 rounded-2xl bg-gradient-to-b ${prop.bg} border-2 shadow-lg active:scale-95 transition-transform`;
      propBtn.style.left = `${spot.left}%`;
      propBtn.style.bottom = `${spot.bottom}%`;
      propBtn.style.transform = "translateX(-50%)";
      propBtn.style.animationDelay = `${idx * 0.45}s`;
      propBtn.innerHTML = `
        <span class="absolute -top-2.5 right-0 px-1.5 py-0.5 rounded-full bg-white border border-pink-300 text-[9.5px] font-black text-pink-600 shadow-2xs">👀 沙沙...</span>
        <span class="text-2xl sm:text-3xl leading-none drop-shadow-xs">${prop.emoji}</span>
        <span class="text-[10px] font-black text-stone-700 mt-0.5 whitespace-nowrap">${_sbEsc(prop.label)}</span>
      `;
      propBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (foundSet.has(h.uid)) return;
        foundSet.add(h.uid);
        propBtn.remove();
        if (typeof SFX !== "undefined") SFX.win();
        if (el) {
          el.style.transition = "opacity 0.3s ease, transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)";
          el.style.opacity = "1";
          el.style.transform = "scale(1)";
          el.classList.add("sb-hop-fast");
          _sbLater(() => el.classList.remove("sb-hop-fast"), 1000);
        }
        const q = peekQuotes[idx % peekQuotes.length];
        showSecretBaseTopBubble(h.name, q.txt, q.en);
        if (foundSet.size >= hiders.length) {
          if (typeof confetti === "function") confetti({ particleCount: 48, spread: 62, origin: { y: 0.5 } });
          setSecretBaseBanner("🎉 全部找到囉！你是最棒的尋寶王！", "bg-[#FFF0F6] border-pink-400 text-[#7A2044]");
          _sbLater(() => {
            if (_sbRuntime.mode === "hide") resumeCozySecretBase();
          }, 2800);
        } else {
          setSecretBaseBanner(`🙈 找到 ${foundSet.size}/${hiders.length} 位！點還在晃動的遮蔽物找找看～`, "bg-white border-pink-300 text-pink-800");
        }
      });
      stage.appendChild(propBtn);
    });

    setSecretBaseBanner(`🙈 躲好囉！快點會晃動的躲藏處找出 ${hiders.length} 位小夥伴！`, "bg-white border-pink-300 text-pink-800");
  }, 720);
}

// ---------- Secret Base Ambient Particles ----------
function buildSecretBaseParticlesHtml(type) {
  if (type === "sunbeam") {
    return `<div class="sb-ambient-layer sb-ambient-sunbeam absolute inset-0 pointer-events-none z-[6]">
      ${[14, 28, 44, 60, 76, 86].map((x, i) => `<span class="sb-dust-dot" style="left:${x}%;top:${18 + (i % 3) * 20}%;animation-delay:${i * 0.7}s;"></span>`).join("")}
    </div>`;
  }
  if (type === "petals") {
    return `<div class="sb-ambient-layer sb-ambient-petals absolute inset-0 pointer-events-none z-[6]">
      ${[10, 26, 42, 58, 74, 88].map((x, i) => `<span class="sb-petal-dot" style="left:${x}%;animation-delay:${-i * 1.1}s;"></span>`).join("")}
    </div>`;
  }
  return `<div class="sb-ambient-layer sb-ambient-stars absolute inset-0 pointer-events-none z-[6]">
    ${[12, 27, 45, 62, 78, 89].map((x, i) => `<span class="sb-star-dot" style="left:${x}%;top:${12 + (i % 3) * 16}%;animation-delay:${i * 0.6}s;">✦</span>`).join("")}
  </div>`;
}

// ---------- Open Standalone Full-Bleed Secret Base Modal ----------
function openSecretBaseModal(requestedBaseId = "") {
  stopSecretBaseActivities();
  const sb = ensureSecretBaseState();
  const prog = getSecretBaseProgress();

  // If 0 bases unlocked yet, show friendly unlock guide modal
  if (prog.unlockedCount === 0) {
    const cardsHtml = prog.details.map(d => `
      <div class="p-3 rounded-2xl border-2 border-amber-200 bg-amber-50/50 flex items-center justify-between gap-2.5">
        <div class="flex items-center gap-2.5 min-w-0">
          <div class="w-11 h-11 rounded-2xl bg-white border border-pink-200 flex items-center justify-center shrink-0">
            ${_sbIcon(d.def.defaultIcon, "w-7 h-7 object-contain")}
          </div>
          <div class="min-w-0">
            <div class="text-sm font-black text-stone-800 truncate">${_sbEsc(d.def.defaultName)}</div>
            <div class="text-xs font-bold text-stone-600">${_sbEsc(d.def.unlockText)}</div>
          </div>
        </div>
        <span class="px-2.5 py-1 rounded-full bg-white border border-amber-300 text-[11px] font-black text-amber-800 shrink-0 whitespace-nowrap">${_sbEsc(d.progressHint)}</span>
      </div>
    `).join("");

    showModal("🌳 萌寵秘密基地", `
      <div class="space-y-3">
        <div class="p-3.5 rounded-2xl bg-gradient-to-r from-[#FFF4E0] via-[#FFF0F6] to-[#EDF7FF] border-2 border-pink-200 text-xs sm:text-sm font-bold text-stone-700 leading-relaxed">
          收集 4 隻小屋寵物，就能開啟超寬敞的 4:3 專屬秘密基地！所有英雄與寵物夥伴都會在這裡自由散步，還能玩大賽跑、英文接龍小火車和躲貓貓喔！
        </div>
        <div class="space-y-2">${cardsHtml}</div>
        <div class="flex justify-end pt-1">
          <button id="btn-sb-locked-back" type="button" class="sanrio-btn px-4 py-2 rounded-xl bg-pink-100 hover:bg-pink-200 border border-pink-300 text-pink-900 text-xs font-black">← 回到小屋</button>
        </div>
      </div>
    `, false);
    const bk = document.getElementById("btn-sb-locked-back");
    if (bk) bk.addEventListener("click", () => { if (typeof SFX !== "undefined") SFX.click(); if (typeof openShopAndCottageModal === "function") openShopAndCottageModal(); });
    return;
  }

  let targetId = requestedBaseId || sb.activeBaseId || prog.unlockedIds[0];
  if (!prog.unlockedIds.includes(targetId)) targetId = prog.unlockedIds[0];
  sb.activeBaseId = targetId;
  _sbRuntime.activeBaseId = targetId;
  if (typeof saveState === "function") saveState();

  const disp = getSecretBaseDisplay(targetId);
  const def = disp.def;
  const baseRec = sb.bases[targetId];
  const buddies = getSecretBaseBuddies();
  const slots = computeSecretBaseSlots(buddies.length);
  _sbRuntime.buddies = buddies;
  _sbRuntime.posMap = {};
  buddies.forEach((b, i) => {
    const s = slots[i] || { left: 45, bottom: 16, face: 1 };
    _sbRuntime.posMap[b.uid] = { left: s.left, bottom: s.bottom, face: s.face };
  });

  // Placed furniture for this base
  const furnCatalog = (typeof SHOP_ITEMS !== "undefined" && Array.isArray(SHOP_ITEMS))
    ? SHOP_ITEMS.filter(it => it.type === "furniture" && ((state && state.ownedItems) || []).includes(it.id))
    : [];
  const placedIds = (baseRec.placedFurniture || []).filter(fid => furnCatalog.some(it => it.id === fid));
  const placedFurnHtml = placedIds.map((fid, idx) => {
    const it = furnCatalog.find(f => f.id === fid);
    if (!it) return "";
    const pos = (baseRec.furniturePos && baseRec.furniturePos[fid]) || { left: 16 + (idx % 5) * 15, bottom: 18 + (idx % 2) * 14 };
    const wPct = Math.max(9, Math.min(20, (it.wPct || 14) * 0.85));
    return `
      <div data-sb-furn="${_sbEsc(fid)}" class="sb-furn-item absolute select-none ${_sbRuntime.decorMode ? "cursor-grab active:cursor-grabbing ring-2 ring-amber-300/90 rounded-xl bg-white/25" : "pointer-events-none"}"
           style="left:${pos.left}%; bottom:${pos.bottom}%; width:${wPct}%; z-index:${Math.max(10, 44 - Math.round(pos.bottom))}; touch-action:none;">
        <img referrerpolicy="no-referrer" src="${it.img}" alt="${_sbEsc(it.name || "")}" class="w-full h-auto object-contain pointer-events-none drop-shadow-sm" />
      </div>
    `;
  }).join("");

  const buddiesHtml = buddies.map((b, i) => {
    const slot = slots[i] || { left: 45, bottom: 15, z: 40, scale: 1, face: 1 };
    const baseWidth = b.kind === "hero" ? 15.2 : 10.6;
    const wPct = (baseWidth * slot.scale).toFixed(1);
    const bodyHtml = b.kind === "hero"
      ? (typeof renderHeroLayersHtml === "function" ? renderHeroLayersHtml(b.heroId) : `<div class="w-full h-full rounded-full bg-amber-100"></div>`)
      : `<img referrerpolicy="no-referrer" src="${b.img}" alt="${_sbEsc(b.name)}" class="w-full h-auto object-contain sprite-cutout ${b.lv >= 5 ? "drop-shadow-[0_0_8px_rgba(244,114,182,0.85)]" : ""}" />`;
    return `
      <div data-sb-uid="${_sbEsc(b.uid)}" title="${_sbEsc(b.name)}（點我互動！）"
           class="sb-buddy-node absolute cursor-pointer select-none ${b.kind === "hero" ? "aspect-square" : ""}"
           style="left:${slot.left}%; bottom:${slot.bottom}%; width:${wPct}%; z-index:${slot.z};">
        <div class="${b.isFly ? "cottage-fly-shadow" : "cottage-ground-shadow"}"></div>
        <div class="sb-buddy-inner relative w-full h-full ${b.isFly ? "cottage-cinnamon-hover" : "sb-idle-bob"}" style="transform:scaleX(${slot.face}); animation-delay:${(i * 0.27).toFixed(2)}s;">
          ${bodyHtml}
        </div>
      </div>
    `;
  }).join("");

  // Full-bleed attached destination tabs (mirroring Cottage room tabs)
  const switcherTabsHtml = prog.details.map(d => {
    const isAct = d.def.id === targetId;
    return `
      <button type="button" data-sb-switch="${d.def.id}" class="sb-switch-pill border-2 border-b-0 rounded-t-2xl text-center whitespace-nowrap font-black inline-flex items-center justify-center transition-all ${isAct ? "cottage-room-tab-active gap-1.5 px-2.5 py-1.5 -mt-1 bg-[#FCEBF2] text-[#7D2B4C] border-[#E5A7BE] border-t-[3px] border-t-[#DF87A8] text-xs sm:text-[13px] shadow-xs" : (d.unlocked ? "cottage-room-tab-idle gap-1 px-1.5 py-1 bg-[#FFFDF9] text-[#8A5A6C] border-[#F0D6DF] text-[11px] sm:text-xs opacity-90 hover:opacity-100" : "cottage-room-tab-idle gap-1 px-1.5 py-1 bg-[#FFFBF0] text-amber-800/80 border-[#EBD8B5] text-[11px] sm:text-xs opacity-80")}">
        ${d.unlocked ? _sbIcon(d.def.defaultIcon, isAct ? "w-5 h-5 object-contain shrink-0" : "w-4 h-4 object-contain shrink-0") : _sbIcon("🔒", "w-3.5 h-3.5 object-contain shrink-0")}
        <span class="${isAct ? "whitespace-nowrap" : "truncate"}">${_sbEsc(d.def.shortName)}</span>
      </button>
    `;
  }).join("");

  const pickedBaseIcon = _sbRuntime.draftIcon || disp.icon;
  const renameDrawerHtml = _sbRuntime.renameOpen ? `
    <div id="sb-rename-bar" class="p-2.5 rounded-2xl border-2 border-pink-200 bg-gradient-to-r from-pink-50/90 to-amber-50/80 space-y-1.5">
      <div class="flex items-center justify-between gap-2 text-[11px] font-black text-pink-900">
        <span class="inline-flex items-center gap-1">${_sbIcon("✏️", "w-3.5 h-3.5 object-contain")} 自訂這座秘密基地的門牌</span>
        <button id="btn-sb-rename-close" type="button" class="text-stone-400 hover:text-stone-600 px-1">✕</button>
      </div>
      <div class="flex items-center gap-1.5">
        <button id="btn-sb-pick-icon" type="button" class="sanrio-btn px-2 py-1.5 rounded-xl bg-white hover:bg-pink-50 border-2 border-pink-300 inline-flex items-center gap-1 shrink-0 shadow-2xs">
          <span id="sb-picked-icon-thumb">${_sbIcon(pickedBaseIcon, "w-6 h-6 object-contain")}</span>
          <span class="text-[11px] font-black text-pink-800 whitespace-nowrap">換圖樣 ▾</span>
        </button>
        <input id="input-sb-name" type="text" maxlength="7" value="${_sbEsc(baseRec.name || "")}" placeholder="1~7 字基地名" class="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl border-2 border-pink-200 bg-white text-xs font-bold text-stone-800 focus:outline-none focus:border-pink-400" />
        <button id="btn-sb-save-name" type="button" class="sanrio-btn px-3 py-1.5 rounded-xl bg-pink-100 hover:bg-pink-200 border border-pink-300 text-pink-900 text-xs font-black inline-flex items-center gap-1 shrink-0">${_sbIcon("💾", "w-3.5 h-3.5 object-contain")}<span>套用</span></button>
        ${disp.isCustom ? `<button id="btn-sb-reset-name" type="button" class="sanrio-btn px-2 py-1.5 rounded-xl bg-stone-200 text-stone-700 text-xs font-black shrink-0" title="還原預設名稱">${_sbIcon("🔄", "w-3.5 h-3.5 object-contain")}</button>` : ""}
      </div>
    </div>
  ` : "";

  const decorStripHtml = (_sbRuntime.decorMode && !_sbRuntime.polaroidMode) ? `
    <div class="px-2.5 py-2 rounded-2xl bg-[#FFF9EE] border-2 border-[#ECD5A6] shadow-2xs space-y-1.5">
      <div class="flex items-center justify-between gap-2">
        <span class="text-xs font-black text-amber-900">${_sbWc("🛋️ 點家具放進基地，在畫面裡可拖曳位置！")}</span>
        <button id="btn-sb-decor-done" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-[#EAE0FA] border border-[#B99BE2] text-[#4C2A78] text-[11px] font-black shrink-0">✓ 完成佈置</button>
      </div>
      ${furnCatalog.length ? `
        <div class="flex items-center gap-2 overflow-x-auto pb-1" style="scrollbar-width:thin;">
          ${furnCatalog.map(it => {
            const on = placedIds.includes(it.id);
            return `<button type="button" data-sb-toggle-furn="${_sbEsc(it.id)}" title="${_sbEsc(it.name || "")}" class="sb-furn-toggle sanrio-btn relative shrink-0 w-13 h-13 p-1.5 rounded-2xl border-2 flex items-center justify-center ${on ? "bg-[#E6F7EE] border-[#79C7A6]" : "bg-white border-pink-200"}">
              <img src="${it.img}" alt="${_sbEsc(it.name || "")}" class="w-9 h-9 object-contain pointer-events-none" />
              <span class="absolute -top-1 -right-1 w-4 h-4 rounded-full text-[10px] font-black flex items-center justify-center border ${on ? "bg-[#C7EEDB] border-[#66B994] text-[#16543E]" : "bg-[#FFF0F6] border-[#E7B5C8] text-[#8E2A4A]"}">${on ? "✓" : "+"}</span>
            </button>`;
          }).join("")}
        </div>
      ` : `<div class="text-xs font-bold text-stone-500">先去小屋商店買可愛家具，就能一起佈置秘密基地囉！</div>`}
    </div>
  ` : "";

  const todayFmt = (typeof getTodayStr === "function") ? getTodayStr().replace(/-/g, "/") : "";

  showModal("🌳 萌寵秘密基地", `
    <div class="space-y-2">
      <!-- Slim Top Control Bar -->
      <div class="flex items-center justify-between gap-1.5 px-1">
        <button id="btn-sb-back-cottage" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-white hover:bg-pink-50 border border-pink-200 text-pink-800 text-xs font-black whitespace-nowrap shrink-0 shadow-2xs">← 回小屋</button>
        <div class="flex items-center gap-1 min-w-0">
          ${_sbIcon(disp.icon, "w-6 h-6 object-contain shrink-0")}
          <span class="text-sm sm:text-base font-black text-pink-900 truncate">${_sbEsc(disp.name)}</span>
          <button id="btn-sb-open-rename" type="button" title="自訂基地門牌" class="sanrio-btn w-6 h-6 rounded-full bg-white hover:bg-pink-50 border border-pink-200 flex items-center justify-center shrink-0">${_sbIcon("✏️", "w-3.5 h-3.5 object-contain")}</button>
        </div>
        <button id="btn-sb-toggle-decor" type="button" class="sanrio-btn px-2.5 py-1 rounded-full text-xs font-black whitespace-nowrap shrink-0 border shadow-2xs ${_sbRuntime.decorMode ? "bg-[#EAE0FA] border-[#B99BE2] text-[#4C2A78]" : "bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-900"}">${_sbRuntime.decorMode ? "✓ 完成" : "🛋️ 佈置"}</button>
      </div>

      ${renameDrawerHtml}

      <!-- Full-Bleed Cottage-Style Stage Container -->
      <div class="-mx-3 sm:-mx-5">
        <div class="${_sbRuntime.polaroidMode ? "hidden" : "flex"} items-end gap-1 px-1.5 sm:px-2 pt-1 relative z-[3] -mb-[1px]">
          ${switcherTabsHtml}
        </div>
        <div id="sb-polaroid-shell" class="relative ${_sbRuntime.polaroidMode ? "cottage-polaroid-on" : ""}">
          <div id="secret-base-stage" class="relative w-full secret-base-stage-43 overflow-hidden ${_sbRuntime.polaroidMode ? "rounded-xl border border-pink-200" : "border-y-2 border-pink-300"} select-none" style="background:${def.fallbackBg};">
            <img referrerpolicy="no-referrer" src="${def.img}" alt="${_sbEsc(disp.name)}" class="w-full h-full object-cover object-bottom pointer-events-none" onerror="this.style.opacity='0'" />
            ${buildSecretBaseParticlesHtml(def.particleType)}
            <div id="sb-activity-banner" class="hidden"></div>
            <div id="sb-theatre-bubble" class="hidden absolute top-11 left-1/2 -translate-x-1/2 z-[75] bg-white border-2 border-pink-400 rounded-2xl px-3.5 py-1.5 text-xs sm:text-sm font-black text-pink-700 shadow-lg w-max max-w-[92%] text-center leading-snug break-words" style="background-color:#ffffff;"></div>
            ${placedFurnHtml}
            ${buddiesHtml}
            <button id="btn-sb-polaroid" type="button" title="${_sbRuntime.polaroidMode ? "退出大合照模式" : "全體大合照拍立得"}" class="cottage-corner-icon absolute top-2 right-2 z-[76]">${_sbRuntime.polaroidMode ? "✕" : _sbIcon("📸", "w-6 h-6 object-contain pointer-events-none")}</button>
          </div>
          <div class="${_sbRuntime.polaroidMode ? "flex" : "hidden"} absolute bottom-2 left-3 right-3 items-center justify-between gap-2 text-[11px] font-black text-pink-800">
            <span class="inline-flex items-center gap-1 truncate">${_sbIcon(disp.icon, "w-4 h-4 object-contain")}<span>${_sbEsc(disp.name)}・全體大合照（${buddies.length} 位夥伴）</span></span>
            <span class="text-pink-500 shrink-0">${_sbEsc(todayFmt)}</span>
          </div>
        </div>
      </div>

      ${decorStripHtml}

      <!-- 4 Interactive Edutainment Party Buttons (No Cooldown) -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 ${_sbRuntime.polaroidMode ? "hidden" : ""}">
        <button id="btn-sb-theatre" type="button" class="sanrio-btn py-2 px-2 rounded-2xl bg-gradient-to-b from-[#FFF5F9] to-[#FCE6F0] hover:from-[#FFEBF3] hover:to-[#FAD4E6] border-2 border-[#EAA8C2] text-[#7A1F42] flex items-center justify-center gap-1.5 text-xs sm:text-[13px] font-black shadow-2xs">
          ${_sbIcon("💬", "w-5 h-5 object-contain shrink-0")}<span>萌寵小劇場</span>
        </button>
        <button id="btn-sb-race" type="button" class="sanrio-btn py-2 px-2 rounded-2xl bg-gradient-to-b from-[#FFF8E6] to-[#FDEAC2] hover:from-[#FFF1CE] hover:to-[#FBDF9F] border-2 border-[#E4BA68] text-[#6E4008] flex items-center justify-center gap-1.5 text-xs sm:text-[13px] font-black shadow-2xs">
          <span>🏃</span><span>萌寵大賽跑</span>
        </button>
        <button id="btn-sb-train" type="button" class="sanrio-btn py-2 px-2 rounded-2xl bg-gradient-to-b from-[#EFF8FF] to-[#D9EEFF] hover:from-[#E2F2FF] hover:to-[#C8E6FF] border-2 border-[#98C5EA] text-[#1D4E7C] flex items-center justify-center gap-1.5 text-xs sm:text-[13px] font-black shadow-2xs">
          ${_sbIcon("🚂", "w-5 h-5 object-contain shrink-0")}<span>英文接龍火車</span>
        </button>
        <button id="btn-sb-hide" type="button" class="sanrio-btn py-2 px-2 rounded-2xl bg-gradient-to-b from-[#F1FAF3] to-[#DAF2E1] hover:from-[#E4F6E9] hover:to-[#C7EBD2] border-2 border-[#8ECDA4] text-[#1E5C39] flex items-center justify-center gap-1.5 text-xs sm:text-[13px] font-black shadow-2xs">
          ${_sbIcon("🙈", "w-5 h-5 object-contain shrink-0")}<span>基地躲貓貓</span>
        </button>
      </div>

      <div class="text-center text-[11px] font-bold text-stone-500 ${_sbRuntime.polaroidMode ? "hidden" : ""}">
        目前有 <span class="font-black text-pink-700">${buddies.length}</span> 位夥伴在基地自由散步中・點夥伴也能打招呼喔！
      </div>
    </div>
  `, false, {
    onClose: () => {
      stopSecretBaseActivities();
      _sbRuntime.decorMode = false;
      _sbRuntime.polaroidMode = false;
      _sbRuntime.renameOpen = false;
      _sbRuntime.draftIcon = "";
    }
  });

  // Start natural free wandering
  if (!_sbRuntime.decorMode && !_sbRuntime.polaroidMode) {
    startSecretBaseWander();
  }

  // Bind Header & Navigation
  const backBtn = document.getElementById("btn-sb-back-cottage");
  if (backBtn) {
    backBtn.addEventListener("click", () => {
      if (typeof SFX !== "undefined") SFX.click();
      stopSecretBaseActivities();
      _sbRuntime.decorMode = false;
      _sbRuntime.polaroidMode = false;
      _sbRuntime.renameOpen = false;
      if (typeof openShopAndCottageModal === "function") openShopAndCottageModal();
    });
  }

  const openRenBtn = document.getElementById("btn-sb-open-rename");
  if (openRenBtn) {
    openRenBtn.addEventListener("click", () => {
      if (typeof SFX !== "undefined") SFX.click();
      _sbRuntime.renameOpen = !_sbRuntime.renameOpen;
      _sbRuntime.draftIcon = disp.icon;
      openSecretBaseModal(targetId);
    });
  }
  const closeRenBtn = document.getElementById("btn-sb-rename-close");
  if (closeRenBtn) {
    closeRenBtn.addEventListener("click", () => {
      if (typeof SFX !== "undefined") SFX.click();
      _sbRuntime.renameOpen = false;
      openSecretBaseModal(targetId);
    });
  }
  const pickBaseIconBtn = document.getElementById("btn-sb-pick-icon");
  if (pickBaseIconBtn) {
    pickBaseIconBtn.addEventListener("click", () => {
      if (typeof SFX !== "undefined") SFX.click();
      const inp = document.getElementById("input-sb-name");
      openNameplateIconPickerModal({
        title: "選擇秘密基地門牌圖樣",
        currentIcon: _sbRuntime.draftIcon || disp.icon,
        previewText: (inp && inp.value.trim()) || disp.name,
        fallbackName: def.defaultName,
        onSelect: (tok) => {
          _sbRuntime.draftIcon = tok;
          const th = document.getElementById("sb-picked-icon-thumb");
          if (th) th.innerHTML = _sbIcon(tok, "w-6 h-6 object-contain");
        }
      });
    });
  }
  const saveBaseNameBtn = document.getElementById("btn-sb-save-name");
  if (saveBaseNameBtn) {
    saveBaseNameBtn.addEventListener("click", () => {
      if (typeof SFX !== "undefined") SFX.win();
      const inp = document.getElementById("input-sb-name");
      const txt = inp ? inp.value.trim().slice(0, 7) : "";
      baseRec.name = txt;
      baseRec.icon = _sbRuntime.draftIcon || baseRec.icon || def.defaultIcon;
      _sbRuntime.renameOpen = false;
      _sbRuntime.draftIcon = "";
      if (typeof saveState === "function") saveState();
      openSecretBaseModal(targetId);
    });
  }
  const resetBaseNameBtn = document.getElementById("btn-sb-reset-name");
  if (resetBaseNameBtn) {
    resetBaseNameBtn.addEventListener("click", () => {
      if (typeof SFX !== "undefined") SFX.click();
      baseRec.name = "";
      baseRec.icon = "";
      _sbRuntime.renameOpen = false;
      _sbRuntime.draftIcon = "";
      if (typeof saveState === "function") saveState();
      openSecretBaseModal(targetId);
    });
  }

  // Decor mode toggle & furniture placement/drag
  const decorToggle = document.getElementById("btn-sb-toggle-decor");
  if (decorToggle) {
    decorToggle.addEventListener("click", () => {
      if (typeof SFX !== "undefined") SFX.click();
      _sbRuntime.decorMode = !_sbRuntime.decorMode;
      _sbRuntime.polaroidMode = false;
      openSecretBaseModal(targetId);
    });
  }
  const decorDone = document.getElementById("btn-sb-decor-done");
  if (decorDone) {
    decorDone.addEventListener("click", () => {
      if (typeof SFX !== "undefined") SFX.click();
      _sbRuntime.decorMode = false;
      openSecretBaseModal(targetId);
    });
  }
  document.querySelectorAll(".sb-furn-toggle").forEach(btn => {
    btn.addEventListener("click", () => {
      if (typeof SFX !== "undefined") SFX.click();
      const fid = btn.getAttribute("data-sb-toggle-furn");
      if (!fid) return;
      const idx = baseRec.placedFurniture.indexOf(fid);
      if (idx >= 0) {
        baseRec.placedFurniture.splice(idx, 1);
      } else {
        baseRec.placedFurniture.push(fid);
        if (!baseRec.furniturePos[fid]) {
          baseRec.furniturePos[fid] = { left: 22 + Math.floor(Math.random() * 48), bottom: 16 + Math.floor(Math.random() * 22) };
        }
      }
      if (typeof saveState === "function") saveState();
      openSecretBaseModal(targetId);
    });
  });

  if (_sbRuntime.decorMode) {
    const stageEl = document.getElementById("secret-base-stage");
    stageEl && stageEl.querySelectorAll(".sb-furn-item").forEach(itemEl => {
      itemEl.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        const fid = itemEl.getAttribute("data-sb-furn");
        const rect = stageEl.getBoundingClientRect();
        itemEl.setPointerCapture && itemEl.setPointerCapture(e.pointerId);
        const onMove = (ev) => {
          const lp = Math.max(2, Math.min(84, ((ev.clientX - rect.left) / rect.width) * 100 - 6));
          const bp = Math.max(2, Math.min(54, ((rect.bottom - ev.clientY) / rect.height) * 100 - 5));
          itemEl.style.left = `${lp.toFixed(1)}%`;
          itemEl.style.bottom = `${bp.toFixed(1)}%`;
          itemEl.style.zIndex = String(Math.max(10, 44 - Math.round(bp)));
          baseRec.furniturePos[fid] = { left: Math.round(lp), bottom: Math.round(bp) };
        };
        const onUp = () => {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          if (typeof saveState === "function") saveState();
        };
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
      });
    });
  }

  // Destination switcher tabs
  document.querySelectorAll(".sb-switch-pill").forEach(btn => {
    btn.addEventListener("click", () => {
      const nextId = btn.getAttribute("data-sb-switch");
      if (!nextId || nextId === targetId) return;
      const info = prog.details.find(d => d.def.id === nextId);
      if (info && !info.unlocked) {
        if (typeof SFX !== "undefined") SFX.click();
        setSecretBaseBanner(`🔒 ${info.def.defaultName}：${info.def.unlockText}（${info.progressHint}）`, "bg-white border-amber-400 text-amber-900");
        return;
      }
      if (typeof SFX !== "undefined") SFX.win();
      _sbRuntime.renameOpen = false;
      openSecretBaseModal(nextId);
    });
  });

  // Polaroid Group Photo toggle
  const polaroidBtn = document.getElementById("btn-sb-polaroid");
  if (polaroidBtn) {
    polaroidBtn.addEventListener("click", () => {
      if (typeof SFX !== "undefined") SFX.click();
      _sbRuntime.polaroidMode = !_sbRuntime.polaroidMode;
      _sbRuntime.decorMode = false;
      openSecretBaseModal(targetId);
      if (_sbRuntime.polaroidMode && typeof confetti === "function") {
        confetti({ particleCount: 28, spread: 50, origin: { y: 0.45 } });
      }
    });
  }

  // Buddy tap-to-greet (uses clean top bubble in idle mode)
  const tapGreetings = [
    { txt: "Hi! 今天一起加油喔！", en: "Hi!" },
    { txt: "在秘密基地自由散步好開心呀～", en: "" },
    { txt: "You're awesome! 小主人最棒了！", en: "You're awesome!" },
    { txt: "摸摸我～我們來玩大賽跑或躲貓貓吧！", en: "" }
  ];
  const stageNode = document.getElementById("secret-base-stage");
  if (stageNode) {
    stageNode.querySelectorAll(".sb-buddy-node").forEach(el => {
      el.addEventListener("click", () => {
        if (_sbRuntime.mode !== "idle" || _sbRuntime.decorMode) return;
        const uid = el.getAttribute("data-sb-uid");
        const b = buddies.find(x => x.uid === uid);
        if (!b) return;
        if (typeof SFX !== "undefined") SFX.click();
        el.classList.add("sb-hop-fast");
        _sbLater(() => el.classList.remove("sb-hop-fast"), 750);
        const g = tapGreetings[Math.floor(Math.random() * tapGreetings.length)];
        showSecretBaseTopBubble(b.name, g.txt, g.en);
      });
    });
  }

  // Bind 4 Interactive Party Buttons
  const btnTheatre = document.getElementById("btn-sb-theatre");
  if (btnTheatre) btnTheatre.addEventListener("click", startSecretBaseTheatre);
  const btnRace = document.getElementById("btn-sb-race");
  if (btnRace) btnRace.addEventListener("click", startSecretBaseRace);
  const btnTrain = document.getElementById("btn-sb-train");
  if (btnTrain) btnTrain.addEventListener("click", startSecretBaseWordTrain);
  const btnHide = document.getElementById("btn-sb-hide");
  if (btnHide) btnHide.addEventListener("click", startSecretBaseHideAndSeek);
}
