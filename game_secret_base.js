// ============================================================
// game_secret_base.js — v6.49.2
// 1) Shared 4-column Nameplate Icon Picker Modal (Classic + Owned Pets)
// 2) Full-Screen 4:3 Secret Base (萌寵秘密基地, 3 Unlockable Destinations)
//    - Independent Staggered Free-Wandering Engine (4~5 concurrent walkers + breathing idle)
//    - Per-Buddy Native Facing Map (fixes Pony backwards running) & Special Micro-Actions
//    - Ambient Idle Chatter (Click-only TTS) & 100% Watercolor Icon Engine
//    - Natural Walk-In & Seamless Walk-Off for Race (max 4 racers, slower pace, clear lanes) & Word Train
//    - Scheme-1 Clue-Based Hide-and-Seek with Frameless Transparent Floor Props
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

// Native sprite facing direction: 1 = faces right by default, -1 = faces left by default
const SB_NATIVE_FACE = {
  pet_lucky_pony: -1
};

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
      { token: "🧺", label: "編織小籃子" },
      { token: "🪴", label: "蓬鬆小盆栽" },
      { token: "📦", label: "秘密木頭箱" },
      { token: "🍮", label: "大布丁抱枕" }
    ],
    emptySurprises: [
      { icon: "🍀", text: "咦～這裡藏著一片幸運四葉草！再找找看喔！" },
      { icon: "🌼", text: "沙沙～原來是小花在隨風跳舞，夥伴不在這裡喔！" }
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
      { token: "🌿", label: "草莓小草叢" },
      { token: "🧺", label: "野餐小提籃" },
      { token: "🌼", label: "香香大花叢" },
      { token: "🍓", label: "大草莓籃子" }
    ],
    emptySurprises: [
      { icon: "🌸", text: "哇～發現一朵香噴噴的小花！再找找其他地方吧！" },
      { icon: "🦋", text: "噗～飛出一隻小蝴蝶，夥伴躲在別處喔！" }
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
      { token: "☁️", label: "蓬蓬棉花雲" },
      { token: "⭐", label: "星星大抱枕" },
      { token: "🎁", label: "雲朵禮物盒" },
      { token: "🌙", label: "彎彎月亮枕" }
    ],
    emptySurprises: [
      { icon: "🍬", text: "閃亮亮～這裡藏著一把星光糖果，夥伴在別的地方喔！" },
      { icon: "🎈", text: "軟綿綿～飄出一顆小氣球，快點點別處找找看！" }
    ]
  }
];

function _sbEnsureDynamicStyles() {
  if (document.getElementById("sb-dynamic-styles")) return;
  const st = document.createElement("style");
  st.id = "sb-dynamic-styles";
  st.textContent = `
    @keyframes sbBreathe {
      0%, 100% { transform: translateY(0) scaleY(1); }
      50% { transform: translateY(-1.8px) scaleY(1.028); }
    }
    @keyframes sbWalkBob {
      0%, 100% { transform: translateY(0) rotate(-2.2deg); }
      50% { transform: translateY(-5px) rotate(2.2deg); }
    }
    @keyframes sbActDoze {
      0%, 100% { transform: rotate(0deg) scaleY(1); }
      40% { transform: rotate(6deg) scaleY(0.95); }
      65% { transform: rotate(8deg) scaleY(0.94); }
      85% { transform: rotate(-2deg) scaleY(1.02); }
    }
    @keyframes sbActHop {
      0%, 100% { transform: translateY(0) scale(1); }
      25% { transform: translateY(-10px) scale(1.04, 0.97); }
      50% { transform: translateY(0) scale(0.97, 1.03); }
      75% { transform: translateY(-8px) scale(1.03, 0.98); }
    }
    @keyframes sbActFloatSpin {
      0%, 100% { transform: translateY(0) rotate(0deg); }
      35% { transform: translateY(-12px) rotate(-8deg); }
      70% { transform: translateY(-8px) rotate(8deg); }
    }
    @keyframes sbActMunch {
      0%, 100% { transform: rotate(0deg) scale(1); }
      20% { transform: rotate(-5deg) scale(1.04, 0.96); }
      40% { transform: rotate(5deg) scale(0.97, 1.04); }
      60% { transform: rotate(-4deg) scale(1.04, 0.96); }
      80% { transform: rotate(4deg) scale(0.98, 1.03); }
    }
    @keyframes sbActWiggle {
      0%, 100% { transform: translateX(0) rotate(0deg); }
      25% { transform: translateX(-3px) rotate(-5deg); }
      50% { transform: translateX(3px) rotate(5deg); }
      75% { transform: translateX(-2px) rotate(-3deg); }
    }
    @keyframes sbActStretch {
      0%, 100% { transform: scale(1, 1); }
      45% { transform: scale(1.08, 0.92) translateY(2px); }
      75% { transform: scale(0.95, 1.07) translateY(-3px); }
    }
    @keyframes sbActPrance {
      0%, 100% { transform: translateY(0) rotate(0deg); }
      25% { transform: translateY(-6px) rotate(-4deg); }
      50% { transform: translateY(0) rotate(0deg); }
      75% { transform: translateY(-6px) rotate(4deg); }
    }
    @keyframes sbFloatBadge {
      0% { opacity: 0; transform: translate(-50%, 4px) scale(0.7); }
      20% { opacity: 1; transform: translate(-50%, -4px) scale(1.05); }
      80% { opacity: 1; transform: translate(-50%, -14px) scale(1); }
      100% { opacity: 0; transform: translate(-50%, -20px) scale(0.85); }
    }
    @keyframes sbPropRustle {
      0%, 72%, 100% { transform: translateX(-50%) rotate(0deg) scale(1); }
      78% { transform: translateX(-50%) rotate(-5deg) scale(1.04); }
      84% { transform: translateX(-50%) rotate(5deg) scale(1.04); }
      90% { transform: translateX(-50%) rotate(-3deg) scale(1.02); }
      95% { transform: translateX(-50%) rotate(3deg) scale(1.02); }
    }
    .sb-buddy-flip { transition: transform 0.22s ease; will-change: transform; }
    .sb-buddy-anim { will-change: transform; }
    .sb-breathe { animation: sbBreathe 3.2s ease-in-out infinite; }
    .sb-walking .sb-buddy-anim { animation: sbWalkBob 0.38s ease-in-out infinite !important; }
    .sb-act-doze .sb-buddy-anim { animation: sbActDoze 2.1s ease-in-out 1 !important; }
    .sb-act-hop .sb-buddy-anim { animation: sbActHop 0.95s ease-in-out 1 !important; }
    .sb-act-float-spin .sb-buddy-anim { animation: sbActFloatSpin 1.8s ease-in-out 1 !important; }
    .sb-act-munch .sb-buddy-anim { animation: sbActMunch 1.4s ease-in-out 1 !important; }
    .sb-act-wiggle .sb-buddy-anim { animation: sbActWiggle 1.2s ease-in-out 1 !important; }
    .sb-act-stretch .sb-buddy-anim { animation: sbActStretch 1.5s ease-in-out 1 !important; }
    .sb-act-prance .sb-buddy-anim { animation: sbActPrance 1.1s ease-in-out 1 !important; }
    .sb-micro-badge {
      position: absolute;
      top: -18px;
      left: 50%;
      pointer-events: none;
      line-height: 1;
      filter: drop-shadow(0 1px 2px rgba(255,255,255,0.9));
      animation: sbFloatBadge 1.9s ease-out forwards;
      z-index: 70;
    }
    .sb-prop-frameless {
      background: transparent !important;
      border: none !important;
      box-shadow: none !important;
      animation: sbPropRustle 2.8s ease-in-out infinite;
    }
  `;
  document.head.appendChild(st);
}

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

