// ============================================================
// game_secret_base.js — v6.49.0
// 1) Shared 4-column Nameplate Icon Picker Modal (Classic + Owned Pets)
// 2) Standalone 4:3 Secret Base (萌寵秘密基地, 3 Unlockable Destinations)
//    - Independent Nameplate & Furniture Layout per Base
//    - 6~11 Scaled Buddies in 2 Staggered Depth Rows
//    - 4 No-Cooldown Edutainment Party Modes + Polaroid Group Photo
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
    unlockText: "擁有 4 隻以上小屋寵物",
    shortLock: "4 隻寵物",
    themeAccent: "#7A4B1E",
    pillBg: "bg-[#FFF5E2] border-[#E3BE85] text-[#6E4014]",
    hideSpots: [
      { id: "spot_slide", left: 17, bottom: 38, label: "木頭溜滑梯後方" },
      { id: "spot_window", left: 50, bottom: 52, label: "花環圓窗下" },
      { id: "spot_root", left: 79, bottom: 34, label: "樹根小洞裡" }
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
    unlockText: "星光友誼 Lv.8 或擁有 6 隻寵物",
    shortLock: "友誼Lv.8 / 6寵",
    themeAccent: "#9E2A4F",
    pillBg: "bg-[#FFF0F5] border-[#EAA5BE] text-[#8A2246]",
    hideSpots: [
      { id: "spot_teepee", left: 18, bottom: 44, label: "蕾絲小帳篷裡" },
      { id: "spot_fence", left: 48, bottom: 50, label: "草莓籬笆後面" },
      { id: "spot_mailbox", left: 86, bottom: 42, label: "花園小信箱旁" }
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
    unlockText: "星光友誼 Lv.15 或擁有 8 隻寵物",
    shortLock: "友誼Lv.15 / 8寵",
    themeAccent: "#2A5488",
    pillBg: "bg-[#EEF7FF] border-[#9EC8EE] text-[#214D7D]",
    hideSpots: [
      { id: "spot_cloud_l", left: 19, bottom: 44, label: "左邊棉花雲後面" },
      { id: "spot_rail", left: 48, bottom: 48, label: "星星欄杆後方" },
      { id: "spot_canopy", left: 79, bottom: 42, label: "蕾絲星星紗帳裡" }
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

// ---------- Secret Base State & Progression ----------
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
      progressHint = unlocked ? "已解鎖" : `目前寵物 ${ownedPetCount}/4`;
    } else if (def.id === "base_garden") {
      unlocked = bondLv >= 8 || ownedPetCount >= 6;
      progressHint = unlocked ? "已解鎖" : `友誼 Lv.${bondLv}/8 或 寵物 ${ownedPetCount}/6`;
    } else if (def.id === "base_cloud") {
      unlocked = bondLv >= 15 || ownedPetCount >= 8;
      progressHint = unlocked ? "已解鎖" : `友誼 Lv.${bondLv}/15 或 寵物 ${ownedPetCount}/8`;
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

// Compute 2 staggered depth rows on the lower 52%~55% open floor
function computeSecretBaseSlots(count) {
  const backCount = Math.floor(count / 2);
  const frontCount = count - backCount;
  const slots = [];
  const spreadRow = (n, bottomBase, zBase, scale, jitterY) => {
    if (n <= 0) return;
    const minX = n >= 5 ? 9 : 14;
    const maxX = n >= 5 ? 81 : 76;
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0.5 : i / (n - 1);
      const left = Math.round(minX + (maxX - minX) * t);
      const bottom = bottomBase + ((i % 2 === 0) ? 0 : jitterY);
      slots.push({ left, bottom, z: zBase - (bottom - bottomBase), scale, face: left > 50 ? -1 : 1 });
    }
  };
  spreadRow(backCount, 24, 34, 0.92, 3);
  spreadRow(frontCount, 6, 46, 1.0, 4);
  return slots;
}

// ---------- Runtime Controller & Activity Cleanup ----------
let _sbRuntime = {
  timers: [],
  rafId: null,
  mode: "idle", // idle | theatre | race | train | hide
  decorMode: false,
  polaroidMode: false,
  renameOpen: false,
  draftIcon: "",
  activeBaseId: "base_treehouse",
  buddies: [],
  slots: [],
  bubbleQueue: []
};

function stopSecretBaseActivities() {
  _sbRuntime.timers.forEach(id => clearTimeout(id));
  _sbRuntime.timers = [];
  if (_sbRuntime.rafId) {
    cancelAnimationFrame(_sbRuntime.rafId);
    _sbRuntime.rafId = null;
  }
  _sbRuntime.mode = "idle";
  const stage = document.getElementById("secret-base-stage");
  if (stage) {
    stage.querySelectorAll(".sb-fx-layer, .sb-bubble-node, .sb-race-track-fx, .sb-train-card, .sb-hide-spot").forEach(el => el.remove());
  }
  const banner = document.getElementById("sb-activity-banner");
  if (banner) {
    banner.classList.add("hidden");
    banner.innerHTML = "";
  }
}

function _sbLater(fn, ms) {
  const id = setTimeout(fn, ms);
  _sbRuntime.timers.push(id);
  return id;
}

// Show speech bubble anchored to a buddy (max 2 visible simultaneously)
function showSecretBaseBubble(uid, htmlText, durationMs = 3200, speakEnText = "") {
  const stage = document.getElementById("secret-base-stage");
  if (!stage) return;
  const buddyEl = stage.querySelector(`[data-sb-uid="${uid}"]`);
  if (!buddyEl) return;

  // Enforce max 2 bubbles visible simultaneously
  const existing = Array.from(stage.querySelectorAll(".sb-bubble-node"));
  while (existing.length >= 2) {
    const oldest = existing.shift();
    if (oldest) oldest.remove();
  }

  const leftPct = parseFloat(buddyEl.style.left || "50");
  const bottomPct = parseFloat(buddyEl.style.bottom || "20");
  const clampedLeft = Math.max(16, Math.min(84, leftPct + 5));
  const topBottom = Math.min(78, bottomPct + 18);

  const bub = document.createElement("div");
  bub.className = "sb-bubble-node absolute z-[72] bg-white/96 border-2 border-pink-300 rounded-2xl px-2.5 py-1 text-[11px] sm:text-xs font-black text-pink-900 shadow-md max-w-[66%] leading-snug text-center transition-opacity duration-300";
  bub.style.left = `${clampedLeft}%`;
  bub.style.bottom = `${topBottom}%`;
  bub.style.transform = "translateX(-50%)";
  bub.innerHTML = speakEnText
    ? `<span class="inline-flex items-center gap-1 flex-wrap justify-center"><span>${htmlText}</span><button type="button" data-sb-speak="${_sbEsc(speakEnText)}" class="sb-speak-btn inline-flex items-center justify-center w-5 h-5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[10px] shrink-0" title="聽英文發音">🔊</button></span>`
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
    _sbLater(() => bub.remove(), 320);
  }, durationMs);
}

