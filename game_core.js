// 布丁狗＆帕恰狗的知識大冒險｜模組：game_core.js (v6.9.1)
// 此檔案由 split_phase2.py 自動自 index.html 拆出，請依序於 index.html 載入。

let STAGES = [];

let soundMuted = false;
let audioCtx = null;
function playTone(freq, dur = 0.11, type = "sine", vol = 0.08, delay = 0) {
  if (soundMuted) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const t0 = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    // Smooth warm sine/triangle + 8ms attack ramp prevents iPhone speaker click/shrill transients
    osc.type = (type === "sawtooth" || type === "square") ? "sine" : type;
    osc.frequency.setValueAtTime(freq, t0);
    const safeVol = Math.min(0.09, vol * 0.68);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(safeVol, t0 + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0008, t0 + Math.max(0.03, dur));
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(t0);
    osc.stop(t0 + Math.max(0.03, dur) + 0.01);
  } catch (e) {}
}
const SFX = {
  click: () => playTone(460, 0.065, "sine", 0.07),
  correct: () => { playTone(440, 0.08, "sine", 0.085, 0); playTone(587, 0.11, "sine", 0.09, 0.065); },
  wrong: () => { playTone(210, 0.11, "sine", 0.075, 0); playTone(165, 0.14, "sine", 0.065, 0.08); },
  attack: () => { playTone(440, 0.08, "sine", 0.09, 0); playTone(587, 0.12, "sine", 0.095, 0.06); },
  hit: () => { playTone(195, 0.11, "sine", 0.08, 0); playTone(145, 0.15, "sine", 0.07, 0.08); },
  win: () => { playTone(440, 0.10, "sine", 0.085, 0); playTone(554, 0.10, "sine", 0.085, 0.09); playTone(659, 0.12, "sine", 0.09, 0.18); playTone(880, 0.22, "sine", 0.095, 0.28); },
  petBoop: () => { playTone(494, 0.06, "sine", 0.055, 0); playTone(659, 0.085, "sine", 0.05, 0.055); },
  tugPull: (isDouble = false) => {
    playTone(isDouble ? 392 : 330, 0.075, "triangle", 0.08, 0);
    playTone(isDouble ? 587 : 466, 0.11, "sine", 0.09, 0.055);
    if (isDouble) playTone(784, 0.14, "sine", 0.09, 0.11);
  },
  bossCrit: () => {
    playTone(220, 0.10, "triangle", 0.10, 0);
    playTone(523, 0.11, "sine", 0.095, 0.06);
    playTone(659, 0.12, "sine", 0.095, 0.13);
    playTone(880, 0.18, "sine", 0.10, 0.20);
  },
  bombPass: () => { playTone(380, 0.06, "sine", 0.075, 0); playTone(620, 0.09, "sine", 0.08, 0.05); },
  stamp: () => { playTone(260, 0.07, "triangle", 0.085, 0); playTone(520, 0.10, "sine", 0.08, 0.045); }
};
function spawnPartyConfetti(count = 26) {
  try {
    const emojis = ["🎉", "✨", "⭐", "🍮", "🎀", "🌈", "💖"];
    const frag = document.createDocumentFragment();
    const nodes = [];
    for (let i = 0; i < count; i++) {
      const el = document.createElement("div");
      el.className = "party-confetti-piece text-lg sm:text-xl select-none";
      el.textContent = emojis[i % emojis.length];
      el.style.left = `${4 + Math.random() * 92}vw`;
      el.style.setProperty("--dur", `${1.15 + Math.random() * 0.85}s`);
      el.style.animationDelay = `${Math.random() * 0.28}s`;
      frag.appendChild(el);
      nodes.push(el);
    }
    document.body.appendChild(frag);
    setTimeout(() => nodes.forEach(n => n.remove()), 2300);
  } catch (e) {}
}

const SAVE_KEY = "sanrio_unified_rpg_save_v1";

// 依 12 張主題造型實測去背邊界校準的配件偏移表（單位：%，scale 縮放寬度）

// v6.4.5 部位級智慧防撞矩陣：造型本身已畫帽或主題衣領時自動避讓（wings 與浮游武器永遠保留）

function formatSquadText(str) {
  if (!str || !(state && state.cinnamonUnlocked)) return str || "";
  return String(str).replace(/雙犬/g, "三犬");
}

function isSlotAvoidedBySkin(heroId, slot, skinKey) {
  if (!skinKey || skinKey === "default") return false;
  if (state && state.equipSmartAvoid === false) return false;
  const list = SKIN_CONFLICT_SLOTS[heroId] && SKIN_CONFLICT_SLOTS[heroId][skinKey];
  return Array.isArray(list) && list.includes(slot);
}

// v6.13.4: 方案 C 三犬全站造型視覺正規化表（以原始造型為 1.00 基準，抵銷豎耳、高帽與底部透明留白）
const HERO_SKIN_VISUAL_NORM = {
  default:  { purin: { s: 1.00, dy: 0 }, pochacco: { s: 1.00, dy: 0 }, cinnamon: { s: 1.00, dy: 0 } },
  clean:    { purin: { s: 1.00, dy: 0 }, pochacco: { s: 1.00, dy: 0 }, cinnamon: { s: 0.94, dy: 0 } },
  academy:  { purin: { s: 1.07, dy: 4 }, pochacco: { s: 1.18, dy: 4 }, cinnamon: { s: 0.90, dy: 0 } },
  beach:    { purin: { s: 1.10, dy: 4 }, pochacco: { s: 1.18, dy: 4 }, cinnamon: { s: 0.90, dy: 0 } },
  camping:  { purin: { s: 1.10, dy: 4 }, pochacco: { s: 1.18, dy: 4 }, cinnamon: { s: 0.90, dy: 0 } },
  space:    { purin: { s: 1.07, dy: 4 }, pochacco: { s: 1.18, dy: 4 }, cinnamon: { s: 0.92, dy: 0 } },
  festival: { purin: { s: 1.00, dy: 0 }, pochacco: { s: 1.10, dy: 0 }, cinnamon: { s: 0.88, dy: 0 } },
  yukata:   { purin: { s: 1.00, dy: 0 }, pochacco: { s: 1.10, dy: 0 }, cinnamon: { s: 0.88, dy: 0 } }
};

function getHeroSkinVisualNorm(heroId, skinKey = null, isCleanBase = false) {
  const key = isCleanBase ? "clean" : (skinKey || (state && state.activeSkin) || "default");
  const row = HERO_SKIN_VISUAL_NORM[key] || HERO_SKIN_VISUAL_NORM.default;
  return row[heroId] || { s: 1.0, dy: 0 };
}

// v6.13.4: 小屋三犬依角色真實體型決定基準寬度（不再依隊長/夥伴站位變形）
function getCottageHeroWidthPct(heroId) {
  if (heroId === "pochacco") return 20.6;
  if (heroId === "cinnamon") return 19.8;
  return 21.5;
}

// v6.13.3: 英雄三態武器顯示模式（held 手拿 / float 浮游 / hidden 不顯示）與無武器純淨立繪對照
const DEFAULT_WEAPON_MODES = { purin: "held", pochacco: "held", cinnamon: "held" };
const HERO_CLEAN_BASE_IMGS = {
  purin: "assets/purin_clean.webp?v=6.13.3",
  pochacco: "assets/pochacco_clean.webp?v=6.13.3",
  cinnamon: "assets/cinnamon_clean.webp?v=6.13.3"
};

function getHeroWeaponMode(heroId, skinKey = null) {
  const sk = skinKey || (state && state.activeSkin) || "default";
  const raw = (state && state.heroWeaponMode && state.heroWeaponMode[heroId]) || DEFAULT_WEAPON_MODES[heroId] || "held";
  const valid = (raw === "held" || raw === "float" || raw === "hidden") ? raw : "held";
  // 僅原始造型允許「手拿」，切換主題造型自動降級為「浮游」避免手位重疊
  if (valid === "held" && sk !== "default") return "float";
  return valid;
}

// v6.13.8: 原始造型專屬「手拿」百分比錨點（配合 object-bottom 校正大耳狗手部高度，z-index:7）
function getHeldWeaponAnchorStyle(heroId) {
  if (heroId === "pochacco") return { top: 52, left: 64, width: 34, rot: 8, origin: "50% 50%" };
  if (heroId === "cinnamon") return { top: 36, left: 46, width: 42, rot: 2, origin: "25% 85%" };
  return { top: 18, left: -2, width: 34, rot: -18, origin: "50% 88%" };
}

// v6.13.8: 依 object-bottom 貼底座標精準校正三犬浮游高度（帕恰狗降至肩腰避開雙耳、大耳狗下修貼合身形）
function getFloatWeaponArcStyle(heroId, idx, total, hasHeld = false) {
  if (total <= 1) {
    if (hasHeld) {
      if (heroId === "purin") return { top: 18, left: 88, width: 30, rot: 16, delay: -0.8 };
      if (heroId === "pochacco") return { top: 38, left: -20, width: 28, rot: -14, delay: -1.4 };
      return { top: 24, left: -18, width: 30, rot: -20, delay: -0.9 };
    }
    if (heroId === "pochacco") return { top: 38, left: 84, width: 30, rot: 10, delay: -1.7 };
    if (heroId === "cinnamon") return { top: 24, left: 82, width: 32, rot: 22, delay: -0.9 };
    return { top: 16, left: -20, width: 32, rot: -16, delay: 0 };
  }
  if (total === 2) {
    if (heroId === "pochacco") {
      return idx === 0
        ? { top: 38, left: -22, width: 27, rot: -16, delay: 0 }
        : { top: 34, left: 88, width: 27, rot: 14, delay: -1.3 };
    }
    if (heroId === "cinnamon") {
      return idx === 0
        ? { top: 24, left: -18, width: 27, rot: -22, delay: 0 }
        : { top: 24, left: 86, width: 27, rot: 22, delay: -1.3 };
    }
    return idx === 0
      ? { top: 14, left: -26, width: 28, rot: -20, delay: 0 }
      : { top: 14, left: 90, width: 28, rot: 18, delay: -1.3 };
  }
  // total === 3: 全浮游三聖器貼身均衡星陣（依三犬實際頭頂與肩腰高度分別定位）
  if (heroId === "purin") {
    if (idx === 0) return { top: 20, left: -22, width: 25, rot: -22, delay: 0 };
    if (idx === 1) return { top: -30, left: 37.5, width: 23, rot: 0, delay: -0.9 };
    return { top: 20, left: 90, width: 25, rot: 20, delay: -1.8 };
  }
  if (heroId === "pochacco") {
    if (idx === 0) return { top: 42, left: -22, width: 25, rot: -18, delay: 0 };
    if (idx === 1) return { top: -8, left: 38, width: 22, rot: 0, delay: -0.9 };
    return { top: 42, left: 88, width: 25, rot: 16, delay: -1.8 };
  }
  // cinnamon (object-bottom 貼底後本體位於 30%～100%)
  if (idx === 0) return { top: 30, left: -18, width: 25, rot: -24, delay: 0 };
  if (idx === 1) return { top: -4, left: 37.5, width: 23, rot: 0, delay: -0.9 };
  return { top: 30, left: 86, width: 25, rot: 24, delay: -1.8 };
}

function getEquipStyle(heroId, itemId, skinKey = null) {
  const heroMap = HERO_EQUIP_ANCHORS[heroId] || HERO_EQUIP_ANCHORS.purin;
  let base = heroMap[itemId] || "top:-12%; left:50%; width:46%; transform:translateX(-50%); z-index:12;";
  const sk = skinKey || (state && state.activeSkin) || "default";
  if (!sk || sk === "default") return base;
  const itemObj = (typeof SHOP_ITEMS !== "undefined") ? SHOP_ITEMS.find(x => x.id === itemId) : null;
  const slot = itemObj ? itemObj.type : (itemId.includes("wing") ? "wings" : (itemId.includes("wand") || itemId.includes("shield") ? "wand" : (itemId.includes("bow") ? "chest" : "hat")));
  const off = SKIN_EQUIP_OFFSETS[heroId] && SKIN_EQUIP_OFFSETS[heroId][sk] && SKIN_EQUIP_OFFSETS[heroId][sk][slot];
  if (!off) return base;
  base = base.replace(/top:(-?\d+(?:\.\d+)?)%/, (_, v) => `top:${(parseFloat(v) + (off.dy || 0)).toFixed(1)}%`);
  base = base.replace(/left:(-?\d+(?:\.\d+)?)%/, (_, v) => `left:${(parseFloat(v) + (off.dx || 0)).toFixed(1)}%`);
  if (off.scale && off.scale !== 1) {
    base = base.replace(/width:(\d+(?:\.\d+)?)%/, (_, v) => `width:${(parseFloat(v) * off.scale).toFixed(1)}%`);
  }
  return base;
}

function getHeroEquipObj(heroId) {
  if (!state.heroEquip) {
    state.heroEquip = {
      purin: { hat: state.equippedHat || "", wand: state.equippedWand || "", wands: state.equippedWand ? [state.equippedWand] : [], chest: "", wings: "" },
      pochacco: { hat: "", wand: "", wands: [], chest: "", wings: "" }
    };
  }
  if (!state.heroEquip[heroId]) state.heroEquip[heroId] = { hat: "", wand: "", wands: [], chest: "", wings: "" };
  const eq = state.heroEquip[heroId];
  if (heroId === "pochacco" && (eq.wand === "wand_star" || eq.wand === "wand_lollipop")) {
    eq.wand = "";
  }
  if (!Array.isArray(eq.wands)) {
    eq.wands = eq.wand ? [eq.wand] : [];
  }
  if (heroId === "pochacco") {
    eq.wands = eq.wands.filter(id => id !== "wand_star" && id !== "wand_lollipop");
  }
  eq.wands = [...new Set(eq.wands.filter(Boolean))].slice(0, 3);
  eq.wand = eq.wands[0] || "";
  return eq;
}

function renderHeroLayersHtml(heroId, previewItem = null, opts = {}) {
  const activeSk = state.activeSkin || "default";
  const heroObj = HEROES[heroId] || HEROES.purin;
  const skinBaseImg = (typeof getHeroSkinImg === "function") ? getHeroSkinImg(heroId, activeSk) : heroObj.img;
  const isPure = !!(state && state.equipPureMode && state.equipPureMode[heroId]);
  const eq = getHeroEquipObj(heroId);
  const active = { ...eq };
  let activeWands = [...(eq.wands || [])];
  let prevSlot = "";
  let prevWandId = "";
  if (previewItem && previewItem.type !== "furniture") {
    const appliesTo = previewItem.owner === "all" ? state.hero : previewItem.owner;
    if (appliesTo === heroId) {
      if (previewItem.type === "wand") {
        if (!activeWands.includes(previewItem.id)) activeWands = [...activeWands, previewItem.id].slice(-3);
        prevWandId = previewItem.id;
      } else {
        active[previewItem.type] = previewItem.id;
        prevSlot = previewItem.type;
      }
    }
  }
  if (isPure && !prevSlot && !prevWandId) {
    const pNorm = getHeroSkinVisualNorm(heroId, activeSk, false);
    const pTf = `translateY(${pNorm.dy}%) scale(${pNorm.s})`;
    return `<div class="hero-norm-wrap relative w-full h-full" style="transform:${pTf}; transform-origin:center bottom;"><img referrerpolicy="no-referrer" src="${skinBaseImg}" style="position:relative; z-index:5;" class="w-full h-full object-contain object-bottom sprite-cutout" alt="${heroObj.short}" /></div>`;
  }
  const maxWands = (opts && opts.mode === "partner") ? 1 : 3;
  const shownWands = activeWands.slice(0, maxWands);
  const wpnModeRaw = getHeroWeaponMode(heroId, activeSk);
  // 預覽單一武器時若目前為「不顯示」，暫以「浮游」呈現方便檢視
  const effectiveWpnMode = (prevWandId && wpnModeRaw === "hidden") ? "float" : wpnModeRaw;
  // v6.13.10: 僅「原始造型＋手持模式且有裝備武器」切無武器圖；浮游與不顯示均保留原版有武器圖
  const useCleanBase = (activeSk === "default") && !!HERO_CLEAN_BASE_IMGS[heroId] && (effectiveWpnMode === "held") && (shownWands.length > 0);
  const resolvedBaseImg = useCleanBase ? HERO_CLEAN_BASE_IMGS[heroId] : skinBaseImg;
  const auraCls = `wpn-aura-${heroId}`;
  const weaponsHtml = (effectiveWpnMode === "hidden") ? "" : shownWands.map((wid, idx) => {
    const it = SHOP_ITEMS.find(x => x.id === wid);
    if (!it) return "";
    const isP = prevWandId === wid;
    if (effectiveWpnMode === "held" && idx === 0) {
      const held = getHeldWeaponAnchorStyle(heroId);
      return `<img referrerpolicy="no-referrer" src="${it.img}" style="position:absolute; top:${held.top}%; left:${held.left}%; width:${held.width}%; z-index:7; --rot:${held.rot}deg; transform-origin:${held.origin};" class="object-contain sprite-cutout pointer-events-none wpn-layer wpn-held-layer ${isP ? "preview-glow" : ""}" alt="${it.name}" />`;
    }
    const isHeldMode = (effectiveWpnMode === "held");
    const floatIdx = isHeldMode ? (idx - 1) : idx;
    const floatTotal = isHeldMode ? Math.max(1, shownWands.length - 1) : shownWands.length;
    const arc = getFloatWeaponArcStyle(heroId, floatIdx, floatTotal, isHeldMode);
    return `<img referrerpolicy="no-referrer" src="${it.img}" style="position:absolute; top:${arc.top}%; left:${arc.left}%; width:${arc.width}%; z-index:3; --rot:${arc.rot}deg; animation-delay:${arc.delay}s;" class="object-contain sprite-cutout pointer-events-none wpn-layer anim-float-weapon-pro ${auraCls} ${isP ? "preview-glow" : ""}" alt="${it.name}" />`;
  }).join("");
  const makeLayer = (slot) => {
    const iid = active[slot];
    if (!iid) return "";
    const isP = prevSlot === slot;
    if (!isP && isSlotAvoidedBySkin(heroId, slot, activeSk)) return "";
    const it = SHOP_ITEMS.find(x => x.id === iid);
    if (!it) return "";
    return `<img referrerpolicy="no-referrer" src="${it.img}" style="position:absolute; ${getEquipStyle(heroId, it.id, activeSk)}" class="object-contain sprite-cutout pointer-events-none ${isP ? "preview-glow" : ""}" alt="${it.name}" />`;
  };
  const norm = getHeroSkinVisualNorm(heroId, activeSk, useCleanBase);
  const normTf = `translateY(${norm.dy}%) scale(${norm.s})`;
  return `
    <div class="hero-norm-wrap relative w-full h-full" style="transform:${normTf}; transform-origin:center bottom;">
      ${makeLayer("wings")}
      <img referrerpolicy="no-referrer" src="${resolvedBaseImg}" style="position:relative; z-index:5;" class="w-full h-full object-contain object-bottom sprite-cutout" alt="${heroObj.short}" />
      ${weaponsHtml}
      ${makeLayer("hat")}
      ${makeLayer("chest")}
    </div>
  `;
}





function getActiveHomeStageObj() {
  const lv = (state && state.level) ? state.level : 1;
  const curId = (state && state.activeHomeStage) || "stage_default";
  const found = HOME_STAGES.find(s => s.id === curId && lv >= s.reqLv);
  return found || HOME_STAGES[0];
}
function openHomeStagePickerModal() {
  const lv = (state && state.level) ? state.level : 1;
  const cur = getActiveHomeStageObj();
  const nextLocked = HOME_STAGES.find(s => lv < s.reqLv) || null;
  const cleanStageDesc = (desc) => String(desc || "")
    .replace(/Lv\.?\s*(\d+)/gi, "$1 級")
    .replace(/^\d+\s*級解鎖[！!：:\s]*/g, "")
    .trim();
  const cardsHtml = HOME_STAGES.map(st => {
    const unlocked = lv >= st.reqLv;
    const active = cur.id === st.id;
    const isNextLocked = !unlocked && nextLocked && nextLocked.id === st.id;
    const needLv = Math.max(1, st.reqLv - lv);
    const cleanedDesc = cleanStageDesc(st.desc);
    const cardCls = active
      ? "border-[#E59BB5] bg-[#FFF7FA] ring-2 ring-[#F4D3E1] shadow-sm"
      : (unlocked ? "border-[#E8DCC8] bg-[#FFFDF9] hover:bg-[#FFF9F0] shadow-2xs" : "border-[#EAE2D6] bg-[#FAF7F2]");
    const imgStyle = unlocked ? "" : 'style="filter:saturate(0.4) opacity(0.68) brightness(1.03);"';
    const badgeHtml = active
      ? `<span class="px-3 py-1 rounded-full text-xs font-black whitespace-nowrap shrink-0 bg-[#DCF2E5] border-2 border-[#9AD0B3] text-[#1E563B]">✓ 使用中</span>`
      : (unlocked
        ? `<span class="px-3 py-1 rounded-full text-xs font-black whitespace-nowrap shrink-0 bg-[#FCE1EC] border-2 border-[#E5A7BE] text-[#7D2B4C]">套用舞台</span>`
        : `<span class="px-3 py-1 rounded-full text-xs font-black whitespace-nowrap shrink-0 bg-[#F3EFE9] border border-[#DDD4C6] text-stone-500">${renderWatercolorTextHtml(`🔒 ${st.reqLv} 級解鎖`, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5 shrink-0")}</span>`);
    return `
      <button type="button" data-home-stage="${st.id}" ${unlocked ? "" : "disabled"} class="home-stage-pick-btn sanrio-btn w-full p-2.5 rounded-2xl border-2 text-left flex flex-col gap-2 ${cardCls}">
        <div class="relative w-full aspect-[2/1] rounded-xl overflow-hidden border border-[#E8DCC8] bg-[#FAF5EC]">
          <img referrerpolicy="no-referrer" loading="lazy" decoding="async" src="${st.img}" class="w-full h-full object-cover" ${imgStyle} alt="${st.name}" />
          ${isNextLocked ? `<span class="absolute top-2 right-2 px-2.5 py-0.5 rounded-full border border-[#E3B77E] text-[#6E3B09] text-[11px] font-black shadow-2xs" style="background:rgba(255,253,249,0.95);">✨ 再 ${needLv} 級解鎖</span>` : ""}
        </div>
        <div class="flex items-center justify-between gap-2 px-0.5">
          <div class="min-w-0 flex-1">
            <div class="text-sm font-black ${unlocked ? "text-stone-800" : "text-stone-500"} truncate">${renderWatercolorTextHtml(`${st.icon} ${st.name}`, "w-[18px] h-[18px] inline-block object-contain align-[-3px] mr-1 shrink-0")}</div>
            ${cleanedDesc ? `<div class="text-xs font-bold ${unlocked ? "text-stone-600" : "text-stone-400"} leading-snug mt-0.5">${cleanedDesc}</div>` : ""}
          </div>
          ${badgeHtml}
        </div>
      </button>
    `;
  }).join("");
  showModal("🎭 登場大舞台（每 10 級解鎖）", `
    <div class="space-y-2.5 pb-2">
      <div class="text-xs font-bold text-[#7D2B4C] bg-[#FFF5F9] border border-[#F0D6DF] rounded-xl px-3 py-2">目前等級：<strong>${lv} 級</strong>（已解鎖 ${HOME_STAGES.filter(s => lv >= s.reqLv).length} / ${HOME_STAGES.length} 座舞台）</div>
      <div class="space-y-2.5">${cardsHtml}</div>
    </div>
  `);
  document.querySelectorAll(".home-stage-pick-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      if (btn.disabled) return;
      SFX.win();
      state.activeHomeStage = btn.dataset.homeStage;
      saveState();
      if (typeof resolveAllStageCinPlaceholders === "function") resolveAllStageCinPlaceholders();
  renderHUD();
      closeModal();
    });
  });
}
function getThemeMetaForBg(bgId) {
  const t = COTTAGE_THEMES.find(x => x.id === bgId) || COTTAGE_THEMES[0];
  const parts = String(t.name || "🏠 小屋").trim().split(/\s+/);
  const fallbackIcon = parts.length > 1 ? parts[0] : "🏠";
  const fallbackText = (parts.length > 1 ? parts.slice(1).join("") : parts[0]).slice(0, 4);
  return {
    shortIcon: t.shortIcon || fallbackIcon,
    shortName: t.shortName || fallbackText,
    teaName: t.teaName || "🍰 辦下午茶派對",
    wishName: t.wishName || "🌠 許願流星籤"
  };
}
function getRoomActiveBgId(roomId) {
  ensureCottageRooms();
  if ((state.activeRoomId || "room1") === roomId) return state.activeBg || "bg_default";
  const rmObj = state.cottageRooms && state.cottageRooms[roomId];
  const def = COTTAGE_ROOM_DEFS.find(x => x.id === roomId);
  return (rmObj && rmObj.activeBg) || (def && def.defaultBg) || "bg_default";
}
function getRoomTabDisplay(roomId) {
  const custom = state && state.cottageRoomNames && state.cottageRoomNames[roomId];
  if (custom && custom.text) {
    return { icon: custom.icon || "🏠", name: custom.text, isCustom: true };
  }
  const meta = getThemeMetaForBg(getRoomActiveBgId(roomId));
  return { icon: meta.shortIcon, name: meta.shortName, isCustom: false };
}







const WATERCOLOR_ICON_MAP = {
  // Sheet A (Titles / Avatars / Frames)
  "🐾": "./assets/images/icons/icon_t_paw.webp",
  // v6.30.2 18 New Crisp Hand-Painted UI / Bond / Stage / Role Icons
  "🧰": "./assets/images/icons/icon_ui_chest_mini.webp",
  "🔤": "./assets/images/icons/icon_ui_abc_card.webp",
  "📒": "./assets/images/icons/icon_ui_zh_notebook.webp",
  "🙈": "./assets/images/icons/icon_ui_peek_hide.webp",
  "🎭": "./assets/images/icons/icon_ui_stage.webp",
  "🍪": "./assets/images/icons/icon_bond_cookie.webp",
  "🎈": "./assets/images/icons/icon_bond_balloon.webp",
  "⬆️": "./assets/images/icons/icon_ui_arrow_up.webp",
  "📻": "./assets/images/icons/icon_ui_radio.webp",
  "🌼": "./assets/images/icons/icon_stage_sunflower.webp",
  "🎪": "./assets/images/icons/icon_stage_circus.webp",
  "🍭": "./assets/images/icons/icon_stage_lollipop.webp",
  "🐚": "./assets/images/icons/icon_stage_shell.webp",
  "🏰": "./assets/images/icons/icon_stage_castle.webp",
  "🚂": "./assets/images/icons/icon_stage_train.webp",
  "☁️": "./assets/images/icons/icon_bond_cloud.webp",
  "⛄": "./assets/images/icons/icon_role_snowman.webp",
  "🍉": "./assets/images/icons/icon_role_watermelon.webp",
  "💫": "./assets/images/icons/icon_mono_sparkle.webp?v=6.39.0",
  "📐": "./assets/images/icons/icon_subj_math.webp?v=6.39.0",
  "🎀": "./assets/images/icons/icon_t_ribbon.webp",
  "🐹": "./assets/images/pets/pet_hamster_mint_head.webp",
  "🔥": "./assets/images/icons/icon_t_flame.webp",
  "🍓": "./assets/images/icons/icon_t_strawberry.webp",
  "🧁": "./assets/images/icons/icon_t_cupcake.webp",
  "🍀": "./assets/images/icons/icon_t_clover.webp",
  "💎": "./assets/images/icons/icon_t_diamond.webp",
  "🦋": "./assets/images/icons/icon_t_butterfly.webp",
  "🐱": "./assets/images/icons/icon_t_cat.webp",
  "🦄": "./assets/images/icons/icon_t_unicorn.webp",
  "🧸": "./assets/images/icons/icon_t_bear.webp",
  // Sheet B (Cottage / Weather / Room Signs / Bag)
  "🛋️": "./assets/images/icons/icon_cot_sofa.webp",
  "🎒": "./assets/images/icons/icon_cot_bag.webp",
  "🍬": "./assets/images/icons/icon_cot_candy.webp",
  "☀️": "./assets/images/icons/icon_cot_sun.webp",
  "❄️": "./assets/images/icons/icon_cot_snow.webp",
  "🌠": "./assets/images/icons/icon_cot_wish.webp",
  "🏕️": "./assets/images/icons/icon_cot_camp.webp",
  "🏖️": "./assets/images/icons/icon_cot_beach.webp",
  "🏖": "./assets/images/icons/icon_cot_beach.webp",
  "🏕": "./assets/images/icons/icon_cot_camp.webp",
  "🏀": "./assets/images/icons/icon_ui_medal.webp",
  // v6.46.5 English Dojo G1-G3 watercolor icons
  "🪑": "./assets/images/icons/dojo_desk.webp",
  "🧽": "./assets/images/icons/dojo_eraser.webp",
  "🖊️": "./assets/images/icons/dojo_pen.webp",
  "🖊": "./assets/images/icons/dojo_pen.webp",
  "🖍️": "./assets/images/icons/dojo_crayon.webp",
  "🖍": "./assets/images/icons/dojo_crayon.webp",
  "📓": "./assets/images/icons/dojo_notebook.webp",
  "💻": "./assets/images/icons/dojo_computer.webp",
  "🛏️": "./assets/images/icons/dojo_quilt.webp",
  "🛏": "./assets/images/icons/dojo_quilt.webp",
  "🕰️": "./assets/images/icons/dojo_clock.webp",
  "🕰": "./assets/images/icons/dojo_clock.webp",
  "🪟": "./assets/images/icons/dojo_window.webp",
  "🪮": "./assets/images/icons/dojo_comb.webp",
  "🧻": "./assets/images/icons/dojo_tissue.webp",
  "👓": "./assets/images/icons/dojo_glasses.webp",
  "✂️": "./assets/images/icons/dojo_scissors.webp",
  "✂": "./assets/images/icons/dojo_scissors.webp",
  "🧴": "./assets/images/icons/dojo_glue.webp",
  "📎": "./assets/images/icons/dojo_stapler.webp",
  "📁": "./assets/images/icons/dojo_folder.webp",
  "🐟": "./assets/images/icons/dojo_fish.webp",
  "🦁": "./assets/images/icons/dojo_lion.webp",
  "🐐": "./assets/images/icons/dojo_goat.webp",
  "🐵": "./assets/images/icons/dojo_monkey.webp",
  "🐙": "./assets/images/icons/dojo_octopus.webp",
  "🐭": "./assets/images/icons/dojo_mouse.webp",
  "🐼": "./assets/images/icons/dojo_panda.webp",
  "🐰": "./assets/images/icons/dojo_rabbit.webp",
  "🐘": "./assets/images/icons/dojo_elephant.webp",
  "🐶": "./assets/images/icons/dojo_dog.webp",
  "🐕": "./assets/images/icons/dojo_dog.webp",
  "🐦": "./assets/images/icons/dojo_bird.webp",
  "🐸": "./assets/images/icons/dojo_frog.webp",
  "🐻": "./assets/images/icons/dojo_bear.webp",
  "🦊": "./assets/images/icons/dojo_fox.webp",
  "🦓": "./assets/images/icons/dojo_zebra.webp",
  "🐺": "./assets/images/icons/dojo_wolf.webp",
  "🐔": "./assets/images/icons/dojo_hen.webp",
  "🐴": "./assets/images/icons/dojo_pony.webp",
  "🐷": "./assets/images/icons/dojo_pig.webp",
  "🐞": "./assets/images/icons/dojo_bug.webp",
  "🦒": "./assets/images/icons/dojo_giraffe.webp",
  "🐣": "./assets/images/icons/dojo_chick.webp",
  "🌹": "./assets/images/icons/dojo_rose.webp",
  "🌳": "./assets/images/icons/dojo_tree.webp",
  "🏞️": "./assets/images/icons/dojo_zoo.webp",
  "🏞": "./assets/images/icons/dojo_zoo.webp",
  "🧊": "./assets/images/icons/dojo_igloo.webp",
  "🪴": "./assets/images/icons/dojo_plant.webp",
  "🥐": "./assets/images/icons/dojo_bakery.webp",
  "🏥": "./assets/images/icons/dojo_clinic.webp",
  "🏭": "./assets/images/icons/dojo_factory.webp",
  "🏢": "./assets/images/icons/dojo_office.webp",
  "🏬": "./assets/images/icons/dojo_mall.webp",
  "🍋": "./assets/images/icons/dojo_lemon.webp",
  "🥜": "./assets/images/icons/dojo_nut.webp",
  "🍑": "./assets/images/icons/dojo_peach.webp",
  "🍗": "./assets/images/icons/dojo_chicken.webp",
  "🥤": "./assets/images/icons/dojo_soda.webp",
  "🍐": "./assets/images/icons/dojo_pear.webp",
  "🧀": "./assets/images/icons/dojo_cheese.webp",
  "🍲": "./assets/images/icons/dojo_pot.webp",
  "🥩": "./assets/images/icons/dojo_steak.webp",
  "🥗": "./assets/images/icons/dojo_salad.webp",
  "🥯": "./assets/images/icons/dojo_bun.webp",
  "🍘": "./assets/images/icons/dojo_crackers.webp",
  "🛁": "./assets/images/icons/dojo_bathtub.webp",
  "🚰": "./assets/images/icons/dojo_sink.webp",
  "🧶": "./assets/images/icons/dojo_rug.webp",
  "📺": "./assets/images/icons/dojo_tv.webp",
  "👒": "./assets/images/icons/dojo_hat.webp",
  "🧥": "./assets/images/icons/dojo_jacket.webp",
  "🧢": "./assets/images/icons/dojo_cap.webp",
  "🪭": "./assets/images/icons/dojo_fan.webp",
  "👛": "./assets/images/icons/dojo_wallet.webp",
  "⌚": "./assets/images/icons/dojo_watch.webp",
  "👖": "./assets/images/icons/dojo_jeans.webp",
  "🥾": "./assets/images/icons/dojo_boots.webp",
  "👚": "./assets/images/icons/dojo_pajamas.webp",
  "🩳": "./assets/images/icons/dojo_shorts.webp",
  "🧦": "./assets/images/icons/dojo_socks.webp",
  "🩴": "./assets/images/icons/dojo_slippers.webp",
  "👕": "./assets/images/icons/dojo_tshirt.webp",
  "👟": "./assets/images/icons/dojo_sneakers.webp",
  "🧣": "./assets/images/icons/dojo_scarf.webp",
  "🪥": "./assets/images/icons/dojo_toothbrush.webp",
  "🪁": "./assets/images/icons/dojo_kite.webp",
  "🤖": "./assets/images/icons/dojo_robot.webp",
  "🪆": "./assets/images/icons/dojo_doll.webp",
  "🚗": "./assets/images/icons/dojo_car.webp",
  "🚲": "./assets/images/icons/dojo_bicycle.webp",
  "🪀": "./assets/images/icons/dojo_yoyo.webp",
  "⚾": "./assets/images/icons/dojo_baseball.webp",
  "🤸": "./assets/images/icons/dojo_jumprope.webp",
  "⚽": "./assets/images/icons/dojo_ball.webp",
  "🚐": "./assets/images/icons/dojo_van.webp",
  "✈️": "./assets/images/icons/dojo_jet.webp",
  "✈": "./assets/images/icons/dojo_jet.webp",
  "🥅": "./assets/images/icons/dojo_net.webp",
  "🎹": "./assets/images/icons/dojo_piano.webp",
  "🥁": "./assets/images/icons/dojo_drum.webp",
  "🎾": "./assets/images/icons/dojo_tennis.webp",
  "🛴": "./assets/images/icons/dojo_scooter.webp",
  "👧": "./assets/images/icons/dojo_girl.webp",
  "👨": "./assets/images/icons/dojo_father.webp",
  "👦": "./assets/images/icons/dojo_brother.webp",
  "👵": "./assets/images/icons/dojo_grandma.webp",
  "👴": "./assets/images/icons/dojo_grandpa.webp",
  "👶": "./assets/images/icons/dojo_baby.webp",
  "👨‍🍳": "./assets/images/icons/dojo_cook.webp",
  "👩‍⚕️": "./assets/images/icons/dojo_nurse.webp",
  "🩺": "./assets/images/icons/dojo_doctor.webp",
  "🧑‍🌾": "./assets/images/icons/dojo_farmer.webp",
  "🦷": "./assets/images/icons/dojo_tooth.webp",
  "🧑‍✈️": "./assets/images/icons/dojo_pilot.webp",
  "👮": "./assets/images/icons/dojo_police.webp",
  "🧑‍🚒": "./assets/images/icons/dojo_firefighter.webp",
  "🚕": "./assets/images/icons/dojo_taxi.webp",
  "👷": "./assets/images/icons/dojo_engineer.webp",
  "🏊": "./assets/images/icons/dojo_swim.webp",
  "💃": "./assets/images/icons/dojo_dance.webp",
  "🎤": "./assets/images/icons/dojo_sing.webp",
  "🛝": "./assets/images/icons/dojo_swings.webp",
  "🛹": "./assets/images/icons/dojo_skateboard.webp",
  "🛷": "./assets/images/icons/dojo_sled.webp",
  "🎡": "./assets/images/icons/dojo_ferris.webp",
  "🚌": "./assets/images/icons/dojo_bus.webp",
  "🚆": "./assets/images/icons/dojo_train.webp",
  "🧼": "./assets/images/icons/dojo_soap.webp",
  "🧵": "./assets/images/icons/dojo_string.webp",
  "📧": "./assets/images/icons/dojo_email.webp",
  "🥋": "./assets/images/icons/dojo_karate.webp",
  "🚶": "./assets/images/icons/dojo_walk.webp",
  "😊": "./assets/images/icons/dojo_smile.webp",
  "🥱": "./assets/images/icons/dojo_tired.webp",
  "💨": "./assets/images/icons/dojo_windy.webp",
  "😋": "./assets/images/icons/dojo_hungry.webp",
  "🤒": "./assets/images/icons/dojo_sick.webp",
  "😒": "./assets/images/icons/dojo_bored.webp",
  "🤩": "./assets/images/icons/dojo_excited.webp",
  "📄": "./assets/images/icons/dojo_paper.webp",
  "🎶": "./assets/images/icons/dojo_music.webp",
  "🕞": "./assets/images/icons/dojo_clock330.webp",
  "🕒": "./assets/images/icons/dojo_clock300.webp",
  "🕛": "./assets/images/icons/dojo_clock300.webp",
  "🌙": "./assets/images/icons/icon_cot_moon.webp",
  // Special Pet Heads
  "pet_dog": "./assets/images/pets/pet_dog_head.webp",
  "pet_mint": "./assets/images/pets/pet_hamster_mint_head.webp",
  "pet_pink": "./assets/images/pets/pet_pink_hamster_head.webp",
  "pet_chinchilla": "./assets/images/icons/icon_emblem_chinchilla.webp",
  "pet_berry": "./assets/images/pets/pet_berry_cat_portrait.webp",
  "pet_duck": "./assets/images/icons/icon_emblem_duck.webp",
  "pet_unicorn": "./assets/images/icons/icon_emblem_unicorn.webp",
  "pet_pony": "./assets/images/icons/icon_emblem_pony.webp",
  // v6.29.3 New Universal & Online Mode Icons
  "🎉": "./assets/images/icons/icon_ui_party_popper.webp",
  "🎊": "./assets/images/icons/icon_ui_party_popper.webp",
  "⭐": "./assets/images/icons/icon_ui_star.webp",
  "🌟": "./assets/images/icons/icon_ui_star.webp",
  "💗": "./assets/images/icons/icon_ui_heart.webp",
  "💖": "./assets/images/icons/icon_ui_heart.webp",
  "💞": "./assets/images/icons/icon_ui_heart.webp",
  "win_shield": "./assets/images/icons/icon_ui_shield_win.webp",
  "🌐": "./assets/images/icons/icon_mode_online.webp",
  "🏁": "./assets/images/icons/icon_mode_territory.webp",
  "🪢": "./assets/images/icons/icon_mode_tug.webp",
  "🤝": "./assets/images/icons/icon_mode_coop_boss.webp",
  "💣": "./assets/images/icons/icon_mode_bomb.webp",
  "🌿": "./assets/images/icons/icon_subj_science.webp",
  "⛵": "./assets/images/icons/icon_subj_social.webp",
  "🗺️": "./assets/images/icons/icon_ui_map.webp",
  "🧳": "./assets/images/icons/icon_ui_postcard.webp",
  "📱": "./assets/images/icons/icon_mode_local_2p.webp",
  "🍱": "./assets/images/icons/icon_mono_bento.webp",
  "🚪": "./assets/images/icons/icon_mono_door.webp",
  "🌱": "./assets/images/icons/icon_ui_sprout.webp",
  "📋": "./assets/images/icons/icon_mode_scroll.webp",
  // Free Existing Watercolor Reuses
  "🍮": "./assets/images/tea/tea_purin_01.webp",
  "🍰": "./assets/images/icons/icon_food_shortcake.webp",
  "⚡": "./assets/images/icons/icon_mode_blitz.webp",
  "🌸": "./assets/images/icons/icon_subj_chinese.webp",
  "✨": "./assets/images/icons/icon_mono_sparkle.webp?v=6.39.0",
  "🌈": "./assets/images/icons/icon_mono_rainbow.webp",
  "👑": "./assets/images/icons/icon_mono_crown.webp",
  "🗼": "./assets/images/icons/icon_mode_tower.webp",
  "🛡️": "./assets/images/icons/icon_train_shield.webp",
  "🏠": "./assets/images/icons/icon_ui_house.webp",
  "🏡": "./assets/images/icons/icon_ui_house.webp",
  "📖": "./assets/images/icon_hub_book.webp",
  "📚": "./assets/images/icons/icon_mode_book.webp",
  "📘": "./assets/images/icons/icon_mode_book.webp",
  "🪄": "./assets/images/icons/icon_subj_english.webp?v=6.39.0",
  "🏆": "./assets/images/icons/icon_ui_trophy.webp",
  "🎵": "./assets/images/icons/icon_mode_listening.webp",
  "🎧": "./assets/images/icons/icon_mode_listening.webp",
  "🎨": "./assets/images/icons/icon_park_art.webp",
  "✏️": "./assets/images/icons/icon_park_art.webp",
  "⚔️": "./assets/images/icon_hub_special.webp",
  "⚔": "./assets/images/icons/icon_train_attack.webp",
  "💾": "./assets/images/icons/icon_bookmark.webp",
  "🔜": "./assets/images/icons/icon_ui_arrow_right.webp",
  "👾": "./assets/images/icons/icon_mode_coop_boss.webp",
  "🧹": "./assets/images/icons/icon_mono_sparkle.webp",
  "↩️": "./assets/images/icons/icon_ui_refresh.webp",
  "🎮": "./assets/images/icons/icon_mode_party.webp",
  "🎲": "./assets/images/icons/icon_mode_monopoly.webp",
  "🧮": "./assets/images/icons/icon_mode_math.webp",
  "🃏": "./assets/images/icons/icon_mode_memory.webp",
  "⏰": "./assets/images/icons/icon_mode_clock.webp",
  "🎯": "./assets/images/icons/icon_mode_target.webp",
  "🏫": "./assets/images/icons/icon_mode_school.webp",
  "📜": "./assets/images/icons/icon_mode_scroll.webp",
  "🔮": "./assets/images/icon_cottage_weather.webp",
  "🪧": "./assets/images/icon_cottage_chalkboard.webp",
  "📷": "./assets/images/icons/icon_mode_camera.webp",
  "🥚": "./assets/images/icon_cot_pet.webp",
  "🔭": "./assets/images/pokedex5/sky_mini_telescope.webp",
  "🎁": "./assets/images/icons/icon_mono_gift.webp",
  "🎟️": "./assets/images/icons/icon_park_coupon.webp",
  "💡": "./assets/images/icons/icon_train_hint.webp",
  "🔊": "./assets/images/icons/icon_ui_speaker.webp?v=2",
  "✅": "./assets/images/icons/icon_ui_check.webp",
  "✔️": "./assets/images/icons/icon_ui_check.webp",
  "🔒": "./assets/images/icons/icon_ui_lock.webp",
  "🔍": "./assets/images/icons/icon_ui_search.webp",
  "🔎": "./assets/images/icons/icon_ui_search.webp",
  "🔄": "./assets/images/icons/icon_ui_refresh.webp",
  "❌": "./assets/images/icons/icon_ui_close.webp",
  "✖️": "./assets/images/icons/icon_ui_close.webp",
  "❓": "./assets/images/icons/icon_ui_help.webp",
  "⚙️": "./assets/images/icons/icon_ui_settings.webp",
  "⚙": "./assets/images/icons/icon_ui_settings.webp",
  "🏅": "./assets/images/icons/icon_ui_medal.webp",
  "🐢": "./assets/images/icons/icon_ui_turtle.webp?v=2",
  "🔇": "./assets/images/icons/icon_ui_mute.webp",
  "🐇": "./assets/images/icons/icon_ui_rabbit.webp",
  "🧭": "./assets/images/icons/icon_ui_compass.webp",
  // v6.31.1 補齊 19 張手繪水彩圖示＋常用別名
  "🎓": "./assets/images/icons/icon_ui_grad_cap.webp",
  "🧠": "./assets/images/icons/icon_ui_brain_spark.webp",
  "📫": "./assets/images/icons/icon_ui_mailbox.webp",
  "📬": "./assets/images/icons/icon_ui_mailbox.webp",
  "🛟": "./assets/images/icons/icon_ui_lifebuoy.webp",
  "📅": "./assets/images/icons/icon_ui_calendar.webp",
  "📊": "./assets/images/icons/icon_ui_chart.webp",
  "🎙️": "./assets/images/icons/icon_ui_mic.webp",
  "💬": "./assets/images/icons/icon_ui_chat_bubble.webp",
  "🗣️": "./assets/images/icons/icon_ui_chat_bubble.webp",
  "⬅️": "./assets/images/icons/icon_ui_arrow_left.webp",
  "➡️": "./assets/images/icons/icon_ui_arrow_right.webp",
  "🌧️": "./assets/images/icons/icon_sky_raincloud.webp",
  "🪐": "./assets/images/icons/icon_sky_planet.webp",
  "🚀": "./assets/images/icons/icon_sky_rocket.webp",
  "🍚": "./assets/images/icons/icon_food_ricebowl.webp",
  "🍢": "./assets/images/icons/icon_food_skewer.webp",
  "🧋": "./assets/images/icons/icon_food_boba.webp",
  "🍽️": "./assets/images/icons/icon_food_cutlery.webp",
  "🛎️": "./assets/images/icons/icon_food_bell.webp",
  "🐥": "./assets/images/icons/icon_pet_chick.webp",
  "✍️": "./assets/images/icons/icon_park_art.webp",
  "💜": "./assets/images/icons/icon_ui_heart.webp",
  "👆": "./assets/images/icons/icon_mono_sparkle.webp?v=6.39.0",
  "☝️": "./assets/images/icons/icon_mono_sparkle.webp?v=6.39.0",
  "🔗": "./assets/images/icons/icon_ui_compass.webp",
  "🧂": "./assets/images/icons/icon_mono_sparkle.webp?v=6.39.0",
  "🌤️": "./assets/images/icons/icon_cot_sun.webp",
  "🆕": "./assets/images/icons/icon_mono_sparkle.webp?v=6.39.0",
  "⚠️": "./assets/images/icon_modal_alert.webp",
  "⚠": "./assets/images/icon_modal_alert.webp",
  "⏸️": "./assets/images/icons/icon_mode_clock.webp",
  "⏸": "./assets/images/icons/icon_mode_clock.webp",
  "👩‍🏫": "./assets/images/icons/icon_mode_school.webp",
  "👩": "./assets/images/icons/icon_mode_school.webp",
  "🧱": "./assets/images/icons/icon_mode_territory.webp",
  "🧺": "./assets/images/icons/icon_cot_bag.webp",
  "💔": "./assets/images/icons/icon_ui_heart.webp",
  "🎰": "./assets/images/icons/icon_park_gacha.webp",
  "💪": "./assets/images/icons/icon_park_training.webp",
  "👂": "./assets/images/icons/icon_mode_listening.webp",
  "🗑️": "./assets/images/icons/icon_ui_close.webp",
  "🗑": "./assets/images/icons/icon_ui_close.webp",
  "📸": "./assets/images/icons/icon_mode_camera.webp",
  "👁️": "./assets/images/icons/icon_ui_peek_hide.webp",
  "👁": "./assets/images/icons/icon_ui_peek_hide.webp",
  "👀": "./assets/images/icons/icon_ui_peek_hide.webp",
  "➕": "./assets/images/icons/icon_mono_sparkle.webp?v=6.39.0",
  "🧩": "./assets/images/icons/icon_mode_memory.webp",
  "🎬": "./assets/images/icons/icon_ui_stage.webp",
  "🖼️": "./assets/images/icons/icon_park_art.webp",
  "🖼": "./assets/images/icons/icon_park_art.webp",
  "✏": "./assets/images/icon_modal_pencil.webp",
  "📡": "./assets/images/icon_modal_signal.webp",
  "🎙": "./assets/images/icon_modal_weather_mic.webp",
  "♨️": "./assets/images/icons/icon_art_onsen.webp",
  "♨": "./assets/images/icons/icon_art_onsen.webp",
  "🎄": "./assets/images/icons/icon_art_xmas.webp",
  "🪙": "./assets/images/icons/icon_emblem_pony.webp",

  // v6.41.0: 39 new Sanrio watercolor icons (33 treasures + 6 UI/Titles/Dojo/Arcade)
  "🐉": "./assets/images/icons/icon_dragon.webp",
  "🥞": "./assets/images/icons/icon_pancakes.webp",
  "📦": "./assets/images/icons/icon_box.webp",
  "🩹": "./assets/images/icons/icon_bandage.webp",
  "⌨️": "./assets/images/icons/icon_keyboard.webp",
  "⌨": "./assets/images/icons/icon_keyboard.webp",
  "💤": "./assets/images/icons/icon_zzz.webp",
  "📝": "./assets/images/icons/icon_memo.webp",
  "🎐": "./assets/images/icons/icon_windchime.webp",
  "🔖": "./assets/images/icons/icon_bookmark.webp",
  "🍡": "./assets/images/icons/icon_dango.webp",
  "✉️": "./assets/images/icons/icon_envelope.webp",
  "✉": "./assets/images/icons/icon_envelope.webp",
  "🖌️": "./assets/images/icons/icon_paintbrush.webp",
  "🖌": "./assets/images/icons/icon_paintbrush.webp",
  "🍵": "./assets/images/icons/icon_matcha.webp",
  "📏": "./assets/images/icons/icon_ruler.webp",
  "🥧": "./assets/images/icons/icon_pie.webp",
  "🔢": "./assets/images/icons/icon_numblocks.webp",
  "⏱️": "./assets/images/icons/icon_stopwatch.webp",
  "⏱": "./assets/images/icons/icon_stopwatch.webp",
  "⚖️": "./assets/images/icons/icon_scale.webp",
  "⚖": "./assets/images/icons/icon_scale.webp",
  "🔷": "./assets/images/icons/icon_bluediamond.webp",
  "🪷": "./assets/images/icons/icon_lotus.webp",
  "🧲": "./assets/images/icons/icon_magnet.webp",
  "🌡️": "./assets/images/icons/icon_thermometer.webp",
  "🌡": "./assets/images/icons/icon_thermometer.webp",
  "🔋": "./assets/images/icons/icon_battery.webp",
  "🚄": "./assets/images/icons/icon_bullettrain.webp",
  "🏮": "./assets/images/icons/icon_lantern.webp",
  "🛶": "./assets/images/icons/icon_canoe.webp",
  "🏯": "./assets/images/icons/icon_castle.webp",
  "♻️": "./assets/images/icons/icon_recycle.webp",
  "♻": "./assets/images/icons/icon_recycle.webp",
  "🌾": "./assets/images/icons/icon_wheat.webp",
  "🏛️": "./assets/images/icons/icon_museum.webp",
  "🏛": "./assets/images/icons/icon_museum.webp",
  "🥪": "./assets/images/icons/icon_sandwich.webp",
  "☂️": "./assets/images/icons/icon_umbrella.webp",
  "☂": "./assets/images/icons/icon_umbrella.webp",
  "🌦️": "./assets/images/icons/icon_sunrain.webp",
  "🌦": "./assets/images/icons/icon_sunrain.webp",
  "🎫": "./assets/images/icons/icon_ticket.webp",
  "🔔": "./assets/images/icons/icon_bell.webp",
  "📆": "./assets/images/icons/icon_tearcal.webp",
  "🍔": "./assets/images/icons/icon_burger.webp",
  "💧": "./assets/images/icons/icon_droplet.webp",
  "🏷️": "./assets/images/icons/icon_tag.webp",
  "🏷": "./assets/images/icons/icon_tag.webp",

  // v6.42.0: 4 new Sanrio watercolor icons + heart/shield aliases
  "👗": "./assets/images/icons/icon_dress.webp",
  "📌": "./assets/images/icons/icon_pushpin.webp",
  "🍱": "./assets/images/icons/icon_bento.webp",
  "🛗": "./assets/images/icons/icon_elevator.webp",
  "❤️": "./assets/images/icons/icon_ui_heart.webp",
  "❤": "./assets/images/icons/icon_ui_heart.webp",
  "🛡": "./assets/images/icons/icon_train_shield.webp",
  // v6.43.0: medals, dialogues, & online battle watercolor mappings
  "🥇": "./assets/images/icons/icon_ui_medal.webp",
  "🥈": "./assets/images/icons/icon_ui_medal.webp",
  "🥉": "./assets/images/icons/icon_ui_medal.webp",
  "🎖️": "./assets/images/icons/icon_ui_medal.webp",
  "🎖": "./assets/images/icons/icon_ui_medal.webp",
  "💕": "./assets/images/icons/icon_ui_heart.webp",
  "🫖": "./assets/images/tea/tea_purin_02.webp",
  "💥": "./assets/images/icons/icon_mono_sparkle.webp?v=6.39.0",
  "📢": "./assets/images/icons/icon_ui_speaker.webp?v=2",
  "📣": "./assets/images/icons/icon_ui_speaker.webp?v=2",
  "👉": "./assets/images/icons/icon_t_paw.webp",
  "👋": "./assets/images/icons/icon_t_paw.webp",
  "✋": "./assets/images/icons/icon_t_paw.webp",
  "🟡": "./assets/images/icons/icon_ui_star.webp",
  "🟢": "./assets/images/icons/icon_ui_check.webp",
  "👏": "./assets/images/icons/icon_mono_sparkle.webp?v=6.39.0",
  "💯": "./assets/images/icons/icon_ui_trophy.webp",
  "🔑": "./assets/images/icons/icon_ui_star.webp",
  "📶": "./assets/images/icons/icon_mono_sparkle.webp?v=6.39.0",
  "🎛️": "./assets/images/icons/icon_ui_settings.webp",
  "🎛": "./assets/images/icons/icon_ui_settings.webp",
  // v6.45.1: Wishlist foods, shooting star & achievements/tower icons
  "🍜": "./assets/images/icons/icon_food_noodles.webp",
  "🍞": "./assets/images/icons/icon_food_bread.webp",
  "🍕": "./assets/images/icons/icon_food_pizza.webp",
  "🌭": "./assets/images/icons/icon_food_hotdog.webp",
  "🥟": "./assets/images/icons/icon_food_dumplings.webp",
  "🥣": "./assets/images/icons/icon_food_cornsoup.webp",
  "🍎": "./assets/images/icons/icon_food_apple.webp",
  "🍌": "./assets/images/icons/icon_food_banana.webp",
  "🍊": "./assets/images/icons/icon_food_orange.webp",
  "🍇": "./assets/images/icons/icon_food_grapes.webp",
  "🍨": "./assets/images/icons/icon_food_icecream.webp",
  "🥛": "./assets/images/icons/icon_food_milk.webp",
  "🧃": "./assets/images/icons/icon_food_juice.webp",
  "☕": "./assets/images/icons/icon_food_cocoa.webp",
  "🍩": "./assets/images/icons/icon_food_donut.webp",
  "🍟": "./assets/images/icons/icon_food_fries.webp",
  "🍳": "./assets/images/icons/icon_food_friedegg.webp",
  "🍣": "./assets/images/icons/icon_food_sushi.webp",
  "🍝": "./assets/images/icons/icon_food_spaghetti.webp",
  "🍙": "./assets/images/icons/icon_food_onigiri.webp",
  "🍿": "./assets/images/icons/icon_food_popcorn.webp",
  "🍫": "./assets/images/icons/icon_food_chocolate.webp",
  "🔬": "./assets/images/icons/icon_subj_science.webp",
  "💼": "./assets/images/icons/icon_cot_bag.webp",
  "🛍️": "./assets/images/icons/icon_cot_bag.webp",
  "🛍": "./assets/images/icons/icon_cot_bag.webp",
  "🗓️": "./assets/images/icons/icon_ui_calendar.webp",
  "🗓": "./assets/images/icons/icon_ui_calendar.webp",
  "🌌": "./assets/images/icons/icon_sky_planet.webp",
  "🌃": "./assets/images/icons/icon_cot_moon.webp",
  "🏺": "./assets/images/icons/icon_chest_gold.webp",
  "🔧": "./assets/images/icons/icon_cot_sofa.webp",
  "📈": "./assets/images/icons/icon_ui_chart.webp",
};

const HERO_EMBLEM_MAP = {
  purin: "./assets/images/icon_cot_pudding.webp",
  pochacco: "./assets/images/icons/icon_emblem_pochacco.webp",
  cinnamon: "./assets/images/icons/icon_emblem_cinnamon.webp"
};

function renderHeroEmblemHtml(heroId, cls = "w-4 h-4 inline-block object-contain align-[-3px] shrink-0") {
  const src = HERO_EMBLEM_MAP[heroId];
  if (!src) return "";
  return `<img src="${src}" alt="" decoding="sync" class="${cls} pointer-events-none select-none" />`;
}

function renderPetEmblemHtml(petOrId, cls = "w-4 h-4 inline-block object-contain align-[-3px] shrink-0") {
  let p = petOrId;
  if (typeof petOrId === "string" && typeof MINI_PETS !== "undefined") {
    p = MINI_PETS.find(x => x.id === petOrId);
  }
  const src = p && p.emblemImg;
  if (src) {
    return `<img src="${src}" alt="" decoding="sync" class="${cls} pointer-events-none select-none" />`;
  }
  return (p && p.icon && typeof renderStickerIconHtml === "function") ? renderStickerIconHtml(p.icon, cls) : ((p && p.icon) ? p.icon : "");
}

const CSS_STICKER_BADGE_MAP = {
  "1️⃣": { label: "1", cls: "bg-[#FAD9E6] border-[#DF8FA8] text-[#7A1F42] rounded-xl" },
  "2️⃣": { label: "2", cls: "bg-[#D7EFFA] border-[#6AB0DC] text-[#1A5478] rounded-xl" },
  "3️⃣": { label: "3", cls: "bg-[#D6F3E6] border-[#63B591] text-[#16543E] rounded-xl" },
  "4️⃣": { label: "4", cls: "bg-[#FDECC8] border-[#DFA842] text-[#7A4A0A] rounded-xl" },
  "5️⃣": { label: "5", cls: "bg-[#EAE0FA] border-[#A785DA] text-[#4C2A78] rounded-xl" },
  "6️⃣": { label: "6", cls: "bg-[#FFE4D1] border-[#E09B6B] text-[#7A3812] rounded-xl" },
  "7️⃣": { label: "7", cls: "bg-[#FCE1EC] border-[#E293B0] text-[#7A2044] rounded-xl" },
  "8️⃣": { label: "8", cls: "bg-[#E2E7FF] border-[#8FA0E8] text-[#28357A] rounded-xl" },
  "9️⃣": { label: "9", cls: "bg-[#DCF2E5] border-[#79C7A6] text-[#16543E] rounded-xl" },
  "🔟": { label: "10", cls: "bg-[#FFF2CC] border-[#D9A73B] text-[#6B4208] rounded-xl" },
  "1️⃣3️⃣": { label: "13", cls: "bg-[#FAD9E6] border-[#DF8FA8] text-[#7A1F42] rounded-xl" },
  "2️⃣1️⃣": { label: "21", cls: "bg-[#D7EFFA] border-[#6AB0DC] text-[#1A5478] rounded-xl" },
  "4️⃣5️⃣": { label: "45", cls: "bg-[#EAE0FA] border-[#A785DA] text-[#4C2A78] rounded-xl" },
  "💛": { label: "", cls: "bg-[#FDE68A] border-[#D9A73B] rounded-full shadow-inner" },
  "💙": { label: "", cls: "bg-[#93C5FD] border-[#3B82F6] rounded-full shadow-inner" },
  "🟣": { label: "", cls: "bg-[#C4B5FD] border-[#7C3AED] rounded-full shadow-inner" },
  "🩷": { label: "", cls: "bg-[#F9A8D4] border-[#DB2777] rounded-full shadow-inner" },
  "🟠": { label: "", cls: "bg-[#FDBA74] border-[#EA580C] rounded-full shadow-inner" },
  "🩶": { label: "", cls: "bg-[#CBD5E1] border-[#64748B] rounded-full shadow-inner" },
  "⚫": { label: "", cls: "bg-[#334155] border-[#0F172A] rounded-full shadow-inner" },
  "⚪": { label: "", cls: "bg-[#FFFFFF] border-[#CBD5E1] rounded-full shadow-inner" },
  "🤍": { label: "", cls: "bg-[#FFFDF9] border-[#CBD5E1] rounded-full shadow-inner" },
  "🖤": { label: "", cls: "bg-[#334155] border-[#0F172A] rounded-full shadow-inner" },
  "🤎": { label: "", cls: "bg-[#B4835E] border-[#78492A] rounded-full shadow-inner" },
  "💚": { label: "", cls: "bg-[#86EFAC] border-[#16A34A] rounded-full shadow-inner" },
  "🔴": { label: "", cls: "bg-[#FCA5A5] border-[#DC2626] rounded-full shadow-inner" },
  "🔵": { label: "", cls: "bg-[#93C5FD] border-[#2563EB] rounded-full shadow-inner" },
  "⭕": { label: "○", cls: "bg-[#FCE1EC] border-[#DF8FA8] text-[#9E2552] rounded-full" },
  "🔺": { label: "▲", cls: "bg-[#FFE4D1] border-[#E09B6B] text-[#9A4212] rounded-xl" },
  "▬": { label: "▬", cls: "bg-[#D7EFFA] border-[#6AB0DC] text-[#1A5478] rounded-xl" },
  "🟦": { label: "■", cls: "bg-[#D7EFFA] border-[#6AB0DC] text-[#1D5EA8] rounded-xl" },
  "➗": { label: "÷", cls: "bg-[#E2E7FF] border-[#8FA0E8] text-[#28357A] rounded-xl" },
  "🚫": { label: "0%", cls: "bg-[#FDE2E6] border-[#EA9AA8] text-[#8E2D3D] rounded-full" },
  "↔️": { label: "↔", cls: "bg-[#D6F3E6] border-[#63B591] text-[#16543E] rounded-xl" },
  "⬅️➡️": { label: "⇄", cls: "bg-[#EAE0FA] border-[#A785DA] text-[#4C2A78] rounded-xl" },
  "⏪": { label: "◀◀", cls: "bg-[#FDECC8] border-[#DFA842] text-[#7A4A0A] rounded-xl" }
};

function renderCssStickerBadgeHtml(emoji, iconCls = "") {
  const spec = CSS_STICKER_BADGE_MAP[String(emoji || "").trim()];
  if (!spec) return null;
  const clsStr = String(iconCls || "");
  const isLg = /w-1[246]|h-1[246]/.test(clsStr);
  const isMd = /w-[89]|h-[89]|w-10|h-10/.test(clsStr);
  const sizeCls = isLg ? "w-12 h-12 text-xl border-2" : (isMd ? "w-8 h-8 text-sm border-2" : "w-5 h-5 text-[10px] border");
  return `<span class="inline-flex items-center justify-center font-black leading-none select-none shrink-0 shadow-2xs ${sizeCls} ${spec.cls}" aria-hidden="true">${spec.label}</span>`;
}

function renderStickerIconHtml(token, cls = "w-5 h-5 inline-block object-contain align-text-bottom shrink-0") {
  const key = String(token || "").trim();
  if (!key) return "";
  const cssBadge = renderCssStickerBadgeHtml(key, cls);
  if (cssBadge) return cssBadge;
  const src = WATERCOLOR_ICON_MAP[key];
  const esc = (typeof escapeHtmlSafe === "function") ? escapeHtmlSafe : (s => String(s || "").replace(/[&<>"']/g, m => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[m])));
  if (src) {
    return `<img src="${src}" alt="" decoding="sync" class="${cls} pointer-events-none select-none" />`;
  }
  return `<span>${esc(key)}</span>`;
}

let _wcEmojiRegexCache = null;
function getWatercolorEmojiRegex() {
  if (_wcEmojiRegexCache) return _wcEmojiRegexCache;
  const keys = Array.from(new Set([...Object.keys(CSS_STICKER_BADGE_MAP), ...Object.keys(WATERCOLOR_ICON_MAP)])).sort((a, b) => b.length - a.length);
  const escaped = keys.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  _wcEmojiRegexCache = new RegExp(`(${escaped.join("|")})`, "g");
  return _wcEmojiRegexCache;
}

function _replaceWatercolorSeg(seg, re, iconCls) {
  return String(seg || "").replace(re, (m, _g1, offset, full) => {
    const after = full.slice(offset + m.length);
    if (m === "🐾" && /^\s*(?:帕恰狗|Pochacco\b)/i.test(after)) return renderHeroEmblemHtml("pochacco", iconCls);
    if (m === "🍮" && /^\s*(?:布丁狗|Pompompurin\b)/i.test(after)) return renderHeroEmblemHtml("purin", iconCls);
    if ((m === "☁️" || m === "☁") && /^\s*(?:大耳狗|Cinnamoroll\b)/i.test(after)) return renderHeroEmblemHtml("cinnamon", iconCls);
    return renderStickerIconHtml(m, iconCls);
  });
}

function renderWatercolorTextHtml(text, iconCls = "w-[18px] h-[18px] inline-block object-contain align-[-3px] mr-0.5 shrink-0") {
  const raw = String(text || "");
  const esc = (typeof escapeHtmlSafe === "function") ? escapeHtmlSafe : (s => String(s || "").replace(/[&<>"']/g, m => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[m])));
  if (CSS_STICKER_BADGE_MAP[raw.trim()] || WATERCOLOR_ICON_MAP[raw.trim()]) {
    return renderStickerIconHtml(raw.trim(), iconCls);
  }
  const re = getWatercolorEmojiRegex();
  const safe = esc(raw);
  return _replaceWatercolorSeg(safe, re, iconCls);
}

function renderWatercolorHtmlSafe(htmlStr, iconCls = "w-[18px] h-[18px] inline-block object-contain align-[-3px] mr-0.5 shrink-0") {
  const raw = String(htmlStr || "");
  const re = getWatercolorEmojiRegex();
  return raw.split(/(<[^>]+>)/g).map(seg => {
    if (!seg || seg.startsWith("<")) return seg;
    return _replaceWatercolorSeg(seg, re, iconCls);
  }).join("");
}

function resolveModalTitleIcon(titleStr) {
  const raw = String(titleStr || "").trim();
  const m = raw.match(/^(pet_dog|pet_mint|pet_pink|pet_chinchilla|pet_berry|pet_duck|pet_unicorn|pet_pony|\S+)\s+(.*)$/);
  if (m) {
    const tok = m[1];
    const hit = WATERCOLOR_ICON_MAP[tok] || WATERCOLOR_ICON_MAP[tok.replace(/\uFE0F/g, "")];
    if (hit) return { iconImg: hit, cleanTitle: m[2] };
  }
  const re = getWatercolorEmojiRegex();
  re.lastIndex = 0;
  const fm = re.exec(raw);
  if (fm && fm.index === 0) {
    const tok = fm[1];
    const hit = WATERCOLOR_ICON_MAP[tok];
    if (hit) return { iconImg: hit, cleanTitle: raw.slice(tok.length).trim() };
  }
  return null;
}

function getAvatarInnerHtml(avatarId) {
  const id = avatarId || "emoji_paw";
  const dog = AVATAR_DOG_ICONS.find(d => d.id === id);
  if (dog && (!dog.requireCinnamon || (state && state.cinnamonUnlocked))) {
    const src = ASSETS[dog.imgKey] || "";
    return `<img src="${src}" alt="${dog.name}" class="w-full h-full object-cover rounded-full pointer-events-none select-none" />`;
  }
  const em = AVATAR_EMOJI_ICONS.find(e => e.id === id) || AVATAR_EMOJI_ICONS.find(e => !e.requirePet) || AVATAR_EMOJI_ICONS[0];
  const src = WATERCOLOR_ICON_MAP[em.icon];
  if (src) {
    return `<img src="${src}" alt="${em.name || ""}" class="w-4/5 h-4/5 object-contain pointer-events-none select-none" />`;
  }
  return `<span>${em.icon}</span>`;
}




const SAVE_SCHEMA_VERSION = 2;
let _cloudPushingNow = false;
let state = loadState();
let battle = null;

function cloneDefaultState() {
  return JSON.parse(JSON.stringify(defaultState));
}
function migrateSave(data) {
  const merged = compactSaveData({ ...cloneDefaultState(), ...(data || {}) });
  // v3.5 無痛遷移：若舊存檔 Lv.50 且累積了舊版 paragonExp，自動轉入 Lv.50 -> Lv.51+ 繼續升級
  if (merged.level >= 50 && merged.level < 100 && (merged.paragonExp || 0) > 0) {
    merged.exp = (merged.exp || 0) + merged.paragonExp;
    merged.paragonExp = 0;
    while (merged.level < 100) {
      const need = merged.level <= 30 ? (60 + (merged.level - 1) * 20)
        : (merged.level <= 60 ? (660 + (merged.level - 30) * 45) : (2010 + (merged.level - 60) * 80));
      if (merged.exp >= need) {
        merged.exp -= need;
        merged.level += 1;
      } else break;
    }
    if (merged.level >= 100 && merged.exp > 0) {
      merged.paragonExp = merged.exp;
      merged.exp = 0;
    }
  }
  if (typeof merged.combo3Total !== "number") merged.combo3Total = 0;
  if (!Array.isArray(merged.equippedTreasures)) merged.equippedTreasures = [];
  if (!merged.equippedBySubject || typeof merged.equippedBySubject !== "object") merged.equippedBySubject = {};
  if (!merged.dailyDouble || typeof merged.dailyDouble !== "object") merged.dailyDouble = { date: "", claimed: [] };
  if (!Array.isArray(merged.bossFirstClearSubjects)) merged.bossFirstClearSubjects = [];
  if (!Array.isArray(merged.mailbox)) merged.mailbox = [];
  if (!Array.isArray(merged.showcasePhotos)) merged.showcasePhotos = [];
  if (!Array.isArray(merged.mailboxSeenIds)) merged.mailboxSeenIds = [];
  if (!Array.isArray(merged.mythicClueSentIds)) merged.mythicClueSentIds = [];
  if (!Array.isArray(merged.weeklyHistory)) merged.weeklyHistory = [];
  if (typeof merged.mailAddr !== "string") merged.mailAddr = "";
  if (!Array.isArray(merged.mailContacts)) merged.mailContacts = [];
  if (!Array.isArray(merged.mailMutedAddrs)) merged.mailMutedAddrs = [];
  if (typeof merged.friendMailEnabled !== "boolean") merged.friendMailEnabled = true;
  if (!merged.costumePassport || typeof merged.costumePassport !== "object") merged.costumePassport = { worn: [], wish: [], secretClicks: [] };
  if (!Array.isArray(merged.costumePassport.worn)) merged.costumePassport.worn = [];
  if (!Array.isArray(merged.costumePassport.wish)) merged.costumePassport.wish = [];
  if (!Array.isArray(merged.costumePassport.secretClicks)) merged.costumePassport.secretClicks = [];
  if (!merged.plantPassport || typeof merged.plantPassport !== "object") merged.plantPassport = { seen: [], wish: [], secretClicks: [] };
  if (!Array.isArray(merged.plantPassport.seen)) merged.plantPassport.seen = [];
  if (!Array.isArray(merged.plantPassport.wish)) merged.plantPassport.wish = [];
  if (!Array.isArray(merged.plantPassport.secretClicks)) merged.plantPassport.secretClicks = [];
  if (!merged.animalPassport || typeof merged.animalPassport !== "object") merged.animalPassport = { seen: [], wish: [], secretClicks: [], badges: [] };
  if (!Array.isArray(merged.animalPassport.seen)) merged.animalPassport.seen = [];
  if (!Array.isArray(merged.animalPassport.wish)) merged.animalPassport.wish = [];
  if (!Array.isArray(merged.animalPassport.secretClicks)) merged.animalPassport.secretClicks = [];
  if (!Array.isArray(merged.animalPassport.badges)) merged.animalPassport.badges = [];
  if (!merged.heroWeaponMode || typeof merged.heroWeaponMode !== "object") merged.heroWeaponMode = { purin: "held", pochacco: "held", cinnamon: "held" };
  ["purin", "pochacco", "cinnamon"].forEach(hk => {
    const v = merged.heroWeaponMode[hk];
    if (v !== "held" && v !== "float" && v !== "hidden") merged.heroWeaponMode[hk] = "held";
  });
  if (merged.towerWeekly && typeof merged.towerWeekly !== "object") merged.towerWeekly = null;
  if (!Array.isArray(merged.towerCenturyBadges)) merged.towerCenturyBadges = [];
  if (!merged.vipGallery || typeof merged.vipGallery !== "object") merged.vipGallery = null;
  if (!merged.vipLivingLocal || typeof merged.vipLivingLocal !== "object") merged.vipLivingLocal = null;
  if (merged.towerSavedRun && typeof merged.towerSavedRun !== "object") merged.towerSavedRun = null;
  merged.warmEggReserve = Math.max(0, Math.min(6, Math.floor(Number(merged.warmEggReserve) || 0)));
  merged.schemaVersion = SAVE_SCHEMA_VERSION;
  return merged;
}

function loadState() {
  let raw = "";
  try {
    raw = localStorage.getItem(SAVE_KEY) || localStorage.getItem("sanrio_g4_rpg_save_v1") || "";
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") return migrateSave(parsed);
    }
  } catch (e) {
    try {
      if (raw) localStorage.setItem(SAVE_KEY + "_corrupt_backup", raw);
    } catch (_) {}
  }
  return migrateSave({});
}

// ====== SHORT HASH MASTERY & CLOUD QUESTION BANK (V3) ======
function qHash(str) {
  let h = 2166136261;
  const s = String(str || "");
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return "h_" + (h >>> 0).toString(36);
}

function compactStageMasteryMap(masteryMap) {
  if (!masteryMap || typeof masteryMap !== "object") return;
  Object.keys(masteryMap).forEach(sid => {
    const arr = Array.isArray(masteryMap[sid]) ? masteryMap[sid] : [];
    const uniq = [];
    const seen = new Set();
    for (const entry of arr) {
      const code = (typeof entry === "string" && entry.startsWith("h_") && entry.length <= 12) ? entry : qHash(entry);
      if (!seen.has(code)) {
        seen.add(code);
        uniq.push(code);
      }
      if (uniq.length >= 60) break;
    }
    masteryMap[sid] = uniq;
  });
}

function compactSaveData(st) {
  if (!st) return st;
  compactStageMasteryMap(st.stageMastery);
  if (Array.isArray(st.wrongBank) && st.wrongBank.length > 60) {
    st.wrongBank = st.wrongBank.slice(-60);
  }
  if (st.gradeData && typeof st.gradeData === "object") {
    Object.keys(st.gradeData).forEach(gk => {
      const b = st.gradeData[gk];
      if (!b || typeof b !== "object") return;
      compactStageMasteryMap(b.stageMastery);
      if (Array.isArray(b.wrongBank) && b.wrongBank.length > 60) {
        b.wrongBank = b.wrongBank.slice(-60);
      }
    });
  }
  if (Array.isArray(st.mailboxSeenIds) && st.mailboxSeenIds.length > 30) {
    st.mailboxSeenIds = st.mailboxSeenIds.slice(-30);
  }
  if (Array.isArray(st.weeklyHistory) && st.weeklyHistory.length > 4) {
    st.weeklyHistory = st.weeklyHistory.slice(-4);
  }
  if (Array.isArray(st.mailContacts) && st.mailContacts.length > 10) {
    st.mailContacts = st.mailContacts.slice(0, 10);
  }
  if (Array.isArray(st.mailMutedAddrs) && st.mailMutedAddrs.length > 20) {
    st.mailMutedAddrs = st.mailMutedAddrs.slice(-20);
  }
  if (!st.recentSubjLog || typeof st.recentSubjLog !== "object") st.recentSubjLog = {};
  if (typeof st.gentleInviteBonusDate !== "string") st.gentleInviteBonusDate = "";
  if (typeof st.pokedexDailyPraiseDate !== "string") st.pokedexDailyPraiseDate = "";
  if (!st.maxPetFootprints || typeof st.maxPetFootprints !== "object") st.maxPetFootprints = {};
  st.warmEggReserve = Math.max(0, Math.min(6, Math.floor(Number(st.warmEggReserve) || 0)));
  if (!Array.isArray(st.afternoonTeaCollected)) st.afternoonTeaCollected = [];
  if (!Array.isArray(st.showcasePhotos)) st.showcasePhotos = [];
  if (st.showcasePhotos.length > 6) st.showcasePhotos = st.showcasePhotos.slice(0, 6);
  if (!st.starSinkDaily || typeof st.starSinkDaily !== "object") st.starSinkDaily = { date: "", bondCount: 0, eggCount: 0 };
  if (!Array.isArray(st.customRewards)) {
    st.customRewards = [];
  } else {
    st.customRewards = st.customRewards.filter(Boolean).map((r, i) => ({
      id: r.id || ("rw_" + i),
      icon: r.icon || "🎀",
      name: String(r.name || "親子小約定"),
      price: Math.max(100, Number(r.price) || 1000),
      enabled: r.enabled !== false,
      repeatable: r.repeatable !== false,
      note: String(r.note || "")
    }));
  }
  if (!Array.isArray(st.redeemedVouchers)) {
    st.redeemedVouchers = [];
  } else {
    st.redeemedVouchers = st.redeemedVouchers.filter(Boolean).map((v, i) => {
      const done = !!(v.fulfilled || v.used);
      return {
        id: v.id || ("vc_" + (v.code || i)),
        rewardId: v.rewardId || "",
        icon: v.icon || "🎟️",
        name: String(v.name || "親子兌換券"),
        price: Math.max(0, Number(v.price) || 0),
        time: String(v.time || ""),
        code: String(v.code || ""),
        fulfilled: done,
        used: done
      };
    });
  }
  if (st.weekly && typeof st.weekly === "object") {
    if (typeof st.weekly.parentQuestClaimsUsed !== "number") {
      st.weekly.parentQuestClaimsUsed = st.weekly.parentQuestClaimed ? 1 : 0;
    }
    if (typeof st.weekly.parentQuestLastClaimDate !== "string") {
      st.weekly.parentQuestLastClaimDate = "";
    }
  }
  return st;
}

let cloudExtraCount = 0;
let cloudExtraStatus = "尚未同步";

function mergeCloudQuestions(list) {
  if (!Array.isArray(list) || list.length === 0) return 0;
  let added = 0;
  list.forEach(item => {
    if (!item || !item.stageId || !item.q || !Array.isArray(item.opts) || item.opts.length !== 4) return;
    const st = STAGES.find(s => s.id === String(item.stageId).trim());
    if (!st) return;
    const h = qHash(item.q);
    if (st.questions.some(ex => qHash(ex.q) === h)) return;
    const ans = Number(item.ans);
    if (isNaN(ans) || ans < 0 || ans > 3) return;
    st.questions.push({
      q: String(item.q),
      opts: item.opts.map(String),
      ans,
      hint: String(item.hint || "仔細看清楚題目條件喔！"),
      explain: String(item.explain || `正確答案是「${item.opts[ans]}」。`),
      tag: String(item.tag || st.short || "雲端加題"),
      isCloud: true
    });
    added += 1;
  });
  if (added > 0) cloudExtraCount += added;
  return added;
}

function loadCachedCloudQuestions() {
  try {
    const raw = localStorage.getItem("sanrio_cloud_q_" + CLOUD_GRADE);
    if (raw) {
      const arr = JSON.parse(raw);
      const n = mergeCloudQuestions(arr);
      if (n > 0) cloudExtraStatus = `已載入快取 ${cloudExtraCount} 題`;
    }
  } catch (e) {}
}

async function syncCloudQuestions(silent = true) {
  const apiUrl = getActiveCloudUrl();
  if (!apiUrl) return { ok: false, count: 0 };
  try {
    const sep = apiUrl.includes("?") ? "&" : "?";
    const resp = await fetch(`${apiUrl}${sep}action=getQuestions&grade=${encodeURIComponent(CLOUD_GRADE)}&familyKey=${encodeURIComponent((cloudSession.familyKey || "").trim())}`, { credentials: "omit", redirect: "follow", cache: "no-store" });
    const data = await resp.json();
    if (data) applyCloudAccessFlags(data);
    if (data && data.ok && Array.isArray(data.questions)) {
      try { localStorage.setItem("sanrio_cloud_q_" + CLOUD_GRADE, JSON.stringify(data.questions)); } catch (e) {}
      const added = mergeCloudQuestions(data.questions);
      cloudExtraStatus = `已同步 ${data.questions.length} 題雲端題庫`;
      if (!silent || added > 0) renderMap();
      return { ok: true, total: data.questions.length, added };
    }
    return { ok: false, count: 0 };
  } catch (e) {
    return { ok: false, count: 0 };
  }
}

// ====== DYNAMIC PARAMETRIC MATH GENERATOR (SCHEME 3 DUAL-TRACK) ======
function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function buildDynOpts(correctStr, wrongs) {
  const uniq = [String(correctStr).trim()];
  for (const w of wrongs) {
    const s = String(w).trim();
    if (s && !uniq.includes(s)) uniq.push(s);
    if (uniq.length >= 4) break;
  }
  // Safe numeric fallback if any distractors collided (never pad with spaces!)
  const mNum = String(correctStr).trim().match(/^(-?\d+(?:\.\d+)?)(.*)$/);
  let step = 1;
  while (uniq.length < 4) {
    if (mNum) {
      const base = Number(mNum[1]);
      const decimals = (mNum[1].split(".")[1] || "").length;
      const delta = decimals > 0 ? step / Math.pow(10, decimals) : step;
      const candNum = (base + delta).toFixed(decimals);
      const cand = `${candNum}${mNum[2]}`;
      if (!uniq.includes(cand)) uniq.push(cand);
      step++;
    } else {
      uniq.push(`選項${uniq.length + 1}`);
    }
  }
  const shuffled = shuffle(uniq);
  return { opts: shuffled, ans: shuffled.indexOf(String(correctStr).trim()) };
}

function generateDynamicMathQuestion(stageId) {
  if (CLOUD_GRADE === "G1") {
    // Grade 1 dynamic math (Taiwan 108 curriculum: within 20 add/sub, no-carry tens/ones, whole/half hour, coins, length compare; NO mul/div/fractions)
    if (stageId === "S1" || stageId === "S2") {
      if (Math.random() < 0.55) {
        const a = randInt(2, 6), b = randInt(1, 10 - a), val = a + b;
        const { opts, ans } = buildDynOpts(String(val), [String(val + 1), String(Math.max(0, val - 1)), String(val + 2), String(Math.max(0, val - 2))]);
        return { q: `【動態數學】算算看：${a} + ${b} = ？`, opts, ans, hint: "可以伸出手指頭一起數數看喔！", explain: `${a} + ${b} = ${val}。`, tag: "10以內加法", isDynamic: true };
      } else {
        const a = randInt(4, 10), b = randInt(1, a - 1), val = a - b;
        const { opts, ans } = buildDynOpts(String(val), [String(val + 1), String(Math.max(0, val - 1)), String(val + 2), String(a)]);
        return { q: `【動態數學】算算看：${a} - ${b} = ？`, opts, ans, hint: `從 ${a} 往下倒數 ${b} 個數！`, explain: `${a} - ${b} = ${val}。`, tag: "10以內減法", isDynamic: true };
      }
    }
    if (stageId === "S3" || stageId === "S4") {
      if (Math.random() < 0.55) {
        const a = randInt(6, 9), b = randInt(11 - a, 9), val = a + b;
        const { opts, ans } = buildDynOpts(String(val), [String(val + 1), String(val - 1), String(val + 2), String(val - 2)]);
        return { q: `【動態數學】算算看：${a} + ${b} = ？`, opts, ans, hint: `先把 ${a} 湊成 10，再加上剩下的數！`, explain: `${a} + ${b} = ${val}。`, tag: "18以內加法", isDynamic: true };
      } else {
        const a = randInt(11, 18), b = randInt(a - 9, 9), val = a - b;
        const { opts, ans } = buildDynOpts(String(val), [String(val + 1), String(Math.max(1, val - 1)), String(val + 2), String(val + 3)]);
        return { q: `【動態數學】算算看：${a} - ${b} = ？`, opts, ans, hint: `先把 ${a} 分成 10 和 ${a - 10}，用 10 減 ${b} 再加上 ${a - 10}！`, explain: `${a} - ${b} = ${val}。`, tag: "18以內減法", isDynamic: true };
      }
    }
    if (stageId === "S5") {
      if (Math.random() < 0.5) {
        const tens = randInt(1, 5) * 10, u = randInt(1, 4), b = randInt(1, 5), a = tens + u, val = a + b;
        const { opts, ans } = buildDynOpts(String(val), [String(val + 1), String(val - 1), String(val + 10), String(Math.max(1, val - 10))]);
        return { q: `【動態數學】算算看：${a} + ${b} = ？`, opts, ans, hint: "十位不變，個位加個位就好喔！", explain: `${a} + ${b} = ${val}。`, tag: "不進位加法", isDynamic: true };
      } else {
        const t1 = randInt(1, 5) * 10, t2 = randInt(1, 4) * 10, val = t1 + t2;
        const { opts, ans } = buildDynOpts(String(val), [String(val + 10), String(Math.max(10, val - 10)), String(val + 20), String(t1 + (t2 / 10))]);
        return { q: `【動態數學】算算看：${t1} + ${t2} = ？`, opts, ans, hint: `${t1 / 10} 個十加 ${t2 / 10} 個十是多少？`, explain: `${t1} + ${t2} = ${val}。`, tag: "整十加法", isDynamic: true };
      }
    }
    if (stageId === "S6") {
      const a = randInt(5, 14), diff = randInt(2, 6), b = a + diff;
      const { opts, ans } = buildDynOpts(`${diff} 公分`, [`${diff + 1} 公分`, `${Math.max(1, diff - 1)} 公分`, `${a + b} 公分`]);
      return { q: `【動態數學】紅筆長 ${b} 公分，藍筆長 ${a} 公分，紅筆比藍筆長幾公分？`, opts, ans, hint: `用大數字減小數字：${b} - ${a}。`, explain: `${b} - ${a} = ${diff} 公分。`, tag: "長度比較", isDynamic: true };
    }
    if (stageId === "S7") {
      const h = randInt(1, 11);
      if (Math.random() < 0.5) {
        const { opts, ans } = buildDynOpts(`${h} 點鐘`, [`${h} 點半`, `${h + 1} 點鐘`, `${h === 1 ? 12 : h - 1} 點鐘`, `${h + 1} 點半`]);
        return { q: `【動態數學】時鐘的短針指著 ${h}，長針指著 12，現在是幾點鐘？`, opts, ans, hint: "長針指著 12 就是整點喔！", explain: `短針指著 ${h}、長針指著 12，是 ${h} 點鐘。`, tag: "認識整點", isDynamic: true };
      } else {
        const { opts, ans } = buildDynOpts(`${h} 點半`, [`${h} 點鐘`, `${h + 1} 點半`, `${h + 1} 點鐘`]);
        return { q: `【動態數學】時鐘的短針在 ${h} 和 ${h + 1} 之間，長針指著 6，現在是幾點？`, opts, ans, hint: "長針指著 6 就是半點喔！", explain: `短針過了 ${h}、長針指著 6，是 ${h} 點半。`, tag: "認識半點", isDynamic: true };
      }
    }
    if (stageId === "S8") {
      const tens = randInt(1, 4), fives = randInt(0, 1), ones = randInt(1, 4), val = tens * 10 + fives * 5 + ones;
      const { opts, ans } = buildDynOpts(`${val} 元`, [`${val + 5} 元`, `${Math.max(1, val - 5)} 元`, `${val + 10} 元`]);
      const fiveTxt = fives ? `、1 個 5 元` : "";
      return { q: `【動態數學】撲滿裡有 ${tens} 個 10 元${fiveTxt}和 ${ones} 個 1 元，共有多少元？`, opts, ans, hint: "10 元十個十個數，再加上 5 元和 1 元！", explain: `${tens * 10}${fives ? " + 5" : ""} + ${ones} = ${val} 元。`, tag: "認識錢幣", isDynamic: true };
    }
    if (Math.random() < 0.5) {
      const a = randInt(6, 11), b = randInt(3, 8), val = a + b;
      const { opts, ans } = buildDynOpts(`${val} 顆`, [`${val + 1} 顆`, `${val - 1} 顆`, `${val + 2} 顆`]);
      return { q: `【動態數學】布丁狗有 ${a} 顆草莓，帕恰狗又送他 ${b} 顆，現在共有幾顆草莓？`, opts, ans, hint: `合起來用加法：${a} + ${b}。`, explain: `${a} + ${b} = ${val} 顆。`, tag: "生活加法", isDynamic: true };
    } else {
      const a = randInt(11, 18), b = randInt(3, 7), val = a - b;
      const { opts, ans } = buildDynOpts(`${val} 顆`, [`${val + 1} 顆`, `${Math.max(1, val - 1)} 顆`, `${a + b} 顆`]);
      return { q: `【動態數學】盤子裡原本有 ${a} 顆餅乾，吃掉了 ${b} 顆，還剩下幾顆餅乾？`, opts, ans, hint: `吃掉變少了，用減法：${a} - ${b}。`, explain: `${a} - ${b} = ${val} 顆。`, tag: "生活減法", isDynamic: true };
    }
  }
  if (CLOUD_GRADE === "G3") {
    if (stageId === "S1") {
      const a = randInt(1200, 4800), b = randInt(600, 3500), val = a + b;
      const { opts, ans } = buildDynOpts(String(val), [String(val + 100), String(val - 100), String(val + 10), String(val - 10)]);
      return { q: `【動態數學】計算：${a} + ${b} = ？`, opts, ans, hint: "對齊個十百千位相加，注意進位。", explain: `${a} + ${b} = ${val}。`, tag: "萬內加減", isDynamic: true };
    }
    if (stageId === "S2") {
      const a = randInt(23, 185), b = randInt(3, 9), val = a * b;
      const { opts, ans } = buildDynOpts(String(val), [String(val + b), String(val - b), String(val + 10), String(val + 100)]);
      return { q: `【動態數學】計算：${a} × ${b} = ？`, opts, ans, hint: "從個位開始依序乘並進位。", explain: `${a} × ${b} = ${val}。`, tag: "乘法進階", isDynamic: true };
    }
    if (stageId === "S3") {
      const b = randInt(3, 9), q = randInt(6, 22), val = b * q;
      const { opts, ans } = buildDynOpts(`${q} 顆`, [`${q + 1} 顆`, `${Math.max(1, q - 1)} 顆`, `${q + 2} 顆`]);
      return { q: `【動態數學】${val} 顆糖果平分給 ${b} 人，每人分到幾顆？`, opts, ans, hint: `算算看 ${val} ÷ ${b}。`, explain: `${val} ÷ ${b} = ${q} 顆。`, tag: "除法應用", isDynamic: true };
    }
    const s = randInt(5, 22), p = s * 4;
    const { opts, ans } = buildDynOpts(`${p} 公分`, [`${s * 2} 公分`, `${s * s} 公分`, `${p + 4} 公分`]);
    return { q: `【動態數學】邊長 ${s} 公分的正方形，周長是多少公分？`, opts, ans, hint: "正方形周長＝邊長×4。", explain: `${s} × 4 = ${p} 公分。`, tag: "周長計算", isDynamic: true };
  }
  if (CLOUD_GRADE === "G4") {
    if (stageId === "S1" || stageId === "S2") {
      const a = randInt(12, 49), b = randInt(11, 39), val = a * b;
      const { opts, ans } = buildDynOpts(String(val), [String(val + 10), String(val - 10), String(val + b), String(Math.max(1, val - a))]);
      return { q: `【動態數學】計算：${a} × ${b} = ？`, opts, ans, hint: "可以用直式乘法分位計算再相加。", explain: `${a} × ${b} = ${val}。`, tag: "乘除計算", isDynamic: true };
    }
    if (stageId === "S3") {
      const a = randInt(25, 145), val = 180 - a;
      const { opts, ans } = buildDynOpts(`${val} 度`, [`${val + 10} 度`, `${Math.max(5, val - 10)} 度`, `${90} 度`, `${val + 20} 度`]);
      return { q: `【動態數學】平角是 180 度，分成兩個角，其中一個是 ${a} 度，另一個角是幾度？`, opts, ans, hint: "用 180 度減去已知的角度。", explain: `180 - ${a} = ${val} 度。`, tag: "角度計算", isDynamic: true };
    }
    if (stageId === "S4") {
      const a = randInt(14, 42), b = randInt(9, 28), c = randInt(3, 8), d = randInt(6, 25);
      const val = (a + b) * c - d;
      const { opts, ans } = buildDynOpts(String(val), [String(val + 10), String(Math.max(1, val - 10)), String(val + c), String(val + 5)]);
      return { q: `【動態數學】計算：(${a} + ${b}) × ${c} - ${d} = ？`, opts, ans, hint: "先算括號內，再算乘法，最後算減法。", explain: `(${a}+${b})×${c}-${d} = ${a+b}×${c}-${d} = ${val}。`, tag: "混合運算", isDynamic: true };
    }
    if (stageId === "S5") {
      const l = randInt(8, 24), w = randInt(5, 16), val = l * w;
      const { opts, ans } = buildDynOpts(`${val} 平方公分`, [`${(l + w) * 2} 平方公分`, `${val + l} 平方公分`, `${Math.max(4, val - w)} 平方公分`]);
      return { q: `【動態數學】長 ${l} 公分、寬 ${w} 公分的長方形卡片，面積是多少平方公分？`, opts, ans, hint: "長方形面積 = 長 × 寬。", explain: `${l} × ${w} = ${val} 平方公分。`, tag: "長方形面積", isDynamic: true };
    }
    if (stageId === "S6") {
      const den = [4, 5, 6, 8, 9][randInt(0, 4)], whole = randInt(1, 5), rem = randInt(1, den - 1), num = whole * den + rem;
      const corr = `${whole} 又 ${rem}/${den}`;
      const { opts, ans } = buildDynOpts(corr, [`${whole + 1} 又 ${rem}/${den}`, `${whole} 又 ${(rem % (den - 1)) + 1}/${den}`, `${whole + 2} 又 ${rem}/${den}`]);
      return { q: `【動態數學】將假分數 ${num}/${den} 化成帶分數是多少？`, opts, ans, hint: "分子除以分母，商為整數，餘數為新分子。", explain: `${num} ÷ ${den} = ${whole} 餘 ${rem}，故為 ${corr}。`, tag: "假分數互換", isDynamic: true };
    }
    if (stageId === "S7") {
      const a = randInt(320, 950), b = randInt(110, a - 45), val = ((a - b) / 100).toFixed(2);
      const { opts, ans } = buildDynOpts(val, [((a - b + 10) / 100).toFixed(2), ((a - b + 100) / 100).toFixed(2), (Math.max(1, a - b - 10) / 100).toFixed(2)]);
      return { q: `【動態數學】計算：${(a / 100).toFixed(2)} - ${(b / 100).toFixed(2)} = ？`, opts, ans, hint: "小數點對齊，從百分位開始減。", explain: `${(a / 100).toFixed(2)} - ${(b / 100).toFixed(2)} = ${val}。`, tag: "小數減法", isDynamic: true };
    }
    if (stageId === "S8") {
      const km = randInt(2, 9), m = randInt(25, 895), val = km * 1000 + m;
      const { opts, ans } = buildDynOpts(`${val} 公尺`, [`${km * 100 + m} 公尺`, `${val + 100} 公尺`, `${val + 1000} 公尺`]);
      return { q: `【動態數學】${km} 公里 ${m} 公尺合起來是多少公尺？`, opts, ans, hint: "1 公里 = 1000 公尺。", explain: `${km} × 1000 + ${m} = ${val} 公尺。`, tag: "單位換算", isDynamic: true };
    }
    const p1 = randInt(18, 42), c1 = randInt(2, 5), p2 = randInt(22, 55), c2 = randInt(2, 4);
    const cost = p1 * c1 + p2 * c2, pay = (Math.floor(cost / 100) + 1) * 100 + (cost % 100 === 0 ? 100 : 0), val = pay - cost;
    const { opts, ans } = buildDynOpts(`${val} 元`, [`${val + 10} 元`, `${Math.max(1, val - 10)} 元`, `${cost} 元`, `${val + 20} 元`, `${Math.max(2, val - 5)} 元`]);
    return { q: `【動態數學】買 ${c1} 個 ${p1} 元點心與 ${c2} 本 ${p2} 元筆記本，付 ${pay} 元應找回幾元？`, opts, ans, hint: "先算總共花多少元，再用付的錢減。", explain: `總價 ${p1}×${c1}+${p2}×${c2}=${cost} 元，${pay}-${cost}=${val} 元。`, tag: "綜合應用", isDynamic: true };
  }
  if (CLOUD_GRADE === "G5" || CLOUD_GRADE === "G6") {
    if (stageId === "S1" || stageId === "S2") {
      const a = randInt(125, 395), b = randInt(12, 28), val = a * b;
      const { opts, ans } = buildDynOpts(String(val), [String(val + 100), String(val - 100), String(val + b), String(val + 10)]);
      return { q: `【動態數學】計算：${a} × ${b} = ？`, opts, ans, hint: "分位直式相乘再相加。", explain: `${a} × ${b} = ${val}。`, tag: "大數乘法", isDynamic: true };
    }
    if (stageId === "S3" || stageId === "S4") {
      const a = randInt(12, 48), b = randInt(2, 9), val = ((a * b) / 10).toFixed(1);
      const { opts, ans } = buildDynOpts(val, [((a * b + 10) / 10).toFixed(1), ((a * b + b) / 10).toFixed(1), (Math.max(1, a * b - 10) / 10).toFixed(1)]);
      return { q: `【動態數學】計算：${(a / 10).toFixed(1)} × ${b} = ？`, opts, ans, hint: "先當整數相乘，再點回一位小數。", explain: `${(a / 10).toFixed(1)} × ${b} = ${val}。`, tag: "小數乘法", isDynamic: true };
    }
    if (stageId === "S5" || stageId === "S6") {
      const base = randInt(4, 15) * 2, h = randInt(5, 16), val = (base * h) / 2;
      const { opts, ans } = buildDynOpts(`${val} 平方公分`, [`${base * h} 平方公分`, `${val + base} 平方公分`, `${Math.max(5, val - h)} 平方公分`]);
      return { q: `【動態數學】底 ${base} 公分、高 ${h} 公分的三角形，面積是多少平方公分？`, opts, ans, hint: "三角形面積 = 底 × 高 ÷ 2。", explain: `${base} × ${h} ÷ 2 = ${val} 平方公分。`, tag: "三角形面積", isDynamic: true };
    }
    if (stageId === "S7" || stageId === "S8") {
      const price = randInt(2, 9) * 100, pct = [10, 20, 25, 30, 50][randInt(0, 4)], val = (price * (100 - pct)) / 100;
      const { opts, ans } = buildDynOpts(`${val} 元`, [`${price - pct} 元`, `${val + 20} 元`, `${Math.max(10, val - 20)} 元`, `${val + 50} 元`, `${price - 10} 元`]);
      return { q: `【動態數學】定價 ${price} 元的文具盒，優惠減價 ${pct}%，售價是多少元？`, opts, ans, hint: `先算出折扣後剩 ${100 - pct}%，再乘上定價。`, explain: `${price} × ${100 - pct}% = ${val} 元。`, tag: "百分率應用", isDynamic: true };
    }
    const speed = randInt(40, 80), hr = randInt(2, 5), val = speed * hr;
    const { opts, ans } = buildDynOpts(`${val} 公里`, [`${val + speed} 公里`, `${Math.max(10, val - speed)} 公里`, `${speed + hr} 公里`]);
    return { q: `【動態數學】汽車以時速 ${speed} 公里行駛 ${hr} 小時，一共走了幾公里？`, opts, ans, hint: "距離 = 速率 × 時間。", explain: `${speed} × ${hr} = ${val} 公里。`, tag: "速率計算", isDynamic: true };
  }
  // Grade 2 dynamic math (Taiwan 108 curriculum: within 100 add/sub, 9x9 mul, perimeter, unit fraction, 5-min clock, m-cm)
  if (stageId === "S1" || stageId === "S2") {
    const a = randInt(21, 58), b = randInt(12, Math.min(39, 99 - a)), val = a + b;
    const { opts, ans } = buildDynOpts(String(val), [String(val + 10), String(Math.max(1, val - 10)), String(val + 1)]);
    return { q: `【動態數學】計算：${a} + ${b} = ？`, opts, ans, hint: "個位加個位，滿十進位到十位喔！", explain: `${a} + ${b} = ${val}。`, tag: "二位數加減", isDynamic: true };
  }
  if (stageId === "S3" || stageId === "S4") {
    const a = stageId === "S3" ? randInt(2, 5) : randInt(6, 9), b = randInt(2, 9), val = a * b;
    const { opts, ans } = buildDynOpts(String(val), [String(val + a), String(Math.max(1, val - a)), String(val + 2), String(val + 1), String(val + b)]);
    return { q: `【動態數學】九九乘法：${a} × ${b} = ？`, opts, ans, hint: `想想 ${a} 的九九乘法口訣！`, explain: `${a} × ${b} = ${val}。`, tag: "九九乘法", isDynamic: true };
  }
  if (stageId === "S5") {
    const s = randInt(3, 12), val = s * 4;
    const { opts, ans } = buildDynOpts(`${val} 公分`, [`${s * 3} 公分`, `${s * 2} 公分`, `${val + 4} 公分`]);
    return { q: `【動態數學】每邊長 ${s} 公分的正方形卡片，四條邊合起來一共幾公分？`, opts, ans, hint: "正方形有 4 條一樣長的邊。", explain: `${s} × 4 = ${val} 公分。`, tag: "圖形邊長", isDynamic: true };
  }
  if (stageId === "S6") {
    const n = [2, 3, 4, 5, 6, 8, 10][randInt(0, 6)];
    const { opts, ans } = buildDynOpts(`1/${n} 個`, [`1/${n + 1} 個`, `${n}/1 個`, `2/${n} 個`]);
    return { q: `【動態數學】把 1 個草莓蛋糕平分成 ${n} 份，其中 1 份是幾個蛋糕？`, opts, ans, hint: `平分成 ${n} 份，1 份就是 ${n} 分之 1。`, explain: `平分成 ${n} 份，1 份是 1/${n} 個。`, tag: "幾分之一", isDynamic: true };
  }
  if (stageId === "S7") {
    const h = randInt(1, 11), num = randInt(1, 11), m = num * 5;
    const { opts, ans } = buildDynOpts(`${h} 點 ${m} 分`, [`${h} 點 ${num} 分`, `${h + 1} 點 ${m} 分`, `${h} 點 ${(m + 5) % 60} 分`]);
    return { q: `【動態數學】時針在 ${h} 和 ${h + 1} 之間，分針指著數字 ${num}，現在是幾點幾分？`, opts, ans, hint: "分針每走 1 大格代表 5 分鐘。", explain: `${num} × 5 = ${m} 分，現在是 ${h} 點 ${m} 分。`, tag: "認識鐘面", isDynamic: true };
  }
  if (stageId === "S8") {
    const m = randInt(1, 7), cm = randInt(10, 90), val = m * 100 + cm;
    const { opts, ans } = buildDynOpts(`${val} 公分`, [`${m * 10 + cm} 公分`, `${val + 10} 公分`, `${val + 100} 公分`]);
    return { q: `【動態數學】繩子長 ${m} 公尺 ${cm} 公分，合起來是幾公分？`, opts, ans, hint: "1 公尺 = 100 公分。", explain: `${m} × 100 + ${cm} = ${val} 公分。`, tag: "長度換算", isDynamic: true };
  }
  const a = randInt(3, 9), b = randInt(2, 8), c = randInt(4, 15), val = a * b + c;
  const { opts, ans } = buildDynOpts(`${val} 顆`, [`${val + a} 顆`, `${Math.max(1, val - c)} 顆`, `${a + b + c} 顆`]);
  return { q: `【動態數學】有 ${b} 盒糖果，每盒 ${a} 顆，又多買了 ${c} 顆，現在共有幾顆？`, opts, ans, hint: "先乘出幾盒共幾顆，再加上多買的。", explain: `${a}×${b}+${c} = ${val} 顆。`, tag: "兩步驟應用", isDynamic: true };
}

// ====== CLOUD SAVE CONFIG (Google Apps Script) ======
// 將部署後的 Google Apps Script 網路應用程式網址貼到下方引號內即可預設啟用：
const DEFAULT_CLOUD_API_URL = "https://script.google.com/macros/s/AKfycbyhgRNUtY3ByzLqqjmpr8utpaLRdQor9GQw14nkWp5g2yn_TqwafMZ40zPE4Dm7-mFy9A/exec";
let CLOUD_GRADE = "G3";
const CLOUD_CFG_KEY = "sanrio_rpg_cloud_cfg_G4";
let cloudSession = loadCloudCfg();
let cloudSyncTimer = null;
const CLOUD_META_KEY = "sanrio_rpg_cloud_meta";
const RESCUE_SNAP_KEY = "sanrio_rpg_rescue_snap";
let cloudWriteLockedUntilResolved = false;

function loadCloudMeta() {
  try {
    const raw = localStorage.getItem(CLOUD_META_KEY);
    if (raw) {
      const obj = JSON.parse(raw);
      return {
        lastSyncAt: Number(obj.lastSyncAt) || 0,
        pendingSync: !!obj.pendingSync,
        recentUsers: Array.isArray(obj.recentUsers) ? obj.recentUsers.filter(x => typeof x === "string" && x.trim()).slice(0, 5) : []
      };
    }
  } catch (e) {}
  return { lastSyncAt: 0, pendingSync: false, recentUsers: [] };
}
let cloudMeta = loadCloudMeta();
function saveCloudMeta() {
  try { localStorage.setItem(CLOUD_META_KEY, JSON.stringify(cloudMeta)); } catch (e) {}
}
function rememberRecentUser(name) {
  const n = String(name || "").trim();
  if (!n) return;
  cloudMeta.recentUsers = [n, ...(cloudMeta.recentUsers || []).filter(x => x !== n)].slice(0, 5);
  saveCloudMeta();
}
function formatSyncClock(ts) {
  if (!ts) return "尚未同步";
  const d = new Date(ts);
  const pad = (v) => String(v).padStart(2, "0");
  return `${d.getMonth() + 1}/${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
function saveRescueSnapshot(reason = "") {
  try {
    if (typeof syncActiveGradeIntoBucket === "function") syncActiveGradeIntoBucket();
    localStorage.setItem(RESCUE_SNAP_KEY, JSON.stringify({
      ts: Date.now(),
      reason,
      username: cloudSession.username || "",
      level: state.level || 1,
      stars: state.stars || 0,
      totalCorrect: state.totalCorrect || 0,
      state: JSON.parse(JSON.stringify(state))
    }));
  } catch (e) {}
}
function loadRescueSnapshot() {
  try {
    const raw = localStorage.getItem(RESCUE_SNAP_KEY);
    if (!raw) return null;
    const obj = JSON.parse(raw);
    return (obj && obj.state && typeof obj.state === "object") ? obj : null;
  } catch (e) { return null; }
}
function calcProgressScore(stObj) {
  if (!stObj) return 0;
  return (Number(stObj.level) || 1) * 10000 + (Number(stObj.totalCorrect) || 0) * 15 + (Number(stObj.stars) || 0) + ((Array.isArray(stObj.clearedStages) ? stObj.clearedStages.length : 0) * 50);
}
async function applyParsedCloudState(parsed) {
  saveRescueSnapshot("cloud_overwrite");
  const localDungeons = Array.isArray(state.dungeons) ? state.dungeons : [];
  state = { ...cloneDefaultState(), ...parsed };
  if (Array.isArray(state.dungeons)) {
    state.dungeons = state.dungeons.map(cd => {
      const loc = localDungeons.find(ld => ld.id === cd.id && Array.isArray(ld.questions));
      return loc ? { ...loc, ...cd, questions: loc.questions } : cd;
    }).filter(d => Array.isArray(d.questions) && d.questions.length > 0);
  }
  if (!state.saveUpdatedAt) state.saveUpdatedAt = Date.now();
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) {}
  cloudMeta.lastSyncAt = Date.now();
  cloudMeta.pendingSync = false;
  saveCloudMeta();
  const targetGrade = state.majorGrade || state.activeGrade || CLOUD_GRADE;
  await switchActiveGrade(targetGrade, true, true);
  renderHUD();
  renderMap();
}

function loadCloudCfg() {
  try {
    const raw = localStorage.getItem(CLOUD_CFG_KEY);
    if (raw) {
      const obj = JSON.parse(raw);
      return {
        apiUrl: DEFAULT_CLOUD_API_URL,
        familyKey: obj.familyKey || "",
        username: obj.username || "",
        pin: obj.pin || "",
        loggedIn: !!obj.loggedIn,
        accessRole: obj.accessRole || "",
        vipAllowed: obj.vipAllowed !== false,
        aiAllowed: obj.aiAllowed !== false
      };
    }
  } catch (e) {}
  return { apiUrl: DEFAULT_CLOUD_API_URL, familyKey: "", username: "", pin: "", loggedIn: false, accessRole: "", vipAllowed: true, aiAllowed: true };
}

function saveCloudCfg() {
  try { localStorage.setItem(CLOUD_CFG_KEY, JSON.stringify(cloudSession)); } catch (e) {}
}

function applyCloudAccessFlags(res) {
  if (!res || typeof res !== "object" || !cloudSession) return;
  let changed = false;
  if (typeof res.accessRole === "string" && res.accessRole !== cloudSession.accessRole) {
    cloudSession.accessRole = res.accessRole;
    changed = true;
  }
  if (typeof res.vipAllowed === "boolean" && res.vipAllowed !== cloudSession.vipAllowed) {
    cloudSession.vipAllowed = res.vipAllowed;
    changed = true;
  }
  if (typeof res.aiAllowed === "boolean" && res.aiAllowed !== cloudSession.aiAllowed) {
    cloudSession.aiAllowed = res.aiAllowed;
    changed = true;
  }
  if (changed) saveCloudCfg();
}

function isCloudAiAllowed() {
  return !!(typeof cloudSession === "object" && cloudSession && getActiveCloudUrl() && String(cloudSession.familyKey || "").trim() && cloudSession.aiAllowed !== false);
}

function getActiveCloudUrl() {
  return (DEFAULT_CLOUD_API_URL || "").trim();
}

const CLOUD_SAVE_MAX_CHARS = 48000;

// ====== v6.24.2: 純前端 LZ1 Base64 無損壓縮＋錯題結構瘦身（零改動後端 GAS，100% 相容舊明文存檔） ======
const _LZ_B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";
const _LZ_B64_REV = (() => {
  const m = Object.create(null);
  for (let i = 0; i < _LZ_B64.length; i++) m[_LZ_B64.charAt(i)] = i;
  return m;
})();

function _lzCompressCore(uncompressed, bitsPerChar, getCharFromInt) {
  if (uncompressed == null) return "";
  let i, value;
  const context_dictionary = Object.create(null);
  const context_dictionaryToCreate = Object.create(null);
  let context_c = "", context_wc = "", context_w = "";
  let context_enlargeIn = 2, context_dictSize = 3, context_numBits = 2;
  const context_data = [];
  let context_data_val = 0, context_data_position = 0;

  const pushBits = (val, nBits) => {
    for (let k = 0; k < nBits; k++) {
      context_data_val = (context_data_val << 1) | (val & 1);
      if (context_data_position === bitsPerChar - 1) {
        context_data_position = 0;
        context_data.push(getCharFromInt(context_data_val));
        context_data_val = 0;
      } else {
        context_data_position++;
      }
      val >>= 1;
    }
  };
  const pushZeroBits = (nBits) => {
    for (let k = 0; k < nBits; k++) {
      context_data_val = (context_data_val << 1);
      if (context_data_position === bitsPerChar - 1) {
        context_data_position = 0;
        context_data.push(getCharFromInt(context_data_val));
        context_data_val = 0;
      } else {
        context_data_position++;
      }
    }
  };
  const pushOneThenZeros = (nBits) => {
    let v = 1;
    for (let k = 0; k < nBits; k++) {
      context_data_val = (context_data_val << 1) | v;
      if (context_data_position === bitsPerChar - 1) {
        context_data_position = 0;
        context_data.push(getCharFromInt(context_data_val));
        context_data_val = 0;
      } else {
        context_data_position++;
      }
      v = 0;
    }
  };
  const emitWord = () => {
    if (context_dictionaryToCreate[context_w]) {
      const code = context_w.charCodeAt(0);
      if (code < 256) {
        pushZeroBits(context_numBits);
        pushBits(code, 8);
      } else {
        pushOneThenZeros(context_numBits);
        pushBits(code, 16);
      }
      context_enlargeIn--;
      if (context_enlargeIn === 0) { context_enlargeIn = Math.pow(2, context_numBits); context_numBits++; }
      delete context_dictionaryToCreate[context_w];
    } else {
      pushBits(context_dictionary[context_w], context_numBits);
    }
    context_enlargeIn--;
    if (context_enlargeIn === 0) { context_enlargeIn = Math.pow(2, context_numBits); context_numBits++; }
  };

  for (let ii = 0; ii < uncompressed.length; ii++) {
    context_c = uncompressed.charAt(ii);
    if (context_dictionary[context_c] === undefined) {
      context_dictionary[context_c] = context_dictSize++;
      context_dictionaryToCreate[context_c] = true;
    }
    context_wc = context_w + context_c;
    if (context_dictionary[context_wc] !== undefined) {
      context_w = context_wc;
    } else {
      emitWord();
      context_dictionary[context_wc] = context_dictSize++;
      context_w = String(context_c);
    }
  }
  if (context_w !== "") emitWord();
  pushBits(2, context_numBits);
  while (true) {
    context_data_val = (context_data_val << 1);
    if (context_data_position === bitsPerChar - 1) {
      context_data.push(getCharFromInt(context_data_val));
      break;
    } else {
      context_data_position++;
    }
  }
  return context_data.join("");
}

function _lzDecompressCore(length, resetValue, getNextValue) {
  const dictionary = [0, 1, 2];
  let enlargeIn = 4, dictSize = 4, numBits = 3, entry = "", w, c;
  const result = [];
  const data = { val: getNextValue(0), position: resetValue, index: 1 };
  const readBits = (n) => {
    let bits = 0, maxpower = Math.pow(2, n), power = 1;
    while (power !== maxpower) {
      const resb = data.val & data.position;
      data.position >>= 1;
      if (data.position === 0) { data.position = resetValue; data.val = getNextValue(data.index++); }
      bits |= (resb > 0 ? 1 : 0) * power;
      power <<= 1;
    }
    return bits;
  };
  const first = readBits(2);
  if (first === 0) c = String.fromCharCode(readBits(8));
  else if (first === 1) c = String.fromCharCode(readBits(16));
  else return "";
  dictionary[3] = c;
  w = c;
  result.push(c);
  while (true) {
    if (data.index > length) return "";
    c = readBits(numBits);
    if (c === 0) { dictionary[dictSize++] = String.fromCharCode(readBits(8)); c = dictSize - 1; enlargeIn--; }
    else if (c === 1) { dictionary[dictSize++] = String.fromCharCode(readBits(16)); c = dictSize - 1; enlargeIn--; }
    else if (c === 2) return result.join("");
    if (enlargeIn === 0) { enlargeIn = Math.pow(2, numBits); numBits++; }
    if (dictionary[c]) entry = dictionary[c];
    else if (c === dictSize) entry = w + w.charAt(0);
    else return null;
    result.push(entry);
    dictionary[dictSize++] = w + entry.charAt(0);
    enlargeIn--;
    w = entry;
    if (enlargeIn === 0) { enlargeIn = Math.pow(2, numBits); numBits++; }
  }
}

function _lzCompressB64(str) {
  if (!str) return "";
  const res = _lzCompressCore(str, 6, (a) => _LZ_B64.charAt(a));
  const rem = res.length % 4;
  return rem === 0 ? res : (rem === 1 ? res + "===" : (rem === 2 ? res + "==" : res + "="));
}

function _lzDecompressB64(str) {
  if (!str) return "";
  return _lzDecompressCore(str.length, 32, (idx) => _LZ_B64_REV[str.charAt(idx)]);
}

function _packWrongItem(w) {
  if (!w || typeof w !== "object" || Array.isArray(w)) return w;
  const arr = [
    w.subject || "",
    w.tag || "",
    w.q || "",
    Array.isArray(w.opts) ? w.opts : [],
    Number(w.ans) || 0,
    w.hint || "",
    w.explain || ""
  ];
  if (w.ttsWord || w.listenOnly) {
    arr.push(w.ttsWord || "");
    if (w.listenOnly) arr.push(1);
  }
  while (arr.length > 5 && arr[arr.length - 1] === "") arr.pop();
  return arr;
}

function _unpackWrongItem(w) {
  if (!Array.isArray(w)) return w;
  return {
    subject: w[0] || "",
    tag: w[1] || "",
    q: w[2] || "",
    opts: Array.isArray(w[3]) ? w[3] : [],
    ans: Number(w[4]) || 0,
    hint: w[5] || "",
    explain: w[6] || "",
    ttsWord: w[7] || "",
    listenOnly: !!w[8]
  };
}

function _slimCloudCopy(saveCopy) {
  // 方案二：將 wrongBank 物件陣列轉為極簡 tuple 並縮短拍立得 ./assets/ 路徑前綴
  if (Array.isArray(saveCopy.wrongBank)) {
    saveCopy.wrongBank = saveCopy.wrongBank.map(_packWrongItem);
  }
  if (saveCopy.gradeData && typeof saveCopy.gradeData === "object") {
    Object.keys(saveCopy.gradeData).forEach(gk => {
      const b = saveCopy.gradeData[gk];
      if (b && Array.isArray(b.wrongBank)) b.wrongBank = b.wrongBank.map(_packWrongItem);
    });
  }
  if (Array.isArray(saveCopy.showcasePhotos)) {
    saveCopy.showcasePhotos = saveCopy.showcasePhotos.map(p => {
      if (!p || typeof p !== "object" || !Array.isArray(p.layers)) return p;
      return {
        ...p,
        layers: p.layers.map(ly => (Array.isArray(ly) && typeof ly[0] === "string" && ly[0].startsWith("./assets/"))
          ? ["@a/" + ly[0].slice(9), ...ly.slice(1)]
          : ly)
      };
    });
  }
  delete saveCopy.recentAsked;
  return saveCopy;
}

function _expandCloudState(parsed) {
  if (!parsed || typeof parsed !== "object") return parsed;
  if (Array.isArray(parsed.wrongBank)) {
    parsed.wrongBank = parsed.wrongBank.map(_unpackWrongItem);
  }
  if (parsed.gradeData && typeof parsed.gradeData === "object") {
    Object.keys(parsed.gradeData).forEach(gk => {
      const b = parsed.gradeData[gk];
      if (b && Array.isArray(b.wrongBank)) b.wrongBank = b.wrongBank.map(_unpackWrongItem);
    });
  }
  if (Array.isArray(parsed.showcasePhotos)) {
    parsed.showcasePhotos = parsed.showcasePhotos.map(p => {
      if (!p || typeof p !== "object" || !Array.isArray(p.layers)) return p;
      return {
        ...p,
        layers: p.layers.map(ly => (Array.isArray(ly) && typeof ly[0] === "string" && ly[0].startsWith("@a/"))
          ? ["./assets/" + ly[0].slice(3), ...ly.slice(1)]
          : ly)
      };
    });
  }
  return parsed;
}

function _encodeCloudPayload(saveCopy) {
  const raw = JSON.stringify(saveCopy);
  try {
    const comp = _lzCompressB64(raw);
    if (comp && comp.length + 4 < raw.length && _lzDecompressB64(comp) === raw) {
      return "LZ1:" + comp;
    }
  } catch (_) {}
  return raw;
}

function parseCloudSaveJson(rawStr) {
  if (typeof rawStr !== "string" || !rawStr) return null;
  let jsonStr = rawStr;
  if (rawStr.startsWith("LZ1:")) {
    const decomp = _lzDecompressB64(rawStr.slice(4));
    if (!decomp) throw new Error("雲端壓縮存檔解壓失敗");
    jsonStr = decomp;
  }
  return _expandCloudState(JSON.parse(jsonStr));
}

function buildCloudSaveJson(forDisplayOnly = false) {
  if (!forDisplayOnly && typeof syncActiveGradeIntoBucket === "function") syncActiveGradeIntoBucket();
  if (!forDisplayOnly && !state.saveUpdatedAt) state.saveUpdatedAt = Date.now();
  const saveCopy = JSON.parse(JSON.stringify(state));
  if (_autoCapPrevHero && HEROES[_autoCapPrevHero]) saveCopy.hero = _autoCapPrevHero;
  compactSaveData(saveCopy);
  if (Array.isArray(saveCopy.dungeons)) {
    saveCopy.dungeons = saveCopy.dungeons.map(d => ({ id: d.id, title: d.title, grade: d.grade, cleared: !!d.cleared, perfect: !!d.perfect, plays: d.plays || 0, archived: !!d.archived }));
  }
  // v6.21.2: 消除頂層與 gradeData[CLOUD_GRADE] 的重覆打包（保留頂層 clearedStages / stageBestStars 供舊版分數比對相容）
  const activeKey = saveCopy.activeGrade || CLOUD_GRADE;
  if (saveCopy.gradeData && saveCopy.gradeData[activeKey]) {
    if (!Array.isArray(saveCopy.gradeData[activeKey].wrongBank) && Array.isArray(saveCopy.wrongBank)) {
      saveCopy.gradeData[activeKey].wrongBank = saveCopy.wrongBank;
    }
    if ((!saveCopy.gradeData[activeKey].stageMastery || !Object.keys(saveCopy.gradeData[activeKey].stageMastery).length) && saveCopy.stageMastery) {
      saveCopy.gradeData[activeKey].stageMastery = saveCopy.stageMastery;
    }
    delete saveCopy.wrongBank;
    delete saveCopy.stageMastery;
  }

  // 先套用方案二瘦身＋方案一 LZ1 壓縮（可容納約 150K–200K 原始資料）
  _slimCloudCopy(saveCopy);
  let payload = _encodeCloudPayload(saveCopy);
  if (payload.length <= CLOUD_SAVE_MAX_CHARS) return payload;

  // Stage 1: 若壓縮後仍超過 48,000 字元，先精簡非主修年級的舊錯題與較舊信件
  if (saveCopy.gradeData && typeof saveCopy.gradeData === "object") {
    Object.keys(saveCopy.gradeData).forEach(gk => {
      const b = saveCopy.gradeData[gk];
      if (!b || !Array.isArray(b.wrongBank)) return;
      if (gk !== activeKey && b.wrongBank.length > 20) b.wrongBank = b.wrongBank.slice(-20);
    });
  }
  if (Array.isArray(saveCopy.mailbox) && saveCopy.mailbox.length > 30) {
    saveCopy.mailbox = saveCopy.mailbox.slice(-30);
  }
  payload = _encodeCloudPayload(saveCopy);
  if (payload.length <= CLOUD_SAVE_MAX_CHARS) return payload;

  // Stage 2: 精簡錯題詳解與提示長度，並將各年級錯題上限縮至 30 題
  if (saveCopy.gradeData && typeof saveCopy.gradeData === "object") {
    Object.keys(saveCopy.gradeData).forEach(gk => {
      const b = saveCopy.gradeData[gk];
      if (!b || !Array.isArray(b.wrongBank)) return;
      b.wrongBank = b.wrongBank.slice(-30).map(w => {
        if (Array.isArray(w)) {
          const nw = w.slice();
          if (typeof nw[5] === "string" && nw[5].length > 40) nw[5] = nw[5].slice(0, 40);
          if (typeof nw[6] === "string" && nw[6].length > 80) nw[6] = nw[6].slice(0, 80);
          return nw;
        }
        return w;
      });
    });
  }
  payload = _encodeCloudPayload(saveCopy);
  if (payload.length <= CLOUD_SAVE_MAX_CHARS) return payload;

  // Stage 3: 緊急保底——縮減各桶錯題至 12 題並清除大型暫存
  if (saveCopy.gradeData && typeof saveCopy.gradeData === "object") {
    Object.keys(saveCopy.gradeData).forEach(gk => {
      const b = saveCopy.gradeData[gk];
      if (b && Array.isArray(b.wrongBank) && b.wrongBank.length > 12) b.wrongBank = b.wrongBank.slice(-12);
    });
  }
  delete saveCopy.towerSavedRun;
  payload = _encodeCloudPayload(saveCopy);
  if (payload.length <= CLOUD_SAVE_MAX_CHARS) return payload;

  // Stage 4: 極端保底——清空雲端副本中的錯題陣列（保留全部關卡/星等/寶物/成就/小屋/寵物）
  if (saveCopy.gradeData && typeof saveCopy.gradeData === "object") {
    Object.keys(saveCopy.gradeData).forEach(gk => {
      const b = saveCopy.gradeData[gk];
      if (b && Array.isArray(b.wrongBank)) b.wrongBank = [];
    });
  }
  payload = _encodeCloudPayload(saveCopy);
  if (payload.length <= CLOUD_SAVE_MAX_CHARS) return payload;

  // Stage 5: 最終安全閥——精簡信箱至 10 封並移除拍立得詳細圖層（保留房間/角色基礎配方），確保永不爆格
  if (Array.isArray(saveCopy.mailbox) && saveCopy.mailbox.length > 10) {
    saveCopy.mailbox = saveCopy.mailbox.slice(-10);
  }
  if (Array.isArray(saveCopy.showcasePhotos)) {
    saveCopy.showcasePhotos = saveCopy.showcasePhotos.map(p => {
      if (!p || typeof p !== "object") return p;
      const np = { ...p };
      delete np.layers;
      return np;
    });
  }
  return _encodeCloudPayload(saveCopy);
}

async function cloudRequest(payload) {
  const url = getActiveCloudUrl();
  if (!url || !url.startsWith("https://")) {
    throw new Error("雲端連線設定尚未就緒，請稍後再試");
  }
  const bodyStr = JSON.stringify({ ...payload, familyKey: (cloudSession.familyKey || "").trim() });
  let lastErr = null;
  for (let attempt = 1; attempt <= 2; attempt++) {
    const ctrl = (typeof AbortController === "function") ? new AbortController() : null;
    const tid = ctrl ? setTimeout(() => ctrl.abort(), 16000) : null;
    try {
      const res = await fetch(url, {
        method: "POST",
        credentials: "omit",
        redirect: "follow",
        cache: "no-store",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: bodyStr,
        ...(ctrl ? { signal: ctrl.signal } : {})
      });
      if (tid) clearTimeout(tid);
      if (!res.ok) throw new Error("雲端連線失敗 (" + res.status + ")");
      const data = await res.json();
      applyCloudAccessFlags(data);
      return data;
    } catch (e) {
      if (tid) clearTimeout(tid);
      lastErr = e;
      const msg = String((e && e.message) || "");
      const isTransient = (e && e.name === "AbortError") || /load failed|failed to fetch|network/i.test(msg);
      if (attempt < 2 && isTransient) {
        await new Promise(r => setTimeout(r, 600));
        continue;
      }
      if (e && e.name === "AbortError") {
        throw new Error("雲端回應逾時，請稍後再試");
      }
      if (/load failed|failed to fetch/i.test(msg) && payload && payload.saveJson) {
        const kb = (payload.saveJson.length / 1000).toFixed(1);
        throw new Error(`連線中斷（${msg}｜傳送 ${kb}K 字），請稍後再試`);
      }
      throw e;
    }
  }
  throw lastErr || new Error("雲端連線失敗");
}

function updateCloudSyncBadge() {
  const clBtn = document.getElementById("btn-cloud-login");
  if (!clBtn) return;
  if (cloudSession && cloudSession.loggedIn) {
    if (_cloudPushingNow) {
      clBtn.textContent = "🔄 同步中";
      clBtn.title = "雲端存檔同步中...";
      clBtn.className = "sanrio-btn h-9 sm:h-10 px-2.5 sm:px-3 rounded-full border-2 border-amber-400 bg-amber-100/95 hover:bg-amber-200 text-amber-900 text-xs font-black whitespace-nowrap shadow-sm";
    } else if (cloudMeta && cloudMeta.pendingSync) {
      clBtn.textContent = `⏳ ${cloudSession.username}`;
      clBtn.title = "已存本機，待連線補傳雲端";
      clBtn.className = "sanrio-btn h-9 sm:h-10 px-2.5 sm:px-3 rounded-full border-2 border-amber-400 bg-amber-50/95 hover:bg-amber-100 text-amber-900 text-xs font-black whitespace-nowrap shadow-sm";
    } else {
      clBtn.textContent = `☁️ ${cloudSession.username}`;
      clBtn.title = "已與雲端同步";
      clBtn.className = "sanrio-btn h-9 sm:h-10 px-2.5 sm:px-3 rounded-full border-2 border-emerald-400 bg-emerald-100/95 hover:bg-emerald-200 text-emerald-900 text-xs font-black whitespace-nowrap shadow-sm";
    }
  } else {
    clBtn.textContent = "☁️ 雲端";
    clBtn.title = "登入或管理雲端存檔";
    clBtn.className = "sanrio-btn h-9 sm:h-10 px-2.5 sm:px-3 rounded-full border-2 border-sky-300 bg-sky-100/95 hover:bg-sky-200 text-sky-900 text-xs font-black whitespace-nowrap shadow-sm";
  }
}

function scheduleCloudPush() {
  if (!cloudSession.loggedIn || !getActiveCloudUrl()) return;
  cloudMeta.pendingSync = true;
  saveCloudMeta();
  updateCloudSyncBadge();
  if (cloudWriteLockedUntilResolved) return;
  if (cloudSyncTimer) clearTimeout(cloudSyncTimer);
  cloudSyncTimer = setTimeout(() => { pushToCloud(true); }, 1200);
}

async function pushToCloud(silent = true) {
  if (!cloudSession.loggedIn || !getActiveCloudUrl()) return false;
  if (cloudWriteLockedUntilResolved && silent) return false;
  _cloudPushingNow = true;
  updateCloudSyncBadge();
  try {
    const compactJson = buildCloudSaveJson(false);
    const res = await cloudRequest({
      action: "save",
      grade: state.majorGrade || CLOUD_GRADE,
      username: cloudSession.username,
      pin: cloudSession.pin,
      level: state.level || 1,
      stars: state.stars || 0,
      clearedCount: (state.clearedStages || []).length,
      treasureCount: (state.treasures || []).length,
      totalCorrect: state.totalCorrect || 0,
      saveJson: compactJson
    });
    if (!res || !res.ok) {
      cloudMeta.pendingSync = true;
      saveCloudMeta();
      _cloudPushingNow = false;
      updateCloudSyncBadge();
      const reason = (res && res.error) ? res.error : "後端回傳失敗（請確認 Apps Script 已透過「建立新版本」重新部署）";
      if (!silent) throw new Error(reason);
      return false;
    }
    cloudMeta.lastSyncAt = Date.now();
    cloudMeta.pendingSync = false;
    saveCloudMeta();
    _cloudPushingNow = false;
    updateCloudSyncBadge();
    return true;
  } catch (e) {
    cloudMeta.pendingSync = true;
    saveCloudMeta();
    _cloudPushingNow = false;
    updateCloudSyncBadge();
    if (!silent) throw e;
    return false;
  }
}

let _startupCloudCheckRunning = false;
async function checkCloudNewerOnStartup() {
  if (_startupCloudCheckRunning || !cloudSession.loggedIn || !getActiveCloudUrl()) return;
  if (typeof navigator !== "undefined" && navigator.onLine === false) return;
  _startupCloudCheckRunning = true;
  try {
    const res = await cloudRequest({
      action: "login",
      grade: state.majorGrade || CLOUD_GRADE,
      username: cloudSession.username,
      pin: cloudSession.pin
    });
    if (!res || !res.ok || !res.saveJson) return;
    const parsed = parseCloudSaveJson(res.saveJson);
    const cloudTs = Number(parsed.saveUpdatedAt) || 0;
    const localTs = Number(state.saveUpdatedAt) || 0;
    const cloudScore = calcProgressScore(parsed);
    const localScore = calcProgressScore(state);
    const isCloudNewer = (cloudTs > localTs + 5000 && cloudScore >= localScore - 50)
      || (!localTs && cloudScore > localScore)
      || (cloudTs > localTs + 30000);
    if (isCloudNewer) {
      cloudWriteLockedUntilResolved = true;
      showModal("☁️ 發現別台裝置有較新進度！", `
        <div class="space-y-3 text-center">
          <img src="${ASSETS.iconModalCloud}" alt="" class="w-16 h-16 mx-auto object-contain sprite-cutout" />
          <p class="text-xs sm:text-sm font-bold text-stone-700 leading-relaxed">
            帳號「<b>${escapeHtmlSafe(cloudSession.username)}</b>」在雲端有較新的冒險紀錄，為避免舊裝置覆蓋新進度，請選擇要保留哪一份：
          </p>
          <div class="grid grid-cols-2 gap-2 text-xs text-left">
            <div class="p-2.5 rounded-2xl bg-emerald-50 border-2 border-emerald-300 space-y-1">
              <div class="font-black text-emerald-800">☁️ 雲端最新（推薦）</div>
              <div class="font-bold text-stone-700">${parsed.level || 1} 級｜⭐ ${(parsed.stars || 0).toLocaleString()}</div>
              <div class="text-[11px] text-stone-600">答對 ${parsed.totalCorrect || 0} 題</div>
              <div class="text-[10px] text-emerald-700">${cloudTs ? "更新：" + formatSyncClock(cloudTs) : "較新進度"}</div>
            </div>
            <div class="p-2.5 rounded-2xl bg-amber-50 border-2 border-amber-200 space-y-1">
              <div class="font-black text-amber-900">📱 這台裝置目前</div>
              <div class="font-bold text-stone-700">${state.level || 1} 級｜⭐ ${(state.stars || 0).toLocaleString()}</div>
              <div class="text-[11px] text-stone-600">答對 ${state.totalCorrect || 0} 題</div>
              <div class="text-[10px] text-amber-800">${localTs ? "更新：" + formatSyncClock(localTs) : "本機舊快取"}</div>
            </div>
          </div>
          <div class="space-y-2 pt-1">
            <button id="btn-sync-use-cloud" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#D6F0E4] to-[#C6ECDC] text-[#1E5D46] border-2 border-[#7BC2A4] font-black text-sm shadow-2xs">✨ 載入雲端最新進度（推薦）</button>
            <button id="btn-sync-keep-local" class="sanrio-btn w-full py-2 rounded-2xl bg-stone-100 border border-stone-300 text-stone-700 font-black text-xs">📱 保留這台裝置進度並覆蓋雲端</button>
          </div>
        </div>
      `, false, { lockClose: true });
      const useC = document.getElementById("btn-sync-use-cloud");
      const keepL = document.getElementById("btn-sync-keep-local");
      if (useC) useC.addEventListener("click", async () => {
        SFX.win();
        cloudWriteLockedUntilResolved = false;
        await applyParsedCloudState(parsed);
        closeModal(true);
      });
      if (keepL) keepL.addEventListener("click", async () => {
        SFX.click();
        cloudWriteLockedUntilResolved = false;
        state.saveUpdatedAt = Date.now();
        saveState();
        await pushToCloud(true);
        closeModal(true);
      });
    } else if (cloudMeta.pendingSync) {
      pushToCloud(true);
    }
  } catch (e) {
  } finally {
    _startupCloudCheckRunning = false;
  }
}

function openCloudModal() {
  const curUrl = getActiveCloudUrl();
  const logged = cloudSession.loggedIn;
  showModal("☁️ 雲端存檔與帳號登入", `
    <div class="space-y-3.5">
      ${logged ? `
        <div class="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-300 space-y-2 text-center">
          <div class="text-2xl">☁️✨</div>
          <div class="text-base font-black text-emerald-900">已登入冒險帳號：${escapeHtmlSafe(cloudSession.username)}（主修 ${state.majorGrade || CLOUD_GRADE}）</div>
          ${cloudSession.familyKey ? `<div class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black border ${cloudSession.vipAllowed === false ? "bg-[#F5F2EE] text-stone-700 border-stone-300" : "bg-[#FFF0C8] text-[#7A4A0A] border-[#E5B05A]"}">${cloudSession.vipAllowed === false ? "💾 純存檔通行碼（雲端存檔＋一般連線）" : "👑 完整通行碼（全功能＋專屬 VIP 房＋AI）"}</div>` : ""}
          <div class="flex flex-wrap items-center justify-center gap-1.5">
            <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-black ${cloudMeta.pendingSync ? 'bg-amber-100 text-amber-800 border border-amber-300' : 'bg-white/90 text-emerald-700 border border-emerald-200'}">
              ${cloudMeta.pendingSync ? "⚠️ 有待補傳進度（連網後將自動同步）" : `✅ 最後同步：${formatSyncClock(cloudMeta.lastSyncAt)}`}
            </div>
            ${(() => {
              try {
                const packed = buildCloudSaveJson(true);
                const sz = packed.length;
                const rawLen = JSON.stringify(state).length;
                const savedPct = (packed.startsWith("LZ1:") && rawLen > sz) ? Math.round((1 - sz / rawLen) * 100) : 0;
                const badgeTxt = savedPct > 0 ? `📦 雲端 ${(sz / 1000).toFixed(1)}K / 50K 字（省 ${savedPct}%）` : `📦 存檔 ${(sz / 1000).toFixed(1)}K / 50K 字`;
                return `<div class="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-black bg-white/80 text-stone-600 border border-emerald-200">${badgeTxt}</div>`;
              } catch (_) { return ""; }
            })()}
          </div>
          <p class="text-xs text-stone-600">每次通關、買家具或領成就都會自動同步，跨手機／平板登入會自動偵測較新進度防覆蓋！</p>
          <div class="flex flex-wrap justify-center gap-2 pt-1">
            <button id="btn-cloud-sync-now" class="sanrio-btn px-3.5 py-2 rounded-xl bg-[#D7EFFA] hover:bg-[#C4E6F7] text-[#1A5478] border border-[#7DBBE0] text-xs font-black">☁️ 上傳進度</button>
            <button id="btn-cloud-pull-now" class="sanrio-btn px-3.5 py-2 rounded-xl bg-[#D6F0E4] hover:bg-[#C2E8D8] text-[#1E5D46] border border-[#7BC2A4] text-xs font-black">📥 下載還原</button>
            <button id="btn-cloud-logout" class="sanrio-btn px-3.5 py-2 rounded-xl bg-stone-200 text-stone-700 text-xs font-black">🚪 登出</button>
          </div>
          ${(() => {
            const snap = loadRescueSnapshot();
            if (!snap) return "";
            return `<div class="pt-1"><button id="btn-cloud-rescue" type="button" class="sanrio-btn px-3 py-1 rounded-full bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-black">🛟 還原覆蓋前急救快照（${formatSyncClock(snap.ts)}｜${snap.level} 級）</button></div>`;
          })()}
          <div id="cloud-status-msg" class="text-xs font-bold text-emerald-700 min-h-[16px]"></div>
        </div>
      ` : `
        <div class="p-4 rounded-2xl bg-sky-50 border-2 border-sky-200 space-y-3">
          <div class="text-sm font-black text-sky-900">輸入自訂冒險暱稱＋4 位數小密碼即可雲端同步</div>
          <p class="text-xs text-stone-600">第一次輸入新暱稱會自動建立雲端存檔並上傳目前進度；在別台裝置輸入相同暱稱與密碼即可拉回存檔。</p>
          ${(cloudMeta.recentUsers && cloudMeta.recentUsers.length) ? `
            <div class="flex flex-wrap items-center gap-1.5 bg-white/80 rounded-xl p-2 border border-sky-200">
              <span class="text-[11px] font-black text-sky-800">👤 常用冒險者：</span>
              ${cloudMeta.recentUsers.map(u => `<button type="button" data-recent-user="${escapeHtmlSafe(u)}" class="recent-user-chip sanrio-btn px-2.5 py-0.5 rounded-full bg-pink-50 hover:bg-pink-100 border border-pink-300 text-pink-800 text-[11px] font-black">✨ ${escapeHtmlSafe(u)}</button>`).join("")}
            </div>
          ` : ""}
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label class="block text-xs font-bold text-stone-700 mb-1">冒險暱稱</label>
              <input id="inp-cloud-user" type="text" maxlength="20" value="${cloudSession.username || ""}" placeholder="建議 4 中字或 8 英字內（如：晴晴）" class="w-full px-3 py-2 rounded-xl border border-sky-300 text-sm font-bold bg-white" />
            </div>
            <div>
              <label class="block text-xs font-bold text-stone-700 mb-1">4 位數小密碼</label>
              <input id="inp-cloud-pin" type="password" inputmode="numeric" maxlength="8" value="${cloudSession.pin || ""}" placeholder="例如：1234" class="w-full px-3 py-2 rounded-xl border border-sky-300 text-sm font-bold bg-white" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-2">
            <button id="btn-cloud-submit" class="sanrio-btn py-2.5 rounded-2xl bg-[#D7EFFA] hover:bg-[#C4E6F7] text-[#1A5478] border-2 border-[#7DBBE0] font-black text-xs sm:text-sm">🔑 登入載入雲端</button>
            <button id="btn-cloud-register" class="sanrio-btn py-2.5 rounded-2xl bg-gradient-to-r from-[#FAD9E6] to-[#F6C4D8] text-[#6E1F3F] border-2 border-[#DF8EAA] font-black text-xs sm:text-sm">✨ 註冊新帳號</button>
          </div>
          <div id="cloud-status-msg" class="text-xs font-bold text-rose-600 min-h-[16px]"></div>
        </div>
      `}

      <div class="p-3.5 rounded-2xl bg-purple-50 border-2 border-purple-200 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div class="text-xs font-black text-purple-900">📚 雲端外掛題庫（${cloudExtraStatus}）</div>
          <div class="text-[11px] text-stone-600">在試算表「題庫擴充」分頁新增題目並設為「啟用」，即可免改網頁直接擴充題庫！</div>
        </div>
        <button id="btn-sync-cloud-q" class="sanrio-btn px-3 py-1.5 rounded-xl bg-[#E2E4FA] hover:bg-[#D4D7F8] text-[#373982] border border-[#9AA0DF] text-xs font-black">🔄 同步雲端題庫</button>
        <div id="cloud-q-status-msg" class="w-full text-[11px] font-bold text-purple-700 hidden"></div>
      </div>
      <details class="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-xs" ${!cloudSession.familyKey ? "open" : ""}>
        <summary id="cloud-passcode-summary" class="font-black text-amber-900 cursor-pointer">🔑 雲端通行碼設定${cloudSession.familyKey ? (cloudSession.vipAllowed === false ? "（💾 純存檔模式）" : "（👑 完整通行碼）") : "（尚未輸入）"}</summary>
        <div class="mt-2 space-y-2">
          <div>
            <label for="cloud-family-key" class="block text-[11px] font-black text-amber-900 mb-1">🔑 通行碼（每台裝置輸入一次即可）</label>
            <input id="cloud-family-key" type="password" value="${(cloudSession.familyKey || "").replace(/"/g, "&quot;")}" placeholder="請輸入雲端通行碼" class="w-full px-3 py-1.5 rounded-xl border border-amber-300 bg-white text-xs font-bold" />
          </div>
          <button id="btn-save-cloud-url" type="button" class="sanrio-btn px-3 py-1 rounded-xl bg-[#FDECC8] hover:bg-[#FCE0A8] border border-[#E5B85B] text-[#7A4A0A] font-black text-xs">儲存並驗證通行碼</button>
          <div id="cloud-cfg-verify-msg" class="text-[11px] font-bold text-amber-800 empty:hidden"></div>
        </div>
      </details>
      <div class="pt-1 text-right">
        <button id="btn-cloud-reset-local" class="text-[11px] text-stone-400 hover:text-rose-500 underline font-bold">⚠️ 重置本機冒險存檔</button>
      </div>
    </div>
  `);

  const syncQBtn = document.getElementById("btn-sync-cloud-q");
  if (syncQBtn) {
    syncQBtn.addEventListener("click", async () => {
      SFX.click();
      syncQBtn.disabled = true;
      syncQBtn.textContent = "🔄 讀取中...";
      const r = await syncCloudQuestions(false);
      const qm = document.getElementById("cloud-q-status-msg") || document.getElementById("cloud-status-msg");
      if (qm) qm.classList.remove("hidden");
      if (r.ok) {
        if (qm) { qm.className = "w-full text-[11px] font-bold text-purple-700"; qm.textContent = `✅ 雲端題庫同步完成！共讀取 ${r.total} 題（本次新增 ${r.added} 題）`; }
      } else {
        if (qm) { qm.className = "w-full text-[11px] font-bold text-amber-700"; qm.textContent = "ℹ️ 尚未偵測到雲端擴充題庫（請確認試算表 Apps Script 已加入 getQuestions）。"; }
      }
      syncQBtn.disabled = false;
      syncQBtn.textContent = "🔄 同步雲端題庫";
    });
  }

  const localResetBtn = document.getElementById("btn-cloud-reset-local");
  if (localResetBtn) {
    localResetBtn.addEventListener("click", () => {
      showModal("⚠️ 重置冒險存檔", `
        <p class="text-sm text-stone-700">確定要清除目前的星星、寶物與成就進度，重新開始冒險嗎？</p>
        <div class="flex gap-2 justify-end mt-4">
          <button id="reset-cancel" class="sanrio-btn px-4 py-2 rounded-xl bg-stone-100 font-bold text-sm">取消</button>
          <button id="reset-ok" class="sanrio-btn px-4 py-2 rounded-xl bg-[#FDE2E6] text-[#8E2D3D] font-bold text-sm border border-[#EA9AA8]">確定重置</button>
        </div>
      `, false, { hideFontBtn: true });
      document.getElementById("reset-cancel").addEventListener("click", closeModal);
      document.getElementById("reset-ok").addEventListener("click", () => {
        state = cloneDefaultState();
        saveState();
        renderHUD();
        renderMap();
        closeModal();
      });
    });
  }

  const saveUrlBtn = document.getElementById("btn-save-cloud-url");
  if (saveUrlBtn) {
    saveUrlBtn.addEventListener("click", async () => {
      cloudSession.apiUrl = DEFAULT_CLOUD_API_URL;
      const fkEl = document.getElementById("cloud-family-key");
      if (fkEl) cloudSession.familyKey = (fkEl.value || "").trim();
      cloudSession.accessRole = "";
      cloudSession.vipAllowed = !!cloudSession.familyKey;
      cloudSession.aiAllowed = !!cloudSession.familyKey;
      saveCloudCfg();
      SFX.click();
      const sumEl = document.getElementById("cloud-passcode-summary");
      const vm = document.getElementById("cloud-cfg-verify-msg") || document.getElementById("cloud-status-msg");
      if (!cloudSession.familyKey) {
        if (sumEl) sumEl.textContent = "🔑 雲端通行碼設定（尚未輸入）";
        if (vm) { vm.className = "text-[11px] font-bold text-amber-800"; vm.textContent = "ℹ️ 已清除通行碼"; }
        return;
      }
      saveUrlBtn.disabled = true;
      if (vm) { vm.className = "text-[11px] font-bold text-sky-700"; vm.textContent = "⏳ 正在驗證通行碼..."; }
      try {
        const res = await cloudRequest({ action: "checkAccess" });
        if (res && res.ok) {
          SFX.win();
          if (sumEl) {
            sumEl.textContent = res.accessRole === "save_only"
              ? "🔑 雲端通行碼設定（💾 純存檔模式）"
              : "🔑 雲端通行碼設定（👑 完整通行碼）";
          }
          if (vm) {
            vm.className = "text-[11px] font-bold text-emerald-700";
            vm.textContent = res.accessRole === "save_only"
              ? "✅ 驗證成功：純存檔通行碼（開放雲端存檔與一般連線）"
              : "✅ 驗證成功：完整通行碼（全功能＋專屬 VIP 房＋AI）";
          }
        } else {
          cloudSession.accessRole = "";
          cloudSession.vipAllowed = false;
          cloudSession.aiAllowed = false;
          saveCloudCfg();
          SFX.hit();
          if (sumEl) sumEl.textContent = "🔑 雲端通行碼設定（驗證未通過）";
          if (vm) { vm.className = "text-[11px] font-bold text-rose-600"; vm.textContent = (res && res.error) ? res.error : "❌ 通行碼驗證失敗，請重新確認"; }
        }
      } catch (e) {
        if (vm) { vm.className = "text-[11px] font-bold text-amber-800"; vm.textContent = "✅ 已儲存本機設定（稍後登入時將自動驗證通行碼）"; }
      } finally {
        saveUrlBtn.disabled = false;
      }
    });
  }

  document.querySelectorAll(".recent-user-chip").forEach(chip => {
    chip.addEventListener("click", () => {
      SFX.click();
      const uInp = document.getElementById("inp-cloud-user");
      const pInp = document.getElementById("inp-cloud-pin");
      if (uInp) uInp.value = chip.getAttribute("data-recent-user") || "";
      if (pInp) { pInp.value = ""; pInp.focus(); }
    });
  });

  const rescueBtn = document.getElementById("btn-cloud-rescue");
  if (rescueBtn) {
    rescueBtn.addEventListener("click", async () => {
      const snap = loadRescueSnapshot();
      if (!snap) return;
      SFX.win();
      state = { ...cloneDefaultState(), ...snap.state, saveUpdatedAt: Date.now() };
      try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) {}
      const targetGrade = state.majorGrade || state.activeGrade || CLOUD_GRADE;
      await switchActiveGrade(targetGrade, true, true);
      saveState();
      renderHUD();
      renderMap();
      openCloudModal();
      const m = document.getElementById("cloud-status-msg");
      if (m) { m.className = "text-xs font-bold text-emerald-700"; m.textContent = "✅ 已還原覆蓋前的急救快照並排程同步！"; }
    });
  }

  const submitBtn = document.getElementById("btn-cloud-submit");
  if (submitBtn) {
    submitBtn.addEventListener("click", async () => {
      const user = (document.getElementById("inp-cloud-user").value || "").trim();
      const pin = (document.getElementById("inp-cloud-pin").value || "").trim();
      cloudSession.apiUrl = DEFAULT_CLOUD_API_URL;
      const fkInp = document.getElementById("cloud-family-key");
      if (fkInp) cloudSession.familyKey = (fkInp.value || "").trim();
      const msg = document.getElementById("cloud-status-msg");

      if (!getActiveCloudUrl()) { msg.textContent = "⚠️ 雲端連線服務尚未就緒，請稍後再試！"; return; }
      if (!user || pin.length < 4) { msg.textContent = "⚠️ 請輸入冒險暱稱與至少 4 碼小密碼！"; return; }

      submitBtn.disabled = true;
      submitBtn.textContent = "☁️ 連線同步中...";
      msg.className = "text-xs font-bold text-sky-700";
      msg.textContent = "正在連線至 Google 試算表...";

      try {
        const compactJson = buildCloudSaveJson(false);
        const res = await cloudRequest({
          action: "login",
          grade: state.majorGrade || CLOUD_GRADE,
          username: user,
          pin: pin,
          level: state.level || 1,
          stars: state.stars || 0,
          clearedCount: (state.clearedStages || []).length,
          treasureCount: (state.treasures || []).length,
          totalCorrect: state.totalCorrect || 0,
          saveJson: compactJson
        });
        if (!res.ok) {
          msg.className = "text-xs font-bold text-rose-600";
          msg.textContent = "❌ " + (res.error || "登入失敗");
          submitBtn.disabled = false;
          submitBtn.textContent = "🔑 登入載入雲端";
          return;
        }
        cloudSession.username = user;
        cloudSession.pin = pin;
        cloudSession.loggedIn = true;
        cloudWriteLockedUntilResolved = false;
        saveCloudCfg();
        rememberRecentUser(user);
        cloudMeta.lastSyncAt = Date.now();
        cloudMeta.pendingSync = false;
        saveCloudMeta();

        if (res.saveJson && !res.created) {
          const parsed = parseCloudSaveJson(res.saveJson);
          await applyParsedCloudState(parsed);
        }
        SFX.win();
        renderHUD();
        renderMap();
        openCloudModal();
      } catch (err) {
        msg.className = "text-xs font-bold text-rose-600";
        msg.textContent = "❌ 連線失敗：" + err.message;
        submitBtn.disabled = false;
        submitBtn.textContent = "🔑 登入載入雲端";
      }
    });
  }

  const regBtn = document.getElementById("btn-cloud-register");
  if (regBtn) {
    regBtn.addEventListener("click", async () => {
      const user = (document.getElementById("inp-cloud-user").value || "").trim();
      const pin = (document.getElementById("inp-cloud-pin").value || "").trim();
      cloudSession.apiUrl = DEFAULT_CLOUD_API_URL;
      const fkInp = document.getElementById("cloud-family-key");
      if (fkInp) cloudSession.familyKey = (fkInp.value || "").trim();
      const msg = document.getElementById("cloud-status-msg");
      if (!user || pin.length < 4) {
        msg.className = "text-xs font-bold text-rose-600";
        msg.textContent = "請輸入冒險者名稱與 4 位數密碼喔！";
        return;
      }
      regBtn.disabled = true;
      msg.className = "text-xs font-bold text-pink-700";
      msg.textContent = "✨ 正在建立專屬新帳號...";
      try {
        const compactJson = buildCloudSaveJson(false);
        const res = await cloudRequest({
          action: "register",
          grade: state.majorGrade || CLOUD_GRADE,
          username: user,
          pin: pin,
          level: state.level || 1,
          stars: state.stars || 0,
          clearedCount: (state.clearedStages || []).length,
          treasureCount: (state.treasures || []).length,
          totalCorrect: state.totalCorrect || 0,
          saveJson: compactJson
        });
        if (!res || !res.ok) {
          msg.className = "text-xs font-bold text-rose-600";
          msg.textContent = (res && res.error) ? res.error : "❌ 註冊失敗";
          regBtn.disabled = false;
          return;
        }
        cloudSession.username = user;
        cloudSession.pin = pin;
        cloudSession.loggedIn = true;
        cloudWriteLockedUntilResolved = false;
        saveCloudCfg();
        rememberRecentUser(user);
        cloudMeta.lastSyncAt = Date.now();
        cloudMeta.pendingSync = false;
        saveCloudMeta();
        SFX.win();
        renderHUD();
        renderMap();
        openCloudModal();
      } catch (err) {
        msg.className = "text-xs font-bold text-rose-600";
        msg.textContent = "❌ 連線失敗：" + err.message;
        regBtn.disabled = false;
      }
    });
  }

  const pullNowBtn = document.getElementById("btn-cloud-pull-now");
  if (pullNowBtn) {
    pullNowBtn.addEventListener("click", async () => {
      const msg = document.getElementById("cloud-status-msg");
      msg.className = "text-xs font-bold text-emerald-700";
      msg.textContent = "📥 正在比對雲端與本機進度...";
      try {
        const res = await cloudRequest({
          action: "login",
          grade: state.majorGrade || CLOUD_GRADE,
          username: cloudSession.username,
          pin: cloudSession.pin
        });
        if (!res || !res.ok || !res.saveJson) {
          throw new Error((res && res.error) ? res.error : "雲端尚無存檔資料");
        }
        const parsed = parseCloudSaveJson(res.saveJson);
        const cloudScore = calcProgressScore(parsed);
        const localScore = calcProgressScore(state);
        const warnOlder = localScore > cloudScore;
        msg.className = "text-xs font-bold text-left mt-2 p-2.5 rounded-2xl bg-white border-2 border-emerald-300 space-y-2";
        msg.innerHTML = `
          <div class="font-black text-emerald-900">📊 下載還原前比對（覆蓋前會自動留急救快照）</div>
          <div class="grid grid-cols-2 gap-1.5 text-[11px]">
            <div class="p-2 rounded-xl bg-emerald-50 border border-emerald-200">
              <div class="font-black text-emerald-800">☁️ 雲端存檔</div>
              <div>${parsed.level || 1} 級｜⭐ ${(parsed.stars || 0).toLocaleString()}</div>
              <div class="text-stone-600">答對 ${parsed.totalCorrect || 0} 題</div>
            </div>
            <div class="p-2 rounded-xl bg-amber-50 border border-amber-200">
              <div class="font-black text-amber-900">📱 本機目前</div>
              <div>${state.level || 1} 級｜⭐ ${(state.stars || 0).toLocaleString()}</div>
              <div class="text-stone-600">答對 ${state.totalCorrect || 0} 題</div>
            </div>
          </div>
          ${warnOlder ? `<div class="text-[11px] font-black text-rose-600">⚠️ 注意：本機目前進度比雲端高，確定要用雲端覆蓋嗎？</div>` : ""}
          <div class="flex gap-2">
            <button id="btn-confirm-pull" type="button" class="sanrio-btn flex-1 py-1.5 rounded-xl bg-[#D6F0E4] text-[#1E5D46] border border-[#7BC2A4] font-black text-xs">✅ 確認下載覆蓋</button>
            <button id="btn-cancel-pull" type="button" class="sanrio-btn px-3 py-1.5 rounded-xl bg-stone-200 text-stone-700 font-black text-xs">取消</button>
          </div>
        `;
        document.getElementById("btn-confirm-pull").addEventListener("click", async () => {
          cloudWriteLockedUntilResolved = false;
          await applyParsedCloudState(parsed);
          SFX.win();
          openCloudModal();
          const m2 = document.getElementById("cloud-status-msg");
          if (m2) { m2.className = "text-xs font-bold text-emerald-700"; m2.textContent = "✅ 已成功還原雲端進度（本機舊檔已存為急救快照）！"; }
        });
        document.getElementById("btn-cancel-pull").addEventListener("click", () => {
          SFX.click();
          msg.className = "text-xs font-bold text-stone-500";
          msg.textContent = "已取消下載還原。";
        });
      } catch (e) {
        msg.className = "text-xs font-bold text-rose-600";
        msg.textContent = "❌ 下載失敗：" + e.message;
      }
    });
  }

  const syncNowBtn = document.getElementById("btn-cloud-sync-now");
  if (syncNowBtn) {
    syncNowBtn.addEventListener("click", async () => {
      const msg = document.getElementById("cloud-status-msg");
      msg.textContent = "☁️ 正在上傳最新進度...";
      try {
        const ok = await pushToCloud(false);
        SFX.click();
        msg.textContent = ok ? "✅ 雲端同步成功！" : "⚠️ 同步未完成，請稍後再試。";
      } catch (e) {
        msg.textContent = "❌ 同步失敗：" + e.message;
      }
    });
  }

  const performCleanLogout = async () => {
    if (cloudSyncTimer) { clearTimeout(cloudSyncTimer); cloudSyncTimer = null; }
    cloudSession.loggedIn = false;
    cloudSession.username = "";
    cloudSession.pin = "";
    parentUnlockedSession = false;
    saveCloudCfg();
    state = JSON.parse(JSON.stringify(defaultState));
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) {}
    await switchActiveGrade("G3", true, true);
    openCloudModal();
    const m = document.getElementById("cloud-status-msg");
    if (m) { m.className = "text-xs font-bold text-emerald-700"; m.textContent = "✅ 已安全登出帳號！"; }
  };

  const logoutBtn = document.getElementById("btn-cloud-logout");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
      if (logoutBtn.disabled) return;
      SFX.click();
      const msg = document.getElementById("cloud-status-msg");
      const syncB = document.getElementById("btn-cloud-sync-now");
      const pullB = document.getElementById("btn-cloud-pull-now");
      logoutBtn.disabled = true;
      logoutBtn.textContent = "⏳ 存檔中...";
      if (syncB) syncB.disabled = true;
      if (pullB) pullB.disabled = true;
      if (msg) { msg.className = "text-xs font-bold text-sky-700"; msg.textContent = "☁️ 登出前正在將最新進度存到雲端，請稍候..."; }
      let savedOk = false;
      let errReason = "";
      try {
        savedOk = await pushToCloud(false);
      } catch (e) {
        errReason = (e && e.message) ? e.message : "網路連線異常";
      }
      if (savedOk) {
        await performCleanLogout();
        return;
      }
      // Upload failed: abort logout and protect local save!
      logoutBtn.disabled = false;
      logoutBtn.textContent = "🚪 登出";
      if (syncB) syncB.disabled = false;
      if (pullB) pullB.disabled = false;
      SFX.hit();
      if (msg) {
        msg.className = "text-xs font-bold text-rose-600 space-y-1.5";
        msg.innerHTML = `<div>⚠️ 雲端存檔失敗（${escapeHtmlSafe(errReason || "網路不穩")}），已保留本機進度、尚未登出！請確認網路後再試。</div>
          <button id="btn-cloud-force-logout" type="button" class="sanrio-btn mt-1 px-3 py-1 rounded-xl bg-rose-100 border border-rose-300 text-rose-800 text-[11px] font-black">⚠️ 確認不存檔直接登出</button>`;
        const forceBtn = document.getElementById("btn-cloud-force-logout");
        if (forceBtn) forceBtn.addEventListener("click", async () => { SFX.click(); await performCleanLogout(); });
      }
    });
  }
}

let _autoCapPrevHero = null;
function restoreAutoCaptainHomeHero() {
  if (_autoCapPrevHero && HEROES[_autoCapPrevHero]) {
    state.hero = _autoCapPrevHero;
    _autoCapPrevHero = null;
    renderHUD();
  } else {
    _autoCapPrevHero = null;
  }
}

let _lastTrackedStars = null;
function _syncLifetimeStarsEarned() {
  if (!state || typeof state !== "object") return;
  const cur = Math.max(0, Number(state.stars || 0));
  if (typeof state.lifetimeStarsEarned !== "number" || !Number.isFinite(state.lifetimeStarsEarned)) {
    state.lifetimeStarsEarned = cur;
    _lastTrackedStars = cur;
    return;
  }
  if (_lastTrackedStars === null) {
    _lastTrackedStars = cur;
    if (cur > state.lifetimeStarsEarned) state.lifetimeStarsEarned = cur;
    return;
  }
  if (cur > _lastTrackedStars) {
    state.lifetimeStarsEarned += (cur - _lastTrackedStars);
  }
  if (cur > state.lifetimeStarsEarned) state.lifetimeStarsEarned = cur;
  _lastTrackedStars = cur;
}

function saveState() {
  _syncLifetimeStarsEarned();
  state.saveUpdatedAt = Date.now();
  if (typeof syncActiveGradeIntoBucket === 'function') syncActiveGradeIntoBucket();
  compactSaveData(state);
  const persistObj = (_autoCapPrevHero && HEROES[_autoCapPrevHero]) ? { ...state, hero: _autoCapPrevHero } : state;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(persistObj)); } catch (e) {}
  scheduleCloudPush();
}

const MAX_LEVEL = 100;
const PARAGON_STEP_EXP = 3500;

function expToNextLevel(lv) {
  if (lv <= 30) return 60 + (lv - 1) * 20;
  if (lv <= 60) return 660 + (lv - 30) * 45;
  return 2010 + (lv - 60) * 80;
}

function getTitleForLevel(lv) {
  if (lv >= 100) return "👑 三麗鷗宇宙大宗師";
  if (lv >= 90) return "永恆星光傳奇";
  if (lv >= 80) return "彩虹創世賢者";
  if (lv >= 70) return "銀河守護神";
  if (lv >= 60) return "星穹魔導王";
  if (lv >= 50) return "傳說三麗鷗大賢者";
  if (lv >= 40) return "五科全能賢者";
  if (lv >= 35) return "彩虹英雄";
  if (lv >= 30) return "雙星守護者";
  if (lv >= 25) return "智慧魔導士";
  if (lv >= 20) return "知識冒險王";
  if (lv >= 15) return "星光騎士";
  if (lv >= 10) return "森林小隊員";
  if (lv >= 5) return "糖果探險家";
  return "見習勇者";
}

function getLevelAtkBonus() {
  const lv = Math.min(MAX_LEVEL, Math.max(1, state.level || 1));
  if (lv <= 50) return Math.floor(lv / 5);
  return 10 + Math.floor((lv - 50) / 10);
}

function getLevelInfo() {
  const lv = Math.min(MAX_LEVEL, Math.max(1, state.level || 1));
  const pStars = state.paragonStars || 0;
  const starBadge = (lv >= MAX_LEVEL && pStars > 0) ? ` ★${pStars}` : "";
  return `${lv} 級${starBadge} ${getTitleForLevel(lv)}`;
}

const BAG_ITEM_CAPS = { item_shield: 10, item_candy: 10, item_skip: 5 };
const BAG_OVERFLOW_STARS = 50;

function addBagItemWithCap(key, label) {
  if (!state.bag) state.bag = { item_candy: 0, item_shield: 0, item_skip: 0 };
  const cap = BAG_ITEM_CAPS[key] || 10;
  const cur = state.bag[key] || 0;
  if (cur >= cap) {
    state.stars = (state.stars || 0) + BAG_OVERFLOW_STARS;
    return { key, label: `${label}（滿袋換 +${BAG_OVERFLOW_STARS}⭐）`, overflow: true };
  }
  state.bag[key] = cur + 1;
  return { key, label, overflow: false };
}

function grantRandomBattleItem() {
  // 加權機率：備用盾 55% / 雙倍糖 30% / 必勝跳題卡 15%
  const r = Math.random();
  const pick = r < 0.55
    ? { key: "item_shield", label: "🛡️ 黃金備用盾" }
    : (r < 0.85
      ? { key: "item_candy", label: "🍬 雙倍幸運糖" }
      : { key: "item_skip", label: "⚡ 必勝跳題卡" });
  return addBagItemWithCap(pick.key, pick.label);
}

function grantExp(amount) {
  // v6.50.25: 下午茶元氣加成改於戰鬥結算 finishBattle() 統一套用（連續 3 場 +10%⭐/+20%經驗），避免被信箱/任務領獎消耗
  if (!amount || amount <= 0) return { added: 0, levelsGained: 0, giftStars: 0, paragonChests: 0, paragonItems: [], oldLevel: state.level || 1, newLevel: state.level || 1 };
  if (typeof state.level !== "number" || state.level < 1) state.level = 1;
  if (typeof state.exp !== "number" || state.exp < 0) state.exp = 0;
  if (typeof state.paragonExp !== "number" || state.paragonExp < 0) state.paragonExp = 0;
  if (typeof state.paragonStars !== "number" || state.paragonStars < 0) state.paragonStars = 0;

  const oldLevel = state.level;
  let levelsGained = 0;
  let giftStars = 0;
  let paragonChests = 0;
  const paragonItems = [];

  if (state.level < MAX_LEVEL) {
    state.exp += amount;
    while (state.level < MAX_LEVEL && state.exp >= expToNextLevel(state.level)) {
      state.exp -= expToNextLevel(state.level);
      state.level += 1;
      levelsGained += 1;
      const gift = Math.min(180, 30 + state.level * 2);
      giftStars += gift;
      state.stars += gift;
    }
    if (state.level >= MAX_LEVEL && state.exp > 0) {
      state.paragonExp += state.exp;
      state.exp = 0;
    }
  } else {
    state.paragonExp += amount;
  }

  while (state.level >= MAX_LEVEL && state.paragonExp >= PARAGON_STEP_EXP) {
    state.paragonExp -= PARAGON_STEP_EXP;
    state.paragonStars += 1;
    paragonChests += 1;
    state.stars += 150;
    paragonItems.push(grantRandomBattleItem().label);
    if (typeof addPetEggProgress === "function") addPetEggProgress(3);
  }

  return { added: amount, levelsGained, giftStars, paragonChests, paragonItems, oldLevel, newLevel: state.level };
}

// ====== 4. RENDER HUD & WORLD MAP ======
const BOND_MAX_REQ = 8000;
const BOND_OVERFLOW_STAR_GIFT = 50;
function getBondInfo(expVal) {
  const pts = Math.max(0, Number(expVal) || 0);
  let cur = BOND_LEVELS[0];
  let nextReq = BOND_LEVELS[1].req;
  for (let i = 0; i < BOND_LEVELS.length; i++) {
    if (pts >= BOND_LEVELS[i].req) {
      cur = BOND_LEVELS[i];
      nextReq = (i + 1 < BOND_LEVELS.length) ? BOND_LEVELS[i + 1].req : null;
    }
  }
  const overflowCount = pts >= BOND_MAX_REQ ? Math.floor((pts - BOND_MAX_REQ) / 200) : 0;
  const toNextGift = pts >= BOND_MAX_REQ ? (200 - ((pts - BOND_MAX_REQ) % 200)) : 0;
  return { ...cur, pts, nextReq, overflowCount, toNextGift };
}

function renderHUD() {
  if (typeof syncHonorUnlocks === "function") syncHonorUnlocks();
  document.getElementById("hud-stars").textContent = state.stars;
  if (typeof renderTitleAndFrameHUD === "function") renderTitleAndFrameHUD();
  if (typeof updateCloudSyncBadge === "function") updateCloudSyncBadge();
  document.getElementById("hud-lv").textContent = getLevelInfo();
  const curLv = state.level || 1;
  const expLbl = document.getElementById("hud-exp-label");
  const expPctEl = document.getElementById("hud-exp-pct");
  const expBarEl = document.getElementById("hud-exp-bar");
  if (expLbl && expPctEl && expBarEl) {
    const atkB = getLevelAtkBonus();
    if (curLv >= MAX_LEVEL) {
      const pExp = state.paragonExp || 0;
      const pStars = state.paragonStars || 0;
      const pct = Math.min(100, Math.round((pExp / PARAGON_STEP_EXP) * 100));
      const lvAtkEl = document.getElementById("hud-lv-atk");
      if (lvAtkEl) lvAtkEl.innerHTML = `<img src="./assets/images/icons/icon_train_attack.webp" alt="" class="w-3.5 h-3.5 object-contain shrink-0" /><span>攻+${atkB}</span>`;
      expLbl.textContent = `★${pStars} ${pExp}/${PARAGON_STEP_EXP}`;
      expPctEl.textContent = `${pct}%`;
      expBarEl.style.width = `${pct}%`;
    } else {
      const lvAtkEl = document.getElementById("hud-lv-atk");
      if (lvAtkEl) lvAtkEl.innerHTML = `<img src="./assets/images/icons/icon_train_attack.webp" alt="" class="w-3.5 h-3.5 object-contain shrink-0" /><span>攻+${atkB}</span>`;
      const need = expToNextLevel(curLv);
      const curE = state.exp || 0;
      const pct = Math.min(100, Math.round((curE / need) * 100));
      expLbl.textContent = `經驗 ${curE} / ${need}`;
      expPctEl.textContent = `${pct}%`;
      expBarEl.style.width = `${pct}%`;
    }
  }
  const wrongEl = document.getElementById("hud-wrong-count");
  if (wrongEl) {
    const dueWrongN = (typeof getDueWrongEntries === "function") ? getDueWrongEntries().length : (state.wrongBank || []).length;
    wrongEl.textContent = dueWrongN;
    wrongEl.classList.toggle("hidden", dueWrongN === 0);
  }
  const begBar = document.getElementById("beginner-guide-bar");
  if (begBar) {
    const showBeg = (state.clearedStages || []).length === 0 && !sessionStorage.getItem("hide_beg_guide");
    begBar.classList.toggle("hidden", !showBeg);
    const begAv = document.getElementById("beg-guide-avatar");
    const begWrap = document.getElementById("beg-guide-avatar-wrap");
    const _bHero = (state.cinnamonUnlocked || state.hero !== "cinnamon") && HEROES[state.hero] ? state.hero : "purin";
    if (begAv) {
      begAv.src = _bHero === "cinnamon" ? (ASSETS.avatarCinnamon || "./assets/cinnamon.webp") : (_bHero === "pochacco" ? (ASSETS.avatarPochacco || "./assets/pochacco.webp") : (ASSETS.avatarPurin || "./assets/purin.webp"));
      begAv.alt = _bHero === "cinnamon" ? "大耳狗" : (_bHero === "pochacco" ? "帕恰狗" : "布丁狗");
    }
    if (begWrap) {
      begWrap.className = "w-10 h-10 sm:w-11 sm:h-11 rounded-full shadow-2xs overflow-hidden flex items-center justify-center p-0.5 shrink-0 border-2 " +
        (_bHero === "cinnamon" ? "bg-indigo-50 border-indigo-300" : (_bHero === "pochacco" ? "bg-sky-50 border-sky-300" : "bg-amber-50 border-amber-300"));
    }
  }
  document.getElementById("hud-cleared").textContent = state.clearedStages.length;
  document.getElementById("hud-treasures").textContent = state.treasures.length;
  const htTot = document.getElementById("hud-treasures-total");
  if (htTot) htTot.textContent = TREASURES.length;
  const haEl = document.getElementById("hud-ach");
  const haTot = document.getElementById("hud-ach-total");
  if (haEl) haEl.textContent = (state.claimedAchievements || []).length;
  if (haTot && typeof ACHIEVEMENTS !== "undefined") haTot.textContent = ACHIEVEMENTS.length;

  const hasCinn = !!(state && state.cinnamonUnlocked);
  if (!hasCinn && state.hero === "cinnamon") state.hero = "purin";
  const activeId = HEROES[state.hero] ? state.hero : "purin";
  const h = HEROES[activeId];
  const others = (hasCinn ? ["purin", "pochacco", "cinnamon"] : ["purin", "pochacco"]).filter(id => id !== activeId);
  const partnerId = others[0] || "pochacco";
  const partner2Id = others[1] || null;

  const leadStage = document.getElementById("home-lead-stage");
  const partStage = document.getElementById("home-partner-stage");
  const part2Stage = document.getElementById("home-partner2-stage");
  const renderStageHero = (hid, mode) => {
    const inner = renderHeroLayersHtml(hid, null, { mode });
    if (hid === "cinnamon") {
      const isLead = mode === "lead";
      const tf = isLead ? "translateY(-11%) scale(1.04)" : "translateY(-22%) scale(0.95)";
      const shStyle = isLead ? "bottom:-2px;width:44%;opacity:0.62;" : "bottom:-2px;width:40%;opacity:0.55;";
      return `<div class="hero-ground-shadow" style="${shStyle}"></div><div class="relative w-full h-full" style="transform:${tf};transform-origin:center bottom;">${inner}</div>`;
    }
    return `<div class="hero-ground-shadow"></div>` + inner;
  };
  const stgCur = (typeof getActiveHomeStageObj === "function") ? getActiveHomeStageObj() : { leadBottom: 25, partnerBottom: 32 };
  const leadB = stgCur.leadBottom || 25;
  const partB = stgCur.partnerBottom || 32;
  const isCinnLead = activeId === "cinnamon";
  if (leadStage) {
    leadStage.style.bottom = `${leadB}%`;
    leadStage.style.left = partner2Id ? "33.75%" : "29%";
    leadStage.innerHTML = renderStageHero(activeId, "lead");
  }
  if (partStage) {
    partStage.style.bottom = `${partB}%`;
    partStage.style.left = partner2Id ? (isCinnLead ? "66.5%" : "64.5%") : "62%";
    partStage.innerHTML = renderStageHero(partnerId, "partner");
  }
  if (part2Stage) {
    if (partner2Id) {
      part2Stage.classList.remove("hidden");
      part2Stage.style.bottom = `${partB}%`;
      part2Stage.style.left = isCinnLead ? "11.5%" : "13.5%";
      part2Stage.innerHTML = renderStageHero(partner2Id, "partner");
    } else {
      part2Stage.classList.add("hidden");
      part2Stage.innerHTML = "";
    }
  }
  document.getElementById("active-hero-name").textContent = h.name;
  document.getElementById("active-hero-perk").textContent = h.perk;
  document.getElementById("map-hero-img").src = h.img;

  const bondInfo = getBondInfo(state.bondExp || 0);
  const bondLv = bondInfo.lv;
  if (typeof state.lastSeenBondTitle === "string" && state.lastSeenBondTitle && state.lastSeenBondTitle !== bondInfo.title && bondLv > 1) {
    state.pendingBondBubble = `🎉 我們的星光友誼升級成「${bondInfo.title}」囉！`;
  }
  state.lastSeenBondTitle = bondInfo.title;
  if (bondInfo.overflowCount > (state.bondOverflowClaimed || 0)) {
    const diffGifts = bondInfo.overflowCount - (state.bondOverflowClaimed || 0);
    state.bondOverflowClaimed = bondInfo.overflowCount;
    const giftStars = diffGifts * BOND_OVERFLOW_STAR_GIFT;
    state.stars = (state.stars || 0) + giftStars;
    state.pendingBondBubble = `🎁 星光友誼滿級送禮啦！送你 +${giftStars} ⭐，謝謝一直陪我們冒險！`;
  }
  const newlySync = syncAchievements();
  const unclaimedCnt = getUnclaimedAchievements().length;
  const achBadge = document.getElementById("hud-ach-badge");
  if (achBadge) {
    if (unclaimedCnt > 0) { achBadge.textContent = unclaimedCnt; achBadge.classList.remove("hidden"); }
    else achBadge.classList.add("hidden");
  }
  const haDot = document.getElementById("hud-ach-dot");
  const haPill = document.getElementById("hud-stat-ach");
  if (haDot) haDot.classList.toggle("hidden", unclaimedCnt === 0);
  if (haPill) {
    haPill.className = unclaimedCnt > 0
      ? "sanrio-btn relative py-1 px-1.5 rounded-xl bg-[#FFF6DC] hover:bg-amber-100 border-2 border-[#DFAC5B] text-[#6B4208] text-center whitespace-nowrap shadow-2xs"
      : "sanrio-btn relative py-1 px-1.5 rounded-xl bg-[#FFFDF9] hover:bg-emerald-50/80 border border-[#C7E2D4] text-[#194A35] text-center whitespace-nowrap";
  }
  const bondEl = document.getElementById("active-hero-bond");
  if (bondEl) {
    const ultReqTxt = activeId === "cinnamon" ? "4 連擊三星合體大招！" : (hasCinn ? "5 連擊三星合體大招" : "5 連擊雙星合體大招");
    const bPerk = bondInfo.ultBonus > 0 ? `大招+${bondInfo.ultBonus}${bondInfo.starPct > 0 ? `・星+${bondInfo.starPct}%` : ""}` : ultReqTxt;
    const bProg = bondInfo.nextReq ? `${bondInfo.pts}/${bondInfo.nextReq}` : `滿級・再${bondInfo.toNextGift}點送禮`;
    bondEl.innerHTML = renderWatercolorTextHtml(`💗 星光友誼 ${bondLv} 級・${bondInfo.title}`, "w-[18px] h-[18px] inline-block object-contain align-[-3px] mr-0.5 shrink-0");
  }
  const btnPurin = document.getElementById("select-purin");
  const btnPochacco = document.getElementById("select-pochacco");
  const btnCinn = document.getElementById("select-cinnamon");
  const btnAuto = document.getElementById("btn-toggle-autocaptain");
  const btnReplay = document.getElementById("btn-replay-cinnamon-cg");

  if (btnPurin) {
    btnPurin.innerHTML = `<img src="${ASSETS.avatarPurin}" alt="" class="w-5 h-5 rounded-full object-cover shrink-0" /><span>布丁狗</span>`;
    btnPurin.className = "sanrio-btn inline-flex items-center gap-1 px-2.5 py-1 rounded-full border-2 text-xs sm:text-sm font-black whitespace-nowrap " + (activeId === "purin" ? "bg-[#FDE68A] border-[#D9A73B] text-[#6B4208] shadow-sm" : "bg-[#FFFDF9] border-[#E8D5B0] text-[#7A541C]");
  }
  if (btnPochacco) {
    btnPochacco.innerHTML = `<img src="${ASSETS.avatarPochacco}" alt="" class="w-5 h-5 rounded-full object-cover shrink-0" /><span>帕恰狗</span>`;
    btnPochacco.className = "sanrio-btn inline-flex items-center gap-1 px-2.5 py-1 rounded-full border-2 text-xs sm:text-sm font-black whitespace-nowrap " + (activeId === "pochacco" ? "bg-[#CFEBF9] border-[#5AA8D6] text-[#184E6E] shadow-sm" : "bg-[#FFFDF9] border-[#C5DFEE] text-[#28587A]");
  }
  if (btnCinn) {
    if (hasCinn) {
      btnCinn.innerHTML = `<img src="${ASSETS.avatarCinnamon}" alt="" class="w-5 h-5 rounded-full object-cover shrink-0" /><span>大耳狗</span>`;
      btnCinn.className = "sanrio-btn inline-flex items-center gap-1 px-2.5 py-1 rounded-full border-2 text-xs sm:text-sm font-black whitespace-nowrap " + (activeId === "cinnamon" ? "bg-[#D4F0F7] border-[#5BB2C8] text-[#174E5E] shadow-sm" : "bg-[#FFFDF9] border-[#C3E2EB] text-[#255C6C]");
    } else {
      const isReadyToAwaken = (typeof getCinnamonUnlockProgress === "function") && getCinnamonUnlockProgress().qualified;
      if (isReadyToAwaken) {
        btnCinn.innerHTML = renderWatercolorTextHtml("✨ ☁️ ？？？(點我!)", "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0");
        btnCinn.className = "sanrio-btn cinn-ready-glow px-3 py-1.5 rounded-full border-2 text-xs sm:text-sm font-black whitespace-nowrap bg-gradient-to-r from-sky-100 via-pink-100 to-amber-100 border-pink-400 text-pink-800";
      } else {
        btnCinn.innerHTML = renderWatercolorTextHtml("☁️ ？？？", "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0");
        btnCinn.className = "sanrio-btn px-3 py-1.5 rounded-full border-2 border-dashed text-xs sm:text-sm font-black whitespace-nowrap bg-stone-100 border-stone-300 text-stone-500 hover:bg-sky-50";
      }
    }
  }
  if (btnAuto) {
    const autoOn = !!state.autoCaptain;
    btnAuto.innerHTML = renderWatercolorTextHtml(autoOn ? "⚡ 最佳隊長：ON" : "⚡ 最佳隊長：OFF", "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0");
    btnAuto.className = "sanrio-btn px-2.5 py-0.5 rounded-full border text-xs font-black " + (autoOn ? "bg-[#FDE8F0] text-[#88204E] border-[#E38EAE] shadow-2xs" : "bg-[#FFFDF9] border-[#E6C7D4] text-[#6E344C]");
  }
  if (btnReplay) btnReplay.classList.toggle("hidden", !(hasCinn && activeId === "cinnamon"));
  const appTitleEl = document.getElementById("main-app-title");
  if (appTitleEl) appTitleEl.textContent = hasCinn ? "布丁狗＆小夥伴的知識大冒險" : "布丁狗＆帕恰狗的知識大冒險";
  const stgBgEl = document.getElementById("home-hero-stage-bg");
  const hRowEl = document.getElementById("home-heroes-row");
  if (stgBgEl && typeof getActiveHomeStageObj === "function") {
    const stgObj = getActiveHomeStageObj();
    stgBgEl.style.backgroundImage = `url('${stgObj.img}')`;
    
  }
  const miniRow = document.getElementById("home-mini-pets-row");
  if (miniRow && typeof getActivePetBonuses === "function") {
    const activeP = (getActivePetBonuses().activePets || []).slice(0, 3);
    if (activeP.length === 0) {
      miniRow.innerHTML = "";
    } else {
      miniRow.innerHTML = activeP.map((p, pi) => {
        const pName = (typeof getMiniPetDisplayName === "function") ? getMiniPetDisplayName(p) : p.name;
        return `
        <button type="button" data-home-pet-id="${p.id}" class="home-mini-pet-btn pointer-events-auto relative w-10 h-10 sm:w-12 sm:h-12 transition-transform active:scale-90 anim-hero-idle" style="animation-delay:${pi * 0.45}s;" title="點擊聽 ${pName} 加油！">
          <img referrerpolicy="no-referrer" src="${p.img}" alt="${pName}" class="w-full h-full object-contain sprite-cutout" />
        </button>
      `;
      }).join("");
      miniRow.querySelectorAll(".home-mini-pet-btn").forEach(pb => {
        pb.addEventListener("click", (e) => {
          e.stopPropagation();
          SFX.click();
          const pet = MINI_PETS.find(x => x.id === pb.dataset.homePetId);
          if (!pet) return;
          const lv = (state.ownedMiniPets && state.ownedMiniPets[pet.id]) || 1;
          const line = lv >= 5 ? (pet.maxQuote || pet.quote) : pet.quote;
          const bub = document.getElementById("home-pet-bubble");
          if (bub) {
            bub.textContent = `${pet.icon} ${line}`;
            bub.classList.remove("hidden");
            clearTimeout(window._homePetBubTmr);
            window._homePetBubTmr = setTimeout(() => bub.classList.add("hidden"), 2800);
          }
        });
      });
    }
  }
  if (typeof buildTodayDailyQuests === "function") {
    ensureDaily();
    const dqList = buildTodayDailyQuests();
    const dObj = state.daily || {};
    const wObj = state.weekly || {};
    const dClaimed = Array.isArray(dObj.claimedTasks) ? dObj.claimedTasks : [];
    const dChests = Array.isArray(dObj.claimedChests) ? dObj.claimedChests : [];
    const wClaimed = Array.isArray(wObj.claimed) ? wObj.claimed : [];
    const dqDone = dqList.filter(t => t.cur >= t.goal || dClaimed.includes(t.id)).length;
    const dqTaskReady = dqList.filter(t => t.cur >= t.goal && !dClaimed.includes(t.id)).length;
    const dqScore = dqDone * 25;
    const dqChestReady = [50, 75, 100].filter(sc => dqScore >= sc && !dChests.includes(sc)).length;
    const wkList = (typeof buildWeeklyQuests === "function") ? buildWeeklyQuests().quests : [];
    const dqWeekReady = wkList.filter(wq => wq.cur >= wq.goal && !wClaimed.includes(wq.id)).length;
    const dqReady = dqTaskReady + dqChestReady + dqWeekReady;
    const dqBtn = document.getElementById("btn-home-daily-quests");
    const dqSub = document.getElementById("home-daily-sub");
    const dqDot = document.getElementById("home-daily-dot");
    const dqCta = document.getElementById("home-daily-cta");
    if (dqSub) dqSub.textContent = dqReady > 0 ? `${dqReady} 項獎勵可領！` : (dqDone >= dqList.length ? "今日全部完成 ✓" : `今日進度 ${dqDone}/${dqList.length}`);
    if (dqDot) {
      dqDot.classList.toggle("hidden", dqReady <= 0);
      dqDot.textContent = String(dqReady);
    }
    if (dqBtn) {
      dqBtn.classList.toggle("border-[#E49BB2]", dqReady > 0);
      dqBtn.classList.toggle("bg-[#FFF5F8]", dqReady > 0);
      dqBtn.classList.toggle("border-[#C7E2D4]", dqReady <= 0);
      dqBtn.classList.toggle("bg-[#FFFDF9]", dqReady <= 0);
    }
    const wishDot = document.getElementById("home-wish-gift-dot");
    if (wishDot) {
      const wObj = state && state.cottageSouvenirWish;
      const hasGift = !!(wObj && wObj.date === getTodayStr() && wObj.fulfilled && !wObj.claimed);
      const unreadMail = (typeof getUnreadMailboxCount === "function") ? getUnreadMailboxCount() : 0;
      const showDot = hasGift || unreadMail > 0;
      wishDot.classList.toggle("hidden", !showDot);
      if (showDot) {
        const iconFile = hasGift ? "icon_mono_gift.webp" : "icon_ui_mailbox.webp";
        const iconAlt = hasGift ? "心願禮物" : "未讀信件";
        wishDot.innerHTML = `<img src="./assets/images/icons/${iconFile}" alt="${iconAlt}" class="w-6 h-6 object-contain drop-shadow-xs" />`;
      } else {
        wishDot.innerHTML = "";
      }
    }
    if (dqCta) {
      dqCta.textContent = dqReady > 0 ? "領獎 ➜" : "驚喜 ➜";
      dqCta.className = "hidden";
    }
  }
}

// ====== ☁️ HIDDEN EASTER EGG: 3-TRACK BOSS-TIER UNLOCK + 16:9 STORYBOOK CUTSCENE ======
function getCinnamonUnlockProgress() {
  const allCleared = new Set(state.clearedStages || []);
  if (state.gradeData && typeof state.gradeData === "object") {
    Object.values(state.gradeData).forEach(b => {
      if (b && Array.isArray(b.clearedStages)) b.clearedStages.forEach(id => allCleared.add(id));
    });
  }
  const beatAnyBoss9 = Array.from(allCleared).some(id => /(M9|S9|N9|H9|E9)$/.test(String(id)));
  const curClearedCnt = (state.clearedStages || []).length;
  const bestTower = state.bestTowerFloor || 0;
  const qualified = beatAnyBoss9 || curClearedCnt >= 20 || bestTower >= 25;
  return { beatAnyBoss9, curClearedCnt, bestTower, qualified };
}

function openMysteryHeroClueModal() {
  const prog = getCinnamonUnlockProgress();
  showModal("☁️ 來自雲端的神秘剪影", `
    <div class="text-center space-y-3 py-1">
      <div class="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-sky-100 via-white to-indigo-100 border-2 border-dashed border-sky-300 flex items-center justify-center text-5xl shadow-inner">☁️</div>
      <div class="text-base font-black text-sky-900">聽說雲端住著一位傳說中的神秘夥伴…</div>
      <p class="text-xs text-stone-600">達成以下 <b>任一項</b> 魔王級榮耀條件，神秘夥伴就會從彩虹雲端降臨加入小隊！</p>
      <div class="space-y-2 text-left text-xs font-black">
        <div class="p-2.5 rounded-2xl border-2 ${prog.beatAnyBoss9 ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : 'bg-white border-sky-200 text-stone-700'} flex items-center justify-between">
          <span>👑 單科霸主：擊敗任一學科「第 9 關大魔王」</span>
          <span class="shrink-0 ml-2">${prog.beatAnyBoss9 ? '✅ 已達成' : '未達成'}</span>
        </div>
        <div class="p-2.5 rounded-2xl border-2 ${prog.curClearedCnt >= 20 ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : 'bg-white border-sky-200 text-stone-700'} flex items-center justify-between">
          <span>🌈 五科全能：本年級累計通關達 20 關</span>
          <span class="shrink-0 ml-2">${prog.curClearedCnt} / 20</span>
        </div>
        <div class="p-2.5 rounded-2xl border-2 ${prog.bestTower >= 25 ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : 'bg-white border-sky-200 text-stone-700'} flex items-center justify-between">
          <span>🗼 衝塔達人：星光無限塔突破第 25 層</span>
          <span class="shrink-0 ml-2">${prog.bestTower} / 25</span>
        </div>
      </div>
      ${prog.qualified ? `<button id="btn-trigger-cinn-now" class="sanrio-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#D7EFFA] via-[#E5D4FF] to-[#FAD9E6] text-[#3B2667] border-2 border-[#9E8CE8] font-black text-sm shadow-2xs">✨ 條件已達成！立刻召喚雲端夥伴！</button>` : ""}
    </div>
  `);
  const trig = document.getElementById("btn-trigger-cinn-now");
  if (trig) trig.addEventListener("click", () => { SFX.win(); openCinnamonCutsceneModal(false); });
}

function openCinnamonCutsceneModal(isReplay = false) {
  if (typeof confetti === "function") confetti({ particleCount: 70, spread: 75, origin: { y: 0.45 } });
  SFX.win();
  const storySpeech = "哇！天空的雲朵亮起來了，傳說中的雲端天使降臨啦！大耳狗說：嗨！謝謝你們這麼努力闖關，我是大耳狗，以後英文和星光無限塔就交給我來幫大家加油吧！";
  showModal(isReplay ? "🎬 降臨紀念｜肉桂星劍士・大耳狗" : "✨ 隱藏彩蛋觸發！雲端新夥伴降臨！", `
    <div class="space-y-3 text-center">
      <div class="rounded-2xl overflow-hidden border-2 border-sky-300 shadow-md bg-sky-50">
        <img src="./assets/cinnamon_cutscene.webp" alt="大耳狗從彩虹雲端降臨" class="w-full h-auto block object-cover" />
      </div>
      <div class="space-y-1.5 text-left text-xs sm:text-sm bg-gradient-to-br from-sky-50 via-white to-pink-50 border-2 border-pink-200 rounded-2xl p-3">
        <div class="flex justify-end">
          <button id="btn-cg-speak" class="sanrio-btn px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-black">🔊 聽故事配音</button>
        </div>
        <div><strong class="text-amber-800">🍮 布丁狗：</strong>「哇！彩虹天空亮起來了，那是誰從雲端飛下來呀？」</div>
        <div><strong class="text-sky-800">🐾 帕恰狗：</strong>「是傳說中守護星光雲海的新夥伴！」</div>
        <div><strong class="text-cyan-700">☁️ 大耳狗：</strong>「嗨～謝謝你們這麼努力冒險！我是<b>大耳狗</b>，以後<b>英文（傷害+20%）</b>、<b>無限塔＆重溫（傷害+10%）</b>還有<b>4連擊大招</b>就交給我吧！」</div>
      </div>
      <button id="btn-welcome-cinnamon" class="sanrio-btn w-full py-3 rounded-2xl bg-gradient-to-r from-[#C8F0FF] via-[#E5D4FF] to-[#FFD6EB] text-[#3B2667] border-2 border-[#9E8CE8] font-black text-sm sm:text-base shadow-sm">
        ${isReplay ? "☁️ 太可愛了！返回地圖" : "🤝 歡迎大耳狗加入三星冒險小隊！"}
      </button>
    </div>
  `, false, { lockClose: !isReplay });
  const spk = document.getElementById("btn-cg-speak");
  if (spk) spk.addEventListener("click", () => speakText(storySpeech));
  document.getElementById("btn-welcome-cinnamon").addEventListener("click", () => {
    SFX.win();
    if (!state.cinnamonUnlocked) {
      state.cinnamonUnlocked = true;
      state.hero = "cinnamon";
      saveState();
      renderHUD();
    }
    closeModal(true);
  });
}

function openCinnamonAwakenModal() {
  let taps = 0;
  const stages = [
    { sub: "☁️ 雲朵裡好像躲著誰……輕點雲朵呼喚他！（0 / 3）", icon: "☁️", cls: "from-sky-100 via-white to-pink-100 border-sky-300" },
    { sub: "✨ 「咦？好像聽到有人在叫我……」再點一下！（1 / 3）", icon: "☁️✨", cls: "from-sky-200 via-pink-100 to-amber-100 border-pink-400" },
    { sub: "🌈 「軟綿綿的長耳朵探出來囉！」最後一下！（2 / 3）", icon: "🌈☁️✨", cls: "from-amber-100 via-pink-200 to-sky-200 border-amber-400" }
  ];
  const renderAwaken = () => {
    const st = stages[Math.min(taps, 2)];
    const wcAw = (txt, cls) => (typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(txt, cls) : txt;
    showModal("✨ 天空的雲朵在發光！", `
      <div class="text-center space-y-4 py-2">
        <p class="text-sm sm:text-base font-black text-pink-800 leading-relaxed">${wcAw(st.sub, "w-5 h-5 inline-block object-contain align-[-3px] mr-0.5 shrink-0")}</p>
        <button id="btn-tap-mystery-cloud" type="button" class="sanrio-btn mx-auto w-44 h-44 rounded-full bg-gradient-to-br ${st.cls} border-4 shadow-xl flex flex-col items-center justify-center gap-2 cinn-ready-glow">
          <span class="flex items-center justify-center gap-1 leading-none select-none">${wcAw(st.icon, "w-11 h-11 inline-block object-contain")}</span>
          <span class="inline-flex items-center gap-0.5 text-xs font-black text-sky-900 bg-white/85 px-3 py-0.5 rounded-full">${wcAw(`👆 輕點呼喚 (${taps}/3)`, "w-3.5 h-3.5 inline-block object-contain align-[-2px] shrink-0")}</span>
        </button>
        <div class="text-xs font-bold text-stone-500">達成隱藏奇蹟條件囉！親手喚醒神祕夥伴吧！</div>
      </div>
    `, false, { lockClose: false });
    const cloudBtn = document.getElementById("btn-tap-mystery-cloud");
    if (cloudBtn) {
      cloudBtn.addEventListener("click", () => {
        taps += 1;
        if (taps < 3) {
          SFX.attack();
          renderAwaken();
        } else {
          SFX.win();
          if (typeof confetti === "function") confetti({ particleCount: 95, spread: 75, origin: { y: 0.55 } });
          openCinnamonCutsceneModal(false);
        }
      });
    }
  };
  renderAwaken();
}

function checkCinnamonUnlockEvent() {
  if (!state || state.cinnamonUnlocked) return false;
  if (getCinnamonUnlockProgress().qualified) {
    renderHUD();
    return true;
  }
  return false;
}

function applyAutoCaptainForContext(subject, mode = "stage") {
  if (!state || !state.autoCaptain) return;
  const hasCinn = !!state.cinnamonUnlocked;
  const baseHero = _autoCapPrevHero || state.hero;
  let target = baseHero;
  if (mode === "tower" || mode === "purify") {
    target = hasCinn ? "cinnamon" : "pochacco";
  } else if (subject === "國語" || subject === "社會") {
    target = "purin";
  } else if (subject === "數學" || subject === "自然") {
    target = "pochacco";
  } else if (subject === "英文") {
    target = hasCinn ? "cinnamon" : "pochacco";
  }
  if (target && HEROES[target] && state.hero !== target) {
    if (!_autoCapPrevHero) _autoCapPrevHero = state.hero;
    state.hero = target;
    renderHUD();
  }
}

function ensureDailyDoubleState() {
  const today = getTodayStr();
  if (!state.dailyDouble || typeof state.dailyDouble !== "object" || state.dailyDouble.date !== today) {
    state.dailyDouble = { date: today, claimed: [], pickedByGrade: {}, rerolledByGrade: {} };
  }
  if (!Array.isArray(state.dailyDouble.claimed)) state.dailyDouble.claimed = [];
  if (!state.dailyDouble.pickedByGrade || typeof state.dailyDouble.pickedByGrade !== "object") state.dailyDouble.pickedByGrade = {};
  if (!state.dailyDouble.rerolledByGrade || typeof state.dailyDouble.rerolledByGrade !== "object") state.dailyDouble.rerolledByGrade = {};
  return state.dailyDouble;
}

function computeSmartDailyBonusStages(salt = 0) {
  const unlocked = STAGES.filter(s => isStageUnlocked(s));
  const pool = unlocked.length >= 3 ? unlocked : STAGES;
  // Compute subject cleared counts to prefer under-played subjects
  const subjClearedCnt = {};
  ["國語", "數學", "自然", "社會", "英文"].forEach(sub => {
    subjClearedCnt[sub] = STAGES.filter(s => s.subject === sub && (state.clearedStages || []).includes(s.id)).length;
  });
  const rankedWeak = pool.map(s => {
    const m = getStageMasteryInfo(s.id);
    const starNum = Math.min(3, m.stars || 0);
    const ratio = m.total > 0 ? (m.count / m.total) : 0;
    const sc = subjClearedCnt[s.subject] || 0;
    // Lower score = higher priority (unmastered + low question ratio + less-played subject)
    const priority = (starNum < 3 ? 0 : 100) + starNum * 20 + ratio * 15 + sc * 1.5;
    return { s, starNum, priority };
  }).sort((a, b) => a.priority - b.priority);

  const picked = [];
  const usedSubjs = new Set();
  // Slots 1 & 2: prioritize 2 different subjects with < 3 stars or lowest progress
  const offsetStart = (salt % Math.max(1, Math.min(4, rankedWeak.length)));
  const rotated = [...rankedWeak.slice(offsetStart), ...rankedWeak.slice(0, offsetStart)];
  for (const item of rotated) {
    if (picked.length >= 2) break;
    if (!usedSubjs.has(item.s.subject)) {
      picked.push(item.s.id);
      usedSubjs.add(item.s.subject);
    }
  }
  // Slot 3: prefer an unlocked elite/hero stage from another subject, else next available
  const remaining = pool.filter(s => !picked.includes(s.id));
  const highPref = remaining.filter(s => (s.tier === "elite" || s.tier === "hero") && !usedSubjs.has(s.subject));
  const diffSubjPref = remaining.filter(s => !usedSubjs.has(s.subject));
  const slot3Pool = highPref.length ? highPref : (diffSubjPref.length ? diffSubjPref : remaining);
  if (slot3Pool.length > 0) {
    const idx3 = (salt + Math.floor(Math.random() * slot3Pool.length)) % slot3Pool.length;
    picked.push(slot3Pool[idx3].id);
  }
  while (picked.length < 3 && pool.length > picked.length) {
    const nxt = pool.find(s => !picked.includes(s.id));
    if (!nxt) break;
    picked.push(nxt.id);
  }
  return picked;
}

function hasSpunDailySlotToday() {
  const dd = ensureDailyDoubleState();
  const arr = dd.pickedByGrade[CLOUD_GRADE];
  return Array.isArray(arr) && arr.length > 0;
}

function getDailyBonusStages() {
  const dd = ensureDailyDoubleState();
  const arr = dd.pickedByGrade[CLOUD_GRADE];
  if (Array.isArray(arr) && arr.length > 0) return arr;
  return [];
}

function spinDailyBonusStages(isReroll = false) {
  const dd = ensureDailyDoubleState();
  const salt = isReroll ? (Math.floor(Math.random() * 50) + 1) : 0;
  const picked = computeSmartDailyBonusStages(salt);
  dd.pickedByGrade[CLOUD_GRADE] = picked;
  if (isReroll) dd.rerolledByGrade[CLOUD_GRADE] = true;
  saveState();
  return picked;
}

function isDailyDoubleClaimed(stageId) {
  const dd = ensureDailyDoubleState();
  const gKey = `${CLOUD_GRADE}_${stageId}`;
  return dd.claimed.includes(gKey);
}

function isDailyDoubleAvailable(stageId) {
  const dd = ensureDailyDoubleState();
  const prefix = `${CLOUD_GRADE}_`;
  const gradeClaimedCount = dd.claimed.filter(k => String(k).startsWith(prefix)).length;
  if (gradeClaimedCount >= 3) return false;
  return getDailyBonusStages().includes(stageId) && !isDailyDoubleClaimed(stageId);
}

function markDailyDoubleClaimed(stageId) {
  const dd = ensureDailyDoubleState();
  const gKey = `${CLOUD_GRADE}_${stageId}`;
  if (!dd.claimed.includes(gKey)) dd.claimed.push(gKey);
}

function getStageMasteryInfo(stageId) {
  const st = STAGES.find(s => s.id === stageId);
  const rawTotal = (st && Array.isArray(st.questions)) ? st.questions.length : 0;
  const rawBase = st ? (st.baseQuestionCount || rawTotal) : 0;
  const bankLoaded = rawBase > 0;
  const total = rawTotal > 0 ? rawTotal : 40;
  // 護欄 3：雲端外掛題只進題池不拉高原本拿星門檻；延遲載入題庫尚未就緒時以 40 題估算，避免 0 題誤判滿星
  const baseTotal = bankLoaded ? rawBase : 40;
  const arr = (state.stageMastery && state.stageMastery[stageId]) ? state.stageMastery[stageId] : [];
  const count = arr.length;
  const cleared = (state.clearedStages || []).includes(stageId);
  // 護欄 2：分齡 3 星封頂（G1-G2: 12/18，G3-G4: 15/24，G5-G6: 15/30）
  const gNum = Number(String(CLOUD_GRADE || "G4").replace(/\D/g, "")) || 4;
  const t2Cap = gNum <= 2 ? 12 : 15;
  const t3Cap = gNum <= 2 ? 18 : (gNum <= 4 ? 24 : 30);
  const t2 = Math.max(4, Math.min(t2Cap, Math.ceil(baseTotal * 0.5)));
  const t3 = Math.max(6, Math.min(t3Cap, Math.ceil(baseTotal * 0.85)));
  const hallOfFame = bankLoaded && baseTotal >= 50 && count >= 50;
  const rawStars = hallOfFame ? 4 : (count >= t3 ? 3 : (count >= t2 ? 2 : (cleared || count >= 6 ? 1 : 0)));
  // 護欄 1：最高星等永久鎖定，絕不因日後擴充題庫而掉星（未載入前不寫入，並自動校正先前因 0 題誤鎖的異常星等）
  if (!state.stageBestStars || typeof state.stageBestStars !== "object") state.stageBestStars = {};
  let prevBest = Number(state.stageBestStars[stageId] || 0);
  const isBugLocked3 = prevBest >= 3 && count < Math.min(12, t3);
  const isBugLocked2 = prevBest === 2 && count < Math.min(8, t2);
  if (isBugLocked3 || isBugLocked2) {
    prevBest = rawStars;
    if (bankLoaded) state.stageBestStars[stageId] = rawStars;
  }
  const stars = Math.max(rawStars, prevBest);
  if (bankLoaded && rawStars > prevBest) state.stageBestStars[stageId] = rawStars;
  return { count, total, stars, hallOfFame, t2, t3 };
}

function isStageUnlocked(st) {
  if (!st || st.tier === "normal") return true;
  const subjStages = STAGES.filter(s => s.subject === st.subject);
  const normalCleared = subjStages.filter(s => s.tier === "normal").every(s => state.clearedStages.includes(s.id));
  const eliteCleared = subjStages.filter(s => s.tier === "elite").every(s => state.clearedStages.includes(s.id));
  if (st.tier === "elite") {
    return normalCleared;
  }
  if (st.tier === "hero") {
    // Scheme A: Stage 7 (Sem-1 Cross-Unit Hero) unlocks immediately upon clearing Stage 1-3 (Sem-1 Finale Mini-Boss)!
    if (Number(st.stageNum) === 7) return normalCleared;
    // Stage 8 (Sem-2 Hero) & Stage 9 (Full-Year Boss) require clearing Stage 4-6 (Sem-2 Elite)
    return eliteCleared;
  }
  return true;
}

function getLockReason(st) {
  if (!st) return "";
  if (st.tier === "elite") return `先完成「${st.subject}科第一篇（1～3關）」就能出發探索第二篇囉！`;
  if (st.tier === "hero") {
    if (Number(st.stageNum) === 7) return `完成「${st.subject}科第 3 關守關小魔王」就能提前挑戰寒假擋路怪囉！`;
    return `先完成「${st.subject}科第二篇（4～6關）」就能解鎖這關囉！`;
  }
  return "";
}

let expandedSubject = null;

function switchWorld(w) {
  state.activeWorld = w;
  expandedSubject = null;
  saveState();
  renderMap();
}

let world3Subject = "國語";

function renderMap() {
  const w = state.activeWorld || 1;
  const t1 = document.getElementById("tab-world1");
  const t2 = document.getElementById("tab-world2");
  const t3 = document.getElementById("tab-world3");
  const mapImg = document.getElementById("map-bg-img");
  const subBar = document.getElementById("map-subtitle-bar");

  t1.className = "sanrio-btn py-2 px-2 rounded-2xl border-2 font-black text-[13px] sm:text-sm whitespace-nowrap " + (w === 1 ? "bg-gradient-to-r from-[#F9D7E3] to-[#F6C8D8] border-[#DF8EAA] text-[#6A1D3D] shadow-xs" : "bg-[#FFFDF9] border-[#E5C0CE] text-[#6E2846] hover:bg-pink-50/70");
  t2.className = "sanrio-btn py-2 px-2 rounded-2xl border-2 font-black text-[13px] sm:text-sm whitespace-nowrap " + (w === 2 ? "bg-gradient-to-r from-[#CEEBE4] to-[#BEE3DA] border-[#6EB5A5] text-[#14473E] shadow-xs" : "bg-[#FFFDF9] border-[#B2D6CC] text-[#194D42] hover:bg-teal-50/70");
  t3.className = "sanrio-btn py-2 px-2 rounded-2xl border-2 font-black text-[13px] sm:text-sm whitespace-nowrap " + (w === 3 ? "bg-gradient-to-r from-[#E1D1F7] to-[#D3BDF2] border-[#9672C9] text-[#381D61] shadow-xs" : "bg-[#FFFDF9] border-[#CBBCE6] text-[#3E2468] hover:bg-purple-50/70");

  const mapHdrTitle = document.getElementById("map-header-title");
  if (w === 1) {
    mapImg.src = ASSETS.map1;
    if (mapHdrTitle) mapHdrTitle.innerHTML = `<span class="inline-flex items-center gap-1 text-pink-700">${renderStickerIconHtml("🌸", "w-[18px] h-[18px] inline-block object-contain")}國語</span><span class="text-stone-400">・</span><span class="inline-flex items-center gap-1 text-sky-700">${renderStickerIconHtml("📐", "w-[18px] h-[18px] inline-block object-contain")}數學</span>`;
    subBar.innerHTML = "";
    subBar.classList.add("hidden");
  } else if (w === 2) {
    mapImg.src = ASSETS.map2;
    if (mapHdrTitle) mapHdrTitle.innerHTML = `<span class="inline-flex items-center gap-1 text-emerald-700">${renderStickerIconHtml("🌿", "w-4 h-4 inline-block object-contain")}自然</span><span class="text-stone-400">・</span><span class="inline-flex items-center gap-1 text-amber-700">${renderStickerIconHtml("⛵", "w-4 h-4 inline-block object-contain")}社會</span><span class="text-stone-400">・</span><span class="inline-flex items-center gap-1 text-purple-700">${renderStickerIconHtml("🪄", "w-4 h-4 inline-block object-contain")}英文</span>`;
    subBar.innerHTML = "";
    subBar.classList.add("hidden");
  } else {
    mapImg.src = ASSETS.map3;
    if (mapHdrTitle) mapHdrTitle.innerHTML = `<span class="inline-flex items-center gap-1 text-purple-800">${renderStickerIconHtml("🌈", "w-4 h-4 inline-block object-contain")}菁英・英雄・魔王</span>`;
    subBar.classList.remove("hidden");
    const w3Subjs = [
      ["國語", "🌸", "國", "bg-pink-100 text-pink-950 border-pink-400 shadow-xs", "bg-white text-pink-800 border-pink-200 hover:bg-pink-50"],
      ["數學", "📐", "數", "bg-sky-100 text-sky-950 border-sky-400 shadow-xs", "bg-white text-sky-800 border-sky-200 hover:bg-sky-50"],
      ["自然", "🌿", "自", "bg-emerald-100 text-emerald-950 border-emerald-400 shadow-xs", "bg-white text-emerald-800 border-emerald-200 hover:bg-emerald-50"],
      ["社會", "⛵", "社", "bg-amber-100 text-amber-950 border-amber-400 shadow-xs", "bg-white text-amber-900 border-amber-200 hover:bg-amber-50"],
      ["英文", "🪄", "英", "bg-purple-100 text-purple-950 border-purple-400 shadow-xs", "bg-white text-purple-800 border-purple-200 hover:bg-purple-50"]
    ];
    subBar.innerHTML = `
      <div class="w-full grid grid-cols-5 gap-1">
        ${w3Subjs.map(([s, ic, sh, actCls, idleCls]) => `
          <button data-w3-subj="${s}" class="w3-subj-btn sanrio-btn py-1 px-1 rounded-full text-xs font-black border-2 inline-flex items-center justify-center gap-0.5 whitespace-nowrap ${world3Subject === s ? actCls : idleCls}">${renderStickerIconHtml(ic, "w-4 h-4 inline-block object-contain")}${sh}</button>
        `).join("")}
      </div>
    `;
    subBar.querySelectorAll(".w3-subj-btn").forEach(b => {
      b.addEventListener("click", () => {
        SFX.click();
        world3Subject = b.dataset.w3Subj;
        renderMap();
      });
    });
  }

  const w3Ambient = document.getElementById("map-w3-ambient");
  if (w3Ambient) {
    if (w === 3) {
      const sparkTint = { "國語": "#f472b6", "數學": "#38bdf8", "自然": "#34d399", "社會": "#fbbf24", "英文": "#a78bfa" }[world3Subject] || "#c084fc";
      w3Ambient.classList.remove("hidden");
      w3Ambient.setAttribute("data-w3-subj", world3Subject);
      const pts = [[12, 18, 16, 0], [82, 16, 14, 0.7], [46, 12, 13, 1.3], [16, 82, 15, 0.4], [88, 76, 16, 1.1], [54, 66, 12, 1.8]];
      w3Ambient.innerHTML = pts.map(([lx, ty, sz, dl]) =>
        `<svg class="w3-sparkle" style="left:${lx}%;top:${ty}%;width:${sz}px;height:${sz}px;animation-delay:${dl}s;" viewBox="0 0 24 24" fill="${sparkTint}"><path d="M12 1L14.6 9.4L23 12L14.6 14.6L12 23L9.4 14.6L1 12L9.4 9.4Z"/></svg>`
      ).join("");
    } else {
      w3Ambient.classList.add("hidden");
      w3Ambient.removeAttribute("data-w3-subj");
      w3Ambient.innerHTML = "";
    }
  }

  const worldStages = w === 3
    ? STAGES.filter(st => st.world === 3 && st.subject === world3Subject)
    : STAGES.filter(st => st.world === w);
  const nodesLayer = document.getElementById("map-nodes-layer");
  const cardsGrid = document.getElementById("stage-cards-grid");
  nodesLayer.innerHTML = "";
  cardsGrid.innerHTML = "";

  // v6.32.0: 小夥伴今日想去探險柔光建議氣泡（優先挑選近 7 天較少玩且未滿 3★ 的已解鎖關卡，0 強制、不扣分）
  try {
    const unlockedHere = worldStages.filter(s => isStageUnlocked(s));
    if (unlockedHere.length > 0) {
      const recentLog = (state && state.recentSubjLog && typeof state.recentSubjLog === "object") ? state.recentSubjLog : {};
      const todayMs = Date.now();
      const subjRecentCnt = (subj) => {
        const arr = Array.isArray(recentLog[subj]) ? recentLog[subj] : [];
        return arr.filter(ts => (todayMs - Number(ts || 0)) <= 7 * 86400000).length;
      };
      const sortedRec = [...unlockedHere].sort((a, b) => {
        const ma = (getStageMasteryInfo(a.id).stars || 0) >= 3 ? 1 : 0;
        const mb = (getStageMasteryInfo(b.id).stars || 0) >= 3 ? 1 : 0;
        if (ma !== mb) return ma - mb;
        const ra = subjRecentCnt(a.subject);
        const rb = subjRecentCnt(b.subject);
        if (ra !== rb) return ra - rb;
        return (a.stageNum || 0) - (b.stageNum || 0);
      });
      const recSt = sortedRec[0];
      if (recSt) {
        const hId = (state && state.hero) || "purin";
        const capName = (hId === "cinnamon" && state && state.cinnamonUnlocked) ? "大耳狗" : (hId === "pochacco" ? "帕恰狗" : "布丁狗");
        const capImg = (hId === "cinnamon" && state && state.cinnamonUnlocked) ? ASSETS.avatarCinnamon : (hId === "pochacco" ? ASSETS.avatarPochacco : ASSETS.avatarPurin);
        const recBar = document.createElement("button");
        recBar.type = "button";
        recBar.id = "map-buddy-rec-bar";
        recBar.className = "col-span-full sanrio-btn w-full px-3 py-2 rounded-2xl bg-gradient-to-r from-[#FFF8EC] via-[#FFFDF9] to-[#FDF2F8] hover:from-[#FFF0D6] hover:to-[#FAD9E6] border-2 border-[#EEDAB8] flex items-center justify-between gap-2 text-left shadow-2xs";
        recBar.innerHTML = `
          <div class="flex items-center gap-2.5 min-w-0 flex-1">
            <img src="${capImg}" alt="${capName}" loading="lazy" decoding="async" class="w-9 h-9 rounded-full bg-white border-2 border-amber-200 object-contain p-0.5 shrink-0" />
            <div class="min-w-0 flex-1 space-y-0.5">
              <div class="text-[11px] sm:text-xs font-bold text-[#8A5A1A] leading-tight truncate">${renderWatercolorTextHtml(`✨ ${capName}今天想去探險`, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5 shrink-0")}</div>
              <div class="text-xs sm:text-sm font-black text-stone-800 leading-snug truncate">${recSt.subject}・${recSt.short}</div>
            </div>
          </div>
          <span class="shrink-0 px-2.5 py-1.5 rounded-xl bg-[#FAD9E6] hover:bg-[#F5C5D8] border-2 border-[#DF8EAA] text-[#6E1F3F] text-xs font-black whitespace-nowrap shadow-2xs">出發去看看</span>
        `;
        recBar.addEventListener("click", () => { SFX.click(); startStage(recSt.id); });
        cardsGrid.appendChild(recBar);
      }
    }
  } catch (_) {}

  // Clean non-overlapping display coordinates for World 1 (6 nodes) & World 3 (6 nodes per subject)
  const w1Coords = {
    M1: [16, 76], M2: [31, 48], M3: [35, 22],
    S1: [67, 77], S2: [85, 48], S3: [65, 23]
  };
  const w3SlotCoords = {
    4: [14, 66], 5: [21, 20], 6: [67, 17],
    7: [84, 52], 8: [60, 81], 9: [47, 45]
  };
  const w2Coords = {
    N1: [17, 77], N2: [24, 49], N3: [19, 21],
    H1: [48, 77], H2: [55, 50], H3: [51, 22],
    E1: [81, 78], E2: [87, 50], E3: [83, 22]
  };
  const getNodePos = (st) => {
    if (w === 1 && w1Coords[st.id]) return w1Coords[st.id];
    if (w === 2 && w2Coords[st.id]) return w2Coords[st.id];
    if (w === 3 && w3SlotCoords[st.stageNum]) return w3SlotCoords[st.stageNum];
    return [st.x, st.y];
  };

  if (worldStages.length > 0) {
    const targetHeroSt = worldStages.find(s => isStageUnlocked(s) && !state.clearedStages.includes(s.id)) || worldStages[worldStages.length - 1] || worldStages[0];
    const [hx, hy] = getNodePos(targetHeroSt);
    if (w === 3 && targetHeroSt.stageNum === 9) {
      moveMapHero(Math.max(8, hx - 7), Math.max(10, hy - 8));
    } else {
      moveMapHero(hx, hy);
    }
  }

  const subjectStyle = {
    "國語": { icon: "🌸", node: "bg-[#FAD9E6] border-[#DF8FA8] text-[#7A1F42]", card: "bg-pink-50 border-pink-200 hover:bg-pink-100", activeHeader: "bg-[#FAD9E6] text-[#7A1F42] border-[#E49BB2]", badge: "bg-pink-200 text-pink-800" },
    "數學": { icon: "💎", node: "bg-[#D7EFFA] border-[#6AB0DC] text-[#1A5478]", card: "bg-sky-50 border-sky-200 hover:bg-sky-100", activeHeader: "bg-[#D7EFFA] text-[#1A5478] border-[#7DBBE0]", badge: "bg-sky-200 text-sky-800" },
    "自然": { icon: "🌿", node: "bg-[#D6F3E6] border-[#63B591] text-[#16543E]", card: "bg-emerald-50 border-emerald-200 hover:bg-emerald-100", activeHeader: "bg-[#D6F3E6] text-[#16543E] border-[#79C7A6]", badge: "bg-emerald-200 text-emerald-800" },
    "社會": { icon: "⛵", node: "bg-[#FDECC8] border-[#DFA842] text-[#7A4A0A]", card: "bg-amber-50 border-amber-200 hover:bg-amber-100", activeHeader: "bg-[#FDECC8] text-[#7A4A0A] border-[#E5B85B]", badge: "bg-amber-200 text-amber-800" },
    "英文": { icon: "🪄", node: "bg-[#EAE0FA] border-[#A785DA] text-[#4C2A78]", card: "bg-purple-50 border-purple-200 hover:bg-purple-100", activeHeader: "bg-[#EAE0FA] text-[#4C2A78] border-[#B99BE2]", badge: "bg-purple-200 text-purple-800" }
  };

  const luckyIds = getDailyBonusStages();
  const ddState = ensureDailyDoubleState();
  const spunToday = hasSpunDailySlotToday();
  const rerolledToday = !!(ddState.rerolledByGrade && ddState.rerolledByGrade[CLOUD_GRADE]);
  const anyClaimedToday = luckyIds.some(lid => isDailyDoubleClaimed(lid));
  const spinBtn = document.getElementById("btn-spin-daily-slot");
  const luckyBtnWrap = document.getElementById("daily-lucky-buttons");

  const boardBadgeMap = {
    "國語": { pill: "bg-[#FCE4EC] text-[#8A224A] border border-[#F2B3C8]", card: "bg-pink-50/80 border-pink-200", icon: "🌸" },
    "數學": { pill: "bg-[#DFF2FC] text-[#174F73] border border-[#9FD0EC]", card: "bg-sky-50/80 border-sky-200", icon: "📐" },
    "自然": { pill: "bg-[#D9F3E6] text-[#1A593F] border border-[#96D4B7]", card: "bg-emerald-50/80 border-emerald-200", icon: "🌱" },
    "社會": { pill: "bg-[#FEF0D0] text-[#7A4A0A] border border-[#EBC67A]", card: "bg-amber-50/80 border-amber-200", icon: "⛵" },
    "英文": { pill: "bg-[#ECE2FC] text-[#4C2882] border border-[#C6B0EE]", card: "bg-purple-50/80 border-purple-200", icon: "🪄" }
  };

  if (spinBtn) {
    if (!spunToday) {
      spinBtn.disabled = false;
      spinBtn.innerHTML = "";
      spinBtn.className = "hidden";
    } else if (!rerolledToday && !anyClaimedToday) {
      spinBtn.disabled = false;
      spinBtn.innerHTML = renderWatercolorTextHtml("🔄 換一組 (剩1次)", "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0");
      spinBtn.className = "sanrio-btn px-2.5 py-0.5 rounded-full bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 text-xs font-black whitespace-nowrap";
    } else {
      spinBtn.disabled = true;
      spinBtn.innerHTML = renderWatercolorTextHtml("⭐ 星星＆經驗雙倍", "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0");
      spinBtn.className = "px-2.5 py-0.5 rounded-full bg-white border border-pink-200 text-pink-700 text-xs font-black whitespace-nowrap";
    }
  }

  if (luckyBtnWrap) {
    const triggerBoardPick = (isReroll) => {
      SFX.win();
      spinDailyBonusStages(isReroll);
      if (typeof confetti === "function") confetti({ particleCount: 30, spread: 55, origin: { y: 0.65 } });
      renderMap();
    };
    if (spinBtn) spinBtn.onclick = () => triggerBoardPick(spunToday);

    luckyBtnWrap.innerHTML = "";
    if (!spunToday) {
      const promptBtn = document.createElement("button");
      promptBtn.type = "button";
      promptBtn.className = "sanrio-btn w-full p-3.5 rounded-2xl bg-white/95 hover:bg-amber-50/80 border-2 border-dashed border-pink-300 flex flex-col gap-2.5 text-left shadow-2xs";
      promptBtn.innerHTML = `
        <div class="flex items-center gap-3 min-w-0 w-full">
          <div class="flex -space-x-2 shrink-0">
            <img src="./assets/purin.webp" alt="布丁狗" class="w-10 h-10 rounded-full bg-amber-100 border-2 border-white object-contain p-0.5 shadow-2xs" />
            <img src="./assets/pochacco.webp" alt="帕恰狗" class="w-10 h-10 rounded-full bg-sky-100 border-2 border-white object-contain p-0.5 shadow-2xs" />
          </div>
          <div class="min-w-0 flex-1">
            <div class="text-sm sm:text-base font-black text-pink-800 leading-snug">今天想跟小夥伴去哪 3 關？</div>
            <div class="text-xs font-bold text-stone-500 mt-0.5">每天精選 3 關，過關星星＆經驗通通 2 倍！</div>
          </div>
        </div>
        <span class="w-full py-2 px-4 rounded-xl bg-gradient-to-r from-[#FCE1EC] via-[#FFEBD6] to-[#FDECC8] border-2 border-[#E8A9C0] text-[#7A2346] text-xs sm:text-sm font-black shadow-2xs text-center inline-flex items-center justify-center gap-1">${renderWatercolorTextHtml("✨ 揭曉今日 3 關", "w-4 h-4 inline-block object-contain shrink-0")}</span>
      `;
      promptBtn.addEventListener("click", () => triggerBoardPick(false));
      luckyBtnWrap.appendChild(promptBtn);
    } else {
      const hasCinn = !!(state && state.cinnamonUnlocked);
      const companions = [
        { img: "./assets/purin.webp", name: "布丁狗推薦", bg: "bg-amber-100 border-amber-300" },
        { img: "./assets/pochacco.webp", name: "帕恰狗推薦", bg: "bg-sky-100 border-sky-300" },
        hasCinn
          ? { img: "./assets/cinnamon.webp", name: "大耳狗推薦", bg: "bg-indigo-100 border-indigo-300" }
          : { img: "./assets/purin.webp", name: "幸運加碼推薦", bg: "bg-pink-100 border-pink-300" }
      ];
      luckyIds.forEach((lid, i) => {
        const st = STAGES.find(s => s.id === lid);
        if (!st) return;
        const sc = boardBadgeMap[st.subject] || boardBadgeMap["國語"];
        const comp = companions[i % companions.length];
        const claimed2x = isDailyDoubleClaimed(st.id);
        const m = getStageMasteryInfo(st.id);
        const sCnt = Math.min(3, m.stars || 0);
        const tierLbl = (st.isFinalBoss || Number(st.stageNum) === 9) ? "魔王" : (Number(st.stageNum) >= 7 ? "英雄" : (Number(st.stageNum) >= 4 ? "菁英" : "普通"));
        const starHint = claimed2x ? "今日雙倍已領取" : (sCnt === 0 ? "還沒拿星・快衝!" : (sCnt < 3 ? `目前 ${sCnt}/3★・還差 ${3 - sCnt} 星` : "已滿星・可刷雙倍"));
        const row = document.createElement("button");
        row.type = "button";
        row.className = `sanrio-btn w-full p-2 rounded-2xl border-2 flex items-center justify-between gap-2 text-left transition-all ${claimed2x ? "bg-emerald-50/80 border-emerald-200 opacity-85" : `${sc.card} bg-white/90 shadow-2xs`}`;
        row.innerHTML = `
          <div class="flex items-center gap-2 min-w-0 flex-1">
            <img src="${comp.img}" alt="${comp.name}" class="w-10 h-10 rounded-full ${comp.bg} border-2 object-contain p-0.5 shrink-0" />
            <div class="min-w-0 flex-1 space-y-0.5">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="px-2 py-0.5 rounded-full text-xs font-black inline-flex items-center gap-0.5 ${claimed2x ? "bg-[#D9F3E6] text-[#1A593F] border border-[#96D4B7]" : sc.pill}">${renderStickerIconHtml(sc.icon, "w-3.5 h-3.5 inline-block object-contain shrink-0")}<span>${st.subject}・${tierLbl}</span></span>
                <span class="text-xs font-bold text-stone-500">${comp.name}</span>
              </div>
              <div class="text-xs sm:text-sm font-black text-stone-800 leading-snug break-words">${st.name}</div>
              <div class="text-xs font-bold ${claimed2x ? "text-emerald-700" : "text-amber-700"}">${starHint}</div>
            </div>
          </div>
          <span class="shrink-0 px-2.5 py-1.5 rounded-xl text-xs font-black whitespace-nowrap inline-flex items-center gap-0.5 ${claimed2x ? "bg-[#D9F3E6] text-[#1A593F] border border-[#96D4B7]" : "bg-gradient-to-r from-[#FFF0C8] to-[#FAD9E6] border-2 border-[#E6B09A] text-[#6E2822] shadow-2xs"}">
            ${claimed2x ? renderWatercolorTextHtml("✅ 已領雙倍", "w-3.5 h-3.5 inline-block object-contain shrink-0") : renderWatercolorTextHtml("⭐ 雙倍出發", "w-3.5 h-3.5 inline-block object-contain shrink-0")}
          </span>
        `;
        row.addEventListener("click", () => {
          SFX.click();
          if (!isStageUnlocked(st)) {
            showModal("🔒 關卡尚未解鎖", `<div class="text-center py-4 space-y-2"><img src="${ASSETS.iconModalLock}" alt="" class="w-16 h-16 mx-auto object-contain sprite-cutout" /><div class="text-sm font-black text-stone-700">請先過關前一關，就能挑戰「${st.name}」並領雙倍獎勵！</div></div>`);
          } else {
            startStage(st.id);
          }
        });
        luckyBtnWrap.appendChild(row);
      });
    }
  }

  worldStages.forEach((st) => {
    const cleared = state.clearedStages.includes(st.id);
    const unlocked = isStageUnlocked(st);
    const isLucky = isDailyDoubleAvailable(st.id);
    const mastery = getStageMasteryInfo(st.id);
    const stStyle = subjectStyle[st.subject] || subjectStyle["國語"];
    const isW3Boss = (w === 3 && st.stageNum === 9);
    const isW3Hero = (w === 3 && (st.stageNum === 7 || st.stageNum === 8));
    const isW3Elite = (w === 3 && st.stageNum >= 4 && st.stageNum <= 6);
    const bgCol = cleared
      ? "bg-[#D4F0E2] border-[#5FA886] text-[#145339] ring-2 ring-white/95"
      : (!unlocked
          ? "bg-[#E6E1DC] border-[#B2AAA3] text-[#5C544E] ring-2 ring-white/90"
          : (isW3Hero ? "bg-[#FDECC8] border-[#DFA842] text-[#7A4A0A] ring-2 ring-white/95" : (isW3Elite ? "bg-[#D7EFFA] border-[#6AB0DC] text-[#1A5478] ring-2 ring-white/95" : `${stStyle.node} ring-2 ring-white/95`)));

    const [nx, ny] = getNodePos(st);
    const node = document.createElement("button");
    node.className = `map-node flex flex-col items-center group ${(unlocked && (!cleared || isLucky)) ? "node-pulse" : ""}`;
    node.style.left = nx + "%";
    node.style.top = ny + "%";
    if (isW3Boss) {
      node.style.zIndex = "25";
      node.innerHTML = `
        <div class="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full p-1 bg-gradient-to-br ${unlocked ? "from-amber-300 via-pink-400 to-[#FAD9E6] w3-node-glow-9" : "from-stone-300 to-purple-300 opacity-80"} border-2 border-white flex items-center justify-center">
          <div class="w-full h-full rounded-full bg-white/95 flex items-center justify-center overflow-hidden p-0.5">
            <img referrerpolicy="no-referrer" src="${ASSETS.dragon}" alt="彩虹大魔王" class="w-full h-full object-contain ${unlocked ? "" : "grayscale opacity-65"}" />
          </div>
          ${cleared ? `<span class="absolute -top-1.5 -right-1 w-5 h-5 rounded-full bg-amber-100 border-2 border-white flex items-center justify-center shadow">${renderStickerIconHtml("👑", "w-3.5 h-3.5 object-contain")}</span>` : (!unlocked ? `<span class="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-stone-200 border-2 border-white flex items-center justify-center shadow">${renderStickerIconHtml("🔒", "w-3.5 h-3.5 object-contain")}</span>` : "")}
          ${isLucky ? `<span class="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 bg-[#FFE2E8] border border-[#E7899C] text-[#8E223A] text-[8px] sm:text-[9px] font-black px-1.5 py-[1px] rounded-full shadow-xs inline-flex items-center gap-0.5 whitespace-nowrap">${renderStickerIconHtml("🔥", "w-2.5 h-2.5 object-contain")}雙倍</span>` : ""}
        </div>
        <span class="mt-0.5 px-2.5 py-0.5 rounded-full font-black text-[10px] sm:text-xs whitespace-nowrap shadow-md border inline-flex items-center gap-1 ${unlocked ? "bg-gradient-to-r from-[#EAE0FA] to-[#F5C5D9] text-[#4C2A78] border-amber-200" : "bg-stone-600/90 text-stone-100 border-stone-300"}">
          ${renderStickerIconHtml("👑", "w-3.5 h-3.5 object-contain shrink-0")}<span>${st.subject}魔王</span>${mastery.stars > 0 ? `<span class="inline-flex items-center gap-0.5 ml-0.5">${Array(Math.min(3, mastery.stars)).fill(renderStickerIconHtml("⭐", "w-3 h-3 object-contain")).join("")}</span>` : ""}
        </span>
      `;
    } else {
      const sCnt = Math.min(3, mastery.stars || 0);
      const starPillHtml = sCnt > 0
        ? `<span class="px-1.5 py-[1px] rounded-full border border-[#E5B869] text-[#9A5B06] text-[9px] sm:text-[10px] font-black leading-tight whitespace-nowrap shadow-xs tracking-tight" style="background:rgba(255,245,220,0.95);">${"★".repeat(sCnt)}${"☆".repeat(3 - sCnt)}</span>`
        : "";
      const luckyPillHtml = isLucky
        ? `<span class="px-1.5 py-[1px] rounded-full border border-[#E7899C] text-[#8E223A] text-[8px] sm:text-[9px] font-black leading-tight whitespace-nowrap shadow-xs inline-flex items-center gap-0.5" style="background:rgba(255,226,232,0.95);">${renderStickerIconHtml("🔥", "w-2.5 h-2.5 object-contain")}雙倍</span>`
        : "";
      const topBadgesHtml = (starPillHtml || luckyPillHtml)
        ? `<div class="absolute -top-3.5 left-1/2 -translate-x-1/2 z-20 flex items-center justify-center gap-0.5 whitespace-nowrap">${starPillHtml}${luckyPillHtml}</div>`
        : "";
      const _nodeCrown = renderStickerIconHtml("👑", "w-5 h-5 sm:w-6 sm:h-6 object-contain drop-shadow-xs");
      const _nodeLock = renderStickerIconHtml("🔒", "w-5 h-5 sm:w-6 sm:h-6 object-contain drop-shadow-xs");
      node.innerHTML = `
        <div class="relative w-9 h-9 sm:w-11 sm:h-11 rounded-full ${bgCol} ${(w === 3 && unlocked && st.stageNum === 7) ? "w3-node-glow-7" : ((w === 3 && unlocked && st.stageNum === 8) ? "w3-node-glow-8" : "")} border-2 sm:border-3 shadow-md flex items-center justify-center font-black text-xs sm:text-sm">
          ${cleared ? (mastery.stars >= 3 ? _nodeCrown : "✓") : (!unlocked ? _nodeLock : (isW3Hero ? _nodeCrown : (isW3Elite ? st.stageNum : (st.isBoss ? _nodeCrown : st.stageNum || st.id))))}
          ${topBadgesHtml}
        </div>
        <span class="map-node-label mt-0.5 px-2 py-0.5 rounded-full font-black whitespace-nowrap">
          ${st.short}
        </span>
      `;
    }
    node.addEventListener("click", () => {
      SFX.click();
      if (!unlocked) {
        showModal("🔒 關卡尚未解鎖", `<div class="text-center py-4 space-y-3"><img src="${ASSETS.iconModalShield}" alt="" class="w-16 h-16 mx-auto object-contain sprite-cutout" /><p class="text-sm font-bold text-stone-700">${getLockReason(st)}</p></div>`);
        return;
      }
      if (isW3Boss) moveMapHero(Math.max(8, nx - 7), Math.max(10, ny - 8));
      else moveMapHero(nx, ny);
      startStage(st.id);
    });
    nodesLayer.appendChild(node);
  });

  // Render Scheme B Big-Font Stage List for Current World
  const mapCont = document.getElementById("map-container");
  const bigList = document.getElementById("map-big-list");
  const viewMode = (state && state.mapViewMode === "list") ? "list" : "map";
  const bMapBtn = document.getElementById("btn-mapview-map");
  const bListBtn = document.getElementById("btn-mapview-list");
  if (bMapBtn && bListBtn) {
    bMapBtn.className = "sanrio-btn px-2.5 py-1 rounded-full text-xs font-black whitespace-nowrap inline-flex items-center gap-1 border " + (viewMode === "map" ? "bg-pink-100 text-pink-950 border-pink-400 shadow-xs" : "border-transparent text-pink-800 hover:bg-pink-50");
    bListBtn.className = "sanrio-btn px-2.5 py-1 rounded-full text-xs font-black whitespace-nowrap inline-flex items-center gap-1 border " + (viewMode === "list" ? "bg-pink-100 text-pink-950 border-pink-400 shadow-xs" : "border-transparent text-pink-800 hover:bg-pink-50");
    bMapBtn.innerHTML = `${renderStickerIconHtml("🗺️", "w-3.5 h-3.5 inline-block object-contain")}地圖`;
    bListBtn.innerHTML = `${renderStickerIconHtml("📋", "w-3.5 h-3.5 inline-block object-contain")}列表`;
  }
  if (mapCont && bigList) {
    mapCont.classList.toggle("hidden", viewMode === "list");
    bigList.classList.toggle("hidden", viewMode !== "list");
    bigList.innerHTML = "";
    if (viewMode === "list") {
      worldStages.forEach((st) => {
        const cleared = state.clearedStages.includes(st.id);
        const unlocked = isStageUnlocked(st);
        const isLucky = isDailyDoubleAvailable(st.id);
        const mastery = getStageMasteryInfo(st.id);
        const stStyle = subjectStyle[st.subject] || subjectStyle["國語"];
        const _pinSvg = `<svg viewBox="0 0 16 16" class="w-3.5 h-3.5 shrink-0 inline-block -mt-0.5 text-[#C85A4D]" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 14.5s4.5-4.1 4.5-7.8A4.5 4.5 0 1 0 3.5 6.7c0 3.7 4.5 7.8 4.5 7.8Z" fill="#FDE4E0"/><circle cx="8" cy="6.6" r="1.5" fill="currentColor" stroke="none"/></svg>`;
        const _subjIconTok = st.subject === "數學" ? "📐" : stStyle.icon;
        const _subjIconHtml = renderStickerIconHtml(_subjIconTok, "w-4 h-4 inline-block object-contain align-[-2px] mr-0.5 shrink-0");
        const statusBadge = isLucky
          ? `<span class="px-2 py-0.5 rounded-full bg-rose-100 border border-rose-300 text-rose-800 text-[10px] font-black whitespace-nowrap shrink-0">${renderWatercolorTextHtml("🔥 2x", "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5 shrink-0")}</span>`
          : (cleared
              ? `<span class="px-2 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 text-[10px] font-black whitespace-nowrap shrink-0">${mastery.stars >= 3 ? renderWatercolorTextHtml("👑 完美", "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5 shrink-0") : "★ 通關"}</span>`
              : (!unlocked ? `<span class="px-2 py-0.5 rounded-full bg-stone-200 border border-stone-300 text-stone-600 text-[10px] font-black whitespace-nowrap shrink-0">${renderWatercolorTextHtml("🔒 鎖定", "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5 shrink-0")}</span>` : `<span class="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[10px] font-black whitespace-nowrap shrink-0">可挑戰</span>`));
        const card = document.createElement("button");
        card.className = `sanrio-btn p-2.5 sm:p-3 rounded-2xl border-2 text-left flex flex-col justify-between gap-1 shadow-sm ${!unlocked ? "bg-stone-100 border-stone-300 opacity-80" : (isLucky ? "bg-rose-50 border-rose-400 ring-2 ring-rose-200" : stStyle.card)}`;
        const _parts = String(st.name || "").split("・");
        const _loc = _parts.length >= 2 ? _parts[0] : "";
        const _sNum = Number(st.stageNum);
        const _roleTag = (_sNum === 9 || st.isFinalBoss) ? "・👑 大魔王"
          : (_sNum === 8 ? "・🍉 暑假快來獸"
          : (_sNum === 7 ? "・⛄ 寒假擋路怪"
          : ((_sNum === 3 || _sNum === 6) ? "・⚔ 小魔王" : "")));
        const _roleHtml = _roleTag ? renderWatercolorTextHtml(_roleTag, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5 shrink-0") : "";
        card.innerHTML = `
          <div class="flex items-center justify-between gap-1.5 w-full">
            <span class="px-2 py-0.5 rounded-full text-[11px] font-black whitespace-nowrap shrink-0 inline-flex items-center ${stStyle.badge}">${_subjIconHtml}${st.id}</span>
            ${statusBadge}
          </div>
          <div class="map-big-title font-black text-stone-900 break-words leading-snug mt-0.5">${st.short}</div>
          ${_loc ? `<div class="flex items-center gap-1 text-[11px] font-bold text-[#8B4C42] leading-tight min-w-0">${_pinSvg}<span class="truncate">${_loc}</span></div>` : ""}
          <div class="map-big-meta font-bold text-stone-600 flex items-center justify-between gap-1 pt-0.5">
            <span class="truncate">${st.subject}${_roleHtml}</span>
            <span class="text-amber-500 tracking-tight shrink-0">${"⭐".repeat(Math.min(3, mastery.stars || 0))}${"☆".repeat(Math.max(0, 3 - Math.min(3, mastery.stars || 0)))}</span>
          </div>
        `;
        card.addEventListener("click", () => {
          SFX.click();
          if (!unlocked) {
            showModal("🔒 關卡尚未解鎖", `<div class="text-center py-4 space-y-3"><img src="${ASSETS.iconModalShield}" alt="" class="w-16 h-16 mx-auto object-contain sprite-cutout" /><p class="text-sm font-bold text-stone-700">${getLockReason(st)}</p></div>`);
            return;
          }
          startStage(st.id);
        });
        bigList.appendChild(card);
      });
    }
  }

  // Render 5 Subject Cards -> clicking opens centered Stage Picker Modal (zero scrolling!)
  const allSubjects = ["國語", "數學", "自然", "社會", "英文"];
  const subjectWrap = document.createElement("div");
  subjectWrap.className = "space-y-2";
  const row1 = document.createElement("div");
  row1.className = "grid grid-cols-2 gap-2";
  const row2 = document.createElement("div");
  row2.className = "grid grid-cols-3 gap-2";
  const subjIconImgMap = {
    "國語": "./assets/images/icons/icon_subj_chinese.webp",
    "數學": "./assets/images/icons/icon_subj_math.webp?v=6.39.0",
    "自然": "./assets/images/icons/icon_subj_science.webp",
    "社會": "./assets/images/icons/icon_subj_social.webp",
    "英文": "./assets/images/icons/icon_subj_english.webp?v=6.39.0"
  };
  ["國語", "數學", "自然", "社會", "英文"].forEach((subj, si) => {
    const subStages = STAGES.filter(s => s.subject === subj);
    const clearedCnt = subStages.filter(s => state.clearedStages.includes(s.id)).length;
    const pctS = Math.round((clearedCnt / Math.max(1, subStages.length)) * 100);
    const stStyle = subjectStyle[subj] || subjectStyle["國語"];
    const subjImg = subjIconImgMap[subj] || "";
    const subjBtn = document.createElement("button");
    subjBtn.className = `sanrio-btn p-2 sm:p-2.5 rounded-2xl border-2 flex flex-col justify-between text-left ${stStyle.card}`;
    subjBtn.innerHTML = `
      <div class="flex items-center justify-between gap-1 w-full">
        <span class="text-sm sm:text-base font-black whitespace-nowrap inline-flex items-center gap-1.5">${subjImg ? `<img src="${subjImg}" alt="${subj}" class="w-6 h-6 object-contain shrink-0" />` : stStyle.icon}<span>${subj}</span></span>
        <span class="text-[11px] font-black text-stone-600 whitespace-nowrap">${clearedCnt}/9</span>
      </div>
      <div class="w-full h-1.5 rounded-full bg-white/90 border border-stone-200/80 overflow-hidden mt-1.5">
        <div class="h-full rounded-full ${stStyle.node}" style="width:${pctS}%"></div>
      </div>
    `;
    subjBtn.addEventListener("click", () => {
      SFX.click();
      openSubjectStagesModal(subj);
    });
    (si < 2 ? row1 : row2).appendChild(subjBtn);
  });
  subjectWrap.appendChild(row1);
  subjectWrap.appendChild(row2);
  cardsGrid.appendChild(subjectWrap);

  // v6.19.0: 過去 7 天較少去科目溫柔邀請橫幅
  const gentleBar = document.getElementById("gentle-subject-invite-bar");
  if (gentleBar && typeof getLeastPlayedSubjects7d === "function") {
    const leastSubjs = getLeastPlayedSubjects7d();
    const todayStr = (typeof getTodayStr === "function") ? getTodayStr() : "";
    const alreadyClaimed = state.gentleInviteBonusDate === todayStr;
    if (leastSubjs.length > 0 && !alreadyClaimed) {
      const activeHeroId = (state.hero === "cinnamon" && !state.cinnamonUnlocked) ? "purin" : (state.hero || "purin");
      const buddyAvSrc = activeHeroId === "pochacco" ? (ASSETS.avatarPochacco || "./assets/avatar_pochacco.webp") : (activeHeroId === "cinnamon" ? (ASSETS.avatarCinnamon || "./assets/avatar_cinnamon.webp") : (ASSETS.avatarPurin || "./assets/avatar_purin.webp"));
      const buddyNameTxt = activeHeroId === "pochacco" ? "帕恰狗" : (activeHeroId === "cinnamon" ? "大耳狗" : "布丁狗");
      const chipsHtml = leastSubjs.map(s => {
        const stStyle = subjectStyle[s] || subjectStyle["國語"];
        const sImg = subjIconImgMap[s] || "";
        return `<button type="button" data-gentle-subj="${s}" class="gentle-subj-jump-btn sanrio-btn py-1.5 px-2.5 rounded-full bg-white hover:bg-amber-50 border-2 border-amber-300 text-amber-950 text-xs font-black shadow-2xs whitespace-nowrap inline-flex items-center justify-center gap-1.5">${sImg ? `<img src="${sImg}" alt="" class="w-[18px] h-[18px] object-contain shrink-0" />` : stStyle.icon}<span>去${s}散步</span></button>`;
      }).join("");
      const _starWc = renderStickerIconHtml("⭐", "w-4 h-4 inline-block object-contain align-[-2px]");
      const _eggWc = renderStickerIconHtml("🥚", "w-4 h-4 inline-block object-contain align-[-2px]");
      gentleBar.className = "mt-2.5 p-3 rounded-2xl bg-gradient-to-r from-emerald-50 via-amber-50/90 to-sky-50 border-2 border-emerald-200/90 flex flex-col gap-2 shadow-2xs";
      gentleBar.innerHTML = `
        <div class="flex items-start gap-2.5 min-w-0">
          <img src="${buddyAvSrc}" alt="${buddyNameTxt}" class="w-8 h-8 rounded-full object-cover border-2 border-white shadow-2xs shrink-0 mt-0.5" />
          <div class="text-xs font-bold text-stone-700 leading-relaxed min-w-0 flex-1">
            <span class="font-black text-emerald-800">${buddyNameTxt}：</span>這週還沒去 <strong class="text-amber-900">${leastSubjs.join("、")}</strong> 散步耶～玩一關或小遊戲，今天首次再送 <strong class="text-pink-700 whitespace-nowrap">+15 ${_starWc} ＋ 1 ${_eggWc}</strong>！
          </div>
        </div>
        <div class="grid ${leastSubjs.length >= 2 ? "grid-cols-2" : "grid-cols-1"} gap-2">${chipsHtml}</div>
      `;
      gentleBar.querySelectorAll(".gentle-subj-jump-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          SFX.click();
          const targetSubj = btn.getAttribute("data-gentle-subj");
          if (targetSubj) openSubjectStagesModal(targetSubj);
        });
      });
    } else {
      gentleBar.className = "hidden mt-2.5";
      gentleBar.innerHTML = "";
    }
  }
}

function openSubjectStagesModal(subj, activeTier = null, _fromBankReload = false) {
  const subjectStyle = {
    "國語": { icon: "🌸", card: "bg-pink-50/80 border-pink-200 hover:bg-pink-100/70", badge: "bg-pink-100 text-pink-800 border border-pink-200", locText: "text-pink-700/85", tab: "bg-[#FAD9E6] text-[#7A2044] border-[#DF8EAA]", bar: "bg-pink-400" },
    "數學": { icon: "📐", card: "bg-sky-50/80 border-sky-200 hover:bg-sky-100/70", badge: "bg-sky-100 text-sky-800 border border-sky-200", locText: "text-sky-700/85", tab: "bg-[#D7EFFA] text-[#1A5478] border-[#7DBBE0]", bar: "bg-sky-400" },
    "自然": { icon: "🌿", card: "bg-emerald-50/80 border-emerald-200 hover:bg-emerald-100/70", badge: "bg-emerald-100 text-emerald-800 border border-emerald-200", locText: "text-emerald-700/85", tab: "bg-[#D6F3E6] text-[#16543E] border-[#79C7A6]", bar: "bg-emerald-400" },
    "社會": { icon: "⛵", card: "bg-amber-50/80 border-amber-200 hover:bg-amber-100/70", badge: "bg-amber-100 text-amber-900 border border-amber-200", locText: "text-amber-800/85", tab: "bg-[#FDECC8] text-[#6E3B09] border-[#DFAC5B]", bar: "bg-amber-400" },
    "英文": { icon: "🪄", card: "bg-purple-50/80 border-purple-200 hover:bg-purple-100/70", badge: "bg-purple-100 text-purple-800 border border-purple-200", locText: "text-purple-700/85", tab: "bg-[#EAE0FA] text-[#4C2A78] border-[#B99BE2]", bar: "bg-purple-400" }
  };
  const wcS = (s, cls = "w-4 h-4 inline-block object-contain align-[-2px] mr-0.5 shrink-0") =>
    (typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(s, cls) : s;
  const _pinSvg = `<svg viewBox="0 0 16 16" class="w-3.5 h-3.5 shrink-0 inline-block -mt-0.5 text-[#C85A4D]" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 14.5s4.5-4.1 4.5-7.8A4.5 4.5 0 1 0 3.5 6.7c0 3.7 4.5 7.8 4.5 7.8Z" fill="#FDE4E0"/><circle cx="8" cy="6.6" r="1.5" fill="currentColor" stroke="none"/></svg>`;
  const allSubjects = ["國語", "數學", "自然", "社會", "英文"];
  const stStyle = subjectStyle[subj] || subjectStyle["國語"];
  const subjStages = STAGES.filter(s => s.subject === subj);
  const luckyIds = getDailyBonusStages();
  const djModalState = (subj === "英文" && typeof ensureEnglishDojoState === "function") ? ensureEnglishDojoState() : null;
  const remDojoDaily = djModalState ? Math.max(0, 2 - ((djModalState.dailyReward && djModalState.dailyReward.count) || 0)) : 0;

  if (!_fromBankReload && typeof ensureSubjectBankLoaded === "function" && subjStages.some(s => !(s.questions && s.questions.length))) {
    window._activeSubjModalTag = `${subj}|${activeTier || ""}`;
    Promise.resolve(ensureSubjectBankLoaded(CLOUD_GRADE, subj)).then(() => {
      const mEl = document.getElementById("modal-overlay");
      if (mEl && !mEl.classList.contains("hidden") && window._activeSubjModalTag === `${subj}|${activeTier || ""}`) {
        openSubjectStagesModal(subj, activeTier, true);
      }
    }).catch(() => {});
  }

  const swTabs = allSubjects.map(s => {
    const st = subjectStyle[s];
    return `<button data-pick-subj="${s}" class="pick-subj-tab py-2 px-1 rounded-xl text-xs sm:text-sm font-black border text-center whitespace-nowrap transition-all inline-flex items-center justify-center gap-0.5 ${s === subj ? st.tab + " shadow-sm" : "bg-white text-stone-700 border-pink-200 hover:bg-pink-50"}">${wcS(st.icon, "w-4 h-4 inline-block object-contain shrink-0")}<span>${s}</span></button>`;
  }).join("");

  const tiers = [
    { key: "normal", icon: "🍂", short: "第一篇", label: "第一篇・起程冒險（1～3 關）", desc: "跟著小夥伴從起點一步步變強", activeCls: "bg-[#D6F3E6] text-[#16543E] border-[#79C7A6] shadow-sm", subActiveCls: "text-[#1D6B4E]" },
    { key: "elite", icon: "🌱", short: "第二篇", label: "第二篇・進階冒險（4～6 關）", desc: "完成第 3 關就能自由探索新篇章", activeCls: "bg-[#D7EFFA] text-[#1A5478] border-[#7DBBE0] shadow-sm", subActiveCls: "text-[#1E628C]" },
    { key: "hero", icon: "✨", short: "假期挑戰", label: "傳說篇・假期挑戰（7～9 關）", desc: "打跑寒暑假擋路怪，迎戰全冊大魔王！", activeCls: "bg-[#EAE0FA] text-[#4C2A78] border-[#B99BE2] shadow-sm", subActiveCls: "text-[#5D3791]" }
  ];

  const tierStats = {};
  tiers.forEach(tr => {
    const list = subjStages.filter(s => s.tier === tr.key);
    const unlocked = list.some(s => isStageUnlocked(s));
    const starsSum = list.reduce((acc, s) => acc + Math.min(3, getStageMasteryInfo(s.id).stars), 0);
    const maxStars = list.length * 3;
    tierStats[tr.key] = { list, unlocked, starsSum, maxStars };
  });

  let selectedTier = activeTier;
  if (!selectedTier || !tierStats[selectedTier]) {
    if (tierStats.hero.unlocked) selectedTier = "hero";
    else if (tierStats.elite.unlocked) selectedTier = "elite";
    else selectedTier = "normal";
  }

  const tierTabsHtml = tiers.map(tr => {
    const ts = tierStats[tr.key];
    const isActive = tr.key === selectedTier;
    const subText = ts.unlocked ? `${ts.starsSum}/${ts.maxStars}★` : wcS("🔒 未解鎖", "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5");
    return `
      <button data-pick-tier="${tr.key}" class="pick-tier-tab py-2 px-1.5 rounded-2xl border-2 text-center transition-all ${isActive ? tr.activeCls : (ts.unlocked ? "bg-white text-stone-700 border-stone-200 hover:bg-stone-50" : "bg-stone-100 text-stone-500 border-stone-200")}">
        <div class="text-xs sm:text-sm font-black leading-tight">${wcS(`${tr.icon} ${tr.short}`, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5")}</div>
        <div class="text-[11px] font-bold mt-0.5 ${isActive ? tr.subActiveCls : (ts.unlocked ? "text-amber-600" : "text-stone-400")}">${subText}</div>
      </button>
    `;
  }).join("");

  const curTierObj = tiers.find(t => t.key === selectedTier) || tiers[0];
  const curTierStages = tierStats[selectedTier].list;

  const cardsHtml = curTierStages.map(st => {
    const unlocked = isStageUnlocked(st);
    const mInfo = getStageMasteryInfo(st.id);
    const isLucky = isDailyDoubleAvailable(st.id);
    const isLuckyDone = luckyIds.includes(st.id) && isDailyDoubleClaimed(st.id);
    const isFinalBoss = !!st.isFinalBoss || Number(st.stageNum) === 9;
    const starStr = mInfo.stars >= 4 ? wcS("👑", "w-4 h-4 inline-block object-contain align-[-2px] mr-0.5") + "★★★" : ("★".repeat(Math.min(3, mInfo.stars)) + "☆".repeat(Math.max(0, 3 - mInfo.stars)));
    const pct = Math.min(100, Math.round((mInfo.count / Math.max(1, mInfo.t3)) * 100));
    const totalSuffix = mInfo.total > 0 ? `（本關共 ${mInfo.total} 題）` : "";
    const nextHint = !unlocked ? wcS(`🔒 ${getLockReason(st)}`, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5")
      : (mInfo.stars >= 3 ? wcS(`👑 已達成 ★★★ 單元精通！（累積 ${mInfo.count}/${Math.max(mInfo.count, mInfo.total)} 題${st.subject === "數學" ? " ♾️" : ""}）`, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5")
      : (mInfo.stars === 2 ? wcS(`🔥 再答對 ${Math.max(1, mInfo.t3 - mInfo.count)} 題拿 ★★★（+200⭐）`, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5")
      : (mInfo.stars === 1 ? wcS(`⭐ 再答對 ${Math.max(1, mInfo.t2 - mInfo.count)} 題拿 ★★（+80⭐）`, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5") : wcS(`⚔ 通關 1 次即可獲得 ★${totalSuffix}`, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5"))));

    const _sp = String(st.name || "").split("・");
    const _stLoc = _sp.length >= 2 ? _sp[0] : "";
    const _stTopic = _sp.length >= 2 ? _sp.slice(1).join("・") : (st.short || st.name);
    const _sNum = Number(st.stageNum);
    return `
      <button data-launch-stage="${st.id}" class="launch-stage-btn sanrio-btn w-full p-3.5 sm:p-4 rounded-2xl border-2 text-left transition-all ${unlocked ? stStyle.card : "bg-stone-100 border-stone-200 opacity-75"}">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-1.5 flex-wrap min-w-0">
            <span class="text-xs font-black px-2.5 py-0.5 rounded-full whitespace-nowrap ${unlocked ? stStyle.badge : "bg-stone-200 text-stone-600"}">${st.id}${isLucky ? wcS(" 🔥2x", "w-3.5 h-3.5 inline-block object-contain align-[-2px] mx-0.5") : (isLuckyDone ? wcS(" ✅已領2x", "w-3.5 h-3.5 inline-block object-contain align-[-2px] mx-0.5") : "")}</span>
            ${_stLoc ? `<span class="text-[11.5px] sm:text-xs font-bold ${unlocked ? stStyle.locText : "text-stone-400"} whitespace-nowrap inline-flex items-center gap-0.5">${_pinSvg}<span>${_stLoc}</span></span>` : ""}
            ${(_sNum === 3 || _sNum === 6) ? `<span class="text-[11px] font-black px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 whitespace-nowrap">${wcS("⚔ 守關小魔王", "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5")}</span>` : ""}
            ${_sNum === 7 ? `<span class="text-[11px] font-black px-2 py-0.5 rounded-full bg-sky-100 border border-sky-300 text-sky-900 whitespace-nowrap">${wcS("⛄ 寒假擋路怪", "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5")}</span>` : ""}
            ${_sNum === 8 ? `<span class="text-[11px] font-black px-2 py-0.5 rounded-full bg-rose-100 border border-rose-300 text-rose-800 whitespace-nowrap">${wcS("🍉 暑假快來獸", "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5")}</span>` : ""}
            ${isFinalBoss ? `<span class="text-[11px] font-black px-2 py-0.5 rounded-full bg-gradient-to-r from-[#FDE5B4] to-[#FAD3E4] border border-[#E6B27A] text-[#6B2D14] whitespace-nowrap">${wcS("👑 全冊大魔王", "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5")}</span>` : ""}
          </div>
          <span class="text-sm sm:text-base font-black text-amber-500 whitespace-nowrap shrink-0">${!unlocked ? wcS("🔒 未解鎖", "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5") : starStr}</span>
        </div>

        <div class="flex items-center justify-between gap-2.5 mt-2">
          <div class="min-w-0 flex-1">
            <div class="text-[15.5px] sm:text-[17px] font-black text-stone-800 leading-snug">${_stTopic}</div>
            <div class="text-xs sm:text-sm font-bold text-stone-600 mt-1">${wcS(`👾 守關：${st.monsterName}`, "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5")}</div>
          </div>
          <div class="flex flex-col items-end gap-1 shrink-0">
            ${unlocked
              ? `<span class="px-3 py-1.5 rounded-xl text-xs sm:text-sm font-black border shadow-2xs whitespace-nowrap ${stStyle.tab}">開戰 ➜</span>`
              : `<span class="px-2.5 py-1.5 rounded-xl text-xs font-black bg-stone-200 text-stone-500 whitespace-nowrap">${wcS("🔒 鎖定", "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5")}</span>`}
            ${(st.subject === "英文" && unlocked && Number(st.stageNum) >= 1 && Number(st.stageNum) <= 6)
              ? `<button type="button" data-nudge-dojo="${st.stageNum}" class="btn-nudge-dojo px-2.5 py-0.5 rounded-full bg-sky-100 hover:bg-sky-200 border border-sky-300 text-sky-900 text-[10px] font-black whitespace-nowrap">${wcS(remDojoDaily > 0 ? "🎧 先去練功房聽發音 (+15⭐)" : "🎧 練功房熱身", "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5")}</button>`
              : ""}
          </div>
        </div>

        ${unlocked ? `
          <div class="mt-2.5 space-y-1">
            <div class="w-full h-2 bg-white/80 rounded-full overflow-hidden border border-stone-200/80">
              <div class="h-full ${mInfo.stars >= 3 ? "bg-emerald-400" : stStyle.bar} transition-all duration-300" style="width: ${pct}%;"></div>
            </div>
            <div class="flex items-center justify-between gap-2 text-xs sm:text-[13px] font-bold ${mInfo.stars >= 3 ? "text-emerald-700" : "text-amber-800"}">
              <span class="leading-snug">${nextHint}</span>
              <span class="text-xs font-black text-amber-500 whitespace-nowrap shrink-0">${"★".repeat(Math.min(3, mInfo.stars || 0))}${"☆".repeat(Math.max(0, 3 - Math.min(3, mInfo.stars || 0)))}</span>
            </div>
          </div>
        ` : `
          <div class="mt-2 text-xs font-bold text-stone-500">${nextHint}</div>
        `}
      </button>
    `;
  }).join("");

  const _loadoutHint = (typeof getPreBattleLoadoutHint === "function") ? getPreBattleLoadoutHint(subj) : "";
  showModal(`${stStyle.icon} ${subj}科關卡（9 關）`, `
    <div class="space-y-3">
      <div class="grid grid-cols-5 gap-1.5 pb-2.5 border-b border-pink-100">${swTabs}</div>
      <div class="grid grid-cols-3 gap-1.5">${tierTabsHtml}</div>
      ${_loadoutHint ? `
        <div class="px-3 py-1.5 rounded-2xl bg-amber-50/90 border border-amber-200 text-[11px] font-bold text-amber-900 flex items-center justify-between gap-2">
          <span class="min-w-0">${renderWatercolorTextHtml(`💡 ${_loadoutHint}`, "w-4 h-4 inline-block object-contain align-[-2px] mr-0.5")}</span>
          <button id="btn-prebattle-quick-equip" type="button" class="sanrio-btn shrink-0 px-2.5 py-1 rounded-full bg-gradient-to-r from-[#FAD9E6] to-[#F6C4D8] border border-[#DF8EAA] text-[#6E1F3F] text-[11px] font-black whitespace-nowrap">${renderWatercolorTextHtml("✨ 智慧出戰", "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5")}</button>
        </div>` : ""}
      ${(subj === "英文" && remDojoDaily > 0) ? `
        <div class="px-3 py-1.5 rounded-2xl bg-gradient-to-r from-emerald-50 via-sky-50 to-amber-50 border border-emerald-200 text-xs font-bold text-emerald-900 flex items-center justify-between gap-2">
          <span>${wcS(`🌱 今天還有 <strong>${remDojoDaily} 次</strong> 練功房元氣小禮物可以領喔！（+15⭐・+1🥚）`, "w-3.5 h-3.5 inline-block object-contain align-[-2px]")}</span>
        </div>` : ""}
      <div class="flex items-center justify-between text-xs font-bold text-stone-600 px-1">
        <span>${wcS(`${curTierObj.icon} ${curTierObj.label}`, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5")}</span>
        <span class="text-[11px] text-stone-500">${curTierObj.desc}</span>
      </div>
      <div class="grid grid-cols-1 gap-2.5">${cardsHtml}</div>
      <div class="text-xs font-bold bg-amber-50 text-amber-900 border border-amber-200 rounded-xl px-3 py-2 leading-relaxed">
        ${wcS("💡 熟練度：通關拿 ★｜答對題庫 50% 拿 ★★(+80⭐)｜達 85% 拿 ★★★(+200⭐)", "w-3.5 h-3.5 inline-block object-contain align-[-2px]")}
      </div>
    </div>
  `, false, { hideFontBtn: true });

  document.querySelectorAll(".pick-subj-tab").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      openSubjectStagesModal(btn.getAttribute("data-pick-subj"));
    });
  });

  const _quickEqBtn = document.getElementById("btn-prebattle-quick-equip");
  if (_quickEqBtn) _quickEqBtn.addEventListener("click", () => {
    SFX.win();
    if (typeof autoEquipSubjectLoadout === "function") autoEquipSubjectLoadout(subj, "atk");
    openSubjectStagesModal(subj, selectedTier);
  });
  document.querySelectorAll(".pick-tier-tab").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      openSubjectStagesModal(subj, btn.getAttribute("data-pick-tier"));
    });
  });

  document.querySelectorAll(".btn-nudge-dojo").forEach(nb => {
    nb.addEventListener("click", (ev) => {
      ev.stopPropagation();
      SFX.click();
      const sNum = Number(nb.getAttribute("data-nudge-dojo")) || 1;
      if (typeof openEnglishDojoModal === "function") openEnglishDojoModal(sNum, false);
    });
  });
  document.querySelectorAll(".launch-stage-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      const sid = btn.getAttribute("data-launch-stage");
      const st = STAGES.find(s => s.id === sid);
      if (!st) return;
      if (!isStageUnlocked(st)) {
        showModal("🔒 關卡尚未解鎖", `<div class="text-center py-4 space-y-3"><img src="${ASSETS.iconModalShield}" alt="" class="w-16 h-16 mx-auto object-contain sprite-cutout" /><p class="text-sm font-bold text-stone-700">${getLockReason(st)}</p></div>`);
        return;
      }
      closeModal();
      moveMapHero(st.x, st.y);
      startStage(st.id);
    });
  });
}

function moveMapHero(x, y) {
  const marker = document.getElementById("map-hero-marker");
  marker.style.left = Math.max(4, x - 5) + "%";
  marker.style.top = (y + 1) + "%";
}

// ====== 5. BATTLE ENGINE ======
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function prepareQuestion(rawQ) {
  const cleanRawText = String((rawQ && rawQ.q) || "").replace(/^(?:\s*【[^】]*#\d+[^】]*】\s*)+/, "").replace(/\s*[（(]#\d+[）)]\s*$/, "").trim();
  if (rawQ && cleanRawText && cleanRawText !== rawQ.q) rawQ = { ...rawQ, q: cleanRawText };
  const indexed = rawQ.opts.map((text, idx) => ({ text, isAns: idx === rawQ.ans }));
  const mixed = shuffle(indexed);
  return {
    ...rawQ,
    shuffledOpts: mixed.map(o => o.text),
    correctIdx: mixed.findIndex(o => o.isAns)
  };
}

function getCollectionBonuses() {
  const owned = state.ownedItems || [];
  const bgs = state.ownedBgs || ["bg_default"];
  let atkBonus = 0;
  let ultBonus = 0;
  let starPct = 0;
  let startShieldBonus = 0;
  let hintBonus = 0;
  let dropBonus = 0;
  let healBonus = 0;

  if (owned.includes("wand_star")) atkBonus += 2;
  if (owned.includes("wand_lollipop")) starPct += 3;
  if (owned.includes("wand_pudding")) ultBonus += 15;
  const wandSet = owned.includes("wand_star") && owned.includes("wand_lollipop") && owned.includes("wand_pudding");
  if (wandSet) atkBonus += 3;

  if (owned.includes("pochacco_shield_cloud")) startShieldBonus += 1;
  if (owned.includes("pochacco_shield_knight")) hintBonus += 1;
  if (owned.includes("pochacco_shield_star")) dropBonus += 0.05;
  const shieldSet = owned.includes("pochacco_shield_cloud") && owned.includes("pochacco_shield_knight") && owned.includes("pochacco_shield_star");
  if (shieldSet) healBonus += 1;

  if (owned.includes("cinnamon_sword_cloud")) atkBonus += 2;
  const cinnamonSpecialStarPct = owned.includes("cinnamon_sword_star") ? 5 : 0;
  if (owned.includes("cinnamon_sword_rainbow")) ultBonus += 15;
  const cinnamonSwordSet = owned.includes("cinnamon_sword_cloud") && owned.includes("cinnamon_sword_star") && owned.includes("cinnamon_sword_rainbow");

  const bgCnt = bgs.filter(id => id !== "bg_default").length;
  const hOwned = new Set(state.ownedHonorItems || []);

  // v6.36.0 全 18 件商店＆免費里程碑家具（6 舊＋8 新付費＋4 新免費）差異化加成＋4 階溫馨度套裝
  const shopFurnExpMap = {
    furn_free_stool: 1, furn_star_rug: 1, furn_table: 2, furn_plush: 2,
    furn_pet_bed: 1, furn_free_lamp: 1, furn_sofa: 3, furn_study_desk: 2,
    furn_plant: 3, furn_bookshelf: 4, furn_free_balloon: 2, furn_dessert_cart: 2,
    furn_sakura_table: 2, furn_bed: 5, furn_star_tent: 2, furn_telescope: 2,
    furn_mini_piano: 2, furn_free_snowglobe: 2
  };
  let shopFurnCnt = 0;
  let furnExpPct = 0;
  Object.entries(shopFurnExpMap).forEach(([fid, ep]) => {
    if (owned.includes(fid)) { shopFurnCnt++; furnExpPct += ep; }
  });
  if (owned.includes("furn_free_lamp")) starPct += 1;
  if (owned.includes("furn_sakura_table")) starPct += 2;
  if (owned.includes("furn_star_tent")) starPct += 2;
  if (owned.includes("furn_telescope")) starPct += 3;
  if (owned.includes("furn_free_snowglobe")) starPct += 2;
  const cottageTouchStars = owned.includes("furn_table");
  const teaPartyDiscount = owned.includes("furn_plush");
  const bondPct = (owned.includes("furn_sofa") ? 15 : 0) + (owned.includes("furn_mini_piano") ? 10 : 0);
  const petBedBondBonus = owned.includes("furn_pet_bed") ? 1 : 0;
  const freeBalloonBondBonus = owned.includes("furn_free_balloon") ? 1 : 0;
  const studyDeskDailyStar = owned.includes("furn_study_desk") ? 5 : 0;
  const dessertCartTeaBond = owned.includes("furn_dessert_cart") ? 3 : 0;
  const combo3StarBonus = owned.includes("furn_plant") ? 1 : 0;
  const purifyStarBonus = owned.includes("furn_bookshelf") ? 2 : 0;
  const eggBoostPct = owned.includes("furn_bed") ? 15 : 0;
  const furnSet3 = shopFurnCnt >= 3;
  const furnSet6 = shopFurnCnt >= 6;
  const furnSet10 = shopFurnCnt >= 10;
  const furnSet14 = shopFurnCnt >= 14;
  if (furnSet3) starPct += 3;
  if (furnSet10) starPct += 3;
  if (furnSet14) furnExpPct += 4;
  const wishDiscount = furnSet6;

  // v5.5.0 8 件外觀飾品（持有即生效 + 條件觸發套裝）
  const purinAccCnt = ["purin_beret", "purin_bow", "purin_wings"].filter(id => owned.includes(id)).length;
  const pochaccoAccCnt = ["pochacco_goggles", "pochacco_bowtie", "pochacco_wings"].filter(id => owned.includes(id)).length;
  const cinnamonAccCnt = ["cinnamon_hat", "cinnamon_cape", "cinnamon_wings"].filter(id => owned.includes(id)).length;
  const sharedHatCnt = ["hat_crown", "hat_ribbon"].filter(id => owned.includes(id)).length;
  starPct += purinAccCnt * 2 + sharedHatCnt * 2 + (owned.includes("cinnamon_hat") ? 2 : 0) + (owned.includes("cinnamon_wings") ? 1 : 0);
  const purinAccSet = purinAccCnt === 3;
  const pochaccoAccSet = pochaccoAccCnt === 3;
  const cinnamonAccSet = cinnamonAccCnt === 3;
  const sharedHatSet = sharedHatCnt === 2;

  // v5.5.0 4 套星幣訂製榮譽造型（每套 +2% 星星，4 套齊每日知識 7 折扭蛋 +1 次）
  const paidHonorSkinCnt = ["h_beach", "h_space", "h_yukata", "h_camping"].filter(id => hOwned.has(id)).length;
  starPct += paidHonorSkinCnt * 2;
  const honorSkinSet4 = paidHonorSkinCnt === 4;
  const gachaDiscountCap = honorSkinSet4 ? 4 : 3;

  const furnCnt = SHOP_ITEMS.filter(x => x.type === "furniture" && owned.includes(x.id)).length;
  let expPct = furnExpPct + pochaccoAccCnt * 2 + (owned.includes("cinnamon_cape") ? 2 : 0) + (owned.includes("cinnamon_wings") ? 1 : 0) + bgCnt * 5;
  if (hOwned.has("h_dessert")) expPct += 3;
  if (hOwned.has("h_pajama")) expPct += 5;
  if (hOwned.has("h_detective")) ultBonus += 10;

  // v6.4.1 Title Collection Milestones (always active, no need to equip!)
  const titleOwnedCnt = (Array.isArray(state.ownedTitlePre) ? state.ownedTitlePre.length : 2)
    + (Array.isArray(state.ownedTitleSuf) ? state.ownedTitleSuf.length : 2);
  if (titleOwnedCnt >= 8) expPct += 2;
  if (titleOwnedCnt >= 12) starPct += 2;
  if (titleOwnedCnt >= 16) ultBonus += 5;
  if (titleOwnedCnt >= 20) { expPct += 4; starPct += 3; }

  return {
    atkBonus, ultBonus, starPct, startShieldBonus, hintBonus, dropBonus, healBonus,
    wandSet, shieldSet, expPct, furnCnt, shopFurnCnt, bgCnt,
    cottageTouchStars, teaPartyDiscount, bondPct, combo3StarBonus, purifyStarBonus, eggBoostPct,
    furnSet3, furnSet6, furnSet10, furnSet14, wishDiscount, petBedBondBonus, freeBalloonBondBonus, studyDeskDailyStar, dessertCartTeaBond,
    purinAccCnt, purinAccSet, pochaccoAccCnt, pochaccoAccSet, cinnamonAccCnt, cinnamonAccSet, cinnamonSwordSet, cinnamonSpecialStarPct, sharedHatCnt, sharedHatSet,
    paidHonorSkinCnt, honorSkinSet4, gachaDiscountCap
  };
}

const TREASURE_SLOT_COSTS = { 2: 1200, 3: 2800, 4: 5500 };
const TREASURE_SKILL_META = {
  fifty:           { icon: "✂️", name: "刪錯小剪刀", short: "每題可刪 1 錯（最多 2 次）" },
  heal:            { icon: "💖", name: "愛心護盾回復", short: "戰鬥補 1 個愛心護盾" },
  both:            { icon: "🌟", name: "雙效防護", short: "刪錯 +2 次且補護盾 +1 次" },
  firstWrong:      { icon: "🛡️", name: "首錯防護罩", short: "第 1 次答錯不扣愛心護盾" },
  ult4:            { icon: "⚡", name: "快充大絕招", short: "4 連對放招（{{CIN_ZH}}轉 +15 攻）" },
  crit25:          { icon: "🔥", name: "學科純火力", short: "對應科目穩定攻擊加成" },
  eggBoost:        { icon: "🥚", name: "孵蛋加速", short: "答對有機會 +1 孵蛋進度" },
  lootBag:         { icon: "🍀", name: "幸運尋寶袋", short: "過關更易撿到寶物與道具" },
  freeHint:        { icon: "💡", name: "免費小提示", short: "每場多送 1 次小精靈提示" },
  comboStar:       { icon: "⭐", name: "連對掉星星", short: "每 3 連對額外掉 +3 ⭐" },
  ultBoost:        { icon: "💥", name: "大絕招加強", short: "放大絕招時攻擊額外 +25" },
  bondBoost:       { icon: "💞", name: "友誼加倍光", short: "過關額外 +2 星光友誼" },
  perfectOrPurify: { icon: "🏅", name: "完美／重溫禮", short: "全對或重溫過關送 +12⭐ +20經驗" }
};

function formatTreasureText(str) {
  const s = String(str || "");
  if (typeof resolveHeroStoryText === "function") return resolveHeroStoryText(s);
  const cinOk = !!(typeof state !== "undefined" && state && state.cinnamonUnlocked);
  return s.replace(/\{\{CIN_ZH\}\}/g, cinOk ? "大耳狗" : "雲朵好友");
}

function renderTreasureIconHtml(t, sizeCls = "w-8 h-8") {
  if (!t) return `<span class="inline-flex items-center justify-center ${sizeCls} text-2xl leading-none">❔</span>`;
  if (t.img) {
    return `<img src="${t.img}" alt="${t.shortName || t.name}" loading="lazy" decoding="async" class="${sizeCls} object-contain shrink-0 pointer-events-none" />`;
  }
  const rawIcon = String(t.icon || "✨").trim();
  const src = (typeof WATERCOLOR_ICON_MAP !== "undefined") ? (WATERCOLOR_ICON_MAP[rawIcon] || WATERCOLOR_ICON_MAP[rawIcon.replace(/\uFE0F/g, "")]) : "";
  if (src) {
    return `<img src="${src}" alt="${t.shortName || t.name}" loading="lazy" decoding="async" class="${sizeCls} object-contain shrink-0 pointer-events-none select-none" />`;
  }
  return `<span class="inline-flex items-center justify-center ${sizeCls} text-2xl sm:text-3xl leading-none shrink-0">${rawIcon}</span>`;
}

const MYTHIC_STAGE_PREFIX = { "國語": "M", "數學": "S", "自然": "N", "社會": "H", "英文": "E" };
const MYTHIC_UNLOCK_SPECS = [
  { id: "t125", subject: "英文", legNeed: 1, title: "英文破冰神話", condText: "（小精靈提示答對 ≥10 次 且 英文答對 ≥90 題）或 英文累計答對 ≥140 題" },
  { id: "t123", subject: "自然", legNeed: 2, title: "自然陪伴神話", condText: "（散步領禮 ≥14 次 或 餵點心 ≥16 次，且 自然答對 ≥120 題）或 自然累計答對 ≥160 題" },
  { id: "t124", subject: "社會", legNeed: 2, title: "社會自律神話", condText: "（零失誤 ≥18 次 或 重溫淨化 ≥40 題，且 社會答對 ≥120 題）或 社會累計答對 ≥160 題" },
  { id: "t122", subject: "數學", legNeed: 2, title: "數學連對神話", condText: "（達成 3 連對 ≥30 次 且 數學答對 ≥130 題）或 數學累計答對 ≥170 題" },
  { id: "t121", subject: "國語", legNeed: 2, title: "國語壓軸神話", condText: "（國語答對 ≥200 題 且 零失誤 ≥22 次）或 國語累計答對 ≥240 題" }
];

function getMythicUnlockProgress(tid) {
  const spec = MYTHIC_UNLOCK_SPECS.find(x => x.id === tid);
  if (!spec) return null;
  const s = state || {};
  const cleared = Array.isArray(s.clearedStages) ? s.clearedStages : [];
  const ownedSet = new Set(s.treasures || []);
  const pfx = MYTHIC_STAGE_PREFIX[spec.subject] || "M";
  let clearedCnt = 0;
  for (let i = 1; i <= 9; i++) {
    if (cleared.includes(pfx + i)) clearedCnt++;
  }
  const s1Done = clearedCnt >= 9;
  const legOwned = TREASURES.filter(t => t.subject === spec.subject && t.rarity === "legendary" && ownedSet.has(t.id)).length;
  const s2Done = legOwned >= spec.legNeed;

  const subOk = ((s.subjectStats && s.subjectStats[spec.subject] && s.subjectStats[spec.subject].ok) || 0);
  let s3Done = false;
  let s3Prog = "";
  if (tid === "t125") {
    const hc = s.hintCorrectTotal || 0;
    s3Done = (hc >= 10 && subOk >= 90) || subOk >= 140;
    s3Prog = `提示答對 ${hc}/10 且 英文 ${subOk}/90（或英文 ${subOk}/140）`;
  } else if (tid === "t123") {
    const wg = s.petWalkGiftCount || 0;
    const fc = s.petFeedCount || 0;
    s3Done = ((wg >= 14 || fc >= 16) && subOk >= 120) || subOk >= 160;
    s3Prog = `(散步禮 ${wg}/14 或 餵點心 ${fc}/16) 且 自然 ${subOk}/120（或自然 ${subOk}/160）`;
  } else if (tid === "t124") {
    const pc = s.perfectClears || 0;
    const pf = s.purifiedCount || 0;
    s3Done = ((pc >= 18 || pf >= 40) && subOk >= 120) || subOk >= 160;
    s3Prog = `(零失誤 ${pc}/18 或 重溫 ${pf}/40) 且 社會 ${subOk}/120（或社會 ${subOk}/160）`;
  } else if (tid === "t122") {
    const c3 = s.combo3Total || 0;
    s3Done = (c3 >= 30 && subOk >= 130) || subOk >= 170;
    s3Prog = `3連對 ${c3}/30 且 數學 ${subOk}/130（或數學 ${subOk}/170）`;
  } else if (tid === "t121") {
    const pc = s.perfectClears || 0;
    s3Done = (subOk >= 200 && pc >= 22) || subOk >= 240;
    s3Prog = `國語 ${subOk}/200 且 零失誤 ${pc}/22（或國語 ${subOk}/240）`;
  }
  const owned = ownedSet.has(tid);
  const doneCount = (s1Done ? 1 : 0) + (s2Done ? 1 : 0) + (s3Done ? 1 : 0);
  return {
    spec,
    owned,
    clearedCnt,
    legOwned,
    s1Done,
    s2Done,
    s3Done,
    doneCount,
    whisperReady: !owned && (clearedCnt >= 3 || legOwned >= 1),
    clueReady: !owned && (s1Done || s2Done),
    ready: s1Done && s2Done && s3Done,
    steps: [
      { ok: s1Done, label: `${spec.subject} 1–9 關全通 (${clearedCnt}/9)` },
      { ok: s2Done, label: `${spec.subject}傳說寶物 (${legOwned}/${spec.legNeed})` },
      { ok: s3Done, label: `${s3Prog}` }
    ]
  };
}

function checkAndUnlockMythicTreasures() {
  if (!state || !Array.isArray(state.treasures)) return [];
  const unlocked = [];
  MYTHIC_UNLOCK_SPECS.forEach(spec => {
    if (!state.treasures.includes(spec.id)) {
      const prog = getMythicUnlockProgress(spec.id);
      if (prog && prog.ready) {
        state.treasures.push(spec.id);
        const item = TREASURES.find(t => t.id === spec.id);
        if (item) unlocked.push(item);
      }
    }
  });
  if (unlocked.length > 0) {
    syncEquippedTreasures(true);
    if (typeof sendMythicUnlockCelebrationLetters === "function") {
      sendMythicUnlockCelebrationLetters(unlocked);
    }
  }
  return unlocked;
}

function getUnlockedTreasureSlots() {
  const base = Math.max(1, Math.min(4, Number(state.treasureSlots || 1)));
  const free2 = (state.treasures || []).length >= 25 ? 2 : 1;
  return Math.max(base, free2);
}

const TREASURE_LOADOUT_SUBJECTS = ["國語", "數學", "自然", "社會", "英文", "綜合"];

function normalizeLoadoutSubject(subj) {
  return ["國語", "數學", "自然", "社會", "英文"].includes(subj) ? subj : "綜合";
}

function isTreasureEquippableObj(t) {
  return !!(t && (t.equippable === true || (t.equippable !== false && t.skill)));
}

function ensureEquippedBySubject() {
  if (!state) return {};
  if (!Array.isArray(state.equippedTreasures)) state.equippedTreasures = [];
  const ownedSet = new Set(state.treasures || []);
  const maxSlots = getUnlockedTreasureSlots();
  const sanitize = (arr) => {
    const seen = new Set();
    return (Array.isArray(arr) ? arr : []).filter(id => {
      if (!ownedSet.has(id) || seen.has(id)) return false;
      const t = TREASURES.find(x => x.id === id);
      if (!isTreasureEquippableObj(t)) return false;
      seen.add(id);
      return true;
    }).slice(0, maxSlots);
  };
  const legacyClean = sanitize(state.equippedTreasures);
  if (!state.equippedBySubject || typeof state.equippedBySubject !== "object") {
    state.equippedBySubject = {};
  }
  const hasAnyMigrated = TREASURE_LOADOUT_SUBJECTS.some(s => Array.isArray(state.equippedBySubject[s]));
  TREASURE_LOADOUT_SUBJECTS.forEach(s => {
    if (!Array.isArray(state.equippedBySubject[s])) {
      if (!hasAnyMigrated && legacyClean.length) {
        if (s === "綜合") {
          state.equippedBySubject[s] = [...legacyClean];
        } else {
          state.equippedBySubject[s] = legacyClean.filter(id => {
            const t = TREASURES.find(x => x.id === id);
            return t && (t.subject === s || t.subject === "通用");
          });
        }
      } else {
        state.equippedBySubject[s] = [];
      }
    } else {
      state.equippedBySubject[s] = sanitize(state.equippedBySubject[s]);
    }
  });
  return state.equippedBySubject;
}

function getEquippedIdsForSubject(subject = "綜合", autoFill = false) {
  const map = ensureEquippedBySubject();
  const key = normalizeLoadoutSubject(subject);
  const maxSlots = getUnlockedTreasureSlots();
  let ids = map[key] || [];
  if (autoFill && ids.length < maxSlots) {
    const rarRank = { mythic: 4, legendary: 3, rare: 2, common: 1 };
    const candidates = (state.treasures || [])
      .map(id => TREASURES.find(x => x.id === id))
      .filter(t => isTreasureEquippableObj(t) && !ids.includes(t.id) && (key === "綜合" || t.subject === key || t.subject === "通用"))
      .sort((a, b) => ((b.subject === key ? 10 : 0) + (rarRank[b.rarity] || 1)) - ((a.subject === key ? 10 : 0) + (rarRank[a.rarity] || 1)));
    for (const c of candidates) {
      if (ids.length >= maxSlots) break;
      ids.push(c.id);
    }
    map[key] = ids;
  }
  return ids;
}

function setEquippedIdsForSubject(subject, ids) {
  const map = ensureEquippedBySubject();
  const key = normalizeLoadoutSubject(subject);
  const ownedSet = new Set(state.treasures || []);
  const maxSlots = getUnlockedTreasureSlots();
  const seen = new Set();
  const clean = (Array.isArray(ids) ? ids : []).filter(id => {
    if (!ownedSet.has(id) || seen.has(id)) return false;
    const t = TREASURES.find(x => x.id === id);
    if (!isTreasureEquippableObj(t)) return false;
    seen.add(id);
    return true;
  }).slice(0, maxSlots);
  map[key] = clean;
  state.equippedTreasures = [...clean];
  return clean;
}

function activateSubjectLoadout(subject) {
  const key = normalizeLoadoutSubject(subject);
  const ids = getEquippedIdsForSubject(key, false);
  state.equippedTreasures = [...ids];
  return ids;
}

function syncEquippedTreasures(autoFill = false, subject = "") {
  if (subject) return getEquippedIdsForSubject(subject, autoFill);
  return getEquippedIdsForSubject("綜合", autoFill);
}

function getPassiveTreasureSummary() {
  const owned = (state.treasures || []).map(id => TREASURES.find(x => x.id === id)).filter(Boolean);
  const passiveItems = owned.filter(t => !isTreasureEquippableObj(t));
  let atk = 0, starPct = 0;
  const dmgBySubj = { "國語": 0, "數學": 0, "自然": 0, "社會": 0, "英文": 0 };
  passiveItems.forEach(t => {
    atk += (t.atk || 0);
    starPct += (t.starPct || 0);
    if ((t.passiveDmgPct || 0) > 0 && dmgBySubj[t.subject] !== undefined) {
      dmgBySubj[t.subject] += t.passiveDmgPct;
    }
  });
  return {
    count: passiveItems.length,
    totalPassive: TREASURES.filter(t => !isTreasureEquippableObj(t)).length,
    atk: Number(atk.toFixed(2)),
    starPct: Number(starPct.toFixed(2)),
    dmgBySubj
  };
}

function autoEquipSubjectLoadout(subject, strategy = "atk") {
  const key = normalizeLoadoutSubject(subject);
  const maxSlots = getUnlockedTreasureSlots();
  const isCinn = (state && state.hero === "cinnamon");
  const ownedEq = (state.treasures || [])
    .map(id => TREASURES.find(x => x.id === id))
    .filter(t => isTreasureEquippableObj(t));
  const pool = ownedEq.filter(t => key === "綜合" || t.subject === key || t.subject === "通用");
  const basePassiveDmg = (state.treasures || [])
    .map(id => TREASURES.find(x => x.id === id))
    .filter(t => t && (t.passiveDmgPct || 0) > 0 && (key === "綜合" || t.subject === key || t.subject === "通用"))
    .reduce((a, b) => a + b.passiveDmgPct, 0);

  const getItemDmg = (t) => (typeof getTreasureEffectiveDmgPct === "function") ? getTreasureEffectiveDmgPct(t, key) : 0;

  const picked = [];
  let curDmg = basePassiveDmg;
  let curSameSubj = 0;
  let curFifty = 0;
  let curFirstWrong = 0;
  let curHeal = 0;
  let curFreeHint = 0;
  let curEgg = 0;
  let curLoot = 0;
  let curBond = 0;

  const scoreCandidate = (t) => {
    const sk = String(t.skill || "");
    const dmg = getItemDmg(t);
    const effDmg = Math.max(0, Math.min(65, curDmg + dmg) - curDmg);
    const isSame = (key !== "綜合" && t.subject === key);
    const isGen = (t.subject === "通用");
    const rarW = t.rarity === "mythic" ? 24 : (t.rarity === "legendary" ? 16 : 8);
    const subjW = isSame ? 14 : (isGen ? 6 : 0);
    const resBonus = (isSame && curSameSubj < 2) ? (strategy === "atk" ? 26 : 8) : 0;

    if (sk === "firstWrong" && curFirstWrong >= 1) return -50;
    if (sk === "eggBoost" && curEgg >= 50) return -40;
    if (sk === "lootBag" && curLoot >= 30) return -40;
    if (sk === "bondBoost" && curBond >= 4) return -40;
    if (sk === "heal" && curHeal >= 3) return -40;
    if (sk === "freeHint" && curFreeHint >= 2) return -40;
    const fiftyAdd = sk === "fifty" ? ((t.rarity === "legendary" || t.rarity === "mythic") ? 3 : 2) : (sk === "both" ? 2 : 0);
    const fiftyWaste = (fiftyAdd > 0 && curFifty >= 5) ? -45 : 0;
    const cinnUltPenalty = (isCinn && sk === "ult4") ? -14 : 0;

    if (strategy === "guard") {
      let gW = 0;
      if (sk === "firstWrong") gW = 70;
      else if (sk === "both") gW = (curFifty < 5 ? 64 : 38) + (curHeal < 3 ? 16 : 0);
      else if (sk === "heal") gW = 58;
      else if (sk === "fifty") gW = curFifty < 5 ? (48 + Math.min(5 - curFifty, fiftyAdd) * 6) : -40;
      else if (sk === "freeHint") gW = 46;
      else gW = effDmg * 1.2;
      return gW + subjW + rarW * 0.5 + resBonus + fiftyWaste;
    }

    if (strategy === "farm") {
      let fW = 0;
      if (sk === "eggBoost") fW = 68;
      else if (sk === "lootBag") fW = 64;
      else if (sk === "bondBoost") fW = 60;
      else if (sk === "comboStar") fW = 58;
      else if (sk === "perfectOrPurify") fW = 54;
      else fW = (t.starPct || 0) * 15 + effDmg * 0.9;
      return fW + subjW + rarW * 0.5 + resBonus + fiftyWaste;
    }

    const ultW = sk === "ultBoost" ? 28 : (sk === "ult4" ? (isCinn ? 8 : 22) : 0);
    return effDmg * 2.6 + resBonus + ultW + subjW + rarW + (t.atk || 0) * 4 + fiftyWaste + cinnUltPenalty;
  };

  const remaining = [...pool];
  while (picked.length < maxSlots && remaining.length > 0) {
    remaining.sort((a, b) => scoreCandidate(b) - scoreCandidate(a));
    const best = remaining.shift();
    if (!best) break;
    picked.push(best.id);
    curDmg = Math.min(65, curDmg + getItemDmg(best));
    if (key !== "綜合" && best.subject === key) curSameSubj += 1;
    if (best.skill === "fifty") curFifty += (best.rarity === "legendary" || best.rarity === "mythic") ? 3 : 2;
    if (best.skill === "both") { curFifty += 2; curHeal += 1; }
    if (best.skill === "firstWrong") curFirstWrong += 1;
    if (best.skill === "heal") curHeal += 1;
    if (best.skill === "freeHint") curFreeHint += 1;
    if (best.skill === "eggBoost") curEgg += 25;
    if (best.skill === "lootBag") curLoot += 15;
    if (best.skill === "bondBoost") curBond += 2;
  }

  setEquippedIdsForSubject(key, picked);
  saveState();
  return picked;
}

function copyLoadoutToOtherSubjects(fromSubj) {
  const srcKey = normalizeLoadoutSubject(fromSubj);
  const srcIds = getEquippedIdsForSubject(srcKey, false);
  const srcGeneralIds = srcIds.filter(id => {
    const t = TREASURES.find(x => x.id === id);
    return t && t.subject === "通用";
  });
  const maxSlots = getUnlockedTreasureSlots();
  let updatedCount = 0;
  TREASURE_LOADOUT_SUBJECTS.forEach(targetSubj => {
    if (targetSubj === srcKey) return;
    const curIds = getEquippedIdsForSubject(targetSubj, false);
    const keepOwn = curIds.filter(id => {
      const t = TREASURES.find(x => x.id === id);
      return t && t.subject === targetSubj && !srcGeneralIds.includes(id);
    });
    const nextIds = [...srcGeneralIds, ...keepOwn].slice(0, maxSlots);
    setEquippedIdsForSubject(targetSubj, nextIds);
    updatedCount += 1;
  });
  activateSubjectLoadout(srcKey);
  saveState();
  return { copiedGeneralCount: srcGeneralIds.length, updatedCount };
}

function getPreBattleLoadoutHint(subject) {
  const key = normalizeLoadoutSubject(subject);
  if (key === "綜合") return "";
  const ownedRelevant = (state.treasures || [])
    .map(id => TREASURES.find(x => x.id === id))
    .filter(t => isTreasureEquippableObj(t) && (t.subject === key || t.subject === "通用"));
  if (!ownedRelevant.length) return "";
  const curIds = getEquippedIdsForSubject(key, false);
  const hasRelevant = curIds.some(id => {
    const t = TREASURES.find(x => x.id === id);
    return t && (t.subject === key || t.subject === "通用");
  });
  if (hasRelevant) return "";
  return `目前未配${key}寶物，可點「智慧出戰」自動搭配`;
}

function autoRecommendTreasures(preferSubject = "") {
  const maxSlots = getUnlockedTreasureSlots();
  const isCinn = (state && state.hero === "cinnamon");
  const ownedSkill = (state.treasures || [])
    .map(id => TREASURES.find(x => x.id === id))
    .filter(t => t && t.skill);
  const priority = isCinn
    ? ["ultBoost", "crit25", "firstWrong", "both", "fifty", "heal", "comboStar", "eggBoost", "lootBag", "freeHint", "bondBoost", "perfectOrPurify", "ult4"]
    : ["ultBoost", "firstWrong", "ult4", "both", "crit25", "fifty", "heal", "comboStar", "eggBoost", "lootBag", "freeHint", "bondBoost", "perfectOrPurify"];
  const rarW = { mythic: 38, legendary: 24, rare: 12, common: 5 };
  const scored = ownedSkill.map(t => {
    let sc = (rarW[t.rarity] || 10);
    const idx = priority.indexOf(t.skill);
    if (idx >= 0) sc += (14 - idx);
    if (preferSubject && t.subject === preferSubject) sc += 20;
    else if (t.subject === "通用") sc += 8;
    if (isCinn && t.skill === "ult4") sc -= 12;
    return { t, sc };
  }).sort((a, b) => b.sc - a.sc);
  const picked = [];
  const usedSkills = new Set();
  for (const item of scored) {
    if (picked.length >= maxSlots) break;
    if (usedSkills.has(item.t.skill) && scored.length > maxSlots) continue;
    picked.push(item.t.id);
    usedSkills.add(item.t.skill);
  }
  for (const item of scored) {
    if (picked.length >= maxSlots) break;
    if (!picked.includes(item.t.id)) picked.push(item.t.id);
  }
  state.equippedTreasures = picked;
  saveState();
  return picked;
}

function getSubjectMilestoneBonuses(subject) {
  if (!subject || subject === "通用") return { count: 0, expPct: 0, atkBonus: 0, dropBonus: 0, masterStars: 0, masterBond: 0 };
  const count = (state.treasures || []).filter(id => {
    const t = TREASURES.find(x => x.id === id);
    return t && t.subject === subject;
  }).length;
  return {
    count,
    expPct: count >= 5 ? 5 : 0,
    atkBonus: count >= 10 ? 4 : 0,
    dropBonus: count >= 15 ? 0.05 : 0,
    masterStars: count >= 20 ? 15 : 0,
    masterBond: count >= 20 ? 2 : 0
  };
}

// ====== v6.34.0 Shared UI Helpers: Adaptive Font, Soft Location Pin, Pet/Gallery Rarity & Scroll-To-Top ======
function getVisualCharLen(str) {
  let w = 0;
  for (const ch of String(str || "")) {
    w += /[\x00-\x7f]/.test(ch) ? 0.55 : 1;
  }
  return w;
}

function getAdaptiveFontClass(text, preset = "dexCard") {
  const len = getVisualCharLen(text);
  if (preset === "roomTab") {
    if (len <= 4.2) return "adapt-room-lg";
    if (len <= 5.2) return "adapt-room-md";
    return "adapt-room-sm";
  }
  if (preset === "dexCard") {
    if (len <= 4.2) return "adapt-dex-lg";
    if (len <= 6.2) return "adapt-dex-md";
    return "adapt-dex-sm";
  }
  if (preset === "modalTitle") {
    if (len <= 8.5) return "adapt-title-lg";
    if (len <= 12.2) return "adapt-title-md";
    return "adapt-title-sm";
  }
  if (preset === "treasureCard") {
    if (len <= 5.2) return "adapt-card-lg";
    if (len <= 7.2) return "adapt-card-md";
    return "adapt-card-sm";
  }
  if (preset === "boardTile") {
    if (len <= 4.2) return "adapt-tile-lg";
    if (len <= 5.8) return "adapt-tile-md";
    return "adapt-tile-sm";
  }
  return "";
}

function renderSoftLocationPinSvg(sizeCls = "w-3.5 h-3.5") {
  return `<svg class="${sizeCls} inline-block shrink-0 align-[-2px]" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2.5C7.86 2.5 4.5 5.76 4.5 9.8C4.5 15.1 12 21.5 12 21.5C12 21.5 19.5 15.1 19.5 9.8C19.5 5.76 16.14 2.5 12 2.5Z" fill="#E88AA4" stroke="#B85673" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="9.6" r="2.9" fill="#FFFDF9"/></svg>`;
}

function getPetRarityMeta(rarity, opts = {}) {
  if (opts && opts.isSpecial) {
    return { label: "特別", badgeCls: "bg-[#FCE1EC] text-[#7D2B4C] border border-[#E5A7BE]" };
  }
  if (opts && opts.isMemorial) {
    return { label: "紀念", badgeCls: "bg-[#FCE1EC] text-[#7D2B4C] border border-[#E5A7BE]" };
  }
  const r = String(rarity || "R").toUpperCase();
  if (r === "SSR") {
    return { label: "夢幻", badgeCls: "bg-[#FDECC8] text-[#6E3B09] border border-[#E3B77E]" };
  }
  if (r === "SR") {
    return { label: "閃耀", badgeCls: "bg-[#EFE3FA] text-[#5B2C82] border border-[#C9A8E6]" };
  }
  return { label: "暖心", badgeCls: "bg-[#E2F2FA] text-[#1A5276] border border-[#9CCBE6]" };
}

function attachModalScrollTopBtn(scrollEl) {
  const el = scrollEl || document.getElementById("modal-body");
  if (!el) return;
  const old = el.querySelector(".modal-scroll-top-btn");
  if (old) old.remove();
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "modal-scroll-top-btn sanrio-btn";
  btn.setAttribute("aria-label", "回到頂端");
  btn.title = "回到頂端";
  btn.innerHTML = `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="M5 12l7-7 7 7"/></svg>`;
  btn.addEventListener("click", () => {
    if (typeof SFX !== "undefined" && SFX.click) SFX.click();
    el.scrollTo({ top: 0, behavior: "smooth" });
  });
  el.appendChild(btn);
  const syncVis = () => {
    btn.classList.toggle("is-visible", el.scrollTop > 220);
  };
  el.addEventListener("scroll", syncVis, { passive: true });
  syncVis();
}

function getTreasureEffectiveDmgPct(t, subject = "") {
  if (!t) return 0;
  const raw = (t.dmgPct || 0) > 0 ? t.dmgPct : (t.skill === "crit25" ? (t.rarity === "legendary" ? 25 : 14) : 0);
  if (raw <= 0) return 0;
  const isMixedCtx = (!subject || subject === "綜合" || subject === "複習" || subject === "通用");
  if (t.subject === "通用") return raw;
  if (isMixedCtx) return Math.round(raw / 3);
  return t.subject === subject ? raw : 0;
}

function getTreasureBonuses(subject = "") {
  const owned = (state.treasures || []).map(id => TREASURES.find(t => t.id === id)).filter(Boolean);
  const atkBonus = Math.floor(owned.reduce((acc, t) => acc + (t.atk || 0.20), 0));
  const starPct = Math.round(owned.reduce((acc, t) => acc + (t.starPct || 0.35), 0));

  const eqIds = getEquippedIdsForSubject(subject || "綜合", false);
  const equipped = eqIds.map(id => TREASURES.find(t => t.id === id)).filter(Boolean);

  const isMixedCtx = (!subject || subject === "綜合" || subject === "複習" || subject === "通用");
  let passiveDmgPct = 0;
  owned.forEach(t => {
    if ((t.passiveDmgPct || 0) > 0 && (isMixedCtx || t.subject === subject || t.subject === "通用")) {
      passiveDmgPct += t.passiveDmgPct;
    }
  });

  let fiftyUses = 0;
  let healUses = 0;
  let firstWrongShields = 0;
  let ultThreshold = 5;
  let hasUlt4 = false;
  let ultBoostAtk = 0;
  let freeHintUses = 0;
  let comboStarBonus = 0;
  let bondBoostBonus = 0;
  let perfectOrPurifyBonus = false;
  let equippedDmgPct = 0;
  let eggBoostPct = 0;
  let lootBagPct = 0;
  let sameSubjCount = 0;

  equipped.forEach(t => {
    if (t.skill === "fifty") fiftyUses += (t.rarity === "legendary" || t.rarity === "mythic") ? 3 : 2;
    else if (t.skill === "both") { fiftyUses += 2; healUses += 1; }
    if (t.skill === "heal") healUses += 1;
    if (t.skill === "firstWrong") firstWrongShields = 1;
    if (t.skill === "ult4") { ultThreshold = 4; hasUlt4 = true; }
    if (t.skill === "ultBoost") ultBoostAtk += 25;
    if (t.skill === "freeHint") freeHintUses += 1;
    if (t.skill === "comboStar") comboStarBonus += 3;
    if (t.skill === "bondBoost") bondBoostBonus += 2;
    if (t.skill === "perfectOrPurify") perfectOrPurifyBonus = true;
    const effDmg = getTreasureEffectiveDmgPct(t, subject);
    if (effDmg > 0) equippedDmgPct += effDmg;
    if (t.skill === "eggBoost") eggBoostPct += 25;
    if (t.skill === "lootBag") lootBagPct += 15;
    if (subject && subject !== "通用" && t.subject === subject) sameSubjCount += 1;
  });

  fiftyUses = Math.min(5, fiftyUses);
  healUses = Math.min(3, healUses);
  freeHintUses = Math.min(2, freeHintUses);
  bondBoostBonus = Math.min(4, bondBoostBonus);
  eggBoostPct = Math.min(50, eggBoostPct);
  lootBagPct = Math.min(30, lootBagPct);

  const isCinn = (typeof state !== "undefined" && state && state.hero === "cinnamon");
  const ult4CinnBonus = (isCinn && hasUlt4) ? 15 : 0;
  const effectiveUltThreshold = isCinn ? 4 : ultThreshold;

  const rawInternalDmgPct = Math.min(65, passiveDmgPct + equippedDmgPct);
  const resonance = !!(subject && subject !== "通用" && sameSubjCount >= 2);
  const dmgMult = Math.min(1.75, 1 + (rawInternalDmgPct / 100) + (resonance ? 0.10 : 0));

  const ms = getSubjectMilestoneBonuses(subject);
  const trShield = (state.training && state.training.shieldLv) ? state.training.shieldLv : 0;
  const trHint = (state.training && state.training.hintLv) ? state.training.hintLv : 0;

  return {
    ownedCount: owned.length,
    atkBonus: atkBonus + ms.atkBonus,
    starPct: starPct + (resonance ? 5 : 0),
    fiftyUses,
    healUses: healUses + Math.min(3, trShield),
    firstWrongShields: firstWrongShields + (trShield >= 5 ? 1 : 0),
    trainStartShieldBonus: trShield >= 4 ? 1 : 0,
    trainHintBonus: Math.ceil(trHint / 2),
    ultThreshold: effectiveUltThreshold,
    hasUlt4,
    ult4CinnBonus,
    ultBoostAtk,
    freeHintUses,
    comboStarBonus,
    bondBoostBonus,
    perfectOrPurifyBonus,
    passiveDmgPct,
    equippedDmgPct,
    critBonusPct: rawInternalDmgPct,
    dmgMult,
    eggBoostPct,
    lootBagPct,
    resonance,
    milestone: ms,
    equipped
  };
}

function rollTreasureDrop(stage) {
  if (typeof state.noDropStreak !== "number") state.noDropStreak = 0;
  if (typeof state.dupDropCount !== "number") state.dupDropCount = 0;
  if (!Array.isArray(state.bossFirstClearSubjects)) state.bossFirstClearSubjects = [];

  const subj = (stage && stage.subject) ? stage.subject : "國語";
  const tier = (stage && stage.tier) ? stage.tier : "normal";
  const isFinalBoss = !!(stage && (stage.isFinalBoss || Number(stage.stageNum) === 9 || (tier === "hero" && stage.isBoss)));
  const subjPool = TREASURES.filter(t => t.subject === subj && t.rarity !== "mythic");
  const genPool = TREASURES.filter(t => t.subject === "通用" && t.rarity !== "mythic");
  const ownedSet = new Set(state.treasures || []);

  // 1. 第 9 關大魔王每學科首次擊敗：100% 必掉該科未擁有之稀有／傳說寶物
  if (isFinalBoss && !state.bossFirstClearSubjects.includes(subj)) {
    state.bossFirstClearSubjects.push(subj);
    const firstCandidates = subjPool.filter(t => (t.rarity === "legendary" || t.rarity === "rare") && !ownedSet.has(t.id));
    const legFirst = firstCandidates.filter(t => t.rarity === "legendary");
    const chosenPool = legFirst.length > 0 ? legFirst : firstCandidates;
    if (chosenPool.length > 0) {
      const picked = chosenPool[Math.floor(Math.random() * chosenPool.length)];
      state.treasures.push(picked.id);
      state.noDropStreak = 0;
      syncEquippedTreasures(true);
      return { dropped: true, isNew: true, item: picked, firstBossGuarantee: true };
    }
  }

  const cbDrop = (stage && (stage.isBoss || tier === "hero")) ? getCollectionBonuses().dropBonus : 0;
  const msDrop = getSubjectMilestoneBonuses(subj).dropBonus;
  const petDrop = (typeof getActivePetBonuses === "function") ? getActivePetBonuses().dropBonus : 0;
  const baseRate = (isFinalBoss ? 0.60 : (tier === "hero" ? 0.48 : (tier === "elite" ? 0.38 : 0.30))) + cbDrop + msDrop + petDrop;
  // 2. 未掉落連敗保底 (noDropStreak >= 3)
  const guaranteed = state.noDropStreak >= 3;
  const dropped = guaranteed || Math.random() < baseRate;

  if (!dropped) {
    state.noDropStreak += 1;
    return { dropped: false, noDropStreak: state.noDropStreak };
  }

  state.noDropStreak = 0;
  const eligRarities = isFinalBoss ? ["rare", "legendary"]
    : (tier === "hero" ? ["rare", "legendary"]
    : (tier === "elite" ? ["common", "rare"] : ["common", "rare"]));

  const combinedEligPool = [...subjPool, ...genPool].filter(t => eligRarities.includes(t.rarity));
  const combinedEligUnowned = combinedEligPool.filter(t => !ownedSet.has(t.id));

  let picked = null;
  // 3. 重複保底 (dupDropCount >= 3)：從本科 + 通用未擁有池必出新寶物
  if (state.dupDropCount >= 3 && combinedEligUnowned.length > 0) {
    picked = combinedEligUnowned[Math.floor(Math.random() * combinedEligUnowned.length)];
    state.dupDropCount = 0;
  } else {
    // 4. 一般隨機：75% 科目 / 25% 通用（空池自動回落科目池），甜化稀有度權重
    const r = Math.random();
    let targetRarity = "common";
    if (isFinalBoss) targetRarity = r < 0.65 ? "legendary" : "rare";
    else if (tier === "hero") targetRarity = r < 0.45 ? "legendary" : "rare";
    else if (tier === "elite") targetRarity = r < 0.65 ? "rare" : "common";
    else targetRarity = r < 0.22 ? "rare" : "common";

    const useGeneral = Math.random() < 0.25;
    const genRPool = genPool.filter(t => t.rarity === targetRarity);
    const subjRPool = subjPool.filter(t => t.rarity === targetRarity);
    let finalPool = useGeneral ? (genRPool.length > 0 ? genRPool : subjRPool) : (subjRPool.length > 0 ? subjRPool : genRPool);
    if (finalPool.length === 0) finalPool = combinedEligPool;
    picked = finalPool[Math.floor(Math.random() * finalPool.length)];
  }

  if (!ownedSet.has(picked.id)) {
    state.treasures.push(picked.id);
    syncEquippedTreasures(true);
    return { dropped: true, isNew: true, item: picked };
  } else {
    const dupStars = picked.rarity === "legendary" ? 120 : (picked.rarity === "rare" ? 70 : 40);
    state.stars += dupStars;
    state.dupDropCount += 1;
    let extraEgg = false;
    const allSubjCommonOwned = subjPool.filter(t => t.rarity === "common").every(t => ownedSet.has(t.id));
    if (picked.rarity === "common" && allSubjCommonOwned && typeof addPetEggProgress === "function") {
      addPetEggProgress(1);
      extraEgg = true;
    }
    const poolFull = combinedEligUnowned.length === 0;
    if (poolFull) state.dupDropCount = 0;
    return { dropped: true, isNew: false, item: picked, dupCount: Math.min(3, state.dupDropCount), dupStars, extraEgg, poolFull };
  }
}

function renderBattleSkills() {
  const bFifty = document.getElementById("btn-skill-fifty");
  const bHeal = document.getElementById("btn-skill-heal");
  if (!battle || !bFifty || !bHeal) return;
  if (battle.fiftyLeft > 0) {
    bFifty.classList.remove("hidden");
    bFifty.textContent = `✂️ 刪錯 (${battle.fiftyLeft})`;
    const qNow = battle.questions && battle.questions[battle.qIndex];
    const optCount = qNow && Array.isArray(qNow.options) ? qNow.options.length : 4;
    const usedThisQ = Number(battle.usedFiftyThisQ || 0);
    bFifty.disabled = battle.answered || usedThisQ >= 2 || (optCount - usedThisQ <= 2) || !!battle.confidentActive;
  } else {
    bFifty.classList.add("hidden");
  }
  if (battle.healLeft > 0) {
    bHeal.classList.remove("hidden");
    bHeal.textContent = `💖 回復 +1 (${battle.healLeft})`;
    bHeal.disabled = battle.shields >= Math.min(getBattleVitalMeta(battle).hardCap, battle.baseMaxShields || 3);
  } else {
    bHeal.classList.add("hidden");
  }

  const bag = state.bag || {};
  const bCandy = document.getElementById("btn-bag-candy");
  const bShield = document.getElementById("btn-bag-shield");
  const bSkip = document.getElementById("btn-bag-skip");
  if (bCandy) {
    if ((bag.item_candy || 0) > 0 && !battle.candyActive) {
      bCandy.classList.remove("hidden");
      bCandy.textContent = `🍬 雙倍糖 (${bag.item_candy})`;
    } else {
      bCandy.classList.add("hidden");
    }
  }
  if (bShield) {
    if ((bag.item_shield || 0) > 0) {
      bShield.classList.remove("hidden");
      bShield.textContent = `🛡️ 備用盾 (${bag.item_shield})`;
      bShield.disabled = battle.shields >= getBattleVitalMeta(battle).hardCap;
    } else {
      bShield.classList.add("hidden");
    }
  }
  if (bSkip) {
    if ((bag.item_skip || 0) > 0) {
      bSkip.classList.remove("hidden");
      bSkip.textContent = `⚡ 跳題卡 (${bag.item_skip})`;
      bSkip.disabled = battle.answered;
    } else {
      bSkip.classList.add("hidden");
    }
  }

  const toggleBagBtn = document.getElementById("btn-toggle-bag");
  const bagDrawer = document.getElementById("battle-bag-drawer");
  if (toggleBagBtn) {
    const totalItems = (battle.fiftyLeft || 0)
      + (battle.healLeft || 0)
      + (!battle.candyActive ? (bag.item_candy || 0) : 0)
      + (bag.item_shield || 0)
      + (bag.item_skip || 0);
    const hasHealNow = (battle.healLeft > 0 && battle.shields < (battle.baseMaxShields || 3)) || ((bag.item_shield || 0) > 0);
    const lowShieldAlert = battle.shields <= 2 && hasHealNow && !battle.answered;
    if (totalItems > 0) {
      toggleBagBtn.classList.remove("hidden");
      if (lowShieldAlert) {
        toggleBagBtn.textContent = `💖 可補盾 (${totalItems})`;
        toggleBagBtn.className = "sanrio-btn bg-rose-100 hover:bg-rose-200 border-2 border-rose-400 text-rose-800 rounded-xl px-2.5 py-1 text-xs font-black whitespace-nowrap animate-pulse";
      } else {
        toggleBagBtn.innerHTML = (typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(`🎒 道具 (${totalItems})`, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5 shrink-0") : `🎒 道具 (${totalItems})`;
        toggleBagBtn.className = "sanrio-btn bg-purple-100 hover:bg-purple-200 border-2 border-purple-300 text-purple-900 rounded-xl px-2.5 py-1 text-xs font-black whitespace-nowrap";
      }
    } else {
      toggleBagBtn.classList.add("hidden");
      if (bagDrawer) bagDrawer.classList.add("hidden");
    }
  }
}

const STAGE_RECENT_LOCAL_KEY = "sanrio_rpg_stage_recent_v1";
function getStageRecentList(gradeCode, stageId) {
  const key = `${gradeCode || "G4"}_${stageId}`;
  try {
    const raw = localStorage.getItem(STAGE_RECENT_LOCAL_KEY);
    const map = raw ? JSON.parse(raw) : null;
    if (map && Array.isArray(map[key])) return map[key];
  } catch (e) {}
  if (state && state.recentAsked && Array.isArray(state.recentAsked[stageId])) {
    return state.recentAsked[stageId].slice();
  }
  return [];
}
function saveStageRecentList(gradeCode, stageId, hashList, cap) {
  const key = `${gradeCode || "G4"}_${stageId}`;
  try {
    const raw = localStorage.getItem(STAGE_RECENT_LOCAL_KEY);
    const map = (raw ? JSON.parse(raw) : null) || {};
    map[key] = Array.from(new Set(hashList)).slice(0, Math.max(12, cap));
    localStorage.setItem(STAGE_RECENT_LOCAL_KEY, JSON.stringify(map));
  } catch (e) {}
}

async function startStage(stageId) {
  const st = STAGES.find(s => s.id === stageId);
  if (!st) return;
  if (typeof MODULAR_GRADES !== "undefined" && MODULAR_GRADES.has(CLOUD_GRADE) && (!Array.isArray(st.questions) || st.questions.length === 0)) {
    await ensureSubjectBankLoaded(CLOUD_GRADE, st.subject);
  }
  // v6.50.16: 新鮮度優先洗牌袋（純本機 localStorage，記憶上限＝該關題數 80%）＋第 9 關全池抽題＋數學動態題保留名額
  const isFinalBoss = !!(st.isFinalBoss || Number(st.stageNum) === 9 || (st.tier === "hero" && st.isBoss));
  const normalizeQCore = (txt) => String(txt || "").replace(/^【[^】]+】\s*/g, "").replace(/^【[^】]+】\s*/g, "").trim();
  const dedupeByCore = (arr, excludeSet = null) => {
    const seen = new Set(excludeSet || []);
    const out = [];
    for (const q of (arr || [])) {
      if (!q || !q.q) continue;
      const c = normalizeQCore(q.q);
      if (seen.has(c)) continue;
      seen.add(c);
      out.push(q);
    }
    return out;
  };
  const ownPool = dedupeByCore(Array.isArray(st.questions) ? st.questions : []);
  const ownCoreSet = new Set(ownPool.map(q => normalizeQCore(q.q)));
  const repPool = (isFinalBoss && ownPool.length > 0)
    ? dedupeByCore(
        STAGES.filter(x => x.subject === st.subject && x.id !== st.id && Array.isArray(x.questions) && x.questions.length > 0)
          .flatMap(x => x.questions),
        ownCoreSet
      )
    : [];

  const masteredSet = new Set((state.stageMastery && state.stageMastery[st.id]) ? state.stageMastery[st.id] : []);
  const prevRecentArr = getStageRecentList(CLOUD_GRADE, st.id);
  const recentRankMap = new Map();
  prevRecentArr.forEach((h, idx) => { if (!recentRankMap.has(h)) recentRankMap.set(h, idx); });
  const isMasteredQ = (q) => masteredSet.has(qHash(q.q)) || masteredSet.has(q.q);
  const getRecentRank = (q) => {
    const h = qHash(normalizeQCore(q.q));
    return recentRankMap.has(h) ? recentRankMap.get(h) : -1;
  };
  const isRecentQ = (q) => getRecentRank(q) >= 0;
  const sortOldestRecent = (arr) => arr.slice().sort((a, b) => getRecentRank(b) - getRecentRank(a));
  const getTier = (q) => (q && (q.tier === "easy" || q.tier === "hard")) ? q.tier : "mid";

  const totalWanted = isFinalBoss ? 8 : 6;
  const dynCount = st.subject === "數學" ? (isFinalBoss ? 2 : 1) : 0;
  const wantStatic = totalWanted - dynCount;
  const repWanted = (isFinalBoss && repPool.length > 0) ? Math.min(2, Math.floor(wantStatic * 0.35)) : 0;
  const ownWanted = wantStatic - repWanted;

  // 新鮮度優先於難度配額：先取未寫過且非近期 → 已寫過但非近期 → 最久遠的近期題，避免少數 hard 題場場重考
  const pickFromPoolWithFreshness = (pool, count, pattern, globalUsedCores) => {
    const b0 = shuffle(pool.filter(q => !isMasteredQ(q) && !isRecentQ(q)));
    const b1 = shuffle(pool.filter(q => isMasteredQ(q) && !isRecentQ(q)));
    const b2 = sortOldestRecent(pool.filter(q => !isMasteredQ(q) && isRecentQ(q)));
    const b3 = sortOldestRecent(pool.filter(q => isMasteredQ(q) && isRecentQ(q)));
    const freshList = [...b0, ...b1];
    const staleList = [...b2, ...b3];
    const chosen = [];
    const pickOne = (wantTier) => {
      const tierOrder = wantTier === "hard" ? ["hard", "mid", "easy"]
        : (wantTier === "easy" ? ["easy", "mid", "hard"] : ["mid", "easy", "hard"]);
      for (const list of [freshList, staleList]) {
        for (const t of tierOrder) {
          for (const q of list) {
            const c = normalizeQCore(q.q);
            if (!globalUsedCores.has(c) && getTier(q) === t) {
              globalUsedCores.add(c);
              return q;
            }
          }
        }
      }
      return null;
    };
    for (let i = 0; i < count; i++) {
      const wantT = pattern[i % pattern.length];
      const item = pickOne(wantT);
      if (item) chosen.push(item);
    }
    return chosen;
  };

  const usedCores = new Set();
  const basePattern = isFinalBoss
    ? ["easy", "mid", "hard", "mid", "easy", "mid", "mid", "hard"]
    : ["easy", "mid", "hard", "easy", "mid", "hard"];
  const pickedStatic = pickFromPoolWithFreshness(ownPool, ownWanted, basePattern, usedCores);
  if (repWanted > 0) {
    const repChosen = pickFromPoolWithFreshness(repPool, repWanted, ["mid", "easy", "hard"], usedCores);
    pickedStatic.push(...repChosen);
  }
  if (pickedStatic.length < wantStatic) {
    const extraNeeded = wantStatic - pickedStatic.length;
    pickedStatic.push(...pickFromPoolWithFreshness([...ownPool, ...repPool], extraNeeded, basePattern, usedCores));
  }

  // 數學動態題保證名額（一般關 1 題、第 9 關 2 題且第 2 題跨單元抽樣不撞型）
  const pickedDyn = [];
  if (st.subject === "數學" && dynCount > 0) {
    const bossOtherIds = ["S1", "S2", "S3", "S4", "S5", "S6", "S7", "S8"];
    for (let dIdx = 0; dIdx < dynCount; dIdx++) {
      const srcId = (isFinalBoss && dIdx > 0) ? bossOtherIds[Math.floor(Math.random() * bossOtherIds.length)] : st.id;
      for (let tries = 0; tries < 24; tries++) {
        const cand = generateDynamicMathQuestion(srcId);
        const c = normalizeQCore(cand.q);
        if (!usedCores.has(c)) {
          usedCores.add(c);
          cand.tier = cand.tier || "mid";
          pickedDyn.push(cand);
          break;
        }
      }
    }
  }

  // 溫和難度交錯排列（easy -> mid -> hard）並將數學動態題穿插於中段
  const tierRank = { easy: 0, mid: 1, hard: 2 };
  const orderedStatic = pickedStatic.slice().sort((a, b) => (tierRank[getTier(a)] ?? 1) - (tierRank[getTier(b)] ?? 1));
  const picked = [];
  if (orderedStatic.length >= 4) {
    const half = Math.ceil(orderedStatic.length / 2);
    for (let i = 0; i < half; i++) {
      if (orderedStatic[i]) picked.push(orderedStatic[i]);
      if (orderedStatic[i + half]) picked.push(orderedStatic[i + half]);
    }
  } else {
    picked.push(...orderedStatic);
  }
  pickedDyn.forEach((dq, idx) => {
    const pos = Math.min(picked.length, idx === 0 ? Math.min(2, picked.length) : Math.max(picked.length - 1, 1));
    picked.splice(pos, 0, dq);
  });

  // 本機洗牌袋記錄（僅記靜態題，上限為該關唯一題數之 80%，不進雲端存檔）
  const recentCap = Math.max(12, Math.min(36, Math.floor(ownPool.length * 0.8)));
  const staticHashes = picked.filter(q => !q.isDynamic).map(q => qHash(normalizeQCore(q.q)));
  saveStageRecentList(CLOUD_GRADE, st.id, [...staticHashes, ...prevRecentArr], recentCap);
  if (state.recentAsked) delete state.recentAsked;
  const selectedQs = picked.map(prepareQuestion);

  applyAutoCaptainForContext(st.subject, "stage");
  activateSubjectLoadout(st.subject);
  const _baseStageHp = isFinalBoss ? 720 : (st.tier === "hero" ? 480 : (st.tier === "elite" ? 320 : 180));
  const _estStageAtk = (typeof getTowerPlayerBaseAtk === "function") ? getTowerPlayerBaseAtk(st.subject) : 45;
  const maxHp = isFinalBoss
    ? Math.max(_baseStageHp, Math.min(1600, Math.round(_estStageAtk * 7.2)))
    : (st.tier === "hero" ? Math.max(_baseStageHp, Math.min(960, Math.round(_estStageAtk * 4.5))) : _baseStageHp);
  const tb = getTreasureBonuses(st.subject);
  const cb = getCollectionBonuses();
  const pochaccoShieldBonus = (state.hero === "pochacco" && (st.subject === "數學" || st.subject === "自然")) ? 1 : 0;
  const petStartSh = (typeof getActivePetBonuses === "function") ? (getActivePetBonuses().startShieldBonus || 0) : 0;
  const initSh = 3 + cb.startShieldBonus + pochaccoShieldBonus + petStartSh;
  battle = {
    mode: "stage",
    stage: st,
    isFinalBoss,
    questions: selectedQs,
    qIndex: 0,
    monsterMaxHp: maxHp,
    monsterHp: maxHp,
    bossPhase: 1,
    bossShieldHits: 0,
    bossShieldBroken: false,
    bossShieldBonus: 0,
    baseMaxShields: initSh,
    shields: initSh,
    wrongCount: 0,
    combo: 0,
    answered: false,
    usedFiftyThisQ: false,
    fiftyLeft: tb.fiftyUses,
    healLeft: Math.min(2 + (cb.shieldSet ? 1 : 0), tb.healUses + cb.healBonus),
    firstWrongLeft: tb.firstWrongShields,
    ultThreshold: tb.ultThreshold || 4,
    subjectDmgMult: tb.dmgMult,
    subjectResonance: tb.resonance,
    eggBoostPct: tb.eggBoostPct,
    lootBagPct: tb.lootBagPct,
    hintLeft: 1 + (tb.freeHintUses || 0) + cb.hintBonus + Math.ceil(((state.training && state.training.hintLv) || 0) / 2) + ((typeof getActivePetBonuses === "function") ? (getActivePetBonuses().hintBonus || 0) : 0), hintCountedThisBattle: 0, hintOpenedAt: 0,
    usedHintThisQ: false,
    luckyQIdx: selectedQs.length >= 3 ? (1 + Math.floor(Math.random() * (selectedQs.length - 2))) : -1,
    luckyPrizeType: Math.random() < 0.55 ? "stars" : "egg",
    confidentUsed: false,
    confidentActive: false,
    stageAllies: (typeof buildStageAllyRoster === "function") ? buildStageAllyRoster() : [],
    stageAllyBoostActive: false,
    stageAllyBoostName: "",
    stageGutsUsed: false,
    bonusStars: 0,
    bonusEgg: 0,
    bonusBond: 0,
    bonusLogs: []
  };
  openBattleView();
}

function startPurifyMode() {
  if (state.wrongBank.length === 0) {
    showModal("✨ 重溫道場", `
      <div class="text-center py-6 space-y-3">
        <img src="${ASSETS.iconModalWish}" alt="" class="w-20 h-20 mx-auto object-contain sprite-cutout" />
        <div class="text-lg font-black text-emerald-700">太棒了！目前沒有需要淨化的錯題！</div>
        <p class="text-sm text-stone-600">如果在冒險中有答錯的題目，它們會變成迷霧小怪來到這裡，重新答對就能淨化並獲得雙倍星星喔！</p>
      </div>
    `, false, { backToSpecial: true });
    return;
  }
  applyAutoCaptainForContext("綜合", "purify");
  activateSubjectLoadout("綜合");
  const tbPurify = getTreasureBonuses("綜合");
  const qs = state.wrongBank.slice(0, 6).map(prepareQuestion);
  battle = {
    mode: "purify",
    subjectDmgMult: tbPurify.dmgMult || 1,
    purifiedInBattle: 0,
    stage: {
      id: "PURIFY", subject: "複習", name: "重溫道場",
      monsterName: "迷霧橡皮擦小精靈", monsterImg: ASSETS.purify_spirit, isBoss: false, reward: "t7"
    },
    questions: qs,
    qIndex: 0,
    monsterMaxHp: qs.length * 20,
    monsterHp: qs.length * 20,
    baseMaxShields: 3 + getCollectionBonuses().startShieldBonus + ((typeof getActivePetBonuses === "function") ? (getActivePetBonuses().startShieldBonus || 0) : 0),
    shields: 3 + getCollectionBonuses().startShieldBonus + ((typeof getActivePetBonuses === "function") ? (getActivePetBonuses().startShieldBonus || 0) : 0),
    wrongCount: 0,
    combo: 0,
    answered: false,
    usedFiftyThisQ: 0,
    fiftyLeft: getTreasureBonuses().fiftyUses,
    healLeft: Math.min(3 + (getCollectionBonuses().shieldSet ? 1 : 0), getTreasureBonuses().healUses + getCollectionBonuses().healBonus),
    ultThreshold: getTreasureBonuses().ultThreshold || 4,
    hintLeft: 1 + (getTreasureBonuses().freeHintUses || 0) + getCollectionBonuses().hintBonus + Math.ceil(((state.training && state.training.hintLv) || 0) / 2) + ((typeof getActivePetBonuses === "function") ? (getActivePetBonuses().hintBonus || 0) : 0), hintCountedThisBattle: 0, hintOpenedAt: 0,
    usedHintThisQ: false
  };
  openBattleView();
}

function applyMonsterVisualEffects(stage, mode = "stage") {
  const wrap = document.getElementById("monster-wrap");
  const img = document.getElementById("battle-monster-img");
  const auraLayer = document.getElementById("monster-aura-layer");
  const partLayer = document.getElementById("monster-particles-layer");
  if (!wrap || !auraLayer || !partLayer) return;

  const _twF = (mode === "tower" && typeof battle !== "undefined" && battle) ? (battle.towerDisplayFloor || battle.towerFloor || 1) : 1;
  const isFinalBoss = stage && (
    (mode === "stage" && (stage.isFinalBoss || Number(stage.stageNum) === 9 || (stage.tier === "hero" && stage.isBoss)))
    || (mode === "dungeon" && !!stage.isBoss)
    || (mode === "tower" && !!stage.isBoss && (_twF % 50 === 0))
  );
  const visualTier = isFinalBoss ? "finalBoss"
    : ((mode === "stage" && stage && stage.tier === "hero") || mode === "dungeon" || (mode === "tower" && stage && stage.isBoss && _twF >= 25) ? "hero"
    : ((mode === "stage" && stage && stage.tier === "elite") || (mode === "tower" && stage && stage.isBoss) ? "elite" : "normal"));

  // 1.6 倍階梯體型（普通 80px → 菁英 96px → 英雄 112px → 魔王 128px；電腦版 112→136→160→184px）
  const sizeClasses = {
    normal: "w-20 h-20 sm:w-28 sm:h-28",
    elite: "w-24 h-24 sm:w-[136px] sm:h-[136px]",
    hero: "w-28 h-28 sm:w-40 sm:h-40",
    finalBoss: "w-32 h-32 sm:w-[184px] sm:h-[184px]"
  };
  wrap.className = `${sizeClasses[visualTier]} shrink-0 origin-bottom anim-monster-idle relative flex items-end justify-center`;

  const themes = {
    "國語": { glow: "rgba(244,114,182,0.58)", ring1: "#ec4899", ring2: "#f9a8d4", particles: ["🌸", "✿", "💮", "🌸", "✿", "✨"] },
    "數學": { glow: "rgba(56,189,248,0.58)", ring1: "#0284c7", ring2: "#7dd3fc", particles: ["✦", "◈", "⚙️", "✦", "◈", "✨"] },
    "自然": { glow: "rgba(52,211,153,0.58)", ring1: "#059669", ring2: "#6ee7b7", particles: ["🍃", "✨", "🌿", "🍃", "🌱", "✨"] },
    "社會": { glow: "rgba(251,191,36,0.58)", ring1: "#d97706", ring2: "#fcd34d", particles: ["⭐", "🧭", "✦", "⭐", "✨", "🧭"] },
    "英文": { glow: "rgba(168,85,247,0.58)", ring1: "#7c3aed", ring2: "#d8b4fe", particles: ["✧", "🪄", "✨", "✧", "⭐", "🪄"] },
    "重溫": { glow: "rgba(45,212,191,0.58)", ring1: "#0d9488", ring2: "#99f6e4", particles: ["🫧", "✨", "🌿", "🫧", "💫", "✨"] },
    "綜合": { glow: "rgba(251,146,60,0.56)", ring1: "#ea580c", ring2: "#fdba74", particles: ["🌟", "🔮", "✨", "🌟", "💫", "🔮"] }
  };
  const subj = (stage && stage.subject) ? stage.subject : (mode === "purify" ? "重溫" : "綜合");
  const th = themes[subj] || (mode === "purify" ? themes["重溫"] : themes["綜合"]);

  if (img) {
    img.style.setProperty("--aura-color", th.glow);
    img.classList.toggle("monster-boss-glow", visualTier === "finalBoss" || visualTier === "hero");
  }

  if (visualTier === "normal") {
    auraLayer.innerHTML = `<div class="monster-aura-glow w-[104%] h-[104%] rounded-full opacity-45" style="background: radial-gradient(circle, ${th.glow} 0%, rgba(255,255,255,0) 68%);"></div>`;
    partLayer.innerHTML = "";
    return;
  }

  if (visualTier === "elite") {
    auraLayer.innerHTML = `
      <div class="monster-aura-glow w-[112%] h-[112%] rounded-full" style="background: radial-gradient(circle, ${th.glow} 0%, rgba(255,255,255,0) 70%);"></div>
    `;
    partLayer.innerHTML = `
      <span class="monster-fx-particle text-xs sm:text-sm" style="top: 4%; left: -8%; animation-delay: 0s;">${th.particles[0]}</span>
      <span class="monster-fx-particle text-xs sm:text-sm" style="top: 10%; right: -8%; animation-delay: 0.9s;">${th.particles[1]}</span>
    `;
  } else if (visualTier === "hero") {
    auraLayer.innerHTML = `
      <div class="monster-aura-glow absolute w-[118%] h-[118%] rounded-full" style="background: radial-gradient(circle, ${th.glow} 0%, rgba(255,255,255,0) 72%);"></div>
      <div class="monster-magic-ring-cw absolute w-[108%] h-[108%] rounded-full border-2 border-dashed opacity-75" style="border-color: ${th.ring1};"></div>
    `;
    partLayer.innerHTML = `
      <span class="monster-fx-particle text-xs sm:text-base" style="top: -4%; left: -8%; animation-delay: 0s;">${th.particles[0]}</span>
      <span class="monster-fx-particle text-xs sm:text-base" style="top: 2%; right: -8%; animation-delay: 0.6s;">${th.particles[1]}</span>
      <span class="monster-fx-particle text-xs sm:text-sm" style="bottom: 18%; left: -6%; animation-delay: 1.2s;">${th.particles[2]}</span>
      <span class="monster-fx-particle text-xs sm:text-sm" style="bottom: 22%; right: -6%; animation-delay: 1.7s;">${th.particles[3]}</span>
    `;
  } else {
    // finalBoss: 雙層反向旋轉魔法陣 ＋ 6 顆科目屬性微粒
    auraLayer.innerHTML = `
      <div class="monster-aura-glow absolute w-[124%] h-[124%] rounded-full" style="background: radial-gradient(circle, ${th.glow} 0%, rgba(255,255,255,0) 74%);"></div>
      <div class="monster-magic-ring-cw absolute w-[112%] h-[112%] rounded-full border-[2.5px] border-dashed opacity-85" style="border-color: ${th.ring1};"></div>
      <div class="monster-magic-ring-ccw absolute w-[94%] h-[94%] rounded-full border-2 border-dotted opacity-90" style="border-color: ${th.ring2};"></div>
    `;
    partLayer.innerHTML = `
      <span class="monster-fx-particle text-sm sm:text-base" style="top: -6%; left: -8%; animation-delay: 0s;">${th.particles[0]}</span>
      <span class="monster-fx-particle text-sm sm:text-base" style="top: -4%; right: -8%; animation-delay: 0.45s;">${th.particles[1]}</span>
      <span class="monster-fx-particle text-xs sm:text-sm" style="top: 38%; left: -6%; animation-delay: 0.9s;">${th.particles[2]}</span>
      <span class="monster-fx-particle text-xs sm:text-sm" style="top: 40%; right: -6%; animation-delay: 1.35s;">${th.particles[3]}</span>
      <span class="monster-fx-particle text-xs sm:text-sm" style="bottom: 10%; left: -6%; animation-delay: 1.75s;">${th.particles[4]}</span>
      <span class="monster-fx-particle text-xs sm:text-sm" style="bottom: 12%; right: -6%; animation-delay: 2.1s;">${th.particles[5]}</span>
    `;
  }
}

function setBattleMonsterImage(url) {
  const img = document.getElementById("battle-monster-img");
  if (!img || !url) return;
  if (img.getAttribute("data-loaded-src") === url && img.complete) {
    img.style.opacity = "1";
    return;
  }
  img.style.transition = "opacity 140ms ease";
  img.style.opacity = "0";
  img.onload = () => {
    img.setAttribute("data-loaded-src", url);
    img.style.opacity = "1";
  };
  img.onerror = () => { img.style.opacity = "1"; };
  img.src = url;
  if (img.complete) {
    img.setAttribute("data-loaded-src", url);
    img.style.opacity = "1";
  }
}


function stopAllTtsAndAudio() {
  try {
    if (typeof _enPlaySeq !== "undefined") _enPlaySeq += 1;
  } catch (e) {}
  try {
    if (typeof _enAudioPlayer !== "undefined" && _enAudioPlayer && !_enAudioPlayer.paused) {
      _enAudioPlayer.pause();
      _enAudioPlayer.currentTime = 0;
    }
  } catch (e) {}
  try {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  } catch (e) {}
  try {
    if (typeof activeUtterance !== "undefined") activeUtterance = null;
  } catch (e) {}
}

// v6.50.54: 無限塔 8 色星域輪迴 × 無限階級動態光環（201F+／401F+ 零新圖・60fps 輕量特效）
const TOWER_INNER_PALETTES = [
  { key: "amethyst",     label: "紫晶星穹", guardName: "星穹紫晶守衛", bossName: "紫晶星穹鳳凰王", grandName: "終極紫晶鳳凰王", hue: 25,  sat: 1.15, bri: 1.00, glow: "rgba(168,85,247,0.58)", ring1: "#a855f7", ring2: "#e9d5ff" },
  { key: "emerald",      label: "蒼翠星雲", guardName: "星雲翡翠守衛", bossName: "翡翠星穹鳳凰王", grandName: "終極翡翠鳳凰王", hue: 115, sat: 1.12, bri: 1.00, glow: "rgba(16,185,129,0.56)", ring1: "#10b981", ring2: "#a7f3d0" },
  { key: "crimson",      label: "緋紅星焰", guardName: "星焰紅蓮守衛", bossName: "緋紅星穹鳳凰王", grandName: "終極緋紅鳳凰王", hue: -32, sat: 1.22, bri: 1.00, glow: "rgba(244,63,94,0.58)",  ring1: "#f43f5e", ring2: "#fecdd3" },
  { key: "prism",        label: "幻彩星鑽", guardName: "星鑽幻彩守衛", bossName: "幻彩星穹鳳凰王", grandName: "終極星鑽鳳凰王", hue: 195, sat: 1.25, bri: 1.06, glow: "rgba(56,189,248,0.68)", ring1: "#38bdf8", ring2: "#e0f2fe" },
  { key: "amberGold",    label: "晨曦流金", guardName: "流金晨曦守衛", bossName: "流金星穹鳳凰王", grandName: "終極流金鳳凰王", hue: 52,  sat: 1.18, bri: 1.05, glow: "rgba(245,158,11,0.62)", ring1: "#f59e0b", ring2: "#fef3c7" },
  { key: "sakuraAurora", label: "櫻雪極光", guardName: "極光櫻雪守衛", bossName: "櫻雪極光鳳凰王", grandName: "終極櫻雪鳳凰王", hue: -58, sat: 1.20, bri: 1.07, glow: "rgba(244,114,182,0.64)", ring1: "#f472b6", ring2: "#fce7f3" },
  { key: "abyssal",      label: "深海星淵", guardName: "星淵碧藍守衛", bossName: "星淵碧藍鳳凰王", grandName: "終極星淵鳳凰王", hue: 162, sat: 1.24, bri: 0.99, glow: "rgba(14,165,233,0.64)", ring1: "#0284c7", ring2: "#bae6fd" },
  { key: "nebulaAmber",  label: "琥珀星雲", guardName: "琥珀星雲守衛", bossName: "琥珀星雲鳳凰王", grandName: "終極琥珀鳳凰王", hue: -14, sat: 1.28, bri: 1.05, glow: "rgba(251,146,60,0.66)", ring1: "#ea580c", ring2: "#ffedd5" }
];

const TOWER_BOSS_AFFIX_POOL = [
  { id: "mist",   icon: "🌫️", name: "迷霧結界" },
  { id: "armor",  icon: "🛡️", name: "堅硬星甲" },
  { id: "frenzy", icon: "🔥", name: "狂暴氣場" }
];

function ensureTowerReincarnationStyles_() {
  if (typeof document === "undefined" || document.getElementById("tower-reincarnation-fx")) return;
  const st = document.createElement("style");
  st.id = "tower-reincarnation-fx";
  st.textContent = `
    @keyframes towerPrismPulse {
      0%, 100% { filter: var(--tw-base-filter) drop-shadow(0 0 12px var(--tw-glow-1, rgba(56,189,248,0.62))); }
      50%      { filter: var(--tw-base-filter) drop-shadow(0 0 22px var(--tw-glow-2, rgba(244,114,182,0.72))); }
    }
    @keyframes towerAuroraBreath {
      0%, 100% { filter: var(--tw-base-filter) drop-shadow(0 0 14px var(--tw-glow-1, rgba(168,85,247,0.72))) drop-shadow(0 0 26px var(--tw-glow-2, rgba(56,189,248,0.45))); }
      50%      { filter: var(--tw-base-filter) drop-shadow(0 0 22px var(--tw-glow-2, rgba(244,114,182,0.78))) drop-shadow(0 0 32px var(--tw-glow-1, rgba(251,191,36,0.55))); }
    }
    @keyframes towerRingSpinCW  { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    @keyframes towerRingSpinCCW { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
    #battle-monster-img.tower-fx-prism  { animation: towerPrismPulse 3.6s ease-in-out infinite; }
    #battle-monster-img.tower-fx-aurora { animation: towerAuroraBreath 3.0s ease-in-out infinite; }
    .tower-reinc-ring-cw  { animation: towerRingSpinCW 14s linear infinite; pointer-events: none; }
    .tower-reinc-ring-ccw { animation: towerRingSpinCCW 10s linear infinite; pointer-events: none; }
  `;
  document.head.appendChild(st);
}

function toRomanTowerTier_(num) {
  const n = Math.max(1, Math.floor(Number(num) || 1));
  if (n > 20) return String(n);
  const map = [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  let rem = n, out = "";
  for (const [val, sym] of map) {
    while (rem >= val) { out += sym; rem -= val; }
  }
  return out;
}

function getTowerBossAffixes(b) {
  if (!b) return [];
  if (Array.isArray(b.towerBossAffixes) && b.towerBossAffixes.length > 0) return b.towerBossAffixes.filter(Boolean);
  if (b.towerBossAffix) return [b.towerBossAffix];
  return [];
}

function hasTowerBossAffix(b, id) {
  return getTowerBossAffixes(b).some(a => a && a.id === id);
}

function getTowerInnerTheme(floor) {
  const f = Number(floor) || 1;
  if (f <= 50) return null;
  const idx = Math.floor((f - 51) / 50) % TOWER_INNER_PALETTES.length;
  const p = TOWER_INNER_PALETTES[idx];
  const cycleTier = Math.floor((f - 1) / 400) + 1; // 1–400F=1, 401–800F=2(II), 801–1200F=3(III)...
  const tierBadge = cycleTier >= 2 ? `✦${toRomanTowerTier_(cycleTier)}` : "";
  const hueShift = (p.hue + (cycleTier - 1) * 11) % 360;
  const satBoost = Math.min(1.42, p.sat + (cycleTier - 1) * 0.04).toFixed(2);
  const baseFilter = `hue-rotate(${hueShift}deg) saturate(${satBoost}) brightness(${p.bri})`;
  const filter = `${baseFilter} drop-shadow(0 0 ${cycleTier >= 2 ? 14 : 12}px ${p.glow})`;
  const fxMode = f >= 401 ? "aurora" : (f >= 301 ? "ring" : (f >= 201 ? "prism" : "none"));
  const pfx = tierBadge ? `${tierBadge} ` : "";
  return {
    key: p.key,
    label: `${pfx}${p.label}`,
    rawLabel: p.label,
    cycleTier,
    tierBadge,
    fxMode,
    guardName: `${pfx}${p.guardName}`,
    bossName: `👑 ${pfx}${p.bossName}`,
    grandName: `👑 ${pfx}${p.grandName}`,
    baseFilter,
    filter,
    glow: p.glow,
    ring1: p.ring1,
    ring2: p.ring2
  };
}

function getTowerBossMeta(floor) {
  const f = Number(floor) || 1;
  if (f > 50) {
    const th = getTowerInnerTheme(f);
    const isGrand = (f % 50 === 0);
    return {
      tier: isGrand ? 3 : 2,
      name: isGrand ? th.grandName : th.bossName,
      img: isGrand
        ? ((typeof ASSETS !== "undefined" && ASSETS.tower_phoenix_ultimate) ? ASSETS.tower_phoenix_ultimate : ASSETS.tower_phoenix)
        : ((typeof ASSETS !== "undefined" && ASSETS.tower_phoenix_king) ? ASSETS.tower_phoenix_king : ASSETS.tower_phoenix),
      scaleCls: isGrand ? "tower-boss-t3" : "tower-boss-t2c",
      baseFilter: th.baseFilter,
      filterCss: th.filter,
      fxMode: th.fxMode,
      glow: th.glow,
      ring1: th.ring1,
      ring2: th.ring2,
      cycleTier: th.cycleTier,
      tierBadge: th.tierBadge
    };
  }
  if (f >= 50) {
    return {
      tier: 3,
      name: "👑 終極星穹大鳳凰王",
      img: (typeof ASSETS !== "undefined" && ASSETS.tower_phoenix_ultimate) ? ASSETS.tower_phoenix_ultimate : ASSETS.tower_phoenix,
      scaleCls: "tower-boss-t3",
      baseFilter: "",
      filterCss: "",
      fxMode: "none",
      glow: "",
      ring1: "",
      ring2: "",
      cycleTier: 1,
      tierBadge: ""
    };
  }
  if (f >= 25) {
    const scaleCls = f >= 45 ? "tower-boss-t2d" : (f >= 40 ? "tower-boss-t2c" : (f >= 35 ? "tower-boss-t2b" : "tower-boss-t2"));
    return {
      tier: 2,
      name: "👑 星穹鳳凰王",
      img: (typeof ASSETS !== "undefined" && ASSETS.tower_phoenix_king) ? ASSETS.tower_phoenix_king : ASSETS.tower_phoenix,
      scaleCls,
      baseFilter: "",
      filterCss: "",
      fxMode: "none",
      glow: "",
      ring1: "",
      ring2: "",
      cycleTier: 1,
      tierBadge: ""
    };
  }
  return {
    tier: 1,
    name: "👑 星穹小鳳凰王",
    img: ASSETS.tower_phoenix,
    scaleCls: "tower-boss-t1",
    baseFilter: "",
    filterCss: "",
    fxMode: "none",
    glow: "",
    ring1: "",
    ring2: "",
    cycleTier: 1,
    tierBadge: ""
  };
}

function applyTowerBossScale(b) {
  ensureTowerReincarnationStyles_();
  const img = document.getElementById("battle-monster-img");
  const auraLayer = document.getElementById("monster-aura-layer");
  const oldRing = document.getElementById("tower-reincarnation-ring");
  if (oldRing) oldRing.remove();
  if (!img) return;
  img.classList.remove("tower-boss-t1", "tower-boss-t2", "tower-boss-t2b", "tower-boss-t2c", "tower-boss-t2d", "tower-boss-t3", "tower-fx-prism", "tower-fx-aurora");
  img.style.filter = "";
  img.style.removeProperty("--tw-base-filter");
  img.style.removeProperty("--tw-glow-1");
  img.style.removeProperty("--tw-glow-2");
  if (!b || b.mode !== "tower") return;
  const f = b.towerDisplayFloor || b.towerFloor || 1;
  const th = getTowerInnerTheme(f);
  if (b.stage && b.stage.isBoss) {
    const meta = getTowerBossMeta(f);
    img.classList.add(meta.scaleCls);
    if (meta.filterCss) img.style.filter = meta.filterCss;
  } else if (th && th.filter) {
    img.style.filter = th.filter;
  }
  if (th) {
    if (th.fxMode === "prism" || th.fxMode === "aurora") {
      img.style.setProperty("--tw-base-filter", th.baseFilter || "none");
      img.style.setProperty("--tw-glow-1", th.glow);
      img.style.setProperty("--tw-glow-2", th.ring2 || th.glow);
      img.classList.add(th.fxMode === "aurora" ? "tower-fx-aurora" : "tower-fx-prism");
    }
    if (auraLayer && (th.fxMode === "ring" || th.fxMode === "aurora")) {
      const rWrap = document.createElement("div");
      rWrap.id = "tower-reincarnation-ring";
      rWrap.className = "absolute inset-0 flex items-center justify-center pointer-events-none";
      const outerSz = (b.stage && b.stage.isBoss) ? "118%" : "108%";
      const innerSz = (b.stage && b.stage.isBoss) ? "98%" : "90%";
      rWrap.innerHTML = th.fxMode === "aurora"
        ? `<div class="tower-reinc-ring-cw absolute rounded-full border-2 border-dashed opacity-80" style="width:${outerSz};height:${outerSz};border-color:${th.ring1};box-shadow:0 0 14px ${th.glow};"></div>
           <div class="tower-reinc-ring-ccw absolute rounded-full border-2 border-dotted opacity-85" style="width:${innerSz};height:${innerSz};border-color:${th.ring2};"></div>`
        : `<div class="tower-reinc-ring-cw absolute rounded-full border-2 border-dashed opacity-75" style="width:${outerSz};height:${outerSz};border-color:${th.ring1};"></div>`;
      auraLayer.appendChild(rWrap);
    }
  }
}

// v6.47.0 無限塔：動態計算玩家「純角色平 A 基準力」（不含大招、不含鳳凰剋星、不含小夥伴）
function getTowerPlayerBaseAtk(subj) {
  try {
    const curHeroObj = (typeof HEROES !== "undefined" && HEROES[state.hero]) ? HEROES[state.hero] : { bonusSubjects: [] };
    const isCinnSpecial = (state.hero === "cinnamon");
    const captainMult = isCinnSpecial ? 1.10 : 1.0;
    const tb = (typeof getTreasureBonuses === "function") ? getTreasureBonuses(subj && subj !== "ALL" ? subj : "") : { atkBonus: 0, dmgMult: 1 };
    const tr = (state && state.training) ? state.training : { atkLv: 0 };
    const cb = (typeof getCollectionBonuses === "function") ? getCollectionBonuses() : { atkBonus: 0 };
    const petB = (typeof getActivePetBonuses === "function") ? getActivePetBonuses() : { atkBonus: 0, dmgPct: 0 };
    const lvAtk = (typeof getLevelAtkBonus === "function") ? getLevelAtkBonus() : 0;
    const raw = 25 + (tb.atkBonus || 0) + (cb.atkBonus || 0) + (tr.atkLv || 0) * 3 + lvAtk + (petB.atkBonus || 0);
    return Math.max(25, Math.round(raw * captainMult * (tb.dmgMult || 1) * (1 + (petB.dmgPct || 0) / 100)));
  } catch (e) {
    return 35;
  }
}

function getTowerChallengeTier(estAtk) {
  const a = Number(estAtk) || 35;
  if (a >= 95) return { tier: 2, label: "頂配星穹王", bonus50Stars: 40, bonus50Exp: 50, bonusMidStars: 10 };
  if (a >= 60) return { tier: 1, label: "高階星穹王", bonus50Stars: 20, bonus50Exp: 25, bonusMidStars: 5 };
  return { tier: 0, label: "", bonus50Stars: 0, bonus50Exp: 0, bonusMidStars: 0 };
}

// v6.47.0 無限塔 4 位小夥伴徽章應援小隊（優先挑選已解鎖小屋寵物，不足由助陣夥伴補齊）
const TOWER_ALLY_CATALOG = [
  { id: "pet_hood_dog", name: "戴帽小汪", img: "./assets/images/icons/icon_emblem_dog.webp" },
  { id: "pet_mint_hamster", name: "薄荷小倉鼠", img: "./assets/images/icons/icon_emblem_mint_hamster.webp" },
  { id: "pet_chinchilla", name: "薰衣草龍貓", img: "./assets/images/icons/icon_emblem_chinchilla.webp" },
  { id: "pet_cloud_duck", name: "星光小鴨鴨", img: "./assets/images/icons/icon_emblem_duck.webp" },
  { id: "pet_star_unicorn", name: "星夜獨角獸", img: "./assets/images/icons/icon_emblem_unicorn.webp" },
  { id: "pet_pink_hamster", name: "粉紅小倉鼠", img: "./assets/images/icons/icon_emblem_pink_hamster.webp" },
  { id: "pet_lucky_pony", name: "元寶小馬", img: "./assets/images/icons/icon_emblem_pony.webp" }
];

function buildTowerAllyRoster() {
  const activeIds = (state && Array.isArray(state.activeMiniPets)) ? state.activeMiniPets : [];
  const ownedMap = (state && state.ownedMiniPets && typeof state.ownedMiniPets === "object") ? state.ownedMiniPets : {};
  const orderedIds = [];
  activeIds.forEach(id => { if (id && (ownedMap[id] || 0) > 0 && !orderedIds.includes(id)) orderedIds.push(id); });
  Object.keys(ownedMap).forEach(id => { if ((ownedMap[id] || 0) > 0 && !orderedIds.includes(id)) orderedIds.push(id); });
  const picked = [];
  const usedIds = new Set();
  orderedIds.forEach(id => {
    if (picked.length >= 4 || usedIds.has(id)) return;
    const cat = TOWER_ALLY_CATALOG.find(c => c.id === id);
    const petObj = (typeof MINI_PETS !== "undefined") ? MINI_PETS.find(p => p.id === id) : null;
    if (!cat && !petObj) return;
    const dispName = (petObj && typeof getMiniPetDisplayName === "function") ? getMiniPetDisplayName(petObj) : (cat ? cat.name : petObj.name);
    const img = (petObj && petObj.emblemImg) ? petObj.emblemImg : (cat ? cat.img : "");
    picked.push({ id, name: dispName, img, lv: ownedMap[id] || 1, used: false });
    usedIds.add(id);
  });
  TOWER_ALLY_CATALOG.forEach(cat => {
    if (picked.length >= 4 || usedIds.has(cat.id)) return;
    const petObj = (typeof MINI_PETS !== "undefined") ? MINI_PETS.find(p => p.id === cat.id) : null;
    const dispName = (petObj && typeof getMiniPetDisplayName === "function") ? getMiniPetDisplayName(petObj) : cat.name;
    picked.push({ id: cat.id, name: dispName, img: cat.img, lv: 1, used: false });
    usedIds.add(cat.id);
  });
  return picked;
}

function buildStageAllyRoster() {
  const activeIds = (state && Array.isArray(state.activeMiniPets)) ? state.activeMiniPets : [];
  const ownedMap = (state && state.ownedMiniPets && typeof state.ownedMiniPets === "object") ? state.ownedMiniPets : {};
  const list = [];
  activeIds.slice(0, 2).forEach(id => {
    const lv = ownedMap[id] || 0;
    if (lv <= 0) return;
    const petObj = (typeof MINI_PETS !== "undefined") ? MINI_PETS.find(p => p.id === id) : null;
    const cat = TOWER_ALLY_CATALOG.find(c => c.id === id);
    if (!petObj && !cat) return;
    const dispName = (petObj && typeof getMiniPetDisplayName === "function") ? getMiniPetDisplayName(petObj) : (cat ? cat.name : "小夥伴");
    const img = (petObj && petObj.emblemImg) ? petObj.emblemImg : (cat ? cat.img : "");
    list.push({ id, name: dispName, img, lv, used: false });
  });
  return list;
}

function getTowerAllyUnlockedCount(floor) {
  return Math.max(0, Math.min(4, Math.floor((Math.max(1, Number(floor) || 1) - 1) / 10)));
}

function getTowerActiveAllies(b) {
  if (!b || b.mode !== "tower" || !Array.isArray(b.towerAllies)) return [];
  const f = b.towerDisplayFloor || b.towerFloor || 1;
  const cnt = getTowerAllyUnlockedCount(f);
  return b.towerAllies.slice(0, cnt);
}

let _allyPopOutsideHandler = null;
function closeTowerAllyPopover() {
  const pop = document.getElementById("tower-ally-popover");
  if (pop) pop.remove();
  if (_allyPopOutsideHandler) {
    document.removeEventListener("click", _allyPopOutsideHandler);
    _allyPopOutsideHandler = null;
  }
}

function renderTowerAlliesBar(b) {
  const wrap = document.getElementById("battle-tower-allies");
  if (!wrap) return;
  closeTowerAllyPopover();
  if (!b) {
    wrap.classList.add("hidden");
    wrap.innerHTML = "";
    return;
  }
  // v6.47.1 主線關卡同步顯示 1~2 隻小屋出戰小夥伴徽章；第 7-9 關開放 1 次智慧應援
  if (b.mode === "stage") {
    const sAllies = Array.isArray(b.stageAllies) ? b.stageAllies : [];
    if (sAllies.length === 0) {
      wrap.classList.add("hidden");
      wrap.innerHTML = "";
      return;
    }
    wrap.classList.remove("hidden");
    const canStageAssist = !!(b.isFinalBoss || (b.stage && b.stage.tier === "hero"));
    const isComboGlow = (b.combo || 0) >= 2 && !b.answered;
    const slotsHtml = sAllies.map((ally, idx) => {
      const isUsed = !!ally.used;
      const interactive = canStageAssist && !isUsed;
      const pulseCls = ((interactive && !b.answered) || (!canStageAssist && ally.lv >= 3 && isComboGlow)) ? "tower-ally-pulse" : "";
      return `<button type="button" data-stage-ally-idx="${idx}" class="btn-stage-ally relative w-6 h-6 sm:w-7 sm:h-7 rounded-full border-2 ${isUsed ? "border-stone-200 bg-stone-100/80 opacity-50 grayscale cursor-default" : (interactive ? "border-[#E0A96D] bg-[#FFFDF9] hover:scale-110 active:scale-95 cursor-pointer shadow-2xs" : "border-[#E9D5F5] bg-[#FFFDF9] cursor-default")} flex items-center justify-center transition-transform ${pulseCls}" title="${ally.name} Lv.${ally.lv}${canStageAssist ? (isUsed ? "（本場已支援）" : "（點擊呼叫強敵支援）") : "（小屋出戰夥伴）"}" ${interactive ? "" : "disabled"}>
        <img src="${ally.img}" alt="${ally.name}" class="w-5 h-5 sm:w-6 sm:h-6 object-contain pointer-events-none" />
        ${isUsed ? `<span class="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 text-white text-[8px] font-black flex items-center justify-center leading-none">✓</span>` : ""}
      </button>`;
    }).join("");
    const boostBadge = b.stageAllyBoostActive
      ? `<button type="button" id="btn-cancel-ally-boost" class="px-2 py-0.5 rounded-full bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 text-[10px] font-black whitespace-nowrap cursor-pointer" title="點擊可取消合擊並退回次數">⚔️合擊待發 ✕</button>`
      : "";
    wrap.innerHTML = `<span class="text-[10px] font-black text-[#6E5696] shrink-0">${canStageAssist ? "強敵應援" : "同行夥伴"}</span><div class="flex items-center gap-1">${slotsHtml}</div>${boostBadge}`;
    wrap.querySelectorAll(".btn-stage-ally").forEach(btn => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        if (!battle || battle.mode !== "stage" || battle.answered) return;
        const idx = Number(btn.getAttribute("data-stage-ally-idx"));
        openTowerAllyPopover(idx, "stage");
      });
    });
    const cancelBtn = document.getElementById("btn-cancel-ally-boost");
    if (cancelBtn) {
      cancelBtn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        if (!battle || battle.answered) return;
        const usedA = (battle.stageAllies || []).find(a => a.id === battle.stageAllyBoostId);
        if (usedA) usedA.used = false;
        battle.stageAllyBoostActive = false;
        battle.stageAllyBoostName = "";
        battle.stageAllyBoostId = "";
        if (typeof SFX !== "undefined" && SFX.click) SFX.click();
        renderTowerAlliesBar(battle);
      });
    }
    return;
  }

  if (b.mode !== "tower") {
    wrap.classList.add("hidden");
    wrap.innerHTML = "";
    return;
  }
  if (!Array.isArray(b.towerAllies) || b.towerAllies.length < 4) {
    b.towerAllies = buildTowerAllyRoster();
  }
  // 確保舊暫存續關也能同步最新寵物自訂名字
  b.towerAllies.forEach(a => {
    const petObj = (typeof MINI_PETS !== "undefined") ? MINI_PETS.find(p => p.id === a.id) : null;
    if (petObj && typeof getMiniPetDisplayName === "function") a.name = getMiniPetDisplayName(petObj);
  });
  const f = b.towerDisplayFloor || b.towerFloor || 1;
  const unlockedCnt = getTowerAllyUnlockedCount(f);
  wrap.classList.remove("hidden");
  const isF50 = f >= 50;
  const slotsHtml = b.towerAllies.slice(0, 4).map((ally, idx) => {
    const isUnlocked = idx < unlockedCnt;
    if (!isUnlocked) {
      return `<span class="w-6 h-6 sm:w-7 sm:h-7 rounded-full border border-dashed border-[#D6CBE8] bg-white/50 flex items-center justify-center text-[9px] font-black text-[#B3A4CC] select-none" title="抵達第 ${(idx + 1) * 10 + 1} 層加入支援">${(idx + 1) * 10}</span>`;
    }
    const isUsed = !!ally.used;
    const pulseCls = (!isUsed && isF50 && !b.answered) ? "tower-ally-pulse" : "";
    return `<button type="button" data-ally-idx="${idx}" class="btn-tower-ally relative w-6 h-6 sm:w-7 sm:h-7 rounded-full border-2 ${isUsed ? "border-stone-200 bg-stone-100/80 opacity-50 grayscale cursor-default" : "border-[#C7A4E0] bg-[#FFFDF9] hover:scale-110 active:scale-95 cursor-pointer shadow-2xs"} flex items-center justify-center transition-transform ${pulseCls}" title="${ally.name}${isUsed ? "（本趟已支援）" : "（點擊呼叫支援）"}" ${isUsed ? "disabled" : ""}>
      <img src="${ally.img}" alt="${ally.name}" class="w-5 h-5 sm:w-6 sm:h-6 object-contain pointer-events-none" />
      ${isUsed ? `<span class="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 text-white text-[8px] font-black flex items-center justify-center leading-none">✓</span>` : ""}
    </button>`;
  }).join("");
  const boostBadge = b.towerAllyBoostActive
    ? `<button type="button" id="btn-cancel-ally-boost" class="px-2 py-0.5 rounded-full bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 text-[10px] font-black whitespace-nowrap cursor-pointer" title="點擊可取消合擊並退回次數">⚔️合擊待發 ✕</button>`
    : "";
  wrap.innerHTML = `<span class="text-[10px] font-black text-[#6E5696] shrink-0">應援</span><div class="flex items-center gap-1">${slotsHtml}</div>${boostBadge}`;
  wrap.querySelectorAll(".btn-tower-ally").forEach(btn => {
    btn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      if (!battle || battle.mode !== "tower" || battle.answered) return;
      const idx = Number(btn.getAttribute("data-ally-idx"));
      openTowerAllyPopover(idx, "tower");
    });
  });
  const cancelBtn = document.getElementById("btn-cancel-ally-boost");
  if (cancelBtn) {
    cancelBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      if (!battle || battle.answered) return;
      const usedA = (battle.towerAllies || []).find(a => a.id === battle.towerAllyBoostId);
      if (usedA) usedA.used = false;
      battle.towerAllyBoostActive = false;
      battle.towerAllyBoostName = "";
      battle.towerAllyBoostId = "";
      if (typeof SFX !== "undefined" && SFX.click) SFX.click();
      renderTowerAlliesBar(battle);
    });
  }
}

function openTowerAllyPopover(allyIdx, mode = "tower") {
  closeTowerAllyPopover();
  if (!battle || battle.answered) return;
  const wrap = document.getElementById("battle-tower-allies");
  const list = mode === "stage" ? battle.stageAllies : battle.towerAllies;
  const ally = list && list[allyIdx];
  if (!wrap || !ally || ally.used) return;
  if (typeof SFX !== "undefined" && SFX.click) SFX.click();

  const vm = (typeof getBattleVitalMeta === "function") ? getBattleVitalMeta(battle) : { hp: 3, shield: 0, total: 3, hardCap: 8 };
  const canFifty = !battle.usedFiftyThisQ;
  const needShield = (vm.shield <= 0 || vm.total <= 3 || !canFifty) && (vm.total < vm.hardCap);
  const defMode = needShield ? "shield" : (canFifty ? "fifty" : "shield");
  const defLabel = defMode === "shield" ? "🛡️ 幫補 +1 護盾" : "✂️ 免費刪 2 錯";

  const pop = document.createElement("div");
  pop.id = "tower-ally-popover";
  pop.className = "absolute left-0 top-full mt-2 z-40 p-3 rounded-2xl bg-[#FFFDF9] border-2 border-[#C7A4E0] shadow-xl min-w-[268px] max-w-[300px] space-y-2";
  const _wcPop = (s) => (typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(s, "w-4 h-4 inline-block object-contain align-[-3px] mr-1") : s;
  pop.innerHTML = `
    <div class="flex items-center justify-between gap-2 text-xs sm:text-sm font-black text-[#4E2A70]">
      <span class="inline-flex items-center gap-1.5"><img src="${ally.img}" alt="" class="w-5 h-5 object-contain" />${ally.name} 準備好了！</span>
      <button type="button" id="btn-ally-pop-close" class="w-7 h-7 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-500 text-xs font-black flex items-center justify-center">✕</button>
    </div>
    <div class="grid grid-cols-1 gap-2">
      <button type="button" id="btn-ally-opt-atk" class="sanrio-btn w-full py-2.5 px-3 rounded-xl bg-[#FFF4DC] hover:bg-[#FCE8BE] border-2 border-[#E6C07A] text-[#6E450A] text-sm font-black text-left">${_wcPop("⚔️ 夥伴全力合擊（本題傷害 +80%）")}</button>
      <button type="button" id="btn-ally-opt-def" class="sanrio-btn w-full py-2.5 px-3 rounded-xl bg-[#EBF4FD] hover:bg-[#DCEBFA] border-2 border-[#A6CBEB] text-[#1D5482] text-sm font-black text-left">${_wcPop(defLabel)}</button>
      <button type="button" id="btn-ally-opt-cancel" class="sanrio-btn w-full py-1.5 px-3 rounded-xl bg-stone-100 hover:bg-stone-200 border border-stone-300 text-stone-600 text-xs font-black text-center">先不用（關閉）</button>
    </div>
  `;
  wrap.appendChild(pop);

  const btnClose = document.getElementById("btn-ally-pop-close");
  if (btnClose) btnClose.addEventListener("click", (e) => { e.stopPropagation(); closeTowerAllyPopover(); });
  const btnCancel = document.getElementById("btn-ally-opt-cancel");
  if (btnCancel) btnCancel.addEventListener("click", (e) => { e.stopPropagation(); closeTowerAllyPopover(); });
  const btnAtk = document.getElementById("btn-ally-opt-atk");
  if (btnAtk) btnAtk.addEventListener("click", (e) => { e.stopPropagation(); executeTowerAllyAction(allyIdx, "attack", mode); });
  const btnDef = document.getElementById("btn-ally-opt-def");
  if (btnDef) btnDef.addEventListener("click", (e) => { e.stopPropagation(); executeTowerAllyAction(allyIdx, defMode, mode); });

  setTimeout(() => {
    _allyPopOutsideHandler = (ev) => {
      const pEl = document.getElementById("tower-ally-popover");
      if (pEl && !pEl.contains(ev.target)) closeTowerAllyPopover();
    };
    document.addEventListener("click", _allyPopOutsideHandler);
  }, 10);
}

function executeTowerAllyAction(allyIdx, action, mode = "tower") {
  closeTowerAllyPopover();
  if (!battle || battle.answered) return;
  const list = mode === "stage" ? battle.stageAllies : battle.towerAllies;
  const ally = list && list[allyIdx];
  if (!ally || ally.used) return;
  const isStage = mode === "stage";
  const boostFlag = isStage ? "stageAllyBoostActive" : "towerAllyBoostActive";
  const boostName = isStage ? "stageAllyBoostName" : "towerAllyBoostName";
  const boostId = isStage ? "stageAllyBoostId" : "towerAllyBoostId";

  if (action === "attack") {
    if (battle[boostFlag]) {
      if (typeof showBattleDrama === "function") showBattleDrama(`⚔️ 本題已經有夥伴合擊待發囉！`, "", 2200);
      return;
    }
    ally.used = true;
    battle[boostFlag] = true;
    battle[boostName] = ally.name;
    battle[boostId] = ally.id;
    if (typeof SFX !== "undefined" && SFX.win) SFX.win();
    if (typeof showBattleDrama === "function") showBattleDrama(`⚔️ ${ally.name} 蓄力完畢！這題答對將發動 +80% 全力合擊！`, "", 5000);
  } else if (action === "shield") {
    const vm = (typeof getBattleVitalMeta === "function") ? getBattleVitalMeta(battle) : { total: battle.shields || 0, hardCap: 8 };
    if (vm.total >= vm.hardCap) {
      if (typeof showBattleDrama === "function") showBattleDrama(`🛡️ 目前愛心與護盾已經全滿囉，留著之後再用！`, "", 2400);
      return;
    }
    ally.used = true;
    battle.shields = Math.min(vm.hardCap, (battle.shields || 0) + 1);
    if (typeof SFX !== "undefined" && SFX.win) SFX.win();
    if (typeof showBattleDrama === "function") showBattleDrama(`🛡️ ${ally.name} 送上星光點心，替小隊補上 +1 護盾！`, "", 5000);
  } else if (action === "fifty") {
    if (battle.usedFiftyThisQ) {
      if (typeof showBattleDrama === "function") showBattleDrama(`✂️ 這題已經刪過錯選項囉！`, "", 2200);
      return;
    }
    const q = battle.questions && battle.questions[battle.qIndex];
    const optBtns = Array.from(document.querySelectorAll("#q-options button:not([disabled])"));
    const wrongBtns = optBtns.filter(b => Number(b.dataset.idx) !== (q ? q.ans : -1));
    if (wrongBtns.length < 1) return;
    ally.used = true;
    battle.usedFiftyThisQ = true;
    wrongBtns.sort(() => Math.random() - 0.5).slice(0, Math.min(2, wrongBtns.length)).forEach(btn => {
      btn.disabled = true;
      btn.classList.add("opacity-25", "line-through", "pointer-events-none");
    });
    if (typeof SFX !== "undefined" && SFX.win) SFX.win();
    if (typeof showBattleDrama === "function") showBattleDrama(`✂️ ${ally.name} 揮出幸運小剪刀，幫你刪掉 2 個錯選項！`, "", 5000);
  }
  renderBattleStatus();
  renderTowerAlliesBar(battle);
}

// v6.47.1 友情守護 5 秒金色特寫橫幅（點擊可提早關閉）
function showHeroGutsSpotlight(msg) {
  const arena = document.getElementById("battle-arena-grid");
  if (!arena) return;
  const old = document.getElementById("battle-guts-spotlight");
  if (old) old.remove();
  arena.classList.remove("tower-guts-flash");
  void arena.offsetWidth;
  arena.classList.add("tower-guts-flash");
  const el = document.createElement("div");
  el.id = "battle-guts-spotlight";
  el.className = "battle-guts-spotlight";
  const _wcG = (s) => (typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(s, "w-5 h-5 inline-block object-contain align-[-4px] mr-1") : s;
  el.innerHTML = `<div class="battle-guts-card"><div class="text-sm sm:text-base font-black text-amber-950 leading-snug">${_wcG(msg)}</div><div class="text-[10.5px] font-bold text-amber-800/80 mt-0.5">（點擊可提前關閉）</div></div>`;
  el.addEventListener("click", () => { if (el.parentNode) el.remove(); });
  arena.appendChild(el);
  setTimeout(() => { if (el && el.parentNode) el.remove(); }, 5000);
}

// v6.47.1 安全題幹水彩轉換 ＋ 英文發音挖空單字卡（去「」、統一長底線、強制不斷行）
function renderSafeQuestionHtml(rawText) {
  const s = String(rawText == null ? "" : rawText);
  let html = (typeof renderWatercolorTextHtml === "function")
    ? renderWatercolorTextHtml(s, "w-5 h-5 inline-block object-contain align-[-4px] mr-0.5 pointer-events-none")
    : s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  // 將「__ead」「bla__」「__ bottle of water」這類英文發音挖空詞去除中文「」改單字膠囊＋統一長底線＋整字不斷行
  html = html.replace(/「([A-Za-z0-9_.'\-\s]*_+[A-Za-z0-9_.'\-\s]*)」/g, (m, inner) => {
    const tokens = inner.trim().split(/\s+/).map(tok => {
      if (!tok.includes("_")) return `<span class="whitespace-nowrap">${tok}</span>`;
      const parts = tok.replace(/_+/g, '<span class="en-phonics-blank" aria-label="空格"></span>');
      return `<span class="inline-flex items-baseline whitespace-nowrap">${parts}</span>`;
    });
    return `<span class="en-phonics-pill">${tokens.join(" ")}</span>`;
  });
  return html;
}

function renderTowerBattleHeaderBadges(b) {
  const bdg = document.getElementById("battle-stage-badge");
  const tagBar = document.getElementById("battle-tower-tags");
  const _wc = (s) => (typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(s, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5 shrink-0") : s;
  if (!b || b.mode !== "tower") {
    if (tagBar) { tagBar.innerHTML = ""; tagBar.classList.add("hidden"); }
    return;
  }
  const f = b.towerDisplayFloor || b.towerFloor || 1;
  const baseLabel = b.towerSubj === "ALL" ? "🗼 五科綜合塔" : `🗼 ${b.towerSubj}衝刺塔`;
  if (bdg) {
    bdg.className = "inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] sm:text-xs font-black bg-[#EAE0FA] text-[#4E2A70] border border-[#C7A4E0] whitespace-nowrap shrink-0";
    bdg.innerHTML = _wc(baseLabel);
  }
  if (tagBar) {
    const pills = [];
    if (b.towerResumedBanner) pills.push({ cls: "bg-emerald-50 text-emerald-800 border-emerald-200", txt: "🌿 續關中" });
    else if (b.towerRewarded === false) pills.push({ cls: "bg-stone-100 text-stone-600 border-stone-200", txt: "📚 練功場" });
    if (b.towerFirstRunBento && f <= 5) pills.push({ cls: "bg-amber-50 text-amber-800 border-amber-200", txt: "🍱 +1🛡️" });
    if (b.towerZoneMod) pills.push({ cls: "bg-purple-50 text-purple-800 border-purple-200", txt: `${b.towerZoneMod.icon} ${b.towerZoneMod.name}` });
    if (f >= 26) pills.push({ cls: "bg-rose-50 text-rose-700 border-rose-200", txt: "⚠️ 高塔傷害×2" });
    if (f % 50 === 0) pills.push({ cls: "bg-amber-100 text-amber-900 border-amber-300", txt: f > 50 ? "👑 百層終極星穹王" : "👑 終極決戰・星穹結界" });
    const _thHdr = getTowerInnerTheme(f);
    if (_thHdr && f >= 201) {
      pills.push({
        cls: _thHdr.cycleTier >= 2 ? "bg-[#F6EEFF] text-[#4C2A78] border-[#C7A4E0]" : "bg-[#ECF8FF] text-[#1A5478] border-[#9ECAEB]",
        txt: _thHdr.cycleTier >= 2 ? `${_thHdr.label}・輪迴${_thHdr.tierBadge}` : `🌌 ${_thHdr.label}`
      });
    }
    if (b.towerFloorRule && f >= 201) {
      pills.push({ cls: "bg-[#FFF6DA] text-[#6E450A] border-[#E4BE6A]", txt: `${b.towerFloorRule.icon} ${b.towerFloorRule.name}` });
    }
    const _boonMapHdr = (b.towerAstralBoons && typeof b.towerAstralBoons === "object") ? b.towerAstralBoons : {};
    const _boonEntriesHdr = Object.entries(_boonMapHdr).filter(([, lv]) => Number(lv) > 0);
    if (_boonEntriesHdr.length > 0 && typeof TOWER_ASTRAL_BOONS !== "undefined") {
      const _boonIcons = _boonEntriesHdr.map(([bid, lv]) => {
        const spec = TOWER_ASTRAL_BOONS.find(x => x.id === bid);
        return spec ? `${spec.icon}${lv}` : "";
      }).filter(Boolean).join(" ");
      if (_boonIcons) pills.push({ cls: "bg-[#F4EEFD] text-[#553482] border-[#D4BEEF]", txt: `祝福 ${_boonIcons}` });
    }
    const _affixListHdr = getTowerBossAffixes(b);
    if (f > 50 && (f % 10 === 0) && _affixListHdr.length > 0) {
      _affixListHdr.forEach(ax => {
        pills.push({ cls: "bg-indigo-50 text-indigo-900 border-indigo-300", txt: `${ax.icon} ${ax.name}` });
      });
    }
    if (f > 50 && (f % 10 === 0) && b.towerBossCharging) {
      pills.push({ cls: "bg-rose-100 text-rose-900 border-rose-400 animate-pulse", txt: "⚠️ 蓄力中！合擊／大招斷招" });
    }
    if (b.towerNewRecordFloor && b.towerNewRecordFloor > 0) {
      pills.push({ cls: "bg-pink-50 text-pink-800 border-pink-300", isHtml: true, txt: `<span class="px-1 py-0.2 rounded bg-purple-200 text-purple-900 text-[9px] font-black mr-1">NEW</span>破紀錄中（第 ${b.towerNewRecordFloor} 層）` });
    }
    if (typeof computeTowerRunRewardPreview === "function") {
      const _liveRw = computeTowerRunRewardPreview(b, "progress");
      const _starTxt = `${_liveRw.isPractice ? "⭐ 練功" : "⭐ 本輪"} +${_liveRw.stars}${_liveRw.isMax ? " MAX" : ""}`;
      const _starCls = _liveRw.isMax
        ? "bg-gradient-to-r from-amber-200 to-yellow-100 text-amber-950 border-amber-400 shadow-2xs"
        : "bg-amber-50 text-amber-900 border-amber-300";
      pills.push({ cls: _starCls, txt: _starTxt });
    }
    if (pills.length > 0) {
      tagBar.innerHTML = pills.map(p => `<span class="inline-flex items-center px-2 py-0.5 rounded-full text-[10.5px] font-black border whitespace-nowrap ${p.cls}">${p.isHtml ? p.txt : _wc(p.txt)}</span>`).join("");
      tagBar.classList.remove("hidden");
    } else {
      tagBar.innerHTML = "";
      tagBar.classList.add("hidden");
    }
  }
}

function openBattleView() {
  closeModal(true);
  document.documentElement.style.overflow = "";
  document.body.style.overflow = "";
  const hdr = document.getElementById("main-header");
  if (hdr) hdr.classList.add("hidden"); const _tb = document.getElementById("top-brand-bar"); if (_tb) _tb.classList.add("hidden"); const _st = document.getElementById("btn-scroll-top"); if (_st) _st.classList.add("hidden");
  document.getElementById("view-map").classList.add("hidden");
  const vbEl = document.getElementById("view-battle");
  if (vbEl) vbEl.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "instant" });
  if (window.innerWidth >= 1024 && vbEl) {
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: "instant" });
      vbEl.scrollIntoView({ behavior: "instant", block: "start" });
    });
  }
  const bBackEl = document.getElementById("btn-back-map");
  if (bBackEl) {
    const isSpecB = battle && (battle.mode === "purify" || battle.mode === "tower" || battle.mode === "dungeon");
    bBackEl.textContent = isSpecB ? "← 挑戰" : "← 地圖";
  }

  const leadId = (state.cinnamonUnlocked || state.hero !== "cinnamon") && HEROES[state.hero] ? state.hero : "purin";
  const lead = HEROES[leadId];
  const partnerId = leadId === "purin" ? "pochacco" : "purin";
  document.getElementById("battle-hero-layers").innerHTML = renderHeroLayersHtml(leadId, null, { mode: "lead" });
  document.getElementById("battle-partner-layers").innerHTML = renderHeroLayersHtml(partnerId, null, { mode: "partner" });
  const hWrap = document.getElementById("hero-wrap");
  if (hWrap) {
    const isLeadFly = leadId === "cinnamon";
    hWrap.className = `absolute right-0 sm:right-1 ${isLeadFly ? "bottom-2.5 sm:bottom-4" : "bottom-0"} w-[86px] h-[86px] sm:w-[144px] sm:h-[144px] shrink-0 anim-hero-idle z-20`;
  }
  const pWrap = document.getElementById("partner-wrap");
  const p2Wrap = document.getElementById("partner2-wrap");
  const p2Layers = document.getElementById("battle-partner2-layers");
  if (p2Wrap && p2Layers) {
    if (state.cinnamonUnlocked) {
      const partner2Id = leadId === "cinnamon" ? "pochacco" : "cinnamon";
      p2Layers.innerHTML = renderHeroLayersHtml(partner2Id, null, { mode: "partner" });
      const isFly = partner2Id === "cinnamon";
      p2Wrap.className = `absolute ${isFly ? "right-[106px] sm:right-[206px] bottom-[80px] sm:bottom-[108px] anim-cloud-float" : "right-[106px] sm:right-[206px] bottom-[70px] sm:bottom-[98px] anim-partner-idle"} w-[62px] h-[62px] sm:w-[92px] sm:h-[92px] shrink-0 opacity-95 transition-transform z-[8] pointer-events-none`;
      if (pWrap) pWrap.className = "absolute right-[105px] sm:right-[184px] bottom-0.5 sm:bottom-1 w-[64px] h-[64px] sm:w-[98px] sm:h-[98px] shrink-0 opacity-95 transition-transform anim-partner-idle z-10 pointer-events-none";
    } else {
      p2Layers.innerHTML = "";
      p2Wrap.classList.add("hidden");
      if (pWrap) pWrap.className = "absolute right-[105px] sm:right-[184px] bottom-0.5 sm:bottom-1 w-[66px] h-[66px] sm:w-[100px] sm:h-[100px] shrink-0 opacity-95 transition-transform anim-partner-idle z-10 pointer-events-none";
    }
  }
  const _bHeroLbl = document.getElementById("battle-hero-label");
  const _cleanLeadName = leadId === "cinnamon" ? "大耳狗" : (leadId === "pochacco" ? "帕恰狗" : "布丁狗");
  if (_bHeroLbl) _bHeroLbl.innerHTML = `${renderHeroEmblemHtml(leadId, "w-4 h-4 inline-block object-contain align-[-3px] mr-1 shrink-0")}${_cleanLeadName} 小隊`;

  const _wcB = (s) => (typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(s, "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0") : s;
  const _bMonEl = document.getElementById("battle-monster-name");
  if (_bMonEl) _bMonEl.innerHTML = _wcB(battle.stage.monsterName);
  const _bTitleEl = document.getElementById("battle-stage-title");
  const _bTitleWarn = (battle.mode === "stage" && battle.isFinalBoss)
    ? " 🌋小心重擊!"
    : ((battle.mode === "stage" && battle.stage && battle.stage.tier === "hero") ? " ⚠️傷害×2" : "");
  if (_bTitleEl && battle.stage && battle.stage.name) _bTitleEl.innerHTML = _wcB(battle.stage.name + _bTitleWarn);
  setBattleMonsterImage(battle.stage.monsterImg);
  applyMonsterVisualEffects(battle.stage, battle.mode);
  applyTowerBossScale(battle);
  if (battle.mode !== "tower") renderTowerBattleHeaderBadges(null);
  if (battle.mode === "stage" && battle.stage && battle.stage.tip) {
    const hsEl = document.getElementById("hero-speech");
    if (hsEl) hsEl.innerHTML = renderWatercolorTextHtml(battle.stage.tip, "w-4 h-4 inline-block object-contain align-[-3px] shrink-0");
  }

  const badge = document.getElementById("battle-stage-badge");
  badge.textContent = battle.mode === "purify" ? "✨ 重溫挑戰" : `${battle.stage.subject}冒險${battle.stage.isBoss ? "｜大魔王戰" : ""}`;
  const badgeStyles = {
    "國語": "bg-pink-100 text-pink-700 border-pink-300",
    "數學": "bg-sky-100 text-sky-700 border-sky-300",
    "自然": "bg-emerald-100 text-emerald-700 border-emerald-300",
    "社會": "bg-amber-100 text-amber-800 border-amber-300",
    "英文": "bg-purple-100 text-purple-700 border-purple-300"
  };
  badge.className = `inline-block px-3 py-0.5 rounded-full text-xs font-bold border ${badgeStyles[battle.stage.subject] || "bg-purple-100 text-purple-700 border-purple-300"}`;

  const dlgBox = document.getElementById("boss-dialogue-box");
  if (dlgBox) {
    const gLbl = (typeof getCurrentGradeShortLabel === "function") ? getCurrentGradeShortLabel() : "六年級";
    const leadKeyDlg = (state.cinnamonUnlocked || state.hero !== "cinnamon") && HEROES[state.hero] ? state.hero : "purin";
    const leadNameDlg = leadKeyDlg === "cinnamon" ? "大耳狗" : (leadKeyDlg === "pochacco" ? "帕恰狗" : "布丁狗");
    const preLine = pickBattleShout("pre", gLbl);
    document.getElementById("boss-dlg-speaker").textContent = leadNameDlg + "：";
    document.getElementById("boss-dlg-text").innerHTML = renderWatercolorTextHtml(preLine, "w-4 h-4 inline-block object-contain align-[-3px] ml-0.5 shrink-0");
    document.getElementById("boss-dlg-emoji").innerHTML = renderHeroEmblemHtml(leadKeyDlg, "w-7 h-7 sm:w-8 sm:h-8 inline-block object-contain shrink-0");
    dlgBox.classList.remove("hidden");
  }
  renderBattleStatus();
  renderCurrentQuestion();
}

// ====== v6.1.0 MAIN BATTLE FUN HELPERS (Zero Balance Inflation) ======
let _heroSpeechTimer = null;
let _monsterSpeechTimer = null;
let _monsterSpeechDelay = null;
let _ultCutinTimer = null;

function isCurrentQuestionLucky() {
  if (!battle) return false;
  if (battle.mode === "stage" || battle.mode === "dungeon") {
    return typeof battle.luckyQIdx === "number" && battle.luckyQIdx >= 0 && battle.qIndex === battle.luckyQIdx;
  }
  if (battle.mode === "tower") {
    const f = battle.towerFloor || 1;
    return (f % 5 === 3);
  }
  return false;
}

function canUseConfidentBet() {
  if (!battle) return false;
  if (battle.mode === "stage" || battle.mode === "dungeon") return !battle.confidentUsed;
  if (battle.mode === "tower") {
    const zoneIdx = Math.floor(((battle.towerFloor || 1) - 1) / 5);
    return (battle.towerConfidentZone ?? -1) !== zoneIdx;
  }
  return false;
}

function renderConfidentBetUI() {
  const bar = document.getElementById("battle-confident-bar");
  const btn = document.getElementById("btn-confident-bet");
  if (!bar || !btn || !battle) return;
  if (battle.mode === "purify" || battle.answered || (!canUseConfidentBet() && !battle.confidentActive)) {
    bar.classList.add("hidden");
    return;
  }
  bar.classList.remove("hidden");
  const blockedByHelp = !!(battle.usedHintThisQ || battle.usedFiftyThisQ);
  if (blockedByHelp && !battle.confidentActive) {
    btn.disabled = true;
    btn.className = "sanrio-btn w-full py-1.5 px-3 rounded-xl border-2 border-stone-200 bg-stone-100 text-stone-400 text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 cursor-not-allowed";
    const disTxt = "🔥 本題已使用提示／刪錯，下題再喊自信宣言！";
    btn.innerHTML = `<span>${typeof renderWatercolorTextHtml === "function" ? renderWatercolorTextHtml(disTxt, "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5") : disTxt}</span>`;
    return;
  }
  btn.disabled = false;
  if (battle.confidentActive) {
    btn.className = "sanrio-btn w-full py-2 px-3 rounded-xl border-2 border-[#E398B0] bg-gradient-to-r from-[#FFF0C8] via-[#FCE1EC] to-[#F8D0E0] text-[#6E1F3F] text-sm sm:text-base font-black flex items-center justify-center gap-1.5 shadow-sm";
    const prophTxt = isCurrentQuestionLucky()
      ? "👑 已鎖定黃金大預言！（再點可取消）"
      : "🔥 已立下自信宣言！（再點可取消）";
    btn.innerHTML = `<span>${typeof renderWatercolorTextHtml === "function" ? renderWatercolorTextHtml(prophTxt, "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5") : prophTxt}</span>`;
  } else {
    btn.className = "sanrio-btn w-full py-2 px-3 rounded-xl border-2 border-[#E8C88A] bg-[#FFF9EB] hover:bg-[#FDF0D5] text-[#6E450A] text-sm sm:text-base font-black flex items-center justify-center gap-1.5 transition-all";
    const idleTxt = isCurrentQuestionLucky()
      ? "👑 我超確定！黃金大預言（剩 1 次）"
      : "🔥 我超確定！自信宣言（剩 1 次）";
    btn.innerHTML = `<span>${typeof renderWatercolorTextHtml === "function" ? renderWatercolorTextHtml(idleTxt, "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5") : idleTxt}</span>`;
  }
}

const _lastDramaPicked = {};
function _pickNoRepeat(poolKey, arr) {
  if (!arr || !arr.length) return "";
  if (arr.length === 1) return arr[0];
  let idx = Math.floor(Math.random() * arr.length);
  if (_lastDramaPicked[poolKey] === idx) idx = (idx + 1 + Math.floor(Math.random() * (arr.length - 1))) % arr.length;
  _lastDramaPicked[poolKey] = idx;
  return arr[idx];
}

function getCurrentGradeShortLabel() {
  const map = { G1: "一年級", G2: "二年級", G3: "三年級", G4: "四年級", G5: "五年級", G6: "六年級" };
  const code = (typeof CLOUD_GRADE !== "undefined" && CLOUD_GRADE) ? CLOUD_GRADE : ((state && state.grade) || "G6");
  return map[code] || "六年級";
}



function pickBattleShout(type, gradeLabel) {
  const g = gradeLabel || getCurrentGradeShortLabel();
  const pool = type === "post" ? BATTLE_SHOUT_POST : BATTLE_SHOUT_PRE;
  return _pickNoRepeat("shout_" + type, pool).replace(/\{G\}/g, g);
}

function clearBattleDrama() {
  if (_heroSpeechTimer) { clearTimeout(_heroSpeechTimer); _heroSpeechTimer = null; }
  if (_monsterSpeechTimer) { clearTimeout(_monsterSpeechTimer); _monsterSpeechTimer = null; }
  if (_monsterSpeechDelay) { clearTimeout(_monsterSpeechDelay); _monsterSpeechDelay = null; }
  const hEl = document.getElementById("hero-speech");
  const mEl = document.getElementById("monster-speech");
  if (hEl) hEl.classList.add("hidden");
  if (mEl) mEl.classList.add("hidden");
  document.querySelectorAll(".battle-energy-orb").forEach(el => el.remove());
}

function spawnBattleOrb(heroKey) {
  const arena = document.getElementById("battle-arena-grid");
  if (!arena) return;
  arena.querySelectorAll(".battle-energy-orb").forEach(el => el.remove());
  const orb = document.createElement("div");
  orb.className = "battle-energy-orb";
  orb.textContent = heroKey === "cinnamon" ? "☁️🌈" : (heroKey === "pochacco" ? "🐾⚡" : "🍮✨");
  arena.appendChild(orb);
  setTimeout(() => { if (orb.parentNode) orb.remove(); }, 460);
}

function showBattleDrama(heroLine, monsterLine, durationMs = 2200, isUltDelay = false) {
  clearBattleDrama();
  const hEl = document.getElementById("hero-speech");
  const mEl = document.getElementById("monster-speech");
  const monDelay = isUltDelay ? 950 : 620;
  if (hEl && heroLine && !isUltDelay) {
    hEl.innerHTML = renderWatercolorTextHtml(heroLine, "w-4 h-4 inline-block object-contain align-[-3px] shrink-0");
    hEl.classList.remove("hidden");
    _heroSpeechTimer = setTimeout(() => { if (hEl) hEl.classList.add("hidden"); }, Math.min(durationMs, monsterLine ? 1200 : durationMs));
  }
  if (mEl && monsterLine) {
    _monsterSpeechDelay = setTimeout(() => {
      if (hEl) hEl.classList.add("hidden");
      mEl.innerHTML = renderWatercolorTextHtml(monsterLine, "w-4 h-4 inline-block object-contain align-[-3px] shrink-0");
      mEl.classList.remove("hidden");
      _monsterSpeechTimer = setTimeout(() => { if (mEl) mEl.classList.add("hidden"); }, durationMs);
    }, monDelay);
  }
}

function pickDramaLine(kind) {
  const hKey = state.hero || "purin";
  const heroPool = {
    purin: {
      ok: ["布丁能量滿滿！🍮", "香甜一擊命中！✨", "哇你答得超快！", "太強啦給顆布丁🍮", "這題難不倒我們！", "嘿嘿輕輕鬆鬆！✨", "焦糖魔法成功！✨", "好厲害拍拍手！🌟", "正中紅心耶！🎯", "腦袋轉得超快喔！"],
      combo: ["布丁連對停不下來🔥", "超甜蜜連對耶！🍮", "哇連續答對超帥！", "手感熱呼呼的！✨", "怪獸要招架不住啦！", "再來一題繼續衝🔥"],
      ult: ["🌟 焦糖閃耀合體技！", "🌟 超級布丁衝擊波！", "🌟 甜點星光大爆發！", "🌟 大家一起全力出擊！"],
      shieldBlock: ["🛡️ 還好有護盾擋住！", "🛡️ 盾牌超可靠耶！", "🛡️ 彈開啦沒扣血！✨", "🛡️ 護盾幫大忙了！"],
      wrong: ["沒關係看解析再來🍮", "呼～差一點點而已！", "別灰心下題討回來！", "記起來下次就對囉✨", "我陪你一起想清楚！", "深呼吸下題一定對💪"]
    },
    pochacco: {
      ok: ["衝刺命中得分！🐾", "漂亮！帥呆了！⚡", "耶這題秒殺啦！", "反應速度超快耶！", "太神啦給你按讚👍", "完全猜中老師考點！", "怪獸躲不掉這招🐾", "好球！直接得分！✨", "這題我早就知道你會！", "氣勢完全壓過去啦！"],
      combo: ["全速連對衝刺中🔥", "節奏超完美耶！🐾", "連勝火球點燃啦！", "一路衝到底別停⚡", "你是答題小旋風！", "連對數越疊越高🔥"],
      ult: ["🌟 疾風全速合體技！", "🌟 閃電連攜大絕招！", "🌟 衝刺星光終結技！", "🌟 夥伴齊心必勝一擊！"],
      shieldBlock: ["🛡️ 護盾完美接住了！", "🛡️ 叮咚！攻擊彈開！", "🛡️ 幸好盾牌夠硬！", "🛡️ 愛心一顆都沒掉✨"],
      wrong: ["穩住腳步下題扳回🐾", "哎呀被騙到了啦！", "看懂解析就變強囉！", "小擦傷沒事繼續衝💪", "這題陷阱好狡猾喔！", "我們再仔細看一次👀"]
    },
    cinnamon: {
      ok: ["輕飄飄命中囉！☁️", "雲朵魔法成功！✨", "哇你頭腦好聰明！", "答對的瞬間好閃亮💫", "軟呼呼的完美一擊！", "我就知道你一定會！", "像彩虹一樣漂亮🌈", "好棒喔飛高高慶祝！", "這題答得超有自信✨", "星光灑滿全場囉！"],
      combo: ["星雲連對發動囉💫", "飛得越來越高啦☁️", "光芒越來越耀眼✨", "連對像流星雨一樣🌠", "節奏好輕盈超順手！", "乘著雲朵繼續衝吧！"],
      ult: ["🌟 彩虹雲端合體技！", "🌟 星光雙翼大爆發！", "🌟 夢幻星雲終結技！", "🌟 乘風飛翔全力一擊！"],
      shieldBlock: ["🛡️ 雲朵護盾擋下囉！", "🛡️ 軟綿綿彈開攻擊☁️", "🛡️ 有護盾好安心喔！", "🛡️ 沒受傷太好了✨"],
      wrong: ["慢慢來沒關係喔～☁️", "一起看解析就懂了✨", "拍拍～下題一定可以！", "這題有點難別在意！", "學會這題就升級囉💡", "呼呼不痛不痛加油！"]
    }
  };
  const monPool = {
    hit: ["嗚哇好痛喔！💫", "可惡竟然答對了！", "你怎麼這麼聰明啦！", "等等這題你居然會？！", "哎喲我的頭好暈💫", "別打臉啦好痛！", "哇這招威力好大💥", "你是不是偷看課本👀", "嗚嗚我的防禦破了！", "好快！我根本躲不掉！", "這題明明很難耶！", "救命啊遇到學霸了⚡"],
    low: ["別再連擊了啦～💦", "我快撐不住了💦", "求求你放過我～💦", "等一下讓我喘口氣！", "腳軟了快逃跑啦💦", "拜託下一題手下留情！", "我快變成星星飛走了✨", "好可怕我快投降啦🏳️"],
    ult: ["好耀眼的光芒啊😵‍💫", "哇啊被大招打飛了！", "太犯規啦居然合體！", "頭上冒出好多星星⭐", "這招威力爆表啦💥", "要飛到外太空去啦🚀"],
    taunt: ["差一點點喔～😝", "嘿嘿這招沒打中！", "再仔細看看題目吧～", "中了我的小陷阱囉😜", "哈哈這次換我得意！", "別急慢慢想就對了～", "差一咪咪就答對囉！", "這題我藏了小機關🤭", "嘿嘿我閃過去啦！", "再試一次看你多厲害！"],
    betFail: ["哈哈差一點下次再來😝", "預言落空囉再加油！", "哇好險沒被你猜中😅", "差點被你雙倍打飛！", "下次再來挑戰預言吧！", "嘿嘿這次算我逃過一劫！"]
  };
  if (kind.startsWith("m_")) {
    const mk = kind.slice(2);
    return _pickNoRepeat("m_" + mk, monPool[mk] || monPool.hit);
  }
  const hp = heroPool[hKey] || heroPool.purin;
  return _pickNoRepeat(hKey + "_" + kind, hp[kind] || hp.ok);
}

function triggerUltCutinAnimation() {
  const cutin = document.getElementById("battle-ult-cutin");
  const arena = document.getElementById("battle-arena-grid");
  if (!cutin) return;
  const leadKey = (state.cinnamonUnlocked || state.hero !== "cinnamon") && HEROES[state.hero] ? state.hero : "purin";
  const curH = HEROES[leadKey] || HEROES.purin;
  const par1Key = leadKey === "purin" ? "pochacco" : "purin";
  const par1H = HEROES[par1Key] || HEROES.pochacco;
  const par2Key = state.cinnamonUnlocked ? (leadKey === "cinnamon" ? "pochacco" : "cinnamon") : "";
  const par2H = par2Key ? HEROES[par2Key] : null;
  if (_ultCutinTimer) { clearTimeout(_ultCutinTimer); _ultCutinTimer = null; }
  cutin.innerHTML = `
    <div class="anim-ult-cutin w-full px-2 sm:px-3 py-2.5 bg-gradient-to-r from-[#FDECC8]/95 via-[#FCE1EC]/95 to-[#FAD9E6]/95 border-y-4 border-[#E5B85B] shadow-2xl flex items-center justify-center gap-1.5 sm:gap-3">
      <img referrerpolicy="no-referrer" src="${curH.img}" class="w-14 h-14 sm:w-20 sm:h-20 object-contain drop-shadow-lg -rotate-6 shrink-0" alt="隊長" />
      <div class="text-center text-[#5C2438] min-w-0">
        <div class="text-[10px] sm:text-xs font-black tracking-widest text-yellow-200">${par2H ? "TRI-STAR ULTIMATE" : "DOUBLE STAR ULTIMATE"}</div>
        <div class="text-base sm:text-2xl font-black leading-tight whitespace-nowrap">${par2H ? "🌟 三星閃耀合體技！" : "🌟 雙星合體大絕招！"}</div>
      </div>
      <div class="flex items-center -space-x-2 shrink-0">
        <img referrerpolicy="no-referrer" src="${par1H.img}" class="w-12 h-12 sm:w-18 sm:h-18 object-contain drop-shadow-lg rotate-3" alt="夥伴1" />
        ${par2H ? `<img referrerpolicy="no-referrer" src="${par2H.img}" class="w-12 h-12 sm:w-18 sm:h-18 object-contain drop-shadow-lg -rotate-3" alt="夥伴2" />` : ""}
      </div>
    </div>`;
  cutin.classList.remove("hidden");
  if (arena) {
    arena.classList.remove("anim-arena-shake");
    void arena.offsetWidth;
    arena.classList.add("anim-arena-shake");
  }
  _ultCutinTimer = setTimeout(() => {
    cutin.classList.add("hidden");
    cutin.innerHTML = "";
    if (arena) arena.classList.remove("anim-arena-shake");
  }, 1180);
}

function getBossChestQuotaLeft() {
  const today = (typeof getTodayStr === "function") ? getTodayStr() : new Date().toISOString().slice(0, 10);
  if (!state.bossChestDaily || state.bossChestDaily.date !== today) {
    state.bossChestDaily = { date: today, count: 0 };
  }
  return Math.max(0, 3 - (state.bossChestDaily.count || 0));
}

function getBattleVitalMeta(b) {
  const baseHp = (b && b.mode === "tower") ? 4 : 3;
  const hardCap = baseHp + 3;
  const total = Math.max(0, Math.min(hardCap, (b && b.shields) || 0));
  const hp = Math.min(baseHp, total);
  const shield = Math.max(0, total - baseHp);
  return { baseHp, hardCap, total, hp, shield };
}

function getBattleUltNeed(b) {
  let need = (state && state.hero === "cinnamon") ? 4 : Math.max(4, (b && b.ultThreshold) || 5);
  if (b && b.mode === "tower") {
    const fastLv = Number((b.towerAstralBoons && b.towerAstralBoons.fastUlt) || 0);
    if (fastLv >= 1) need -= 1;
    if (b.towerFloorRule && b.towerFloorRule.id === "ultBurst") need -= 1;
    return Math.max(3, need);
  }
  return need;
}

function renderBattleStatus() {
  const pct = Math.max(0, Math.round((battle.monsterHp / battle.monsterMaxHp) * 100));
  document.getElementById("battle-monster-hp-bar").style.width = pct + "%";
  const mWrapEl = document.getElementById("monster-wrap");
  if (mWrapEl) mWrapEl.classList.toggle("monster-enraged", pct > 0 && pct <= 35);
  const shieldTag = (battle.isFinalBoss && battle.bossPhase === 2 && battle.bossShieldHits > 0)
    ? ` 🛡️水晶護罩(${battle.bossShieldHits}連擊破)` : (battle.bossShieldBroken ? " 💥已破罩" : "");
  const resTag = battle.subjectResonance ? " ✨共鳴" : "";
  document.getElementById("battle-monster-hp-text").textContent = `體力 ${battle.monsterHp}/${battle.monsterMaxHp}${shieldTag}${resTag}`;
  const vm = getBattleVitalMeta(battle);
  battle.shields = vm.total;
  const shTxtEl = document.getElementById("battle-shield-text");
  if (shTxtEl) {
    shTxtEl.innerHTML = vm.shield > 0
      ? `<span class="px-1.5 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-[10px] font-black leading-none inline-flex items-center"><img src="./assets/images/icons/icon_ui_heart.webp" alt="" class="w-3 h-3 inline-block object-contain mr-0.5 shrink-0" />${vm.hp}</span><span class="px-1.5 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-sky-700 text-[10px] font-black leading-none inline-flex items-center"><img src="./assets/images/icons/icon_train_shield.webp" alt="" class="w-3 h-3 inline-block object-contain mr-0.5 shrink-0" />${vm.shield}</span>`
      : `<span class="px-1.5 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-[10px] font-black leading-none inline-flex items-center"><img src="./assets/images/icons/icon_ui_heart.webp" alt="" class="w-3 h-3 inline-block object-contain mr-0.5 shrink-0" />${vm.hp}/${vm.baseHp}</span>`;
  }
  const shIconsEl = document.getElementById("battle-shields");
  if (shIconsEl) {
    const hFull = `<img src="./assets/images/icons/icon_ui_heart.webp" alt="❤" class="w-4 h-4 sm:w-4.5 sm:h-4.5 inline-block object-contain shrink-0" />`;
    const hEmpty = `<img src="./assets/images/icons/icon_ui_heart.webp" alt="♡" class="w-4 h-4 sm:w-4.5 sm:h-4.5 inline-block object-contain shrink-0 opacity-25 grayscale" />`;
    const sFull = `<img src="./assets/images/icons/icon_train_shield.webp" alt="🛡" class="w-4 h-4 sm:w-4.5 sm:h-4.5 inline-block object-contain shrink-0" />`;
    const heartsStr = hFull.repeat(Math.max(0, vm.hp)) + hEmpty.repeat(Math.max(0, vm.baseHp - vm.hp));
    const shieldsStr = vm.shield > 0 ? `<span class="inline-flex items-center gap-0.5 ml-0.5">${sFull.repeat(vm.shield)}</span>` : "";
    shIconsEl.innerHTML = `<span class="inline-flex items-center gap-0.5">${heartsStr}</span>${shieldsStr}`;
  }

  const comboEl = document.getElementById("battle-combo-badge");
  if (comboEl) {
    const uNeed = getBattleUltNeed(battle);
    const cNow = battle.combo || 0;
    const charge = cNow % uNeed;
    if (cNow >= 1) {
      comboEl.classList.remove("hidden");
      if (charge === 0) {
        comboEl.className = "px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#FCE1EE] to-[#FFF0C8] border border-[#E6A8BE] text-[#7A2044] text-[11px] font-black shadow-2xs whitespace-nowrap shrink-0 inline-flex items-center gap-0.5";
        comboEl.innerHTML = renderWatercolorTextHtml(`🌟 大招發動！(${cNow}連對)`, "w-3.5 h-3.5 inline-block object-contain shrink-0");
      } else if (charge === uNeed - 1) {
        comboEl.className = "px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#FFE5D8] to-[#FCE1EE] border border-[#E8A39A] text-[#7A2420] text-[11px] font-black shadow-2xs whitespace-nowrap shrink-0 animate-pulse inline-flex items-center gap-0.5";
        comboEl.innerHTML = renderWatercolorTextHtml(`🔥 ${cNow}連對｜⚡ 下題大招!`, "w-3.5 h-3.5 inline-block object-contain shrink-0");
      } else if (cNow >= 2) {
        comboEl.className = "px-2.5 py-0.5 rounded-full bg-[#FFF2CC] border border-[#E5BE6E] text-[#7A4A0A] text-[11px] font-black shadow-2xs whitespace-nowrap shrink-0 inline-flex items-center gap-0.5";
        comboEl.innerHTML = renderWatercolorTextHtml(`🔥 ${cNow}連對｜⚡ ${charge}/${uNeed}`, "w-3.5 h-3.5 inline-block object-contain shrink-0");
      } else {
        comboEl.className = "px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-800 text-[11px] font-black whitespace-nowrap shrink-0";
        comboEl.textContent = `⚡ 集氣 1/${uNeed}`;
      }
    } else {
      comboEl.classList.add("hidden");
    }
  }
  const hwAura = document.getElementById("hero-wrap");
  if (hwAura) hwAura.classList.toggle("hero-combo-aura", (battle.combo || 0) >= 3);
  const _progEl = document.getElementById("battle-progress-text");
  if (_progEl) {
    if (battle.mode === "tower") {
      const _tf = battle.towerDisplayFloor || battle.towerFloor || 1;
      if (_tf > TOWER_MAX_FLOOR) {
        const _wcProg = (typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(`🌌 第 ${_tf} 層`, "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0") : `🌌 第 ${_tf} 層`;
        _progEl.innerHTML = _wcProg;
      } else {
        _progEl.textContent = `第 ${_tf} / ${TOWER_MAX_FLOOR} 層`;
      }
    } else {
      _progEl.textContent = `第 ${battle.qIndex + 1} / ${battle.questions.length} 題`;
    }
  }
  const sweatEl = document.getElementById("monster-sweat");
  if (sweatEl) {
    const isLowHp = battle.monsterHp > 0 && (battle.monsterHp / Math.max(1, battle.monsterMaxHp)) <= 0.35;
    sweatEl.classList.toggle("hidden", !isLowHp);
  }
  const arenaEl = document.getElementById("battle-arena-grid");
  if (arenaEl) {
    const isFinalMoment = (battle.mode === "stage" && battle.questions && battle.qIndex === battle.questions.length - 1)
      || (battle.isFinalBoss && battle.bossPhase === 2 && battle.bossShieldHits === 1);
    arenaEl.classList.toggle("battle-final-aura", !!isFinalMoment);
  }
  if (typeof renderTowerAlliesBar === "function") renderTowerAlliesBar(battle);
  renderBattleSkills();
}

function getSafeBattleHint(q) {
  if (!q) return "仔細讀懂題目中的關鍵線索再作答喔！";
  let h = String(q.hint || "").trim();
  const opts = Array.isArray(q.opts) ? q.opts : [];
  const ans = (typeof q.ans === "number" && opts[q.ans] !== undefined) ? String(opts[q.ans]).trim() : "";
  const qStr = String(q.q || "");
  if (!h) h = "仔細讀懂題目中的關鍵線索，排除不合理的選項喔！";
  if (ans && ans.length >= 2 && !qStr.includes(ans) && h.includes(ans)) {
    if (/^[A-Za-z][A-Za-z\s'-]*$/.test(ans)) {
      return `這個英文單字是「${ans[0].toLowerCase()}」開頭，共有 ${ans.replace(/\s+/g, "").length} 個字母喔！`;
    }
    h = h.split(ans).join("這個關鍵詞");
  }
  return h;
}

function renderHintButton() {
  const btn = document.getElementById("btn-hint");
  if (!btn || !battle) return;
  const left = battle.hintLeft ?? 0;
  const hasFreeHint = !battle.pochaccoFreeHintUsed && getCollectionBonuses().pochaccoAccSet;
  const _hintHtml = (t) => (typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(t, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5") : t;
  if (battle.mode === "tower" && (battle.towerFloor || 1) > 50 && ((battle.towerFloor || 1) % 10 === 0) && hasTowerBossAffix(battle, "mist")) {
    btn.disabled = true;
    btn.innerHTML = _hintHtml("🌫️ 迷霧禁用");
    return;
  }
  if (battle.usedHintThisQ) {
    btn.disabled = true;
    btn.innerHTML = _hintHtml("💡 已提示");
    btn.className = "sanrio-btn bg-amber-50 border-2 border-amber-200 text-amber-600/80 rounded-full px-3 py-1 text-xs font-black opacity-75 cursor-not-allowed";
  } else if (left <= 0 && !hasFreeHint) {
    btn.disabled = true;
    btn.innerHTML = _hintHtml("💡 提示 (0)");
    btn.className = "sanrio-btn bg-stone-100 border-2 border-stone-200 text-stone-400 rounded-full px-3 py-1 text-xs font-black cursor-not-allowed";
  } else if (battle.confidentActive) {
    btn.disabled = true;
    btn.innerHTML = _hintHtml("🔥 宣言鎖定");
    btn.className = "sanrio-btn bg-orange-50 border-2 border-orange-200 text-orange-600 rounded-full px-3 py-1 text-xs font-black opacity-85 cursor-not-allowed";
  } else if (battle.answered) {
    btn.disabled = true;
    btn.innerHTML = _hintHtml(`💡 提示 (${left})`);
    btn.className = "sanrio-btn bg-stone-100 border-2 border-stone-200 text-stone-400 rounded-full px-3 py-1 text-xs font-black opacity-75 cursor-not-allowed";
  } else {
    btn.disabled = false;
    btn.innerHTML = _hintHtml(hasFreeHint ? `🛡️ 提示 (${left})` : `💡 提示 (${left})`);
    btn.className = hasFreeHint
      ? "sanrio-btn bg-sky-100 hover:bg-sky-200 border-2 border-sky-300 text-sky-900 rounded-full px-3 py-1 text-xs font-black"
      : "sanrio-btn bg-amber-100 hover:bg-amber-200 border-2 border-amber-300 text-amber-900 rounded-full px-3 py-1 text-xs font-black";
  }
}

function renderCurrentQuestion() {
  const q = battle.questions[battle.qIndex];
  battle.answered = false;
  battle.usedFiftyThisQ = 0;
  battle.usedHintThisQ = false;
  battle.usedFreeHintThisQ = false;
  battle.confidentActive = false;
  battle._qShownAt = Date.now();
  if (battle.mode === "tower" && (battle.towerFloor || 1) > 50 && ((battle.towerFloor || 1) % 10 === 0) && battle.towerBossCharging) {
    if (typeof showBattleDrama === "function") showBattleDrama("⚠️ 塔王正在蓄力大招！交出「小夥伴合擊」或「連擊大招」答對即可斷招破防！", "", 2200);
  }
  renderBattleSkills();
  renderHintButton();
  const qCardEl = document.getElementById("battle-question-card");
  const luckyBanner = document.getElementById("battle-lucky-banner");
  const luckyTag = document.getElementById("battle-lucky-prize-tag");
  const isLuckyNow = isCurrentQuestionLucky();
  if (qCardEl) qCardEl.classList.toggle("battle-lucky-card", isLuckyNow);
  if (luckyBanner) luckyBanner.classList.toggle("hidden", !isLuckyNow);
  if (luckyTag && isLuckyNow) {
    luckyTag.textContent = (battle.luckyPrizeType === "egg") ? "🥚 +1 孵蛋進度" : "⭐ +8 星星";
  }
  renderConfidentBetUI();

  document.getElementById("q-tag").textContent = q.tag;
  const _qStemTxt = (typeof resolveHeroStoryText === "function") ? resolveHeroStoryText(q.q) : q.q;
  document.getElementById("q-text").innerHTML = renderSafeQuestionHtml(_qStemTxt);
  const qTtsBar = document.getElementById("q-tts-bar");
  if (qTtsBar) {
    if (q.ttsWord) {
      qTtsBar.classList.remove("hidden");
      const bNorm = document.getElementById("btn-q-tts-normal");
      const bSlow = document.getElementById("btn-q-tts-slow");
      const speakW = (typeof resolveHeroStoryText === "function") ? resolveHeroStoryText(q.ttsWord) : q.ttsWord;
      if (bNorm) bNorm.onclick = () => { if (typeof speakText === "function") speakText(speakW, "en-US", 0.92); if (typeof markDailyAction === "function") markDailyAction("tts", 1); };
      if (bSlow) bSlow.onclick = () => { if (typeof speakText === "function") speakText(speakW, "en-US", 0.48); if (typeof markDailyAction === "function") markDailyAction("tts", 1); };
    } else {
      qTtsBar.classList.add("hidden");
    }
  }
  const safeHintTxt = getSafeBattleHint(q);
  const isLowGradePhonicsQ = (CLOUD_GRADE === "G1" || CLOUD_GRADE === "G2")
    && battle && battle.stage && battle.stage.subject === "英文"
    && !!(q.ttsWord || /發音|拼讀|音素|字母|Phonics/i.test(String(q.tag || "") + " " + String(q.q || "")));
  const hintBoxEl = document.getElementById("q-hint-box");
  hintBoxEl.classList.add("hidden");
  hintBoxEl.innerHTML = `<div class="flex items-start justify-between gap-2">
    <div class="text-left leading-relaxed">
      <div>💡 小精靈提示：${escapeHtmlSafe(safeHintTxt)}</div>
      ${isLowGradePhonicsQ
        ? `<div class="text-[11px] font-black text-sky-800 mt-1">🎧 在練功房有紅藍拼讀色塊可以點喇叭慢速聽喔！</div>`
        : `<div class="text-[11px] font-bold text-amber-700/85 mt-0.5">還是不確定嗎？可以先思考一下，或使用 ✂️ 刪錯縮小範圍喔！</div>`}
    </div>
    <button id="btn-speak-hint-inline" type="button" class="sanrio-btn shrink-0 px-2 py-1 rounded-full bg-amber-200 hover:bg-amber-300 text-amber-950 text-[11px] font-black">🔊 唸提示</button>
  </div>`;
  const spkHint = document.getElementById("btn-speak-hint-inline");
  if (spkHint) spkHint.addEventListener("click", (ev) => { ev.stopPropagation(); speakText(safeHintTxt); });
  if (typeof clearBattleDrama === "function") clearBattleDrama();
  invalidatePendingAiAnalogy();
  document.getElementById("q-feedback").classList.add("hidden");
  const bagDrawer = document.getElementById("battle-bag-drawer");
  if (bagDrawer) bagDrawer.classList.add("hidden");
  if (battle.qIndex >= 1) {
    const dlg = document.getElementById("boss-dialogue-box");
    if (dlg) dlg.classList.add("hidden");
  }

  if (battle) battle.qShownAt = Date.now();
  const optsEl = document.getElementById("q-options");
  const maxOptLen = Math.max(...q.shuffledOpts.map(t => String(t).length));
  optsEl.className = "grid grid-cols-2 gap-2.5";
  optsEl.innerHTML = "";
  const labels = ["A", "B", "C", "D"];
  const optTextCls = maxOptLen >= 14 ? "text-[12.5px] sm:text-base leading-snug" : "text-[13.5px] sm:text-base leading-snug";

  q.shuffledOpts.forEach((optText, idx) => {
    const btn = document.createElement("button");
    btn.className = `sanrio-btn text-left min-h-[54px] p-2.5 sm:p-3.5 rounded-2xl border-2 border-pink-200 bg-pink-50/40 hover:bg-pink-100/70 font-bold ${optTextCls} flex items-center gap-2 sm:gap-2.5`;
    btn.innerHTML = `<span class="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-white border border-pink-300 text-pink-600 flex items-center justify-center text-[11px] sm:text-xs font-black shrink-0">${labels[idx]}</span><span class="min-w-0 break-words">${optText}</span>`;
    btn.addEventListener("click", () => handleAnswer(idx));
    if (battle && (battle.mode === "stage" || battle.mode === "dungeon")) {
      btn.disabled = true;
      btn.classList.add("opacity-75");
    }
    optsEl.appendChild(btn);
  });
  clearBattleReadLock();
  if (battle && (battle.mode === "stage" || battle.mode === "dungeon")) {
    const curQIdx = battle.qIndex;
    battleReadLockTimer = setTimeout(() => {
      if (!battle || battle.answered || battle.qIndex !== curQIdx) return;
      document.querySelectorAll("#q-options button").forEach(b => {
        b.disabled = false;
        b.classList.remove("opacity-75");
      });
    }, 1500);
  }
}

function triggerAnim(el, cls, restoreIdle = "") {
  el.className = el.className.replace(/anim-\S+/g, "").trim();
  void el.offsetWidth;
  el.classList.add(cls);
  if (restoreIdle) {
    setTimeout(() => {
      el.classList.remove(cls);
      el.classList.add(restoreIdle);
    }, 580);
  }
}

function spawnBattleFX(text, isCrit = false) {
  const fx = document.getElementById("fx-layer");
  fx.innerHTML = `
    <div class="anim-slash text-4xl sm:text-5xl select-none">${isCrit ? "🌟💥" : "✨"}</div>
    <div class="anim-float-dmg absolute top-2 left-1/2 font-black text-xl sm:text-2xl ${isCrit ? "text-amber-500" : "text-rose-500"} drop-shadow-sm whitespace-nowrap">${text}</div>
  `;
  setTimeout(() => { fx.innerHTML = ""; }, 950);
}


// ============================================================================
// v6.50.46 (Batch 3): 💡 答錯解析「換個生活比喻講給我聽」共用引擎（戰鬥＋記憶小鬧鐘共用）
// - 嚴格角色↔頭像一致：誰講話就顯示誰的頭像（resolveAiBuddyMeta_）
// - 雙層快取（本機 localStorage 30 筆 + GAS 6 小時 SHA-256），命中快取不扣日次數
// - 切題作廢序號 (_aiAnalogyReqSeq)，不拖慢戰鬥節奏、零星星防通膨
// ============================================================================
const AI_ANALOGY_CACHE_KEY = "sanrio_rpg_ai_analogy_cache_v1";
const AI_ANALOGY_DAILY_KEY = "sanrio_rpg_ai_analogy_daily_v1";
const AI_ANALOGY_DAILY_CAP = 10;
let _aiAnalogyReqSeq = 0;

function resolveAiBuddyMeta_(subject, textForSpeakerDetect = "", explicitBuddyId = "") {
  const cinOk = !!(typeof state === "object" && state && (state.cinnamonUnlocked || state.cinnamorollUnlocked));
  let bId = String(explicitBuddyId || "").trim();
  const txt = String(textForSpeakerDetect || "").trim();
  // Text speaker ALWAYS wins so avatar never mismatches who is talking!
  if (/^(?:🐾\s*)?帕恰狗|帕恰狗(?:說|提醒|建議|告訴|幫你|悄悄)/.test(txt)) {
    bId = "pochacco";
  } else if (cinOk && /^(?:☁️?\s*)?大耳狗|大耳狗(?:說|提醒|建議|告訴|幫你|悄悄)/.test(txt)) {
    bId = "cinnamon";
  } else if (/^(?:🍮\s*)?布丁狗|布丁狗(?:說|提醒|建議|告訴|幫你|悄悄)/.test(txt)) {
    bId = "purin";
  }
  if (bId !== "purin" && bId !== "pochacco" && bId !== "cinnamon") {
    bId = (subject === "數學" || subject === "自然")
      ? "pochacco"
      : ((subject === "英文" && cinOk) ? "cinnamon" : "purin");
  }
  if (bId === "cinnamon" && !cinOk) bId = "purin";

  if (bId === "pochacco") {
    return {
      id: "pochacco",
      name: "帕恰狗",
      avatar: (typeof ASSETS !== "undefined" && ASSETS.avatarPochacco) || "./assets/avatar_pochacco.webp",
      cardCls: "bg-[#F1FAFE] border-[#A8D6EE]",
      badgeCls: "bg-[#D7EFFA] text-[#1A5478] border-[#7DBBE0]",
      titleCls: "text-[#17486B]"
    };
  }
  if (bId === "cinnamon") {
    return {
      id: "cinnamon",
      name: "大耳狗",
      avatar: (typeof ASSETS !== "undefined" && ASSETS.avatarCinnamon) || "./assets/avatar_cinnamon.webp",
      cardCls: "bg-[#F6F1FE] border-[#CAB6ED]",
      badgeCls: "bg-[#EAE0FA] text-[#4C2A78] border-[#B99BE2]",
      titleCls: "text-[#4A2E7A]"
    };
  }
  return {
    id: "purin",
    name: "布丁狗",
    avatar: (typeof ASSETS !== "undefined" && ASSETS.avatarPurin) || "./assets/avatar_purin.webp",
    cardCls: "bg-[#FFFBF0] border-[#EBD09B]",
    badgeCls: "bg-[#FFF0C8] text-[#7A4A0A] border-[#E5B05A]",
    titleCls: "text-[#6E4008]"
  };
}

function invalidatePendingAiAnalogy() {
  _aiAnalogyReqSeq += 1;
}

function _aiAnalogyCanUse() {
  const enabled = !(typeof state === "object" && state && state.aiIdiomHelperEnabled === false);
  const hasCloud = !!(typeof cloudSession === "object" && cloudSession && cloudSession.apiUrl && cloudSession.familyKey && cloudSession.aiAllowed !== false);
  return enabled && hasCloud;
}

function _aiAnalogyDailyUsed() {
  const today = (typeof getTodayStr === "function") ? getTodayStr() : new Date().toISOString().slice(0, 10);
  try {
    const obj = JSON.parse(localStorage.getItem(AI_ANALOGY_DAILY_KEY) || "null");
    if (obj && obj.date === today) return Math.max(0, Number(obj.count) || 0);
  } catch (_) {}
  return 0;
}

function _aiAnalogyMarkDailyUsed() {
  const today = (typeof getTodayStr === "function") ? getTodayStr() : new Date().toISOString().slice(0, 10);
  const next = _aiAnalogyDailyUsed() + 1;
  try {
    localStorage.setItem(AI_ANALOGY_DAILY_KEY, JSON.stringify({ date: today, count: next }));
  } catch (_) {}
  return next;
}

function _aiAnalogyFingerprint(grade, subject, qText, wrongChosen) {
  const cinFlag = (typeof state === "object" && state && state.cinnamonUnlocked) ? "1" : "0";
  const full = `${grade}|${subject}|${cinFlag}|${String(qText || "").trim().slice(0, 90)}|${String(wrongChosen || "").trim().slice(0, 40)}`;
  let h = 2166136261;
  for (let i = 0; i < full.length; i++) {
    h ^= full.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `an_${(h >>> 0).toString(36)}`;
}

function _aiAnalogyLoadCache(fp) {
  try {
    const map = JSON.parse(localStorage.getItem(AI_ANALOGY_CACHE_KEY) || "{}");
    if (map && map[fp] && map[fp].analogy) return map[fp];
  } catch (_) {}
  return null;
}

function _aiAnalogySaveCache(fp, entry) {
  try {
    const map = JSON.parse(localStorage.getItem(AI_ANALOGY_CACHE_KEY) || "{}");
    map[fp] = Object.assign({}, entry, { ts: Date.now() });
    const keys = Object.keys(map);
    if (keys.length > 30) {
      keys.sort((a, b) => ((map[a] && map[a].ts) || 0) - ((map[b] && map[b].ts) || 0));
      while (keys.length > 30) delete map[keys.shift()];
    }
    localStorage.setItem(AI_ANALOGY_CACHE_KEY, JSON.stringify(map));
  } catch (_) {}
}

function mountWrongAnalogyButton(containerEl, opts = {}) {
  if (!containerEl) return;
  const qText = String(opts.q || "").trim();
  const correctAns = String(opts.correctAns || "").trim();
  const wrongChosen = String(opts.wrongChosen || "").trim();
  const origExplain = String(opts.origExplain || "").trim();
  const subject = String(opts.subject || "綜合").trim();
  if (!qText || !correctAns) return;

  const grade = (typeof CLOUD_GRADE === "string" && CLOUD_GRADE) ? CLOUD_GRADE : "G4";
  const fp = _aiAnalogyFingerprint(grade, subject, qText, wrongChosen);
  const cached = _aiAnalogyLoadCache(fp);
  const canAi = _aiAnalogyCanUse();
  if (!cached && !canAi) return;

  const esc = (typeof escapeHtmlSafe === "function") ? escapeHtmlSafe : (s => String(s || "").replace(/[&<>"']/g, m => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[m])));
  const wc = (typeof renderWatercolorHtmlSafe === "function") ? renderWatercolorHtmlSafe : (x => x);
  const defaultBuddy = resolveAiBuddyMeta_(subject, "", "");

  const slot = document.createElement("div");
  slot.className = "mt-2.5 pt-2 border-t border-amber-200/70";
  containerEl.appendChild(slot);

  const _getAnalogyCap = () => (typeof getCloudAiQuotaCap === "function") ? getCloudAiQuotaCap(AI_ANALOGY_DAILY_CAP) : AI_ANALOGY_DAILY_CAP;

  const renderSlot = (st) => {
    if (!slot || !document.body.contains(slot)) return;
    const capNow = _getAnalogyCap();
    if (st.status === "loading") {
      slot.innerHTML = wc(`
        <div class="p-2.5 rounded-2xl bg-[#F8F5FF] border border-[#D4C3F0] flex items-center gap-2">
          <img src="${defaultBuddy.avatar}" alt="${defaultBuddy.name}" decoding="sync" class="w-7 h-7 rounded-full bg-white border border-white shadow-2xs object-cover shrink-0 animate-bounce" />
          <span class="text-xs font-black text-[#4A2E7A] animate-pulse">${defaultBuddy.name}正在想一個超好懂的生活比喻…</span>
        </div>`);
      return;
    }
    if (st.status === "ok" && st.analogy) {
      const bm = resolveAiBuddyMeta_(subject, st.analogy, st.buddyId || defaultBuddy.id);
      const speakPayload = `${bm.name}用生活比喻講給你聽：${st.analogy}${st.takeaway ? "。記住口訣：" + st.takeaway : ""}`;
      slot.innerHTML = wc(`
        <div class="p-2.5 rounded-2xl border-2 ${bm.cardCls} space-y-1.5 shadow-2xs text-left">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-1.5 min-w-0">
              <img src="${bm.avatar}" alt="${bm.name}" decoding="sync" class="w-7 h-7 rounded-full bg-white border border-white shadow-2xs object-cover shrink-0" />
              <span class="px-2 py-0.5 rounded-full border text-[10.5px] font-black shrink-0 ${bm.badgeCls}">${bm.name}的生活比喻</span>
            </div>
            <button type="button" class="btn-ai-analogy-say sanrio-btn shrink-0 px-2.5 py-0.5 rounded-full bg-white hover:bg-amber-50 border border-amber-300 text-amber-900 text-[11px] font-black whitespace-nowrap">🔊 唸給我聽</button>
          </div>
          <div class="text-xs sm:text-sm font-bold text-stone-800 leading-relaxed">${esc(st.analogy)}</div>
          ${st.takeaway ? `<div class="inline-block px-2.5 py-0.5 rounded-full bg-white border border-amber-200 text-[11px] font-black ${bm.titleCls}">✨ 口訣：${esc(st.takeaway)}</div>` : ""}
        </div>`);
      const sayBtn = slot.querySelector(".btn-ai-analogy-say");
      if (sayBtn) {
        sayBtn.addEventListener("click", () => {
          if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
          if (typeof SFX !== "undefined") SFX.click();
          if (typeof speakText === "function") speakText(speakPayload, "zh-TW", 0.94);
        });
      }
      return;
    }
    if (st.status === "error" || st.status === "offline" || st.status === "limit") {
      const msg = st.msg || (st.status === "limit"
        ? `今日生活比喻小幫手已用滿 ${capNow} 次囉，明天再來請小夥伴講解！`
        : (st.status === "offline" ? "目前沒有網路連線，連上網路就能聽生活比喻喔！" : "小夥伴剛剛靈感打盹了，再點一次試試看！"));
      slot.innerHTML = wc(`
        <div class="p-2 rounded-xl bg-[#FFFBF0] border border-[#ECD094] flex items-center justify-between gap-2">
          <span class="text-[11px] font-bold text-[#7A4A0A] leading-snug">💡 ${esc(msg)}</span>
          ${st.status === "error" ? `<button type="button" class="btn-ai-analogy-go sanrio-btn shrink-0 px-2.5 py-0.5 rounded-full bg-white border border-[#E5B05A] text-[#7A4A0A] text-[11px] font-black whitespace-nowrap">再試一次</button>` : ""}
        </div>`);
      const retryBtn = slot.querySelector(".btn-ai-analogy-go");
      if (retryBtn) retryBtn.addEventListener("click", triggerFetch);
      return;
    }

    const rem = Math.max(0, capNow - _aiAnalogyDailyUsed());
    slot.innerHTML = wc(`
      <button type="button" class="btn-ai-analogy-go sanrio-btn w-full py-1.5 px-3 rounded-xl bg-[#F8F5FF] hover:bg-[#EFE9FD] border border-[#D4C3F0] text-[#4A2E7A] text-xs font-black flex items-center justify-between gap-2 shadow-2xs">
        <span class="inline-flex items-center gap-1.5 min-w-0">
          <img src="${defaultBuddy.avatar}" alt="${defaultBuddy.name}" decoding="sync" class="w-5 h-5 rounded-full bg-white border border-white object-cover shrink-0" />
          <span class="truncate">💡 還是不太懂？請${defaultBuddy.name}換個生活比喻講給我聽</span>
        </span>
        <span class="px-2 py-0.5 rounded-full bg-white border border-[#D4C3F0] text-[10px] font-black text-[#5B3A8C] shrink-0 whitespace-nowrap">${cached ? "已備好" : `剩 ${rem}/${capNow}`}</span>
      </button>`);
    const goBtn = slot.querySelector(".btn-ai-analogy-go");
    if (goBtn) goBtn.addEventListener("click", triggerFetch);
  };

  const triggerFetch = () => {
    if (typeof SFX !== "undefined") SFX.click();
    const hit = _aiAnalogyLoadCache(fp);
    if (hit) {
      renderSlot({ status: "ok", buddyId: hit.buddyId, analogy: hit.analogy, takeaway: hit.takeaway });
      return;
    }
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      renderSlot({ status: "offline" });
      return;
    }
    if (_aiAnalogyDailyUsed() >= _getAnalogyCap()) {
      renderSlot({ status: "limit" });
      return;
    }
    const mySeq = ++_aiAnalogyReqSeq;
    renderSlot({ status: "loading" });

    fetch(cloudSession.apiUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        action: "explainAnalogy",
        familyKey: cloudSession.familyKey || "",
        grade: grade,
        subject: subject,
        q: qText.slice(0, 180),
        correctAns: correctAns.slice(0, 80),
        wrongChosen: wrongChosen.slice(0, 80),
        origExplain: origExplain.slice(0, 160),
        buddyId: defaultBuddy.id,
        buddyName: defaultBuddy.name,
        cinnamonUnlocked: !!(typeof state === "object" && state && (state.cinnamonUnlocked || state.cinnamorollUnlocked))
      })
    })
      .then(r => (r && r.ok) ? r.json() : null)
      .then(data => {
        if (_aiAnalogyReqSeq !== mySeq || !document.body.contains(slot)) return;
        if (!data || !data.ok || !data.analogy) {
          renderSlot({ status: "error", msg: (data && data.error) || "" });
          return;
        }
        _aiAnalogyMarkDailyUsed();
        const savedEntry = {
          buddyId: data.buddyId || defaultBuddy.id,
          analogy: data.analogy,
          takeaway: data.takeaway || ""
        };
        _aiAnalogySaveCache(fp, savedEntry);
        renderSlot({ status: "ok", ...savedEntry });
      })
      .catch(() => {
        if (_aiAnalogyReqSeq !== mySeq || !document.body.contains(slot)) return;
        renderSlot({ status: "error" });
      });
  };

  renderSlot({ status: "idle" });
}

function handleAnswer(chosenIdx) {
  if (battle.answered) return;
  battle.answered = true;
  const wasConfident = !!battle.confidentActive;
  const wasLuckyQ = isCurrentQuestionLucky();
  renderHintButton();
  renderConfidentBetUI();

  const q = battle.questions[battle.qIndex];
  const isCorrect = chosenIdx === q.correctIdx;
  battle.lastWrong = !isCorrect;
  if (!isCorrect) {
    battle.wrongStreak = (battle.wrongStreak || 0) + 1;
    if (battle.qShownAt && (Date.now() - battle.qShownAt) < 2000) {
      battle._fastWrongStreak = (battle._fastWrongStreak || 0) + 1;
    }
  } else {
    battle.wrongStreak = 0;
    battle._fastWrongStreak = 0;
  }
  const optionButtons = document.querySelectorAll("#q-options button");

  optionButtons.forEach((b, i) => {
    b.disabled = true;
    if (i === q.correctIdx) {
      b.className = "p-2.5 sm:p-3.5 rounded-2xl border-2 border-emerald-400 bg-emerald-100 font-bold text-sm sm:text-base flex items-center gap-2.5 text-emerald-900";
    } else if (i === chosenIdx && !isCorrect) {
      b.className = "p-2.5 sm:p-3.5 rounded-2xl border-2 border-rose-400 bg-rose-100 font-bold text-sm sm:text-base flex items-center gap-2.5 text-rose-900";
    } else {
      b.className = "hidden";
    }
  });

  const heroWrap = document.getElementById("hero-wrap");
  const partnerWrap = document.getElementById("partner-wrap");
  const monsterWrap = document.getElementById("monster-wrap");
  const speech = document.getElementById("hero-speech");
  const fbBox = document.getElementById("q-feedback");
  const fbText = document.getElementById("q-feedback-text");

  if (isCorrect) {
    SFX.attack();
    battle.combo += 1;
    if (battle.combo > state.maxCombo) state.maxCombo = battle.combo;

    const curHeroObj = HEROES[state.hero] || HEROES.purin;
    const isSubjectBonus = !!(battle.stage && curHeroObj.bonusSubjects.includes(battle.stage.subject));
    const isCinnSpecial = (state.hero === "cinnamon" && (battle.mode === "tower" || battle.mode === "purify"));
    const captainDmgMult = isSubjectBonus ? (state.hero === "cinnamon" ? 1.20 : 1.15) : (isCinnSpecial ? 1.10 : 1.0);
    const ultNeed = getBattleUltNeed(battle);
    const isUlt = battle.combo > 0 && (battle.combo % ultNeed === 0);
    const tb = getTreasureBonuses(battle.stage ? battle.stage.subject : "");
    const tr = state.training || { ultLv: 0, atkLv: 0, shieldLv: 0 };
    const cb = getCollectionBonuses();
    const petB = (typeof getActivePetBonuses === "function") ? getActivePetBonuses() : { atkBonus: 0, dmgPct: 0, eggBoostPct: 0, assistPet: null };
    const bondB = (typeof getBondInfo === "function") ? getBondInfo(state.bondExp || 0) : { ultBonus: 0, starPct: 0 };
    const rawDmg = (isUlt ? (45 + (tr.ultLv || 0) * 12 + cb.ultBonus + (bondB.ultBonus || 0) + (tb.ultBoostAtk || 0) + (tb.ult4CinnBonus || 0)) : (20 + (battle.combo >= 3 ? 5 : 0))) + tb.atkBonus + cb.atkBonus + (tr.atkLv || 0) * 3 + getLevelAtkBonus() + (petB.atkBonus || 0);
    let dmg = Math.round(rawDmg * captainDmgMult * (battle.subjectDmgMult || 1) * (1 + (petB.dmgPct || 0) / 100));
    if (isUlt && (tr.ultLv || 0) >= 5) { state.stars = (state.stars || 0) + 5; }
    if (battle.usedHintThisQ && battle.hintOpenedAt && (Date.now() - battle.hintOpenedAt >= 1500)) {
      if ((battle.hintCountedThisBattle || 0) < 2) {
        battle.hintCountedThisBattle = (battle.hintCountedThisBattle || 0) + 1;
        state.hintCorrectTotal = (state.hintCorrectTotal || 0) + 1;
        if ((tr.hintLv || 0) >= 2) { state.stars = (state.stars || 0) + 1; }
      }
    }

    let phaseEventMsg = "";
    if (battle.mode === "stage" && battle.stageAllyBoostActive) {
      dmg = Math.round(dmg * 1.8);
      battle._stageAllyBoostFiredName = battle.stageAllyBoostName || "小夥伴";
      battle.stageAllyBoostActive = false;
      battle.stageAllyBoostName = "";
      battle.stageAllyBoostId = "";
    }
    if (battle.isFinalBoss && battle.bossPhase === 2 && battle.bossShieldHits > 0) {
      battle.bossShieldHits -= 1;
      if (battle.bossShieldHits === 0) {
        battle.bossShieldBroken = true;
        const shBonus = (typeof applyReviewStarRate === "function") ? applyReviewStarRate(25) : 25;
        battle.bossShieldBonus = shBonus;
        state.stars += shBonus;
        if (typeof confetti === "function") confetti({ particleCount: 45, spread: 60, origin: { y: 0.45 } });
        phaseEventMsg = `💥 水晶護罩擊碎！現場獲得 +${shBonus} ⭐ 破罩賞金，魔王防禦解除！`;
      } else {
        phaseEventMsg = `🛡️ 擊中水晶護罩！再連續答對 ${battle.bossShieldHits} 題即可擊碎並拿 +25 ⭐！`;
      }
    } else {
      const halfHp = Math.ceil(battle.monsterMaxHp * 0.5);
      if (battle.isFinalBoss && battle.bossPhase === 1 && (battle.monsterHp - dmg) <= halfHp) {
        battle.monsterHp = halfHp;
        battle.bossPhase = 2;
        battle.bossShieldHits = 2;
        phaseEventMsg = "🌈 彩虹水晶龍覺醒進入二階段！展開「2 連擊水晶護罩」，連對 2 題擊碎護罩拿 +25 ⭐！";
      } else {
        const appliedDmg = (battle.mode === "dungeon") ? 100 : dmg;
        battle.monsterHp = Math.max(0, battle.monsterHp - appliedDmg);
      }
    }
    const cbNow = getCollectionBonuses();
    const gearTrigTags = [];
    if (battle.combo > 0 && battle.combo % 3 === 0) {
      state.combo3Total = (state.combo3Total || 0) + 1;
      if (tb.comboStarBonus > 0) {
        const cStar = (battle.mode === "stage" && typeof applyReviewStarRate === "function") ? applyReviewStarRate(tb.comboStarBonus) : tb.comboStarBonus;
        state.stars = (state.stars || 0) + cStar;
        gearTrigTags.push(`⭐ 星語神筆3連對 +${cStar}⭐`);
      }
      if (cbNow.purinAccSet) {
        if (battle.mode !== "dungeon" && !(battle.isFinalBoss && battle.bossPhase === 2 && battle.bossShieldHits > 0)) {
          const halfHpP = Math.ceil(battle.monsterMaxHp * 0.5);
          if (battle.isFinalBoss && battle.bossPhase === 1 && (battle.monsterHp - 6) <= halfHpP) {
            battle.monsterHp = halfHpP;
          } else {
            battle.monsterHp = Math.max(0, battle.monsterHp - 6);
          }
        }
        state.stars = (state.stars || 0) + 3;
        gearTrigTags.push("🍮 甜點連擊 +6傷/+3⭐");
      }
      if (cbNow.combo3StarBonus > 0) {
        state.stars = (state.stars || 0) + cbNow.combo3StarBonus;
        gearTrigTags.push(`🌸 音樂盒3連擊 +${cbNow.combo3StarBonus}⭐`);
      }
    }
    if (battle.combo > 0 && battle.combo % 4 === 0 && cbNow.cinnamonAccSet) {
      if (battle.mode !== "dungeon" && !(battle.isFinalBoss && battle.bossPhase === 2 && battle.bossShieldHits > 0)) {
        const halfHpC = Math.ceil(battle.monsterMaxHp * 0.5);
        if (battle.isFinalBoss && battle.bossPhase === 1 && (battle.monsterHp - 8) <= halfHpC) {
          battle.monsterHp = halfHpC;
        } else {
          battle.monsterHp = Math.max(0, battle.monsterHp - 8);
        }
      }
      gearTrigTags.push("☁️ 肉桂劍氣4連擊 +8傷");
    }
    if (isUlt && (tb.ult4CinnBonus || 0) > 0) gearTrigTags.push("✨ 寶物強化 +15 攻");
    if (isUlt && (tb.ultBoostAtk || 0) > 0) gearTrigTags.push("📏 星算神尺 +25 攻");
    if (isUlt && cbNow.cinnamonSwordSet) {
      if (battle.mode !== "dungeon" && !(battle.isFinalBoss && battle.bossPhase === 2 && battle.bossShieldHits > 0)) {
        const halfHpS = Math.ceil(battle.monsterMaxHp * 0.5);
        if (battle.isFinalBoss && battle.bossPhase === 1 && (battle.monsterHp - 10) <= halfHpS) {
          battle.monsterHp = halfHpS;
        } else {
          battle.monsterHp = Math.max(0, battle.monsterHp - 10);
        }
      }
      state.stars = (state.stars || 0) + 3;
      gearTrigTags.push("⚔️ 3劍大招 +10傷/+3⭐");
    }
    if (battle.usedFreeHintThisQ && cbNow.pochaccoAccSet) {
      state.stars = (state.stars || 0) + 3;
      gearTrigTags.push("🐾 冒險直覺 +3⭐");
    }
    battle._lastGearTrigHtml = gearTrigTags.length
      ? `<div class="mt-1 flex flex-wrap gap-1">${gearTrigTags.map(t => `<span class="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-black">${t}</span>`).join("")}</div>`
      : "";
    state.bondExp = (state.bondExp || 0) + 1;
    state.totalCorrect = (state.totalCorrect || 0) + 1;
    let eggExtra = 0;
    if (typeof addPetEggProgress === "function") {
      addPetEggProgress(1, { source: "baseAnswer", silent: true });
      const _hasIncEgg = !!(state.petEgg && (state.petEgg.progress || 0) < (state.petEgg.target || 15));
      if (_hasIncEgg) {
        const totalEggPct = Math.min(85, (battle.eggBoostPct || 0) + (petB.eggBoostPct || 0) + (cbNow.eggBoostPct || 0));
        if (totalEggPct > 0 && Math.random() * 100 < totalEggPct) {
          addPetEggProgress(1, { source: "baseAnswer", silent: true });
          eggExtra = 1;
        }
      }
    }

    // Lv.3+ 迷你寵物 3 連擊應援追擊（每場觸發 1 次）
    let petAssistHtml = "";
    if (battle.mode === "stage" && battle.combo === 3 && !battle.petAssistUsed && petB.assistPet) {
      battle.petAssistUsed = true;
      const ap = petB.assistPet;
      const aName = getMiniPetDisplayName(ap);
      const lvIdx = Math.max(0, Math.min(2, ap.lv - 3));
      const dmgMap = {
        pet_hood_dog: [12, 18, 28],
        pet_mint_hamster: [10, 15, 22],
        pet_chinchilla: [12, 18, 26],
        pet_berry_cat: [10, 15, 22],
        pet_cloud_duck: [10, 15, 22],
        pet_star_unicorn: [15, 22, 30],
        pet_lucky_pony: [12, 18, 25]
      };
      const aDmg = (dmgMap[ap.id] || [10, 15, 22])[lvIdx];
      if (!(battle.isFinalBoss && battle.bossPhase === 2 && battle.bossShieldHits > 0)) {
        const halfHp = Math.ceil(battle.monsterMaxHp * 0.5);
        if (battle.isFinalBoss && battle.bossPhase === 1 && (battle.monsterHp - aDmg) <= halfHp) {
          battle.monsterHp = halfHp;
        } else {
          battle.monsterHp = Math.max(0, battle.monsterHp - aDmg);
        }
      }
      let extraTxt = "";
      if (ap.id === "pet_mint_hamster") {
        const rawCheek = [5, 8, 12][lvIdx];
        const cheekStars = (typeof applyReviewStarRate === "function") ? applyReviewStarRate(rawCheek) : rawCheek;
        state.stars += cheekStars;
        extraTxt = `，並從頰囊抖出 +${cheekStars} ⭐！`;
      } else if (ap.id === "pet_chinchilla") {
        const _chEg = (typeof addPetEggProgress === "function") ? addPetEggProgress(1, { silent: true }) : null;
        if (_chEg && _chEg.converted > 0) extraTxt = `，蓬鬆星尾轉化 +${_chEg.stars} ⭐、+${_chEg.bond} 友誼！`;
        else if (_chEg && _chEg.reserved > 0) extraTxt = `，蓬鬆星尾暖蛋儲備 +${_chEg.reserved}（${Math.min(6, state.warmEggReserve || 0)}/6）！`;
        else extraTxt = `，蓬鬆星尾再 +1 孵蛋進度！`;
      } else if (ap.id === "pet_lucky_pony") {
        const ponyStars = (typeof applyReviewStarRate === "function") ? applyReviewStarRate(3) : 3;
        state.stars += ponyStars;
        extraTxt = `，元寶閃閃蹄再撒出 +${ponyStars} ⭐！`;
      }
      const _extraWc = (typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(extraTxt, "w-3.5 h-3.5 inline-block object-contain align-[-2px] shrink-0") : extraTxt;
      petAssistHtml = `<div class="mt-1.5 p-2 rounded-xl bg-gradient-to-r from-pink-100 to-amber-100 border border-pink-300 flex items-center gap-2 text-xs font-black text-pink-900"><img referrerpolicy="no-referrer" src="${ap.img}" class="w-9 h-9 object-contain sprite-cutout shrink-0" alt="${aName}" /><div><strong>${aName} (${ap.lv} 級)</strong> 蹦出來應援追擊！造成 <strong>-${aDmg}</strong> 傷害${_extraWc}</div></div>`;
    }
    battle._lastPhaseMsg = phaseEventMsg;
    battle._lastEggExtra = eggExtra;
    battle._lastPetAssistHtml = petAssistHtml;
    if (battle.stage && battle.stage.subject && state.subjectStats && state.subjectStats[battle.stage.subject]) {
      state.subjectStats[battle.stage.subject].ok += 1;
    }
    if (battle.mode === "stage" && battle.stage && battle.stage.id) {
      if (!state.stageMastery) state.stageMastery = {};
      if (!state.stageMastery[battle.stage.id]) state.stageMastery[battle.stage.id] = [];
      const qCode = qHash(q.q);
      if (!state.stageMastery[battle.stage.id].includes(qCode) && state.stageMastery[battle.stage.id].length < 60) {
        state.stageMastery[battle.stage.id].push(qCode);
      }
    }
    syncDailyProgress(true, battle.combo >= 3, false, {
      subject: battle.stage ? battle.stage.subject : "",
      isPurify: battle.mode === "purify"
    });
    const _towerFloorBeforeClear = (battle.mode === "tower") ? (battle.towerFloor || 1) : 1;
    if (battle.mode === "tower") {
      const curF = battle.towerFloor || 1;
      const isBossF = (curF % 5 === 0);
      if (battle.towerZoneMod && battle.towerZoneMod.id === "weakDrill") {
        battle.towerBonusExp = (battle.towerBonusExp || 0) + 5;
      }
      if (battle.towerZoneMod && battle.towerZoneMod.id === "comboFever" && battle.combo >= 3) {
        battle.towerBonusStars = (battle.towerBonusStars || 0) + 3;
      }
      if ((battle.towerLuckyDoubleFloors || 0) > 0) {
        battle.towerLuckyDoubleFloors -= 1;
        battle.towerBonusStars = (battle.towerBonusStars || 0) + 6;
      }
      const _boonsNow = (battle.towerAstralBoons && typeof battle.towerAstralBoons === "object") ? battle.towerAstralBoons : {};
      const _allyEchoLv = Number(_boonsNow.allyEcho || 0);
      const _wakeCombo = _allyEchoLv >= 2 ? 3 : (_allyEchoLv >= 1 ? 4 : 5);
      if (curF > 50 && battle.combo > 0 && battle.combo % _wakeCombo === 0 && Array.isArray(battle.towerAllies)) {
        const usedOne = battle.towerAllies.find(a => a && a.used);
        if (usedOne) {
          usedOne.used = false;
          if (typeof renderTowerAlliesBar === "function") renderTowerAlliesBar(battle);
          if (typeof showBattleDrama === "function") showBattleDrama(`⚡ ${_wakeCombo} 連擊充能！${usedOne.name} 恢復元氣歸隊啦！`, "", 1800);
        }
      }
      if (battle.towerEggAura) {
        battle.towerEggTick = (battle.towerEggTick || 0) + 1;
        if (battle.towerEggTick % 2 === 0 && typeof addPetEggProgress === "function") addPetEggProgress(1);
      }

      let floorClearedNow = true;
      let tower50PhaseMsg = "";
      let towerAllyAssistMsg = "";
      let towerTacticalMsg = "";
      let towerAwakenMsg = "";
      let tower50GrandFinisher = false;
      const _activeAlliesNow = (typeof getTowerActiveAllies === "function") ? getTowerActiveAllies(battle) : [];
      if (isBossF) {
        const isInnerBoss = curF > 50;
        const isInnerTenBoss = isInnerBoss && (curF % 10 === 0);
        const hasArmorAffix = isInnerTenBoss && hasTowerBossAffix(battle, "armor");
        const usedAllyNow = !!battle.towerAllyBoostActive;
        const uNeedNow = getBattleUltNeed(battle);
        const usedUltNow = (battle.combo > 0 && (battle.combo % uNeedNow === 0));
        const _fRuleId = (battle.towerFloorRule && battle.towerFloorRule.id) || "";
        const _fastUltLv = Number(_boonsNow.fastUlt || 0);
        const _prismLv = Number(_boonsNow.prismBlade || 0);
        const _echoLv = Number(_boonsNow.allyEcho || 0);
        const allyPassiveMult = _activeAlliesNow.length * 0.08;
        let allyBoostMult = usedAllyNow ? 0.80 : 0;
        if (usedAllyNow && _echoLv >= 3) allyBoostMult += 0.30;
        if (usedAllyNow && _fRuleId === "allyParty") allyBoostMult *= 2.0;
        const innerModMult = (battle.towerZoneMod && battle.towerZoneMod.id === "critStreak" && battle.combo >= 3 ? 0.50 : 0)
          + (battle.towerZoneMod && battle.towerZoneMod.id === "lastStand" && (battle.shields || 0) <= 1 ? 0.60 : 0);
        const prismMult = _prismLv >= 3 ? 0.70 : (_prismLv === 2 ? 0.45 : (_prismLv === 1 ? 0.25 : 0));
        const fastUltDmgMult = (usedUltNow && _fastUltLv >= 3) ? 0.55 : ((usedUltNow && _fastUltLv === 2) ? 0.25 : 0);
        // v6.50.27: 裏塔 51F+ 連擊雪球（每 5 連對 +15%，上限 +75%）
        const snowballMult = isInnerBoss ? Math.min(0.75, Math.floor((battle.combo || 0) / 5) * 0.15) : 0;
        // v6.50.27 / v6.50.54: 12 秒速答（一般 +35%，速答狂熱樓層 +80%）
        const elapsedMs = battle._qShownAt ? (Date.now() - battle._qShownAt) : 99999;
        const isSpeedCrit = isInnerBoss && elapsedMs <= 12000;
        const speedMult = isSpeedCrit ? (_fRuleId === "speedFever" ? 0.80 : 0.35) : 0;
        let chargeBreakMult = 0;
        const tactTags = [];
        if (snowballMult > 0) tactTags.push(`🔥 連擊雪球 +${Math.round(snowballMult * 100)}%`);
        if (isSpeedCrit) tactTags.push(_fRuleId === "speedFever" ? "⚡ 速答狂熱 +80%" : "⚡ 12秒速答破防 +35%");
        if (prismMult > 0) tactTags.push(`🌈 稜鏡星刃 +${Math.round(prismMult * 100)}%`);
        if (fastUltDmgMult > 0) tactTags.push(`⚡ 連擊快充 +${Math.round(fastUltDmgMult * 100)}%`);
        if (usedAllyNow && _fRuleId === "allyParty") tactTags.push("🐾 夥伴主場翻倍！");
        if (isInnerTenBoss && battle.towerBossCharging) {
          battle.towerBossCharging = false;
          if (usedAllyNow || usedUltNow) {
            chargeBreakMult = 0.60;
            tactTags.push("💥 完美斷招！破防重擊 +60%");
          } else {
            const vmNow = (typeof getBattleVitalMeta === "function") ? getBattleVitalMeta(battle) : { total: battle.shields || 0 };
            if (vmNow.total > 1) {
              battle.shields = Math.max(1, (battle.shields || 1) - 1);
              tactTags.push("⚠️ 未斷招！遭塔王蓄力餘波震掉 1 格防護（可用道具補盾！）");
            } else {
              tactTags.push("⚠️ 塔王蓄力餘波擦身而過！（殘血鎖血保命）");
            }
          }
        }
        let armorMod = 0;
        if (hasArmorAffix) {
          armorMod = (usedAllyNow || usedUltNow) ? 0.50 : -0.35;
          tactTags.push((usedAllyNow || usedUltNow) ? "🛡️ 擊穿堅硬星甲 +50%" : "🛡️ 堅硬星甲減傷（合擊／大招可破甲）");
        }
        const totalExtraMult = Math.max(-0.5, Math.max(0, (battle.towerBossDmgMult || 1) - 1) + allyPassiveMult + allyBoostMult + innerModMult + prismMult + fastUltDmgMult + snowballMult + speedMult + chargeBreakMult + armorMod);
        const extraBossDmg = Math.round(dmg * totalExtraMult);
        if (extraBossDmg !== 0) battle.monsterHp = Math.max(0, battle.monsterHp - extraBossDmg);
        if (tactTags.length) towerTacticalMsg = tactTags.join("・");
        if (usedAllyNow) {
          towerAllyAssistMsg = `⚔️ ${battle.towerAllyBoostName || "小夥伴"} 發動全力合擊，追加重擊！`;
          battle._lastAllyReportBadge = towerAllyAssistMsg;
          battle.towerAllyBoostActive = false;
          battle.towerAllyBoostName = "";
          battle.towerAllyBoostId = "";
        } else if (_activeAlliesNow.length > 0) {
          const striker = _activeAlliesNow[(battle.towerBossQCount || 0) % _activeAlliesNow.length];
          towerAllyAssistMsg = `✨ ${striker.name} 同步合擊追傷 (+${Math.round(allyPassiveMult * 100)}%)！`;
        }
        battle.towerBossQCount = (battle.towerBossQCount || 0) + 1;
        // v6.50.27: 僅第 50 層保留三階段鎖血演出；裏塔 100F/150F 解除硬鎖血，讓大爆發直接貫穿！
        if (curF === 50) {
          const pNow = battle.tower50Phase || 0;
          const p1Hp = Math.ceil((battle.monsterMaxHp || 560) * 0.65);
          const p2Hp = Math.ceil((battle.monsterMaxHp || 560) * 0.30);
          if (pNow < 1 && battle.monsterHp <= p1Hp) {
            battle.monsterHp = p1Hp;
            battle.tower50Phase = 1;
            battle.tower50BarrierTriggered = true;
            const vm50 = (typeof getBattleVitalMeta === "function") ? getBattleVitalMeta(battle) : { total: battle.shields || 0, hardCap: 8 };
            let shBonusTxt = "";
            if (vm50.total < vm50.hardCap) {
              battle.shields = Math.min(vm50.hardCap, (battle.shields || 0) + 1);
              shBonusTxt = " 小隊應援補上 +1🛡️！";
            }
            tower50PhaseMsg = `👑 終極鳳凰王展開星穹結界（65%）！${shBonusTxt}`;
          } else if (pNow < 2 && battle.monsterHp <= p2Hp) {
            battle.monsterHp = p2Hp;
            battle.tower50Phase = 2;
            tower50PhaseMsg = "🌟 終極鳳凰王進入終極覺醒（30%）！發動最後衝刺！";
          }
        }
        const qCap = battle.towerBossQCap || (curF === 50 ? 8 : (curF > 50 ? (curF % 50 === 0 ? 8 : (curF % 10 === 0 ? 4 : 3)) : (curF >= 25 ? 3 : 2)));
        if (battle.monsterHp > 0 && battle.towerBossQCount < qCap) {
          floorClearedNow = false;
          if (isInnerTenBoss && (battle.towerBossQCount === 1 || (curF % 50 === 0 && battle.towerBossQCount === 4))) {
            battle.towerBossCharging = true;
          }
          // v6.50.54: 401F+ 百層大王（500F/600F/700F...）每答 2 題自動變換一個結界詞綴！
          if (curF >= 401 && curF % 100 === 0 && battle.towerBossQCount % 2 === 0 && typeof TOWER_BOSS_AFFIX_POOL !== "undefined") {
            const curAffs = getTowerBossAffixes(battle).slice();
            const unused = TOWER_BOSS_AFFIX_POOL.filter(a => !curAffs.some(c => c.id === a.id));
            if (unused.length > 0 && curAffs.length > 0) {
              const swapIn = unused[Math.floor(Math.random() * unused.length)];
              const nextAffs = [curAffs[curAffs.length - 1], swapIn].slice(0, 2);
              battle.towerBossAffixes = nextAffs;
              battle.towerBossAffix = nextAffs[0];
              tactTags.push(`🔄 塔王變換結界！「${nextAffs.map(x => x.icon + x.name).join("・")}」`);
              towerTacticalMsg = tactTags.join("・");
            }
          }
        } else {
          battle.monsterHp = 0;
          battle.towerBossCharging = false;
        }
      } else {
        battle.towerAllyBoostActive = false;
        battle.towerAllyBoostName = "";
        battle.monsterHp = 0;
      }

      if (floorClearedNow) {
        const clearedF = curF;
        battle._towerBossContinue = false;
        battle.towerDisplayFloor = clearedF;
        if (isBossF) {
          const isF50 = (clearedF % 50 === 0);
          const isMidBoss = !isF50 && clearedF >= 25;
          const isBounty = !!(battle.towerZoneMod && battle.towerZoneMod.id === "bossBounty");
          const chTier = getTowerChallengeTier(battle.towerEstAtk || getTowerPlayerBaseAtk(battle.towerSubj));
          const bStars = isF50
            ? (isBounty ? 240 : 180)
            : (isMidBoss ? (isBounty ? 90 : 45) : (isBounty ? 60 : 30));
          const bExp = isF50 ? 200 : (isMidBoss ? 75 : 50);
          const extraChalStars = isF50 ? chTier.bonus50Stars : (isMidBoss ? chTier.bonusMidStars : 0);
          const extraChalExp = isF50 ? chTier.bonus50Exp : 0;
          battle.towerBossStars = (battle.towerBossStars || 0) + bStars + extraChalStars;
          battle.towerBossExp = (battle.towerBossExp || 0) + bExp + extraChalExp;
          if (extraChalStars > 0) {
            battle.towerChallengeBonusStars = (battle.towerChallengeBonusStars || 0) + extraChalStars;
            battle.towerChallengeTierLabel = chTier.label;
          }
          if (isF50) {
            tower50GrandFinisher = true;
            if (typeof addPetEggProgress === "function") addPetEggProgress(3);
            if (typeof grantRandomBattleItem === "function") {
              const drops = [grantRandomBattleItem(), grantRandomBattleItem()].filter(Boolean);
              battle.tower50DropLabels = drops.map(d => d.label);
              battle.tower50DropLabel = battle.tower50DropLabels.join(" ＋ ");
            }
          }
          battle._towerJustBeatBoss = clearedF;
          if (clearedF > 50 && clearedF % 10 === 0 && hasTowerBossAffix(battle, "frenzy")) {
            const frenzyBonus = Math.round(bStars * 0.20);
            battle.towerBossStars = (battle.towerBossStars || 0) + frenzyBonus;
          }
          battle.towerBossAffix = null;
          battle.towerBossAffixes = [];
          battle.towerBossCharging = false;
          if (clearedF > 50 && clearedF % 10 === 0 && Array.isArray(battle.towerAllies)) {
            const usedAlly = battle.towerAllies.find(a => a && a.used);
            if (usedAlly) {
              usedAlly.used = false;
              towerAwakenMsg = `✨ 星穹應援回復：${usedAlly.name} 重新歸隊待命！`;
            }
          }
        } else {
          battle._towerJustBeatBoss = 0;
        }
        // v6.50.54: 「星光護心」星穹祝福（Lv.1每5層 / Lv.2每4層 / Lv.3每3層自動補+1防護）
        const _shLvNow = Number(_boonsNow.starHeart || 0);
        if (_shLvNow >= 1) {
          const _shNeed = _shLvNow >= 3 ? 3 : (_shLvNow === 2 ? 4 : 5);
          battle.towerStarHeartTick = (battle.towerStarHeartTick || 0) + 1;
          if (battle.towerStarHeartTick % _shNeed === 0) {
            const _vmSh = (typeof getBattleVitalMeta === "function") ? getBattleVitalMeta(battle) : { total: battle.shields || 0, hardCap: 7 };
            if (_vmSh.total < _vmSh.hardCap) {
              battle.shields = Math.min(_vmSh.hardCap, (battle.shields || 0) + 1);
              towerAwakenMsg = (towerAwakenMsg ? towerAwakenMsg + "｜" : "") + "🛡️ 星光護心回復 +1 護盾！";
            }
          }
        }
        battle.towerFloor = clearedF + 1;
        if (battle.towerSubj === "ALL") {
          if (clearedF > (state.bestTowerFloor || 0)) {
            state.bestTowerFloor = clearedF;
            battle.towerNewRecordFloor = clearedF;
            renderTowerBattleHeaderBadges(battle);
          }
        } else {
          if (!state.bestTowerBySubj || typeof state.bestTowerBySubj !== "object") state.bestTowerBySubj = {};
          if (clearedF > (state.bestTowerBySubj[battle.towerSubj] || 0)) {
            state.bestTowerBySubj[battle.towerSubj] = clearedF;
            battle.towerNewRecordFloor = clearedF;
            renderTowerBattleHeaderBadges(battle);
          }
        }
      } else {
        battle._towerBossContinue = true;
        battle._towerJustBeatBoss = 0;
      }
    }
    // v6.1.0 Resolve Lucky Q + Confident Bet + Super Jackpot (pooled until victory)
    const funRewardTags = [];
    if (typeof towerTacticalMsg !== "undefined" && towerTacticalMsg) {
      funRewardTags.push(towerTacticalMsg);
    }
    if (typeof towerAllyAssistMsg !== "undefined" && towerAllyAssistMsg) {
      funRewardTags.push(towerAllyAssistMsg);
    }
    if (typeof towerAwakenMsg !== "undefined" && towerAwakenMsg) {
      funRewardTags.push(towerAwakenMsg);
    }
    if (typeof tower50PhaseMsg !== "undefined" && tower50PhaseMsg) {
      funRewardTags.push(tower50PhaseMsg);
    }
    if (typeof tower50GrandFinisher !== "undefined" && tower50GrandFinisher) {
      funRewardTags.push("✨ 布丁狗小隊與 4 位小夥伴使出星穹總攻擊！終極鳳凰王被感化啦！");
    }
    if (wasLuckyQ) {
      if (battle.mode === "tower") {
        battle.towerBonusStars = (battle.towerBonusStars || 0) + 8;
        funRewardTags.push("🌟 黃金幸運題達成！爬塔結算 +8⭐");
      } else {
        if (battle.luckyPrizeType === "egg") {
          battle.bonusEgg = (battle.bonusEgg || 0) + 1;
          if (!battle.bonusLogs) battle.bonusLogs = [];
          battle.bonusLogs.push("🌟 黃金幸運題：+1 孵蛋進度");
          funRewardTags.push("🌟 黃金幸運題達成！過關領 🥚+1 孵蛋進度");
        } else {
          const lStars = (battle.mode === "stage" && typeof applyReviewStarRate === "function") ? applyReviewStarRate(8) : 8;
          battle.bonusStars = (battle.bonusStars || 0) + lStars;
          if (!battle.bonusLogs) battle.bonusLogs = [];
          battle.bonusLogs.push(`🌟 黃金幸運題：+${lStars} ⭐`);
          funRewardTags.push(`🌟 黃金幸運題達成！過關領 +${lStars}⭐`);
        }
      }
    }
    if (battle.mode === "stage" && q && q.tier === "hard") {
      const hStars = (typeof applyReviewStarRate === "function") ? applyReviewStarRate(5) : 5;
      battle.bonusStars = (battle.bonusStars || 0) + hStars;
      if (!battle.bonusLogs) battle.bonusLogs = [];
      battle.bonusLogs.push(`⚡ 素養火力：+${hStars} ⭐`);
      funRewardTags.push(`⚡ 素養火力！額外 +${hStars}⭐`);
    }
    let isSuperJackpot = false;
    if (wasConfident) {
      if (battle.mode === "tower") {
        battle.towerConfidentZone = Math.floor((_towerFloorBeforeClear - 1) / 5);
        battle.towerBonusStars = (battle.towerBonusStars || 0) + 10;
        state.bondExp = (state.bondExp || 0) + 1;
        funRewardTags.push("🔥 自信宣言命中！+10⭐ ＆ +1 星光友誼");
      } else {
        battle.confidentUsed = true;
        const cStars = (battle.mode === "stage" && typeof applyReviewStarRate === "function") ? applyReviewStarRate(10) : 10;
        battle.bonusStars = (battle.bonusStars || 0) + cStars;
        battle.bonusBond = (battle.bonusBond || 0) + 1;
        if (!battle.bonusLogs) battle.bonusLogs = [];
        battle.bonusLogs.push(`🔥 自信宣言成功：+${cStars} ⭐、+1 星光友誼`);
        funRewardTags.push(`🔥 自信宣言命中！過關領 +${cStars}⭐＆+1星光友誼`);
      }
      if (wasLuckyQ) {
        isSuperJackpot = true;
        if (battle.mode === "tower") {
          state.bondExp = (state.bondExp || 0) + 1;
        } else {
          battle.bonusBond = (battle.bonusBond || 0) + 1;
          battle.bonusLogs.push("👑 黃金大預言連攜彩蛋：額外 +1 星光友誼");
        }
        funRewardTags.push("👑 黃金大預言達成！額外 +1 星光友誼！");
        if (typeof confetti === "function") confetti({ particleCount: 55, spread: 75, origin: { y: 0.48 } });
      }
    }
    if (funRewardTags.length) {
      battle._lastGearTrigHtml = (battle._lastGearTrigHtml || "") + `<div class="mt-1.5 flex flex-wrap gap-1">${funRewardTags.map(t => `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-100 to-orange-100 border border-amber-300 text-amber-950 text-[11px] font-black">${typeof renderWatercolorTextHtml === "function" ? renderWatercolorTextHtml(t, "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5 shrink-0") : t}</span>`).join("")}</div>`;
    }

    if (isUlt) {
      triggerUltCutinAnimation();
      if (typeof confetti === "function") confetti({ particleCount: 45, spread: 70, origin: { y: 0.55 } });
    }

    triggerAnim(heroWrap, "anim-hero-attack", "anim-hero-idle");
    spawnBattleOrb(state.hero || "purin");
    triggerAnim(partnerWrap, "anim-partner-cheer", "anim-partner-idle");
    const p2WrapCheer = document.getElementById("partner2-wrap");
    if (p2WrapCheer && !p2WrapCheer.classList.contains("hidden")) {
      const wasFloat = p2WrapCheer.classList.contains("anim-cloud-float");
      triggerAnim(p2WrapCheer, "anim-partner-cheer", wasFloat ? "anim-cloud-float" : "anim-partner-idle");
    }
    setTimeout(() => {
      triggerAnim(monsterWrap, "anim-monster-hit", "anim-monster-idle");
      spawnBattleFX(battle.combo >= 3 ? `連對×${battle.combo}! -${dmg}` : `-${dmg}!`, isSubjectBonus || isCinnSpecial || battle.combo >= 3);
      if (typeof spawnFrameBattleCelebration === "function") spawnFrameBattleCelebration(battle.combo);
    }, 220);

    const isLowMonsterHp = battle.monsterHp > 0 && (battle.monsterHp / Math.max(1, battle.monsterMaxHp)) <= 0.35;
    const heroDramaTxt = isSuperJackpot ? "👑 黃金大預言成功！" : (isUlt ? pickDramaLine("ult") : (battle.combo >= 3 ? pickDramaLine("combo") : pickDramaLine("ok")));
    const monDramaTxt = isUlt ? pickDramaLine("m_ult") : (isLowMonsterHp ? pickDramaLine("m_low") : pickDramaLine("m_hit"));
    showBattleDrama(heroDramaTxt, monDramaTxt, 2200, isUlt);


  if (battle.mode === "purify") {
      state.wrongBank = state.wrongBank.filter(w => w.q !== q.q);
      state.purifiedCount += 1;
      battle.purifiedInBattle = (battle.purifiedInBattle || 0) + 1;
      if (cbNow.purifyStarBonus > 0) {
        state.stars = (state.stars || 0) + cbNow.purifyStarBonus;
        battle._lastGearTrigHtml = (battle._lastGearTrigHtml || "") + `<div class="mt-1"><span class="px-2 py-0.5 rounded-full bg-indigo-100 border border-indigo-300 text-indigo-900 text-[11px] font-black">📚 小屋書架淨化 +${cbNow.purifyStarBonus}⭐</span></div>`;
      }
    }

    const _okExpTxt = String(q.explain || q.exp || "").trim() || "答對囉！這題已經順利攻破！";
    battle.lastExplain = _okExpTxt;
    const phaseBadge = battle._lastPhaseMsg ? `<div class="mt-1.5 px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-100 to-pink-100 border border-amber-300 text-xs font-black text-amber-900">${battle._lastPhaseMsg}</div>` : "";
    const eggBadge = battle._lastEggExtra ? `<span class="ml-1.5 inline-block px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 text-[11px] font-black">🥚 孵蛋催化 +1</span>` : "";
    fbBox.className = "mt-3.5 p-4 rounded-2xl border-2 border-emerald-300 bg-emerald-50 space-y-3";
    fbText.innerHTML = `<div class="font-black text-emerald-700">🎉 答對了！${eggBadge}</div>${battle._lastGearTrigHtml || ""}${phaseBadge}${battle._lastPetAssistHtml || ""}<div class="mt-1 text-stone-800 font-bold">${_okExpTxt}</div>`;
  } else {
    SFX.hit();
    const usedStageBarrier = (battle.mode === "stage" && (battle.firstWrongLeft || 0) > 0);
    const usedTowerBarrier = (battle.mode === "tower" && (battle.towerZoneBarrierLeft || 0) > 0);
    const usedBarrier = usedStageBarrier || usedTowerBarrier;
    const isFinalBossHit = (battle.mode === "stage" && !!battle.isFinalBoss);
    const isHeroHard = (battle.mode === "stage" && battle.stage && battle.stage.tier === "hero" && !isFinalBossHit);
    let bossRollDmg = 0;
    let bossGutsSaved = false;
    if (usedStageBarrier) {
      battle.firstWrongLeft -= 1;
    } else if (usedTowerBarrier) {
      battle.towerZoneBarrierLeft -= 1;
    } else {
      battle.combo = 0;
      battle.wrongCount = (battle.wrongCount || 0) + 1;
      battle._lastWrongHadShield = getBattleVitalMeta(battle).shield > 0;
      if (battle.isFinalBoss && battle.bossPhase === 2 && battle.bossShieldHits > 0 && !battle.bossShieldBroken) {
        battle.bossShieldHits = 2;
      }
      if (isFinalBossHit) {
        const rBoss = Math.random();
        bossRollDmg = rBoss < 0.25 ? 2 : (rBoss < 0.75 ? 3 : 4);
        const prevVitals = battle.shields || 0;
        let nextVitals = Math.max(0, prevVitals - bossRollDmg);
        if (prevVitals >= 2 && nextVitals === 0) {
          nextVitals = 1;
          bossGutsSaved = true;
          battle._lastGutsReportBadge = "💛 友情守護發動！原本致命重擊被擋下，死守最後 1 顆愛心！";
          showHeroGutsSpotlight("💛 友情守護！布丁狗小隊咬牙扛住大魔王重擊，死守最後 1 顆愛心！");
        }
        battle.shields = nextVitals;
      } else if (isHeroHard) {
        let heroDmg = 2;
        const nextHSh = battle.shields - heroDmg;
        if (nextHSh <= 0 && !battle.stageGutsUsed) {
          battle.shields = 1;
          battle.stageGutsUsed = true;
          battle._stageGutsJustTriggered = true;
          showHeroGutsSpotlight("💛 友情守護！主角團齊心擋下致命一擊，死守最後 1 顆愛心！");
        } else {
          battle.shields = Math.max(0, nextHSh);
        }
      } else if (battle.mode === "tower") {
        const curWrongF = battle.towerFloor || 1;
        let towerDmgSh = curWrongF >= 26 ? 2 : 1;
        // v6.47.1：50F 終極塔王全程維持真傷害 ×2（取消偷降成 1 滴）
        // 若要吃高塔雙倍傷害且尚有未支援的小夥伴，自動跳出來擋掉一半傷害
        if (towerDmgSh >= 2) {
          const activeAlliesW = (typeof getTowerActiveAllies === "function") ? getTowerActiveAllies(battle) : [];
          const guardAlly = activeAlliesW.find(a => !a.used);
          if (guardAlly) {
            guardAlly.used = true;
            towerDmgSh = 1;
            battle._towerAllyGuardMsg = `🛡️ ${guardAlly.name} 衝出來幫你擋下一半傷害（只扣 1 格）！`;
            battle._lastAllyReportBadge = battle._towerAllyGuardMsg;
          }
        }
        const nextSh = battle.shields - towerDmgSh;
        if (nextSh <= 0 && !battle.towerGutsUsed) {
          battle.shields = 1;
          battle.towerGutsUsed = true;
          battle._towerGutsJustTriggered = true;
          battle._lastGutsReportBadge = "💛 友情守護發動！原本致命一擊被擋下，死守最後 1 顆愛心！";
          showHeroGutsSpotlight("💛 友情奇蹟！布丁狗小隊咬牙擋下致命一擊，死守最後 1 顆愛心！");
        } else {
          battle.shields = Math.max(0, nextSh);
        }
      } else {
        battle.shields = Math.max(1, battle.shields - 1);
      }
    }

    triggerAnim(monsterWrap, "anim-monster-attack", "anim-monster-idle");
    setTimeout(() => {
      const hitAnimCls = (usedBarrier || battle._lastWrongHadShield) ? "anim-shield-block" : "anim-heart-hit";
      triggerAnim(heroWrap, hitAnimCls, "anim-hero-idle");
    }, 220);

    if (wasConfident) {
      if (battle.mode === "tower") battle.towerConfidentZone = Math.floor(((battle.towerFloor || 1) - 1) / 5);
      else battle.confidentUsed = true;
    }
    let wrongHeroTxt = "";
    if (usedBarrier) {
      wrongHeroTxt = "🛡️ 首錯結界擋下！";
    } else if (isFinalBossHit) {
      if (battle.shields <= 0) {
        wrongHeroTxt = "😵 生命歸零了！休息一下再挑戰大魔王！";
      } else if (bossGutsSaved) {
        wrongHeroTxt = `🛡️ 魔王 ${bossRollDmg} 點超重擊！狗狗咬牙撐住剩 1 顆愛心！`;
      } else if (bossRollDmg === 2) {
        const dodgeLines = [
          "🍮 呼～布丁狗滾了一圈，只擦到貝雷帽！(-2)",
          "🐾 帕恰狗滑步閃開要害，只跌了一小跤！(-2)",
          "🍮 差點變烤布丁！縮肚子躲過一半傷害！(-2)"
        ];
        wrongHeroTxt = dodgeLines[Math.floor(Math.random() * dodgeLines.length)];
      } else if (bossRollDmg === 4) {
        const slamLines = [
          "🌋 魔王使出大震盪！布丁都震成奶昔啦！(-4)",
          "💥 轟隆！大魔王奮力一擊，狗狗差點飛上天！(-4)"
        ];
        wrongHeroTxt = slamLines[Math.floor(Math.random() * slamLines.length)];
      } else {
        const midLines = [
          "💥 哇啊！大魔王這招好痛！(-3)",
          "🐾 嗚嗚好重的一拳！快答對反擊回去！(-3)"
        ];
        wrongHeroTxt = midLines[Math.floor(Math.random() * midLines.length)];
      }
    } else if (battle && battle.mode === "tower" && battle._towerGutsJustTriggered) {
      battle._towerGutsJustTriggered = false;
      battle._towerAllyGuardMsg = "";
      wrongHeroTxt = "✨ 友情奇蹟！布丁狗小隊擋下致命一擊，鎖住最後 1 格愛心！";
    } else if (battle && battle.mode === "tower" && battle._towerAllyGuardMsg) {
      wrongHeroTxt = battle._towerAllyGuardMsg;
      battle._towerAllyGuardMsg = "";
    } else if (isHeroHard) {
      wrongHeroTxt = battle.shields <= 0 ? "😵 生命歸零了！" : "💥 英雄怪重擊！好痛 (-2)";
    } else {
      wrongHeroTxt = battle._lastWrongHadShield ? pickDramaLine("shieldBlock") : pickDramaLine("wrong");
    }
    const wrongMonTxt = wasConfident ? pickDramaLine("m_betFail") : pickDramaLine("m_taunt");
    const _wrongDramaMs = (battle && (battle._lastGutsReportBadge || battle._lastAllyReportBadge || battle._stageGutsJustTriggered)) ? 5000 : 2400;
    showBattleDrama(wrongHeroTxt, wrongMonTxt, _wrongDramaMs, false);

    if (battle.stage && battle.stage.subject && state.subjectStats && state.subjectStats[battle.stage.subject]) {
      state.subjectStats[battle.stage.subject].ng += 1;
    }
    if (q.tag) {
      if (!state.tagMistakes) state.tagMistakes = {};
      state.tagMistakes[q.tag] = (state.tagMistakes[q.tag] || 0) + 1;
    }
    if (typeof addOrUpdateWrongBankEntry === "function") {
      addOrUpdateWrongBankEntry({
        subject: battle.stage.subject,
        stageName: battle.stage.short || battle.stage.name || "",
        tag: q.tag,
        q: q.q,
        opts: q.opts,
        ans: q.ans,
        hint: q.hint,
        exp: q.explain || q.exp || "",
        explain: q.explain || q.exp || "",
        ttsWord: q.ttsWord || "",
        listenOnly: !!q.listenOnly
      }, battle.stage.subject);
    } else if (!state.wrongBank.some(w => w.q === q.q)) {
      state.wrongBank.push({
        subject: battle.stage.subject,
        tag: q.tag, q: q.q, opts: q.opts, ans: q.ans, hint: q.hint, explain: q.explain,
        ttsWord: q.ttsWord || "", listenOnly: !!q.listenOnly
      });
    }

    const _ngExpTxt = String(q.explain || q.exp || "").trim() || "沒關係，把正確答案記下來下次就會囉！";
    battle.lastExplain = _ngExpTxt;
    if (usedBarrier) {
      fbBox.className = "mt-3.5 p-4 rounded-2xl border-2 border-sky-300 bg-sky-50 space-y-3";
      fbText.innerHTML = `<div class="font-black text-sky-700">🛡️ 首錯守護結界發動！免扣生命與護盾並保留 ${battle.combo} 連擊！</div><div class="mt-1 text-stone-800 font-bold">${_ngExpTxt}</div>`;
    } else if (isFinalBossHit && battle.shields <= 0) {
      fbBox.className = "mt-3.5 p-4 rounded-2xl border-2 border-rose-400 bg-rose-50 space-y-3";
      fbText.innerHTML = `<div class="font-black text-rose-700">🌋 大魔王終極一擊！生命歸零了…</div><div class="mt-1 text-stone-800 font-bold">${_ngExpTxt}</div>`;
    } else if (isFinalBossHit) {
      fbBox.className = "mt-3.5 p-4 rounded-2xl border-2 border-rose-300 bg-amber-50 space-y-3";
      const vmB = getBattleVitalMeta(battle);
      const bossFbHead = bossGutsSaved
        ? `🛡️ 大魔王 ${bossRollDmg} 點超重擊！但狗狗奮力撐住最後 ❤️1！`
        : (bossRollDmg === 2
            ? `🍮 呼～狗狗勉強避開要害！只受 2 點傷害（剩 ❤️${vmB.hp}${vmB.shield > 0 ? ` 🛡️${vmB.shield}` : ""}）`
            : `🌋 大魔王重擊！受到 ${bossRollDmg} 點傷害（剩 ❤️${vmB.hp}${vmB.shield > 0 ? ` 🛡️${vmB.shield}` : ""}）`);
      fbText.innerHTML = `<div class="font-black text-rose-600">${bossFbHead}</div><div class="mt-1 text-stone-800 font-bold">${_ngExpTxt}</div>`;
    } else if (isHeroHard && battle.shields <= 0) {
      fbBox.className = "mt-3.5 p-4 rounded-2xl border-2 border-rose-400 bg-rose-50 space-y-3";
      fbText.innerHTML = `<div class="font-black text-rose-700">💥 英雄級生命歸零！挑戰失敗…</div><div class="mt-1 text-stone-800 font-bold">${_ngExpTxt}</div>`;
    } else if (isHeroHard) {
      fbBox.className = "mt-3.5 p-4 rounded-2xl border-2 border-rose-300 bg-amber-50 space-y-3";
      fbText.innerHTML = `<div class="font-black text-rose-600">⚠️ 英雄級強襲！受到 2 點傷害（剩餘 ❤️${getBattleVitalMeta(battle).hp}${getBattleVitalMeta(battle).shield > 0 ? ` 🛡️${getBattleVitalMeta(battle).shield}` : ""}，歸 0 將戰敗）</div><div class="mt-1 text-stone-800 font-bold">${_ngExpTxt}</div>`;
    } else {
      fbBox.className = "mt-3.5 p-4 rounded-2xl border-2 border-amber-300 bg-amber-50 space-y-3";
      const _dmgHdrRaw = battle._lastWrongHadShield ? "🛡️ 護盾擋住了攻擊！" : "💔 小隊受到攻擊！";
      const _dmgHdrHtml = (typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(_dmgHdrRaw, "w-4 h-4 inline-block object-contain align-[-3px] mr-1 shrink-0") : _dmgHdrRaw;
      fbText.innerHTML = `<div class="font-black ${battle._lastWrongHadShield ? "text-sky-600" : "text-rose-600"}">${_dmgHdrHtml}</div><div class="mt-1 text-stone-800 font-bold">${_ngExpTxt}</div>`;
    }
  }

  // v6.50.46 Batch 3: 答錯解析「換個生活比喻講給我聽」（僅限單人答錯，不干擾答對節奏）
  if (!isCorrect && fbText && battle && (battle.mode === "stage" || battle.mode === "purify" || battle.mode === "dungeon" || battle.mode === "tower")) {
    const _anSubj = (q && q.subject) || (battle.stage && battle.stage.subject) || "綜合";
    const _anOpts = (q && Array.isArray(q.shuffledOpts)) ? q.shuffledOpts : ((q && Array.isArray(q.opts)) ? q.opts : []);
    const _anCorrectTxt = _anOpts[q.correctIdx] != null ? String(_anOpts[q.correctIdx]) : "";
    const _anWrongTxt = _anOpts[chosenIdx] != null ? String(_anOpts[chosenIdx]) : "";
    const _anQStem = (typeof resolveHeroStoryText === "function") ? resolveHeroStoryText(String(q.q || "")) : String(q.q || "");
    const _anOrigExp = (typeof resolveHeroStoryText === "function") ? resolveHeroStoryText(String(q.explain || q.exp || "")) : String(q.explain || q.exp || "");
    mountWrongAnalogyButton(fbText, {
      subject: _anSubj,
      q: _anQStem,
      correctAns: _anCorrectTxt,
      wrongChosen: _anWrongTxt,
      origExplain: _anOrigExp
    });
  }

  // v6.8.2 Gentle Dojo step on 2+ consecutive wrong answers in English main stage (E1-E6)
  if (!isCorrect && battle.mode === "stage" && battle.stage && battle.stage.subject === "英文"
      && Number(battle.stage.stageNum) >= 1 && Number(battle.stage.stageNum) <= 6
      && (battle.wrongStreak || 0) >= 2) {
    const gentleWrap = document.createElement("div");
    gentleWrap.className = "mt-2 p-2.5 rounded-xl bg-sky-50/90 border border-sky-200 flex items-center justify-between gap-2 flex-wrap";
    const _gHero = (state && (state.cinnamonUnlocked || state.hero !== "cinnamon") && HEROES[state.hero]) ? state.hero : "purin";
    const buddyName = `${renderHeroEmblemHtml(_gHero, "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0")}${_gHero === "cinnamon" ? "大耳狗" : (_gHero === "pochacco" ? "帕恰狗" : "布丁狗")}`;
    gentleWrap.innerHTML = `
      <span class="text-xs font-bold text-sky-900 leading-snug">${buddyName}：這關單字有點調皮～要不要先去練功房聽發音、拿個 <strong>經驗 +15%</strong> 熱身能量再回來？</span>
      <button type="button" id="btn-battle-gentle-dojo" class="sanrio-btn shrink-0 px-3 py-1 rounded-full bg-sky-100 hover:bg-sky-200 border border-sky-300 text-sky-900 text-xs font-black whitespace-nowrap">${renderWatercolorTextHtml("🏫 去練功房熱身", "w-3.5 h-3.5 inline-block object-contain align-[-2px] mr-0.5 shrink-0")}</button>`;
    fbText.appendChild(gentleWrap);
    const gBtn = gentleWrap.querySelector("#btn-battle-gentle-dojo");
    if (gBtn) gBtn.onclick = () => {
      const sNum = Math.min(6, Math.max(1, Number(battle && battle.stage && battle.stage.stageNum) || 1));
      SFX.click();
      backToMap();
      if (typeof openEnglishDojoModal === "function") openEnglishDojoModal(sNum, false);
    };
  }

  // v6.5.6 Single-player English Battle -> Active "收進魔法口袋" button (never in 2P/coop/online)
  if ((battle.mode === "stage" || battle.mode === "purify" || battle.mode === "tower") && battle.stage && battle.stage.subject === "英文" && typeof findEnglishPocketCandidate === "function") {
    const cand = findEnglishPocketCandidate(q);
    if (cand && cand.en) {
      const djB = (typeof ensureEnglishDojoState === "function") ? ensureEnglishDojoState() : null;
      const alreadyIn = !!(djB && Array.isArray(djB.pocket) && djB.pocket.some(x => x && x.en === cand.en));
      const pBtnWrap = document.createElement("div");
      pBtnWrap.className = "mt-2 pt-2 border-t border-amber-200/70 flex items-center justify-between gap-2 flex-wrap";
      pBtnWrap.innerHTML = `
        <button type="button" id="btn-battle-add-pocket" class="sanrio-btn px-3 py-1 rounded-full text-xs font-black border-2 ${alreadyIn ? "bg-[#FFF0C2] border-[#E0B562] text-[#6E3B09]" : "bg-white hover:bg-amber-50 border-amber-300 text-amber-900"}">
          ${alreadyIn ? `⭐「${escapeHtmlSafe(cand.en)}」已在口袋裡` : `🎒 把「${escapeHtmlSafe(cand.en)}」收進口袋`}
        </button>
        <span id="battle-pocket-tip" class="text-[11px] font-bold text-amber-800"></span>`;
      fbText.appendChild(pBtnWrap);
      const pBtn = pBtnWrap.querySelector("#btn-battle-add-pocket");
      const pTip = pBtnWrap.querySelector("#battle-pocket-tip");
      if (pBtn && djB) {
        pBtn.onclick = () => {
          if (typeof SFX.petBoop === "function") SFX.petBoop(); else SFX.click();
          if (djB.pocket.some(x => x && x.en === cand.en)) {
            if (pTip) pTip.textContent = "已收進魔法寶箱的英語小口袋囉，回小屋就能一起玩！";
            return;
          }
          djB.pocket.unshift({ en: cand.en, zh: cand.zh || "", icon: cand.icon || "🔤", phonics: cand.phonics || "" });
          saveState();
          pBtn.className = "sanrio-btn px-3 py-1 rounded-full text-xs font-black border-2 bg-[#FFF0C2] border-[#E0B562] text-[#6E3B09]";
          pBtn.textContent = `⭐「${cand.en}」已收進口袋！`;
          if (pTip) pTip.textContent = djB.pocket.length > 20 ? "🍮 口袋快滿出來囉，記得回小屋收服幾個字！" : `目前口袋 ${djB.pocket.length} 字`;
        };
      }
    }
  }

  // v6.47.1 在下方答題解析卡常駐友情鎖血／小夥伴戰報徽章，直到按下繼續
  if (fbText && battle) {
    if (battle._lastGutsReportBadge || battle._stageGutsJustTriggered) {
      const gMsg = battle._lastGutsReportBadge || "💛 友情守護發動！原本致命一擊被擋下，死守最後 1 顆愛心！";
      const gDiv = document.createElement("div");
      gDiv.className = "mt-2 px-3 py-2 rounded-xl bg-gradient-to-r from-amber-100 to-yellow-50 border-2 border-amber-400 text-amber-950 text-xs font-black shadow-2xs";
      gDiv.innerHTML = (typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(gMsg, "w-4 h-4 inline-block object-contain align-[-3px] mr-1") : gMsg;
      fbText.prepend(gDiv);
      battle._lastGutsReportBadge = "";
      battle._stageGutsJustTriggered = false;
    }
    const aMsg = battle._lastAllyReportBadge
      || (battle._towerAllyBoostFiredName ? `⚔️ ${battle._towerAllyBoostFiredName} 發動全力合擊（本題傷害 +80%）！` : "")
      || (battle._stageAllyBoostFiredName ? `⚔️ ${battle._stageAllyBoostFiredName} 發動全力合擊（本題傷害 +80%）！` : "");
    if (aMsg) {
      const aDiv = document.createElement("div");
      aDiv.className = "mt-2 px-3 py-1.5 rounded-xl bg-purple-50 border border-purple-300 text-purple-900 text-xs font-black";
      aDiv.innerHTML = (typeof renderWatercolorTextHtml === "function") ? renderWatercolorTextHtml(aMsg, "w-4 h-4 inline-block object-contain align-[-3px] mr-1") : aMsg;
      fbText.prepend(aDiv);
      battle._lastAllyReportBadge = "";
      battle._towerAllyBoostFiredName = "";
      battle._stageAllyBoostFiredName = "";
    }
  }
  if (battle && battle.mode === "tower" && typeof renderTowerBattleHeaderBadges === "function") {
    renderTowerBattleHeaderBadges(battle);
  }
  saveState();
  renderHUD();
  renderBattleStatus();

  const nextBtn = document.getElementById("btn-next-q");
  const isHeroDefeat = (battle.mode === "stage" && battle.stage && battle.stage.tier === "hero" && battle.shields <= 0);
  const isTowerDefeat = (battle.mode === "tower" && battle.shields <= 0 && battle.lastWrong);
  const _twClearedF = (battle.towerFloor || 1) - 1; const isTowerSummit = (battle.mode === "tower" && ((battle.towerSubj !== "ALL" && _twClearedF >= TOWER_MAX_FLOOR) || ((battle.towerStartFloor || 1) <= TOWER_MAX_FLOOR && _twClearedF === TOWER_MAX_FLOOR)));
  const isTowerEyeDone = (battle.mode === "tower" && battle.towerStartTs && (Date.now() - battle.towerStartTs) >= TOWER_EYECARE_MS);
  const _twBeatF = battle._towerJustBeatBoss || 0; const isTowerBless = (battle.mode === "tower" && !battle.lastWrong && _twBeatF > 0 && (_twBeatF <= TOWER_MAX_FLOOR || _twBeatF % 10 === 0));
  const isLast = battle.qIndex >= battle.questions.length - 1 || battle.monsterHp <= 0;
  const _isTowerBossAlive = (battle.mode === "tower" && (battle.towerFloor || 1) % 5 === 0 && battle.monsterHp > 0 && !isTowerDefeat && !isTowerSummit && !isTowerBless);
  const _bossLabel = ((battle.towerFloor || 1) % 50 === 0) ? "終極塔王" : "塔王";
  const _isTowerAstralBless = isTowerBless && _twBeatF >= 100 && _twBeatF % 50 === 0 && battle.towerSubj === "ALL";
  const finalNextLabel = battle.mode === "tower"
    ? (isTowerDefeat ? "查看爬塔結算 🗼" : (isTowerSummit ? "領取 50 層登頂榮耀 👑" : (_isTowerAstralBless ? "🌌 挑選星穹祝福（可升級）➜" : (isTowerBless ? "👑 領取塔王祝福 ➜" : (isTowerEyeDone ? "🌿 護眼暫存休息" : (_isTowerBossAlive ? `⚔️ 繼續追擊${_bossLabel}（剩 ${battle.monsterHp} 體力）➜` : (battle.lastWrong ? `繼續第 ${battle.towerFloor || 1} 層 ➜` : `前進第 ${battle.towerFloor || 1} 層 ➜`)))))))
    : (isHeroDefeat ? "查看挑戰結果 💔" : (isLast ? "查看冒險結算 🏆" : "下一題 ➜"));
  if (battleExplainLockTimer) { clearInterval(battleExplainLockTimer); battleExplainLockTimer = null; }
  if (!isCorrect && (battle.mode === "stage" || battle.mode === "dungeon")) {
    let secLeft = 3;
    nextBtn.disabled = true;
    nextBtn.classList.add("opacity-60", "cursor-not-allowed");
    nextBtn.textContent = `📖 請先看解析 (${secLeft} 秒)`;
    battleExplainLockTimer = setInterval(() => {
      secLeft -= 1;
      if (secLeft <= 0) {
        clearInterval(battleExplainLockTimer);
        battleExplainLockTimer = null;
        nextBtn.disabled = false;
        nextBtn.classList.remove("opacity-60", "cursor-not-allowed");
        nextBtn.textContent = finalNextLabel;
      } else {
        nextBtn.textContent = `📖 請先看解析 (${secLeft} 秒)`;
      }
    }, 1000);
  } else {
    nextBtn.disabled = false;
    nextBtn.classList.remove("opacity-60", "cursor-not-allowed");
    nextBtn.textContent = finalNextLabel;
  }
  fbBox.classList.remove("hidden");
  setTimeout(() => { try { fbBox.scrollIntoView({ behavior: "smooth", block: "nearest" }); } catch (e) {} }, 120);
}

function grantTreasure(tId) {
  if (tId && !state.treasures.includes(tId)) {
    state.treasures.push(tId);
    return TREASURES.find(t => t.id === tId);
  }
  return null;
}

function finishHeroDefeat() {
  if (!battle || battle.finished) return;
  battle.finished = true;
  state.winStreak = 0;
  state.justReturnedFromBattle = { result: "tough", fastWrong: (battle && (battle._fastWrongStreak || 0) >= 2), at: Date.now() };
  saveState();
  const st = battle.stage;
  showModal("💔 英雄級挑戰失敗", `
    <div class="text-center space-y-3.5 py-2">
      <img src="${ASSETS.iconModalShield}" alt="" class="w-20 h-20 mx-auto object-contain sprite-cutout" />
      <div class="text-lg font-black text-rose-700">生命歸零！暫時先撤退整裝吧！</div>
      <p class="text-sm text-stone-600 leading-relaxed">
        英雄級關卡每次答錯會扣除 <strong>2 格生命／護盾</strong>，歸 0 即戰敗（本場不發放過關星星與寶物）。<br/>
        答錯的題目已自動收錄進「<strong>✨ 重溫道場</strong>」，建議先重溫複習，或搭配「💖 回復 +1」技能與「🛡️ 黃金備用盾」再來挑戰！
      </p>
      <div class="flex flex-wrap justify-center gap-2.5 pt-2">
        <button id="btn-hero-retry" class="sanrio-btn px-5 py-2.5 rounded-2xl bg-[#FCE1EC] hover:bg-[#F8CEE0] border-2 border-[#E5A7BE] text-[#7A2044] font-black text-sm">🔄 立刻再戰</button>
        <button id="btn-hero-back" class="sanrio-btn px-5 py-2.5 rounded-2xl bg-stone-200 hover:bg-stone-300 text-stone-800 font-black text-sm">🗺️ 返回地圖</button>
      </div>
    </div>
  `, false, { lockClose: true });
  document.getElementById("btn-hero-retry").addEventListener("click", () => {
    SFX.click();
    closeModal(true);
    startStage(st.id);
  });
  document.getElementById("btn-hero-back").addEventListener("click", () => {
    SFX.click();
    closeModal(true);
    backToMap();
  });
}

let battleReadLockTimer = null;
let battleExplainLockTimer = null;
function clearBattleReadLock() {
  if (battleReadLockTimer) { clearTimeout(battleReadLockTimer); battleReadLockTimer = null; }
  if (battleExplainLockTimer) { clearInterval(battleExplainLockTimer); battleExplainLockTimer = null; }
}

function finishStageNotPassed() {
  if (!battle || battle.finished) return;
  battle.finished = true;
  clearBattleReadLock();
  state.winStreak = 0;
  saveState();
  SFX.hit();
  const totalQ = (battle && battle.questions) ? battle.questions.length : 6;
  const wrongQ = (battle && battle.wrongCount) ? battle.wrongCount : 0;
  const answeredQ = Math.min(totalQ, (battle ? battle.qIndex + 1 : totalQ));
  const correctQ = Math.max(0, answeredQ - wrongQ);
  const minPass = Math.ceil(totalQ * 0.66);
  const isStage = battle && battle.mode === "stage";
  const stageId = isStage && battle.stage ? battle.stage.id : null;
  const dgId = battle && battle.mode === "dungeon" ? battle.dungeonId : null;
  const titleText = (battle && battle.stage) ? battle.stage.name : "本關挑戰";
  const wrongBankCnt = (state.wrongBank || []).length;

  const isEnNotPassed = !!(battle && battle.stage && battle.stage.subject === "英文");
  const _npHero = (state && (state.cinnamonUnlocked || state.hero !== "cinnamon") && HEROES[state.hero]) ? state.hero : "purin";
  const npBuddy = `${renderHeroEmblemHtml(_npHero, "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0")}${_npHero === "cinnamon" ? "大耳狗" : (_npHero === "pochacco" ? "帕恰狗" : "布丁狗")}`;
  showModal(isEnNotPassed ? "🍮 先補充一下熱身能量吧！" : "💪 差一點點！先複習一下再戰", `
    <div class="text-center space-y-3 py-2">
      <img src="${ASSETS.iconModalBook}" alt="" class="w-20 h-20 mx-auto object-contain sprite-cutout" />
      <div class="text-base sm:text-lg font-black text-amber-800">${titleText} 尚未達過關門檻</div>
      ${isEnNotPassed ? `
        <div class="p-3 rounded-2xl bg-sky-50 border-2 border-sky-200 text-xs sm:text-sm font-bold text-sky-900 leading-relaxed">
          ${npBuddy}：「這關的單字好像有點調皮～要不要先去練功房聽聽發音、拿個 <strong>經驗 +15% 熱身能量</strong> 再回來？」
        </div>` : `
        <div class="p-3 rounded-2xl bg-rose-50 border-2 border-rose-200 text-xs sm:text-sm font-bold text-rose-800 leading-relaxed">
          本場答對 <strong>${correctQ} 題</strong>、答錯 <strong>${wrongQ} 題</strong>（需至少答對 <strong>${minPass} / ${totalQ} 題</strong> 才能過關領取獎勵喔！）
        </div>`}
      <p class="text-xs text-stone-600 leading-relaxed">答錯的題目已幫你收進「✨ 重溫道場」（目前 ${wrongBankCnt} 題），準備好再回來一定能順利拿滿星！</p>
      <div class="flex flex-wrap justify-center gap-2 pt-2">
        ${isEnNotPassed ? `<button id="btn-np-dojo" class="sanrio-btn px-4 py-2.5 rounded-2xl bg-[#D7EFFA] hover:bg-[#D7EFFA] text-[#1A5478] font-black text-xs sm:text-sm border border-[#7DBBE0]">🏫 去練功房熱身 (經驗 +15%)</button>` : ""}
        <button id="btn-np-retry" class="sanrio-btn px-4 py-2.5 rounded-2xl bg-[#FCE1EC] hover:bg-[#F8CEE0] border-2 border-[#E5A7BE] text-[#7A2044] font-black text-xs sm:text-sm">🔄 再試一次</button>
        ${wrongBankCnt > 0 ? `<button id="btn-np-purify" class="sanrio-btn px-4 py-2.5 rounded-2xl bg-[#EAE0FA] hover:bg-[#DDD0F7] border-2 border-[#B99BE2] text-[#4C2A78] font-black text-xs sm:text-sm">✨ 去重溫題目</button>` : ""}
        <button id="btn-np-map" class="sanrio-btn px-4 py-2.5 rounded-2xl bg-stone-200 text-stone-700 font-black text-xs sm:text-sm">返回地圖</button>
      </div>
    </div>
  `, false, { lockClose: true });
  const pBtn = document.getElementById("btn-np-purify");
  if (pBtn) pBtn.addEventListener("click", () => { SFX.click(); closeModal(true); startPurifyMode(); });
  document.getElementById("btn-np-retry").addEventListener("click", () => {
    SFX.click();
    closeModal(true);
    if (stageId) startStage(stageId);
    else if (dgId) startDungeonBattle(dgId);
    else backToMap();
  });
  const dojoNpBtn = document.getElementById("btn-np-dojo");
  if (dojoNpBtn) dojoNpBtn.addEventListener("click", () => {
    const sNum = Math.min(6, Math.max(1, Number(battle && battle.stage && battle.stage.stageNum) || 1));
    SFX.click(); closeModal(true); backToMap();
    if (typeof openEnglishDojoModal === "function") openEnglishDojoModal(sNum);
  });
  document.getElementById("btn-np-map").addEventListener("click", () => { SFX.click(); closeModal(true); backToMap(); });
}

function finishBattle() {
  if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
  if (!battle || battle.finished) return;
  if (battle.mode === "stage" && battle.monsterHp > 0) {
    const totalQPre = battle.questions.length || 6;
    const correctQPre = Math.max(0, totalQPre - (battle.wrongCount || 0));
    const minPassPre = Math.ceil(totalQPre * 0.66);
    if (correctQPre < minPassPre) {
      state.justReturnedFromBattle = { result: "tough", fastWrong: (battle && (battle._fastWrongStreak || 0) >= 2), at: Date.now() };
      finishStageNotPassed();
      return;
    }
  }
  battle.finished = true;
  clearBattleReadLock();
  if (typeof clearBattleDrama === "function") clearBattleDrama();
  if (battle && battle.mode === "dungeon" && battle.dungeonId) {
    const dList = state.dungeons || [];
    const dg = dList.find(x => x.id === battle.dungeonId);
    const totalQ = battle.questions.length || 1;
    const wrongQ = battle.wrongCount || 0;
    const correctQ = Math.max(0, totalQ - wrongQ);
    const accPct = Math.round((correctQ / totalQ) * 100);
    const passed = accPct >= 60;
    const firstClear = passed && dg && !dg.cleared;
    const perfectNow = wrongQ === 0 && dg && !dg.perfect;
    let starsWon = firstClear ? 40 : (passed ? 15 : 5);
    let expWon = firstClear ? 60 : (passed ? 22 : 8);
    if (perfectNow) starsWon += 30;
    if (dg) {
      if (passed) dg.cleared = true;
      if (wrongQ === 0) dg.perfect = true;
      dg.plays = (dg.plays || 0) + 1;
    }
    const dgBonusStars = battle.bonusStars || 0;
    const dgBonusEgg = battle.bonusEgg || 0;
    const dgBonusBond = battle.bonusBond || 0;
    if (passed) {
      starsWon += dgBonusStars;
      if (dgBonusEgg > 0 && typeof addPetEggProgress === "function") addPetEggProgress(dgBonusEgg);
      if (dgBonusBond > 0) state.bondExp = (state.bondExp || 0) + dgBonusBond;
    }
    state.stars += starsWon;
    grantExp(expWon);
    if (typeof syncDailyProgress === "function") syncDailyProgress(false, false, true, { subject: "專屬副本", isPerfect: wrongQ === 0 });
    saveState();
    renderHUD();
    SFX.win();
    if (passed && typeof confetti === "function") confetti({ particleCount: 65, spread: 70, origin: { y: 0.55 } });
    showModal(passed ? "🏆 專屬副本通關！" : "📚 專屬副本練習完成！", `
      <div class="text-center space-y-3 py-2">
        <img src="${wrongQ === 0 ? ASSETS.badgePerfect : (passed ? ASSETS.badgePass : ASSETS.badgeEncourage)}" alt="" class="w-20 h-20 mx-auto object-contain sprite-cutout" />
        <div class="text-lg font-black text-fuchsia-800">${escapeHtmlSafe(dg ? dg.title : "專屬副本")} ${passed ? "征服成功！" : "全題練習完畢！"}</div>
        <div class="grid grid-cols-3 gap-2 text-xs font-black">
          <div class="p-2.5 rounded-2xl bg-emerald-50 border border-emerald-200"><div class="text-stone-500">答對題數</div><div class="text-lg text-emerald-700">${correctQ}/${totalQ}</div></div>
          <div class="p-2.5 rounded-2xl bg-amber-50 border border-amber-200"><div class="text-stone-500">正確率</div><div class="text-lg text-amber-700">${accPct}%</div></div>
          <div class="p-2.5 rounded-2xl bg-pink-50 border border-pink-200"><div class="text-stone-500">獲得獎勵</div><div class="text-xs leading-tight text-pink-700"><div>+${starsWon} ⭐</div><div class="text-[11px] text-amber-700">+${expWon} 經驗</div></div></div>
        </div>
        <p class="text-[11px] font-bold text-stone-600">${firstClear ? "🌟 首次通關大獎已領取！" : (passed ? "📚 已完整複習全部題目！" : "💡 還沒答對的題目已自動收進重溫道場，再去重溫一次就過關囉！")}${perfectNow ? " ＋ 零失誤滿分加碼 +30 ⭐！" : ""}</p>
        <div class="flex justify-center gap-2 pt-2">
          <button id="btn-dg-back" class="sanrio-btn px-5 py-2.5 rounded-2xl bg-[#F5DFF8] hover:bg-[#EBCBF1] border-2 border-[#D29CE0] text-[#6B2578] font-black text-sm">返回副本館</button>
          <button id="btn-dg-map" class="sanrio-btn px-4 py-2.5 rounded-2xl bg-stone-200 text-stone-700 font-black text-sm">回到地圖</button>
        </div>
      </div>
    `, false, { lockClose: true });
    document.getElementById("btn-dg-back").addEventListener("click", () => { SFX.click(); closeModal(true); backToMap(); openDungeonHub(); });
    document.getElementById("btn-dg-map").addEventListener("click", () => { SFX.click(); closeModal(true); backToMap(); });
    return;
  }
  const isKilled = battle && battle.monsterHp <= 0;
  if (battle && battle.mode === "stage" && !isKilled) {
    const totalQ = battle.questions.length || 6;
    const correctQ = Math.max(0, totalQ - (battle.wrongCount || 0));
    const minPass = Math.ceil(totalQ * 0.66);
    if (correctQ < minPass) {
      state.justReturnedFromBattle = { result: "tough", fastWrong: (battle && (battle._fastWrongStreak || 0) >= 2), at: Date.now() };
      finishStageNotPassed();
      return;
    }
  }
  SFX.win();
  state.justReturnedFromBattle = {
    result: "win",
    streak: (state.winStreak || 0) + 1,
    wrongCnt: battle ? (battle.wrongCount || 0) : 0,
    fastWrong: (battle && (battle._fastWrongStreak || 0) >= 2),
    at: Date.now()
  };
  if (typeof confetti === "function") {
    confetti({ particleCount: 70, spread: 65, origin: { y: 0.6 } });
  }

  const subj = (battle.stage && battle.stage.subject) ? battle.stage.subject : "";
  const tb = getTreasureBonuses(subj);
  const tierMult = battle.mode === "stage" ? (battle.stage.tier === "hero" ? 2.5 : (battle.stage.tier === "elite" ? 1.5 : 1)) : 1;
  const isPerfect = (battle.wrongCount || 0) === 0;
  const isFinalBoss = !!battle.isFinalBoss;
  const baseStars = isFinalBoss
    ? (48 + (isPerfect ? 12 : 0))
    : ((battle.stage.isBoss ? 40 : 25) + (isPerfect ? 10 : 0));
  const isLuckyDouble = battle.mode === "stage" && isDailyDoubleAvailable(battle.stage.id);
  if (isLuckyDouble) markDailyDoubleClaimed(battle.stage.id);
  const candyMult = battle.candyActive ? 2 : 1;
  const luckyMult = (isLuckyDouble ? 2 : 1) * candyMult;
  const pCnt = battle.purifiedInBattle || 0;
  const purifySweepBonus = (battle.mode === "purify" && (pCnt >= 6 || (state.wrongBank.length === 0 && pCnt >= 3))) ? 10 : 0;
  const rawStars = battle.mode === "purify" ? (pCnt * 5 + purifySweepBonus) : Math.round(baseStars * tierMult * luckyMult);
  const cbFinish = getCollectionBonuses();
  const petFinish = (typeof getActivePetBonuses === "function") ? getActivePetBonuses() : { starPct: 0, expPct: 0, bondBonus: 0, walkNeed: 3, activePets: [] };
  const bondFinish = (typeof getBondInfo === "function") ? getBondInfo(state.bondExp || 0) : { starPct: 0 };
  const cinnSpecPct = ((battle.mode === "purify" || battle.mode === "tower") && cbFinish.cinnamonSpecialStarPct) ? cbFinish.cinnamonSpecialStarPct : 0;
  let earnedStars = Math.round(rawStars * (1 + (tb.starPct + cbFinish.starPct + cinnSpecPct + (petFinish.starPct || 0) + (bondFinish.starPct || 0)) / 100));
  const isRevStar = (battle.mode === "stage" && typeof isReviewMode === "function" && isReviewMode());
  if (isRevStar && typeof applyReviewStarRate === "function") {
    earnedStars = applyReviewStarRate(earnedStars);
  }

  // 單科 20/20 制霸滿血加成
  let masterBonusMsg = "";
  if (battle.mode === "stage" && isPerfect && tb.milestone && tb.milestone.masterStars > 0) {
    earnedStars += tb.milestone.masterStars;
    state.bondExp = (state.bondExp || 0) + tb.milestone.masterBond;
    masterBonusMsg = `👑 ${subj}寶物全制霸共鳴：額外 +${tb.milestone.masterStars} ⭐、+${tb.milestone.masterBond} 星光友誼！`;
  }
  const bBonusStars = battle.bonusStars || 0;
  const bBonusEgg = battle.bonusEgg || 0;
  const bBonusBond = battle.bonusBond || 0;
  if (bBonusStars > 0) earnedStars += bBonusStars;
  if (bBonusEgg > 0 && typeof addPetEggProgress === "function") addPetEggProgress(bBonusEgg);
  if (bBonusBond > 0) state.bondExp = (state.bondExp || 0) + bBonusBond;
  state.stars += earnedStars;

  let masteryRewardMsg = "";
  if (battle.mode === "stage") {
    const mInfo = getStageMasteryInfo(battle.stage.id);
    if (!state.masteryClaimed) state.masteryClaimed = {};
    const prevM = state.masteryClaimed[battle.stage.id] || 0;
    let bonusM = 0;
    if (mInfo.stars >= 2 && prevM < 2) bonusM += 80;
    if (mInfo.stars >= 3 && prevM < 3) bonusM += 200;
    if (mInfo.stars >= 4 && prevM < 4) bonusM += 150;
    if (bonusM > 0) {
      state.masteryClaimed[battle.stage.id] = mInfo.stars;
      state.stars += bonusM;
      masteryRewardMsg = mInfo.stars >= 4
        ? `👑✨ 達成「殿堂精通（${mInfo.count}/${mInfo.total} 題）」！獲得殿堂寶箱 +${bonusM} ⭐！`
        : (mInfo.stars >= 3
          ? `👑 達成「★★★ 單元精通（${mInfo.count}/${mInfo.total} 題）」！獲得精通寶箱 +${bonusM} ⭐！`
          : `⭐ 達成「★★ 熟練進階（${mInfo.count}/${mInfo.total} 題）」！獲得熟練獎勵 +${bonusM} ⭐！`);
    }
  }
  const isEarlyKill = (battle.mode === "stage" && isKilled && (battle.qIndex + 1) < battle.questions.length);
  let earnedExp = 0;
  if (battle.mode === "purify") {
    earnedExp = pCnt * 8;
  } else if (battle.mode === "stage") {
    const tier = battle.stage.tier || "normal";
    const isB = !!battle.stage.isBoss;
    const fullShield = isPerfect;
    if (isFinalBoss) earnedExp = 190 + (fullShield ? 35 : 0);
    else if (tier === "hero") earnedExp = (isB ? 150 : 100) + (fullShield ? 25 : 0);
    else if (tier === "elite") earnedExp = (isB ? 95 : 65) + (fullShield ? 15 : 0);
    else earnedExp = (isB ? 60 : 40) + (fullShield ? 10 : 0);
  }
  const earlyExpMult = isEarlyKill ? 1.10 : 1.0;
  if (battle.mode === "stage" && state.hero === "purin" && battle.stage && (battle.stage.subject === "國語" || battle.stage.subject === "社會")) {
    const purinBonus = Math.max(2, Math.round(earnedStars * 0.10));
    earnedStars += purinBonus;
    state.stars += purinBonus;
  }
  let dojoWarmupUsed = false;
  if (battle.mode === "stage" && battle.stage && battle.stage.subject === "英文" && typeof ensureEnglishDojoState === "function") {
    const djFin = ensureEnglishDojoState();
    if (djFin.warmupStageId === `${CLOUD_GRADE}_${battle.stage.id}`) {
      dojoWarmupUsed = true;
      djFin.warmupStageId = "";
    }
  }
  const dojoWarmupMult = dojoWarmupUsed ? 1.15 : 1.0;
  const msExpPct = (tb.milestone && tb.milestone.expPct) ? tb.milestone.expPct : 0;
  let mythicBondMsg = "";
  if ((tb.bondBoostBonus || 0) > 0) {
    state.bondExp = (state.bondExp || 0) + tb.bondBoostBonus;
    mythicBondMsg = `💞 星森友誼加倍：額外 +${tb.bondBoostBonus} 星光友誼！`;
  }
  let mythicPerfectMsg = "";
  let mythicExtraExp = 0;
  if (tb.perfectOrPurifyBonus && ((battle.mode === "stage" && isPerfect) || battle.mode === "purify")) {
    const pStar = (battle.mode === "stage" && typeof applyReviewStarRate === "function") ? applyReviewStarRate(12) : 12;
    state.stars += pStar;
    earnedStars += pStar;
    mythicExtraExp = 20;
    mythicPerfectMsg = `🏮 星光同心燈禮讚：額外 +${pStar} ⭐、+20 冒險經驗！`;
  }
  let teaBuffBonusMsg = "";
  let teaExpMult = 1;
  const _teaRunsNow = Number((state && state.teaPartyBuffRuns) || (state && state.teaPartyBuff ? 1 : 0));
  if (_teaRunsNow > 0) {
    const teaStarExtra = Math.max(1, Math.round(earnedStars * 0.10));
    earnedStars += teaStarExtra;
    state.stars = (state.stars || 0) + teaStarExtra;
    teaExpMult = 1.2;
    const _teaLeftAfter = Math.max(0, _teaRunsNow - 1);
    state.teaPartyBuffRuns = _teaLeftAfter;
    state.teaPartyBuff = _teaLeftAfter > 0;
    teaBuffBonusMsg = `🍰 下午茶元氣加成：星星 +${teaStarExtra} ⭐、經驗 +20%（${_teaLeftAfter > 0 ? `還剩 ${_teaLeftAfter} 場` : "本輪已圓滿用完"}）`;
  }
  const expRes = grantExp(Math.round(earnedExp * luckyMult * earlyExpMult * dojoWarmupMult * teaExpMult * (1 + (cbFinish.expPct + msExpPct + (petFinish.expPct || 0)) / 100)) + mythicExtraExp);
  if (isEarlyKill) state.bondExp = (state.bondExp || 0) + 2;
  if (battle.mode === "stage" && (petFinish.bondBonus || 0) > 0) state.bondExp = (state.bondExp || 0) + petFinish.bondBonus;
  if (cbFinish.bondPct > 0) state.bondExp = (state.bondExp || 0) + (cbFinish.bondPct >= 25 ? 2 : 1);
      if (cbFinish.studyDeskDailyStar > 0 && state.studyDeskStarDate !== getTodayStr()) {
        state.studyDeskStarDate = getTodayStr();
        state.stars += cbFinish.studyDeskDailyStar;
      }
  let hatPerfectBonus = 0;
  if (battle.mode === "stage" && isPerfect && cbFinish.sharedHatSet) {
    hatPerfectBonus = 10;
    earnedStars += hatPerfectBonus;
    state.stars += hatPerfectBonus;
  }
  if (battle.mode === "stage" && petFinish.activePets && petFinish.activePets.length > 0) {
    state.petWalkClears = (state.petWalkClears || 0) + 1;
  }

  // 連勝熱血氣勢 & 幸運戰利品袋
  let winStreakEgg = false;
  let lootDroppedLabel = "";
  if (battle.mode === "stage") {
    state.winStreak = (state.winStreak || 0) + 1;
    if (state.winStreak >= 5 && typeof addPetEggProgress === "function") {
      addPetEggProgress(1);
      winStreakEgg = true;
    }
    if ((battle.lootBagPct || 0) > 0 && Math.random() * 100 < battle.lootBagPct) {
      lootDroppedLabel = grantRandomBattleItem().label;
    }
  }

  let _gentleInviteRes = null;
  if (battle.mode === "stage") {
    if (!state.clearedStages.includes(battle.stage.id)) {
      state.clearedStages.push(battle.stage.id);
    }
    if (isPerfect) state.perfectClears += 1;
    if (typeof claimGentleSubjectInviteBonus === "function" && battle.stage && battle.stage.subject) {
      _gentleInviteRes = claimGentleSubjectInviteBonus(battle.stage.subject);
    }
    if (typeof markCompanionQuestDone === "function" && battle.stage && battle.stage.subject) {
      markCompanionQuestDone("exam", battle.stage.subject, battle.stage.id);
    }
    syncDailyProgress(false, false, true, {
      subject: battle.stage ? battle.stage.subject : "",
      isPerfect,
      isHighTier: !!(battle.stage && (battle.stage.tier === "elite" || battle.stage.tier === "hero" || battle.isFinalBoss)),
      isLuckyDouble
    });
    const mKey = battle.stage.monsterName;
    state.defeatedMonsters[mKey] = (state.defeatedMonsters[mKey] || 0) + 1;
  }

  // Roll 30% random treasure drop (with 50% BOSS / 45% Hero / 3-streak pity & +50 duplicate star)
  const dropRes = battle.mode === "purify" ? { dropped: false, skippedPurify: true } : rollTreasureDrop(battle.stage);
  const newlyMythics = checkAndUnlockMythicTreasures();
  if (typeof checkAndSendMythicClueLetters === "function") checkAndSendMythicClueLetters();
  const rarityLabel = { common: "普通", rare: "稀有", legendary: "傳說", mythic: "神話" };

  const newlyUnlocked = [];
  ACHIEVEMENTS.forEach(a => {
    if (!state.achievements.includes(a.id) && a.check(state)) {
      state.achievements.push(a.id);
      newlyUnlocked.push(a);
    }
  });

  saveState();
  renderHUD();
  renderMap();

  let dropHtml = "";
  const extraBonuses = [];
  if (battle.bonusLogs && battle.bonusLogs.length) {
    battle.bonusLogs.forEach(bl => extraBonuses.push(bl));
  }
  if (hatPerfectBonus > 0) extraBonuses.push(`👑 完美加冕雙帽套裝：全對通關 +${hatPerfectBonus} ⭐`);
  if (teaBuffBonusMsg) extraBonuses.push(teaBuffBonusMsg);
  if (dojoWarmupUsed) extraBonuses.push("🏫 練功房熱身能量生效：經驗 +15%！");
  if (isEarlyKill) extraBonuses.push(`⚡ 速殺擊破（${battle.qIndex + 1}/${battle.questions.length} 題）：經驗 +10%、星光友誼 +2！`);
  if (battle.bossShieldBonus > 0) extraBonuses.push(`💥 大魔王破罩賞金：+${battle.bossShieldBonus} ⭐！`);
  if (_gentleInviteRes) extraBonuses.push(_gentleInviteRes.text);
  if (battle.subjectResonance) extraBonuses.push(`✨ ${subj}學科共鳴生效（傷害 +10%、星星 +5%）！`);
  if (masterBonusMsg) extraBonuses.push(masterBonusMsg);
  if (mythicBondMsg) extraBonuses.push(mythicBondMsg);
  if (mythicPerfectMsg) extraBonuses.push(mythicPerfectMsg);
  if (lootDroppedLabel) extraBonuses.push(`🍀 幸運戰利品袋觸發：額外撿到 ${lootDroppedLabel}！`);
  if (battle.mode === "stage" && (state.winStreak || 0) >= 3) {
    extraBonuses.push(`${renderStickerIconHtml("🔥", "w-4 h-4 inline-block object-contain align-[-2px] mr-0.5")}連勝熱血氣勢：目前 ${state.winStreak} 連勝！${winStreakEgg ? "（連勝 ≥5 額外 +1 孵蛋進度！）" : ""}`);
  }
  const _wcLog = (s) => (typeof renderWatercolorHtmlSafe === "function") ? renderWatercolorHtmlSafe(s, "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0") : s;
  const extraBonusHtml = extraBonuses.length === 0 ? "" : (extraBonuses.length <= 2
    ? `<div class="px-3 py-2 rounded-2xl bg-pink-50/90 border border-pink-200 text-xs sm:text-sm font-bold text-pink-900 space-y-1 text-left">${extraBonuses.map(x => `<div>${_wcLog(x)}</div>`).join("")}</div>`
    : `<details class="rounded-2xl bg-pink-50/90 border border-pink-200 text-left overflow-hidden">
        <summary class="cursor-pointer list-none px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs sm:text-sm font-black text-pink-900 select-none">
          <span class="inline-flex items-center gap-1">${_wcLog(`✨ 本場觸發 ${extraBonuses.length} 項加成`)}</span>
          <span class="px-2 py-0.5 rounded-full bg-white/90 border border-pink-200 text-[11px] font-black text-pink-700 shrink-0">查看明細 ▾</span>
        </summary>
        <div class="px-3.5 pb-3 pt-1.5 border-t border-pink-200/70 text-xs sm:text-sm font-bold text-pink-900 space-y-1">
          ${extraBonuses.map(x => `<div>${_wcLog(x)}</div>`).join("")}
        </div>
      </details>`);

  if (dropRes.dropped && dropRes.isNew) {
    const r = dropRes.item;
    const rarityNameCls = r.rarity === "legendary" ? "text-rose-700" : (r.rarity === "rare" ? "text-violet-800" : "text-amber-950");
    dropHtml = `${extraBonusHtml}
      <div class="p-3.5 rounded-2xl bg-amber-50 border-2 border-amber-300 text-amber-900 space-y-1.5">
        <div class="text-sm font-black text-amber-900 inline-flex items-center justify-center gap-1">${dropRes.firstBossGuarantee ? `${renderStickerIconHtml("👑", "w-5 h-5 inline-block object-contain")}大魔王首通必掉！` : `${renderStickerIconHtml("🎁", "w-5 h-5 inline-block object-contain")}幸運掉寶！`}・【${r.subject}・${rarityLabel[r.rarity]}】</div>
        <div class="text-lg sm:text-xl font-black ${rarityNameCls} leading-snug inline-flex items-center justify-center gap-1.5">${r.img ? renderTreasureIconHtml(r, "w-10 h-10") : renderStickerIconHtml(r.icon, "w-6 h-6 inline-block object-contain")}${r.name}</div>
        <div class="text-sm font-bold text-amber-900/90">${formatTreasureText(r.desc)}</div>
      </div>`;
  } else if (dropRes.dropped && !dropRes.isNew) {
    const r = dropRes.item;
    dropHtml = `${extraBonusHtml}
      <div class="p-3.5 rounded-2xl bg-sky-50 border-2 border-sky-300 text-sky-900 space-y-1.5">
        <div class="text-sm font-bold text-sky-900 inline-flex items-center justify-center gap-1 flex-wrap">♻️ 重複寶物【${rarityLabel[r.rarity]}】・換成 <strong class="text-amber-700 inline-flex items-center gap-0.5">+${dropRes.dupStars || 40}${renderStickerIconHtml("⭐", "w-4 h-4 inline-block object-contain")}</strong></div>
        <div class="text-base sm:text-lg font-black text-sky-950 leading-snug inline-flex items-center justify-center gap-1.5">${renderStickerIconHtml(r.icon, "w-5 h-5 inline-block object-contain")}${r.name}</div>
        <div class="text-xs font-bold text-sky-800">${dropRes.extraEgg ? `${renderStickerIconHtml("🥚", "w-4 h-4 inline-block object-contain mr-1")}孵蛋 +1！<br/>` : ""}</div>
        <span class="text-xs sm:text-sm font-bold text-sky-800">${dropRes.poolFull ? "（本科此分級寶物已全收齊，改換星星回饋！）" : `（重複必中進度 ${dropRes.dupCount}/3，滿 3 次下次必出本階新寶物）`}</span>
      </div>`;
  } else if (dropRes.skippedPurify) {
    dropHtml = `
      <div class="p-2.5 rounded-2xl bg-purple-50 border border-purple-200 text-xs font-bold text-purple-800">
        ✨ 本場成功重溫 ${pCnt} 題${purifySweepBonus > 0 ? "（含清倉鼓勵 +10 ⭐）" : ""}！重溫關卡不掉落寶物，收集寶物請挑戰正規關卡喔！
      </div>`;
  } else {
    dropHtml = `${extraBonusHtml}
      <div class="p-2.5 rounded-2xl bg-stone-50 border border-stone-200 text-xs font-bold text-stone-500">
        💫 本次未掉落寶物（必中進度 ${dropRes.noDropStreak}/3，滿 3 次下次必掉！）
      </div>`;
  }

  if (newlyMythics.length > 0) {
    dropHtml = newlyMythics.map(my => `
      <div class="p-3.5 rounded-2xl bg-gradient-to-br from-amber-50 via-pink-50 to-sky-50 border-2 border-amber-400 text-amber-950 space-y-1.5 shadow-sm">
        <div class="text-sm font-black text-amber-800">👑✨ 三段里程碑達成！解鎖神話級寶物！</div>
        <div class="flex items-center justify-center gap-2">
          ${renderTreasureIconHtml(my, "w-12 h-12")}
          <div class="text-left">
            <div class="text-lg font-black text-rose-700">${my.friendlyName || my.name}</div>
            <div class="text-xs font-bold text-stone-700">${formatTreasureText(my.plainDesc || my.desc)}</div>
          </div>
        </div>
      </div>`).join("") + dropHtml;
  }
  const hasBossChest = !!(battle.mode === "stage" && battle.stage && battle.stage.isBoss && typeof getBossChestQuotaLeft === "function" && getBossChestQuotaLeft() > 0);
  const justFulfilledWish = (typeof fulfillSouvenirWishIfPending === "function") ? fulfillSouvenirWishIfPending() : false;
  saveState();
  showModal("🎉 冒險勝利結算", `
    <div class="text-center space-y-3.5">
      ${(() => {
        const leadKeyW = (state.cinnamonUnlocked || state.hero !== "cinnamon") && HEROES[state.hero] ? state.hero : "purin";
        const leadAvW = (typeof getHeroAvatarImg === "function") ? getHeroAvatarImg(leadKeyW) : ((HEROES[leadKeyW] && HEROES[leadKeyW].img) || "./assets/purin.webp");
        const leadNameW = leadKeyW === "cinnamon" ? "大耳狗" : (leadKeyW === "pochacco" ? "帕恰狗" : "布丁狗");
        const postLine = renderWatercolorTextHtml(pickBattleShout("post", getCurrentGradeShortLabel()), "w-4 h-4 inline-block object-contain align-[-3px] ml-0.5 shrink-0");
        const perfBadge = isPerfect ? `<span class="inline-flex items-center gap-0.5 ml-1.5 px-2.5 py-0.5 rounded-full bg-amber-200 border border-amber-400 text-amber-950 text-xs font-black align-middle shadow-2xs">${renderStickerIconHtml("🏆", "w-3.5 h-3.5 inline-block object-contain shrink-0")}全對王！</span>` : "";
        const heroStageHtml = (typeof renderHeroLayersHtml === "function")
          ? renderHeroLayersHtml(leadKeyW, null)
          : `<img referrerpolicy="no-referrer" src="${(HEROES[leadKeyW] || HEROES.purin).img}" class="w-full h-full object-contain object-bottom sprite-cutout mx-auto" alt="勝利英雄" />`;
        return `
          <div class="relative w-full aspect-[16/9] max-h-[195px] rounded-3xl overflow-hidden border-2 border-amber-200 shadow-sm bg-amber-50 select-none">
            <img src="./assets/images/victory_stage_bg.webp" alt="" class="w-full h-full object-cover block pointer-events-none" />
            <div class="absolute left-1/2 -translate-x-1/2 bottom-[14%] w-24 h-4 rounded-full pointer-events-none" style="background:radial-gradient(ellipse at center, rgba(138,94,54,0.32) 0%, rgba(138,94,54,0) 72%);"></div>
            <div class="absolute inset-x-0 bottom-[15%] flex items-end justify-center gap-2 pointer-events-none">
              <img src="./assets/images/icons/icon_ui_party_popper.webp" alt="" class="w-10 h-10 sm:w-12 sm:h-12 object-contain mb-3 drop-shadow-xs -scale-x-100" />
              <div class="w-28 h-28 sm:w-32 sm:h-32 shrink-0 drop-shadow-sm">${heroStageHtml}</div>
              <img src="./assets/images/icons/icon_ui_party_popper.webp" alt="" class="w-10 h-10 sm:w-12 sm:h-12 object-contain mb-3 drop-shadow-xs" />
            </div>
          </div>
          <div class="p-3 rounded-2xl bg-gradient-to-r from-amber-50 via-pink-50 to-sky-50 border-2 border-pink-200 text-sm sm:text-base font-bold text-stone-800 text-left leading-relaxed flex items-start gap-2">
            <img src="${leadAvW}" alt="${leadNameW}" class="w-7 h-7 rounded-full object-cover border border-pink-200 shrink-0 mt-0.5" />
            <div class="min-w-0 flex-1"><strong class="text-pink-700">${leadNameW}：</strong>${postLine}${perfBadge}</div>
          </div>`;
      })()}
      ${battle.candyActive ? `<div class="p-2.5 rounded-xl bg-amber-100 border border-amber-300 text-sm font-black text-amber-900 inline-flex items-center justify-center gap-1.5 w-full">${renderStickerIconHtml("🍬", "w-5 h-5 inline-block object-contain")}雙倍幸運糖生效！本場星星 雙倍獲得！</div>` : ""}
      <div>
        <div class="text-xl sm:text-2xl font-black text-pink-700 flex items-center justify-center gap-1.5 flex-wrap">
          <span>${battle.stage.name}</span>
          <span class="inline-flex items-center gap-1">${battle.mode === "stage" ? (isKilled ? `${renderStickerIconHtml("⚔️", "w-6 h-6 inline-block object-contain")}完美擊破！` : `${renderStickerIconHtml("win_shield", "w-6 h-6 inline-block object-contain")}成功擊退！`) : "通關完成！"}</span>
        </div>
        <div class="flex items-center justify-center gap-2.5 mt-2.5 flex-wrap">
          <span class="px-4 py-1.5 rounded-full bg-amber-100 border-2 border-amber-300 text-amber-900 text-base sm:text-lg font-black inline-flex items-center gap-1.5 shadow-2xs">${renderStickerIconHtml("⭐", "w-5 h-5 inline-block object-contain")}+${earnedStars} 星星</span>
          ${expRes.added > 0 ? `<span class="px-4 py-1.5 rounded-full bg-pink-100 border-2 border-pink-300 text-pink-800 text-base sm:text-lg font-black inline-flex items-center gap-1.5 shadow-2xs">${renderStickerIconHtml("✨", "w-5 h-5 inline-block object-contain")}+${expRes.added} 經驗</span>` : ""}
        </div>
        ${(isRevStar || tierMult > 1 || tb.starPct > 0) ? `<div class="text-xs font-bold text-stone-500 mt-1.5">${[isRevStar ? "複習 30%" : "", tierMult > 1 ? (battle.stage.tier === "hero" ? "英雄 2.5x" : "菁英 1.5x") : "", tb.starPct > 0 ? `寶物 +${tb.starPct}%` : ""].filter(Boolean).join(" ・ ")}</div>` : ""}
        ${expRes.levelsGained > 0 ? `<div class="mt-2.5 p-3 rounded-2xl bg-gradient-to-r from-amber-100 to-pink-100 border-2 border-amber-300 text-sm sm:text-base font-black text-amber-950 flex items-center justify-center gap-1.5 flex-wrap">${renderStickerIconHtml("🎉", "w-5 h-5 inline-block object-contain")}<span>勇者升級！${expRes.oldLevel} 級 ➜ ${expRes.newLevel} 級（${getTitleForLevel(expRes.newLevel)}），贈送升級賀禮 +${expRes.giftStars}</span>${renderStickerIconHtml("⭐", "w-4 h-4 inline-block object-contain")}</div>` : ""}
        ${expRes.paragonChests > 0 ? `<div class="mt-2.5 p-3 rounded-xl bg-amber-50 border border-amber-300 text-sm font-black text-amber-900">${renderStickerIconHtml("👑", "w-5 h-5 inline-block object-contain mr-1")}晉升巔峰星階 ★${state.paragonStars || 1}（寶箱 ×${expRes.paragonChests}）！獲得 +${expRes.paragonChests * 150} ⭐、孵蛋 +${expRes.paragonChests * 3}、${(expRes.paragonItems || []).join("、")}！</div>` : ""}
      </div>
      ${isLuckyDouble ? `<div class="p-3 rounded-2xl bg-rose-50 border-2 border-rose-300 text-sm sm:text-base font-black text-rose-800 inline-flex items-center justify-center gap-1.5 w-full">${renderStickerIconHtml("🔥", "w-5 h-5 inline-block object-contain")}觸發「今日幸運雙倍關」加成！星星與經驗值雙倍獲得！</div>` : ""}
      ${masteryRewardMsg ? `<div class="p-3 rounded-2xl bg-amber-100 border-2 border-amber-400 text-sm sm:text-base font-black text-amber-950">${_wcLog(masteryRewardMsg)}</div>` : ""}
      ${_wcLog(dropHtml)}
      ${newlyUnlocked.length ? `
        <div class="p-3 rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-sm sm:text-base font-black text-emerald-900 flex items-center justify-center gap-1.5 flex-wrap">
          ${renderStickerIconHtml("🏆", "w-5 h-5 inline-block object-contain")}<span>解鎖新成就：${newlyUnlocked.map(a => `${a.title}`).join("、")}</span>
        </div>` : ""}
      ${hasBossChest ? `
        <div id="boss-chest-panel" class="p-3 rounded-2xl bg-gradient-to-br from-amber-50 via-pink-50 to-yellow-50 border-2 border-amber-300 space-y-2">
          <div class="flex items-center justify-between gap-2 text-xs font-black text-amber-900">
            <span class="inline-flex items-center gap-1">${renderStickerIconHtml("🎁", "w-4 h-4 inline-block object-contain shrink-0")}${battle.isFinalBoss ? "大魔王" : "頭目"}幸運布丁箱（3 選 1 開大獎！）</span>
            <span class="px-2 py-0.5 rounded-full bg-amber-200 text-amber-950 text-[10px] shrink-0">今日剩 ${getBossChestQuotaLeft()}/3 次</span>
          </div>
          <div id="boss-chest-grid" class="grid grid-cols-3 gap-2">
            ${[0, 1, 2].map(ci => `
              <button type="button" data-chest-idx="${ci}" class="boss-chest-btn sanrio-btn py-2.5 px-1.5 rounded-2xl bg-white hover:bg-amber-100 border-2 border-amber-300 flex flex-col items-center gap-1 shadow-xs">
                <img src="./assets/images/tea/tea_purin_01.webp" alt="布丁箱" class="boss-chest-emoji w-11 h-11 sm:w-12 sm:h-12 object-contain animate-bounce" />
                <span class="text-[11px] font-black text-amber-900">布丁箱 ${ci + 1}</span>
              </button>
            `).join("")}
          </div>
          <div id="boss-chest-result" class="hidden text-xs font-black text-emerald-700 bg-white/90 rounded-xl px-2.5 py-1.5 border border-emerald-200"></div>
        </div>` : ""}
      ${(() => {
        if (!justFulfilledWish || !state.cottageSouvenirWish) return "";
        const w = state.cottageSouvenirWish;
        const wNm = (typeof getSouvenirWishPetName === "function") ? getSouvenirWishPetName(w.petId) : "小夥伴";
        return `
          <div class="p-2.5 rounded-2xl bg-gradient-to-r from-amber-50 via-yellow-50 to-rose-50 border-2 border-amber-300 flex items-center justify-between gap-2 text-left shadow-xs">
            <div class="min-w-0 flex-1">
              <div class="text-xs font-black text-amber-900">${renderStickerIconHtml("🎒", "w-4 h-4 inline-block object-contain align-[-2px] mr-0.5")}伴手禮任務達成！</div>
              <div class="text-[11px] font-bold text-stone-700 mt-0.5">已經買到${escapeHtmlSafe(wNm)}喜歡的 ${w.itemIcon} ${escapeHtmlSafe(w.itemEn)}（${escapeHtmlSafe(w.itemZh)}）囉！回小屋送給牠吧！</div>
            </div>
            <button type="button" id="btn-win-go-cottage" class="sanrio-btn shrink-0 px-2.5 py-1.5 rounded-xl bg-[#FCE1EC] hover:bg-[#F9D0E2] border-2 border-[#E39BB8] text-[#7D2B4C] text-[11px] font-black whitespace-nowrap shadow-2xs inline-flex items-center gap-1"><img src="./assets/images/icons/icon_ui_house.webp" alt="" class="w-3.5 h-3.5 object-contain shrink-0" /><span>回小屋送禮</span></button>
          </div>`;
      })()}
      <button id="btn-win-back" class="sanrio-btn w-full py-3 rounded-2xl border-2 ${hasBossChest ? "bg-amber-100 hover:bg-amber-200 border-amber-400 text-amber-950" : "bg-pink-100 hover:bg-pink-200 border-pink-400 text-pink-950"} font-black text-base sm:text-lg shadow-xs">
        ${hasBossChest ? `${renderStickerIconHtml("🍮", "w-5 h-5 inline-block object-contain align-[-3px] mr-1")}先點上方布丁箱領獎！` : "回到冒險地圖"}
      </button>
    </div>
  `, false, { lockClose: true });

  const winCottageBtn = document.getElementById("btn-win-go-cottage");
  if (winCottageBtn) winCottageBtn.addEventListener("click", () => {
    SFX.click();
    closeModal(true);
    backToMap();
    openShopAndCottageModal();
  });
  const chestPanel = document.getElementById("boss-chest-panel");
  let bossChestPicked = !chestPanel;
  let bossChestSkipArmed = false;
  const winBackBtn = document.getElementById("btn-win-back");
  if (chestPanel) {
    const chestStarAmt = (typeof applyReviewStarRate === "function" && isRevStar) ? applyReviewStarRate(15) : 15;
    const chestPrizes = shuffle([
      { type: "stars", icon: "⭐", label: `+${chestStarAmt} 星星`, apply: () => { state.stars = (state.stars || 0) + chestStarAmt; } },
      { type: "egg", icon: "🥚", label: "+2 孵蛋進度", apply: () => { if (typeof addPetEggProgress === "function") addPetEggProgress(2); } },
      { type: "bond", icon: "💗", label: "+5 星光友誼", apply: () => { state.bondExp = (state.bondExp || 0) + 5; } }
    ]);
    let chestPicked = false;
    chestPanel.querySelectorAll(".boss-chest-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        if (chestPicked) return;
        chestPicked = true;
        SFX.win();
        const pickedIdx = Number(btn.dataset.chestIdx);
        const today = (typeof getTodayStr === "function") ? getTodayStr() : new Date().toISOString().slice(0, 10);
        if (!state.bossChestDaily || state.bossChestDaily.date !== today) state.bossChestDaily = { date: today, count: 0 };
        state.bossChestDaily.count = Math.min(3, (state.bossChestDaily.count || 0) + 1);
        const winPrize = chestPrizes[pickedIdx];
        winPrize.apply();
        saveState();
        renderHUD();
        if (typeof confetti === "function") confetti({ particleCount: 50, spread: 65, origin: { y: 0.55 } });
        const _pWc = (tok, cls) => (typeof renderStickerIconHtml === "function") ? renderStickerIconHtml(tok, cls) : tok;
        chestPanel.querySelectorAll(".boss-chest-btn").forEach((b, idx) => {
          const p = chestPrizes[idx];
          b.disabled = true;
          if (idx === pickedIdx) {
            b.className = "boss-chest-btn py-2.5 px-1.5 rounded-2xl bg-gradient-to-b from-amber-200 to-yellow-100 border-2 border-amber-500 flex flex-col items-center gap-1 shadow-md scale-105 transition-all";
            b.innerHTML = `${_pWc(p.icon, "w-11 h-11 sm:w-12 sm:h-12 object-contain")}<span class="text-[11px] font-black text-amber-950">${p.label}</span><span class="text-[10px] font-black text-rose-600 inline-flex items-center gap-0.5">${_pWc("🎉", "w-3.5 h-3.5 inline-block object-contain")}抽中！</span>`;
          } else {
            b.className = "boss-chest-btn py-2.5 px-1.5 rounded-2xl bg-stone-100/80 border border-stone-200 flex flex-col items-center gap-1 opacity-65 transition-all";
            b.innerHTML = `${_pWc(p.icon, "w-9 h-9 object-contain")}<span class="text-[10px] font-bold text-stone-600">${p.label}</span><span class="text-[9px] text-stone-400">未選中</span>`;
          }
        });
        bossChestPicked = true;
        const resEl = document.getElementById("boss-chest-result");
        if (resEl) {
          const rawResTxt = `🎉 恭喜開出「${winPrize.icon} ${winPrize.label}」！已自動收入背包！`;
          resEl.innerHTML = (typeof renderWatercolorTextHtml === "function")
            ? renderWatercolorTextHtml(rawResTxt, "w-4 h-4 inline-block object-contain align-[-3px] mr-0.5 shrink-0")
            : rawResTxt;
          resEl.classList.remove("hidden");
        }
        if (winBackBtn) {
          winBackBtn.className = "sanrio-btn w-full py-3 rounded-2xl border-2 bg-pink-100 hover:bg-pink-200 border-pink-400 text-pink-950 font-black text-base sm:text-lg shadow-xs";
          winBackBtn.textContent = "回到冒險地圖";
        }
      });
    });
  }

  if (winBackBtn) {
    winBackBtn.addEventListener("click", () => {
      if (chestPanel && !bossChestPicked && !bossChestSkipArmed) {
        bossChestSkipArmed = true;
        SFX.click();
        winBackBtn.textContent = "略過寶箱・再點一次回地圖";
        chestPanel.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      closeModal(true);
      backToMap();
    });
  }
}

function backToMap() {
  if (typeof stopAllTtsAndAudio === "function") stopAllTtsAndAudio();
  if (typeof clearBattleReadLock === "function") clearBattleReadLock();
  if (typeof clearBattleDrama === "function") clearBattleDrama();
  const hwClr = document.getElementById("hero-wrap"); if (hwClr) hwClr.classList.remove("hero-combo-aura");
  if (typeof cleanupCoopAndOnline === "function") cleanupCoopAndOnline();
  const hdr = document.getElementById("main-header");
  if (hdr) hdr.classList.remove("hidden"); const _tb = document.getElementById("top-brand-bar"); if (_tb) _tb.classList.remove("hidden");
  document.getElementById("view-battle").classList.add("hidden");
  document.getElementById("view-coop").classList.add("hidden");
  const splitOv = document.getElementById("coop-split-overlay");
  if (splitOv) { splitOv.classList.add("hidden"); splitOv.innerHTML = ""; }
  document.getElementById("view-map").classList.remove("hidden");
  battle = null;
  restoreAutoCaptainHomeHero();
  setTimeout(() => {
    if (typeof maybeTriggerPendingEyeRest === "function" && maybeTriggerPendingEyeRest()) return;
    if (typeof checkCinnamonUnlockEvent === "function") checkCinnamonUnlockEvent();
  }, 280);
  setTimeout(() => {
    const mapSec = document.getElementById("world-map-section");
    if (mapSec && typeof window.scrollTo === "function") {
      const hdrH = hdr ? hdr.offsetHeight : 0;
      const targetY = Math.max(0, mapSec.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0) - hdrH - 8);
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  }, 80);
}

function renderVictoryStageBannerHtml(opts = {}) {
  const leadKey = (state && (state.cinnamonUnlocked || state.hero !== "cinnamon") && typeof HEROES !== "undefined" && HEROES[state.hero]) ? state.hero : "purin";
  const heroHtml = (typeof renderHeroLayersHtml === "function")
    ? renderHeroLayersHtml(leadKey, null)
    : `<img referrerpolicy="no-referrer" src="${(typeof HEROES !== "undefined" && HEROES[leadKey] ? HEROES[leadKey].img : "./assets/purin.webp")}" class="w-full h-full object-contain object-bottom sprite-cutout mx-auto" alt="勝利英雄" />`;
  let petHtml = "";
  if (typeof MINI_PETS !== "undefined" && state && Array.isArray(state.activeMiniPets) && state.activeMiniPets.length > 0) {
    const firstPetId = state.activeMiniPets.find(id => state.ownedMiniPets && state.ownedMiniPets[id] > 0);
    const petObj = firstPetId ? MINI_PETS.find(x => x.id === firstPetId) : null;
    if (petObj && petObj.img) {
      petHtml = `<img referrerpolicy="no-referrer" src="${petObj.img}" alt="" class="w-12 h-12 sm:w-14 sm:h-14 object-contain sprite-cutout shrink-0 -ml-3 mb-0.5 drop-shadow-sm" />`;
    }
  }
  const badgeHtml = opts.badgeImg
    ? `<img src="${opts.badgeImg}" alt="" class="absolute top-2 right-2 w-11 h-11 sm:w-12 sm:h-12 object-contain drop-shadow-sm pointer-events-none" />`
    : "";
  return `
    <div class="relative w-full aspect-[16/9] max-h-[175px] rounded-3xl overflow-hidden border-2 border-amber-200 shadow-sm bg-amber-50 select-none">
      <img src="./assets/images/victory_stage_bg.webp" alt="" class="w-full h-full object-cover block pointer-events-none" />
      ${badgeHtml}
      <div class="absolute left-1/2 -translate-x-1/2 bottom-[13%] w-28 h-4 rounded-full pointer-events-none" style="background:radial-gradient(ellipse at center, rgba(138,94,54,0.3) 0%, rgba(138,94,54,0) 72%);"></div>
      <div class="absolute inset-x-0 bottom-[14%] flex items-end justify-center gap-1.5 pointer-events-none">
        <img src="./assets/images/icons/icon_ui_party_popper.webp" alt="" class="w-9 h-9 sm:w-11 sm:h-11 object-contain mb-3 drop-shadow-xs -scale-x-100" />
        <div class="w-24 h-24 sm:w-28 sm:h-28 shrink-0 drop-shadow-sm">${heroHtml}</div>
        ${petHtml}
        <img src="./assets/images/icons/icon_ui_party_popper.webp" alt="" class="w-9 h-9 sm:w-11 sm:h-11 object-contain mb-3 drop-shadow-xs" />
      </div>
    </div>`;
}