function getBuddyNativeFace(buddyOrUid) {
  let key = "";
  if (typeof buddyOrUid === "string") {
    key = buddyOrUid.replace(/^pet_/, "").replace(/^hero_/, "");
    if (SB_NATIVE_FACE[buddyOrUid] != null) return SB_NATIVE_FACE[buddyOrUid];
  } else if (buddyOrUid && typeof buddyOrUid === "object") {
    key = buddyOrUid.petId || buddyOrUid.heroId || "";
  }
  return SB_NATIVE_FACE[key] != null ? SB_NATIVE_FACE[key] : 1;
}

function getBuddyScaleX(buddyOrUid, moveDir) {
  const dir = moveDir >= 0 ? 1 : -1;
  const nativeFace = getBuddyNativeFace(buddyOrUid);
  return dir === nativeFace ? 1 : -1;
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
      <div class="p-3.5 sm:p-4 overflow-y-auto space-y-4 flex-1" style="overscroll-behavior:contain;">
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
    const hObj = (typeof HEROES !== "undefined" && HEROES[hid])
      ? HEROES[hid]
      : { name: hid === "purin" ? "布丁狗" : (hid === "pochacco" ? "帕恰狗" : "雲朵好友") };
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

// Generate natural relaxed scatter positions across the lower open floor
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

// ---------- Runtime Controller & Independent Free-Wandering Engine ----------
let _sbRuntime = {
  timers: [],
  walkerTimers: {},
  movingSet: new Set(),
  chatterTimer: null,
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
  Object.keys(_sbRuntime.walkerTimers).forEach(uid => {
    clearTimeout(_sbRuntime.walkerTimers[uid]);
  });
  _sbRuntime.walkerTimers = {};
  _sbRuntime.movingSet.clear();
  if (_sbRuntime.chatterTimer) {
    clearTimeout(_sbRuntime.chatterTimer);
    _sbRuntime.chatterTimer = null;
  }
  const stage = document.getElementById("secret-base-stage");
  if (stage) {
    stage.querySelectorAll(".sb-buddy-node").forEach(el => {
      el.classList.remove(
        "sb-walking", "sb-act-doze", "sb-act-hop", "sb-act-float-spin",
        "sb-act-munch", "sb-act-wiggle", "sb-act-stretch", "sb-act-prance"
      );
    });
    stage.querySelectorAll(".sb-micro-badge").forEach(el => el.remove());
  }
}

function triggerBuddySpecialAction(buddy, el) {
  if (!buddy || !el || _sbRuntime.mode !== "idle") return;
  const foodPool = ["🍮", "🍓", "🍰", "🍩", "🍔"];
  const specMap = {
    hero_purin:        { cls: "sb-act-doze",       badge: "💤", dur: 2150 },
    hero_pochacco:     { cls: "sb-act-hop",        badge: "🎶", dur: 1050 },
    hero_cinnamon:     { cls: "sb-act-float-spin", badge: "✨", dur: 1850 },
    pet_hood_dog:      { cls: "sb-act-wiggle",     badge: foodPool[Math.floor(Math.random() * foodPool.length)], dur: 1300 },
    pet_mint_hamster:  { cls: "sb-act-munch",      badge: "🍪", dur: 1450 },
    pet_pink_hamster:  { cls: "sb-act-munch",      badge: "💕", dur: 1450 },
    pet_star_unicorn:  { cls: "sb-act-hop",        badge: "🌟", dur: 1100 },
    pet_lucky_pony:    { cls: "sb-act-prance",     badge: "⭐", dur: 1150 },
    pet_cloud_duck:    { cls: "sb-act-wiggle",     badge: "☁️", dur: 1250 },
    pet_berry_cat:     { cls: "sb-act-stretch",    badge: "💕", dur: 1550 },
    pet_chinchilla:    { cls: "sb-act-hop",        badge: "🎶", dur: 1050 }
  };
  const key = buddy.kind === "hero" ? buddy.uid : (buddy.petId || buddy.uid);
  const spec = specMap[key] || { cls: "sb-act-hop", badge: "✨", dur: 1100 };

  el.classList.add(spec.cls);
  if (spec.badge) {
    const oldBadge = el.querySelector(".sb-micro-badge");
    if (oldBadge) oldBadge.remove();
    const bd = document.createElement("span");
    bd.className = "sb-micro-badge";
    bd.innerHTML = _sbIcon(spec.badge, "w-5 h-5 object-contain");
    el.appendChild(bd);
    _sbLater(() => bd.remove(), 1950);
  }
  _sbLater(() => {
    el.classList.remove(spec.cls);
  }, spec.dur);
}

function getBuddyChatterLine(buddy) {
  const byKey = {
    hero_purin: [
      { txt: "呼呼～這裡陽光好暖，差點要打瞌睡囉…", en: "" },
      { txt: "Yummy! 散步完好想吃一口布丁喔！", en: "Yummy!" }
    ],
    hero_pochacco: [
      { txt: "嘿咻嘿咻！一起在基地裡散散步吧！", en: "" },
      { txt: "Let's play! 今天要玩賽跑還是躲貓貓呢？", en: "Let's play!" }
    ],
    hero_cinnamon: [
      { txt: "飄呀飄～從空中看大家都好可愛喔！", en: "" },
      { txt: "So cozy! 軟綿綿的風吹起來好舒服～", en: "So cozy!" }
    ],
    pet_hood_dog: [
      { txt: "聞到香噴噴的味道了！今天有什麼好吃的點心嗎？", en: "" },
      { txt: "So yummy! 我最喜歡跟大家一起分享美食囉！", en: "So yummy!" },
      { txt: "肚子咕嚕咕嚕叫～散步完來吃草莓蛋糕吧！", en: "" }
    ],
    pet_pink_hamster: [
      { txt: "喀滋喀滋～偷偷藏了一顆小餅乾要分給你！", en: "" },
      { txt: "Happy day! 基地裡有好多朋友好熱鬧喔！", en: "Happy day!" }
    ],
    pet_mint_hamster: [
      { txt: "跟姊姊一起在秘密基地玩最開心了～", en: "" },
      { txt: "Good job! 小主人今天也超棒的喔！", en: "Good job!" }
    ],
    pet_star_unicorn: [
      { txt: "星光閃閃～把好運氣都送給你！", en: "" },
      { txt: "Magic! 秘密基地今天也亮晶晶的！", en: "Magic!" }
    ],
    pet_lucky_pony: [
      { txt: "噠噠噠～我的腳步很輕快吧！", en: "" },
      { txt: "Let's go! 隨時準備好參加大賽跑囉！", en: "Let's go!" }
    ],
    pet_cloud_duck: [
      { txt: "呱呱～搖搖擺擺散步最放鬆了！", en: "" }
    ],
    pet_berry_cat: [
      { txt: "喵～伸個大懶腰，這裡好香好舒服！", en: "" }
    ],
    pet_chinchilla: [
      { txt: "噗通噗通～圓滾滾散步中！", en: "" }
    ]
  };
  const key = buddy.kind === "hero" ? buddy.uid : (buddy.petId || buddy.uid);
  const pool = byKey[key] || [{ txt: "Hi! 在秘密基地散步好開心呀！", en: "Hi!" }];
  return pool[Math.floor(Math.random() * pool.length)];
}

function startSecretBaseChatter() {
  if (_sbRuntime.chatterTimer) clearTimeout(_sbRuntime.chatterTimer);
  const scheduleChatter = () => {
    _sbRuntime.chatterTimer = setTimeout(() => {
      if (_sbRuntime.mode !== "idle" || _sbRuntime.decorMode || _sbRuntime.polaroidMode) return;
      const stage = document.getElementById("secret-base-stage");
      if (!stage || !_sbRuntime.buddies.length) return;
      const idleBuddies = _sbRuntime.buddies.filter(b => !_sbRuntime.movingSet.has(b.uid));
      const pool = idleBuddies.length ? idleBuddies : _sbRuntime.buddies;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      if (pick) {
        const line = getBuddyChatterLine(pick);
        showSecretBaseBubble(pick.uid, line.txt, 3400, line.en);
        const el = stage.querySelector(`[data-sb-uid="${pick.uid}"]`);
        if (el && Math.random() < 0.65) triggerBuddySpecialAction(pick, el);
      }
      scheduleChatter();
    }, 6200 + Math.floor(Math.random() * 3600));
  };
  scheduleChatter();
}

function startSecretBaseWander() {
  stopSecretBaseWander();
  if (_sbRuntime.mode !== "idle" || _sbRuntime.decorMode || _sbRuntime.polaroidMode) return;
  const stage = document.getElementById("secret-base-stage");
  if (!stage) return;

  const pool = _sbRuntime.buddies;
  if (!pool.length) return;
  const maxConcurrent = Math.min(5, Math.max(3, Math.round(pool.length * 0.45)));

  const scheduleBuddy = (b, delayMs) => {
    _sbRuntime.walkerTimers[b.uid] = setTimeout(() => {
      if (_sbRuntime.mode !== "idle" || _sbRuntime.decorMode || _sbRuntime.polaroidMode) return;
      const stg = document.getElementById("secret-base-stage");
      if (!stg) return;
      const el = stg.querySelector(`[data-sb-uid="${b.uid}"]`);
      if (!el) return;

      if (_sbRuntime.movingSet.size < maxConcurrent) {
        const cur = _sbRuntime.posMap[b.uid] || {
          left: parseFloat(el.style.left || "45"),
          bottom: parseFloat(el.style.bottom || "16"),
          face: 1
        };
        let nextL = cur.left;
        let nextB = cur.bottom;
        for (let tries = 0; tries < 8; tries++) {
          const candL = Math.round(8 + Math.random() * 72);
          const candB = b.isFly ? Math.round(16 + Math.random() * 22) : Math.round(6 + Math.random() * 30);
          const d = Math.hypot(candL - cur.left, candB - cur.bottom);
          if (d >= 12 && d <= 48) {
            nextL = candL;
            nextB = candB;
            break;
          }
          nextL = candL;
          nextB = candB;
        }

        const dist = Math.hypot(nextL - cur.left, nextB - cur.bottom);
        const durMs = Math.max(1250, Math.min(3400, Math.round(dist * 58)));
        const moveDir = nextL >= cur.left ? 1 : -1;
        const scaleX = getBuddyScaleX(b, moveDir);

        _sbRuntime.movingSet.add(b.uid);
        _sbRuntime.posMap[b.uid] = { left: nextL, bottom: nextB, face: moveDir };

        el.classList.add("sb-walking");
        el.style.transition = `left ${durMs}ms linear, bottom ${durMs}ms linear, opacity 0.35s ease`;
        el.style.left = `${nextL}%`;
        el.style.bottom = `${nextB}%`;
        el.style.zIndex = String(54 - nextB);
        const flip = el.querySelector(".sb-buddy-flip");
        if (flip) flip.style.transform = `scaleX(${scaleX})`;

        _sbRuntime.walkerTimers[b.uid] = setTimeout(() => {
          _sbRuntime.movingSet.delete(b.uid);
          el.classList.remove("sb-walking");
          if (_sbRuntime.mode !== "idle" || _sbRuntime.decorMode || _sbRuntime.polaroidMode) return;
          if (Math.random() < 0.28) triggerBuddySpecialAction(b, el);
          scheduleBuddy(b, 2600 + Math.floor(Math.random() * 4200));
        }, durMs + 60);
      } else {
        if (Math.random() < 0.35) triggerBuddySpecialAction(b, el);
        scheduleBuddy(b, 1400 + Math.floor(Math.random() * 2400));
      }
    }, delayMs);
  };

  pool.forEach((b, idx) => {
    const initDelay = 600 + Math.floor(Math.random() * 4800) + idx * 140;
    scheduleBuddy(b, initDelay);
  });

  startSecretBaseChatter();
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
    stage.querySelectorAll(".sb-fx-layer, .sb-bubble-node, .sb-race-track-fx, .sb-train-card, .sb-hide-prop, .sb-poof-cloud, .sb-micro-badge").forEach(el => el.remove());
    stage.querySelectorAll(".sb-buddy-node").forEach(el => {
      el.style.opacity = "1";
      el.style.transform = "";
      el.classList.remove("sb-hop-fast", "sb-racing-waddle", "sb-boost-glow", "sb-speaker-glow", "sb-pop-out", "sb-walking");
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

function walkBuddyTo(uid, targetL, targetB, opts = {}) {
  const stage = document.getElementById("secret-base-stage");
  if (!stage) return 0;
  const el = stage.querySelector(`[data-sb-uid="${uid}"]`);
  if (!el) return 0;
  const buddy = _sbRuntime.buddies.find(x => x.uid === uid) || uid;
  const curL = parseFloat(el.style.left || "45");
  const curB = parseFloat(el.style.bottom || "16");
  const dist = Math.hypot(targetL - curL, targetB - curB);
  const minMs = opts.minMs || 1100;
  const maxMs = opts.maxMs || 2600;
  const speedFactor = opts.speedFactor || 48;
  const durMs = Math.max(minMs, Math.min(maxMs, Math.round(dist * speedFactor)));
  const delayMs = opts.delayMs || 0;
  const moveDir = targetL >= curL ? 1 : -1;

  const startWalk = () => {
    el.classList.add("sb-walking");
    el.style.transition = `left ${durMs}ms linear, bottom ${durMs}ms linear, opacity 0.35s ease`;
    el.style.left = `${targetL}%`;
    el.style.bottom = `${targetB}%`;
    el.style.zIndex = String(opts.zIndex != null ? opts.zIndex : (54 - Math.round(targetB)));
    const flip = el.querySelector(".sb-buddy-flip");
    if (flip) flip.style.transform = `scaleX(${getBuddyScaleX(buddy, moveDir)})`;

    _sbRuntime.posMap[uid] = { left: targetL, bottom: targetB, face: opts.endFace != null ? opts.endFace : moveDir };
    _sbLater(() => {
      el.classList.remove("sb-walking");
      if (opts.endFace != null && flip) {
        flip.style.transform = `scaleX(${getBuddyScaleX(buddy, opts.endFace)})`;
      }
    }, durMs + 30);
  };

  if (delayMs > 0) _sbLater(startWalk, delayMs);
  else startWalk();

  return delayMs + durMs;
}

function showSecretBaseBubble(uid, rawText, durationMs = 3000, speakEnText = "", opts = {}) {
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
  let topBottom = Math.min(78, bottomPct + 16);
  if (opts.bottomOverride != null) topBottom = opts.bottomOverride;

  const bub = document.createElement("div");
  bub.className = "sb-bubble-node absolute z-[72] bg-white border-2 border-pink-400 rounded-2xl px-2.5 py-1 text-[11px] sm:text-xs font-black text-pink-900 shadow-lg max-w-[68%] leading-snug transition-opacity duration-300";
  bub.style.backgroundColor = "#ffffff";
  bub.style.bottom = `${topBottom}%`;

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

  const bodyHtml = _sbWc(rawText, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5 shrink-0");
  bub.innerHTML = speakEnText
    ? `<span class="inline-flex items-center gap-1 flex-wrap"><span>${bodyHtml}</span><button type="button" data-sb-speak="${_sbEsc(speakEnText)}" class="sb-speak-btn inline-flex items-center justify-center w-5 h-5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 shrink-0" title="聽英文發音">${_sbIcon("🔊", "w-3.5 h-3.5 object-contain")}</button></span>`
    : bodyHtml;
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

function showSecretBaseTopBubble(speakerName, text, speakEnText = "") {
  const thBub = document.getElementById("sb-theatre-bubble");
  if (!thBub) return;
  const speakBtn = speakEnText
    ? `<button type="button" id="btn-sb-top-speak" class="inline-flex items-center justify-center px-1.5 py-0.5 rounded-full bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 text-[11px] font-black ml-1 shrink-0" title="聽英文發音">${_sbIcon("🔊", "w-3.5 h-3.5 object-contain")}</button>`
    : "";
  thBub.innerHTML = `<span class="inline-flex items-center flex-wrap justify-center gap-1"><span class="px-2 py-0.5 rounded-full bg-[#FCE5F0] border border-[#E5A7BE] text-[#7A1F42] text-[11px] font-black shrink-0 inline-flex items-center gap-0.5">${_sbWc(speakerName, "w-3.5 h-3.5 inline-block object-contain shrink-0")}</span><span class="text-stone-800">${_sbWc(text, "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0")}</span>${speakBtn}</span>`;
  thBub.classList.remove("hidden");
  if (speakEnText) {
    const sp = document.getElementById("btn-sb-top-speak");
    if (sp) sp.addEventListener("click", (e) => {
      e.stopPropagation();
      if (typeof speakText === "function") speakText(speakEnText, "en-US", 0.92);
    });
  }
}

function setSecretBaseBanner(text, accentCls = "bg-white border-pink-300 text-pink-800") {
  const banner = document.getElementById("sb-activity-banner");
  if (!banner) return;
  banner.className = `absolute top-2 left-1/2 -translate-x-1/2 z-[74] px-3 py-1 rounded-full border-2 shadow-md text-xs sm:text-sm font-black whitespace-nowrap max-w-[92%] truncate ${accentCls}`;
  banner.style.backgroundColor = "";
  banner.innerHTML = _sbWc(text, "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0");
  banner.classList.remove("hidden");
}

function resumeCozySecretBase() {
  stopSecretBaseActivities();
  const stage = document.getElementById("secret-base-stage");
  if (stage) {
    _sbRuntime.buddies.forEach(b => {
      const el = stage.querySelector(`[data-sb-uid="${b.uid}"]`);
      if (!el) return;
      const curL = Math.max(8, Math.min(82, parseFloat(el.style.left || "45")));
      const curB = Math.max(6, Math.min(38, parseFloat(el.style.bottom || "16")));
      const prevFace = (_sbRuntime.posMap[b.uid] && _sbRuntime.posMap[b.uid].face) || 1;
      _sbRuntime.posMap[b.uid] = { left: curL, bottom: curB, face: prevFace };
      el.style.zIndex = String(54 - Math.round(curB));
    });
  }
  _sbLater(() => {
    if (_sbRuntime.mode === "idle") startSecretBaseWander();
  }, 400);
}

// ---------- Activity 1: 💬 萌寵小劇場 ----------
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
      resumeCozySecretBase();
    }
  }, lines.length * 3200 + 2000);
}

// ---------- Activity 2: 🏁 萌寵大賽跑 ----------
function startSecretBaseRace() {
  stopSecretBaseActivities();
  _sbRuntime.mode = "race";
  if (typeof SFX !== "undefined") SFX.click();

  const stage = document.getElementById("secret-base-stage");
  if (!stage) return;
  const buddies = _sbRuntime.buddies;
  const racerCount = Math.min(4, buddies.length);
  const shuffled = [...buddies].sort(() => Math.random() - 0.5);
  const racers = shuffled.slice(0, racerCount);
  const spectators = shuffled.slice(racerCount);

  const trackFx = document.createElement("div");
  trackFx.className = "sb-race-track-fx absolute inset-0 pointer-events-none z-[16]";
  trackFx.innerHTML = `
    <div class="absolute left-[10%] bottom-[13%] h-[32%] w-2.5 rounded-full opacity-90" style="background:repeating-linear-gradient(180deg,#fff 0 6px,#f472b6 6px 12px);border:1px solid rgba(236,72,153,0.45);"></div>
    <div class="absolute left-[5.5%] bottom-[46%] px-2 py-0.5 rounded-full bg-white border border-pink-300 text-[10px] font-black text-pink-700 shadow-xs inline-flex items-center gap-0.5">${_sbIcon("🏁", "w-3.5 h-3.5 object-contain")}<span>終點</span></div>
  `;
  stage.appendChild(trackFx);

  const laneBottoms = racerCount <= 3 ? [18, 27, 36] : [16, 23, 30, 37];

  setSecretBaseBanner("🏁 小夥伴正在走向起跑線...", "bg-white border-amber-300 text-amber-900");
  let maxWalkMs = 1800;
  const racerState = racers.map((r, i) => {
    const b = laneBottoms[i];
    const el = stage.querySelector(`[data-sb-uid="${r.uid}"]`);
    const dur = walkBuddyTo(r.uid, 82, b, {
      delayMs: i * 110,
      minMs: 1300,
      maxMs: 2400,
      speedFactor: 46,
      zIndex: 52 - Math.round(b),
      endFace: -1
    });
    if (dur > maxWalkMs) maxWalkMs = dur;
    return {
      buddy: r,
      el,
      laneBottom: b,
      x: 82,
      baseSpeed: 4.1 + Math.random() * 0.9,
      pausedUntil: 0,
      boostUntil: 0
    };
  });

  const topSpectators = [];
  const bottomSpectators = [];
  spectators.forEach((sp, i) => {
    const isTop = i % 2 === 0;
    const idxInRow = Math.floor(i / 2);
    const leftPos = Math.min(78, 18 + idxInRow * 19);
    const targetB = isTop ? 46 : 2;
    const dur = walkBuddyTo(sp.uid, leftPos, targetB, {
      delayMs: (i + 1) * 90,
      minMs: 1200,
      maxMs: 2200,
      speedFactor: 46,
      zIndex: isTop ? 18 : 62,
      endFace: 1
    });
    if (dur > maxWalkMs) maxWalkMs = dur;
    if (isTop) topSpectators.push(sp);
    else bottomSpectators.push(sp);
  });

  const cheers = [
    "Go! Go! Go! 加油！",
    "You can do it! 衝呀！",
    "Keep going! 快到終點了！",
    "Way to go! 跑得好棒！"
  ];

  const showSpectatorCheer = (sp, text) => {
    const isTop = topSpectators.some(x => x.uid === sp.uid);
    showSecretBaseBubble(sp.uid, text, 2400, "", { bottomOverride: isTop ? 60 : 2 });
  };

  const cdStart = maxWalkMs + 280;
  _sbLater(() => {
    if (_sbRuntime.mode !== "race") return;
    setSecretBaseBanner("🏁 Ready...", "bg-white border-amber-300 text-amber-900");
  }, cdStart);
  _sbLater(() => {
    if (_sbRuntime.mode !== "race") return;
    setSecretBaseBanner("🏁 Ready... Set...", "bg-white border-pink-300 text-pink-800");
  }, cdStart + 750);
  _sbLater(() => {
    if (_sbRuntime.mode !== "race") return;
    if (typeof SFX !== "undefined") SFX.win();
    setSecretBaseBanner("🚀 GO! 萌寵大賽跑開始！", "bg-[#FFF3CC] border-amber-400 text-amber-950");

    racerState.forEach(rs => {
      if (rs.el) {
        rs.el.style.transition = "none";
        rs.el.classList.add("sb-walking");
        const flip = rs.el.querySelector(".sb-buddy-flip");
        if (flip) flip.style.transform = `scaleX(${getBuddyScaleX(rs.buddy, -1)})`;
      }
    });

    if (spectators.length) {
      showSpectatorCheer(spectators[0], cheers[Math.floor(Math.random() * cheers.length)]);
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

      if (!funnyDone && elapsed >= 4.2) {
        funnyDone = true;
        const victim = racerState[Math.floor(Math.random() * racerState.length)];
        victim.pausedUntil = now + 1350;
        const funnyLines = ["哎呀！停下來聞小花一下～", "等等！差點被蝴蝶吸引走了！", "哇！跳起來閃過小草葉！"];
        showSecretBaseBubble(victim.buddy.uid, funnyLines[Math.floor(Math.random() * funnyLines.length)], 2200);
      }

      if (!cheer2Done && elapsed >= 6.8 && spectators.length) {
        cheer2Done = true;
        const sp = spectators[Math.floor(Math.random() * spectators.length)];
        showSpectatorCheer(sp, cheers[(Math.floor(Math.random() * cheers.length) + 1) % cheers.length]);
      }

      if (!boostDone && elapsed >= 8.2) {
        boostDone = true;
        const trailer = [...racerState].sort((a, b) => b.x - a.x)[0];
        if (trailer) {
          trailer.boostUntil = now + 2100;
          if (trailer.el) trailer.el.classList.add("sb-boost-glow");
          const pad = document.createElement("div");
          pad.className = "sb-fx-layer absolute z-[19] px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-300 via-yellow-200 to-pink-200 border border-amber-400 text-[10px] font-black text-amber-950 shadow animate-bounce pointer-events-none inline-flex items-center gap-0.5";
          pad.style.left = `${Math.max(18, trailer.x - 8)}%`;
          pad.style.bottom = `${trailer.laneBottom}%`;
          pad.innerHTML = `${_sbIcon("🌟", "w-3.5 h-3.5 object-contain")}<span>星星加速帶!</span>`;
          stage.appendChild(pad);
          _sbLater(() => pad.remove(), 2100);
          setSecretBaseBanner(`🌟 星星加速帶降臨！${trailer.buddy.shortName} 逆轉衝刺！`, "bg-[#FFF3CC] border-amber-400 text-amber-950");
          showSecretBaseBubble(trailer.buddy.uid, "Super Star Boost! 衝呀！", 2000);
        }
      }

      let winner = null;
      racerState.forEach(rs => {
        let spd = rs.baseSpeed + Math.sin(elapsed * 2.1 + rs.laneBottom) * 0.6;
        if (now < rs.pausedUntil) spd = 0.4;
        else if (now < rs.boostUntil) spd = 11.4;
        else if (rs.el) rs.el.classList.remove("sb-boost-glow");

        rs.x = Math.max(finishX, rs.x - spd * dt);
        if (rs.el) {
          rs.el.style.left = `${rs.x.toFixed(2)}%`;
          const bounceY = now < rs.pausedUntil ? 0 : Math.abs(Math.sin(elapsed * (now < rs.boostUntil ? 13 : 8) + rs.laneBottom)) * 1.1;
          rs.el.style.bottom = `${(rs.laneBottom + bounceY).toFixed(2)}%`;
        }
        if (rs.x <= finishX && !winner) winner = rs;
      });

      if (winner || elapsed >= 16.5) {
        finished = true;
        if (!winner) winner = [...racerState].sort((a, b) => a.x - b.x)[0];
        racerState.forEach(rs => {
          if (rs.el) {
            rs.el.classList.remove("sb-walking", "sb-boost-glow");
            rs.el.style.bottom = `${rs.laneBottom}%`;
          }
        });
        if (winner && winner.el) {
          winner.el.classList.add("sb-hop-fast");
          const crown = document.createElement("div");
          crown.className = "sb-fx-layer absolute -top-6 left-1/2 -translate-x-1/2 animate-bounce pointer-events-none";
          crown.innerHTML = _sbIcon("👑", "w-6 h-6 object-contain");
          winner.el.appendChild(crown);
        }
        if (typeof SFX !== "undefined") SFX.win();
        if (typeof confetti === "function") confetti({ particleCount: 55, spread: 68, origin: { y: 0.48 } });
        setSecretBaseBanner(`👑 Bravo! 冠軍是 ${winner.buddy.shortName}！`, "bg-[#FFF0F6] border-pink-400 text-[#7A2044]");
        showSecretBaseBubble(winner.buddy.uid, "Yay! Bravo! 謝謝大家加油！", 2600);

        _sbLater(() => {
          if (_sbRuntime.mode === "race") resumeCozySecretBase();
        }, 2800);
        return;
      }

      _sbRuntime.rafId = requestAnimationFrame(tick);
    };
    _sbRuntime.rafId = requestAnimationFrame(tick);
  }, cdStart + 1550);
}

// ---------- Activity 3: 🚂 英文接龍小火車 ----------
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

  const cx = 44, cy = 22, rx = 33, ry = 13;
  const angleStep = 0.62;
  const startTheta = Math.PI * 0.85;

  setSecretBaseBanner("🚂 小夥伴正在排隊集合，火車快開動囉！", "bg-white border-amber-300 text-amber-950");
  let maxLineUpMs = 2000;
  trainBuddies.forEach((b, i) => {
    const th = startTheta - i * angleStep;
    const tx = cx + rx * Math.cos(th);
    const ty = cy + ry * Math.sin(th);
    const dur = walkBuddyTo(b.uid, tx, ty, {
      delayMs: i * 110,
      minMs: 1500,
      maxMs: 2450,
      speedFactor: 48,
      zIndex: 54 - Math.round(ty)
    });
    if (dur > maxLineUpMs) maxLineUpMs = dur;
  });
  spectators.forEach((sp, i) => {
    walkBuddyTo(sp.uid, 16 + i * 16, 44, {
      delayMs: i * 90,
      minMs: 1300,
      maxMs: 2100,
      speedFactor: 46,
      zIndex: 20,
      endFace: 1
    });
  });

  _sbLater(() => {
    if (_sbRuntime.mode !== "train") return;
    if (typeof SFX !== "undefined") SFX.win();
    const gradeLbl = (typeof CLOUD_GRADE !== "undefined" && CLOUD_GRADE) ? CLOUD_GRADE.replace("G", "") + "年級" : "";
    setSecretBaseBanner(`🚂 嗚嗚～英文接龍火車開動！（${gradeLbl}）`, "bg-[#FFF7E2] border-amber-400 text-amber-950");

    const els = trainBuddies.map(b => stage.querySelector(`[data-sb-uid="${b.uid}"]`));
    els.forEach(el => {
      if (el) {
        el.style.transition = "none";
        el.classList.add("sb-walking");
      }
    });

    const loopStart = performance.now();
    const speedRad = 0.25;
    const calledWords = [];

    chain.forEach((wordObj, idx) => {
      _sbLater(() => {
        if (_sbRuntime.mode !== "train") return;
        const el = els[idx];
        const b = trainBuddies[idx];
        if (!el || !b) return;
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
          <div class="text-[9.5px] font-bold text-stone-600 leading-tight inline-flex items-center justify-center gap-0.5">${_sbEsc(wordObj.zh || "")}${_sbIcon("🔊", "w-3 h-3 object-contain")}</div>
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
        const vx = -rx * Math.sin(th);
        const moveDir = vx >= 0 ? 1 : -1;
        el.style.left = `${x.toFixed(2)}%`;
        el.style.bottom = `${y.toFixed(2)}%`;
        el.style.zIndex = String(56 - Math.round(y));
        const flip = el.querySelector(".sb-buddy-flip");
        if (flip) flip.style.transform = `scaleX(${getBuddyScaleX(b, moveDir)})`;
      });

      if (elapsed < totalRunMs) {
        _sbRuntime.rafId = requestAnimationFrame(tickTrain);
      } else {
        els.forEach(el => { if (el) el.classList.remove("sb-walking"); });
        setSecretBaseBanner(`🚂 接龍完成！點任一張單字卡聽發音 🔊`, "bg-white border-emerald-400 text-emerald-800");
        _sbRuntime.rafId = null;
      }
    };
    _sbRuntime.rafId = requestAnimationFrame(tickTrain);
  }, maxLineUpMs + 240);
}

// ---------- Activity 4: 🙈 基地躲貓貓 ----------
function getHideClueForBuddy(buddy) {
  const clueMap = {
    hero_purin:       "線索：有人戴著可愛貝雷帽，躲起來偷偷打瞌睡囉！",
    hero_pochacco:    "線索：聽見有人開心地在裡面原地小跳步！",
    hero_cinnamon:    "線索：軟綿綿像雲朵一樣的夥伴躲在哪裡呢？",
    pet_hood_dog:     "線索：好像聞到有人偷偷帶著 pudding 躲起來喔！",
    pet_pink_hamster: "線索：聽見喀滋喀滋啃小餅乾的聲音喔！",
    pet_mint_hamster: "線索：有一隻軟呼呼的薄荷色小夥伴藏在裡面！",
    pet_star_unicorn: "線索：有閃閃發亮的星光從躲藏處透出來囉！",
    pet_lucky_pony:   "線索：聽見噠噠噠的小蹄子聲，是誰躲在裡面呢？",
    pet_cloud_duck:   "線索：聽見輕輕的呱呱聲，快找找看！",
    pet_berry_cat:    "線索：聞到甜甜的草莓香氣，還有輕輕的喵喵聲～",
    pet_chinchilla:   "線索：圓滾滾的灰色小毛球藏在其中一個角落喔！"
  };
  const key = buddy.kind === "hero" ? buddy.uid : (buddy.petId || buddy.uid);
  return clueMap[key] || `線索：快找找看，${buddy.shortName} 躲在哪裡呢？`;
}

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

  hiders.forEach((h) => {
    const el = stage.querySelector(`[data-sb-uid="${h.uid}"]`);
    if (!el) return;
    const curL = parseFloat(el.style.left || "45");
    const curB = parseFloat(el.style.bottom || "18");

    const poof = document.createElement("div");
    poof.className = "sb-poof-cloud absolute z-[69] pointer-events-none flex items-center justify-center";
    poof.style.left = `${curL}%`;
    poof.style.bottom = `${curB}%`;
    poof.innerHTML = `<div class="px-2.5 py-1.5 rounded-full bg-white border-2 border-pink-200 shadow-md inline-flex items-center gap-0.5">${_sbIcon("☁️", "w-5 h-5 object-contain")}${_sbIcon("✨", "w-4 h-4 object-contain")}</div>`;
    stage.appendChild(poof);

    el.style.transition = "opacity 0.45s ease, transform 0.45s ease";
    el.style.opacity = "0";
    el.style.transform = "scale(0.35)";
    _sbLater(() => poof.remove(), 750);
  });

  _sbLater(() => {
    if (_sbRuntime.mode !== "hide") return;
    const propsPool = (def.hideProps || SECRET_BASE_DEFS[0].hideProps).slice().sort(() => Math.random() - 0.5);
    const zones = [
      { left: 15 + Math.floor(Math.random() * 8), bottom: 10 + Math.floor(Math.random() * 14) },
      { left: 37 + Math.floor(Math.random() * 8), bottom: 18 + Math.floor(Math.random() * 14) },
      { left: 59 + Math.floor(Math.random() * 8), bottom: 11 + Math.floor(Math.random() * 15) },
      { left: 79 + Math.floor(Math.random() * 7), bottom: 16 + Math.floor(Math.random() * 14) }
    ].sort(() => Math.random() - 0.5);

    const peekQuotes = [
      { txt: "Peek-a-boo! 被你發現囉！", en: "Peek-a-boo!" },
      { txt: "You found me! 好厲害喔！", en: "You found me!" },
      { txt: "Surprise! 這裡超好躲的說～", en: "Surprise!" }
    ];

    const updateClueBanner = () => {
      const remaining = hiders.filter(h => !foundSet.has(h.uid));
      if (!remaining.length) return;
      const clue = getHideClueForBuddy(remaining[0]);
      setSecretBaseBanner(`🙈 找到 ${foundSet.size}/${hiders.length}・${clue}`, "bg-white border-pink-300 text-pink-800");
    };

    const totalProps = Math.min(4, hiders.length + 1);
    for (let idx = 0; idx < totalProps; idx++) {
      const spot = zones[idx];
      const prop = propsPool[idx % propsPool.length];
      const h = idx < hiders.length ? hiders[idx] : null;
      const el = h ? stage.querySelector(`[data-sb-uid="${h.uid}"]`) : null;

      if (el) {
        el.style.transition = "none";
        el.style.left = `${Math.max(6, Math.min(82, spot.left - 5))}%`;
        el.style.bottom = `${spot.bottom}%`;
        el.style.zIndex = String(56 - spot.bottom);
      }

      const propBtn = document.createElement("button");
      propBtn.type = "button";
      propBtn.setAttribute("aria-label", prop.label);
      propBtn.className = "sb-hide-prop sb-prop-frameless absolute z-[68] p-1 cursor-pointer select-none active:scale-90 transition-transform";
      propBtn.style.left = `${spot.left}%`;
      propBtn.style.bottom = `${spot.bottom}%`;
      propBtn.style.animationDelay = `${idx * 0.55}s`;
      propBtn.innerHTML = `
        <div class="relative flex flex-col items-center justify-center">
          <div class="cottage-ground-shadow" style="width:76%;bottom:-2px;"></div>
          <span class="relative z-[2] drop-shadow-[0_4px_6px_rgba(92,61,46,0.28)]">${_sbIcon(prop.token, "w-14 h-14 sm:w-16 sm:h-16 object-contain pointer-events-none")}</span>
        </div>
      `;

      propBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!h) {
          if (typeof SFX !== "undefined") SFX.click();
          const surprises = def.emptySurprises || SECRET_BASE_DEFS[0].emptySurprises;
          const sp = surprises[Math.floor(Math.random() * surprises.length)];
          propBtn.style.transition = "opacity 0.3s ease, transform 0.3s ease";
          propBtn.style.opacity = "0";
          propBtn.style.transform = "translateX(-50%) scale(0.5)";
          _sbLater(() => propBtn.remove(), 320);
          showSecretBaseTopBubble(`${sp.icon} 發現小彩蛋`, sp.text, "");
          return;
        }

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
          stage.querySelectorAll(".sb-hide-prop").forEach(p => p.remove());
          if (typeof confetti === "function") confetti({ particleCount: 52, spread: 64, origin: { y: 0.5 } });
          stage.querySelectorAll(".sb-buddy-node").forEach(n => {
            n.classList.add("sb-hop-fast");
            _sbLater(() => n.classList.remove("sb-hop-fast"), 1200);
          });
          setSecretBaseBanner("🎉 全部找到囉！大家擊掌歡呼～", "bg-[#FFF0F6] border-pink-400 text-[#7A2044]");
          _sbLater(() => {
            if (_sbRuntime.mode === "hide") resumeCozySecretBase();
          }, 2800);
        } else {
          updateClueBanner();
        }
      });
      stage.appendChild(propBtn);
    }

    updateClueBanner();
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