function setSecretBaseBanner(html, accentCls = "bg-white/95 border-pink-300 text-pink-800") {
  const banner = document.getElementById("sb-activity-banner");
  if (!banner) return;
  banner.className = `absolute top-2 left-1/2 -translate-x-1/2 z-[74] px-3 py-1 rounded-full border-2 shadow-md text-xs sm:text-sm font-black whitespace-nowrap max-w-[92%] truncate ${accentCls}`;
  banner.innerHTML = html;
  banner.classList.remove("hidden");
}

function restoreSecretBaseFormation() {
  const stage = document.getElementById("secret-base-stage");
  if (!stage) return;
  _sbRuntime.buddies.forEach((b, i) => {
    const el = stage.querySelector(`[data-sb-uid="${b.uid}"]`);
    const slot = _sbRuntime.slots[i];
    if (!el || !slot) return;
    el.style.transition = "left 0.65s ease, bottom 0.65s ease, opacity 0.4s ease, transform 0.4s ease";
    el.style.left = `${slot.left}%`;
    el.style.bottom = `${slot.bottom}%`;
    el.style.zIndex = String(slot.z);
    el.style.opacity = "1";
    el.classList.remove("sb-hop-fast", "sb-racing-waddle", "sb-boost-glow");
    const inner = el.querySelector(".sb-buddy-inner");
    if (inner) inner.style.transform = `scaleX(${slot.face})`;
  });
}