// ---------- Open Full-Screen Secret Base Modal ----------
function openSecretBaseModal(requestedBaseId = "") {
  _sbEnsureDynamicStyles();
  stopSecretBaseActivities();
  const sb = ensureSecretBaseState();
  const prog = getSecretBaseProgress();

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
    `, false, { hideFontBtn: true });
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
    const scaleX = getBuddyScaleX(b, slot.face);
    const bodyHtml = b.kind === "hero"
      ? (typeof renderHeroLayersHtml === "function" ? renderHeroLayersHtml(b.heroId) : `<div class="w-full h-full rounded-full bg-amber-100"></div>`)
      : `<img referrerpolicy="no-referrer" src="${b.img}" alt="${_sbEsc(b.name)}" class="w-full h-auto object-contain sprite-cutout ${b.lv >= 5 ? "drop-shadow-[0_0_8px_rgba(244,114,182,0.85)]" : ""}" />`;
    return `
      <div data-sb-uid="${_sbEsc(b.uid)}" title="${_sbEsc(b.name)}（點我互動！）"
           class="sb-buddy-node absolute cursor-pointer select-none ${b.kind === "hero" ? "aspect-square" : ""}"
           style="left:${slot.left}%; bottom:${slot.bottom}%; width:${wPct}%; z-index:${slot.z};">
        <div class="${b.isFly ? "cottage-fly-shadow" : "cottage-ground-shadow"}"></div>
        <div class="sb-buddy-flip relative w-full h-full" style="transform:scaleX(${scaleX});">
          <div class="sb-buddy-anim relative w-full h-full ${b.isFly ? "cottage-cinnamon-hover" : "sb-breathe"}" style="animation-delay:${(i * 0.37).toFixed(2)}s;">
            ${bodyHtml}
          </div>
        </div>
      </div>
    `;
  }).join("");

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
    <div class="space-y-2.5">
      <!-- Slim Top Control Bar -->
      <div class="flex items-center justify-between gap-1.5 px-0.5">
        <button id="btn-sb-back-cottage" type="button" class="sanrio-btn px-2.5 py-1 rounded-full bg-white hover:bg-pink-50 border border-pink-200 text-pink-800 text-xs font-black whitespace-nowrap shrink-0 shadow-2xs">← 回小屋</button>
        <div class="flex items-center gap-1 min-w-0">
          ${_sbIcon(disp.icon, "w-6 h-6 object-contain shrink-0")}
          <span class="text-sm sm:text-base font-black text-pink-900 truncate">${_sbEsc(disp.name)}</span>
          <button id="btn-sb-open-rename" type="button" title="自訂基地門牌" class="sanrio-btn w-6 h-6 rounded-full bg-white hover:bg-pink-50 border border-pink-200 flex items-center justify-center shrink-0">${_sbIcon("✏️", "w-3.5 h-3.5 object-contain")}</button>
        </div>
        <button id="btn-sb-toggle-decor" type="button" class="sanrio-btn px-2.5 py-1 rounded-full text-xs font-black whitespace-nowrap shrink-0 border shadow-2xs inline-flex items-center gap-1 ${_sbRuntime.decorMode ? "bg-[#EAE0FA] border-[#B99BE2] text-[#4C2A78]" : "bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-900"}">${_sbRuntime.decorMode ? "✓ 完成" : `${_sbIcon("🛋️", "w-4 h-4 object-contain")}<span>佈置</span>`}</button>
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

      <!-- 4 Interactive Edutainment Party Buttons (No Cooldown, 100% Watercolor) -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 ${_sbRuntime.polaroidMode ? "hidden" : ""}">
        <button id="btn-sb-theatre" type="button" class="sanrio-btn py-2.5 px-2 rounded-2xl bg-gradient-to-b from-[#FFF5F9] to-[#FCE6F0] hover:from-[#FFEBF3] hover:to-[#FAD4E6] border-2 border-[#EAA8C2] text-[#7A1F42] flex items-center justify-center gap-1.5 text-xs sm:text-[13px] font-black shadow-2xs">
          ${_sbIcon("💬", "w-5 h-5 object-contain shrink-0")}<span>萌寵小劇場</span>
        </button>
        <button id="btn-sb-race" type="button" class="sanrio-btn py-2.5 px-2 rounded-2xl bg-gradient-to-b from-[#FFF8E6] to-[#FDEAC2] hover:from-[#FFF1CE] hover:to-[#FBDF9F] border-2 border-[#E4BA68] text-[#6E4008] flex items-center justify-center gap-1.5 text-xs sm:text-[13px] font-black shadow-2xs">
          ${_sbIcon("🏁", "w-5 h-5 object-contain shrink-0")}<span>萌寵大賽跑</span>
        </button>
        <button id="btn-sb-train" type="button" class="sanrio-btn py-2.5 px-2 rounded-2xl bg-gradient-to-b from-[#EFF8FF] to-[#D9EEFF] hover:from-[#E2F2FF] hover:to-[#C8E6FF] border-2 border-[#98C5EA] text-[#1D4E7C] flex items-center justify-center gap-1.5 text-xs sm:text-[13px] font-black shadow-2xs">
          ${_sbIcon("🚂", "w-5 h-5 object-contain shrink-0")}<span>英文接龍火車</span>
        </button>
        <button id="btn-sb-hide" type="button" class="sanrio-btn py-2.5 px-2 rounded-2xl bg-gradient-to-b from-[#F1FAF3] to-[#DAF2E1] hover:from-[#E4F6E9] hover:to-[#C7EBD2] border-2 border-[#8ECDA4] text-[#1E5C39] flex items-center justify-center gap-1.5 text-xs sm:text-[13px] font-black shadow-2xs">
          ${_sbIcon("🙈", "w-5 h-5 object-contain shrink-0")}<span>基地躲貓貓</span>
        </button>
      </div>

      <div class="text-center text-[11px] font-bold text-stone-500 ${_sbRuntime.polaroidMode ? "hidden" : ""}">
        目前有 <span class="font-black text-pink-700">${buddies.length}</span> 位夥伴在基地自由散步中・點夥伴也能打招呼喔！
      </div>
    </div>
  `, false, {
    fullScreen: true,
    hideFontBtn: true,
    onClose: () => {
      stopSecretBaseActivities();
      _sbRuntime.decorMode = false;
      _sbRuntime.polaroidMode = false;
      _sbRuntime.renameOpen = false;
      _sbRuntime.draftIcon = "";
    }
  });

  if (!_sbRuntime.decorMode && !_sbRuntime.polaroidMode) {
    startSecretBaseWander();
  }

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

  const stageNode = document.getElementById("secret-base-stage");
  if (stageNode) {
    stageNode.querySelectorAll(".sb-buddy-node").forEach(el => {
      el.addEventListener("click", () => {
        if (_sbRuntime.mode !== "idle" || _sbRuntime.decorMode) return;
        const uid = el.getAttribute("data-sb-uid");
        const b = buddies.find(x => x.uid === uid);
        if (!b) return;
        if (typeof SFX !== "undefined") SFX.click();
        triggerBuddySpecialAction(b, el);
        const line = getBuddyChatterLine(b);
        showSecretBaseTopBubble(b.name, line.txt, line.en);
      });
    });
  }

  const btnTheatre = document.getElementById("btn-sb-theatre");
  if (btnTheatre) btnTheatre.addEventListener("click", startSecretBaseTheatre);
  const btnRace = document.getElementById("btn-sb-race");
  if (btnRace) btnRace.addEventListener("click", startSecretBaseRace);
  const btnTrain = document.getElementById("btn-sb-train");
  if (btnTrain) btnTrain.addEventListener("click", startSecretBaseWordTrain);
  const btnHide = document.getElementById("btn-sb-hide");
  if (btnHide) btnHide.addEventListener("click", startSecretBaseHideAndSeek);
}