// ---------- Activity 1: 💬 萌寵小劇場 ----------
function startSecretBaseTheatre() {
  stopSecretBaseActivities();
  restoreSecretBaseFormation();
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
        { who: a, text: "陽光從圓圓窗戶照進來，好暖和呀！", en: "" },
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
  setSecretBaseBanner(_sbWc("💬 萌寵小劇場開演囉！"), "bg-[#FFF2F8] border-pink-300 text-pink-800");

  lines.forEach((line, idx) => {
    _sbLater(() => {
      const stage = document.getElementById("secret-base-stage");
      const el = stage && stage.querySelector(`[data-sb-uid="${line.who.uid}"]`);
      if (el) {
        el.classList.add("sb-hop-fast");
        _sbLater(() => el.classList.remove("sb-hop-fast"), 900);
      }
      if (typeof SFX !== "undefined") SFX.click();
      showSecretBaseBubble(line.who.uid, `<span class="text-pink-600">${_sbEsc(line.who.shortName)}：</span>${_sbEsc(line.text)}`, 3300, line.en);
    }, idx * 2900 + 250);
  });

  _sbLater(() => {
    if (_sbRuntime.mode === "theatre") {
      setSecretBaseBanner(_sbWc("✨ 小劇場謝幕！再點一次看新故事"), "bg-amber-50 border-amber-300 text-amber-900");
      _sbRuntime.mode = "idle";
    }
  }, lines.length * 2900 + 1800);
}

// ---------- Activity 2: 🏃 萌寵大賽跑 (13~15s, 3-Act Pacing, Right-to-Left) ----------
function startSecretBaseRace() {
  stopSecretBaseActivities();
  _sbRuntime.mode = "race";
  if (typeof SFX !== "undefined") SFX.click();

  const stage = document.getElementById("secret-base-stage");
  if (!stage) return;
  const buddies = _sbRuntime.buddies;
  const total = buddies.length;
  // Dynamic racer count: 6-7 -> 3, 8-9 -> 4, 10-11 -> 5
  const racerCount = total >= 10 ? 5 : (total >= 8 ? 4 : Math.min(3, total));
  const shuffled = [...buddies].sort(() => Math.random() - 0.5);
  const racers = shuffled.slice(0, racerCount);
  const spectators = shuffled.slice(racerCount);

  // Add finish line & lane markers
  const trackFx = document.createElement("div");
  trackFx.className = "sb-race-track-fx absolute inset-0 pointer-events-none z-[18]";
  trackFx.innerHTML = `
    <div class="absolute left-[10%] bottom-[8%] h-[40%] w-2.5 rounded-full opacity-85" style="background:repeating-linear-gradient(180deg,#fff 0 6px,#f472b6 6px 12px);border:1px solid rgba(236,72,153,0.45);"></div>
    <div class="absolute left-[6.5%] bottom-[49%] px-1.5 py-0.5 rounded-full bg-white/95 border border-pink-300 text-[10px] font-black text-pink-700 shadow-2xs">🏁 終點</div>
  `;
  stage.appendChild(trackFx);

  // Assign lanes (bottom % from 11% to 38%)
  const laneBottoms = racerCount === 3
    ? [12, 23, 34]
    : (racerCount === 4 ? [10, 19, 28, 37] : [9, 16, 23, 30, 37]);

  // Position racers on the right (84%) facing left
  const racerState = racers.map((r, i) => {
    const el = stage.querySelector(`[data-sb-uid="${r.uid}"]`);
    const b = laneBottoms[i];
    if (el) {
      el.style.transition = "left 0.45s ease, bottom 0.45s ease";
      el.style.left = "83%";
      el.style.bottom = `${b}%`;
      el.style.zIndex = String(52 - Math.round(b));
      const inner = el.querySelector(".sb-buddy-inner");
      if (inner) inner.style.transform = "scaleX(-1)";
    }
    return {
      buddy: r,
      el,
      laneBottom: b,
      x: 83,
      baseSpeed: 5.8 + Math.random() * 1.4, // % per second
      pausedUntil: 0,
      boostUntil: 0
    };
  });

  // Position spectators on top & bottom sidelines
  spectators.forEach((sp, i) => {
    const el = stage.querySelector(`[data-sb-uid="${sp.uid}"]`);
    if (!el) return;
    const isTop = i % 2 === 0;
    const idxInRow = Math.floor(i / 2);
    const leftPos = Math.min(82, 22 + idxInRow * 22);
    el.style.transition = "left 0.5s ease, bottom 0.5s ease";
    el.style.left = `${leftPos}%`;
    el.style.bottom = isTop ? "46%" : "2%";
    el.style.zIndex = isTop ? "22" : "60";
    const inner = el.querySelector(".sb-buddy-inner");
    if (inner) inner.style.transform = "scaleX(1)";
  });

  const cheers = [
    { txt: "Go! Go! Go! 加油！", en: "Go! Go! Go!" },
    { txt: "You can do it! 衝呀！", en: "You can do it!" },
    { txt: "Keep going! 快到終點了！", en: "Keep going!" },
    { txt: "Way to go! 跑得好快！", en: "Way to go!" }
  ];

  // Act 1: Countdown (0 ~ 2.0s)
  setSecretBaseBanner("🏁 Ready...", "bg-amber-50 border-amber-300 text-amber-900");
  _sbLater(() => setSecretBaseBanner("🏁 Ready... Set...", "bg-pink-50 border-pink-300 text-pink-800"), 750);
  _sbLater(() => {
    if (_sbRuntime.mode !== "race") return;
    if (typeof SFX !== "undefined") SFX.win();
    setSecretBaseBanner("🚀 GO! 萌寵大賽跑開始！", "bg-[#FFF0C8] border-amber-400 text-amber-950");

    // Disable CSS left transition for smooth RAF animation
    racerState.forEach(rs => {
      if (rs.el) {
        rs.el.style.transition = "bottom 0.25s ease";
        rs.el.classList.add("sb-racing-waddle");
      }
    });

    // Sideline cheer #1
    if (spectators.length) {
      const ch = cheers[Math.floor(Math.random() * cheers.length)];
      showSecretBaseBubble(spectators[0].uid, ch.txt, 2400);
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
      const dt = Math.min(0.08, (now - lastTs) / 1000);
      lastTs = now;
      const elapsed = (now - startTs) / 1000;

      // Act 2 (~3.2s): Funny mid-race event on a random racer
      if (!funnyDone && elapsed >= 3.2) {
        funnyDone = true;
        const victim = racerState[Math.floor(Math.random() * racerState.length)];
        victim.pausedUntil = now + 1150;
        const funnyLines = ["哎呀！踩到小花停一下！", "等等！被香氣吸引住了～", "哇！跳起來閃過小雲朵！"];
        showSecretBaseBubble(victim.buddy.uid, funnyLines[Math.floor(Math.random() * funnyLines.length)], 2000);
      }

      // Mid-race sideline cheer #2 (~5.4s)
      if (!cheer2Done && elapsed >= 5.4 && spectators.length) {
        cheer2Done = true;
        const sp = spectators[Math.floor(Math.random() * spectators.length)];
        const ch = cheers[(Math.floor(Math.random() * cheers.length) + 1) % cheers.length];
        showSecretBaseBubble(sp.uid, ch.txt, 2200);
      }

      // Act 3 (~6.2s): Falling 🌟 星星加速帶 on the trailing racer's lane for 1.5s boost & overtake!
      if (!boostDone && elapsed >= 6.2) {
        boostDone = true;
        // Trailing racer has the largest x (furthest from left finish line)
        const trailer = [...racerState].sort((a, b) => b.x - a.x)[0];
        if (trailer) {
          trailer.boostUntil = now + 1700;
          if (trailer.el) trailer.el.classList.add("sb-boost-glow");
          const pad = document.createElement("div");
          pad.className = "sb-fx-layer absolute z-[19] px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-300 via-yellow-200 to-pink-200 border border-amber-400 text-[10px] font-black text-amber-950 shadow animate-bounce pointer-events-none";
          pad.style.left = `${Math.max(18, trailer.x - 8)}%`;
          pad.style.bottom = `${trailer.laneBottom}%`;
          pad.textContent = "🌟 星星加速帶!";
          stage.appendChild(pad);
          _sbLater(() => pad.remove(), 1750);
          setSecretBaseBanner(`🌟 星星加速帶降臨！${trailer.buddy.shortName} 逆轉衝刺！`, "bg-gradient-to-r from-[#FFF4C8] to-[#FCE2EE] border-amber-400 text-amber-950");
          showSecretBaseBubble(trailer.buddy.uid, "Super Star Boost! 衝呀！", 1900);
        }
      }

      // Update positions
      let winner = null;
      racerState.forEach(rs => {
        let spd = rs.baseSpeed + Math.sin(elapsed * 3.1 + rs.laneBottom) * 0.9;
        if (now < rs.pausedUntil) spd = 0.4;
        else if (now < rs.boostUntil) spd = 16.5;
        else if (rs.el) rs.el.classList.remove("sb-boost-glow");

        rs.x = Math.max(finishX, rs.x - spd * dt);
        if (rs.el) rs.el.style.left = `${rs.x.toFixed(2)}%`;
        if (rs.x <= finishX && !winner) winner = rs;
      });

      if (winner || elapsed >= 11.2) {
        finished = true;
        if (!winner) winner = [...racerState].sort((a, b) => a.x - b.x)[0];
        racerState.forEach(rs => {
          if (rs.el) rs.el.classList.remove("sb-racing-waddle", "sb-boost-glow");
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
        setSecretBaseBanner(`👑 Bravo! 冠軍是 ${winner.buddy.shortName}！`, "bg-gradient-to-r from-[#FFF0C2] to-[#FAD9E6] border-[#DF8EAA] text-[#7A2044]");
        showSecretBaseBubble(winner.buddy.uid, "Yay! Bravo! 謝謝大家幫我加油！", 2800);

        // Return to cozy formation after celebration (~14.5s total)
        _sbLater(() => {
          if (_sbRuntime.mode === "race") {
            stopSecretBaseActivities();
            restoreSecretBaseFormation();
          }
        }, 3200);
        return;
      }

      _sbRuntime.rafId = requestAnimationFrame(tick);
    };
    _sbRuntime.rafId = requestAnimationFrame(tick);
  }, 1600);
}

// ---------- Activity 3: 🚂 英文接龍小火車 (Linked to SPELL_BANK) ----------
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

  // Try up to 24 random starts from primaryPool (or fullPool) to find a full clean chain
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
  const trainLen = Math.min(6, Math.max(4, Math.min(5, buddies.length)));
  const chain = buildEnglishWordChain(trainLen);
  const trainBuddies = buddies.slice(0, chain.length);
  const spectators = buddies.slice(chain.length);

  // Arrange train buddies in a neat 2-row S-curve or single row across the open floor
  const n = trainBuddies.length;
  trainBuddies.forEach((b, i) => {
    const el = stage.querySelector(`[data-sb-uid="${b.uid}"]`);
    if (!el) return;
    const wordObj = chain[i];
    const wUp = String(wordObj.w || "").toUpperCase();
    const firstCh = wUp.slice(0, 1);
    const midCh = wUp.length > 2 ? wUp.slice(1, -1) : "";
    const lastCh = wUp.length > 1 ? wUp.slice(-1) : "";

    const minX = 7;
    const maxX = 81;
    const leftPct = n === 1 ? 45 : Math.round(minX + (maxX - minX) * (i / (n - 1)));
    const bottomPct = (i % 2 === 0) ? 14 : 26;

    el.style.transition = "left 0.6s ease, bottom 0.6s ease";
    el.style.left = `${leftPct}%`;
    el.style.bottom = `${bottomPct}%`;
    el.style.zIndex = String(50 - bottomPct);
    const inner = el.querySelector(".sb-buddy-inner");
    if (inner) inner.style.transform = "scaleX(1)";

    // Attach tappable word card above each carriage buddy
    const card = document.createElement("button");
    card.type = "button";
    card.className = "sb-train-card absolute -top-9 left-1/2 -translate-x-1/2 z-[70] px-2 py-0.5 rounded-xl bg-white/96 hover:bg-amber-50 border-2 border-amber-300 shadow-md text-center whitespace-nowrap active:scale-95 transition-transform";
    card.innerHTML = `
      <div class="text-[11px] sm:text-xs font-black tracking-wide leading-tight">
        <span class="text-rose-600 underline decoration-2">${_sbEsc(firstCh)}</span><span class="text-stone-800">${_sbEsc(midCh)}</span><span class="text-sky-600 underline decoration-2">${_sbEsc(lastCh)}</span>
      </div>
      <div class="text-[9.5px] font-bold text-stone-500 leading-tight">${_sbEsc(wordObj.zh || "")} 🔊</div>
    `;
    card.addEventListener("click", (e) => {
      e.stopPropagation();
      if (typeof speakText === "function") speakText(wordObj.w, "en-US", 0.9);
      el.classList.add("sb-hop-fast");
      _sbLater(() => el.classList.remove("sb-hop-fast"), 700);
    });
    el.appendChild(card);
  });

  // Spectators wave from top edge
  spectators.forEach((sp, i) => {
    const el = stage.querySelector(`[data-sb-uid="${sp.uid}"]`);
    if (!el) return;
    el.style.transition = "left 0.5s ease, bottom 0.5s ease";
    el.style.left = `${14 + i * 16}%`;
    el.style.bottom = "44%";
    el.style.zIndex = "22";
  });

  const gradeLbl = (typeof CLOUD_GRADE !== "undefined" && CLOUD_GRADE) ? CLOUD_GRADE.replace("G", "") + "年級" : "";
  setSecretBaseBanner(_sbWc(`🚂 英文接龍小火車（${gradeLbl}）點字卡聽發音！`), "bg-[#FFF7E2] border-amber-300 text-amber-950");
}

// ---------- Activity 4: 🙈 基地躲貓貓 ----------
function startSecretBaseHideAndSeek() {
  stopSecretBaseActivities();
  restoreSecretBaseFormation();
  _sbRuntime.mode = "hide";
  if (typeof SFX !== "undefined") SFX.click();

  const stage = document.getElementById("secret-base-stage");
  if (!stage) return;
  const def = SECRET_BASE_DEFS.find(d => d.id === _sbRuntime.activeBaseId) || SECRET_BASE_DEFS[0];
  const buddies = _sbRuntime.buddies;
  const hiders = [...buddies].sort(() => Math.random() - 0.5).slice(0, Math.min(3, def.hideSpots.length, buddies.length));
  const foundSet = new Set();

  const peekQuotes = [
    { txt: "Peek-a-boo! 找到我囉！", en: "Peek-a-boo!" },
    { txt: "You found me! 好眼力喔！", en: "You found me!" },
    { txt: "哈哈～一舉兩得，既好玩又開心！", en: "" },
    { txt: "Surprise! 被你發現秘密角落了！", en: "Surprise!" }
  ];

  hiders.forEach((h, idx) => {
    const spot = def.hideSpots[idx];
    const el = stage.querySelector(`[data-sb-uid="${h.uid}"]`);
    if (el) {
      el.style.transition = "opacity 0.35s ease";
      el.style.opacity = "0";
      el.style.left = `${Math.max(8, Math.min(82, spot.left - 5))}%`;
      el.style.bottom = `${Math.max(8, spot.bottom - 14)}%`;
    }
    const marker = document.createElement("button");
    marker.type = "button";
    marker.className = "sb-hide-spot absolute z-[68] px-2.5 py-1 rounded-full bg-white/95 hover:bg-pink-50 border-2 border-pink-300 shadow-md text-xs font-black text-pink-700 animate-bounce active:scale-95";
    marker.style.left = `${spot.left}%`;
    marker.style.bottom = `${spot.bottom}%`;
    marker.style.transform = "translateX(-50%)";
    marker.innerHTML = `✨ 好像有人躲在這...`;
    marker.addEventListener("click", (e) => {
      e.stopPropagation();
      if (foundSet.has(h.uid)) return;
      foundSet.add(h.uid);
      marker.remove();
      if (typeof SFX !== "undefined") SFX.win();
      if (el) {
        el.style.opacity = "1";
        el.classList.add("sb-hop-fast");
        _sbLater(() => el.classList.remove("sb-hop-fast"), 900);
      }
      const q = peekQuotes[idx % peekQuotes.length];
      showSecretBaseBubble(h.uid, `<span class="text-pink-600">${_sbEsc(h.shortName)}：</span>${_sbEsc(q.txt)}`, 3000, q.en);
      if (foundSet.size >= hiders.length) {
        if (typeof confetti === "function") confetti({ particleCount: 45, spread: 60, origin: { y: 0.5 } });
        setSecretBaseBanner("🎉 全部找到囉！你是最棒的尋寶王！", "bg-gradient-to-r from-[#FFF0C2] to-[#FAD9E6] border-[#DF8EAA] text-[#7A2044]");
        _sbLater(() => {
          if (_sbRuntime.mode === "hide") {
            _sbRuntime.mode = "idle";
            restoreSecretBaseFormation();
          }
        }, 2800);
      } else {
        setSecretBaseBanner(`🙈 找到 ${foundSet.size}/${hiders.length} 位小夥伴！繼續找找看～`, "bg-pink-50 border-pink-300 text-pink-800");
      }
    });
    stage.appendChild(marker);
  });

  setSecretBaseBanner(`🙈 基地躲貓貓！有 ${hiders.length} 位小夥伴躲起來了，點閃亮處找出來！`, "bg-[#FFF2F8] border-pink-300 text-pink-800");
}

// ---------- Secret Base Furniture & Ambient Particles ----------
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

// ---------- Open Standalone Secret Base Modal ----------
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
          收集 4 隻小屋寵物，就能開啟超寬敞的 4:3 專屬秘密基地！所有英雄與寵物夥伴都會在這裡集合玩大賽跑、英文接龍小火車和躲貓貓喔！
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

  // Resolve target base (must be unlocked)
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
  _sbRuntime.slots = slots;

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

  // Buddies HTML (scaled down ~75%-82% for 6~11 buddies on 4:3 stage)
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

  // Destination switcher pills (3 compact pills)
  const switcherPillsHtml = prog.details.map(d => {
    const isAct = d.def.id === targetId;
    return `
      <button type="button" data-sb-switch="${d.def.id}" class="sb-switch-pill sanrio-btn flex-1 min-w-0 px-2 py-1.5 rounded-2xl border-2 text-[11px] sm:text-xs font-black inline-flex items-center justify-center gap-1 transition-all ${isAct ? "bg-[#FCE6F0] border-[#DF84A8] text-[#7A1F42] shadow-xs" : (d.unlocked ? "bg-white hover:bg-pink-50/70 border-pink-200 text-stone-700" : "bg-stone-100/90 border-stone-200 text-stone-400")}">
        ${d.unlocked ? _sbIcon(d.def.defaultIcon, "w-4 h-4 object-contain shrink-0") : _sbIcon("🔒", "w-3.5 h-3.5 object-contain shrink-0")}
        <span class="truncate">${_sbEsc(d.def.shortName)}</span>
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
    <div class="space-y-2.5">
      <!-- Dedicated Full-Width Nameplate Header -->
      <div class="flex items-center justify-between gap-2 px-2.5 py-2 rounded-2xl border-2 border-pink-200 bg-gradient-to-r from-[#FFF5F9] via-[#FFF9EE] to-[#F0F8FF] shadow-2xs">
        <button id="btn-sb-back-cottage" type="button" class="sanrio-btn px-2.5 py-1.5 rounded-xl bg-white hover:bg-pink-50 border border-pink-200 text-pink-800 text-xs font-black whitespace-nowrap shrink-0">← 回小屋</button>
        <div class="flex items-center gap-1.5 min-w-0">
          ${_sbIcon(disp.icon, "w-7 h-7 object-contain shrink-0")}
          <span class="text-sm sm:text-base font-black text-pink-900 truncate">${_sbEsc(disp.name)}</span>
          <button id="btn-sb-open-rename" type="button" title="自訂基地門牌" class="sanrio-btn w-7 h-7 rounded-full bg-white hover:bg-pink-50 border border-pink-200 flex items-center justify-center shrink-0">${_sbIcon("✏️", "w-3.5 h-3.5 object-contain")}</button>
        </div>
        <button id="btn-sb-toggle-decor" type="button" class="sanrio-btn px-2.5 py-1.5 rounded-xl text-xs font-black whitespace-nowrap shrink-0 border ${_sbRuntime.decorMode ? "bg-[#EAE0FA] border-[#B99BE2] text-[#4C2A78]" : "bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-900"}">${_sbRuntime.decorMode ? "✓ 完成" : "🛋️ 佈置"}</button>
      </div>

      ${renameDrawerHtml}

      <!-- 3 Destination Switcher Pills -->
      <div class="flex items-center gap-1.5 ${_sbRuntime.polaroidMode ? "hidden" : ""}">
        ${switcherPillsHtml}
      </div>

      <!-- 4:3 Secret Base Stage -->
      <div class="-mx-3 sm:-mx-5">
        <div id="sb-polaroid-shell" class="relative ${_sbRuntime.polaroidMode ? "cottage-polaroid-on" : ""}">
          <div id="secret-base-stage" class="relative w-full secret-base-stage-43 overflow-hidden ${_sbRuntime.polaroidMode ? "rounded-xl border border-pink-200" : "border-y-2 border-pink-300"} select-none" style="background:${def.fallbackBg};">
            <img referrerpolicy="no-referrer" src="${def.img}" alt="${_sbEsc(disp.name)}" class="w-full h-full object-cover object-bottom pointer-events-none" onerror="this.style.opacity='0'" />
            ${buildSecretBaseParticlesHtml(def.particleType)}
            <div id="sb-activity-banner" class="hidden"></div>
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
        目前有 <span class="font-black text-pink-700">${buddies.length}</span> 位夥伴在基地集合中・所有互動皆免費不限次數，點夥伴也能打招呼喔！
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

  // Drag placed furniture in decor mode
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

  // Destination switcher pills
  document.querySelectorAll(".sb-switch-pill").forEach(btn => {
    btn.addEventListener("click", () => {
      const nextId = btn.getAttribute("data-sb-switch");
      if (!nextId || nextId === targetId) return;
      const info = prog.details.find(d => d.def.id === nextId);
      if (info && !info.unlocked) {
        if (typeof SFX !== "undefined") SFX.click();
        setSecretBaseBanner(`🔒 ${info.def.defaultName}：${info.def.unlockText}（${info.progressHint}）`, "bg-amber-50 border-amber-300 text-amber-900");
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

  // Buddy tap-to-greet (in idle mode)
  const tapGreetings = [
    { txt: "Hi! 今天一起加油喔！", en: "Hi!" },
    { txt: "在秘密基地玩好開心呀～", en: "" },
    { txt: "You're awesome! 小主人最棒了！", en: "You're awesome!" },
    { txt: "摸摸我～我們來玩大賽跑吧！", en: "" }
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
        _sbLater(() => el.classList.remove("sb-hop-fast"), 700);
        const g = tapGreetings[Math.floor(Math.random() * tapGreetings.length)];
        showSecretBaseBubble(uid, `<span class="text-pink-600">${_sbEsc(b.shortName)}：</span>${_sbEsc(g.txt)}`, 2600, g.en);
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
